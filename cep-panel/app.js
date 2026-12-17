(() => {
  const BRIDGE_URL = "http://127.0.0.1:47821";

  const statusDot = document.getElementById("statusDot");
  const statusText = document.getElementById("statusText");
  const speedModeSelect = document.getElementById("speedMode");
  const oneShotToggle = document.getElementById("oneShotToggle");
  const contextToggle = document.getElementById("contextToggle");
  const oneShotToggleCheck = document.getElementById("oneShotToggleCheck");
  const contextToggleCheck = document.getElementById("contextToggleCheck");
  const toolbarDock = document.getElementById("toolbarDock");
  const toolbarFoldBtn = document.getElementById("toolbarFoldBtn");
  const viewModeBtn = document.getElementById("viewModeBtn");
  const viewModeLabel = document.getElementById("viewModeLabel");
  const heroPipelineBtn = document.getElementById("heroPipelineBtn");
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
  const splitDrawer = document.getElementById("splitDrawer");
  const splitToggleBtn = document.getElementById("splitToggleBtn");
  const splitCloseBtn = document.getElementById("splitCloseBtn");
  const runSplitPlanBtn = document.getElementById("runSplitPlanBtn");
  const splitNumericRow = document.getElementById("splitNumericRow");
  const splitSrtRow = document.getElementById("splitSrtRow");
  const splitValueInput = document.getElementById("splitValueInput");
  const splitUnitLabel = document.getElementById("splitUnitLabel");
  const splitSrtFile = document.getElementById("splitSrtFile");
  const splitAddMarkers = document.getElementById("splitAddMarkers");
  const splitCreateSubs = document.getElementById("splitCreateSubs");
  const activePresetBadge = document.getElementById("activePresetBadge");
  const presetDrawer = document.getElementById("presetDrawer");
  const presetToggleBtn = document.getElementById("presetToggleBtn");
  const presetCloseBtn = document.getElementById("presetCloseBtn");
  const presetSelect = document.getElementById("presetSelect");
  const presetCaptureBtn = document.getElementById("presetCaptureBtn");
  const presetDeleteBtn = document.getElementById("presetDeleteBtn");
  const presetNameInput = document.getElementById("presetNameInput");
  const presetWidthInput = document.getElementById("presetWidthInput");
  const presetHeightInput = document.getElementById("presetHeightInput");
  const presetBinsInput = document.getElementById("presetBinsInput");
  const presetAssetsInput = document.getElementById("presetAssetsInput");
  const presetStyleInput = document.getElementById("presetStyleInput");
  const presetGlossaryInput = document.getElementById("presetGlossaryInput");
  const presetStatusNote = document.getElementById("presetStatusNote");
  const presetSaveBtn = document.getElementById("presetSaveBtn");
  const presetApplyBtn = document.getElementById("presetApplyBtn");
  const proofDrawer = document.getElementById("proofDrawer");
  const proofToggleBtn = document.getElementById("proofToggleBtn");
  const proofCloseBtn = document.getElementById("proofCloseBtn");
  const proofSrtFile = document.getElementById("proofSrtFile");
  const proofGlossaryInput = document.getElementById("proofGlossaryInput");
  const proofStatusNote = document.getElementById("proofStatusNote");
  const proofSaveGlossaryBtn = document.getElementById("proofSaveGlossaryBtn");
  const proofRunZeroBtn = document.getElementById("proofRunZeroBtn");
  const proofRunAiBtn = document.getElementById("proofRunAiBtn");
  const editSettingsBtn = document.getElementById("editSettingsBtn");
  const editSettingsDrawer = document.getElementById("editSettingsDrawer");
  const editSettingsCloseBtn = document.getElementById("editSettingsCloseBtn");
  const editSettingsSaveBtn = document.getElementById("editSettingsSaveBtn");
  const editSettingsResetBtn = document.getElementById("editSettingsResetBtn");
  const editSettingsNote = document.getElementById("editSettingsNote");
  const setPadSec = document.getElementById("setPadSec");
  const setZoomScale = document.getElementById("setZoomScale");
  const setVadThresh = document.getElementById("setVadThresh");
  const setVadMinMs = document.getElementById("setVadMinMs");
  const setBeatSens = document.getElementById("setBeatSens");
  const setAudioCeilingDb = document.getElementById("setAudioCeilingDb");
  const audioCeilingDrawer = document.getElementById("audioCeilingDrawer");
  const audioCeilingToggleBtn = document.getElementById("audioCeilingToggleBtn");
  const audioCeilingCloseBtn = document.getElementById("audioCeilingCloseBtn");
  const audioCeilingInput = document.getElementById("audioCeilingInput");
  const runAudioCeilingBtn = document.getElementById("runAudioCeilingBtn");
  const cleanAudioDrawer = document.getElementById("cleanAudioDrawer");
  const cleanAudioToggleBtn = document.getElementById("cleanAudioToggleBtn");
  const cleanAudioCloseBtn = document.getElementById("cleanAudioCloseBtn");
  const cleanAudioModeHint = document.getElementById("cleanAudioModeHint");
  const runCleanAudioBtn = document.getElementById("runCleanAudioBtn");
  const srtDrawer = document.getElementById("srtDrawer");
  const srtToggleBtn = document.getElementById("srtToggleBtn");
  const srtCloseBtn = document.getElementById("srtCloseBtn");
  const srtGeminiOpts = document.getElementById("srtGeminiOpts");
  const srtGeminiKeyStatus = document.getElementById("srtGeminiKeyStatus");
  const srtGeminiKeyInput = document.getElementById("srtGeminiKeyInput");
  const srtGetKeyBtn = document.getElementById("srtGetKeyBtn");
  const srtUseStudioClean = document.getElementById("srtUseStudioClean");
  const srtEcoSpeed = document.getElementById("srtEcoSpeed");
  const srtForceRefresh = document.getElementById("srtForceRefresh");
  const srtDrawerHint = document.getElementById("srtDrawerHint");
  const runSrtBtn = document.getElementById("runSrtBtn");
  const toolkitResultToggleBtn = document.getElementById("toolkitResultToggleBtn");
  const toolkitResultClearBtn = document.getElementById("toolkitResultClearBtn");
  const toolkitResultExpandBtn = document.getElementById("toolkitResultExpandBtn");
  const toolkitResultLabel = document.getElementById("toolkitResultLabel");
  const modeToolsBtn = document.getElementById("modeToolsBtn");
  const modeChatBtn = document.getElementById("modeChatBtn");
  const reportSheet = document.getElementById("reportSheet");
  const reportCloseBtn = document.getElementById("reportCloseBtn");
  const reportSheetTitle = document.getElementById("reportSheetTitle");
  const brandInfo = document.getElementById("brandInfo");
  const brandVer = document.getElementById("brandVer");
  const updateOpenBtn = document.getElementById("updateOpenBtn");
  const updatePillLabel = document.getElementById("updatePillLabel");
  const updateDot = document.getElementById("updateDot");
  const settingsUpdateBtn = document.getElementById("settingsUpdateBtn");
  const updateDrawer = document.getElementById("updateDrawer");
  const updateCloseBtn = document.getElementById("updateCloseBtn");
  const updateCurrentVer = document.getElementById("updateCurrentVer");
  const updateLatestVer = document.getElementById("updateLatestVer");
  const updateStateBadge = document.getElementById("updateStateBadge");
  const updateReleasedAt = document.getElementById("updateReleasedAt");
  const updateChangelogList = document.getElementById("updateChangelogList");
  const updateStatusBox = document.getElementById("updateStatusBox");
  const updateStatusText = document.getElementById("updateStatusText");
  const updateReloadBtn = document.getElementById("updateReloadBtn");
  const updateCheckBtn = document.getElementById("updateCheckBtn");
  const updateApplyBtn = document.getElementById("updateApplyBtn");
  const reportBadge = document.getElementById("reportBadge");
  const reportSummaryBox = document.getElementById("reportSummaryBox");
  const reportHeadline = document.getElementById("reportHeadline");
  const reportMeta = document.getElementById("reportMeta");
  const reportLogPre = document.getElementById("reportLogPre");
  const copyReportBtn = document.getElementById("copyReportBtn");
  const reportGithubBtn = document.getElementById("reportGithubBtn");
  let lastReportState = { isError: false, headline: "ผลลัพธ์ล่าสุด", body: "", meta: "" };
  const setAutoBackup = document.getElementById("setAutoBackup");
  const setFillerWords = document.getElementById("setFillerWords");
  const searchToggleBtn = document.getElementById("searchToggleBtn");
  const searchDrawer = document.getElementById("searchDrawer");
  const searchCloseBtn = document.getElementById("searchCloseBtn");
  const searchQueryInput = document.getElementById("searchQueryInput");
  const searchReloadBtn = document.getElementById("searchReloadBtn");
  const searchSrtFile = document.getElementById("searchSrtFile");
  const searchSourceNote = document.getElementById("searchSourceNote");
  const searchResultsList = document.getElementById("searchResultsList");
  const takesToggleBtn = document.getElementById("takesToggleBtn");
  const takesDrawer = document.getElementById("takesDrawer");
  const takesCloseBtn = document.getElementById("takesCloseBtn");
  const takesSrtFile = document.getElementById("takesSrtFile");
  const takesSimInput = document.getElementById("takesSimInput");
  const takesGapInput = document.getElementById("takesGapInput");
  const runTakesBtn = document.getElementById("runTakesBtn");
  const feedbackToggleBtn = document.getElementById("feedbackToggleBtn");
  const feedbackDrawer = document.getElementById("feedbackDrawer");
  const feedbackCloseBtn = document.getElementById("feedbackCloseBtn");
  const fbTitleInput = document.getElementById("fbTitleInput");
  const fbBodyInput = document.getElementById("fbBodyInput");
  const fbSendBtn = document.getElementById("fbSendBtn");

  const GITHUB_ISSUES_URL = "https://github.com/beackham-wip/premiere-pro-agent-chat/issues/new";

  function openExternalUrl(url) {
    try {
      if (window.cep && window.cep.util && typeof window.cep.util.openURLInDefaultBrowser === "function") {
        window.cep.util.openURLInDefaultBrowser(url);
        return;
      }
      if (window.__adobe_cep__ && typeof window.__adobe_cep__.openURLInDefaultBrowser === "function") {
        window.__adobe_cep__.openURLInDefaultBrowser(url);
        return;
      }
    } catch (_) {}
    window.open(url, "_blank");
  }

  function openGitHubIssue({ type = "bug", title = "", details = "", errorText = "" }) {
    const prefixMap = { bug: "[Bug]", enhancement: "[Feature]", feedback: "[Feedback]" };
    const prefix = prefixMap[type] || "[Feedback]";
    const finalTitle = `${prefix} ${title || (errorText ? errorText.slice(0, 60) : "ฟีดแบกจากผู้ใช้งาน")}`.trim();

    const envLines = [
      `- **App:** Antigravity Agent Chat v2.2.0 (Premiere Pro CEP)`,
      `- **Premiere Context:** ${premiereContextText ? premiereContextText.textContent : "unknown"}`,
      `- **Platform:** ${navigator.platform || "Windows"}`,
    ];
    const sections = [];
    if (details) sections.push(`### รายละเอียด\n${details}`);
    if (errorText) sections.push(`### ข้อความ Error\n\`\`\`\n${errorText}\n\`\`\``);
    sections.push(`### ข้อมูลระบบ (แนบอัตโนมัติ)\n${envLines.join("\n")}`);

    const params = new URLSearchParams();
    params.set("title", finalTitle);
    params.set("body", sections.join("\n\n"));
    if (type === "bug" || type === "enhancement") {
      params.set("labels", type);
    }
    openExternalUrl(`${GITHUB_ISSUES_URL}?${params.toString()}`);
  }

  let savedPresets = [];
  let activePresetId = null;
  let savedGlossaryRules = [];
  let searchCuesCache = [];
  let lastBackupInfo = null;

  const DEFAULT_EDIT_SETTINGS = {
    padSec: 0.10,
    zoomScale: 112,
    vadThreshold: 0.50,
    vadMinSilenceMs: 500,
    beatSensitivity: 1.35,
    audioCeilingDb: -6,
    autoBackup: true,
    fillerWords: "เอ่อ, อ่า, อ้า, อืม, อือ, เออ, เอ๊ะ, แบบว่า, ก็คือ, คือแบบ, คือว่า, อย่างเงี้ย, อย่างงี้, อะไรอย่างเงี้ย, ประมาณว่า, um, uh, erm, hmm",
  };

  function getEditSettings() {
    try {
      const raw = JSON.parse(localStorage.getItem("agy_edit_settings") || "null");
      if (raw && typeof raw === "object") {
        const parsedCeiling = Number(raw.audioCeilingDb);
        return {
          padSec: Number(raw.padSec) || DEFAULT_EDIT_SETTINGS.padSec,
          zoomScale: Number(raw.zoomScale) || DEFAULT_EDIT_SETTINGS.zoomScale,
          vadThreshold: Number(raw.vadThreshold) || DEFAULT_EDIT_SETTINGS.vadThreshold,
          vadMinSilenceMs: Number(raw.vadMinSilenceMs) || DEFAULT_EDIT_SETTINGS.vadMinSilenceMs,
          beatSensitivity: Number(raw.beatSensitivity) || DEFAULT_EDIT_SETTINGS.beatSensitivity,
          audioCeilingDb: !isNaN(parsedCeiling) && parsedCeiling <= -1 && parsedCeiling >= -24
            ? parsedCeiling
            : DEFAULT_EDIT_SETTINGS.audioCeilingDb,
          autoBackup: typeof raw.autoBackup === "boolean" ? raw.autoBackup : true,
          fillerWords: typeof raw.fillerWords === "string" && raw.fillerWords.trim()
            ? raw.fillerWords.trim()
            : DEFAULT_EDIT_SETTINGS.fillerWords,
        };
      }
    } catch (_) {}
    return { ...DEFAULT_EDIT_SETTINGS };
  }

  function populateEditSettingsUI() {
    const s = getEditSettings();
    if (setPadSec) setPadSec.value = String(s.padSec);
    if (setZoomScale) setZoomScale.value = String(s.zoomScale);
    if (setVadThresh) setVadThresh.value = String(s.vadThreshold);
    if (setVadMinMs) setVadMinMs.value = String(s.vadMinSilenceMs);
    if (setBeatSens) setBeatSens.value = String(s.beatSensitivity);
    if (setAudioCeilingDb) setAudioCeilingDb.value = String(s.audioCeilingDb);
    if (audioCeilingInput) audioCeilingInput.value = String(s.audioCeilingDb);
    if (setAutoBackup) setAutoBackup.checked = s.autoBackup !== false;
    if (setFillerWords) setFillerWords.value = s.fillerWords;
  }

  function saveEditSettingsFromUI() {
    const rawCeil = Number(setAudioCeilingDb && setAudioCeilingDb.value);
    const next = {
      padSec: Math.max(0.02, Math.min(0.40, Number(setPadSec && setPadSec.value) || 0.10)),
      zoomScale: Math.max(104, Math.min(135, Math.round(Number(setZoomScale && setZoomScale.value) || 112))),
      vadThreshold: Math.max(0.25, Math.min(0.85, Number(setVadThresh && setVadThresh.value) || 0.50)),
      vadMinSilenceMs: Math.max(250, Math.min(1500, Math.round(Number(setVadMinMs && setVadMinMs.value) || 500))),
      beatSensitivity: Math.max(1.10, Math.min(2.00, Number(setBeatSens && setBeatSens.value) || 1.35)),
      audioCeilingDb: !isNaN(rawCeil) ? Math.max(-24, Math.min(-1, rawCeil)) : -6,
      autoBackup: setAutoBackup ? Boolean(setAutoBackup.checked) : true,
      fillerWords: (setFillerWords && setFillerWords.value.trim()) || DEFAULT_EDIT_SETTINGS.fillerWords,
    };
    try { localStorage.setItem("agy_edit_settings", JSON.stringify(next)); } catch (_) {}
    populateEditSettingsUI();
    if (editSettingsNote) editSettingsNote.textContent = "บันทึกค่าเรียบร้อยแล้ว!";
    return next;
  }

  async function createAutoBackupIfEnabled(msgUI, tagLabel) {
    if (!window.__adobe_cep__) return null;
    if (!getEditSettings().autoBackup) return null;
    const bRes = await evalExtendScriptJson(`quickCreateSequenceBackup(${JSON.stringify(tagLabel || "")})`);
    if (bRes && bRes.ok) {
      lastBackupInfo = bRes;
      if (msgUI) msgUI.addTool(`🛡️ สำรอง Sequence ไว้ใน 99_Backup: ${bRes.backupName}`);
      return bRes;
    }
    return null;
  }

  function attachRestoreBackupButton(msgUI, backupInfo) {
    if (!msgUI || !backupInfo || !backupInfo.backupSequenceId) return;
    msgUI.addActionButton("↩️ ย้อนกลับก่อนตัด (Restore 1-Click)", async (btn) => {
      btn.disabled = true;
      btn.textContent = "⏳ กำลังเปิด Sequence ก่อนตัด...";
      const resUI = createAssistantMessage();
      const payload = JSON.stringify({
        backupSequenceId: backupInfo.backupSequenceId,
        backupName: backupInfo.backupName,
      });
      const r = await evalExtendScriptJson(`quickRestoreSequenceBackup(${JSON.stringify(payload)})`);
      if (r && r.ok) {
        resUI.appendToken(r.message);
        resUI.setMeta("⚡ 0 Token • ย้อนกลับก่อนตัดสำเร็จ", true);
        btn.textContent = "✅ เปิด Sequence สำรองแล้ว";
        refreshPremiereContext();
      } else {
        resUI.setError((r && r.message) || "กู้คืน Sequence สำรองไม่สำเร็จ");
        btn.disabled = false;
        btn.textContent = "↩️ ลองย้อนกลับอีกครั้ง";
      }
    });
  }

  let isStreaming = false;
  let abortController = null;
  let includeContext = true;
  let oneShotMode = false;
  let activeEngine = "agy";
  let latestPremiereCtx = null;
  let sessionTokens = 0;
  let sessionTurns = 0;
  let isProAiAvailable = true;

  function showFreeGimmickNotice() {
    const msgUI = createAssistantMessage();
    msgUI.appendToken(
      `🔒 **คำสั่งนี้ต้องใช้ระบบ AI (โหมด Pro)**\n` +
      `ตอนนี้คุณใช้งานอยู่ในโหมดฟรี รองรับเฉพาะคำสั่งด่วน 0 Token (เช่น \`9:16\`, \`ซูม 112%\`, \`เพิ่มเสียง +3dB\`, \`แบ่งตอนละ 15 นาที\`)\n\n` +
      `**อยากได้ก็จ่ายตังสิ** 😏`
    );
    msgUI.setMeta("🔒 โหมดฟรี (0 Token)", false);
  }

  function formatTokens(n) {
    if (!n || n <= 0) return "0 tok";
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k tok`;
    return `${n} tok`;
  }

  function formatClock(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    const pad = (n) => (n < 10 ? "0" + n : String(n));
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(rem)}` : `${pad(m)}:${pad(rem)}`;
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

  let hostScriptLoadedOnce = false;
  async function reloadHostExtendScript() {
    if (!window.__adobe_cep__) return false;
    try {
      const extPath = window.__adobe_cep__.getSystemPath("extension");
      if (!extPath) return false;
      const jsxPath = String(extPath).replace(/\\/g, "/") + "/host/index.jsx";
      const loader =
        `(function(){ var f = new File(${JSON.stringify(jsxPath)}); f.encoding = "UTF-8"; if (!f.open("r")) return "ERR"; var c = f.read(); f.close(); $.global.eval(c); return "OK"; })()`;
      const res = await evalExtendScript(loader);
      hostScriptLoadedOnce = res === "OK";
      return hostScriptLoadedOnce;
    } catch (_) {
      return false;
    }
  }

  async function evalExtendScriptJson(expr) {
    let raw = await evalExtendScript(expr);
    if (!raw || raw === "EvalScript error.") {
      await reloadHostExtendScript();
      raw = await evalExtendScript(expr);
    }
    if (!raw || raw === "EvalScript error.") {
      return { ok: false, message: "Premiere Pro ไม่สามารถรันสคริปต์ได้ (ลองปิดแล้วเปิด Panel ใหม่ หรือเช็กว่าเปิดโปรเจกต์อยู่)" };
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      return { ok: false, message: `อ่านผลลัพธ์จาก Premiere Pro ไม่สำเร็จ: ${String(raw).slice(0, 120)}` };
    }
  }

  async function refreshPremiereContext() {
    if (!window.__adobe_cep__) {
      premiereContextText.textContent = "Preview Mode (นอก Premiere Pro)";
      latestPremiereCtx = null;
      return null;
    }
    try {
      const data = await evalExtendScriptJson("getQuickPremiereContext()");
      if (data && data.ok) {
        latestPremiereCtx = data;
        const seqPart = data.activeSequence ? ` • Seq: ${data.activeSequence}` : " • ไม่มี Sequence ที่เปิด";
        const timePart = data.playheadSeconds !== null ? ` (${data.playheadSeconds}s)` : "";
        premiereContextText.textContent = `${data.projectName || "Untitled"}${seqPart}${timePart}`;
        return data;
      } else {
        premiereContextText.textContent = `Premiere Pro: ${(data && (data.error || data.message)) || "ไม่มีโปรเจกต์"}`;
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
      if (data.version) {
        const vTag = `v${String(data.version).replace(/^v/i, "")}`;
        if (brandVer) brandVer.textContent = vTag;
        if (brandInfo) brandInfo.title = `Antigravity ${vTag}`;
        if (reportMeta) reportMeta.textContent = `Antigravity ${vTag}`;
        if (updateCurrentVer) updateCurrentVer.textContent = vTag;
        if (settingsUpdateBtn && !latestUpdateInfo?.hasUpdate) {
          settingsUpdateBtn.textContent = `อัปเดตเวอร์ชัน (${vTag})`;
        }
      }
      isProAiAvailable = Boolean(data.agyAvailable ?? data.ready);
      document.body.classList.toggle("mode-free", !isProAiAvailable);
      if (!isProAiAvailable && !document.body.classList.contains("mode-toolkit")) {
        setUiViewMode("toolkit");
      }
      if (!isStreaming) {
        statusDot.className = "status-dot ok";
        statusText.textContent = isProAiAvailable ? "พร้อมใช้งาน" : "โหมดฟรี (0 Token)";
      }
      return true;
    } catch (e) {
      if (!isStreaming) {
        statusDot.className = "status-dot err";
        statusText.textContent = "ยังไม่เปิด Bridge";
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
    document.body.classList.add("has-toolkit-result");
    document.body.classList.remove("result-dock-hidden", "has-toolkit-error");
    if (toolkitResultToggleBtn) toolkitResultToggleBtn.textContent = "▾ ซ่อน";
    if (toolkitResultLabel) toolkitResultLabel.textContent = "กำลังทำงาน...";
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

    let progressBox = null;
    let progressTimerId = null;
    let progressPollId = null;
    let progressStartMs = 0;
    let progressLabelText = "";
    let progressPercent = null;
    let progressDetailText = "";

    function renderProgress() {
      if (!progressBox) return;
      const elapsedSec = (performance.now() - progressStartMs) / 1000;
      const clockStr = formatClock(elapsedSec);
      const lblEl = progressBox.querySelector(".progress-label");
      const timEl = progressBox.querySelector(".progress-timer");
      const fillEl = progressBox.querySelector(".progress-fill");
      const leftEl = progressBox.querySelector(".progress-sub-left");
      const rightEl = progressBox.querySelector(".progress-sub-right");

      if (lblEl) lblEl.textContent = progressLabelText || "กำลังประมวลผล...";
      if (timEl) timEl.textContent = `⏱ ${clockStr}`;

      let pctStr = "";
      let etaStr = "";
      if (typeof progressPercent === "number" && progressPercent >= 0) {
        const clamped = Math.max(0, Math.min(100, Math.round(progressPercent)));
        if (fillEl) {
          fillEl.classList.remove("indeterminate");
          fillEl.style.width = `${clamped}%`;
        }
        pctStr = `${clamped}%`;
        if (clamped >= 4 && clamped < 100 && elapsedSec >= 2) {
          const etaSec = (elapsedSec * (100 - clamped)) / clamped;
          etaStr = `เหลือ ~${formatClock(etaSec)}`;
        }
      } else {
        if (fillEl) {
          fillEl.classList.add("indeterminate");
          fillEl.style.width = "";
        }
        pctStr = "กำลังทำงาน...";
      }

      if (leftEl) leftEl.textContent = progressDetailText || pctStr;
      if (rightEl) rightEl.textContent = etaStr || (progressDetailText ? pctStr : "");
      if (isStreaming && statusText) {
        const pctTag = typeof progressPercent === "number" ? `${Math.round(progressPercent)}% • ` : "";
        statusText.textContent = `กำลังทำงาน... ${pctTag}${clockStr}`;
      }
    }

    function stopProgressInternal() {
      if (progressTimerId) {
        clearInterval(progressTimerId);
        progressTimerId = null;
      }
      if (progressPollId) {
        clearInterval(progressPollId);
        progressPollId = null;
      }
      if (progressBox) {
        progressBox.remove();
        progressBox = null;
      }
    }

    return {
      wrap,
      activityList,
      bubble,
      meta,
      rawText: "",
      startProgress(label, opts = {}) {
        stopProgressInternal();
        progressStartMs = performance.now();
        progressLabelText = label || "กำลังประมวลผล...";
        progressPercent = typeof opts.percent === "number" ? opts.percent : null;
        progressDetailText = opts.detail || "";

        progressBox = document.createElement("div");
        progressBox.className = "progress-box";
        progressBox.innerHTML =
          `<div class="progress-top"><span class="progress-label"></span><span class="progress-timer">⏱ 00:00</span></div>` +
          `<div class="progress-track"><div class="progress-fill indeterminate"></div></div>` +
          `<div class="progress-sub"><span class="progress-sub-left"></span><span class="progress-sub-right"></span></div>`;
        wrap.insertBefore(progressBox, bubble);
        renderProgress();
        scrollToBottom();

        progressTimerId = setInterval(renderProgress, 250);

        if (opts.pollLocal) {
          const baseOffset = typeof opts.basePercent === "number" ? opts.basePercent : 0;
          const span = typeof opts.spanPercent === "number" ? opts.spanPercent : 100;
          progressPollId = setInterval(async () => {
            try {
              const r = await fetch(`${BRIDGE_URL}/local/progress`, { cache: "no-store" });
              if (!r.ok) return;
              const p = await r.json();
              if (p && p.ok && p.running) {
                if (p.stage) progressDetailText = p.stage;
                if (typeof p.percent === "number") {
                  progressPercent = baseOffset + (p.percent * span) / 100;
                }
                renderProgress();
              }
            } catch (_) {}
          }, 750);
        }
      },
      updateProgress(label, percent, detail) {
        if (label !== undefined && label !== null) progressLabelText = label;
        if (percent !== undefined) progressPercent = percent;
        if (detail !== undefined) progressDetailText = detail;
        renderProgress();
      },
      stopProgress() {
        stopProgressInternal();
      },
      addActionButton(label, onClick) {
        let row = bubble.querySelector(".plan-action-row");
        if (!row) {
          row = document.createElement("div");
          row.className = "plan-action-row";
          bubble.appendChild(row);
        }
        const btn = document.createElement("button");
        btn.className = "plan-confirm-btn";
        btn.textContent = label;
        btn.addEventListener("click", () => onClick(btn));
        row.appendChild(btn);
        scrollToBottom();
        return btn;
      },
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
        stopProgressInternal();
        const th = activityList.querySelector(".activity-item.thought");
        if (th) th.remove();
        this.rawText += chunk;
        bubble.innerHTML = renderMarkdown(this.rawText);
        const firstLine = String(this.rawText || "").replace(/[#*`_]/g, "").trim().split(/\r?\n/)[0] || "ผลลัพธ์ล่าสุด";
        lastReportState = {
          isError: false,
          headline: firstLine.slice(0, 80),
          body: String(this.rawText || "").trim(),
          meta: `v2.3.0 • ${premiereContextText ? premiereContextText.textContent : "Premiere Pro"} • ${new Date().toLocaleTimeString("th-TH")}`,
        };
        if (toolkitResultLabel) toolkitResultLabel.textContent = firstLine.slice(0, 56);
        scrollToBottom();
      },
      setMeta(text, isZeroToken = false) {
        meta.textContent = text;
        meta.classList.toggle("zero-token", isZeroToken);
        scrollToBottom();
      },
      setError(errText) {
        stopProgressInternal();
        const errStr = String(errText || "ไม่ทราบสาเหตุ");
        wrap.className = "msg assistant error";
        bubble.textContent = `เกิดข้อผิดพลาด: ${errStr}`;
        document.body.classList.add("has-toolkit-result", "has-toolkit-error");
        const shortErr = errStr.split(/\r?\n/)[0].slice(0, 56);
        if (toolkitResultLabel) toolkitResultLabel.textContent = `Error: ${shortErr}`;
        lastReportState = {
          isError: true,
          headline: shortErr || "เกิดข้อผิดพลาดระหว่างทำงาน",
          body: errStr,
          meta: `v2.3.0 • ${premiereContextText ? premiereContextText.textContent : "Premiere Pro"} • ${new Date().toLocaleTimeString("th-TH")}`,
        };

        const btnRow = document.createElement("div");
        btnRow.className = "error-btn-row";

        const expandBtn = document.createElement("button");
        expandBtn.className = "error-report-btn primary-expand";
        expandBtn.textContent = "เปิดดู Error เต็มจอ";
        expandBtn.addEventListener("click", () => openReportSheet(lastReportState));
        btnRow.appendChild(expandBtn);

        const reportBtn = document.createElement("button");
        reportBtn.className = "error-report-btn";
        reportBtn.textContent = "แจ้งบั๊ก GitHub";
        reportBtn.addEventListener("click", () => {
          openGitHubIssue({
            type: "bug",
            title: errStr.slice(0, 65),
            errorText: errStr,
          });
        });
        btnRow.appendChild(reportBtn);
        bubble.appendChild(btnRow);
        scrollToBottom();

        // Auto-open unobstructed Full-Height Error Sheet in Toolkit mode for clean screenshot/copy
        if (document.body.classList.contains("mode-toolkit")) {
          openReportSheet(lastReportState);
        }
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
      return { type: "jsx_arg", fn: "quickPunchInZoom", arg: getEditSettings().zoomScale, label: "ซูมสลับคัต" };
    }
    if (/^(จับจังหวะเพลง|ปัก\s*beat|beat\s*detect|beat\s*markers?|จังหวะเพลง)$/.test(t)) {
      return { type: "local", action: "localBeats", label: "ปัก Marker ตามจังหวะเพลง (Beat Detect)" };
    }
    const mCeiling = t.match(/^(?:คุมเสียง|จำกัดเสียง|กันเสียงแตก|เสียงเกินสีเหลือง|ปรับเสียงไม่เกิน|ลดเสียงไม่เกิน|audio\s*ceiling|peak\s*limit|limit\s*audio)(?:\s*(?:ไม่เกิน|ที่|<=?)?\s*(-?\d+(?:\.\d+)?)\s*(?:db)?)?$/);
    if (mCeiling) {
      const customDb = mCeiling[1] !== undefined ? -Math.abs(Number(mCeiling[1])) : null;
      const targetDb = customDb !== null && customDb <= -1 && customDb >= -24 ? customDb : getEditSettings().audioCeilingDb;
      return { type: "local", action: "localAudioCeiling", arg: { targetDb }, label: `คุมเสียงไม่เกิน ${targetDb} dB` };
    }
    if (/^(จับเทคซ้ำ|จับเทคพูดซ้ำ|เทคซ้ำ|repeated\s*takes?)$/.test(t)) {
      return { type: "takes", label: "จับเทคพูดซ้ำ (0 Token)" };
    }
    if (/^(ย้อนกลับก่อนตัด|กู้คืนก่อนตัด|restore\s*backup|undo\s*cut)$/.test(t)) {
      return { type: "restore_backup", label: "ย้อนกลับก่อนตัด (Restore Backup)" };
    }
    if (/^(ตัดเงียบทิ้ง|ตัดเงียบออก|ตัดช่วงเงียบทิ้ง|jump\s*cut|jumpcut)$/.test(t)) {
      return { type: "local", action: "localJumpcut", label: "ตัดเงียบทิ้ง (Auto Jump-Cut)" };
    }
    if (/^(ตัดเสียงแทรก|ตัดช่วงไม่พูด|ตัดเสียงรบกวนช่วงไม่พูด|vad\s*cut|vad)$/.test(t)) {
      return { type: "local", action: "localVadCut", label: "ตัดเสียงแทรก (Silero VAD)" };
    }
    if (/^(ตัดเอ่อ|ตัดเอ่ออ่า|ตัดเอ่อ\/อ่า|ตัดคำฟุ่มเฟือย|cut\s*fillers|fillers)$/.test(t)) {
      return { type: "local", action: "localFillers", label: "ตัดเอ่อ/อ่า (Master SRT)" };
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
    if (/^(หาช่วงเงียบ|เช็กช่วงเงียบ|ตัดช่วงเงียบ|detect silence|เช็ก\s*dead\s*air|ตรวจ\s*dead\s*air|dead\s*air)$/.test(t)) {
      return { type: "local", action: "localSilence", label: "🚨 เช็ก Dead Air (>3 วิ)" };
    }
    if (/^(ทำซับ|สร้าง\s*srt|ทำซับ\s*srt|ถอดเสียง)$/.test(t)) {
      return { type: "local", action: "localSrt", label: "ทำซับ SRT (Whisper)" };
    }
    // Project Presets (e.g. "บันทึก preset ติวภาษี", "ใช้ preset ติวภาษี")
    const mSavePreset = text.trim().match(/^(?:บันทึก|เซฟ|save)\s*preset\s*(?:ชื่อ\s*)?["“]?([^"”]+?)["”]?$/i);
    if (mSavePreset && mSavePreset[1].trim()) {
      return { type: "preset_save", name: mSavePreset[1].trim(), label: `บันทึก Preset "${mSavePreset[1].trim()}"` };
    }
    const mApplyPreset = text.trim().match(/^(?:ใช้|ใช้งาน|apply|load|โหลด)\s*preset\s*["“]?([^"”]+?)["”]?$/i);
    if (mApplyPreset && mApplyPreset[1].trim()) {
      return { type: "preset_apply", name: mApplyPreset[1].trim(), label: `ใช้งาน Preset "${mApplyPreset[1].trim()}"` };
    }
    // Auto Split Parts (e.g. "แบ่งตอนละ 15 นาที", "แบ่งพาร์ท 10 นาที", "แบ่งเป็น 4 ตอน", "split 15m")
    const mSplitMin = t.match(/^(?:แบ่งตอน|แบ่งพาร์ท|แยกตอน|แยกพาร์ท|split(?:\s*parts?)?)\s*(?:ละ|ทุก|ทุกๆ)?\s*(\d+(?:\.\d+)?)\s*(?:นาที|min|mins|m)$/);
    if (mSplitMin) {
      const mins = Math.max(1, Number(mSplitMin[1]));
      return { type: "split", mode: "minutes", value: mins, label: `แบ่งตอนละ ${mins} นาที` };
    }
    const mSplitCnt = t.match(/^(?:แบ่ง|แยก|split)\s*(?:เป็น|ออกเป็น)?\s*(\d+)\s*(?:ตอน|พาร์ท|parts?)$/);
    if (mSplitCnt) {
      const cnt = Math.max(2, parseInt(mSplitCnt[1], 10));
      return { type: "split", mode: "count", value: cnt, label: `แบ่งเป็น ${cnt} ตอน` };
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
      if (!r || r.type === "local" || r.type === "pipeline" || r.type === "split" || r.type === "preset_save" || r.type === "preset_apply" || r.type === "takes" || r.type === "restore_backup") return null;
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
        await runLocalWorkflow(routed.action, trimmed, routed.arg);
      } else if (routed.type === "pipeline") {
        await runAutoRoughCutPipeline();
      } else if (routed.type === "split") {
        await runSplitPartsPlan({ mode: routed.mode, value: routed.value, addMarkers: true, createSubsequences: true });
      } else if (routed.type === "preset_save") {
        await quickSaveProjectPresetByName(routed.name);
      } else if (routed.type === "preset_apply") {
        await quickApplyProjectPresetByName(routed.name);
      } else if (routed.type === "takes") {
        await runRepeatedTakesScan({});
      } else if (routed.type === "restore_backup") {
        appendUserMessage(trimmed);
        const mUI = createAssistantMessage();
        if (!lastBackupInfo) {
          mUI.setError("ยังไม่มี Sequence สำรองในรอบนี้ (ดู Sequence สำรองย้อนหลังได้ใน Bin 99_Backup ครับ)");
        } else {
          const r = await evalExtendScriptJson(`quickRestoreSequenceBackup(${JSON.stringify(JSON.stringify(lastBackupInfo))})`);
          if (r && r.ok) {
            mUI.appendToken(r.message);
            mUI.setMeta("⚡ 0 Token • ย้อนกลับก่อนตัดสำเร็จ", true);
            refreshPremiereContext();
          } else {
            mUI.setError((r && r.message) || "กู้คืนไม่สำเร็จ");
          }
        }
      }
      return;
    }

    // Free mode gate: if user typed a non-Command-Router prompt without AGY Pro, show playful gimmick!
    if (!isProAiAvailable) {
      promptInput.value = "";
      autoResizeInput();
      showFreeGimmickNotice();
      return;
    }

    // Switch to full Chat view when sending a real AI prompt
    if (document.body.classList.contains("mode-toolkit")) {
      setUiViewMode("chat");
    }

    appendUserMessage(trimmed);
    promptInput.value = "";
    autoResizeInput();

    const msgUI = createAssistantMessage();
    setStreamingState(true);
    msgUI.startProgress("กำลังประมวลผลคำสั่ง AI...", { percent: null });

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

  async function runLocalWorkflow(action, label, extraArg) {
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
      if (action !== "localJumpcut" && action !== "localFillers" && action !== "localVadCut" && action !== "localBeats" && action !== "localAudioCeiling") {
        msgUI.addTool("อ่านไฟล์สื่อของคลิปที่เลือกใน Premiere Pro");
        const clipRaw = await evalExtendScript("quickGetTargetClipMedia()");
        clipInfo = JSON.parse(clipRaw || "{}");
        if (!clipInfo.ok || !clipInfo.mediaPath) {
          msgUI.setError(clipInfo.message || "ไม่พบไฟล์สื่อของคลิปที่เลือก");
          return;
        }
      }

      if (action === "localSilence") {
        msgUI.addTool(`FFmpeg ตรวจ Dead Air (>3 วิ): ${clipInfo.clipName}`);
        msgUI.startProgress(`กำลังสแกนหาช่วงเงียบยาว >3 วิ: ${clipInfo.clipName}`, { pollLocal: true });
        const res = await fetch(`${BRIDGE_URL}/local/silence`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath, noiseDb: "auto", minDur: "3.0" }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ตรวจ Dead Air ไม่สำเร็จ");
          return;
        }
        let marked = 0;
        let markCappedNote = "";
        if (data.ranges && data.ranges.length > 0) {
          msgUI.updateProgress("กำลังปัก Marker ชี้จุด Dead Air บน Timeline...", 95);
          const payload = JSON.stringify({
            ranges: data.ranges,
            timelineStartSec: clipInfo.timelineStartSec,
            timelineEndSec: clipInfo.timelineEndSec,
            sourceInSec: clipInfo.sourceInSec,
          });
          const markRaw = await evalExtendScript(`quickAddSilenceMarkers(${JSON.stringify(payload)})`);
          const markRes = JSON.parse(markRaw || "{}");
          marked = markRes.added || 0;
          if (markRes.capped) {
            markCappedNote = ` *(คัด ${marked} ช่วงที่ยาวที่สุดกระจายทั่วทั้งคลิป)*`;
          }
        }
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const volInfo = data.meanVolumeDb !== null && data.meanVolumeDb !== undefined
          ? `\n(ความดังเฉลี่ยคลิป: ${data.meanVolumeDb} dB • เกณฑ์ตรวจเงียบ: ${data.usedThresholdDb} dB)`
          : "";
        if (data.count === 0) {
          msgUI.appendToken(
            `✅ ตรวจ Dead Air (>3 วิ) คลิป \`${clipInfo.clipName}\` เรียบร้อย!${volInfo}\n` +
            `ไม่พบช่วงเงียบยาวเกิน 3 วินาที พร้อม Export ครับ`
          );
        } else {
          msgUI.appendToken(
            `🚨 ตรวจ Dead Air (>3 วิ) คลิป \`${clipInfo.clipName}\` เสร็จแล้ว!${volInfo}\n` +
            `พบหลุมเงียบยาว >3 วิ ทั้งหมด **${data.count} จุด** (รวม ${data.totalSilenceSec} วินาที)\n` +
            `ปัก Marker สีส้มพร้อมแถบความยาวบน Timeline ให้แล้ว **${marked} จุด**${markCappedNote}`
          );
        }
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Dead Air Check)`, true);
      } else if (action === "localSrt") {
        let seqCtx = null;
        try {
          const parsedCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
          if (parsedCtx && parsedCtx.ok) seqCtx = parsedCtx;
        } catch (_) {}
        msgUI.addTool(`Whisper Local ถอดเสียง: ${clipInfo.clipName}`);
        msgUI.startProgress(`กำลังถอดเสียงทำซับ: ${clipInfo.clipName}`, { pollLocal: true });
        const res = await fetch(`${BRIDGE_URL}/local/srt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath, language: "th" }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ถอดเสียงไม่สำเร็จ");
          return;
        }
        const placedInfo = await remapAndPlaceSrtOnTimeline(data.srtPath, seqCtx, msgUI);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        msgUI.appendToken(
          `สร้างซับจากคลิป \`${clipInfo.clipName}\` เสร็จแล้ว!\n` +
          `• **จำนวนบรรทัด:** ${placedInfo.cueCount || data.segmentCount} บรรทัด${placedInfo.remapped ? " *(แปลงเวลาให้ตรง Timeline ที่ตัดแล้วอัตโนมัติ)*" : ""}\n` +
          `• **สถานะบน Timeline:** ${placedInfo.placeMessage}\n` +
          `• ไฟล์: \`${placedInfo.finalSrtPath}\``
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Faster-Whisper Local)`, true);
      } else if (action === "localGeminiSrt") {
        const opts = extraArg || {};
        const useClean = opts.useStudioClean !== false;
        const maxSec = Number(opts.maxSec || 0);
        const speedFactor = Number(opts.speedFactor || 1.0);
        const forceRefresh = Boolean(opts.forceRefresh);
        let seqCtx = null;
        try {
          const parsedCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
          if (parsedCtx && parsedCtx.ok) seqCtx = parsedCtx;
        } catch (_) {}
        const timelineClips = seqCtx && Array.isArray(seqCtx.clips) && seqCtx.clips.length > 0 ? seqCtx.clips : [];
        const timelineKey = computeTimelineSrtKey(seqCtx, clipInfo.mediaPath);
        const rangeText = maxSec > 0 ? `ทดสอบ ${Math.round(maxSec / 60)} นาทีแรก` : "ทั้งคลิป";
        const speedNote = speedFactor > 1.01 ? ` • ${speedFactor}x` : "";
        msgUI.addTool(`Gemini Audio ถอดเสียง (${rangeText}${useClean ? " • คลีน Studio" : ""}${speedNote}): ${clipInfo.clipName}`);
        msgUI.startProgress(
          forceRefresh ? `กำลังถอดเสียงใหม่ด้วย Gemini Audio (${rangeText})...` : `กำลังเช็ก Master SRT Cache / ถอดเสียง (${rangeText})...`,
          { pollLocal: true }
        );
        const res = await fetch(`${BRIDGE_URL}/local/gemini_srt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaPath: clipInfo.mediaPath,
            apiKey: opts.apiKey || "",
            useStudioClean: useClean,
            maxSec,
            speedFactor,
            timelineClips,
            timelineKey,
            forceRefresh,
          }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ถอดเสียงด้วย Gemini Audio ไม่สำเร็จ");
          return;
        }
        // When built from Timeline-Exact audio, timestamps are already 1:1 with Timeline (skip redundant JS remap)
        const placedInfo = await remapAndPlaceSrtOnTimeline(data.srtPath, data.isTimelineExact ? null : seqCtx, msgUI);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const savedNote = data.savedAudioSec > 5 ? ` *(ข้ามช่วงที่ตัดทิ้งไป ${Math.round(data.savedAudioSec)} วิ)*` : "";
        const tokNote = data.fromCache
          ? " • **ใช้จาก Master Cache (0 Token!)**"
          : (data.totalTokens > 0 ? ` • ใช้ไป **${Number(data.totalTokens).toLocaleString()} Gemini tokens**` : "");
        msgUI.appendToken(
          (data.fromCache
            ? `⚡ ดึงซับที่แคชไว้แล้ว (**0 Token**) ขึ้น Timeline ให้ทันที!\n`
            : `✨ สร้างซับด้วย **Gemini Audio (${data.model})** เสร็จแล้ว!\n`) +
          `• **จำนวนบรรทัด:** ${placedInfo.cueCount || data.segmentCount} บรรทัด (${data.isPartialTest ? `ทดสอบ ${data.testedDurationSec} วิ` : "ทั้งคลิป"})${tokNote}\n` +
          `• **แหล่งเสียง:** ${data.audioSource || (useClean ? "Studio Clean" : "ต้นฉบับ")}${savedNote}\n` +
          `• **บน Timeline:** ${placedInfo.placeMessage}\n` +
          `• ไฟล์: \`${placedInfo.finalSrtPath}\``
        );
        msgUI.setMeta(data.fromCache ? `⚡ 0 Token • ${elapsed}s (Master SRT Cache)` : `✨ Gemini Audio • ${elapsed}s (${data.model})`, true);
      } else if (action === "localJumpcut") {
        msgUI.addTool("อ่านรายการคลิปบน Timeline...");
        const listRaw = await evalExtendScript("quickGetTargetClipsMedia()");
        const listInfo = JSON.parse(listRaw || "{}");
        if (!listInfo.ok || !Array.isArray(listInfo.clips) || listInfo.clips.length === 0) {
          msgUI.setError(listInfo.message || "ไม่พบคลิปใน Sequence");
          return;
        }

        const clips = listInfo.clips;
        const backupInfo = await createAutoBackupIfEnabled(msgUI, "JumpCut");
        const silenceCache = new Map();
        let totalRemoved = 0;
        let totalSavedSec = 0;
        let processedClips = 0;

        msgUI.addTool(`กำลังตัดเงียบ${listInfo.scopeLabel} (${clips.length} คลิป • จากขวาไปซ้าย)...`);
        msgUI.startProgress(`กำลังตัดเงียบ (0/${clips.length} คลิป)`, { percent: 0, pollLocal: true });

        for (const c of clips) {
          msgUI.updateProgress(`กำลังตัดเงียบคลิป ${processedClips + 1}/${clips.length}`, Math.round((processedClips / clips.length) * 100));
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
            padSec: getEditSettings().padSec,
          });
          const cutRaw = await evalExtendScript(`quickRippleCutSilenceOnTimeline(${JSON.stringify(payload)})`);
          const cutRes = JSON.parse(cutRaw || "{}");
          if (cutRes.ok) {
            totalRemoved += cutRes.removedCount || 0;
            totalSavedSec += cutRes.savedSec || 0;
          }
          processedClips++;
          msgUI.updateProgress(`ตัดเงียบแล้ว ${processedClips}/${clips.length} คลิป`, Math.round((processedClips / clips.length) * 100));
        }

        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        totalSavedSec = Math.round(totalSavedSec * 100) / 100;
        msgUI.appendToken(
          `ตัดเงียบทิ้งบน **Timeline ปัจจุบัน** (${listInfo.scopeLabel}) เสร็จแล้ว!\n` +
          `ตรวจทั้งหมด **${processedClips} คลิป** • ตัดและดึงชิดรวม **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วินาที**)\n` +
          `*(เคล็ดลับ: ถ้าไม่ได้คลิกเลือกคลิปไหนไว้เลย จะตัดให้ทั้งแทร็ก V1 อัตโนมัติ)*`
        );
        attachRestoreBackupButton(msgUI, backupInfo);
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
        const backupInfo = await createAutoBackupIfEnabled(msgUI, "VAD");
        const vadCache = new Map();
        let totalRemoved = 0;
        let totalSavedSec = 0;

        msgUI.addTool(`Silero VAD แยกเสียงพูด vs เสียงแทรก (${clips.length} คลิป)...`);
        msgUI.startProgress(`กำลังวิเคราะห์ VAD (0/${clips.length} คลิป)`, { percent: 0, pollLocal: true });
        for (let ci = 0; ci < clips.length; ci++) {
          const c = clips[ci];
          msgUI.updateProgress(`Silero VAD คลิป ${ci + 1}/${clips.length}`, Math.round((ci / clips.length) * 100));
          let vData = vadCache.get(c.mediaPath);
          if (!vData) {
            const editCfg = getEditSettings();
            const res = await fetch(`${BRIDGE_URL}/local/vad_nonspeech`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ mediaPath: c.mediaPath, threshold: editCfg.vadThreshold, minSilenceMs: editCfg.vadMinSilenceMs }),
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
          `ตัดและดึงชิดทั้งภาพ+เสียงรวม **${totalRemoved} จุด** (สั้นลง **${totalSavedSec} วินาที**)`
        );
        attachRestoreBackupButton(msgUI, backupInfo);
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Silero VAD Local)`, true);
      } else if (action === "localFillers") {
        msgUI.addTool("ตรวจสอบ Master SRT Cache สำหรับ Timeline ปัจจุบัน...");
        const seqCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
        if (!seqCtx || !seqCtx.ok) {
          msgUI.setError((seqCtx && seqCtx.message) || "กรุณาเปิด Sequence ที่มีคลิปบน Timeline ก่อนครับ");
          return;
        }
        const master = await ensureMasterTimelineSrt({ seqCtx, msgUI, autoGenerate: true });
        if (!master || !Array.isArray(master.cues) || master.cues.length === 0) {
          msgUI.setError(
            "ยังไม่พบซับและไม่สามารถสร้าง Master SRT อัตโนมัติได้ — กรุณาใส่ **Gemini API Key** (ฟรี) ที่ปุ่ม `💬 ทำซับ SRT` ครั้งเดียวก่อนครับ"
          );
          return;
        }

        const fillerWords = getEditSettings().fillerWords;
        const scan = scanFillersFromSrtCues(master.cues, fillerWords);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const cacheTag = master.fromCache ? "Master SRT Cache • 0 Token" : master.label;

        if (scan.items.length === 0) {
          msgUI.appendToken(
            `✅ สแกนคำฟุ่มเฟือยจาก **${master.label}** (${master.cues.length} บรรทัด) เรียบร้อย — **ไม่พบคำว่า เอ่อ/อ่า/อืม ในคลังคำที่ตั้งไว้ครับ!**\n` +
            `*(ตั้งค่าคำที่ต้องการตัดเพิ่มได้ที่ปุ่ม ⚙️ มุมขวาบน)*`
          );
          msgUI.setMeta(`⚡ ${cacheTag} • ${elapsed}s`, true);
          return;
        }

        const summaryWords = Object.entries(scan.wordCounts)
          .sort((a, b) => b[1] - a[1])
          .map(([w, cnt]) => `"${w}" (${cnt})`)
          .join(", ");
        const previewLines = scan.items.slice(0, 14).map((it) => {
          const badge = it.cuttable ? "✂️ ตัดคลิปได้" : "🧹 ลบเฉพาะซับ";
          return `• \`${formatClock(it.startSec)}\` [${badge}] **${it.word}** — ${it.text.slice(0, 65)}`;
        });

        msgUI.appendToken(
          `🗣️ **พบคำฟุ่มเฟือยทั้งหมด ${scan.totalMatches} คำ** (${scan.items.length} บรรทัด จาก \`${master.label}\`)\n` +
          `• คำที่พบ: ${summaryWords}\n` +
          `• ✂️ **ตัดออกจากคลิปได้ปลอดภัย** (คำเดี่ยว/หัว-ท้ายประโยค): **${scan.cuttableRanges.length} ช่วง** (~${scan.estSavedSec} วิ)\n` +
          `• 🧹 **อยู่กลางประโยค** (แนะนำลบเฉพาะข้อความซับเพื่อไม่ให้เสียงพูดแหว่ง): **${scan.midSentenceCount} บรรทัด**\n\n` +
          previewLines.join("\n") +
          (scan.items.length > 14 ? `\n*(...และอีก ${scan.items.length - 14} จุด)*` : "") +
          `\n\nเลือกจัดการได้เลย *(ระบบจะอัปเดต Master SRT Cache ให้ตรงอัตโนมัติ)*:`
        );

        msgUI.addActionButton(`🟠 ปัก Marker สีส้มให้ตรวจก่อน (${scan.items.length} จุด)`, async (btn) => {
          btn.disabled = true;
          const mUI = createAssistantMessage();
          const res = await evalExtendScriptJson(
            `quickMarkFillers(${JSON.stringify(JSON.stringify({ items: scan.items }))})`
          );
          if (res && res.ok) {
            mUI.appendToken(res.message);
            mUI.setMeta("⚡ 0 Token (Mark Fillers)", true);
            btn.textContent = "✅ ปัก Marker สีส้มแล้ว";
          } else {
            mUI.setError((res && res.message) || "ปัก Marker ไม่สำเร็จ");
            btn.disabled = false;
          }
        });

        if (scan.cuttableRanges.length > 0) {
          msgUI.addActionButton(
            `✂️ ตัดช่วงเอ่อ/อ่าทิ้ง (${scan.cuttableRanges.length} ช่วง • -${scan.estSavedSec} วิ) + ซิงก์ซับ`,
            async (btn) => {
              btn.disabled = true;
              btn.textContent = "⏳ กำลังตัดเอ่อ/อ่า + ซิงก์ซับ...";
              const mUI = createAssistantMessage();
              const backupInfo = await createAutoBackupIfEnabled(mUI, "Fillers");
              const res = await evalExtendScriptJson(
                `quickRippleCutTimelineRanges(${JSON.stringify(
                  JSON.stringify({ ranges: scan.cuttableRanges, label: "คำว่า เอ่อ/อ่า" })
                )})`
              );
              if (res && res.ok) {
                const syncedCues = rippleShiftSrtCues(
                  master.cues,
                  res.cutRanges && res.cutRanges.length ? res.cutRanges : scan.cuttableRanges,
                  scan.fillerRegex
                );
                const syncRes = await syncMasterSrtCacheForCurrentTimeline(syncedCues, {
                  label: "Master SRT (หลังตัดเอ่อ/อ่า)",
                });
                let syncNote = syncRes && syncRes.ok
                  ? `\n• 🔄 **ซิงก์ Master SRT Cache เรียบร้อย** (เหลือ ${syncedCues.length} บรรทัด ไร้คำเอ่อ/อ่า • กดทำซับต่อได้ทันที 0 Token!)`
                  : "";
                if (res.hadCaptions && syncRes && syncRes.ok && syncRes.srtPath) {
                  const placed = await evalExtendScriptJson(
                    `quickImportAndPlaceSrtOnTimeline(${JSON.stringify(syncRes.srtPath)}, true)`
                  );
                  if (placed && placed.ok && placed.placedOnTimeline) {
                    syncNote += `\n• 💬 **อัปเดตแทร็กซับบน Timeline ให้ใหม่แล้ว** (ไร้คำเอ่อ/อ่า & ตรงเวลาเป๊ะ!)`;
                  }
                }
                mUI.appendToken(res.message + syncNote);
                attachRestoreBackupButton(mUI, backupInfo);
                mUI.setMeta("⚡ 0 Token (Cut Fillers + Sync SRT)", true);
                btn.textContent = "✅ ตัดเอ่อ/อ่า + ซิงก์ซับแล้ว";
                refreshPremiereContext();
              } else {
                mUI.setError((res && res.message) || "ตัดคำฟุ่มเฟือยไม่สำเร็จ");
                btn.disabled = false;
                btn.textContent = "✂️ ลองตัดเอ่อ/อ่าอีกครั้ง";
              }
            }
          );
        }

        msgUI.addActionButton(`🧹 ลบคำเอ่อ/อ่าออกจากข้อความซับอย่างเดียว (ไม่ตัดคลิป)`, async (btn) => {
          btn.disabled = true;
          btn.textContent = "⏳ กำลังล้างคำเอ่อ/อ่าในซับ...";
          const mUI = createAssistantMessage();
          const cleanedCues = rippleShiftSrtCues(master.cues, [], scan.fillerRegex);
          const syncRes = await syncMasterSrtCacheForCurrentTimeline(cleanedCues, {
            label: "Master SRT (ล้างคำเอ่อ/อ่าแล้ว)",
          });
          if (syncRes && syncRes.ok) {
            mUI.appendToken(
              `🧹 **ลบคำว่า เอ่อ/อ่า ออกจาก Master SRT Cache เรียบร้อย!** (ไม่ได้ตัดคลิป)\n` +
              `• ซับพร้อมใช้งาน: **${cleanedCues.length} บรรทัด** (คง Timestamp เดิม 100%)\n` +
              `• กด \`💬 ทำซับ SRT\` เพื่อวางซับสะอาดๆ ลง Timeline ได้ทันที (**0 Token**)`
            );
            if (syncRes.srtPath) {
              mUI.addActionButton("💬 วาง/อัปเดตแทร็กซับบน Timeline ทันที (0 Token)", async (pBtn) => {
                pBtn.disabled = true;
                pBtn.textContent = "⏳ กำลังอัปเดตแทร็กซับ...";
                const placed = await evalExtendScriptJson(
                  `quickImportAndPlaceSrtOnTimeline(${JSON.stringify(syncRes.srtPath)}, true)`
                );
                if (placed && placed.ok && placed.placedOnTimeline) {
                  pBtn.textContent = "✅ อัปเดตแทร็กซับบน Timeline แล้ว";
                } else {
                  pBtn.textContent = "⚠️ วางไม่สำเร็จ (ลองกดทำซับ SRT)";
                  pBtn.disabled = false;
                }
              });
            }
            mUI.setMeta("⚡ 0 Token (Clean Subtitle Fillers)", true);
            btn.textContent = "✅ ล้างคำในซับแล้ว";
          } else {
            mUI.setError((syncRes && syncRes.error) || "อัปเดต Master SRT Cache ไม่สำเร็จ");
            btn.disabled = false;
            btn.textContent = "🧹 ลองล้างคำในซับอีกครั้ง";
          }
        });

        msgUI.setMeta(`⚡ ${cacheTag} • ${elapsed}s (Filler Scanner)`, true);
      } else if (action === "localCleanAudio") {
        const strength = (extraArg && extraArg.strength) || "medium";
        const strLabel = strength === "heavy" ? "หนัก" : strength === "light" ? "เบา" : "กลาง";
        msgUI.addTool(`ล้างเสียงระดับ Studio (${strLabel}): ${clipInfo.clipName}`);
        msgUI.startProgress(`กำลังล้างเสียง Studio (${strLabel}): ${clipInfo.clipName}`, { pollLocal: true });
        const res = await fetch(`${BRIDGE_URL}/local/clean_audio`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mediaPath: clipInfo.mediaPath, strength }),
        });
        const data = await res.json();
        if (!data.ok) {
          msgUI.setError(data.error || "ล้างเสียง Studio ไม่สำเร็จ");
          return;
        }
        msgUI.updateProgress("กำลังวางเสียงคลีนลงแทร็ก A2 ให้ตรงรอยตัดเดิมทุกท่อน...", 96);
        const placeRes = await evalExtendScriptJson(
          `quickPlaceCleanedAudioOnTrackA2(${JSON.stringify(
            JSON.stringify({ cleanPath: data.cleanPath, sourceMediaPath: clipInfo.mediaPath })
          )})`
        );
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const sizeNote = data.sizeMb ? ` (${data.sizeMb} MB)` : "";
        if (placeRes && placeRes.ok) {
          msgUI.appendToken(
            `🧠 **ล้างเสียงระดับ Studio (${strLabel}) เสร็จแล้ว!**\n` +
            `• ไฟล์เสียงคลีน: \`${data.filename}\`${sizeNote} (Bin \`05_CleanAudio\`)\n` +
            `• ${placeRes.message}`
          );
        } else {
          await evalExtendScript(`quickImportFile(${JSON.stringify(data.cleanPath)})`);
          msgUI.appendToken(
            `🧠 **ล้างเสียง Studio (${strLabel}) เสร็จแล้ว!**\n` +
            `• Import ไฟล์ \`${data.filename}\`${sizeNote} เข้า Project Panel เรียบร้อย\n` +
            `*(หมายเหตุ: ${(placeRes && placeRes.message) || "วางลงแทร็ก A2 อัตโนมัติไม่สำเร็จ — สามารถลากจาก Project Panel มาวางเองได้"})*`
          );
        }
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Studio Clean → A2)`, true);
      } else if (action === "localBeats") {
        msgUI.addTool("อ่านแทร็กเพลง/เสียงบน Timeline...");
        const mInfo = await evalExtendScriptJson("quickGetMusicClipMedia()");
        if (!mInfo.ok || !mInfo.mediaPath) {
          msgUI.setError(mInfo.message || "ไม่พบแทร็กเพลงบน Timeline");
          return;
        }
        const editCfg = getEditSettings();
        msgUI.addTool(`วิเคราะห์จังหวะเพลง (${mInfo.trackLabel}: ${mInfo.clipName})`);
        msgUI.startProgress(`กำลังจับจังหวะเพลง: ${mInfo.clipName}`, { pollLocal: true });
        const res = await fetch(`${BRIDGE_URL}/local/beats`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaPath: mInfo.mediaPath,
            sensitivity: editCfg.beatSensitivity,
            minGapSec: 0.28,
          }),
        });
        const bData = await res.json();
        if (!bData || !bData.ok) {
          msgUI.setError((bData && bData.error) || "จับจังหวะเพลงไม่สำเร็จ");
          return;
        }
        msgUI.updateProgress("กำลังปัก Beat Marker สีฟ้าลงบน Timeline...", 95);
        const payload = JSON.stringify({
          beats: bData.beats || [],
          timelineStartSec: mInfo.timelineStartSec,
          timelineEndSec: mInfo.timelineEndSec,
          sourceInSec: mInfo.sourceInSec,
        });
        const markRes = await evalExtendScriptJson(`quickAddBeatMarkers(${JSON.stringify(payload)})`);
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        const bpmStr = bData.bpm ? ` • ความเร็วประมาณ **${bData.bpm} BPM**` : "";
        msgUI.appendToken(
          `🎵 จับจังหวะเพลง \`${mInfo.clipName}\` (${mInfo.trackLabel}) เสร็จแล้ว!${bpmStr}\n` +
          `ปัก Beat Marker สีฟ้าลงบน Timeline เรียบร้อย **${markRes.added || 0} จุด**\n` +
          `*(ปรับความไวจับจังหวะเพิ่ม/ลดได้ที่ปุ่ม ⚙ มุมขวาบนครับ)*`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Beat Detect Local)`, true);
      } else if (action === "localAudioCeiling") {
        const targetDb = (extraArg && typeof extraArg.targetDb === "number")
          ? extraArg.targetDb
          : getEditSettings().audioCeilingDb;
        msgUI.addTool("อ่านรายการคลิปเสียงและระดับ Volume ปัจจุบัน...");
        const listRes = await evalExtendScriptJson("quickGetAudioClipsForPeakCheck()");
        if (!listRes || !listRes.ok || !Array.isArray(listRes.clips) || !listRes.clips.length) {
          msgUI.setError((listRes && listRes.message) || "ไม่พบคลิปเสียงบน Timeline");
          return;
        }
        msgUI.addTool(`วิเคราะห์คลื่นเสียงละเอียด (${listRes.clips.length} คลิป • เพดาน ${targetDb} dB)`);
        msgUI.startProgress(`กำลังสแกนยอดเสียงราย 0.1 วิ (${listRes.clips.length} คลิป)...`, { pollLocal: true });
        const res = await fetch(`${BRIDGE_URL}/local/audio_peaks`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clips: listRes.clips, targetDb }),
        });
        const pData = await res.json();
        if (!pData || !pData.ok) {
          msgUI.setError((pData && pData.error) || "วิเคราะห์ยอดเสียงไม่สำเร็จ");
          return;
        }

        const plans = Array.isArray(pData.plans) ? pData.plans : [];
        const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
        if (!plans.length) {
          const peakTxt = pData.maxPeakBefore !== null && pData.maxPeakBefore !== undefined
            ? ` (ยอดสูงสุด **${pData.maxPeakBefore} dB**)`
            : "";
          msgUI.appendToken(
            `✅ เสียงทุกคลิป (${listRes.scopeLabel} • ${listRes.clips.length} คลิป) อยู่ในเกณฑ์ไม่เกิน **${targetDb} dB** แล้ว${peakTxt}\n` +
            `ไม่ต้องปรับลดเพิ่มเติมครับ`
          );
          msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Smart Audio Ceiling)`, true);
        } else {
          msgUI.updateProgress(`กำลังคุมเสียง ${plans.length} คลิป ไม่ให้เกิน ${targetDb} dB...`, 94);
          const applyRes = await evalExtendScriptJson(
            `quickApplyAudioPeakCeiling(${JSON.stringify(JSON.stringify({ plans }))})`
          );
          if (!applyRes || !applyRes.ok) {
            msgUI.setError((applyRes && applyRes.message) || "ปรับระดับเสียงไม่สำเร็จ");
            return;
          }
          const lines = [
            `🎚️ **คุมเสียงไม่เกิน ${targetDb} dB เสร็จแล้ว!** (${listRes.scopeLabel})`,
          ];
          if (applyRes.keyframedClips > 0) {
            lines.push(`• 🎯 **กดเฉพาะจุดที่เกิน (Auto Keyframe):** ${applyRes.keyframedClips} คลิป (${pData.keyframeRegions || 0} จุดพีค • ส่วนอื่นเสียงดังเท่าเดิม 100%)`);
          }
          if (applyRes.wholeClips > 0) {
            lines.push(`• 🎚️ **ลดทั้งคลิป (เกินเกือบตลอดคลิป):** ${applyRes.wholeClips} คลิป`);
          }
          if (pData.safeCount > 0) {
            lines.push(`• ✅ **คลิปที่เสียงปกติอยู่แล้ว:** ${pData.safeCount} คลิป`);
          }
          const peakSummary = pData.maxPeakBefore !== null && pData.maxPeakBefore !== undefined
            ? `ยอดสูงสุดเดิม **${pData.maxPeakBefore} dB** → **${targetDb} dB** • `
            : "";
          lines.push(`*(${peakSummary}กด Ctrl+Z ย้อนได้)*`);
          msgUI.appendToken(lines.join("\n"));
          msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Smart Ceiling ${targetDb} dB)`, true);
        }
      }
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(String(e));
    } finally {
      msgUI.stopProgress();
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
    const totalSteps = stepNames.length;
    let doneSteps = 0;
    let backupInfo = null;
    msgUI.startProgress(`Auto-Rough Cut (0/${totalSteps} ขั้นตอน)`, { percent: 0, pollLocal: true });

    try {
      if (opts.vad || opts.fillers) {
        backupInfo = await createAutoBackupIfEnabled(msgUI, "RoughCut");
      }
      // 1. Silero VAD Non-speech Cut
      if (opts.vad) {
        msgUI.updateProgress(`ขั้น ${doneSteps + 1}/${totalSteps}: ตัดเสียงแทรก VAD`, Math.round((doneSteps / totalSteps) * 100));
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
        doneSteps++;
      }

      // 2. Whisper Filler Words Cut (re-read clips because timeline changed!)
      if (opts.fillers) {
        msgUI.updateProgress(`ขั้น ${doneSteps + 1}/${totalSteps}: ตัดเอ่อ/อ่า`, Math.round((doneSteps / totalSteps) * 100));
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
                body: JSON.stringify({ mediaPath: c.mediaPath, language: "th", fillerWords: getEditSettings().fillerWords }),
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
        doneSteps++;
      }

      // 3. Direct DeNoise on Timeline
      if (opts.denoise) {
        msgUI.updateProgress(`ขั้น ${doneSteps + 1}/${totalSteps}: คลีนเสียง (DeNoise)`, Math.round((doneSteps / totalSteps) * 100));
        msgUI.addTool("3/5 ใส่เอฟเฟกต์ DeNoise ลงบนคลิปเสียงใน Timeline...");
        const raw = await evalExtendScript("quickCleanAudioOnTimeline()");
        const res = JSON.parse(raw || "{}");
        summaryLines.push(res.ok ? `• **🧼 คลีนเสียง (DeNoise):** สำเร็จ` : `• **🧼 คลีนเสียง:** ${res.message || "ไม่สำเร็จ"}`);
        doneSteps++;
      }

      // 4. Audio Crossfade (4 frames Constant Power)
      if (opts.crossfade) {
        msgUI.updateProgress(`ขั้น ${doneSteps + 1}/${totalSteps}: ใส่ Crossfade เสียง`, Math.round((doneSteps / totalSteps) * 100));
        msgUI.addTool("4/5 ใส่ Audio Crossfade (Constant Power 4 เฟรม) ทุกรอยต่อ...");
        const raw = await evalExtendScript("quickAddAudioCrossfade()");
        const res = JSON.parse(raw || "{}");
        if (res.ok) {
          summaryLines.push(`• **✨ Crossfade เสียง:** ใส่ **${res.applied || 0} รอยต่อ**`);
        } else {
          summaryLines.push(`• **✨ Crossfade เสียง:** ${res.message || "ไม่สำเร็จ"}`);
        }
        doneSteps++;
      }

      // 5. Generate & Import SRT
      if (opts.srt) {
        msgUI.updateProgress(`ขั้น ${doneSteps + 1}/${totalSteps}: ทำซับ SRT`, Math.round((doneSteps / totalSteps) * 100));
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
        summaryLines.join("\n")
      );
      attachRestoreBackupButton(msgUI, backupInfo);
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Auto-Rough Cut Pipeline)`, true);
      refreshPremiereContext();
    } catch (e) {
      msgUI.setError(`Pipeline หยุดกลางคัน: ${e.message}`);
    } finally {
      msgUI.stopProgress();
      if (runPipelineBtn) runPipelineBtn.disabled = false;
      setStreamingState(false);
    }
  }

  // --- Auto Split Parts & Episodes ---
  function parseSrtCues(srtText) {
    const blocks = String(srtText || "").replace(/\r/g, "").split(/\n\n+/);
    const tsRe = /(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{1,3})/;
    const cues = [];
    let maxSec = 0;

    for (const blk of blocks) {
      const lines = blk.split("\n").map((l) => l.trim()).filter(Boolean);
      const tsIdx = lines.findIndex((l) => tsRe.test(l));
      if (tsIdx === -1) continue;
      const m = lines[tsIdx].match(tsRe);
      const startSec = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
      const endSec = Number(m[5]) * 3600 + Number(m[6]) * 60 + Number(m[7]) + Number(m[8]) / 1000;
      if (endSec > maxSec) maxSec = endSec;
      const text = lines.slice(tsIdx + 1).join(" ").replace(/<[^>]+>/g, "").trim();
      if (!text) continue;
      cues.push({ startSec, endSec, text });
    }
    return { cues, maxSec };
  }

  function computeTimelineSrtKey(seqCtx, fallbackMediaPath) {
    const mp = String((seqCtx && seqCtx.primaryMediaPath) || fallbackMediaPath || "").toLowerCase();
    const clips = (seqCtx && Array.isArray(seqCtx.clips)) ? seqCtx.clips : [];
    const total10 = Math.round(Number((seqCtx && seqCtx.totalDurationSec) || 0) * 10);
    const firstSig = clips.length ? `${Math.round(clips[0].sourceInSec * 10)}_${Math.round(clips[0].sourceOutSec * 10)}` : "0";
    const lastSig = clips.length ? `${Math.round(clips[clips.length - 1].sourceInSec * 10)}_${Math.round(clips[clips.length - 1].sourceOutSec * 10)}` : "0";
    const raw = `${mp}|${clips.length}|${total10}|${firstSig}|${lastSig}`;
    // 32-bit FNV-1a hash
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) {
      h ^= raw.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `tl_${(h >>> 0).toString(16)}`;
  }

  async function ensureMasterTimelineSrt({ seqCtx = null, msgUI = null, statusEl = null, autoGenerate = true } = {}) {
    if (!window.__adobe_cep__) return null;
    try {
      let ctx = seqCtx;
      if (!ctx) {
        const parsedCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
        if (parsedCtx && parsedCtx.ok) ctx = parsedCtx;
      }
      const clipInfo = await evalExtendScriptJson("quickGetTargetClipMedia()");
      const mediaPath = (ctx && ctx.primaryMediaPath) || (clipInfo && clipInfo.mediaPath) || "";
      const timelineKey = computeTimelineSrtKey(ctx, mediaPath);

      // 1) Check Master SRT Cache first (instant 0 Token hit!)
      try {
        const cRes = await fetch(`${BRIDGE_URL}/local/srt_cache?key=${encodeURIComponent(timelineKey)}`);
        const cData = await cRes.json();
        if (cData && cData.ok && cData.hit && cData.text) {
          const parsed = parseSrtCues(cData.text);
          if (parsed.cues.length > 0) {
            return {
              cues: parsed.cues,
              rawMaxSec: parsed.maxSec,
              text: cData.text,
              srtPath: cData.srtPath,
              filename: cData.filename || "cached.srt",
              label: "Master SRT Cache (0 Token)",
              isTimelineExact: cData.isTimelineExact !== false,
              fromCache: true,
            };
          }
        }
      } catch (_) {}

      // 2) Check existing Timeline Caption Track or Project Panel .srt
      const capData = await evalExtendScriptJson("quickReadTimelineCaptions()");
      if (capData && capData.ok && capData.source === "caption_track" && capData.cues.length > 0) {
        const srtText = capData.cues
          .map((c, idx) => `${idx + 1}\n${formatSecToSrtTime(c.startSec)} --> ${formatSecToSrtTime(c.endSec)}\n${c.text}\n`)
          .join("\n");
        return {
          cues: capData.cues,
          rawMaxSec: capData.cues[capData.cues.length - 1].endSec || 0,
          text: srtText,
          srtPath: "",
          filename: "Caption Track.srt",
          label: "Caption Track บน Timeline",
          isTimelineExact: true,
          fromCache: false,
        };
      }
      if (capData && capData.ok && capData.projectSrtPath) {
        const r = await fetch(`${BRIDGE_URL}/local/read_text`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filePath: capData.projectSrtPath }),
        });
        const fData = await r.json();
        if (fData && fData.ok && fData.text) {
          const parsed = parseSrtCues(fData.text);
          if (parsed.cues.length > 0) {
            return {
              cues: parsed.cues,
              rawMaxSec: parsed.maxSec,
              text: fData.text,
              srtPath: capData.projectSrtPath,
              filename: fData.filename,
              label: `${fData.filename} (Project Panel)`,
              isTimelineExact: /_timeline/i.test(fData.filename || ""),
              fromCache: false,
            };
          }
        }
      }

      // 3) Auto-generate silently via Gemini Audio & store in Master Cache (DO NOT place on Timeline!)
      if (!autoGenerate || !mediaPath) return null;
      const cfgRes = await fetch(`${BRIDGE_URL}/config/gemini`);
      const cfgData = await cfgRes.json();
      if (!cfgData || !cfgData.hasGeminiKey) return null;

      if (statusEl) statusEl.textContent = "⏳ ยังไม่มีซับ — กำลังสร้าง Master SRT อัตโนมัติ (ไม่วางบน Timeline)...";
      if (msgUI) {
        msgUI.addTool("ยังไม่มีซับสำหรับ Timeline นี้ → สร้าง Master SRT อัตโนมัติเก็บไว้ในแคช (ไม่วางลง Timeline)");
        msgUI.startProgress("กำลังสร้าง Master SRT เก็บแคช (ใช้ต่อได้ทุกฟีเจอร์)...", { pollLocal: true });
      }
      const timelineClips = ctx && Array.isArray(ctx.clips) ? ctx.clips : [];
      const gRes = await fetch(`${BRIDGE_URL}/local/gemini_srt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaPath,
          useStudioClean: true,
          maxSec: 0,
          speedFactor: 1.0,
          timelineClips,
          timelineKey,
        }),
      });
      const gData = await gRes.json();
      if (!gData || !gData.ok || !gData.srtPath) return null;
      const rTxt = await fetch(`${BRIDGE_URL}/local/read_text`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath: gData.srtPath }),
      });
      const tData = await rTxt.json();
      if (!tData || !tData.ok || !tData.text) return null;
      const parsed = parseSrtCues(tData.text);
      return {
        cues: parsed.cues,
        rawMaxSec: parsed.maxSec,
        text: tData.text,
        srtPath: gData.srtPath,
        filename: gData.filename || "master.srt",
        label: "สร้างซับอัตโนมัติ (แคชเก็บไว้แล้ว)",
        isTimelineExact: gData.isTimelineExact !== false,
        fromCache: false,
        autoGenerated: true,
      };
    } catch (_) {
      return null;
    }
  }

  function formatSecToSrtTime(sec) {
    const msTotal = Math.max(0, Math.round(Number(sec || 0) * 1000));
    const h = Math.floor(msTotal / 3600000);
    const m = Math.floor((msTotal % 3600000) / 60000);
    const s = Math.floor((msTotal % 60000) / 1000);
    const ms = msTotal % 1000;
    const pad = (n, w = 2) => String(n).padStart(w, "0");
    return `${pad(h)}:${pad(m)}:${pad(s)},${pad(ms, 3)}`;
  }

  function buildSrtFromCues(cues) {
    return (cues || [])
      .map((c, idx) => `${idx + 1}\n${formatSecToSrtTime(c.startSec)} --> ${formatSecToSrtTime(c.endSec)}\n${c.text}\n`)
      .join("\n");
  }

  function buildFillerRegex(fillerWords) {
    const rawList = Array.isArray(fillerWords)
      ? fillerWords
      : String(fillerWords || "เอ่อ,อ่า,อืม,เอิ่ม,อือ,คือแบบ").split(/[,|\n]/);
    const cleaned = rawList
      .map((w) => String(w || "").trim())
      .filter((w) => w.length >= 2);
    if (!cleaned.length) return null;
    cleaned.sort((a, b) => b.length - a.length);
    const parts = cleaned.map((w) => {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return /^[a-zA-Z0-9\s]+$/.test(w) ? `\\b${esc}\\b` : esc;
    });
    return new RegExp(`(${parts.join("|")})`, "gi");
  }

  function stripFillerWordsFromText(text, fillerRegex) {
    if (!fillerRegex) return String(text || "").trim();
    return String(text || "")
      .replace(fillerRegex, " ")
      .replace(/[.,!?…]+/g, (m) => m)
      .replace(/\s{2,}/g, " ")
      .replace(/^[\s,.\-–—…]+|[\s,.\-–—…]+$/g, "")
      .trim();
  }

  function scanFillersFromSrtCues(cues, fillerWords) {
    const fillerRegex = buildFillerRegex(fillerWords);
    const items = [];
    const cuttableRanges = [];
    const wordCounts = {};
    let totalMatches = 0;
    let midSentenceCount = 0;
    if (!fillerRegex || !Array.isArray(cues)) {
      return { items, cuttableRanges, wordCounts, totalMatches: 0, cuttableCount: 0, midSentenceCount: 0, estSavedSec: 0, fillerRegex };
    }

    const rawList = Array.isArray(fillerWords)
      ? fillerWords
      : String(fillerWords || "เอ่อ,อ่า,อืม,เอิ่ม,อือ,คือแบบ").split(/[,|\n]/);
    const sortedWords = rawList.map((w) => String(w || "").trim()).filter((w) => w.length >= 2).sort((a, b) => b.length - a.length);
    const edgeParts = sortedWords.map((w) => {
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return /^[a-zA-Z0-9\s]+$/.test(w) ? `\\b${esc}\\b` : esc;
    });
    const leadRe = new RegExp(`^[\\s,.\-–—…]*(${edgeParts.join("|")})+`, "i");
    const trailRe = new RegExp(`(${edgeParts.join("|")})+[\\s,.\-–—…]*$`, "i");

    for (const cue of cues) {
      const text = String(cue.text || "").trim();
      if (!text) continue;
      const matches = text.match(fillerRegex);
      if (!matches || matches.length === 0) continue;

      const dur = Math.max(0, Number(cue.endSec || 0) - Number(cue.startSec || 0));
      for (const m of matches) {
        const key = m.trim().toLowerCase();
        wordCounts[key] = (wordCounts[key] || 0) + 1;
        totalMatches++;
      }

      const remaining = stripFillerWordsFromText(text, fillerRegex);
      let cuttable = false;
      let rangeStart = cue.startSec;
      let rangeEnd = cue.endSec;

      if (!remaining && dur >= 0.12) {
        // Entire cue is filler
        cuttable = true;
      } else if (dur >= 0.45) {
        const lm = text.match(leadRe);
        const tm = text.match(trailRe);
        if (lm) {
          const est = Math.min(0.65, Math.max(0.20, (lm[0].length / Math.max(1, text.length)) * dur));
          if (est < dur - 0.15) {
            cuttable = true;
            rangeStart = cue.startSec;
            rangeEnd = cue.startSec + est;
          }
        } else if (tm) {
          const est = Math.min(0.65, Math.max(0.20, (tm[0].length / Math.max(1, text.length)) * dur));
          if (est < dur - 0.15) {
            cuttable = true;
            rangeStart = cue.endSec - est;
            rangeEnd = cue.endSec;
          }
        }
      }

      if (cuttable) {
        cuttableRanges.push({ startSec: rangeStart, endSec: rangeEnd });
      } else {
        midSentenceCount++;
      }
      items.push({
        startSec: rangeStart,
        endSec: rangeEnd,
        word: matches[0],
        text,
        cuttable,
      });
    }

    const estSavedSec = Math.round(
      cuttableRanges.reduce((acc, r) => acc + Math.max(0, r.endSec - r.startSec), 0) * 10
    ) / 10;

    return {
      items,
      cuttableRanges,
      wordCounts,
      totalMatches,
      cuttableCount: cuttableRanges.length,
      midSentenceCount,
      estSavedSec,
      fillerRegex,
    };
  }

  function rippleShiftSrtCues(cues, removedRanges, fillerRegex = null) {
    // Normalize & merge removedRanges ascending
    const sorted = (removedRanges || [])
      .map((r) => ({ start: Math.max(0, Number(r.startSec || 0)), end: Math.max(0, Number(r.endSec || 0)) }))
      .filter((r) => r.end > r.start)
      .sort((a, b) => a.start - b.start);
    const merged = [];
    for (const r of sorted) {
      if (!merged.length || r.start > merged[merged.length - 1].end + 0.02) {
        merged.push({ start: r.start, end: r.end });
      } else if (r.end > merged[merged.length - 1].end) {
        merged[merged.length - 1].end = r.end;
      }
    }

    function mapTime(t) {
      let shift = 0;
      for (const r of merged) {
        if (t <= r.start) break;
        if (t >= r.end) {
          shift += (r.end - r.start);
        } else {
          // Falls inside a cut range -> snap to start of cut
          shift += (t - r.start);
          break;
        }
      }
      return Math.max(0, t - shift);
    }

    const out = [];
    for (const c of cues || []) {
      const ns = mapTime(Number(c.startSec || 0));
      const ne = mapTime(Number(c.endSec || 0));
      if (ne - ns < 0.08) continue;
      const txt = fillerRegex ? stripFillerWordsFromText(c.text, fillerRegex) : String(c.text || "").trim();
      if (!txt) continue;
      out.push({ startSec: ns, endSec: ne, text: txt });
    }
    return out;
  }

  async function syncMasterSrtCacheForCurrentTimeline(cues, { label = "Master SRT (Auto-Synced)", srtPath = "" } = {}) {
    if (!window.__adobe_cep__ || !Array.isArray(cues) || cues.length === 0) {
      return { ok: false, error: "ไม่มีข้อมูลซับสำหรับอัปเดตแคช" };
    }
    try {
      const ctx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
      const clipInfo = await evalExtendScriptJson("quickGetTargetClipMedia()");
      const mediaPath = (ctx && ctx.primaryMediaPath) || (clipInfo && clipInfo.mediaPath) || "";
      const timelineKey = computeTimelineSrtKey(ctx, mediaPath);
      const content = buildSrtFromCues(cues);
      const res = await fetch(`${BRIDGE_URL}/local/srt_cache/put`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timelineKey,
          content,
          segmentCount: cues.length,
          model: "Master SRT (Auto-Synced)",
          audioSource: label,
          srtPath,
        }),
      });
      return await res.json();
    } catch (e) {
      return { ok: false, error: String(e) };
    }
  }

  async function remapAndPlaceSrtOnTimeline(rawSrtPath, seqCtx, msgUI) {
    let finalSrtPath = rawSrtPath;
    let remapped = false;
    let cueCount = 0;

    // If Timeline already has jump-cuts / trimmed start, remap raw media SRT -> edited Timeline timestamps!
    if (seqCtx && seqCtx.isEditedTimeline && Array.isArray(seqCtx.clips) && seqCtx.clips.length > 0) {
      try {
        if (msgUI) msgUI.updateProgress("กำลังแปลงเวลาซับให้ตรงกับ Timeline ที่ตัดแล้ว...", 95);
        const r = await fetch(`${BRIDGE_URL}/local/read_text`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filePath: rawSrtPath }),
        });
        const fData = await r.json();
        if (fData && fData.ok && fData.text) {
          const parsed = parseSrtCues(fData.text);
          const mapped = remapCuesToEditedTimeline(parsed.cues, seqCtx.clips);
          if (mapped.length > 0) {
            const srtBody = mapped
              .map((c, idx) => `${idx + 1}\n${formatSecToSrtTime(c.startSec)} --> ${formatSecToSrtTime(c.endSec)}\n${c.text}\n`)
              .join("\n");
            const saveRes = await fetch(`${BRIDGE_URL}/local/save_srt`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sourcePath: rawSrtPath, content: srtBody }),
            });
            const saved = await saveRes.json();
            if (saved && saved.ok && saved.srtPath) {
              finalSrtPath = saved.srtPath;
              remapped = true;
              cueCount = mapped.length;
            }
          }
        }
      } catch (_) {}
    }

    if (msgUI) {
      msgUI.updateProgress("กำลัง Import และวางซับบน Timeline (00:00:00)...", 98);
      msgUI.addTool("Import และวาง Caption Track บน Timeline อัตโนมัติ");
    }
    let placeMessage = "Import เข้า Project Panel แล้ว";
    try {
      const placeRes = await evalExtendScriptJson(`quickImportAndPlaceSrtOnTimeline(${JSON.stringify(finalSrtPath)})`);
      if (placeRes && placeRes.message) placeMessage = placeRes.message;
    } catch (_) {
      await evalExtendScript(`quickImportFile(${JSON.stringify(finalSrtPath)})`);
    }
    return { finalSrtPath, remapped, cueCount, placeMessage };
  }

  function remapCuesToEditedTimeline(cues, clips) {
    if (!Array.isArray(cues) || !cues.length || !Array.isArray(clips) || !clips.length) return [];
    const mapped = [];
    for (const cue of cues) {
      const mid = (cue.startSec + cue.endSec) / 2;
      for (const cl of clips) {
        if (mid >= cl.sourceInSec && mid <= cl.sourceOutSec) {
          const offset = cl.startSec - cl.sourceInSec;
          const st = Math.max(cl.startSec, cue.startSec + offset);
          const en = Math.min(cl.endSec, cue.endSec + offset);
          mapped.push({ startSec: st, endSec: Math.max(st, en), text: cue.text });
          break;
        }
      }
    }
    mapped.sort((a, b) => a.startSec - b.startSec);
    return mapped;
  }

  function summarizeCuesByMinute(cues) {
    const byMin = new Map();
    let maxSec = 0;
    for (const c of cues) {
      if (c.endSec > maxSec) maxSec = c.endSec;
      const mb = Math.floor(Math.max(0, c.startSec) / 60);
      if (!byMin.has(mb)) byMin.set(mb, []);
      byMin.get(mb).push(c.text);
    }
    const summaryLines = [];
    const sortedMins = Array.from(byMin.keys()).sort((a, b) => a - b);
    for (const mb of sortedMins) {
      const joined = byMin.get(mb).join(" ").slice(0, 160);
      summaryLines.push(`[${formatClock(mb * 60)}] ${joined}`);
    }
    return { summaryText: summaryLines.join("\n"), totalSec: maxSec, bucketCount: sortedMins.length };
  }

  async function applySplitPartsPlan(parts, opts, confirmBtn) {
    if (!window.__adobe_cep__) return;
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "⏳ กำลังแบ่งตอนบน Timeline...";
    }
    const t0 = performance.now();
    const resUI = createAssistantMessage();
    resUI.startProgress(`กำลังสร้าง ${parts.length} ตอนบน Timeline...`, { percent: 50 });
    try {
      const payload = JSON.stringify({
        parts,
        addMarkers: opts.addMarkers !== false,
        createSubsequences: opts.createSubsequences !== false,
        binName: "06_Parts",
      });
      const data = await evalExtendScriptJson(`quickApplySplitParts(${JSON.stringify(payload)})`);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
      if (data.ok) {
        resUI.appendToken(data.message || "แบ่งตอนเสร็จสิ้น");
        resUI.setMeta(`⚡ 0 Token • ${elapsed}s (Auto Split Parts)`, true);
        if (confirmBtn) confirmBtn.textContent = "✅ แบ่งตอนแล้ว";
        refreshPremiereContext();
      } else {
        resUI.setError(data.message || "แบ่งตอนไม่สำเร็จ");
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.textContent = "✅ ลองยืนยันแบ่งตอนอีกครั้ง";
        }
      }
    } catch (e) {
      resUI.setError(String(e));
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "✅ ลองยืนยันแบ่งตอนอีกครั้ง";
      }
    } finally {
      resUI.stopProgress();
    }
  }

  async function runSplitPartsPlan(opts) {
    if (isStreaming) return;
    if (splitDrawer) splitDrawer.hidden = true;
    if (splitToggleBtn) splitToggleBtn.classList.remove("active");

    const mode = opts.mode || "minutes";
    const value = Number(opts.value || 15);
    const addMarkers = opts.addMarkers !== false;
    const createSubsequences = opts.createSubsequences !== false;

    if (mode === "srt") {
      let cues = [];
      let sourceLabel = "";
      let remappedNote = "";
      let rawMaxSec = 0;

      // Read sequence context first so we can auto-remap if timeline was already edited
      let seqCtx = null;
      if (window.__adobe_cep__) {
        try {
          const parsedCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
          if (parsedCtx.ok) seqCtx = parsedCtx;
        } catch (_) {}
      }

      if (opts.srtFile) {
        const srtText = await opts.srtFile.text();
        const parsed = parseSrtCues(srtText);
        cues = parsed.cues;
        rawMaxSec = parsed.maxSec;
        sourceLabel = opts.srtFile.name;
      } else if (window.__adobe_cep__) {
        const master = await ensureMasterTimelineSrt({ seqCtx, autoGenerate: true });
        if (master && master.cues.length > 0) {
          cues = master.cues;
          rawMaxSec = master.rawMaxSec;
          sourceLabel = master.label;
          if (master.isTimelineExact) rawMaxSec = 0;
        }
      }

      if (!cues.length) {
        appendUserMessage("🎞️ แบ่งตอนจากซับ Timeline / .srt");
        const m = createAssistantMessage();
        m.setError("ไม่พบซับบน Caption Track หรือใน Project Panel — กรุณากดเลือกไฟล์ .srt ในช่องด้านบนครับ");
        return;
      }

      // Auto-remap raw pre-edit .srt timestamps onto the edited Timeline when needed!
      if (
        seqCtx &&
        seqCtx.isEditedTimeline &&
        sourceLabel !== "Caption Track บน Timeline" &&
        rawMaxSec > seqCtx.totalDurationSec * 1.05
      ) {
        const remapped = remapCuesToEditedTimeline(cues, seqCtx.clips);
        if (remapped.length > 0) {
          cues = remapped;
          remappedNote = ` (แปลง Timestamp จากไฟล์ดิบให้ตรงกับ Timeline ที่ตัดแล้วอัตโนมัติ • เหลือ ${remapped.length} บรรทัด)`;
        }
      }

      const summary = summarizeCuesByMinute(cues);
      if (!summary.bucketCount) {
        appendUserMessage(`🎞️ แบ่งตอนจาก ${sourceLabel}`);
        const m = createAssistantMessage();
        m.setError("ไม่สามารถอ่าน Timestamp จากซับนี้ได้");
        return;
      }
      const aiPrompt =
        `ช่วยวิเคราะห์จุดเปลี่ยนหัวข้อจากซับ "${sourceLabel}"${remappedNote} (ยาวรวม ${formatClock(summary.totalSec)}) ` +
        `เพื่อแบ่งเป็นตอนย่อยๆ ที่น่าติดตาม พร้อมระบุช่วงเวลา (MM:SS - MM:SS) และตั้งชื่อแต่ละตอนให้กระชับ:\n\n` +
        summary.summaryText.slice(0, 9000);
      await sendPrompt(aiPrompt);
      return;
    }

    const t0 = performance.now();
    const labelText = mode === "count" ? `แบ่งเป็น ${value} ตอน` : `แบ่งตอนละ ${value} นาที`;
    appendUserMessage(`🎞️ วางแผน${labelText} (0 Token)`);
    const msgUI = createAssistantMessage();

    if (!window.__adobe_cep__) {
      msgUI.setError("ฟีเจอร์แบ่งตอนใช้ได้เฉพาะตอนเปิดใน Premiere Pro ครับ");
      return;
    }

    setStreamingState(true);
    msgUI.startProgress(`กำลังวางแผน${labelText}...`, { percent: 10, pollLocal: true });

    try {
      msgUI.addTool("อ่านโครงสร้าง Timeline และรอยต่อคลิปใน Premiere Pro");
      const seqCtx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
      if (!seqCtx.ok) {
        msgUI.setError(seqCtx.message || "ไม่สามารถอ่านข้อมูล Sequence ได้");
        return;
      }

      let parts = [];
      let snappedCount = 0;
      let snapMethodLabel = "";

      // Case 1: Edited Timeline (multiple clips) -> Snap directly to nearest real Cut Point on Timeline (0.1s, 100% exact!)
      if (seqCtx.isEditedTimeline && Array.isArray(seqCtx.cutPoints) && seqCtx.cutPoints.length > 0) {
        const total = Number(seqCtx.totalDurationSec || 0);
        const targetLen = mode === "count" ? total / Math.max(2, Math.round(value)) : Math.max(30, value * 60);
        let nParts = mode === "count" ? Math.max(2, Math.round(value)) : Math.max(1, Math.round(total / targetLen));
        if (mode !== "count" && nParts < 2 && total > targetLen * 1.15) nParts = 2;

        const windowSec = Math.min(90, Math.max(15, targetLen * 0.25));
        const boundaries = [0];
        const snapFlags = [false];

        for (let i = 1; i < nParts; i++) {
          const ideal = mode === "count" ? targetLen * i : Math.min(total - 15, targetLen * i);
          let bestT = ideal;
          let bestDist = Infinity;
          let snapped = false;
          for (const cp of seqCtx.cutPoints) {
            const dist = Math.abs(cp - ideal);
            if (dist <= windowSec && dist < bestDist && cp > boundaries[boundaries.length - 1] + 10 && cp < total - 10) {
              bestDist = dist;
              bestT = cp;
              snapped = true;
            }
          }
          boundaries.push(Math.round(bestT * 100) / 100);
          snapFlags.push(snapped);
        }
        boundaries.push(Math.round(total * 100) / 100);

        for (let idx = 0; idx < boundaries.length - 1; idx++) {
          const st = boundaries[idx];
          const en = boundaries[idx + 1];
          const isSnap = snapFlags[idx + 1] || false;
          if (isSnap) snappedCount++;
          parts.push({
            index: idx + 1,
            name: `Part ${String(idx + 1).padStart(2, "0")}`,
            startSec: st,
            endSec: en,
            durationSec: Math.round(Math.max(0, en - st) * 100) / 100,
            snappedToSilence: isSnap,
          });
        }
        snapMethodLabel = "ลงรอยต่อคลิปบน Timeline ที่ตัดแล้ว";
      } else if (seqCtx.primaryMediaPath) {
        // Case 2: Single uncut clip -> FFmpeg silence-snapping
        msgUI.addTool("FFmpeg สแกนช่วงเงียบเพื่อเลื่อนจุดแบ่งตอนไม่ให้ตัดกลางคำ");
        const res = await fetch(`${BRIDGE_URL}/local/split_plan`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaPath: seqCtx.primaryMediaPath,
            mode,
            value,
          }),
        });
        const planData = await res.json();
        if (planData && planData.ok && Array.isArray(planData.parts) && planData.parts.length) {
          const seqDur = Number(seqCtx.totalDurationSec || planData.totalDurationSec);
          const offset = Number(seqCtx.primaryClipStartSec || 0) - Number(seqCtx.primarySourceInSec || 0);
          parts = planData.parts
            .map((p, idx) => {
              const st = Math.max(0, Math.min(seqDur, Math.round((p.startSec + offset) * 100) / 100));
              const en = idx === planData.parts.length - 1
                ? seqDur
                : Math.max(st + 1, Math.min(seqDur, Math.round((p.endSec + offset) * 100) / 100));
              return {
                index: idx + 1,
                name: p.name,
                startSec: st,
                endSec: en,
                durationSec: Math.round(Math.max(0, en - st) * 100) / 100,
                snappedToSilence: Boolean(p.snappedToSilence),
              };
            })
            .filter((p) => p.endSec > p.startSec + 0.5);
          snappedCount = planData.snappedCount || 0;
          snapMethodLabel = "ลงช่วงเงียบอัตโนมัติ";
        }
      }

      // Pure timeline math fallback
      if (!parts.length) {
        const total = Number(seqCtx.totalDurationSec || 0);
        const nParts = mode === "count" ? Math.max(2, Math.round(value)) : Math.max(1, Math.round(total / (value * 60)));
        const step = total / nParts;
        for (let i = 0; i < nParts; i++) {
          const st = Math.round(step * i * 100) / 100;
          const en = i === nParts - 1 ? total : Math.round(step * (i + 1) * 100) / 100;
          parts.push({
            index: i + 1,
            name: `Part ${String(i + 1).padStart(2, "0")}`,
            startSec: st,
            endSec: en,
            durationSec: Math.round((en - st) * 100) / 100,
            snappedToSilence: false,
          });
        }
      }

      const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
      const tagWord = seqCtx.isEditedTimeline ? "ลงรอยต่อคลิป" : "ลงช่วงเงียบ";
      const listMd = parts
        .map((p) => {
          const snapTag = p.snappedToSilence ? ` *(${tagWord})*` : "";
          return `• **${p.name}**: \`${formatClock(p.startSec)} – ${formatClock(p.endSec)}\` (${formatClock(p.durationSec)})${snapTag}`;
        })
        .join("\n");

      const actionDesc = [
        addMarkers ? "ปัก Marker สี" : null,
        createSubsequences ? "สร้าง Subsequence ใน Bin `06_Parts`" : null,
      ].filter(Boolean).join(" + ") || "ปัก Marker สี";

      msgUI.appendToken(
        `🎞️ **แผนแบ่งตอน Sequence \`${seqCtx.sequenceName}\`** (ยาวรวม ${formatClock(seqCtx.totalDurationSec)} • **${parts.length} ตอน**)\n` +
        (snappedCount > 0 ? `เลื่อนจุดแบ่ง${snapMethodLabel}แล้ว **${snappedCount} จุด** (ไม่ตัดกลางคำ)\n\n` : "\n") +
        listMd +
        `\n\nกดปุ่มด้านล่างเพื่อ **${actionDesc}** ได้เลยครับ:`
      );
      msgUI.addActionButton(`✅ ยืนยันแบ่ง ${parts.length} ตอนบน Timeline`, (btn) => {
        applySplitPartsPlan(parts, { addMarkers, createSubsequences }, btn);
      });
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Auto Split Plan)`, true);
    } catch (e) {
      msgUI.setError(String(e));
    } finally {
      msgUI.stopProgress();
      setStreamingState(false);
    }
  }

  // --- Project Presets & Reference Memory ---
  function closeAllDrawers() {
    if (pipelineDrawer) pipelineDrawer.hidden = true;
    if (pipelineToggleBtn) pipelineToggleBtn.classList.remove("active");
    if (splitDrawer) splitDrawer.hidden = true;
    if (splitToggleBtn) splitToggleBtn.classList.remove("active");
    if (presetDrawer) presetDrawer.hidden = true;
    if (presetToggleBtn) presetToggleBtn.classList.remove("active");
    if (proofDrawer) proofDrawer.hidden = true;
    if (proofToggleBtn) proofToggleBtn.classList.remove("active");
    if (editSettingsDrawer) editSettingsDrawer.hidden = true;
    if (editSettingsBtn) editSettingsBtn.classList.remove("active");
    if (searchDrawer) searchDrawer.hidden = true;
    if (searchToggleBtn) searchToggleBtn.classList.remove("active");
    if (takesDrawer) takesDrawer.hidden = true;
    if (takesToggleBtn) takesToggleBtn.classList.remove("active");
    if (feedbackDrawer) feedbackDrawer.hidden = true;
    if (feedbackToggleBtn) feedbackToggleBtn.classList.remove("active");
    if (audioCeilingDrawer) audioCeilingDrawer.hidden = true;
    if (audioCeilingToggleBtn) audioCeilingToggleBtn.classList.remove("active");
    if (cleanAudioDrawer) cleanAudioDrawer.hidden = true;
    if (cleanAudioToggleBtn) cleanAudioToggleBtn.classList.remove("active");
    if (srtDrawer) srtDrawer.hidden = true;
    if (srtToggleBtn) srtToggleBtn.classList.remove("active");
    if (reportSheet) reportSheet.hidden = true;
    if (updateDrawer) updateDrawer.hidden = true;
    if (updateOpenBtn) updateOpenBtn.classList.remove("active");
  }

  function openReportSheet(state) {
    if (!reportSheet) return;
    const s = state || lastReportState || { isError: false, headline: "ผลลัพธ์ล่าสุด", body: "", meta: "" };
    closeAllDrawers();
    if (reportSheetTitle) reportSheetTitle.textContent = s.isError ? "รายละเอียด Error" : "รายละเอียดรายงาน";
    if (reportBadge) {
      reportBadge.textContent = s.isError ? "Error" : "รายงาน";
      reportBadge.classList.toggle("is-error", Boolean(s.isError));
    }
    if (reportSummaryBox) reportSummaryBox.classList.toggle("is-error", Boolean(s.isError));
    if (reportHeadline) reportHeadline.textContent = s.headline || (s.isError ? "เกิดข้อผิดพลาด" : "ผลลัพธ์ล่าสุด");
    if (reportMeta) reportMeta.textContent = s.meta || `v2.3.0 • ${premiereContextText ? premiereContextText.textContent : "Premiere Pro"}`;
    if (reportLogPre) {
      let bodyText = s.body || "";
      if (!bodyText && messagesEl) {
        const lastBubble = messagesEl.querySelector(".msg.assistant:last-child .bubble");
        if (lastBubble) bodyText = lastBubble.innerText || lastBubble.textContent || "";
      }
      reportLogPre.textContent = bodyText || "ยังไม่มีรายละเอียดข้อความ";
    }
    reportSheet.hidden = false;
  }

  function renderPresetsUI() {
    if (presetSelect) {
      const prev = presetSelect.value;
      presetSelect.innerHTML = `<option value="">-- สร้างใหม่ / เลือก Preset (${savedPresets.length}) --</option>`;
      for (const p of savedPresets) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = (p.id === activePresetId ? "★ " : "") + p.name;
        presetSelect.appendChild(opt);
      }
      if (prev && savedPresets.some((p) => p.id === prev)) {
        presetSelect.value = prev;
      } else if (activePresetId && savedPresets.some((p) => p.id === activePresetId)) {
        presetSelect.value = activePresetId;
      }
    }
    if (activePresetBadge) {
      const activeP = savedPresets.find((p) => p.id === activePresetId);
      if (activeP) {
        activePresetBadge.hidden = false;
        activePresetBadge.textContent = `📂 ${activeP.name}`;
        activePresetBadge.title = `กำลังอ้างอิง Preset "${activeP.name}" (คลิกเพื่อจัดการ)`;
      } else {
        activePresetBadge.hidden = true;
      }
    }
  }

  function fillPresetForm(p) {
    if (!p) {
      if (presetNameInput) presetNameInput.value = "";
      if (presetWidthInput) presetWidthInput.value = "";
      if (presetHeightInput) presetHeightInput.value = "";
      if (presetBinsInput) presetBinsInput.value = "";
      if (presetAssetsInput) presetAssetsInput.value = "";
      if (presetStyleInput) presetStyleInput.value = "";
      if (presetGlossaryInput) presetGlossaryInput.value = "";
      return;
    }
    if (presetNameInput) presetNameInput.value = p.name || "";
    if (presetWidthInput) presetWidthInput.value = p.width || "";
    if (presetHeightInput) presetHeightInput.value = p.height || "";
    if (presetBinsInput) presetBinsInput.value = Array.isArray(p.bins) ? p.bins.join(", ") : "";
    if (presetAssetsInput) presetAssetsInput.value = Array.isArray(p.assetPaths) ? p.assetPaths.join("\n") : "";
    if (presetStyleInput) presetStyleInput.value = p.styleNotes || "";
    if (presetGlossaryInput) presetGlossaryInput.value = p.glossaryText || "";
  }

  async function loadPresetsFromBridge() {
    try {
      const res = await fetch(`${BRIDGE_URL}/presets`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        savedPresets = Array.isArray(data.presets) ? data.presets : [];
        activePresetId = data.activePresetId || null;
        renderPresetsUI();
        const activeP = savedPresets.find((p) => p.id === activePresetId);
        if (activeP) fillPresetForm(activeP);
      }
    } catch (_) {}
  }

  async function captureCurrentProjectIntoForm() {
    if (!window.__adobe_cep__) {
      if (presetStatusNote) presetStatusNote.textContent = "ต้องเปิดใน Premiere Pro เพื่อดูดสเปก";
      return;
    }
    const data = await evalExtendScriptJson("quickCaptureProjectPreset()");
    if (!data.ok) {
      if (presetStatusNote) presetStatusNote.textContent = data.message || "ดูดสเปกไม่สำเร็จ";
      return;
    }
    if (presetNameInput && !presetNameInput.value.trim()) {
      presetNameInput.value = data.projectName || "Preset ใหม่";
    }
    if (presetWidthInput && data.width) presetWidthInput.value = String(data.width);
    if (presetHeightInput && data.height) presetHeightInput.value = String(data.height);
    if (presetBinsInput) {
      const bins = Array.isArray(data.bins) && data.bins.length
        ? data.bins
        : ["01_Footage", "02_Audio", "03_Graphics", "04_Sequences", "06_Parts"];
      presetBinsInput.value = bins.join(", ");
    }
    if (presetStatusNote) {
      presetStatusNote.textContent = `ดูดสเปกแล้ว (${data.width || "?"}x${data.height || "?"} • ${(data.bins || []).length} Bins)`;
    }
  }

  function readPresetForm() {
    const selectedId = presetSelect ? presetSelect.value : "";
    const bins = (presetBinsInput ? presetBinsInput.value : "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const assetPaths = (presetAssetsInput ? presetAssetsInput.value : "")
      .split(/\r?\n/)
      .map((s) => s.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);
    const checkedSplit = document.querySelector('input[name="splitMode"]:checked');
    return {
      id: selectedId || undefined,
      name: presetNameInput ? presetNameInput.value.trim() : "",
      width: presetWidthInput ? Number(presetWidthInput.value || 0) : 0,
      height: presetHeightInput ? Number(presetHeightInput.value || 0) : 0,
      bins,
      assetPaths,
      splitMode: checkedSplit ? checkedSplit.value : "minutes",
      splitValue: splitValueInput ? Number(splitValueInput.value || 15) : 15,
      pipelineOpts: getPipelineOptions(),
      styleNotes: presetStyleInput ? presetStyleInput.value.trim() : "",
      glossaryText: presetGlossaryInput ? presetGlossaryInput.value.trim() : "",
    };
  }

  async function savePresetFromForm(setActive = false) {
    const payload = readPresetForm();
    if (!payload.name) {
      if (presetStatusNote) presetStatusNote.textContent = "กรุณาใส่ชื่อ Preset ก่อนบันทึก";
      return null;
    }
    payload.setActive = setActive;
    try {
      const res = await fetch(`${BRIDGE_URL}/presets/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data && data.ok) {
        savedPresets = data.presets || [];
        activePresetId = data.activePresetId || null;
        renderPresetsUI();
        if (presetSelect && data.preset) presetSelect.value = data.preset.id;
        if (presetStatusNote) presetStatusNote.textContent = `บันทึก Preset "${data.preset.name}" แล้ว`;
        return data.preset;
      }
      if (presetStatusNote) presetStatusNote.textContent = (data && data.error) || "บันทึกไม่สำเร็จ";
    } catch (e) {
      if (presetStatusNote) presetStatusNote.textContent = `บันทึกไม่สำเร็จ: ${e.message}`;
    }
    return null;
  }

  async function applyPresetObject(preset) {
    if (!preset) return;
    closeAllDrawers();
    const t0 = performance.now();
    appendUserMessage(`📂 ใช้งาน Preset "${preset.name}"`);
    const msgUI = createAssistantMessage();

    // Mark active on Bridge Server so AI automatically gets Reference Memory
    try {
      await fetch(`${BRIDGE_URL}/presets/active`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: preset.id }),
      });
      activePresetId = preset.id;
      renderPresetsUI();
    } catch (_) {}

    // Restore Pipeline & Split preferences into UI
    if (preset.pipelineOpts) {
      const po = preset.pipelineOpts;
      if (pipeVad && typeof po.vad === "boolean") pipeVad.checked = po.vad;
      if (pipeFillers && typeof po.fillers === "boolean") pipeFillers.checked = po.fillers;
      if (pipeDenoise && typeof po.denoise === "boolean") pipeDenoise.checked = po.denoise;
      if (pipeCrossfade && typeof po.crossfade === "boolean") pipeCrossfade.checked = po.crossfade;
      if (pipeSrt && typeof po.srt === "boolean") pipeSrt.checked = po.srt;
      savePipelineOptions();
    }
    if (preset.splitValue && splitValueInput) {
      splitValueInput.value = String(preset.splitValue);
    }

    if (!window.__adobe_cep__) {
      msgUI.appendToken(`ตั้งค่า Reference Memory เป็น **${preset.name}** เรียบร้อยแล้ว`);
      msgUI.setMeta("⚡ 0 Token (Reference Active)", true);
      return;
    }

    const payload = JSON.stringify({
      name: preset.name,
      width: preset.width || 0,
      height: preset.height || 0,
      bins: preset.bins || [],
      assetPaths: preset.assetPaths || [],
    });
    const data = await evalExtendScriptJson(`quickApplyProjectPreset(${JSON.stringify(payload)})`);
    const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
    if (data.ok) {
      const refNote = (preset.styleNotes || preset.glossaryText)
        ? "\n• 🧠 **AI Reference Memory:** เปิดใช้งานแล้ว (AI จะอ้างอิงสไตล์/ศัพท์ของงานนี้ให้อัตโนมัติ)"
        : "";
      msgUI.appendToken((data.message || "ใช้งาน Preset เสร็จสิ้น") + refNote);
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Project Preset)`, true);
      refreshPremiereContext();
    } else {
      msgUI.setError(data.message || "ใช้งาน Preset ไม่สำเร็จ");
    }
  }

  async function quickSaveProjectPresetByName(name) {
    const t0 = performance.now();
    appendUserMessage(`📂 บันทึก Preset "${name}"`);
    const msgUI = createAssistantMessage();
    const cap = await evalExtendScriptJson("quickCaptureProjectPreset()");
    if (!cap.ok) {
      msgUI.setError(cap.message || "ไม่สามารถอ่านสเปกโปรเจกต์ได้");
      return;
    }
    const res = await fetch(`${BRIDGE_URL}/presets/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        width: cap.width || 0,
        height: cap.height || 0,
        bins: cap.bins || [],
        pipelineOpts: getPipelineOptions(),
        setActive: true,
      }),
    });
    const data = await res.json();
    const elapsed = ((performance.now() - t0) / 1000).toFixed(2);
    if (data && data.ok) {
      savedPresets = data.presets || [];
      activePresetId = data.activePresetId || null;
      renderPresetsUI();
      msgUI.appendToken(
        `💾 บันทึก Preset **\"${name}\"** จากโปรเจกต์ปัจจุบันเรียบร้อย!\n` +
        `• ขนาด Sequence: **${cap.width || "?"}x${cap.height || "?"}**\n` +
        `• โครงสร้าง Bin: **${(cap.bins || []).length} โฟลเดอร์** (${(cap.bins || []).join(", ") || "ไม่มี"})\n` +
        `*(เปิดปุ่ม 📂 Preset งานเดิม เพื่อเพิ่มบรีฟสไตล์/ไฟล์ Intro-Logo เพิ่มเติมได้ตลอดครับ)*`
      );
      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (บันทึก Preset)`, true);
    } else {
      msgUI.setError((data && data.error) || "บันทึก Preset ไม่สำเร็จ");
    }
  }

  async function quickApplyProjectPresetByName(name) {
    await loadPresetsFromBridge();
    const found = savedPresets.find((p) => p.name.toLowerCase() === name.toLowerCase())
      || savedPresets.find((p) => p.name.toLowerCase().includes(name.toLowerCase()));
    if (!found) {
      appendUserMessage(`📂 ใช้งาน Preset "${name}"`);
      const m = createAssistantMessage();
      m.setError(`ไม่พบ Preset ชื่อ "${name}" (ที่มีอยู่: ${savedPresets.map((p) => p.name).join(", ") || "ยังไม่มี"})`);
      return;
    }
    await applyPresetObject(found);
  }

  // --- 2-Layer Subtitle Proofreader (0-Token Glossary + AI Timestamp-Safe Patch) ---
  function parseGlossaryText(txt) {
    const rules = [];
    for (const line of String(txt || "").split(/\r?\n/)) {
      const m = line.match(/^\s*(.+?)\s*(?:=|->|=>|→)\s*(.+?)\s*$/);
      if (m && m[1] && m[2] && m[1] !== m[2]) {
        rules.push({ wrong: m[1].trim(), right: m[2].trim() });
      }
    }
    return rules;
  }

  function formatGlossaryText(rules) {
    return (rules || []).map((r) => `${r.wrong} = ${r.right}`).join("\n");
  }

  async function loadGlossaryFromBridge() {
    try {
      const res = await fetch(`${BRIDGE_URL}/glossary`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.ok) {
        savedGlossaryRules = Array.isArray(data.rules) ? data.rules : [];
        if (proofGlossaryInput) proofGlossaryInput.value = formatGlossaryText(savedGlossaryRules);
      }
    } catch (_) {}
  }

  async function saveGlossaryFromInput() {
    const rules = parseGlossaryText(proofGlossaryInput ? proofGlossaryInput.value : "");
    try {
      const res = await fetch(`${BRIDGE_URL}/glossary/save`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rules }),
      });
      const data = await res.json();
      if (data && data.ok) {
        savedGlossaryRules = data.rules || [];
        if (proofStatusNote) proofStatusNote.textContent = `บันทึกคลังคำแก้ประจำแล้ว (${savedGlossaryRules.length} คำ)`;
        return true;
      }
    } catch (e) {
      if (proofStatusNote) proofStatusNote.textContent = `บันทึกไม่สำเร็จ: ${e.message}`;
    }
    return false;
  }

  function parseSrtExactEntries(srtText) {
    const blocks = String(srtText || "").replace(/^\uFEFF/, "").replace(/\r/g, "").split(/\n\n+/);
    const tsRe = /\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{1,3}/;
    const entries = [];
    for (const blk of blocks) {
      const lines = blk.split("\n");
      const tsIdx = lines.findIndex((l) => tsRe.test(l));
      if (tsIdx === -1) continue;
      const timeLine = lines[tsIdx].trim();
      const text = lines.slice(tsIdx + 1).join("\n").trim();
      if (!text) continue;
      entries.push({
        index: entries.length + 1,
        timeLine,
        startLabel: timeLine.split("-->")[0].trim().replace(/[,.]\d+$/, ""),
        text,
      });
    }
    return entries;
  }

  function buildSrtFromEntries(entries) {
    return entries.map((e, i) => `${i + 1}\n${e.timeLine}\n${e.text}\n`).join("\n");
  }

  function applyGlossaryRulesToEntries(entries, rules) {
    const diffs = [];
    const updated = entries.map((e) => {
      let next = e.text;
      for (const r of rules) {
        if (!r.wrong || r.wrong === r.right) continue;
        if (next.includes(r.wrong)) {
          next = next.split(r.wrong).join(r.right);
        }
      }
      if (next !== e.text) {
        diffs.push({ index: e.index, startLabel: e.startLabel, before: e.text, after: next, layer: "คลังคำ" });
      }
      return { ...e, text: next };
    });
    return { entries: updated, diffs };
  }

  async function resolveProofreadSrtSource() {
    if (proofSrtFile && proofSrtFile.files && proofSrtFile.files[0]) {
      const f = proofSrtFile.files[0];
      return { text: await f.text(), filename: f.name, sourcePath: "" };
    }
    if (window.__adobe_cep__) {
      const master = await ensureMasterTimelineSrt({ autoGenerate: true });
      if (master && master.text) {
        return { text: master.text, filename: master.filename, sourcePath: master.srtPath || "" };
      }
    }
    return null;
  }

  async function saveAndImportFixedSrt(entries, sourceMeta, confirmBtn) {
    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "⏳ กำลังบันทึก _fixed.srt...";
    }
    const resUI = createAssistantMessage();
    try {
      const srtContent = buildSrtFromEntries(entries);
      const res = await fetch(`${BRIDGE_URL}/local/save_srt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: srtContent,
          sourcePath: sourceMeta.sourcePath || "",
          filename: sourceMeta.filename || "subtitles.srt",
        }),
      });
      const data = await res.json();
      if (!data || !data.ok) {
        resUI.setError((data && data.error) || "บันทึกไฟล์ _fixed.srt ไม่สำเร็จ");
        if (confirmBtn) {
          confirmBtn.disabled = false;
          confirmBtn.textContent = "✅ ลองบันทึกอีกครั้ง";
        }
        return;
      }
      let importedNote = "";
      if (window.__adobe_cep__) {
        const imp = await evalExtendScriptJson(`quickImportFile(${JSON.stringify(data.srtPath)})`);
        if (imp && imp.ok) importedNote = "\n• Import เข้า Project Panel ของ Premiere Pro เรียบร้อยแล้ว!";
        try {
          const parsedFixed = parseSrtCues(srtContent);
          if (parsedFixed.cues.length > 0) {
            const syncRes = await syncMasterSrtCacheForCurrentTimeline(parsedFixed.cues, {
              label: "Master SRT (แก้คำผิดแล้ว)",
              srtPath: data.srtPath,
            });
            if (syncRes && syncRes.ok) {
              importedNote += "\n• 🔄 อัปเดต **Master SRT Cache** เป็นฉบับแก้คำผิดแล้ว (กดทำซับ/ค้นคำพูดต่อได้ทันที 0 Token!)";
            }
          }
        } catch (_) {}
      }
      resUI.appendToken(
        `💾 บันทึกซับที่แก้คำผิดเรียบร้อย (**คง Timestamp เดิม 100%**):\n` +
        `• ไฟล์: \`${data.srtPath}\`${importedNote}`
      );
      resUI.setMeta("⚡ 0 Token (Save & Import _fixed.srt)", true);
      if (confirmBtn) confirmBtn.textContent = "✅ บันทึก & Import แล้ว";
    } catch (e) {
      resUI.setError(String(e));
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = "✅ ลองบันทึกอีกครั้ง";
      }
    }
  }

  async function callAiForProofreadBatch(chunkEntries, glossaryHint) {
    const linesText = chunkEntries.map((e) => `${e.index}|${e.text.replace(/\n/g, " ")}`).join("\n");
    const prompt =
      `ตรวจคำผิดภาษาไทย/คำพ้องเสียง/คำทับศัพท์ในซับไตเติลต่อไปนี้ (ห้ามเปลี่ยนความหมาย ห้ามรวมหรือแยกบรรทัด)` +
      (glossaryHint ? `\nศัพท์เฉพาะที่ถูกต้อง: ${glossaryHint}` : "") +
      `\nตอบกลับเฉพาะ JSON Array ของบรรทัดที่ต้องแก้เท่านั้น ในรูปแบบ [{"n": เลขบรรทัด, "t": "ข้อความที่แก้แล้ว"}] ถ้าไม่มีคำผิดเลยให้ตอบ [] (ไม่ต้องอธิบายเพิ่ม):\n\n` +
      linesText;

    const res = await fetch(`${BRIDGE_URL}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: prompt,
        oneShot: true,
        speedMode: "fast",
        premiereContext: null,
      }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let buf = "";
    let fullText = "";
    let usageEvt = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const parts = buf.split("\n\n");
      buf = parts.pop() || "";
      for (const part of parts) {
        const line = part.split("\n").find((l) => l.startsWith("data: "));
        if (!line) continue;
        const payload = line.slice(6);
        if (payload === "[DONE]") continue;
        try {
          const evt = JSON.parse(payload);
          if (evt.type === "token") fullText += evt.text || "";
          if (evt.type === "usage") usageEvt = evt;
        } catch (_) {}
      }
    }

    const m = fullText.match(/\[[\s\S]*\]/);
    let edits = [];
    if (m) {
      try {
        const parsed = JSON.parse(m[0]);
        if (Array.isArray(parsed)) edits = parsed;
      } catch (_) {}
    }
    return { edits, usage: usageEvt };
  }

  async function runSubtitleProofread(useAi) {
    if (isStreaming) return;
    closeAllDrawers();

    const t0 = performance.now();
    appendUserMessage(useAi ? "✍️ ตรวจคำผิด .srt (คลังคำ + AI)" : "✍️ ตรวจคำผิด .srt (ชั้น 1 • 0 Token)");
    const msgUI = createAssistantMessage();

    setStreamingState(true);
    msgUI.startProgress("กำลังอ่านไฟล์ซับ .srt...", { percent: 5 });

    try {
      const src = await resolveProofreadSrtSource();
      if (!src || !src.text) {
        msgUI.setError("ไม่พบไฟล์ .srt — กรุณาเลือกไฟล์ .srt ในเมนู ✍️ ตรวจคำผิด หรือ Import .srt เข้า Project Panel ก่อนครับ");
        return;
      }

      const entries = parseSrtExactEntries(src.text);
      if (!entries.length) {
        msgUI.setError(`ไม่สามารถอ่านบรรทัดซับจากไฟล์ "${src.filename}" ได้`);
        return;
      }

      // Layer 1: Merge manual glossary input + active preset glossary rules
      const rules = parseGlossaryText(proofGlossaryInput ? proofGlossaryInput.value : "");
      const activeP = savedPresets.find((p) => p.id === activePresetId);
      if (activeP && activeP.glossaryText) {
        for (const pr of parseGlossaryText(activeP.glossaryText)) {
          if (!rules.some((r) => r.wrong === pr.wrong)) rules.push(pr);
        }
      }

      msgUI.updateProgress("ชั้น 1: ตรวจด้วยคลังคำแก้ประจำ (0 Token)...", 20);
      const l1 = applyGlossaryRulesToEntries(entries, rules);
      let workingEntries = l1.entries;
      const allDiffs = [...l1.diffs];
      let totalFreshTok = 0;

      // Layer 2: AI Proofread in batches of 60 lines (preserving 100% timestamps in JS!)
      if (useAi) {
        const BATCH_SIZE = 60;
        const maxLines = Math.min(workingEntries.length, 300); // cap per run to keep token cost predictable
        const totalBatches = Math.ceil(maxLines / BATCH_SIZE);
        const glossaryHint = (activeP && activeP.glossaryText) ? activeP.glossaryText : "";

        for (let b = 0; b < totalBatches; b++) {
          const slice = workingEntries.slice(b * BATCH_SIZE, Math.min(maxLines, (b + 1) * BATCH_SIZE));
          const pct = 25 + Math.round(((b + 1) / totalBatches) * 70);
          msgUI.updateProgress(`ชั้น 2: AI ตรวจคำผิดชุดที่ ${b + 1}/${totalBatches}...`, pct);
          const { edits, usage } = await callAiForProofreadBatch(slice, glossaryHint);
          if (usage) {
            const fresh = Math.max(0, (usage.totalTokens || 0) - (usage.cacheReadTokens || 0));
            totalFreshTok += fresh > 0 ? fresh : (usage.totalTokens || 0);
          }
          for (const ed of edits) {
            const idx = Number(ed.n);
            const newText = String(ed.t || "").trim();
            if (!idx || !newText) continue;
            const target = workingEntries[idx - 1];
            if (target && target.text !== newText) {
              allDiffs.push({
                index: target.index,
                startLabel: target.startLabel,
                before: target.text,
                after: newText,
                layer: "AI",
              });
              target.text = newText;
            }
          }
        }
        if (totalFreshTok > 0) {
          sessionTokens += totalFreshTok;
          sessionTurns += 1;
          updateSessionTokenUI();
        }
      }

      const elapsed = ((performance.now() - t0) / 1000).toFixed(1);
      if (!allDiffs.length) {
        msgUI.appendToken(
          `✅ ตรวจไฟล์ \`${src.filename}\` (${entries.length} บรรทัด) เรียบร้อย — **ไม่พบคำที่ต้องแก้ครับ!**`
        );
        msgUI.setMeta(
          useAi ? `🤖 AI Proofread • ${elapsed}s • ${formatTokens(totalFreshTok)}` : `⚡ 0 Token • ${elapsed}s (คลังคำ ${rules.length} คำ)`,
          !useAi
        );
        return;
      }

      const previewRows = allDiffs.slice(0, 25).map(
        (d) => `• \`#${d.index} [${d.startLabel}]\` (${d.layer}): ${d.before} → **${d.after}**`
      );
      const moreNote = allDiffs.length > 25 ? `\n*(...และอีก ${allDiffs.length - 25} จุด)*` : "";

      msgUI.appendToken(
        `✍️ **ตรวจคำผิด \`${src.filename}\` เสร็จแล้ว** (พบจุดแก้ไข **${allDiffs.length} จุด** จาก ${entries.length} บรรทัด • คง Timestamp เดิม 100%)\n\n` +
        previewRows.join("\n") +
        moreNote +
        `\n\nกดปุ่มด้านล่างเพื่อบันทึกเป็น \`_fixed.srt\` และ Import เข้า Premiere Pro:`
      );
      msgUI.addActionButton(`✅ บันทึก _fixed.srt & Import (${allDiffs.length} จุด)`, (btn) => {
        saveAndImportFixedSrt(workingEntries, src, btn);
      });
      msgUI.setMeta(
        useAi ? `🤖 AI Proofread • ${elapsed}s • ${formatTokens(totalFreshTok)}` : `⚡ 0 Token • ${elapsed}s (คลังคำ ${rules.length} คำ)`,
        !useAi
      );
    } catch (e) {
      msgUI.setError(String(e));
    } finally {
      msgUI.stopProgress();
      setStreamingState(false);
    }
  }

  // --- Spoken Word Search -> Jump Playhead (0 Token) ---
  async function loadSearchSubtitleCues(fileOverride = null) {
    if (searchSourceNote) searchSourceNote.textContent = "กำลังโหลดซับ...";
    let cues = [];
    let label = "";
    let rawMaxSec = 0;

    let seqCtx = null;
    if (window.__adobe_cep__) {
      const ctx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
      if (ctx && ctx.ok) seqCtx = ctx;
    }

    if (fileOverride) {
      const parsed = parseSrtCues(await fileOverride.text());
      cues = parsed.cues;
      rawMaxSec = parsed.maxSec;
      label = fileOverride.name;
    } else if (window.__adobe_cep__) {
      const master = await ensureMasterTimelineSrt({ statusEl: searchSourceNote, autoGenerate: true });
      if (master && master.cues.length > 0) {
        cues = master.cues;
        rawMaxSec = master.isTimelineExact ? 0 : master.rawMaxSec;
        label = master.label;
      }
    }

    if (seqCtx && seqCtx.isEditedTimeline && label !== "Caption Track" && rawMaxSec > seqCtx.totalDurationSec * 1.05) {
      const remapped = remapCuesToEditedTimeline(cues, seqCtx.clips);
      if (remapped.length > 0) {
        cues = remapped;
        label += " (แปลงเวลาแล้ว)";
      }
    }

    searchCuesCache = cues;
    if (searchSourceNote) {
      searchSourceNote.textContent = cues.length
        ? `${label} (${cues.length} บรรทัด)`
        : "ไม่พบซับ — เลือกไฟล์ .srt ด้านซ้าย";
    }
    renderSearchResults();
  }

  function renderSearchResults() {
    if (!searchResultsList) return;
    const q = (searchQueryInput ? searchQueryInput.value : "").trim().toLowerCase();
    searchResultsList.innerHTML = "";
    if (!searchCuesCache.length) return;

    const matches = q
      ? searchCuesCache.filter((c) => c.text.toLowerCase().includes(q)).slice(0, 40)
      : searchCuesCache.slice(0, 20);

    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "split-unit";
      empty.textContent = `ไม่พบคำว่า "${q}" ในซับ`;
      searchResultsList.appendChild(empty);
      return;
    }

    for (const c of matches) {
      const btn = document.createElement("button");
      btn.className = "search-hit";
      btn.title = "คลิกเพื่อเด้ง Playhead ไปยังจุดนี้บน Timeline";
      btn.innerHTML =
        `<span class="search-hit-time">${formatClock(c.startSec)}</span>` +
        `<span class="search-hit-text">${escapeHtml(c.text)}</span>`;
      btn.addEventListener("click", async () => {
        if (!window.__adobe_cep__) return;
        await evalExtendScriptJson(`quickJumpPlayhead(${Number(c.startSec.toFixed(2))})`);
        refreshPremiereContext();
      });
      searchResultsList.appendChild(btn);
    }
  }

  // --- Repeated Takes Detector (0 Token • Bigram + Prefix Similarity for Thai/EN) ---
  function normalizeForTakeCompare(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/[\s.,!?;:"'()\[\]{}\-–—…]+/g, "");
  }

  function takeSimilarityScore(a, b) {
    const na = normalizeForTakeCompare(a);
    const nb = normalizeForTakeCompare(b);
    if (na.length < 6 || nb.length < 6) return 0;
    if (na === nb) return 1;

    // 1. Prefix overlap (common when speaker restarts a sentence!)
    const minLen = Math.min(na.length, nb.length);
    let prefixMatch = 0;
    while (prefixMatch < minLen && na[prefixMatch] === nb[prefixMatch]) prefixMatch++;
    const prefixRatio = prefixMatch >= 6 ? prefixMatch / minLen : 0;

    // 2. Character bigram Dice coefficient (works great for Thai without word spaces)
    const bigramsA = new Map();
    for (let i = 0; i < na.length - 1; i++) {
      const bg = na.slice(i, i + 2);
      bigramsA.set(bg, (bigramsA.get(bg) || 0) + 1);
    }
    let overlap = 0;
    for (let j = 0; j < nb.length - 1; j++) {
      const bg = nb.slice(j, j + 2);
      const cnt = bigramsA.get(bg) || 0;
      if (cnt > 0) {
        overlap++;
        bigramsA.set(bg, cnt - 1);
      }
    }
    const dice = (2 * overlap) / (na.length - 1 + (nb.length - 1));
    return Math.max(dice, prefixRatio);
  }

  function detectRepeatedTakes(cues, minSim = 0.60, maxGapSec = 35) {
    const groups = [];
    const used = new Set();

    function compactLen(txt) {
      return String(txt || "").replace(/[\s.,!?;:"'()\[\]…-]+/g, "").length;
    }

    for (let i = 0; i < cues.length; i++) {
      if (used.has(i)) continue;
      // Ignore very short filler/acknowledgement phrases (e.g. "โอเคครับ", "ใช่ครับ", "นะครับ")
      if (compactLen(cues[i].text) < 9) continue;
      const chain = [i];
      let lastIdx = i;

      for (let j = i + 1; j < Math.min(cues.length, lastIdx + 7); j++) {
        if (used.has(j)) continue;
        if (compactLen(cues[j].text) < 9) continue;
        if (cues[j].startSec - cues[lastIdx].endSec > maxGapSec) break;
        const sim = takeSimilarityScore(cues[lastIdx].text, cues[j].text);
        if (sim >= minSim) {
          chain.push(j);
          lastIdx = j;
        }
      }

      if (chain.length >= 2) {
        chain.forEach((idx) => used.add(idx));
        const items = chain.map((idx) => cues[idx]);
        groups.push({
          oldTakes: items.slice(0, -1),
          keptTake: items[items.length - 1],
        });
      }
    }
    return groups;
  }

  async function runRepeatedTakesScan(opts = {}) {
    if (isStreaming) return;
    closeAllDrawers();

    const minSim = Math.max(0.4, Math.min(0.9, Number(opts.minSim || 0.60)));
    const maxGapSec = Math.max(10, Math.min(120, Number(opts.maxGapSec || 35)));
    const t0 = performance.now();

    appendUserMessage("🔁 สแกนหาเทคพูดซ้ำ (0 Token)");
    const msgUI = createAssistantMessage();
    setStreamingState(true);
    msgUI.startProgress("กำลังโหลดซับและวิเคราะห์ประโยคซ้ำ...", { percent: 25 });

    try {
      let cues = [];
      let label = "";
      let rawMaxSec = 0;

      let seqCtx = null;
      if (window.__adobe_cep__) {
        const ctx = await evalExtendScriptJson("quickGetSequenceSplitContext()");
        if (ctx && ctx.ok) seqCtx = ctx;
      }

      if (opts.srtFile) {
        const parsed = parseSrtCues(await opts.srtFile.text());
        cues = parsed.cues;
        rawMaxSec = parsed.maxSec;
        label = opts.srtFile.name;
      } else if (window.__adobe_cep__) {
        const master = await ensureMasterTimelineSrt({ seqCtx, msgUI, autoGenerate: true });
        if (master && master.cues.length > 0) {
          cues = master.cues;
          rawMaxSec = master.isTimelineExact ? 0 : master.rawMaxSec;
          label = master.label;
        }
      }

      // 3. Check sibling .srt next to video file on disk (instant!)
      if (!cues.length && seqCtx && seqCtx.primaryMediaPath) {
        try {
          const sibRes = await fetch(`${BRIDGE_URL}/local/find_sibling_srt`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mediaPath: seqCtx.primaryMediaPath }),
          });
          const sibData = await sibRes.json();
          if (sibData && sibData.ok && sibData.text) {
            const parsed = parseSrtCues(sibData.text);
            cues = parsed.cues;
            rawMaxSec = parsed.maxSec;
            label = `${sibData.filename} (โฟลเดอร์เดียวกับคลิป)`;
          }
        } catch (_) {}
      }

      // 4. Still no .srt anywhere -> Auto-transcribe with fast GPU Whisper (0 Token) right on the spot!
      if (!cues.length && seqCtx && seqCtx.primaryMediaPath) {
        msgUI.addTool("ยังไม่พบไฟล์ซับ — กำลังถอดเสียงอัตโนมัติด้วย GPU (large-v3-turbo) เพื่อจับเทคซ้ำ...");
        msgUI.startProgress("กำลังถอดเสียงอัตโนมัติเพื่อจับเทคซ้ำ...", { percent: 5, pollLocal: true });
        const srtRes = await fetch(`${BRIDGE_URL}/local/srt`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mediaPath: seqCtx.primaryMediaPath,
            language: "th",
            modelSize: "large-v3-turbo",
          }),
        });
        const srtData = await srtRes.json();
        if (srtData && srtData.ok && srtData.srtPath) {
          const readRes = await fetch(`${BRIDGE_URL}/local/read_text`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filePath: srtData.srtPath }),
          });
          const fData = await readRes.json();
          if (fData && fData.ok && fData.text) {
            const parsed = parseSrtCues(fData.text);
            cues = parsed.cues;
            rawMaxSec = parsed.maxSec;
            label = `${fData.filename} (ถอดเสียงอัตโนมัติ)`;
          }
        } else {
          msgUI.setError((srtData && srtData.error) || "ถอดเสียงอัตโนมัติไม่สำเร็จ");
          return;
        }
      }

      if (!cues.length) {
        msgUI.setError("ไม่พบคลิปสื่อหรือซับบน Timeline กรุณาวางคลิปลงบน Timeline ก่อนครับ");
        return;
      }

      if (seqCtx && seqCtx.isEditedTimeline && label !== "Caption Track" && rawMaxSec > seqCtx.totalDurationSec * 1.05) {
        const remapped = remapCuesToEditedTimeline(cues, seqCtx.clips);
        if (remapped.length > 0) {
          cues = remapped;
          label += " (แปลงเวลาแล้ว)";
        }
      }

      msgUI.updateProgress("กำลังเปรียบเทียบประโยคพูดซ้ำ...", 75);
      const groups = detectRepeatedTakes(cues, minSim, maxGapSec);
      const elapsed = ((performance.now() - t0) / 1000).toFixed(2);

      if (!groups.length) {
        msgUI.appendToken(
          `✅ สแกนซับ \`${label}\` (${cues.length} บรรทัด) เรียบร้อย — **ไม่พบเทคพูดซ้ำครับ!**\n` +
          `*(หากอยากให้จับละเอียดขึ้น ลองลดค่าความคล้ายขั้นต่ำจาก ${Math.round(minSim * 100)}% เหลือ 50%)*`
        );
        msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Repeated Takes)`, true);
        return;
      }

      const oldTakes = [];
      const lines = [];
      groups.forEach((g, gi) => {
        lines.push(`**ชุดที่ ${gi + 1}:**`);
        g.oldTakes.forEach((ot) => {
          oldTakes.push(ot);
          lines.push(`• ❌ \`${formatClock(ot.startSec)}–${formatClock(ot.endSec)}\`: ${ot.text.slice(0, 75)}`);
        });
        lines.push(`• ✅ \`${formatClock(g.keptTake.startSec)}–${formatClock(g.keptTake.endSec)}\`: **${g.keptTake.text.slice(0, 75)}** *(เก็บเทคสุดท้าย)*`);
      });

      const totalOldSec = Math.round(oldTakes.reduce((acc, t) => acc + Math.max(0, t.endSec - t.startSec), 0) * 10) / 10;
      msgUI.appendToken(
        `🔁 **พบเทคพูดซ้ำ ${groups.length} ชุด** (เทคเก่า **${oldTakes.length} ช่วง** • รวม ~${totalOldSec} วิ จาก \`${label}\`)\n\n` +
        lines.slice(0, 32).join("\n") +
        (lines.length > 32 ? `\n*(...และอีกหลายชุด)*` : "") +
        `\n\nเลือกจัดการบน Timeline ได้เลย:`
      );

      msgUI.addActionButton(`🔴🟢 ปัก Marker คู่ ลบ/เก็บ (${groups.length} ชุด)`, async (btn) => {
        btn.disabled = true;
        const mUI = createAssistantMessage();
        const res = await evalExtendScriptJson(`quickMarkRepeatedTakes(${JSON.stringify(JSON.stringify({ groups }))})`);
        if (res.ok) {
          mUI.appendToken(res.message);
          mUI.setMeta("⚡ 0 Token (Mark Repeated Takes)", true);
          btn.textContent = "✅ ปัก Marker คู่แล้ว";
        } else {
          mUI.setError(res.message || "ปัก Marker ไม่สำเร็จ");
          btn.disabled = false;
        }
      });

      msgUI.addActionButton(`✂️ ตัดเทคเก่าทิ้ง (${oldTakes.length} ช่วง) + ซิงก์ซับ`, async (btn) => {
        btn.disabled = true;
        btn.textContent = "⏳ กำลังตัดเทคเก่า + ซิงก์ซับ...";
        const mUI = createAssistantMessage();
        const backupInfo = await createAutoBackupIfEnabled(mUI, "Takes");
        const res = await evalExtendScriptJson(
          `quickRippleCutTimelineRanges(${JSON.stringify(JSON.stringify({ ranges: oldTakes, label: "เทคพูดซ้ำ" }))})`
        );
        if (res.ok) {
          const syncedCues = rippleShiftSrtCues(
            cues,
            res.cutRanges && res.cutRanges.length ? res.cutRanges : oldTakes,
            null
          );
          const syncRes = await syncMasterSrtCacheForCurrentTimeline(syncedCues, {
            label: "Master SRT (หลังตัดเทคซ้ำ)",
          });
          let syncNote = syncRes && syncRes.ok
            ? `\n• 🔄 **ซิงก์ Master SRT Cache เรียบร้อย** (ตัดเทคเก่าออก + เลื่อนเวลาให้ตรง Timeline ใหม่ • กดทำซับต่อได้ทันที 0 Token!)`
            : "";
          if (res.hadCaptions && syncRes && syncRes.ok && syncRes.srtPath) {
            const placed = await evalExtendScriptJson(
              `quickImportAndPlaceSrtOnTimeline(${JSON.stringify(syncRes.srtPath)}, true)`
            );
            if (placed && placed.ok && placed.placedOnTimeline) {
              syncNote += `\n• 💬 **อัปเดตแทร็กซับบน Timeline ให้ใหม่แล้ว** (ตัดเทคเก่าออก & ตรงเวลาเป๊ะ!)`;
            }
          }
          mUI.appendToken(res.message + syncNote);
          attachRestoreBackupButton(mUI, backupInfo);
          mUI.setMeta("⚡ 0 Token (Cut Repeated Takes + Sync SRT)", true);
          btn.textContent = "✅ ตัดเทคเก่า + ซิงก์ซับแล้ว";
          refreshPremiereContext();
        } else {
          mUI.setError(res.message || "ตัดเทคเก่าไม่สำเร็จ");
          btn.disabled = false;
          btn.textContent = `✂️ ลองตัดเทคเก่าอีกครั้ง`;
        }
      });

      msgUI.setMeta(`⚡ 0 Token • ${elapsed}s (Repeated Takes)`, true);
    } catch (e) {
      msgUI.setError(String(e));
    } finally {
      msgUI.stopProgress();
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

  if (contextToggle) {
    contextToggle.addEventListener("click", () => {
      includeContext = !includeContext;
      contextToggle.dataset.active = String(includeContext);
    });
  }
  if (contextToggleCheck) {
    contextToggleCheck.checked = includeContext;
    contextToggleCheck.addEventListener("change", () => {
      includeContext = Boolean(contextToggleCheck.checked);
    });
  }

  if (oneShotToggle) {
    oneShotToggle.addEventListener("click", () => {
      oneShotMode = !oneShotMode;
      oneShotToggle.dataset.active = String(oneShotMode);
    });
  }
  if (oneShotToggleCheck) {
    oneShotToggleCheck.checked = oneShotMode;
    oneShotToggleCheck.addEventListener("change", () => {
      oneShotMode = Boolean(oneShotToggleCheck.checked);
    });
  }

  // Collapsible Toolbar Dock
  if (toolbarFoldBtn && toolbarDock) {
    const applyFold = (folded) => {
      toolbarDock.classList.toggle("folded", folded);
      toolbarFoldBtn.textContent = folded ? "▴" : "▾";
      try { localStorage.setItem("agy_toolbar_folded", folded ? "1" : "0"); } catch (_) {}
    };
    try {
      if (localStorage.getItem("agy_toolbar_folded") === "1") applyFold(true);
    } catch (_) {}
    toolbarFoldBtn.addEventListener("click", () => {
      applyFold(!toolbarDock.classList.contains("folded"));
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

  // Toolbar Tabs (synced between Chat toolbar & Toolkit cards)
  const toolTabs = document.querySelectorAll(".tool-tab");
  const toolPanes = document.querySelectorAll(".tool-pane");
  const tkTabs = document.querySelectorAll(".tk-tab");
  const tkPanes = document.querySelectorAll(".toolkit-grid");
  function activateTab(tabName) {
    toolTabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === tabName));
    toolPanes.forEach((p) => p.classList.toggle("active", p.dataset.pane === tabName));
    tkTabs.forEach((t) => t.classList.toggle("active", t.dataset.tkTab === tabName));
    tkPanes.forEach((p) => p.classList.toggle("active", p.dataset.tkPane === tabName));
    try { localStorage.setItem("agy_active_tab", tabName); } catch (_) {}
  }
  toolTabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tab));
  });
  tkTabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.dataset.tkTab));
  });
  try {
    const savedTab = localStorage.getItem("agy_active_tab");
    if (savedTab && document.querySelector(`.tool-tab[data-tab="${savedTab}"]`)) {
      activateTab(savedTab);
    }
  } catch (_) {}

  // Toolkit-First <-> AI Chat View Switcher
  function setUiViewMode(mode) {
    const isToolkit = mode !== "chat";
    closeAllDrawers();
    document.body.classList.toggle("mode-toolkit", isToolkit);
    if (modeToolsBtn) modeToolsBtn.classList.toggle("active", isToolkit);
    if (modeChatBtn) modeChatBtn.classList.toggle("active", !isToolkit);
    if (viewModeLabel) {
      viewModeLabel.textContent = isToolkit ? "แชท AI" : "เครื่องมือ";
    }
    if (promptInput) {
      promptInput.placeholder = isToolkit
        ? "สั่งงานด่วน... (เช่น 9:16, ซูม 112%, แบ่งตอนละ 15 นาที)"
        : "สั่งงาน AI Agent หรือพิมพ์คำสั่งด่วน...";
    }
    try { localStorage.setItem("agy_ui_view", isToolkit ? "toolkit" : "chat"); } catch (_) {}
    scrollToBottom();
  }
  if (modeToolsBtn) modeToolsBtn.addEventListener("click", () => setUiViewMode("toolkit"));
  if (modeChatBtn) modeChatBtn.addEventListener("click", () => setUiViewMode("chat"));

  // Settings Sub-Tabs (Cut / Audio / AI & System)
  document.querySelectorAll("#settingsSubTabs .s-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      const target = tabBtn.getAttribute("data-stab");
      document.querySelectorAll("#settingsSubTabs .s-tab").forEach((b) => b.classList.toggle("active", b === tabBtn));
      document.querySelectorAll("#editSettingsDrawer .s-pane").forEach((pane) => {
        pane.classList.toggle("active", pane.getAttribute("data-spane") === target);
      });
    });
  });

  // Report / Error Sheet Controls
  if (reportCloseBtn) reportCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (toolkitResultExpandBtn) toolkitResultExpandBtn.addEventListener("click", () => openReportSheet(lastReportState));
  if (copyReportBtn) {
    copyReportBtn.addEventListener("click", () => {
      const fullText = [
        reportHeadline ? reportHeadline.textContent : "",
        reportMeta ? reportMeta.textContent : "",
        "",
        reportLogPre ? reportLogPre.textContent : "",
      ].join("\n").trim();
      const markCopied = () => {
        const orig = copyReportBtn.textContent;
        copyReportBtn.textContent = "✓ คัดลอกแล้ว!";
        setTimeout(() => { copyReportBtn.textContent = orig; }, 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(fullText).then(markCopied).catch(() => {
          const ta = document.createElement("textarea");
          ta.value = fullText;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          ta.remove();
          markCopied();
        });
      } else {
        const ta = document.createElement("textarea");
        ta.value = fullText;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (_) {}
        ta.remove();
        markCopied();
      }
    });
  }
  if (reportGithubBtn) {
    reportGithubBtn.addEventListener("click", () => {
      openGitHubIssue({
        type: "bug",
        title: (lastReportState && lastReportState.headline) || "รายงานปัญหาจาก Panel",
        errorText: (reportLogPre && reportLogPre.textContent) || "",
      });
    });
  }
  try {
    const savedView = localStorage.getItem("agy_ui_view");
    setUiViewMode(savedView === "chat" ? "chat" : "toolkit");
  } catch (_) {
    setUiViewMode("toolkit");
  }
  if (viewModeBtn) {
    viewModeBtn.addEventListener("click", () => {
      const currentlyToolkit = document.body.classList.contains("mode-toolkit");
      setUiViewMode(currentlyToolkit ? "chat" : "toolkit");
    });
  }
  if (heroPipelineBtn && pipelineDrawer) {
    heroPipelineBtn.addEventListener("click", () => {
      const willShow = pipelineDrawer.hidden;
      closeAllDrawers();
      pipelineDrawer.hidden = !willShow;
      if (pipelineToggleBtn) pipelineToggleBtn.classList.toggle("active", willShow);
    });
  }

  // Toolkit drawer-opening cards
  document.querySelectorAll("[data-open-drawer]").forEach((card) => {
    card.addEventListener("click", () => {
      const target = card.getAttribute("data-open-drawer");
      if (target === "takes" && takesToggleBtn) takesToggleBtn.click();
      else if (target === "split" && splitToggleBtn) splitToggleBtn.click();
      else if (target === "search" && searchToggleBtn) searchToggleBtn.click();
      else if (target === "proof" && proofToggleBtn) proofToggleBtn.click();
      else if (target === "preset") togglePresetDrawer();
      else if (target === "audioCeiling") toggleAudioCeilingDrawer();
      else if (target === "cleanAudio") toggleCleanAudioDrawer();
      else if (target === "srt") toggleSrtDrawer();
    });
  });

  // Toolkit Result Dock Toggle / Clear
  if (toolkitResultToggleBtn) {
    toolkitResultToggleBtn.addEventListener("click", () => {
      const hiddenNow = document.body.classList.toggle("result-dock-hidden");
      toolkitResultToggleBtn.textContent = hiddenNow ? "▴ แสดง" : "▾ ซ่อน";
    });
  }
  if (toolkitResultClearBtn) {
    toolkitResultClearBtn.addEventListener("click", () => {
      document.body.classList.remove("has-toolkit-result", "result-dock-hidden", "has-toolkit-error");
      if (toolkitResultToggleBtn) toolkitResultToggleBtn.textContent = "▾ ซ่อน";
    });
  }

  // Audio Ceiling Drawer
  function syncDbChipActive(dbVal) {
    document.querySelectorAll(".db-chip").forEach((chip) => {
      chip.classList.toggle("active", Number(chip.getAttribute("data-db")) === Number(dbVal));
    });
  }
  function toggleAudioCeilingDrawer() {
    if (!audioCeilingDrawer) return;
    const willShow = audioCeilingDrawer.hidden;
    closeAllDrawers();
    audioCeilingDrawer.hidden = !willShow;
    if (audioCeilingToggleBtn) audioCeilingToggleBtn.classList.toggle("active", willShow);
    if (willShow && audioCeilingInput) {
      const curDb = getEditSettings().audioCeilingDb;
      audioCeilingInput.value = String(curDb);
      syncDbChipActive(curDb);
      audioCeilingInput.focus();
    }
  }
  if (audioCeilingToggleBtn) audioCeilingToggleBtn.addEventListener("click", toggleAudioCeilingDrawer);
  if (audioCeilingCloseBtn) audioCeilingCloseBtn.addEventListener("click", () => closeAllDrawers());
  document.querySelectorAll(".db-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const val = Number(chip.getAttribute("data-db"));
      if (audioCeilingInput && !isNaN(val)) {
        audioCeilingInput.value = String(val);
        syncDbChipActive(val);
      }
    });
  });
  if (audioCeilingInput) {
    audioCeilingInput.addEventListener("input", () => syncDbChipActive(Number(audioCeilingInput.value)));
  }
  if (runAudioCeilingBtn) {
    runAudioCeilingBtn.addEventListener("click", () => {
      const raw = Number(audioCeilingInput && audioCeilingInput.value);
      const targetDb = !isNaN(raw) ? Math.max(-24, Math.min(-1, raw)) : -6;
      // Save user's chosen ceiling as default
      const cur = getEditSettings();
      cur.audioCeilingDb = targetDb;
      try { localStorage.setItem("agy_edit_settings", JSON.stringify(cur)); } catch (_) {}
      populateEditSettingsUI();
      closeAllDrawers();
      runLocalWorkflow("localAudioCeiling", `🎚️ คุมเสียง (ไม่เกิน ${targetDb} dB)`, { targetDb });
    });
  }

  // Clean Audio 2-Mode Drawer
  let selectedCleanStrength = "medium";
  function updateCleanAudioHint() {
    if (!cleanAudioModeHint) return;
    const modeRadio = document.querySelector('input[name="cleanMode"]:checked');
    const mode = modeRadio ? modeRadio.value : "fast";
    cleanAudioModeHint.textContent =
      mode === "studio"
        ? "ล้างเสียงหนัก → วางแทร็ก A2 ตรงรอยตัดเดิมทุกท่อน + Mute A1 เทียบได้"
        : "แปะ DeNoise บน Timeline ทันที (ไม่สร้างไฟล์ใหม่)";
  }
  function toggleCleanAudioDrawer() {
    if (!cleanAudioDrawer) return;
    const willShow = cleanAudioDrawer.hidden;
    closeAllDrawers();
    cleanAudioDrawer.hidden = !willShow;
    if (cleanAudioToggleBtn) cleanAudioToggleBtn.classList.toggle("active", willShow);
    if (willShow) updateCleanAudioHint();
  }
  if (cleanAudioToggleBtn) cleanAudioToggleBtn.addEventListener("click", toggleCleanAudioDrawer);
  if (cleanAudioCloseBtn) cleanAudioCloseBtn.addEventListener("click", () => closeAllDrawers());
  document.querySelectorAll('input[name="cleanMode"]').forEach((r) => {
    r.addEventListener("change", updateCleanAudioHint);
  });
  document.querySelectorAll(".clean-str-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedCleanStrength = chip.getAttribute("data-str") || "medium";
      document.querySelectorAll(".clean-str-chip").forEach((c) => {
        c.classList.toggle("active", c === chip);
      });
    });
  });
  if (runCleanAudioBtn) {
    runCleanAudioBtn.addEventListener("click", () => {
      const modeRadio = document.querySelector('input[name="cleanMode"]:checked');
      const mode = modeRadio ? modeRadio.value : "fast";
      const str = selectedCleanStrength || "medium";
      closeAllDrawers();
      if (mode === "studio") {
        const strLabel = str === "heavy" ? "หนัก" : str === "light" ? "เบา" : "กลาง";
        runLocalWorkflow("localCleanAudio", `🧠 คลีนเสียง Studio (${strLabel})`, { strength: str });
      } else {
        const amtMap = { light: 20, medium: 40, heavy: 65 };
        const amt = amtMap[str] || 40;
        runInstantActionWithArg("quickCleanAudioOnTimeline", amt, `🧼 คลีนเสียง DeNoise (${amt}%)`);
      }
    });
  }

  // Subtitle SRT Drawer (Gemini Audio / Whisper)
  async function refreshGeminiKeyStatus() {
    if (!srtGeminiKeyStatus) return;
    try {
      const r = await fetch(`${BRIDGE_URL}/config/gemini`);
      const d = await r.json();
      if (d && d.hasGeminiKey) {
        srtGeminiKeyStatus.textContent = "🔑 Gemini API Key: ✅ บันทึกไว้แล้ว (พิมพ์ใหม่เพื่อเปลี่ยน)";
        srtGeminiKeyStatus.style.color = "#4ade80";
      } else {
        srtGeminiKeyStatus.textContent = "🔑 Gemini API Key: ⚠️ ยังไม่ได้ใส่ Key";
        srtGeminiKeyStatus.style.color = "#fbbf24";
      }
    } catch (_) {
      srtGeminiKeyStatus.textContent = "🔑 Gemini API Key: เชื่อมต่อ Bridge ไม่ได้";
    }
  }
  function updateSrtEngineUI() {
    const rad = document.querySelector('input[name="srtEngine"]:checked');
    const eng = rad ? rad.value : "gemini";
    if (srtGeminiOpts) srtGeminiOpts.style.display = eng === "gemini" ? "flex" : "none";
    if (srtDrawerHint) {
      srtDrawerHint.textContent = eng === "gemini"
        ? "ส่งเสียงช่วงละ 2 นาทีให้ Gemini 3.5 Flash Lite แล้ว Import .srt เข้า Project"
        : "ถอดเสียงออฟไลน์บน GPU ด้วย Faster-Whisper (0 Token)";
    }
  }
  function toggleSrtDrawer() {
    if (!srtDrawer) return;
    const willShow = srtDrawer.hidden;
    closeAllDrawers();
    srtDrawer.hidden = !willShow;
    if (srtToggleBtn) srtToggleBtn.classList.toggle("active", willShow);
    if (willShow) {
      updateSrtEngineUI();
      refreshGeminiKeyStatus();
    }
  }
  if (srtToggleBtn) srtToggleBtn.addEventListener("click", toggleSrtDrawer);
  if (srtCloseBtn) srtCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (srtGetKeyBtn) {
    srtGetKeyBtn.addEventListener("click", () => openExternalUrl("https://aistudio.google.com/apikey"));
  }
  document.querySelectorAll('input[name="srtEngine"]').forEach((r) => {
    r.addEventListener("change", updateSrtEngineUI);
  });
  if (runSrtBtn) {
    runSrtBtn.addEventListener("click", () => {
      const engRad = document.querySelector('input[name="srtEngine"]:checked');
      const eng = engRad ? engRad.value : "gemini";
      if (eng === "whisper") {
        closeAllDrawers();
        runLocalWorkflow("localSrt", "💬 ทำซับ SRT (Whisper Local)");
        return;
      }
      const rangeRad = document.querySelector('input[name="srtRange"]:checked');
      const maxSec = rangeRad ? Number(rangeRad.value || 0) : 120;
      const apiKey = srtGeminiKeyInput ? srtGeminiKeyInput.value.trim() : "";
      const useStudioClean = srtUseStudioClean ? Boolean(srtUseStudioClean.checked) : true;
      const speedFactor = srtEcoSpeed && srtEcoSpeed.checked ? 1.2 : 1.0;
      const forceRefresh = srtForceRefresh ? Boolean(srtForceRefresh.checked) : false;
      if (srtGeminiKeyInput && apiKey) srtGeminiKeyInput.value = "";
      if (srtForceRefresh) srtForceRefresh.checked = false;
      closeAllDrawers();
      const label = maxSec > 0
        ? `💬 ทำซับ SRT (Gemini Audio • ทดสอบ ${Math.round(maxSec / 60)} นาที${speedFactor > 1 ? " • 1.2x" : ""})`
        : `💬 ทำซับ SRT (Gemini Audio • ทั้งคลิป${speedFactor > 1 ? " • 1.2x" : ""})`;
      runLocalWorkflow("localGeminiSrt", label, { apiKey, useStudioClean, maxSec, speedFactor, forceRefresh });
    });
  }

  // Auto-Rough Cut Pipeline Drawer
  restorePipelineOptions();
  [pipeVad, pipeFillers, pipeDenoise, pipeCrossfade, pipeSrt].forEach((cb) => {
    if (cb) cb.addEventListener("change", savePipelineOptions);
  });
  if (pipelineToggleBtn && pipelineDrawer) {
    pipelineToggleBtn.addEventListener("click", () => {
      const willShow = pipelineDrawer.hidden;
      closeAllDrawers();
      pipelineDrawer.hidden = !willShow;
      pipelineToggleBtn.classList.toggle("active", willShow);
    });
  }
  if (pipelineCloseBtn && pipelineDrawer) {
    pipelineCloseBtn.addEventListener("click", () => closeAllDrawers());
  }
  if (runPipelineBtn) {
    runPipelineBtn.addEventListener("click", runAutoRoughCutPipeline);
  }

  // Auto Split Parts Drawer
  if (splitToggleBtn && splitDrawer) {
    splitToggleBtn.addEventListener("click", () => {
      const willShow = splitDrawer.hidden;
      closeAllDrawers();
      splitDrawer.hidden = !willShow;
      splitToggleBtn.classList.toggle("active", willShow);
    });
  }
  if (splitCloseBtn && splitDrawer) {
    splitCloseBtn.addEventListener("click", () => closeAllDrawers());
  }

  // Project Presets Drawer
  function togglePresetDrawer() {
    if (!presetDrawer) return;
    const willShow = presetDrawer.hidden;
    closeAllDrawers();
    presetDrawer.hidden = !willShow;
    if (presetToggleBtn) presetToggleBtn.classList.toggle("active", willShow);
    if (willShow) loadPresetsFromBridge();
  }
  if (presetToggleBtn) presetToggleBtn.addEventListener("click", togglePresetDrawer);
  if (activePresetBadge) activePresetBadge.addEventListener("click", togglePresetDrawer);
  if (presetCloseBtn) presetCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (presetSelect) {
    presetSelect.addEventListener("change", () => {
      const p = savedPresets.find((x) => x.id === presetSelect.value);
      fillPresetForm(p || null);
      if (presetStatusNote) presetStatusNote.textContent = p ? `เลือก "${p.name}"` : "สร้าง Preset ใหม่";
    });
  }
  if (presetCaptureBtn) presetCaptureBtn.addEventListener("click", captureCurrentProjectIntoForm);
  if (presetSaveBtn) presetSaveBtn.addEventListener("click", () => savePresetFromForm(false));
  if (presetApplyBtn) {
    presetApplyBtn.addEventListener("click", async () => {
      const saved = await savePresetFromForm(true);
      if (saved) await applyPresetObject(saved);
    });
  }
  if (presetDeleteBtn) {
    presetDeleteBtn.addEventListener("click", async () => {
      const id = presetSelect ? presetSelect.value : "";
      if (!id) return;
      try {
        const res = await fetch(`${BRIDGE_URL}/presets/delete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        const data = await res.json();
        if (data && data.ok) {
          savedPresets = data.presets || [];
          activePresetId = data.activePresetId || null;
          fillPresetForm(null);
          renderPresetsUI();
          if (presetStatusNote) presetStatusNote.textContent = "ลบ Preset เรียบร้อย";
        }
      } catch (_) {}
    });
  }

  // 2-Layer Subtitle Proofreader Drawer
  if (proofToggleBtn && proofDrawer) {
    proofToggleBtn.addEventListener("click", () => {
      const willShow = proofDrawer.hidden;
      closeAllDrawers();
      proofDrawer.hidden = !willShow;
      proofToggleBtn.classList.toggle("active", willShow);
      if (willShow) loadGlossaryFromBridge();
    });
  }
  if (proofCloseBtn) proofCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (proofSaveGlossaryBtn) proofSaveGlossaryBtn.addEventListener("click", saveGlossaryFromInput);
  if (proofRunZeroBtn) {
    proofRunZeroBtn.addEventListener("click", async () => {
      await saveGlossaryFromInput();
      await runSubtitleProofread(false);
    });
  }
  if (proofRunAiBtn) {
    proofRunAiBtn.addEventListener("click", async () => {
      await saveGlossaryFromInput();
      await runSubtitleProofread(true);
    });
  }
  document.querySelectorAll('input[name="splitMode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const mode = radio.value;
      if (splitNumericRow) splitNumericRow.hidden = mode === "srt";
      if (splitSrtRow) splitSrtRow.hidden = mode !== "srt";
      if (mode === "count") {
        if (splitValueInput) splitValueInput.value = "3";
        if (splitUnitLabel) splitUnitLabel.textContent = "ตอน (0 Token • เลื่อนลงช่วงเงียบอัตโนมัติ)";
      } else if (mode === "minutes") {
        if (splitValueInput) splitValueInput.value = "15";
        if (splitUnitLabel) splitUnitLabel.textContent = "นาที / ตอน (0 Token • เลื่อนลงช่วงเงียบอัตโนมัติ)";
      }
    });
  });
  if (runSplitPlanBtn) {
    runSplitPlanBtn.addEventListener("click", () => {
      const checkedRadio = document.querySelector('input[name="splitMode"]:checked');
      const mode = checkedRadio ? checkedRadio.value : "minutes";
      const val = splitValueInput ? Number(splitValueInput.value || 15) : 15;
      const srtFile = splitSrtFile && splitSrtFile.files && splitSrtFile.files[0] ? splitSrtFile.files[0] : null;
      runSplitPartsPlan({
        mode,
        value: val,
        srtFile,
        addMarkers: splitAddMarkers ? splitAddMarkers.checked : true,
        createSubsequences: splitCreateSubs ? splitCreateSubs.checked : true,
      });
    });
  }

  // Edit Settings Drawer
  populateEditSettingsUI();
  if (editSettingsBtn && editSettingsDrawer) {
    editSettingsBtn.addEventListener("click", () => {
      const willShow = editSettingsDrawer.hidden;
      closeAllDrawers();
      editSettingsDrawer.hidden = !willShow;
      editSettingsBtn.classList.toggle("active", willShow);
      if (willShow) {
        populateEditSettingsUI();
        if (editSettingsNote) editSettingsNote.textContent = "บันทึกอัตโนมัติในเครื่อง";
      }
    });
  }
  if (editSettingsCloseBtn) editSettingsCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (editSettingsSaveBtn) editSettingsSaveBtn.addEventListener("click", saveEditSettingsFromUI);
  if (editSettingsResetBtn) {
    editSettingsResetBtn.addEventListener("click", () => {
      try { localStorage.removeItem("agy_edit_settings"); } catch (_) {}
      populateEditSettingsUI();
      if (editSettingsNote) editSettingsNote.textContent = "รีเซ็ตกลับค่าเริ่มต้นแล้ว";
    });
  }

  // Spoken Word Search Drawer
  if (searchToggleBtn && searchDrawer) {
    searchToggleBtn.addEventListener("click", () => {
      const willShow = searchDrawer.hidden;
      closeAllDrawers();
      searchDrawer.hidden = !willShow;
      searchToggleBtn.classList.toggle("active", willShow);
      if (willShow) {
        if (!searchCuesCache.length) loadSearchSubtitleCues();
        if (searchQueryInput) searchQueryInput.focus();
      }
    });
  }
  if (searchCloseBtn) searchCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (searchReloadBtn) searchReloadBtn.addEventListener("click", () => loadSearchSubtitleCues());
  if (searchQueryInput) searchQueryInput.addEventListener("input", renderSearchResults);
  if (searchSrtFile) {
    searchSrtFile.addEventListener("change", () => {
      const f = searchSrtFile.files && searchSrtFile.files[0];
      if (f) loadSearchSubtitleCues(f);
    });
  }

  // Repeated Takes Drawer
  if (takesToggleBtn && takesDrawer) {
    takesToggleBtn.addEventListener("click", () => {
      const willShow = takesDrawer.hidden;
      closeAllDrawers();
      takesDrawer.hidden = !willShow;
      takesToggleBtn.classList.toggle("active", willShow);
    });
  }
  if (takesCloseBtn) takesCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (runTakesBtn) {
    runTakesBtn.addEventListener("click", () => {
      const f = takesSrtFile && takesSrtFile.files && takesSrtFile.files[0] ? takesSrtFile.files[0] : null;
      const simPct = takesSimInput ? Number(takesSimInput.value || 60) : 60;
      const gapSec = takesGapInput ? Number(takesGapInput.value || 35) : 35;
      runRepeatedTakesScan({ srtFile: f, minSim: simPct / 100, maxGapSec: gapSec });
    });
  }

  // 1-Click GitHub Issues Feedback Drawer
  if (feedbackToggleBtn && feedbackDrawer) {
    feedbackToggleBtn.addEventListener("click", () => {
      const willShow = feedbackDrawer.hidden;
      closeAllDrawers();
      feedbackDrawer.hidden = !willShow;
      feedbackToggleBtn.classList.toggle("active", willShow);
      if (willShow && fbTitleInput) fbTitleInput.focus();
    });
  }
  if (feedbackCloseBtn) feedbackCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (fbSendBtn) {
    fbSendBtn.addEventListener("click", () => {
      const checked = document.querySelector('input[name="fbType"]:checked');
      const type = checked ? checked.value : "bug";
      const title = fbTitleInput ? fbTitleInput.value.trim() : "";
      const details = fbBodyInput ? fbBodyInput.value.trim() : "";
      openGitHubIssue({ type, title, details });
      if (fbTitleInput) fbTitleInput.value = "";
      if (fbBodyInput) fbBodyInput.value = "";
      closeAllDrawers();
    });
  }

  document.querySelectorAll(".instant-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt");
      if (prompt) {
        if (!isProAiAvailable) {
          showFreeGimmickNotice();
          return;
        }
        setUiViewMode("chat");
        sendPrompt(prompt);
        return;
      }
      const action = btn.getAttribute("data-action");
      if (!action) return;
      const titleEl = btn.querySelector(".tc-title");
      const btnLabel = titleEl ? titleEl.textContent.trim() : btn.textContent.trim();
      if (action === "localSilence" || action === "localSrt" || action === "localJumpcut" || action === "localVadCut" || action === "localFillers" || action === "localCleanAudio" || action === "localBeats" || action === "localAudioCeiling") {
        runLocalWorkflow(action, btnLabel);
      } else if (action === "quickPunchInZoom") {
        runInstantActionWithArg("quickPunchInZoom", getEditSettings().zoomScale, btnLabel);
      } else {
        runInstantAction(action, btnLabel);
      }
    });
  });

  // ==================== In-Panel Auto-Update ====================
  let latestUpdateInfo = null;
  let isUpdatingApp = false;

  function renderUpdateUI(info) {
    if (!info) return;
    latestUpdateInfo = info;
    const curVer = `v${String(info.currentVersion || "2.3.2").replace(/^v/i, "")}`;
    const latVer = `v${String(info.latestVersion || info.currentVersion || "2.3.2").replace(/^v/i, "")}`;
    if (updateCurrentVer) updateCurrentVer.textContent = curVer;
    if (updateLatestVer) updateLatestVer.textContent = info.ok ? latVer : "เช็กไม่สำเร็จ";
    if (updateReleasedAt) updateReleasedAt.textContent = info.releasedAt ? `ปล่อยเมื่อ ${info.releasedAt}` : "";

    if (updateOpenBtn) {
      updateOpenBtn.classList.toggle("has-update", Boolean(info.hasUpdate));
      updateOpenBtn.title = info.hasUpdate
        ? `มีเวอร์ชันใหม่ ${latVer} (ปัจจุบัน ${curVer}) — คลิกเพื่ออัปเดต`
        : `เวอร์ชันปัจจุบัน ${curVer} — คลิกเพื่อเช็กอัปเดต`;
    }
    if (updatePillLabel) {
      updatePillLabel.textContent = info.hasUpdate ? `อัปเดต ${latVer}` : "อัปเดต";
    }
    if (updateDot) {
      updateDot.hidden = !info.hasUpdate;
    }
    if (settingsUpdateBtn) {
      settingsUpdateBtn.textContent = info.hasUpdate
        ? `อัปเดตเป็น ${latVer} (มีเวอร์ชันใหม่!)`
        : `อัปเดตเวอร์ชัน (${curVer})`;
    }

    if (updateStateBadge) {
      updateStateBadge.className = "update-state-badge";
      if (!info.ok) {
        updateStateBadge.classList.add("error");
        updateStateBadge.textContent = `เช็กไม่สำเร็จ: ${info.error || "ไม่มีอินเทอร์เน็ต"}`;
      } else if (info.hasUpdate) {
        updateStateBadge.classList.add("available");
        updateStateBadge.textContent = `มีเวอร์ชันใหม่พร้อมอัปเดต (${latVer})`;
      } else {
        updateStateBadge.classList.add("latest");
        updateStateBadge.textContent = "เป็นเวอร์ชันล่าสุดแล้ว";
      }
    }

    if (updateChangelogList) {
      updateChangelogList.innerHTML = "";
      const items = Array.isArray(info.changelog) && info.changelog.length
        ? info.changelog
        : [info.hasUpdate ? "ปรับปรุงความเสถียรและเพิ่มฟีเจอร์ล่าสุดจาก GitHub" : "ไม่มีรายการเปลี่ยนแปลงเพิ่มเติม"];
      items.forEach((txt) => {
        const li = document.createElement("li");
        li.textContent = txt;
        updateChangelogList.appendChild(li);
      });
    }

    if (updateApplyBtn && !isUpdatingApp) {
      updateApplyBtn.disabled = false;
      updateApplyBtn.textContent = info.hasUpdate
        ? `อัปเดตเป็น ${latVer} (1-Click)`
        : "ดึงโค้ดล่าสุดซ้ำ (1-Click)";
    }
  }

  async function checkAppUpdate(forceRefresh = false, silent = false) {
    if (!silent && updateStateBadge) {
      updateStateBadge.className = "update-state-badge";
      updateStateBadge.textContent = "กำลังตรวจสอบจาก GitHub...";
    }
    if (!silent && updateCheckBtn) updateCheckBtn.disabled = true;
    try {
      const qs = forceRefresh ? "?refresh=1" : "";
      const res = await fetch(`${BRIDGE_URL}/system/update/check${qs}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      renderUpdateUI(data);
      return data;
    } catch (e) {
      if (!silent) {
        renderUpdateUI({
          ok: false,
          currentVersion: (brandVer?.textContent || "2.3.2").replace(/^v/i, ""),
          latestVersion: "",
          hasUpdate: false,
          error: e.message || "เชื่อมต่อ Bridge ไม่ได้",
        });
      }
      return null;
    } finally {
      if (!silent && updateCheckBtn) updateCheckBtn.disabled = false;
    }
  }

  async function waitForBridgeRestart(prevVersion) {
    const startTs = Date.now();
    let sawOffline = false;
    // Wait 2.5s first so update.bat has time to stop old bridge & start pulling
    await new Promise((r) => setTimeout(r, 2500));
    while (Date.now() - startTs < 75000) {
      try {
        const res = await fetch(`${BRIDGE_URL}/health`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const newVer = String(data.version || "");
          if (sawOffline || (newVer && prevVersion && newVer !== prevVersion) || Date.now() - startTs > 12000) {
            return { ok: true, version: newVer };
          }
        }
      } catch (_) {
        sawOffline = true;
        if (updateStatusText) {
          updateStatusText.textContent = "2/3 กำลังติดตั้งไฟล์ใหม่และรีสตาร์ท Bridge Server...";
        }
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
    return { ok: false };
  }

  async function applyAppUpdate() {
    if (isUpdatingApp) return;
    isUpdatingApp = true;
    const prevVer = latestUpdateInfo?.currentVersion || "";
    if (updateApplyBtn) {
      updateApplyBtn.disabled = true;
      updateApplyBtn.textContent = "กำลังอัปเดต...";
    }
    if (updateCheckBtn) updateCheckBtn.disabled = true;
    if (updateStatusBox) updateStatusBox.hidden = false;
    if (updateReloadBtn) updateReloadBtn.hidden = true;
    if (updateStatusText) {
      updateStatusText.textContent = "1/3 กำลังสั่งดาวน์โหลดเวอร์ชันล่าสุดจาก GitHub...";
    }

    try {
      const res = await fetch(`${BRIDGE_URL}/system/update/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (updateStatusText) {
        updateStatusText.textContent = "2/3 กำลังดาวน์โหลดโค้ดใหม่ + Deploy Panel + รีสตาร์ท Bridge...";
      }
      const waitRes = await waitForBridgeRestart(prevVer);
      if (waitRes.ok) {
        const vShow = waitRes.version ? ` v${waitRes.version}` : "";
        if (updateStatusText) {
          updateStatusText.textContent = `3/3 อัปเดต${vShow} สำเร็จแล้ว!\nกดปุ่มด้านล่างเพื่อรีโหลดหน้า Panel เป็นเวอร์ชันใหม่ทันที`;
        }
        if (updateReloadBtn) updateReloadBtn.hidden = false;
        await checkBridgeHealth();
        await checkAppUpdate(true, true);
      } else {
        if (updateStatusText) {
          updateStatusText.textContent = "อัปเดตใช้เวลานานกว่าปกติ — ลองเช็กหน้าต่าง Bridge Server หรือกดรีโหลดหน้า Panel อีกครั้งครับ";
        }
        if (updateReloadBtn) updateReloadBtn.hidden = false;
      }
    } catch (e) {
      if (updateStatusText) {
        updateStatusText.textContent = `อัปเดตไม่สำเร็จ: ${e.message || e}\nสามารถดับเบิลคลิก update.bat ในโฟลเดอร์โปรเจกต์แทนได้ครับ`;
      }
    } finally {
      isUpdatingApp = false;
      if (updateApplyBtn) {
        updateApplyBtn.disabled = false;
        updateApplyBtn.textContent = "อัปเดตทันที (1-Click)";
      }
      if (updateCheckBtn) updateCheckBtn.disabled = false;
    }
  }

  function openUpdateSheet() {
    if (!updateDrawer) return;
    const willShow = updateDrawer.hidden;
    closeAllDrawers();
    updateDrawer.hidden = !willShow;
    if (updateOpenBtn) updateOpenBtn.classList.toggle("active", willShow);
    if (willShow) {
      checkAppUpdate(true, false);
    }
  }

  if (updateOpenBtn) updateOpenBtn.addEventListener("click", openUpdateSheet);
  if (settingsUpdateBtn) settingsUpdateBtn.addEventListener("click", openUpdateSheet);
  if (updateCloseBtn) updateCloseBtn.addEventListener("click", () => closeAllDrawers());
  if (updateCheckBtn) updateCheckBtn.addEventListener("click", () => checkAppUpdate(true, false));
  if (updateApplyBtn) updateApplyBtn.addEventListener("click", applyAppUpdate);
  if (updateReloadBtn) updateReloadBtn.addEventListener("click", () => window.location.reload());

  // Init
  populateEditSettingsUI();
  updateSessionTokenUI();
  checkBridgeHealth();
  loadPresetsFromBridge();
  loadGlossaryFromBridge();
  reloadHostExtendScript().finally(() => refreshPremiereContext());
  setInterval(checkBridgeHealth, 8000);
  setTimeout(() => checkAppUpdate(false, true), 2500);
  setInterval(() => checkAppUpdate(false, true), 30 * 60 * 1000);
})();
