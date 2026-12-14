# Technical Architecture, UI & Build Scope

> **AUM2-CHG-062 Save / UI integration:** `schemaVersion=1`; no legacy Career Save needs migration at first release. Persist all 24 Product IDs, one active Recipe selection per Product, selected primary Box/Cup and Bag options, stock batches / unit cost / kg-eq / expiry state, Equipment IDs and installed/stored state, SP02/SP03 capability, Actor assignments, manually entered SetPrices, active Marketing state, accountingEntries, dailyReports, gameSeed and confirmed world snapshots. Preserve backup, checksum rejection, restore-on-failure and 7-day recovery protection for future updates.

> **AUM2-CHG-031:** Use CHG-030 for the Bangkok D01 / Traffic trial and CHG-031 for the owner-approved equipment/inventory, marketing, market-visit, depreciation, responsibility-lock and Save-update rules.

# Approved D02 UI Design — Point-and-Click Branch Management (Pending Integration)

> **สถานะ: APPROVED DESIGN — PENDING INTEGRATION (AUM2-CHG-011).** แนวทางนี้กำหนดรูปแบบการใช้งานผ่านหน้าจอ ไม่ใช่ UI implementation หรือ GameState schema.

- AUM2 เป็นเกมบริหารแบบ **Point-and-Click**. ผู้เล่นกด Dashboard / การ์ดสาขา / เมนูเพื่อเปลี่ยนหน้าจอ; ไม่มีการเดินตัวละคร ไม่มีแผนที่เส้นทาง ระยะทาง หรือ Travel Time.
- Dashboard แสดงสาขาทั้งหมด; กดการ์ดสาขาเพื่อเข้า Branch Management Screen.
- หน้าสาขามีเมนู เช่น พนักงาน, ผู้จัดการ, วัตถุดิบ/คลัง, สินค้าและการผลิต, เวลาเปิดร้าน และรายงานสาขา.
- ในเมนูผู้จัดการ ผู้เล่นเลือกตนเองเป็นผู้รับผิดชอบ หรือเลือกพนักงานที่ได้รับแต่งตั้งเป็นผู้จัดการประจำสาขา.
- การเปลี่ยน Player Responsibility และ Manager Assignment ทำได้เฉพาะช่วง Daily Preparation ก่อนกดเปิดร้าน. เมื่อกดเปิดร้านแล้วให้ Lock จนถึง 24:00; ไม่มีการย้ายสาขาระหว่างเปิดร้าน.
- รายละเอียด UI layout, employee eligibility, manager capabilities, GameState fields, Save/Load และ transition timing ยังไม่อนุมัติและห้ามเดาใน Implementation.

---

# Approved UI Design — Branch Manager Assignment & Player Responsibility (AUM2-CHG-012)

> **OWNER CLARIFICATION — CHG-031:** Player Responsibility and Manager Assignment are pre-simulation decisions. Mid-day branch transfer is not part of V1.

- ในหน้าสาขามีเมนู/ช่อง “ผู้จัดการ” แสดงผู้รับผิดชอบปัจจุบัน. **AUM2-CHG-132 (Aum 2026-12-02):** การ์ด **การบริหาร** บนหน้าร้านแสดงตามผู้จัดการจริง: ผู้เล่นเป็นผู้จัดการ = รูปผู้เล่น + **คุณดูแลร้านเอง** / พนักงานเป็นผู้จัดการ = กรอบรูปว่าง (ยังไม่มีรูปพนักงาน) + **{ชื่อ} ดูแลร้าน** / ยังไม่มีผู้จัดการ = ข้อความเดิมสีแดง
- ผู้เล่นเลือกคำสั่ง “ให้ฉันรับผิดชอบสาขานี้” เพื่อย้าย Player Responsibility มายังสาขานั้น หรือเลือกพนักงานที่ผ่านเกณฑ์ที่กำหนดภายหลังเพื่อแต่งตั้งเป็น Branch Manager.
- Player รับผิดชอบได้ครั้งละหนึ่งสาขา; Employee Manager หนึ่งคนรับผิดชอบได้เพียงหนึ่งสาขา.
- แต่ละสาขามี Branch Manager assignment ได้ครั้งละหนึ่งคน (Player หรือ Employee Manager).
- หากต้องการให้สาขาเดิมเปิดขายหลังย้าย Player Responsibility ให้แต่งตั้ง Employee Manager ให้สาขาเดิมก่อน ผู้เล่นตั้งสาขาใหม่ไว้ก่อนแต่งตั้งผู้รับผิดชอบได้ และสาขาที่ไม่มีผู้รับผิดชอบจะปิดขาย.
- การเปลี่ยน Player Responsibility / Manager Assignment ทำได้ใน Daily Preparation เท่านั้น. เมื่อเริ่ม Daily Simulation แล้วให้ Lock จนถึง 24:00.
- การกดดู Dashboard, การ์ดสาขา, รายงาน หรือข้อมูลสาขาอื่นเป็นเพียงการนำทาง/ดูข้อมูล ไม่เปลี่ยน Player Responsibility.
- ไม่มีการย้ายสาขาระหว่างเปิดร้าน; จึงไม่ต้องมีการยกเลิก Queue, same-day reopening หรือ Market Share reallocation จากการย้ายสาขากลางวัน.
- ไม่มีระบบเดินทาง แผนที่ ระยะทาง หรือ Travel UI.

**ยังไม่กำหนด:** รูปแบบหน้าจอจริง, การยืนยันก่อนแทนที่ Manager เดิม, เกณฑ์คุณสมบัติพนักงาน, ตาราง Manager, GameState fields และ Save/Load integration.


# AUM2-CHG-013 — Hourly Simulation UI / Engine Integration Boundary (Pending Integration)

> **สถานะ: APPROVED SPECIFICATION — PENDING RUNTIME INTEGRATION (PR #8 merged).** UI ยังคงเป็น Point-and-Click; CHG-013 ไม่สร้างหน้าจอใหม่หรือระบบเดินทาง.

## Simulation control contract

- ผู้เล่นเริ่ม Daily Simulation ผ่านคำสั่งเดียวสำหรับวันนั้น.
- หลังกดเปิดร้าน การตัดสินใจประจำวันที่ถูก Lock จะไม่แก้กลางวัน.
- Engine ใช้ Global Clock เดียวและจำลองทุกสาขาพร้อมกันรายชั่วโมง.
- ผู้เล่นสามารถเปิดดูข้อมูลสาขาอื่นได้โดยไม่เปลี่ยน Player Responsibility ตาม CHG-012.
- Player Responsibility / Manager Assignment ถูกกำหนดก่อน Daily Simulation และ Lock ตลอดวันขายของจนถึง 24:00. การดูข้อมูลสาขาอื่นไม่เปลี่ยนผู้รับผิดชอบ.
- ไม่มีปุ่ม Start/Stop แยกสาขา และไม่มี Travel UI.

## UI states ที่ต้องรองรับในอนาคต

```text
Daily Preparation
    ↓
Ready to Simulate
    ↓
Hourly Simulation
    ↓
24:00
    ↓
Daily Closing
```

## หน้าจอขายของวันนี้ (AUM2-CHG-041)

- เมื่อร้านพร้อม ให้แสดง **เปิดร้าน** หนึ่งปุ่มสำหรับทุกสาขา การกดเริ่มใช้ Global Clock ปัจจุบันหลังช่วงเตรียมร้าน และล็อกการตัดสินใจของวันตามสัญญาข้างต้น
- ระหว่างวันขายของ ให้แสดงเวลาในเกม แถบความคืบหน้าจากเวลาเปิดร้านถึง 24:00 และรายการสาขา แต่ละสาขาแสดงเวลาทำการ สถานะตามตารางและผลประเมินของ Engine เช่น **ยังไม่เปิด**, **เปิดอยู่** หรือ **ปิดแล้ว** และยอดขายสะสมจากรายการขายจริงของวันนั้น เวลา สถานะ และยอดขายอัปเดตเมื่อ Engine ประมวลผลจบแต่ละชั่วโมง
- ให้แสดง **ไปสรุปวัน** ระหว่างวันขายของ หากกด ให้ Engine ประมวลผลทุกชั่วโมงที่เหลือตามลำดับเดิมรวดเดียว โดยข้ามเฉพาะการรอแสดงผลรายชั่วโมง ภายใต้สถานะเริ่มต้นและ seed เดียวกัน ผลของวันต้องตรงกับการดูทีละชั่วโมง และคำสั่งนี้ต้องไม่เริ่มวันซ้ำ
- ทั้งสองทางเข้าสู่ Daily Closing เมื่อถึง 24:00 และเปิด Daily Report เมื่อปิดวันสำเร็จ ใช้ลำดับการตรวจบัญชี รายงาน และ Auto Save ตาม [CHG-016](#aum2-chg-016--daily-closing--accounting-ui--save-boundary-pending-integration)
- ความเร็วการแสดงผล การแก้ตารางก่อนเริ่มวัน และรายละเอียด UX การบันทึกเป็นงาน integration ตามส่วนที่เกี่ยวข้อง

SUPERSEDED by CHG-041: earlier CHG-013 wording that left hourly display and Skip behavior unspecified.

## วันขายของ — AUM2-CHG-087

ชื่อในเกม (Aum, 2026-11-29): ปุ่ม **เปิดร้าน** หน้าจอระหว่างวัน **ขายของวันนี้** และไม่ใช้คำว่า "จำลอง" ในหน้าเกม

- **แถบสถานะ:** หน้า Shop Overview มีแถบใต้ Header แสดงวันที่ (เช่น **1 ม.ค. 69**) เวลา สภาพอากาศวันนี้ หนี้ (เงินต้นคงเหลือ + ดอกเบี้ยค้าง + ค่าปรับค้าง) และแรงกายพร้อมแถบเล็ก
- **แถบหัวแบบใหม่ (AUM2-CHG-096, Aum อนุมัติภาพตัวอย่าง 2026-11-30):** Header เป็นแถบเดียวเต็มความกว้างเหมือนแถบเมนูด้านล่าง แถวบนมีชื่อหน้าทางซ้ายและเงินสดสีทองพร้อมเหรียญทางขวา (ไม่มีคำว่า **เงินสด**) หน้าที่มีแถบสถานะ (Shop Overview และการเงิน) มีแถวล่าง 5 ช่องเท่ากัน ชื่ออยู่บนและค่าอยู่ล่าง ทุกช่องเป็นกล่องสีเดียวกันที่อ่อนกว่าแถบหัว (AUM2-CHG-097): **วันที่** **เวลา** **อากาศ** **หนี้** (หน่วยล้าน ทศนิยม 2 ตำแหน่ง เช่น **5.00 ล้าน** สีแดง) และ **แรงกาย** (แถบและตัวเลข) หน้าที่มีทั้ง Header และ Bottom Navigation ให้เนื้อหาเต็มพื้นที่ระหว่างสองแถบ ไม่เห็นภาพครัวด้านหลัง: การ์ดหน้าร้านชิดขอบจอไม่มีกรอบ ส่วนหน้าการเงินกรอบเต็มพื้นที่และการ์ดห่างขอบ 10 px
- **แถบหัวแบบใหม่ในหน้าฟอร์ม (AUM2-CHG-097, Aum 2026-11-30):** หน้าคลัง โฆษณาและการตลาด จัดการเมนูและสูตร ตลาดค้าส่ง ตั้งราคาขาย และสรุปวัน ใช้ Header แบบเดียวกันพร้อมแถวสถานะ 5 ช่อง ปุ่มย้อนกลับอยู่ซ้ายชื่อหน้า ไม่มีป้ายชื่อร้าน พื้นหลังสีน้ำตาลเข้มทึบ กรอบเลื่อนเต็มความกว้างจอ ไม่มี Bottom Navigation หน้าสรุปวันแสดงค่าปัจจุบันบนแถวสถานะ (หลังปิดวันคือวันถัดไป) และวันที่ของวันที่สรุปอยู่บรรทัดแรกของการ์ดผลประกอบการ หน้าตั้งร้านช่วงต้นเกมยังใช้ Form Header แบบเดิม
- **สีแถบหัวและแถวสถานะ (AUM2-CHG-113, Aum 2026-12-01):** ปุ่ม **‹ กลับ** ต่อเป็นแถบเดียวกับชื่อหน้า ปุ่มกลับสีน้ำเงินเข้มตัวหนังสือสีขาวอยู่ซ้าย ชื่อหน้าสีฟ้าอ่อนตัวหนังสือสีน้ำเงินเข้มอยู่ต่อทางขวา ขอบดำ หน้าที่ไม่มีปุ่มกลับชื่อหน้าเป็นแถบเดี่ยวมุมมน เงินอยู่ในปุ่มนูนสีน้ำเงินอมเขียวเข้ม มีไอคอนถุงเงินในวงกลมสีครีม เส้นคั่น และจำนวนเงินตัวขาว แถวสถานะเป็นการ์ดสีครีมมุมมนใบเดียว แบ่ง 5 ช่องด้วยเส้นสีทองอ่อน แต่ละช่องมีป้ายหัวสีส้มอ่อนพร้อมไอคอน (📅 วันที่ · 🕐 เวลา · ไอคอนอากาศของวันนั้น · 🪙 หนี้ · 💪 แรงกาย) และค่าอยู่ในกล่องสีครีมอ่อนด้านล่าง ตัวหนังสือสีเข้ม หนี้สีแดง ช่องอากาศกว้างกว่าช่องอื่นเล็กน้อย เพื่อให้ **ฝนตกหนัก** แสดงครบบนจอแคบ (ตามภาพตัวอย่างของ Aum 2026-12-01) ไอคอนเป็นภาพจากชุดไอคอนของ Aum ใน `assets/ui/icons/` (AUM2-CHG-114): วันที่ = เทศกาลและวันหยุด (`icon_festival_holiday`), เวลา = การบริหารเวลา (`icon_time_management`), อากาศแดดจัด / ปกติ / ฝนตกหนัก = แดดออก / ฝนตก / พายุฝนฟ้าคะนอง (`icon_weather_sunny` / `icon_weather_rain` / `icon_weather_storm`), หนี้ = สินเชื่อและเงินกู้ (`icon_loan`), แรงกาย = พนักงานเหนื่อยล้า (`icon_staff_tired`), เงินในบัญชี = เงินสดและเหรียญ (`icon_cash_and_coins`) ถ้าโหลดภาพไม่ได้จะแสดงอีโมจิแทน ไฟล์ไอคอนใหม่ต้องเพิ่มในรายการภาพที่โหลดล่วงหน้าด้วย
- **ป้ายเงิน (AUM2-CHG-097):** ป้ายจำนวนเงินของผู้เล่นใช้คำว่า **เงินในบัญชี** (หน้าตลาดค้าส่ง และหน้าเลือกธุรกิจ **เงินในบัญชี 50,000 บาท**)
- **ภาพรวมร้าน (AUM2-CHG-232):** ฉากร้านสูง 202 px ที่จอ 393 × 852 และปรับให้เข้ากับจอเตี้ยโดยเห็นฉากทั้งภาพ การ์ดใต้ฉากแสดงว่าพร้อมเปิดหรือเหตุที่สาขานี้ยังเปิดไม่ได้ ถัดลงมาเป็นเวลาเปิด–ปิด เมนูและราคา พนักงาน การตลาด ตกแต่งร้าน คลังร้าน และสาขาทั้งหมด แถบท้ายมีปุ่มหลักหนึ่งปุ่ม ใช้เปิดร้านพร้อมจำนวนสาขาที่จะเปิด พาไปแก้สิ่งที่ขาด หรือไปสรุปวันเมื่อเลยเวลาปิด
- **ขายของวันนี้:** การ์ดนาฬิกา (วันที่ สภาพอากาศ เวลาใหญ่ แถบจากเวลาเปิดถึง 24:00) การ์ดร้าน (ชื่อร้าน **เปิดอยู่** / **ปิดแล้ว** เวลาทำการ ยอดขายสะสม ขายแล้ว ลูกค้า ขายไม่ได้ และแถบแรงกาย) และ **ยอดขายรายชั่วโมง** ล่าสุดอยู่บน เลื่อนในกรอบของตัวเอง ปุ่ม **ไปสรุปวัน** ทำชั่วโมงที่เหลือทันทีและปิดวัน
- **ความเร็วนาฬิกา (AUM2-CHG-101, Aum 2026-11-30):** ระหว่างขาย หนึ่งชั่วโมงในเกมใช้เวลาจริง 0.5 วินาทีตลอด (เดิม 1.2 วินาที) ไม่มีปุ่มเลือกความเร็ว ผลขายเหมือนเดิมทุกอย่าง
- **ตลาดค้าส่ง:** เข้าจากปุ่ม **ตลาด** ในแถบเมนูล่าง (AUM2-CHG-100) ไม่เสียเวลาในเกม (0 ชั่วโมง) และเข้าไม่ได้เมื่อยังไม่บันทึกสูตรสักเมนู หรือวันนั้นเปิดร้านไปแล้ว ตอนนั้นจะขึ้นกล่อง **ยังไปตลาดไม่ได้** บอกเหตุผล (**บันทึกสูตรอย่างน้อย 1 เมนูก่อน** พร้อมปุ่ม **ไปจัดการเมนู** หรือ **วันนี้เปิดร้านไปแล้ว ไปตลาดไม่ได้**) และปุ่ม **ปิด**

## หน้าคลังสินค้า — AUM2-CHG-089

ชื่อบนจอของ Central Inventory Bag คือ **กระเป๋า** (Aum 2026-11-29 เดิม "กระเป๋ากลาง") ทุกหน้า และกระเป๋าว่างแสดง **ยังไม่มีของในกระเป๋า**. Aum อนุมัติจากม็อกอัป 2026-11-29 กติกาคลังตาม [Central Inventory Bag and Branch Warehouse](02_BUSINESS_MARKET_AND_WORLD.md#central-inventory-bag-and-branch-warehouse)

- **ทางเข้า:** แตะ **คลังร้าน** ในหน้า Shop Overview เพื่อเข้าแท็บ **คลังของร้าน** โดยตรง หรือแตะ **คลัง** ในแถบล่างเพื่อเข้า **กระเป๋า** ปุ่ม **‹ กลับ** พากลับ Shop Overview
- **สต็อกวันนี้ (เดิมชื่อ พอขายได้วันนี้):** การ์ดบนสุด สูงสุด 4 เมนูต่อหน้าจอ เกินนั้นปัดเลื่อนในการ์ด แต่ละเมนูที่บันทึกสูตรแล้วแสดงจำนวนชุดเต็มที่ทำได้จากของในคลังของร้านเท่านั้น (รวม Preparation Waste ที่ FOOD ลดได้) และ **ของที่จะหมดก่อน** แต่ละเมนูคิดแยกกัน
- **แท็บ กระเป๋า:** แถบเตือนสีส้มเมื่อมีของสดในกระเป๋า วัตถุดิบ (หัวกลุ่มแสดง **ใช้ N/N ช่อง**) และบรรจุภัณฑ์ แต่ละแถวมีรูป ชื่อ ปริมาณ ป้าย **ของสด · เสียตอนเที่ยงคืน** หรือ **ของแห้ง** และปุ่ม **ย้ายเข้าคลัง** (กดไม่ได้เมื่อไม่มีตู้ที่เข้ากันหรือตู้เต็ม) ท้ายจอ **ตู้เย็นว่าง N กก. · ตู้ของแห้งว่าง N กก.** และปุ่ม **ย้ายทั้งหมดเข้าคลัง** ถ้าตู้เต็มระหว่างย้าย ย้ายเท่าที่ใส่ได้ ส่วนเกินอยู่ในกระเป๋า
- **แท็บ คลังของร้าน:** กลุ่ม **ของสด · ชื่อตู้เย็น** และ **ของแห้ง · ชื่อตู้** แต่ละกลุ่มมีแถบ **ใช้ N / N กก.** แถวของสดแสดง **เหลือ N วัน** (เขียวเมื่อเหลือมากกว่า 1 วัน เหลืองเมื่อเหลือ 1 วัน) ปุ่ม **ย้ายออก** คืนทั้งกองเข้ากระเป๋า (ต้องมีช่องว่างถ้ากระเป๋ายังไม่มีกองนั้น) ของสดเก็บวันคงเหลือไว้ ไม่มีตู้ให้แสดง **ยังไม่มีตู้เย็น ติดตั้งตู้เย็นในโหมดตกแต่งร้านก่อน** / **ยังไม่มีตู้ของแห้ง ติดตั้งตู้ของแห้งในโหมดตกแต่งร้านก่อน** และปุ่ม **ไปตกแต่งร้าน** เมื่อมีครบ ท้ายจอแสดง **ของสดในตู้เย็นลดวันละ 1 วัน ถึง 0 เป็นของเสีย**
- **Shop Overview (Aum 2026-11-29):** เอาการ์ด **อุปกรณ์ในร้าน** ออก ทั้งหน้าร้านเป็นการ์ดเดียว: ภาพร้านอยู่บนสุดของการ์ด เต็มความกว้างตามสัดส่วนจริงของภาพ 20:9 (AUM2-CHG-153 แทน 1672 × 941) ไม่ยืดตามพื้นที่ ไม่ครอป ไม่ปัดเลื่อน ต่อด้วย (ปุ่ม **ตกแต่งร้าน** / **สาขาทั้งหมด** (ปุ่ม **อัปเกรดร้าน** เอาออกใน AUM2-CHG-155), **เวลาเปิด–ปิด**, กระเป๋ากับคลังของร้านวางคู่กัน, ข้อความสถานะ และปุ่ม **ไปจัดการเมนู** / **เปิดร้าน**) คั่นแต่ละส่วนด้วยเส้นบาง ไม่แยกเป็นการ์ดหลายใบ การ์ดยืดลงถึงแถบล่าง ข้อความสถานะกับปุ่มอยู่ล่างสุดของการ์ด พื้นที่ที่ยังไม่มีข้อมูลเว้นว่างไว้ระหว่างกระเป๋า/คลังกับปุ่ม จอเล็กที่ใส่ไม่พอ ภาพร้านกับปุ่มท้ายการ์ดอยู่นิ่ง ส่วนกลางเลื่อนได้ภายในการ์ด ส่วนกระเป๋าแสดง **ใช้ N/N ช่อง** นับทั้งอุปกรณ์และกองวัตถุดิบ/บรรจุภัณฑ์ พร้อมแถว **วัตถุดิบ N รายการ** **บรรจุภัณฑ์ N รายการ** และอุปกรณ์ที่เก็บไว้ การ์ดคลังของร้านแตะได้ (**ดู ›**) แสดง **ของสด N รายการ** **ของแห้ง N รายการ** และเตือน **ของสด N รายการจะเสียตอนเที่ยงคืน** (ของสดในกระเป๋า หรือในตู้เย็นที่เหลือ 1 วัน)
- **เปิดร้าน:** ถ้าของในคลังไม่พอทำเมนูที่ตั้งราคาแล้วสักชุด ท้ายจอแสดง **ของในคลังไม่พอทำเมนู ย้ายของเข้าคลังก่อน** และกดเปิดร้านไม่ได้

---

# AUM2-CHG-014 — Daily Routine & Preparation UI Boundary (Pending Integration)

> **สถานะ: APPROVED SPECIFICATION — PENDING RUNTIME INTEGRATION (PR #9 merged).** เป็น Point-and-Click UI เท่านั้น; ไม่มี Travel UI และไม่มีการจำลองกิจกรรมเป็นรายนาที.

## Daily flow

```text
Daily Start
↓
05:00 Wake
↓
Market / Procurement
↓
Branch setup and stock check
↓
Branch Opening at scheduled time (>= 07:00)
↓
Hourly Simulation
↓
24:00 Daily Closing
```

## UI boundary

- Market / procurement is accessed from UI; no movement to a market location is simulated, but each visit consumes 2 Global Clock hours.
- Use the relevant screens to set up inventory, equipment and staffing. The three starting businesses produce during opening under CHG-036.
- Branch opening time is configured per branch and is constrained by 07:00 earliest opening plus Location `allowedHours`.
- Player responsibility and Manager Assignment remain governed by CHG-012.
- The UI may show preparation progress/state, but CHG-014 does not prescribe an animation or minute-by-minute progress display.
- The daily simulation starts only after the required pre-simulation decisions for that day are locked.
- At opening use the readiness rules in file 03, including required installed equipment. Boxed meals use hourly production under CHG-036.

## Stamina presentation

The UI may display current Stamina and the effect of preparation/work, using existing Balance Config rules. It must not display or implement a new END formula.

The next daily routine starts at 05:00. Stamina = 0 prevents further work and triggers the branch-closure behavior in file 03.

---

# App Shell, Screen Fit and Typography — AUM2-CHG-076

- **App shell:** Use the screens defined in this file: game Header, Status Bar, Dashboard, Shop Overview, the single Bottom Navigation and the Daily Report. The game is a continuous career with no fixed ending. Do not use a round-based Menu → Play → Result shell; the only end state is the Game Over Screen defined below.
- **Screen fit:** Portrait, mobile-first. The app fills the device's real usable area from phone (about 9:16) to tablet and iPad (about 3:4) with a responsive layout. Do not lock the whole app to one fixed-ratio canvas that leaves large empty side bars. Scaling, where used, stays uniform; never stretch X and Y differently.
- **Scene screens and swipe lock (owner decision, AUM2-CHG-081):** Story scenes (Opening Scene, bank) show their portrait background picture, drawn at about 9:16 like the owner's bank image (941 × 1672 px), over the whole game screen including the notch and home-indicator strips, with the dialogue card floating over the bottom of the picture. Dialogue card text is 90% of the body role, and a card whose text does not fit its fixed 3-line height shrinks only that card's text (down to 70%); this is an owner-approved exception to the typography minimum. On a screen of another ratio the picture fills the screen and is cropped at the edges, never stretched. Other screens pad the safe areas themselves. The game never moves with a finger swipe: a swipe only scrolls an element that really has more content in that direction (province list, Decoration Mode pan, a long screen on a small phone).
- **Scroll inside cards only (owner design standard, AUM2-CHG-081):** Every screen keeps its header and footer still. When content is longer than the space, it scrolls only inside its own card or frame (for example the survey sheet, the result list, the province list); the whole screen never scrolls. New screens follow this rule. Screens with a heading use the shared blue header bar (clipboard icon, title, optional tag such as cash or business name, optional back button); applied to Character Creation, survey, result, Business Selection, Location Selection, Shop Naming and the repayment-plan document (its paper scrolls inside itself, the plan buttons stay below).
- **Shop scene ratio:** The approximately 2:3 viewing area in [Shop scene and viewport](#shop-scene-and-viewport) is the viewport of the 2D shop scene opened for management and equipment placement. It is not the device screen ratio.
- **Dense content:** Do not shrink text below its typography role or squash a layout to fit more items. Split long lists, catalogs, choices and explanations into pages the player swipes or steps through, with page indicators, or move long text into its own dialog or page. Exception (owner decision, AUM2-CHG-081): the province list in Location Selection is one vertically scrolling list in Thai alphabetical order, with the search field kept above it.
- **Touch targets:** Every interactive control has a hit area of at least 44 × 44 CSS px and visible pressed, disabled and focus states. Do not leave browser-default buttons, inputs or selects visible.
- **Typography:** Use TH Mali Grade6 (มะลิ) for all player-facing text, including titles, body text, buttons, numbers and tables. Load the four files in `assets/fonts/` with `@font-face`. Define a small set of role sizes (title, heading, body, label, button, number) once and map every visible text to a role; do not invent one-off sizes. **Larger text (AUM2-CHG-102, Aum approved the mockup 2026-11-30):** every role size is 6% larger than before (title 2.65 / heading 1.696 / body 1.484 / label 1.272 / button and number 1.59 rem minimum, with the cqw and maximum scaled the same), and no label-based sub-size is smaller than 0.85 × the label size, so small table headings, cost sub-lines and notes stay readable; the longest weather name (**ฝนตกหนัก**) uses 0.8 × label in the status cell so it fits. Check that long Thai text and large numbers do not clip inside buttons, cards, tables and dialogs.
- **Language:** First Slice is Thai only. Keep every player-facing string in `src/content/` keyed by ID so another language can be added later; do not hard-code Thai text inside engine, state or data tables.

---

# UI หลัก

## Shop Overview and Decoration Mode — owner-approved shop design

**Shop Overview (AUM2-CHG-232)** is the branch-management home. The fixed game header, 202 px shop scene on iPhone 15, scrollable overview controls, one primary action and shared bottom navigation fill the mobile frame.

Fit the full scene uniformly without stretching, cropping or panning. Show installed equipment in it, and keep decoration, branch hours, menu and price, staff, marketing, warehouse and branch-list shortcuts below the opening status. The warehouse shortcut opens the branch tab in [หน้าคลังสินค้า](#หน้าคลังสินค้า--aum2-chg-089).

**Decoration Mode** is a separate page reached from Shop Overview, not a popup or overlay. It reuses one app Header and one Bottom Navigation; the 2D shop scene fills the area between them without unnecessary outer padding. Exiting returns to Shop Overview.

### Shop scene and viewport

- Use the owner's painted 2D scene for the branch's shop size and the current shop theme, the same for every business (Aum 2026-12-05, AUM2-CHG-153): `assets/scenes/shop_t00_{sqm}sqm.webp` (Aum's ธีมต้นแบบ, theme 00, AUM2-CHG-166) for 10 / 20 / 40 / 80 m², 2400 × 1080 px (20:9), camera tilted 52°, real scale kept (a 2 m counter and 30 × 30 cm tiles in every size). Only one theme is painted so far, so every theme shows it until the other themes arrive. Each base scene holds the floor, walls, door gap and the shop's fixed counters; tables and bought equipment are separate pictures. It is not a rotatable 3D scene.
- **Install points and equipment pictures per shop size (AUM2-CHG-168):** each size has its own points (`data/shop_layouts.json`, file 02, file 06 §23). Shop Overview and Decoration Mode draw every installed item at real size from Aum's pictures (`art/catalog/equipment/<prototypeId>-<side>.webp`, packed into the picture sheets): the point decides which side faces the camera, `itemPlacement` puts the item in the middle of its slot (floor items against the wall) and items are drawn back to front. Empty points show a small `+`; the point's name shows only on the selected one. The 24 small items have no pictures yet and stand as a name tag in their slot. Tables, the dish set and the dishwasher stand on the scene (the row of table buttons is gone). The model sheet shows each model's front picture. The shop name is not written on the counter (Aum 2026-12-05: removed for good).
- Each scene already shows the shop's basic items (pork shop: sticky rice baskets, cash register and a tray of grilled pork). The empty space on the front counter is where the grills (Points 1–2) stand.
- Mobile-first portrait viewport, approximately 2:3 viewing area. The scene may be wider than the viewport and is panned horizontally by touch swipe; no arrow buttons and no camera rotation.
- The scene remains clipped inside its viewport.
- Empty installation points use a small `+` marker and a short location label. Do not use large numbered circles, large floating lock icons or detached equipment icons.
- Installed equipment appears as its Scene Image at the actual scene position.
- **Point positions on the scene (Aum approved 2026-11-28, AUM2-CHG-084),** as % of scene width / height, the same in all six themes: Grill 1 (63, 64), Grill 2 (79, 64), rear counter 3 / 4 / 5 (33 / 50 / 67, 38), fridge (13, 47), dry cabinet (87, 47), shelf 8 / 9 (22 / 32, 21), shelf 10 / 11 (67 / 78, 21).
- **Installed equipment stands on its surface (Aum approved 2026-11-29, AUM2-CHG-084).** The bottom centre of the item's picture sits on the surface at the point's item base, and the picture height is a share of the scene height, so it scales with the scene. Bases (x, y, height, as % of scene width / height): Grill 1 (62, 76, 15), Grill 2 (79, 76, 15), rear counter 3 / 4 / 5 (33 / 50 / 67, 45.5, 11), fridge (12, 66, 40), dry cabinet (88, 66, 36), shelf 8 / 9 / 10 / 11 (22 / 32 / 67 / 78, 26.8, 8). Items lower in the scene are drawn in front. The `+` markers keep their own positions above. The rear counter takes the rear-counter models and the shelves the shelf models of file 06 §5.1a (AUM2-CHG-094).
- An installed item's name shows only while that item is tapped (selected) in Decoration Mode. Shop Overview shows the scene as arranged, with no markers or dots.

### Shop themes — AUM2-CHG-084 / AUM2-CHG-178

Owner decision 2026-12-09 (AUM2-CHG-178): the six legacy 2D themes (`warm_thai`, `minimal_cafe`, `loft`, `retro`, `tropical`, `coastal`) are retired while 14 new themes with bundled per-theme decoration assets are being produced. Until the new theme packs arrive, every new career starts on **ธีมต้นฉบับ** (`original`), and saves referencing older or missing themes fall back to `original`.

- `src/config/shopThemes.ts` stores each theme as a `ShopThemeDefinition` (`id`, `unlockMode: 'starter' | 'in_game_fee' | 'iap_pack'`, `includedAssetIds`, and angled-scene `palette`), ready for the 14 upcoming themes and optional real-money theme packs.
- In Decoration Mode the **เปลี่ยนธีม** button at the top right of the angled viewport opens the **เปลี่ยนธีมร้าน** sheet over the lower part of the screen, rendering a live miniature angled-room preview (`paintThemePreview`) for each theme in the shop's current size (`12 / 24 / 48 / 80` m²).
- Switching to another registered theme costs `200 THB × shopSizeSqm` (`2,400 / 4,800 / 9,600 / 16,000` THB for `12 / 24 / 48 / 80` m²), paid from cash, leaving installed equipment in place. If cash is below the cost, the confirm button stays disabled and **เงินสดไม่พอ** shows.
- That day's Daily Summary lists the fee as **ค่าตกแต่งร้าน** under **ต้นทุนและค่าใช้จ่าย** (Aum, 2026-11-29, AUM2-CHG-092), and each switch records a `shop_theme_change` ledger entry.
- The active theme ID is saved as `shopThemeId` on the branch in `GameState`.

### Kitchen background — AUM2-CHG-084

Owner decision 2026-11-28: `assets/scenes/kitchen_game_background.webp` is drawn behind every screen, filling the game frame (`cover`), in place of the plain brown stage. Scrolling frames on top of it are fully opaque dark brown (Aum: no see-through cards), so the picture shows only around them; short notes at the foot of a screen sit on a solid dark pill. Errors in the picture's painted text may stay, because cards cover them. **AUM2-CHG-096 (Aum, 2026-11-30):** screens with the app Header and Bottom Navigation fill the space between the two bars with content on a solid dark brown background, so the kitchen picture is not seen there; it still shows around the frames of the other screens.

### Installation point and purchase interaction

Define the actual EQ-05 and EQ-06 installation points when designing UX/UI and building each boxed-meal and beverage shop scene. Configure Point IDs, scene positions, compatible surfaces/model mappings, required/optional installation and unlocks there, including pan setup and SP02 placement where applicable. The scene work supplies these details in the Shop Template. Use the existing production and equipment rules in files 02 and 06. The approved pork-shop initial layout in file 02 applies to the pork shop.

1. Enter Decoration Mode.
2. Tap the `+` marker at a compatible empty point.
3. Show only catalog models compatible with that point/surface.
4. Select a model and show its approved name, price and model information.
5. Confirm purchase; install the equipment at the selected point and show its Scene Image immediately.
6. If the point is occupied, move the old equipment to the Central Inventory Bag under the existing atomic replacement and bag-capacity rules.

There is no separate decoration shop/catalog screen. **AUM2-CHG-155 (Aum 2026-12-05):** the Shop Upgrade, its button, sheet and Daily Summary line are removed; every point is open from the start, so locked point markers and locked employee slots no longer exist, and a theme switch costs 200 baht per m² of the shop. Before that, Shop Upgrade unlocked Points 3–5 and 8–11 in two levels (Aum, 2026-11-30, AUM2-CHG-094): **อัปเกรดร้าน** on Shop Overview opens a sheet listing **ขั้น 1 · เคาน์เตอร์หลัง 3 จุด** (15,000 บาท) and **ขั้น 2 · ชั้นวาง 4 จุด** (10,000 บาท), with **ทำทีละขั้น · อัปเกรดได้ก่อนเปิดร้าน**; bought levels show **เปิดแล้ว**; the button reads **อัปเกรดขั้น N · price**. A refusal shows **อัปเกรดได้ก่อนเปิดร้าน** or **เงินสดไม่พอ**. The fee shows as **ค่าอัปเกรดร้าน** in that day's Daily Summary. Model cards for these points show the effect (e.g. **ลดของเสียตอนเตรียม 2%**, the item's own change only) and electricity when used. New points may be added only where actual scene space and a compatible surface exist.

### Catalog and Scene assets

- Catalog Image files are `assets/catalog/items/{prototype_id}_card.png`, normalized to 420 × 300 px and displayed with `contain`; do not crop, stretch or distort them. Product name, price and selection control must remain fully visible.
- Scene Image files are `assets/catalog/items/{prototype_id}_scene.png`; each model uses its own natural sprite size, Scene Scale, Anchor and Layer. Catalog and Scene images are separate assets and must not be substituted for each other.
- The original scene and asset pack are design references, not runtime assets copied into this repository by CHG-061. Prototype V12 remains **PROTOTYPE — NOT FINAL ACCEPTED**; its previews are not proof of UI acceptance.
- Use the approved model names and Stable ID mapping in file 02. In particular, D02 is “ตู้เก็บของไมลามิเนต”, even though an earlier Prototype JSON label says “ตู้เก็บของไม้อัด”.

### Image asset intake — AUM2-CHG-077

Aum creates images on the local computer. Claude brings them into the repository with these rules:

- **Copy only.** Never move, rename, edit or delete files in Aum's source folder. Do not overwrite an existing file in `assets/` without Aum's confirmation.
- **Name by ID.** Every image is named by the Stable ID it depicts:

  | Kind | Path |
  |---|---|
  | Equipment catalog card | `assets/catalog/items/{prototype_id}_card.png` (Prototype ID from file 06 §5.2) |
  | Equipment scene sprite | `assets/catalog/items/{prototype_id}_scene.png` |
  | Ingredient Option | `assets/catalog/ingredients/{ingredient_option_id}.png` |
  | Product (menu) | `assets/catalog/products/{product_id}.png` |
  | Packaging Option | `assets/catalog/packaging/{resource_id}.png` |
  | Topping | `assets/catalog/toppings/{topping_id}.png` |
  | Scenes and backgrounds | `assets/scenes/{descriptive_snake_case}.png` |
  | UI icons | `assets/ui/{descriptive_snake_case}.png` |

- **Do not guess.** Copy an image only when its ID is certain. List every unmatched source file in the Pull Request under "ภาพที่ยังจับคู่ไม่ได้" for Aum to identify.
- **Keep pixels as created.** Do not crop, stretch or recolor. Equipment catalog cards follow the 420 × 300 `contain` rule above; display sizes for the other kinds are not yet defined and must not be invented.
- **Even margins (Aum, 2026-11-29, AUM2-CHG-085):** every catalog image (`assets/catalog/**`) is trimmed to its visible picture plus a 6 px transparent border and saved as `.webp` (quality 90), so all pictures fill their frames the same way. Do not stretch or recolor. New catalog images get the same trim when they are copied in. Scene pictures are not trimmed. The bank scene is `assets/intro/bank-loan-dialogue.webp`; the 1.8 MB `.png` was converted and removed.
- **Preload (Aum, 2026-11-29, AUM2-CHG-085):** as soon as the game opens it downloads every picture in the background, four at a time, in the order the player meets them (title, logo, kitchen background, bank scene, then the catalog and shop scenes), so later screens show their pictures at once. The list is `src/ui/imageManifest.ts`; a test keeps it equal to the pictures in `assets/` (boxed-meal and smoothie scenes are left out until those businesses are playable).
- **Startup loading screen (Aum approved the mockup 2026-11-30, AUM2-CHG-103):** before the title screen the game shows a dark screen with **Siam Foodventure**, a progress bar and **กำลังโหลดเกม…** while it loads the bold and regular TH Mali fonts, the title cover and the logo (4 files; the bar advances as each one finishes). It waits at most 5 seconds; after that the title screen shows anyway so the game never hangs. The background preload of all other pictures starts only after this screen is done. Reason: on a slow connection the title screen used to appear first with the plain fallback font and without the logo.
- **Report.** The Pull Request lists each source file → target path, and the IDs that still have no image. Claude maintains the asset register `data/assets.json` and the missing-image check when the JSON migration starts.
- **Owner decisions 2026-11-28 (AUM2-CHG-081):** keep the owner's file format; `.webp` is accepted alongside `.png` and is never converted. Each equipment model has one image, `assets/catalog/items/{prototype_id}.webp`, used both on the Decoration Mode card and in the shop scene (Shop Overview / Decoration Mode), in place of the separate `_card` / `_scene` files. *Replaced by AUM2-CHG-168: those pictures are deleted; each model now has one picture per side it is shown from, see "Install points and equipment pictures per shop size".* The game's name is **Siam Foodventure**: the title screen shows `assets/scenes/title_cover.webp` full screen and `assets/ui/game_logo.webp` as the logo. An image that is not in `assets/` yet shows an empty frame with its image code.
- **Owner images, second batch (2026-11-28, AUM2-CHG-084):** sticky rice `sticky_rice_plain`, `sticky_rice_butterfly_pea` and `sticky_rice_black` (`assets/catalog/ingredients/`); 18 shop scenes per business and theme (removed by AUM2-CHG-154; the 20:9 scenes of AUM2-CHG-153 replace them); and `assets/scenes/kitchen_game_background.webp`. See Shop themes and Kitchen background.
- **Display sizes (Aum approved 2026-11-28):** every owner image shows whole (`contain`, no crop). Menu card: menu image across the top of the card (about one third of the card width tall); menu picker: 72 × 58 px beside the name. Ingredient, box and bag choices: tiles 104 px wide with a 64 × 64 px image and the name below, in one row that scrolls sideways inside the card. Wholesale Market: 56 × 56 px image at the left of each row; item detail: image across the top (up to 26% of the screen height). Sell Price: 56 × 45 px menu image in each card header. Small frames for a missing image are an empty dashed box; larger ones show the image code.
- **Selected state (Aum, 2026-11-28):** the ingredient / box / bag picker marks the chosen option with a white card, a green edge and a green tick at the top-right corner. Other choices keep their normal colours (no blue or teal fill) and show a green tick: over the middle of the picture on picture tiles (character looks, equipment models), on the middle of the top edge of text chips (location tier, gender), at the left inside filter tabs, at the right of wide text cards (business choice), and inside the round box of survey rows. The chosen Decoration Mode point turns green.
- **Compact layout (Aum approved 2026-11-28, from mockups):** screens use the space with as little empty area as possible. Form headers put **‹ back**, the title and the tag on one row (the clipboard icon shows only when there is no back button). Shop Overview, Menu and Wholesale Market use 8 px gaps, 10 px side margins and 44 px footer buttons. Display sizes on these screens replace the line above: menu card header 54 × 43 px menu image beside the name; recipe slots up to 62 × 62 px; slot picker 72 × 58 px per option; market rows 56 × 56 px (AUM2-CHG-086; was 40 × 40); item detail 120 × 86 px inside the purple card beside the name and price (AUM2-CHG-086; was 120 × 94); cart rows 36 × 36 px.

### Shop naming and product descriptions

- Shop name is entered during Branch Setup, saved as Branch data and shown on the permanent sign centered on the front counter. On the owner's theme scenes it is written inside the blank sign painted on the front counter (centre at 50%, 87% of the scene), in dark brown bold, shrinking to fit a long name (AUM2-CHG-084). Do not render a floating name on the counter surface or require a separately purchased sign.
- Use the same shop name in Shop Overview and Decoration Mode.
- Catalog descriptions are short, natural, customer-facing product descriptions. Do not write technical reports, explain game mechanics or claim features unsupported by the approved model data/assets.
- Decoration may contribute to the existing Reputation System; no new Reputation system is created. Decoration catalog, prices and per-item Reputation values/stacking remain UNRESOLVED.

Mood

```text
Financial Simulation จริงจัง
+
Illustration เกมมือถือสวยงาม
```

จัดหน้าจอแนวตั้งแบบ Mobile First ให้พอดีกับพื้นที่ใช้งานจริงบนมือถือ แท็บเล็ต และ iPad

ไม่มีเสียง

ภาพร้านเปลี่ยนตามอุปกรณ์ ทำเล และระดับการเติบโต

---

## สาขาทั้งหมด (AUM2-CHG-135)

Owner-approved design 2026-12-02 (file 03 "Multi-branch design"). With one branch the game starts each day on Shop Overview as before; the **สาขาทั้งหมด** shortcut opens this screen. With two or more branches the Daily Summary's ไปวันถัดไป opens this screen.

- AUM2-CHG-217: the branch counts fit in one line: ทั้งหมด N / พร้อมเปิด N / เปิดไม่ได้ N.
- With two or more branches, the shop-name search shares a row with the ตัวกรอง button. Its panel contains province, business type, sort by name / yesterday's profit / yesterday's sales, เฉพาะมีเหตุการณ์ and เฉพาะเปิดไม่ได้.
- One card per branch in a scrolling tray, 20 at a time with ดูเพิ่ม: Market Category picture, shop name, province and category, who runs it (คุณดูแลเอง / ผู้จัดการ {name} / ยังไม่มีผู้ดูแล in red), yesterday's profit or loss, and a tag พร้อมเปิด (green) or the short reason it cannot open (red). Tapping a card shows that branch's Shop Overview. With ten branches, at least three full cards fit at 393×852 with iPhone 15 safe areas.
- The teal + เปิดสาขาใหม่ button sits above the list. It opens the branch setup when eligible or shows current progress toward the played-day and cash requirements and any in-progress day restriction.
- Footer: the blue เปิดร้าน button opens every ready branch (เปิดร้าน N สาขา when more than one). When เล่นผ่าน 7 วัน is available in the interface it uses the left two-fifths of the action row, with the blue action filling the right three-fifths. Tapping a blocked เล่นผ่าน 7 วัน action shows the reason. With one action, the primary button fills the row.
- Shop Overview shows why the displayed branch cannot open in its status card. The primary เปิดร้าน button states how many branches will open when the career has multiple branches and opens every ready branch.
- Opening a new branch reuses the business, location and shop-name pages; the name page adds cash now and after the deposit, and its button reads ยืนยันเปิดสาขา.
- Selling day with two or more branches: a bar above the shop card shows the sales of all branches so far and how many are open; tapping it lists every branch by sales with its state (เปิดอยู่, ปิดแล้ว, เปิด HH:00, วันนี้ไม่ได้เปิด).
- Daily Summary with two or more branches: page 1 (ผลประกอบการ) has ดูผลของ (ทุกสาขารวม or one branch) and, for all branches together, a กำไรแต่ละสาขา list best first (tap a row to see that branch); with more than 3 branches the list has a ค้นหาชื่อร้าน box that filters it by shop name and shows ไม่พบสาขาที่ตรงกับที่ค้นหา when nothing matches (AUM2-CHG-138, design §8); page 2 (การเงิน) is always the whole career.
- Management: taking the manager's post while the player manages another branch asks first (ย้ายมาดูแลสาขานี้). The player's own card shows only at the branch where the player works.
- Staff across branches (AUM2-CHG-136, AUM2-CHG-217): below the manager card in การบริหาร → พนักงาน, เมื่อพนักงานขอขึ้นค่าจ้าง offers ผู้จัดการยอมขึ้นค่าจ้างเสมอ / ผู้จัดการไม่ขึ้นค่าจ้าง when there are two or more branches, with a short line when managers raised or refused wages this morning. The branch list shows a red line naming anyone who quit while waiting and an orange พนักงานรอจัดสาขา (N) button above the list only while someone waits. Each employee card in พนักงาน has a teal ย้ายสาขา button across the row (two or more branches; grey once the shops open) that opens a list of branches with free slots (search box past 20 branches); moving the manager asks first (ย้ายผู้จัดการ).
- ทำเลร้าน (AUM2-CHG-137): a card under the market overview on การบริหาร → ภาพรวม with ย้ายร้าน (teal) and ปิดสาขา (red; grey with one branch). ย้ายร้าน reuses the location pages, then ยืนยันย้ายร้าน shows old / new Area, both rents, deposit back (+, green), new deposit (−, red), cash now and after, and the note that the branch cannot sell today; the button is grey when cash is short. ปิดสาขา opens a confirmation with every effect as a row (warnings orange, losses red) and ยกเลิก / ยืนยันปิดสาขา; afterwards สาขาทั้งหมด opens. A branch that moved today shows the red tag ย้ายร้านวันนี้.
- Events by level (AUM2-CHG-138): with two or more branches the morning news card shows in full (name, story, effect, as with one branch) everything the player can act on, under section titles chosen by Aum (2026-12-03 00:58–01:06 BKK): ข่าวทั่วไป (country news), ข่าวสารจังหวัด · <the player's province> and เหตุการณ์ในร้าน · <the player's shop>. Events of other provinces and branches, run by managers, fold into one light-orange สาขาอื่น bar (N เรื่อง ใน M สาขา, orange ▼ / ▲ arrow) that opens inside the same box, like the customer mix on Marketing: one line per event with icon, name, place (branch name, or up to two provinces + และอีก N จังหวัด + มีสาขาของคุณ N สาขา), the effect line and the days pill, dashed lines between, 30 at a time with ดูเพิ่ม. A wage request stays on top with its two buttons. With one branch the card is as before. Each branch card on สาขาทั้งหมด shows today's weather of its province and the icons of its province and branch events (rings red / green); the filters gain เฉพาะมีเหตุการณ์ beside เฉพาะเปิดไม่ได้. The header weather, the selling-day icons and the calendar show the branch being looked at; the wholesale banner shows what the player's branch sees. When the player runs no branch, the selling day shows ยอดขายทุกสาขา and the list of branches (best sales first) in place of the shop card and hourly log.
- พนักงานรอจัดสาขา page: one card per waiting person (skills, morale bar, รอมาแล้ว N วัน, training in progress) with ส่งเข้าสาขา (green, same branch list) and ให้ออก (red, asks first).

# Dashboard กับ Bottom Navigation

**Dashboard**

คือหน้าหลักที่รวมข้อมูลเป็นการ์ด เช่น

```text
ร้าน
เงินสด
Stock
หนี้
ตลาด
```

กดการ์ดแล้วเข้าไปดู

ข้อดีคือเห็นภาพรวมดี

ข้อเสียคือทุกครั้งต้องกลับหน้า Home

**Bottom Navigation**

คือเมนูด้านล่างที่อยู่ติดหน้าจอ เช่น

```text
หน้าหลัก | ตลาด | คลัง | การเงิน | เพิ่มเติม
```

เปลี่ยนระบบได้ทันที

เหมาะกับมือถือกว่า

### Navigation pattern

ใช้ **Dashboard และ Bottom Navigation ร่วมกัน**

Bottom Navigation

```text
🏠 ร้าน
🛒 ตลาด
📦 คลัง
📊 การเงิน
☰ เพิ่มเติม
```

และหน้า

```text
🏠 ร้าน
```

เป็น Dashboard

**ปุ่มตลาด (AUM2-CHG-100, Aum อนุมัติภาพตัวอย่าง 2026-11-30):** ปุ่ม **🛒 ตลาด** เปิดตลาดค้าส่งจากหน้าที่มีแถบเมนูล่าง (หน้าร้าน การเงิน และตลาดเอง) ตามกติกาใน [ตลาดค้าส่ง](#wholesale-market-screen)

**เมนูเพิ่มเติม (AUM2-CHG-232)** เมื่อแตะ **☰ เพิ่มเติม** หน้าปัจจุบันเลื่อนไปทางซ้ายและเปิดลิ้นชักด้านขวา แตะหน้าเดิมที่ยังเห็นอยู่เพื่อปิดแล้วกลับไปยังตำแหน่งเลื่อน คำค้น และตัวกรองเดิม ลิ้นชักมี **ข้อมูลตัวละคร**, **ข้อมูลบริษัท** สำหรับเข้าสำนักงานใหญ่เมื่อจดทะเบียนแล้ว และ **การตั้งค่า** สำหรับลดการเคลื่อนไหวของเมนู การตั้งค่านี้เก็บในเครื่องแยกจากเซฟเกม ด้านล่างมี **บันทึกเกม** และ **กลับหน้าแรก**

**หน้าการเงิน (AUM2-CHG-095, ภาพตัวอย่างและข้อความอนุมัติโดย Aum 2026-11-30):** ปุ่ม **📊 การเงิน** เปิดหน้า **การเงิน** (หัวหน้าจอและเงินสดเหมือนหน้าร้าน แถบสถานะ แถบล่าง) เนื้อหาเลื่อนในกรอบของตัวเอง มี 5 การ์ด หัวการ์ดเป็นแถบสีฟ้าครามพาสเทลแบบนูน (ไล่สี ขอบบนสว่าง ขอบล่างและเงาเข้ม) สูงพอดีตัวอักษร ตัวอักษรดำตัวหนา คำอธิบายเป็นย่อหน้าเดียวต่อเนื่อง ระยะบรรทัดชิด:
1. **คะแนนเครดิต** — ป้าย N/100, แถบคะแนน (เขียว; ส้มเมื่อมีวันค้าง), คำอธิบาย, แถว **สถานะหนี้** เป็นป้ายสี (ปกติ เขียว, เริ่มค้าง เหลือง, ค้างชำระ ส้ม, ผิดนัดรุนแรง แดง, หนี้เสีย แดงเข้มตัวขาว) และ **ค้างมา N วัน** สีแดงเมื่อค้าง
2. **หนี้ของฉัน** — คำอธิบาย, แถว **หนี้ค้ำประกัน**, **สินเชื่อ**, **เงินฉุกเฉิน** (มียอดจะต่อด้วย "(เหลือเวลาคืน N วัน)"), **ค้างชำระ** (แดงเมื่อมียอด)
3. **สินเชื่อ** — คำอธิบาย ต่อด้วยข้อความเน้นสีน้ำเงินตัวหนา "ปัจจุบันคุณกู้ได้ … บาท ดอกเบี้ย …% ต่อปี ระยะเวลาผ่อนชำระ 1 ปี", แถบเลื่อนจำนวนเงินตั้งแต่ 10,000 ถึงวงเงิน ทีละ 10,000, บรรทัดเน้นสีส้มแดงตัวหนา "ระบบจะหักคืนอัตโนมัติตอนปิดวัน วันละประมาณ … บาท", ปุ่ม **กู้ … บาท** (กู้ไม่ได้ ซ่อนแถบเลื่อนและปุ่มเป็นสีเทา). AUM2-CHG-118 (ข้อความอนุมัติโดย Aum 2026-12-01): คำอธิบายการ์ดคะแนนเครดิตและการ์ดสินเชื่อบอกว่าการกู้ใช้คะแนนเครดิตและได้คืนเมื่อผ่อนเงินต้น; ใต้แถบเลื่อนมีบรรทัด **การกู้ครั้งนี้ใช้เครดิต N คะแนน** ก่อนบรรทัดค่างวด; ระหว่างรอ 30 วันหลังกู้ ปุ่มเป็นสีเทา **กู้ได้อีกครั้งในอีก N วัน**
4. **เงินฉุกเฉิน** — คำอธิบาย, ตัวเลือก 10,000 / 30,000 / 50,000, ปุ่ม **ขอเงินฉุกเฉิน … บาท**; ระหว่างยังคืนไม่ครบ ปุ่มเทา **กำลังใช้อยู่ คืนครบแล้วจึงขอใหม่ได้**
5. **ขายอุปกรณ์** — คำอธิบาย และแถวอุปกรณ์ทุกชิ้น (ติดตั้งอยู่ก่อน แล้วในกระเป๋า) พร้อมมูลค่าปัจจุบันและปุ่ม **ขาย** (ขายทันที ไม่มีหน้ายืนยัน)
ข้อความทั้งหมดอยู่ใน `src/content/finance.ts`. ตัวเลขอยู่ในไฟล์ 03 "สถานะผิดนัดและเครดิต".

**การ์ดปรับโครงสร้างหนี้ (AUM2-CHG-098, ภาพตัวอย่างอนุมัติโดย Aum 2026-11-30):** อยู่ต่อจาก **หนี้ของฉัน** แสดงเฉพาะเมื่อธนาคารเสนอ (ผิดนัดรุนแรง และพ้นช่วงรอ 60 วัน) — คำอธิบายหนึ่งย่อหน้าลงท้ายด้วยข้อความสีส้มตัวหนา **ข้อเสนอจะหมดอายุในอีก N วัน** (นับวันนี้ด้วย), แถว **ยอดค้างชำระ**, **ค่าปรับที่ได้รับยกเว้น (N%)**, **ยอดที่ย้ายไปรวมกับเงินต้น**, **หนี้ค้ำประกันหลังปรับ**, **ค่างวดเงินต้นต่อวันตอนนี้**, **ค่างวดเงินต้นต่อวันหลังปรับ** (สีน้ำเงิน) และปุ่ม **ยอมรับการปรับโครงสร้างหนี้** (ไม่มีหน้ายืนยัน). ระหว่างรอ 60 วันหลังใช้สิทธิ์ การ์ดมีป้าย **รอ N วัน** และข้อความว่าใช้ไปเมื่อวันไหนและขอได้อีกเมื่อไร. ระหว่างห้ามกู้ 60 วัน การ์ดสินเชื่อแสดงข้อความสีส้ม **ช่วงนี้กู้สินเชื่อไม่ได้ เพราะเพิ่งปรับโครงสร้างหนี้ กู้ได้อีกครั้งในอีก N วัน** และปุ่มสีเทา **กู้ได้อีกครั้งในอีก N วัน**.

---

# Status Bar

แสดงด้านบนตลอดเวลา

```text
วันที่
เวลา
เงินสด
หนี้
แรงกาย
```

สภาพอากาศแสดงเฉพาะเมื่อผู้เล่นมีข้อมูลที่ควรรู้

ห้าม UI เปิดเผยข้อมูลลับของ Simulation โดยไม่ได้รับข้อมูลจากเกม

---

# AUM2-CHG-016 — Daily Closing & Accounting UI / Save Boundary (Pending Integration)

> **สถานะ: APPROVED DESIGN — PENDING RUNTIME INTEGRATION (PR #11 merged).** UI เป็น Point-and-Click และแสดงผลจาก Accounting Engine; UI ไม่คำนวณบัญชีเอง.

## Daily Closing UI flow

```text
24:00 All Branches Stop
↓
Engine finalizes operating records and inventory
↓
Engine accrues expenses and daily interest
↓
Automatic Debt Settlement from available Cash
↓
Late Fee assessment for remaining loan obligations
↓
Subscription settlement using remaining cash
↓
P&L / Cash Flow / Balance Sheet validation
↓
Daily Report — branch operating results and consolidated finance
↓
Auto Save + 7-day internal snapshots
↓
Player selects ไปวันถัดไป from Daily Report
↓
Next Daily Routine (05:00)
```

- **ไปวันถัดไป (AUM2-CHG-043)** อยู่บนหน้าสรุปวัน เกมค้างที่รายงานเพื่อให้ผู้เล่นอ่านและเปิดรายละเอียดได้ ปุ่มพร้อมใช้งานเมื่อการบันทึกอัตโนมัติหลังปิดวันสำเร็จ
- เมื่อผู้เล่นกด **ไปวันถัดไป** ให้เปิดหน้าเตรียมร้านของวันถัดไปที่เวลาเกม 05:00 โดยใช้ NextState จากการปิดวันนั้น การอ่านรายงานและการกดปุ่มเป็นการดูข้อมูลและเปลี่ยนหน้า ส่วนธุรกรรมปิดวันและการบันทึกใช้ขั้นตอนข้างต้น
- Daily Report uses the two pages and whole-baht ledger totals specified in file 03.
- Player can open detail views for Operating Performance, P&L, Cash Flow, Assets & Liabilities, and Lost Sales.
- UI displays actual paid amounts separately from accrued expenses and unpaid obligations; paying an already-accrued arrear must not create the same Expense again.
- The debt settlement is automatic; no mandatory daily payment confirmation screen is required.
- **สถานะหนี้ (AUM2-CHG-093):** in **รายละเอียดการจ่ายหนี้**, under **ค้างชำระ**, a **สถานะหนี้** line shows **ปกติ**, or the file 03 status (เริ่มค้าง / ค้างชำระ / ผิดนัดรุนแรง / หนี้เสีย) with **ค้างมา N วัน** in red.
- **Finance rows (AUM2-CHG-095):** **เงินเข้า–ออก** adds **รับเงินกู้** and **ขายอุปกรณ์** on days they happen; **รายละเอียดการจ่ายหนี้** adds **ค่างวดสินเชื่อ** and **ค่างวดเงินฉุกเฉิน**; **เงินต้นคงเหลือ** includes what is still owed on bank credit and emergency money.
- Daily-closing Save occurs only after Accounting validation passes. UI must show a recoverable error if closing validation fails; it must not silently advance the day.
- CHG-016 continues to define the Daily Closing and Save boundary. The Daily Report presentation is specified below.

## หน้าสรุปวัน (AUM2-CHG-042)

เปิดหน้าสรุปวันจากผล Daily Closing ที่ผ่านการตรวจบัญชี ใช้รายงานสองหน้าตาม [file 03](03_SIMULATION_AND_FINANCE.md#c-financial-statements-and-daily-report) เป็นสองแท็บหน้าจอแนวตั้ง ตัวเลขมาจากรายการที่ Engine บันทึกแล้ว

- **ผลประกอบการ** เป็นแท็บแรก มีตัวเลือกสาขา และแสดงยอดขาย ต้นทุนรวมค่าใช้จ่าย และกำไรหรือขาดทุนจากการดำเนินงานของสาขาที่เลือก เปลี่ยนสาขาแล้วอัปเดตทั้งยอดรวมกับรายการย่อยของวันเดียวกัน
- ในแท็บ **ผลประกอบการ** แตะ **ยอดขายรายเมนู** เพื่อดูจำนวนหน่วยที่ขาย ยอดขาย และต้นทุนสินค้าที่ขายแยกตามเมนู แตะ **ต้นทุนและค่าใช้จ่าย** เพื่อดูต้นทุนขาย ของเสีย ค่าเช่า ค่าไฟ ค่าน้ำ ค่าแรง ค่าเสื่อมอุปกรณ์ และรายการค่าใช้จ่ายอื่นที่บันทึกของสาขา ข้อมูลการขายไม่ครบอยู่ในรายละเอียด Lost Sales แยกจากตัวเลขบัญชีตามกฎเดิม
- **AUM2-CHG-097 (Aum, 2026-11-30):** บรรทัดแรกของการ์ดแรกในทั้งแท็บผลประกอบการและแท็บการเงินคือ **วันที่** ของวันที่สรุป (เช่น **1 ม.ค. 69**) ส่วนแถวสถานะบนแถบหัวแสดงค่าปัจจุบัน ใต้ **ต้นทุนขาย** มีรายการย่อยแยกตามวัตถุดิบและบรรจุภัณฑ์ที่ใช้กับของที่ขายวันนั้น (เช่น หมูสามชั้น ข้าวเหนียวธรรมดา เครื่องหมัก กล่องโฟม ถุงพลาสติกบาง) ปัดเศษแบบเศษเหลือมากสุดให้ผลรวมเท่ากับต้นทุนขายพอดี ของที่ทำไว้ก่อนอัปเดตไม่มีข้อมูลแยกจึงรวมเป็น **อื่นๆ** และรายงานเก่าแสดงแค่ยอดรวม ทุกแถวในการ์ด **ต้นทุนและค่าใช้จ่าย** แสดงหน่วย **บาท**
- **AUM2-CHG-098 (Aum, 2026-11-30):** วันที่ธนาคารยึดอุปกรณ์ บนสุดของแท็บผลประกอบการมีกล่องแจ้งเตือนกรอบแดง **ธนาคารยึดอุปกรณ์ไปขาย** บอกชื่ออุปกรณ์ เงินที่ได้ (70%) และว่าจะยึดอีกในอีก 7 วัน; วันที่ธนาคารเสนอปรับโครงสร้างหนี้มีกล่องกรอบส้ม **ธนาคารเสนอให้ปรับโครงสร้างหนี้** ชวนไปหน้าการเงิน. ในแท็บการเงิน การ์ดเงินเข้า–ออกมีแถว **ธนาคารยึดอุปกรณ์ขาย** (ต่อจากเงินก่อนจ่ายหนี้ เพราะการยึดเกิดหลังหักหนี้ประจำวัน) และรายละเอียดการจ่ายหนี้มีแถว **ธนาคารยึดอุปกรณ์ครั้งถัดไป อีก N วัน** ระหว่างเป็นหนี้เสีย. วันที่ Game Over ผู้เล่นกด **ไปวันถัดไป** แล้วเข้าหน้า Game Over
- **การเงิน** แสดงผลรวมทุกสาขา ด้านบนเห็น **เงินคงเหลือ** **จ่ายหนี้วันนี้** (ยอดจ่ายจริง) และ **เงินต้นคงเหลือ** สาขาที่เลือกในแท็บผลประกอบการไม่เปลี่ยนขอบเขตของยอดรวม
- ในแท็บ **การเงิน** แตะเปิดรายละเอียด **เงินเข้า–ออก**, **รายละเอียดการจ่ายหนี้**, **กำไรหรือขาดทุนรวม** และ **สินทรัพย์และหนี้สิน** เงินเข้า–ออกมีแถว เงินเมื่อเริ่มวัน / เงินเข้า / เงินออก / เงินก่อนจ่ายหนี้ / จ่ายหนี้ / เงินคงเหลือ รายละเอียดหนี้แยกเงินต้น ดอกเบี้ย และค้างชำระตามที่มี กำไรสุทธิและฐานะการเงินใช้ยอดตามรายงานที่ปิดแล้ว **กำไรหรือขาดทุนรวม** และ **สินทรัพย์และหนี้สิน** เริ่มแบบพับไว้

**SUPERSEDED by CHG-042:** ข้อความเดิมที่เว้นการจัดหน้าของ Daily Report ไว้

**AUM2-CHG-087 (Aum, 2026-11-29):** ชื่อแท็บ **การเงิน** คำว่า **เงินคงเหลือ** และปุ่ม **ไปวันถัดไป** มาจาก Aum ร้านมีสาขาเดียวในตอนนี้จึงยังไม่มีตัวเลือกสาขา ยังไม่มีค่าแรงเพราะยังไม่มีพนักงาน แท็บผลประกอบการมีหมายเหตุสีส้มบอกจำนวนที่ของไม่พอขาย (AUM2-CHG-104 เดิมเขียน ขายไม่ได้เพราะของหมด) ทำไม่ทัน และสภาพอากาศของวัน

---

# Save System

มี Career เดียว แต่รองรับ:

~~~
Auto Save
Manual Save
Export Save
Import Save
~~~

Auto Save:
- เมื่อยืนยันตั้งร้านหลังเลือก Market Area และกรอกชื่อร้าน.
- หลังปิดวันและผ่าน Accounting Validation.

มี Internal Snapshot ย้อนหลัง 7 วัน สำหรับย้อนต้นวัน โหลดวันก่อน และกู้คืนเมื่อ Save เสีย โดยไม่แสดงเป็น 7 Save Slots.

**First Slice implementation (AUM2-CHG-081, Aum 2026-11-27):** ระหว่าง First Slice ที่ยังไม่มีการปิดวัน Auto Save ทำทุกครั้งที่เปลี่ยนหน้าจอหรือข้อมูลเกมเปลี่ยน รวมช่วงก่อนตั้งร้าน (ตัวละคร คำตอบแบบสำรวจ Traits แผนชำระ ธุรกิจ ทำเล) และหน้าจอที่ค้างไว้ เก็บใน Browser Storage ของเครื่องที่เล่น (key `aum2.career`) ในซองข้อมูล `schemaVersion`, `gameVersion`, `savedAt`, `checksum`, `state`. หน้าแรก **เล่นต่อ** กดได้เมื่อมี Save ที่ถูกต้องและพากลับไปหน้าที่ค้างไว้; **เกมใหม่** เมื่อมี Save อยู่จะถาม **เริ่มเกมใหม่?** / **เกมที่เล่นค้างไว้จะถูกลบ และเริ่มใหม่ตั้งแต่สร้างตัวละคร** / **เริ่มใหม่** / **ยกเลิก** ก่อนลบ. Save ที่ JSON เสีย schemaVersion ไม่ตรง หรือ checksum ไม่ตรงจะไม่ถูกโหลดและไม่ถูกเขียนทับ หน้าแรกแสดง **โหลดเกมเดิมไม่ได้ เพราะข้อมูลเซฟเสียหาย**. Export/Import และ Internal Snapshot 7 วันยังไม่ทำ. ลิงก์เล่นบน claude.ai (แก้ 2026-11-27 หลัง Aum พบว่าเปิดใหม่แล้วกดเล่นต่อไม่ได้ เพราะ Browser Storage ในแอปไม่ถูกเก็บไว้): Save หลักอยู่ในฐานข้อมูลของหน้าเล่น ส่วนตัวต่อบัญชี (`data/users/<id>/career`, เห็นได้เฉพาะผู้เล่นคนนั้น) Browser Storage เป็นสำรอง ตอนเปิดเกมใช้สำเนาที่ `savedAt` ใหม่กว่า ล็อกอินบัญชีเดียวกันเล่นต่อได้ทุกเครื่อง เปิดพร้อมกันหลายเครื่องให้เซฟล่าสุดทับ เกมที่รันนอก claude.ai ใช้ Browser Storage อย่างเดียวจนกว่าจะมี Export/Import.

**บันทึกจากเมนูเพิ่มเติม (AUM2-CHG-232)** ใช้รูปแบบเซฟและคิวบันทึกเดิม แจ้งผลเมื่อเครื่องหรือคลาวด์ยืนยันว่าเขียนสำเร็จ **กลับหน้าแรก** ให้ผู้เล่นยืนยันและรอให้เซฟสำเร็จก่อน หากยังยืนยันการบันทึกไม่ได้ ให้แสดงข้อความและอยู่ในเกมเพื่อให้ลองใหม่

**Required Career Save payload**

Persist the following as explicit parts of the Career Save, not merely as transient UI data:

- `schemaVersion=1` and gameVersion.
- gameSeed.
- Pinned worldConfigVersion and generationRuleVersion.
- Confirmed areaSnapshots keyed by stable Area ID.
- Complete GameState, including branch state and each confirmed shop name, Player Responsibility / Employee Manager assignments, inventory, equipment assets, subscriptions and current world state.
- **Branches (AUM2-CHG-134):** GameState stores the branch being looked at as `branch` and the other branches as `otherBranches`. Each branch holds its own shop name, business type, province, Market Area, unlocked installation points and theme. On Load, a save made before CHG-134 (these fields on GameState, plus `branchAreaIds`) is converted to branch 1 with the same values; nothing else in the save changes and play continues exactly as before.
- **Branches during the day (AUM2-CHG-135):** the selling progress of the branch being looked at is `GameState.today`; every other open branch keeps its own in `Branch.heldToday`. `GameState.playerBranchId` names the branch where the player works (missing = branch 1). The day's spending counters (theme change, employee bonus and training fees; Shop Upgrade removed in AUM2-CHG-155) are stored on each branch. A branch opened later has `openedDay`. `GameState.waitingStaff` (people waiting for a branch, each with `waitingSince`) and `GameState.managerWageRule` (AUM2-CHG-136) are missing until used. `Branch.depositThb` and `Branch.relocatedDay` (AUM2-CHG-137) are set by opening, moving or closing; `GameState.playerBranchId` may be null (the player runs no branch). AUM2-CHG-138: `GameState.homeProvinceId`; events and news items carry `provinceId` / `branchId`; `EventsState.wasteToday.byBranch`; repeat-wait keys `id@place`.
- Fresh lots retain remaining `daysLeft`, storage references, FIFO and unit costs, and the information needed to distinguish first refrigeration from re-entry after a transfer through the Central Inventory Bag. Restore the saved remaining days on Load under the [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle).
- `recipeSelections[]` including Ingredient Option selections and independently selected primary packaging and bag options for each Product. Save/Load retains the selected ingredientOptionId per Ingredient slot and validates it against [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1).
- `setPrices[]` for all Products; active Marketing offers / channel state; Equipment IDs, installed/stored state, Book Value, SP02/SP03 capability and Actor assignments.
- `accountingEntries` and `dailyReports`.
- Branch Topping Activation, Topping Catalog Version, Selection Weights, Count Probability Distribution, Surcharges, per-cup Order Line Topping Selection, Inventory Transactions, Accounting Entries and Game Seed / RNG continuation data required by [Global Topping System V1](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1). Save distinguishes the recorded draw from the delivered modifiers used for Revenue and stock/ledger records. Load restores the recorded draw and its state without resampling. Preserve exact fractional Inventory quantities from Preparation Waste; monetary ledger entries follow file 03.
- checksum and savedAt.

**World data in a career save**

- Create one Game Seed at career start. Bind it to the selected immutable world configuration and generation-rule version; keep the original configuration/rules available on load and import on another device.
- Generate unseen previews using those pinned inputs and stable Area IDs from file 02. Preview RNG for each property uses Game Seed + Area ID + property name, independently of day/event draws.
- On branch confirmation, persist the shop name with the branch and the exact confirmed preview snapshot under its stable Area ID, including Tier, Traffic and Segment counts, competitor count, rent/deposit, utilities, opening constraints and allowed business types.
- Keep save-format schemaVersion separate from the world config and rule versions. Existing Careers retain their pinned world/config/rules; a new Career uses the latest applicable config.

**Game-update compatibility — OWNER-APPROVED CHG-031**

1. A game update must not reset or delete an existing Career or its progress.
2. Any Save structure change requires an explicit schema migration from supported prior versions.
3. Before migration, preserve a backup of the original Save. Never overwrite the original with a failed or incomplete migration.
4. If migration succeeds, preserve Career identity, Game Seed, pinned World Config, generation-rule version, confirmed Market Area snapshots, branch/equipment/inventory state, financial/accounting history and Daily Reports.
5. If migration cannot be completed safely, stop loading that Save, retain the original file and tell the player; do not silently reset the Career.
6. A Save with an invalid checksum must be rejected without overwriting the current valid Save.
7. After a failed/corrupt Auto Save, offer recovery from the latest valid internal snapshot within the 7-day window.
8. The 7-day snapshot is a recovery mechanism, not a replacement for Manual Save or Export Save.

**Export / Import**

Export Save as a file such as economic-sim-save.json containing at least:

~~~
schemaVersion
gameVersion
checksum
savedAt
state
~~~

Import must validate checksum, schema compatibility and migration path before replacing/creating the active Career. Preserve the original active Save if import or migration fails.

Cloud Sync / cloud backup and recovery after app deletion or device loss are not approved by this change and remain out of scope.


# ย้ายเครื่อง

Save สามารถ Export เป็นไฟล์

เช่น

```text
economic-sim-save.json
```

มี

```text
schemaVersion
gameVersion
checksum
savedAt
state
```

จากนั้น Import ในโทรศัพท์หรือแท็บเล็ตอีกเครื่องได้

---

# Game Over Screen

**V1 (AUM2-CHG-098, ภาพตัวอย่างอนุมัติโดย Aum 2026-11-30):** พื้นหลังน้ำตาลเข้ม หัวข้อ **GAME OVER** (แดง) **กิจการไปต่อไม่ได้แล้ว** และ "ชื่อร้าน · เล่นมาทั้งหมด N วัน" ตามด้วยการ์ดแบบหน้าการเงิน: **สาเหตุ** (ย่อหน้าเดียว), **สรุปกิจการ** (จำนวนวันที่เล่น เงินสดสุดท้าย หนี้คงเหลือ ทรัพย์สิน ยอดขายตลอดเกม กำไรหรือขาดทุนสะสม — ยอดขายและกำไรรวมจากรายการปิดวันในสมุดบัญชี) และ **เหตุการณ์สำคัญ** เรียงตามวันที่ (เปิดร้านวันแรก กู้สินเชื่อ ขอเงินฉุกเฉิน ขายอุปกรณ์ เริ่มค้างชำระ / เริ่มค้างชำระอีกครั้ง ปรับโครงสร้างหนี้ กลายเป็นหนี้เสีย ธนาคารยึด… ปิดกิจการ). ท้ายจอมีปุ่มเดียว **เริ่มใหม่** ซึ่งลบเกมแล้วเริ่มสร้างตัวละครใหม่ (เหมือน **เกมใหม่** หน้าแรก). ปุ่มย้อนต้นวัน โหลด Auto Save ก่อนหน้า และ Import Save รอระบบเซฟย้อนหลังและนำเข้าเซฟ (DEFERRED). เกมที่จบแล้วกด **เล่นต่อ** จะกลับมาหน้านี้. ข้อความอยู่ใน `src/content/gameOver.ts`.

ต้องแสดง

```text
สาเหตุที่กิจการไปต่อไม่ได้
เงินสดสุดท้าย
หนี้
ทรัพย์สิน
จำนวนวันที่เล่น
ยอดขายตลอดเกม
กำไร/ขาดทุนสะสม
เหตุการณ์สำคัญ
```

พร้อม

```text
เริ่มใหม่
ย้อนต้นวัน
โหลด Auto Save ก่อนหน้า
Import Save
```

---

# การตั้งบริษัท

ไม่ใช้ “Level ถึงแล้วปลดล็อก”

เมื่อผู้เล่นโตจนการบริหารหลายสาขาเริ่มซับซ้อน สามารถเลือกเปลี่ยนรูปแบบองค์กรได้

ระบบบริษัทในอนาคตจะมี

```text
สำนักงานใหญ่
หลายสาขา
พนักงาน
ผู้จัดการ
เงินสดส่วนกลาง
Budget สาขา
Loan หลายบัญชี
Asset Management
```

แต่ Data Structure ต้องรองรับตั้งแต่ตอนสร้าง Engine

---

# ความรู้เศรษฐศาสตร์

ไม่มีบทเรียนบังคับ

ไม่มีข้อสอบ

ไม่มีคะแนนความรู้

แนวคิดที่จะเกิดจาก Gameplay ได้แก่

```text
อุปสงค์
อุปทาน
D01 Price Response E by Segment
Competition
Market Share
Marketing / Advertising / Subscriptions
ต้นทุนคงที่
ต้นทุนผันแปร
ต้นทุนเฉลี่ย
กำไร
Margin
Cash Flow
Inventory
Opportunity Cost
Productivity
Debt
Interest
Risk
Forecast
Economies of Scale
```

คำอธิบายปรากฏหลังผู้เล่นพบสิ่งนั้นจริง

---

# ระบบที่ควรเป็น Deterministic

เพื่อให้ตรวจ Bug ได้

ใช้ Seed

```text
GameSeed
Day
EventSeed
```

เช่น

```text
randomSeed =
GameSeed + Day
```

ทำให้ Day 47 ของ Save เดียวกันสามารถจำลองซ้ำได้

สำคัญมากสำหรับ Balance และ Debug

---

# D01 Customer / Market Engine — Bangkok Trial

> **Bangkok trial data:** Use file 06 §17 and the rules in file 02.

- 12 Customer Segments are the approved target. Do not use the six legacy Segment IDs / values as current D01 data.
- `MarketReferencePrice` comes from `FinalFoodQualityScore → Global Quality-Price Band` in file 08.
- `SetPrice` is unrestricted. Use integer `PriceNum` / `PriceDen` and the approved segment-specific E definition from file 02; do not use legacy `PriceFactor = PriceRatio ^ (-Elasticity)` or its clamp.
- Competition and Reputation are applied once before Store Demand. Use the approved D01 share formula and seeded integer allocation in file 02.
- `Store Demand` is Purchase Intent. Do not reapply Price, Competition, Reputation or Marketing effects in Customer / Basket / Queue / Sales.
- Demand uses the approved 12-Segment D01, Product Preference, integer PriceNum/PriceDen, Competition and Reputation rules in file 02.
- Food quality affects the Market Reference Price through the Global Quality-Price Band in file 08.
- Customer, Order and Product Units are integers. Fractional customers / units / average basket values are not allowed.
- The approved 12-Segment IDs are fixed in `02_BUSINESS_MARKET_AND_WORLD.md` (CHG-018). CHG-021 defines the target Province → Market Category → Market Area Traffic hierarchy, `dailyTraffic`, `segmentTraffic[12]` and the shared per-Segment `SegmentHourlyDistribution` for hourly Traffic allocation. Bangkok Traffic distributions and per-business parameters are in file 06 §17.

---
# Simulation Engine

UI ห้ามคำนวณเศรษฐกิจเอง

ใช้

```text
simulateDay(
  currentState,
  playerDecisions,
  rng
)
```

แล้วคืน

```text
DayResult
NextState
AccountingEntries
Events
```

หน้า UI มีหน้าที่เพียงแสดงผล

---

# โครงสร้างโปรเจกต์

Code is split into layers. Each layer has one job, and a change touches only the layer that owns it. Add a new file per system instead of growing one file past a single concern (about 300 lines is a signal to split).

| Layer | Location | Holds | Must not hold |
|---|---|---|---|
| Docs | `docs/` | Specifications 00–08, Change Log, Handoff, decision register, manifest and setup guide | Game code or data the game reads at runtime |
| Data | `data/` (JSON; see file 05 §25) | Approved balance and catalog tables keyed by Stable IDs | DOM, runtime player values, player-facing paragraphs |
| Content | `src/content/` | Player-facing Thai strings keyed by ID | Numbers, formulas |
| Engine | `src/engine/` | Pure calculation and simulation functions: input → output, seeded RNG passed in | DOM, UI state, mutation of its inputs |
| State | `src/state/` | GameState, player actions, Save Manager and migrations | HTML rendering, formulas copied from the engine |
| UI | `src/ui/` | Screens, components, input handling and rendering | Business or accounting calculations |
| Tests | `tests/` | Unit tests for engine formulas and invariants; integration tests for daily flow and Save/Load | — |
| Assets | `assets/` | Images, scene art and fonts | Code or balance data |

Flow: UI collects a decision → State calls the Engine (for example `simulateDay`) → State stores the result → UI renders it. Editing rules: a balance change edits `data/` only; a formula bug edits `src/engine/` only; a screen change edits `src/ui/` (and `src/content/` for text) only. Never calculate money, stock or scores inside a click handler. Until JSON migration is complete, the First Slice prototype may keep approved values in `src/config/`, read through one module.

**Toolchain — AUM2-CHG-078.** Vite + React + TypeScript (strict), tests with Vitest. `assets/` is the Vite public folder, so `assets/catalog/items/{prototype_id}_card.png` is served at `catalog/items/{prototype_id}_card.png` next to the page. The build uses relative paths (`base: './'`, AUM2-CHG-081) so it also runs from a play link; code builds asset URLs with `import.meta.env.BASE_URL`. Commands: `npm install`, `npm run dev` (play in the browser), `npm test`, `npm run typecheck`, `npm run build`. Styles live in `src/ui/styles/`: `index.css` imports the shared files in `shared/` (base and typography role tokens, buttons, cards, forms, shell) and one file per screen in `screens/`; screens go one file per screen under `src/ui/screens/`. UI imports the engine and state only through `src/engine/index.ts` and `src/state/index.ts`. `npm run build` writes the playable game to `dist/` from `index.html`, `src/` and `assets/` only; `docs/`, `collab/` and `data/` Markdown are never copied into `dist/` (AUM2-CHG-079). Data the game reads at runtime is imported from code, so only the imported JSON enters the bundle.

```text
/docs            specifications 00–08, AUM2_CHANGELOG, AUM2_NEXT_CHAT_HANDOFF,
                 decision register, SHA-256 manifest, local setup guide
/collab          owner notes and notes for ChatGPT
/data            businesses, products, recipes, ingredients, packaging, equipment,
                 locations, customerSegments, competitionConfig,
                 characterCreationQuestions, regulations, events
/src
  /config        interim approved values for the prototype (until JSON migration)
  /content       Thai strings by ID
  /engine        timeEngine, demandEngine, customerEngine, priceEngine,
                 marketShareEngine, advertisingEngine, inventoryEngine,
                 recipeEngine, productionEngine, orderFulfilmentEngine,
                 qualityEngine, staminaEngine, equipmentEngine, debtEngine,
                 creditEngine, accountingEngine, eventEngine, growthEngine
  /state         gameState, actions, saveManager, migrations
  /ui            newGameSetup, prologue, characterCreation, characterSummary,
                 businessSelection, locationSelection, dashboard,
                 wholesaleMarket, inventory, shopSetup, marketing, simulation,
                 accountingReport, finance, debt, growth, dialogs
/tests
/assets          fonts, intro, shop scene, equipment and item images
index.html, package.json, vite.config.ts, tsconfig.json   game build entry and config (repository root)
```

---

# New Game Setup

จาก **เกมใหม่** ให้เปิดหน้า **สร้างตัวละคร** สำหรับพิมพ์ชื่อ เลือกเพศ และเลือกภาพตัวละครจากตัวเลือกของเพศนั้น เมื่อข้อมูลครบ กด **เริ่มเกม** เพื่อเข้าฉากเปิด ใช้ภาพตัวละครที่เลือกในท่าที่ตรงกับแต่ละฉากบนภาพพื้นหลังร่วมกันตาม [ไฟล์ 01](01_CHARACTER_AND_TRAITS.md#opening-scene)

**หน้าสร้างตัวละคร (AUM2-CHG-106, ภาพตัวอย่างอนุมัติโดย Aum 2026-11-30):** หัวหน้าจอ **สร้างตัวละคร** และปุ่ม **กลับ** อยู่บนสุด ใต้หัวมีการ์ดเดียวที่เรียงจากบนลงล่างดังนี้
- ปุ่ม **ชาย** และ **หญิง** วางคู่กัน เป็นปุ่มจริงที่มีสีต่างจากการ์ด ก่อนเลือกทั้งสองปุ่มเป็นสีน้ำตาล เมื่อกดเลือก ปุ่มนั้นเปลี่ยนเป็นสีฟ้า (ชาย) หรือสีชมพู (หญิง) และอีกปุ่มจางลง หน้านี้ไม่ใช้ติ๊กถูกสีเขียว
- กรอบตัวละครกินพื้นที่ที่เหลือเกือบทั้งหมด สีพื้นของกรอบเปลี่ยนตามเพศที่เลือก แสดงตัวละครท่า 01 แบบเต็มตัวทีละรูป และเห็นตัวละครข้างเคียงจางๆ ที่ขอบซ้ายและขวา ผู้เล่นใช้นิ้วปัดซ้ายขวา หรือกดลูกศรเพื่อเปลี่ยนรูป ลูกศรซ่อนเองเมื่ออยู่รูปแรกหรือรูปสุดท้าย ใต้เท้าตัวละครมีตัวเลขลำดับ เช่น **2 / 10** ตัวละครทุกแบบแสดงสูงเท่ากัน (หัวอยู่แนวเดียวกัน เท้าอยู่บนพื้นแนวเดียวกัน) แม้ภาพต้นฉบับบางแบบมีที่ว่างเหนือหัวมากกว่า ตัวที่แสดงอยู่คือตัวที่เลือก ถ้ายังไม่ได้เลือกเพศ กรอบแสดงข้อความ **เลือกเพศด้านบน แล้วปัดเพื่อเลือกตัวละคร**
- ช่องชื่อเป็นแถวเดียว มีคำว่า **ชื่อ** อยู่ในช่อง

ปุ่ม **เริ่มเกม** อยู่ท้ายจอ กดได้เมื่อพิมพ์ชื่อและเลือกเพศแล้ว

ภาพตัวละครเก็บที่ `assets/characters/<Female|Male>-<เลขตัวละคร>-<ท่า>.webp` ตามชื่อไฟล์ที่ Aum ส่งมา ตัวละครแต่ละแบบมี 5 ท่า คือ 01 ยืน (หน้าสร้างตัวละคร) 02 ถือกล่อง 03 ก้มดูมือถือ 04 คุยโทรศัพท์ และ 05 หลังวางสาย ค่า `appearanceId` ที่บันทึกคือ `Female-03` หรือ `Male-12` เป็นต้น จำนวนตัวละครของแต่ละเพศ และตำแหน่งหัวกับเท้าของตัวละครแต่ละแบบในภาพท่า 01 (`STANDING_FIGURE` วัดจากช่องโปร่งใสของภาพ) กำหนดไว้ใน `src/ui/characters.ts` เมื่อมีตัวละครใหม่ให้เพิ่มไฟล์ แก้จำนวน และเพิ่มหนึ่งบรรทัดในตาราง (AUM2-CHG-107) ในฉากเปิด ภาพของตัวละครแต่ละแบบถูกปรับขนาดให้ตัวสูงเท่ากับ Female-02 ซึ่งเป็นตัวที่ใช้กำหนดตำแหน่งในไฟล์ 01 ภาพตัวละครทั้งหมด (ประมาณ 31 MB) โหลดล่วงหน้าเบื้องหลังหลังหน้าโหลดแรกเสร็จ เหมือนภาพอื่นของเกม (AUM2-CHG-108, Aum 2026-11-30) โดยโหลดภาพท่า 01 ของตัวละครทุกแบบก่อน (ใช้ในหน้าสร้างตัวละคร) ตามด้วยภาพฉากออฟฟิศและห้องนอน และท่า 02 ถึง 05 ของทุกแบบ นอกจากนี้ตอนกด **เริ่มเกม** เกมสั่งโหลดท่า 02 ถึง 05 ของตัวที่เลือกอีกครั้งเพื่อให้ได้ก่อน เซฟเก่าที่บันทึกรหัสภาพชั่วคราวไว้ก่อน CHG-106 จะใช้ตัวละครแบบแรกของเพศเดียวกัน

```text
เกมใหม่ → สร้างตัวละคร (ชื่อ / เพศ / รูปตัวละคร)
→ เริ่มเกม → ฉากเปิด → แบบสำรวจ Starting Traits 9 ข้อและยืนยันผล
→ ฉากธนาคาร เลือกและยืนยันระยะผ่อน 5 / 10 / 15 / 20 ปี
→ เลือกธุรกิจแรก → Business Setup / เลือกทำเล
```

ฉากธนาคารใช้มุมมองบุคคลที่หนึ่ง เจ้าหน้าที่มองตรงมาที่ผู้เล่น ใช้พื้นที่ล่างของภาพสำหรับบทสนทนาและแผนชำระตาม [บทฉากธนาคาร](01_CHARACTER_AND_TRAITS.md#ฉากธนาคาร--เลือกแผนชำระหนี้) บันทึกระยะผ่อนที่ยืนยันกับหนี้เดิมใน `finance.loans[]` ก่อนเปิดหน้าเลือกธุรกิจ

หน้าเลือกธุรกิจแสดงเงินสด (ป้าย **เงินในบัญชี**, AUM2-CHG-097) การ์ดสามธุรกิจ และปุ่มยืนยันตาม [ข้อความการ์ดในไฟล์ 01](01_CHARACTER_AND_TRAITS.md#เลือกธุรกิจเริ่มต้น) แตะการ์ดเพื่อเลือกได้ก่อนกดปุ่มเข้าสู่การตั้งร้านและเลือกทำเล

---

# Location Selection

- **ค้นหาจังหวัดไม่เจอ (AUM2-CHG-132, Aum 2026-12-02):** แสดง **ไม่พบจังหวัดนี้** ในการ์ดสีครีมขอบเข้ม ตัวหนังสือสีเข้ม ตรงที่ปกติเป็นรายชื่อจังหวัด (เดิมเป็นตัวหนังสือสีอ่อนทับภาพพื้นหลังจึงอ่านไม่ออก)

เมื่อกดเริ่มร้านจากหน้าเลือกธุรกิจ ให้เข้าสู่หน้า **เลือกทำเล** ของธุรกิจนั้น ผู้เล่นเลือก **จังหวัด → หมวดทำเล → ทำเล** จากข้อมูล 77 จังหวัดและ 5 หมวดใน [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) ดูข้อมูลที่สเปกส่วนนี้รองรับจาก [ข้อมูลทำเลร่วมทั่วประเทศ](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035)

หลังเลือกจังหวัดและหมวดทำเล หน้าแสดง **การ์ด 3 ใบ หนึ่งใบต่อหนึ่งระดับ** เรียงทอง มาตรฐาน ประหยัด ในกรอบเลื่อนเดียว ไม่มีปุ่มสลับระดับและไม่มีการเลื่อนหน้า (Aum อนุมัติ 2026-11-30, AUM2-CHG-099) ใช้ชื่อแสดงดังนี้

| Traffic Tier | ชื่อที่ผู้เล่นเห็น |
|---|---|
| High | **ทำเลทอง** |
| Medium | **ทำเลมาตรฐาน** |
| Low | **ทำเลประหยัด** |

ทำเลทุกใบในระดับเดียวกันของจังหวัดและหมวดเดียวกันมีจำนวนคนผ่านฐาน ค่าเช่า เงินประกัน และเวลาเปิดเท่ากัน ต่างกันที่จำนวนคู่แข่งที่สุ่มต่อทำเลเท่านั้น การ์ดจึงแสดง **ชื่อระดับ จำนวนคนผ่านฐานต่อวัน ค่าเช่าต่อวัน เงินประกัน เวลาเปิดที่ทำเลอนุญาต จำนวนคู่แข่งโดยประมาณของระดับ (เช่น ประมาณ 4–7 ร้าน ไม่บอกโอกาสที่สุ่ม) และช่อง ทำเลของฉัน** ค่ามาจากตัวอย่างทำเลที่สร้างด้วย Game Seed และ config ของ Career นั้น จำนวนโดยประมาณคือจำนวนน้อยสุดถึงมากสุดใน `competitorOdds` ของ `data/market_areas.json` (AUM2-CHG-110)

ช่อง **ทำเลของฉัน** แสดง `สาขาที่ผู้เล่นมีในระดับนี้ / จำนวนทำเลทั้งหมดของระดับนี้ในจังหวัดและหมวดนี้` เช่น `0 / 27` ก่อนเลือกและ `1 / 27` หลังมีหนึ่งสาขา รายการสาขาของผู้เล่นเก็บเป็นลิสต์ id ของทำเลใน Career (`GameState.branchAreaIds`) เพื่อรองรับหลายสาขาในอนาคต ตอนนี้ยังไม่มีปุ่มเพิ่มสาขา และ Career เก่าที่ไม่มีลิสต์ใช้ `marketArea` เดิมเป็นสาขาเดียว กด **เลือกทำเลนี้** ที่การ์ดใด เกมให้ทำเลแรกของระดับนั้นที่ผู้เล่นยังไม่มี ผู้เล่นเลือกจำนวนคู่แข่งเองไม่ได้ จำนวนจริงเป็นค่าที่สุ่มไว้ของทำเลนั้นตาม Game Seed ถ้าผู้เล่นมีครบทุกทำเลของระดับนั้นแล้ว ปุ่มปิดและการ์ดแสดง **เลือกครบทุกทำเลแล้ว**

**ภาพย่านและระดับทำเล (AUM2-CHG-116, Aum 2026-12-01):** การ์ดหมวดทำเลจัดตามภาพตัวอย่างของ Aum (15:51 น.) โดยวัดจากการ์ดตัวอย่าง (กว้าง 318 px) แล้วคงสัดส่วนเดิมด้วยหน่วย cqw (1cqw = 1% ของความกว้างการ์ด): ภาพย่านเป็นแถบยาววางอยู่บนการ์ดและทับขอบบนของการ์ด ปลายซ้ายและขวาของภาพอยู่ที่ขอบซ้ายและขวาของการ์ด โดยขอบขาวของสติกเกอร์นูนเลยออกนอกขอบการ์ดเล็กน้อย (ข้างละ 5.5 px จาก 318 px) ใต้ภาพเป็นแถบชื่อทรงแคปซูลสีขาวขอบเข้มเต็มความกว้างการ์ด ชื่อย่านอยู่กลางแถบ ใต้แถบเป็นคำอธิบายลักษณะเด่นของย่าน (`content.location.categoryDescriptions`) และจำนวนทำเลชิดขวาด้านล่าง ตัวอักษรคำอธิบายเล็กกว่าตัวอย่างและระยะต่างๆ บีบให้กระชับขึ้นตามที่ Aum สั่ง (16:04 น. ประหยัดพื้นที่) สีใช้สีเดิมของหน้าเลือกทำเล ภาพกับการ์ดเป็นปุ่มเดียวกัน ภาพย่านทั้ง 5 ภาพตัดจากภาพชุดล่าสุดของ Aum (ภาพแถบยาว 15:51 น.) ภาพชุดก่อนหน้าลบทิ้งทั้งหมด คำอธิบายใช้ตัวคั่นคำแบบไม่ตัดบรรทัด (word joiner) ให้คำประสม เช่น สามทุ่ม นักชิม ไม่ถูกตัดกลางคำ การ์ดระดับทำเลมีภาพระดับ (ประหยัด มาตรฐาน ทอง) อยู่มุมซ้ายบนของการ์ด วางบนการ์ดสีอ่อนของตัวเอง (สี่เหลี่ยมมุมมน 84 px สีขาวครีม ขอบบางสีอ่อน) ข้างภาพมีเพียงป้ายระดับสี ไม่มีชื่อระดับซ้ำเป็นตัวหนังสือธรรมดา (AUM2-CHG-117, Aum 16:10 และ 16:16 น.) ภาพทั้งหมดเก็บที่ `assets/ui/locations/` ถ้าภาพโหลดไม่ได้ การ์ดก็ยังแสดงได้

**สัดส่วนลูกค้า (AUM2-CHG-116, Aum 2026-12-01):** สัดส่วนกลุ่มลูกค้ามาจาก `segmentCompositionPct` ของหมวดทำเล ([Balance Config §17](06_BALANCE_CONFIG_V1.md)) ทุกระดับในหมวดเดียวกันจึงเท่ากัน แสดงเฉพาะหน้าเลือกระดับทำเล (หน้าเลือกหมวดทำเลไม่แสดง) เหนือการ์ดระดับมีกล่อง **สัดส่วนกลุ่มลูกค้าที่ผ่านทำเลนี้** แบบเดียวกับกล่องในแท็บภาพรวม (หัวเส้นประ 12 กลุ่ม 2 คอลัมน์ เรียงจากมากไปน้อย แถวละ ภาพกลุ่มลูกค้าขนาดเล็กหน้าชื่อเหมือนอีโมจิ ชื่อ และเปอร์เซ็นต์สีน้ำตาลส้ม ไม่มีแถบ เปอร์เซ็นต์อยู่ถัดจากชื่อที่ยาวที่สุดของคอลัมน์ทันที และสองคอลัมน์จัดกลางให้ระยะซ้ายขวาเท่ากัน (Aum: "เอาอีหลอดนี้ออกไป")) ใช้สีธีมของหน้าเลือกทำเล (พื้นครีม หัวสีน้ำตาลอ่อน ขอบเข้ม) ไม่ใช้สีฟ้าของหน้าการตลาด ภาพอยู่ที่ `assets/ui/segments/segment_<SegmentID>.webp` ตัดจากชุดภาพกลุ่มลูกค้าของ Aum ถ้าภาพโหลดไม่ได้จะแสดงแค่ชื่อ

**ขนาดร้านและแท็กธุรกิจ (AUM2-CHG-152, Aum 2026-12-05):** การ์ดธุรกิจในหน้าเลือกธุรกิจมีป้ายแท็ก **Takeaway** (สีส้ม) หรือ **Dine-in** (สีเขียวน้ำทะเล) ชิดขวาข้างชื่อธุรกิจ หน้าเลือกระดับทำเลแสดงเฉพาะขนาดร้านที่แท็กของธุรกิจเลือกได้ ([Balance Config ขนาดร้าน](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035)) ถ้าเลือกได้มากกว่าหนึ่งขนาด จะมีแถวปุ่มขนาด (เช่น ร้าน 20 ตร.ม. / ร้าน 40 ตร.ม. / ร้าน 80 ตร.ม.) ใต้กล่องสัดส่วนลูกค้า ปุ่มที่เลือกเป็นสีฟ้า ถ้าเลือกได้ขนาดเดียว (Takeaway มีแค่ 10 ตร.ม.) ไม่มีแถวปุ่ม การ์ดระดับทำเลทุกใบมีป้าย **ร้าน xx ตร.ม.** ชิดขวาบนของการ์ด ค่าเช่าและเงินประกันบนการ์ดเป็นของขนาดนั้น ไม่มีข้อความอธิบายกติกาขนาดในเกม หน้าย้ายร้านใช้หน้าเลือกทำเลเดียวกัน จึงเลือกขนาดตอนย้ายได้ตามแท็กเช่นกัน ขนาดที่เลือกเก็บใน `BranchMarketArea.shopSizeSqm` (สาขาที่ตั้งก่อน CHG-152 นับเป็น 10 ตร.ม.)

เมื่อกด **เลือกทำเลนี้** ให้เปิดหน้า **ตั้งชื่อร้าน** แสดงธุรกิจและทำเลที่เลือก พร้อมช่องกรอก **ชื่อร้าน** และปุ่ม **ยืนยันตั้งร้าน** การกดยืนยันด้วยชื่อร้านที่กรอกแล้วจึงบันทึกชื่อกับสาขา ผูกทำเลที่ยืนยัน บันทึกเงินประกันตามกติกาบัญชี และทำ Auto Save ตาม [Save System](#save-system) จากนั้นเข้าสู่ **Shop Overview** เพื่อซื้อและติดตั้งอุปกรณ์

---

# Equipment Purchase and Installation

After **ยืนยันตั้งร้าน**, open **Shop Overview**. Equipment is bought and installed only through [Shop Overview and Decoration Mode](#shop-overview-and-decoration-mode--owner-approved-shop-design): enter Decoration Mode, tap a `+` marker on the 2D shop scene, choose a compatible model, confirm, and the Scene Image appears at that point. There is no separate equipment-select or shop page. Locked points and their unlocks follow that section.

If the point is occupied, the previous item moves to the Central Inventory Bag in the same transaction and keeps its accounting data and item identity. When the bag is full, display **ต้องมีช่องว่าง 1 ช่องเพื่อเก็บเครื่องเดิม** and preserve cash and both placement states. See [installation rules](02_BUSINESS_MARKET_AND_WORLD.md#equipment-templates-and-installation).

Installed equipment appears in the shop scene. Decoration Mode has the equipment and placement details, including items stored in the Central Inventory Bag. Save equipment item references, position, point unlocks and production assignments as part of the Career state.

---

# Menu and Recipe Setup Screen

หลังซื้อและติดตั้งอุปกรณ์ ให้เข้าสู่หน้า **จัดการเมนูและสูตร** ก่อนเข้าตลาดค้าส่ง

- ผู้เล่นกด **เพิ่มเมนู** เพื่อเพิ่มเมนูที่ต้องการขายในสาขานั้น แล้วสร้าง Recipe ของเมนูนั้น
- เมนูวันแรกของร้านหมูปิ้งประกอบด้วยหมูปิ้งต้นตำรับ หมูปิ้งนมสด และหมูปิ้งพริกไทยดำ
- หนึ่งเมนูมี Recipe ที่บันทึกใช้งานอยู่ได้เพียงหนึ่งสูตร ผู้เล่นเลือก Ingredient Option ของแต่ละรายการแยกกันในแต่ละเมนู แล้วบันทึกสูตร; เลือก Packaging Primary Option (Box/Cup) และ Bag Option แยกกันใน Recipe ด้วย อย่างละ 1 ชิ้นต่อ Product Unit. หากขาด Primary หรือ Bag อย่างใดอย่างหนึ่ง ผลิต Product Unit ไม่ได้.
- สูตรที่บันทึกไว้ถูกใช้ทุกครั้งที่ผลิตจนกว่าผู้เล่นจะเข้าไปแก้ไขสูตร ไม่เลือกวัตถุดิบใหม่ในแต่ละ Batch และไม่เก็บหลายสูตรให้เมนูเดียวสลับใช้
- ปริมาณวัตถุดิบต่อ Product Unit เป็นไปตามข้อมูล Recipe ของเมนู. Recipe Setup แสดงเฉพาะ Options ใน [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1) ของ Product นั้น และบันทึก Option แยกตามช่องวัตถุดิบ.
- หน้าเดียวกันมี Branch Topping Activation รายชนิดตาม [Global Topping System V1](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1). แสดง Catalog และราคาบวกเพิ่มตาม Config. ใช้กับ Smoothie 10 และ Bingsu 3 Products ที่รองรับทั้งหกชนิด. Primary Production Actor ของเครื่องดื่มทำ Topping และใช้ SP02 ในงานเดิม. First Slice ใช้ Recipe ไข่เดิมและไม่มี Extra Egg UI หรือ Modifier.
- แบบช่องสูตร (Aum อนุมัติ 2026-11-28): การ์ดเมนูแสดงภาพเมนูเล็กข้างชื่อและป้ายสถานะ ใต้หัวการ์ดเป็นแถวช่องเดียวต่อหนึ่งส่วนของสูตร (ช่องวัตถุดิบตามสูตร แล้ว **กล่อง** และ **ถุง**) คั่นด้วยเครื่องหมาย **+** การ์ดช่องทุกใบขนาดเท่ากันทุกเมนู กว้าง 88 px (ชื่อตัวเลือกที่ยาวที่สุดของเมนูหมูปิ้งขึ้นครบใน 1 บรรทัด) แบ่ง 2 ส่วน ส่วนบนกรอบภาพสูง 52 px ส่วนล่างแถบข้อความ 1 บรรทัดสูง 16 px ตัวอักษรห่างขอบบนและล่างเท่ากัน บนพื้นสีม่วงลาเวนเดอร์อ่อน (ต่างโทนจากพื้นครีม ไม่ฉูดฉาด ช่องว่างใช้ม่วงจางกว่า) ถ้าอนาคตมีชื่อยาวเกินการ์ดจะตัดท้ายเป็น … ขนาดการ์ด กรอบภาพ และแถบข้อความขยายตามขนาดตัวอักษรของเกม (ซึ่งขยายตามความกว้างจอ) ตัวเลข 88/52/16 px คือขนาดบนจอกว้าง 390 px จอกว้างกว่านั้นการ์ดใหญ่ขึ้นในสัดส่วนเดียวกัน (Aum 2026-11-28) ไม่มีข้อความเหนือหรือใต้การ์ด ช่องที่ยังว่างเป็นกรอบเส้นประ กรอบภาพแสดง **+** และปริมาณในสูตร (เช่น **80 กรัม**, **15 มล.**, กล่องและถุง **1 ใบ**) แถบข้อความแสดงชื่อช่อง เมื่อเลือกแล้วกรอบภาพแสดงภาพ แถบข้อความแสดงชื่อที่เลือก ไม่แสดงปริมาณ แถวช่องเลื่อนข้างด้วยการปาดนิ้ว บนจอ 390 px เห็นราว 3 ใบครึ่ง หน้าเมนูมีขอบซ้ายขวาของจอ 4 px และขอบในของกรอบและการ์ดเมนูแบบแคบ
- แตะช่องเพื่อเปิดหน้าต่าง **{ชื่อเมนู} · เลือก{ชื่อช่อง}** ที่แสดงเฉพาะตัวเลือกที่ใช้ได้ของช่องนั้น พร้อมภาพ ชื่อ ผลของตัวเลือก และราคาตลาดวันนี้ต่อหน่วยซื้อ ผลของวัตถุดิบคือ **ความอร่อย +X** (คะแนนวัตถุดิบตามสูตรไฟล์ 06 CHG-048 ที่ปริมาณในสูตร) กล่องและถุงคือ **ความน่าซื้อ +X** (PackagingPreferenceBonus เกรด 1–4 = +0/+1/+2/+3 ไฟล์ 02 Product Preference) ตัวเลือกที่เลือกอยู่เป็นการ์ดขอบเขียวมีเครื่องหมายถูกสีเขียวที่มุมขวาบน แตะตัวเลือกแล้วหน้าต่างปิดเอง ปุ่ม **ยกเลิก** ปิดโดยไม่เปลี่ยน ใช้คำว่า **ความอร่อย** แทน "คะแนนคุณภาพอาหาร" ทั้งเกม
- หน้าจอใน First Slice (AUM2-CHG-081): หน้าร้านกด **ไปจัดการเมนู** แล้วเข้าหน้านี้ ปุ่ม **+ เพิ่มเมนู** เปิดหน้าต่าง **เลือกเมนูที่จะเพิ่ม** แต่ละเมนูเป็นการ์ดที่มีป้าย **บันทึกสูตรแล้ว** / **ยังไม่บันทึกสูตร** เลือกตัวเลือกวัตถุดิบทีละช่อง เลือก **กล่อง** หนึ่งแบบและ **ถุง** หนึ่งแบบ แล้วกด **บันทึกสูตร** ปุ่ม **ไปตลาดค้าส่ง** อยู่ท้ายจอ กดได้เมื่อบันทึกสูตรแล้วอย่างน้อย 1 เมนู ใต้ปุ่มแสดง **ใช้เวลา 2 ชั่วโมงในเกมต่อครั้ง** หรือ **บันทึกสูตรอย่างน้อย 1 เมนูก่อน**
- เมนูที่ผู้เล่นเพิ่มและบันทึกสูตรแล้วจะเป็นแหล่งข้อมูลสำหรับตัวกรอง **ของที่ร้านนี้ใช้** ในตลาดค้าส่ง รวม Option ที่เลือกจริง. เมื่อ Stock ไม่พอให้คง Option ของ Recipe และใช้กฎ Fulfilment ในไฟล์ 03.

---

# Dine-in shops, sticky rice, market filter and name labels — AUM2-CHG-156

Approved by Aum 2026-12-05/06 (shop-size design §2 and §4, answers 1, 6, 9, 10 and 11 of `aum2-new-menus/new-menus-gap-summary-v1.md`).

- **Business Select** lists all 7 businesses from `data/businesses/` in their `order`, each with its Takeaway / Dine-in tag; a Dine-in business offers 10 / 20 / 40 / 80 m² on the location page.
- **Decoration Mode:** a dine-in shop (20 / 40 / 80 m²) shows a row of buttons ชุดจานชาม, เครื่องล้างจาน, โต๊ะ 1 … โต๊ะ N (✓ when the item is there) over the top of the scene, under the theme button, until table points get places on the scene; tapping one opens the model sheet with the table TB01 (นั่งได้ 4 คน). Espresso machines show ชงได้ N แก้ว/ชม., the mortar ตำได้ N จาน/ชม.
- **Menu and recipe page:** Isan and Northern shops have a card ข้าวเหนียวที่ร้านใช้ listing plain, black and butterfly-pea sticky rice with stars and the price per portion (ขายที่ละ N บาท); ใช้ picks one (one choice for every same-type branch after the company is registered). The note says each order takes rice and that without rice the customer does not buy.
- **Daily Summary:** a dine-in business's first card adds the line นั่งกิน · ซื้อกลับ · เซอร์วิสชาร์จ under ยอดขาย, and a card นั่งกินและซื้อกลับ lists ลูกค้านั่งกิน, ยอดขายนั่งกิน, เซอร์วิสชาร์จ 10%, ยอดขายซื้อกลับ (everything else, Delivery included) and, in red, ลูกค้าที่ไม่มีที่นั่ง. When the branch shown has no working dish set or dishwasher, a note under the card names what it lacks: ร้านยังไม่มีชุดจานชามและเครื่องล้างจาน ลูกค้าจึงนั่งกินที่ร้านไม่ได้. The sticky-rice row in the per-menu table counts ที่ (portions); when rice ran out a note says how many orders were lost.
- **Wholesale Market:** three tabs ของที่ร้านนี้ใช้ / ของธุรกิจนี้ / ดูทั้งหมด; ดูทั้งหมด shows every item in the market, ingredients grouped by the 9 categories of `data/ingredients/`.
- **Pictures not yet drawn:** a picture that is not in `assets/` is not requested; its frame shows the item's Thai name (menu, ingredient, packaging, machine) in bold, or the code when the item has no name.
- **Moving to a smaller shop:** the relocation confirmation adds ของที่ร้านใหม่ไม่มีที่วาง (each table: เข้ากระเป๋ากลาง or ขายได้ N บาท) and, when the new size has fewer staff slots, a list of employees to tap (อยู่ต่อ / ไปรอสาขา); ยืนยันย้ายร้าน stays grey until exactly as many as the slots are picked.

# Random Events UI — AUM2-CHG-131

ตามภาพตัวอย่างที่ Aum เห็นชอบ 2026-12-02 (`aum2-events/mockups/` ในโฟลเดอร์ไฟล์ของโปรเจกต์):

- **การ์ดข่าวเช้านี้** เด้งบนหน้าร้านในวันที่มีเรื่องใหม่ หัวแดง ไอคอนหนังสือพิมพ์ และวันที่ แต่ละแถวมีไอคอน ชื่อ เรื่องเล่า และผลเป็นตัวเลข สีแถว แดง = ร้าย เขียว = ดี ม่วง = กำลังจะมา เทา = ไม่มีผลกับทำเลนี้ เรียง ต้องเลือก > ร้าย > ดี > กำลังจะมา ป้าย: "เหลืออีก N วัน" / "เริ่ม 15 ม.ค." / "เกิดแล้ว" / "ต้องเลือก" ปุ่ม **รับทราบ** ปิดการ์ด เหตุการณ์ที่เตือนล่วงหน้าขึ้นการ์ดในวันประกาศและวันเริ่ม
- **ขอขึ้นค่าแรง** แสดงปุ่มเขียว **ยอมจ่าย** (กำลังใจเพิ่ม 2) และปุ่มแดง **ไม่ยอม** (กำลังใจลด 5, Aum ปรับจาก 20 เมื่อ 2026-12-02) แทนปุ่มรับทราบ ต้องเลือกก่อนจึงปิดการ์ดได้
- **ปฏิทิน (Aum 2026-12-02 แทนไอคอนบนภาพร้าน):** ภาพร้านไม่มีไอคอนเหตุการณ์ ช่อง **วันที่** บนแถวสถานะมีจุดแดงบอกจำนวนเหตุการณ์ที่มีผลอยู่รวมกับที่กำลังจะมา (ไม่แสดงเมื่อเป็น 0) แตะช่องวันที่เปิดการ์ด **ปฏิทิน** หัวส้มพร้อมไอคอนเทศกาลและวันหยุด ชื่อเดือนปี และปุ่ม ‹ › เปลี่ยนเดือน (ย้อนก่อนเดือนแรกของเกมไม่ได้) ตาราง 7 คอลัมน์บนพื้นสีไม้น้ำตาลทอง ชื่อวัน อา–ส เป็นป้ายนูนมีขอบและเงา สีประจำวันแบบไทย (อาทิตย์แดง จันทร์เหลือง อังคารชมพู พุธเขียว พฤหัสส้ม ศุกร์ฟ้า เสาร์ม่วง, Aum 2026-12-02) ช่องวันเป็นปุ่มนูนมีเงาด้านล่าง ช่องก่อนวันที่ 1 เป็นกรอบเส้นประจาง แสดงไอคอนซ้อนกันได้สูงสุด 3 อัน **เฉพาะเหตุการณ์ที่เกิดขึ้นแล้ว** (วันเริ่มไม่เกินวันนี้) วงแดง = ร้าย วงเขียว = ดี ไม่มีไอคอนของเหตุการณ์ที่ยังไม่เริ่ม วันหยุดตามปฏิทินและวันเงินเดือนออกก็ขึ้นเมื่อถึงวันประกาศแล้วเท่านั้น วันที่ผ่านไปแล้วสีเทาน้ำตาล วันนี้กรอบน้ำเงิน วันที่เลือกสีเหลืองอ่อนกรอบเข้ม ใต้ตารางมีคำอธิบายสี แดง ร้าย / เขียว ดี / ม่วง กำลังจะมา แล้วชื่อวันที่เลือก ("(วันนี้)" เมื่อเป็นวันนี้) และรายการแบบเดียวกับการ์ดข่าว: เหตุการณ์ของวันนั้น และเหตุการณ์ที่กำลังจะมาเป็นแถวม่วงป้าย "เริ่ม 14 ม.ค." (วันนี้แสดงที่กำลังจะมาทั้งหมด วันในอนาคตแสดงที่คลุมวันนั้น) เหตุการณ์ที่จบแล้วป้าย "จบแล้ว" ไม่มีเหตุการณ์แสดง "ไม่มีเหตุการณ์ในวันที่เลือก" ปุ่ม **ปิด** ท้ายการ์ด การ์ดข่าวเช้านี้ยังเด้งบนหน้าร้านในวันที่มีเรื่องใหม่เหมือนเดิม
- **ตลาดค้าส่ง** มีแถบเหตุการณ์ด้านบนรายการ ราคาที่เปลี่ยนแสดงราคาเดิมขีดฆ่า ราคาวันนี้ และป้าย "แพงขึ้น 20%" (แดง) / "ถูกลง 15%" (เขียว) / "หน้าผลผลิต ถูกลง 30%" ของที่ส่งล่าช้าแสดง "วันนี้ไม่มีขาย" ไม่มีปุ่มเพิ่มจำนวน และการจ่ายเงินแจ้งเหตุ ข้อความเวลาเดินทางแสดง 3 ชั่วโมงในวันจราจรติดขัด
- **ขายของวันนี้** มีไอคอนเหตุการณ์ของวันข้างป้ายอากาศ ชั่วโมงที่ขายไม่ได้เป็นแถวสีแดง "ไฟดับ ขายไม่ได้" / "น้ำไม่ไหล ขายไม่ได้"
- **สรุปวัน** มีการ์ดหนึ่งบรรทัด (ไอคอน + ประโยค) ว่าเหตุการณ์ทำให้ลูกค้าเลือกร้านเพิ่มหรือลดประมาณกี่คน หรือร้านเปิดไม่ได้เพราะน้ำท่วม
- **ช่องอากาศ** บนแถวสถานะแตะได้ เปิดการ์ด "อากาศวันนี้" พร้อมเรื่องเล่า อากาศ 7 แบบใช้ไอคอน: แดดดี weather_sunny / ปกติ weather_rain / ฝนตกหนัก weather_storm / ร้อนจัด weather_hot / หนาวเย็น weather_cold / พายุ weather_storm / ฝุ่นควัน smog_pollution
- ไอคอนเหตุการณ์ 34 ไฟล์ใหม่อยู่ใน `assets/ui/icons/` และอยู่ในรายการโหลดล่วงหน้า ข้อความหน้าจออยู่ใน `src/content/events.ts` ส่วนชื่อ เรื่องเล่า และผลอยู่ใน `data/events.json`
- **Save:** `GameState.events` (รายการเหตุการณ์ วันจบล่าสุดของแต่ละเหตุการณ์ ข่าวของเช้า คำขอขึ้นค่าแรงที่รอตอบ พนักงานป่วยวันนี้ ของเสียจากเหตุการณ์ การปรับดอกเบี้ย จำนวนครั้งที่ค่าเช่าขึ้น และ `history` เหตุการณ์สุ่มที่จบแล้วสำหรับแสดงในปฏิทิน) / `Employee.wageRaiseThb`, `lastWageRequestDay` / `HourLog.blockedBy` / `DayReport.eventIds`, `eventCustomerDelta`, `closedByEvent` ทุกช่องเป็นตัวเลือก เซฟเก่าโหลดได้และเริ่มโดยไม่มีเหตุการณ์สุ่ม (เหตุการณ์ปฏิทินคิดจากวันที่จึงมีผลทันที)

# Wholesale Market Screen

- ท้ายหน้ามีปุ่ม **ตั้งราคาขาย** (AUM2-CHG-100 แทนปุ่ม **ไปตลาดค้าส่ง** เดิม) กดได้เมื่อบันทึกสูตรแล้วอย่างน้อย 1 เมนู เปิดหน้าตั้งราคาขาย ตลาดค้าส่งเข้าจากปุ่ม **ตลาด** ในแถบเมนูล่าง ใช้เวลา **2 ชั่วโมงในเกมต่อครั้ง** ตาม [กติกาเวลาไปตลาด](02_BUSINESS_MARKET_AND_WORLD.md#เวลาไปตลาด)
- ด้านบนของหน้าตลาดแสดงเงินที่ใช้ซื้อได้และช่องว่างในกระเป๋ากลาง เมื่อเข้าจากร้านให้เริ่มที่ **ของที่ร้านนี้ใช้** และมีปุ่มสลับไป **สินค้าทั้งหมด** ตาม [กติกาตัวกรองตลาด](02_BUSINESS_MARKET_AND_WORLD.md#การซื้อสินค้าในตลาดค้าส่ง)
- หน้ารายละเอียดสินค้าแสดงชื่อที่ระบุชนิดหรือส่วนของตัวเลือกซื้อ เช่น คอหมู หรือสันนอกหมู ราคาวันนี้ต่อหน่วยซื้อ ยอดคงเหลือของผู้เล่น และกราฟราคาวัตถุดิบย้อนหลัง 7 วัน ตาม [กติกาประวัติราคา](02_BUSINESS_MARKET_AND_WORLD.md#ราคาย้อนหลัง) หน้ารายละเอียดใช้ดูข้อมูลอย่างเดียว ส่วนการเลือกจำนวนใส่ตะกร้าทำที่ปุ่ม − / + ในแต่ละแถวของรายการ (AUM2-CHG-086)
- เปิดตะกร้าเพื่อตรวจรายการ จำนวน และราคารวม จากนั้นกด **จ่ายเงิน** ครั้งเดียว เมื่อสำเร็จสินค้าทั้งหมดเข้ากระเป๋ากลางตาม [กติกาการซื้อ](02_BUSINESS_MARKET_AND_WORLD.md#การซื้อสินค้าในตลาดค้าส่ง)
- **ซื้อเหมือนครั้งก่อน (AUM2-CHG-101, Aum อนุมัติภาพตัวอย่าง 2026-11-30):** ท้ายจอมีปุ่มหลัก **ซื้อเหมือนครั้งก่อน** อยู่ข้าง **ตะกร้า (n)** กดแล้วตะกร้าถูกแทนที่ด้วยรายการและจำนวนเดียวกับการ **จ่ายเงิน** ครั้งล่าสุด (อ่านจากบันทึกบัญชี `wholesale_purchase` ล่าสุด จึงใช้กับเซฟเก่าได้) คิดราคาของวันนี้ แล้วเปิดหน้าตะกร้าพร้อมข้อความ **ใส่รายการเหมือนครั้งก่อนแล้ว ราคาเป็นราคาวันนี้ ตรวจแล้วกดจ่ายเงินได้เลย** ผู้เล่นปรับจำนวนหรือเอาออกได้ก่อนจ่าย การจ่ายใช้กติกาเงินและช่องกระเป๋าเดิม ปุ่มกดไม่ได้เมื่อยังไม่เคยจ่ายเงินที่ตลาด
- หน้าจอใน First Slice (AUM2-CHG-081): หัวจอคงที่ **ตลาดค้าส่ง** (Header แบบใหม่ตั้งแต่ AUM2-CHG-097) แสดง **เงินในบัญชี** และ **กระเป๋า ใช้ X/Y ช่อง** ใต้หัวจอมีปุ่มสลับ **ของที่ร้านนี้ใช้** / **สินค้าทั้งหมด** รายการแบ่งกลุ่ม **วัตถุดิบ** / **บรรจุภัณฑ์** เลื่อนได้ภายในกรอบ แต่ละแถวแสดงชื่อ ราคาต่อหน่วยซื้อ (กก./ลิตร/แพ็ก) และ **มีอยู่** แตะแถวเพื่อเปิดรายละเอียด (ราคาวันนี้ กราฟราคาย้อนหลังเท่าที่มีวันจริงสูงสุด 7 วัน ปุ่ม − / + เลือกจำนวน **ใส่ตะกร้า**) ท้ายจอมี **ใช้เวลา 2 ชั่วโมงในเกมต่อครั้ง** และ **ตะกร้า (n)** ใต้นั้นเป็นแถบเมนูล่าง (ปุ่ม **ตลาด** เป็นปุ่มที่เลือกอยู่) ปุ่มบนซ้ายของหัวจอคือ **‹ กลับ** พากลับหน้าร้าน (AUM2-CHG-100 เดิม **ออกจากตลาด** และมีปุ่ม **ไปตั้งราคาขาย**) ในตะกร้าปรับจำนวนหรือ **เอาออก** ได้ แล้ว **จ่ายเงิน** ครั้งเดียว ถ้าเงินไม่พอหรือช่องกระเป๋าไม่พอจะไม่ซื้อเลยสักรายการและแจ้งว่าขาดเท่าไร. V1 ใช้ BasePrice เพราะยังไม่เปิดการปรับราคารายวัน และยังไม่มีนาฬิกาในเกม จึงยังไม่หักเวลา 2 ชั่วโมง. บรรจุภัณฑ์แต่ละชนิดในกระเป๋ากลางนับเป็นหนึ่ง Stack เหมือนวัตถุดิบ.
- แบบกระชับ (Aum อนุมัติ 2026-11-28): **เงินในบัญชี** (AUM2-CHG-097) และ **กระเป๋า** เป็นป้ายบรรทัดเดียวใต้หัวจอ ปุ่มสลับเตี้ยลง แต่ละแถวสินค้าเป็นบรรทัดเดียว (ภาพ ชื่อพร้อม **มีอยู่** ใต้ชื่อ ราคาชิดขวา) รายละเอียดสินค้าวางภาพข้างชื่อ ราคาวันนี้ และ **มีอยู่** กราฟเตี้ยลง และ **จำนวน** ปุ่ม − / + กับยอดรวมอยู่แถวเดียว ตะกร้าแสดงแถวละหนึ่งรายการพร้อมภาพเล็ก
- ตลาดค้าส่งแบบที่ 2 (AUM2-CHG-086, Aum อนุมัติจาก mockup 2026-11-29): ข้อนี้แทนส่วนที่ขัดกันในสองข้อบน
  - **แถวรายการ:** ภาพ 56 × 56 px สูงเท่าแถว ชื่อและ **มีอยู่** อยู่ถัดภาพ ด้านขวามี **ราคา X บาท/กก.** (หรือ /ลิตร, /แพ็ก (100 ชิ้น)) อยู่เหนือปุ่ม − / + สีพาสเทล (− ฟ้า `#dbe7ff`, + ม่วง `#e6dcff`, ขอบ `#5b6fb5`) ปุ่มตั้งจำนวนในตะกร้าโดยตรงทีละ 1 หน่วยซื้อ (กก./ลิตร/แพ็ก) ลดถึง 0 คือเอาออกจากตะกร้า แถวที่อยู่ในตะกร้ามีขอบเขียว และ **ตะกร้า (n)** นับจำนวนรายการ แตะภาพหรือชื่อเพื่อเปิดรายละเอียด
  - **รายละเอียดสินค้า:** ดูข้อมูลอย่างเดียว ไม่มีปุ่ม − / + และไม่มี **ใส่ตะกร้า** ด้านบนเป็นการ์ดม่วงพาสเทล `#e9e1ff` กรอบเดียว สูงเท่าภาพ (ภาพซ้ายไม่มีกรอบซ้อน) ด้านขวามีชื่อ **ราคาวันนี้** ตัวเลขใหญ่ตามด้วยหน่วย และ **มีอยู่** เป็นตัวหนังสือบนพื้นการ์ดโดยไม่มีกรอบ ใต้การ์ดเป็นป้ายสูงเท่ากัน ตัวหนังสืออยู่กึ่งกลาง: วัตถุดิบแสดง ดาว (เหลือง) และ **ของสด** (เขียว) / **ของแห้ง** (ส้ม) ตาม `storageClass` ไม่แสดงความอร่อย เพราะคะแนนขึ้นกับปริมาณในสูตรของแต่ละเมนู ดูได้ในหน้าเลือกสูตร (Aum 2026-11-29) ส่วนบรรจุภัณฑ์แสดง **ความน่าซื้อ +N** (ฟ้า) จาก `preferenceBonus` ต่อด้วยกล่องคำอธิบายพื้นขาวแถบฟ้าด้านซ้าย ตัวหนังสือสีเดียว ตาม [คำอธิบายสินค้า](06_BALANCE_CONFIG_V1.md#คำอธิบายสินค้าในตลาดค้าส่ง--aum2-chg-086) (ไม่มีคำอธิบายก็ไม่แสดงกล่อง) จากนั้น **ราคาย้อนหลัง 7 วัน** และปุ่ม **ปิด** ปุ่มเดียว
  - หน้าตะกร้าเหมือนเดิม

---

# Sell Price Screen

หน้า **ตั้งราคาขาย** ระบุเมนูและหน่วยขาย มีช่องกรอก **ราคาขาย** กับปุ่ม **บันทึกราคาขาย** โดยแสดงต้นทุน คุณภาพ และราคาอ้างอิงก่อนให้ผู้เล่นกรอกราคาเอง

| ข้อมูล | แหล่งคำนวณ |
|---|---|
| **ต้นทุนวัตถุดิบต่อหน่วย** | ใช้ปริมาณวัตถุดิบต่อหน่วยขายจากสูตรและต้นทุนสต็อกจริงที่ระบบใช้ |
| **Packaging Cost** | รวมต้นทุน Primary Box/Cup + Bag ตาม Options ที่เลือกและต้นทุนล็อตจริง |
| **ราคาอ้างอิง** | ใช้ IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus (SP03 เฉพาะ 3 Cold Press SKUs) แล้วอ่าน [Global Quality-Price Band](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#19-global-quality-score--market-reference-price) |
| **Estimated unit cost** | Ingredient Cost + Packaging Cost |
| **FinalFoodQualityScore** | คะแนนจากระบบเกมตาม file 08; แสดง FOOD ของ Actor และ SP03 bonus เมื่อเข้าเงื่อนไข |
| **กำไรต่อหน่วย** | SetPrice ที่ผู้เล่นกรอก − estimated unit cost (Ingredient Cost + Packaging Cost); คำนวณใหม่ทันทีเมื่อแก้ราคาและใช้ผลลบได้ |

ตัวเลขบนหน้าจอมาจากข้อมูลของเมนูและสาขาในเกม เมื่อข้อมูลคำนวณยังไม่พร้อม ให้แสดงว่าค่านั้นยังคำนวณไม่ได้ ผู้เล่นกำหนด SetPrice เองทุก Product ในแต่ละ Branch หลังเห็นต้นทุนและ MarketReferencePrice.

ราคาขายที่บันทึกเป็นราคาของเมนูในสาขานั้นและเป็นข้อมูลเข้า [D01](02_BUSINESS_MARKET_AND_WORLD.md#b-ข้อสรุปที่อนุมัติ--d01-price--market-share--reputation) ระหว่างวันขายของ สูตรต้นทุนและราคาอ้างอิงใช้ชุดเดียวกับระบบเกม ส่วนข้อความเปรียบเทียบกับราคาอ้างอิงและคำอธิบายเพิ่มเติมอยู่นอกแบบหน้าจอที่อนุมัติ

- หน้าจอใน First Slice (AUM2-CHG-081, Aum 2026-11-27): กด **ตั้งราคาขาย** ในหน้าจัดการเมนูและสูตรแล้วเข้าหน้านี้ (AUM2-CHG-100) ปุ่ม **กลับ** พากลับหน้าจัดการเมนูและสูตร แสดงการ์ดทุกเมนูที่บันทึกสูตรแล้ว แต่ละการ์ดแสดง **ต้นทุนวัตถุดิบต่อหน่วย**, **ค่ากล่องและถุงต่อหน่วย**, **ต้นทุนรวมต่อหน่วย**, **ความอร่อย**, **ราคาอ้างอิง** ช่อง **ราคาขาย (บาท/ชุด)** ว่างไว้ให้ผู้เล่นกรอกเอง **กำไรต่อหน่วย** คำนวณทันทีและติดลบได้ ปุ่ม **บันทึกราคาขาย** และป้าย **บันทึกราคาแล้ว** / **ยังไม่บันทึกราคา**. ต้นทุนวัตถุดิบคิดจากปริมาณในสูตรต่อ 1 หน่วย × ต้นทุนล็อตในสต็อกแบบ FIFO (ไม่รวม Preparation Waste) และกล่อง/ถุงอย่างละ 1 ชิ้นจากล็อตแรก ถ้าสต็อกไม่พอ 1 หน่วยแสดง **–** พร้อม **ยังคำนวณไม่ได้ ซื้อวัตถุดิบให้ครบก่อน**. คะแนนคุณภาพ = Ingredient Score ของสูตร + FOOD ของผู้เล่น (ยังไม่มี SP03). ท้ายจอ **กลับหน้าร้าน** (Aum 2026-11-28; เดิม **ไปตั้งเวลาเปิด–ปิด**) พากลับ Shop Overview กดได้เมื่อทุกเมนูบันทึกราคาแล้ว มิฉะนั้นแสดง **บันทึกราคาให้ครบทุกเมนูก่อน**.

# Branch Hours Screen

- ไม่มีหน้าแยก เวลาเปิด–ปิดของสาขาตั้งในแถว **เวลาเปิด–ปิด** ของหน้า Shop Overview แถวแสดงเวลาที่ตั้งไว้และกดกางเพื่อดูช่วงที่ทำเลอนุญาต ทั้งสองช่องเลือกยังบันทึกทันที (AUM2-CHG-232) ใช้ [ข้อมูลช่วงเวลาที่ทำเลอนุญาต](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035)
- ผู้เล่นเลือก **เวลาเปิดร้าน** และ **เวลาปิดร้าน** แยกกันภายในช่วงทำเล แสดงเวลาเป็นชั่วโมงตาม Global Clock และใช้ข้อกำหนดเวลาเปิดเร็วสุด 07:00 กับเวลาปิดรอบวัน 24:00 ตามไฟล์ 03 เวลาปิดต้องหลังเวลาเปิดสำหรับตารางในวันเดียว
- เปลี่ยนเวลาแล้วเก็บคู่เวลาที่เลือกเป็นตารางของสาขาทันที ไม่มีปุ่มบันทึก ช่วงที่ทำเลอนุญาตเป็นขอบเขตการเลือก ตารางที่บันทึกใช้ต่อในวันถัดไปจนกว่าผู้เล่นแก้ตามกติกาเดิม
- ดรอปดาวน์ **เวลาเปิดร้าน** และ **เวลาปิดร้าน** ใช้รายการเลือกของมือถือ เลือกเวลาปิดได้หลังเวลาเปิดและไม่เกิน 12 ชั่วโมง หากเลื่อนเวลาเปิดเลยเวลาปิดเดิม เกมปรับเวลาปิดตามกติกาเดิม เซฟที่ค้างอยู่หน้าตั้งเวลาหรือหน้ารอเตรียมเปิดร้านจะเปิดที่ Shop Overview ตามเดิม

---

# GameState

```text
GameState
├─ time
│  ├─ day
│  ├─ hour
│  └─ calendar
│
├─ player
│  ├─ name
│  ├─ gender
│  ├─ appearanceId  # stable selection from New Game Setup, persisted with player state
│  ├─ characterCreation
│  ├─ traits
│  ├─ stamina
│  └─ creditProfile
│
├─ finance
│  ├─ cash
│  ├─ liquidityPosition
│  ├─ unpaidObligations
│  └─ loans[]
│
├─ inventory
│  ├─ centralBag
│  │  ├─ capacitySlots  # starts 20; maximum 100
│  │  └─ stacks[]       # ingredientId + ingredientOptionId / resourceId; equipment items are individual; preserve lot quantities and actual unit costs, including unchilled Fresh lots that expire at Closing 24:00
│  └─ branchWarehouses[]
│     ├─ freshBatches[] # Fresh Ingredient: ingredientId, ingredientOptionId, quantity, unitCost, daysLeft, storageModelId, kgEquivalent, FIFO; storageEquipmentReference
│     └─ dryBatches[]  # Dry Ingredient / Packaging: quantity, unitCost, storageModelId, kgEquivalent, FIFO; no daysLeft/expiry; storageEquipmentReference
│
├─ assets
│  ├─ equipmentItems[]  # itemId, modelId, purchaseDate, originalPurchasePrice, depreciationRate, accumulatedDepreciation, bookValue, installed/stored location; no Condition/failed state
│  └─ refundableDeposits[]
│
├─ organization
│  ├─ organizationType
│  └─ branches[]
│     ├─ name  # confirmed shop name
│     ├─ equipmentPoints  # point IDs, unlock state, installed item references
│     ├─ productionAssignments  # people assigned to actual production points
│     ├─ toppingActivation  # enabled Topping IDs and pinned Topping config/version
│     ├─ orderLineModifiers  # selected Topping IDs per cup, preserved on Save/Load
│     └─ marketState
│        ├─ marketAreaId  # refers to the confirmed snapshot
│        ├─ reputation
│        ├─ subscriptions  # active/suspended state, activation order and unpaid dues
│        └─ marketShareBySegmentAndProduct
│
├─ world
│  ├─ gameSeed
│  ├─ pinnedWorldConfig and generation-rule version
│  └─ selectedAreaSnapshots by stable Area ID
│
├─ market
│  ├─ wholesalePrices
│  ├─ priceHistory
│  ├─ trends
│  └─ events
│
├─ environment
│  ├─ weather
│  ├─ forecast
│  └─ localEvents
│
└─ history
   ├─ dailyReports
   ├─ accounting
   └─ decisions
```

---

# Validation ที่ต้องเขียนเป็นกฎตายตัว

Engine ต้องตรวจเองว่า

```text
Inventory ห้ามติดลบ
DebtPrincipal ห้ามติดลบ
Cash ห้ามต่ำกว่า 0
Unit Sold ห้ามเกิน Stock
Unit Sold ห้ามเกิน Capacity
FulfilledOrders + WhollyLostOrders = Store Demand; SoldUnits + UnfulfilledUnits = RequestedUnits
Potential Market Demand ต้องคำนวณจาก Market Area dailyTraffic → segmentTraffic[12] → SegmentHourlyDistribution → BasePurchasePropensity / WeatherDemandModifier ตาม CHG-021 เท่านั้น
ผลรวม Demand by Product ต้องไม่เกิน Potential Market Demand หลัง Normalize Product Preference
Product Preference ห้ามสร้าง Demand เพิ่มจาก Potential Market Demand
0 <= MarketShare <= 1
เมื่อ competitorCount > 0, PlayerMarketShare <= 0.80
เมื่อ competitorCount = 0, PlayerMarketShare สามารถถึง 1.00 ได้
D01 Reputation ใช้ตามสูตรที่อนุมัติใน `02`; แหล่งเปลี่ยน Reputation ที่ยังไม่อนุมัติต้องรายงาน UNRESOLVED
IngredientQualityScore ต้องเท่ากับผลรวมคะแนนจากปริมาณที่ใช้จริงของ Base Recipe ปัดขึ้นทีละรายการตามไฟล์ 08 §13
FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus โดย FOOD 1 แต้ม = +1 คะแนน
Equipment ห้ามบวก/ลบ FinalFoodQualityScore และห้ามมี qualitySupport ยกเว้น SP03 +5 ตามเงื่อนไข file 08 §23
Recipe selections ต้องอยู่ใน Compatibility Matrix ของ Product และห้ามสลับ Option อัตโนมัติเมื่อ Stock ไม่พอ
Topping Modifiers อ้าง Config ต่อแก้ว ชนิดไม่ซ้ำ. Load ใช้ผลสุ่มที่บันทึกไว้. ตัดเฉพาะชนิดที่ Stock ไม่พอโดยไม่สุ่มทดแทน. คงราคาและคะแนนคุณภาพของเครื่องดื่มพื้นฐาน และใช้ Production Time, Capacity และ Actor เดิม
Packaging / Consumable Resource ต้องแยกจาก Global Ingredient Catalog และห้ามให้ Quality Point
Market Reference Price ต้องมาจาก Global Quality-Price Band ไม่ใช่ Product-specific Quality Tier
หมูปิ้งขายเป็น Product Unit แบบชุดตามเมนู ส่วนเนื้อนับเป็นกรัมต่อชุด ตัวไม้เสียบอยู่ในภาพหรือคำอธิบายสินค้า
Individual Customer ใช้เป็น Transient Simulation Object และไม่ต้อง Persist รายคนข้ามวัน
competitorCount ต้องอยู่ในช่วง Traffic Tier และตรงกับข้อมูลที่ยืนยันของทำเล
Advertising / Marketing Subscription ห้ามเพิ่ม Traffic หรือ Potential Market Demand โดยตรง
Store Demand ถือเป็น Purchase Intent แล้ว; ห้ามใช้ Price / Marketing / Reputation ทำ Final Purchase Conversion ซ้ำ
Store Demand ต้องไม่เกิน PotentialProductDemand และใช้ SeededIntegerAllocation ตาม D01
จำนวนออร์เดอร์ที่รับไม่เกินกำลังบริการรายชั่วโมง ตรวจหน่วยตามกำลังผลิตและสต็อก
EffectiveReputation อาจติดลบได้; ไม่มีเพดานบนที่อนุมัติ. ใช้ RepNum=max(0,100+EffectiveReputation) และ RepDen=100 ตาม D01
ค่าเสื่อมที่ลงบัญชีต่ออุปกรณ์ไม่เกิน Book Value ก่อนลงรายการ และค่าเสื่อมสะสมไม่เกินราคาซื้อ ตามไฟล์ 03. เมื่อ Book Value ถึง 0 อุปกรณ์หยุดใช้งาน
Late Fee V1 เพิ่มได้สูงสุด 100 บาทต่อวันที่มียอดถึงกำหนดค้าง
Total Assets = Cash + Inventory Book Value + Net Equipment Book Value (after accumulated depreciation) + Refundable Deposits
Net Worth / Equity = Total Assets - Total Liabilities
COGS ต้องเท่ากับ Stock ที่ถูกตัดออกจริง
Waste ห้ามลด Cash ซ้ำ
PrincipalPayment ห้ามลด NetIncome
Interest ห้ามถูกนำไปทบ Principal
```

ถ้าข้อใดผิด Simulation ต้องแจ้ง Error ไม่ใช่ปล่อยค่าผิดไปวันต่อไป

---

# Balance Testing

ก่อนถือว่าตัวเลขพร้อมเล่น ต้องจำลองหลายพัน Run

ทดสอบอย่างน้อย

```text
ร้านทั้ง 3 แบบ
ทำเลที่สร้างจาก 5 หมวดและ 3 ระดับ
สัญญา 5 / 10 / 15 / 20 ปี
คู่แข่งตามช่วงของ Traffic Tier และการเปิดดูทำเลซ้ำ
Marketing Action / Campaign หลายระดับ รวมกรณีไม่ทำ Marketing
ราคาแพง / กลาง / ถูก
เปิดสั้น / กลาง / ยาว
ตุนมาก / กลาง / น้อย
อากาศหลายรูปแบบ
```

ตรวจ

```text
Survival Rate
Average Cash
Debt Reduction
Waste Rate
Lost Sales
Average Margin
Potential Market Demand
Average Market Share
Marketing Efficiency
Equipment reached service-life end
Stamina Collapse
```

ไม่ตั้งเป้าว่า

> ผู้เล่นต้องรอด 70%

แต่ใช้เพื่อดูว่าระบบมีพฤติกรรมสมเหตุสมผลหรือมีสูตรใดทำให้เกิดผลประหลาด

---

---

# Advertising and Marketing Screen

หน้าเตรียมเปิดร้านมีปุ่ม **จัดการโฆษณาและการตลาด** และ **เปิดร้าน** ผู้เล่นกดเปิดร้านได้จากหน้าเตรียมเปิดร้าน การเปิดหน้าการตลาดเป็นทางเลือกและสถานะที่บันทึกของสาขามีผลตามกติกาเดิม

หน้าจัดการแสดงสามหมวด ได้แก่ **โฆษณา**, **โปรโมชั่น** และ **ช่องทางขาย** แต่ละรายการแสดงค่าใช้จ่าย ผลของรายการ และสถานะจากการตั้งค่าของสาขา ใช้ตัวเลือก ค่าใช้จ่าย ผล และระยะเวลาจาก [Balance Config §11](06_BALANCE_CONFIG_V1.md#11-advertising--marketing-v1--chg-031)

| หมวด | รายการ | การตั้งค่า |
|---|---|---|
| โฆษณา | แจกใบปลิว, โฆษณาโซเชียล | ใช้ **เปิดใช้** หรือ **ปิดใช้** ที่รายการ |
| โฆษณา | จ้างอินฟลูเอนเซอร์ | แสดงยอดจ่ายครั้งเดียวและระยะเวลา ให้กด **ยืนยันจ้าง** แล้วแสดงจำนวนวันที่เหลือขณะที่แคมเปญมีผล |
| โปรโมชั่น | โปรโมตเมนู | เลือกเมนูของสาขาก่อนกด **เปิดใช้** แสดงเมนูที่เลือกขณะเปิดใช้ |
| โปรโมชั่น | ส่วนลดทั้งร้าน | เลือกอัตราที่กำหนดใน [Balance Config §11](06_BALANCE_CONFIG_V1.md#11-advertising--marketing-v1--chg-031) ก่อนกด **เปิดใช้** แสดงอัตราที่เลือกขณะเปิดใช้ |
| โปรโมชั่น | ระบบสมาชิก | ใช้ **เปิดใช้** หรือ **ปิดใช้** ที่รายการ |
| ช่องทางขาย | เดลิเวอรี | ใช้ **เปิดใช้** หรือ **ปิดใช้** ที่รายการ แสดงค่าธรรมเนียมจากยอดขายเดลิเวอรี |

ตั้งค่าก่อนเริ่ม Daily Simulation ใช้สถานะตามรายการของแต่ละสาขา รวมสถานะพักเมื่อเข้ากติกายอดค้างตาม [Subscription settlement](03_SIMULATION_AND_FINANCE.md#subscription-settlement) ค่าบริการรายวันที่เข้าเงื่อนไขลงบัญชีตอนปิดวัน ส่วนการรวมผลช่องทางยังอ้างอิงข้อจำกัดและงานที่รอดำเนินการใน [Audit GAP-06](07_VERTICAL_SLICE_READINESS_AUDIT.md#112-open-gap-register--exact-carry-forward-work)


**In the game — AUM2-CHG-091 (Aum approved the mockup, 2026-11-29).**

- **Entry (AUM2-CHG-232):** **การตลาด** ในหน้า Shop Overview เปิดภาพรวมการบริหารและการตลาด ส่วน **พนักงาน** เปิดแท็บพนักงาน ข้อมูลแคมเปญที่เปิดอยู่และค่าใช้จ่ายรายวันดูได้ในหน้าการบริหาร
- **Screen:** header **โฆษณาและการตลาด** with **กลับ**; tabs **ภาพรวม** / **โฆษณา** / **โปรโมชั่น** / **ช่องทางขาย** (ภาพรวม first and open by default, AUM2-CHG-111). Each item is a card with its name, cost (blue), effect and **เปิดใช้** / **ปิดใช้**; an item that is on shows **เปิดใช้อยู่**. Menu Promotion has a drop-down of the priced menus; Store-wide Discount has chips 5% / 10% / 15% / 20% (pick one before **เปิดใช้**; tapping another chip while on changes the rate). **จ้าง** opens a sheet: **จ่ายตอนนี้จากเงินสด 30,000 บาท**, **ผล ชื่อเสียงร้าน +20**, **ระยะเวลา 30 วัน**, **ยกเลิก** / **ยืนยันจ้าง**; with too little cash **เงินสดไม่พอ** shows and the button is disabled. While the campaign runs the card shows **เหลือ N วัน** and no button.
- **Footer:** **ค่าใช้จ่ายรายวันรวม N บาท · จ่ายตอนปิดวันเที่ยงคืน**; after **เปิดร้าน** the buttons are disabled and the footer says **ตั้งได้ก่อนเปิดร้าน**.
- **ภาพรวม tab (AUM2-CHG-111, Aum 2026-12-01):** after the player has picked an area every real number is shown here (during Location Selection the card still shows only **ประมาณ x–y ร้าน**). Four cards, no formula or calculation text in the game:
  - **Area card** (AUM2-CHG-112): the heading is **ระดับทำเล · หมวด** (blue). Two cells, each a darker name part and a lighter number part split by a dashed line: **คนผ่านต่อวัน** and **คู่แข่งในทำเล** (the real drawn count, red number). A **ดูกลุ่มลูกค้า ▼** button (closed by default; open shows **ซ่อน ▲**) opens **สัดส่วนกลุ่มลูกค้าที่ผ่านทำเลนี้**: the 12 Segments with bar and percent, largest first, from the Segment composition of the area's Market Category (file 06 §17).
  - **ส่วนแบ่งตลาด** (pink heading, note **สัดส่วนลูกค้าที่คาดว่าจะเลือกร้านเรา เทียบกับคู่แข่งทั้งหมดในทำเลนี้**): a pie chart of the shop (blue) against **คู่แข่ง N ร้าน** together (red), the share in the middle. The shop row shows the shop name (**ร้านเรา** before one is set), the share in blue and **คาดการณ์ลูกค้า N คน/วัน** rounded to tens; the competitor row shows only its share in red. The share is what the current settings give, recomputed live from the D01 path of file 02 §B (Advertising Attraction, competitors, Effective Reputation, each Segment's price response, Membership, Social Media and Delivery audiences) with expected counts over the saved opening hours and today's weather; people = expected Potential Product Demand × share, before service and stock limits. Without a priced menu it says **ตั้งสูตรและราคาขายอย่างน้อย 1 เมนูก่อน จึงจะเห็นส่วนแบ่งตลาด**.
  - **ยอดขายเมื่อวาน** (teal heading, note **สถิติการขายของวันล่าสุด**, tag **วันที่ N**): a table with a darker name row and a number row split by a dashed line: **อุปสงค์ตลาด** (Potential Product Demand during open hours), **อุปสงค์ร้าน** (Store Demand plus Membership extra, blue), **ขายได้** (customers served, green) and **ขายไม่ทัน** (อุปสงค์ร้าน − ขายได้, red). Before the first closing that records these (new careers and older saves) it says **จะแสดงหลังปิดร้านครั้งถัดไป**.
  - **ชื่อเสียงร้าน** (violet heading, then the Effective Reputation total as a plain number in a yellow circle, then the note **ยิ่งร้านมีชื่อเสียงสูง ลูกค้าในทำเลก็ยิ่งเลือกร้านเรามากขึ้น**): a ruled notebook in two columns listing only what adds reputation now: the counted items (best item per family, as file 02 §B.10) with **+N**, and **อินฟลูเอนเซอร์ +20 · เหลือ N วัน** only while hired. With nothing it says **ยังไม่มีรายการที่เพิ่มชื่อเสียงร้าน**.
  - Style: no frames inside the cards except the headings; each heading sits in a light band with its note; parts split by dashed lines and light/dark shades; the four heading colours are all different and none is orange; chart colours are never cream or brown.
- **Tab buttons on this screen (AUM2-CHG-111):** four 3D buttons joined in one row (no surrounding strip); the picked one bulges out in place in orange with a black edge all round and keeps its slot's corners; no tick. The other screens with tabs keep their style.
- **Daily Summary:** under **ยอดขาย** a line **หน้าร้าน N · เดลิเวอรี N** when there were Delivery sales; a **เดลิเวอรี** card (**ออร์เดอร์** N **รายการ**, **ยอดขาย** N **บาท**, **ค่าบริการแพลตฟอร์ม 30%** N **บาท**, with one indented line under **ยอดขาย** for each menu, **ชื่อเมนู N ชุด** and its Delivery sales in **บาท**, in the same menu order as **ยอดขายรายเมนู**, then **ค่าบริการแพลตฟอร์ม** and the line **รวมอยู่ในยอดขายรายเมนูด้านบนแล้ว**; the menu lines add up to the Delivery sales; the menu lines are left out for days saved before AUM2-CHG-104, which have no per-menu Delivery data; **ยอดขายรายเมนู** above still counts store and Delivery together; Aum approved the mockup and these wording changes 2026-11-30); cost lines **ค่าโฆษณาและการตลาด** and **ค่าบริการแพลตฟอร์มเดลิเวอรี**; in **เงินเข้า–ออก** a **ค่าโฆษณาและการตลาด** payment after **จ่ายหนี้**.
- Text lives in `src/content/marketing.ts` and `src/content/day.ts`.
---

# Implementation Scope and Sequence

For Ingredient / Recipe / Food Quality implementation, read `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` before building executable data or engine logic. It overrides conflicting older quality-system wording.

## Character Creation prerequisite

Character Creation, Starting Trait calculation, navigation, result confirmation, and transition to Business Selection are specified in `01_CHARACTER_AND_TRAITS.md` and must be implemented exactly from that data.

## Business Dataset

Create executable data for the three starting businesses:

```text
หมูปิ้ง
ข้าวกล่อง
น้ำปั่น
```

The executable data layer must contain:

```text
Global Ingredient Catalog
Ingredient Category
Ingredient
Ingredient Purchase Option
Purchase Unit
Ingredient Quality Point
Recipe
Portion
Packaging / Consumable Resource
Product
Player-entered SetPrice per Product and Branch
Equipment
Equipment Model and compatibility
Production Work and rate by work and installed model(s)
Installation Points and unlock requirements
Startup Cost
Storage Capacity (kg-eq only)
Equipment-derived Fresh Storage Duration (not per Ingredient Option)
Global Quality-Price Band Config
```

Business datasets reference the shared Global Ingredient Catalog. Recipes persist selected ingredientOptionIds by Ingredient slot under [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1). Inventory and Production resolve each selected Option to its actual Global Catalog identity, including turkey_ground in basil_chicken_rice. COGS uses actual consumed Options and lot quantities, including Toppings used for sales. Food Quality uses the actual Base Recipe Options and quantities under file 08. Packaging / Consumable Resource is a separate resource type. Market Reference Price is produced by the global band and is not stored as a Product-specific Base Reference Price.

Values that require later tuning must be stored as configuration values rather than hard-coded into UI components.

## Location and Customer Dataset — Province / Market Area Traffic Target

- Market selection follows Province → Market Category → procedurally generated Market Area.
- Market Areas are generated from Config + Seed; the previous fixed 18 Location entries are legacy reference, not a production catalogue.
- Each generated Market Area record includes the fields documented in file 02: stable area / province / category IDs, Traffic Tier, dailyTraffic, segmentTraffic[12], allowedBusinessTypes and area operating / finance / utility / competition properties.
- One player branch per Market Area; the branch selects one allowed business type.
- Use the [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) for the approved shared fields. File 06 §17 supplies Bangkok trial values for the other applicable fields. Exact serialized representation belongs to implementation.

## Segment Traffic Dataset

- Use the 12 stable Segment IDs from CHG-018.
- Each Market Area has daily integer `segmentTraffic[12]` whose sum equals `dailyTraffic`.
- Family Segments use one family / household as one Traffic unit.
- A shared `SegmentHourlyDistribution[00..23]` per Segment allocates that Segment's daily Traffic to one primary hour using Largest Remainder Method.
- Use the file 06 §17 Segment Traffic Composition by Category and per-Segment hourly weights as the nationwide baseline specified in file 06 §18.

## Integer Traffic & Potential Demand Allocation — Engine Contract (CHG-021)

- The world market hierarchy is Province → Market Category → Market Area. Traffic totals must reconcile at each level.
- `MaxMarketAreaCount = ProvinceDailyTraffic / 10,000` is the maximum number of available Market Areas in a province, not an average Traffic value per Area. The current 77-province dataset makes this an exact integer. Category Share allocates both Category Traffic and whole-number CategoryAreaCount; CategoryAreaCount must sum to the province maximum and each Category receives at least one Area. Use the exact allocation and tie rules from file 02.
- Each Market Area has integer `dailyTraffic` and integer `segmentTraffic[12]`; Segment Traffic must sum to the Market Area total.
- Use the province/category composition and the largest remainder allocation in file 02.
- `SegmentHourlyDistribution` contains 24 non-negative integer weights per Segment. Largest Remainder Method allocates each Segment's daily Traffic to one primary hour; hourly totals reconcile exactly to daily Segment Traffic.
- `PurchaseTimeProfile` is not a separate multiplier in the target Potential Market Demand formula.
- For the one business type selected for the player's branch, `EffectiveDemandRate = min(1, BasePurchasePropensity × WeatherDemandModifier)`. The combined rate is capped at 100% of hourly Segment Traffic.
- Expected Potential Market Demand is calculated jointly across 24 hours, the daily expected total is rounded nearest integer (.5 up), and Largest Remainder Method allocates the integer total back to hours.
- Use exact integer numerator / denominator arithmetic; no floating-point customer / Traffic counts. Seeded RNG resolves equal-remainder ties; exact Seed Key composition remains an integration detail.
- Hourly Potential Market Demand cannot exceed hourly Segment Traffic; daily Potential Market Demand cannot exceed daily Segment Traffic.
- Add both bonuses to BaseProductPreference and normalize the final weights once across the active menu. Use file 02 floor quotas, Largest Remainder and ascending Product ID ties.
- D01 Market Share / Standard Competitors applies after integer Product Demand exists. No Price / Competition / Reputation / Advertising factor is applied again after Store Demand.
- Procedural generation uses the pinned config, isolated property RNG and stable IDs under §Save System.

## Core Simulation Engine

Implement the calculation flow as a deterministic engine independent from the UI:

```text
ProvinceDailyTraffic
→ MaxMarketAreaCount = ProvinceDailyTraffic / 10,000
→ Category Share allocates CategoryDailyTraffic + CategoryAreaCount
→ High / Medium / Low shares allocate whole-number Area counts per Category
→ Traffic Weights allocate CategoryDailyTraffic across its Areas
→ Market Area dailyTraffic
→ Segment Traffic Composition [12]
→ SegmentHourlyDistribution
→ HourlySegmentTraffic
→ BasePurchasePropensity / WeatherDemandModifier
→ Potential Market Demand (24-hour integer allocation)
→ BaseProductPreference + PackagingPreferenceBonus + MenuPromotionBonus
→ Normalize FinalProductPreference once across the active menu
→ Integer Potential Product Demand (largest remainder, Product ID tie break)
→ Resolve Product Quality Context from Base Recipe Ingredient Options and quantities
→ IngredientQualityScore
→ FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus
→ Global Quality-Price Band → Market Reference Price
→ D01 price, active Subscription and Reputation inputs
→ Apply approved D01 Price / Competition / Reputation allocation once
→ Store Demand (Purchase Intent)
→ Generate Transient Individual Customers by Segment
→ Integer Basket using file 06 §17
→ Accept up to service capacity
→ Draw and retain Topping selections per eligible cup
→ Production capacity
→ Base Recipe and Packaging stock; omit only sampled Toppings short of Stock
→ Actual Sales
→ Revenue / COGS / Waste
→ Cash
→ Debt
→ End-of-day Report

Quality affects demand through Market Reference Price via the Global Quality-Price Band.
```

The engine must also integrate:

```text
Actor Traits
Stamina
Equipment
Inventory
Weather
Standard Competitor count from selected Area
Advertising / Marketing Subscriptions from file 06 §17, settled under file 03
Events
Accounting
```

Individual Customer objects exist only during hourly simulation. Persist branch-level Subscription state sufficient to resume active/suspended status, activation order and unpaid dues; apply the effects in file 06 §17 and settlement in file 03.

## Initial Playable Build

The first playable build must support a complete day loop:

```text
New Game Setup: Name / Gender / Appearance
→ Confirm Setup / Start Game
→ Opening Cutscene
→ Starting Trait questions Q1–Q9
→ Character Result
→ Confirm Starting Traits
→ Bank meeting: confirm Loan Term (5 / 10 / 15 / 20 years)
→ Business Selection
→ Business Setup
→ Province / Market Category / Market Area Selection
→ Shop Naming / Confirm Setup
→ Equipment Purchase
→ Menu and Recipe Setup
→ Wholesale Market
→ Pricing / Operating Hours
→ Daily Preparation (optional Advertising / Marketing setup)
→ Daily Simulation
→ End-of-day Accounting
→ Save
→ Next Day
```

The first-shop flow in Bangkok is the initial proof run for the current build. The current build also reaches multiple branches in the same Career, with employee and manager responsibility. Company-level play belongs to a later development stage. See [Readiness Audit §13](07_VERTICAL_SLICE_READINESS_AUDIT.md#13-next-implementation-readiness-gate-and-recommended-work-order).

Equipment Save state includes Stable Equipment ID, Prototype Asset Reference, installation point, purchase date, original purchase price, configured depreciation rate, accumulated depreciation, Book Value and installed/stored location. Do not add or persist Equipment Condition, wear, failed or failure-check state.

### Vertical Slice V1 Scope Locks

- Equipment depreciation is enabled. Use the exact DailyDepreciationRate mapping by Equipment ID in file 06; do not constrain rates to a generic set.
- Daily straight-line depreciation is posted only while equipment is installed at a branch. It pauses while stored in the Central Inventory Bag and resumes after reinstallation. At Book Value = 0 the item stops working; resale is at current Book Value.
- There is no Equipment Condition, wear, failure or condition-based Capacity reduction. Equipment otherwise works at its configured model rate until Book Value reaches zero.
- Pork production uses grills only. No rice cooker, separate rice-cooking step or Rice Cooker Capacity Source exists for pork or any rice-menu business; rice remains an Ingredient in the relevant Recipe.
- Permit Gameplay ยังไม่ใช้ใน V1; Permit field เป็น Metadata เท่านั้น
- Vertical Slice V1 currently enables Weather + Forecast. [Wholesale price adjustments](02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง) remain disabled until the vegetable/fruit calendars and wholesale event catalog are configured. The season multipliers and market-wide event rules are specified in CHG-037.
- Utilities คิดจาก Location Base Usage + Equipment Operating Usage ตาม `06_BALANCE_CONFIG_V1.md`
- Asset Ledger ต้องแสดง Cash / Inventory / Equipment Net Book Value / Refundable Deposits / Total Assets / Liabilities / Net Worth
- ธุรกิจเริ่มต้นทั้งสามผลิตระหว่างเปิดขาย ใช้กำลังผลิตตามงาน รุ่นที่ติดตั้งจริง และจำนวนคนคุมตาม [file 02](02_BUSINESS_MARKET_AND_WORLD.md#production--preparation-policy--core-v1)

## Balance parameters

The following values remain configuration parameters and are tuned through simulation and playtesting:

```text
Price Elasticity
ProvinceDailyTraffic, Category Traffic shares, MarketAreaCount / Tier allocation, dailyTraffic, segmentTraffic[12] and SegmentHourlyDistribution weights
Base Purchase Propensity values
Business Weather Demand Delta values
F01–F05 / D01–D05 storage capacity and Fresh duration are defined in file 06; The [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle) defines initialization, Closing and transfer behavior. Runtime capacity, FIFO, expiry, transfer and Save/Load enforcement remain untested.
Integer BasketDistribution by Segment and business type
Bangkok trial Advertising / Marketing Subscription catalogue and costs in file 06 §17
First Slice Marketing Offers use configured effects; MKT retains its approved Forecast effect.
Social Ads Purchase Intent +20% applies to its Digital Audience before D01 competitor allocation once; Social Ads / Delivery audience identities are deduplicated; Membership adds +20% of Base Store Demand subject to the Potential Market Demand / Share cap. Combined-channel integer allocation / rounding requires integration and Runtime tests. Combine Packaging Preference and Menu Promotion +2 in FinalProductPreference before the single normalization under [file 02](02_BUSINESS_MARKET_AND_WORLD.md#product-preference). Only Flyer affects D01 A; Social Ads and Influencer retain their separate effects.
ReputationEffect mapping
Ingredient Option Balance from file 06 and Product-specific Compatibility from file 08 §28
Global Quality-Price Band values
Equipment model catalog, purchase price, depreciation, utilities and storage properties
Hourly rate by work and model combination; point unlock conditions
Trait XP Thresholds
Rent values
Ingredient prices
Animation timing
Late-game company balance
D01 Reputation contribution values for specific equipment and effects
Base Service Time / Order Fulfilment
Utility usage rates
Runtime validation of storage capacity, the Fresh storage lifecycle and Save/Load persistence remains pending.
Late Fee amount (V1 locked at 100 THB/day while overdue)
```

ค่าที่ใช้สำหรับ Vertical Slice V1 ถูกกำหนดไว้ใน `06_BALANCE_CONFIG_V1.md` และถือเป็น **tunable config** ไม่ใช่สิทธิ์ให้ Coding Agent สร้าง mechanic ใหม่

## Character Creation data schema

```text
player.characterCreation = {
  answers: {
    Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9
  },
  confirmed: boolean
}

player.traits = {
  FOOD,
  PROC,
  NEG,
  END,
  OPS,
  SER,
  MKT,
  ADM,
  LEAD
}
```

Character Creation confirmation validation:

```text
Every question has one answer
sum(player.traits) = 9
Each starting Trait is within 0–6
All Trait IDs belong to FOOD / PROC / NEG / END / OPS / SER / MKT / ADM / LEAD
No secondary Trait points
No negative Trait modifiers
player.characterCreation.confirmed = true
```

## Status row net worth cell (AUM2-CHG-218)

- The fourth cell of the status row on every screen that shows it (all screens that pass `state` to `GameHeader`, including สาขาทั้งหมด) is **ทรัพย์สินสุทธิ**, not debt. It is the character's net worth (`netWorthThb`): in millions with two decimals from 1,000,000 up, otherwise in baht, red with a minus sign when debts are larger than what the player has.
- Tapping the cell opens the net worth card (`NetWorthCard`, same modal style as the calendar and weather cards): what the player has, what the player owes and the total, with a close button.
- Debt keeps its own figures on the Finance, Debt Prepayment and Game Over screens.

## Holding company screen (AUM2-CHG-219)

- Head office button บริษัทโฮลดิ้ง opens `HoldingScreen` (back to the head office). Top card: status tag (ยังไม่ปรับโครงสร้าง / กำลังปรับโครงสร้าง / รอบอร์ดลงมติ / เป็นโฮลดิ้งแล้ว / บอร์ดไม่เห็นชอบ), restructure fee, monthly fee, effect box, a status line, and while the player can apply the three conditions with ถึงเกณฑ์ / ยังไม่ถึง and a green apply button.
- Second card: one row per brand with the shop counts (own, managed, franchise) and yesterday's sales and profit; titled "แบรนด์ที่จะเป็นบริษัทลูก" before approval and "บริษัทลูก" after.
- Daily Summary shows a บริษัทโฮลดิ้ง card on the day of the monthly fee or when the restructure becomes ready, is approved or is rejected.

## Incident screen (AUM2-CHG-221)

Head office shows a green call-to-action card while an incident waits, otherwise a button "เหตุการณ์สำคัญของบริษัท". `IncidentScreen`: story card with the days left before auto-pick, one card per option (cost, tendency pill low/mid/high, strengths and weaknesses with values, a button disabled when cash is short), then the last result and the active effects. Daily Summary shows an incident card; the week summary stop button opens the screen.

## Overseas markets screen (AUM2-CHG-220)

- Head office button ตลาดต่างประเทศ (with country and branch counts once there are markets) opens `InternationalScreen` (back to the head office).
- While locked, a card shows the two conditions (holding company, a brand above 3.5 stars) with ถึงเกณฑ์ / ยังไม่ถึง.
- Profit card (กำไร 30 วันล่าสุด): 30-day bar home (own branches' operating profit) vs abroad (company income from overseas) and the Global Brand Bonus row.
- Three tier cards list all 12 countries: name, this month's rate tag (green ▲ / red ▼ against last month), branches used of the cap, tags for required certificates, strict checks, Japan's QC bonus and ESG bonus; one block per brand already there (model, status setting up / selling / stopped, branches, QC, taste fit, company income per day as a range (ประมาณ X ถึง Y บาทต่อวัน), market strength (ค่อนข้างอ่อน / ปานกลาง / แรง), master franchise next-month branches, blue localization button or countdown, green +5 / +10 / +20 buttons, red reduce-or-leave button with a dialog: close 5, close 10, leave all, cancel); a green เปิดตลาด button opens the dialog to pick brand and model with cost, setup days, the income range of a weakest-to-strongest market and what is missing.
- Daily Summary shows a ตลาดต่างประเทศ card: overseas branches and countries selling, overseas sales, company income, master franchise fees at month end, and lines for markets that opened, finished localization or stopped for a certificate.
