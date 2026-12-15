import json
import os
import re
import subprocess
import sys
from pathlib import Path
import numpy as np


DEFAULT_THAI_SRT_MODEL = "s2p2/Pathumma-whisper-th-large-v3-ct2"
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")


def emit_progress(percent, stage: str = ""):
    try:
        payload = {"percent": None if percent is None else max(0, min(100, int(round(percent)))), "stage": str(stage or "")}
        sys.stderr.write("@@PROGRESS@@" + json.dumps(payload, ensure_ascii=False) + "\n")
        sys.stderr.flush()
    except Exception:
        pass


def _decode_audio_16k_f32(media_path: str, speech_clean: bool = False):
    """Decode audio track to 16kHz mono float32 via ffmpeg (bypasses PyAV version mismatch)."""
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-loglevel", "error",
        "-vn",
        "-i", str(media_path),
    ]
    if speech_clean:
        # Strip wind/rumble (<80Hz), hiss (>7.8kHz), reduce background noise, and level quiet voices
        cmd.extend(["-af", "highpass=f=80,lowpass=f=7800,afftdn=nf=-22,dynaudnorm=f=150:g=11:p=0.9"])
    cmd.extend([
        "-ar", "16000",
        "-ac", "1",
        "-f", "f32le",
        "-",
    ])
    proc = subprocess.run(cmd, capture_output=True)
    if proc.returncode != 0 or not proc.stdout:
        err = (proc.stderr or b"").decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"FFmpeg decode failed: {err}")
    return np.frombuffer(proc.stdout, dtype=np.float32)


def _detect_with_threshold(media_path: str, noise_db: float, min_dur: float):
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-vn",
        "-i", media_path,
        "-af", f"silencedetect=noise={noise_db:.1f}dB:d={min_dur:.2f}",
        "-f", "null",
        "-"
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    stderr = proc.stderr or ""

    starts = [float(m.group(1)) for m in re.finditer(r"silence_start:\s*([0-9.]+)", stderr)]
    ends = [(float(m.group(1)), float(m.group(2))) for m in re.finditer(r"silence_end:\s*([0-9.]+)\s*\|\s*silence_duration:\s*([0-9.]+)", stderr)]

    ranges = []
    for idx, (end_t, dur) in enumerate(ends):
        start_t = starts[idx] if idx < len(starts) else max(0.0, end_t - dur)
        ranges.append({
            "start": round(start_t, 2),
            "end": round(end_t, 2),
            "duration": round(dur, 2),
        })
    return ranges


def _measure_mean_volume(media_path: str):
    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-vn",
        "-i", media_path,
        "-af", "volumedetect",
        "-f", "null",
        "-"
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    stderr = proc.stderr or ""
    m_mean = re.search(r"mean_volume:\s*(-?[0-9.]+)\s*dB", stderr)
    m_max = re.search(r"max_volume:\s*(-?[0-9.]+)\s*dB", stderr)
    return (
        float(m_mean.group(1)) if m_mean else None,
        float(m_max.group(1)) if m_max else None,
    )


def run_silence_detect(media_path: str, noise_db: str = "auto", min_dur: str = "0.5"):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    emit_progress(10, "กำลังวัดระดับความดังเสียง...")
    min_d = float(min_dur)
    mean_db, max_db = _measure_mean_volume(media_path)
    emit_progress(45, "กำลังสแกนหาช่วงเงียบ...")

    # Build adaptive threshold candidates (handles loud outdoor/vlog noise floors automatically)
    candidates = []
    if noise_db != "auto":
        try:
            candidates.append(float(str(noise_db).replace("dB", "").strip()))
        except Exception:
            pass
    if mean_db is not None:
        # Typical speech pauses sit ~8-14 dB below mean_volume, or ~4-6 dB below mean in noisy outdoor clips
        for offset in (10.0, 6.0, 3.0):
            th = round(mean_db - offset, 1)
            if th not in candidates:
                candidates.append(th)
    else:
        candidates.extend([-35.0, -28.0, -22.0])

    ranges = []
    used_th = candidates[0]
    for th in candidates:
        used_th = th
        ranges = _detect_with_threshold(media_path, th, min_d)
        if ranges:
            break

    total_sec = round(sum(r["duration"] for r in ranges), 2)
    emit_progress(100, "สแกนช่วงเงียบเสร็จสิ้น")
    return {
        "ok": True,
        "mediaPath": media_path,
        "count": len(ranges),
        "totalSilenceSec": total_sec,
        "meanVolumeDb": mean_db,
        "maxVolumeDb": max_db,
        "usedThresholdDb": used_th,
        "ranges": ranges[:5000],
    }


def fmt_srt_time(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def _load_whisper_model(model_size: str):
    from faster_whisper import WhisperModel
    is_large = any(k in model_size.lower() for k in ("large", "turbo", "medium", "pathumma"))
    try:
        import ctranslate2
        if ctranslate2.get_cuda_device_count() > 0:
            ctype = "int8_float16" if is_large else "float16"
            try:
                return WhisperModel(model_size, device="cuda", compute_type=ctype)
            except Exception:
                return WhisperModel(model_size, device="cuda", compute_type="float16")
    except Exception:
        pass
    return WhisperModel(model_size, device="cpu", compute_type="int8")


def _load_whisper_pipeline(model_size: str):
    from faster_whisper import BatchedInferencePipeline
    is_large = any(k in model_size.lower() for k in ("large", "turbo", "medium", "pathumma"))
    m = _load_whisper_model(model_size)
    bsz = 8 if is_large else 16
    return BatchedInferencePipeline(model=m), bsz


def run_whisper_srt(media_path: str, language: str = "th", model_size: str = DEFAULT_THAI_SRT_MODEL):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    used_model = model_size or DEFAULT_THAI_SRT_MODEL
    emit_progress(8, f"กำลังโหลดโมเดล {used_model}...")
    try:
        model = _load_whisper_model(used_model)
    except Exception as e:
        if used_model != "large-v3-turbo":
            try:
                used_model = "large-v3-turbo"
                model = _load_whisper_model(used_model)
            except Exception as e2:
                return {"ok": False, "error": f"โหลดโมเดลถอดเสียงไม่ได้: {e2}"}
        else:
            return {"ok": False, "error": f"โหลด faster_whisper ไม่ได้: {e}"}

    src = Path(media_path)
    out_srt = src.with_suffix(".srt")
    if out_srt.exists():
        out_srt = src.with_name(src.stem + "_auto.srt")

    # Pre-clean audio in FFmpeg pipe for much better accuracy on outdoor/noisy recordings
    emit_progress(18, "กำลังเตรียมและคลีนเสียง...")
    audio = _decode_audio_16k_f32(str(src), speech_clean=True)
    audio_dur = max(1.0, len(audio) / 16000.0)
    emit_progress(25, "กำลังถอดเสียงด้วย GPU...")
    # Use BatchedInferencePipeline(batch_size=8, beam_size=3) to saturate RTX 3050 (3-4x faster) while keeping Pathumma Thai accuracy
    from faster_whisper import BatchedInferencePipeline
    pipe = BatchedInferencePipeline(model=model)
    segments, info = pipe.transcribe(
        audio,
        language=language or "th",
        batch_size=8,
        beam_size=3,
        vad_filter=True,
        vad_parameters={"min_silence_duration_ms": 500, "speech_pad_ms": 200},
        condition_on_previous_text=False,
        no_speech_threshold=0.6,
        compression_ratio_threshold=2.2,
        log_prob_threshold=-1.0,
    )

    lines = []
    count = 0
    last_pct = 25
    for seg in segments:
        text = (seg.text or "").strip()
        if not text:
            continue
        count += 1
        lines.append(f"{count}\n{fmt_srt_time(seg.start)} --> {fmt_srt_time(seg.end)}\n{text}\n")
        pct = min(96, 25 + int(71 * min(1.0, float(seg.end) / audio_dur)))
        if pct >= last_pct + 2:
            last_pct = pct
            emit_progress(pct, f"กำลังถอดเสียง... ({count} บรรทัด)")

    emit_progress(98, "กำลังบันทึกไฟล์ .srt...")
    out_srt.write_text("\n".join(lines), encoding="utf-8")
    emit_progress(100, "สร้างซับเสร็จสิ้น")
    return {
        "ok": True,
        "srtPath": str(out_srt),
        "filename": out_srt.name,
        "segments": count,
        "segmentCount": count,
        "model": used_model,
        "language": getattr(info, "language", language),
    }


def _probe_media_info(media_path: str):
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration:stream=codec_type,width,height,r_frame_rate,sample_rate,channels",
        "-of", "json",
        media_path,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    info = json.loads(proc.stdout or "{}")
    duration = float(info.get("format", {}).get("duration", 0.0) or 0.0)
    width, height, fps = 1920, 1080, 30.0
    sample_rate, has_video, has_audio = 48000, False, False

    for st in info.get("streams", []):
        ctype = st.get("codec_type")
        if ctype == "video" and not has_video:
            has_video = True
            width = int(st.get("width") or 1920)
            height = int(st.get("height") or 1080)
            rfr = str(st.get("r_frame_rate") or "30/1")
            if "/" in rfr:
                num, den = rfr.split("/", 1)
                if float(den) > 0:
                    fps = float(num) / float(den)
            else:
                fps = float(rfr)
        elif ctype == "audio" and not has_audio:
            has_audio = True
            sample_rate = int(st.get("sample_rate") or 48000)

    return {
        "duration": duration,
        "width": width,
        "height": height,
        "fps": fps,
        "sample_rate": sample_rate,
        "has_video": has_video,
        "has_audio": has_audio,
    }


def _xml_escape(s: str) -> str:
    return (
        str(s)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&apos;")
    )


def run_jumpcut_xml(media_path: str, noise_db: str = "auto", min_dur: str = "0.5", pad_sec: float = 0.12):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    sil = run_silence_detect(media_path, noise_db, min_dur)
    if not sil.get("ok"):
        return sil

    probe = _probe_media_info(media_path)
    total_dur = probe["duration"]
    if total_dur <= 0:
        return {"ok": False, "error": "ไม่สามารถอ่านความยาวของไฟล์สื่อได้"}

    silences = sil.get("ranges", [])
    if not silences:
        return {
            "ok": True,
            "xmlPath": None,
            "keptCount": 1,
            "removedCount": 0,
            "savedSec": 0.0,
            "meanVolumeDb": sil.get("meanVolumeDb"),
            "usedThresholdDb": sil.get("usedThresholdDb"),
            "message": "ไม่พบช่วงเงียบที่ต้องตัดออกครับ",
        }

    # Invert silence ranges into speech segments with smooth padding
    speech = []
    cursor = 0.0
    for r in silences:
        s_start = max(0.0, float(r["start"]) + pad_sec)
        s_end = min(total_dur, float(r["end"]) - pad_sec)
        if s_start > cursor + 0.08:
            speech.append((cursor, s_start))
        if s_end > cursor:
            cursor = s_end
    if total_dur > cursor + 0.08:
        speech.append((cursor, total_dur))

    if not speech:
        speech = [(0.0, total_dur)]

    fps = probe["fps"]
    timebase = int(round(fps))
    if timebase <= 0:
        timebase = 30
    ntsc = "TRUE" if abs(fps - (timebase * 1000.0 / 1001.0)) < 0.05 else "FALSE"

    src = Path(media_path)
    seq_name = f"{src.stem}_JumpCut"
    out_xml = src.with_name(f"{seq_name}.xml")
    pathurl = src.resolve().as_uri()
    total_frames = max(1, int(round(total_dur * timebase)))

    v_clips_xml = []
    a_clips_xml = []
    tl_cursor = 0
    file_defined = False

    def file_block():
        nonlocal file_defined
        if file_defined:
            return '<file id="file-1"/>'
        file_defined = True
        return f"""<file id="file-1">
              <name>{_xml_escape(src.name)}</name>
              <pathurl>{_xml_escape(pathurl)}</pathurl>
              <rate><timebase>{timebase}</timebase><ntsc>{ntsc}</ntsc></rate>
              <duration>{total_frames}</duration>
              <media>
                <video><samplecharacteristics><width>{probe['width']}</width><height>{probe['height']}</height></samplecharacteristics></video>
                <audio><samplecharacteristics><depth>16</depth><samplerate>{probe['sample_rate']}</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>
              </media>
            </file>"""

    for idx, (st, en) in enumerate(speech, start=1):
        in_f = int(round(st * timebase))
        out_f = int(round(en * timebase))
        dur_f = out_f - in_f
        if dur_f <= 1:
            continue
        tl_start = tl_cursor
        tl_end = tl_cursor + dur_f
        tl_cursor = tl_end

        if probe["has_video"]:
            v_clips_xml.append(f"""          <clipitem id="clip-v-{idx}">
            <name>{_xml_escape(src.name)}</name>
            <enabled>TRUE</enabled>
            <duration>{total_frames}</duration>
            <rate><timebase>{timebase}</timebase><ntsc>{ntsc}</ntsc></rate>
            <start>{tl_start}</start>
            <end>{tl_end}</end>
            <in>{in_f}</in>
            <out>{out_f}</out>
            {file_block()}
          </clipitem>""")

        if probe["has_audio"]:
            a_clips_xml.append(f"""          <clipitem id="clip-a-{idx}">
            <name>{_xml_escape(src.name)}</name>
            <enabled>TRUE</enabled>
            <duration>{total_frames}</duration>
            <rate><timebase>{timebase}</timebase><ntsc>{ntsc}</ntsc></rate>
            <start>{tl_start}</start>
            <end>{tl_end}</end>
            <in>{in_f}</in>
            <out>{out_f}</out>
            {file_block()}
            <sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>
          </clipitem>""")

    xml_doc = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml>
<xmeml version="4">
  <sequence id="seq-jumpcut">
    <name>{_xml_escape(seq_name)}</name>
    <duration>{tl_cursor}</duration>
    <rate><timebase>{timebase}</timebase><ntsc>{ntsc}</ntsc></rate>
    <media>
      <video>
        <format>
          <samplecharacteristics>
            <rate><timebase>{timebase}</timebase><ntsc>{ntsc}</ntsc></rate>
            <width>{probe['width']}</width>
            <height>{probe['height']}</height>
            <pixelaspectratio>square</pixelaspectratio>
          </samplecharacteristics>
        </format>
        <track>
{chr(10).join(v_clips_xml)}
        </track>
      </video>
      <audio>
        <format>
          <samplecharacteristics>
            <depth>16</depth>
            <samplerate>{probe['sample_rate']}</samplerate>
          </samplecharacteristics>
        </format>
        <track>
{chr(10).join(a_clips_xml)}
        </track>
      </audio>
    </media>
  </sequence>
</xmeml>
"""
    out_xml.write_text(xml_doc, encoding="utf-8")
    kept_sec = round(tl_cursor / float(timebase), 2)
    saved_sec = round(max(0.0, total_dur - kept_sec), 2)
    return {
        "ok": True,
        "xmlPath": str(out_xml),
        "sequenceName": seq_name,
        "keptCount": len(speech),
        "removedCount": len(silences),
        "originalSec": round(total_dur, 2),
        "finalSec": kept_sec,
        "savedSec": saved_sec,
        "meanVolumeDb": sil.get("meanVolumeDb"),
        "usedThresholdDb": sil.get("usedThresholdDb"),
    }


DEFAULT_FILLER_WORDS = [
    "เอ่อ", "อ่า", "อ้า", "อืม", "อือ", "เออ", "เอ๊ะ",
    "แบบว่า", "ก็คือ", "คือแบบ", "คือว่า", "อย่างเงี้ย", "อย่างงี้", "อะไรอย่างเงี้ย", "ประมาณว่า",
    "um", "uh", "umm", "uhh", "erm", "er", "hmm",
]


def run_filler_detect(media_path: str, language: str = "th", model_size: str = "small", custom_fillers: str = ""):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    filler_list = []
    if custom_fillers and str(custom_fillers).strip():
        for tok in re.split(r"[,\n]+", str(custom_fillers)):
            c = re.sub(r"[\s.,!?;:\"'()\[\]…-]+", "", tok).lower()
            if c:
                filler_list.append(c)
    if not filler_list:
        filler_list = [re.sub(r"\s+", "", w).lower() for w in DEFAULT_FILLER_WORDS]

    filler_exact = set(filler_list)
    filler_re = re.compile(r"^(?:เอ่อ+|อ่า+|อ้า+|อืม+|อือ+|เออ+|um+|uh+|erm+|hmm+)$", re.IGNORECASE)

    emit_progress(8, f"กำลังถอดรหัสเสียงและโหลดโมเดล ({model_size})...")
    audio = _decode_audio_16k_f32(str(media_path))
    audio_dur = max(1.0, len(audio) / 16000.0)
    emit_progress(18, f"กำลังโหลดโมเดล {model_size} บน GPU...")
    pipe, batch_sz = _load_whisper_pipeline(model_size)
    emit_progress(25, "กำลังตรวจหาคำฟุ่มเฟือย/คำติดปากด้วย GPU...")
    prompt_hint = " ".join(filler_list[:14])
    segments, _info = pipe.transcribe(
        audio,
        language=language or "th",
        batch_size=batch_sz,
        word_timestamps=True,
        beam_size=1,
        initial_prompt=prompt_hint,
    )

    ranges = []
    word_counts = {}
    last_pct = 25
    for seg in segments:
        pct = min(96, 25 + int(71 * min(1.0, float(seg.end) / audio_dur)))
        if pct >= last_pct + 2:
            last_pct = pct
            emit_progress(pct, f"กำลังสแกนคำฟุ่มเฟือย... (พบแล้ว {len(ranges)} จุด)")
        raw_words = getattr(seg, "words", None) or []
        tokens = []
        for w in raw_words:
            c = re.sub(r"[\s.,!?;:\"'()\[\]…-]+", "", (w.word or "").strip()).lower()
            if c and getattr(w, "start", None) is not None and getattr(w, "end", None) is not None:
                tokens.append((c, float(w.start), float(w.end)))

        i = 0
        while i < len(tokens):
            matched_len = 0
            matched_key = ""
            # Check 3-word, 2-word, then 1-word phrases (handles Thai multi-token verbal tics!)
            for span in (3, 2, 1):
                if i + span > len(tokens):
                    continue
                joined = "".join(tokens[i + k][0] for k in range(span))
                if joined in filler_exact or (span == 1 and filler_re.match(joined)):
                    matched_len = span
                    matched_key = joined
                    break
            if matched_len > 0:
                st = tokens[i][1]
                en = tokens[i + matched_len - 1][2]
                dur = round(en - st, 2)
                if dur >= 0.08 and dur <= 2.5:
                    ranges.append({
                        "start": round(st, 2),
                        "end": round(en, 2),
                        "duration": dur,
                        "word": matched_key,
                    })
                    word_counts[matched_key] = word_counts.get(matched_key, 0) + 1
                i += matched_len
            else:
                i += 1

    total_sec = round(sum(r["duration"] for r in ranges), 2)
    emit_progress(100, f"สแกนคำฟุ่มเฟือยเสร็จสิ้น (พบ {len(ranges)} จุด)")
    return {
        "ok": True,
        "mediaPath": media_path,
        "count": len(ranges),
        "totalFillerSec": total_sec,
        "wordCounts": word_counts,
        "ranges": ranges[:2000],
    }


def run_vad_nonspeech(media_path: str, threshold: float = 0.5, min_silence_ms: int = 500):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    try:
        from faster_whisper.vad import get_speech_timestamps, VadOptions
    except Exception as e:
        return {"ok": False, "error": f"โหลด Silero VAD ไม่ได้: {e}"}

    emit_progress(15, "กำลังถอดรหัสเสียงสำหรับ Silero VAD...")
    audio = _decode_audio_16k_f32(str(media_path))
    total_sec = len(audio) / 16000.0
    if total_sec <= 0:
        return {"ok": False, "error": "ไฟล์เสียงว่างเปล่า"}

    emit_progress(45, "กำลังวิเคราะห์เสียงพูดด้วย Silero VAD...")
    opts = VadOptions(
        threshold=float(threshold),
        min_speech_duration_ms=200,
        min_silence_duration_ms=int(min_silence_ms),
        speech_pad_ms=120,
    )
    speech_chunks = get_speech_timestamps(audio, vad_options=opts, sampling_rate=16000)
    emit_progress(88, "กำลังคำนวณช่วงที่ต้องตัดออก...")

    # Invert speech timestamps into non-speech ranges (silence + mouse clicks + car noise when nobody speaks)
    nonspeech = []
    cursor = 0.0
    for ch in speech_chunks:
        s_start = ch["start"] / 16000.0
        s_end = ch["end"] / 16000.0
        if s_start - cursor >= 0.30:
            nonspeech.append({
                "start": round(cursor, 2),
                "end": round(s_start, 2),
                "duration": round(s_start - cursor, 2),
            })
        if s_end > cursor:
            cursor = s_end
    if total_sec - cursor >= 0.30:
        nonspeech.append({
            "start": round(cursor, 2),
            "end": round(total_sec, 2),
            "duration": round(total_sec - cursor, 2),
        })

    total_ns = round(sum(r["duration"] for r in nonspeech), 2)
    emit_progress(100, "วิเคราะห์ VAD เสร็จสิ้น")
    return {
        "ok": True,
        "mediaPath": media_path,
        "speechCount": len(speech_chunks),
        "count": len(nonspeech),
        "totalNonSpeechSec": total_ns,
        "ranges": nonspeech[:5000],
    }


def run_clean_audio(media_path: str):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    src = Path(media_path)
    out_wav = src.with_name(f"{src.stem}_clean.wav")
    if out_wav.exists():
        out_wav = src.with_name(f"{src.stem}_clean_new.wav")

    cmd = [
        "ffmpeg",
        "-hide_banner",
        "-y",
        "-vn",
        "-i", str(src),
        "-af", "highpass=f=80,lowpass=f=12000,afftdn=nf=-25,dynaudnorm=f=150:g=15:p=0.9",
        "-ar", "48000",
        "-ac", "2",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ]
    emit_progress(25, "กำลังล้างเสียงรบกวนด้วย FFmpeg...")
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0 or not out_wav.exists():
        err_tail = (proc.stderr or "").strip().splitlines()[-3:]
        return {"ok": False, "error": "FFmpeg ล้างเสียงไม่สำเร็จ: " + " | ".join(err_tail)}

    emit_progress(100, "คลีนเสียงเสร็จสิ้น")
    return {
        "ok": True,
        "cleanPath": str(out_wav),
        "filename": out_wav.name,
    }


def run_split_plan(media_path: str, mode: str = "minutes", value: float = 15.0, min_dur: float = 0.45):
    """Plan episode/part split points snapped to nearest silence (0-Token)."""
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    emit_progress(10, "กำลังอ่านความยาวไฟล์สื่อ...")
    probe = _probe_media_info(media_path)
    total_dur = float(probe.get("duration") or 0.0)
    if total_dur <= 1.0:
        return {"ok": False, "error": "ไม่สามารถอ่านความยาวไฟล์สื่อได้"}

    emit_progress(25, "กำลังสแกนหาช่วงเงียบเพื่อเลี่ยงการตัดกลางคำ...")
    sil = run_silence_detect(media_path, "auto", str(min_dur))
    silences = sil.get("ranges", []) if sil.get("ok") else []

    emit_progress(85, "กำลังคำนวณจุดแบ่งตอนที่เหมาะสม...")
    if mode == "count":
        n_parts = max(2, int(round(value)))
        target_len = total_dur / n_parts
    else:
        target_len = max(30.0, float(value) * 60.0)
        n_parts = max(1, int(round(total_dur / target_len)))
        if n_parts < 2 and total_dur > target_len * 1.15:
            n_parts = 2

    if n_parts <= 1:
        emit_progress(100, "คำนวณแผนแบ่งตอนเสร็จสิ้น")
        return {
            "ok": True,
            "totalDurationSec": round(total_dur, 2),
            "snappedCount": 0,
            "parts": [
                {
                    "index": 1,
                    "name": "Part 01",
                    "startSec": 0.0,
                    "endSec": round(total_dur, 2),
                    "durationSec": round(total_dur, 2),
                    "snappedToSilence": False,
                }
            ],
        }

    # Search window around each ideal split boundary (up to 25% of target_len, capped at 90s)
    window = min(90.0, max(15.0, target_len * 0.25))
    boundaries = [0.0]
    snapped_flags = [False]

    for i in range(1, n_parts):
        ideal = target_len * i
        if mode != "count":
            ideal = min(total_dur - 15.0, ideal)
        best_t = ideal
        best_score = None
        snapped = False
        for r in silences:
            mid = (float(r["start"]) + float(r["end"])) / 2.0
            dist = abs(mid - ideal)
            if dist <= window and mid > boundaries[-1] + 10.0 and mid < total_dur - 10.0:
                # Prefer closer to ideal + longer silence pause
                score = dist - min(float(r["duration"]), 2.5) * 12.0
                if best_score is None or score < best_score:
                    best_score = score
                    best_t = mid
                    snapped = True
        boundaries.append(round(best_t, 2))
        snapped_flags.append(snapped)

    boundaries.append(round(total_dur, 2))

    parts = []
    snapped_count = 0
    for idx in range(len(boundaries) - 1):
        st = boundaries[idx]
        en = boundaries[idx + 1]
        is_snap = snapped_flags[idx + 1] if (idx + 1) < len(snapped_flags) else False
        if is_snap:
            snapped_count += 1
        parts.append({
            "index": idx + 1,
            "name": f"Part {idx + 1:02d}",
            "startSec": round(st, 2),
            "endSec": round(en, 2),
            "durationSec": round(max(0.0, en - st), 2),
            "snappedToSilence": is_snap,
        })

    emit_progress(100, "วางแผนแบ่งตอนเสร็จสิ้น")
    return {
        "ok": True,
        "totalDurationSec": round(total_dur, 2),
        "snappedCount": snapped_count,
        "silenceCount": len(silences),
        "parts": parts,
    }


def run_beat_detect(media_path: str, sensitivity: float = 1.35, min_gap_sec: float = 0.28):
    """Detect musical beat / onset peaks using pure NumPy energy flux (0-Token, fast)."""
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์เสียง/เพลง: {media_path}"}

    emit_progress(15, "กำลังถอดรหัสเสียงเพลง...")
    audio = _decode_audio_16k_f32(str(media_path), speech_clean=False)
    sr = 16000
    total_sec = len(audio) / float(sr)
    if total_sec <= 0.5:
        return {"ok": False, "error": "ไฟล์เสียงสั้นเกินไป"}

    emit_progress(45, "กำลังวิเคราะห์จังหวะเพลง (Onset Energy Flux)...")
    hop = 256  # 16 ms resolution
    win = 512
    n_frames = max(1, (len(audio) - win) // hop)
    if n_frames < 10:
        return {"ok": False, "error": "ไฟล์เสียงสั้นเกินไปสำหรับจับจังหวะ"}

    # Frame RMS energy (fast vectorized)
    idx = np.arange(win)[None, :] + np.arange(n_frames)[:, None] * hop
    frames = audio[idx]
    energy = np.sqrt(np.mean(frames * frames, axis=1) + 1e-12)

    # Half-wave rectified onset flux (positive energy jumps = drum/beat hits)
    flux = np.maximum(0.0, np.diff(energy, prepend=energy[0]))

    # Local adaptive threshold (moving average over ~0.64s = 40 frames)
    k = 40
    kernel = np.ones(k, dtype=np.float32) / float(k)
    local_mean = np.convolve(flux, kernel, mode="same")
    global_floor = float(np.percentile(flux, 60)) * 0.8 + 1e-5
    thresh = np.maximum(local_mean * float(sensitivity), global_floor)

    emit_progress(80, "กำลังคัดเลือกจุด Beat ที่ชัดเจน...")
    min_gap_frames = max(1, int(round(float(min_gap_sec) * sr / hop)))
    beats = []
    last_f = -min_gap_frames
    for i in range(1, n_frames - 1):
        if flux[i] > thresh[i] and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]:
            if i - last_f >= min_gap_frames:
                t_sec = round((i * hop) / float(sr), 3)
                beats.append(t_sec)
                last_f = i

    # Estimate BPM from median inter-beat interval
    bpm = None
    if len(beats) >= 4:
        diffs = np.diff(np.array(beats, dtype=np.float64))
        valid = diffs[(diffs >= 0.25) & (diffs <= 1.2)]
        if len(valid) >= 3:
            med_ibi = float(np.median(valid))
            if med_ibi > 0:
                est = 60.0 / med_ibi
                while est < 70:
                    est *= 2.0
                while est > 180:
                    est /= 2.0
                bpm = int(round(est))

    emit_progress(100, "วิเคราะห์จังหวะเพลงเสร็จสิ้น")
    return {
        "ok": True,
        "mediaPath": media_path,
        "durationSec": round(total_sec, 2),
        "bpm": bpm,
        "count": len(beats),
        "beats": beats[:2000],
    }


def _measure_volume_peak(media_path: str, in_sec=None, out_sec=None):
    cmd = ["ffmpeg", "-hide_banner", "-nostats"]
    if in_sec is not None and out_sec is not None:
        dur = float(out_sec) - float(in_sec)
        if dur > 0.05:
            cmd += ["-ss", f"{max(0.0, float(in_sec)):.3f}", "-t", f"{dur:.3f}"]
    cmd += ["-i", str(media_path), "-vn", "-af", "volumedetect", "-f", "null", "-"]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    stderr = proc.stderr or ""
    m_max = re.search(r"max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    m_mean = re.search(r"mean_volume:\s*(-?\d+(?:\.\d+)?)\s*dB", stderr)
    max_db = float(m_max.group(1)) if m_max else None
    mean_db = float(m_mean.group(1)) if m_mean else None
    return max_db, mean_db


def run_audio_peak_check(spec_json_path: str):
    """Measure max_volume / mean_volume (dB) for timeline clips via FFmpeg volumedetect (0-Token)."""
    if not spec_json_path or not os.path.exists(spec_json_path):
        return {"ok": False, "error": f"ไม่พบไฟล์รายการคลิป: {spec_json_path}"}
    try:
        with open(spec_json_path, "r", encoding="utf-8") as f:
            spec = json.load(f)
    except Exception as e:
        return {"ok": False, "error": f"อ่านรายการคลิปไม่สำเร็จ: {e}"}

    clips = spec.get("clips") or []
    if not clips:
        return {"ok": False, "error": "ไม่มีคลิปเสียงสำหรับตรวจระดับเสียง"}

    per_clip_mode = len(clips) <= 20
    results = []
    cache = {}

    if per_clip_mode:
        total = len(clips)
        for idx, c in enumerate(clips):
            pct = min(96, int(10 + 86 * (idx / max(1, total))))
            emit_progress(pct, f"กำลังวัดยอดเสียงคลิป {idx + 1}/{total}...")
            mp = str(c.get("mediaPath") or "")
            if not mp or not os.path.exists(mp):
                continue
            in_s = c.get("inSec")
            out_s = c.get("outSec")
            key = (mp, round(float(in_s), 2) if in_s is not None else None, round(float(out_s), 2) if out_s is not None else None)
            if key not in cache:
                cache[key] = _measure_volume_peak(mp, in_s, out_s)
            max_db, mean_db = cache[key]
            results.append({
                "trackIndex": c.get("trackIndex", 0),
                "clipIndex": c.get("clipIndex", 0),
                "name": c.get("name", ""),
                "sourceMaxDb": max_db,
                "sourceMeanDb": mean_db,
            })
    else:
        unique_paths = []
        seen = set()
        for c in clips:
            mp = str(c.get("mediaPath") or "")
            if mp and mp not in seen and os.path.exists(mp):
                seen.add(mp)
                unique_paths.append(mp)
        total_u = max(1, len(unique_paths))
        for idx, mp in enumerate(unique_paths):
            pct = min(96, int(10 + 86 * (idx / total_u)))
            emit_progress(pct, f"กำลังวัดยอดเสียงไฟล์ {idx + 1}/{total_u} ({os.path.basename(mp)})...")
            cache[mp] = _measure_volume_peak(mp)
        for c in clips:
            mp = str(c.get("mediaPath") or "")
            if mp in cache:
                max_db, mean_db = cache[mp]
                results.append({
                    "trackIndex": c.get("trackIndex", 0),
                    "clipIndex": c.get("clipIndex", 0),
                    "name": c.get("name", ""),
                    "sourceMaxDb": max_db,
                    "sourceMeanDb": mean_db,
                })

    emit_progress(100, f"วัดยอดเสียงเสร็จสิ้น ({len(results)} คลิป)")
    return {
        "ok": True,
        "mode": "per_clip" if per_clip_mode else "per_file",
        "count": len(results),
        "results": results,
    }


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"ok": False, "error": "Usage: local_media.py <silence|srt|jumpcut|fillers|clean_audio|audio_peaks> <media_path>"}, ensure_ascii=False))
        sys.exit(1)

    action = sys.argv[1]
    media_path = sys.argv[2]

    if action == "silence":
        noise = sys.argv[3] if len(sys.argv) > 3 else "auto"
        min_d = sys.argv[4] if len(sys.argv) > 4 else "0.5"
        res = run_silence_detect(media_path, noise, min_d)
    elif action == "srt":
        lang = sys.argv[3] if len(sys.argv) > 3 else "th"
        model_sz = sys.argv[4] if len(sys.argv) > 4 else "base"
        res = run_whisper_srt(media_path, lang, model_sz)
    elif action == "jumpcut":
        noise = sys.argv[3] if len(sys.argv) > 3 else "auto"
        min_d = sys.argv[4] if len(sys.argv) > 4 else "0.5"
        res = run_jumpcut_xml(media_path, noise, min_d)
    elif action == "fillers":
        lang = sys.argv[3] if len(sys.argv) > 3 else "th"
        model_sz = sys.argv[4] if len(sys.argv) > 4 else "large-v3-turbo"
        custom_f = sys.argv[5] if len(sys.argv) > 5 else ""
        res = run_filler_detect(media_path, lang, model_sz, custom_f)
    elif action == "clean_audio":
        res = run_clean_audio(media_path)
    elif action == "vad_nonspeech":
        th = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
        ms = int(sys.argv[4]) if len(sys.argv) > 4 else 500
        res = run_vad_nonspeech(media_path, th, ms)
    elif action == "split_plan":
        mode = sys.argv[3] if len(sys.argv) > 3 else "minutes"
        val = float(sys.argv[4]) if len(sys.argv) > 4 else 15.0
        res = run_split_plan(media_path, mode, val)
    elif action == "beats":
        sens = float(sys.argv[3]) if len(sys.argv) > 3 else 1.35
        gap = float(sys.argv[4]) if len(sys.argv) > 4 else 0.28
        res = run_beat_detect(media_path, sens, gap)
    elif action == "audio_peaks":
        res = run_audio_peak_check(media_path)
    else:
        res = {"ok": False, "error": f"Unknown action: {action}"}

    print(json.dumps(res, ensure_ascii=False))
