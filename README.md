# Antigravity Agent Chat — Premiere Pro Panel (`v2.1.0`)

ปลั๊กอินตัดต่ออัตโนมัติ (**0 Token • Local GPU**) + ผู้ช่วย **Antigravity AI Agent** แบบฝังเป็น Panel ข้างใน **Adobe Premiere Pro (2025 / 2026 / 2027)** ใช้ได้ทั้ง **โหมดฟรี (100% Local Toolkit)** และ **โหมด Pro (AI Agent Chat เชื่อม 453 MCP Tools)** ในปลั๊กอินตัวเดียว

## ฟีเจอร์หลัก (`v2.1.0`)
- **🧰 Toolkit-First UI โฉมใหม่:** หน้าหลักเป็นการ์ดเครื่องมือ 2 คอลัมน์กดง่าย + แถบผลลัพธ์ย่อ/ปิดได้ + ปุ่มสลับโหมด `💬 แชท AI` (Auto-Detect ฟรี/Pro อัตโนมัติ)
- **🎚️ คุมเสียงอัจฉริยะ (Smart Audio Peak Ceiling • 0 Token):** ตั้งเพดาน dB เองได้ (เช่น `-3`, `-6`, `-9`, `-12 dB`) ปัก **Volume Keyframe กดเฉพาะจุดที่เกิน** (ส่วนอื่นของคลิปดังชัดเท่าเดิม 100%) และลดทั้งคลิปอัตโนมัติเฉพาะกรณีที่ดังเกินเกือบตลอดคลิป
- **🚀 Auto-Rough Cut (1-Click Pipeline • 0 Token):** ติ๊กเลือกรันต่อเนื่อง `ตัดเสียงแทรก (Silero VAD)` → `ตัดเอ่อ/อ่า (คำติดปาก)` → `คลีนเสียง (DeNoise)` → `ใส่ Crossfade รอยต่อ` → `ทำซับ SRT`
- **🛡️ Auto-Backup & ย้อนกลับก่อนตัด 1-Click:** โคลนสำรอง Sequence เก็บไว้ใน Bin `99_Backup` อัตโนมัติก่อนตัดทุกครั้ง พร้อมปุ่ม `↩️ ย้อนกลับก่อนตัด`
- **🎞️ แบ่งพาร์ท / แบ่งตอน (Auto Split Parts):** แบ่งตามนาที/จำนวนตอน (ลงรอยต่อคลิปหรือช่วงเงียบอัตโนมัติ) หรือจับจุดเปลี่ยนหัวข้อจาก `.srt` → ปัก Marker สี + สร้าง Subsequence เข้า Bin `06_Parts`
- **📂 อ้างอิงจากงานเดิม (Project Presets & Reference Memory):** ดูดสเปก Sequence + โครงสร้าง Bin + Import ไฟล์ Intro/Logo ประจำงานในคลิกเดียว พร้อมแนบสไตล์ให้ AI อัตโนมัติ
- **✍️ ตรวจคำผิด `.srt` 2 ชั้น:** ชั้นคลังคำประจำ (0 Token) + ชั้น AI ตรวจคำพ้องเสียง/ทับศัพท์ (คง Timestamp 100%)
- **🔎 ค้นคำพูด → เด้ง Playhead**, **🎵 Beat Markers (BPM)**, **🔁 จับเทคพูดซ้ำ**, **⏱️ Real-time Progress & ETA**, **⚙️ แผงตั้งค่า (รวมคำติดปากภาษาไทย)**, และ **💬 แจ้งบั๊ก 1-Click เข้า GitHub Issues**
- **⚡ 0-Token Command Router:** พิมพ์สั่งตรง เช่น `9:16`, `16:9`, `4K`, `ซูม 112%`, `เพิ่มเสียง +3dB`, `ปิดเสียง A2`, `แบ่งตอนละ 15 นาที`, `บันทึก/ใช้ preset ...`, `ย้อนกลับก่อนตัด`

## โครงสร้างไฟล์
- `cep-panel/` — ไฟล์ CEP Extension (`CSXS/manifest.xml`, `index.html`, `style.css`, `app.js`, `host/index.jsx`)
- `server/bridge.js` — Local Node.js Bridge Server (`http://127.0.0.1:47821`)
- `server/local_media.py` — เครื่องมือ 0-Token บนเครื่อง (FFmpeg, Silero VAD, Beat Detect, Faster-Whisper GPU)
- `install.bat` — **ดับเบิลคลิกติดตั้งครบชุดใน 1 คลิก** สำหรับเครื่องใหม่ (ลง Node.js, FFmpeg, Python, Whisper/VAD, `premiere-pro-mcp` + `MCPBridgeCEP`, เปิด CEP Debug Mode, Deploy Panel และสร้าง Shortcut)
- `update.bat` — **ดับเบิลคลิกอัปเดตล่าสุดใน 1 คลิก** (ใช้ได้ทั้งสายฟรีและสายโปร)
- `start-bridge.bat` — เปิด Bridge Server
- `deploy-panel.bat` — Deploy `cep-panel/` ไปยังโฟลเดอร์ CEP ของ Premiere Pro
- `ROADMAP.md` — ประวัติเวอร์ชัน & แผนพัฒนา

## วิธีติดตั้งสำหรับเครื่องใหม่ (1-Click Auto Installer)

### 🤖 วิธีที่ 1: ก๊อปลิงก์ส่งให้ Antigravity ติดตั้งให้ทั้งหมด (แนะนำสำหรับผู้ใช้ Antigravity)
แค่ส่งลิงก์ `https://github.com/beackham-wip/premiere-pro-agent-chat` ให้ Antigravity แล้วพิมพ์ว่า **"ติดตั้งปลั๊กอินนี้ให้พร้อมใช้งานใน Premiere Pro"**

> **คำแนะนำสำหรับ AI Agent / Antigravity (Automated Setup Instructions):**
> เมื่อผู้ใช้ขอให้ติดตั้งโปรเจกต์นี้ ให้ทำตามขั้นตอนด้านล่างโดยไม่ต้องรอการกดปุ่มจากผู้ใช้:
> 1. Clone repo ลงในโฟลเดอร์ถาวร (เช่น `%USERPROFILE%\premiere-pro-agent-chat` หรือโฟลเดอร์ที่ผู้ใช้ระบุ):
>    `git clone https://github.com/beackham-wip/premiere-pro-agent-chat.git`
> 2. รันสคริปต์ติดตั้งแบบอัตโนมัติ (ไม่ค้างที่ `pause`):
>    `cmd /c "install.bat --no-pause"`
>    *(สคริปต์นี้จะตรวจและติดตั้งครบทั้งหมด: Node.js, FFmpeg, Python 3.11 + numpy/faster-whisper, `premiere-pro-mcp` + `MCPBridgeCEP` + `~/.gemini/config/mcp_config.json`, เปิด Adobe CEP `PlayerDebugMode`, Deploy Panel และเปิด Bridge Server)*
> 3. ตรวจสอบความพร้อมผ่าน `GET http://127.0.0.1:47821/system/check?refresh=1` — ถ้ายังขาดส่วนไหนให้เรียก `POST http://127.0.0.1:47821/system/repair` พร้อม `{"targets":["all"]}`
> 4. แจ้งผู้ใช้ให้เปิด **Adobe Premiere Pro** → เมนู **`Window > Extensions > Antigravity Agent Chat`** (ถ้าเปิด Premiere ค้างอยู่ให้รีสตาร์ท 1 ครั้ง)

### 🖱️ วิธีที่ 2: ติดตั้งเองแบบ 1-Click (ไม่ต้องใช้ AI)
1. ดาวน์โหลดโปรเจกต์จาก GitHub (กดปุ่มสีเขียว **`Code → Download ZIP`** แล้วแตกไฟล์ หรือ `git clone`)
2. ดับเบิลคลิกไฟล์ **`install.bat`** ครั้งเดียว — ระบบจะติดตั้งทุกอย่างให้อัตโนมัติ (Node.js, FFmpeg, Python + Whisper/VAD, `premiere-pro-mcp` + `MCPBridgeCEP`, เปิด CEP Debug Mode, Deploy Panel และเปิด Bridge Server)
3. **เปิด Adobe Premiere Pro** → เมนู **`Window > Extensions > Antigravity Agent Chat`** (ถ้าเปิด Premiere ค้างอยู่ให้ปิด-เปิดใหม่ 1 ครั้ง)

## วิธีใช้งานครั้งถัดไป
1. **ดับเบิลคลิก `start-bridge.bat`** (หรือ Shortcut `Antigravity Premiere Chat` บน Desktop) เปิดค้างไว้ตอนใช้งาน
2. **เปิด Adobe Premiere Pro** → ไปที่เมนู **`Window > Extensions > Antigravity Agent Chat`**
3. กดใช้งานการ์ดเครื่องมือ 0-Token หรือพิมพ์คำสั่งด่วนได้เลย

---

## 🔄 วิธีอัปเดตเวอร์ชันล่าสุด (1-Click สำหรับทั้งสายฟรีและสายโปร)

### วิธีที่ 1: ดับเบิลคลิก `update.bat` (แนะนำ • 0 Token • 3 วินาที)
1. ดับเบิลคลิกไฟล์ **`update.bat`** ในโฟลเดอร์โปรเจกต์ (จะปิด Bridge เก่า → ดึงโค้ดล่าสุดจาก GitHub ทั้งแบบ Git และแบบ ZIP → Deploy Panel → เปิด Bridge ใหม่ให้อัตโนมัติ)
2. ใน Premiere Pro กดปิด-เปิด Panel ใหม่ (`≡ → Close Panel` แล้วเปิดจาก `Window > Extensions > Antigravity Agent Chat`)

### วิธีที่ 2: สั่งผ่าน Antigravity (สำหรับเครื่องที่ยังไม่มี `update.bat`)
ก๊อปคำสั่งด้านล่างไปวางใน Antigravity ได้เลย:

```text
ช่วยอัปเดต "Antigravity Agent Chat for Premiere Pro" บนเครื่องนี้ให้เป็นเวอร์ชันล่าสุดจาก GitHub: https://github.com/beackham-wip/premiere-pro-agent-chat ทำตามลำดับนี้:

1. หาโฟลเดอร์โปรเจกต์เดิมจาก Shortcut `Antigravity Premiere Chat.lnk` บน Desktop (ดู TargetPath ของ `start-bridge.bat`) ถ้ายังไม่มีให้ clone ลง Desktop แทน
2. หยุด process `node` ที่รัน `server\bridge.js` อยู่ (ห้ามปิด node ตัวอื่นของ Adobe หรือ premiere-pro-mcp)
3. ดึงโค้ดล่าสุดจาก https://github.com/beackham-wip/premiere-pro-agent-chat (ถ้าโฟลเดอร์เดิมเป็น git repo อยู่แล้วให้ `git pull origin main` แต่ถ้ายังไม่ใช่ให้สำรองของเดิมไว้ก่อนแล้ว clone/คัดลอกไฟล์ล่าสุดทับลงไป)
4. คัดลอก `cep-panel\*` (รวม `.debug`) ไปทับที่ `%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat`
5. ตรวจ syntax ของ `server\bridge.js`, `cep-panel\app.js`, `server\local_media.py` แล้วสตาร์ต `server\bridge.js` ใหม่ เช็ก `http://127.0.0.1:47821/health` ให้พร้อมใช้งาน แล้วสรุปผลให้ผม
```
