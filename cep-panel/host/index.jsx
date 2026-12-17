// Fast ExtendScript helpers (<50ms, 0 AI tokens) for Antigravity Premiere Pro Panel.

function getQuickPremiereContext() {
    try {
        var proj = app.project;
        if (!proj) {
            return JSON.stringify({ ok: false, error: "No project open" });
        }
        var seq = proj.activeSequence;
        var info = {
            ok: true,
            projectName: proj.name || "",
            projectPath: proj.path || "",
            activeSequence: seq ? seq.name : null,
            playheadSeconds: null,
            videoTracks: 0,
            audioTracks: 0,
            videoClips: 0,
            audioClips: 0,
            selectedClips: []
        };
        if (seq) {
            try {
                var pos = seq.getPlayerPosition();
                if (pos && typeof pos.seconds !== "undefined") {
                    info.playheadSeconds = Math.round(pos.seconds * 100) / 100;
                }
            } catch (e) {}

            try {
                info.videoTracks = seq.videoTracks.numTracks;
                for (var v = 0; v < seq.videoTracks.numTracks; v++) {
                    var vt = seq.videoTracks[v];
                    info.videoClips += vt.clips.numItems;
                    for (var vc = 0; vc < vt.clips.numItems && info.selectedClips.length < 8; vc++) {
                        var clip = vt.clips[vc];
                        if (clip.isSelected()) {
                            info.selectedClips.push("V" + (v + 1) + ":" + clip.name);
                        }
                    }
                }
            } catch (e) {}

            try {
                info.audioTracks = seq.audioTracks.numTracks;
                for (var a = 0; a < seq.audioTracks.numTracks; a++) {
                    info.audioClips += seq.audioTracks[a].clips.numItems;
                }
            } catch (e) {}
        }
        return JSON.stringify(info);
    } catch (err) {
        return JSON.stringify({ ok: false, error: String(err) });
    }
}

function quickInspectTimeline() {
    try {
        var proj = app.project;
        if (!proj) return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        var seq = proj.activeSequence;
        if (!seq) {
            return JSON.stringify({
                ok: true,
                message: "โปรเจกต์: " + proj.name + "\nยังไม่ได้เปิด Sequence (มีทั้งหมด " + proj.sequences.numSequences + " sequences)"
            });
        }

        var vTracks = seq.videoTracks.numTracks;
        var aTracks = seq.audioTracks.numTracks;
        var vClips = 0, aClips = 0;
        var selected = [];
        for (var v = 0; v < vTracks; v++) {
            var vt = seq.videoTracks[v];
            vClips += vt.clips.numItems;
            for (var vc = 0; vc < vt.clips.numItems && selected.length < 10; vc++) {
                if (vt.clips[vc].isSelected()) selected.push("V" + (v + 1) + ": " + vt.clips[vc].name);
            }
        }
        for (var a = 0; a < aTracks; a++) {
            aClips += seq.audioTracks[a].clips.numItems;
        }

        var posSec = 0;
        try { posSec = Math.round(seq.getPlayerPosition().seconds * 100) / 100; } catch (e) {}
        var endSec = 0;
        try { endSec = Math.round((Number(seq.end) / 254016000000) * 100) / 100; } catch (e) {}
        var res = "";
        try {
            var s = seq.getSettings();
            res = s.videoFrameWidth + "x" + s.videoFrameHeight;
        } catch (e) {}

        var lines = [
            "**โปรเจกต์:** " + proj.name,
            "**Sequence:** " + seq.name + (res ? " (" + res + ")" : ""),
            "**ความยาว:** " + endSec + " วินาที • **Playhead:** " + posSec + " วินาที",
            "**Video:** " + vTracks + " แทร็ก (" + vClips + " คลิป) • **Audio:** " + aTracks + " แทร็ก (" + aClips + " คลิป)",
            "**คลิปที่เลือกอยู่:** " + (selected.length ? selected.join(", ") : "ไม่มี")
        ];
        return JSON.stringify({ ok: true, message: lines.join("\n") });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านข้อมูลไม่สำเร็จ: " + String(err) });
    }
}

function quickAddMarker() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อนใส่ Marker" });
        }
        var seq = proj.activeSequence;
        var pos = seq.getPlayerPosition();
        var sec = Math.round(pos.seconds * 100) / 100;
        var marker = seq.markers.createMarker(pos.seconds);
        marker.name = "Note @" + sec + "s";
        marker.setColorByIndex(0);
        return JSON.stringify({
            ok: true,
            message: "ใส่ Marker ที่ตำแหน่ง **" + sec + " วินาที** ใน Sequence `" + seq.name + "` เรียบร้อยแล้ว"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่ Marker ไม่สำเร็จ: " + String(err) });
    }
}

function quickCreateStandardBins() {
    try {
        var proj = app.project;
        if (!proj || !proj.rootItem) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var root = proj.rootItem;
        var existing = {};
        for (var i = 0; i < root.children.numItems; i++) {
            var child = root.children[i];
            if (child && child.type === ProjectItemType.BIN) {
                existing[child.name] = true;
            }
        }
        var targets = ["01_Footage", "02_Audio", "03_Graphics", "04_Sequences"];
        var created = [];
        var skipped = [];
        for (var t = 0; t < targets.length; t++) {
            if (existing[targets[t]]) {
                skipped.push(targets[t]);
            } else {
                root.createBin(targets[t]);
                created.push(targets[t]);
            }
        }
        var msg = created.length
            ? "สร้าง Bin ใหม่แล้ว: " + created.join(", ")
            : "มี Bin มาตรฐานครบทุกอันอยู่แล้วครับ";
        if (created.length && skipped.length) {
            msg += "\n(มีอยู่แล้ว: " + skipped.join(", ") + ")";
        }
        return JSON.stringify({ ok: true, message: msg });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "สร้าง Bin ไม่สำเร็จ: " + String(err) });
    }
}

function quickCheckOfflineMedia() {
    try {
        var proj = app.project;
        if (!proj || !proj.rootItem) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var offline = [];
        var scanned = 0;
        var MAX_SCAN = 600;

        function walk(bin) {
            if (!bin || !bin.children || scanned >= MAX_SCAN) return;
            for (var i = 0; i < bin.children.numItems && scanned < MAX_SCAN; i++) {
                var item = bin.children[i];
                if (!item) continue;
                scanned++;
                if (item.type === ProjectItemType.BIN) {
                    walk(item);
                } else {
                    try {
                        if (item.isOffline && item.isOffline()) {
                            offline.push(item.name);
                        }
                    } catch (e) {}
                }
            }
        }
        walk(proj.rootItem);

        if (offline.length === 0) {
            return JSON.stringify({
                ok: true,
                message: "ไม่พบไฟล์ Offline ครับ (ตรวจทั้งหมด " + scanned + " รายการ)"
            });
        }
        var preview = offline.slice(0, 15).join("\n• ");
        var more = offline.length > 15 ? "\n...และอีก " + (offline.length - 15) + " ไฟล์" : "";
        return JSON.stringify({
            ok: true,
            message: "พบไฟล์ Offline **" + offline.length + " ไฟล์**:\n• " + preview + more
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ตรวจไฟล์ Offline ไม่สำเร็จ: " + String(err) });
    }
}

function quickSaveProject() {
    try {
        var proj = app.project;
        if (!proj) return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์" });
        proj.save();
        return JSON.stringify({ ok: true, message: "เซฟโปรเจกต์ `" + proj.name + "` เรียบร้อยแล้ว" });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "เซฟไม่สำเร็จ: " + String(err) });
    }
}

function quickJumpPlayhead(seconds) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var sec = Number(seconds);
        if (isNaN(sec) || sec < 0) {
            return JSON.stringify({ ok: false, message: "ตำแหน่งเวลาไม่ถูกต้อง" });
        }
        var ticks = String(Math.round(sec * 254016000000));
        proj.activeSequence.setPlayerPosition(ticks);
        return JSON.stringify({ ok: true, message: "ย้าย Playhead ไปที่ **" + sec + " วินาที** เรียบร้อยแล้ว" });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ย้าย Playhead ไม่สำเร็จ: " + String(err) });
    }
}

function quickGetTargetClipMedia() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var seq = proj.activeSequence;
        var chosen = null;
        var chosenTrackType = "video";
        var chosenTrackIndex = 0;

        // 1. Prefer selected clip on Video or Audio tracks
        for (var v = 0; v < seq.videoTracks.numTracks && !chosen; v++) {
            var vt = seq.videoTracks[v];
            for (var vc = 0; vc < vt.clips.numItems; vc++) {
                if (vt.clips[vc].isSelected()) {
                    chosen = vt.clips[vc];
                    chosenTrackType = "video";
                    chosenTrackIndex = v;
                    break;
                }
            }
        }
        for (var a = 0; a < seq.audioTracks.numTracks && !chosen; a++) {
            var at = seq.audioTracks[a];
            for (var ac = 0; ac < at.clips.numItems; ac++) {
                if (at.clips[ac].isSelected()) {
                    chosen = at.clips[ac];
                    chosenTrackType = "audio";
                    chosenTrackIndex = a;
                    break;
                }
            }
        }
        // 2. Fallback: first clip on V1 or A1
        if (!chosen && seq.videoTracks.numTracks > 0 && seq.videoTracks[0].clips.numItems > 0) {
            chosen = seq.videoTracks[0].clips[0];
            chosenTrackType = "video";
            chosenTrackIndex = 0;
        }
        if (!chosen && seq.audioTracks.numTracks > 0 && seq.audioTracks[0].clips.numItems > 0) {
            chosen = seq.audioTracks[0].clips[0];
            chosenTrackType = "audio";
            chosenTrackIndex = 0;
        }
        if (!chosen || !chosen.projectItem) {
            return JSON.stringify({ ok: false, message: "ไม่พบคลิปใน Sequence (ลองคลิกเลือกคลิปก่อน)" });
        }
        var mediaPath = chosen.projectItem.getMediaPath();
        if (!mediaPath) {
            return JSON.stringify({ ok: false, message: "คลิป `" + chosen.name + "` ไม่มีไฟล์สื่อต้นฉบับบนเครื่อง" });
        }
        return JSON.stringify({
            ok: true,
            clipName: chosen.name,
            mediaPath: mediaPath,
            trackType: chosenTrackType,
            trackIndex: chosenTrackIndex,
            timelineStartSec: chosen.start ? chosen.start.seconds : 0,
            timelineEndSec: chosen.end ? chosen.end.seconds : 0,
            sourceInSec: chosen.inPoint ? chosen.inPoint.seconds : 0
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านข้อมูลคลิปไม่สำเร็จ: " + String(err) });
    }
}

function quickGetTargetClipsMedia() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var seq = proj.activeSequence;
        var results = [];
        var scopeLabel = "คลิปที่เลือก";

        function pushClip(clip, trackType, trackIndex) {
            if (!clip || !clip.projectItem) return;
            var mediaPath = "";
            try { mediaPath = clip.projectItem.getMediaPath(); } catch (e) {}
            if (!mediaPath) return;
            results.push({
                clipName: clip.name,
                mediaPath: mediaPath,
                trackType: trackType,
                trackIndex: trackIndex,
                timelineStartSec: clip.start ? clip.start.seconds : 0,
                timelineEndSec: clip.end ? clip.end.seconds : 0,
                sourceInSec: clip.inPoint ? clip.inPoint.seconds : 0
            });
        }

        // 1. Collect all selected video clips first (avoid duplicating linked audio clips)
        for (var v = 0; v < seq.videoTracks.numTracks; v++) {
            var vt = seq.videoTracks[v];
            for (var vc = 0; vc < vt.clips.numItems; vc++) {
                if (vt.clips[vc].isSelected()) {
                    pushClip(vt.clips[vc], "video", v);
                }
            }
        }
        // If no video clips selected, check selected audio clips
        if (results.length === 0) {
            for (var a = 0; a < seq.audioTracks.numTracks; a++) {
                var at = seq.audioTracks[a];
                for (var ac = 0; ac < at.clips.numItems; ac++) {
                    if (at.clips[ac].isSelected()) {
                        pushClip(at.clips[ac], "audio", a);
                    }
                }
            }
        }
        // 2. If nothing selected at all, process ALL clips on V1 (or A1 if V1 is empty)
        if (results.length === 0) {
            scopeLabel = "ทั้ง Timeline (แทร็ก V1)";
            if (seq.videoTracks.numTracks > 0) {
                var v1 = seq.videoTracks[0];
                for (var i = 0; i < v1.clips.numItems; i++) {
                    pushClip(v1.clips[i], "video", 0);
                }
            }
            if (results.length === 0 && seq.audioTracks.numTracks > 0) {
                scopeLabel = "ทั้ง Timeline (แทร็ก A1)";
                var a1 = seq.audioTracks[0];
                for (var j = 0; j < a1.clips.numItems; j++) {
                    pushClip(a1.clips[j], "audio", 0);
                }
            }
        }

        if (results.length === 0) {
            return JSON.stringify({ ok: false, message: "ไม่พบคลิปที่มีไฟล์สื่อใน Sequence" });
        }

        // Sort right-to-left (descending timelineStartSec) so ripple deletes never shift earlier clips
        results.sort(function(x, y) { return y.timelineStartSec - x.timelineStartSec; });

        return JSON.stringify({
            ok: true,
            scopeLabel: scopeLabel,
            clips: results
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านรายการคลิปไม่สำเร็จ: " + String(err) });
    }
}

function quickAddSilenceMarkers(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "ไม่พบ Sequence ที่เปิดอยู่" });
        }
        var data = JSON.parse(payloadJson);
        var seq = proj.activeSequence;
        var ranges = data.ranges || [];
        var tStart = Number(data.timelineStartSec || 0);
        var tEnd = Number(data.timelineEndSec || 999999);
        var sIn = Number(data.sourceInSec || 0);
        var MAX_MARKERS = 400;

        // Collect all in-bounds ranges first so long timelines aren't truncated to only the first 2 minutes
        var valid = [];
        for (var i = 0; i < ranges.length; i++) {
            var r = ranges[i];
            var mappedStart = tStart + (Number(r.start) - sIn);
            if (mappedStart < tStart || mappedStart > tEnd) continue;
            valid.push({
                mappedStart: mappedStart,
                duration: Number(r.duration || 0)
            });
        }

        var totalValid = valid.length;
        var capped = false;
        if (valid.length > MAX_MARKERS) {
            capped = true;
            // Prioritize the longest silences across the ENTIRE timeline, then sort back chronologically
            valid.sort(function (a, b) { return b.duration - a.duration; });
            valid = valid.slice(0, MAX_MARKERS);
            valid.sort(function (a, b) { return a.mappedStart - b.mappedStart; });
        }

        var added = 0;
        for (var j = 0; j < valid.length; j++) {
            var item = valid[j];
            var m = seq.markers.createMarker(item.mappedStart);
            if (m) {
                m.name = "Silence (" + item.duration + "s)";
                if (item.duration > 0.05) {
                    try { m.end = item.mappedStart + item.duration; } catch (eEnd) {}
                }
                m.setColorByIndex(2); // orange/yellow highlight
                added++;
            }
        }
        return JSON.stringify({ ok: true, added: added, totalValid: totalValid, capped: capped, maxMarkers: MAX_MARKERS });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่ Marker ช่วงเงียบไม่สำเร็จ: " + String(err) });
    }
}

function quickImportFile(filePath) {
    try {
        var proj = app.project;
        if (!proj) return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์" });
        var ok = proj.importFiles([filePath], true, proj.rootItem, false);
        return JSON.stringify({ ok: Boolean(ok), message: ok ? "นำเข้าไฟล์เรียบร้อย" : "นำเข้าไฟล์ไม่สำเร็จ" });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "นำเข้าไฟล์ไม่สำเร็จ: " + String(err) });
    }
}

function quickImportAndPlaceSrtOnTimeline(filePath, replaceExisting) {
    try {
        var proj = app.project;
        if (!proj) return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์" });
        var seq = proj.activeSequence;
        if (replaceExisting && seq && seq.captionTracks && seq.captionTracks.numTracks > 0) {
            for (var cti = 0; cti < seq.captionTracks.numTracks; cti++) {
                var capTr = seq.captionTracks[cti];
                if (!capTr || !capTr.clips) continue;
                try { if (capTr.setLocked) capTr.setLocked(0); } catch (eUL) {}
                for (var cci = capTr.clips.numItems - 1; cci >= 0; cci--) {
                    try { capTr.clips[cci].remove(false, false); } catch (eRm) {}
                }
            }
        }

        function normP(p) {
            return String(p || "").replace(/\\/g, "/").toLowerCase();
        }
        var targetNorm = normP(filePath);

        // Find or create 04_Subtitles bin
        var targetBin = null;
        for (var b = 0; b < proj.rootItem.children.numItems; b++) {
            var ch = proj.rootItem.children[b];
            if (ch && ch.type === 2 && String(ch.name) === "04_Subtitles") {
                targetBin = ch;
                break;
            }
        }
        if (!targetBin) {
            try { targetBin = proj.rootItem.createBin("04_Subtitles"); } catch (eBin) { targetBin = proj.rootItem; }
        }

        function findItem(container, tNorm) {
            if (!container || !container.children) return null;
            for (var i = 0; i < container.children.numItems; i++) {
                var it = container.children[i];
                if (!it) continue;
                if (it.type === 2) {
                    var f = findItem(it, tNorm);
                    if (f) return f;
                } else {
                    try {
                        var mp = it.getMediaPath ? it.getMediaPath() : "";
                        if (mp && normP(mp) === tNorm) return it;
                    } catch (eMp) {}
                }
            }
            return null;
        }

        var srtItem = findItem(proj.rootItem, targetNorm);
        if (!srtItem) {
            proj.importFiles([filePath], true, targetBin, false);
            srtItem = findItem(targetBin, targetNorm) || findItem(proj.rootItem, targetNorm);
        } else {
            try { if (srtItem.refreshMedia) srtItem.refreshMedia(); } catch (eRef) {}
        }

        if (!srtItem) {
            return JSON.stringify({ ok: false, placedOnTimeline: false, message: "นำเข้าไฟล์ .srt ไม่สำเร็จ" });
        }

        var placed = false;
        var placeErr = "";
        if (seq && typeof seq.createCaptionTrack === "function") {
            try {
                placed = Boolean(seq.createCaptionTrack(srtItem, 0, "Subtitle"));
            } catch (e1) {
                placeErr = String(e1);
                try {
                    placed = Boolean(seq.createCaptionTrack(srtItem, 0));
                } catch (e2) {
                    placeErr = String(e2);
                }
            }
        }

        return JSON.stringify({
            ok: true,
            placedOnTimeline: placed,
            message: placed
                ? "นำเข้าและวาง Caption Track บน Timeline ที่ 00:00:00 เรียบร้อย!"
                : ("นำเข้า Bin 04_Subtitles แล้ว (วาง Caption Track อัตโนมัติไม่สำเร็จ" + (placeErr ? ": " + placeErr : "") + " — ลากไฟล์ลง Timeline ที่ 00:00:00 ได้เลย)")
        });
    } catch (err) {
        return JSON.stringify({ ok: false, placedOnTimeline: false, message: "วางซับบน Timeline ไม่สำเร็จ: " + String(err) });
    }
}

function quickCleanAudioOnTimeline(amountPct) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var reqAmt = Number(amountPct);
        var hasCustomAmt = !isNaN(reqAmt) && reqAmt > 0 && reqAmt <= 100;
        app.enableQE();
        var seq = proj.activeSequence;
        var qeSeq = qe.project.getActiveSequence();
        if (!qeSeq) {
            return JSON.stringify({ ok: false, message: "ไม่สามารถเข้าถึง QE Sequence ได้" });
        }

        // Find built-in Premiere Pro audio denoise effect
        var fxNames = ["DeNoise", "Adaptive Noise Reduction"];
        var denoiseFx = null;
        var usedFxName = "";
        for (var n = 0; n < fxNames.length; n++) {
            try {
                var fx = qe.project.getAudioEffectByName(fxNames[n]);
                if (fx && fx.name) {
                    denoiseFx = fx;
                    usedFxName = fx.name;
                    break;
                }
            } catch (e) {}
        }
        if (!denoiseFx) {
            return JSON.stringify({ ok: false, message: "ไม่พบเอฟเฟกต์ DeNoise ใน Premiere Pro" });
        }

        // Determine target audio clips: selected audio clips, or all clips on A1
        var hasSelected = false;
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var c = 0; c < at.clips.numItems; c++) {
                if (at.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        var applied = 0;
        var skipped = 0;
        var scopeLabel = hasSelected ? "คลิปเสียงที่เลือก" : "แทร็ก A1 ทั้ง Timeline";

        for (var ti = 0; ti < seq.audioTracks.numTracks; ti++) {
            if (!hasSelected && ti !== 0) continue;
            var domTrack = seq.audioTracks[ti];
            try { if (domTrack.isLocked && domTrack.isLocked()) continue; } catch (e) {}
            var qeTrack = qeSeq.getAudioTrackAt(ti);
            if (!qeTrack) continue;

            // Map QE track items (which include empty gaps) by start ticks
            var qeClipMap = {};
            for (var qi = 0; qi < qeTrack.numItems; qi++) {
                var qItem = qeTrack.getItemAt(qi);
                if (qItem && qItem.type === "Clip" && qItem.start) {
                    qeClipMap[String(qItem.start.ticks)] = qItem;
                }
            }

            for (var ci = 0; ci < domTrack.clips.numItems; ci++) {
                var dClip = domTrack.clips[ci];
                if (hasSelected && !dClip.isSelected()) continue;

                // Skip if DeNoise is already applied to this clip
                var alreadyHas = false;
                if (dClip.components) {
                    for (var compI = 0; compI < dClip.components.numItems; compI++) {
                        var dn = String(dClip.components[compI].displayName || "");
                        if (dn === usedFxName || dn.indexOf("DeNoise") !== -1) {
                            alreadyHas = true;
                            break;
                        }
                    }
                }
                if (alreadyHas) {
                    skipped++;
                    continue;
                }

                var matchedQe = qeClipMap[String(dClip.start.ticks)];
                if (matchedQe) {
                    try {
                        matchedQe.addAudioEffect(denoiseFx);
                        applied++;
                        if (hasCustomAmt && dClip.components) {
                            for (var ci2 = 0; ci2 < dClip.components.numItems; ci2++) {
                                var comp2 = dClip.components[ci2];
                                var dn2 = String(comp2.displayName || "");
                                if ((dn2 === usedFxName || dn2.indexOf("DeNoise") !== -1) && comp2.properties) {
                                    for (var p2 = 0; p2 < comp2.properties.numItems; p2++) {
                                        var pr2 = comp2.properties[p2];
                                        var pn2 = String(pr2.displayName || "").toLowerCase();
                                        if (pn2.indexOf("amount") !== -1 || pn2.indexOf("reduction") !== -1) {
                                            try { pr2.setValue(reqAmt, true); } catch (eAmt) {}
                                            break;
                                        }
                                    }
                                    break;
                                }
                            }
                        }
                    } catch (e) {}
                }
            }
        }

        return JSON.stringify({
            ok: true,
            message:
                "ใส่เอฟเฟกต์ **" + usedFxName + "**" + (hasCustomAmt ? " (" + reqAmt + "%)" : "") + " ลงบน **Timeline ปัจจุบัน** (" + scopeLabel + ") เรียบร้อยแล้ว!\n" +
                "• ใส่ใหม่: **" + applied + " คลิป**" + (skipped > 0 ? " • ข้ามที่มีอยู่แล้ว: " + skipped + " คลิป" : "") + "\n" +
                "*(ไม่สร้างไฟล์ใหม่ • ปรับความแรงเพิ่มใน Effect Controls หรือกด Ctrl+Z ย้อนได้)*"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่เอฟเฟกต์คลีนเสียงไม่สำเร็จ: " + String(err) });
    }
}

function quickAddAudioCrossfade() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        app.enableQE();
        var seq = proj.activeSequence;
        var qeSeq = qe.project.getActiveSequence();
        if (!qeSeq) {
            return JSON.stringify({ ok: false, message: "ไม่สามารถเข้าถึง QE Sequence ได้" });
        }

        var transNames = ["Constant Power", "Constant Gain", "Exponential Fade"];
        var trans = null;
        var usedName = "";
        for (var n = 0; n < transNames.length; n++) {
            try {
                var t = qe.project.getAudioTransitionByName(transNames[n]);
                if (t && t.name) {
                    trans = t;
                    usedName = t.name;
                    break;
                }
            } catch (e) {}
        }
        if (!trans) {
            return JSON.stringify({ ok: false, message: "ไม่พบ Audio Transition (Constant Power) ใน Premiere Pro" });
        }

        var hasSelected = false;
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var c = 0; c < at.clips.numItems; c++) {
                if (at.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        var applied = 0;
        var scopeLabel = hasSelected ? "คลิปเสียงที่เลือก" : "แทร็ก A1 ทั้ง Timeline";
        var TOLERANCE_TICKS = 254016000000 * 0.06; // 60ms adjacency tolerance

        for (var ti = 0; ti < seq.audioTracks.numTracks; ti++) {
            if (!hasSelected && ti !== 0) continue;
            var domTrack = seq.audioTracks[ti];
            try { if (domTrack.isLocked && domTrack.isLocked()) continue; } catch (e) {}
            var qeTrack = qeSeq.getAudioTrackAt(ti);
            if (!qeTrack) continue;

            var qeClipMap = {};
            for (var qi = 0; qi < qeTrack.numItems; qi++) {
                var qItem = qeTrack.getItemAt(qi);
                if (qItem && qItem.type === "Clip" && qItem.start) {
                    qeClipMap[String(qItem.start.ticks)] = qItem;
                }
            }

            var prevEndTicks = null;
            for (var ci = 0; ci < domTrack.clips.numItems; ci++) {
                var dClip = domTrack.clips[ci];
                var currStart = Number(dClip.start.ticks);
                var currEnd = Number(dClip.end.ticks);

                var isAdjacent = prevEndTicks !== null && Math.abs(currStart - prevEndTicks) <= TOLERANCE_TICKS;
                prevEndTicks = currEnd;

                if (hasSelected && !dClip.isSelected()) continue;
                if (!isAdjacent) continue;

                var matchedQe = qeClipMap[String(dClip.start.ticks)];
                if (matchedQe) {
                    try {
                        matchedQe.addTransition(trans, true, "00:00:00:04");
                        applied++;
                    } catch (e1) {
                        try {
                            matchedQe.addTransition(trans, true);
                            applied++;
                        } catch (e2) {}
                    }
                }
            }
        }

        return JSON.stringify({
            ok: true,
            applied: applied,
            message:
                "ใส่ **" + usedName + "** (4 เฟรม) ตรงรอยต่อคลิปเสียง (" + scopeLabel + ") เรียบร้อยแล้ว!\n" +
                "• ใส่ทั้งหมด: **" + applied + " รอยต่อ** *(ช่วยลดเสียงแป๊ะ/ป๊อปตรงจุดคัต • กด Ctrl+Z ย้อนได้)*"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่ Audio Crossfade ไม่สำเร็จ: " + String(err) });
    }
}

function quickSetSequenceResolution(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var w = parseInt(data.width, 10);
        var h = parseInt(data.height, 10);
        if (!w || !h || w < 64 || h < 64) {
            return JSON.stringify({ ok: false, message: "ขนาดความละเอียดไม่ถูกต้อง" });
        }
        var seq = proj.activeSequence;
        var settings = seq.getSettings();
        settings.videoFrameWidth = w;
        settings.videoFrameHeight = h;
        seq.setSettings(settings);
        var label = data.label ? (" (" + data.label + ")") : "";
        return JSON.stringify({
            ok: true,
            message: "เปลี่ยนขนาด Sequence **" + seq.name + "** เป็น **" + w + "×" + h + "**" + label + " เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "เปลี่ยนความละเอียดไม่สำเร็จ: " + String(err) });
    }
}

function quickSetClipScale(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var mode = data.mode || "percent"; // "percent" or "fill"
        var scaleVal = Number(data.scale || 100);
        var seq = proj.activeSequence;

        var hasSelected = false;
        for (var v = 0; v < seq.videoTracks.numTracks; v++) {
            var vt = seq.videoTracks[v];
            for (var c = 0; c < vt.clips.numItems; c++) {
                if (vt.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        // If mode === "fill", calculate approximate fill scale for 16:9 clip in 9:16 (178%) or reset to 100%
        if (mode === "fill") {
            var st = seq.getSettings();
            if (st.videoFrameHeight > st.videoFrameWidth) {
                scaleVal = 178; // 16:9 footage filling 9:16 vertical frame
            } else {
                scaleVal = 100;
            }
        }

        var updated = 0;
        var scopeLabel = hasSelected ? "คลิปที่เลือก" : "แทร็ก V1 ทั้งหมด";
        for (var ti = 0; ti < seq.videoTracks.numTracks; ti++) {
            if (!hasSelected && ti !== 0) continue;
            var track = seq.videoTracks[ti];
            for (var ci = 0; ci < track.clips.numItems; ci++) {
                var clip = track.clips[ci];
                if (hasSelected && !clip.isSelected()) continue;
                if (!clip.components) continue;
                for (var compI = 0; compI < clip.components.numItems; compI++) {
                    var comp = clip.components[compI];
                    if (String(comp.displayName) === "Motion" && comp.properties) {
                        for (var p = 0; p < comp.properties.numItems; p++) {
                            var prop = comp.properties[p];
                            if (String(prop.displayName) === "Scale") {
                                prop.setValue(scaleVal, true);
                                updated++;
                                break;
                            }
                        }
                        break;
                    }
                }
            }
        }

        return JSON.stringify({
            ok: true,
            message: "ปรับ **Scale = " + scaleVal + "%** ให้" + scopeLabel + " (**" + updated + " คลิป**) เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปรับสเกลไม่สำเร็จ: " + String(err) });
    }
}

function quickAdjustAudioVolumeDb(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var deltaDb = Number(data.deltaDb || 0);
        var factor = Math.pow(10, deltaDb / 20);
        var seq = proj.activeSequence;

        var hasSelected = false;
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var c = 0; c < at.clips.numItems; c++) {
                if (at.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        var updated = 0;
        var scopeLabel = hasSelected ? "คลิปเสียงที่เลือก" : "แทร็ก A1 ทั้งหมด";
        for (var ti = 0; ti < seq.audioTracks.numTracks; ti++) {
            if (!hasSelected && ti !== 0) continue;
            var track = seq.audioTracks[ti];
            for (var ci = 0; ci < track.clips.numItems; ci++) {
                var clip = track.clips[ci];
                if (hasSelected && !clip.isSelected()) continue;
                if (!clip.components) continue;
                for (var compI = 0; compI < clip.components.numItems; compI++) {
                    var comp = clip.components[compI];
                    if (String(comp.displayName) === "Volume" && comp.properties) {
                        for (var p = 0; p < comp.properties.numItems; p++) {
                            var prop = comp.properties[p];
                            if (String(prop.displayName) === "Level") {
                                var cur = Number(prop.getValue());
                                if (cur <= 0.00001) cur = 0.17782794; // 0 dB reference
                                var nextVal = Math.max(0.0, Math.min(1.0, cur * factor));
                                prop.setValue(nextVal, true);
                                updated++;
                                break;
                            }
                        }
                        break;
                    }
                }
            }
        }

        var sign = deltaDb > 0 ? "+" : "";
        return JSON.stringify({
            ok: true,
            message: "ปรับระดับเสียง **" + sign + deltaDb + " dB** ให้" + scopeLabel + " (**" + updated + " คลิป**) เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปรับระดับเสียงไม่สำเร็จ: " + String(err) });
    }
}

function quickMuteAudioTrack(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var trackNum = parseInt(data.trackNum, 10) || 1;
        var mute = Boolean(data.mute);
        var seq = proj.activeSequence;
        var idx = trackNum - 1;
        if (idx < 0 || idx >= seq.audioTracks.numTracks) {
            return JSON.stringify({ ok: false, message: "ไม่พบแทร็ก A" + trackNum + " (มีทั้งหมด " + seq.audioTracks.numTracks + " แทร็ก)" });
        }
        seq.audioTracks[idx].setMute(mute ? 1 : 0);
        return JSON.stringify({
            ok: true,
            message: (mute ? "🔇 ปิดเสียง" : "🔊 เปิดเสียง") + " แทร็ก **A" + trackNum + "** เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ตั้งค่าปิด/เปิดเสียงแทร็กไม่สำเร็จ: " + String(err) });
    }
}

function quickAddCrossDissolve() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        app.enableQE();
        var seq = proj.activeSequence;
        var qeSeq = qe.project.getActiveSequence();
        var trans = qe.project.getVideoTransitionByName("Cross Dissolve");
        if (!trans || !trans.name) {
            return JSON.stringify({ ok: false, message: "ไม่พบเอฟเฟกต์ Cross Dissolve" });
        }

        var hasSelected = false;
        for (var v = 0; v < seq.videoTracks.numTracks; v++) {
            var vt = seq.videoTracks[v];
            for (var c = 0; c < vt.clips.numItems; c++) {
                if (vt.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        var applied = 0;
        var scopeLabel = hasSelected ? "คลิปที่เลือก" : "แทร็ก V1 ทั้ง Timeline";
        var TOLERANCE_TICKS = 254016000000 * 0.06;

        for (var ti = 0; ti < seq.videoTracks.numTracks; ti++) {
            if (!hasSelected && ti !== 0) continue;
            var domTrack = seq.videoTracks[ti];
            var qeTrack = qeSeq.getVideoTrackAt(ti);
            if (!qeTrack) continue;

            var qeClipMap = {};
            for (var qi = 0; qi < qeTrack.numItems; qi++) {
                var qItem = qeTrack.getItemAt(qi);
                if (qItem && qItem.type === "Clip" && qItem.start) {
                    qeClipMap[String(qItem.start.ticks)] = qItem;
                }
            }

            var prevEndTicks = null;
            for (var ci = 0; ci < domTrack.clips.numItems; ci++) {
                var dClip = domTrack.clips[ci];
                var currStart = Number(dClip.start.ticks);
                var currEnd = Number(dClip.end.ticks);
                var isAdjacent = prevEndTicks !== null && Math.abs(currStart - prevEndTicks) <= TOLERANCE_TICKS;
                prevEndTicks = currEnd;

                if (hasSelected && !dClip.isSelected()) continue;
                if (!isAdjacent) continue;

                var matchedQe = qeClipMap[String(dClip.start.ticks)];
                if (matchedQe) {
                    try {
                        matchedQe.addTransition(trans, true, "00:00:00:12");
                        applied++;
                    } catch (e1) {
                        try {
                            matchedQe.addTransition(trans, true);
                            applied++;
                        } catch (e2) {}
                    }
                }
            }
        }

        return JSON.stringify({
            ok: true,
            message: "ใส่ **Cross Dissolve** (12 เฟรม) ตรงรอยต่อ" + scopeLabel + " รวม **" + applied + " จุด** เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่ Cross Dissolve ไม่สำเร็จ: " + String(err) });
    }
}

function quickAddNamedMarker(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var seq = proj.activeSequence;
        var posSec = (data.timeSec !== null && data.timeSec !== undefined)
            ? Number(data.timeSec)
            : Number(seq.getPlayerPosition().seconds);
        var name = String(data.name || "Marker");
        var marker = seq.markers.createMarker(posSec);
        marker.name = name;
        if (data.colorIndex !== undefined && data.colorIndex !== null) {
            try { marker.setColorByIndex(parseInt(data.colorIndex, 10)); } catch (e) {}
        }
        return JSON.stringify({
            ok: true,
            message: "ปัก Marker **\"" + name + "\"** ที่ **" + posSec.toFixed(1) + "s** เรียบร้อยแล้ว!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปัก Marker ไม่สำเร็จ: " + String(err) });
    }
}

function quickRippleCutSilenceOnTimeline(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        app.enableQE();
        var seq = proj.activeSequence;
        var qeSeq = qe.project.getActiveSequence();
        if (!qeSeq) {
            return JSON.stringify({ ok: false, message: "ไม่สามารถเข้าถึง QE Active Sequence ได้" });
        }

        var data = JSON.parse(payloadJson);
        var rawRanges = data.ranges || [];
        var tStart = Number(data.timelineStartSec || 0);
        var tEnd = Number(data.timelineEndSec || 0);
        var sIn = Number(data.sourceInSec || 0);
        var pad = Number(data.padSec !== undefined ? data.padSec : 0.10);
        var minCut = Number(data.minCutSec !== undefined ? data.minCutSec : 0.25);
        var trackType = data.trackType || "video";
        var trackIdx = Number(data.trackIndex || 0);

        // Build clamped timeline silence cuts
        var cuts = [];
        for (var i = 0; i < rawRanges.length; i++) {
            var r = rawRanges[i];
            var cs = tStart + (Number(r.start) - sIn) + pad;
            var ce = tStart + (Number(r.end) - sIn) - pad;
            if (cs < tStart + 0.04) cs = tStart + 0.04;
            if (ce > tEnd - 0.04) ce = tEnd - 0.04;
            if (ce - cs >= minCut) {
                cuts.push({ start: cs, end: ce, dur: ce - cs });
            }
        }
        if (cuts.length === 0) {
            return JSON.stringify({ ok: true, removedCount: 0, savedSec: 0, message: "ไม่พบช่วงเงียบที่ตัดได้ภายในช่วงคลิปนี้ครับ" });
        }

        // Sort descending (right-to-left) so earlier timestamps never shift during ripple delete
        cuts.sort(function(a, b) { return b.start - a.start; });

        var settings = seq.getSettings();
        var frameRate = settings.videoFrameRate;
        var displayFormat = settings.videoDisplayFormat;
        var TICKS_PER_SEC = 254016000000;

        function secToTimecode(sec) {
            var tm = new Time();
            tm.ticks = String(Math.round(sec * TICKS_PER_SEC));
            return tm.getFormatted(frameRate, displayFormat);
        }

        // Razor & Ripple-Delete each silent segment from right to left on BOTH video & matching audio track
        var removed = 0;
        var savedSec = 0;
        var primaryTrack = (trackType === "audio") ? seq.audioTracks[trackIdx] : seq.videoTracks[trackIdx];
        var companionAudioTrack = (trackType === "video" && trackIdx < seq.audioTracks.numTracks) ? seq.audioTracks[trackIdx] : null;
        if (!primaryTrack) {
            return JSON.stringify({ ok: false, message: "ไม่พบแทร็กเป้าหมายบน Timeline" });
        }

        function removeSilentSliceOnTrack(track, mid, expectedDur) {
            if (!track) return 0;
            try { if (track.isLocked && track.isLocked()) return 0; } catch (e) {}
            for (var ci = track.clips.numItems - 1; ci >= 0; ci--) {
                var clip = track.clips[ci];
                var clStart = clip.start.seconds;
                var clEnd = clip.end.seconds;
                if (mid >= clStart && mid <= clEnd) {
                    var clDur = clEnd - clStart;
                    if (clDur <= expectedDur + 0.35) {
                        clip.remove(true, true);
                        return clDur;
                    }
                    break;
                }
            }
            return 0;
        }

        for (var k = 0; k < cuts.length; k++) {
            var c = cuts[k];
            var tcEnd = secToTimecode(c.end);
            var tcStart = secToTimecode(c.start);

            // Cut on active sequence (respects locked tracks)
            qeSeq.razor(tcEnd);
            qeSeq.razor(tcStart);

            // Ripple-delete the silent slice on primary track AND its paired audio track (e.g. V1 + A1)
            var mid = (c.start + c.end) / 2.0;
            var dPrimary = removeSilentSliceOnTrack(primaryTrack, mid, c.dur);
            var dAudio = 0;
            if (companionAudioTrack) {
                dAudio = removeSilentSliceOnTrack(companionAudioTrack, mid, c.dur);
            }
            if (dPrimary > 0 || dAudio > 0) {
                removed++;
                savedSec += (dPrimary > 0 ? dPrimary : dAudio);
            }
        }

        return JSON.stringify({
            ok: true,
            removedCount: removed,
            savedSec: Math.round(savedSec * 100) / 100
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ตัดเงียบบน Timeline ไม่สำเร็จ: " + String(err) });
    }
}

function quickPunchInZoom(zoomScaleParam) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var zoomScale = Number(zoomScaleParam);
        if (!zoomScale || zoomScale < 101 || zoomScale > 200) zoomScale = 112;
        var seq = proj.activeSequence;
        var targets = [];

        // Prefer selected video clips; fallback to all clips on V1
        for (var v = 0; v < seq.videoTracks.numTracks; v++) {
            var vt = seq.videoTracks[v];
            for (var c = 0; c < vt.clips.numItems; c++) {
                if (vt.clips[c].isSelected()) targets.push(vt.clips[c]);
            }
        }
        var scopeLabel = "คลิปที่เลือก";
        if (targets.length === 0 && seq.videoTracks.numTracks > 0) {
            var v1 = seq.videoTracks[0];
            for (var i = 0; i < v1.clips.numItems; i++) {
                targets.push(v1.clips[i]);
            }
            scopeLabel = "แทร็ก V1 ทั้งหมด";
        }
        if (targets.length === 0) {
            return JSON.stringify({ ok: false, message: "ไม่พบคลิปวิดีโอใน Sequence" });
        }

        var updated = 0;
        for (var idx = 0; idx < targets.length; idx++) {
            var clip = targets[idx];
            var targetScale = (idx % 2 === 1) ? zoomScale : 100;
            if (!clip.components) continue;
            for (var compIdx = 0; compIdx < clip.components.numItems; compIdx++) {
                var comp = clip.components[compIdx];
                if (comp && (comp.displayName === "Motion" || comp.matchName === "AE.ADBE Motion")) {
                    for (var pIdx = 0; pIdx < comp.properties.numItems; pIdx++) {
                        var prop = comp.properties[pIdx];
                        if (prop && prop.displayName === "Scale") {
                            prop.setValue(targetScale, true);
                            updated++;
                            break;
                        }
                    }
                    break;
                }
            }
        }
        return JSON.stringify({
            ok: true,
            message: "ใส่ **Punch-in Zoom (100% ↔ " + zoomScale + "%)** ให้" + scopeLabel + " เรียบร้อยแล้ว (**" + updated + " คลิป**)\n*(กด Ctrl+Z ย้อนกลับได้ทันที)*"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใส่ Punch-in Zoom ไม่สำเร็จ: " + String(err) });
    }
}

function quickAutoSortBins() {
    try {
        var proj = app.project;
        if (!proj || !proj.rootItem) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var root = proj.rootItem;
        var binNames = ["01_Footage", "02_Audio", "03_Graphics", "04_Sequences"];
        var bins = {};

        for (var i = 0; i < root.children.numItems; i++) {
            var ch = root.children[i];
            if (ch && ch.type === ProjectItemType.BIN) {
                bins[ch.name] = ch;
            }
        }
        for (var b = 0; b < binNames.length; b++) {
            if (!bins[binNames[b]]) {
                bins[binNames[b]] = root.createBin(binNames[b]);
            }
        }

        // Snapshot top-level non-bin items first
        var loose = [];
        for (var k = 0; k < root.children.numItems; k++) {
            var item = root.children[k];
            if (item && item.type !== ProjectItemType.BIN) {
                loose.push(item);
            }
        }

        var counts = { footage: 0, audio: 0, graphics: 0, sequences: 0 };
        var audioRe = /\.(wav|mp3|aac|m4a|flac|ogg|aif|aiff)$/i;
        var gfxRe = /\.(png|jpg|jpeg|webp|gif|psd|ai|svg|bmp|tif|tiff|srt|vtt|mogrt)$/i;
        var vidRe = /\.(mp4|mov|mxf|avi|mkv|mts|m2ts|r3d|braw|webm|wmv|flv|mpg|mpeg)$/i;

        for (var m = 0; m < loose.length; m++) {
            var it = loose[m];
            var name = String(it.name || "");
            var mPath = "";
            try { mPath = String(it.getMediaPath() || ""); } catch (e) {}
            var checkStr = mPath || name;

            try {
                if (it.isSequence && it.isSequence()) {
                    it.moveBin(bins["04_Sequences"]);
                    counts.sequences++;
                } else if (audioRe.test(checkStr)) {
                    it.moveBin(bins["02_Audio"]);
                    counts.audio++;
                } else if (gfxRe.test(checkStr)) {
                    it.moveBin(bins["03_Graphics"]);
                    counts.graphics++;
                } else if (vidRe.test(checkStr)) {
                    it.moveBin(bins["01_Footage"]);
                    counts.footage++;
                }
            } catch (e) {}
        }

        var total = counts.footage + counts.audio + counts.graphics + counts.sequences;
        if (total === 0) {
            return JSON.stringify({ ok: true, message: "ไฟล์หน้า Root ถูกจัดระเบียบเรียบร้อยอยู่แล้วครับ (ไม่มีไฟล์ค้างที่ต้องย้าย)" });
        }
        return JSON.stringify({
            ok: true,
            message:
                "จัดไฟล์เข้า Bin อัตโนมัติแล้ว **" + total + " รายการ**:\n" +
                "• `01_Footage`: " + counts.footage + "\n" +
                "• `02_Audio`: " + counts.audio + "\n" +
                "• `03_Graphics`: " + counts.graphics + "\n" +
                "• `04_Sequences`: " + counts.sequences
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "จัดไฟล์เข้า Bin ไม่สำเร็จ: " + String(err) });
    }
}

function quickGetSequenceSplitContext() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อนครับ" });
        }
        var seq = proj.activeSequence;
        var maxEnd = 0;
        var primaryMediaPath = "";
        var primaryClipStart = 0;
        var primarySourceIn = 0;
        var clipCount = 0;
        var clips = [];
        var cutMap = {};

        // Collect clips from V1 (or A1 if audio-only) for exact edited-timeline mapping & cut-point snapping
        var primaryTrack = (seq.videoTracks.numTracks > 0 && seq.videoTracks[0].clips.numItems > 0)
            ? seq.videoTracks[0]
            : (seq.audioTracks.numTracks > 0 ? seq.audioTracks[0] : null);

        if (primaryTrack) {
            for (var c = 0; c < primaryTrack.clips.numItems; c++) {
                var cl = primaryTrack.clips[c];
                var st = cl.start ? Number(cl.start.seconds) : 0;
                var en = cl.end ? Number(cl.end.seconds) : st;
                var sIn = cl.inPoint ? Number(cl.inPoint.seconds) : 0;
                var sOut = cl.outPoint ? Number(cl.outPoint.seconds) : (sIn + (en - st));
                var mp = "";
                try {
                    if (cl.projectItem) mp = String(cl.projectItem.getMediaPath() || "");
                } catch (e) {}
                clipCount++;
                if (en > maxEnd) maxEnd = en;
                if (!primaryMediaPath && mp) {
                    primaryMediaPath = mp;
                    primaryClipStart = st;
                    primarySourceIn = sIn;
                }
                clips.push({
                    startSec: Math.round(st * 1000) / 1000,
                    endSec: Math.round(en * 1000) / 1000,
                    sourceInSec: Math.round(sIn * 1000) / 1000,
                    sourceOutSec: Math.round(sOut * 1000) / 1000,
                    mediaPath: mp
                });
                var keySt = String(Math.round(st * 100));
                var keyEn = String(Math.round(en * 100));
                cutMap[keySt] = Math.round(st * 100) / 100;
                cutMap[keyEn] = Math.round(en * 100) / 100;
            }
        }

        // Also check maxEnd across all tracks
        for (var v = 0; v < seq.videoTracks.numTracks; v++) {
            var vt = seq.videoTracks[v];
            for (var vc = 0; vc < vt.clips.numItems; vc++) {
                if (vt.clips[vc].end && vt.clips[vc].end.seconds > maxEnd) {
                    maxEnd = vt.clips[vc].end.seconds;
                }
            }
        }
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var ac = 0; ac < at.clips.numItems; ac++) {
                if (at.clips[ac].end && at.clips[ac].end.seconds > maxEnd) {
                    maxEnd = at.clips[ac].end.seconds;
                }
            }
        }

        if (maxEnd <= 0) {
            return JSON.stringify({ ok: false, message: "Sequence ปัจจุบันยังไม่มีคลิปบน Timeline ครับ" });
        }

        var cutPoints = [];
        for (var k in cutMap) {
            if (cutMap.hasOwnProperty(k)) {
                var val = cutMap[k];
                if (val > 5.0 && val < maxEnd - 5.0) {
                    cutPoints.push(val);
                }
            }
        }
        cutPoints.sort(function(x, y) { return x - y; });

        return JSON.stringify({
            ok: true,
            sequenceName: String(seq.name || "Sequence"),
            totalDurationSec: Math.round(maxEnd * 100) / 100,
            primaryMediaPath: primaryMediaPath,
            primaryClipStartSec: Math.round(primaryClipStart * 100) / 100,
            primarySourceInSec: Math.round(primarySourceIn * 100) / 100,
            clipCount: clipCount,
            isEditedTimeline: clipCount > 1,
            cutPoints: cutPoints,
            clips: clips
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านข้อมูล Sequence ไม่สำเร็จ: " + String(err) });
    }
}

function quickReadTimelineCaptions() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, cues: [], message: "กรุณาเปิด Sequence ก่อน" });
        }
        var seq = proj.activeSequence;
        var cues = [];

        // 1. Try reading directly from Premiere Pro Caption Tracks (when host exposes caption text)
        try {
            if (seq.captionTracks && seq.captionTracks.numTracks > 0) {
                for (var ti = 0; ti < seq.captionTracks.numTracks; ti++) {
                    var ct = seq.captionTracks[ti];
                    if (!ct || !ct.clips) continue;
                    for (var ci = 0; ci < ct.clips.numItems; ci++) {
                        var cl = ct.clips[ci];
                        var txt = "";
                        try { txt = String(cl.name || ""); } catch (e) {}
                        if (txt) {
                            cues.push({
                                startSec: cl.start ? Math.round(Number(cl.start.seconds) * 100) / 100 : 0,
                                endSec: cl.end ? Math.round(Number(cl.end.seconds) * 100) / 100 : 0,
                                text: txt
                            });
                        }
                    }
                    if (cues.length > 0) break;
                }
            }
        } catch (e) {}

        // 2. Also scan Project Panel for any imported .srt file path as fallback
        var projectSrtPath = "";
        function findSrtInBin(item) {
            if (!item || !item.children || projectSrtPath) return;
            for (var i = 0; i < item.children.numItems; i++) {
                var ch = item.children[i];
                if (ch.type === ProjectItemType.BIN) {
                    findSrtInBin(ch);
                } else {
                    try {
                        var p = String(ch.getMediaPath() || "");
                        if (/\.srt$/i.test(p)) {
                            projectSrtPath = p;
                            return;
                        }
                    } catch (e) {}
                }
            }
        }
        try { findSrtInBin(proj.rootItem); } catch (e) {}

        return JSON.stringify({
            ok: true,
            source: cues.length > 0 ? "caption_track" : (projectSrtPath ? "project_srt" : "none"),
            cues: cues,
            projectSrtPath: projectSrtPath
        });
    } catch (err) {
        return JSON.stringify({ ok: false, cues: [], message: String(err) });
    }
}

function quickApplySplitParts(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อนครับ" });
        }
        var data = JSON.parse(payloadJson);
        var parts = data.parts || [];
        if (!parts.length) {
            return JSON.stringify({ ok: false, message: "ไม่มีรายการตอนที่จะสร้าง" });
        }
        var addMarkers = data.addMarkers !== false;
        var createSubs = data.createSubsequences !== false;
        var binName = String(data.binName || "06_Parts");

        var seq = proj.activeSequence;
        var origSeqName = String(seq.name || "Sequence");
        var origSeqId = seq.sequenceID;

        var markersAdded = 0;
        var subsCreated = 0;
        var colorPalette = [0, 6, 3, 2, 4, 7];

        if (addMarkers) {
            for (var i = 0; i < parts.length; i++) {
                var p = parts[i];
                var st = Math.max(0, Number(p.startSec || 0));
                var en = Math.max(st, Number(p.endSec || st));
                try {
                    var mk = seq.markers.createMarker(st);
                    mk.name = String(p.name || ("Part " + (i + 1)));
                    mk.comments = "ช่วงเวลา: " + st.toFixed(1) + "s - " + en.toFixed(1) + "s";
                    try { mk.setColorByIndex(colorPalette[i % colorPalette.length]); } catch (ce) {}
                    markersAdded++;
                } catch (me) {}
            }
        }

        if (createSubs) {
            var root = proj.rootItem;
            var partsBin = null;
            for (var bi = 0; bi < root.children.numItems; bi++) {
                var ch = root.children[bi];
                if (ch.type === ProjectItemType.BIN && String(ch.name) === binName) {
                    partsBin = ch;
                    break;
                }
            }
            if (!partsBin) {
                partsBin = root.createBin(binName);
            }

            var origIn = -1;
            var origOut = -1;
            try { origIn = Number(seq.getInPoint()); } catch (e) {}
            try { origOut = Number(seq.getOutPoint()); } catch (e) {}

            for (var j = 0; j < parts.length; j++) {
                var part = parts[j];
                var pStart = Math.max(0, Number(part.startSec || 0));
                var pEnd = Math.max(pStart + 0.5, Number(part.endSec || pStart + 1));
                var safeTitle = String(part.name || ("Part " + (j + 1))).replace(/[\\\/:*?"<>|]/g, " ");
                var subName = origSeqName + " - " + safeTitle;

                try {
                    proj.activeSequence = seq;
                    seq.setInPoint(pStart);
                    seq.setOutPoint(pEnd);
                    var sub = seq.createSubsequence(true);
                    if (sub) {
                        sub.name = subName;
                        try {
                            if (sub.projectItem && partsBin) {
                                sub.projectItem.moveBin(partsBin);
                            }
                        } catch (mvErr) {}
                        subsCreated++;
                    }
                } catch (subErr) {}
            }

            // Restore original sequence as active
            try {
                proj.activeSequence = seq;
                if (origSeqId && proj.openSequence) {
                    proj.openSequence(origSeqId);
                }
            } catch (e) {}
            try {
                if (origIn >= 0) seq.setInPoint(origIn);
                if (origOut > origIn && origOut >= 0) seq.setOutPoint(origOut);
            } catch (e) {}
        }

        var summary = [];
        if (addMarkers) summary.push("ปัก Marker สี **" + markersAdded + " ตอน** บน Timeline");
        if (createSubs) summary.push("สร้าง Subsequence แยก **" + subsCreated + " ตอน** เก็บไว้ใน Bin `" + binName + "`");

        return JSON.stringify({
            ok: true,
            markersAdded: markersAdded,
            subsequencesCreated: subsCreated,
            binName: binName,
            message: "✂️ แบ่งตอนเสร็จเรียบร้อย!\n• " + summary.join("\n• ")
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "แบ่งตอนไม่สำเร็จ: " + String(err) });
    }
}

function quickCaptureProjectPreset() {
    try {
        var proj = app.project;
        if (!proj) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var width = 0;
        var height = 0;
        var seqName = "";
        if (proj.activeSequence) {
            seqName = String(proj.activeSequence.name || "");
            try {
                var st = proj.activeSequence.getSettings();
                if (st) {
                    width = Number(st.videoFrameWidth || 0);
                    height = Number(st.videoFrameHeight || 0);
                }
            } catch (e) {}
        }

        var bins = [];
        var root = proj.rootItem;
        if (root && root.children) {
            for (var i = 0; i < root.children.numItems; i++) {
                var ch = root.children[i];
                if (ch.type === ProjectItemType.BIN) {
                    bins.push(String(ch.name || ""));
                }
            }
        }

        return JSON.stringify({
            ok: true,
            projectName: String(proj.name || "").replace(/\.prproj$/i, ""),
            sequenceName: seqName,
            width: width,
            height: height,
            bins: bins
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ดูดสเปกจากโปรเจกต์ไม่สำเร็จ: " + String(err) });
    }
}

function quickApplyProjectPreset(payloadJson) {
    try {
        var proj = app.project;
        if (!proj) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var data = JSON.parse(payloadJson);
        var presetName = String(data.name || "Preset");
        var width = parseInt(data.width, 10) || 0;
        var height = parseInt(data.height, 10) || 0;
        var bins = data.bins || [];
        var assetPaths = data.assetPaths || [];

        var root = proj.rootItem;
        var existingBins = {};
        for (var i = 0; i < root.children.numItems; i++) {
            var ch = root.children[i];
            if (ch.type === ProjectItemType.BIN) {
                existingBins[String(ch.name)] = ch;
            }
        }

        var binsCreated = 0;
        for (var b = 0; b < bins.length; b++) {
            var bName = String(bins[b] || "");
            if (!bName) continue;
            if (!existingBins[bName]) {
                try {
                    existingBins[bName] = root.createBin(bName);
                    binsCreated++;
                } catch (be) {}
            }
        }

        var resApplied = false;
        if (width > 0 && height > 0 && proj.activeSequence) {
            try {
                var seq = proj.activeSequence;
                var st = seq.getSettings();
                if (st) {
                    st.videoFrameWidth = width;
                    st.videoFrameHeight = height;
                    seq.setSettings(st);
                    resApplied = true;
                }
            } catch (re) {}
        }

        var assetsImported = 0;
        var validFiles = [];
        for (var a = 0; a < assetPaths.length; a++) {
            var rawPath = String(assetPaths[a] || "");
            if (!rawPath) continue;
            try {
                var f = new File(rawPath);
                if (f.exists) {
                    validFiles.push(f.fsName);
                } else {
                    var fld = new Folder(rawPath);
                    if (fld.exists) {
                        var subFiles = fld.getFiles();
                        for (var sf = 0; sf < subFiles.length; sf++) {
                            if (subFiles[sf] instanceof File) {
                                validFiles.push(subFiles[sf].fsName);
                            }
                        }
                    }
                }
            } catch (fe) {}
        }

        if (validFiles.length > 0) {
            var targetBin = existingBins["03_Graphics"] || existingBins["01_Footage"] || root;
            try {
                var okImp = proj.importFiles(validFiles, true, targetBin, false);
                if (okImp) assetsImported = validFiles.length;
            } catch (ie) {}
        }

        var summary = [];
        if (binsCreated > 0) summary.push("สร้าง Bin ใหม่ **" + binsCreated + " โฟลเดอร์**");
        else if (bins.length > 0) summary.push("โครงสร้าง Bin ครบอยู่แล้ว (" + bins.length + " โฟลเดอร์)");
        if (resApplied) summary.push("ตั้งขนาด Sequence เป็น **" + width + "x" + height + "**");
        if (assetsImported > 0) summary.push("Import ไฟล์ Asset ประจำงาน **" + assetsImported + " ไฟล์**");

        return JSON.stringify({
            ok: true,
            binsCreated: binsCreated,
            resolutionApplied: resApplied,
            assetsImported: assetsImported,
            message: "📂 ใช้งาน Preset **\"" + presetName + "\"** เรียบร้อย!\n• " + (summary.length ? summary.join("\n• ") : "ตั้งเป็น Reference Memory สำหรับ AI แล้ว")
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ใช้งาน Preset ไม่สำเร็จ: " + String(err) });
    }
}

function quickGetMusicClipMedia() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อนครับ" });
        }
        var seq = proj.activeSequence;
        var chosen = null;
        var trackLabel = "";

        // 1. Prefer selected audio clip
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var c = 0; c < at.clips.numItems; c++) {
                var cl = at.clips[c];
                if (cl.isSelected() && cl.projectItem) {
                    try {
                        if (cl.projectItem.getMediaPath()) {
                            chosen = cl;
                            trackLabel = "A" + (a + 1);
                            break;
                        }
                    } catch (e) {}
                }
            }
            if (chosen) break;
        }

        // 2. Fallback: first audio clip on A2 (BGM), then A1, then A3+
        if (!chosen) {
            var order = [];
            if (seq.audioTracks.numTracks > 1) order.push(1);
            if (seq.audioTracks.numTracks > 0) order.push(0);
            for (var t = 2; t < seq.audioTracks.numTracks; t++) order.push(t);

            for (var oi = 0; oi < order.length; oi++) {
                var tr = seq.audioTracks[order[oi]];
                for (var ci = 0; ci < tr.clips.numItems; ci++) {
                    var acl = tr.clips[ci];
                    if (acl.projectItem) {
                        try {
                            if (acl.projectItem.getMediaPath()) {
                                chosen = acl;
                                trackLabel = "A" + (order[oi] + 1);
                                break;
                            }
                        } catch (e) {}
                    }
                }
                if (chosen) break;
            }
        }

        if (!chosen) {
            return JSON.stringify({ ok: false, message: "ไม่พบคลิปเพลง/เสียงบน Timeline กรุณาวางหรือคลิกเลือกแทร็กเพลงก่อนครับ" });
        }

        return JSON.stringify({
            ok: true,
            clipName: String(chosen.name || ""),
            trackLabel: trackLabel,
            mediaPath: String(chosen.projectItem.getMediaPath() || ""),
            timelineStartSec: chosen.start ? Number(chosen.start.seconds) : 0,
            timelineEndSec: chosen.end ? Number(chosen.end.seconds) : 0,
            sourceInSec: chosen.inPoint ? Number(chosen.inPoint.seconds) : 0
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านไฟล์เพลงไม่สำเร็จ: " + String(err) });
    }
}

function quickAddBeatMarkers(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var beats = data.beats || [];
        var tStart = Number(data.timelineStartSec || 0);
        var tEnd = Number(data.timelineEndSec || 0);
        var sIn = Number(data.sourceInSec || 0);
        var seq = proj.activeSequence;

        var added = 0;
        for (var i = 0; i < beats.length; i++) {
            var tlSec = tStart + (Number(beats[i]) - sIn);
            if (tlSec < tStart || (tEnd > tStart && tlSec > tEnd)) continue;
            try {
                var mk = seq.markers.createMarker(tlSec);
                mk.name = "Beat " + (added + 1);
                try { mk.setColorByIndex(7); } catch (ce) {} // Cyan
                added++;
            } catch (me) {}
        }
        return JSON.stringify({ ok: true, added: added });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปัก Beat Marker ไม่สำเร็จ: " + String(err) });
    }
}

function quickMarkRepeatedTakes(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var groups = data.groups || [];
        var takes = data.takes || [];
        var seq = proj.activeSequence;
        var addedRed = 0;
        var addedGreen = 0;

        function shortSnippet(s) {
            var clean = String(s || "").replace(/\s+/g, " ");
            return clean.length > 28 ? clean.substring(0, 28) + "..." : clean;
        }

        if (groups.length > 0) {
            for (var gi = 0; gi < groups.length; gi++) {
                var g = groups[gi];
                var gNum = gi + 1;
                var olds = g.oldTakes || [];
                for (var oi = 0; oi < olds.length; oi++) {
                    var ot = olds[oi];
                    var st = Math.max(0, Number(ot.startSec || 0));
                    var en = Math.max(st, Number(ot.endSec || st));
                    try {
                        var mk = seq.markers.createMarker(st);
                        mk.name = "[-] ชุด " + gNum + " (ลบ): " + shortSnippet(ot.text);
                        mk.comments = "เทคเก่าชุดที่ " + gNum + " (" + st.toFixed(1) + "s - " + en.toFixed(1) + "s)\n" + String(ot.text || "");
                        if (en > st + 0.05) {
                            try { mk.end = en; } catch (eEnd1) {}
                        }
                        try { mk.setColorByIndex(1); } catch (ce1) {} // Red
                        addedRed++;
                    } catch (me1) {}
                }
                if (g.keptTake) {
                    var kt = g.keptTake;
                    var kst = Math.max(0, Number(kt.startSec || 0));
                    var ken = Math.max(kst, Number(kt.endSec || kst));
                    try {
                        var mk2 = seq.markers.createMarker(kst);
                        mk2.name = "[+] ชุด " + gNum + " (เก็บ): " + shortSnippet(kt.text);
                        mk2.comments = "เทคสุดท้ายที่เก็บ ชุดที่ " + gNum + " (" + kst.toFixed(1) + "s - " + ken.toFixed(1) + "s)\n" + String(kt.text || "");
                        if (ken > kst + 0.05) {
                            try { mk2.end = ken; } catch (eEnd2) {}
                        }
                        try { mk2.setColorByIndex(0); } catch (ce2) {} // Green
                        addedGreen++;
                    } catch (me2) {}
                }
            }
            return JSON.stringify({
                ok: true,
                added: addedRed + addedGreen,
                addedRed: addedRed,
                addedGreen: addedGreen,
                message:
                    "ปัก Marker เทคซ้ำแบบคู่สีพร้อมแถบความยาวเรียบร้อย!\n" +
                    "• 🔴 **สีแดง (เทคเก่าเตรียมลบ):** " + addedRed + " ช่วง\n" +
                    "• 🟢 **สีเขียว (เทคสุดท้ายที่เก็บ):** " + addedGreen + " ช่วง"
            });
        }

        // Fallback for legacy flat takes array
        for (var i = 0; i < takes.length; i++) {
            var tk = takes[i];
            var st2 = Math.max(0, Number(tk.startSec || 0));
            var en2 = Math.max(st2, Number(tk.endSec || st2));
            try {
                var mk3 = seq.markers.createMarker(st2);
                mk3.name = "[-] เทคซ้ำ #" + (i + 1) + ": " + shortSnippet(tk.text);
                mk3.comments = String(tk.text || "") + " (" + st2.toFixed(1) + "s - " + en2.toFixed(1) + "s)";
                if (en2 > st2 + 0.05) {
                    try { mk3.end = en2; } catch (eEnd3) {}
                }
                try { mk3.setColorByIndex(1); } catch (ce3) {} // Red
                addedRed++;
            } catch (me3) {}
        }
        return JSON.stringify({
            ok: true,
            added: addedRed,
            message: "🔴 ปัก Marker สีแดงตรงเทคพูดซ้ำให้แล้ว **" + addedRed + " ช่วง** บน Timeline!"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปัก Marker เทคซ้ำไม่สำเร็จ: " + String(err) });
    }
}

function quickMarkFillers(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var items = data.items || [];
        var seq = proj.activeSequence;
        var maxMarkers = 200;
        var limit = Math.min(items.length, maxMarkers);
        var added = 0;

        function shortSnippet(s) {
            var clean = String(s || "").replace(/\s+/g, " ");
            return clean.length > 32 ? clean.substring(0, 32) + "..." : clean;
        }

        for (var i = 0; i < limit; i++) {
            var it = items[i];
            var st = Math.max(0, Number(it.startSec || 0));
            var en = Math.max(st, Number(it.endSec || st));
            var w = String(it.word || "เอ่อ/อ่า");
            try {
                var mk = seq.markers.createMarker(st);
                mk.name = "[เอ่อ/อ่า] " + w + (it.cuttable ? "" : " (กลางประโยค)");
                mk.comments =
                    shortSnippet(it.text) +
                    "\n(" + st.toFixed(1) + "s - " + en.toFixed(1) + "s)" +
                    (it.cuttable ? " [ตัดช่วงนี้ได้]" : " [อยู่กลางประโยค - แนะนำลบเฉพาะข้อความซับ]");
                if (en > st + 0.05) {
                    try { mk.end = en; } catch (eEnd) {}
                }
                try { mk.setColorByIndex(3); } catch (ce) {} // Orange
                added++;
            } catch (me) {}
        }
        var capNote = items.length > maxMarkers ? "\n*(จำกัดปักสูงสุด " + maxMarkers + " จุดแรกเพื่อไม่ให้ Premiere หน่วง)*" : "";
        return JSON.stringify({
            ok: true,
            added: added,
            message: "🟠 ปัก Marker สีส้มชี้จุดคำว่า เอ่อ/อ่า บน Timeline แล้ว **" + added + " จุด**!" + capNote
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปัก Marker เอ่อ/อ่า ไม่สำเร็จ: " + String(err) });
    }
}

function quickRippleCutTimelineRanges(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        app.enableQE();
        var seq = proj.activeSequence;
        var qeSeq = qe.project.getActiveSequence();
        if (!qeSeq) {
            return JSON.stringify({ ok: false, message: "ไม่สามารถเข้าถึง QE Active Sequence ได้" });
        }

        var data = JSON.parse(payloadJson);
        var raw = data.ranges || [];
        var itemLabel = String(data.label || "เทคพูดซ้ำ");
        var clearExistingCaptions = (data.clearExistingCaptions !== false);
        if (!raw.length) {
            return JSON.stringify({ ok: true, removedCount: 0, savedSec: 0, cutRanges: [], hadCaptions: false, message: "ไม่มีช่วงที่จะตัดออก" });
        }

        // Guard: Active Caption/Subtitle tracks block Premiere's Ripple Delete and cause gaps/desync.
        try {
            if (seq.captionTracks && seq.captionTracks.numTracks > 0) {
                for (var cti = 0; cti < seq.captionTracks.numTracks; cti++) {
                    var ct = seq.captionTracks[cti];
                    if (ct && ct.clips && ct.clips.numItems > 0) {
                        return JSON.stringify({
                            ok: false,
                            blockedByCaptions: true,
                            message:
                                "⚠️ พบแทร็กซับ (C1 / Subtitle) วางค้างอยู่บน Timeline ซึ่งจะบล็อกการดึงคลิปชิดของ Premiere Pro!\n\n" +
                                "👉 **วิธีแก้ใน 1 คลิก:** คลิกขวาที่หัวแทร็ก **C1 (Subtitle)** → เลือก **Delete Track** แล้วกดตัดใหม่อีกครั้งครับ\n" +
                                "*(หลังตัดเสร็จ กด `💬 ทำซับ SRT` เพื่อวางซับฉบับสะอาดที่ซิงก์เวลาแล้วได้ทันที 0 Token)*"
                        });
                    }
                }
            }
        } catch (eCap) {}

        // Normalize and merge overlapping ranges, then sort descending (right-to-left)
        var sorted = [];
        for (var i = 0; i < raw.length; i++) {
            var s = Math.max(0, Number(raw[i].startSec || 0));
            var e = Math.max(s, Number(raw[i].endSec || s));
            if (e - s >= 0.15) {
                sorted.push({ start: s, end: e });
            }
        }
        sorted.sort(function(a, b) { return a.start - b.start; });
        var merged = [];
        for (var m = 0; m < sorted.length; m++) {
            if (!merged.length || sorted[m].start > merged[merged.length - 1].end + 0.08) {
                merged.push({ start: sorted[m].start, end: sorted[m].end });
            } else if (sorted[m].end > merged[merged.length - 1].end) {
                merged[merged.length - 1].end = sorted[m].end;
            }
        }
        merged.sort(function(a, b) { return b.start - a.start; });

        var settings = seq.getSettings();
        var frameRate = settings.videoFrameRate;
        var displayFormat = settings.videoDisplayFormat;
        var TICKS_PER_SEC = 254016000000;

        function secToTC(sec) {
            var tm = new Time();
            tm.ticks = String(Math.round(sec * TICKS_PER_SEC));
            return tm.getFormatted(frameRate, displayFormat);
        }

        function removeSliceRipple(track, mid, expectedDur) {
            if (!track) return null;
            try { if (track.isLocked && track.isLocked()) return null; } catch (e) {}
            for (var ci = track.clips.numItems - 1; ci >= 0; ci--) {
                var cl = track.clips[ci];
                var cs = cl.start.seconds;
                var ce = cl.end.seconds;
                if (mid >= cs && mid <= ce) {
                    var cd = ce - cs;
                    if (cd <= expectedDur + 0.45) {
                        cl.remove(true, true);
                        return { start: cs, end: ce, dur: cd };
                    }
                    break;
                }
            }
            return null;
        }

        var vTrack = seq.videoTracks.numTracks > 0 ? seq.videoTracks[0] : null;
        var aTrack = seq.audioTracks.numTracks > 0 ? seq.audioTracks[0] : null;
        var removed = 0;
        var savedSec = 0;
        var cutRanges = [];

        // Right-to-left native Ripple Delete (linked V1+A1 delete & ripple atomically -> 0 gaps, 0 desync)
        for (var k = 0; k < merged.length; k++) {
            var r = merged[k];
            var dur = r.end - r.start;
            qeSeq.razor(secToTC(r.end));
            qeSeq.razor(secToTC(r.start));
            var mid = (r.start + r.end) / 2.0;
            var rv = removeSliceRipple(vTrack, mid, dur);
            // If V1+A1 were linked, V1 ripple already removed A1; only remove A1/A2 if still present at mid
            var ra = removeSliceRipple(aTrack, mid, dur);
            for (var ai = 1; ai < seq.audioTracks.numTracks; ai++) {
                try { removeSliceRipple(seq.audioTracks[ai], mid, dur); } catch (ae) {}
            }
            var refCut = rv || ra;
            if (refCut) {
                removed++;
                savedSec += refCut.dur;
                cutRanges.push({ startSec: refCut.start, endSec: refCut.end });
            }
        }

        cutRanges.sort(function(a, b) { return a.startSec - b.startSec; });
        savedSec = Math.round(savedSec * 100) / 100;
        return JSON.stringify({
            ok: true,
            removedCount: removed,
            savedSec: savedSec,
            cutRanges: cutRanges,
            hadCaptions: false,
            message: "✂️ ตัด" + itemLabel + "และดึงชิดเรียบร้อย **" + removed + " ช่วง** (สั้นลง **" + savedSec + " วิ**)\n*(กด Ctrl+Z ย้อนกลับได้ทันที)*"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ตัดช่วงบน Timeline ไม่สำเร็จ: " + String(err) });
    }
}

function quickCreateSequenceBackup(tagLabel) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var origSeq = proj.activeSequence;
        var origId = origSeq.sequenceID;
        var origName = String(origSeq.name || "Sequence");

        // Record existing sequence IDs before cloning
        var beforeIds = {};
        for (var i = 0; i < proj.sequences.numSequences; i++) {
            beforeIds[String(proj.sequences[i].sequenceID)] = true;
        }

        // Clone active sequence
        origSeq.clone();

        // Find the newly cloned sequence
        var clonedSeq = null;
        for (var j = 0; j < proj.sequences.numSequences; j++) {
            var s = proj.sequences[j];
            if (!beforeIds[String(s.sequenceID)]) {
                clonedSeq = s;
                break;
            }
        }
        if (!clonedSeq) {
            return JSON.stringify({ ok: false, message: "ไม่พบ Sequence สำรองหลังการโคลน" });
        }

        // Format local timestamp HH-MM-SS
        var now = new Date();
        function pad2(n) { return n < 10 ? "0" + n : String(n); }
        var stamp = pad2(now.getHours()) + ":" + pad2(now.getMinutes()) + ":" + pad2(now.getSeconds());
        var tag = tagLabel ? (" " + String(tagLabel)) : "";
        var backupName = origName + " [Backup" + tag + " " + stamp + "]";
        clonedSeq.name = backupName;

        // Ensure Bin 99_Backup exists and move cloned sequence there
        var root = proj.rootItem;
        var backupBin = null;
        for (var b = 0; b < root.children.numItems; b++) {
            var ch = root.children[b];
            if (ch.type === ProjectItemType.BIN && String(ch.name) === "99_Backup") {
                backupBin = ch;
                break;
            }
        }
        if (!backupBin) {
            backupBin = root.createBin("99_Backup");
        }
        try {
            if (clonedSeq.projectItem && backupBin) {
                clonedSeq.projectItem.moveBin(backupBin);
            }
        } catch (mvErr) {}

        // Keep original sequence active
        try {
            proj.activeSequence = origSeq;
            if (proj.openSequence) proj.openSequence(origId);
        } catch (e) {}

        return JSON.stringify({
            ok: true,
            backupSequenceId: String(clonedSeq.sequenceID),
            backupName: backupName,
            originalSequenceId: String(origId),
            originalName: origName
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "สำรอง Sequence ไม่สำเร็จ: " + String(err) });
    }
}

function quickRestoreSequenceBackup(payloadJson) {
    try {
        var proj = app.project;
        if (!proj) {
            return JSON.stringify({ ok: false, message: "ยังไม่ได้เปิดโปรเจกต์ใน Premiere Pro" });
        }
        var data = JSON.parse(payloadJson);
        var targetId = String(data.backupSequenceId || "");
        var targetName = String(data.backupName || "");

        var found = null;
        for (var i = 0; i < proj.sequences.numSequences; i++) {
            var s = proj.sequences[i];
            if (targetId && String(s.sequenceID) === targetId) {
                found = s;
                break;
            }
        }
        if (!found && targetName) {
            for (var j = 0; j < proj.sequences.numSequences; j++) {
                var s2 = proj.sequences[j];
                if (String(s2.name) === targetName) {
                    found = s2;
                    break;
                }
            }
        }
        if (!found) {
            return JSON.stringify({ ok: false, message: "ไม่พบ Sequence สำรองในโปรเจกต์ (อาจถูกลบไปแล้ว)" });
        }

        try {
            if (proj.openSequence) proj.openSequence(found.sequenceID);
            proj.activeSequence = found;
        } catch (e) {}

        return JSON.stringify({
            ok: true,
            restoredName: String(found.name),
            message: "↩️ ย้อนกลับไปเปิด Sequence สำรอง **\"" + String(found.name) + "\"** เรียบร้อยแล้ว! (สภาพก่อนตัด 100%)"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "กู้คืน Sequence สำรองไม่สำเร็จ: " + String(err) });
    }
}

function quickGetAudioClipsForPeakCheck() {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var seq = proj.activeSequence;
        var REF_0DB = 0.17782794;

        var hasSelected = false;
        for (var a = 0; a < seq.audioTracks.numTracks; a++) {
            var at = seq.audioTracks[a];
            for (var c = 0; c < at.clips.numItems; c++) {
                if (at.clips[c].isSelected()) {
                    hasSelected = true;
                    break;
                }
            }
            if (hasSelected) break;
        }

        var clips = [];
        var scopeLabel = hasSelected ? "คลิปเสียงที่เลือก" : "คลิปเสียงทุกแทร็กที่เปิดอยู่";

        for (var ti = 0; ti < seq.audioTracks.numTracks; ti++) {
            var track = seq.audioTracks[ti];
            try { if (track.isLocked && track.isLocked()) continue; } catch (e1) {}
            try { if (!hasSelected && track.isMuted && track.isMuted()) continue; } catch (e2) {}

            for (var ci = 0; ci < track.clips.numItems; ci++) {
                var clip = track.clips[ci];
                if (hasSelected && !clip.isSelected()) continue;
                var mp = "";
                try {
                    if (clip.projectItem && clip.projectItem.getMediaPath) {
                        mp = String(clip.projectItem.getMediaPath() || "");
                    }
                } catch (e3) {}
                if (!mp) continue;

                var currentVolumeDb = 0.0;
                if (clip.components) {
                    for (var compI = 0; compI < clip.components.numItems; compI++) {
                        var comp = clip.components[compI];
                        if (String(comp.displayName) === "Volume" && comp.properties) {
                            for (var p = 0; p < comp.properties.numItems; p++) {
                                var prop = comp.properties[p];
                                if (String(prop.displayName) === "Level") {
                                    var cur = 0.17782794;
                                    try {
                                        if (prop.isTimeVarying && prop.isTimeVarying() && clip.inPoint && prop.getValueAtTime) {
                                            cur = Number(prop.getValueAtTime(clip.inPoint));
                                        } else {
                                            cur = Number(prop.getValue());
                                        }
                                    } catch (eVol) {
                                        cur = Number(prop.getValue());
                                    }
                                    if (cur <= 0.00001) {
                                        currentVolumeDb = -96.0;
                                    } else {
                                        currentVolumeDb = Math.round((20 * Math.log(cur / REF_0DB) / Math.LN10) * 100) / 100;
                                    }
                                    break;
                                }
                            }
                            break;
                        }
                    }
                }

                var inSec = 0;
                var outSec = 0;
                try { if (clip.inPoint) inSec = Number(clip.inPoint.seconds || 0); } catch (e4) {}
                try { if (clip.outPoint) outSec = Number(clip.outPoint.seconds || 0); } catch (e5) {}

                clips.push({
                    trackIndex: ti,
                    clipIndex: ci,
                    name: String(clip.name || ""),
                    mediaPath: mp,
                    inSec: inSec,
                    outSec: outSec,
                    currentVolumeDb: currentVolumeDb
                });
            }
        }

        if (!clips.length) {
            return JSON.stringify({ ok: false, message: "ไม่พบคลิปเสียงบน Timeline ที่มีไฟล์สื่อ" });
        }

        return JSON.stringify({
            ok: true,
            scopeLabel: scopeLabel,
            clips: clips
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "อ่านคลิปเสียงไม่สำเร็จ: " + String(err) });
    }
}

function quickApplyAudioPeakCeiling(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var plans = data.plans || [];
        var seq = proj.activeSequence;
        var REF_0DB = 0.17782794;
        var TICKS_PER_SEC = 254016000000;
        var updatedClips = 0;
        var keyframedClips = 0;
        var wholeClips = 0;
        var totalKeyframes = 0;

        for (var i = 0; i < plans.length; i++) {
            var pl = plans[i];
            var ti = parseInt(pl.trackIndex, 10);
            var ci = parseInt(pl.clipIndex, 10);
            if (isNaN(ti) || isNaN(ci) || ti < 0 || ti >= seq.audioTracks.numTracks) continue;
            var track = seq.audioTracks[ti];
            if (!track || ci < 0 || ci >= track.clips.numItems) continue;
            var clip = track.clips[ci];
            if (!clip || !clip.components) continue;

            var levelProp = null;
            for (var compI = 0; compI < clip.components.numItems; compI++) {
                var comp = clip.components[compI];
                if (String(comp.displayName) === "Volume" && comp.properties) {
                    for (var p = 0; p < comp.properties.numItems; p++) {
                        if (String(comp.properties[p].displayName) === "Level") {
                            levelProp = comp.properties[p];
                            break;
                        }
                    }
                    break;
                }
            }
            if (!levelProp) continue;

            if (pl.mode === "keyframes" && pl.keyframes && pl.keyframes.length > 0) {
                try {
                    if (levelProp.isTimeVarying && levelProp.isTimeVarying() && clip.inPoint && clip.outPoint && levelProp.removeKeyRange) {
                        try { levelProp.removeKeyRange(clip.inPoint, clip.outPoint, 1); } catch (eClr) {}
                    }
                    levelProp.setTimeVarying(true);
                    var addedHere = 0;
                    for (var k = 0; k < pl.keyframes.length; k++) {
                        var kf = pl.keyframes[k];
                        var t = new Time();
                        t.ticks = String(Math.round(Number(kf.timeSec) * TICKS_PER_SEC));
                        var amp = Math.max(0.0, Math.min(1.0, REF_0DB * Math.pow(10, Number(kf.volumeDb) / 20)));
                        try { levelProp.addKey(t); } catch (eAdd) {}
                        try {
                            levelProp.setValueAtKey(t, amp, 1);
                            addedHere++;
                        } catch (eSet1) {
                            try {
                                levelProp.setValueAtTime(t, amp, 1);
                                addedHere++;
                            } catch (eSet2) {}
                        }
                    }
                    if (addedHere > 0) {
                        updatedClips++;
                        keyframedClips++;
                        totalKeyframes += addedHere;
                    }
                } catch (eKf) {}
            } else if (pl.mode === "clip_volume") {
                var targetVolDb = Number(pl.newVolumeDb);
                if (isNaN(targetVolDb)) continue;
                var nextVal = Math.max(0.0, Math.min(1.0, REF_0DB * Math.pow(10, targetVolDb / 20)));
                try {
                    if (levelProp.isTimeVarying && levelProp.isTimeVarying()) {
                        levelProp.setTimeVarying(false);
                    }
                } catch (eTv) {}
                levelProp.setValue(nextVal, true);
                updatedClips++;
                wholeClips++;
            }
        }

        return JSON.stringify({
            ok: true,
            updated: updatedClips,
            keyframedClips: keyframedClips,
            wholeClips: wholeClips,
            totalKeyframes: totalKeyframes
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "ปรับเพดานเสียงไม่สำเร็จ: " + String(err) });
    }
}

function quickPlaceCleanedAudioOnTrackA2(payloadJson) {
    try {
        var proj = app.project;
        if (!proj || !proj.activeSequence) {
            return JSON.stringify({ ok: false, message: "กรุณาเปิด Sequence ก่อน" });
        }
        var data = JSON.parse(payloadJson);
        var cleanPath = String(data.cleanPath || "");
        var sourceMediaPath = String(data.sourceMediaPath || "");
        if (!cleanPath) {
            return JSON.stringify({ ok: false, message: "ไม่พบไฟล์เสียงที่คลีนแล้ว" });
        }

        function normPath(p) {
            return String(p || "").replace(/\\/g, "/").toLowerCase();
        }
        var normClean = normPath(cleanPath);
        var normSrc = normPath(sourceMediaPath);

        // Find or create 05_CleanAudio bin
        var targetBin = null;
        for (var b = 0; b < proj.rootItem.children.numItems; b++) {
            var ch = proj.rootItem.children[b];
            if (ch && ch.type === 2 && String(ch.name) === "05_CleanAudio") {
                targetBin = ch;
                break;
            }
        }
        if (!targetBin) {
            try { targetBin = proj.rootItem.createBin("05_CleanAudio"); } catch (eBin) { targetBin = proj.rootItem; }
        }

        function findProjectItemByMediaPath(container, targetNorm) {
            if (!container || !container.children) return null;
            for (var i = 0; i < container.children.numItems; i++) {
                var it = container.children[i];
                if (!it) continue;
                if (it.type === 2) {
                    var found = findProjectItemByMediaPath(it, targetNorm);
                    if (found) return found;
                } else {
                    try {
                        var mp = it.getMediaPath ? it.getMediaPath() : "";
                        if (mp && normPath(mp) === targetNorm) return it;
                    } catch (eMp) {}
                }
            }
            return null;
        }

        var cleanItem = findProjectItemByMediaPath(proj.rootItem, normClean);
        if (!cleanItem) {
            proj.importFiles([cleanPath], true, targetBin, false);
            cleanItem = findProjectItemByMediaPath(targetBin, normClean) || findProjectItemByMediaPath(proj.rootItem, normClean);
        } else {
            try { if (cleanItem.refreshMedia) cleanItem.refreshMedia(); } catch (eRef) {}
        }

        if (!cleanItem) {
            return JSON.stringify({ ok: false, message: "นำเข้าไฟล์เสียงที่คลีนแล้วไม่สำเร็จ" });
        }

        var seq = proj.activeSequence;
        if (seq.audioTracks.numTracks < 2) {
            try {
                app.enableQE();
                var qeSeq = qe.project.getActiveSequence();
                if (qeSeq) qeSeq.addTracks(0, 0, 1, 1);
            } catch (eAddT) {}
        }
        if (seq.audioTracks.numTracks < 2) {
            return JSON.stringify({ ok: false, message: "Sequence มีแทร็กเสียงไม่พอ (ต้องมีอย่างน้อย A1 และ A2)" });
        }

        var srcTrack = seq.audioTracks[0];
        var dstTrack = seq.audioTracks[1];
        var placed = 0;

        for (var ci = 0; ci < srcTrack.clips.numItems; ci++) {
            var clip = srcTrack.clips[ci];
            if (!clip || !clip.projectItem) continue;
            var cmp = "";
            try { cmp = clip.projectItem.getMediaPath ? clip.projectItem.getMediaPath() : ""; } catch (eC) {}
            if (normSrc && cmp && normPath(cmp) !== normSrc) continue;

            try {
                if (clip.inPoint && clip.outPoint && cleanItem.setInPoint && cleanItem.setOutPoint) {
                    cleanItem.setInPoint(String(clip.inPoint.ticks), 4);
                    cleanItem.setOutPoint(String(clip.outPoint.ticks), 4);
                }
                dstTrack.overwriteClip(cleanItem, clip.start);
                placed++;
            } catch (ePlace) {}
        }

        try { if (cleanItem.clearInPoint) cleanItem.clearInPoint(); } catch (eCi) {}
        try { if (cleanItem.clearOutPoint) cleanItem.clearOutPoint(); } catch (eCo) {}

        var mutedA1 = false;
        if (placed > 0) {
            try {
                srcTrack.setMute(1);
                mutedA1 = true;
            } catch (eMute) {}
        }

        return JSON.stringify({
            ok: placed > 0,
            placed: placed,
            mutedA1: mutedA1,
            message: placed > 0
                ? "วางเสียงคลีน Studio ลงแทร็ก **A2** ตรงรอยตัดเดิม **" + placed + " ท่อน** เป๊ะ!" + (mutedA1 ? " (Mute แทร็ก **A1** เดิมไว้ให้แล้ว กดสลับ Mute เทียบเสียง Before/After ได้ทันที)" : "")
                : "ไม่พบคลิปบนแทร็ก A1 ที่ตรงกับไฟล์เสียงนี้"
        });
    } catch (err) {
        return JSON.stringify({ ok: false, message: "วางเสียงคลีนบนแทร็ก A2 ไม่สำเร็จ: " + String(err) });
    }
}
