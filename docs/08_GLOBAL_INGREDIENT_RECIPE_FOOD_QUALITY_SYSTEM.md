# Global Ingredient, Recipe & Food Quality System

The Bangkok trial uses Food Quality through the Global Quality-Price Band and Market Reference Price. D01 demand uses the approved Product Preference, price, Competition and Reputation path in file 02.

## 1. หลักการของระบบวัตถุดิบ

เกมใช้ **Global Ingredient Catalog กลางเพียงชุดเดียว**

ไม่แยกวัตถุดิบตามประเภทธุรกิจ เช่น

```text
วัตถุดิบร้านหมูปิ้ง
วัตถุดิบร้านข้าวกล่อง
วัตถุดิบร้านน้ำปั่น
```

แต่ทุกธุรกิจและทุกเมนูอ้างอิงวัตถุดิบจาก Catalog เดียวกัน

```text
GLOBAL INGREDIENT CATALOG
│
├─ เนื้อสัตว์และโปรตีน
├─ ข้าว แป้ง ธัญพืชและเส้น
├─ ผัก เห็ด สมุนไพรและเครื่องเทศ
├─ ผลไม้
├─ นม ไขมันและน้ำมัน
├─ เครื่องปรุง ซอสและสารให้ความหวาน
├─ ของเหลวและฐานเครื่องดื่ม
└─ วัตถุดิบแปรรูป
```

โครงสร้างนี้ต้องใช้ได้ตั้งแต่ธุรกิจเริ่มต้น เช่น

```text
ร้านหมูปิ้ง
ร้านข้าวกล่อง
ร้านน้ำปั่น
```

ไปจนถึงธุรกิจในอนาคต เช่น

```text
ร้านก๋วยเตี๋ยว
ร้านกาแฟ
ร้านเบเกอรี
ร้านสเต๊ก
ร้านอาหารญี่ปุ่น
ร้านอาหารตามสั่ง
ร้านขนม
ฯลฯ
```

การเพิ่มธุรกิจใหม่จึงไม่ต้องสร้าง Ingredient System ใหม่

เพียงสร้าง Product และ Recipe ใหม่ที่อ้างอิงวัตถุดิบจาก Catalog กลาง

---

# 2. หมวดวัตถุดิบกลาง

รหัส Category ที่อนุมัติแล้วระบุใต้ชื่อหมวดที่เกี่ยวข้อง. เมื่อจัดทำ `ingredients.json` ให้กำหนดรหัสของหมวดที่เหลือเป็นภาษาอังกฤษแบบ `snake_case` โดยใช้รหัสไม่ซ้ำกันและสงวนสองรหัสที่อนุมัติแล้วไว้สำหรับหมวดเดิม.

## 2.1 เนื้อสัตว์และโปรตีน

รวมวัตถุดิบที่ทำหน้าที่เป็นแหล่งโปรตีนหลัก บัญชีเนื้อสัตว์ที่ยืนยันแล้วจัดเป็นสี่หมวด ได้แก่ เนื้อวัว เนื้อหมู เนื้อสัตว์ปีก และเนื้อแกะ ดู [บัญชีเนื้อ 40 รายการ](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว) ส่วนโปรตีนอื่นที่ยกตัวอย่างด้านล่างยังรอยืนยันรายการซื้อ

ตัวอย่าง

```text
เนื้อหมู
เนื้อไก่
เนื้อวัว
ปลา
กุ้ง
ปลาหมึก
ไข่ไก่
ไข่เป็ด
เต้าหู้
ถั่วบางชนิดที่ใช้เป็นโปรตีนหลัก
```

ไม่จำเป็นต้องแยก

```text
เนื้อสัตว์
อาหารทะเล
ไข่
โปรตีนจากพืช
```

เป็น Category คนละชุด หากระบบไม่ได้ใช้ความแตกต่างนั้น

---

## 2.2 ข้าว แป้ง ธัญพืชและเส้น

รวมวัตถุดิบคาร์โบไฮเดรตและวัตถุดิบฐานในกลุ่มเดียวกัน

ตัวอย่าง

```text
ข้าวหอมมะลิ
ข้าวเหนียว
ข้าวกล้อง
แป้งสาลี
แป้งข้าวเจ้า
เส้นก๋วยเตี๋ยว
เส้นหมี่
พาสต้า
ขนมปัง
ข้าวโอ๊ต
ธัญพืช
```

---

## 2.3 ผัก เห็ด สมุนไพรและเครื่องเทศ

รวมวัตถุดิบจากพืชที่ใช้เป็นผัก ส่วนประกอบอาหาร กลิ่น รส หรือเครื่องเทศ

ตัวอย่าง

```text
กะเพรา
ผักกาด
แครอต
มะเขือเทศ
หอมหัวใหญ่
ต้นหอม
เห็ดฟาง
เห็ดหอม
เห็ดเข็มทอง
กระเทียม
ขิง
พริก
พริกไทย
ตะไคร้
ใบมะกรูด
```

ไม่จำเป็นต้องสร้าง Category แยกระหว่าง

```text
ผัก
เห็ด
สมุนไพร
เครื่องเทศ
```

เพราะ Recipe สามารถระบุ Ingredient รายชนิดได้อยู่แล้ว

---

## 2.4 ผลไม้

ใช้สำหรับผลไม้สดและผลไม้ที่นำไปประกอบอาหารหรือเครื่องดื่ม

ตัวอย่าง

```text
กล้วย
มะม่วง
แตงโม
สับปะรด
สตรอว์เบอร์รี
ส้ม
แก้วมังกร
อะโวคาโด
มะพร้าว
กีวี
แอปเปิล
องุ่น
```

---

## 2.5 นม ไขมันและน้ำมัน

รวมวัตถุดิบกลุ่มนมและไขมันที่ใช้ประกอบอาหาร

ตัวอย่าง

```text
นมสด
นมข้น
ครีม
ชีส
เนย
น้ำมันพืช
น้ำมันมะกอก
น้ำมันงา
มาการีน
```

---

## 2.6 เครื่องปรุง ซอสและสารให้ความหวาน

Category ID: `seasoning_sauce_sweetener`. ใช้กับ `cocoa_powder` (`cocoa_powder_basic`) ตาม [Catalog ในไฟล์ 06 §20](06_BALANCE_CONFIG_V1.md#new-ingredient-options).

รวมวัตถุดิบที่ใช้ปรุงรส

ตัวอย่าง

```text
น้ำปลา
ซีอิ๊ว
ซอสหอยนางรม
ซอสปรุงรส
ซอสมะเขือเทศ
มายองเนส
น้ำตาล
น้ำผึ้ง
น้ำเชื่อม
เกลือ
น้ำส้มสายชู
```

---

## 2.7 ของเหลวและฐานเครื่องดื่ม

ใช้กับของเหลวหรือส่วนผสมฐาน โดยเฉพาะธุรกิจเครื่องดื่ม

ตัวอย่าง

```text
น้ำ
น้ำโซดา
น้ำแข็ง
น้ำผลไม้พื้นฐาน
ชา
กาแฟ
กะทิ
ฐานเครื่องดื่มสำเร็จรูป
```

หาก Ingredient ใดมีบทบาทชัดเจนใน Category อื่นอยู่แล้ว ไม่จำเป็นต้องสร้าง Ingredient ซ้ำ

---

## 2.8 วัตถุดิบแปรรูป

Category ID: `processed_ingredient`. ใช้กับ `wafer`, `tapioca_pearl` และ `fruit_jelly` ตาม [Catalog ในไฟล์ 06 §20](06_BALANCE_CONFIG_V1.md#new-ingredient-options).

ใช้กับ Ingredient ที่ผ่านการผลิตหรือแปรรูปมาแล้วและสามารถนำไปใช้ต่อในหลาย Recipe

ตัวอย่าง

```text
ไส้กรอก
แฮม
เบคอน
ลูกชิ้น
หมูยอ
ปูอัด
เส้นสำเร็จรูป
เนื้อหมักสำเร็จ
ซอสปรุงสำเร็จบางประเภท
วัตถุดิบกึ่งสำเร็จรูป
```

---

แบบการซื้อและเก็บของใช้ [กติกาตลาดค้าส่งในไฟล์ 02](02_BUSINESS_MARKET_AND_WORLD.md#การซื้อสินค้าในตลาดค้าส่ง) ตัวไม้เสียบในเมนูหมูปิ้งไม่มีรายการซื้อหรือตัดสต็อกแยก

# 3. Packaging ไม่ใช่ Ingredient

สิ่งต่อไปนี้ไม่อยู่ใน Global Ingredient Catalog

```text
กล่องอาหาร
ถุง
แก้ว
ฝา
หลอด
ช้อน
ส้อม
กระดาษห่อ
```

สิ่งเหล่านี้เป็น

```text
Packaging / Consumable Resource
```

แยกจากวัตถุดิบอาหาร

จึง

- มีต้นทุน
- ถูกหักจาก Inventory
- ใช้คำนวณ COGS ได้
- แต่ไม่ให้ Food Quality Point

---

# 4. โครงสร้างข้อมูลวัตถุดิบ

ใช้โครงสร้าง 3 ชั้น

```text
Ingredient Category
↓
Ingredient
↓
Ingredient Option
```

ตัวอย่าง

```text
Category
เนื้อสัตว์และโปรตีน
↓
Ingredient
เนื้อหมู
↓
Ingredient Options
- หมูบด
- หมูสามชั้น
- เนื้อหัวไหล่หมู
```

ตัวอย่างโครงสร้างสำหรับวัตถุดิบส่วนที่ยังเป็นร่าง

```text
Category
ข้าว แป้ง ธัญพืชและเส้น
↓
Ingredient
ข้าวหอมมะลิ
↓
Ingredient Options
- ข้าวหอมทั่วไป
- ข้าวหอมคุณภาพดี
- ข้าวหอมคัดพิเศษ
```

---

# 5. Ingredient คืออะไร

`Ingredient` คือวัตถุดิบที่ Recipe ต้องการ

ตัวอย่าง

```text
pork_meat
jasmine_rice
holy_basil
garlic
chili
cooking_oil
milk
mango
```

Recipe อ้างอิง Ingredient

ไม่อ้างอิงร้านที่ใช้วัตถุดิบนั้น

ดังนั้น

```text
pork_meat
```

สามารถถูกใช้ได้พร้อมกันใน

```text
หมูปิ้ง
ข้าวกะเพราหมูชิ้น
ข้าวหมูกระเทียม
ก๋วยเตี๋ยวหมู
เบอร์เกอร์หมู
ราเมนหมู
ฯลฯ
```

---

# 6. Ingredient Option คืออะไร

ตัวเลือกซื้อคือสินค้าจริงในบัญชีกลาง เช่น เนื้อริบอายไทยหรือเนื้อริบอายออสเตรเลีย `ingredientOptionId` ระบุไอเทมเดียว ใช้อ้างไอเทมในสูตรและแยกสต็อก ผู้เล่นเห็นชื่อไอเทมในหน้าจอ

[บัญชีเนื้อที่ยืนยันแล้ว](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว) ระบุหมวด ชื่อไทย ชื่ออังกฤษ คำอธิบาย ราคากลางบาท/กก. ดาว แท็กสูตร และคะแนนแสดงผลต่อ 100 กรัม หน่วยซื้อของเนื้อเป็นกิโลกรัม ระยะเก็บที่ใช้จริงอ้างจากอุปกรณ์เก็บตามไฟล์ 02

CHG-045 ยืนยันบัญชีตัวเลือกเนื้อสัตว์; CHG-048 ยืนยันเพิ่มเติมสำหรับร้านหมูปิ้ง ได้แก่ ข้าวเหนียว 3 ตัวเลือก เครื่องหมัก 2 ตัวเลือก นมสด และพริกไทยดำ พร้อมหน่วยซื้อ BasePrice ดาว Impact และปริมาณสูตร (รายละเอียด Balance อยู่ในไฟล์ 06 §14 และสูตรเมนูอยู่ในไฟล์ 02). Catalog ปัจจุบันมี 77 Options จาก 73 รายการของ CHG-062 และสี่ Topping Options ในไฟล์ 06 §20 โดยรักษา 24 base Product Recipes; Recipe Option Compatibility สำหรับ 24 Products อยู่ใน §28.

---

# 7. ไม่มี Economy / Standard / Premium เป็นระบบกลาง

ผู้เล่นซื้อไอเทมที่ระบุชื่อจริง เช่น หมูบดหรือเนื้อหัวไหล่หมู ระบบใช้ดาวในบัญชีเนื้อเป็นระดับประจำไอเทมตามความแพร่หลายและลักษณะชิ้นเนื้อ

| ดาว | กลุ่มในบัญชีปัจจุบัน | ตัวคูณคำนวณแต้ม |
|---|---|---:|
| ★ | วัตถุดิบทั่วไป เช่น หมูสามชั้น เนื้อหัวไหล่หมู อกไก่ และเนื้อบด | 0.40 |
| ★★ | ชิ้นตัดหรือวัตถุดิบเฉพาะทาง เช่น ริบอายทั่วไป ทีโบนทั่วไป เนื้อแกะ และไก่งวง | 0.50 |
| ★★★ | วากิวญี่ปุ่น | 0.60 |

ราคากลางและดาวเป็นค่าของไอเทมแต่ละรายการ ดูสูตรคะแนนใน §13 อัตราต้นทุนต่อราคาขายเป็นผลวัดสมดุลของเมนู

---

# 8. Recipe เป็นตัวกำหนดสูตรอาหารตายตัว

สูตรระบุปริมาณต่อหน่วยขายและสิ่งที่ต้องใช้ ผู้เล่นเลือก `ingredientOptionId` ที่อนุญาตในช่องวัตถุดิบของแต่ละ Product ตาม [Compatibility Matrix](#28-global-recipe-option-compatibility-v1) และใช้ปริมาณของ Recipe ที่อนุมัติ.

**กติกาสูตรต่อเมนู:** หนึ่งเมนูมี Recipe ที่บันทึกใช้งานอยู่ได้เพียงหนึ่งสูตร ผู้เล่นเลือก Ingredient Option ของแต่ละรายการขณะสร้าง Recipe และบันทึกการเลือกแยกกันในแต่ละเมนู Recipe ที่บันทึกแล้วเป็นสูตรที่ใช้ทุกครั้งที่ผลิตจนกว่าผู้เล่นจะเข้าไปแก้ไข ไม่เลือก Option ใหม่ในแต่ละรอบผลิต และไม่เก็บหลาย Recipe ให้เมนูเดียวสลับใช้

แท็กระบุชนิดสัตว์และลักษณะไอเทม เช่น บด เลาะกระดูก ติดกระดูก เครื่องใน หรือทั้งตัว. สำหรับ 24 Products ใช้รายการ Option ที่อนุมัติเป็นราย Product ใน §28 รวมข้ออนุมัติ `turkey_ground` เฉพาะกะเพราไก่.

---

# 9. ผู้เล่นเลือกคุณภาพวัตถุดิบ ไม่ได้เปลี่ยนสูตร

เมนูหมูปิ้งทั้งสามใช้เนื้อหมู 80 กรัมต่อชุด. ตัวเลือกที่ยืนยันสำหรับ Recipe คือ `pork_belly` และ `pork_tenderloin` ตาม [Balance Config §14](06_BALANCE_CONFIG_V1.md#14-ingredient-purchase-options-v1).

ไอเทมที่เลือกจริงคือรายการที่หักจากคลังและใช้คิดคะแนน ส่วนข้าวเหนียวและเครื่องหมักเลือกเป็น Ingredient Options แยกกันใน Recipe ของแต่ละเมนู ดู [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md)

---

# 10. Recipe ใช้สำหรับหัก Inventory

เมื่อผลิตสินค้า Engine ใช้ Recipe โดยตรง

ตัวอย่าง

เมื่อผลิตข้าวกะเพราหมูชิ้น 10 กล่อง ให้คูณรายการต่อกล่องใน [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md) ด้วย 10 และหักจากล็อตของตัวเลือกที่ใช้จริง

```text
ข้าวสารหอมมะลิ  1,000 g
หมู             1,000 g
ใบกะเพรา          100 g
กระเทียม           100 g
พริก               100 g
เครื่องปรุงรวม       200 ml
Box ที่เลือก         10 ชิ้น
Bag ที่เลือก         10 ชิ้น
```

ดังนั้น Recipe เป็นฐานเดียวสำหรับ

```text
Inventory Consumption
Ingredient Cost
COGS
Production Limit from Stock
IngredientQualityScore / FinalFoodQualityScore
```

---

# 11. FinalFoodQualityScore คำนวณจากวัตถุดิบจริงและ FOOD ของคนทำหลัก

```text
IngredientQualityScore = sum(roundedIngredientScore สำหรับวัตถุดิบที่ใช้จริง)
FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus
```

`roundedIngredientScore` มาจากปริมาณและตัวเลือกที่ใช้จริงตาม §13 จากนั้นบวก FOOD ของคนทำหลัก **1 FOOD = 1 แต้มความอร่อยของเมนู** FOOD ไม่มีผลต่อคะแนนประจำวัตถุดิบ บรรจุภัณฑ์ไม่เพิ่มคะแนน; อุปกรณ์เพิ่มได้เฉพาะ SP03 +5 แบบมีเงื่อนไขตาม §23

เมื่อเปลี่ยนจากหมูบด 100 กรัม (5 แต้ม) เป็นหมูสามชั้น 100 กรัม (7 แต้ม) คะแนนรวมเพิ่ม 2 แต้มเมื่อส่วนประกอบและ FOOD คงเดิม ดูค่าจาก [บัญชีเนื้อ](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว)

---

# 12. Recipe ไม่มี FinalFoodQualityScore ตายตัว

ตัว Recipe ไม่ได้ระบุว่า

```text
ข้าวกะเพราหมูชิ้น = Quality 25
```

Recipe กำหนด Ingredient และปริมาณต่อหน่วย พร้อม Packaging Resources ที่ต้องใช้

คะแนนความอร่อยจริงของสินค้าที่ผลิตขึ้นอยู่กับ

```text
IngredientQualityScore จาก Ingredient Options และปริมาณที่ใช้จริง
+
FOOD ของ Primary Production Actor
+
EquipmentFoodBonus ตาม §23
```

Recipe เดียวกันจึงสามารถผลิตสินค้าที่มี FinalFoodQualityScore ต่างกันได้

ตัวอย่างเมื่อ EquipmentFoodBonus = 0

```text
Recipe เดียวกัน
+
IngredientQualityScore = 21
+
FOOD = 4
→ FinalFoodQualityScore = 25

Recipe เดียวกัน
+
IngredientQualityScore = 27
+
FOOD = 7
→ FinalFoodQualityScore = 34
```

---

# 13. ปริมาณอ้างอิงกลางและการถ่วงคะแนน

**AUM2-CHG-045 / CHG-048** ใช้หลัก BasePrice × ปริมาณที่ใช้จริง × ตัวคูณดาวเดียวกันกับวัตถุดิบทุกประเภท. สำหรับวัตถุดิบที่ใช้ปริมาณน้อย อาจกำหนด `impactMultiplier` เพิ่มน้ำหนักคะแนนตาม Balance Config.

- **ของแข็ง** `rawIngredientScore = BasePricePerKg × usedGrams ÷ 1000 × starMultiplier × impactMultiplier`.
- **ของเหลว** `rawIngredientScore = BasePricePerL × usedMl ÷ 1000 × starMultiplier × impactMultiplier`.
- ตัวคูณดาวตาม §7: ★ = 0.40, ★★ = 0.50, ★★★ = 0.60.
- `impactMultiplier` มีผลต่อคะแนนเท่านั้น ห้ามนำไปคูณต้นทุนซื้อ ปริมาณสต็อก หรือการตัดสต็อก.
- **ปัดคะแนนทีละรายการ** ใช้ `roundedIngredientScore = ceil(rawIngredientScore)` ก่อนรวมแต้ม. รวมคะแนนวัตถุดิบทุกตัวที่ปัดขึ้นแล้วบวก FOOD ของ Primary Production Actor และ EquipmentFoodBonus ตาม §23.

ตัวอย่างเนื้อหัวไหล่หมู 135 บาท/kg, ★, Impact 1× เมื่อใช้ 100 g ได้ 135 × 0.100 × 0.40 × 1 = 5.40 ปัดเป็น 6 คะแนน.

ตัวอย่างวัตถุดิบปริมาณน้อยตาม Balance ทดลอง CHG-048: เครื่องหมัก 40 บาท/kg, 15 g, ★, Impact 5× ได้ ceil(40 × 0.015 × 0.40 × 5) = 2 คะแนน; นมสด 35 บาท/L, 15 ml, ★, Impact 5× ได้ ceil(35 × 0.015 × 0.40 × 5) = 2 คะแนน; พริกไทยดำ 300 บาท/kg, 2.5 g, ★, Impact 5× ได้ ceil(300 × 0.0025 × 0.40 × 5) = 2 คะแนน.

เมื่อคำนวณราคาอ้างอิงของเมนูเต็ม ให้รวมคะแนนวัตถุดิบที่ปัดขึ้นแยกรายการแล้วบวก FOOD และ EquipmentFoodBonus ตาม §23 จากนั้นอ่านตารางราคากลาง. ต้นทุนจริงใช้ปริมาณที่ตัดจากคลังและต้นทุนล็อตตาม FIFO รวมบรรจุภัณฑ์ตามข้อมูลทรัพยากรนั้น.

---


# 14. เมนูที่ใช้วัตถุดิบมากกว่าสามารถมีคะแนนสูงกว่า

ไม่มีข้อกำหนดว่าอาหารทุกเมนูต้องมี Ingredient เท่ากัน

และไม่ Normalize ทุกเมนูให้มีช่วงคะแนนเดียวกัน

ตัวอย่าง

```text
เมนู A

หมู   +7
ข้าว  +5
ซอส   +3
----------------
IngredientQualityScore = 15
FOOD = 5
FinalFoodQualityScore = 20
```

เมนู B

```text
เนื้อวัว      +9
ข้าว          +6
ไข่           +5
ผัก           +4
เห็ด          +5
ซอส           +4
เครื่องเทศ     +3
----------------
IngredientQualityScore = 36
FOOD = 6
FinalFoodQualityScore = 42
```

`42` สูงกว่า `20` ได้ตามปกติ

เพราะเมนู B

- มี Ingredient มากกว่า
- Recipe ซับซ้อนกว่า
- มีต้นทุนองค์ประกอบมากกว่า
- ใช้วัตถุดิบที่มี Quality Point สูงกว่าได้
- มีศักยภาพรองรับราคาตลาดที่สูงกว่า

---

# 15. ไม่มีเพดาน FinalFoodQualityScore ตายตัว

ไม่ใช้

```text
0–100
```

และไม่ใช้

```text
15–30
```

เป็นสเกลบังคับ

FinalFoodQualityScore สามารถขยายตามความซับซ้อนของ Recipe คุณภาพของ Ingredient Options และ FOOD ของคนทำหลัก

ตัวอย่างในอนาคตอาจเป็น

```text
หมูปิ้งชุด            28
ข้าวกล่อง             34
เบอร์เกอร์             43
สเต๊กชุด               52
อาหารชุดหลายรายการ     67
```

ตัวเลขด้านบนเป็นเพียงตัวอย่างของช่วงคะแนน ไม่ใช่ Balance Data ของ Product จริง

---

# 16. ไม่มี Quality Tier D / C / B / A แต่มี Global Quality-Price Band

ทุกเมนูอ่านราคาอ้างอิงจาก [ตารางกลางช่วงละ 2 แต้ม](06_BALANCE_CONFIG_V1.md#15-global-quality-price-band-v1) คะแนนในช่วงเดียวกันใช้ราคาเดียวกัน เช่น 69–70 แต้มอ่าน 88 บาท และ 71–72 แต้มอ่าน 98 บาท

---

# 17. ไม่ต้องมี qualityContributingIngredient

ไม่เพิ่ม Field

```text
contributesQuality = true / false
```

ให้ Ingredient แต่ละตัว

เพราะผู้เล่นไม่ได้ออกแบบ Recipe เอง

Recipe เป็น Game Data ที่กำหนดไว้แล้ว

วัตถุดิบอาหารใน Recipe ถูกนำมารวมคะแนนถ่วงตามปริมาณตาม §13

สิ่งที่ไม่ใช่วัตถุดิบอาหาร เช่น

```text
Packaging
แก้ว
หลอด
ถุง
```

ถูกแยกเป็น Resource คนละประเภทอยู่แล้ว จึงไม่ต้องสร้าง Flag เพิ่มอีกชั้น

---

# 18. FinalFoodQualityScore กับราคาสินค้า

FinalFoodQualityScore เป็นตัวกำหนด **Market Reference Price** ผ่าน Global Quality-Price Band กลางของเกม

หลักการคือ

```text
Recipe
+
Ingredient Options ที่ใช้จริง
↓
IngredientQualityScore
+
Primary Production Actor.FOOD
+
EquipmentFoodBonus ตาม §23
↓
FinalFoodQualityScore
↓
Global Quality-Price Band
↓
Market Reference Price
```

จากนั้นนำราคาที่ Player ตั้งไปเปรียบเทียบกับ Market Reference Price

```text
Set Price
เทียบกับ
Market Reference Price
↓
Price Perception
↓
Purchase Decision
```

Ingredient Cost ไม่ถูกบวกเข้ากับ Market Reference Price โดยตรงอีกครั้ง เพราะต้นทุนวัตถุดิบถูกสะท้อนใน COGS และ Margin อยู่แล้ว ส่วนคุณภาพและความซับซ้อนของเมนูถูกสะท้อนผ่านคะแนนถ่วงตามปริมาณของ Ingredient Options ที่ใช้จริงใน Recipe

ดังนั้นสินค้าที่

```text
Recipe ง่าย
วัตถุดิบน้อย
IngredientQualityScore ต่ำกว่า
FOOD ต่ำกว่า
```

มีแนวโน้มอยู่ใน Quality-Price Band ต่ำกว่า

ส่วนสินค้าที่

```text
Recipe ซับซ้อน
วัตถุดิบมาก
ใช้ Ingredient Options คุณภาพสูง
FOOD ของคนทำหลักสูง
```

สามารถอยู่ใน Quality-Price Band สูงกว่าและรองรับราคาตลาดที่สูงกว่า

---

# 19. Global Quality Score → Market Reference Price

CHG-047 รวมเข้า `main` ผ่าน PR #43 แล้ว. ใช้ตารางราคาอ้างอิงปัจจุบันใน [Balance Config §15](06_BALANCE_CONFIG_V1.md#15-global-quality-price-band-v1): 1–2 เริ่ม 20 บาท; 3–50 เพิ่ม 3 บาท; 51–100 เพิ่ม 5 บาท; 101–200 เพิ่ม 10 บาท; 201 ขึ้นไปเพิ่ม 15 บาทต่อช่วง 2 คะแนน. คำนวณช่วงละ 2 คะแนนด้วย `band = ceil(FinalFoodQualityScore / 2)`. ตาราง CHG-045 เดิมเป็นประวัติศาสตร์ ไม่ใช่กติกาปัจจุบัน.

## การออกแบบสูตรและตรวจช่วงราคากลาง

กำหนดวัตถุดิบและปริมาณจากอาหารหนึ่งหน่วยที่ลูกค้าได้รับ แล้วทดสอบตัวเลือกวัตถุดิบหลายชุดกับ FOOD ของคนทำ เป้าราคาใช้ตรวจสมดุล สูตรของเมนูเต็มใช้ปริมาณวัตถุดิบทั้งหมดและราคาอ้างอิงจากคะแนนที่คำนวณจริงตามตารางกลาง

ใช้ Product Recipes และ Ingredient Options ที่อนุมัติใน CHG-062 Product Register และ Global Ingredient Catalog. คะแนนคุณภาพคำนวณจากวัตถุดิบและปริมาณใน Recipe จริงตาม §13; Packaging ไม่เข้าคะแนน.

---

# 21. FOOD Trait เพิ่ม FinalFoodQualityScore แบบ 1 ต่อ 1

FOOD ของ Actor มีผลต่อคุณภาพอาหารที่ผลิตจริง โดยไม่เปลี่ยน Quality Point ของวัตถุดิบ

กติกาคือ

```text
FOOD 1 แต้ม
= +1 FinalFoodQualityScore
```

คำนวณหลังจากรวม Ingredient Quality Point ทั้งหมดแล้ว

```text
IngredientQualityScore = 25
FOOD = 6

FinalFoodQualityScore
= 25 + 6
= 31
```

FOOD ยังคงมีผลต่อกลไกการผลิตเดิมด้วย เช่น

```text
Preparation Waste
Food Execution Error
```

ดังนั้น FOOD มีผล 3 ด้านที่แยกกัน

```text
FOOD
├─ +1 FinalFoodQualityScore ต่อ 1 FOOD
├─ ลด Preparation Waste
└─ ลด Food Execution Error
```

ผลต่อ Waste และ Execution Error เป็นกลไกการผลิต ส่วนการบวก FinalFoodQualityScore เป็นผลต่อคุณภาพสินค้าที่ Customer ได้รับ

---

# 22. Primary Production Actor

หากมีหลาย Actor ช่วยผลิต

ใช้ FOOD ของ

```text
Primary Production Actor
```

หรือคนทำหลักของ Production Batch / Production Period นั้น

ไม่เฉลี่ย FOOD ของทุกคน

ตัวอย่าง

```text
IngredientQualityScore = 32
Primary Production Actor.FOOD = 7

FinalFoodQualityScore = 39
```

ผู้ช่วยอาจช่วยเรื่อง

```text
Capacity
Workflow
Production Speed
```

ตามระบบอื่น

แต่ FOOD ที่นำมาบวก FinalFoodQualityScore ใช้เฉพาะของ Primary Production Actor

---

# 23. EquipmentFoodBonus — SP03 exception only (CHG-062 / DR-24)

EquipmentFoodBonus = 5 only for `orange_cold_press_juice`, `pineapple_cold_press_juice`, `watermelon_cold_press_juice` when functional SP03 (cold_press_juicer) is installed at the branch and actually used for that production. Otherwise 0. Those three products require SP03; ordinary blenders cannot substitute. Do not stack multiple SP03 units or mutate Actor.FOOD. Other equipment never adds Food Quality; no generic qualitySupport. Equipment capacity, utilities and service life retain their separate rules.

MarketReferencePrice = unchanged CHG-047_GlobalQualityPriceBand(FinalFoodQualityScore). Packaging never contributes Food Quality.

# 24. โครงสร้างระบบทั้งหมด

```text
GLOBAL INGREDIENT CATALOG
│
├─ Category
│   │
│   ├─ Ingredient
│   │   │
│   │   ├─ Ingredient Option A
│   │   │   ├─ Purchase Price
│   │   │   └─ ข้อมูลคำนวณคะแนนตามชนิดวัตถุดิบ
│   │   │
│   │   ├─ Ingredient Option B
│   │   │   ├─ Purchase Price
│   │   │   └─ ข้อมูลคำนวณคะแนนตามชนิดวัตถุดิบ
│   │   │
│   │   └─ Ingredient Option C
│   │       ├─ Purchase Price
│   │       └─ ข้อมูลคำนวณคะแนนตามชนิดวัตถุดิบ
│
↓
RECIPE
│
├─ Ingredient slot และ ingredientOptionId ตาม Compatibility Matrix §28
├─ Quantity
└─ ...
│
↓
PRODUCTION
│
├─ ตรวจ Inventory
├─ ใช้ Ingredient Option ที่ถูกกำหนดไว้สำหรับการผลิต
├─ หัก Inventory ตาม Quantity ใน Recipe
├─ คำนวณ Ingredient Cost
├─ คำนวณ COGS
└─ คิดคะแนนจากตัวเลือกและปริมาณที่ใช้จริง ปัดขึ้นทีละรายการแล้วรวม
│
↓
INGREDIENT QUALITY SCORE
│
├─ + Primary Production Actor.FOOD (1 FOOD = +1 คะแนน)
└─ + EquipmentFoodBonus ตาม §23
│
↓
FINAL FOOD QUALITY SCORE
│
├─ ไม่มี 0–100
├─ ไม่มีเพดานตายตัว
├─ ไม่มี D/C/B/A
├─ EquipmentFoodBonus: SP03 +5 เฉพาะ 3 Cold Press SKUs ตาม §23; กรณีอื่น 0
└─ ใช้ Global Quality-Price Band ช่วงละ 2 แต้ม
│
↓
Global Quality-Price Band
↓
Market Reference Price
↓
D01 price evaluation
```

---

# 25. การเพิ่มธุรกิจและเมนูในอนาคต

ระบบต้องสามารถเพิ่มธุรกิจใหม่โดยไม่แก้ Core Ingredient System

เมื่อต้องเพิ่มเมนูใหม่ ให้ทำเพียง

```text
1. กำหนด Product ใหม่
2. สร้าง Recipe
3. Recipe อ้างอิง Ingredient จาก Global Catalog
4. กำหนด Quantity ต่อ Product Unit
5. หากต้องใช้ Ingredient ที่ยังไม่มีจริง ๆ จึงเพิ่ม Ingredient ใหม่ใน Catalog
6. เพิ่ม Ingredient Options และข้อมูลคำนวณคะแนนตามชนิดวัตถุดิบ
```

จากนั้น Engine เดิมสามารถคำนวณต่อได้ทันที

```text
Inventory
Ingredient Consumption
COGS
IngredientQualityScore / FinalFoodQualityScore
Price Evaluation
```

---

# 26. หลักสำคัญของระบบ

ระบบนี้ยึดหลักว่า

> **วัตถุดิบเป็นทรัพยากรกลางของโลกเกม ส่วน Recipe เป็นผู้กำหนดว่าสินค้าแต่ละชนิดต้องใช้วัตถุดิบอะไรและเท่าไร**

ผู้เล่นเลือก

```text
จะซื้อวัตถุดิบแบบไหน
จะใช้วัตถุดิบคุณภาพระดับใด
จะซื้อจำนวนเท่าไร
จะตั้งราคาสินค้าเท่าไร
```

แต่ไม่ได้เปลี่ยนปริมาณ Ingredient ภายใน Recipe เอง

ผลที่เกิดขึ้นจึงเชื่อมกันโดยตรง

```text
วัตถุดิบที่เลือกซื้อ
↓
ต้นทุน Inventory
+
Quality Point
↓
Recipe
↓
IngredientQualityScore
+
Primary Production Actor.FOOD
+
EquipmentFoodBonus ตาม §23
↓
FinalFoodQualityScore
↓
Global Quality-Price Band
↓
Market Reference Price
↓
Price evaluation in D01
```

ทำให้การเลือกวัตถุดิบและการเลือกคนทำหลักเป็น **การตัดสินใจทางธุรกิจจริง** ระหว่าง

```text
ต้นทุนต่ำ
vs
คุณภาพสูง
vs
ความสามารถของคนทำ
vs
ราคาที่สามารถตั้งได้
vs
ความพึงพอใจของลูกค้า
```

โดยไม่ต้องสร้างระบบคุณภาพหลายชั้นซ้อนกัน




# 27. CHG-062 — Approved catalog, recipe, packaging, storage and price boundary

- Catalog 77 = 73 CHG-062 Options + four Topping Options in file 06 §20. Preserve all 24 existing Product IDs and quantities in the CHG-062 Product Register. Use the 24-Product Compatibility Matrix in §28. Pork retains the 36 CHG-048 combinations; 54 analytical pork fixtures remain unactivated.
- Eggs: 30 whole eggs/tray, 60 g/egg = 1.8 kg-eq/tray for storage only. Cost uses lot unit cost per egg; raw score = BasePricePerTray × usedEggs / 30 × starMultiplier × impactMultiplier, rounded per existing ingredient rules. `pork_omelet_rice` uses `chicken_egg` 2 eggs / box. First Slice has no Extra Egg SKU or Modifier. A future Product may use additional whole eggs only under a separately approved Recipe.
- Topping uses [per-cup Order Modifiers](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1) and the consumption and Base Recipe quality rules in §29. Cream cheese requires installed/functional SP02. The six Topping IDs preserve the 24 base Product IDs.
- Global Packaging 12 options: Box/Cup/Bag × four tiers. Every Product Unit requires one independently selected Box (pork/meal) or ordinary Cup (all drinks including Bingsu) plus one Bag. Insufficient stock blocks production; actual inventory usage, FIFO, COGS/Waste and Save apply. No duplicate cash deduction at consumption. Tier bonuses +0/+1/+2/+3 per item (maximum +6 total) join the Menu Promotion bonus in [Product Preference](02_BUSINESS_MARKET_AND_WORLD.md#product-preference) before the one normalization of existing Potential Market Demand.
- Fresh duration is compatible refrigerator model-derived; no per-option shelf-life limit. All Fresh outside compatible refrigeration at Closing 24:00, including Central Bag, expires as Waste. Ice is compatible with Fresh refrigerator. Dry Ingredients/Packaging do not expire. Preserve lot FIFO, cost, quantity and storage reference. kg-eq applies to capacity only; retain g/kg, ml/L and whole-egg units for recipe, purchase, scoring and cost. First refrigeration, Closing decrements and transfer daysLeft follow the [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle).
- Player enters SetPrice for each Product after viewing ingredient cost, packaging cost, estimated unit cost, FinalFoodQualityScore and MarketReferencePrice. Historical anchors are never auto-filled. CHG-047 band unchanged.

# 28. Global Recipe Option Compatibility V1 (อัปเดตระบบลิงก์อัตโนมัติ AUM2-CHG-192)

Compatibility ใช้ระบบลิงก์อัตโนมัติจาก `parentIngredientId` และกลุ่มย่อย `optionGroup` (`data/ingredients/*.json`) ผ่าน `resolveRecipeSlotOptions` ใน `src/config/products.ts` โดยไม่ต้องพิมพ์ `allowedOptions` เองในไฟล์เมนู (`data/products/*.json`) ปริมาณต่อ Product Unit สำหรับ 24 เมนูเดิมยังคงอ้างอิง [Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md) และข้อมูลราคา ดาว StarMultiplier และ Impact ใช้ Global Ingredient Catalog ในไฟล์ 06

## หลักเกณฑ์ Compatibility (AUM2-CHG-192)

1. **ดึงอัตโนมัติทั้งกลุ่มแม่เป็นค่าเริ่มต้น:** ช่องวัตถุดิบในเมนูที่ระบุเฉพาะ `parentIngredientId` จะดึงวัตถุดิบย่อยทุกตัวในกลุ่มแม่นั้น (เรียงจาก 1★ → 3★) โดยอัตโนมัติ เพื่อให้วัตถุดิบระดับดาวสูงกว่าที่เพิ่มเข้ามาในธุรกิจใหม่เชื่อมเข้ากับเมนูเดิมทันที
2. **แยกกลุ่มย่อย (`optionGroup`) เมื่อลักษณะการใช้ในครัวแทนกันไม่ได้:** ใช้กับ 3 กลุ่มแม่ ได้แก่ `pork_meat` (`cut` หมูชิ้น / `ground` หมูบด), `chicken_meat` (`cut` ไก่ชิ้น / `ground` ไก่บด) และ `bamboo_shoot` (`boiled` หน่อไม้ต้ม / `sour` หน่อไม้ดอง) เมนูที่ระบุ `optionGroups` จะดึงทุกเกรดดาวในกลุ่มย่อยนั้นโดยอัตโนมัติ ส่วนเมนูที่ใช้ได้ทั้งชิ้นและบด (เช่น `garlic_pork_rice`, `basil_chicken_rice`, `garlic_chicken_rice`) ไม่ต้องระบุ `optionGroups` เพื่อดึงครบทุกเกรด
3. **ข้อยกเว้นเฉพาะที่จงใจต้องมี `restrictionReason` กำกับ:** ใช้ `excludeOptions` (เช่น เมนูต้ม/แกง/ผัด/ของหวานไม่ใช้ `drinking_water_mineral` ต่างจากเมนูกาแฟที่ใช้ได้ทั้งน้ำสะอาดและน้ำแร่) หรือ `restrictOptions` (เช่น `black_sticky_rice_bingsu` ใช้เฉพาะข้าวเหนียวดำ 2 พันธุ์) เท่านั้น ห้ามเขียน `allowedOptions` แบบคัดมือในไฟล์ JSON

## หมูปิ้ง — 3 Products

| Product ID | วัตถุดิบหลักที่เลือกได้ | วัตถุดิบประกอบที่เลือกได้ |
|---|---|---|
| `pork_skewer_set` | `pork_meat` (`pork_belly` / `pork_tenderloin` / `pork_shoulder` / `pork_neck_kurobuta`) | `sticky_rice` (`sticky_rice_plain` / `sticky_rice_black` / `sticky_rice_khiao_ngu` / `sticky_rice_butterfly_pea` / `sticky_rice_black_luem_phua`); `pork_marinade` (`marinade_basic` / `marinade_special`) |
| `pork_skewer_milk_set` | `pork_meat` (`pork_belly` / `pork_tenderloin` / `pork_shoulder` / `pork_neck_kurobuta`) | `sticky_rice` (`sticky_rice_plain` / `sticky_rice_black` / `sticky_rice_khiao_ngu` / `sticky_rice_butterfly_pea` / `sticky_rice_black_luem_phua`); `pork_marinade` (`marinade_basic` / `marinade_special`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `pork_skewer_black_pepper_set` | `pork_meat` (`pork_belly` / `pork_tenderloin` / `pork_shoulder` / `pork_neck_kurobuta`) | `sticky_rice` (`sticky_rice_plain` / `sticky_rice_black` / `sticky_rice_khiao_ngu` / `sticky_rice_butterfly_pea` / `sticky_rice_black_luem_phua`); `pork_marinade` (`marinade_basic` / `marinade_special`); `black_pepper` (`black_pepper_basic` / `black_pepper_chanthaburi` / `black_pepper_selected`) |

หมูปิ้งทุกสูตรใช้กลุ่มย่อย `pork_meat` (`optionGroups: ["cut"]`) ครบทั้ง 4 เกรด และ `pork_skewer_black_pepper_set` เชื่อมครบพริกไทยดำทั้ง 3 เกรดอัตโนมัติ.

## ข้าวกล่อง — 5 Products

| Product ID | วัตถุดิบหลักที่เลือกได้ | วัตถุดิบประกอบที่เลือกได้ |
|---|---|---|
| `basil_pork_rice` | `pork_meat` (`pork_belly` / `pork_tenderloin` / `pork_shoulder` / `pork_neck_kurobuta`) — cut pork only (`optionGroups: ["cut"]`) | `jasmine_rice` (`sao_hai_rice` / `jasmine_rice_plain` / `riceberry_rice`); `garlic` (`garlic_fresh`); `holy_basil` (`holy_basil_fresh`); `chili` (`chili_fresh`); `cooking_seasoning` (`cooking_seasoning_basic`) |
| `garlic_pork_rice` | `pork_meat` (`pork_belly` / `pork_tenderloin` / `pork_ground` / `pork_shoulder` / `pork_ground_lean` / `pork_ground_selected` / `pork_neck_kurobuta`) | `jasmine_rice` (`sao_hai_rice` / `jasmine_rice_plain` / `riceberry_rice`); `garlic` (`garlic_fresh`); `chili` (`chili_fresh`); `cooking_oil` (`cooking_oil_basic`); `cooking_seasoning` (`cooking_seasoning_basic`) |
| `basil_chicken_rice` | `chicken_meat` (`chicken_ground` / `chicken_breast` / `chicken_tenderloin` / `turkey_ground` / `chicken_breast_organic`) | `jasmine_rice` (`sao_hai_rice` / `jasmine_rice_plain` / `riceberry_rice`); `garlic` (`garlic_fresh`); `holy_basil` (`holy_basil_fresh`); `chili` (`chili_fresh`); `cooking_seasoning` (`cooking_seasoning_basic`) |
| `garlic_chicken_rice` | `chicken_meat` (`chicken_ground` / `chicken_breast` / `chicken_tenderloin` / `turkey_ground` / `chicken_breast_organic`) | `jasmine_rice` (`sao_hai_rice` / `jasmine_rice_plain` / `riceberry_rice`); `garlic` (`garlic_fresh`); `chili` (`chili_fresh`); `cooking_oil` (`cooking_oil_basic`); `cooking_seasoning` (`cooking_seasoning_basic`) |
| `pork_omelet_rice` | `pork_meat` (`pork_ground` / `pork_ground_lean` / `pork_ground_selected`) — ground pork only (`optionGroups: ["ground"]`) | `jasmine_rice` (`sao_hai_rice` / `jasmine_rice_plain` / `riceberry_rice`); `garlic` (`garlic_fresh`); `cooking_oil` (`cooking_oil_basic`); `cooking_seasoning` (`cooking_seasoning_basic`); `egg` (`chicken_egg` / `duck_egg` / `chicken_egg_organic`) |

`pork_omelet_rice` ใช้หมูบดทุกเกรด (`optionGroups: ["ground"]`) และไข่ทั้ง 3 แบบ (`egg`, 2 ฟอง = 120 g-eq). `basil_chicken_rice` และ `garlic_chicken_rice` ใช้ไก่ได้ทั้งแบบชิ้นและบดครบทุกเกรด (`chicken_meat`).

## Smoothie — 10 Products

| Product ID | วัตถุดิบหลักที่เลือกได้ | วัตถุดิบประกอบที่เลือกได้ |
|---|---|---|
| `banana_smoothie` | `banana` (`banana_fresh` / `banana_nuan_chan` / `banana_pak_chong`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `mango_smoothie` | `mango` (`mango_fresh` / `mango_nam_dok_mai` / `mango_nam_dok_mai_selected`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `watermelon_smoothie` | `watermelon` (`watermelon_fresh` / `watermelon_jintara`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `pineapple_smoothie` | `pineapple` (`pineapple_fresh` / `pineapple_phulae`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `strawberry_smoothie` | `strawberry` (`strawberry_fresh`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `orange_smoothie` | `orange` (`orange_fresh` / `orange_tangerine_bang_mot` / `orange_tangerine_sai_nam_phueng`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `dragonfruit_smoothie` | `dragonfruit` (`dragonfruit_fresh`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `avocado_smoothie` | `avocado` (`avocado_fresh`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `coconut_smoothie` | `coconut` (`coconut_fresh` / `coconut_nam_hom`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |
| `kiwi_smoothie` | `kiwi` (`kiwi_fresh`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`) |

ผลไม้ทุกเมนูเชื่อมทุกสายพันธุ์ใน `parentIngredientId` เดียวกันโดยอัตโนมัติ. นมสดใช้เฉพาะกล้วย สตรอว์เบอร์รี และอะโวคาโดตาม Recipe.

## Bingsu — 3 Products

| Product ID | วัตถุดิบหลักที่เลือกได้ | วัตถุดิบประกอบที่เลือกได้ |
|---|---|---|
| `mango_bingsu` | `mango` (`mango_fresh` / `mango_nam_dok_mai` / `mango_nam_dok_mai_selected`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `strawberry_bingsu` | `strawberry` (`strawberry_fresh`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |
| `watermelon_bingsu` | `watermelon` (`watermelon_fresh` / `watermelon_jintara`) | `sweetener_base` (`syrup_basic`); `ice` (`ice_basic`); `milk_base` (`fresh_milk` / `coffee_barista_milk` / `coffee_selected_farm_milk`) |

ใช้ Cup ธรรมดา + Bag ตาม CHG-062. ส่วนประกอบอาหารเชื่อมครบทุกเกรดในกลุ่มแม่เดียวกันโดยอัตโนมัติ.

## Cold Press — 3 Products

| Product ID | วัตถุดิบหลักที่เลือกได้ | วัตถุดิบประกอบที่เลือกได้ |
|---|---|---|
| `orange_cold_press_juice` | `orange` (`orange_fresh` / `orange_tangerine_bang_mot` / `orange_tangerine_sai_nam_phueng`) | ตามวัตถุดิบหลักในแถวนี้ |
| `pineapple_cold_press_juice` | `pineapple` (`pineapple_fresh` / `pineapple_phulae`) | ตามวัตถุดิบหลักในแถวนี้ |
| `watermelon_cold_press_juice` | `watermelon` (`watermelon_fresh` / `watermelon_jintara`) | ตามวัตถุดิบหลักในแถวนี้ |

แต่ละ Product ใช้ผลไม้ 300 g (เชื่อมครบทุกเกรดในกลุ่มแม่เดียวกันโดยอัตโนมัติ) และ Cup + Bag ตาม Recipe. ใช้ SP03 และ EquipmentFoodBonus +5 ตามเงื่อนไข §23.

## Recipe, Inventory and Production Contract

- ผู้เล่นเลือก Option แยกตาม Ingredient slot ของแต่ละ Product และบันทึก `ingredientOptionId` ไว้ใน Active Recipe หนึ่งสูตรของ Product นั้น.
- ตัวกรองของที่ร้านนี้ใช้ใน Wholesale Market อ้าง Options ที่เกี่ยวข้องกับ Recipe ที่สาขาบันทึกใช้งาน.
- Inventory แยก Stock ตาม `ingredientId + ingredientOptionId` ของไอเทมใน Global Catalog. Production หักเฉพาะ Option ที่บันทึกไว้ตามปริมาณ Recipe.
- COGS ใช้ต้นทุน Option และล็อตที่ถูกตัดจริง. Food Quality ใช้ Option และปริมาณจริงตาม §13.
- เมื่อ Stock ไม่พอ ให้ใช้กฎการผลิตและการขายเท่าที่มีตามไฟล์ 03. คง Option ที่ผู้เล่นเลือกไว้ ห้ามเปลี่ยน Option อัตโนมัติ.
- Save/Load รักษาการเลือก Option ใน Active Recipe และตรวจความเข้ากันได้ตาม Matrix นี้. รักษา Ingredient identity, ปริมาณล็อต, Unit Cost และ FIFO ของ Stock ที่อ้างถึง.

# 29. Topping Ingredient Consumption and Quality

The matrix in §28 defines the Base Recipe. [File 02](02_BUSINESS_MARKET_AND_WORLD.md#topping-compatibility) defines all 78 approved Product/Topping pairs and the cream-cheese SP02 gate. Topping is an Order Modifier and has no contribution to `IngredientQualityScore`, `FinalFoodQualityScore`, `EquipmentFoodBonus` or `MarketReferencePrice`. Compute them from the Base Recipe using §13 and §23. Apply the drink's Primary Production Actor.FOOD once. D01 uses the MarketReferencePrice derived from the base drink score and the base drink SetPrice in the existing single calculation. SP03's existing conditional +5 is limited to the three Cold Press Products.

Consume 30 g per Topping actually used, using the Option mapping and catalog values in file 06 §20. Retain Ingredient Option identity, Batch, Unit Cost, FIFO and Dry/Fresh storage. At shortage, omit only sampled Toppings with insufficient Stock and continue with the remaining selections. Use actual delivered surcharges, actual lot cost for sold units and actual lost lot value for Waste under [file 03](03_SIMULATION_AND_FINANCE.md#topping-order-and-accounting-integration).
