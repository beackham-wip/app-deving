(() => {
  const BRIDGE_URL = "http://127.0.0.1:47821";

  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const speedModeSelect = document.getElementById("speedMode");
  const oneShotToggle = document.getElementById("oneShotToggle");
  const contextToggle = document.getElementById("contextToggle");
  const settingsToggle = document.getElementById("settingsToggle");
  const settingsDrawer = document.getElementById("settingsDrawer");
  const engineSelect = document.getElementById("engineSelect");
  const geminiKeyInput = document.getElementById("geminiKeyInput");
  const geminiModelSelect = document.getElementById("geminiModelSelect");
  const saveSettingsBtn = document.getElementById("saveSettingsBtn");
  const settingsStatus = document.getElementById("settingsStatus");
  const newChatBtn = document.getElementById("newChatBtn");
  const premiereContextText = document.getElementById("premiereContextText");
  const sessionTokenBadge = document.getElementById("sessionTokenBadge");
  const refreshCtxBtn = document.getElementById("refreshCtxBtn");
  const messagesEl = document.getElementById("messages");
  const welcomeEl = document.getElementById("welcome");
  const promptInput = document.getElementById("promptInput");
  const sendBtn = document.getElementById("sendBtn");
  const sendBtnIcon = document.getElementById("sendBtnIcon");
  const pipelineDrawer = document.getElementById("pipelineDrawer");
  const pipelineToggleBtn = document.getElementById("pipelineToggleBtn");
  const pipelineCloseBtn = document.getElementById("pipelineCloseBtn");
  const runPipelineBtn = document.getElementById("runPipelineBtn");
  const pipeVad = document.getElementById("pipeVad");
  const pipeFillers = document.getElementById("pipeFillers");
  const pipeDenoise = document.getElementById("pipeDenoise");
  const pipeCrossfade = document.getElementById("pipeCrossfade");
  const pipeSrt = document.getElementById("pipeSrt");

  let isStreaming = false;
  let abortController = null;
  let includeContext = true;
  let oneShotMode = false;
  let activeEngine = "agy";
  let latestPremiereCtx = null;
  let sessionTokens = 0;
  let sessionTurns = 0;

  function formatTokens(n) {
    if (!n || n <= 0) return "0 tok";
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k tok`;
    return `${n} tok`;
  }

  function updateSessionTokenUI() {
    if (sessionTokenBadge) {
      sessionTokenBadge.textContent = formatTokens(sessionTokens);
      const shouldWarn = sessionTurns >= 5 || sessionTokens >= 45000;
      sessionTokenBadge.classList.toggle("warn", shouldWarn);
      newChatBtn.classList.toggle("warn-reset", shouldWarn);
      if (shouldWarn) {
        newChatBtn.title = "แชทเริ่มยาวแล้ว กด + ใหม่ เพื่อประหยัด Token";
      } else {
        newChatBtn.title = "เริ่มแชทใหม่ (ประหยัด Token)";
      }
    }
  }

  // --- CEP ExtendScript helper ---
  function evalExtendScript(script) {
    return new Promise((resolve) => {
      if (window.__adobe_cep__ && typeof window.__adobe_cep__.evalScript === "function") {
        window.__adobe_cep__.evalScript(script, (res) => resolve(res));
      } else {
        resolve(null);
      }
    });
  }

  async function refreshPremiereContext() {
    if (!window.__adobe_cep__) {
      premiereContextText.textContent = "Preview Mode (นอก Premiere Pro)";
      latestPremiereCtx = null;
      return null;
    }
    try {
      const raw = await evalExtendScript("getQuickPremiereContext()");
      if (!raw || raw === "EvalScript error.") {
        premiereContextText.textContent = "Premiere Pro: ยังไม่พบโปรเจกต์";
        latestPremiereCtx = null;
        return null;
      }
      const data = JSON.parse(raw);
      if (data.ok) {
        latestPremiereCtx = data;
        const seqPart = data.activeSequence ? ` • Seq: ${data.activeSequence}` : " • ไม่มี Sequence ที่เปิด";
        const timePart = data.playheadSeconds !== null ? ` (${data.playheadSeconds}s)` : "";
        premiereContextText.textContent = `${data.projectName || "Untitled"}${seqPart}${timePart}`;
        return data;
      } else {
        premiereContextText.textContent = `Premiere Pro: ${data.error || "ไม่มีโปรเจกต์"}`;
        latestPremiereCtx = null;
        return null;
      }
    } catch (e) {
      premiereContextText.textContent = "Premiere Pro: อ่านข้อมูลไม่สำเร็จ";
      latestPremiereCtx = null;
      return null;
    }
  }

  // --- Bridge health check ---
  async function checkBridgeHealth() {
    try {
      const res = await fetch(`${BRIDGE_URL}/health`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!isStreaming) {
        statusDot.className = data.ready ? "status-dot ok" : "status-dot busy";
        statusText.textContent = data.ready ? "พร้อมใช้งาน (เชื่อม 453 tools ค้างไว้)" : "กำลังเชื่อม Antigravity...";
      }
      return true;
    } catch (e) {
      if (!isStreaming) {
        statusDot.className = "status-dot err";
        statusText.textContent = "ยังไม่เปิด Bridge Server";
      }
      return false;
    }
  }

  // --- Simple safe markdown renderer ---
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function renderMarkdown(text) {
    let html = escapeHtml(text);
    // Code blocks ```...```
    html = html.replace(/```(\w*)\n?([\s\S]*?)```/g, (_, _lang, code) => {
      return `<pre><code>${code.trim()}</code></pre>`;
    });
    // Inline code `...`
    html = html.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    // Bold **...**
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return html;
  }

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideWelcome() {
    if (welcomeEl) welcomeEl.style.display = "none";
  }

  function appendUserMessage(text) {
    hideWelcome();
    const wrap = document.createElement("div");
    wrap.className = "msg user";
    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;
    wrap.appendChild(bubble);
    messagesEl.appendChild(wrap);
    scrollToBottom();
  }

  function createAssistantMessage() {
    hideWelcome();
    const wrap = document.createElement("div");
    wrap.className = "msg assistant";

    const activityList = document.createElement("div");
    activityList.className = "activity-list";
    wrap.appendChild(activityList);

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = "...";
    wrap.appendChild(bubble);

    const meta = document.createElement("div");
    meta.className = "msg-meta";
    wrap.appendChild(meta);

    messagesEl.appendChild(wrap);
    scrollToBottom();

    return {
      wrap,
      activityList,
      bubble,
      meta,
      rawText: "",
      addTool(name) {
        const str = String(name || "").trim();
        // Hide noisy internal MCP schema JSON file reads
        if (/^File\s+.*(?:\.gemini|antigravity-cli)[\\/].*\.json$/i.test(str)) {
          return;
        }
        // Format MCP tool names cleanly
        let display = str;
        const mcpMatch = str.match(/^MCP\s+Tool\s+(.+)$/i);
        if (mcpMatch) {
          display = `Premiere: ${mcpMatch[1].trim()}`;
        }
        // Deduplicate identical consecutive badges
        const last = activityList.lastElementChild;
        if (last && last.dataset.toolLabel === display) {
          return;
        }
        const item = document.createElement("div");
        item.className = "activity-item";
        item.dataset.toolLabel = display;
        item.textContent = `⚙ ${display}`;
        activityList.appendChild(item);
        scrollToBottom();
      },
      setThinking(note) {
        let th = activityList.querySelector(".activity-item.thought");
        if (!th) {
          th = document.createElement("div");
          th.className = "activity-item thought";
          activityList.prepend(th);
        }
        th.textContent = `💭 ${note}`;
        scrollToBottom();
      },
      appendToken(chunk) {
        const th = activityList.querySelector(".activity-item.thought");
        if (th) th.remove();
        this.rawText += chunk;
        bubble.innerHTML = renderMarkdown(this.rawText);
        scrollToBottom();
      },
      setMeta(text, isZeroToken = false) {
        meta.textContent = text;
        meta.classList.toggle("zero-token", isZeroToken);
        scrollToBottom();
      },
      setError(errText) {
        wrap.className = "msg assistant error";
        bubble.textContent = `เกิดข้อผิดพลาด: ${errText}`;
        scrollToBottom();
      }
    };
  }

  function setStreamingState(streaming) {
    isStreaming = streaming;
    if (streaming) {
      statusDot.className = "status-dot busy";
      statusText.textContent = "Agent กำลังทำงาน...";
      sendBtn.classList.add("stop");
      sendBtnIcon.textContent = "■";
      sendBtn.title = "หยุดการตอบ";
    } else {
      sendBtn.classList.remove("stop");
      sendBtnIcon.textContent = "↑";
      sendBtn.title = "ส่งข้อความ (Enter)";
      checkBridgeHealth();
    }
  }

  // --- 0-Token Natural Command Router ---
  function matchZeroTokenCommand(text) {
    const t = text.trim().toLowerCase();
    if (/^(เซฟ|save|เซฟโปรเจกต์|save project)$/.test(t)) {
      return { type: "jsx", fn: "quickSaveProject", label: "เซฟโปรเจกต์" };
    }
    if (/^(ใส่\s*marker|ปัก\s*marker|marker|เพิ่ม\s*marker)$/.test(t)) {
      return { type: "jsx", fn: "quickAddMarker", label: "ใส่ Marker" };
    }
    if (/^(สร้าง\s*bin|สร้าง\s*bin\s*มาตรฐาน|create bins|จัด\s*bin|จัดไฟล์|จัดไฟล์เข้า\s*bin|sort bins)$/.test(t)) {
      return { type: "jsx", fn: "quickAutoSortBins", label: "จัดไฟล์เข้า Bin" };
    }
    if (/^(ซูมสลับคัต|ซูมสลับ|punch\s*in|punch-in|ซูม\s*punch)$/.test(t)) {
      return { type: "jsx", fn: "quickPunchInZoom", label: "ซูมสลับคัต" };
    }
    if (/^(ตัดเงียบทิ้ง|ตัดเงียบออก|ตัดช่วงเงียบทิ้ง|jump\s*cut|jumpcut)$/.test(t)) {
      return { type: "local", action: "localJumpcut", label: "ตัดเงียบทิ้ง (Auto Jump-Cut)" };
    }
    if (/^(ตัดเสียงแทรก|ตัดช่วงไม่พูด|ตัดเสียงรบกวนช่วงไม่พูด|vad\s*cut|vad)$/.test(t)) {
      return { type: "local", action: "localVadCut", label: "ตัดเสียงแทรก (Silero VAD)" };
    }
    if (/^(ตัดเอ่อ|ตัดเอ่ออ่า|ตัดเอ่อ\/อ่า|ตัดคำฟุ่มเฟือย|cut\s*fillers|fillers)$/.test(t)) {
      return { type: "local", action: "localFillers", label: "ตัดเอ่อ/อ่า (Whisper Local)" };
    }
    if (/^(คลีนเสียง|ลดเสียงรบกวน|ล้างเสียง|denoise|clean\s*audio)$/.test(t)) {
      return { type: "jsx", fn: "quickCleanAudioOnTimeline", label: "คลีนเสียงบน Timeline (DeNoise)" };
    }
    if (/^(crossfade|ใส่\s*crossfade|แก้เสียงแป๊ะ|เสียงแป๊ะ|audio\s*crossfade)$/.test(t)) {
      return { type: "jsx", fn: "quickAddAudioCrossfade", label: "ใส่ Crossfade รอยต่อเสียง" };
    }
    if (/^(ตัดหยาบ|ตัดหยาบอัตโนมัติ|auto\s*rough\s*cut|rough\s*cut|pipeline)$/.test(t)) {
      return { type: "pipeline", label: "Auto-Rough Cut (1-Click Pipeline)" };
    }
    if (/^(?:ใส่\s*)?(?:cross\s*dissolve|ครอสดิสโซลฟ์|ทรานซิชัน|transition)$/.test(t)) {
      return { type: "jsx", fn: "quickAddCrossDissolve", label: "ใส่ Cross Dissolve" };
    }
    // Sequence Resolution / Aspect Ratio (e.g. "เปลี่ยนเป็น 9:16", "แนวตั้ง", "4K", "1080x1920")
    const mCustomRes = t.match(/^(?:เปลี่ยน(?:ขนาด|ความละเอียด)?(?:เป็น)?|ตั้ง(?:ค่า)?(?:เป็น)?|ปรับ(?:ขนาด|ความละเอียด)?(?:เป็น)?|res|resolution)?\s*(\d{3,4})\s*[x×]\s*(\d{3,4})$/);
    if (mCustomRes) {
      const w = Number(mCustomRes[1]);
      const h = Number(mCustomRes[2]);
      return { type: "jsx_json", fn: "quickSetSequenceResolution", arg: { width: w, height: h }, label: `เปลี่ยนขนาดเป็น ${w}x${h}` };
    }
    if (/^(?:เปลี่ยน(?:ขนาด|สัดส่วน)?(?:เป็น)?|ตั้ง(?:เป็น)?|ปรับ(?:เป็น)?)?\s*(?:9\s*:\s*16|แนวตั้ง|tiktok|shorts|reels|vertical)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetSequenceResolution", arg: { width: 1080, height: 1920, label: "9:16 แนวตั้ง" }, label: "เปลี่ยนเป็น 9:16 (1080x1920)" };
    }
    if (/^(?:เปลี่ยน(?:ขนาด|สัดส่วน)?(?:เป็น)?|ตั้ง(?:เป็น)?|ปรับ(?:เป็น)?)?\s*(?:16\s*:\s*9|แนวนอน|1080p|full\s*hd|fhd|youtube|horizontal)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetSequenceResolution", arg: { width: 1920, height: 1080, label: "16:9 Full HD" }, label: "เปลี่ยนเป็น 16:9 (1920x1080)" };
    }
    if (/^(?:เปลี่ยน(?:ขนาด|สัดส่วน)?(?:เป็น)?|ตั้ง(?:เป็น)?|ปรับ(?:เป็น)?)?\s*(?:1\s*:\s*1|จัตุรัส|สี่เหลี่ยมจัตุรัส|square)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetSequenceResolution", arg: { width: 1080, height: 1080, label: "1:1 จัตุรัส" }, label: "เปลี่ยนเป็น 1:1 (1080x1080)" };
    }
    if (/^(?:เปลี่ยน(?:ขนาด|ความละเอียด)?(?:เป็น)?|ตั้ง(?:เป็น)?|ปรับ(?:เป็น)?)?\s*(?:4k|uhd|2160p)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetSequenceResolution", arg: { width: 3840, height: 2160, label: "4K UHD" }, label: "เปลี่ยนเป็น 4K (3840x2160)" };
    }
    // Clip Scale / Zoom (e.g. "ซูม 125%", "scale 150", "รีเซ็ตสเกล", "ซูมเต็มจอ")
    if (/^(?:รีเซ็ต\s*(?:สเกล|ซูม)|reset\s*scale)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetClipScale", arg: { mode: "percent", scale: 100 }, label: "รีเซ็ตสเกล (100%)" };
    }
    if (/^(?:ซูม)?(?:เต็มจอ|fit\s*frame|fill\s*frame|scale\s*to\s*fill)$/.test(t)) {
      return { type: "jsx_json", fn: "quickSetClipScale", arg: { mode: "fill" }, label: "ปรับสเกลเต็มจอ" };
    }
    const mScale = t.match(/^(?:ซูม|สเกล|scale|zoom|ปรับสเกล)\s*(\d+(?:\.\d+)?)\s*%?$/);
    if (mScale) {
      const s = Number(mScale[1]);
      if (s >= 10 && s <= 600) {
        return { type: "jsx_json", fn: "quickSetClipScale", arg: { mode: "percent", scale: s }, label: `ปรับสเกล ${s}%` };
      }
    }
    // Audio Volume dB (e.g. "เพิ่มเสียง +3dB", "ลดเสียง 6dB", "ปรับเสียง -4")
    const mVolUp = t.match(/^(?:เพิ่มเสียง|เร่งเสียง|ดังขึ้น|vol(?:ume)?\s*\+)\s*\+?(\d+(?:\.\d+)?)\s*(?:db)?$/);
    if (mVolUp) {
      const db = Math.abs(Number(mVolUp[1]));
      return { type: "jsx_json", fn: "quickAdjustAudioVolumeDb", arg: { deltaDb: db }, label: `เพิ่มเสียง +${db} dB` };
    }
    const mVolDown = t.match(/^(?:ลดเสียง|เบาเสียง|ลงเสียง|vol(?:ume)?\s*-)\s*-?(\d+(?:\.\d+)?)\s*(?:db)?$/);
    if (mVolDown) {
      const db = -Math.abs(Number(mVolDown[1]));
      return { type: "jsx_json", fn: "quickAdjustAudioVolumeDb", arg: { deltaDb: db }, label: `ลดเสียง ${db} dB` };
    }
    const mVolExact = t.match(/^(?:ปรับเสียง|เสียง|volume|vol)\s*([+-]\d+(?:\.\d+)?)\s*(?:db)?$/);
    if (mVolExact) {
      const db = Number(mVolExact[1]);
      return { type: "jsx_json", fn: "quickAdjustAudioVolumeDb", arg: { deltaDb: db }, label: `ปรับเสียง ${db > 0 ? "+" : ""}${db} dB` };
    }
    // Mute / Unmute Audio Track (e.g. "ปิดเสียง A2", "เปิดเสียง A2", "mute a1")
    const mMute = t.match(/^(ปิดเสียง|เปิดเสียง|mute|unmute)\s*(?:แทร็ก|track)?\s*a(\d+)$/);
    if (mMute) {
      const isMute = mMute[1] === "ปิดเสียง" || mMute[1] === "mute";
      const trackNum = Number(mMute[2]);
      return { type: "jsx_json", fn: "quickMuteAudioTrack", arg: { trackNum, mute: isMute }, label: `${isMute ? "ปิดเสียง" : "เปิดเสียง"} A${trackNum}` };
    }
    // Named or Timed Marker (e.g. 'ปัก marker ชื่อ "แก้สี" ที่ 2:30', 'เพิ่ม marker แก้สี')
    const mMarkerNamed = text.trim().match(/^(?:ใส่|ปัก|เพิ่ม)\s*marker\s*(?:ชื่อ\s*)?["“]?([^"”@]+?)["”]?(?:\s*(?:ที่|@)\s*(\d+):(\d+(?:\.\d+)?))?$/i);
    if (mMarkerNamed && mMarkerNamed[1].trim() && !/^(ที่|@)/.test(mMarkerNamed[1].trim())) {
      const name = mMarkerNamed[1].trim();
      let timeSec = null;
      if (mMarkerNamed[2] !== undefined && mMarkerNamed[3] !== undefined) {
        timeSec = Number(mMarkerNamed[2]) * 60 + Number(mMarkerNamed[3]);
      }
      return { type: "jsx_json", fn: "quickAddNamedMarker", arg: { name, timeSec }, label: `ปัก Marker "${name}"` };
    }
    const mMarkerTime = t.match(/^(?:ใส่|ปัก|เพิ่ม)\s*marker\s*(?:ที่|@)\s*(\d+):(\d+(?:\.\d+)?)$/);
    if (mMarkerTime) {
      const timeSec = Number(mMarkerTime[1]) * 60 + Number(mMarkerTime[2]);
      return { type: "jsx_json", fn: "quickAddNamedMarker", arg: { name: "Marker", timeSec }, label: `ปัก Marker ที่ ${mMarkerTime[1]}:${mMarkerTime[2]}` };
    }
    if (/^(เช็ก\s*timeline|ดู\s*timeline|เช็กโปรเจกต์|สรุป\s*timeline)$/.test(t)) {
      return { type: "jsx", fn: "quickInspectTimeline", label: "เช็ก Timeline" };
    }
    if (/^(เช็ก\s*offline|ไฟล์\s*offline|เช็กไฟล์\s*offline)$/.test(t)) {
      return { type: "jsx", fn: "quickCheckOfflineMedia", label: "เช็กไฟล์ Offline" };
    }
    if (/^(หาช่วงเงียบ|เช็กช่วงเงียบ|ตัดช่วงเงียบ|detect silence)$/.test(t)) {
      return { type: "local", action: "localSilence", label: "หาช่วงเงียบ (FFmpeg)" };
    }
    if (/^(ทำซับ|สร้าง\s*srt|ทำซับ\s*srt|ถอดเสียง)$/.test(t)) {
      return { type: "local", action: "localSrt", label: "ทำซับ SRT (Whisper)" };
    }
    // Jump playhead: "ไปที่ 1:20" or "ไปที่ 35 วิ" or "playhead 12.5"
    const mMinSec = t.match(/^(?:ไปที่|เลื่อนไปที่|playhead|กระโดดไป)\s*(\d+):(\d+(?:\.\d+)?)$/);
    if (mMinSec) {
      const sec = Number(mMinSec[1]) * 60 + Number(mMinSec[2]);
      return { type: "jsx_arg", fn: "quickJumpPlayhead", arg: sec, label: `ย้าย Playhead ไป ${sec}s` };
    }
    const mSec = t.match(/^(?:ไปที่|เลื่อนไปที่|playhead|กระโดดไป)\s*(\d+(?:\.\d+)?)\s*(?:วิ|วินาที|s|sec)?$/);
    if (mSec) {
      const sec = Number(mSec[1]);
      return { type: "jsx_arg", fn: "quickJumpPlayhead", arg: sec, label: `ย้าย Playhead ไป ${sec}s` };
    }
    return null;
  }

  function matchZeroTokenChain(text) {
    const single = matchZeroTokenCommand(text);
    if (single) return [single];
    const parts = text
      .split(/\s*(?:\+|,\s*แล้ว|\s+แล้ว(?:ก็)?\s*|\s+และ\s+)\s*/i)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < 2) return null;
    const matched = [];
    for (const p of parts) {
      const r = matchZeroTokenCommand(p);
      if (!r || r.type === "local" || r.type === "pipeline") return null;
      matched.push(r);
    }
    return matched;
  }

  async function runZeroTokenChain(steps, originalText) {
    const t0 = performance.now();
    appendUserMessage(originalText);
    const msgUI = createAssistantMessage();
    const results = [];
    try {
      for (let i = 0; i < steps.length; i++) {
        const st = steps[i];
        msgUI.addTool(`${i + 1}/${steps.length} ${st.label}`);
        let raw;
        if (st.type === "jsx") {
          raw = await evalExtendScript(`${st.fn}()`);
        } else if (st.type === "jsx_arg") {
          raw = await evalExtendScript(`${st.fn}(${JSON.stringify(st.arg)})`);
        } else if (st.type === "jsx_json") {
          raw = await evalExtendScript(`${st.fn}(${JSON.stringify(JSON.stringify(st.arg))})`);
        }
        const data = JSON.parse(raw || "{}");
        results.push(data.ok ? `• ${data.message || st.label}` : `• ❌ ${st.label}: ${data.message || "ไม่สำเร็จ"}`);
      }
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      msgUI.appendToken(results.join("\n"));
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (ทำต่อเนื่อง ${steps.length} คำสั่ง)`, true);
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(String(e));
    }
  }

  async function sendPrompt(text) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    // Try 0-Token Router (single or multi-step chain) first!
    const chain = matchZeroTokenChain(trimmed);
    if (chain && window.__adobe_cep__) {
      promptInput.value = "";
      autoResizeInput();
      if (chain.length > 1) {
        await runZeroTokenChain(chain, trimmed);
        return;
      }
      const routed = chain[0];
      if (routed.type === "jsx") {
        await runInstantAction(routed.fn, trimmed, true);
      } else if (routed.type === "jsx_arg") {
        await runInstantActionWithArg(routed.fn, routed.arg, trimmed);
      } else if (routed.type === "jsx_json") {
        await runInstantActionWithArg(routed.fn, JSON.stringify(routed.arg), trimmed);
      } else if (routed.type === "local") {
        await runLocalWorkflow(routed.action, trimmed);
      } else if (routed.type === "pipeline") {
        await runAutoRoughCutPipeline();
      }
      return;
    }

    appendUserMessage(trimmed);
    promptInput.value = "";
    autoResizeInput();

    const msgUI = createAssistantMessage();
    setStreamingState(true);

    let ctx = null;
    if (includeContext) {
      ctx = await refreshPremiereContext();
    }

    abortController = new AbortController();

    try {
      const res = await fetch(`${BRIDGE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          oneShot: oneShotMode,
          speedMode: speedModeSelect ? speedModeSelect.value : "auto",
          premiereContext: ctx
        }),
        signal: abortController.signal
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(errBody || `HTTP ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const part of parts) {
          const line = part.split("\n").find((l) => l.startsWith("data: "));
          if (!line) continue;
          const payloadStr = line.slice(6);
          if (payloadStr === "[DONE]") continue;
          try {
            const evt = JSON.parse(payloadStr);
            if (evt.type === "token") {
              msgUI.appendToken(evt.text || "");
            } else if (evt.type === "tool") {
              msgUI.addTool(evt.name || "tool");
            } else if (evt.type === "thought") {
              msgUI.setThinking("กำลังคิดและวางแผน...");
            } else if (evt.type === "usage") {
              const tot = evt.totalTokens || 0;
              const cached = evt.cacheReadTokens || 0;
              const fresh = Math.max(0, tot - cached);
              sessionTokens += fresh > 0 ? fresh : tot;
              sessionTurns += 1;
              updateSessionTokenUI();
              const secStr = evt.durationSeconds ? `${evt.durationSeconds}s • ` : "";
              const modeMap = { fast: "⚡เร็ว", balanced: "⚖️กลาง", smart: "🧠ฉลาด" };
              const modeTag = evt.wasAuto && evt.resolvedMode
                ? `[Auto→${modeMap[evt.resolvedMode] || evt.resolvedMode}] `
                : "";
              const metaLabel = cached > 0
                ? `🤖 ${modeTag}${secStr}ใหม่ ${formatTokens(fresh)} (cache ${formatTokens(cached)})`
                : `🤖 ${modeTag}${secStr}${formatTokens(tot)}`;
              msgUI.setMeta(metaLabel);
            } else if (evt.type === "error") {
              msgUI.setError(evt.message || "Unknown error");
            }
          } catch (_) {}
        }
      }

      if (!msgUI.rawText && !msgUI.wrap.classList.contains("error")) {
        msgUI.appendToken("(เสร็จสิ้น)");
      }
      refreshPremiereContext();
    } catch (err) {
      if (err.name === "AbortError") {
        msgUI.appendToken("\n\n*(หยุดการทำงานแล้ว)*");
      } else {
        msgUI.setError(
          `เชื่อมต่อ Bridge Server ไม่ได้ (${err.message})\nกรุณารัน start-bridge.bat ก่อนใช้งาน`
        );
      }
    } finally {
      abortController = null;
      setStreamingState(false);
    }
  }

  async function resetChat() {
    if (isStreaming && abortController) {
      abortController.abort();
    }
    try {
      await fetch(`${BRIDGE_URL}/reset`, { method: "POST" });
    } catch (_) {}
    sessionTokens = 0;
    sessionTurns = 0;
    updateSessionTokenUI();
    messagesEl.querySelectorAll(".msg").forEach((n) => n.remove());
    if (welcomeEl) welcomeEl.style.display = "";
  }

  async function runInstantAction(actionName, label, fromRouter = false) {
    const t0 = performance.now();
    appendUserMessage(fromRouter ? label : `⚡ ${label}`);
    const msgUI = createAssistantMessage();

    if (!window.__adobe_cep__) {
      msgUI.setError("คำสั่ง 0 Token ใช้ได้เฉพาะตอนเปิดใน Premiere Pro ครับ");
      return;
    }
    try {
      const raw = await evalExtendScript(`${actionName}()`);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      if (!raw || raw === "EvalScript error.") {
        msgUI.setError("รันคำสั่ง ExtendScript ไม่สำเร็จ");
        return;
      }
      const data = JSON.parse(raw);
      if (data.ok) {
        msgUI.appendToken(data.message || "เสร็จสิ้น");
        const tag = fromRouter ? "ดักคำสั่งอัตโนมัติ" : "รันตรงใน Premiere Pro";
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (${tag})`, true);
      } else {
        msgUI.setError(data.message || "ไม่สามารถทำรายการได้");
      }
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(String(e));
    }
  }

  async function runInstantActionWithArg(actionName, arg, label) {
    const t0 = performance.now();
    appendUserMessage(label);
    const msgUI = createAssistantMessage();
    try {
      const raw = await evalExtendScript(`${actionName}(${JSON.stringify(arg)})`);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
      const data = JSON.parse(raw || "{}");
      if (data.ok) {
        msgUI.appendToken(data.message || "เสร็จสิ้น");
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (ดักคำสั่งอัตโนมัติ)`, true);
      } else {
        msgUI.setError(data.message || "ทำรายการไม่สำเร็จ");
      }
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(String(e));
    }
  }

  async function runLocalWorkflow(action, label) {
    if (isStreaming) return;
    const t0 = performance.now();
    appendUserMessage(`⚡ ${label}`);
    const msgUI = createAssistantMessage();
    if (!window.__adobe_cep__) {
      msgUI.setError("ฟีเจอร์นี้ต้องเปิดใน Premiere Pro ครับ");
      return;
    }

    setStreamingState(true);
    try {
      let clipInfo = null;
      if (action !== "localJumpcut" && action !== "localFillers" && action !== "localVadCut") {
        msgUI.addTool("อ่านไฟล์สื่อของคลิปที่เลือกใน Premiere Pro");
        const clipRaw = await evalExtendScript("quickGetTargetClipMedia()");
        clipInfo = JSON.parse(clipRaw || "{}");
        if (!clipInfo.ok || !clipInfo.mediaPath) {
          msgUI.setError(clipInfo.message || "ไม่พบไฟล์สื่อของคลิปที่เลือก");
          return;
        }
      }

      if (action === "localSilence") {
        msgUI.addTool(`FFmpeg auto-threshold: ${clipInfo.clipName}`);
        const res = await fetch(`${BRIDGE_URL}/local/silence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath, noiseDb: "auto", minDur: "0.5" }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ตรวจช่วงเงียบไม่สำเร็จ");
          return;
        }
        let marked = 0;
        if (data.ranges && data.ranges.length > 0) {
          const payload = JSON.stringify({
            ranges: data.ranges,
            timelineStartSec: clipInfo.timelineStartSec,
            timelineEndSec: clipInfo.timelineEndSec,
            sourceInSec: clipInfo.sourceInSec,
          });
          const markRaw = await evalExtendScript(`quickAddSilenceMarkers(${JSON.stringify(payload)})`);
          const markRes = JSON.parse(markRaw || "{}");
          marked = markRes.added || 0;
        }
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const volInfo = data.meanVolumeDb !== null && data.meanVolumeDb !== undefined
          ? `\n(ความดังเฉลี่ยคลิป: ${data.meanVolumeDb} dB • เกณฑ์ตรวจเงียบ: ${data.usedThresholdDb} dB)`
          : "";
        msgUI.appendToken(
          `ตรวจคลิป \`${clipInfo.clipName}\` เสร็จแล้ว!${volInfo}\n` +
          `พบช่วงเงียบ **${data.count} จุด** (รวม ${data.totalSilenceSec} วินาที)\n` +
          `ปัก Marker สีส้มลงบน Timeline ให้แล้ว **${marked} จุด**`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (FFmpeg Local Auto)`, true);
      } else if (action === "localSrt") {
        msgUI.addTool(`Whisper Local ถอดเสียง: ${clipInfo.clipName} (รอสักครู่...)`);
        const res = await fetch(`${BRIDGE_URL}/local/srt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath, language: "th", modelSize: "base" }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ถอดเสียงไม่สำเร็จ");
          return;
        }
        msgUI.addTool("Import ไฟล์ .srt เข้า Premiere Pro");
        await evalExtendScript(`quickImportFile(${JSON.stringify(data.srtPath)})`);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        msgUI.appendToken(
          `สร้างซับจากคลิป \`${clipInfo.clipName}\` เสร็จแล้ว!\n` +
          `ได้ทั้งหมด **${data.segmentCount} บรรทัด** และ Import เข้า Project Panel แล้ว\n` +
          `ไฟล์: \`${data.srtPath}\``
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Faster-Whisper Local)`, true);
      } else if (action === "localJumpcut") {
        msgUI.addTool("อ่านรายการคลิปบน Timeline...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          msgUI.setError(listInfo.message || "ไม่พบคลิปใน Sequence");
          return;
        }

        const clips = listInfo.clips;
        const silenceCache = new Map();
        let totalRemoved = 0;
        let totalSavedSec = 0;
        let processedClips = 0;

        msgUI.addTool(`กำลังตัดเงียบ${listInfo.scopeLabel} (${clips.length} คลิป • จากขวาไปซ้าย)...`);

        for (const c of clips) {
          let silData = silenceCache.get(c.mediaPath);
          if (!silData) {
            const res = await fetch(`${BRIDGE_URL}/local/silence`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mediaPath: c.mediaPath, noiseDb: "auto", minDur: "0.5" }),
            });
            silData = await res.json();
            silenceCache.set(c.mediaPath, silData);
          }
          if (!silData || !silData.ok || !silData.ranges || silData.ranges.length === 0) {
            processedClips++;
            continue;
          }

          const payload = JSON.stringify({
            ranges: silData.ranges,
            timelineStartSec: c.timelineStartSec,
            timelineEndSec: c.timelineEndSec,
            sourceInSec: c.sourceInSec,
            trackType: c.trackType,
            trackIndex: c.trackIndex,
            padSec: 0.10,
          });
          const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
          const cutRes = JSON.parse(cutRaw || "{}");
          if (cutRes.ok) {
            totalRemoved += cutRes.removedCount || 0;
            totalSavedSec += cutRes.savedSec || 0;
          }
          processedClips++;
        }

        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        totalSavedSec = Math.round(totalSavedSec * 100) / 100;
        msgUI.appendToken(
          `ตัดเงียบทิ้งบน **Timeline ปัจจุบัน** (${listInfo.scopeLabel}) เสร็จแล้ว!\n` +
          `ตรวจทั้งหมด **${processedClips} คลิป** • ตัดและดึงชิดรวม **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วินาที**)\n` +
          `*(เคล็ดลับ: ถ้าไม่ได้คลิกเลือกคลิปไหนไว้เลย จะตัดให้ทั้งแทร็ก V1 อัตโนมัติ)*`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (ตัดตรงทั้ง Timeline)`, true);
      } else if (action === "localVadCut") {
        msgUI.addTool("อ่านรายการคลิปบน Timeline...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          msgUI.setError(listInfo.message || "ไม่พบคลิปใน Sequence");
          return;
        }
        const clips = listInfo.clips;
        const vadCache = new Map();
        let totalRemoved = 0;
        let totalSavedSec = 0;

        msgUI.addTool(`Silero VAD แยกเสียงพูด vs เสียงแทรก (${clips.length} คลิป)...`);
        for (const c of clips) {
          let vData = vadCache.get(c.mediaPath);
          if (!vData) {
            const res = await fetch(`${BRIDGE_URL}/local/vad_nonspeech`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mediaPath: c.mediaPath, threshold: 0.5, minSilenceMs: 500 }),
            });
            vData = await res.json();
            vadCache.set(c.mediaPath, vData);
          }
          if (!vData || !vData.ok) {
            msgUI.setError((vData && vData.error) || "Silero VAD ทำงานไม่สำเร็จ");
            return;
          }
          if (!vData.ranges || vData.ranges.length === 0) continue;

          const payload = JSON.stringify({
            ranges: vData.ranges,
            timelineStartSec: c.timelineStartSec,
            timelineEndSec: c.timelineEndSec,
            sourceInSec: c.sourceInSec,
            trackType: c.trackType,
            trackIndex: c.trackIndex,
            padSec: 0.0,
            minCutSec: 0.30,
          });
          const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
          const cutRes = JSON.parse(cutRaw || "{}");
          if (cutRes.ok) {
            totalRemoved += cutRes.removedCount || 0;
            totalSavedSec += cutRes.savedSec || 0;
          }
        }
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        totalSavedSec = Math.round(totalSavedSec * 100) / 100;
        msgUI.appendToken(
          `ตัดช่วงไม่พูด/เสียงแทรกด้วย **Silero VAD** (${listInfo.scopeLabel}) เสร็จแล้ว!\n` +
          `ตัดและดึงชิดทั้งภาพ+เสียงรวม **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วินาที**)\n` +
          `*(กด Ctrl+Z ย้อนกลับได้)*`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Silero VAD Local)`, true);
      } else if (action === "localFillers") {
        msgUI.addTool("อ่านรายการคลิปบน Timeline...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          msgUI.setError(listInfo.message || "ไม่พบคลิปใน Sequence");
          return;
        }
        const clips = listInfo.clips;
        const fillerCache = new Map();
        let totalRemoved = 0;
        let totalSavedSec = 0;
        const foundWords = {};

        msgUI.addTool(`Whisper GPU (small) ตรวจคำว่า "เอ่อ/อ่า/อืม" (${clips.length} คลิป)...`);
        const countedMedia = new Set();
        for (const c of clips) {
          let fData = fillerCache.get(c.mediaPath);
          if (!fData) {
            const res = await fetch(`${BRIDGE_URL}/local/fillers`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mediaPath: c.mediaPath, language: "th", modelSize: "small" }),
            });
            fData = await res.json();
            fillerCache.set(c.mediaPath, fData);
          }
          if (!fData || !fData.ok) {
            msgUI.setError((fData && fData.error) || "Whisper ตรวจคำฟุ่มเฟือยไม่สำเร็จ");
            return;
          }
          if (!fData.ranges || fData.ranges.length === 0) continue;

          if (fData.wordCounts && !countedMedia.has(c.mediaPath)) {
            countedMedia.add(c.mediaPath);
            for (const [w, cnt] of Object.entries(fData.wordCounts)) {
              foundWords[w] = (foundWords[w] || 0) + cnt;
            }
          }
          const payload = JSON.stringify({
            ranges: fData.ranges,
            timelineStartSec: c.timelineStartSec,
            timelineEndSec: c.timelineEndSec,
            sourceInSec: c.sourceInSec,
            trackType: c.trackType,
            trackIndex: c.trackIndex,
            padSec: 0.02,
            minCutSec: 0.10,
          });
          const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
          const cutRes = JSON.parse(cutRaw || "{}");
          if (cutRes.ok) {
            totalRemoved += cutRes.removedCount || 0;
            totalSavedSec += cutRes.savedSec || 0;
          }
        }
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        totalSavedSec = Math.round(totalSavedSec * 100) / 100;
        const summaryWords = Object.entries(foundWords).map(([w, cnt]) => `"${w}" (${cnt})`).join(", ");
        msgUI.appendToken(
          `ตัดคำฟุ่มเฟือย (${listInfo.scopeLabel}) เสร็จแล้ว!\n` +
          `ตัดและดึงชิดทั้งภาพ+เสียงรวม **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วินาที**)` +
          (summaryWords ? `\nคำที่พบ: ${summaryWords}` : "\nไม่พบคำว่า เอ่อ/อ่า/อืม ในช่วงคลิปนี้ครับ")
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Whisper Local)`, true);
      } else if (action === "localCleanAudio") {
        msgUI.addTool(`FFmpeg ล้างเสียงซ่า + ปรับความดัง: ${clipInfo.clipName}`);
        const res = await fetch(`${BRIDGE_URL}/local/clean_audio`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "คลีนเสียงไม่สำเร็จ");
          return;
        }
        msgUI.addTool("Import ไฟล์เสียงคลีนเข้า Project Panel");
        await evalExtendScript(`quickImportFile(${JSON.stringify(data.cleanPath)})`);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        msgUI.appendToken(
          `คลีนเสียงคลิป \`${clipInfo.clipName}\` เสร็จแล้ว!\n` +
          `ตัดเสียงฮัมต่ำ (<80Hz) + ลดเสียงซ่า + ปรับความดังมาตรฐาน (-16 LUFS)\n` +
          `Import ไฟล์ \`${data.filename}\` เข้า Project Panel เรียบร้อย (ลากมาวางแทนเสียงเดิมได้เลย)`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (FFmpeg Denoise Local)`, true);
      }
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(String(e));
    } finally {
      setStreamingState(false);
    }
  }

  function getPipelineOptions() {
    return {
      vad: pipeVad ? pipeVad.checked : true,
      fillers: pipeFillers ? pipeFillers.checked : false,
      denoise: pipeDenoise ? pipeDenoise.checked : true,
      crossfade: pipeCrossfade ? pipeCrossfade.checked : true,
      srt: pipeSrt ? pipeSrt.checked : true,
    };
  }

  function savePipelineOptions() {
    try {
      localStorage.setItem("agy_pipeline_opts", JSON.stringify(getPipelineOptions()));
    } catch (_) {}
  }

  function restorePipelineOptions() {
    try {
      const saved = JSON.parse(localStorage.getItem("agy_pipeline_opts") || "null");
      if (!saved) return;
      if (pipeVad && typeof saved.vad === "boolean") pipeVad.checked = saved.vad;
      if (pipeFillers && typeof saved.fillers === "boolean") pipeFillers.checked = saved.fillers;
      if (pipeDenoise && typeof saved.denoise === "boolean") pipeDenoise.checked = saved.denoise;
      if (pipeCrossfade && typeof saved.crossfade === "boolean") pipeCrossfade.checked = saved.crossfade;
      if (pipeSrt && typeof saved.srt === "boolean") pipeSrt.checked = saved.srt;
    } catch (_) {}
  }

  async function runAutoRoughCutPipeline() {
    if (isStreaming) return;
    const opts = getPipelineOptions();
    if (!opts.vad && !opts.fillers && !opts.denoise && !opts.crossfade && !opts.srt) {
      appendUserMessage("🚀 Auto-Rough Cut");
      const m = createAssistantMessage();
      m.setError("กรุณาติ๊กเลือกอย่างน้อย 1 ขั้นตอนก่อนรันครับ");
      return;
    }

    if (pipelineDrawer) pipelineDrawer.hidden = true;
    if (pipelineToggleBtn) pipelineToggleBtn.classList.remove("active");

    const t0 = performance.now();
    const stepNames = [];
    if (opts.vad) stepNames.push("ตัดเสียงแทรก VAD");
    if (opts.fillers) stepNames.push("ตัดเอ่อ/อ่า");
    if (opts.denoise) stepNames.push("คลีนเสียง");
    if (opts.crossfade) stepNames.push("Crossfade เสียง");
    if (opts.srt) stepNames.push("ทำซับ SRT");

    appendUserMessage(`🚀 Auto-Rough Cut (${stepNames.join(" → ")})`);
    const msgUI = createAssistantMessage();

    if (!window.__adobe_cep__) {
      msgUI.setError("Auto-Rough Cut ใช้ได้เฉพาะตอนเปิดใน Premiere Pro ครับ");
      return;
    }

    setStreamingState(true);
    if (runPipelineBtn) runPipelineBtn.disabled = true;
    const summaryLines = [];

    try {
      // 1. Silero VAD Non-speech Cut
      if (opts.vad) {
        msgUI.addTool("1/5 Silero VAD แยกเสียงพูดและตัดช่วงเงียบ/เสียงแทรก...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          summaryLines.push("• **ตัดเสียงแทรก (VAD):** ข้าม (ไม่พบคลิปใน Sequence)");
        } else {
          const vadCache = new Map();
          let totalRemoved = 0;
          let totalSavedSec = 0;
          for (const c of listInfo.clips) {
            let vData = vadCache.get(c.mediaPath);
            if (!vData) {
              const res = await fetch(`${BRIDGE_URL}/local/vad_nonspeech`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mediaPath: c.mediaPath, threshold: 0.5, minSilenceMs: 500 }),
              });
              vData = await res.json();
              vadCache.set(c.mediaPath, vData);
            }
            if (vData && vData.ok && vData.ranges && vData.ranges.length > 0) {
              const payload = JSON.stringify({
                ranges: vData.ranges,
                timelineStartSec: c.timelineStartSec,
                timelineEndSec: c.timelineEndSec,
                sourceInSec: c.sourceInSec,
                trackType: c.trackType,
                trackIndex: c.trackIndex,
                padSec: 0.0,
                minCutSec: 0.30,
              });
              const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
              const cutRes = JSON.parse(cutRaw || "{}");
              if (cutRes.ok) {
                totalRemoved += cutRes.removedCount || 0;
                totalSavedSec += cutRes.savedSec || 0;
              }
            }
          }
          totalSavedSec = Math.round(totalSavedSec * 100) / 100;
          summaryLines.push(`• **🎯 ตัดเสียงแทรก (VAD):** ตัด **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วิ**)`);
        }
      }

      // 2. Whisper Filler Words Cut (re-read clips because timeline changed!)
      if (opts.fillers) {
        msgUI.addTool("2/5 Whisper GPU ค้นหาและตัดคำว่า เอ่อ/อ่า/อืม...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          summaryLines.push("• **🗣️ ตัดเอ่อ/อ่า:** ข้าม (ไม่พบคลิปใน Sequence)");
        } else {
          const fillCache = new Map();
          let totalRemoved = 0;
          let totalSavedSec = 0;
          for (const c of listInfo.clips) {
            let fData = fillCache.get(c.mediaPath);
            if (!fData) {
              const res = await fetch(`${BRIDGE_URL}/local/fillers`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ mediaPath: c.mediaPath, language: "th" }),
              });
              fData = await res.json();
              fillCache.set(c.mediaPath, fData);
            }
            if (fData && fData.ok && fData.ranges && fData.ranges.length > 0) {
              const payload = JSON.stringify({
                ranges: fData.ranges,
                timelineStartSec: c.timelineStartSec,
                timelineEndSec: c.timelineEndSec,
                sourceInSec: c.sourceInSec,
                trackType: c.trackType,
                trackIndex: c.trackIndex,
                padSec: 0.02,
                minCutSec: 0.10,
              });
              const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
              const cutRes = JSON.parse(cutRaw || "{}");
              if (cutRes.ok) {
                totalRemoved += cutRes.removedCount || 0;
                totalSavedSec += cutRes.savedSec || 0;
              }
            }
          }
          totalSavedSec = Math.round(totalSavedSec * 100) / 100;
          summaryLines.push(`• **🗣️ ตัดเอ่อ/อ่า:** ตัด **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วิ**)`);
        }
      }

      // 3. Direct DeNoise on Timeline
      if (opts.denoise) {
        msgUI.addTool("3/5 ใส่เอฟเฟกต์ DeNoise ลงบนคลิปเสียงใน Timeline...");
        const raw = await evalExtendScript("quickCleanAudioOnTimeline()");
        const res = JSON.parse(raw || "{}");
        summaryLines.push(res.ok ? `• **🧼 คลีนเสียง (DeNoise):** สำเร็จ` : `• **🧼 คลีนเสียง:** ${res.message || "ไม่สำเร็จ"}`);
      }

      // 4. Audio Crossfade (4 frames Constant Power)
      if (opts.crossfade) {
        msgUI.addTool("4/5 ใส่ Audio Crossfade (Constant Power 4 เฟรม) ทุกรอยต่อ...");
        const raw = await evalExtendScript("quickAddAudioCrossfade()");
        const res = JSON.parse(raw || "{}");
        if (res.ok) {
          summaryLines.push(`• **✨ Crossfade เสียง:** ใส่ **${res.applied || 0} รอยต่อ**`);
        } else {
          summaryLines.push(`• **✨ Crossfade เสียง:** ${res.message || "ไม่สำเร็จ"}`);
        }
      }

      // 5. Generate & Import SRT
      if (opts.srt) {
        msgUI.addTool("5/5 Whisper GPU ถอดเสียงสร้างซับ SRT และ Import เข้าโปรเจกต์...");
        const clipRaw = await evalExtendScript("quickGetTargetClipMedia()");
        const clipInfo = JSON.parse(clipRaw || "{}");
        if (!clipInfo.ok || !clipInfo.mediaPath) {
          summaryLines.push("• **💬 ทำซับ SRT:** ข้าม (ไม่พบไฟล์สื่อ)");
        } else {
          const res = await fetch(`${BRIDGE_URL}/local/srt`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mediaPath: clipInfo.mediaPath, language: "th" }),
          });
          const data = await res.json();
          if (data.ok) {
            await evalExtendScript(`quickImportFile(${JSON.stringify(data.srtPath)})`);
            summaryLines.push(`• **💬 ทำซับ SRT:** สร้าง \`${data.filename}\` (${data.segments} ประโยค) และ Import แล้ว`);
          } else {
            summaryLines.push(`• **💬 ทำซับ SRT:** ${data.error || "ไม่สำเร็จ"}`);
          }
        }
      }

      const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
      msgUI.appendToken(
        `🚀 **Auto-Rough Cut เสร็จครบทุกขั้นตอนแล้ว!**\n\n` +
        summaryLines.join("\n") +
        `\n\n*(กด Ctrl+Z ย้อนกลับได้ทีละขั้นครับ)*`
      );
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Auto-Rough Cut Pipeline)`, true);
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(`Pipeline หยุดกลางคัน: ${e.message}`);
    } finally {
      if (runPipelineBtn) runPipelineBtn.disabled = false;
      setStreamingState(false);
    }
  }

  function autoResizeInput() {
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(promptInput.scrollHeight, 120) + "px";
  }

  // --- Events ---
  promptInput.addEventListener("input", autoResizeInput);

  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) sendPrompt(promptInput.value);
    }
  });

  sendBtn.addEventListener("click", () => {
    if (isStreaming && abortController) {
      abortController.abort();
    } else {
      sendPrompt(promptInput.value);
    }
  });

  if (speedModeSelect) {
    try {
      const savedMode = localStorage.getItem("agy_speed_mode");
      if (savedMode && speedModeSelect.querySelector(`option[value="${savedMode}"]`)) {
        speedModeSelect.value = savedMode;
      }
    } catch (_) {}
    speedModeSelect.addEventListener("change", () => {
      try { localStorage.setItem("agy_speed_mode", speedModeSelect.value); } catch (_) {}
    });
  }

  newChatBtn.addEventListener("click", resetChat);

  contextToggle.addEventListener("click", () => {
    includeContext = !includeContext;
    contextToggle.dataset.active = String(includeContext);
  });

  if (oneShotToggle) {
    oneShotToggle.addEventListener("click", () => {
      oneShotMode = !oneShotMode;
      oneShotToggle.dataset.active = String(oneShotMode);
    });
  }

  if (settingsToggle && settingsDrawer) {
    settingsToggle.addEventListener("click", () => {
      const willShow = settingsDrawer.hidden;
      settingsDrawer.hidden = !willShow;
      settingsToggle.dataset.active = String(willShow);
      if (settingsStatus) settingsStatus.textContent = "";
    });
  }

  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", async () => {
      const payload = {
        engine: engineSelect ? engineSelect.value : "agy",
        geminiModel: geminiModelSelect ? geminiModelSelect.value : "gemini-2.5-flash",
      };
      if (geminiKeyInput && geminiKeyInput.value.trim()) {
        payload.geminiApiKey = geminiKeyInput.value.trim();
      }
      try {
        const res = await fetch(`${BRIDGE_URL}/config`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (data.ok) {
          activeEngine = data.engine;
          if (geminiKeyInput) geminiKeyInput.value = "";
          if (settingsStatus) {
            settingsStatus.textContent = `บันทึกแล้ว (${data.engine === "gemini" ? "Gemini Direct" : "Antigravity"} • Key: ${data.hasGeminiKey ? "ตั้งค่าแล้ว" : "ยังไม่ใส่"})`;
          }
          checkBridgeHealth();
        }
      } catch (e) {
        if (settingsStatus) settingsStatus.textContent = `บันทึกไม่สำเร็จ: ${e.message}`;
      }
    });
  }

  refreshCtxBtn.addEventListener("click", refreshPremiereContext);

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const p = chip.getAttribute("data-prompt");
      if (p) sendPrompt(p);
    });
  });

  // Toolbar Tabs
  const toolTabs = document.querySelectorAll(".tool-tab");
  const toolPanes = document.querySelectorAll(".tool-pane");
  function activateTab(tabName) {
    toolTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
    toolPanes.forEach((p) => p.classList.toggle("active", p.dataset.pane === tabName));
    try { localStorage.setItem("agy_active_tab", tabName); } catch (_) {}
  }
  toolTabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  });
  try {
    const savedTab = localStorage.getItem("agy_active_tab");
    if (savedTab && document.querySelector(`.tool-tab[data-tab="${savedTab}"]`)) {
      activateTab(savedTab);
    }
  } catch (_) {}

  // Auto-Rough Cut Pipeline Drawer
  restorePipelineOptions();
  [pipeVad, pipeFillers, pipeDenoise, pipeCrossfade, pipeSrt].forEach((cb) => {
    if (cb) cb.addEventListener("change", savePipelineOptions);
  });
  if (pipelineToggleBtn && pipelineDrawer) {
    pipelineToggleBtn.addEventListener("click", () => {
      const willShow = pipelineDrawer.hidden;
      pipelineDrawer.hidden = !willShow;
      pipelineToggleBtn.classList.toggle("active", willShow);
    });
  }
  if (pipelineCloseBtn && pipelineDrawer) {
    pipelineCloseBtn.addEventListener("click", () => {
      pipelineDrawer.hidden = true;
      if (pipelineToggleBtn) pipelineToggleBtn.classList.remove("active");
    });
  }
  if (runPipelineBtn) {
    runPipelineBtn.addEventListener("click", runAutoRoughCutPipeline);
  }

  document.querySelectorAll(".instant-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt");
      if (prompt) {
        sendPrompt(prompt);
        return;
      }
      const action = btn.getAttribute("data-action");
      if (!action) return;
      if (action === "localSilence" || action === "localSrt" || action === "localJumpcut" || action === "localVadCut" || action === "localFillers" || action === "localCleanAudio") {
        runLocalWorkflow(action, btn.textContent.trim());
      } else {
        runInstantAction(action, btn.textContent.trim());
      }
    });
  });

  // Init
  updateSessionTokenUI();
  checkBridgeHealth();
  refreshPremiereContext();
  setInterval(checkBridgeHealth, 8000);
})();
