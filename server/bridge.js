const http = require("http");
const fs = require("fs");
const path = require("path");
const { spawn, execFile, execFileSync } = require("child_process");

const PORT = Number(process.env.PORT || 47821);
const HOST = "127.0.0.1";
const PANEL_DIR = path.resolve(__dirname, "..", "cep-panel");
const LOCAL_MEDIA_PY = path.resolve(__dirname, "local_media.py");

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

function runLocalMedia(args) {
  return new Promise((resolve) => {
    execFile("python", [LOCAL_MEDIA_PY, ...args], { maxBuffer: 8 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err && !stdout) {
        resolve({ ok: false, error: (stderr || err.message || "Python error").trim() });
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
    sendJson(res, 200, {
      ok: true,
      ready: acp.ready,
      mode: "acp-persistent",
      sessionId: acp.sessionId,
      agyBin: findAgyBinary(),
    });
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

  if (req.method === "POST" && urlPath === "/local/fillers") {
    try {
      const body = JSON.parse(await readBody(req));
      const result = await runLocalMedia([
        "fillers",
        String(body.mediaPath || ""),
        String(body.language || "th"),
        String(body.modelSize || "large-v3-turbo"),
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
