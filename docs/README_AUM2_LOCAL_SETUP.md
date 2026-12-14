# AUM2 — เปิดโปรเจกต์ใน Cursor

สเปกและโค้ดที่อนุมัติแล้วอยู่ที่ [`aumsama/AUM2` สาขา `main`](https://github.com/aumsama/AUM2/tree/main) เริ่มอ่านที่ [AUM2_NEXT_CHAT_HANDOFF.md](AUM2_NEXT_CHAT_HANDOFF.md) ทุกครั้งที่เริ่มงานใหม่

## เปิดโปรเจกต์ครั้งแรก

ใน Terminal ของ Cursor ตรวจว่า Git พร้อมใช้งาน แล้วโคลน repository ด้วยบัญชีที่มีสิทธิ์เข้าถึง

~~~powershell
git --version
git clone https://github.com/aumsama/AUM2.git
cd AUM2
git status --short --branch
git log -1 --oneline
~~~

เลือก **File → Open Folder** ใน Cursor แล้วเปิดโฟลเดอร์ `AUM2` ที่เพิ่งโคลน

## ใช้โฟลเดอร์ AUM2 ที่มีอยู่

ตรวจว่าโฟลเดอร์นี้เป็น clone ของ `aumsama/AUM2` และดูงานที่ค้างอยู่ก่อนสลับสาขา

~~~powershell
git remote -v
git status --short --branch
~~~

หากมีงานค้าง ให้เก็บงานบนสาขาที่ใช้อยู่ก่อน หาก `origin` ชี้ไปที่ `aumsama/AUM2` และ working tree สะอาด ให้ซิงก์ด้วยคำสั่งต่อไปนี้

~~~powershell
git switch main
git pull --ff-only origin main
git rev-parse HEAD origin/main
~~~

เริ่มอ่านสเปกเมื่อค่า commit สองบรรทัดตรงกัน หากค่าแตกต่าง ให้เก็บงานในโฟลเดอร์เดิมแล้วใช้ clone ใหม่ที่ตรงกับ `origin/main`

หากโฟลเดอร์เดิมมาจาก Starter Pack หรือมีประวัติ Git แยกจาก GitHub ให้โคลน repository ลงโฟลเดอร์ใหม่ แล้วเก็บโฟลเดอร์เดิมไว้เทียบและย้ายเฉพาะงานที่ต้องการ หาก fast-forward ไม่สำเร็จ ให้ตรวจความต่างของประวัติก่อนทำต่อ

## รันเกมบนเครื่อง

ต้องมี Node.js 22 ขึ้นไป แล้วรันในโฟลเดอร์ `AUM2`

~~~powershell
npm install
npm run dev
~~~

เปิดลิงก์ที่ขึ้นใน Terminal (ปกติคือ http://localhost:5173) ในเบราว์เซอร์ กด F12 แล้วเลือกโหมดมือถือเพื่อดูหน้าจอแนวตั้ง คำสั่งอื่น: `npm test` (เทสต์), `npm run typecheck` (ตรวจชนิดข้อมูล), `npm run build` (สร้างไฟล์สำหรับเผยแพร่)

## เริ่มงานและส่งการแก้ไข

- ทำ **Step 1 · Read Specs + Plan** ตาม [Handoff](AUM2_NEXT_CHAT_HANDOFF.md) โดยใช้ commit ที่ซิงก์แล้ว และใช้ขอบเขต Cursor ตาม [ไฟล์ 05 §25](05_CURSOR_AGENT_RULES.md#25-chatgpt-claude-and-cursor-collaboration).
- เมื่อลงมือแก้ ให้สร้างสาขาจาก `main` และทำ Pull Request ตาม [Cursor Agent Rules §§21–24](05_CURSOR_AGENT_RULES.md#21-specification-change-log--mandatory). งานเอกสารที่เป็นการจัดข้อมูลตามข้อสรุปที่เจ้าของอนุมัติแล้ว Agent สามารถตรวจและ merge ได้เองเมื่อผ่านเกณฑ์ §24. การเปลี่ยน Gameplay, Balance, Product, Recipe, Architecture หรือการตัดสินใจสำคัญใหม่ ต้องได้รับอนุมัติจากเจ้าของก่อน merge
- หลัง merge ให้ซิงก์ working copy อีกครั้งตามคำสั่งด้านบน ChatGPT อ่านสเปกจาก [GitHub `main`](https://github.com/aumsama/AUM2/tree/main) เช่นเดียวกับ Cursor

## เอกสารย้อนหลัง

ตรวจไฟล์ข้อความของสเปกและข้อมูลตาม revision ที่ระบุใน [SHA-256 Manifest](AUM2_SHA256_MANIFEST.txt). Manifest ใช้ไบต์จาก Git โดยตรง ถ้า checkout แปลง line endings ให้ตรวจจาก Git blob ของ revision ที่ระบุ. สำหรับ `AUM2_CURSOR_STARTER_2026-11-13.zip` ให้ใช้ [Manifest ของ Starter Pack ที่เก็บในประวัติ Git](https://github.com/aumsama/AUM2/blob/c4ded5ee0bbede4e4ce83cec069c4ba96aa6c7fb/AUM2_SHA256_MANIFEST.txt). สำเนาไฟล์แนบในแชทเป็นข้อมูลตามเวลาที่แนบ.
