# Business, Market & World Specification

> **Current owner-approved decisions:** use the 24-product register in `data/CHG062/AUM2_Approved_Product_Register_CHG062.md`; 77 Ingredient Options (73 from CHG-062 + 4 Topping Options); one Global Packaging Catalog with 12 options. Each Product Unit requires one independently selected primary Box/Cup plus one independently selected Bag. Preserve `pork_omelet_rice` at 2 eggs. Topping follows the Order Modifier model under [Global Topping System V1](#global-topping-system-v1). Fresh outside compatible Fresh Storage at 24:00 expires, including Central Bag stock. Storage capacity is kg-eq only. SetPrice is manually entered for every Product.

> **AUM2-CHG-031:** Applies owner-approved post-CHG-030 decisions for equipment/inventory, market visits, seasonal wholesale pricing, advertising/marketing, delivery, branch responsibility timing and equipment depreciation. CHG-030 remains the Bangkok D01 / Traffic trial source of truth; CHG-031 does not replace its market allocation or D01 formulas.
> Change history: see [AUM2_CHANGELOG.md](AUM2_CHANGELOG.md) — AUM2-CHG-002, AUM2-CHG-004, AUM2-CHG-009, AUM2-CHG-030 and AUM2-CHG-031.

---

# Approved Customer / D01 Design — Bangkok trial integration

กติกา D01 ที่ใช้งานใช้กับชุดทดลองกรุงเทพฯ ร่วมกับ Balance Config §17 และ Traffic-based Market Area model ในเอกสารนี้.

## A. ข้อสรุปที่อนุมัติ — 12 Customer Segments

ใช้ **12 กลุ่มตามรายชื่อต่อไปนี้เท่านั้น** (Segment IDs ได้รับอนุมัติและบันทึกตามตารางด้านล่างใน CHG-018): นักเรียน, พนักงานออฟฟิศ, ผู้ใช้แรงงาน, ครอบครัวชนชั้นล่าง, ครอบครัวชนชั้นกลาง, นักชิม, คนรักสุขภาพ, นักท่องเที่ยว, พ่อบ้าน/แม่บ้าน, นักศึกษา, ครอบครัวเศรษฐี, ผู้สูงอายุ.

**Approved Segment IDs — AUM2-CHG-018**

| ลำดับ | กลุ่มลูกค้า | Segment ID |
|---:|---|---|
| 1 | นักเรียน | `school_student` |
| 2 | พนักงานออฟฟิศ | `white_collar` |
| 3 | ผู้ใช้แรงงาน | `blue_collar` |
| 4 | ครอบครัวชนชั้นล่าง | `lower_income_family` |
| 5 | ครอบครัวชนชั้นกลาง | `middle_income_family` |
| 6 | นักชิม | `food_enthusiast` |
| 7 | คนรักสุขภาพ | `health_conscious` |
| 8 | นักท่องเที่ยว | `tourist` |
| 9 | พ่อบ้าน/แม่บ้าน | `homemaker` |
| 10 | นักศึกษา | `university_student` |
| 11 | ครอบครัวเศรษฐี | `wealthy_family` |
| 12 | ผู้สูงอายุ | `senior_citizen` |

กฎของ ID: ใช้ lowercase `snake_case`, เป็นรหัสคงที่สำหรับอ้างอิงข้อมูลและ Save; ชื่อที่แสดงผลใช้ภาษาไทยตามตาราง. การเปลี่ยนชื่อ ID ภายหลังต้องทำ migration และ Change Control แยกต่างหาก.


- ลูกค้า 1 รายอยู่ใน 1 Segment ต่อการสร้างลูกค้ารายนั้น ไม่เพิ่ม Demand เพราะจำนวน Segment เพิ่มขึ้น.
- นักเรียนไม่รวมกับนักศึกษา; พ่อบ้าน/แม่บ้านไม่เท่ากับ Segment ครอบครัว; ทั้งสามกลุ่มครอบครัวเป็นคนละ Segment.
- ไม่เพิ่มพ่อค้าแม่ค้า, พนักงานกะ, ฟรีแลนซ์ หรือกลุ่มที่ 13–15 โดยไม่มีคำสั่งใหม่.
- แนวคิดความแตกต่าง: นักเรียนเน้นงบน้อยและอาหารว่าง; ออฟฟิศเน้นความสะดวก/เร็ว; ผู้ใช้แรงงานเน้นความอิ่มคุ้ม; ครอบครัวชนชั้นล่างเน้นประหยัด; ครอบครัวชนชั้นกลางเน้นสมดุล; นักชิมเน้นรสชาติ/ประสบการณ์; คนรักสุขภาพเน้นส่วนประกอบ/วิธีปรุง; นักท่องเที่ยวเน้นเอกลักษณ์; พ่อบ้าน/แม่บ้านเน้นความคุ้มค่า/ซื้อกลับ; นักศึกษาเน้นความสะดวกและเมนูตามกระแส; ครอบครัวเศรษฐีเน้นคุณภาพสูง; ผู้สูงอายุเน้นความคุ้นเคย/ความน่าเชื่อถือ.
- ใช้ `SegmentHourlyDistribution[00..23]` จากตารางร่วมทั่วประเทศตาม [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035).

## B. ข้อสรุปที่อนุมัติ — D01 Price + Market Share + Reputation

1. `MarketReferencePrice` (**R**) ได้จาก `FinalFoodQualityScore → Global Quality-Price Band` ตามไฟล์ `08`. ผู้เล่นกำหนด `SetPrice` (**P**) เองได้โดยไม่มีเพดานเป็นเท่าของ R.
2. การตอบสนองต่อราคาเป็น **เส้นตรงและต่างกันตาม Segment**. `E` คือจำนวนเปอร์เซ็นต์ที่ Demand ของ Segment ลดลง เมื่อ P เพิ่ม **10% ของ R**. ค่า E สำหรับชุดทดลองกรุงเทพฯ อยู่ในไฟล์ 06 §17. คิดผลด้านราคาจาก **R และ Demand ฐานเดิม** ไม่ลดทบจาก Demand รอบก่อน.
3. สูตรเศษส่วนจำนวนเต็ม (R, P ใช้หน่วยเงินเดียวกันและ R > 0):

```text
PriceNum = max(0, 10 * R - E * (P - R))
PriceDen = 10 * R
PriceRatio = PriceNum / PriceDen   # เก็บเป็นตัวเศษ/ตัวส่วน ไม่ใช้ทศนิยม
```

   **ร้านที่มีของสั่งเพิ่มคู่กับออร์เดอร์ (ข้าวเหนียว, AUM2-CHG-158 / AUM2-CHG-213):** ลูกค้าดูราคาอาหารรวมกับราคาข้าวเหนียว 1 ที่ตามดาวที่ร้านเลือก (`AddOnPrice` 10 / 15 / 20 บาท) แล้วเทียบกับ R รวมกับราคาข้าวเหนียวปกติ (`AddOnRef` = ราคา ★1 = 10 บาท) ส่วนต่างราคาจึงกลายเป็น `(P − R) + (AddOnPrice − AddOnRef)` และ `PriceDen` ยังเป็น `10 * R` เท่าเดิม ถ้าใช้ข้าว ★1 ผลเท่ากับร้านที่ไม่มีของสั่งเพิ่ม ส่วนข้าวที่แพงกว่าปกติให้ผลเหมือนตั้งราคาอาหารแพงขึ้นเท่าส่วนที่เกิน ส่วนลดหน้าร้านลดราคาข้าวด้วยในสัดส่วนเดียวกับ P ทั้งนี้ตั้งแต่ `AUM2-CHG-213` (Aum 2026-12-11) ลูกค้าไม่ได้สั่งข้าวเหนียวทุกออร์เดอร์ แต่สุ่มตามโอกาสของแต่ละกลุ่มลูกค้าในช่วง **50%–70%** (`data/order_add_ons.json` → `orderChancePctBySegment`: กลุ่มครอบครัว พ่อบ้าน/แม่บ้าน และผู้ใช้แรงงาน 70%, พนักงานออฟฟิศ นักศึกษา นักชิม และผู้สูงอายุ 60%, นักเรียน คนรักสุขภาพ และนักท่องเที่ยว 50%, ค่าเฉลี่ยอ้างอิง `defaultOrderChancePct: 60%`) และฝ่ายจัดซื้อสำนักงานใหญ่ประเมินความต้องการข้าวเหนียวตามสัดส่วนอ้างอิง 60% ดังกล่าวด้วย

   **เพดานราคาตามกลุ่มลูกค้า (AUM2-CHG-160, Aum 2026-12-06):** กันไม่ให้เลือกวัตถุดิบแพงสุดแล้วตั้งราคาตาม R ที่สูงขึ้นโดยลูกค้ายังซื้อเท่าเดิม (ตัวอย่างก่อนแก้: อเมริกาโน่ร้อน R 32 → 557 บาท ลูกค้าเท่าเดิม กำไรต่อแก้ว 23 → 445 บาท)
   - `PlainR` = ราคาปกติของเมนู = R ของสูตรเดียวกันที่ใช้วัตถุดิบ "ธรรมดา" ทุกช่อง (ดาวน้อยสุด ถ้าดาวเท่ากันเลือกตัวที่ราคาตลาดถูกกว่า) คิดฝีมือคนทำ (FOOD) และโบนัสเครื่องแบบเดียวกับ R
   - แต่ละกลุ่มมีเพดาน = `PlainR × ตัวคูณ`: ครอบครัวรายได้น้อย 1.3, นักเรียน 1.3, ผู้ใช้แรงงาน 1.5, นักศึกษา 1.5, พ่อบ้าน/แม่บ้าน 1.8, ผู้สูงอายุ 1.8, ครอบครัวรายได้ปานกลาง 2.0, ออฟฟิศ 2.0, นักท่องเที่ยว 3, คนรักสุขภาพ 3, นักชิม 5, ครอบครัวเศรษฐี 6 (`data/market.json` → `premiumCeiling.ceilingMultiplierPct`)
   - ราคาที่เทียบคือ `P × สัดส่วนที่จ่ายจริง` (นับส่วนลดหน้าร้าน) ไม่รวมของสั่งเพิ่ม (ข้าวเหนียวนับในข้อบนแล้ว)
   - ราคาไม่เกินเพดาน: ซื้อครบ 100 จาก 100 (ผลเท่าเดิมทุกอย่าง) เกินเพดาน: `PremiumPer100` ตามตารางขั้นบันไดตารางเดียวใช้ทุกกลุ่ม คิดจาก "เกินเพดานกี่ %" = (ราคา − เพดาน) / เพดาน

     | เกินเพดานไม่เกิน | ยังซื้อ (คน/100) | เกินเพดานไม่เกิน | ยังซื้อ (คน/100) |
     |---|---|---|---|
     | 10% | 96 | 160% | 28 |
     | 20% | 84 | 180% | 26 |
     | 30% | 75 | 200% | 23 |
     | 40% | 67 | 250% | 20 |
     | 50% | 60 | 300% | 17 |
     | 60% | 55 | 350% | 14 |
     | 70% | 50 | 400% | 13 |
     | 80% | 46 | 500% | 11 |
     | 90% | 43 | 600% | 9 |
     | 100% | 40 | 700% | 8 |
     | 120% | 36 | 800% | 7 |
     | 140% | 32 | 900–1000% | 6 |

     เกิน 1000% ยังซื้อ 6 คน/100 ไม่มีวันเป็น 0 (ค่าตั้งต้น = `round(100 × (1 / (1 + เกิน))^1.5)` ที่กึ่งกลางขั้น แล้วบวกเพิ่ม 3 คน/100 ทุกขั้นตามที่ Aum เลือก 2026-12-06 19:17)
   - ไม่มีความเร็วการลดแยกกลุ่ม ต่างกันแค่เพดาน
   - ผลข้างเคียงที่ Aum รับทราบ: เมนูธรรมดาที่ตั้งราคาสูงกว่า R มาก ๆ จะเสียลูกค้าเพิ่มอีกนิด เช่นตั้งแพงกว่า R 50% นักเรียนเหลือ 8 จาก 100 แทน 10

4. ส่วนแบ่งฐานเมื่อมี Standard Competitors `C` ราย: ให้ `A` เป็นน้ำหนักแรงดึงดูดจาก Advertising (ค่า Neutral = 10000) แล้วใช้ `BaseShareNum=A`, `BaseShareDen=A + C*10000`. ค่า 10,000 เป็น Neutral weight / scale constant สำหรับเปรียบเทียบน้ำหนักร้านกับคู่แข่ง ไม่ใช่ Market Area Traffic, จำนวนลูกค้า หรือจำนวนผู้เดินผ่าน. Flyer Distribution เป็นข้อเสนอที่ส่งผลต่อ A: เมื่อเปิดใช้ A=11000 (+10% จาก Neutral) ตาม CHG-031 และไฟล์ 06 §11/§17. Social Media Ads และ Influencer Review ไม่เพิ่ม A; ใช้กลไก Audience/Purchase Intent และ Reputation ตามลำดับ. การรวมผลหลายช่องทางจึงไม่บวก A ซ้ำจากช่องทางที่ไม่ได้ใช้ A.
5. Reputation ของสาขาใหม่เริ่มที่ `0`, **ติดลบได้**; `+1` คะแนนเพิ่มความต้องการซื้อ `1%` ของฐานแบบ **ไม่ทบต้น**. กำหนด `RepNum=max(0,100+EffectiveReputation)` และ `RepDen=100`, โดย `EffectiveReputation` เป็นคะแนนรวมที่มีผลจริง. เมื่อ Rep ต่ำมาก Demand ต่ำสุดเป็นศูนย์. **ยังไม่มีเพดานคะแนน Reputation ที่อนุมัติ**.
6. สูตรรวมคำนวณผลของ Price, Competition, Reputation **อย่างละหนึ่งครั้งก่อน Store Demand**:

```text
ShareNum = A * PriceNum * RepNum
ShareDen = (A + C * 10000) * PriceDen * 100
# เกินเพดานราคาของกลุ่ม (ข้อ 3, AUM2-CHG-160): Share × PremiumPer100 / 100 แล้วเก็บเป็นตัวเศษบนตัวส่วนคงที่ 1,000,000,000
# จำกัด ShareNum / ShareDen อยู่ในช่วง [0,4/5] หาก C>0
# จำกัด ShareNum / ShareDen อยู่ในช่วง [0,17/20] หาก C=0 (AUM2-CHG-223: ร้านเดียวในตลาดได้ไม่เกิน 85%)
# AUM2-CHG-223: สาขาอื่นของผู้เล่นที่ทำธุรกิจเดียวกันในจังหวัดเดียวกัน นับเป็นคู่แข่ง 0.5 ร้านต่อสาขา (บวกเข้า C)
StoreDemand = SeededIntegerAllocation(PotentialProductDemand, ShareNum, ShareDen)
```

7. `SeededIntegerAllocation(N,n,d)`: คำนวณ `q=(N*n) div d`, `r=(N*n) mod d`; ใช้ Seeded RNG จำนวนเต็มช่วง `0..d-1` และให้ผลเป็น `q+1` ก็ต่อเมื่อค่าที่สุ่มน้อยกว่า `r`, มิฉะนั้น `q`. ผลต้องเป็นจำนวนเต็ม `0..N` และทำซ้ำได้จาก Seed เดิม. ค่าเพดาน Market Share ใช้กับ **อัตราจัดสรรก่อนสุ่ม**; เมื่อ N มีขนาดเล็ก อัตราส่วนยอดลูกค้าจริงในชั่วโมงนั้นอาจเกิน 80% ได้โดยไม่ได้เปลี่ยนเพดานของโมเดล. แยก RNG ตาม Branch/Day/Hour/Segment/Product ในขั้น Integration.
8. เมื่อ `PriceNum=0` จะไม่มี Store Demand เพราะราคา; เมื่อราคาต่ำกว่า R อาจเพิ่มโอกาสร้านได้ แต่ห้ามเพิ่ม Potential Market Demand หรือสร้างจำนวนคนเกินตลาด. แม้ไม่มีคู่แข่ง การตั้งราคาแพงก็ทำให้อุปสงค์ของร้านลดลงได้.
9. `Store Demand` คือ Purchase Intent แล้ว; **ห้าม** ทำ Price / Marketing / Reputation conversion ซ้ำในขั้นสร้าง Customer, Basket, Queue หรือ Sale.
10. EffectiveReputation รวมคะแนนจากอุปกรณ์/ไอเทมที่ติดตั้งและใช้งานจริงกับผลชื่อเสียงที่ระบุของกลยุทธ์ที่กำลังมีผลในสาขา เมื่อถอดอุปกรณ์หรือกลยุทธ์สิ้นผลให้นำคะแนนรายการนั้นออก ธุรกรรมหรือการส่งมอบสินค้าไม่เพิ่มคะแนนสะสม.
11. D01 ใช้ Effective Reputation ตามข้อ 5 และ 10 ในการคำนวณส่วนแบ่งตลาด. Potential Product Demand เข้าขั้นจัดสรรให้ร้านและคู่แข่งในข้อ 6 โดยตรง.

## C. ข้อสรุปที่อนุมัติ — Customer / Order / Basket

- `1 Customer` ที่ซื้อหนึ่งครั้งสร้าง `1 Order`; หนึ่ง Order มีหลาย `Product Units` ได้. สำหรับชุดทดลอง สาม Segment ครอบครัวสั่ง 2–4 หน่วยตามตารางในไฟล์ 06 §17.
- เมื่อสต็อกมีไม่ครบ Order ให้ **ขายเท่าที่มี** หากขายได้บางส่วนให้นับ Customer/Order สำเร็จ 1 ราย/1 Order และบันทึก Units Sold กับ Units Unfulfilled แยกกัน; ห้ามนับเป็น Lost Customer ซ้ำ. ถ้าสต็อกเหลือ 0 Unit ให้ใช้กฎ Stockout.
- Customer, Order, Units Sold และ Units Unfulfilled **ต้องเป็นจำนวนเต็มทั้งหมด**. ใช้ integer Basket Distribution จากไฟล์ 06 §17 และ Seed ตามขั้นตอนด้านล่าง.
- การคำนวณอัตรา/เงินสามารถใช้เศษส่วนจากจำนวนเต็ม, หน่วยย่อย และ Seeded Integer Allocation; ใช้กติกาลงบัญชีบาทเต็มในไฟล์ 03.

## D. Approved Advertising / Marketing Design — owner decisions CHG-031

Advertising และ Marketing Strategies เป็นคนละหมวด ผู้เล่นเปิดหลายช่องทางพร้อมกันได้เมื่อผลของแต่ละช่องทางไม่ซ้ำหน้าที่กัน แต่ละรายการมีค่าใช้จ่ายและผลตาม Balance Config; ไม่สะสมโบนัสถาวรเพียงเพราะเปิดใช้งานต่อเนื่อง

### Advertising

| ช่องทาง | ค่าใช้จ่าย | ผลที่อนุมัติ | กลไก |
|---|---:|---|---|
| แจกใบปลิวหน้าร้าน (Flyer Distribution) | 500 บาท/วัน | เพิ่ม Advertising Attraction 10% จาก A=10,000 เป็น A=11,000 | D01 Market Share; ไม่เพิ่ม Physical Traffic หรือ Potential Market Demand |
| ยิงโฆษณา Social Media | 2,000 บาท/วัน | Digital Audience เพิ่ม 30% ของ Market Area Traffic และ Purchase Intent ของ Audience นี้เพิ่ม 20% | สร้าง Demand source ออนไลน์แยกจาก Physical Traffic แล้วใช้ Segment / Propensity / Product / D01 ตามระบบเดิม |
| จ้าง Influencer รีวิว | 30,000 บาท/ครั้ง | Effective Reputation +20 เป็นเวลา 30 วัน | ใช้ Reputation factor ใน D01; ไม่เพิ่ม A และไม่เพิ่ม Reputation ถาวร |

กติกาเพิ่มเติม:

- Flyer และ Social Media Ads เป็นรายการรายวันที่มีผลขณะเปิดใช้และคิดค่าบริการรายวัน.
- Influencer เป็นการจ่ายครั้งเดียว; ผล +20 Reputation มีอายุ 30 วัน แล้วนำคะแนนชั่วคราวออก.
- เปิดทั้งสามช่องทางพร้อมกันได้.
- Social Media Digital Audience ใช้ Market Area Traffic เป็นฐานอ้างอิง แต่เป็น Audience source แยกต่างหาก; ห้ามแก้ MarketArea.dailyTraffic หรือเขียนทับ Physical Traffic.
- Digital Audience ใช้ Customer Segment ทั้ง 12 กลุ่มและหลักการกระจายรายชั่วโมงที่มีอยู่; ใช้ Purchase Propensity ตามระบบเดิมและเพิ่ม Purchase Intent ของ Audience นี้ 20% **ก่อน D01 Competitor Allocation** เพียงครั้งเดียว; ห้ามคำนวณซ้ำหลัง Store Demand.
- Influencer ส่งผลเฉพาะ Effective Reputation +20 ตามระยะเวลา ไม่เพิ่ม A ซ้ำ.

### Marketing Strategies

**Menu Promotion — โปรโมตเมนู**

- ค่าบริการ 50 บาท/วัน.
- เพิ่ม ProductPreference ของเมนูที่เลือก +2 คะแนนในสาขาที่เปิดใช้.
- เป็นการเปลี่ยนการกระจาย Demand ระหว่างเมนู ไม่สร้าง Potential Market Demand เพิ่ม.
- ไม่มีระบบ Menu Popularity แยกต่างหาก. รวม +2 กับ Packaging Preference ของเมนูนั้นก่อน Normalize ตาม [Product Preference](#product-preference).

**Store-wide Discount — โปรโมชั่นส่วนลดทั้งร้าน**

- ผู้เล่นเลือกอัตราส่วนลด 5%, 10%, 15% หรือ 20%.
- ส่วนลดเดียวกันใช้กับทุกเมนูของร้าน ไม่ต้องเลือกเมนูหรือกำหนดส่วนลดแยกรายสินค้า.
- ใช้กับลูกค้าฐานเดิมเท่านั้น.
- ไม่มีค่าบริการเปิดโปรโมชั่นเพิ่ม; ผลต่อ Demand และรายได้ผ่าน SetPrice / D01 ตามปกติ.

**Membership Program — ระบบสมาชิกแบบย่อ**

- ค่าดูแลระบบ 500 บาท/วัน.
- เพิ่มลูกค้าส่วนเพิ่ม 20% จาก Base Store Demand ภายใต้เพดาน Potential Market Demand / Share ที่อนุมัติ; ไม่คูณผล D01 ซ้ำ.
- ให้ส่วนลด 20% เฉพาะลูกค้าส่วนเพิ่มจาก Membership เท่านั้น.
- ลูกค้าฐานเดิมยังใช้ส่วนลดจาก Store-wide Discount ตามปกติ.
- ลูกค้าส่วนเพิ่มจาก Membership ใช้ส่วนลดสมาชิก 20% เท่านั้น; ห้ามซ้อนกับ Store-wide Discount.
- ไม่มีระบบสมัครสมาชิก แต้มสะสม ระดับสมาชิก หรือฐานข้อมูลรายบุคคล.

**Delivery Service — เดลิเวอรี**

- ฐาน Audience เดลิเวอรีเท่ากับ 30% ของ Market Area Traffic; เป็นฐานคำนวณช่องทางเดลิเวอรีแยกจาก Physical Traffic และไม่เปลี่ยน MarketArea.dailyTraffic.
- คำนวณ Segment Mix ตามสัดส่วนปกติของทำเลและใช้ Purchase Propensity ตามระบบเดิม.
- เพิ่ม Purchase Propensity อีก 10 จุดเปอร์เซ็นต์ให้ Customer Segment ครอบครัวทั้งสามกลุ่ม: ครอบครัวชนชั้นล่าง, ครอบครัวชนชั้นกลาง และครอบครัวเศรษฐี. ตัวอย่าง 6% เป็น 16%.
- อัตรา Purchase Propensity ของแต่ละ Segment เป็นคนละตัวแปรกับ Segment Mix; ไม่ต้อง Normalize อัตราเหล่านี้ให้รวมเป็น 100%.
- ใช้ราคาขายเดียวกับหน้าร้าน.
- หัก Platform Fee 30% จากยอดขายเดลิเวอรีทั้งหมด.
- แยก Delivery Orders / Sales / Platform Fee ออกจากหน้าร้านในรายงาน.

### Guardrails / integration boundaries

- Store Demand ยังคงเป็น Purchase Intent; ห้ามคำนวณ Price, Advertising หรือ Reputation ซ้ำหลัง Store Demand.
- Flyer ใช้ A เท่านั้น; Social Ads ใช้ Digital Audience + Purchase Intent; Influencer ใช้ Effective Reputation.
- Weather ไม่ใช่ตัวปรับราคาวัตถุดิบใน Wholesale Market.
- CHG-062: ไม่มี numeric MKT bonus สำหรับ Marketing Offers ใน First Slice; Forecast effects คงเดิม.
- Social Ads +20% Purchase Intent ก่อน D01 competitor allocation; deduplicate separate Social Ads / Delivery audiences. Integer allocation and combined-channel Runtime tests remain open.
- Membership +20% from Base Store Demand ภายใต้ approved market/share cap; no duplicate demand or repeated D01 conversion. Integer rounding/test remain open.
- Reputation sources นอกเหนือจากอุปกรณ์/ไอเทมที่มีผลระบุชัดและ Influencer +20 / 30-day campaign remain UNRESOLVED.

**In the game — AUM2-CHG-091 (Aum, 2026-11-29).** All seven offers run in the game. Settings are made before **เปิดร้าน** and stay until changed. Walk-in, Social Media and Delivery customers are separate sources with their own seeded draws. Owner decisions: Influencer is paid 30,000 THB from cash when hired (refused when cash is short) and counts the hiring day as day 1 of 30; Delivery orders use the shop's grill, warehouse stock and order-taking capacity. Implementation choices: Flyer A applies to walk-in customers only; Store-wide Discount and Membership are for walk-in customers, Social and Delivery customers pay SetPrice; the Social ×1.20 rate is rounded down to the whole rate unit; the two 30% audiences and the 30% platform fee round half up.


## E. Current market inputs

**Current D01 and Market Traffic model:** The market is Province → Market Category → procedurally generated Market Area. Daily Traffic is allocated to 12 approved Customer Segments and hourly profiles. D01 applies the approved Product Preference, integer price response, Competition and Reputation path once; Store Demand is capped by Potential Product Demand. No Repeat Customer Pool or post-purchase Satisfaction system is part of the model.

**Scope after CHG-035:** Use [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) for the six province profiles and the [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) for Tier Shares, Traffic weights, Segment composition, hourly weights, base utility usage, operating hours, rent, deposit and competition. Bangkok's approved demand/benchmark inputs are in file 06 §17. Other provincial inputs needed for playability, permanent balance and subscription combinations beyond the trial remain open.

**Out of scope ของ CHG-009:** เปลี่ยน `03` Accounting/Cash, `04` GameState, `05` Cursor Rules, `06` Balance Config, `08` Food Quality, ทำ Dataset 12 กลุ่ม, แก้ Engine/Code, ปรับ Inventory/Recipe/Queue หรือปล่อยใช้โมเดลใหม่ใน Vertical Slice.

## G. Price Elasticity — unit and trial-value boundary

- `E` ในสูตร D01 เป็นค่าจำนวนเต็มในหน่วย **percentage points** ตามตารางไฟล์ 06 §17 เช่น `E=18` หมายถึง Demand ลด 18% เมื่อ SetPrice เพิ่มขึ้น 10% ของ MarketReferencePrice (R). ห้ามแปลง E เป็นทศนิยม `0.18` ก่อนแทนในสูตร.
- สูตรจำนวนเต็มในข้อ B เป็นกฎโครงสร้างที่อนุมัติแล้ว; ค่า E ชุดทดลองครบ 12 Segment อยู่ในไฟล์ 06 §17.
- ค่า E ที่เคยใช้ใน Balance Test เช่น นักเรียน 18% และคนรักสุขภาพ 8% เป็น **trial values only** ไม่ใช่ค่าถาวรหรือค่าเริ่มต้นของ Core V1.

## H. D01 integration exclusions

- Reputation ยังคงเป็น Branch State และเป็นตัวแปรใน D01 ตามข้อ B; แหล่งเปลี่ยน Reputation นอกกฎที่อนุมัติและคะแนน Reputation จากไอเทมยังต้องกำหนดแยก.
- ใช้ข้อเสนอ Subscription ชุดทดลองในไฟล์ 06 §17 และลงบัญชีตามไฟล์ 03. การรวมแรงดึงดูดของหลายรายการและความเข้ากันได้ของข้อเสนอเพิ่มเติมยังรอกำหนด.
- Bangkok trial Segment, Demand and Basket values are in file 06 §17.

---

# ธุรกิจเริ่มต้น

เริ่มเลือกจาก

```text
ร้านหมูปิ้ง
ร้านข้าวกล่อง
ร้านน้ำปั่น
```

แต่ Engine ไม่ล็อกว่าผู้เล่นจะทำได้เพียงหนึ่งประเภทตลอดเกม

ภายหลังสามารถมี

```text
ร้านหมูปิ้ง 3 สาขา
ร้านข้าวกล่อง 2 สาขา
ร้านน้ำปั่น 1 สาขา
```

พร้อมกันได้

---

# ร้านหมูปิ้ง

ลักษณะเกมหลักคือ

**วัตถุดิบ + การเตรียม + เตาย่าง + การขายเป็นชุด**

เมนูวันแรกของร้านหมูปิ้งมี **หมูปิ้งต้นตำรับ หมูปิ้งนมสด และหมูปิ้งพริกไทยดำ** ขายเป็นชุดตาม [ข้อมูลเมนู](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md) ทั้งสามสูตรใช้เนื้อหมู 80 กรัมต่อชุด โดยเลือกได้เฉพาะ `pork_belly` หรือ `pork_tenderloin` ไม่ใช้หมูบดหรือเนื้อติดกระดูกในสูตรหมูปิ้ง ตัวไม้เสียบใช้ในภาพหรือคำอธิบายสินค้าเท่านั้น ไม่อยู่ในสูตรหรือสต็อก

Recipe, Inventory และ COGS ใช้ส่วนประกอบจริงของชุด ส่วนกำลังผลิตใช้หน่วยชุดต่อชั่วโมงโดยตรง

จึงยังต้องแยก

```text
Customer
Order
Product Unit = ชุด
Recipe Components = ส่วนประกอบจริงของชุด
```

อย่างชัดเจน

# ร้านข้าวกล่อง

มี 5 เมนูที่อนุมัติแล้วตาม [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md); เมนูเพิ่มไข่ในอนาคตยังไม่สร้าง SKU. ใช้ปริมาณและชนิดวัตถุดิบตามสูตรที่ระบุจริง.

ร้านข้าวกล่องผลิตระหว่างเปิดขายตาม [กติกากำลังผลิต](#production--preparation-policy--core-v1) การคาดการณ์ยอดขายใช้วางแผนสต็อกวัตถุดิบ

---

# ร้านน้ำปั่น

มี 10 Smoothie, 3 Bingsu และ 3 Cold Press Products ตาม [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md). ผลไม้มีราคา ความนิยม ฤดูกาล คุณภาพและ Margin แตกต่างกัน; Fresh Storage Duration ขึ้นกับตู้เย็นที่ใช้ ไม่ใช่อายุรายชนิดผลไม้.

ทำตาม Order

ข้อจำกัดหลักจึงเป็น

```text
เครื่องปั่น
เวลาเตรียม
คิว
วัตถุดิบ
```

และ Weather มีผลมากกว่าสองธุรกิจแรก

---

# Global Ingredient Catalog, Recipe และ Food Quality

ระบบ Ingredient / Recipe / Food Quality ทั้งหมดต้องยึด `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` เป็น Source of Truth

## Global Ingredient Catalog

เกมใช้ Ingredient Catalog กลางเพียงชุดเดียว ทุกธุรกิจและทุก Recipe ใช้ข้อมูลจาก Catalog เดียวกัน ไม่สร้าง Ingredient ซ้ำตามประเภทธุรกิจ

โครงสร้างข้อมูล

```text
Ingredient Category
↓
Ingredient
↓
Ingredient Option
```

ตัวเลือกซื้อเนื้อที่ยืนยันแล้วใช้ [บัญชีเนื้อสัตว์ใน Balance Config §14](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว) ข้อมูลตัวเลือกซื้อและเงื่อนไขสูตรอ้าง [ไฟล์ 08 §6–10](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#6-ingredient-option-คืออะไร)

## Global Ingredient Catalog — Starting V1

ตารางนี้เป็นรหัสกลุ่มวัตถุดิบของชุดเมนูเริ่มต้นและร่างส่วนประกอบอื่น รายการเนื้อที่ซื้อจริงอ่านจากบัญชีเนื้อในไฟล์ 06

| Ingredient ID | Ingredient | Category | Purchase Unit |
|---|---|---|---|
| `pork_meat` | เนื้อหมู | เนื้อสัตว์และโปรตีน | kg |
| `pork_marinade` | เครื่องหมัก | เครื่องปรุง ซอสและสารให้ความหวาน | kg |
| `sticky_rice` | ข้าวเหนียว | ข้าว แป้ง ธัญพืชและเส้น | kg |
| `jasmine_rice` | ข้าวหอมมะลิ | ข้าว แป้ง ธัญพืชและเส้น | kg |
| `chicken_meat` | เนื้อไก่ | เนื้อสัตว์และโปรตีน | kg |
| `egg` | ไข่ไก่ | เนื้อสัตว์และโปรตีน | ถาด (30 ฟอง) |
| `holy_basil` | ใบกะเพรา | ผัก เห็ด สมุนไพรและเครื่องเทศ | kg |
| `garlic` | กระเทียม | ผัก เห็ด สมุนไพรและเครื่องเทศ | kg |
| `chili` | พริก | ผัก เห็ด สมุนไพรและเครื่องเทศ | kg |
| `black_pepper` | พริกไทยดำ | ผัก เห็ด สมุนไพรและเครื่องเทศ | kg |
| `cooking_seasoning` | เครื่องปรุงรวม | เครื่องปรุง ซอสและสารให้ความหวาน | L |
| `cooking_oil` | น้ำมันปรุงอาหาร | นม ไขมันและน้ำมัน | L |
| `banana` | กล้วย | ผลไม้ | kg |
| `mango` | มะม่วง | ผลไม้ | kg |
| `watermelon` | แตงโม | ผลไม้ | kg |
| `pineapple` | สับปะรด | ผลไม้ | kg |
| `strawberry` | สตรอว์เบอร์รี | ผลไม้ | kg |
| `orange` | ส้ม | ผลไม้ | kg |
| `dragonfruit` | แก้วมังกร | ผลไม้ | kg |
| `avocado` | อะโวคาโด | ผลไม้ | kg |
| `coconut` | มะพร้าว | ผลไม้ | kg |
| `kiwi` | กีวี | ผลไม้ | kg |
| `sweetener_base` | น้ำเชื่อม | เครื่องปรุง ซอสและสารให้ความหวาน | L |
| `milk_base` | นมสด | นม ไขมันและน้ำมัน | L |
| `ice` | น้ำแข็ง | ของเหลวและฐานเครื่องดื่ม | kg |

รายการข้างต้นเป็นข้อมูลกลางของ Starting V1 โดย CHG-046 เพิ่ม `black_pepper`. ตาม CHG-048 หน่วยซื้อของวัตถุดิบที่ใช้ในสามเมนูหมูปิ้งคือ ของแข็งซื้อเป็น kg และของเหลว (นมสด) ซื้อเป็น L; ใน Recipe ใช้ของแข็งเป็น g และของเหลวเป็น ml. หน้าตลาดดึงของที่ร้านใช้จากสูตรที่บันทึกไว้จริง.

## Packaging / Consumable Resource แยกจาก Ingredient

Packaging / Consumable Resource แยกจาก Global Ingredient Catalog และไม่มี Food Quality Points. ใช้ Global Packaging Catalog 12 Options ใน file 06. หนึ่งแพ็ก = 100 ชิ้น = 500 g; หนึ่งชิ้น = 5 g; Purchase Unit=`pack`; Inventory เก็บเป็นชิ้น; Packaging เป็น Dry Resource ไม่หมดอายุ. ต้นทุนต่อชิ้น = Pack Price / 100 และถูกหักจาก Stock / COGS ตามการใช้จริงโดยไม่ตัด Cash ซ้ำตอนขาย.

## Recipe

Recipe ระบุปริมาณต่อ Product Unit และช่องวัตถุดิบ ผู้เล่นเลือก **Ingredient Option ที่จะใช้** จาก [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1) สำหรับ Product นั้น.

หนึ่งเมนูมี Recipe ที่บันทึกใช้งานอยู่ได้เพียงหนึ่งสูตร ผู้เล่นเลือก Ingredient Option แยกกันในแต่ละเมนูขณะสร้างสูตรและบันทึกไว้ สูตรนั้นถูกใช้ทุกครั้งที่ผลิตจนกว่าผู้เล่นจะเข้าไปแก้ไขสูตร ไม่เลือกวัตถุดิบใหม่ในแต่ละรอบผลิต และไม่เก็บหลายสูตรให้เมนูเดียวสลับใช้. Production ใช้ Option ที่บันทึกใน Recipe; เมื่อ Stock ไม่พอ ห้ามเปลี่ยน Option อัตโนมัติ

ปริมาณมีผลต่อ Inventory Consumption, Ingredient Cost, COGS, Production Limit from Stock และคะแนนความอร่อยตาม [กติกาคะแนน](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน)

## IngredientQualityScore และ FinalFoodQualityScore

```text
IngredientQualityScore
= sum(คะแนนที่ปัดขึ้นของวัตถุดิบแต่ละรายการตามไฟล์ 08 §13)

FinalFoodQualityScore
= IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus

`EquipmentFoodBonus=+5` เฉพาะ 3 Cold Press Product IDs เมื่อ SP03 ติดตั้ง ใช้งานได้และถูกใช้ผลิตจริง; กรณีอื่น = 0.
```

`FOOD 1 แต้ม = +1 FinalFoodQualityScore`

คะแนนไม่มีเพดาน 0–100 และไม่ Normalize ทุก Product ให้มีช่วงเดียวกัน เมนูที่มี Ingredient มากกว่าสามารถมีคะแนนสูงกว่าได้ตามธรรมชาติ

Equipment ไม่บวกคะแนนและไม่มี `qualitySupport` โดยทั่วไป; ข้อยกเว้นเดียวคือ SP03 EquipmentFoodBonus +5 ตามเงื่อนไขใน file 08 §23. ห้ามเพิ่มโบนัสคุณภาพให้ Equipment รุ่นอื่น.

## การใช้ FinalFoodQualityScore

ก่อนซื้อ

```text
FinalFoodQualityScore
→ Global Quality-Price Band
→ Market Reference Price
→ D01 price evaluation
```

คะแนนความอร่อยมีผลต่อออร์เดอร์ผ่านราคาอ้างอิงตาม D01 ในชุดทดลองนี้.

## Global Quality-Price Band

ไม่มี Quality Tier แบบ `low / mid / high` หรือ D/C/B/A ราย Product ทุกสินค้าใช้ Global Quality-Price Band กลางชุดเดียวตาม `06_BALANCE_CONFIG_V1.md` และ `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`

---

# อุปกรณ์

แต่ละรุ่นมีรหัสคงที่ ชื่อ ประเภท รูป คำอธิบาย ราคาซื้อ ช่องติดตั้งที่รองรับ อัตราค่าเสื่อม และปริมาณไฟ/น้ำต่อชั่วโมงทำงาน เลือกรุ่นจากคุณสมบัติของรุ่นโดยตรง เลิกแบ่งอุปกรณ์เป็นระดับประหยัด/มาตรฐาน/พรีเมียมหรือเชิงพาณิชย์ อุปกรณ์เก็บของมีคลาส Fresh/Dry ความจุ kg-eq และระยะเก็บตามกติกาคลัง

อุปกรณ์รุ่นเดียวใช้ข้ามธุรกิจที่รองรับได้ อ่านกำลังผลิตจาก [งานและรุ่นที่ใช้จริง](#production--preparation-policy--core-v1) ไฟ/น้ำและค่าเสื่อมอ้างอิงจากรุ่น และคำนวณ FinalFoodQualityScore ตามไฟล์ 08

# Equipment service life

Each model has a service life derived from its assigned daily straight-line depreciation rate. Daily depreciation is posted only while the equipment is installed at a branch. Depreciation pauses while the item is stored in the Central Inventory Bag and resumes after it is installed again; storage time does not increase accumulated depreciation. When Book Value reaches zero, the item stops working and cannot be installed or used. This is the only equipment-specific condition that stops an otherwise functional item: there is no Equipment Condition, wear, random failure or condition-based Capacity reduction. Replacement is a new purchase. Use the exact DailyDepreciationRate assigned to each Equipment ID in file 06 and cap the posted amount at the remaining Book Value under [Equipment Purchase, Depreciation, Resale and Expiry](03_SIMULATION_AND_FINANCE.md#equipment-purchase-depreciation-resale-and-expiry).

# Equipment Templates and installation

## Pork-shop Equipment Catalog — EQ-02 / EQ-03 / EQ-04

The owner-approved pork-shop catalog contains 15 models. Stable IDs are used by the game; Prototype IDs identify the corresponding supplied image assets.

| Code | Category | Approved name | Prototype ID | Stable Equipment ID |
|---|---|---|---|---|
| G01 | Grill | เตาปิ้งถ่านเหล็ก | `grill_01` | `grill_iron` |
| G02 | Grill | เตาปิ้งถ่านสแตนเลส | `grill_02` | `grill_charcoal_stainless` |
| G03 | Grill | เตาปิ้งแก๊สหัวเดี่ยว | `grill_03` | `grill_gas_single` |
| G04 | Grill | เตาปิ้งแก๊สสองหัว | `grill_04` | `grill_gas_double` |
| G05 | Grill | เตาปิ้งแก๊สสามหัว | `grill_05` | `grill_gas_triple` |
| F01 | Refrigerator | ตู้เย็นมินิบาร์ | `fridge_01` | `fridge_minibar` |
| F02 | Refrigerator | ตู้เย็นประตูเดียว | `fridge_02` | `fridge_single_door` |
| F03 | Refrigerator | ตู้เย็นสองประตู | `fridge_03` | `fridge_two_door` |
| F04 | Refrigerator | ตู้เย็นบานคู่ | `fridge_04` | `fridge_double_door` |
| F05 | Refrigerator | ตู้เย็นครัวร้านอาหาร | `fridge_05` | `fridge_commercial_kitchen` |
| D01 | Dry Cabinet | ตู้เก็บของไม้ | `cabinet_01` | `cabinet_wood` |
| D02 | Dry Cabinet | ตู้เก็บของไมลามิเนต | `cabinet_02` | `cabinet_melamine` |
| D03 | Dry Cabinet | ตู้เก็บของเหล็ก | `cabinet_03` | `cabinet_steel` |
| D04 | Dry Cabinet | ตู้เก็บของสแตนเลส | `cabinet_04` | `cabinet_stainless` |
| D05 | Dry Cabinet | ตู้เก็บของสแตนเลสสี่บาน | `cabinet_05` | `cabinet_stainless_4door` |

D02 uses the owner-approved final name “ตู้เก็บของไมลามิเนต”; the earlier Prototype JSON label “ตู้เก็บของไม้อัด” is not the active catalog name. This 15-model set is the pork-shop catalog and does not define equipment for boxed-meal or smoothie businesses. The 24 rear-counter and shelf models of [file 06 §5.1a](06_BALANCE_CONFIG_V1.md#51a-rear-counter-and-shelf-equipment--aum2-chg-094) (AUM2-CHG-094) fit every business.

### Approved initial installation points

| Point | Scene position | Intended use | Initial state |
|---|---|---|---|
| 1–2 | Front counter | Grill 1 / Grill 2 | Available at start |
| 3–5 | Rear counter | Rear-counter equipment (scale, queue caller, order tablet, desk fan) | Available at start (AUM2-CHG-155) |
| 6 | Left floor/storage area | Refrigerator / Fresh Storage | Available at start |
| 7 | Right floor/storage area | Dry Storage Cabinet | Available at start |
| 8–9 | Left shelves | Shelf equipment (open sign, credibility, lucky cat, potted plant) | Available at start (AUM2-CHG-155) |
| 10–11 | Right shelves | Shelf equipment | Available at start (AUM2-CHG-155) |

**AUM2-CHG-155 (Aum 2026-12-05):** the Shop Upgrade is removed; every point is open from the start. These 11 points are kept until the new points per shop size (10 m² = 8 points, the cash counter included; 20 / 40 / 80 m² proposed 13 / 18 / 24) are placed on the 20:9 scenes with the 52° equipment pictures.

**AUM2-CHG-168 (Aum 2026-12-07) — replaces the 11 points above:** every shop size has its own points on its redrawn scene, the same for every business (`data/shop_layouts.json`, positions locked by Aum; table in file 06 §23). Kitchen-counter points (4 / 9 / 10 / 14 for 10 / 20 / 40 / 80 m²) take the business's counter machines and extras, with no cap on the number of machines (each still needs an operator); support slots on the kitchen counter (0 / 1 / 2 / 2) and the 3 cash-counter points take only the 24 small items; stove points (1 / 2 / 4 / 4) exist only in businesses that cook on a stove, and a business whose only machine is the stove has no kitchen-counter points; one fridge and one storage cabinet point in every size; the dish set, dishwasher and table points (3 / 6 / 12) stand on the scene in dine-in branches. Every item sits in the middle of its slot at real size; floor items stand against the wall.

**AUM2-CHG-176 / CHG-180 (Aum 2026-12-09) — angled 40 cm grid layout, 12 / 24 / 48 / 80 m², 6-seat tables, paid counters (2×2 slots) and store/sell:** the 2D static point scene is replaced by an angled isometric-style 40 × 40 cm floor grid (`15×5 / 15×10 / 20×15 / 25×20` cells for `12 / 24 / 48 / 80 m²`, with a 3 × 3 cell reserved entrance at the front-right corner). Countertop equipment must be placed on purchased counters (standard 4 × 2 cells = 2,500 THB holding 2 items; compact 2 × 2 cells = 1,200 THB holding 1 item; every countertop item occupies a fixed 2 × 2 cell slot centered with its natural sprite proportion; capped at `2 / 3 / 5 / 8` counters per shop size; same 0.50%/1.5 daily depreciation rate as tables). Each category keeps its shop-size quota; when full, the player must store to the Central Inventory Bag or sell an existing item before buying another (no automatic swap-on-tap in Decoration Mode). The 24 small support/cash items are temporarily hidden from Decoration Mode pending new angled art. Tables TB02–TB21 occupy 4 × 6 cells (rotatable to 6 × 4) and seat 6 customers (12 seated customers per hour at 2 turns/hour). Theme change cost uses the new shop sizes (`2,400 / 4,800 / 9,600 / 16,000` THB).

**Smoothie shop (AUM2-CHG-121, Aum 2026-12-01; AUM2-CHG-123):** points 1–2 are two counter points `blender_1` and `blender_2` for blenders BL01–BL05, the bingsu ice shaver SP01 (moved to the dessert cafe in AUM2-CHG-161) and the cold-press juicer SP03 (a machine makes only its own menus; the three kinds share the two-machine limit), at exactly the places of the pork shop's `grill_1` and `grill_2`; points 3–11 are as above, and the three rear-counter points also take the cream-cheese foam mixer SP02 (AUM2-CHG-124). A new shop starts with every point available (AUM2-CHG-155). One operator runs two blenders, so the owner runs both; blenders use electricity and no fuel.

**Four Dine-in businesses and the 45-menu file (AUM2-CHG-156, Aum 2026-12-06):** Aum's `AUM2_45_Menus.xlsx` (kept with Aum's note in `collab/source-data/menus-45/`) adds 90 menus to the 24 existing ones: pork skewer 5, boxed meal 8, smoothie 17, and the new businesses coffee 15, Isan food 15, Northern food 15 and made-to-order 15, with 188 new ingredient options (existing ones reused; only `cooking_seasoning_basic` is renamed ซอสอเนกประสงค์).

| Business | Tag | Production points 1–2 | Machines | Rear counter adds |
|---|---|---|---|---|
| coffee | Dine-in | `espresso_1`, `espresso_2` (counter) | espresso E01–E05 | — |
| isan_food | Dine-in | `cook_1`, `cook_2` (floor, short rear counter) | stove or grill | mortar M01 |
| northern_food | Dine-in | `cook_1`, `cook_2` (floor, short rear counter) | stove or grill | — |
| made_to_order | Dine-in | `stove_1`, `stove_2` (floor, short rear counter) | stove | — |
| smoothie | Takeaway | `blender_1`, `blender_2` | blender / juicer | foam mixer |
| dessert_cafe | Dine-in, 24 / 48 / 80 m² only | `shaver_1`, `shaver_2` (counter) | ice shaver SP01 | foam mixer, toaster T01 |

- A Dine-in business picks 12 / 24 / 48 / 80 m² (legacy 10 / 20 / 40 / 80 m²); 12 m² sells take-away only, 24 / 48 / 80 m² sell dine-in and take-away. Takeaway businesses stay 12 m². The size is fixed; changing it means moving the branch.
- Dine-in shops have table points (3 / 6 / 12 for 24 / 48 / 80 m²) for the 6-seat tables TB02–TB21 (TB01 is gone, AUM2-CHG-168; 6 seats since AUM2-CHG-176), plus a wall point for the dish set DS01 and a point for the dishwasher DW01 (Aum 2026-12-06). A dine-in shop needs both the dish set and the dishwasher to seat anyone; neither has another effect.
- Unit words shown in the game (Aum 2026-12-06, card "ที่ ทุกร้าน"): every food menu counts in **ที่** (boxed meal, Isan, Northern, made-to-order, and the sticky rice), pork skewers in **ชุด** and every drink in **แก้ว**. Dine-in and take-away use the same word. The words live in each business file's `text.sellUnit`.
- Turmeric grilled chicken rice (boxed meal) is pan-grilled on the stove.
- Crispy pork is a ready-made ingredient (`crispy_pork`: regular 2★, less-fat 3★); the three crispy-pork menus use 0.8 × the raw pork belly the file listed (46 / 52 / 75 g).
- Mineral water is an option in the four americano recipes.
- Coconut ice cream is fresh stock (fridge); coconut ice cream toast bingsu needs a toaster in the shop (presence only, no capacity).
- No preparation system: recipe quantities are raw weights, preparation yields are already in them.
- Isan and Northern orders come with sticky rice (order add-on, file 03 Hourly Order Fulfilment and file 06 §22); the shop picks plain, black or butterfly-pea rice on the recipe page.
- Service time: pork keeps 0.4 + 0.8 minutes; every other business 0.5 + 1.0.

**Dessert cafe (AUM2-CHG-161, Aum 2026-12-06; dedicated market profile AUM2-CHG-189, Aum 2026-12-09):** every bingsu (8 menus) moved out of the smoothie shop into the Dine-in business คาเฟ่ของหวาน (`dessert_cafe`), because bingsu melts and does not suit takeaway. The cafe rents only 24 / 48 / 80 m² (a business file may list `shopSizesSqm`; a 12 m² shop has no seats), sells by **ที่**, makes bingsu on two ice-shaver points and keeps the toaster and the cream-cheese foam mixer at the rear counter. Its market profile in `data/businesses/dessert_cafe.json` uses dedicated dessert-cafe propensity (strongest in university students 26%, food enthusiasts 24%, tourists 23%, school students 22%, and wealthy/middle-income families 22%/20%, with health-conscious at 7%), dine-in sharing baskets, and indoor cold-dessert weather deltas (+30% hot, +15% sunny, −25% cold, softer rain/dust penalties than takeaway). The smoothie shop keeps 25 menus (smoothies, mixed smoothies, cold-press juices) and no longer takes the ice shaver or the toaster.
- Customer data of the new businesses: coffee copies the smoothie market profile, the three food businesses the boxed-meal profile; menu preferences come from the file's ลูกค้า tab.
- Data layout (Aum answer 13 and Q17): `data/businesses/<business>.json` (tag, production points, service time, market profile, order add-on), `data/products/<business>.json`, `data/ingredients/<category>.json` (9 categories), checked by `tests/data/integrity.test.ts`.

**Boxed-meal shop (AUM2-CHG-120, Aum 2026-12-01):** points 1–2 are two floor points `stove_1` and `stove_2` for stoves S01–S05, standing in the gap beside the boxed-meal scene's shorter rear counter; points 3–11 are the same as above. A new shop starts with `stove_1`, `stove_2`, the refrigerator and the dry cabinet available. One owner runs one stove, so the second stove and S05 (two operators) work only when employees exist; until then they stay idle and burn no fuel.

The 11 points are the initial scene layout, not a system maximum. New points may be added only where the scene has a real compatible surface/space. Compatible Surface Types are Counter Surface, Shelf Surface, Floor / Storage and Wall Surface. Equipment Model compatibility must be checked before purchase and installation; free placement is not allowed.

### Production equipment restrictions

- Pork skewer production uses G01–G05 grills only, with capacity measured directly in sets/hour/grill.
- No rice cooker, rice-cooking step or Rice Cooker Capacity Source exists for pork or for any rice-menu business.
- Boxed-meal production retains one pan per operator; S01–S04 require one operator per stove and S05 requires two. **AUM2-CHG-132 (Aum 2026-12-02):** S05 also runs with one operator at half capacity (30 boxes an hour); with two it makes the full 60. It never stops the shop from opening. Use the approved S01–S05 Balance in [file 06 §19.1](06_BALANCE_CONFIG_V1.md#191-equipment-source-data-eq-05-and-eq-06). Rice is an Ingredient, not a separate capacity source.
- Standard Smoothie uses BL01–BL05; Bingsu uses SP01, Cold Press uses SP03. Both count within the two-machine-per-operator limit. SP02 is the installed/functional accessory gate for cream-cheese Topping. The drink's Primary Production Actor operates it within the drink's production time and Capacity.
- Equipment with Book Value above zero works at its configured model rate. No Condition, wear, failure or condition-based capacity reduction applies.

- กำหนดช่องติดตั้งล่วงหน้าตามประเภทธุรกิจ พร้อมประเภทอุปกรณ์ที่รองรับ ความจำเป็นก่อนเปิดร้าน สถานะปลดล็อกตั้งต้น และเงื่อนไขปลดล็อกช่องเพิ่มเติม สำหรับร้านข้าวกล่องและร้านเครื่องดื่ม ให้กำหนดจำนวน ตำแหน่ง รหัส จุดลงกระทะและ SP02 ตลอดจนรุ่นที่รองรับและเงื่อนไขปลดล็อก ตอนออกแบบ UX/UI และสร้างฉากร้านจริงตาม [ไฟล์ 04](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#installation-point-and-purchase-interaction)
- ช่องที่ปลดล็อกแล้วติดตั้งอุปกรณ์ที่รองรับได้หนึ่งชิ้น ช่องผลิตจะให้กำลังผลิตเมื่อเครื่องที่ต้องใช้ติดตั้งครบ ใช้งานได้ และมีคนคุม
- ซื้อจากช่องที่เลือกแล้วติดตั้งทันที ถ้าช่องมีเครื่องเดิม ให้ย้ายเครื่องเดิมเข้ากระเป๋ากลางอัตโนมัติพร้อมวันที่ซื้อ ค่าเสื่อม และมูลค่าที่เหลือ
- การเปลี่ยนเครื่องใช้ช่องว่างในกระเป๋ากลางหนึ่งช่อง ถ้าเต็มให้แจ้งผู้เล่นและเก็บเงินกับเครื่องเดิมไว้ตามเดิม หักเงินและสลับเครื่องเป็นรายการเดียวหลังตรวจยอดเงิน ความเข้ากันได้ สถานะช่อง และพื้นที่เก็บผ่าน
- ดู [หน้าซื้อและติดตั้ง](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#equipment-purchase-and-installation) และ [ข้อมูลรุ่นและกำลังผลิตตามงาน](06_BALANCE_CONFIG_V1.md#2-production--preparation-v1)

# Central Inventory Bag and Branch Warehouse

**Central Inventory Bag**

- One shared central bag stores equipment, ingredients and Packaging / Consumable Resources.
- On-screen name (Aum, 2026-11-29, AUM2-CHG-089): the game calls it **กระเป๋า** everywhere (was "กระเป๋ากลาง").
- Starting capacity: 50 slots. Maximum capacity: 100 slots.
- Equipment: each individual equipment item uses one slot regardless of physical size.
- Ingredients stack without quantity limit only when both ingredientId and ingredientOptionId match. Different purchase options / qualities remain separate stacks so the player can distinguish them.
- Packaging / Consumable Resources stack by their resource ID.
- The bag is slot-based; branch warehouse storage is quantity-based.
- Fresh Ingredient in the Central Inventory Bag is not refrigerated. Any Fresh Ingredient still outside compatible Fresh Storage at 24:00 expires and becomes Waste, including stock in the Central Inventory Bag. Dry Ingredients and Packaging do not expire. Equipment held in the central bag does not accrue depreciation while stored.
- Expand the existing bag one slot at a time. The first additional slot costs 1,000 THB; each subsequent slot costs 500 THB more than the preceding slot. Formula: NextSlotCost = 1,000 + 500 × PreviouslyPurchasedExtraSlots.

**Branch Warehouse**

- Each branch has its own ingredient warehouse, separate from the central bag.
- Warehouse sections are Fresh and Dry; usable storage requires compatible installed storage equipment (F01–F05 for Fresh, including ice_basic; D01–D05 for Dry including Packaging). No freezer prerequisite for ice.
- The player transfers ingredients from the central bag into the branch warehouse through the warehouse screen; do not require clicking individual equipment to deposit items.
- Branch warehouse capacity uses one `kg-equivalent (kg-eq)` measure, not bag slots. For capacity only: 1 kg = 1 kg-eq; 1 L = 1 kg-eq; 1,000 g / 1,000 ml = 1 kg-eq. Recipe, purchase and quality units remain g, kg, ml and L.
- Warehouse stock is tracked in batches with ingredientId, ingredientOptionId, quantity, unit cost, quality points, compatible Storage Equipment ID, `kgEquivalent` and FIFO. Fresh `daysLeft` follows the [Fresh storage lifecycle](#fresh-ingredient-storage-lifecycle); do not use per-Option `shelfLifeDays` as a second limit. Fresh outside a compatible refrigerator at Closing 24:00 expires; Fresh in a compatible refrigerator retains its remaining days under that lifecycle. Dry Ingredients and Packaging do not expire.
- F01–F05 capacities are 20/40/60/100/200 kg-eq; D01–D05 are 30/50/70/100/200 kg-eq. kg-eq is capacity-only; it does not convert ml to g for Recipe / COGS / Quality.
- Packaging space (Aum, 2026-11-29, AUM2-CHG-089): Packaging uses the Dry cabinet at 100 pieces = 1 kg-eq.
- Selling uses warehouse stock only (Aum, 2026-11-29, AUM2-CHG-089): production takes Ingredients from the fridge or dry cabinet and Packaging from the dry cabinet; stock in the Central Inventory Bag is never used to sell. When warehouse stock cannot make one unit of any priced menu, **เปิดร้าน** is refused. A new shop therefore needs a fridge and a dry cabinet before its first sale.
- Transfers (AUM2-CHG-089): moving a bag stack into a full fridge or cabinet moves what fits (FIFO, whole grams / whole pieces) and the rest stays in the bag; moving a warehouse stack out returns the whole stack to the bag and needs a free slot unless the bag already holds that stack. See [หน้าคลังสินค้า](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#หน้าคลังสินค้า--aum2-chg-089).


# Business Dataset — 3 ธุรกิจเริ่มต้น

สามธุรกิจในส่วนนี้เป็นเพียง **ตัวเลือกธุรกิจเริ่มต้น** ไม่ใช่ขอบเขตธุรกิจทั้งหมดของเกม

```text
startingBusinessTypeIds = [
  "pork_skewer",
  "boxed_meal",
  "smoothie"
]
```

ธุรกิจประเภทใหม่ในอนาคตเพิ่มผ่าน `businessTypeId` ใหม่ โดยใช้ Core Engine เดิม ไม่ล็อกระบบไว้ที่สามธุรกิจนี้

## โครงข้อมูลที่ใช้ร่วมกัน

Business Definition อ้างอิงข้อมูลกลาง ไม่สร้าง Ingredient Catalog ซ้ำในแต่ละธุรกิจ

```text
businessTypeId
products[]
ingredientRefs[]
recipes[]
packagingOptions[]
equipmentOptions[]
startupCost
capacityModel
```

ความหมายภาษาไทย

| ชื่อข้อมูล | ความหมาย |
|---|---|
| `businessTypeId` | รหัสประเภทธุรกิจ |
| `products` | สินค้าหรือเมนูที่ขาย |
| `ingredientRefs` | รายการ `ingredientId` จาก Global Ingredient Catalog ที่ Recipe ของธุรกิจนี้อ้างอิง |
| `recipes` | สูตรที่บอกว่าสินค้าหนึ่งหน่วยใช้ Ingredient อะไรและเท่าไร |
| `packagingOptions` | ตัวเลือก Packaging / Consumable Resource แยกจาก Ingredient |
| `equipmentOptions` | ตัวเลือกอุปกรณ์ |
| `startupCost` | เงินเริ่มต้นก่อนค่าเช่าและเงินประกันทำเล |
| `capacityModel` | งานผลิต หน่วยขาย รุ่นอุปกรณ์ที่รองรับ และจำนวนจุดที่คนหนึ่งคุมพร้อมกันได้ |

Ingredient Options เป็นข้อมูลกลางของ `GlobalIngredientCatalog` ไม่ถูกฝังซ้ำใน Business Definition

Product แต่ละรายการต้องมีอย่างน้อย

```text
productId
salesUnit
recipeId
```

`SetPrice` เป็นค่าที่ผู้เล่นกำหนดแยกตาม Product ในแต่ละสาขา หลังเห็น Ingredient Cost, Packaging Cost, estimated unit cost, FinalFoodQualityScore และ MarketReferencePrice. ค่านี้เป็นข้อมูลการดำเนินงานของสาขา ไม่ใช่ข้อมูลตั้งต้นของ Product.

Market Reference Price ต้องคำนวณจาก `FinalFoodQualityScore → Global Quality-Price Band` เท่านั้น

ค่าราคา ต้นทุน Capacity และค่า Balance อื่นเก็บใน Data/Config ไม่ Hard-code ใน UI

## Quality Point ของวัตถุดิบที่ใช้กับทุกธุรกิจ

ทุกธุรกิจใช้ Ingredient Options จาก Global Ingredient Catalog เดียวกัน เนื้อสัตว์คำนวณคะแนนจากราคากลาง ปริมาณจริง และดาวของไอเทมตาม [กติกาคะแนนในไฟล์ 08](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน) Recipe รวมคะแนนที่ปัดขึ้นทีละวัตถุดิบ แล้วบวก `PrimaryProductionActor.FOOD` และ `EquipmentFoodBonus` ตาม file 08 §23 เพื่อได้ `FinalFoodQualityScore`

## Global Packaging — CHG-062

Use the 12 exact global Box/Cup/Bag options in file 06 §13.1. Select one primary Box/Cup and one Bag independently per Product Recipe. Tier bonus +0/+1/+2/+3 per item (max +6 total) combines with active Menu Promotion before the single [Product Preference](#product-preference) normalization of existing Potential Market Demand.

---

# Dataset — ร้านหมูปิ้ง

## Business Definition

```text
businessTypeId = pork_skewer
productionPattern = batch_grill
salesUnit = set
```

ความหมาย

- `batch_grill` = ย่างหมูปิ้งเป็น Batch
- `salesUnit = set` = หน่วยที่ลูกค้าเห็นและซื้อคือ “ชุด”

Gameplay หลัก

ซื้อและจัดเก็บวัตถุดิบ → ย่างเป็นรอบระหว่างเปิดร้าน → ประกอบเป็นชุดและขายตามออเดอร์ การเตรียมวัตถุดิบใช้ขั้นรวม กำลังผลิตนับเป็นชุดต่อชั่วโมงจากอุปกรณ์ที่ใช้จริง

## สินค้า


เมนูวันแรกของสาขาร้านหมูปิ้งมีครบทั้ง **หมูปิ้งต้นตำรับ หมูปิ้งนมสด และหมูปิ้งพริกไทยดำ** ใช้หน่วยขาย **ชุด** ทุกเมนู ลูกค้าหนึ่ง Order ซื้อได้หนึ่งชุดหรือหลายชุดตาม Basket Generation

เมนูต้นตำรับอ้าง Product ID `pork_skewer_set`. ผู้เล่นกำหนด SetPrice เองทุก Product ในแต่ละ Branch; MarketReferencePrice คำนวณจาก Global Quality-Price Band ในไฟล์ 06 §15.

## Ingredient References จาก Global Catalog


ทั้งสามสูตรใช้ **หมู 80 กรัมต่อชุด** และเลือกได้เฉพาะ `pork_belly` หรือ `pork_tenderloin` จาก [บัญชีเนื้อสัตว์](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว) ข้าวเหนียว 100 กรัมและเครื่องหมัก 15 กรัมต่อชุดเป็นส่วนร่วม โดยแต่ละเมนูเลือกตัวเลือกข้าวเหนียวและเครื่องหมักของตัวเอง; หมูปิ้งนมสดเพิ่มนมสด 15 มล. และหมูปิ้งพริกไทยดำเพิ่มพริกไทยดำ 2.5 กรัม

## Packaging / Consumable Resources


ทุก Product Unit ใช้ Global Packaging Catalog ตามไฟล์ 06 §13.1 โดยเลือก Box 1 ชิ้นและ Bag 1 ชิ้นแยกกันใน Recipe. Packaging เป็น Consumable Resource แยกจาก Ingredient, มีต้นทุน Inventory/COGS ตามการใช้จริง และไม่มี Food Quality Points.

## สูตร — ชุดหมูปิ้ง 1 ชุด


แต่ละเมนูมี Recipe ที่บันทึกใช้งานอยู่หนึ่งสูตร ผู้เล่นเลือกตัวเลือกซื้อของเนื้อ ข้าวเหนียว และเครื่องหมักแยกกันในแต่ละเมนูขณะสร้างสูตร; สูตรที่บันทึกจะถูกใช้ทุกครั้งที่ผลิตจนกว่าจะมีการแก้ไข ไม่เลือกวัตถุดิบใหม่ในแต่ละ Batch ปริมาณต่อชุดเป็นไปตามตารางเมนูที่ยืนยันแล้ว ตัวไม้เสียบไม่นับในสูตร จำนวนหน่วยที่ขาย หรือสต็อก

## บรรจุภัณฑ์


```text
1 Product Unit ที่ขาย = 1 ชุดบรรจุภัณฑ์
```

ถ้า Order เดียวซื้อ 2 ชุด ต้องใช้บรรจุภัณฑ์ 2 ชุด

## อุปกรณ์

ร้านหมูปิ้งใช้เตาย่าง G01–G05 เป็นอุปกรณ์ผลิตเพียงประเภทเดียว ไม่มีหม้อหุงข้าวเหนียว ไม่มี Rice Cooker และไม่มี Rice Cooker Capacity Source. งานย่างอ่านกำลังผลิตในหน่วยชุดต่อชั่วโมงตามรุ่นที่ติดตั้ง คนหนึ่งคุมได้ 2 เตาพร้อมกัน กำหนดรุ่นที่ขาย อุปกรณ์ที่ใช้ร่วมกัน ราคา และกำลังผลิตจริงตาม [Balance Config §2](06_BALANCE_CONFIG_V1.md#2-production--preparation-v1). อุปกรณ์ที่มี Book Value มากกว่า 0 ทำงานตามกำลังผลิตรุ่นปกติ ไม่มี Condition, Wear, Failure หรือ Capacity Reduction จากสภาพอุปกรณ์.

## Startup Cost

งบวัตถุดิบและบรรจุภัณฑ์อ้างอิงเดิม

```text
initialInventoryBudget = 4,000 บาท
initialPackagingBudget = 1,000 บาท
```

เงินลงทุนอุปกรณ์มาจากราคาจริงของรุ่นที่เลือก ค่าเช่าและเงินประกันคิดตามทำเล

---

# Dataset — ร้านข้าวกล่อง

## Business Definition

```text
businessTypeId = boxed_meal
productionPattern = batch_during_opening
salesUnit = box
```

ผลิตระหว่างเปิดขายจากรุ่นอุปกรณ์ที่ติดตั้งจริงและคนผัดที่รับผิดชอบ โดยใช้กล่องเป็นหน่วยผลิตและขาย

## สินค้า


| Product ID | เมนู | หน่วยขาย |
|---|---|---|---:|
| `basil_pork_rice` | ข้าวกะเพราหมูชิ้น | กล่อง |
| `garlic_pork_rice` | ข้าวหมูกระเทียม | กล่อง |
| `basil_chicken_rice` | ข้าวกะเพราไก่ | กล่อง |
| `garlic_chicken_rice` | ข้าวไก่กระเทียม | กล่อง |
| `pork_omelet_rice` | ข้าวไข่เจียวหมูสับ | กล่อง |

## Ingredient References จาก Global Catalog


Recipe ของร้านข้าวกล่องอ้างอิง Ingredient กลางดังนี้

```text
jasmine_rice
pork_meat
chicken_meat
egg
holy_basil
garlic
chili
cooking_seasoning
cooking_oil
```

Purchase Options, ราคา และ Quality Point อยู่ใน Global Catalog / `06_BALANCE_CONFIG_V1.md` ส่วนระยะเก็บจริงมาจากอุปกรณ์

## Packaging / Consumable Resources


ทุก Product Unit ใช้ Global Packaging Catalog โดยเลือก Box 1 ชิ้นและ Bag 1 ชิ้นแยกกันใน Recipe. Packaging เป็น Consumable Resource แยกจาก Ingredient, มีต้นทุน Inventory/COGS ตามการใช้จริง และไม่มี Food Quality Points.

ผักหลักยังแยกเป็น Ingredient จริง เช่น ใบกะเพรา กระเทียม และพริก ไม่ใช้หมวดรวม “ผักประกอบ”

## สูตร

ใช้ปริมาณต่อกล่องและรายการวัตถุดิบของข้าวกล่องทั้ง 5 เมนูจาก [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md) โดยตรง. `pork_omelet_rice` ใช้ไข่ 2 ฟองต่อกล่อง. เลือก Box และ Bag แยกกัน อย่างละ 1 ชิ้นต่อกล่อง.

## อุปกรณ์

งานทำข้าวกล่องอ่านกำลังผลิตในหน่วยกล่องต่อชั่วโมงตามรุ่นที่ติดตั้งครบ คนหนึ่งใช้ได้ 1 กระทะขณะผัด ไม่มีหม้อหุงข้าว ไม่มีขั้นตอนหุงข้าวแยก และไม่มี Rice Cooker Capacity Source สำหรับเมนูข้าวทุกเมนู. ข้าวสารยังคงเป็น Ingredient ใน Recipe ตามเดิม. กำหนดรุ่นกระทะ อุปกรณ์ที่ใช้ร่วมกัน ราคา และกำลังผลิตจริงตาม [Balance Config §2](06_BALANCE_CONFIG_V1.md#2-production--preparation-v1).

## Startup Cost

งบวัตถุดิบและบรรจุภัณฑ์อ้างอิงเดิม

```text
initialInventoryBudget = 6,000 บาท
initialPackagingBudget = 1,000 บาท
```

เงินลงทุนอุปกรณ์มาจากราคาจริงของรุ่นที่เลือก ค่าเช่าและเงินประกันคิดตามทำเล

---

# Dataset — ร้านน้ำปั่น

## Business Definition

```text
businessTypeId = smoothie
productionPattern = made_to_order
salesUnit = cup
```

ความหมาย

- `made_to_order` = ทำสินค้าเมื่อลูกค้าสั่ง
- อ่านกำลังผลิตจากเครื่องปั่นที่ติดตั้งและมีคนคุม ในหน่วยแก้วต่อชั่วโมง

Gameplay หลัก

```text
Order
↓
ตรวจวัตถุดิบ
↓
Production ตาม Order
↓
Sales
```

## สินค้า


| Product ID | เมนู | หน่วยขาย |
|---|---|---|---:|
| `banana_smoothie` | กล้วยปั่น | แก้ว |
| `mango_smoothie` | มะม่วงปั่น | แก้ว |
| `watermelon_smoothie` | แตงโมปั่น | แก้ว |
| `pineapple_smoothie` | สับปะรดปั่น | แก้ว |
| `strawberry_smoothie` | สตรอว์เบอร์รีปั่น | แก้ว |
| `orange_smoothie` | ส้มปั่น | แก้ว |
| `dragonfruit_smoothie` | แก้วมังกรปั่น | แก้ว |
| `avocado_smoothie` | อะโวคาโดปั่น | แก้ว |
| `coconut_smoothie` | มะพร้าวปั่น | แก้ว |
| `kiwi_smoothie` | กีวีปั่น | แก้ว |

## Ingredient References จาก Global Catalog


Recipe ของร้านน้ำปั่นอ้างอิง Ingredient กลางดังนี้

```text
banana
mango
watermelon
pineapple
strawberry
orange
dragonfruit
avocado
coconut
kiwi
sweetener_base
milk_base
ice
```

Purchase Options, ราคา และ Quality Point อยู่ใน Global Catalog / `06_BALANCE_CONFIG_V1.md` ส่วนระยะเก็บจริงมาจากอุปกรณ์

## Packaging / Consumable Resources


ทุก Product Unit ใช้ Global Packaging Catalog โดยเลือก Cup 1 ชิ้นและ Bag 1 ชิ้นแยกกันใน Recipe. Packaging เป็น Consumable Resource แยกจาก Ingredient, มีต้นทุน Inventory/COGS ตามการใช้จริง และไม่มี Food Quality Points.

## สูตรพื้นฐานน้ำปั่น


ทุกเมนูใช้โครงสูตรเดียวกันและเปลี่ยนชนิดผลไม้ตามเมนู

### สูตรผลไม้ทั่วไป

| วัตถุดิบ | ปริมาณต่อแก้ว |
|---|---:|
| ผลไม้ตามเมนู | 200 กรัม |
| น้ำเชื่อม | 20 ml |
| น้ำแข็ง | 200 กรัม |
| Cup ที่เลือก | 1 ชิ้น |
| Bag ที่เลือก | 1 ชิ้น |

ใช้กับ มะม่วง แตงโม สับปะรด ส้ม แก้วมังกร มะพร้าว และกีวี

### สูตรผลไม้ใส่นม

| วัตถุดิบ | ปริมาณต่อแก้ว |
|---|---:|
| ผลไม้ตามเมนู | 150 กรัม |
| นม | 50 ml |
| น้ำเชื่อม | 20 ml |
| น้ำแข็ง | 200 กรัม |
| Cup ที่เลือก | 1 ชิ้น |
| Bag ที่เลือก | 1 ชิ้น |

ใช้กับ กล้วย สตรอว์เบอร์รี และอะโวคาโด

แต่ละ Product ยังมี Recipe ID ของตัวเองใน Data เพื่อคำนวณ Ingredient Cost และ COGS แยกกันได้

## อุปกรณ์

งานปั่นอ่านกำลังผลิตในหน่วยแก้วต่อชั่วโมงตามรุ่นที่ติดตั้ง คนหนึ่งคุมได้ 2 เครื่องพร้อมกัน กำหนดรุ่นที่ขาย อุปกรณ์ที่ใช้ร่วมกัน ราคา และกำลังผลิตจริงตาม [Balance Config §2](06_BALANCE_CONFIG_V1.md#2-production--preparation-v1)

## Startup Cost

งบวัตถุดิบและบรรจุภัณฑ์อ้างอิงเดิม

```text
initialInventoryBudget = 6,000 บาท
initialPackagingBudget = 1,000 บาท
```

เงินลงทุนอุปกรณ์มาจากราคาจริงของรุ่นที่เลือก ค่าเช่าและเงินประกันคิดตามทำเล

---

## AUM2-CHG-062 — Approved 24 Product / Recipe Register and Global Packaging Mapping

The 24 existing Product IDs and their Recipe quantities are approved as listed in `data/CHG062/AUM2_Approved_Product_Register_CHG062.md` and the versioned Menu Planning workbook. Distribution is 3 pork + 5 boxed meal + 10 smoothie + 3 bingsu + 3 Cold Press. No Product ID is created for Topping or additional-egg variants. The three Cold Press Product IDs require SP03; the three Bingsu Product IDs require SP01; standard smoothies use BL01–BL05. Boxed meal uses the approved EQ-05 Stove models and one pan per operator.

**Global Packaging Mapping:** Pork and boxed-meal Products require one selected Box + one selected Bag per Product Unit. Smoothie, Bingsu and Cold Press Products require one selected Cup + one selected Bag per Product Unit; Bingsu uses an ordinary Cup. Each Product stores its primary and bag options independently. Packaging is a real Recipe Resource and a production gate: if either required packaging stock is short, the Product Unit cannot be produced.

**Topping:** Use [Global Topping System V1](#global-topping-system-v1).

**Extra Egg:** First Slice V1 uses the Product Register. `pork_omelet_rice` uses `chicken_egg` 2 ฟองต่อกล่อง. ไม่มี Extra Egg SKU, Modifier, Product ID หรือราคาบวกต่อฟอง. หากมี Product เพิ่มไข่ในอนาคต ให้เพิ่มเป็นไข่เต็มฟองตาม Recipe ที่อนุมัติแยกต่างหาก.

---

# Global Topping System V1

Topping เป็น Order Modifier ที่สุ่มแยกต่อเครื่องดื่มหนึ่งแก้วใน Order System เดิม. แก้วเดียวมีหลายชนิดได้และชนิดเดียวกันไม่ซ้ำในแก้วนั้น. Catalog มี 6 ชนิด ปริมาณชนิดละ 30 g ราคาบวกเพิ่มคงที่ และ Selection Weight ตาม [Topping Balance](06_BALANCE_CONFIG_V1.md#20-global-topping-balance-v1).

## Topping compatibility

Topping ทั้งหกชนิดในไฟล์ 06 §20 ใช้กับ Smoothie และ Bingsu ทั้ง 13 Products ต่อไปนี้ (78 คู่). Cold Press ทั้ง 3 Products ใช้สูตรพื้นฐานโดยไม่มี Topping.

| กลุ่ม | Product IDs ที่รองรับ Topping ทั้งหกชนิด |
|---|---|
| Smoothie | `banana_smoothie`, `mango_smoothie`, `watermelon_smoothie`, `pineapple_smoothie`, `strawberry_smoothie`, `orange_smoothie`, `dragonfruit_smoothie`, `avocado_smoothie`, `coconut_smoothie`, `kiwi_smoothie` |
| Bingsu | `mango_bingsu`, `strawberry_bingsu`, `watermelon_bingsu` |

การเปิดขายรายสาขาและเงื่อนไขอุปกรณ์มีผลตามกติกาด้านล่าง.

## Branch activation

หน้า Menu / Recipe Setup เดิมให้ผู้เล่นเปิดหรือปิด Topping รายชนิดของแต่ละสาขาและบันทึกใน Career Save. Candidate มาจากชนิดที่เปิดใช้งานและเข้ากับ Product. ครีมชีสต้องมี SP02 ติดตั้งและใช้งานได้. เมื่อไม่มี Candidate ให้ขายเครื่องดื่มพื้นฐานตามกฎการผลิตเดิม.

## Per-cup selection

หลังคำนวณ D01 ของเครื่องดื่มพื้นฐาน สร้าง Order ตาม Demand และ Service Capacity แล้วสุ่ม Topping แยกต่อ Product Unit ที่เป็นแก้ว. ใช้ Probability จำนวน Topping เดียวกันกับ Customer Segments เดิมทั้ง 12 กลุ่ม และใช้ Weighted Random Sampling Without Replacement.

1. สุ่มจำนวนชนิดจากตาราง 1–5 ชนิดในไฟล์ 06 §20.
2. รวบรวม Candidate ที่เปิดใช้และเข้ากันได้. จำกัดจำนวนที่เลือกที่จำนวน Candidate ที่มี โดยรวม Probability ของจำนวนที่เกินไว้ที่จำนวนสูงสุดที่เลือกได้.
3. สุ่มชนิดตาม Weight ของ Candidate ที่เหลือ แล้วนำชนิดที่เลือกออกและคำนวณ Weight รวมใหม่ ทำซ้ำจนครบจำนวน.
4. บันทึกผลเป็น Topping Modifiers ของ Order Line แยกแต่ละแก้ว แล้วส่งผลเดิมไป Production และ Inventory.

เมื่อมี Candidate อย่างน้อยหนึ่งชนิด ผลสุ่มมีอย่างน้อยหนึ่งชนิด. เมื่อเพิ่ม Topping ในอนาคต ให้เพิ่ม Option และ Config ที่ได้รับอนุมัติพร้อม Weight ของรายการใหม่ ใช้ Weight เดิมของรายการเดิมและ Normalize ตาม Candidate ที่เปิดใช้งาน. Distribution ของจำนวนชนิดคงตาม Config.

D01 ใช้ Demand ของเครื่องดื่มพื้นฐานเพียงครั้งเดียว. Topping ไม่เพิ่ม Traffic, Potential Market Demand, Customers หรือ Orders และราคาบวกเพิ่มไม่เปลี่ยน Base Drink Demand. Selection Weight เป็นค่าคงที่.

## Price, consumption and production

```text
TotalSellingPrice = BaseDrinkSetPrice + Sum(DeliveredToppingSurcharge)
```

BaseDrinkSetPrice เป็นราคาที่ผู้เล่นตั้งให้ Product พื้นฐาน. ราคาบวกเพิ่มของแต่ละ Topping มาจาก Config. รายได้ส่วนเพิ่มอ้าง Modifiers ที่ส่งมอบจริง.

หลังสุ่ม ตรวจ Stock ของแต่ละชนิดที่เลือก ตัดเฉพาะชนิดที่ไม่พอและใช้ชนิดที่เหลือตามผลเดิม. ไม่สุ่มทดแทน. เมื่อขาดทั้งหมด ให้ขายเครื่องดื่มพื้นฐานหากผ่านเงื่อนไขผลิตเดิม. การขาด Topping อย่างเดียวไม่ยกเลิก Order.

Primary Production Actor ของเครื่องดื่มทำ Topping และใช้ SP02 ด้วย. ใช้ Production Time และ Capacity ของเครื่องดื่มเดิม. ไม่มีเวลาเตรียมเพิ่ม, Task Time, Capacity หรือ Actor assignment แยกสำหรับ Topping. SP02 เป็น Accessory.

หัก Option ที่ใช้จริงชนิดละ 30 g ตาม FIFO และต้นทุนล็อต. คง Ingredient identity, Batch, Unit Cost และ Inventory Valuation. Dry และ Fresh ใช้ [กฎจัดเก็บเดิม](#fresh-ingredient-storage-lifecycle). ลง Revenue, COGS และ Waste ตาม [ไฟล์ 03](03_SIMULATION_AND_FINANCE.md#topping-order-and-accounting-integration).

คำนวณ IngredientQualityScore, FinalFoodQualityScore, EquipmentFoodBonus และ MarketReferencePrice จากเครื่องดื่มพื้นฐานตาม [ไฟล์ 08 §29](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#29-topping-ingredient-consumption-and-quality). Base Drink SetPrice และ Base Drink Demand ใช้ค่าเดิม. รายได้ส่วนเพิ่มมาจาก Surcharge ของชนิดที่ส่งมอบจริง.

## Save and repeatability

Save บันทึก Branch Topping Activation, Topping Catalog Version, Selection Weight, Count Probability Distribution, Surcharge, per-cup Order Line Topping Selection, Inventory Transactions, Accounting Entries, Game Seed และข้อมูลสุ่มที่ใช้ทำซ้ำผลเดิม. Load ใช้ผลที่บันทึกไว้และไม่สุ่ม Topping ซ้ำ. Customer objects ยังคงเป็น transient ตามกฎเดิม และผล Order ที่บันทึกเป็นหลักฐานการขายรักษา Modifiers ของแต่ละแก้ว.

# Production / Preparation Policy — Core V1

**AUM2-CHG-036:** ธุรกิจเริ่มต้นทั้งสามผลิตช่วงเปิดขาย ร้านหมูปิ้งย่างเป็นรอบ ร้านข้าวกล่องผลิตระหว่างเปิดร้าน และร้านน้ำปั่นทำตามออเดอร์. หน่วย Batch และผล FOOD/OPS ใช้ [First Slice execution rules](01_CHARACTER_AND_TRAITS.md#first-slice-execution-rules). ร้านหมูปิ้งใช้เตาย่างเป็นอุปกรณ์ผลิตเพียงประเภทเดียว และเมนูข้าวทุกเมนูไม่มีหม้อหุงข้าว ไม่มีขั้นตอนหุงข้าวแยก และไม่มี Rice Cooker Capacity Source; ข้าวยังคงเป็น Ingredient ตาม Recipe.

1. งานผลิตของประเภทธุรกิจระบุหน่วยขาย อุปกรณ์ที่ต้องใช้ร่วมกัน และจำนวนเครื่องหรือชุดที่คนหนึ่งคุมได้ ค่ากำลังผลิตเป็นหน่วยขายต่อชั่วโมง โดยอ้างอิง **ประเภทธุรกิจ + งานผลิต + รหัสรุ่นที่ติดตั้งจริง** ถ้างานใช้หลายชิ้นให้ใช้ชุดรหัสรุ่นที่จับคู่กับงานนั้น
2. นับจุดผลิตที่ปลดล็อก อุปกรณ์ติดตั้งครบและยังใช้งานได้ และมีคนคุมจุดนั้นจริงตามเพดานของงาน รวมกำลังของเครื่องเดียวกันเพียงครั้งเดียว
3. กำลังผลิตสาขาต่อชั่วโมง = ผลรวมอัตราของจุดที่ผ่านเงื่อนไขในชั่วโมงที่เปิดร้าน หน่วยเป็นชุด กล่อง แก้ว หรือจานตามงาน ผลผลิตและยอดขายยังผ่านสต็อก วัตถุดิบ บรรจุภัณฑ์ และออเดอร์ตาม [Hourly Order Fulfilment](03_SIMULATION_AND_FINANCE.md#hourly-order-fulfilment)
4. คนหนึ่งคุมได้ **1 กระทะสำหรับงานผัด, 2 เตาสำหรับงานย่างหมูปิ้ง หรือ 2 เครื่องปั่นสำหรับงานปั่น** ตามงานจริง ตัวอย่าง ใช้เตาย่าง 3 เตาพร้อมกันต้องมีคนคุม 2 คน
5. กระทะรุ่นเดียวกันในงานทำข้าวกล่องและงานผัดตามสั่งอ่านกำลังผลิตคนละรายการตามงาน เปลี่ยนรุ่นแล้วอ่านค่าของรุ่นที่ติดตั้งใหม่ กำหนดรายการรุ่นและอัตราจริงตอนจัดทำแค็ตตาล็อก

---

# Location & Market System — Traffic-Based Target Schema (AUM2-CHG-021 CURRENT)

> **Current target direction (CHG-021 CURRENT on main):** The market is organized as Province → Market Category → Market Area. Market Areas are procedurally generated. Daily Traffic, not Population, is the market-size input. The former Population-based Market Area input is superseded.

## Province and Market Category

- `ProvinceDailyTraffic` is the integer daily Traffic total assigned to a province.
- The national game baseline is `70,000,000` Traffic units per day across 77 provinces. Each province's `ProvinceDailyTraffic` is assigned from the integer `population` value in the [owner-selected game dataset](../data/thailand_population_70m_77provinces.json).
- The selected source file is based on the 2025 Population and Housing Census (สำมะโนประชากรและเคหะ พ.ศ. 2568), adjusted to a 70-million national base and rounded once to 100,000-unit increments. It contains 77 provinces, of which 18 entries are marked as estimates.
- This is an owner-selected game Traffic baseline derived from the province dataset; it is not a claim that the values are measured pedestrian / passerby counts.
- All provinces use the same five standard Market Categories: `Education`, `Commercial`, `Community`, `Industrial` and `Tourism`.
- Each Market Area belongs to exactly one Market Category. Classify it by the main activity that generates its Traffic; mixed-use characteristics do not create a second Category or duplicate the area's Traffic.
- Categories are consistent across provinces. Look up the province's group in [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) and use that group's Category Share set for both Traffic and Area counts. Use the exact integer method and minimums in §1 of Integer Traffic and Potential Demand Allocation below.
- Category Traffic totals must reconcile exactly to Province Daily Traffic.

### Approved Market Category definitions

| Category ID | Category | Main Traffic-generating activity |
|---|---|---|
| `education` | Education | Education activity, such as schools, universities and other educational institutions |
| `commercial` | Commercial | Commerce, offices and business activity |
| `community` | Community | Residential communities and neighborhood activity |
| `industrial` | Industrial | Industrial workplaces, factories, warehouses and related worker activity |
| `tourism` | Tourism | Tourism, visitor attractions and leisure activity |

### Category and Tier inputs

Use the [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) for each Market Category's Segment composition, base utility usage and permitted operating hours. Apply the shared rent, deposit and seeded competitor rules to every Area. Weather exposure, utility availability and allowed businesses are defined for the Bangkok trial in file 06 §17. Values outside that trial and separate Category event modifiers require their own approval.

## Market Area generation and Traffic

- Market Areas are generated procedurally from configuration and Seed; the previous fixed 18-Location catalogue is not the target catalogue.
- `MaxMarketAreaCount = ProvinceDailyTraffic / 10,000`. This is the maximum number of Market Areas available in the province, not an average Traffic value or a minimum Traffic requirement for each individual Area.
- Under the selected 77-province source dataset, every ProvinceDailyTraffic value is a multiple of 100,000, so the province-level division by 10,000 produces a whole-number maximum without rounding.
- Allocate whole-number Category counts using the shared Category Share and the minimum of one.
- Every province must therefore have at least five Market Areas, with at least one Area for each Category.
- Each Market Area belongs to one Province and one Market Category, and has a `High`, `Medium` or `Low` Traffic Tier.
- Use one Tier Share set per province and one Traffic Weight ratio per scenario as specified in §1 of Integer Traffic and Potential Demand Allocation.
- The sum of `dailyTraffic` across all Market Areas in a Category must equal that Category's `CategoryDailyTraffic`. No Area may receive a fractional Traffic unit.
- Use the province's Category and Tier Shares in [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) and the nationwide initial High:Medium:Low Traffic Weight of **3:2:1**.

## Market Area and business eligibility

- A Market Area may allow one business type or a choice of several business types. The proposed `allowedBusinessTypes` field lists the eligible types.
- A player may operate at most one branch in a Market Area. If several business types are allowed, the player selects one; they are alternatives, not simultaneous player businesses.
- Expansion requires selecting another Market Area. With sufficient funds for the applicable setup transactions, the player can confirm the Area and set up the additional branch before a responsible operator is assigned. The branch can trade when its opening requirements are met, including Player or Employee Manager responsibility under file 01. An unassigned branch stays closed and its applicable rent still accrues under file 03.
- Demand for the player's branch is calculated for the selected business type only. Do not create simultaneous player-branch Demand for every allowed business type.
- Competition uses D01 Standard Competitors and the fixed count generated for the Area.

## Market Area Traffic record

| Field | Meaning | Status |
|---|---|---|
| `marketAreaId` | Stable ID for the generated area | Required for generated Area or confirmed snapshot |
| `provinceId` | Parent province | Required for generated Area or confirmed snapshot |
| `marketCategoryId` | Parent Market Category | Required for generated Area or confirmed snapshot |
| `trafficTier` | High / Medium / Low | Group Tier Shares in [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034); player-facing labels in [Location Selection](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#location-selection) |
| `dailyTraffic` | Total customer-unit Traffic per day | Required for generated Area or confirmed snapshot |
| `segmentTraffic[12]` | Daily Traffic by the 12 approved Segment IDs | Required for generated Area or confirmed snapshot |
| `allowedBusinessTypes` | Business types that may be selected for the one player branch | PROPOSED |
| `rentPerDay`, `deposit` | Rent and refundable deposit | [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035); post according to file 03 |
| `competitorCount` | Standard Competitors, drawn once by Traffic Tier | Pinned in the preview and selected-Area snapshot |
| `weatherExposure` | Area sensitivity to weather | Bangkok profile in file 06 §17; other provinces pending |
| `electricity`, `water` | Utility availability and base usage per open hour | Shared base usage by Category under file 06 §18; availability under §17 for Bangkok |
| `allowedHours` | Permitted branch operating hours | Shared by Market Category under file 06 §18 |

These fields describe the required Area values. File 04 specifies preview, location confirmation, branch naming and Save. Use file 06 §18 for the shared inputs and §17 for approved Bangkok-only trial inputs.

## Customer-unit and Segment Traffic rules

- The 12 stable Customer Segment IDs from CHG-018 remain unchanged.
- Allocate each Area's Traffic to the 12 Segments using §2 of Integer Traffic and Potential Demand Allocation and its province/category profile.
- All Segment Traffic uses customer units. For individual Segments, one individual is one unit. For family Segments, one family / household is one unit regardless of the number of household members.
- One family unit that becomes a buyer creates one Customer and one Order; the Order may contain multiple Product Units. If stock is insufficient, sell the available quantity under the existing partial-fulfilment rule.
- Category affinity descriptions (e.g. Education has more students; Commercial has more office workers; Industrial has more workers; Community has more families / homemakers / seniors; Tourism has more tourists / food enthusiasts) are qualitative examples only, not numerical weights or permanent formulas.
- `dailyTraffic` must equal the sum of the 12 `segmentTraffic` values for the Market Area.

## SegmentHourlyDistribution — Traffic Profile

- Keep the `SegmentHourlyDistribution` concept from CHG-019, but apply it to each Segment's daily Traffic units rather than Population.
- Each of the 12 Segments has one 24-hour integer-weight profile. The same profile is used each day and evaluated against the game's Global Clock.
- Profiles may differ by Segment; they are not required to have different numerical values in every case.
- Each profile has 24 non-negative integer weights with a positive total. Bangkok trial weights are in file 06 §17.
- One daily Traffic unit is allocated to one primary hour only, not repeated across multiple hours.

## Daily Events and Traffic

- Baseline Market Area Traffic is stable configuration data.
- Events may increase or decrease daily Traffic on specific days (e.g. festival, school activity or special event). Event catalogue, stacking, numerical modifiers and affected areas remain unresolved.
- Keep Traffic modifiers distinct from `WeatherDemandModifier` in the Demand formula to avoid applying the same effect twice. The precise separation / stacking rules remain unresolved.
- **AUM2-CHG-131 (Aum 2026-12-02):** events that change Traffic or purchase are enabled; see [Random Events](#random-events--aum2-chg-131). A traffic change multiplies the area's Traffic, a purchase change multiplies the Segment's propensity; both multiply `WeatherDemandModifier` once, and the total stays within 40%–180% of a normal day. Only one customer-changing event (calendar included) is in effect on any day.

## Procedural Market Area Generation

Use a career's pinned Game Seed, world configuration and generation-rule version. Assign a stable ID `<provinceId>/<marketCategoryId>/<ordinal>` (e.g. `TH-10/commercial/0054`). Ordinals within a Category are contiguous, assigned in High, Medium, Low order and stable for that pinned configuration. Derive each generated property from Game Seed, stable Area ID and property name. Preview and selection order cannot change the result or consume daily-event randomness. Persist the exact confirmed preview as specified in [Save System](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#save-system).

## Operating hours and constraints

- The player chooses each branch's operating schedule within the selected Market Area's `allowedHours`.
- Preserve the existing Global Clock constraints: earliest branch opening 07:00 and common end-of-day close at 24:00, subject to the active D02 / CHG-011–014 rules.
- `allowedHours` constrains branch operation; it is not a Traffic Profile.

## Competition

Draw one uniform whole-number Standard Competitor count within the Area's nationwide Tier range in file 06 §18 using the property's seeded draw. Show that same count on the location card and preserve it through repeated previews, confirmation and reload. Use that count in D01; competitors remain aggregate Standard Competitors. Loan term is the career difficulty setting.

# Standard Competitors in generated Market Areas

Read the generated Area's `competitorCount` and apply the D01 Market Share formula. The active Segment, time and Product Preference profiles are in file 06 §17.

# Validation ของ Province / Market / Area Traffic Dataset

~~~text
provinceId ต้องไม่ซ้ำและเป็น stable ID
ProvinceDailyTraffic เป็นจำนวนเต็มไม่ติดลบ
Market Category shares ใช้ exact integer ratios และผลรวมเท่ากับ 100%
CategoryDailyTraffic รวมกันต้องเท่ากับ ProvinceDailyTraffic
MaxMarketAreaCount = ProvinceDailyTraffic / 10,000 ต้องเป็นจำนวนเต็ม; ทุกหมวดได้อย่างน้อยหนึ่ง Area และหนึ่ง Traffic
Market Area ทุกแห่งต้องมี marketAreaId ไม่ซ้ำ, provinceId และ marketCategoryId ที่ถูกต้อง
trafficTier ต้องเป็น High / Medium / Low
dailyTraffic เป็นจำนวนเต็มไม่ติดลบ
segmentTraffic ต้องมีครบ 12 approved Segment IDs และทุกค่าเป็นจำนวนเต็มไม่ติดลบ
sum(segmentTraffic) ต้องเท่ากับ dailyTraffic
allowedBusinessTypes ต้องมีอย่างน้อยหนึ่ง Business Type ที่ถูกต้อง
Market Area หนึ่งแห่งมี Player Branch ได้ไม่เกินหนึ่งสาขา และเลือก Business Type ได้หนึ่งประเภท
Category Market Area dailyTraffic รวมกันต้องเท่ากับ CategoryDailyTraffic
~~~

# Validation ของ SegmentHourlyDistribution — Traffic Target

~~~text
customerSegments ต้องมีครบ 12 approved Segment IDs และไม่มี ID ซ้ำ
SegmentHourlyDistribution ต้องมี 24 hourly weights ต่อ Segment
ทุก weight เป็นจำนวนเต็มไม่ติดลบ และผลรวมต่อ Segment > 0
Profile ใช้ชุดเดียวกันทุกวันและอิง Global Clock
Traffic unit ของครอบครัวนับหนึ่งครอบครัว = หนึ่งหน่วย
~~~

# Daily Segment Traffic, Potential Market Demand และ Product Demand

## Integer Traffic and Potential Demand Allocation — CHG-021

> **Traffic target:** Market Area daily Traffic is allocated from Province → Market Category → Market Area, then divided into the 12 approved Segment customer units. CHG-021 records the structure and preserves the approved integer / demand principles; the exact upstream allocations are defined below for CHG-030.

### 1. Province → Category → Market Area

**Province totals and category minimums.** Use the same province Category Share to allocate both `ProvinceDailyTraffic` and `MaxMarketAreaCount = ProvinceDailyTraffic / 10,000`. For each allocation separately calculate exact full-total quotas, then set each Category amount to `max(1, floor(quota))`. While short, add one to the Category with greatest `quota − amount`. While over, remove one from the Category with greatest `amount − quota` among Categories above one. Recalculate after each change. Break ties by Education → Commercial → Community → Industrial → Tourism. Both allocations must reconcile exactly and each Category must receive at least one Traffic unit and one Area.

**Tier counts.** Use the province's High / Medium / Low Tier Share profile independently inside each Category. Floor quotas and distribute the remaining slots by largest remainder, breaking ties High → Medium → Low. A Tier may have zero Areas; province-wide Tier totals are the sum of the Category results.

**Traffic per Area.** In each Category use each Area's Tier weight, with the sum of all generated Area weights in that Category as denominator. Floor exact Traffic quotas and distribute the remaining units by largest remainder. Break ties by ascending stable ordinal inside the Category. The total must match Category Traffic, and Areas in the same Tier within that Category differ by at most one.

Approved Category Shares and Tier Shares for all provinces are in [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034). Use its initial 3:2:1 Traffic Weight and the [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) for the other approved allocation and property inputs.

### 2. Market Area → 12 Segment Traffic

- `dailyTraffic` is an integer count of customer Traffic units passing through the Market Area in one day.
- `segmentTraffic[12]` represents that daily Traffic split across the 12 approved Segment IDs. Its values are non-negative integers and must sum exactly to `dailyTraffic`.
- Use the shared 12-Segment composition for the Area's Market Category across all provinces and Tiers as specified in file 06 §18. Floor exact Segment quotas and distribute remaining units by largest remainder, breaking ties in the CHG-018 order.
- All Segment Traffic is measured in customer units. One family / household in a family Segment is one Traffic unit regardless of household member count.

### 3. SegmentHourlyDistribution — daily Segment Traffic to 24 hours

- `SegmentHourlyDistribution(segment, hour)` has 24 non-negative integer weights per Segment, shared across Market Areas and used every day.
- The Profile distributes each Segment's daily Traffic units to one primary hour. A Traffic unit is not repeated across multiple hours.
- The Profile is a time-distribution input, not a purchase propensity multiplier. `PurchaseTimeProfile` is not separately multiplied in the target formula.
- Use **Largest Remainder Method** across all 24 hours. The sum of hourly Segment Traffic must equal that Segment's daily `segmentTraffic` exactly.

~~~text
N = segmentTraffic[segment]
W = sum(SegmentHourlyDistribution[segment][hour] for all 24 hours)
base_h = (N * weight_h) div W
remainder_h = (N * weight_h) mod W
leftover = N - sum(base_h)
Give +1 to the leftover hours with the largest remainders.
If tied at the allocation boundary, use Seeded RNG.
HourlySegmentTraffic_h = base_h (+1 when selected)
~~~

Invariants:
- Hourly Segment Traffic values are integers >= 0.
- Sum of 24 hourly values equals the Segment's daily Traffic.
- No fractional Traffic unit and no duplicate allocation of one unit across hours.
- Same inputs and Seed reproduce the same tie outcome; exact Seed Key / RNG stream remains an integration detail.

### 4. Potential Market Demand per Segment / selected business / hour

Only calculate Demand for the one business type selected by the player's branch in this Market Area:

~~~text
EffectiveDemandRate_h =
min(1, BasePurchasePropensity(segment, selectedBusinessType)
       * WeatherDemandModifier(marketArea, selectedBusinessType, hour))

ExpectedPotentialDemand_h =
HourlySegmentTraffic_h * EffectiveDemandRate_h
~~~

- `EffectiveDemandRate` is capped at 1 (100%) of the relevant hourly Segment Traffic, as previously approved.
- `BasePurchasePropensity` is the base propensity of a Segment Traffic unit to buy from the selected business type.
- `WeatherDemandModifier` remains separate from Traffic changes. Event-driven Traffic modifiers and their stacking with Weather Demand remain unresolved.
- Calculate all 24 expected hourly Demand values jointly for the Market Area / Segment / selected Business / day.
- Use exact integer numerator / denominator arithmetic. Do not use floating-point customer or Traffic counts.
- Round the daily sum to the nearest integer, with exactly 0.5 rounded up, then use Largest Remainder Method to allocate that integer daily Demand total across the 24 hours.

~~~text
TargetDailyPotentialDemand = RoundHalfUp(sum(ExpectedPotentialDemand_h for 24 hours))
base_h = floor(ExpectedPotentialDemand_h)
remainder_h = fractional remainder of ExpectedPotentialDemand_h
leftover = TargetDailyPotentialDemand - sum(base_h)
Give +1 to the leftover hours with the largest fractional remainders.
If tied at the allocation boundary, use Seeded RNG.
PotentialMarketDemand_h = base_h (+1 when selected)
~~~

Invariants:
- PotentialMarketDemand per hour is an integer >= 0.
- PotentialMarketDemand_h must not exceed HourlySegmentTraffic_h.
- Daily PotentialMarketDemand must not exceed the daily `segmentTraffic` for the selected business calculation.
- Same inputs and Seed reproduce the same result.

### 5. Product Demand and Store Demand

- ProductPreference must divide existing Potential Market Demand among active products; it must not create additional Demand.
- Allocate integer `PotentialProductDemand` using Product Preference below.
- D01 Market Share / Standard Competitor allocation remains the next step after integer Product Demand exists. Do not reapply Price, Competition, Reputation or Advertising after Store Demand.
- Customer, Order and Product Unit counts remain integers.

### 6. Scope of the allocation

The 77-province Traffic dataset supplies Traffic totals. [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) and its shared inputs define Category Shares, Tier Shares, Traffic weighting, Segment composition, hourly distribution and the approved shared Area properties. Enabling a province for play also requires its remaining applicable inputs and validation in Audit GAP-11. Traffic counts aggregate customer units across Areas.

### 7. Synthetic calculation example — hourly allocation only

Example fixture (not approved Balance Config):

~~~text
segmentTraffic[school_student] = 101
SegmentHourlyDistribution weights: 07:00=30, 08:00=20, 12:00=25, 15:00=15, 16:00=10
HourlySegmentTraffic = 31, 20, 25, 15, 10 (sum = 101)

Assume BasePurchasePropensity = 1/2 and WeatherDemandModifier = 3/4:
EffectiveDemandRate = 3/8
Expected daily Potential Market Demand = 303/8 = 37.875
RoundHalfUp = 38
Largest Remainder hourly Demand = 12, 7, 9, 6, 4 (sum = 38)
~~~

All values in this example are synthetic arithmetic fixtures, not approved Traffic, Profile, Propensity or Weather values.

## Product Preference

Tier 1/2/3/4 ให้ +0/+1/+2/+3 ต่อชิ้น. รวม Primary Packaging และ Bag ได้สูงสุด +6. Menu Promotion ให้ +2 เฉพาะเมนูที่เลือกขณะโปรโมตที่สาขานั้น (50 บาท/วัน).

```text
PackagingPreferenceBonus = PrimaryPackagingTierBonus + BagTierBonus
MenuPromotionBonus = 2 if MenuPromotionActive else 0
FinalProductPreference = BaseProductPreference + PackagingPreferenceBonus + MenuPromotionBonus
```

ตัวอย่าง BaseProductPreference 10, Box Tier 4 +3, Bag Tier 3 +2 และ Menu Promotion +2 ได้ FinalProductPreference 17. โบนัสทั้งสองมีผลเฉพาะน้ำหนักที่ใช้จัดสรร Potential Market Demand ที่มีอยู่. ไม่เพิ่ม Traffic หรือ Potential Market Demand และไม่บวกผลโดยตรงกับ Store Demand, Reputation, Food Quality หรือ MarketReferencePrice.

For each Segment and hour, allocate its Potential Market Demand over Product IDs actively for sale. Menu lists may expand through upgrades; the input is the current open menu, including any newly sold Product ID. Normalize the non-negative FinalProductPreference weights together once over that menu after adding both bonuses. Floor quotas, then allocate remaining units by largest remainder, with ascending Product ID as the tie-break. A missing base entry in the Bangkok trial uses 10. An explicit base zero remains 0 before bonuses are added. If the open menu is empty or total weight is zero, keep market-level Demand and set Product and Store Demand to zero. A single open menu with positive weight receives the full allocation. Apply D01 once per allocated Product/Segment/hour.

# Market Reference Price และการประเมินราคา

ทุก Product ใช้ `FinalFoodQualityScore` ผ่าน Global Quality-Price Band กลางเพื่อคำนวณ `MarketReferencePrice` ตามไฟล์ 08 และไฟล์ 06 §15. MarketReferencePrice ไม่ใช่ SetPrice และไม่มีตารางราคาอ้างอิงเฉพาะ Product.

ผู้เล่นกรอก `SetPrice` เองสำหรับแต่ละ Product ในแต่ละสาขา. D01 ใช้สูตรจำนวนเต็ม `PriceNum` / `PriceDen` และค่า E ราย Segment ตามข้อ B ของหัวข้อ Approved Customer / D01 Design ด้านบน. ห้ามใช้สูตร `PriceRatio ^ (-Elasticity)` หรือ `PriceFactor` clamp.
# Competition, Market Share และ Store Demand

## Current Reputation Rule

**Two-Tier Organic Reputation (`AUM2-CHG-203`, daily balance tuned in `AUM2-CHG-205` / `AUM2-CHG-207`):**
- Each branch carries an integer organic `reputationScore` in `[100, 500]` (`100 = 1.0 ★`, `250 = 2.5 ★` neutral default for new/legacy branches, `500 = 5.0 ★`) and a canonical `brandKey`.
- Each brand carries an organic brand score in `GameState.brandReputations[brandKey]` (`100..500`, default `250`). When a brand has 1 open branch, `effectiveStarsScore` uses 100% branch score; when `>= 2` open branches share `brandKey`, it uses **70% branch + 30% brand**.
- Organic stars map linearly into D01 `demand.ts` via `starsToDemandReputation(score) = round((score - 250) / 5)`: `1.0 ★ -> -30%`, `2.5 ★ -> 0%`, `5.0 ★ -> +50%`.
- Additive hype and decor bonuses (rear-counter/shelf reputation items, Influencer, Brand Investor `+5`, 14-day Brand Launch `0..+10`) stay **outside** the organic star score and stack directly into `totalEffectiveReputation` (`100 + reputation`).
- Daily branch update runs at closing for open branches with `unitsSold + unfulfilledUnits > 0` (capped at `+8` / `-20` per day, half gain at `>= 400`, HQ Operations Lv.1–5 shield `-5%..-25%` on raw loss when covered and onboarded; `closedByStamina` omitted per `AUM2-CHG-195`). Positive gain awards `+4` at `>= 85%` fulfillment, `+2` at `>= 75%`, or `+1` at `>= 65%` with zero stockouts, plus `+1` for fair pricing (`avgPriceRatio <= 1.15`). Penalties apply `max(0, failedRate - 0.03) × 28` (3% baseline tolerance matching the 2.5%+2.5% base error rates), `stockOutRate × 24`, `max(0, capMissRate - 0.15) × 10` (15% peak-hour queue tolerance), `noSeatRate × 8`, `floor(waitedCustomers / 5)` (max `4`), and `-3` when overpriced (`avgPriceRatio > 1.35`). Brand score syncs 1:1 for single-branch brands and moves 10% toward the 7-day volume-weighted average (capped at `±3/day`, min `±1` when `|diff| >= 5`) for multi-branch brands.
- Relocating a branch pulls its `reputationScore` halfway toward `250` while preserving `brandKey` and `brandReputations`. Closing a branch preserves `brandReputations`. The `brand_avg_reputation` board mission evaluates average `effectiveStarsScore` (`>= 380` or `>= baseRep + 30`).

# การรองรับหลายสาขาและบริษัท

แต่ละ Branch คำนวณตลาดของตนเองจาก Location ของสาขานั้น

```text
Branch
├─ marketAreaId
├─ reputation
├─ subscriptions
└─ marketShareBySegmentAndProduct
```

เมื่อเปิดสาขาใหม่ ใช้ `competitorCount` จากข้อมูลทำเลที่ยืนยันแล้ว

เมื่อมีหลายสาขาหรือระดับบริษัท ระบบสามารถรวมรายงานได้ เช่น

```text
Potential Market by Branch
Sales by Branch
Market Share by Branch
Marketing Spend by Branch
Weighted Market Share
```

แต่ Demand และ Market Share จริงยังคำนวณแยกที่แต่ละ Branch เพื่อไม่ให้ Player Trait หรือชื่อเสียงของสาขาหนึ่ง Buff ทุกสาขาโดยอัตโนมัติ

---

# Customer → Order → Unit และ Individual Customer Simulation

Each integer Store Demand unit produces one transient Customer and one Order with its original Segment and main Product. Draw the Order's total units from the integer Basket Distribution for its Segment and business in file 06 §17. Unit one is the main Product. For each additional unit sample separately from current open-menu Product Preference weights for that Segment, allowing repeated choices. Each unit uses the selected menu's current price. The same seed inputs reproduce the same Basket: branch, day, hour, Segment, main Product and order ordinal; use unit ordinal for add-on draws.

Run the service, production and stock limits in file 03 once. Individual customers do not persist between hours or Save/Load.

---

# ระบบคุณภาพสินค้า — Canonical V1

รายละเอียดเต็มให้ยึด `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` เป็น Source of Truth

## IngredientQualityScore

```text
IngredientQualityScore
= sum(คะแนนที่ปัดขึ้นของวัตถุดิบแต่ละรายการตามไฟล์ 08 §13)
```

IngredientQualityScore ใช้วัตถุดิบใน Base Recipe. Packaging / Consumable Resource และ Topping Modifiers ไม่เข้า score. ใช้ [กติกาคะแนนตามชนิดวัตถุดิบ](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน)

## FinalFoodQualityScore

```text
FinalFoodQualityScore
= IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus

`EquipmentFoodBonus=+5` เฉพาะ 3 Cold Press Product IDs เมื่อ SP03 ติดตั้ง ใช้งานได้และถูกใช้ผลิตจริง; กรณีอื่น = 0.
```

`FOOD 1 = +1 FinalFoodQualityScore` และใช้ FOOD ของ Primary Production Actor เท่านั้น ไม่เฉลี่ย FOOD ของทีม

Equipment ไม่บวก/ลบคะแนนและไม่มี `qualitySupport` ยกเว้น SP03 +5 แบบมีเงื่อนไขตาม file 08 §23

## ก่อนซื้อ

```text
FinalFoodQualityScore
→ Global Quality-Price Band
→ Market Reference Price
→ D01 price evaluation
```

ไม่มี Product-specific `QualityTier` / `QualityPriceTierConfig`

## การใช้คุณภาพในระบบปัจจุบัน

`FinalFoodQualityScore` ใช้คำนวณ `MarketReferencePrice` ผ่าน Global Quality-Price Band และใช้ประเมินราคาใน D01 เท่านั้น ไม่มี Customer Satisfaction, Quality Experience หรือ Repeat Customer Pool หลังการซื้อ คุณภาพไม่เพิ่ม Reputation หรือ Market Share โดยตรง

## หลายสาขา

แต่ละ Branch ใช้ Ingredient Options จาก Inventory และ FOOD ของ Primary Production Actor ของสาขานั้น รวม EquipmentFoodBonus ตามเงื่อนไข SP03 ในไฟล์ 08 §23 จึงอาจได้ FinalFoodQualityScore ต่างกันแม้ใช้ Recipe เดียวกัน

## Batch Inventory

Branch Warehouse แยก Batch ตามประเภทการจัดเก็บ. Central Inventory Bag ใช้ Stack ตาม ingredientId + ingredientOptionId หรือ resourceId และเก็บปริมาณกับต้นทุนของแต่ละล็อตเพื่อใช้ FIFO. เมื่อถึง Closing 24:00 วัตถุดิบ Fresh ที่อยู่ในกระเป๋ากลางหมดอายุและลงเป็น Waste.

Fresh Ingredient Batch ต้องเก็บอย่างน้อย

```text
{
  ingredientId,
  ingredientOptionId,
  quantity,
  unitCost,
  storageEquipmentReference,
  daysLeft
}
```

Dry Ingredient Batch และ Packaging / Consumable Resource Batch ต้องเก็บอย่างน้อย

```text
{
  ingredientId_or_resourceId,
  ingredientOptionId_if_ingredient,
  quantity,
  unitCost,
  storageEquipmentReference
}
```

Dry Goods ไม่มี `daysLeft` หรือ Expiry Countdown. FIFO ยังคงใช้จัดลำดับการเบิก Stock ทั้ง Fresh และ Dry แต่ใช้ Expiry Tracking เฉพาะ Fresh Ingredient.

---
# ตลาดส่ง

ซื้อของได้ **ตอนเช้าเท่านั้น**

ผู้เล่นไม่จำเป็นต้องไปทุกวัน

ถ้าสต็อกพอ สามารถ

```text
ไม่ไปตลาด
```

เพื่อประหยัดเวลาและเปิดร้านเร็วขึ้นได้

นี่เป็น Opportunity Cost โดยธรรมชาติ

---

# เวลาไปตลาด

ตลาดค้าส่งเข้าผ่าน UI แบบ Point-and-Click; ไม่มีการเดินตัวละคร แผนที่เส้นทาง หรือ Travel Animation แต่การเข้าตลาดแต่ละครั้งใช้เวลาใน Global Clock 2 ชั่วโมง

~~~
MarketTripDuration = 2 hours per visit
~~~

ตัวอย่าง: ตัวละครตื่นเวลา 05:00 กดเข้าตลาดเพื่อซื้อวัตถุดิบ และออกจากตลาดเวลา 07:00. หากไปตลาดอีกครั้ง ให้หักเวลา 2 ชั่วโมงอีกครั้ง. การไม่ไปตลาดช่วยประหยัดเวลาเตรียมกิจการได้.


# การซื้อสินค้าในตลาดค้าส่ง

- ใช้แค็ตตาล็อกกลางเดียวกันทั้งหน้า **ของที่ร้านนี้ใช้** และ **สินค้าทั้งหมด** เมื่อเข้าตลาดจากร้าน ให้เริ่มที่ **ของที่ร้านนี้ใช้** ซึ่งกรองจากวัตถุดิบและทรัพยากรที่ต้องซื้อจริงในสูตรของร้านต้นทาง แสดงสินค้ารายการเดียวกันครั้งเดียวแม้ใช้หลายสูตร โดยแสดงตัวเลือกซื้อที่เกี่ยวข้องกับ Recipe ที่บันทึกใช้งานจริงตาม [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1) หน้า **สินค้าทั้งหมด** แสดงทุกรายการที่ซื้อได้ในตลาด ทั้งสองตัวกรองใช้อัตราราคาและตะกร้าเดียวกัน
- เลือกสินค้า ตัวเลือกซื้อ และจำนวนตามหน่วยซื้อ แล้วใส่ตะกร้า ผู้เล่นตรวจและปรับจำนวนหรือเอารายการออกได้ก่อนกดจ่าย หน้าตะกร้าแสดงราคารายการและยอดรวม
- เมื่อกดจ่าย ตรวจยอดเงินและความจุกระเป๋ากลางตามกติกาการซ้อนของ ตรวจเฉพาะช่องเพิ่มที่ต้องใช้กับรายการใหม่ การจ่ายสำเร็จหักเงินตามยอดรวมและรับสินค้าทั้งหมดเข้ากระเป๋ากลางพร้อมกัน ถ้าเงินหรือพื้นที่ไม่พอ ให้แจ้งสาเหตุและคงเงิน สต็อก และตะกร้าเดิมไว้เพื่อให้ผู้เล่นแก้รายการ
- ข้อมูลหน้าจออ้างจาก [Wholesale Market Screen](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#wholesale-market-screen) วิธีคิดราคาวัตถุดิบอยู่ในหัวข้อถัดไป ใช้ราคาตามข้อมูลของทรัพยากรสำหรับบรรจุภัณฑ์ รายการที่จะใช้จริงและราคาทรัพยากรที่ยังขาดรอจัดทำตาม Config

# ราคาตลาดส่ง

**AUM2-CHG-037:** ราคากลาง (`BasePrice`) มาจากข้อมูลกลางของตัวเลือกซื้อวัตถุดิบ ใช้ราคากลางเป็นฐานและปรับตามฤดูกาลผลิตกับเหตุการณ์ตลาดค้าส่งเท่านั้น

~~~text
WholesalePrice = BasePrice × SeasonalFactor × EventFactor
~~~

## Seasonal Calendar and Ingredient Events

- ทุก Career เริ่มวันที่ 1 มกราคม ปีในเกมมี 365 วัน ใช้ 3 ฤดูเป็นกรอบปฏิทิน แต่ผักและผลไม้กำหนดฤดูผลิตหลักแยกเป็นรายวัตถุดิบ ชนิดละหนึ่งช่วงประมาณ 120 วัน ใช้วันเริ่มและสิ้นสุดที่ตั้งไว้สำหรับชนิดนั้น
- ผักและผลไม้ในฤดูผลิตใช้ `SeasonalFactor = 0.70` นอกฤดูใช้ `1.00` วัตถุดิบหมวดอื่นใช้ `1.00` ตาม [Balance Config §9.1](06_BALANCE_CONFIG_V1.md#91-wholesale-market-pricing--chg-037)
- เหตุการณ์ตลาดค้าส่งแต่ละรายการมีเปอร์เซ็นต์ปรับราคาเดียวสำหรับวัตถุดิบทุกชนิดและทุกตัวเลือกในตลาดตลอดช่วงที่มีผล ระบุระยะเวลาเป็นจำนวนวันของเหตุการณ์นั้น เช่น 1, 3, 5, 7 หรือ 10 วัน เมื่อไม่มีเหตุการณ์ใช้ `EventFactor = 1.00`
- เปิดให้มีเหตุการณ์ตลาดค้าส่งได้ครั้งละหนึ่งเหตุการณ์ เมื่อเปิดระบบนี้ ให้ตรวจโอกาสเกิดวันละครั้งในวันที่ไม่มีเหตุการณ์ที่มีผลอยู่ หากเกิดให้เลือกจาก Event Catalog ตามค่าที่กำหนด เหตุการณ์ระหว่างฤดูผลิตใช้ทั้ง `SeasonalFactor` และ `EventFactor` ตามสูตร
- เหตุการณ์ตลาดค้าส่งมีได้ทั้งแบบคาดการณ์ล่วงหน้าได้และแบบไม่คาดคิด เช่น น้ำท่วม ภัยแล้ง โรคระบาดในพืชหรือสัตว์ และการขนส่งหยุดชะงัก ผลโดยตรงของเหตุการณ์ตลาดค้าส่งอยู่ที่ราคาซื้อวัตถุดิบ ระบบสภาพอากาศของร้านใช้กับการดำเนินงานและ Demand ตามกติกาเดิม

**AUM2-CHG-131 (Aum 2026-12-02):** เปิดใช้แล้ว วันเริ่มฤดูผลิตรายชนิดอยู่ใน `data/events.json` (`harvest`) ชนิดละ 120 วันนับวันเริ่มเป็นวันแรก: กะเพรา 1 มิ.ย. / พริก 1 ธ.ค. / กระเทียม 1 ก.พ. / แตงโม 1 ม.ค. / มะม่วงและมะพร้าว 1 มี.ค. / สับปะรด 1 เม.ย. / กีวี 1 พ.ค. / แก้วมังกร 1 มิ.ย. / กล้วยและอะโวคาโด 1 ส.ค. / ส้ม 1 ต.ค. / สตรอว์เบอร์รี 1 ธ.ค. เหตุการณ์ตลาดค้าส่ง 6 รายการ (เปอร์เซ็นต์ ระยะเวลา โอกาส; น้ำท่วมไม่มีผลกับราคาตั้งแต่ AUM2-CHG-138) อยู่ในหัวข้อ [Random Events](#random-events--aum2-chg-131) ราคาที่จ่าย = ปัดเศษเป็นบาท (`BasePrice × SeasonalFactor × (100 + EventPct) / 100`) แล้วลดตาม PROC บรรจุภัณฑ์ไม่ใช้สูตรนี้ ราคาย้อนหลัง 7 วันแสดงผลฤดูผลิต และวันนี้แสดงราคาที่จ่ายจริง

**SUPERSEDED by CHG-037:** สูตรเดิมที่มีตัวคูณอุปทาน แนวโน้มตลาด และความผันผวนรายวัน รวมถึงกติกาเหตุการณ์ที่แยกผลตามรายการวัตถุดิบ อยู่ใน [ประวัติสเปกก่อนแก้](https://github.com/aumsama/AUM2/blob/75c804ed59ebd087d4b61c855c796c0da6e5ee6f/02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง)


# ราคาย้อนหลัง

การ “เห็นราคาย้อนหลัง” **ไม่ได้เปลี่ยนสูตรตลาด**

แต่เปลี่ยน **ข้อมูลที่ผู้เล่นมีไว้ตัดสินใจ**

ตัวอย่าง

```text
วัน 1   34
วัน 2   35
วัน 3   36
วัน 4   39
วัน 5   41
วัน 6   42
วัน 7   44
```

ผู้เล่นจะเห็นว่าราคากำลังมีแนวโน้มขึ้น

แล้วต้องตัดสินใจว่า

> จะตุนหรือไม่?

แต่ต้องคิด Shelf Life และ Storage ด้วย

ถ้าไม่มีประวัติราคา ผู้เล่นจะรู้เพียง “วันนี้แพง” แต่ไม่รู้ว่ากำลังอยู่ใน Trend ไหน ทำให้การตัดสินใจใกล้กับการเดาสุ่มเกินไป

**แสดงราคาย้อนหลัง 7 วัน**

ในรูปกราฟเล็กบนหน้าตลาดส่ง

---

# Inventory

**Branch Warehouse Inventory** แยก Fresh และ Dry และใช้ Batch / FIFO. Fresh Ingredient Batch เก็บ `ingredientId`, `ingredientOptionId`, `quantity`, `unitCost`, `storageEquipmentReference`, `storageModelId`, `kgEquivalent` และ `daysLeft` ที่ derive จาก Fresh Storage Equipment. Dry Ingredient / Packaging Batch เก็บรหัส Ingredient หรือ Resource, Option ID เมื่อเป็น Ingredient, `quantity`, `unitCost` และ `storageEquipmentReference`; ไม่เก็บ `daysLeft`. ระบบคำนวณ IngredientQualityScore จาก Ingredient Option ที่ใช้จริงและปริมาณใน Recipe ตามไฟล์ 08 §13 ไม่เก็บคะแนนคุณภาพสำเร็จรูปใน Inventory Batch.

- Fresh Ingredient ใน compatible Fresh Refrigerator ใช้กติกา [Fresh storage lifecycle](#fresh-ingredient-storage-lifecycle). Fresh ที่ไม่ได้อยู่ในตู้เย็นเมื่อถึง Closing 24:00 (รวม Central Inventory Bag) หมดอายุและเป็น Waste.
- Dry Ingredient และ Packaging / Consumable Resources ใน Dry Warehouse ไม่มีวันหมดอายุตั้งแต่เริ่มเกม ไม่มี Expiry Countdown และไม่สร้าง Waste จากการหมดอายุ.
- Central Inventory Bag เป็นระบบ Stack แยกต่างหาก: รวมเฉพาะ ingredientId + ingredientOptionId เดียวกัน หรือ resourceId เดียวกัน, ไม่จำกัดปริมาณต่อ Stack. Fresh ใน Bag ไม่มีการปกป้องจากการหมดอายุและต้องถูกตัดเป็น Waste ณ Closing 24:00 หากยังไม่ย้ายเข้า compatible Fresh Storage.
- การโอน Fresh Ingredient ใช้กติกา [Fresh storage lifecycle](#fresh-ingredient-storage-lifecycle) และรักษาล็อตกับวันคงเหลือเดิม. การโอน Dry Goods เข้า Dry Warehouse ไม่สร้าง Expiry.

## Fresh Ingredient Storage Lifecycle

- Fresh เข้า compatible refrigerator ครั้งแรก ตั้ง `daysLeft = TargetStorageDuration` ของรุ่นนั้นตามไฟล์ 06 §5.1.
- เมื่อย้าย Fresh ที่เคยแช่แล้ว ให้ใช้ `NewDaysLeft = min(CurrentDaysLeft, TargetStorageDuration)`. รักษาวันคงเหลือผ่านการนำออกและนำกลับเข้าแช่ รวมถึงการผ่าน Central Inventory Bag.
- การย้ายไปตู้ที่เก็บได้สั้นกว่าจำกัดวันตามตู้ปลายทาง. การย้ายไปตู้ที่เก็บได้นานกว่ารักษาวันคงเหลือเดิม. การย้ายหลายครั้งใช้สูตรเดียวกันทุกครั้ง.
- ที่ Closing 24:00 ลด `daysLeft` ของ Fresh ใน compatible refrigerator ลง 1 วันเพียงครั้งเดียวสำหรับวันนั้น. เมื่อวันคงเหลือถึง 0 ให้หมดอายุและลง Waste ตามไฟล์ 03.
- Fresh ที่อยู่นอก compatible refrigerator ที่ Closing 24:00 หมดอายุ รวม Fresh ใน Central Inventory Bag.
- FIFO และต้นทุนล็อตคงตามล็อตเดิมตลอดการย้ายและการลดวัน. ใช้ต้นทุนล็อตจริงเมื่อบันทึก Waste.
- เก็บวันคงเหลือและข้อมูลที่แยกการแช่ครั้งแรกออกจากการกลับเข้าแช่ใน Save เพื่อใช้กฎเดียวกันหลัง Load.

# Central Inventory and Branch Storage Capacity

The central bag and branch warehouse are separate systems. The central bag uses shared slots; the branch warehouse uses compatible Fresh/Dry storage equipment and quantity capacity.

- The branch warehouse tracks Fresh and Dry stock in separate batches; remaining storage capacity is measured in kg-eq only.
- Fresh Ingredient uses Shelf Life / Expiry Tracking; Dry Ingredient and Packaging / Consumable Resources have no expiry.
- Compatible equipment defines Fresh/Dry class, one maximum capacity in kg-eq and Fresh Storage Duration where applicable. For capacity only, 1 kg = 1 L = 1 kg-eq; recipe / purchase / score units are not converted.
- Approved capacities are F01–F05 = 20/40/60/100/200 kg-eq and D01–D05 = 30/50/70/100/200 kg-eq. Fresh Storage Duration is F01=3, F02=5, F03=7, F04=9, F05=12 days. Dry has no expiry.
- Runtime capacity, transfers, expiry and FIFO are implemented by AUM2-CHG-089 (Packaging 100 pieces = 1 kg-eq). Refrigerator transfers follow the [Fresh storage lifecycle](#fresh-ingredient-storage-lifecycle).
- Replacing a fridge or dry cabinet (Aum, 2026-11-29, AUM2-CHG-092): Fresh left in the fridge takes `min(daysLeft, new TargetStorageDuration)`; stock above the new capacity moves to the Central Inventory Bag, newest lots first, splitting the last lot to whole grams / pieces. The purchase is refused (bag full) when the bag has no slot for the old equipment and the moved stacks.


# สภาพอากาศ

Weather มีผลต่อ Demand ตาม **ประเภทธุรกิจ × Weather Exposure ของทำเล**

แต่ละ Business Type มี `BusinessWeatherDemandDelta[weatherType]` เป็น Balance Config เช่นอากาศแบบเดียวกันสามารถมีผลต่อร้านน้ำปั่นมากกว่าข้าวกล่อง

คำนวณผลที่ทำเลจริงรับด้วย

```text
WeatherDemandModifier =
1 + (BusinessWeatherDemandDelta × location.weatherExposure)
```

ตัวอย่างเชิงหลักการ

```text
BusinessWeatherDemandDelta = -20%
weatherExposure = 0.50
→ ผลจริง = -10%
→ WeatherDemandModifier = 0.90
```

Weather ไม่เปลี่ยน Capacity โดยตรง

ผู้เล่น **รู้สภาพอากาศของวันนี้ตั้งแต่ตื่น 05:00** บนแถบสถานะ และ **ไม่รู้สภาพอากาศวันพรุ่งนี้** ไม่มีขั้นดูข่าว/ทีวีก่อนนอน (Aum, 2026-11-29, AUM2-CHG-087) แตะช่องอากาศเพื่ออ่านเรื่องเล่าของอากาศวันนี้ (2 แบบต่ออากาศ สุ่มจาก Seed และวัน)

**AUM2-CHG-131 (Aum 2026-12-02):** อากาศมี 7 แบบ: แดดดี / ปกติ / ฝนตกหนัก / ร้อนจัด / หนาวเย็น / พายุ / ฝุ่นควัน ผลต่อลูกค้าของแต่ละธุรกิจอยู่ในไฟล์ 06 §10 อากาศไม่นับในเพดาน 3 เหตุการณ์ และเกิดพร้อมเหตุการณ์ใดก็ได้ (ฝนตกในวันเทศกาลได้)

# Forecast

**AUM2-CHG-131:** อากาศของวันสุ่มขั้นเดียวจาก Seed ของเกมและวัน ตามโอกาสของฤดูของเดือนนั้น (ร้อน มี.ค.–พ.ค. / ฝน มิ.ย.–ต.ค. / หนาว พ.ย.–ก.พ.) ตารางอยู่ในไฟล์ 06 §10 "Seasonal Weather Chances" ผู้เล่นไม่เห็นเปอร์เซ็นต์ เห็นเฉพาะอากาศของวันนั้น

**SUPERSEDED by CHG-131:** การสุ่มสองขั้นผ่าน Forecast Pattern 3 แบบ (แดดดี / ปกติ / ฝนตกหนัก)

MKT สามารถมีผลต่อคุณภาพของ **ข้อมูลประมาณการทางตลาด** แต่ไม่เปลี่ยนผลของ Weather หรือ Demand จริง

---

# Event Engine

## Random Events — AUM2-CHG-131

**Authority:** Aum ในเธรดวางแผนเหตุการณ์สุ่ม 2026-12-02 (รายการ 45 เหตุการณ์จากชุดไอคอน คำตอบ 10 ข้อและคำตอบเพิ่มเติมข้อ 2 แล้วสั่ง "เริ่มได้เลย") เอกสารวางแผนฉบับเต็ม: `random-events-full-v2.md` ในโฟลเดอร์ไฟล์ของโปรเจกต์ ข้อมูลที่เกมใช้ทั้งหมด (ชื่อ เรื่องเล่า 2 แบบ ผล ตัวเลข) อยู่ใน `data/events.json`

**กติกา**
1. ทุกเช้า 05:00 (ตอนเริ่มวันใหม่หลังปิดร้าน) ระบบสุ่มจาก Seed ของเกมและวัน โหลดวันเดิมได้ผลเดิม
2. ผลของเหตุการณ์สุ่มนานไม่เกิน 7 วัน นับวันที่เริ่มเป็นวันแรก (ยกเว้นเหตุการณ์ถาวรด้านล่าง)
3. เหตุการณ์สุ่มมีพร้อมกันได้ไม่เกิน 3 (ไม่นับอากาศ ปฏิทิน และเหตุการณ์ถาวร) และแต่ละกลุ่มมีได้ทีละ 1: ลูกค้า / ตลาดค้าส่ง / ต้นทุนและเหตุในร้าน / พนักงาน
4. เหตุการณ์ที่เปลี่ยนจำนวนลูกค้ามีได้ทีละ 1 รวมเหตุการณ์ตามปฏิทิน ระบบไม่สุ่มเหตุการณ์ลูกค้าที่วันมีผลทับวันปฏิทิน
5. เหตุการณ์ที่เตือนก่อน N วันจองกลุ่มไว้ตั้งแต่วันประกาศถึงวันจบ เหตุการณ์ใหม่เกิดได้ต่อเมื่อไม่ชนกับที่จองไว้
6. เหตุการณ์เดิมไม่เกิดซ้ำภายใน 14 วันหลังจบ / 7 วันแรกของเกมไม่มีเหตุการณ์ร้าย
7. ผลต่อลูกค้า = อากาศ × เหตุการณ์ (คนผ่านทำเล × ความอยากซื้อของกลุ่มลูกค้า) รวมแล้วไม่ต่ำกว่า 40% และไม่เกิน 180% ของวันปกติ
8. น้ำท่วมอยู่ในกลุ่มลูกค้า นาน 2 วันที่ร้านในจังหวัดนั้นปิด ไม่มีผลกับราคาตลาดค้าส่ง (AUM2-CHG-138, Aum 2026-12-03: ตลาดค้าส่งเป็นตลาดเดียว) ต้องเริ่มในวันฝนตกหนักหรือพายุ เดือน ก.ย.–ต.ค.

**เหตุการณ์ตามปฏิทิน** (ไม่สุ่ม): ปีใหม่ 31 ธ.ค.–1 ม.ค. / สงกรานต์ 13–15 เม.ย. / ลอยกระทง 15 พ.ย. / วันเงินเดือนออก 25–27 ทุกเดือน / การเลือกตั้ง 1 วันในเดือน มี.ค. (สุ่มจาก Seed ไม่ตรงวันเงินเดือนออก เตือนก่อน 7 วัน) วันที่ 1 ของทุกเกมจึงเป็นวันปีใหม่

**ผู้เล่นเห็นเมื่อไร (Aum 2026-12-02):** ทุกเหตุการณ์ รวมวันหยุดตามปฏิทินและวันเงินเดือนออก ผู้เล่นเห็นในการ์ดข่าวและในปฏิทินตั้งแต่วันประกาศเท่านั้น ไม่เห็นล่วงหน้าก่อนประกาศ เหตุการณ์ที่ประกาศแล้วแต่ยังไม่เริ่มแสดงเป็นแถวกำลังจะมาในรายการ ส่วนไอคอนในช่องวันของปฏิทินขึ้นเมื่อเหตุการณ์เริ่มแล้ว (หน้าจอตามไฟล์ 04 "Random Events UI")

**เหตุการณ์สุ่มที่ทำในรอบนี้:** กลุ่มลูกค้า 14 (งานเทศกาลอาหาร มหกรรมกีฬา ท่องเที่ยวคึกคัก มาตรการกระตุ้นเศรษฐกิจ ตลาดซบเซา วิกฤตเศรษฐกิจ โรคระบาดและสุขภาพ กระแสรักสุขภาพ กระแสไวรัล การแข่งขันสูง จราจรติดขัด น้ำท่วม แผ่นดินไหว ลูกค้าแน่นและคิวยาว) / ตลาดค้าส่ง 6 (วัตถุดิบขาดแคลน +20% เงินเฟ้อ +10% ค่าน้ำมัน +10% อัตราแลกเปลี่ยน +5% ผลผลิตล้นตลาด −15% ส่งสินค้าล่าช้า: หมวดวัตถุดิบหนึ่งหมวดที่ร้านใช้ซื้อไม่ได้) / ในร้าน 5 (ไฟดับ 2 ชั่วโมง น้ำไม่ไหล 3 ชั่วโมงเฉพาะข้าวกล่องและน้ำปั่น สินค้าเสียหาย 10% ของของสดในตู้เย็น โจรกรรม 5% ของยอดขายเมื่อวานสูงสุด 1,000 บาท ค่าไฟ +15%) / พนักงาน 2 (พนักงานลาป่วย 1% ต่อคนต่อวัน กำลังใจต่ำกว่า 30 เป็น 3% / ขวัญกำลังใจสูง +10 เมื่อกำไร 3 วันติด) ตัวเลขโอกาส ระยะเวลา และวันเตือนของทุกรายการอยู่ใน `data/events.json`

**เหตุการณ์ถาวร**
- ค่าเช่าสถานที่ขึ้น 5% ทุกครั้งที่ร้านเปิดครบ 1 ปี (วันที่ 366, 731 …) ทบต้น แจ้งล่วงหน้า 30 วัน
- ธนาคารปรับอัตราดอกเบี้ยขึ้นหรือลง 1% ต่อปี โอกาส 0.3% ต่อวัน เตือนก่อน 7 วัน มีผลกับสินเชื่อและเงินฉุกเฉินก้อนใหม่เท่านั้น หนี้เดิมเท่าเดิม
- พนักงานขอขึ้นค่าแรง: ทุกเช้าที่กำลังใจของพนักงานคนนั้นต่ำกว่า 30 ทอยโอกาส 50% เมื่อขอแล้วรอ 15 วันจึงทอยได้อีก ผู้เล่นต้องเลือกก่อนปิดการ์ด: **ยอมจ่าย** ค่าจ้างคนนั้นเพิ่มวันละ 50 บาทตลอดไปและกำลังใจ +2 / **ไม่ยอม** กำลังใจ −5 (Aum 2026-12-02 17:10 เปลี่ยนจาก −20)

**ยังไม่ทำ (Aum 2026-12-02):** กลุ่มโอกาสพิเศษ (สัญญาและพันธมิตร บริการจองโต๊ะ) ทำในงานถัดไป / เหตุการณ์ที่อิงคุณภาพ (อินฟลูเอนเซอร์รีวิว รีวิวเชิงลบ โบนัสและรางวัล) ยังไม่เอา / เครื่องเสีย ภาษี ไฟไหม้ ตรวจสุขอนามัย ไม่มีในเกม

**SUPERSEDED by CHG-131:** "Vertical Slice V1 เปิดใช้ Weather + Weather Forecast เท่านั้น / EventFactor ของ Event อื่น = 1.00"

Architecture ด้านล่างเป็นการจัดกลุ่มเดิมที่ยังใช้อธิบายได้

แบ่งเป็น 3 ชนิดสำหรับการขยายในอนาคต

### Exogenous

สิ่งที่ผู้เล่นควบคุมไม่ได้

```text
อากาศ
เทศกาล
Supply Shock
เหตุการณ์ในพื้นที่
การเปลี่ยน Traffic
```

### Endogenous

เกิดจากการตัดสินใจ

```text
ตั้งร้านผิดข้อกำหนด
ใบอนุญาตไม่ครบ
อุปกรณ์ทรุดเพราะใช้งานหนัก
คุณภาพอาหารตก
```

### Predictable Event

มีสัญญาณล่วงหน้า

```text
พยากรณ์ฝน
งานเทศกาล
ปิดถนน
วัตถุดิบเริ่มขาดตลาด
```

ไม่มี

```text
สุ่มโดนปรับภาษี 20%
```

อีกต่อไป

---

---
