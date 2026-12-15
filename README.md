# Antigravity Agent Chat — Premiere Pro Panel

หน้าต่างแชท **Antigravity AI Agent** แบบฝังเป็น Panel ข้างใน **Adobe Premiere Pro (2025 / 2026 / 2027)** เชื่อมต่อผ่าน Antigravity CLI (`agy`) โดยใช้บัญชี Google Antigravity เดิมของคุณ และเรียกใช้ `premiere-pro` MCP ได้ทันที (ไม่เสียค่า API เพิ่ม) พร้อมชุดเครื่องมือ **0 Token** รันบนเครื่องด้วย **GPU (CUDA)**

## ฟีเจอร์หลัก
- **แถบปุ่ม 4 แท็บ (0 Token):** `✂️ ตัดต่อ` · `🔊 เสียง` · `💬 ซับ/AI` · `🗂️ โปรเจกต์`
- **🚀 Auto-Rough Cut (1-Click Pipeline • 0 Token):** ติ๊กเลือกรันต่อเนื่อง `ตัดเสียงแทรก (Silero VAD)` → `ตัดเอ่อ/อ่า` → `คลีนเสียง (DeNoise)` → `ใส่ Crossfade รอยต่อเสียง` → `ทำซับ SRT`
- **ทำซับภาษาไทยแม่นยำ (0 Token • GPU):** ใช้โมเดล **Pathumma Whisper Large-v3 (NECTEC)** + ท่อกรองเสียงพูดใน FFmpeg ก่อนถอดเสียง
- **0-Token Command Router + สั่งต่อเนื่องด้วย `แล้ว` / `+`:** รองรับ `9:16 / 16:9 / 1:1 / 4K / WxH`, `ซูม % / เต็มจอ / รีเซ็ตสเกล`, `เพิ่ม/ลดเสียง dB`, `ปิด/เปิดเสียง A1/A2`, `cross dissolve`, `crossfade`, `ปัก marker ชื่อ+เวลา`, `ไปที่ 1:20`
- **โหมด `✨ อัตโนมัติ`:** คัดแยกความยากง่ายของคำสั่งแล้วสลับ `⚡ เร็ว` / `⚖️ กลาง` / `🧠 ฉลาด` ให้อัตโนมัติ

## โครงสร้างไฟล์
- `cep-panel/` — ไฟล์ CEP Extension (`CSXS/manifest.xml`, `index.html`, `style.css`, `app.js`, `host/index.jsx`)
- `server/bridge.js` — Local Node.js Bridge Server (`http://127.0.0.1:47821`) เชื่อมต่อ ACP + Local Media endpoints
- `server/local_media.py` — เครื่องมือ 0-Token ในเครื่อง (FFmpeg, Silero VAD, Pathumma Whisper Thai CUDA)
- `start-bridge.bat` — เปิด Bridge Server
- `deploy-panel.bat` — Deploy `cep-panel/` ไปยังโฟลเดอร์ CEP ของ Premiere Pro ในคลิกเดียว
- `ROADMAP.md` — แผนพัฒนาฟีเจอร์ถัดไป

## วิธีใช้งาน
1. **ดับเบิลคลิก `start-bridge.bat`** (หรือ Shortcut `Antigravity Premiere Chat` บน Desktop) เปิดค้างไว้ตอนใช้งาน
2. **เปิด Adobe Premiere Pro** → ไปที่เมนู **`Window > Extensions > Antigravity Agent Chat`**
3. พิมพ์สั่งงานหรือกดปุ่ม 0-Token ได้เลย

---

## 🔄 วิธีอัปเดตบนเครื่องอื่น (จบที่ GitHub)

สำหรับเครื่องที่ติดตั้งระบบไว้แล้ว แค่เปิด **Antigravity** บนเครื่องนั้น แล้วก๊อปคำสั่งสั้นๆ ด้านล่างไปวางได้เลย:

```text
ช่วยอัปเดต "Antigravity Agent Chat for Premiere Pro" บนเครื่องนี้ให้เป็นเวอร์ชันล่าสุดจาก GitHub: https://github.com/beackham-wip/premiere-pro-agent-chat ทำตามลำดับนี้:

1. หาโฟลเดอร์โปรเจกต์เดิมจาก Shortcut `Antigravity Premiere Chat.lnk` บน Desktop (ดู TargetPath ของ `start-bridge.bat`) ถ้ายังไม่มีให้ clone ลง Desktop แทน
2. หยุด process `node` ที่รัน `server\bridge.js` อยู่ (ห้ามปิด node ตัวอื่นของ Adobe หรือ premiere-pro-mcp)
3. ดึงโค้ดล่าสุดจาก https://github.com/beackham-wip/premiere-pro-agent-chat (ถ้าโฟลเดอร์เดิมเป็น git repo อยู่แล้วให้ `git pull origin main` แต่ถ้ายังไม่ใช่ git repo ให้สำรองของเดิมไว้ก่อนแล้ว clone/คัดลอกไฟล์ล่าสุดทับลงไปพร้อมเชื่อม remote `origin` ไว้ใช้ `git pull` รอบหน้า)
4. คัดลอก `cep-panel\*` (รวม `.debug`) ไปทับที่ `%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat`
5. เช็กและอัปเดต Python package ที่จำเป็น (`python -m pip install -U faster-whisper numpy huggingface_hub`) และเช็กว่าโมเดล `s2p2/Pathumma-whisper-th-large-v3-ct2` โหลดเก็บไว้ในเครื่องแล้วหรือยัง (ถ้ายังให้ตั้ง `HF_HUB_DISABLE_XET=1` แล้วโหลดเตรียมไว้)
6. ตรวจ syntax ของ `server\bridge.js`, `cep-panel\app.js`, `server\local_media.py` แล้วสตาร์ต `server\bridge.js` ใหม่ เช็ก `http://127.0.0.1:47821/health` ให้พร้อมใช้งาน แล้วสรุปผลให้ผม
```

> **รอบถัดไป** (หลังเครื่องนั้นเชื่อม Git แล้ว) แค่สั่งสั้นๆ ว่า:
> `อัปเดต Premiere Agent Chat จาก github แล้ว deploy panel + รีสตาร์ต bridge`
