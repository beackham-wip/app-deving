# Antigravity Agent Chat — Premiere Pro Panel

หน้าต่างแชท **Antigravity AI Agent** แบบฝังเป็น Panel ข้างใน **Adobe Premiere Pro (2025 / 2026 / 2027)** เชื่อมต่อผ่าน Antigravity CLI (`agy`) โดยใช้บัญชี Google Antigravity เดิมของคุณ และเรียกใช้ `premiere-pro` MCP ได้ทันที (ไม่เสียค่า API เพิ่ม)

## โครงสร้างไฟล์

- `cep-panel/` — ไฟล์ CEP Extension (`CSXS/manifest.xml`, `index.html`, `style.css`, `app.js`, `host/index.jsx`)
- `server/bridge.js` — Local Node.js Bridge Server (`http://127.0.0.1:47821`) ทำหน้าที่รับแชทจาก Panel แล้วส่งต่อให้ `agy` CLI แบบ streaming
- `start-bridge.bat` — ไฟล์ดับเบิลคลิกสำหรับเปิด Bridge Server ก่อนใช้งานใน Premiere Pro

## วิธีใช้งาน

1. **ดับเบิลคลิก `start-bridge.bat`** (เปิดค้างไว้ตอนใช้งาน Premiere Pro)
2. **เปิด Adobe Premiere Pro** (ถ้าเปิดอยู่แล้วให้ปิดแล้วเปิดใหม่ 1 ครั้งเพื่อให้โหลด Extension ใหม่)
3. ไปที่เมนู **`Window > Extensions > Antigravity Agent Chat`**
   - *(อย่าลืมเปิด Extension ของ `premiere-pro` MCP Bridge ไว้ด้วยเพื่อให้ Agent สั่งตัดต่อใน Premiere Pro ได้)*
4. พิมพ์สั่งงานภาษาไทย/อังกฤษได้เลย หรือกดปุ่ม **+ ใหม่** ด้านบนเพื่อเริ่มห้องแชทใหม่และประหยัด Token

## อัปเดต Panel หลังแก้ไขโค้ด

ถ้ามีการแก้ไขไฟล์ใน `cep-panel/` ให้คัดลอกไฟล์ไปทับที่:
`%APPDATA%\Adobe\CEP\extensions\com.antigravity.premiere.chat`
แล้วปิด-เปิด Panel ใหม่ใน Premiere Pro
