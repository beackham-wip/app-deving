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

    min_d = float(min_dur)
    mean_db, max_db = _measure_mean_volume(media_path)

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
    audio = _decode_audio_16k_f32(str(src), speech_clean=True)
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
    for seg in segments:
        text = (seg.text or "").strip()
        if not text:
            continue
        count += 1
        lines.append(f"{count}\n{fmt_srt_time(seg.start)} --> {fmt_srt_time(seg.end)}\n{text}\n")

    out_srt.write_text("\n".join(lines), encoding="utf-8")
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


def run_filler_detect(media_path: str, language: str = "th", model_size: str = "small"):
    if not media_path or not os.path.exists(media_path):
        return {"ok": False, "error": f"ไม่พบไฟล์สื่อ: {media_path}"}

    filler_exact = {
        "เอ่อ", "อ่า", "อ้า", "อืม", "อือ", "เออ", "เอ่ออ", "อ่าา",
        "um", "uh", "umm", "uhh", "erm", "er", "hmm",
    }
    filler_re = re.compile(r"^(?:เอ่อ+|อ่า+|อ้า+|อืม+|อือ+|เออ+|um+|uh+|erm+|hmm+)$", re.IGNORECASE)

    audio = _decode_audio_16k_f32(str(media_path))
    pipe, batch_sz = _load_whisper_pipeline(model_size)
    segments, _info = pipe.transcribe(
        audio,
        language=language or "th",
        batch_size=batch_sz,
        word_timestamps=True,
        beam_size=1,
        initial_prompt="เอ่อ อ่า อ้า อืม อือ เออ แบบว่า ก็คือ ครับ ค่ะ",
    )

    ranges = []
    word_counts = {}
    for seg in segments:
        words = getattr(seg, "words", None) or []
        for w in words:
            raw = (w.word or "").strip()
            cleaned = re.sub(r"[\s.,!?;:\"'()\[\]…-]+", "", raw).lower()
            if not cleaned:
                continue
            if cleaned in filler_exact or filler_re.match(cleaned):
                st = float(w.start or 0.0)
                en = float(w.end or 0.0)
                dur = round(en - st, 2)
                if dur >= 0.12 and dur <= 2.5:
                    ranges.append({
                        "start": round(st, 2),
                        "end": round(en, 2),
                        "duration": dur,
                        "word": cleaned,
                    })
                    word_counts[cleaned] = word_counts.get(cleaned, 0) + 1

    total_sec = round(sum(r["duration"] for r in ranges), 2)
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

    audio = _decode_audio_16k_f32(str(media_path))
    total_sec = len(audio) / 16000.0
    if total_sec <= 0:
        return {"ok": False, "error": "ไฟล์เสียงว่างเปล่า"}

    opts = VadOptions(
        threshold=float(threshold),
        min_speech_duration_ms=200,
        min_silence_duration_ms=int(min_silence_ms),
        speech_pad_ms=120,
    )
    speech_chunks = get_speech_timestamps(audio, vad_options=opts, sampling_rate=16000)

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
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0 or not out_wav.exists():
        err_tail = (proc.stderr or "").strip().splitlines()[-3:]
        return {"ok": False, "error": "FFmpeg ล้างเสียงไม่สำเร็จ: " + " | ".join(err_tail)}

    return {
        "ok": True,
        "cleanPath": str(out_wav),
        "filename": out_wav.name,
    }


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"ok": False, "error": "Usage: local_media.py <silence|srt|jumpcut|fillers|clean_audio> <media_path>"}, ensure_ascii=False))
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
        model_sz = sys.argv[4] if len(sys.argv) > 4 else "base"
        res = run_filler_detect(media_path, lang, model_sz)
    elif action == "clean_audio":
        res = run_clean_audio(media_path)
    elif action == "vad_nonspeech":
        th = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
        ms = int(sys.argv[4]) if len(sys.argv) > 4 else 500
        res = run_vad_nonspeech(media_path, th, ms)
    else:
        res = {"ok": False, "error": f"Unknown action: {action}"}

    print(json.dumps(res, ensure_ascii=False))
