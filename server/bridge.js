const http = require("http");
const https = require("https");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn, execFile, execFileSync } = require("child_process");

const PORT = Number(process.env.PORT || 47821);
const HOST = "127.0.0.1";
const ROOT_DIR = path.resolve(__dirname, "..");
const PANEL_DIR = path.resolve(ROOT_DIR, "cep-panel");
const LOCAL_MEDIA_PY = path.resolve(__dirname, "local_media.py");
const DATA_DIR = path.resolve(ROOT_DIR, "data");
const VERSION_FILE = path.join(ROOT_DIR, "version.json");
const UPDATE_BAT = path.join(ROOT_DIR, "update.bat");
const GITHUB_REPO = "beackham-wip/premiere-pro-agent-chat";
const REMOTE_VERSION_URL = `https://raw.githubusercontent.com/${GITHUB_REPO}/main/version.json`;
const PRESETS_FILE = path.join(DATA_DIR, "presets.json");
const GLOSSARY_FILE = path.join(DATA_DIR, "glossary.json");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");
const SRT_CACHE_DIR = path.join(DATA_DIR, "srt_cache");
const SRT_CACHE_INDEX = path.join(SRT_CACHE_DIR, "index.json");

const SYSTEM_CHECK_TTL_MS = 15000;
const UPDATE_CHECK_TTL_MS = 10 * 60 * 1000;
let _systemCheckCache = { ts: 0, data: null };
let _systemRepairInProgress = false;
let _updateCheckCache = { ts: 0, data: null };
let _selfUpdateInProgress = false;

function readLocalVersionInfo() {
  let version = "2.3.2";
  let releasedAt = "";
  let changelog = [];
  try {
    if (fs.existsSync(VERSION_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(VERSION_FILE, "utf8"));
      if (parsed && parsed.version) version = String(parsed.version).trim();
      if (parsed && parsed.releasedAt) releasedAt = String(parsed.releasedAt).trim();
      if (parsed && Array.isArray(parsed.changelog)) changelog = parsed.changelog.map(String);
    }
  } catch (_) {}
  return { version, releasedAt, changelog };
}

function compareSemver(a, b) {
  const pa = String(a || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b || "0.0.0").replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

function fetchJsonHttps(url, timeoutMs = 7000) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        headers: {
          "User-Agent": "Antigravity-Premiere-Panel",
          "Cache-Control": "no-cache",
        },
        timeout: timeoutMs,
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          fetchJsonHttps(res.headers.location, timeoutMs).then(resolve, reject);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(new Error(`HTTP ${res.statusCode}`));
          return;
        }
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => { body += chunk; });
        res.on("end", () => {
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(new Error("Invalid JSON from remote version.json"));
          }
        });
      }
    );
    req.on("timeout", () => {
      req.destroy(new Error("Timeout checking update"));
    });
    req.on("error", reject);
  });
}

async function checkForAppUpdate(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _updateCheckCache.data && now - _updateCheckCache.ts < UPDATE_CHECK_TTL_MS) {
    return _updateCheckCache.data;
  }
  const local = readLocalVersionInfo();
  try {
    const remote = await fetchJsonHttps(`${REMOTE_VERSION_URL}?t=${now}`, 7000);
    const latestVersion = String((remote && remote.version) || local.version).trim();
    const hasUpdate = compareSemver(latestVersion, local.version) > 0;
    const data = {
      ok: true,
      currentVersion: local.version,
      latestVersion,
      hasUpdate,
      releasedAt: String((remote && remote.releasedAt) || ""),
      changelog: Array.isArray(remote && remote.changelog) ? remote.changelog.map(String) : [],
      repoUrl: `https://github.com/${GITHUB_REPO}`,
      canAutoUpdate: fs.existsSync(UPDATE_BAT),
      updating: _selfUpdateInProgress,
      checkedAt: new Date().toISOString(),
    };
    _updateCheckCache = { ts: now, data };
    return data;
  } catch (err) {
    return {
      ok: false,
      currentVersion: local.version,
      latestVersion: local.version,
      hasUpdate: false,
      changelog: [],
      repoUrl: `https://github.com/${GITHUB_REPO}`,
      canAutoUpdate: fs.existsSync(UPDATE_BAT),
      updating: _selfUpdateInProgress,
      error: String(err.message || err),
      checkedAt: new Date().toISOString(),
    };
  }
}

function triggerSelfUpdate() {
  if (_selfUpdateInProgress) {
    return { ok: false, error: "กำลังอัปเดตอยู่แล้ว กรุณารอสักครู่..." };
  }
  if (!fs.existsSync(UPDATE_BAT)) {
    return { ok: false, error: `ไม่พบไฟล์ update.bat ที่ ${UPDATE_BAT}` };
  }
  _selfUpdateInProgress = true;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const logFile = path.join(DATA_DIR, "last_update.log");
  // Delay 1s so HTTP 200 response flushes cleanly before update.bat stops bridge.js
  const cmdLine = `timeout /t 1 /nobreak >nul & call "${UPDATE_BAT}" --no-pause > "${logFile}" 2>&1`;
  const child = spawn("cmd.exe", ["/d", "/c", cmdLine], {
    cwd: ROOT_DIR,
    detached: true,
    stdio: "ignore",
    windowsHide: true,
  });
  child.unref();
  return {
    ok: true,
    started: true,
    logFile,
    message: "กำลังดาวน์โหลดเวอร์ชันล่าสุดและรีสตาร์ท Bridge Server...",
  };
}

function getMcpPaths() {
  const appData = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
  const mcpDir = path.join(appData, "npm", "node_modules", "premiere-pro-mcp");
  const mcpIndex = path.join(mcpDir, "dist", "index.js");
  const mcpCepSrc = path.join(mcpDir, "cep-plugin");
  const cepExtDir = path.join(appData, "Adobe", "CEP", "extensions");
  const mcpCepDst = path.join(cepExtDir, "MCPBridgeCEP");
  const panelDst = path.join(cepExtDir, "com.antigravity.premiere.chat");
  const cfgDir = path.join(os.homedir(), ".gemini", "config");
  const cfgPath = path.join(cfgDir, "mcp_config.json");
  return { appData, mcpDir, mcpIndex, mcpCepSrc, cepExtDir, mcpCepDst, panelDst, cfgDir, cfgPath };
}

function checkMcpQuick() {
  const p = getMcpPaths();
  const packageInstalled = fs.existsSync(p.mcpIndex);
  const cepBridgeInstalled = fs.existsSync(p.mcpCepDst) && fs.readdirSync(p.mcpCepDst).length > 0;
  let configRegistered = false;
  try {
    if (fs.existsSync(p.cfgPath)) {
      const parsed = JSON.parse(fs.readFileSync(p.cfgPath, "utf8"));
      const entry = parsed && parsed.mcpServers && parsed.mcpServers["premiere-pro"];
      if (entry && entry.command && Array.isArray(entry.args) && entry.args.length > 0) {
        configRegistered = fs.existsSync(String(entry.args[0]));
      }
    }
  } catch (_) {}
  return {
    installed: packageInstalled && cepBridgeInstalled && configRegistered,
    packageInstalled,
    cepBridgeInstalled,
    configRegistered,
    mcpIndex: p.mcpIndex,
    mcpCepDst: p.mcpCepDst,
    cfgPath: p.cfgPath,
  };
}

function whereCommand(cmd) {
  try {
    const tool = process.platform === "win32" ? "where.exe" : "which";
    const out = execFileSync(tool, [cmd], {
      encoding: "utf8",
      timeout: 3500,
      windowsHide: true,
      stdio: ["ignore", "pipe", "ignore"],
    });
    const first = String(out || "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean)[0] || "";
    return first;
  } catch (_) {
    return "";
  }
}

function checkSystemPrerequisites(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _systemCheckCache.data && now - _systemCheckCache.ts < SYSTEM_CHECK_TTL_MS) {
    return _systemCheckCache.data;
  }

  const p = getMcpPaths();
  const mcp = checkMcpQuick();
  const ffmpegPath = whereCommand("ffmpeg");
  const pythonPath = whereCommand("python");
  let pythonVersion = "";
  let hasNumpy = false;
  let hasFasterWhisper = false;
  if (pythonPath) {
    try {
      const out = execFileSync(
        pythonPath,
        [
          "-c",
          "import sys, importlib.util; print(f'{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}'); print(int(bool(importlib.util.find_spec('numpy'))), int(bool(importlib.util.find_spec('faster_whisper'))))",
        ],
        { encoding: "utf8", timeout: 5000, windowsHide: true, stdio: ["ignore", "pipe", "ignore"] }
      );
      const lines = String(out || "").trim().split(/\r?\n/);
      pythonVersion = (lines[0] || "").trim();
      const flags = (lines[1] || "").trim().split(/\s+/);
      hasNumpy = flags[0] === "1";
      hasFasterWhisper = flags[1] === "1";
    } catch (_) {}
  }

  const cepPanelInstalled = fs.existsSync(path.join(p.panelDst, "index.html"));
  const agyBin = findAgyBinary();
  const hasAgyBinary = Boolean(agyBin && agyBin !== "agy" && fs.existsSync(agyBin));

  const missing = [];
  if (!ffmpegPath) missing.push("ffmpeg");
  if (!pythonPath) missing.push("python");
  else if (!hasNumpy || !hasFasterWhisper) missing.push("python_packages");
  if (!mcp.packageInstalled) missing.push("mcp_package");
  if (!mcp.cepBridgeInstalled) missing.push("mcp_cep");
  if (!mcp.configRegistered) missing.push("mcp_config");
  if (!cepPanelInstalled) missing.push("cep_panel");
  if (!hasAgyBinary) missing.push("agy");

  const data = {
    ok: true,
    checkedAt: new Date().toISOString(),
    repairInProgress: _systemRepairInProgress,
    readyForFree: Boolean(ffmpegPath && pythonPath && hasNumpy),
    readyForMcp: Boolean(mcp.installed),
    readyForPro: Boolean(mcp.installed && hasAgyBinary),
    missing,
    items: {
      node: { installed: true, version: process.version, path: process.execPath },
      ffmpeg: { installed: Boolean(ffmpegPath), path: ffmpegPath },
      python: {
        installed: Boolean(pythonPath),
        version: pythonVersion,
        path: pythonPath,
        numpy: hasNumpy,
        fasterWhisper: hasFasterWhisper,
      },
      mcp,
      cepPanel: { installed: cepPanelInstalled, path: p.panelDst },
      agy: { installed: hasAgyBinary, path: agyBin || "" },
    },
  };

  _systemCheckCache = { ts: now, data };
  return data;
}

function runShellCommand(command, timeoutMs = 240000) {
  return new Promise((resolve) => {
    const child = spawn(command, {
      shell: true,
      windowsHide: true,
      env: process.env,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      try { child.kill("SIGTERM"); } catch (_) {}
      resolve({ ok: false, code: -1, stdout, stderr: stderr + "\nTimed out" });
    }, timeoutMs);
    child.stdout.on("data", (d) => { stdout += d.toString("utf8"); });
    child.stderr.on("data", (d) => { stderr += d.toString("utf8"); });
    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ ok: false, code: -1, stdout, stderr: String(err.message || err) });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr });
    });
  });
}

function writePremiereMcpConfig() {
  const p = getMcpPaths();
  if (!fs.existsSync(p.mcpIndex)) {
    throw new Error(`ไม่พบไฟล์ premiere-pro-mcp ที่ ${p.mcpIndex}`);
  }
  if (!fs.existsSync(p.cfgDir)) fs.mkdirSync(p.cfgDir, { recursive: true });
  let obj = { mcpServers: {} };
  if (fs.existsSync(p.cfgPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(p.cfgPath, "utf8"));
      if (parsed && typeof parsed === "object") obj = parsed;
    } catch (_) {}
  }
  if (!obj.mcpServers || typeof obj.mcpServers !== "object") obj.mcpServers = {};
  obj.mcpServers["premiere-pro"] = {
    command: process.execPath,
    args: [p.mcpIndex],
  };
  fs.writeFileSync(p.cfgPath, JSON.stringify(obj, null, 2), "utf8");
  return p.cfgPath;
}

async function repairSystemPrerequisites(rawTargets) {
  if (_systemRepairInProgress) {
    return { ok: false, error: "กำลังติดตั้งส่วนประกอบอยู่อีกคำสั่งหนึ่ง กรุณารอสักครู่" };
  }
  _systemRepairInProgress = true;
  const actions = [];
  const logs = [];
  let needsRestartPremiere = false;

  try {
    const before = checkSystemPrerequisites(true);
    const reqList = Array.isArray(rawTargets) && rawTargets.length > 0 ? rawTargets : ["mcp"];
    const wantsAll = reqList.includes("all");
    const targetSet = new Set(
      wantsAll ? ["ffmpeg", "python", "python_packages", "mcp", "cep_panel"] : reqList
    );

    const p = getMcpPaths();

    if (targetSet.has("ffmpeg") && !before.items.ffmpeg.installed) {
      actions.push("install_ffmpeg");
      const r = await runShellCommand(
        "winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements",
        300000
      );
      logs.push({ step: "ffmpeg", ok: r.ok, code: r.code, tail: (r.stdout + "\n" + r.stderr).slice(-400) });
    }

    if (targetSet.has("python") && !before.items.python.installed) {
      actions.push("install_python");
      const r = await runShellCommand(
        "winget install -e --id Python.Python.3.11 --accept-package-agreements --accept-source-agreements",
        300000
      );
      logs.push({ step: "python", ok: r.ok, code: r.code, tail: (r.stdout + "\n" + r.stderr).slice(-400) });
    }

    if (targetSet.has("python_packages")) {
      const pyBin = whereCommand("python");
      if (pyBin && (!before.items.python.numpy || !before.items.python.fasterWhisper)) {
        actions.push("install_python_packages");
        const r = await runShellCommand(`"${pyBin}" -m pip install --upgrade numpy faster-whisper`, 300000);
        logs.push({ step: "python_packages", ok: r.ok, code: r.code, tail: (r.stdout + "\n" + r.stderr).slice(-400) });
      }
    }

    if (targetSet.has("mcp") || targetSet.has("mcp_package") || targetSet.has("mcp_cep") || targetSet.has("mcp_config")) {
      if (!fs.existsSync(p.mcpIndex)) {
        actions.push("install_mcp_package");
        const r = await runShellCommand("npm install -g premiere-pro-mcp", 240000);
        logs.push({ step: "mcp_package", ok: r.ok, code: r.code, tail: (r.stdout + "\n" + r.stderr).slice(-400) });
      }

      if (fs.existsSync(p.mcpIndex)) {
        const cepMissing = !fs.existsSync(p.mcpCepDst) || fs.readdirSync(p.mcpCepDst).length === 0;
        if (cepMissing) {
          actions.push("install_mcp_cep");
          await runShellCommand(`"${process.execPath}" "${p.mcpIndex}" --install-cep`, 60000);
          if ((!fs.existsSync(p.mcpCepDst) || fs.readdirSync(p.mcpCepDst).length === 0) && fs.existsSync(p.mcpCepSrc)) {
            fs.mkdirSync(p.mcpCepDst, { recursive: true });
            fs.cpSync(p.mcpCepSrc, p.mcpCepDst, { recursive: true, force: true });
          }
          needsRestartPremiere = true;
          logs.push({ step: "mcp_cep", ok: fs.existsSync(p.mcpCepDst), path: p.mcpCepDst });
        }

        actions.push("write_mcp_config");
        const cfgWritten = writePremiereMcpConfig();
        logs.push({ step: "mcp_config", ok: true, path: cfgWritten });
      }
    }

    if (targetSet.has("cep_panel") && !before.items.cepPanel.installed && fs.existsSync(PANEL_DIR)) {
      actions.push("deploy_cep_panel");
      fs.mkdirSync(p.panelDst, { recursive: true });
      fs.cpSync(PANEL_DIR, p.panelDst, { recursive: true, force: true });
      needsRestartPremiere = true;
      logs.push({ step: "cep_panel", ok: true, path: p.panelDst });
    }

    const after = checkSystemPrerequisites(true);
    return {
      ok: true,
      actions,
      logs,
      needsRestartPremiere,
      status: after,
    };
  } catch (err) {
    return { ok: false, error: String(err.message || err), actions, logs };
  } finally {
    _systemRepairInProgress = false;
  }
}

function loadSrtCacheIndex() {
  try {
    if (fs.existsSync(SRT_CACHE_INDEX)) {
      const parsed = JSON.parse(fs.readFileSync(SRT_CACHE_INDEX, "utf8"));
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (_) {}
  return {};
}

function saveSrtCacheIndex(idx) {
  if (!fs.existsSync(SRT_CACHE_DIR)) fs.mkdirSync(SRT_CACHE_DIR, { recursive: true });
  fs.writeFileSync(SRT_CACHE_INDEX, JSON.stringify(idx, null, 2), "utf8");
}

function getCachedSrtEntry(timelineKey) {
  const k = String(timelineKey || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!k) return null;
  const idx = loadSrtCacheIndex();
  const entry = idx[k];
  if (!entry) return null;
  const hasPrimary = Boolean(entry.srtPath && fs.existsSync(entry.srtPath));
  const hasBackup = Boolean(entry.cacheSrtPath && fs.existsSync(entry.cacheSrtPath));
  if (!hasPrimary && !hasBackup) return null;
  return entry;
}

function putCachedSrtEntry(timelineKey, meta) {
  const k = String(timelineKey || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!k || !meta || !meta.srtPath || !fs.existsSync(meta.srtPath)) return null;
  if (!fs.existsSync(SRT_CACHE_DIR)) fs.mkdirSync(SRT_CACHE_DIR, { recursive: true });
  const cacheSrtPath = path.join(SRT_CACHE_DIR, `${k}.srt`);
  try {
    if (path.resolve(meta.srtPath) !== path.resolve(cacheSrtPath)) {
      fs.copyFileSync(meta.srtPath, cacheSrtPath);
    }
  } catch (_) {}
  const idx = loadSrtCacheIndex();
  idx[k] = {
    timelineKey: k,
    srtPath: meta.srtPath,
    cacheSrtPath: fs.existsSync(cacheSrtPath) ? cacheSrtPath : meta.srtPath,
    filename: path.basename(meta.srtPath),
    segmentCount: Number(meta.segmentCount || 0),
    model: String(meta.model || ""),
    audioSource: String(meta.audioSource || ""),
    isTimelineExact: Boolean(meta.isTimelineExact),
    updatedAt: new Date().toISOString(),
  };
  saveSrtCacheIndex(idx);
  return idx[k];
}

function collectGlossaryHintString() {
  const terms = [];
  const seen = new Set();
  const addTerm = (w) => {
    const s = String(w || "").trim();
    if (s && !seen.has(s.toLowerCase())) {
      seen.add(s.toLowerCase());
      terms.push(s);
    }
  };
  try {
    const g = loadGlossaryStore();
    for (const r of (g.rules || [])) {
      if (r && (r.right || r.to)) addTerm(r.right || r.to);
    }
  } catch (_) {}
  try {
    const pStore = loadPresetsStore();
    const active = (pStore.presets || []).find((p) => p.id === pStore.activePresetId);
    if (active && active.glossaryText) {
      for (const line of String(active.glossaryText).split(/\r?\n/)) {
        const parts = line.split(/->|=>|=/);
        addTerm(parts.length > 1 ? parts[1] : parts[0]);
      }
    }
  } catch (_) {}
  return terms.slice(0, 35).join(", ");
}

function loadConfigStore() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8"));
      if (parsed && typeof parsed === "object") {
        let gm = String(parsed.geminiModel || "gemini-3.5-flash-lite").trim();
        if (gm === "gemini-2.5-flash") gm = "gemini-3.5-flash-lite";
        return {
          geminiApiKey: String(parsed.geminiApiKey || "").trim(),
          geminiModel: gm,
        };
      }
    }
  } catch (_) {}
  return { geminiApiKey: "", geminiModel: "gemini-3.5-flash-lite" };
}

function saveConfigStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(store, null, 2), "utf8");
}

function loadGlossaryStore() {
  try {
    if (fs.existsSync(GLOSSARY_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(GLOSSARY_FILE, "utf8"));
      if (parsed && Array.isArray(parsed.rules)) {
        return { rules: parsed.rules };
      }
    }
  } catch (_) {}
  return { rules: [] };
}

function saveGlossaryStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(GLOSSARY_FILE, JSON.stringify(store, null, 2), "utf8");
}

function loadPresetsStore() {
  try {
    if (fs.existsSync(PRESETS_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(PRESETS_FILE, "utf8"));
      if (parsed && Array.isArray(parsed.presets)) {
        return { activePresetId: parsed.activePresetId || null, presets: parsed.presets };
      }
    }
  } catch (_) {}
  return { activePresetId: null, presets: [] };
}

function savePresetsStore(store) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(PRESETS_FILE, JSON.stringify(store, null, 2), "utf8");
}

function findAgyBinary() {
  if (process.env.AGY_BIN && fs.existsSync(process.env.AGY_BIN)) {
    return process.env.AGY_BIN;
  }
  const candidates = [
    path.join(process.env.LOCALAPPDATA || "", "agy", "bin", "agy.exe"),
    path.join(process.env.LOCALAPPDATA || "", "antigravity-cli", "agy.exe"),
    path.join(process.env.LOCALAPPDATA || "", "Programs", "antigravity-cli", "agy.exe"),
    path.join(process.env.USERPROFILE || "", ".local", "bin", "agy.exe"),
    path.join(process.env.USERPROFILE || "", ".antigravity", "bin", "agy.exe"),
  ];
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  try {
    const out = execFileSync("where.exe", ["agy"], { encoding: "utf8" }).trim();
    const first = out.split(/\r?\n/)[0];
    if (first && fs.existsSync(first)) return first;
  } catch (_) {}
  return "agy";
}

// Persistent Agent Client Protocol (ACP) client: connects to agy + 453 Premiere MCP tools ONCE
class PersistentAcpClient {
  constructor() {
    this.proc = null;
    this.ready = false;
    this.sessionId = null;
    this.nextId = 1;
    this.pending = new Map();
    this.buf = "";
    this.activeStream = null; // { res, seenTools, t0 }
    this.startPromise = null;
    this.turnCountInSession = 0;
  }

  ensureStarted() {
    if (this.proc && this.ready && this.sessionId) {
      return Promise.resolve();
    }
    if (this.startPromise) return this.startPromise;

    this.startPromise = this._boot().finally(() => {
      this.startPromise = null;
    });
    return this.startPromise;
  }

  async _boot() {
    if (this.proc) {
      try { this.proc.kill(); } catch (_) {}
      this.proc = null;
    }
    this.ready = false;
    this.sessionId = null;
    this.buf = "";
    this.turnCountInSession = 0;

    const agyBin = findAgyBinary();
    const proc = spawn(agyBin, ["acp", "--dangerously-skip-permissions"], {
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.proc = proc;

    proc.stdout.setEncoding("utf8");
    proc.stdout.on("data", (chunk) => this._onStdout(chunk));

    proc.stderr.setEncoding("utf8");
    proc.stderr.on("data", () => {});

    proc.on("exit", () => {
      if (this.proc === proc) {
        this.proc = null;
        this.ready = false;
        this.sessionId = null;
      }
      for (const [, p] of this.pending) {
        p.reject(new Error("ACP process exited"));
      }
      this.pending.clear();
    });

    await this.rpc("initialize", { protocolVersion: 1, clientCapabilities: {} });
    await this.newSession();
    this.ready = true;
    console.log(`[ACP] Connected once (session=${this.sessionId})`);
  }

  rpc(method, params) {
    return new Promise((resolve, reject) => {
      if (!this.proc || !this.proc.stdin.writable) {
        reject(new Error("ACP process is not running"));
        return;
      }
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      const line = JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n";
      this.proc.stdin.write(line);
    });
  }

  notify(method, params) {
    if (this.proc && this.proc.stdin.writable) {
      this.proc.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n");
    }
  }

  async newSession() {
    const res = await this.rpc("session/new", {
      cwd: path.resolve(__dirname, ".."),
      mcpServers: [],
    });
    this.sessionId = res.sessionId;
    this.turnCountInSession = 0;
    return this.sessionId;
  }

  cancelActive() {
    if (this.sessionId) {
      this.notify("session/cancel", { sessionId: this.sessionId });
    }
  }

  _onStdout(chunk) {
    this.buf += chunk;
    const lines = this.buf.split(/\r?\n/);
    this.buf = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let msg;
      try {
        msg = JSON.parse(trimmed);
      } catch (_) {
        continue;
      }

      if (msg.id !== undefined && this.pending.has(msg.id)) {
        const p = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) {
          p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        } else {
          p.resolve(msg.result);
        }
        continue;
      }

      if (msg.method === "session/update" && this.activeStream) {
        this._handleUpdate(msg.params && msg.params.update);
      }
    }
  }

  _handleUpdate(u) {
    if (!u || !this.activeStream) return;
    const { res, seenTools } = this.activeStream;
    const kind = u.sessionUpdate || "";

    if (kind === "agent_message_chunk" && u.content && typeof u.content.text === "string") {
      sendSse(res, { type: "token", text: u.content.text });
    } else if (kind === "agent_thought_chunk") {
      sendSse(res, { type: "thought" });
    } else if (kind === "tool_call" || kind === "tool_call_update") {
      const label = u.title || u.toolName || u.name || (u.rawInput && u.rawInput.tool_name) || "Premiere Tool";
      const key = `${u.toolCallId || ""}:${label}`;
      if (!seenTools.has(key)) {
        seenTools.add(key);
        sendSse(res, { type: "tool", name: label });
      }
    }
  }

  async prompt(text, res, oneShot, metaInfo = {}) {
    await this.ensureStarted();
    if (oneShot && this.turnCountInSession > 0) {
      await this.newSession();
    }

    const t0 = Date.now();
    this.activeStream = { res, seenTools: new Set(), t0 };
    try {
      const result = await this.rpc("session/prompt", {
        sessionId: this.sessionId,
        prompt: [{ type: "text", text }],
      });
      this.turnCountInSession++;
      const usage = (result && result.usage) || {};
      sendSse(res, {
        type: "usage",
        totalTokens: usage.totalTokens || 0,
        inputTokens: usage.inputTokens || 0,
        outputTokens: usage.outputTokens || 0,
        cacheReadTokens: usage.cachedReadTokens || 0,
        resolvedMode: metaInfo.resolvedMode || "fast",
        wasAuto: Boolean(metaInfo.wasAuto),
        durationSeconds: Math.round(((Date.now() - t0) / 1000) * 10) / 10,
      });
    } finally {
      this.activeStream = null;
    }
  }
}

const acp = new PersistentAcpClient();

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, status, obj) {
  setCors(res);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(obj));
}

function sendSse(res, obj) {
  if (!res.writableEnded) {
    res.write(`data: ${JSON.stringify(obj)}\n\n`);
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error("Payload too large"));
      }
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

let currentLocalProgress = {
  running: false,
  action: "",
  percent: null,
  stage: "",
  startedAt: 0,
};

function runLocalMedia(args, extraEnv) {
  return new Promise((resolve) => {
    currentLocalProgress = {
      running: true,
      action: String(args[0] || ""),
      percent: 0,
      stage: "กำลังเริ่มประมวลผล...",
      startedAt: Date.now(),
    };

    const proc = spawn("python", ["-u", LOCAL_MEDIA_PY, ...args], {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      env: extraEnv ? { ...process.env, ...extraEnv } : process.env,
    });

    let stdout = "";
    let stderr = "";
    let stderrBuf = "";

    proc.stdout.setEncoding("utf8");
    proc.stdout.on("data", (chunk) => {
      stdout += chunk;
    });

    proc.stderr.setEncoding("utf8");
    proc.stderr.on("data", (chunk) => {
      stderr += chunk;
      stderrBuf += chunk;
      const lines = stderrBuf.split(/\r?\n/);
      stderrBuf = lines.pop() || "";
      for (const line of lines) {
        if (line.startsWith("@@PROGRESS@@")) {
          try {
            const p = JSON.parse(line.slice("@@PROGRESS@@".length));
            currentLocalProgress.percent = p.percent;
            if (p.stage) currentLocalProgress.stage = p.stage;
          } catch (_) {}
        }
      }
    });

    proc.on("error", (err) => {
      currentLocalProgress.running = false;
      resolve({ ok: false, error: err.message || "Python spawn error" });
    });

    proc.on("close", (code) => {
      currentLocalProgress.running = false;
      if (code !== 0 && !stdout.trim()) {
        const cleanErr = stderr
          .split(/\r?\n/)
          .filter((l) => !l.startsWith("@@PROGRESS@@"))
          .join("\n")
          .trim();
        resolve({ ok: false, error: cleanErr || `Python exited with code ${code}` });
        return;
      }
      try {
        const lines = String(stdout || "").trim().split(/\r?\n/);
        resolve(JSON.parse(lines[lines.length - 1]));
      } catch (e) {
        resolve({ ok: false, error: `Parse error: ${stdout || stderr}` });
      }
    });
  });
}

function serveStatic(req, res) {
  const urlPath = (req.url || "/").split("?")[0];
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const fullPath = path.resolve(PANEL_DIR, rel);
  if (!fullPath.startsWith(PANEL_DIR) || !fs.existsSync(fullPath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
  }[ext] || "application/octet-stream";

  res.writeHead(200, { "Content-Type": mime });
  fs.createReadStream(fullPath).pipe(res);
}

function classifyPromptMode(userMsg) {
  const t = String(userMsg || "").trim().toLowerCase();
  const lines = t.split(/\r?\n/).filter(Boolean).length;
  const smartRe = /(วางแผน|วิเคราะห์|ออกแบบ|เปรียบเทียบ|สรุปทั้งคลิป|chapter|shorts|tiktok|reels|คัดคลิปสั้น|คลิปสั้น|ไฮไลต์|highlight|ทีละขั้น|audit|refactor|workflow|ทั้งโปรเจกต์|สคริปต์|script|แก้ปัญหา|ซับซ้อน|ช่วยคิด|แนะนำโครงสร้าง)/i;
  if (t.length >= 140 || lines >= 3 || smartRe.test(t)) {
    return "smart";
  }
  const balancedRe = /(จัด\s*bin|ไม่ได้ใช้|offline|เช็กโปรเจกต์|โครงสร้าง|หลายคลิป|ทั้งหมด|ทุกคลิป|transition|เอฟเฟกต์|effect|keyframe|คีย์เฟรม|color|สี|เกรดสี|export|เรนเดอร์)/i;
  if (t.length >= 65 || balancedRe.test(t)) {
    return "balanced";
  }
  return "fast";
}

function getModeDirective(mode, full) {
  if (mode === "fast") {
    return full
      ? "[Fast Mode — Strict Token Economy: You are inside Adobe Premiere Pro. Aim for 0–2 tool calls maximum. NEVER call verify_premiere_connection, get_capabilities, get_full_project_overview, or get_timeline_summary unless strictly required or a previous call failed. Use Premiere Context directly when sufficient. Skip redundant post-edit readback for simple single edits. Reply briefly in Thai.]"
      : "[Mode: Fast — 0–2 tool calls max, skip redundant checks, reply briefly in Thai.]";
  }
  if (mode === "balanced") {
    return full
      ? "[Balanced Mode: You are inside Adobe Premiere Pro. Prefer targeted MCP tools, avoid broad project audits unless needed, and reply concisely in Thai.]"
      : "[Mode: Balanced — targeted tools, concise Thai reply.]";
  }
  return full
    ? "[Smart Mode: You are inside Adobe Premiere Pro. Plan carefully, inspect relevant context, verify important edits, and reply clearly in Thai.]"
    : "[Mode: Smart — plan carefully and verify important edits, clear Thai reply.]";
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    setCors(res);
    res.writeHead(204);
    res.end();
    return;
  }

  const urlPath = (req.url || "/").split("?")[0];

  if (req.method === "GET" && urlPath === "/health") {
    const agyBin = findAgyBinary();
    const hasAgyBinary = Boolean(agyBin && agyBin !== "agy" && fs.existsSync(agyBin));
    const mcp = checkMcpQuick();
    const localVer = readLocalVersionInfo();
    sendJson(res, 200, {
      ok: true,
      version: localVer.version,
      ready: acp.ready,
      hasAgyBinary,
      agyAvailable: Boolean(acp.ready || hasAgyBinary),
      mcpReady: mcp.installed,
      mcp,
      mode: "acp-persistent",
      sessionId: acp.sessionId,
      agyBin,
    });
    return;
  }

  if (req.method === "GET" && urlPath === "/system/update/check") {
    try {
      const qs = new URLSearchParams((req.url || "").split("?")[1] || "");
      const forceRefresh = qs.get("refresh") === "1" || qs.get("refresh") === "true";
      const result = await checkForAppUpdate(forceRefresh);
      sendJson(res, 200, result);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: String(err.message || err) });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/system/update/apply") {
    try {
      const result = triggerSelfUpdate();
      sendJson(res, result.ok ? 200 : 409, result);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: String(err.message || err) });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/system/check") {
    try {
      const qs = new URLSearchParams((req.url || "").split("?")[1] || "");
      const forceRefresh = qs.get("refresh") === "1" || qs.get("refresh") === "true";
      const status = checkSystemPrerequisites(forceRefresh);
      sendJson(res, 200, status);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: String(err.message || err) });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/system/repair") {
    try {
      const raw = await readBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const targets = Array.isArray(body.targets) ? body.targets : ["mcp"];
      const result = await repairSystemPrerequisites(targets);
      sendJson(res, result.ok ? 200 : 409, result);
    } catch (err) {
      sendJson(res, 500, { ok: false, error: String(err.message || err) });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/glossary") {
    const store = loadGlossaryStore();
    sendJson(res, 200, { ok: true, rules: store.rules });
    return;
  }

  if (req.method === "POST" && urlPath === "/glossary/save") {
    try {
      const body = JSON.parse(await readBody(req));
      const rawRules = Array.isArray(body.rules) ? body.rules : [];
      const rules = rawRules
        .map((r) => ({
          wrong: String(r.wrong || "").trim(),
          right: String(r.right || "").trim(),
        }))
        .filter((r) => r.wrong && r.right && r.wrong !== r.right);
      saveGlossaryStore({ rules });
      sendJson(res, 200, { ok: true, count: rules.length, rules });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/save_srt") {
    try {
      const body = JSON.parse(await readBody(req));
      const content = String(body.content || "");
      if (!content.trim()) {
        sendJson(res, 400, { ok: false, error: "เนื้อหา .srt ว่างเปล่า" });
        return;
      }
      const sourcePath = String(body.sourcePath || "").trim();
      const baseName = String(body.filename || "subtitles.srt").replace(/[\\/:*?"<>|]/g, "_");
      let outPath = "";
      if (sourcePath && fs.existsSync(path.dirname(sourcePath))) {
        const parsed = path.parse(sourcePath);
        const cleanStem = parsed.name.replace(/_fixed$/i, "");
        outPath = path.join(parsed.dir, `${cleanStem}_fixed.srt`);
      } else {
        const fixedDir = path.join(DATA_DIR, "fixed_subtitles");
        if (!fs.existsSync(fixedDir)) fs.mkdirSync(fixedDir, { recursive: true });
        const cleanStem = path.parse(baseName).name.replace(/_fixed$/i, "");
        outPath = path.join(fixedDir, `${cleanStem}_fixed.srt`);
      }
      fs.writeFileSync(outPath, content, "utf8");
      sendJson(res, 200, { ok: true, srtPath: outPath, filename: path.basename(outPath) });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/config/gemini") {
    const cfg = loadConfigStore();
    const hasKey = Boolean(cfg.geminiApiKey || (process.env.GEMINI_API_KEY || "").trim());
    sendJson(res, 200, { ok: true, hasGeminiKey: hasKey, geminiModel: cfg.geminiModel || "gemini-3.5-flash-lite" });
    return;
  }

  if (req.method === "POST" && urlPath === "/config/gemini") {
    try {
      const body = JSON.parse(await readBody(req));
      const cfg = loadConfigStore();
      if (typeof body.geminiApiKey === "string") {
        cfg.geminiApiKey = body.geminiApiKey.trim();
      }
      if (typeof body.geminiModel === "string" && body.geminiModel.trim()) {
        cfg.geminiModel = body.geminiModel.trim();
      }
      saveConfigStore(cfg);
      sendJson(res, 200, { ok: true, hasGeminiKey: Boolean(cfg.geminiApiKey), geminiModel: cfg.geminiModel });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/presets") {
    const store = loadPresetsStore();
    sendJson(res, 200, { ok: true, activePresetId: store.activePresetId, presets: store.presets });
    return;
  }

  if (req.method === "POST" && urlPath === "/presets/save") {
    try {
      const body = JSON.parse(await readBody(req));
      const name = String(body.name || "").trim();
      if (!name) {
        sendJson(res, 400, { ok: false, error: "กรุณาระบุชื่อ Preset" });
        return;
      }
      const store = loadPresetsStore();
      const id = String(body.id || "").trim() || `preset_${Date.now()}`;
      const preset = {
        id,
        name,
        width: Number(body.width || 0),
        height: Number(body.height || 0),
        bins: Array.isArray(body.bins) ? body.bins.map((b) => String(b).trim()).filter(Boolean) : [],
        assetPaths: Array.isArray(body.assetPaths) ? body.assetPaths.map((p) => String(p).trim()).filter(Boolean) : [],
        splitMode: body.splitMode || "minutes",
        splitValue: Number(body.splitValue || 15),
        pipelineOpts: body.pipelineOpts && typeof body.pipelineOpts === "object" ? body.pipelineOpts : null,
        styleNotes: String(body.styleNotes || "").trim(),
        glossaryText: String(body.glossaryText || "").trim(),
        updatedAt: new Date().toISOString(),
      };
      const idx = store.presets.findIndex((p) => p.id === id || p.name.toLowerCase() === name.toLowerCase());
      if (idx >= 0) {
        preset.id = store.presets[idx].id;
        store.presets[idx] = preset;
      } else {
        store.presets.push(preset);
      }
      if (body.setActive) {
        store.activePresetId = preset.id;
      }
      savePresetsStore(store);
      sendJson(res, 200, { ok: true, preset, activePresetId: store.activePresetId, presets: store.presets });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/presets/delete") {
    try {
      const body = JSON.parse(await readBody(req));
      const id = String(body.id || "").trim();
      const store = loadPresetsStore();
      store.presets = store.presets.filter((p) => p.id !== id);
      if (store.activePresetId === id) store.activePresetId = null;
      savePresetsStore(store);
      sendJson(res, 200, { ok: true, activePresetId: store.activePresetId, presets: store.presets });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/presets/active") {
    try {
      const body = JSON.parse(await readBody(req));
      const store = loadPresetsStore();
      const id = body.id ? String(body.id) : null;
      store.activePresetId = id && store.presets.some((p) => p.id === id) ? id : null;
      savePresetsStore(store);
      sendJson(res, 200, { ok: true, activePresetId: store.activePresetId });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/local/progress") {
    const elapsedSec = currentLocalProgress.startedAt
      ? Math.round(((Date.now() - currentLocalProgress.startedAt) / 1000) * 10) / 10
      : 0;
    sendJson(res, 200, {
      ok: true,
      running: currentLocalProgress.running,
      action: currentLocalProgress.action,
      percent: currentLocalProgress.percent,
      stage: currentLocalProgress.stage,
      elapsedSec,
    });
    return;
  }

  if (req.method === "POST" && urlPath === "/local/find_sibling_srt") {
    try {
      const body = JSON.parse(await readBody(req));
      const mp = String(body.mediaPath || "").trim();
      if (!mp) {
        sendJson(res, 200, { ok: false });
        return;
      }
      const p = path.parse(mp);
      const candidates = [
        path.join(p.dir, `${p.name}_fixed.srt`),
        path.join(p.dir, `${p.name}.srt`),
        path.join(p.dir, `${p.name}_auto.srt`),
      ];
      for (const c of candidates) {
        if (fs.existsSync(c)) {
          const text = fs.readFileSync(c, "utf8");
          sendJson(res, 200, { ok: true, srtPath: c, filename: path.basename(c), text });
          return;
        }
      }
      sendJson(res, 200, { ok: false });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/read_text") {
    try {
      const body = JSON.parse(await readBody(req));
      const p = String(body.filePath || "");
      if (!p || !/\.(srt|vtt|txt)$/i.test(p) || !fs.existsSync(p)) {
        sendJson(res, 404, { ok: false, error: "ไม่พบไฟล์ซับ (.srt/.vtt/.txt)" });
        return;
      }
      const text = fs.readFileSync(p, "utf8");
      sendJson(res, 200, { ok: true, filename: path.basename(p), text });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/beats") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "beats",
        String(body.mediaPath || ""),
        String(body.sensitivity ?? "1.35"),
        String(body.minGapSec ?? "0.28"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/audio_peaks") {
    let tmpFile = null;
    try {
      const body = JSON.parse(await readBody(req));
      const clips = Array.isArray(body.clips) ? body.clips : [];
      if (!clips.length) {
        sendJson(res, 400, { ok: false, error: "ไม่มีคลิปเสียงให้ตรวจ" });
        return;
      }
      tmpFile = path.join(os.tmpdir(), `agy_peaks_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.json`);
      fs.writeFileSync(tmpFile, JSON.stringify({ clips, targetDb: Number(body.targetDb ?? -6) }), "utf8");
      const result = await runLocalMedia(["audio_peaks", tmpFile]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    } finally {
      if (tmpFile) {
        try { fs.unlinkSync(tmpFile); } catch (_) {}
      }
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/split_plan") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "split_plan",
        String(body.mediaPath || ""),
        String(body.mode || "minutes"),
        String(body.value ?? "15"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/silence") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "silence",
        String(body.mediaPath || ""),
        String(body.noiseDb || "auto"),
        String(body.minDur || "0.5"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/jumpcut") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "jumpcut",
        String(body.mediaPath || ""),
        String(body.noiseDb || "auto"),
        String(body.minDur || "0.5"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/srt") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "srt",
        String(body.mediaPath || ""),
        String(body.language || "th"),
        String(body.modelSize || "s2p2/Pathumma-whisper-th-large-v3-ct2"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "GET" && urlPath === "/local/srt_cache") {
    try {
      const qs = new URLSearchParams((req.url || "").split("?")[1] || "");
      const key = String(qs.get("key") || "").trim();
      const entry = getCachedSrtEntry(key);
      if (!entry) {
        sendJson(res, 200, { ok: true, hit: false });
        return;
      }
      const readPath = entry.srtPath && fs.existsSync(entry.srtPath) ? entry.srtPath : entry.cacheSrtPath;
      const text = readPath && fs.existsSync(readPath) ? fs.readFileSync(readPath, "utf8") : "";
      sendJson(res, 200, {
        ok: true,
        hit: Boolean(text.trim()),
        srtPath: readPath,
        filename: entry.filename,
        segmentCount: entry.segmentCount,
        model: entry.model,
        audioSource: entry.audioSource,
        isTimelineExact: entry.isTimelineExact,
        updatedAt: entry.updatedAt,
        text,
      });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/srt_cache/put") {
    try {
      const body = JSON.parse(await readBody(req));
      const timelineKey = String(body.timelineKey || "").replace(/[^a-zA-Z0-9_-]/g, "");
      const content = String(body.content || "");
      if (!timelineKey || !content.trim()) {
        sendJson(res, 400, { ok: false, error: "ต้องระบุ timelineKey และ content" });
        return;
      }
      if (!fs.existsSync(SRT_CACHE_DIR)) fs.mkdirSync(SRT_CACHE_DIR, { recursive: true });
      const outPath = path.join(SRT_CACHE_DIR, `${timelineKey}.srt`);
      fs.writeFileSync(outPath, content, "utf8");
      const entry = putCachedSrtEntry(timelineKey, {
        srtPath: body.srtPath && fs.existsSync(body.srtPath) ? body.srtPath : outPath,
        segmentCount: Number(body.segmentCount || 0),
        model: String(body.model || "Master SRT (Auto-Synced)"),
        audioSource: String(body.audioSource || "Master SRT Cache (Auto-Synced)"),
        isTimelineExact: true,
      });
      // Also keep cacheSrtPath as primary if no external srtPath was given
      if (entry && (!body.srtPath || !fs.existsSync(body.srtPath))) {
        const idx = loadSrtCacheIndex();
        if (idx[timelineKey]) {
          idx[timelineKey].srtPath = outPath;
          saveSrtCacheIndex(idx);
        }
      }
      sendJson(res, 200, { ok: true, timelineKey, srtPath: outPath });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/gemini_srt") {
    let tmpTlFile = "";
    try {
      const body = JSON.parse(await readBody(req));
      const timelineKey = String(body.timelineKey || "").trim();
      const forceRefresh = Boolean(body.forceRefresh);
      const maxSecNum = Number(body.maxSec || 0);

      // Master Transcript Cache hit (only for full-clip requests unless forceRefresh=true)
      if (timelineKey && !forceRefresh && maxSecNum <= 0) {
        const cached = getCachedSrtEntry(timelineKey);
        if (cached) {
          const readPath = cached.srtPath && fs.existsSync(cached.srtPath) ? cached.srtPath : cached.cacheSrtPath;
          sendJson(res, 200, {
            ok: true,
            fromCache: true,
            srtPath: readPath,
            filename: cached.filename,
            segments: cached.segmentCount,
            segmentCount: cached.segmentCount,
            model: cached.model || "gemini-3.5-flash-lite",
            audioSource: cached.audioSource || "Master SRT Cache",
            isTimelineExact: cached.isTimelineExact !== false,
            totalTokens: 0,
            savedAudioSec: 0,
            isPartialTest: false,
            language: "th",
          });
          return;
        }
      }

      const cfg = loadConfigStore();
      const apiKey = String(body.apiKey || "").trim() || cfg.geminiApiKey || String(process.env.GEMINI_API_KEY || "").trim();
      if (body.apiKey && String(body.apiKey).trim() && String(body.apiKey).trim() !== cfg.geminiApiKey) {
        cfg.geminiApiKey = String(body.apiKey).trim();
        saveConfigStore(cfg);
      }
      if (!apiKey) {
        sendJson(res, 400, { ok: false, error: "ยังไม่ได้ใส่ Gemini API Key — กรุณาใส่ Key ฟรีจาก Google AI Studio ในหน้าต่างทำซับ SRT ก่อนครับ" });
        return;
      }
      const modelName = String(body.model || cfg.geminiModel || "gemini-3.5-flash-lite").trim();
      const useClean = body.useStudioClean === false ? "0" : "1";
      const maxSec = String(maxSecNum);
      const startSec = String(Number(body.startSec || 0));
      const speedFactor = String(Number(body.speedFactor || 1.0));
      if (Array.isArray(body.timelineClips) && body.timelineClips.length > 0) {
        tmpTlFile = path.join(os.tmpdir(), `agy_tl_srt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.json`);
        fs.writeFileSync(tmpTlFile, JSON.stringify({ clips: body.timelineClips }), "utf8");
      }
      const glossaryHint = collectGlossaryHintString();
      const result = await runLocalMedia(
        ["gemini_srt", String(body.mediaPath || ""), modelName, useClean, maxSec, startSec, speedFactor, tmpTlFile],
        { GEMINI_API_KEY: apiKey, GEMINI_GLOSSARY_HINT: glossaryHint }
      );
      if (result && result.ok && timelineKey && maxSecNum <= 0) {
        putCachedSrtEntry(timelineKey, result);
      }
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    } finally {
      if (tmpTlFile) {
        try { fs.unlinkSync(tmpTlFile); } catch (_) {}
      }
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/fillers") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "fillers",
        String(body.mediaPath || ""),
        String(body.language || "th"),
        String(body.modelSize || "large-v3-turbo"),
        String(body.fillerWords || ""),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/clean_audio") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "clean_audio",
        String(body.mediaPath || ""),
        String(body.strength || "medium"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/local/vad_nonspeech") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "vad_nonspeech",
        String(body.mediaPath || ""),
        String(body.threshold ?? "0.5"),
        String(body.minSilenceMs ?? "500"),
      ]);
      sendJson(res, 200, result);
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/reset") {
    try {
      acp.cancelActive();
      if (acp.ready) {
        await acp.newSession();
      }
      sendJson(res, 200, { ok: true, reset: true, sessionId: acp.sessionId });
    } catch (e) {
      sendJson(res, 500, { ok: false, error: e.message });
    }
    return;
  }

  if (req.method === "POST" && urlPath === "/chat") {
    let body;
    try {
      body = JSON.parse(await readBody(req));
    } catch (e) {
      sendJson(res, 400, { ok: false, error: "Invalid JSON" });
      return;
    }

    const userMsg = String(body.message || "").trim();
    if (!userMsg) {
      sendJson(res, 400, { ok: false, error: "Empty message" });
      return;
    }

    const oneShot = Boolean(body.oneShot);
    const requestedMode = String(body.speedMode || "auto");
    const wasAuto = requestedMode === "auto";
    const resolvedMode = wasAuto ? classifyPromptMode(userMsg) : requestedMode;
    const isFreshTurn = oneShot || acp.turnCountInSession === 0;
    const parts = [];
    if (isFreshTurn || wasAuto) {
      parts.push(getModeDirective(resolvedMode, isFreshTurn));
    }
    if (body.premiereContext && body.premiereContext.ok) {
      const c = body.premiereContext;
      const sel = Array.isArray(c.selectedClips) && c.selectedClips.length ? c.selectedClips.join(", ") : "none";
      parts.push(
        `[Premiere Context: project="${c.projectName || ""}", sequence="${c.activeSequence || "none"}", playhead=${c.playheadSeconds ?? "?"}s, V-tracks=${c.videoTracks ?? "?"} (${c.videoClips ?? "?"} clips), A-tracks=${c.audioTracks ?? "?"} (${c.audioClips ?? "?"} clips), selected=[${sel}]]`
      );
    }
    // Inject compact Reference Memory from active Project Preset (if any)
    try {
      const store = loadPresetsStore();
      const activeP = store.activePresetId
        ? store.presets.find((p) => p.id === store.activePresetId)
        : null;
      if (activeP && (activeP.styleNotes || activeP.glossaryText)) {
        const refBits = [`[Project Reference Preset "${activeP.name}"`];
        if (activeP.styleNotes) refBits.push(`style/history="${activeP.styleNotes.slice(0, 450)}"`);
        if (activeP.glossaryText) refBits.push(`glossary="${activeP.glossaryText.slice(0, 250)}"`);
        parts.push(refBits.join(" | ") + "]");
      }
    } catch (_) {}
    parts.push(userMsg);
    const prompt = parts.join("\n");

    setCors(res);
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });

    req.on("close", () => {
      if (!res.writableEnded) {
        acp.cancelActive();
      }
    });

    try {
      await acp.prompt(prompt, res, oneShot, { resolvedMode, wasAuto });
    } catch (err) {
      sendSse(res, { type: "error", message: err.message || "ACP error" });
    } finally {
      if (!res.writableEnded) {
        res.write("data: [DONE]\n\n");
        res.end();
      }
    }
    return;
  }

  if (req.method === "GET") {
    serveStatic(req, res);
    return;
  }

  sendJson(res, 404, { ok: false, error: "Not found" });
});

server.listen(PORT, HOST, () => {
  console.log(`[Premiere Agent Chat Bridge] Running at http://${HOST}:${PORT} (ACP persistent mode)`);
  console.log(`[Premiere Agent Chat Bridge] agy binary: ${findAgyBinary()}`);
  // Warm up ACP + 453 Premiere MCP tools immediately on startup!
  acp.ensureStarted().catch((err) => {
    console.error("[ACP] Warmup error:", err.message);
  });
});
