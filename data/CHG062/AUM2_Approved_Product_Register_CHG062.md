# CHG-062 — Approved 24 Product / Recipe Register

Owner Menu Planning Approved SP03 workbook and Decision Package 2026-11-25. Quantities are per Product Unit. Allowed Options for these Products follow [Global Recipe Option Compatibility V1](../../docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1). Each Recipe independently selects one primary Box/Cup and one Bag from file 06 §13.1. All SetPrices are entered by the player. Use the approved S01–S05 model Balance in [file 06 §19.1](../../docs/06_BALANCE_CONFIG_V1.md#191-equipment-source-data-eq-05-and-eq-06). Topping uses [Order Modifiers](../../docs/02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1) on existing base Products. First Slice V1 uses the base Recipes below and has no Extra Egg SKU or Modifier.

**Changed by AUM2-CHG-160 (Aum 2026-12-06):** `strawberry_smoothie` strawberry 150 → 100 g and `kiwi_smoothie` kiwi 200 → 100 g, so the plain version's cost stays within 30–60% of the reference price.

| Product ID | Menu | Recipe ingredients/quantity | Primary | Bag | Equipment |
|---|---|---|---|---|---|
| `pork_skewer_set` | หมูปิ้งต้นตำรับ | หมู 80 g; ข้าวเหนียว 100 g; เครื่องหมัก 15 g | Box ×1 | Bag ×1 | G01–G05 |
| `pork_skewer_milk_set` | หมูปิ้งนมสด | หมู 80 g; ข้าวเหนียว 100 g; เครื่องหมัก 15 g; นมสด 15 ml | Box ×1 | Bag ×1 | G01–G05 |
| `pork_skewer_black_pepper_set` | หมูปิ้งพริกไทยดำ | หมู 80 g; ข้าวเหนียว 100 g; เครื่องหมัก 15 g; พริกไทยดำ 2.5 g | Box ×1 | Bag ×1 | G01–G05 |
| `basil_pork_rice` | ข้าวกะเพราหมูชิ้น | หมู 100 g; ข้าวสารหอมมะลิ 100 g; กระเทียม 10 g; ใบกะเพรา 10 g; พริก 10 g; เครื่องปรุงรวม 20 ml | Box ×1 | Bag ×1 | S01–S05 + pan |
| `garlic_pork_rice` | ข้าวหมูกระเทียม | หมู 100 g; ข้าวสารหอมมะลิ 100 g; กระเทียม 20 g; น้ำมันปรุงอาหาร 20 ml; พริก 10 g; เครื่องปรุงรวม 20 ml | Box ×1 | Bag ×1 | S01–S05 + pan |
| `basil_chicken_rice` | ข้าวกะเพราไก่ | ไก่ 100 g; ข้าวสารหอมมะลิ 100 g; กระเทียม 10 g; ใบกะเพรา 10 g; พริก 10 g; เครื่องปรุงรวม 20 ml | Box ×1 | Bag ×1 | S01–S05 + pan |
| `garlic_chicken_rice` | ข้าวไก่กระเทียม | ไก่ 100 g; ข้าวสารหอมมะลิ 100 g; กระเทียม 20 g; น้ำมันปรุงอาหาร 20 ml; พริก 10 g; เครื่องปรุงรวม 20 ml | Box ×1 | Bag ×1 | S01–S05 + pan |
| `pork_omelet_rice` | ข้าวไข่เจียวหมูสับ | หมู 50 g; ข้าวสารหอมมะลิ 100 g; กระเทียม 10 g; น้ำมันปรุงอาหาร 20 ml; ไข่ไก่ 2 ฟอง; เครื่องปรุงรวม 20 ml | Box ×1 | Bag ×1 | S01–S05 + pan |
| `banana_smoothie` | กล้วยปั่น | กล้วย 150 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g; นมสด 50 ml | Cup ×1 | Bag ×1 | BL01–BL05 |
| `mango_smoothie` | มะม่วงปั่น | มะม่วง 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `watermelon_smoothie` | แตงโมปั่น | แตงโม 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `pineapple_smoothie` | สับปะรดปั่น | สับปะรด 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `strawberry_smoothie` | สตรอว์เบอร์รีปั่น | สตรอว์เบอร์รี 100 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g; นมสด 50 ml | Cup ×1 | Bag ×1 | BL01–BL05 |
| `orange_smoothie` | ส้มปั่น | ส้ม 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `dragonfruit_smoothie` | แก้วมังกรปั่น | แก้วมังกร 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `avocado_smoothie` | อะโวคาโดปั่น | อะโวคาโด 150 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g; นมสด 50 ml | Cup ×1 | Bag ×1 | BL01–BL05 |
| `coconut_smoothie` | มะพร้าวปั่น | มะพร้าว 200 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `kiwi_smoothie` | กีวีปั่น | กีวี 100 g; น้ำเชื่อม 20 ml; น้ำแข็ง 200 g | Cup ×1 | Bag ×1 | BL01–BL05 |
| `mango_bingsu` | บิงซูมะม่วง | มะม่วง 150 g; น้ำเชื่อม 50 ml; น้ำแข็ง 300 g; นมสด 100 ml | Cup ×1 | Bag ×1 | SP01 |
| `strawberry_bingsu` | บิงซูสตรอว์เบอร์รี | สตรอว์เบอร์รี 150 g; น้ำเชื่อม 50 ml; น้ำแข็ง 300 g; นมสด 100 ml | Cup ×1 | Bag ×1 | SP01 |
| `watermelon_bingsu` | บิงซูแตงโม | แตงโม 150 g; น้ำเชื่อม 50 ml; น้ำแข็ง 300 g; นมสด 100 ml | Cup ×1 | Bag ×1 | SP01 |
| `orange_cold_press_juice` | น้ำส้มสกัดเย็น | ส้ม 300 g | Cup ×1 | Bag ×1 | SP03 |
| `pineapple_cold_press_juice` | น้ำสับปะรดสกัดเย็น | สับปะรด 300 g | Cup ×1 | Bag ×1 | SP03 |
| `watermelon_cold_press_juice` | น้ำแตงโมสกัดเย็น | แตงโม 300 g | Cup ×1 | Bag ×1 | SP03 |

CHG-071 specifies the 13-Product Topping scope and resolves OPEN-02 for First Slice. `pork_omelet_rice` uses `chicken_egg` 2 eggs per box. Use file 08 §28 for the approved Base Recipe Compatibility of all 24 Products. Pork retains the 36 confirmed CHG-048 combinations; 54 analytical pork fixtures remain unactivated.
