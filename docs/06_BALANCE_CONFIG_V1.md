# Balance Config V1 — Economic Food Business Simulation

## Status

> **AUM2-CHG-031:** Adds equipment depreciation, central bag and Advertising / Marketing rules. CHG-030 §17 supplies the Bangkok D01 / Traffic trial. Use the current per-ID equipment and storage values in this file, including approved EQ-05 Balance and EQ-06 model data in §19.1. See §9.1 for the approved seasonal rates and pricing boundaries.

ไฟล์นี้กำหนด **ค่าทดลอง V1** ที่ผู้ใช้อนุญาตให้ตั้งเพื่อให้ Simulation รันและ Playtest ได้ โดยค่าพวกนี้ปรับภายหลังได้โดยไม่เปลี่ยน Core Logic

- ไฟล์ 00–05 เป็น Source of Truth ของ Mechanic / Architecture โดยระบบ Ingredient / Recipe / Food Quality ให้ `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` เป็น Source of Truth ที่มีลำดับเหนือกว่าหากมีข้อความขัดกัน
- ค่าที่นี่เป็น Balance Data / Config เท่านั้น
- ห้ามใช้ไฟล์นี้เป็นสิทธิ์สร้าง Mechanic ใหม่
- ถ้าค่าใดจำเป็นต่อ Gameplay แต่ไม่มีใน 00–06 หรือ 08 ให้รายงานว่า `UNRESOLVED` แทนการเดา
- **Food Ingredient ไม่มีระบบเกรดกลาง `economy / standard / premium`**; คำเหล่านี้ยังใช้ได้เฉพาะระบบอื่นที่สเปกกำหนดไว้ เช่น Packaging/Equipment

---

# 1. Service Capacity V1

Preserve the service times below. At each hour service capacity limits the number of orders accepted; see the fulfilment order in file 03.

| Business | Fixed Service Time | Controllable Service Time |
|---|---:|---:|
| pork_skewer | 0.4 นาที/Order | 0.8 นาที/Order |
| boxed_meal | 0.5 นาที/Order | 1.0 นาที/Order |
| smoothie | 0.5 นาที/Order | 1.0 นาที/Order |

```text
ActualServiceTime = FixedServiceTime + ControllableServiceTime × (1 - SER × 0.05)
ServiceCapacityOrdersPerHour = 60 / ActualServiceTime
```

---

# 2. Production / Preparation V1

Use [CHG-036 capacity rules](02_BUSINESS_MARKET_AND_WORLD.md#production--preparation-policy--core-v1).

| Data | Key and values |
|---|---|
| Equipment model | Stable model ID, name, type, display image/description, purchase price, compatible points, daily depreciation rate, electricity and water use per operating hour; Fresh/Dry, kg-eq and storage duration where applicable |
| Production work | Business type and work ID, selling unit, required equipment combination and maximum simultaneous stations per operator |
| Capacity | Business type, work ID and actual compatible model ID or model combination, in selling units per hour |
| Installation point template | Business type and point ID, compatibility, required/optional, initial unlock state and unlock rule |

| Work | Selling unit | Cap per operator |
|---|---|---|
| Pork skewer grilling | Set | 2 grills |
| Boxed-meal cooking | Box | 1 pan |
| Smoothie blending | Cup | 2 blenders |

Use the owner-approved pork-shop equipment model data in §§5.1–5.2. Grill output rates are configured for G01–G05. One operator may control up to two grills for pork production; one operator may use one pan for boxed-meal cooking and up to two blenders for smoothie production under CHG-036. Equipment data for boxed-meal pans and smoothie blenders remains outside this 15-model pork-shop catalog. No rice cooker or separate rice-cooking Capacity Source exists for any rice menu. Apply the existing branch and Area schedule constraints.

Where a separately specified preparation activity applies, use its existing Stamina parameter:

```text
BASE_PREPARATION_STAMINA_DRAIN_PER_HOUR = 7
```

## 5.1 Owner-approved pork-shop equipment model balance — EQ-02 / EQ-03 / EQ-04

Durability labels below are retained as descriptive catalog metadata only. They do not create Equipment Condition, wear, failure, repair or Capacity modifiers.

**Grill models**

| Code | Stable Equipment ID | Purchase Price (THB) | Capacity (sets/hour/grill) | Durability label | Daily Depreciation Rate | Fuel | Fuel Cost (THB/hour) | Electricity unit/hour | Water unit/hour |
|---|---|---:|---:|---|---:|---|---:|---:|---:|
| G01 | `grill_iron` | 1,500 | 15 | Low | 1.00% | Charcoal | 20 | 0 | 0 |
| G02 | `grill_charcoal_stainless` | 2,500 | 20 | Medium | 0.50% | Charcoal | 20 | 0 | 0 |
| G03 | `grill_gas_single` | 5,000 | 25 | Medium | 0.50% | Gas | 10 | 0 | 0 |
| G04 | `grill_gas_double` | 9,000 | 30 | High | 0.40% | Gas | 20 | 0 | 0 |
| G05 | `grill_gas_triple` | 12,000 | 40 | High | 0.25% | Gas | 30 | 0 | 0 |

**Refrigerator models — Fresh Storage, Point 6, Floor / Storage surface**

| Code | Stable Equipment ID | Purchase Price (THB) | Capacity (kg-eq) | Durability label | Daily Depreciation Rate | Electricity unit/hour | Electricity Cost (THB/hour) | Water unit/hour | Storage Duration |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|
| F01 | `fridge_minibar` | 2,500 | 30 | Low | 0.80% | 0.10 | 0.50 | 0 | 3 days |
| F02 | `fridge_single_door` | 4,500 | 60 | Medium | 0.70% | 0.18 | 0.90 | 0 | 5 days |
| F03 | `fridge_two_door` | 8,000 | 100 | Medium | 0.50% | 0.40 | 2.00 | 0 | 7 days |
| F04 | `fridge_double_door` | 14,000 | 150 | High | 0.35% | 0.45 | 2.25 | 0 | 9 days |
| F05 | `fridge_commercial_kitchen` | 22,000 | 300 | High | 0.25% | 0.60 | 3.00 | 0 | 12 days |

Electricity cost uses `ELECTRICITY_RATE = 5 THB/unit`. Fresh lots use the duration above on first refrigeration and follow the [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle) for Closing and transfers.

**Dry Storage Cabinet models — Dry Storage, Point 7, Floor / Storage surface**

| Code | Stable Equipment ID | Purchase Price (THB) | Capacity (kg-eq) | Durability label | Daily Depreciation Rate | Electricity unit/hour | Water unit/hour | Storage Expiry |
|---|---|---:|---:|---|---:|---:|---:|---|
| D01 | `cabinet_wood` | 2,500 | 30 | Low | 0.50% | 0 | 0 | None |
| D02 | `cabinet_melamine` | 4,000 | 60 | Low | 0.40% | 0 | 0 | None |
| D03 | `cabinet_steel` | 6,000 | 100 | Medium | 0.30% | 0 | 0 | None |
| D04 | `cabinet_stainless` | 9,000 | 150 | High | 0.20% | 0 | 0 | None |
| D05 | `cabinet_stainless_4door` | 15,000 | 300 | High | 0.10% | 0 | 0 | None |

All five cabinets support Dry Ingredients and Packaging / Consumable Resources. Dry Goods have no expiry or waste from expiry. Total purchase price for all 15 models is 117,500 THB. The combined full-day depreciation before rounding and capping is 393.50 THB for all 15 models. For ledger totals, sum the amount actually posted per eligible installed item under the rule below.

## 5.1a Rear-counter and shelf equipment — AUM2-CHG-094

Owner-approved on 2026-11-30 (Aum). These 24 models fit every business (pork skewer, boxed meal, smoothie): none repeats what the base scenes already show (cash register, product display, logo sign). Rear-counter models (RC) stand on the rear counter, seller side, tabletop size; shelf models (SH) are small display pieces on the wall shelves. All use Daily Depreciation Rate 0.5%, no fuel, no water; electricity is charged only for open hours. The effect is the item's own change. Models of the same family do not stack: each family adds only its best installed model with Book Value > 0; different families add up.

| Code | Stable ID | Prototype ID | Thai name | Family | Price THB | Electricity units/open hour | Effect while installed |
|---|---|---|---|---|---|---|---|
| RC01 | `scale_spring` | `scale_01` | ตาชั่งสปริง | `scale` | 1,000 | 0 | Preparation Waste −1 pp |
| RC02 | `scale_digital` | `scale_02` | เครื่องชั่งดิจิทัล | `scale` | 2,500 | 0 | Preparation Waste −2 pp |
| RC03 | `scale_precision` | `scale_03` | เครื่องชั่งดิจิทัลละเอียด | `scale` | 5,000 | 0 | Preparation Waste −3 pp |
| RC04 | `queue_bell` | `queue_01` | กริ่งกดตั้งโต๊ะ | `queue_caller` | 1,500 | 0 | service time −0.1 min/order |
| RC05 | `queue_caller_speaker` | `queue_02` | เครื่องเรียกคิวมีลำโพง | `queue_caller` | 3,000 | 0.02 | service time −0.2 min/order |
| RC06 | `queue_display` | `queue_03` | จอเรียกคิวตั้งโต๊ะ | `queue_caller` | 6,000 | 0.05 | service time −0.3 min/order |
| RC07 | `tablet_small` | `tablet_01` | แท็บเล็ตรับออร์เดอร์ รุ่นเล็ก | `order_tablet` | 2,000 | 0.02 | Delivery Audience +3% of traffic |
| RC08 | `tablet_medium` | `tablet_02` | แท็บเล็ตรับออร์เดอร์ รุ่นกลาง | `order_tablet` | 4,000 | 0.03 | Delivery Audience +5% |
| RC09 | `tablet_printer` | `tablet_03` | แท็บเล็ตรับออร์เดอร์ พร้อมเครื่องพิมพ์ | `order_tablet` | 7,000 | 0.05 | Delivery Audience +8% |
| RC10 | `fan_8in` | `fan_01` | พัดลมตั้งโต๊ะ 8 นิ้ว | `desk_fan` | 800 | 0.03 | employee morale +1 per working day |
| RC11 | `fan_16in` | `fan_02` | พัดลมตั้งโต๊ะ 16 นิ้ว | `desk_fan` | 1,800 | 0.06 | employee morale +2 per working day |
| RC12 | `fan_mist` | `fan_03` | พัดลมไอน้ำตั้งโต๊ะ | `desk_fan` | 3,500 | 0.08 | employee morale +3 per working day |
| SH01 | `sign_chalkboard` | `sign_01` | ป้ายกระดานชอล์ก "เปิด" | `open_sign` | 300 | 0 | walk-in Attraction A +200 |
| SH02 | `sign_led` | `sign_02` | ป้ายไฟ LED "เปิด" | `open_sign` | 1,500 | 0.03 | walk-in Attraction A +500 |
| SH03 | `sign_lightbox` | `sign_03` | กล่องไฟ LED "เปิด" | `open_sign` | 3,500 | 0.05 | walk-in Attraction A +800 |
| SH04 | `award_review` | `award_01` | กรอบรีวิวลูกค้า | `credibility` | 500 | 0 | Reputation +1 |
| SH05 | `award_certificate` | `award_02` | กรอบใบประกาศร้านอร่อย | `credibility` | 1,500 | 0 | Reputation +2 |
| SH06 | `award_trophy` | `award_03` | ถ้วยรางวัลเล็ก | `credibility` | 3,000 | 0 | Reputation +3 |
| SH07 | `luckycat_wood` | `luckycat_01` | แมวกวักไม้ | `lucky_cat` | 500 | 0 | Reputation +1 |
| SH08 | `luckycat_ceramic` | `luckycat_02` | แมวกวักเซรามิก | `lucky_cat` | 1,500 | 0 | Reputation +2 |
| SH09 | `luckycat_gold` | `luckycat_03` | แมวกวักสีทอง | `lucky_cat` | 3,000 | 0 | Reputation +3 |
| SH10 | `plant_cactus` | `plant_01` | กระบองเพชรกระถางเล็ก | `potted_plant` | 500 | 0 | Reputation +1 |
| SH11 | `plant_leafy` | `plant_02` | ไม้ใบกระถางเล็ก | `potted_plant` | 1,500 | 0 | Reputation +2 |
| SH12 | `plant_bonsai` | `plant_03` | บอนไซจิ๋ว | `potted_plant` | 3,000 | 0 | Reputation +3 |

- Preparation Waste: the base rate 10% (`AUM2-CHG-207`) is lowered by the scale's percentage points, then FOOD reduces what is left.
- Service time: the minutes come off the controllable part (0.8 min after SER); the fixed 0.4 min always stays.
- Delivery Audience: applies only while Delivery is on (30% + the tablet's points).
- Stamina: an open hour uses 10 minus the fan's points.
- Attraction A adds to the Flyer (walk-in only); Reputation adds to the Influencer.

**Shop Upgrade:** removed by AUM2-CHG-155 (Aum 2026-12-05); every installation point is open from the start. Before that, level 1 opened the rear counter (points 3–5) for 15,000 THB and level 2 the shelves (points 8–11) for 10,000 THB.

**Employee slots by shop size (AUM2-CHG-155):** 10 / 20 / 40 / 80 m² hold 2 / 4 / 6 / 9 employees besides the manager (`data/market_areas.json` `shopSizes[].employeeSlots`; `openEmployeeSlots` removed from `data/staff.json`).

## 5.2 Stable ID / Prototype Asset Mapping

| Stable Equipment ID | Prototype ID | Catalog Image | Scene Image |
|---|---|---|---|
| `grill_iron` | `grill_01` | `grill_01_card.png` | `grill_01_scene.png` |
| `grill_charcoal_stainless` | `grill_02` | `grill_02_card.png` | `grill_02_scene.png` |
| `grill_gas_single` | `grill_03` | `grill_03_card.png` | `grill_03_scene.png` |
| `grill_gas_double` | `grill_04` | `grill_04_card.png` | `grill_04_scene.png` |
| `grill_gas_triple` | `grill_05` | `grill_05_card.png` | `grill_05_scene.png` |
| `fridge_minibar` | `fridge_01` | `fridge_01_card.png` | `fridge_01_scene.png` |
| `fridge_single_door` | `fridge_02` | `fridge_02_card.png` | `fridge_02_scene.png` |
| `fridge_two_door` | `fridge_03` | `fridge_03_card.png` | `fridge_03_scene.png` |
| `fridge_double_door` | `fridge_04` | `fridge_04_card.png` | `fridge_04_scene.png` |
| `fridge_commercial_kitchen` | `fridge_05` | `fridge_05_card.png` | `fridge_05_scene.png` |
| `cabinet_wood` | `cabinet_01` | `cabinet_01_card.png` | `cabinet_01_scene.png` |
| `cabinet_melamine` | `cabinet_02` | `cabinet_02_card.png` | `cabinet_02_scene.png` |
| `cabinet_steel` | `cabinet_03` | `cabinet_03_card.png` | `cabinet_03_scene.png` |
| `cabinet_stainless` | `cabinet_04` | `cabinet_04_card.png` | `cabinet_04_scene.png` |
| `cabinet_stainless_4door` | `cabinet_05` | `cabinet_05_card.png` | `cabinet_05_scene.png` |

Catalog Images are normalized to 420 × 300 px and use `contain`; Scene Images use model-specific natural dimensions / aspect ratios and separate Scene Scale, Anchor and Layer. These paths refer to the owner-supplied Design Reference ZIP; CHG-061 records the mapping but does not copy Prototype source or binary assets into this repository.

---

# 6. Equipment Depreciation V1 — CHG-031

~~~
DEPRECIATION_ENABLED = true
~~~

Use straight-line depreciation from Original Purchase Price. Daily rates are assigned individually by Equipment ID; the owner-approved 15-model mapping is:

| Equipment ID | Original Purchase Price (THB) | Daily Rate | Full-day Depreciation Before Rounding and Cap (THB) |
|---|---:|---:|---:|
| `grill_iron` | 1,500 | 1.00% | 15.00 |
| `grill_charcoal_stainless` | 2,500 | 0.50% | 12.50 |
| `grill_gas_single` | 5,000 | 0.50% | 25.00 |
| `grill_gas_double` | 9,000 | 0.40% | 36.00 |
| `grill_gas_triple` | 12,000 | 0.25% | 30.00 |
| `fridge_minibar` | 2,500 | 0.80% | 20.00 |
| `fridge_single_door` | 4,500 | 0.70% | 31.50 |
| `fridge_two_door` | 8,000 | 0.50% | 40.00 |
| `fridge_double_door` | 14,000 | 0.35% | 49.00 |
| `fridge_commercial_kitchen` | 22,000 | 0.25% | 55.00 |
| `cabinet_wood` | 2,500 | 0.50% | 12.50 |
| `cabinet_melamine` | 4,000 | 0.40% | 16.00 |
| `cabinet_steel` | 6,000 | 0.30% | 18.00 |
| `cabinet_stainless` | 9,000 | 0.20% | 18.00 |
| `cabinet_stainless_4door` | 15,000 | 0.10% | 15.00 |

Rules:

- Use the exact DailyDepreciationRate for each Equipment ID shown above. See §19.1 for the EQ-05 / EQ-06 data and approval status.
- Depreciation is straight-line from Original Purchase Price, not compounded.
- Daily depreciation is posted only for equipment installed at a branch at the Daily Closing depreciation posting. Equipment held in the Central Inventory Bag does not accrue depreciation; accumulated depreciation and Book Value remain unchanged while stored. Depreciation resumes after the item is installed at a branch again.
- The configured full-day amount for each eligible installed item is `OriginalPurchasePrice × DailyDepreciationRate`. At posting, round this amount half up to whole baht and cap it at the item's remaining Book Value. Follow [Equipment Purchase, Depreciation, Resale and Expiry](03_SIMULATION_AND_FINANCE.md#equipment-purchase-depreciation-resale-and-expiry).
- Book Value cannot fall below zero. At zero the item stops working and cannot be installed or used; this is the only equipment-specific stop condition.
- There is no Equipment Condition, wear, failure check, random failure, repair-based life extension or condition-based Capacity reduction.
- Resale price equals current Book Value.
- Depreciation is a non-cash P&L expense and must not create a Cash Flow outflow.
- **Longer equipment life — AUM2-CHG-156 (Aum, 2026-12-06):** every item lasts 1.5 times longer than its listed rate says. The game posts `OriginalPurchasePrice × DailyDepreciationRate ÷ 1.5` (data/equipment.json `depreciationLifeMultiplier` = 1.5); the tables in this file keep the listed rates. Example: `grill_iron` 1,500 × 1.00% ÷ 1.5 = 10 THB a day, so it lasts 150 days instead of 100.


# 7. Utilities V1

อัตราตามที่อนุมัติ:

```text
ELECTRICITY_RATE = 5 THB/unit
WATER_RATE       = 10 THB/unit
```

# 7.2 Equipment Utility Usage

Configure electricity and water units per operating hour for each named Equipment ID. Use these rates for actual operating time, including applicable machine use outside customer opening hours. Post one electricity charge and one water charge for each branch from the sum of area base and equipment usage.

**SUPERSEDED catalog fixture:** The [original 15 tiered-model utility rows](https://github.com/aumsama/AUM2/blob/8acf54672c86cd811c67683a01a59240c6280dbf/06_BALANCE_CONFIG_V1.md#72-equipment-utility-usage) refer to the earlier equipment list. Enter the model-specific values in the current catalog.

---

# 8. Debt / Accounting / Assets V1

```text
LATE_FEE_PER_OVERDUE_DAY = 100 THB
DEPRECIATION_ENABLED = true
EQUIPMENT_DAILY_DEPRECIATION_RATE_BY_ID = CONFIGURED_FOR_15_PORK_SHOP_MODELS_IN_SECTION_6
```

Starting balance sheet:

```text
Cash = 50,000
Inventory Book Value = 0
Equipment Book Value = 0
Refundable Deposits = 0
Total Assets = 50,000

Loan Principal = 5,000,000
Outstanding Obligations = 0
Total Liabilities = 5,000,000

Net Worth / Equity = -4,950,000
```

Equipment Purchase = Cash Outflow + Equipment Asset; ไม่ลง Expense ทั้งก้อน. CHG-031 เปิดใช้ Depreciation รายวันแบบเส้นตรงและลด Equipment Book Value ตามอัตราที่กำหนดใน §6.

---

# 9. Permit / Event V1

```text
PERMIT_GAMEPLAY_ENABLED = false
WEATHER_EVENT_ENABLED = true
OTHER_EVENT_TYPES_ENABLED = true  # AUM2-CHG-131
```

**AUM2-CHG-131 (Aum, 2026-12-02):** the random event system is enabled. The event catalog, chances, durations, warnings, effects and story lines live in `data/events.json`; the rules are in [file 02 Event Engine](02_BUSINESS_MARKET_AND_WORLD.md#event-engine).

| Rule | Value |
|---|---|
| Random events in effect at once | at most 3 (weather not counted) |
| Events per group at once | 1 (groups: customer, wholesale, shop, staff) |
| Events that change customer numbers | 1 at a time, calendar events included |
| Longest effect | 7 days (permanent events excepted) |
| Same event again | not within 14 days after it ends |
| First days of a new game | no bad events on days 1–7 |
| Combined customer effect (weather × event) | between 40% and 180% of a normal day |
| Wage request | each morning an employee's morale is below 30: 50%; then not again for 15 days; +50 THB/day for good; accept morale +2, refuse −5 |
| Rent raise | +5% each time the shop completes a year (day 366, 731, …); warned 30 days ahead |
| Interest change | 0.3% a day; ±1 percentage point a year on new bank credit and emergency money only; warned 7 days ahead |
| Flood closure days | rent is paid; employees are not paid |

## 9.1 Wholesale market pricing — CHG-037

| Setting | Value |
|---|---|
| Base price | Standard price per Ingredient Purchase Option |
| In the main harvest season | `SeasonalFactor = 0.70` for vegetables and fruit (season dates per ingredient in `data/events.json` `harvest`, 120 days each, AUM2-CHG-131) |
| Outside the main harvest season, other ingredients, or seasonality disabled | `SeasonalFactor = 1.00` |
| No active wholesale event | `EventFactor = 1.00` |
| Active wholesale event | `EventFactor = 1 + eventPriceChangePct / 100`, same percentage for all ingredient options |
| Event check | Once per game day when enabled and no wholesale event is active |

Use the [wholesale price formula and calendar rules](02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง). Season dates, the wholesale event catalog (percentage, duration, warning, daily chance) and the single-category supply stop are configured in `data/events.json` (AUM2-CHG-131); the wholesale feature gate is lifted.

---

# 10. Weather V1

**AUM2-CHG-131 (Aum, 2026-12-02):** weather affects store Demand through Business × Weather × the Market Category's weather exposure. **AUM2-CHG-141 (Aum, 2026-12-03):** thirteen weather types, and the chance of each depends on the month and the province's weather region. Values live in `data/market.json` (Business × Weather) and `data/events.json` (`weather.regions`, `weather.effects`). The seven CHG-131 values are unchanged; the six new types (drizzle, thunderstorm, typhoon, hail, fog, dust) come from weather traits (heat, wet, danger, bad air) × each business's sensitivity, see the design file `aum2-weather/weather-regions-v2.md`.

| Business | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| pork_skewer | +0.05 | 0.00 | -0.08 | -0.23 | -0.25 | -0.40 | -0.65 | -0.53 | -0.05 | +0.10 | -0.04 | -0.08 | -0.15 |
| boxed_meal | 0.00 | 0.00 | -0.03 | -0.15 | -0.10 | -0.40 | -0.50 | -0.45 | -0.05 | +0.05 | -0.04 | -0.08 | -0.15 |
| smoothie | +0.20 | 0.00 | -0.11 | -0.30 | -0.35 | -0.50 | -0.85 | -0.68 | +0.35 | -0.20 | -0.12 | -0.08 | -0.15 |

Wholesale Weather Supply Factor: REMOVED by CHG-031. Weather affects store Demand through the approved Business × Weather Exposure modifier; it does not change Wholesale Ingredient Prices.

Weather side effects (AUM2-CHG-141): **hot** raises the shop's electricity bill by 20% that day; **heavy_rain, storm and typhoon** make a Wholesale Market visit 1 hour longer (with a traffic jam the larger one counts, they do not add up).

Weather regions (AUM2-CHG-141) come from the province's region in `data/thailand_population_70m_77provinces.json`; the Andaman coast (ภูเก็ต กระบี่ พังงา ระนอง ตรัง สตูล) is split from the rest of the South. Each row is a month and adds up to 100%. The South has no cold, fog or dust; the North has the most cold and dust; flood follows each region's own months (§ random events, `regionChance`).

Weather Chances — central (ภาคกลาง กรุงเทพฯ และปริมณฑล; dataset regions: กรุงเทพมหานครและปริมณฑล, ภาคกลาง):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 22% | 30% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 20% | 8% | 8% | 12% |
| Feb | 22% | 30% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 20% | 8% | 8% | 12% |
| Mar | 25% | 20% | 0% | 7% | 2% | 1% | 0% | 1% | 30% | 0% | 0% | 8% | 6% |
| Apr | 26% | 25% | 2% | 10% | 2% | 2% | 0% | 1% | 30% | 0% | 0% | 2% | 0% |
| May | 26% | 25% | 2% | 10% | 2% | 2% | 0% | 1% | 30% | 0% | 0% | 2% | 0% |
| Jun | 17% | 29% | 17% | 12% | 21% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 17% | 29% | 17% | 12% | 21% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 17% | 29% | 17% | 12% | 21% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 16% | 26% | 17% | 12% | 21% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 16% | 26% | 17% | 12% | 21% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 22% | 39% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 15% | 8% | 8% | 4% |
| Dec | 22% | 30% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 20% | 8% | 8% | 12% |

Weather Chances — north (ภาคเหนือ; dataset regions: ภาคเหนือ):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 18% | 20% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 35% | 12% | 9% | 6% |
| Feb | 15% | 26% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 20% | 8% | 12% | 19% |
| Mar | 15% | 20% | 0% | 5% | 2% | 1% | 0% | 1% | 25% | 0% | 0% | 12% | 19% |
| Apr | 15% | 18% | 2% | 8% | 2% | 2% | 0% | 2% | 30% | 0% | 0% | 9% | 12% |
| May | 26% | 26% | 2% | 9% | 2% | 2% | 0% | 1% | 30% | 0% | 0% | 2% | 0% |
| Jun | 17% | 32% | 16% | 12% | 19% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 17% | 32% | 16% | 12% | 19% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 17% | 32% | 16% | 12% | 19% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 16% | 31% | 16% | 12% | 19% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 16% | 34% | 16% | 12% | 16% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 22% | 35% | 2% | 0% | 0% | 0% | 0% | 0% | 0% | 25% | 12% | 4% | 0% |
| Dec | 18% | 23% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 35% | 12% | 8% | 4% |

Weather Chances — northeast (ภาคตะวันออกเฉียงเหนือ; dataset regions: ภาคตะวันออกเฉียงเหนือ):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 22% | 19% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 30% | 9% | 11% | 9% |
| Feb | 22% | 32% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 15% | 9% | 11% | 11% |
| Mar | 22% | 13% | 0% | 7% | 2% | 1% | 0% | 1% | 38% | 0% | 0% | 9% | 7% |
| Apr | 22% | 16% | 3% | 11% | 3% | 2% | 0% | 2% | 38% | 0% | 0% | 3% | 0% |
| May | 26% | 19% | 3% | 11% | 3% | 2% | 0% | 1% | 32% | 0% | 0% | 3% | 0% |
| Jun | 17% | 32% | 16% | 13% | 18% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 17% | 32% | 16% | 13% | 18% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 17% | 32% | 16% | 13% | 18% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 16% | 23% | 18% | 13% | 22% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 16% | 27% | 18% | 13% | 18% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 22% | 33% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 20% | 9% | 9% | 3% |
| Dec | 22% | 23% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 30% | 9% | 9% | 7% |

Weather Chances — east (ภาคตะวันออก; dataset regions: ภาคตะวันออก):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 22% | 55% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 10% | 4% | 5% | 4% |
| Feb | 22% | 55% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 10% | 4% | 5% | 4% |
| Mar | 25% | 28% | 0% | 7% | 2% | 1% | 0% | 1% | 30% | 0% | 0% | 4% | 2% |
| Apr | 26% | 21% | 3% | 11% | 3% | 2% | 0% | 1% | 30% | 0% | 0% | 3% | 0% |
| May | 26% | 21% | 3% | 11% | 3% | 2% | 0% | 1% | 30% | 0% | 0% | 3% | 0% |
| Jun | 17% | 19% | 20% | 13% | 27% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 17% | 19% | 20% | 13% | 27% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 17% | 19% | 20% | 13% | 27% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 16% | 16% | 18% | 13% | 29% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 16% | 20% | 18% | 13% | 25% | 7% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 22% | 58% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 8% | 4% | 4% | 0% |
| Dec | 22% | 55% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 10% | 4% | 5% | 4% |

Weather Chances — west (ภาคตะวันตก; dataset regions: ภาคตะวันตก):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 22% | 33% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 22% | 9% | 7% | 7% |
| Feb | 22% | 33% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 22% | 9% | 7% | 7% |
| Mar | 25% | 24% | 0% | 7% | 2% | 1% | 0% | 1% | 30% | 0% | 0% | 7% | 3% |
| Apr | 26% | 22% | 3% | 10% | 3% | 2% | 0% | 1% | 30% | 0% | 0% | 3% | 0% |
| May | 26% | 22% | 3% | 10% | 3% | 2% | 0% | 1% | 30% | 0% | 0% | 3% | 0% |
| Jun | 17% | 27% | 17% | 13% | 22% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 17% | 27% | 17% | 13% | 22% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 17% | 27% | 17% | 13% | 22% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 16% | 25% | 17% | 13% | 22% | 7% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 16% | 25% | 17% | 13% | 22% | 7% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 22% | 37% | 4% | 0% | 0% | 0% | 0% | 0% | 0% | 15% | 9% | 9% | 4% |
| Dec | 22% | 33% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 22% | 9% | 7% | 7% |

Weather Chances — south_gulf (ภาคใต้ฝั่งอ่าวไทย; dataset regions: ภาคใต้):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 8% | 35% | 16% | 9% | 25% | 6% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Feb | 28% | 36% | 7% | 6% | 3% | 0% | 0% | 0% | 20% | 0% | 0% | 0% | 0% |
| Mar | 28% | 36% | 7% | 6% | 3% | 0% | 0% | 0% | 20% | 0% | 0% | 0% | 0% |
| Apr | 28% | 36% | 7% | 6% | 3% | 0% | 0% | 0% | 20% | 0% | 0% | 0% | 0% |
| May | 20% | 38% | 15% | 11% | 12% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Jun | 20% | 38% | 15% | 11% | 12% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Jul | 20% | 38% | 15% | 11% | 12% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Aug | 20% | 38% | 15% | 11% | 12% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Sep | 20% | 38% | 15% | 11% | 12% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Oct | 8% | 35% | 16% | 9% | 25% | 6% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 8% | 35% | 16% | 9% | 25% | 6% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |
| Dec | 8% | 35% | 16% | 9% | 25% | 6% | 1% | 0% | 0% | 0% | 0% | 0% | 0% |

Weather Chances — south_andaman (ภาคใต้ฝั่งอันดามัน; provinces: ภูเก็ต, กระบี่, พังงา, ระนอง, ตรัง, สตูล):

| Month | sunny | normal | drizzle | thunderstorm | heavy_rain | storm | typhoon | hail | hot | cold | fog | dust | smog |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Jan | 32% | 35% | 6% | 6% | 3% | 0% | 0% | 0% | 18% | 0% | 0% | 0% | 0% |
| Feb | 32% | 35% | 6% | 6% | 3% | 0% | 0% | 0% | 18% | 0% | 0% | 0% | 0% |
| Mar | 32% | 35% | 6% | 6% | 3% | 0% | 0% | 0% | 18% | 0% | 0% | 0% | 0% |
| Apr | 32% | 35% | 6% | 6% | 3% | 0% | 0% | 0% | 18% | 0% | 0% | 0% | 0% |
| May | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jun | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Jul | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Aug | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Sep | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Oct | 8% | 29% | 18% | 11% | 28% | 6% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Nov | 18% | 35% | 16% | 12% | 15% | 2% | 0% | 0% | 2% | 0% | 0% | 0% | 0% |
| Dec | 32% | 35% | 6% | 6% | 3% | 0% | 0% | 0% | 18% | 0% | 0% | 0% | 0% |

One weather is drawn per day and province from the game seed and the day. The player sees today's weather at 05:00 and not tomorrow's.

---

# 11. Advertising / Marketing V1 — CHG-031

All offers below are owner-approved Balance Trial values. Multiple compatible channels may run at the same time.

| Offer ID | Type | Cost | Effect | Duration |
|---|---|---:|---|---|
| flyer_distribution | Advertising | 500 THB/day | D01 A +10%: 10,000 → 11,000 | While active |
| social_media_ads | Advertising | 2,000 THB/day | Digital Audience +30% of Market Area Traffic; Purchase Intent ×1.20 for that audience before D01 competitor allocation | While active |
| influencer_review | Advertising campaign | 30,000 THB once | Effective Reputation +20 | 30 days |
| menu_promotion | Marketing Strategy | 50 THB/day | ProductPreference +2 for the selected menu | While active |
| store_wide_discount | Marketing Strategy | No separate service fee | Choose 5%, 10%, 15% or 20%; applies to every menu for base customers | While active |
| membership_program | Marketing Strategy | 500 THB/day | Incremental customers +20% of Base Store Demand within approved market/share cap; discount 20% only for the incremental group | While active |
| delivery_service | Sales channel | No fixed fee specified | Delivery Audience = 30% of Market Area Traffic; family Segment Purchase Propensity +10 percentage points; platform fee 30% of Delivery gross sales | While active |

Implementation boundaries:

- Flyer affects A only; Social Media Ads affects its separate Digital Audience and Purchase Intent; Influencer affects Effective Reputation only.
- Do not add Social Ads or Influencer to A.
- Menu Promotion changes ProductPreference, not total Potential Market Demand.
- Store-wide Discount applies to all menus and base customers. Membership discount applies only to incremental Membership customers; discounts do not stack.
- Delivery uses the same menu prices as in-store sales. Post the 30% platform fee against Delivery gross sales.
- No numeric MKT bonus for First Slice offers; retain Forecast effects only.
- Runtime (AUM2-CHG-091): values in `data/economy.json` (`marketing`, read by `src/config/marketing.ts`); behaviour and the owner's decisions are recorded in [file 02 §D](02_BUSINESS_MARKET_AND_WORLD.md#d-approved-advertising--marketing-design--owner-decisions-chg-031).
- Social Ads +20% Purchase Intent before D01 allocation; deduplicate separate Social Ads / Delivery audiences. Membership +20% from Base Store Demand, bounded by approved market/share caps. Combined-channel integer allocation and Runtime tests remain open. Combine Menu Promotion with Packaging Preference before the single normalization in [file 02](02_BUSINESS_MARKET_AND_WORLD.md#product-preference).


# 12. Basket Generation V1

# 13. Central Inventory Bag and Storage Equipment V1

**Central Inventory Bag**

| Setting | Value |
|---|---:|
| Starting capacity | 50 slots |
| Maximum capacity | 100 slots |
| First additional slot | 1,000 THB |
| Price increase per subsequent slot | +500 THB |

- One shared bag stores equipment, ingredients and Packaging / Consumable Resources.
- Each equipment item uses one slot regardless of size.
- Ingredient stacks combine only when both ingredientId and ingredientOptionId match; quantity is unlimited within that exact option stack. Different options/qualities use separate slots.
- Packaging / Consumable Resources stack by resource ID.
- Fresh lots in the Central Bag or otherwise outside compatible refrigeration at Closing 24:00 expire as Waste. Dry goods do not expire; retain actual lot quantities and costs. Equipment stored in the central bag does not accrue depreciation; depreciation resumes after installation at a branch.
- Expand the existing bag one slot at a time. NextSlotCost = 1,000 + 500 × PreviouslyPurchasedExtraSlots.

**Branch Warehouse / Storage Equipment**

- Separate Fresh and Dry warehouse storage.
- Storage capacity is kg-eq, not slot based. For capacity only, 1 kg = 1 L = 1 kg-eq; 1,000 g or ml = 1 kg-eq.
- Storage equipment model data defines compatible storage class, maximum capacity in kg-eq, and storage duration where applicable. The 5 refrigerator and 5 cabinet models are configured in §5.1.
- Fresh Ingredient stock uses Batch / FIFO and Shelf Life / Expiry Tracking. Dry Ingredients and Packaging / Consumable Resources use Dry batches / FIFO without expiry countdown or expiry waste.
- Packaging uses the Dry cabinet at 100 pieces = 1 kg-eq (Aum, 2026-11-29, AUM2-CHG-089). Capacity, transfers, Fresh expiry and Dry no-expiry run in the game since AUM2-CHG-089. Mixed goods share one kg-eq capacity per compatible installed storage item. Refrigerator transfer uses `NewDaysLeft = min(CurrentDaysLeft, TargetStorageDuration)` under the [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle).


# 13.0 Shop theme change — AUM2-CHG-084 / AUM2-CHG-178

Owner decision 2026-11-28 / 2026-12-09 (Aum): switching the shop theme in Decoration Mode costs `SHOP_THEME_CHANGE_COST_PER_SQM_THB` per m² (`src/config/shopThemes.ts`). Under `AUM2-CHG-178`, the six legacy painted themes are retired while 14 new themed asset packs are being produced; every shop starts on `original` (**ธีมต้นฉบับ**).

| Setting | Value |
|---|---:|
| Theme change cost | 200 THB per m² of the shop: 2,400 / 4,800 / 9,600 / 16,000 THB for 12 / 24 / 48 / 80 m² (AUM2-CHG-176; was 2,000 / 4,000 / 8,000 / 16,000 for 10 / 20 / 40 / 80 m²) |
| Starting theme | ธีมต้นฉบับ (`original`), free (AUM2-CHG-178; replaced `warm_thai`) |

- Paid from cash; refused when cash is below the cost. Choosing the theme already in use costs nothing and does nothing.
- Themes have no effect on sales or Reputation. The fee shows as **ค่าตกแต่งร้าน** under costs and expenses in that day's Daily Summary (Aum, 2026-11-29, AUM2-CHG-092).

# 13.1 Global Packaging Catalog — CHG-062

| Resource ID | Type | Tier | Name | THB/pack | THB/piece | Preference |
|---|---|---:|---|---:|---:|---:|
| `packaging_box_foam_t1` | box | 1 | กล่องโฟม | 50 | 0.50 | +0 |
| `packaging_box_clear_plastic_t2` | box | 2 | กล่องพลาสติกใส | 80 | 0.80 | +1 |
| `packaging_box_kraft_t3` | box | 3 | กล่องกระดาษคราฟต์ | 120 | 1.20 | +2 |
| `packaging_box_bagasse_t4` | box | 4 | กล่องชานอ้อยรักษ์โลก | 200 | 2.00 | +3 |
| `packaging_cup_thin_plastic_t1` | cup | 1 | แก้วพลาสติกบาง | 50 | 0.50 | +0 |
| `packaging_cup_rigid_plastic_t2` | cup | 2 | แก้วพลาสติกแข็ง | 80 | 0.80 | +1 |
| `packaging_cup_coated_paper_t3` | cup | 3 | แก้วกระดาษเคลือบ | 120 | 1.20 | +2 |
| `packaging_cup_pla_t4` | cup | 4 | แก้วรักษ์โลก PLA | 200 | 2.00 | +3 |
| `packaging_bag_thin_plastic_t1` | bag | 1 | ถุงพลาสติกบาง | 30 | 0.30 | +0 |
| `packaging_bag_thick_plastic_t2` | bag | 2 | ถุงพลาสติกหนา | 50 | 0.50 | +1 |
| `packaging_bag_kraft_paper_t3` | bag | 3 | ถุงกระดาษคราฟต์ | 100 | 1.00 | +2 |
| `packaging_bag_art_print_t4` | bag | 4 | ถุงกระดาษอาร์ตพิมพ์ลาย | 180 | 1.80 | +3 |

Every option is a Dry Packaging Resource (not Ingredient), pack = 100 pieces = 500 g, piece = 5 g for capacity only. No expiry or food-quality points. Each Product Unit requires one independently selected Box (pork/meal) or ordinary Cup (all drinks including Bingsu) plus one Bag. Insufficient either resource blocks production. Actual FIFO lot usage affects Stock, COGS/Waste and Save; do not deduct cash again at consumption. Sum both Packaging tier bonuses (maximum +6), then add the Menu Promotion bonus to BaseProductPreference as specified in [file 02](02_BUSINESS_MARKET_AND_WORLD.md#product-preference). Normalize all menus once when allocating existing Potential Market Demand. No separate dine-in dishes in First Slice.

# 14. Ingredient Purchase Options V1

**AUM2-CHG-045** ยืนยันบัญชีตัวเลือกซื้อเนื้อสัตว์ 40 รายการ. สำหรับร้านหมูปิ้ง ตัวเลือกข้าวเหนียว เครื่องหมัก นมสด และพริกไทยดำ รวมถึงหน่วยซื้อ BasePrice ดาว Impact และปริมาณสูตร ได้รับการบันทึกตาม CHG-046 / CHG-048 ในหัวข้อนี้แล้ว. Global Ingredient Catalog มี 77 Options จาก 73 รายการของ CHG-062 และ 4 Topping Options ใน §20; Recipe Option Compatibility ของ 24 Products ใช้ [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1). ใช้ [สูตรคะแนนในไฟล์ 08](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน) และ [ราคาตลาดค้าส่ง §9.1](#91-wholesale-market-pricing--chg-037) สำหรับเรื่องที่เกี่ยวข้อง

### บัญชีเนื้อสัตว์ที่ยืนยันแล้ว

ใช้หน่วยซื้อกิโลกรัมทุกแถว ราคาในคอลัมน์ `BasePrice` คือราคากลางของตัวเลือกในเกม และใช้เป็นฐานคะแนนเนื้อ ค่าต่อ 100 กรัมที่แสดงเป็นผลคำนวณเพื่อเทียบไอเทม สูตรอาหารคำนวณจากปริมาณที่ใช้จริง ระยะเก็บใช้ข้อมูลอุปกรณ์ตาม §13

เนื้อวัว 23 รายการรวมวากิวญี่ปุ่น 10 รายการ เนื้อหมู 6 รายการ เนื้อสัตว์ปีก 6 รายการ และเนื้อแกะ 5 รายการ ใช้ชื่อของตัวเลือกซื้อจริงโดยตรง และใช้ Compatibility Matrix ในไฟล์ 08 §28 ตรวจ Option ที่อนุญาตของแต่ละ Product

| หมวด | ingredientOptionId | ชื่อไทย | ชื่ออังกฤษ | คำอธิบาย | BasePrice (บาท/กก.) | ดาว | แต้ม / 100 กรัม | แท็กสำหรับสูตร |
|---|---|---|---|---|---:|:---:|---:|---|
| เนื้อวัว | `beef_ribeye_th` | เนื้อริบอายไทย | Thai Ribeye | เนื้อช่วงซี่โครงด้านหลัง ไขมันแทรกและมีตาไขมันกลางชิ้น ย่างแล้วฉ่ำ | 495 | ★★ | 25 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_ribeye_au` | เนื้อริบอายออสเตรเลีย | Australian Ribeye | เนื้อช่วงซี่โครงด้านหลัง ไขมันแทรกและมีตาไขมันกลางชิ้น ย่างแล้วฉ่ำ | 950 | ★★ | 48 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_striploin_th` | เนื้อสันนอก | Striploin | เนื้อสันหลังช่วงเอว มีขอบมันด้านหนึ่ง เนื้อแน่นและยังนุ่ม | 340 | ★★ | 17 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_brisket_th` | เสือร้องไห้ | Brisket | เนื้ออกส่วนล่าง มีชั้นไขมันและพังผืด เหมาะย่างหรือตุ๋น | 245 | ★ | 10 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_tenderloin_th` | เนื้อสันใน | Tenderloin | กล้ามเนื้อด้านในใต้แนวสันหลัง เนื้อนุ่มละเอียดและไขมันน้อย | 465 | ★★ | 24 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_tbone_th` | เนื้อทีโบนไทย | Thai T-Bone | สันนอกและสันในอยู่คนละด้านของกระดูกรูปตัว T ฝั่งสันในขนาดกลาง | 420 | ★★ | 21 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_tbone_au` | เนื้อทีโบนออสเตรเลีย | Australian T-Bone | สันนอกและสันในอยู่คนละด้านของกระดูกรูปตัว T ฝั่งสันในขนาดกลาง | 895 | ★★ | 45 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_chuck_th` | เนื้อสันคอ | Chuck Roll | เนื้อช่วงคอถึงหัวไหล่ ไขมันและเอ็นแทรก เนื้อแน่นสู้ฟัน | 245 | ★ | 10 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_short_ribs` | ซี่โครงวัว | Beef Short Ribs | ซี่โครงส่วนล่างติดกระดูก มีไขมันแทรก รสเนื้อเข้ม เหมาะย่างหรือตุ๋น | 315 | ★ | 13 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_ground` | เนื้อบด | Ground Beef | เนื้อวัวบดผสมมัน เนื้อฉ่ำและอยู่ตัวเมื่อขึ้นรูป | 235 | ★ | 10 | เนื้อวัว, บด, เลาะกระดูก |
| เนื้อวัว | `beef_liver` | ตับวัว | Beef Liver | เครื่องใน เนื้อเนียนแน่น มีกลิ่นและรสเฉพาะตัว | 120 | ★ | 5 | เนื้อวัว, เครื่องใน |
| เนื้อวัว | `beef_tongue` | ลิ้นวัว | Beef Tongue | ส่วนลิ้น โคนลิ้นนุ่มกว่า ช่วงปลายเนื้อแน่นและเด้ง | 315 | ★ | 13 | เนื้อวัว, เครื่องใน |
| เนื้อวัว | `beef_oxtail` | หางวัวหั่นท่อน | Oxtail | หางวัวตัดขวางติดกระดูก มีเนื้อและเนื้อเยื่อเกี่ยวพัน เหมาะเคี่ยวซุป | 475 | ★ | 19 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_brisket_wagyu_jp` | เสือร้องไห้วากิวญี่ปุ่น | Japanese Wagyu Brisket | เนื้ออกส่วนล่าง ไขมันแทรกและมีชั้นมันชัด รสเข้มเมื่อย่างหรือตุ๋น | 1650 | ★★★ | 99 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_picanha_wagyu_jp` | พิคานย่าวากิวญี่ปุ่น | Japanese Wagyu Picanha | เนื้อสะโพกส่วนบนทรงสามเหลี่ยม มีชั้นไขมันคลุมหน้า เหมาะย่าง | 2480 | ★★★ | 149 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_striploin_wagyu_jp` | เนื้อสันนอกวากิวญี่ปุ่น | Japanese Wagyu Striploin | เนื้อสันหลังช่วงเอว มีลายไขมันแทรกสม่ำเสมอ เนื้อแน่นนุ่ม | 3190 | ★★★ | 192 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_tbone_wagyu_jp` | เนื้อทีโบนวากิวญี่ปุ่น | Japanese Wagyu T-Bone | สันนอกและสันในวากิวติดกระดูกรูปตัว T ได้เนื้อสองสัมผัสในชิ้นเดียว | 2690 | ★★★ | 162 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_ribeye_wagyu_jp` | เนื้อริบอายวากิวญี่ปุ่น | Japanese Wagyu Ribeye | เนื้อช่วงซี่โครงด้านหลัง ไขมันแทรกละเอียด นุ่มและฉ่ำ | 3290 | ★★★ | 198 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_tomahawk_wagyu_jp` | เนื้อโทมาฮอว์กวากิวญี่ปุ่น | Japanese Wagyu Tomahawk | ริบอายวากิวติดกระดูกซี่โครงยาว รูปทรงคล้ายขวาน | 2790 | ★★★ | 168 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_porterhouse_wagyu_jp` | เนื้อพอร์เตอร์เฮาส์วากิวญี่ปุ่น | Japanese Wagyu Porterhouse | สันนอกและสันในวากิวติดกระดูกตัว T ฝั่งสันในใหญ่กว่าทีโบน | 2790 | ★★★ | 168 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_chuck_wagyu_jp` | เนื้อสันคอวากิวญี่ปุ่น | Japanese Wagyu Chuck Roll | เนื้อแนวคอถึงหัวไหล่ มีไขมันแทรกและเอ็นบางส่วน | 1990 | ★★★ | 120 | เนื้อวัว, เลาะกระดูก |
| เนื้อวัว | `beef_oxtail_wagyu_jp` | หางวัววากิวญี่ปุ่นหั่นท่อน | Japanese Wagyu Oxtail | หางวากิวตัดขวางติดกระดูก มีไขมันและเนื้อเยื่อเกี่ยวพัน เหมาะเคี่ยว | 1290 | ★★★ | 78 | เนื้อวัว, ติดกระดูก |
| เนื้อวัว | `beef_shank_wagyu_jp` | เนื้อน่องวากิวญี่ปุ่น (น่องลาย) | Japanese Wagyu Beef Shank | เนื้อขาส่วนล่าง มีเอ็นแก้วและไขมันแทรก ตุ๋นแล้วนุ่มเด้ง | 1690 | ★★★ | 102 | เนื้อวัว, เลาะกระดูก |
| เนื้อหมู | `pork_ground` | หมูบด | Ground Pork | เนื้อหมูบดผสมมัน เหมาะกับไข่เจียวหมูสับหรือผัดกะเพรา | 115 | ★ | 5 | หมู, บด, เลาะกระดูก |
| เนื้อหมู | `pork_belly` | หมูสามชั้น | Pork Belly | ส่วนท้อง มีชั้นหนัง มัน และเนื้อแดงสลับกัน ย่างแล้วฉ่ำ | 155 | ★ | 7 | หมู, เลาะกระดูก |
| เนื้อหมู | `pork_tenderloin` | สันในหมู | Pork Tenderloin | กล้ามเนื้อด้านในแนวสันหลัง เนื้อนุ่มละเอียดและไขมันต่ำ | 150 | ★ | 6 | หมู, เลาะกระดูก |
| เนื้อหมู | `pork_shank` | ขาหมูหั่นแว่น | Sliced Pork Shank | ขาส่วนล่างหั่นขวางติดหนังและกระดูก เหมาะเคี่ยวหรือตุ๋น | 105 | ★ | 5 | หมู, ติดกระดูก |
| เนื้อหมู | `pork_shoulder` | หัวไหล่หมู | Pork Shoulder | เนื้อช่วงหัวไหล่ติดขาหน้า เนื้อแน่นมีมันแทรก เหมาะหั่นย่างหรืออบ | 135 | ★ | 6 | หมู, เลาะกระดูก |
| เนื้อหมู | `pork_rib_roast` | สันนอกหมูติดกระดูก | Bone-In Pork Rib Roast | สันนอกชิ้นหนาติดซี่โครง เหมาะอบทั้งก้อนแล้วหั่นตามซี่ | 185 | ★★ | 10 | หมู, ติดกระดูก |
| เนื้อสัตว์ปีก | `chicken_ground` | ไก่บด | Ground Chicken | เนื้อไก่บดจากอกหรือสะโพก เนื้อละเอียดและทำให้สุกได้ทั่วเร็ว | 85 | ★ | 4 | ไก่, บด, เลาะกระดูก |
| เนื้อสัตว์ปีก | `turkey_ground` | ไก่งวงบด | Ground Turkey | เนื้อไก่งวงบด ไขมันต่ำและเนื้อค่อนข้างแห้งเมื่อสุก | 445 | ★★ | 23 | ไก่งวง, บด, เลาะกระดูก |
| เนื้อสัตว์ปีก | `chicken_breast` | อกไก่ | Chicken Breasts | เนื้อหน้าอกเลาะกระดูก เนื้อแน่นและไขมันต่ำ เหมาะหั่นผัด | 95 | ★ | 4 | ไก่, เลาะกระดูก |
| เนื้อสัตว์ปีก | `chicken_leg_quarter` | น่องติดสะโพกไก่ | Chicken Leg Quarters | เนื้อขาไก่ส่วนบนและส่วนล่างติดกันทั้งกระดูก เนื้อนุ่มฉ่ำ | 92 | ★ | 4 | ไก่, ติดกระดูก |
| เนื้อสัตว์ปีก | `chicken_whole` | ไก่ทั้งตัว | Whole Chicken | ไก่ทั้งตัวติดกระดูก มีทั้งส่วนอก ปีก สะโพก และน่อง เหมาะต้มหรืออบ | 78 | ★ | 4 | ไก่, ทั้งตัว, ติดกระดูก |
| เนื้อสัตว์ปีก | `chicken_tenderloin` | สันในไก่ | Chicken Tenderloins | กล้ามเนื้อชิ้นเล็กด้านในอกไก่ เนื้อนุ่มและสุกเร็ว | 105 | ★ | 5 | ไก่, เลาะกระดูก |
| เนื้อแกะ | `lamb_rack` | ซี่โครงแกะ | Lamb Rack | ซี่โครงแกะตัดแต่งติดกระดูก เนื้อนุ่ม เหมาะย่างหรืออบทั้งแผง | 1120 | ★★ | 56 | เนื้อแกะ, ติดกระดูก |
| เนื้อแกะ | `lamb_tenderloin` | เนื้อสันในแกะ | Lamb Tenderloin | กล้ามเนื้อด้านในใต้แนวสันหลัง ชิ้นเล็กและเนื้อนุ่มละเอียด | 1250 | ★★ | 63 | เนื้อแกะ, เลาะกระดูก |
| เนื้อแกะ | `lamb_neck` | เนื้อคอแกะ | Lamb Neck | ส่วนคอติดกระดูก มีไขมันและเอ็นแทรก เหมาะตุ๋นหรือทำแกง | 720 | ★★ | 36 | เนื้อแกะ, ติดกระดูก |
| เนื้อแกะ | `lamb_ground` | เนื้อแกะบด | Ground Lamb | เนื้อแกะหลายส่วนบดผสม มีกลิ่นและรสเฉพาะตัวชัด | 465 | ★★ | 24 | เนื้อแกะ, บด, เลาะกระดูก |
| เนื้อแกะ | `lamb_shank` | น่องแกะ | Lamb Shank | ขาส่วนล่างติดกระดูก เนื้อแน่นและมีเอ็น เคี่ยวแล้วเปื่อยนุ่ม | 495 | ★★ | 25 | เนื้อแกะ, ติดกระดูก |

### ตัวเลือกวัตถุดิบที่กำหนดชื่อสำหรับเมนูหมูปิ้ง — CHG-046

ตารางนี้เป็นชื่อ Option ที่อนุมัติใน CHG-046; ค่าซื้อปัจจุบันอยู่ใน CHG-048 ด้านล่าง. Stable Option IDs จาก Catalog ต้นฉบับ (DR-11): `sticky_rice_plain`, `sticky_rice_black`, `sticky_rice_butterfly_pea`, `marinade_basic`, `marinade_special`, `fresh_milk`, `black_pepper_basic` ตามลำดับของชื่อในตาราง. ไม่สร้าง ID ใหม่.

| Ingredient ID | Ingredient | ชื่อตัวเลือกที่ยืนยัน | หน่วยซื้อ |
|---|---|---|---|
| `sticky_rice` | ข้าวเหนียว | ข้าวเหนียว / ข้าวเหนียวดำ / ข้าวเหนียวเขี้ยวงู / ข้าวเหนียวอัญชัน / ข้าวเหนียวดำลืมผัว (ชุดเดียวทุกร้าน, AUM2-CHG-157) | kg |
| `pork_marinade` | เครื่องหมัก | เครื่องหมัก / เครื่องหมักสูตรพิเศษ | kg |
| `milk_base` | นมสด | นมสด / นมสดเต็มมันเนย / นมสดออร์แกนิก (AUM2-CHG-157) | L |
| `black_pepper` | พริกไทยดำ | พริกไทยดำ | kg |

- ข้าวเหนียวทั้งสามชื่อเป็น Ingredient Options ภายใต้ `sticky_rice`; ผู้เล่นเลือกแยกกันใน Recipe ของแต่ละเมนู
- เครื่องหมักทั้งสองชื่อเป็น Ingredient Options ภายใต้ `pork_marinade`; เครื่องหมักเป็นวัตถุดิบกลาง ใช้หมักเนื้อสัตว์ชนิดใดก็ได้ ไม่จำกัดเฉพาะเนื้อหมู และคง Ingredient ID เดิมไว้
- นมสดใช้ Ingredient ID `milk_base` ที่มีอยู่แล้ว
- เพิ่ม `black_pepper` เป็น Ingredient ใหม่ใน Global Ingredient Catalog โดยใช้ชื่อ “พริกไทยดำ” ไม่ใช้ชื่อ “พริกไทยดำบด”
- **สถานะหลัง CHG-048:** หน่วยซื้อและ Balance ของตัวเลือกทั้งเจ็ดรายการสำหรับร้านหมูปิ้งบันทึกไว้ในหัวข้อ Balance ด้านล่างแล้ว. Fresh Storage Duration ขึ้นกับ Storage Equipment เท่านั้น; ไม่มี shelfLife ราย Option; CHG-062 defines Packaging prices in §13.1 and preserves the 24 Product IDs; SetPrice is player-entered.

### คำอธิบายสินค้าในตลาดค้าส่ง — AUM2-CHG-086

ข้อความในกล่องคำอธิบายของหน้ารายละเอียดสินค้า (file 04 Wholesale Market Screen). หมูสามชั้นและสันในหมูใช้คำอธิบายจาก Catalog ด้านบน. ข้าวเหนียวบอกแค่ว่าเป็นข้าวเหนียวชนิดไหน ไม่บอกวิธีนึ่ง และคำอธิบายไม่ผูกกับเมนูใดเมนูหนึ่ง เพราะวัตถุดิบอาจใช้ได้หลายเมนู (Aum อนุมัติ 2026-11-29). แก้ว 4 แบบใน §13.1 ยังไม่มีคำอธิบายเพราะยังไม่มีในเกม.

| Option ID | ชื่อ | คำอธิบาย |
|---|---|---|
| `pork_belly` | หมูสามชั้น | ส่วนท้อง มีชั้นหนัง มัน และเนื้อแดงสลับกัน ย่างแล้วฉ่ำ |
| `pork_tenderloin` | สันในหมู | กล้ามเนื้อด้านในแนวสันหลัง เนื้อนุ่มละเอียดและไขมันต่ำ |
| `sticky_rice_plain` | ข้าวเหนียว | ข้าวเหนียวขาว เมล็ดสีขาวขุ่น เนื้อนุ่มหนึบ รสกลางๆ เข้ากับอาหารได้หลากหลาย |
| `sticky_rice_black` | ข้าวเหนียวดำ | ข้าวเหนียวเมล็ดสีม่วงดำ หอมกลิ่นข้าว เคี้ยวหนึบกว่าข้าวเหนียวขาว |
| `sticky_rice_butterfly_pea` | ข้าวเหนียวอัญชัน | ข้าวเหนียวสีฟ้าจากดอกอัญชัน กลิ่นหอมอ่อนๆ สีสวยสะดุดตา |
| `marinade_basic` | เครื่องหมัก | ซอสหมักสูตรพื้นฐาน รสหวานเค็มกลมกล่อม ใช้หมักเนื้อสัตว์ได้ทุกชนิด |
| `marinade_special` | เครื่องหมักสูตรพิเศษ | ซอสหมักสูตรเข้มข้น หอมเครื่องเทศ ให้รสชาติลึกขึ้น ใช้หมักเนื้อสัตว์ได้ทุกชนิด |
| `fresh_milk` | นมสด | นมวัวสด รสหวานมัน กลิ่นหอมนม |
| `black_pepper_basic` | พริกไทยดำ | เมล็ดพริกไทยดำ กลิ่นหอมฉุน รสเผ็ดร้อน ช่วยชูรสอาหาร |
| `packaging_box_foam_t1` | กล่องโฟม | กล่องโฟมฝาปิด น้ำหนักเบา เก็บความร้อนได้ดี |
| `packaging_box_clear_plastic_t2` | กล่องพลาสติกใส | กล่องพลาสติกใสฝาล็อก มองเห็นอาหารข้างใน ดูสะอาดน่ากิน |
| `packaging_box_kraft_t3` | กล่องกระดาษคราฟต์ | กล่องกระดาษสีน้ำตาลธรรมชาติ แข็งแรง ดูเรียบร้อยมีสไตล์ |
| `packaging_box_bagasse_t4` | กล่องชานอ้อยรักษ์โลก | กล่องจากชานอ้อย ย่อยสลายได้ตามธรรมชาติ เป็นมิตรกับสิ่งแวดล้อม |
| `packaging_bag_thin_plastic_t1` | ถุงพลาสติกบาง | ถุงหูหิ้วพลาสติกทั่วไป |
| `packaging_bag_thick_plastic_t2` | ถุงพลาสติกหนา | ถุงหิ้วพลาสติกเนื้อหนา รับน้ำหนักได้มาก ไม่ขาดง่าย |
| `packaging_bag_kraft_paper_t3` | ถุงกระดาษคราฟต์ | ถุงกระดาษสีน้ำตาลมีหูหิ้ว ดูเป็นธรรมชาติและเรียบร้อย |
| `packaging_bag_art_print_t4` | ถุงกระดาษอาร์ตพิมพ์ลาย | ถุงกระดาษอาร์ตพิมพ์ลายสวย ดูพรีเมียม |
| `sao_hai_rice` | ข้าวเสาไห้ | ข้าวสารเสาไห้ เมล็ดเรียวยาว หุงแล้วนุ่มร่วน หอมอ่อนๆ |
| `jasmine_rice_plain` | ข้าวหอมมะลิ | ข้าวหอมมะลิเมล็ดขาวใส หุงสุกนุ่ม หอมกลิ่นใบเตยอ่อนๆ |
| `riceberry_rice` | ข้าวไรซ์เบอร์รี | ข้าวสีม่วงเข้ม หุงสุกเหนียวนุ่ม หอมกลิ่นข้าวกล้อง |
| `holy_basil_fresh` | ใบกะเพรา | ใบกะเพราสด กลิ่นหอมฉุน รสเผ็ดร้อนเล็กน้อย ใช้ผัดแล้วหอมทั้งจาน |
| `chili_fresh` | พริก | พริกสดสีแดงและเขียว รสเผ็ดจัด ใช้ตำหรือซอยใส่ผัด |
| `garlic_fresh` | กระเทียม | กระเทียมหัวแน่น กลิ่นหอมฉุน เจียวหรือโขลกใส่ผัดได้ |
| `cooking_oil_basic` | น้ำมันปรุงอาหาร | น้ำมันพืชใส กลิ่นไม่แรง ใช้ผัดและทอดได้ทุกเมนู |
| `cooking_seasoning_basic` | ซอสอเนกประสงค์ (เดิม เครื่องปรุงรวม, เปลี่ยนชื่อ AUM2-CHG-156) | ซอสปรุงรสรวมสำหรับผัด รสเค็มหวานกลมกล่อม ใช้ปรุงได้เลยโดยไม่ต้องผสมเอง |
| `chicken_egg` | ไข่ไก่ | ไข่ไก่สด เปลือกสะอาด ใช้ทอดเป็นไข่เจียวหรือไข่ดาว ขายเป็นถาด 30 ฟอง |
| `banana_fresh` | กล้วย | กล้วยสุกเหลือง เนื้อนุ่มหวาน กลิ่นหอม ปั่นแล้วเนียนข้น |
| `mango_fresh` | มะม่วง | มะม่วงสุกสีเหลืองทอง เนื้อหวานหอม ปั่นแล้วเนียนสีสวย |
| `watermelon_fresh` | แตงโม | แตงโมเนื้อแดงฉ่ำน้ำ หวานสดชื่น ปั่นแล้วดับร้อน |
| `pineapple_fresh` | สับปะรด | สับปะรดเนื้อเหลือง รสหวานอมเปรี้ยว กลิ่นหอมสดชื่น |
| `strawberry_fresh` | สตรอว์เบอร์รี | สตรอว์เบอร์รีสีแดงสด รสหวานอมเปรี้ยว หอมกลิ่นผลไม้ |
| `orange_fresh` | ส้ม | ส้มเนื้อฉ่ำน้ำ รสหวานอมเปรี้ยว หอมกลิ่นเปลือกส้ม |
| `dragonfruit_fresh` | แก้วมังกร | แก้วมังกรเนื้อสีชมพูเข้ม เมล็ดดำเล็กๆ รสหวานอ่อน สีสวยสะดุดตา |
| `avocado_fresh` | อะโวคาโด | อะโวคาโดสุก เนื้อเนียนมัน รสกลมกล่อม ปั่นแล้วข้นละมุน |
| `coconut_fresh` | มะพร้าว | เนื้อมะพร้าวอ่อนนุ่ม รสหวานมัน หอมกลิ่นมะพร้าว |
| `kiwi_fresh` | กีวี | กีวีเนื้อสีเขียว เมล็ดดำเล็กๆ รสเปรี้ยวหวาน หอมสดชื่น |
| `syrup_basic` | น้ำเชื่อม | น้ำเชื่อมใส รสหวานสะอาด ละลายง่ายในเครื่องดื่มเย็น |
| `ice_basic` | น้ำแข็ง | น้ำแข็งก้อนเล็ก สะอาด ใช้ปั่นให้เครื่องดื่มเย็นชื่นใจ |
| `cream_cheese_basic` | ครีมชีส | ครีมชีสเนื้อเนียนนุ่ม รสนวลเปรี้ยวนิดๆ ตักโปะหน้าเครื่องดื่มให้หอมมัน |
| `whipping_cream_basic` | วิปครีม | ครีมสดตีฟู รสหวานมัน เบาและนุ่ม ปาดบนหน้าเครื่องดื่มได้สวย |
| `cocoa_powder_basic` | โกโก้ผง | ผงโกโก้สีน้ำตาลเข้ม หอมกลิ่นช็อกโกแลต โรยหน้าเพิ่มรสขมหวาน |
| `wafer_basic` | เวเฟอร์ | เวเฟอร์แท่งกรอบสอดไส้ครีม รสหวานมัน ใช้ปักหรือหักโรยหน้า |
| `pearl_ready_to_use_basic` | ไข่มุกพร้อมใช้ | ไข่มุกเม็ดกลมสุกแล้ว หนึบนุ่ม รสหวานอ่อน ตักใส่ได้ทันที |
| `fruit_jelly_basic` | เยลลี่ผลไม้พร้อมใช้ | เยลลี่ผลไม้หลากสีหั่นเต๋าเล็ก เคี้ยวหนึบ รสหวานอมเปรี้ยว พร้อมใช้ทันที |
| `packaging_cup_thin_plastic_t1` | แก้วพลาสติกบาง | แก้วพลาสติกใสทั่วไป น้ำหนักเบา |
| `packaging_cup_rigid_plastic_t2` | แก้วพลาสติกแข็ง | แก้วพลาสติกใสเนื้อหนา แข็งแรง ไม่บุบง่าย |
| `packaging_cup_coated_paper_t3` | แก้วกระดาษเคลือบ | แก้วกระดาษเคลือบกันน้ำซึม ดูเป็นธรรมชาติและเรียบร้อย |
| `packaging_cup_pla_t4` | แก้วรักษ์โลก PLA | แก้วใสจากพืช ย่อยสลายได้ เป็นมิตรกับสิ่งแวดล้อม ดูพรีเมียม |

รายการตั้งแต่ `sao_hai_rice` ลงไปเพิ่มโดย AUM2-CHG-121 (Aum, 2026-12-01: "คำอธิบายสินค้าและคำอธิบายวัตถุดิบต่างๆก็ลองใส่ลงไปเลยตามแนวทางที่เคยทำมาแล้ว") เขียนในสไตล์เดียวกับรายการด้านบน; รอ Aum ตรวจถ้อยคำ

### Balance ร้านหมูปิ้งที่เลือกใช้ — AUM2-CHG-048

ค่าที่เจ้าของเลือกใช้เป็น Balance สำหรับร้านหมูปิ้ง:

| วัตถุดิบ | BasePrice | หน่วยซื้อ | ดาว | Star Multiplier | Impact | ปริมาณต่อชุด |
|---|---:|---|:---:|---:|---:|---:|
| หมูสามชั้น | 155 | บาท/kg | ★ | 0.40 | 1× | 80 g |
| สันในหมู | 150 | บาท/kg | ★ | 0.40 | 1× | 80 g |
| หัวไหล่หมู | 135 | บาท/kg | ★ | 0.40 | 1× | catalog option only |
| ข้าวเหนียว | 20 | บาท/kg | ★ | 0.40 | 1× | 100 g |
| ข้าวเหนียวดำ | 35 | บาท/kg | ★★ | 0.50 | 1× | 100 g |
| ข้าวเหนียวเขี้ยวงู | 55 | บาท/kg | ★★ | 0.50 | 1× | 100 g |
| ข้าวเหนียวอัญชัน | 60 | บาท/kg | ★★★ | 0.60 | 1× | 100 g |
| ข้าวเหนียวดำลืมผัว | 68 | บาท/kg | ★★★ | 0.60 | 1× | 100 g |
| เครื่องหมัก | 40 | บาท/kg | ★ | 0.40 | 5× | 15 g |
| เครื่องหมักสูตรพิเศษ | 80 | บาท/kg | ★★ | 0.50 | 5× | 15 g |
| นมสด | 35 | บาท/L | ★ | 0.40 | 5× | 15 ml |
| พริกไทยดำ | 300 | บาท/kg | ★ | 0.40 | 5× | 2.5 g |

หน่วย: ของแข็งซื้อ kg ใช้ g; ของเหลวซื้อ L ใช้ ml. ไม่แปลง ml เป็น g.

**สูตรคะแนนทดลอง:**

```text
solidScore  = ceil(BasePricePerKg × usedGrams / 1000 × starMultiplier × impactMultiplier)
liquidScore = ceil(BasePricePerL  × usedMl    / 1000 × starMultiplier × impactMultiplier)
```

ปัดขึ้นแยกทีละวัตถุดิบก่อนรวมคะแนนและบวก FOOD. Impact ใช้คำนวณคะแนนเท่านั้น ไม่เปลี่ยน BasePrice, ต้นทุนซื้อ, ปริมาณสต็อก หรือการตัดสต็อก.

**คะแนนและต้นทุนต่อชุด:**

| วัตถุดิบ | ปริมาณ | คะแนน | ต้นทุน (บาท) |
|---|---:|---:|---:|
| หมูสามชั้น | 80 g | 5 | 12.40 |
| สันในหมู | 80 g | 5 | 12.00 |
| ข้าวเหนียว | 100 g | 1 | 2.00 |
| ข้าวเหนียวดำ | 100 g | 2 | 3.50 |
| ข้าวเหนียวเขี้ยวงู | 100 g | 3 | 5.50 |
| ข้าวเหนียวอัญชัน | 100 g | 4 | 6.00 |
| ข้าวเหนียวดำลืมผัว | 100 g | 5 | 6.80 |
| เครื่องหมัก | 15 g | 2 | 0.60 |
| เครื่องหมักสูตรพิเศษ | 15 g | 3 | 1.20 |
| นมสด | 15 ml | 2 | 0.525 |
| พริกไทยดำ | 2.5 g | 2 | 0.75 |

**ราคาอ้างอิงปัจจุบันตาม CHG-047:** 1–2 เริ่ม 20 บาท; 3–50 เพิ่ม 3 บาทต่อช่วง 2 คะแนน; 51–100 เพิ่ม 5 บาท; 101–200 เพิ่ม 10 บาท; 201 ขึ้นไปเพิ่ม 15 บาท. ค่า FOOD = 5 ใช้เป็นสมมติฐานในการคำนวณ 36 ชุดสูตร ไม่ใช่ค่าคงที่ของผู้ทำอาหารทุกคน.

**ผลคำนวณ 36 ชุดสูตร:**

| เมนู | คะแนนรวมต่ำสุด–สูงสุด | ต้นทุนต่ำสุด–สูงสุด (บาท) | ราคาอ้างอิงต่ำสุด–สูงสุด (บาท) |
|---|---:|---:|---:|
| หมูปิ้งต้นตำรับ | 13–17 | 14.60–19.60 | 38–44 |
| หมูปิ้งนมสด | 15–19 | 15.125–20.125 | 41–47 |
| หมูปิ้งพริกไทยดำ | 15–19 | 15.35–20.35 | 41–47 |

ต้นทุนวัตถุดิบใน 36 analytical fixtures ไม่รวม Global Packaging (Box + Bag), ค่าแรง, ค่าเช่า, พลังงาน และค่าใช้จ่ายร้าน. ราคาอ้างอิงไม่ใช่ราคาขายที่ผู้เล่นตั้งเอง.

**สถานะ:** CHG-048 รวมเข้า main ผ่าน PR #44 แล้ว; ชุด BasePrice, ดาว, Impact และปริมาณสูตรข้างต้นเป็น Balance ที่เจ้าของเลือกใช้สำหรับร้านหมูปิ้ง. Packaging data defined by CHG-062; GAP-02 runtime remains open; การเชื่อม Engine และทดสอบ Save/Load ยังเป็นงานค้าง.



# 15. Global Quality-Price Band V1

### Global Quality-Price Band — AUM2-CHG-047 (CURRENT)

CHG-047 รวมเข้า `main` ผ่าน PR #43 แล้ว ตารางนี้เป็นราคาอ้างอิงปัจจุบัน ใช้กับทุกเมนู โดยอ่านจากคะแนนรวมหลังปัดขึ้นรายวัตถุดิบและบวก FOOD กับ EquipmentFoodBonus ตามไฟล์ 08 §23.

| คะแนนรวม | ราคาเพิ่มต่อช่วง 2 คะแนน | ตัวอย่างราคาอ้างอิง |
|---|---:|---|
| 1–2 | ราคาเริ่มต้น | 1–2 = 20 บาท |
| 3–50 | +3 บาท | 49–50 = 92 บาท |
| 51–100 | +5 บาท | 51–52 = 97 บาท; 99–100 = 217 บาท |
| 101–200 | +10 บาท | 101–102 = 227 บาท; 199–200 = 717 บาท |
| 201 ขึ้นไป | +15 บาท | 201–202 = 732 บาท |

สำหรับคะแนนจำนวนเต็มตั้งแต่ 1 ขึ้นไป กำหนด `band = ceil(FinalFoodQualityScore / 2)` แล้วคำนวณ:

```text
band 1:           20
bands 2–25:       20  + 3  × (band − 1)
bands 26–50:      92  + 5  × (band − 25)
bands 51–100:    217  + 10 × (band − 50)
bands 101+:      717  + 15 × (band − 100)
```

ผู้เล่นกำหนด SetPrice แยกตาม Product และ Branch. ตารางนี้คำนวณ MarketReferencePrice เท่านั้น.


# 16. Guardrails for Coding Agent

- อ่าน `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` ก่อนแก้ Ingredient / Recipe / Food Quality
- ห้ามสร้าง `qualityGrade` หรือ universal `economy / standard / premium` สำหรับ Food Ingredient
- ห้ามสร้าง 40 / 60 / 80 Ingredient Quality model
- ห้ามถือว่า Quality Point ของ Ingredient ทุกชนิดอยู่ในช่วงเดียวกัน
- ห้ามสร้าง Ingredient ซ้ำตาม Business Type; ทุก Recipe ต้องอ้าง Global Ingredient Catalog
- Packaging / Consumable Resource ต้องแยกจาก Ingredient และไม่มี Quality Point
- `IngredientQualityScore` ต้องรวมคะแนนที่ปัดขึ้นทีละรายการจากปริมาณใช้จริงตาม [กติกาคะแนน](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน)
- `FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus` และ `FOOD 1 = +1 คะแนน`
- ห้ามเฉลี่ย FOOD ของผู้ช่วยทุกคน; ใช้ FOOD ของ Primary Production Actor
- Equipment ไม่มี qualitySupport หรือ Food Bonus ยกเว้น SP03 +5 แบบมีเงื่อนไขตาม file 08 §23
- ห้ามสร้าง Product-specific `QualityTier`, `qualityPriceTierConfig`, `low/mid/high` price table หรือ D/C/B/A
- Market Reference Price ต้องมาจาก Global Quality-Price Band เท่านั้น
- ใช้ Market Reference Price ผ่าน Global Quality-Price Band ในการประเมินราคา D01. ไม่มี Quality Preference หรือ Quality Experience mechanic แยกต่างหาก.


# 17. Bangkok trial profile — AUM2-CHG-030

**Trial scope.** Province `TH-10` has 8,900,000 game Traffic units/day. Category Shares Education / Commercial / Community / Industrial / Tourism are **15 / 30 / 25 / 10 / 20%** and Tier Shares High / Medium / Low are **20 / 30 / 50%**. Set starting trial Area Traffic Weight **3:2:1** (High / Medium / Low). Retain **4:2:1** as the comparison scenario. These values are for the Bangkok trial.

**Area operating profile**

| หมวด | ไฟพื้นฐาน (หน่วย/ชม.เปิด) | น้ำพื้นฐาน (หน่วย/ชม.เปิด) | `weatherExposure` | ช่วงเปิดที่พื้นที่อนุญาต |
|---|---:|---:|---:|---|
| การศึกษา | 0.30 | 0.20 | 0.35 | 07:00–21:00 |
| การค้า | 0.40 | 0.20 | 0.25 | 07:00–24:00 |
| ชุมชน | 0.20 | 0.15 | 0.60 | 07:00–22:00 |
| อุตสาหกรรม | 0.35 | 0.25 | 0.50 | 07:00–21:00 |
| ท่องเที่ยว | 0.35 | 0.25 | 0.65 | 07:00–24:00 |

All five profiles have `full` electricity and water and allow selection of one business from `pork_skewer`, `boxed_meal` or `smoothie`. Standard Competitor count is drawn per area from the tier odds in [§18](#nationwide-market-area-inputs--aum2-chg-035) (AUM2-CHG-110: Low **2–4**, Medium **3–5**, High **4–7**); three Medium competitors is the controlled comparison fixture.

**Historical rent comparison.** Goal 9 used the Traffic-based rent for Bangkok Commercial. CHG-035 applies that formula to all five categories in all 77 provinces under [§18](#nationwide-market-area-inputs--aum2-chg-035). The Goal 6 fixed rents below reproduce historical fixtures.

| หมวด | Low (บาท/วัน) | Medium (บาท/วัน) | High (บาท/วัน) |
|---|---:|---:|---:|
| การศึกษา | 400 | 640 | 960 |
| การค้า | 500 | 800 | 1,200 |
| ชุมชน | 350 | 560 | 840 |
| อุตสาหกรรม | 375 | 600 | 900 |
| ท่องเที่ยว | 550 | 880 | 1,320 |

**Segment tables.** The row order is the CHG-018 order in file 02. Apply the Category composition to all Tiers of its Category.

| กลุ่มลูกค้า | การศึกษา | การค้า | ชุมชน | อุตสาหกรรม | ท่องเที่ยว |
|---|---:|---:|---:|---:|---:|
| นักเรียน | 23% | 8% | 8% | 8% | 8% |
| พนักงานออฟฟิศ | 10% | 30% | 10% | 10% | 10% |
| ผู้ใช้แรงงาน | 8% | 12% | 12% | 32% | 8% |
| ครอบครัวชนชั้นล่าง | 8% | 8% | 14% | 8% | 8% |
| ครอบครัวชนชั้นกลาง | 9% | 9% | 15% | 9% | 9% |
| นักชิม | 6% | 6% | 6% | 6% | 12% |
| คนรักสุขภาพ | 5% | 5% | 5% | 5% | 5% |
| นักท่องเที่ยว | 4% | 4% | 4% | 4% | 22% |
| พ่อบ้าน/แม่บ้าน | 5% | 5% | 9% | 5% | 5% |
| นักศึกษา | 15% | 6% | 6% | 6% | 6% |
| ครอบครัวเศรษฐี | 2% | 2% | 2% | 2% | 2% |
| ผู้สูงอายุ | 5% | 5% | 9% | 5% | 5% |
| **รวม** | **100%** | **100%** | **100%** | **100%** | **100%** |

**Hourly weights**, left to right in each 6-hour block.

| กลุ่ม | 00–05 น. | 06–11 น. | 12–17 น. | 18–23 น. |
|---|---|---|---|---|
| นักเรียน | 1, 1, 1, 1, 1, 3 | 6, 19, 16, 8, 8, 10 | 12, 11, 9, 16, 20, 19 | 13, 10, 8, 6, 4, 2 |
| พนักงานออฟฟิศ | 1, 1, 1, 1, 1, 3 | 6, 15, 22, 12, 8, 10 | 20, 15, 9, 9, 10, 22 | 21, 10, 8, 6, 4, 2 |
| ผู้ใช้แรงงาน | 1, 1, 1, 1, 1, 3 | 14, 18, 16, 8, 8, 10 | 20, 11, 9, 9, 17, 17 | 13, 10, 8, 6, 4, 2 |
| ครอบครัวชนชั้นล่าง | 1, 1, 1, 1, 1, 3 | 6, 10, 14, 12, 8, 10 | 12, 11, 9, 9, 10, 19 | 23, 18, 8, 6, 4, 2 |
| ครอบครัวชนชั้นกลาง | 1, 1, 1, 1, 1, 3 | 6, 10, 10, 8, 12, 10 | 18, 11, 9, 9, 10, 19 | 23, 19, 8, 6, 4, 2 |
| นักชิม | 1, 1, 1, 1, 1, 3 | 6, 10, 10, 8, 8, 18 | 22, 11, 9, 9, 10, 17 | 23, 22, 8, 6, 4, 2 |
| คนรักสุขภาพ | 1, 1, 1, 1, 1, 3 | 11, 17, 15, 8, 8, 10 | 12, 11, 9, 9, 10, 16 | 18, 10, 8, 6, 4, 2 |
| นักท่องเที่ยว | 1, 1, 1, 1, 1, 3 | 6, 10, 10, 8, 15, 18 | 20, 19, 17, 17, 10, 12 | 21, 18, 8, 6, 4, 2 |
| พ่อบ้าน/แม่บ้าน | 1, 1, 1, 1, 1, 3 | 6, 10, 16, 15, 15, 15 | 12, 11, 9, 9, 14, 17 | 13, 10, 8, 6, 4, 2 |
| นักศึกษา | 1, 1, 1, 1, 1, 3 | 6, 10, 10, 13, 13, 10 | 18, 11, 9, 9, 18, 21 | 20, 10, 8, 6, 4, 2 |
| ครอบครัวเศรษฐี | 1, 1, 1, 1, 1, 3 | 6, 10, 10, 8, 8, 17 | 18, 11, 9, 9, 10, 12 | 22, 19, 8, 6, 4, 2 |
| ผู้สูงอายุ | 1, 1, 1, 1, 1, 3 | 6, 16, 19, 16, 17, 15 | 12, 11, 9, 9, 13, 12 | 13, 10, 8, 6, 4, 2 |

**Base Purchase Propensity and Price Elasticity E.** The table is the Goal 5 control. For the selected Goal 9 potential comparison, substitute the latest pork trial rates below; boxed meal, smoothie and E use the control values.

| กลุ่ม | หมูปิ้ง | ข้าวกล่อง | น้ำปั่น | E เมื่อราคาเพิ่ม 10% จากราคาอ้างอิง |
|---|---:|---:|---:|---:|
| นักเรียน | 16% | 14% | 20% | 18% |
| พนักงานออฟฟิศ | 18% | 26% | 16% | 12% |
| ผู้ใช้แรงงาน | 16% | 24% | 11% | 16% |
| ครอบครัวชนชั้นล่าง | 14% | 21% | 10% | 20% |
| ครอบครัวชนชั้นกลาง | 14% | 22% | 17% | 14% |
| นักชิม | 24% | 15% | 18% | 8% |
| คนรักสุขภาพ | 4.8% | 14% | 26% | 8% |
| นักท่องเที่ยว | 12% | 12% | 20% | 10% |
| พ่อบ้าน/แม่บ้าน | 14% | 21% | 13% | 14% |
| นักศึกษา | 16% | 20% | 24% | 16% |
| ครอบครัวเศรษฐี | 8% | 10% | 17% | 6% |
| ผู้สูงอายุ | 10% | 16% | 11% | 12% |

| กลุ่มลูกค้า | อัตราสนใจเดิม | อัตราสนใจทดลอง |
|---|---:|---:|
| นักเรียน | 16% | 26% |
| พนักงานออฟฟิศ | 18% | 29% |
| ผู้ใช้แรงงาน | 16% | 26% |
| ครอบครัวชนชั้นล่าง | 14% | 22% |
| ครอบครัวชนชั้นกลาง | 14% | 22% |
| นักชิม | 24% | 38% |
| คนรักสุขภาพ | 4.8% | 8% |
| นักท่องเที่ยว | 12% | 19% |
| พ่อบ้าน/แม่บ้าน | 14% | 22% |
| นักศึกษา | 16% | 26% |
| ครอบครัวเศรษฐี | 8% | 13% |
| ผู้สูงอายุ | 10% | 16% |

**Selling day in the game — AUM2-CHG-087.** The game uses the **อัตราสนใจทดลอง** column above as the pork-shop Base Purchase Propensity (Aum, 2026-11-29) and the E column of the control table. Every pork menu (`pork_skewer_set`, `pork_skewer_milk_set`, `pork_skewer_black_pepper_set`) uses Base Product Preference **10** for every Segment, plus the box and bag tier bonuses. The ขายของวันนี้ screen shows one game hour about every 1.2 seconds; **ไปสรุปวัน** gives the same results at once. Stamina: −10 per open hour as in file 03; sleep gives **+20** per hour 00:00–05:00 (Aum, 2026-11-29, after the first playtest), so every morning starts at 100.

**Bingsu and cold press in the game — AUM2-CHG-123.** The three bingsu and three cold press menus have no Product Preference row below, so they use the default Base Preference 10 for every Segment plus the cup and bag bonuses; their customers, Basket, weather and service time are the smoothie shop's. SP03 adds +5 food quality to the cold press menus (file 08 §23).

**Smoothie in the game — AUM2-CHG-121.** The smoothie shop uses the **น้ำปั่น** column of the control table above as its Base Purchase Propensity (Aum, 2026-12-01: original rates), the E column, the smoothie Integer Basket, the smoothie weather row of §10 (+0.20 / 0.00 / −0.35), the service times of §1 (0.5 + 1.0 minutes) and the Product Preference table below per Segment, plus the cup and bag tier bonuses (a smoothie takes one Cup and one Bag).

**Boxed meal in the game — AUM2-CHG-120.** The boxed-meal shop uses the **ข้าวกล่อง** column of the control table above as its Base Purchase Propensity (Aum, 2026-12-01: "ข้าวกล่องใช้อัตราเดิม"), the E column, the boxed-meal Integer Basket, the boxed-meal weather row of §10 (0.00 / 0.00 / −0.10), the service times of §1 (0.5 + 1.0 minutes) and the Product Preference table below per Segment, plus the box and bag tier bonuses. Eggs are bought by the tray of 30 and counted as 60 g-eq each (§19).

**Product Preference.** The CHG-030 pork comparison fixture uses only `pork_skewer_set`, weight 10 for every Segment. It does not define menu availability or new weights for the CHG-045 menu variants. Each row below follows these Product ID orders:

- Boxed meal: `basil_pork_rice`, `garlic_pork_rice`, `basil_chicken_rice`, `garlic_chicken_rice`, `pork_omelet_rice`.
- Smoothie: `banana_smoothie`, `mango_smoothie`, `watermelon_smoothie`, `pineapple_smoothie`, `strawberry_smoothie`, `orange_smoothie`, `dragonfruit_smoothie`, `avocado_smoothie`, `coconut_smoothie`, `kiwi_smoothie`.

| กลุ่ม | น้ำหนักเมนูข้าวกล่องในชุดทดลอง | น้ำหนักเมนูน้ำปั่นในชุดทดลอง |
|---|---|---|
| นักเรียน | 10 / 10 / 12 / 10 / 14 | 12 / 14 / 10 / 10 / 14 / 10 / 10 / 10 / 10 / 10 |
| พนักงานออฟฟิศ | 14 / 10 / 12 / 12 / 10 | 10 / 12 / 10 / 10 / 10 / 14 / 10 / 12 / 10 / 10 |
| ผู้ใช้แรงงาน | 14 / 14 / 10 / 10 / 12 | 14 / 10 / 12 / 10 / 10 / 10 / 10 / 10 / 12 / 10 |
| ครอบครัวชนชั้นล่าง | 12 / 12 / 10 / 10 / 14 | 14 / 10 / 12 / 10 / 10 / 12 / 10 / 10 / 10 / 10 |
| ครอบครัวชนชั้นกลาง | 12 / 12 / 12 / 14 / 10 | 10 / 14 / 12 / 10 / 10 / 12 / 10 / 10 / 12 / 10 |
| นักชิม | 14 / 12 / 12 / 10 / 10 | 10 / 14 / 10 / 12 / 12 / 10 / 12 / 14 / 10 / 12 |
| คนรักสุขภาพ | 10 / 10 / 12 / 14 / 10 | 10 / 10 / 12 / 12 / 10 / 14 / 14 / 14 / 10 / 12 |
| นักท่องเที่ยว | 14 / 10 / 12 / 10 / 10 | 10 / 14 / 12 / 12 / 10 / 10 / 10 / 10 / 14 / 10 |
| พ่อบ้าน/แม่บ้าน | 12 / 12 / 10 / 10 / 14 | 12 / 12 / 10 / 10 / 10 / 14 / 10 / 10 / 12 / 10 |
| นักศึกษา | 14 / 10 / 12 / 10 / 12 | 10 / 14 / 10 / 10 / 14 / 12 / 10 / 12 / 10 / 12 |
| ครอบครัวเศรษฐี | 12 / 10 / 12 / 14 / 10 | 10 / 12 / 10 / 10 / 14 / 10 / 12 / 14 / 10 / 12 |
| ผู้สูงอายุ | 10 / 12 / 10 / 14 / 14 | 14 / 12 / 10 / 10 / 10 / 12 / 10 / 10 / 12 / 10 |

**Integer Basket by Segment and business.** Each cell is a probability distribution for the total units of one order; each sums to 100%.

| กลุ่มลูกค้า | หมูปิ้ง | ข้าวกล่อง | น้ำปั่น |
|---|---|---|---|
| นักเรียน | 1 หน่วย 95%, 2 หน่วย 5% | 1 หน่วย 98%, 2 หน่วย 2% | 1 หน่วย 95%, 2 หน่วย 5% |
| พนักงานออฟฟิศ | 1 หน่วย 90%, 2 หน่วย 10% | 1 หน่วย 93%, 2 หน่วย 7% | 1 หน่วย 91%, 2 หน่วย 9% |
| ผู้ใช้แรงงาน | 1 หน่วย 75%, 2 หน่วย 25% | 1 หน่วย 88%, 2 หน่วย 12% | 1 หน่วย 92%, 2 หน่วย 8% |
| ครอบครัวชนชั้นล่าง | 2 หน่วย 65%, 3 หน่วย 25%, 4 หน่วย 10% | 2 หน่วย 60%, 3 หน่วย 30%, 4 หน่วย 10% | 2 หน่วย 70%, 3 หน่วย 25%, 4 หน่วย 5% |
| ครอบครัวชนชั้นกลาง | 2 หน่วย 65%, 3 หน่วย 25%, 4 หน่วย 10% | 2 หน่วย 60%, 3 หน่วย 30%, 4 หน่วย 10% | 2 หน่วย 70%, 3 หน่วย 25%, 4 หน่วย 5% |
| นักชิม | 1 หน่วย 82%, 2 หน่วย 18% | 1 หน่วย 90%, 2 หน่วย 10% | 1 หน่วย 85%, 2 หน่วย 15% |
| คนรักสุขภาพ | 1 หน่วย 97%, 2 หน่วย 3% | 1 หน่วย 95%, 2 หน่วย 5% | 1 หน่วย 88%, 2 หน่วย 12% |
| นักท่องเที่ยว | 1 หน่วย 85%, 2 หน่วย 15% | 1 หน่วย 92%, 2 หน่วย 8% | 1 หน่วย 80%, 2 หน่วย 20% |
| พ่อบ้าน/แม่บ้าน | 1 หน่วย 65%, 2 หน่วย 28%, 3 หน่วย 7% | 1 หน่วย 60%, 2 หน่วย 32%, 3 หน่วย 8% | 1 หน่วย 82%, 2 หน่วย 16%, 3 หน่วย 2% |
| นักศึกษา | 1 หน่วย 90%, 2 หน่วย 10% | 1 หน่วย 94%, 2 หน่วย 6% | 1 หน่วย 87%, 2 หน่วย 13% |
| ครอบครัวเศรษฐี | 2 หน่วย 65%, 3 หน่วย 25%, 4 หน่วย 10% | 2 หน่วย 60%, 3 หน่วย 30%, 4 หน่วย 10% | 2 หน่วย 70%, 3 หน่วย 25%, 4 หน่วย 5% |
| ผู้สูงอายุ | 1 หน่วย 94%, 2 หน่วย 6% | 1 หน่วย 94%, 2 หน่วย 6% | 1 หน่วย 97%, 2 หน่วย 3% |

**Advertising / Marketing offers — CHG-031.**

Use the active channel-specific offers and effects in Section 11. The former generic Advertisement 100 THB/day → A 11,000 trial row is superseded by Flyer Distribution at 500 THB/day → A +10%.

| Offer | Cost | Effect |
|---|---:|---|
| Flyer Distribution | 500 THB/day | A +10% from 10,000 to 11,000 |
| Social Media Ads | 2,000 THB/day | Digital Audience +30% of Market Area Traffic; Purchase Intent ×1.20 for that audience |
| Influencer Review | 30,000 THB once | Effective Reputation +20 for 30 days |
| Menu Promotion | 50 THB/day | ProductPreference +2 for selected menu |
| Store-wide Discount | No separate service fee | 5%, 10%, 15% or 20% for all menus; base customers only |
| Membership Program | 500 THB/day | Incremental customers +20%; 20% discount only for incremental customers |
| Delivery Service | 30% platform fee on Delivery gross sales | Delivery Audience = 30% of Market Area Traffic; family Segment Purchase Propensity +10 percentage points |

All three Advertising channels (Flyer, Social Media and Influencer) may be active together. Effects remain separate and are applied once at their designated D01 stage. Deduplicate separate Delivery and Social Ads audiences; Social Ads +20% Purchase Intent before D01 allocation. Membership +20% from Base Store Demand under market/share caps. Integer allocation/runtime tests remain open.


**Historical Goal 9 comparison (CHG-030).** These results use the prior recipe inputs and reference-price bands. Use them only to reproduce that comparison. Hold time, rivals and Seed constant within each comparison pair. Test prices equal the per-menu Market Reference Price calculated from actual Ingredient Options + FOOD in this scenario. Player-facing starting prices come from each Product. Count all arrived order units as fulfilled for potential and deduct ingredients, packaging, rent, labor and utility costs. In-store fulfilment in actual play follows file 03.

| ร้านในทำเลการค้า Medium 3:2:1 | ศักยภาพขาย/วัน ราคาตั้งต้น | ศักยภาพขาย/วัน ราคาอ้างอิง | กำไรดำเนินงาน/วัน ราคาตั้งต้น (บาท) | กำไรดำเนินงาน/วัน ราคาอ้างอิง (บาท) |
|---|---:|---:|---:|---:|
| หมูปิ้ง | 918 | 918 | 5,353 | 5,353 |
| ข้าวกล่อง | 239 | 778 | 2,736 | 4,331 |
| น้ำปั่น | 365 | 576 | 5,178 | 5,888 |

Units are sets, boxes and cups respectively. The pork row uses Supplier B, FOOD 10 and 40 baht/set in both columns; the boxed meal and smoothie rows use Supplier A and FOOD 10. The first price column for boxed meal and smoothie uses each menu's starting price. Daily operating profit is before interest. The separate boxed-meal case at 50 baht/menu and Supplier B (14,094 baht/day) is a sensitivity scenario.


# 18. Province profiles for Market Category Shares — AUM2-CHG-034

ให้ใช้ชื่อจังหวัดจาก [ชุดข้อมูล 77 จังหวัด](../data/thailand_population_70m_77provinces.json) เพื่อหากลุ่มจังหวัดหนึ่งกลุ่มในตาราง แล้วใช้ **สัดส่วนหมวดทำเล (Category Share)** ของกลุ่มนั้นจัดสรรทั้ง `ProvinceDailyTraffic` และ `MaxMarketAreaCount` ของจังหวัดตาม [วิธีจัดสรรในไฟล์ 02](02_BUSINESS_MARKET_AND_WORLD.md#1-province--category--market-area) ยอดตั้งต้นมาจากจังหวัดนั้นในไฟล์ข้อมูล 77 จังหวัด

กลุ่มจังหวัดกำหนดค่าน้ำหนักของหมวดทำเลทั้งห้า ย่านค้ารอบด่านอยู่ในหมวดการค้า คลังสินค้าและพื้นที่งานอุตสาหกรรมจัดตามกิจกรรมหลักของแต่ละทำเล

| กลุ่มจังหวัด | การศึกษา | การค้า | ชุมชน | อุตสาหกรรม | ท่องเที่ยว |
|---|---:|---:|---:|---:|---:|
| กรุงเทพฯ และปริมณฑล | 15% | 30% | 25% | 10% | 20% (see §17) |
| เมืองอุตสาหกรรม | 10% | 20% | 25% | 35% | 10% |
| เมืองศูนย์กลาง | 20% | 30% | 30% | 10% | 10% |
| เมืองท่องเที่ยว | 10% | 20% | 20% | 5% | 45% |
| เมืองการค้าชายแดน | 10% | 40% | 25% | 15% | 10% |
| จังหวัดเกษตรและชุมชน | 15% | 25% | 40% | 10% | 10% |

สัดส่วนแถวกรุงเทพฯ และปริมณฑลอ้างอิงค่ากรุงเทพฯ ใน [§17](#17-bangkok-trial-profile--aum2-chg-030) สำหรับหมวดทำเล ใช้แถวเดียวกันกับจังหวัดปริมณฑลทั้งห้า

| กลุ่มจังหวัด | จำนวน | จังหวัด |
|---|---:|---|
| กรุงเทพฯ และปริมณฑล | 6 | กรุงเทพมหานคร, นนทบุรี, ปทุมธานี, สมุทรปราการ, สมุทรสาคร, นครปฐม |
| เมืองอุตสาหกรรม | 7 | ชลบุรี, ระยอง, ฉะเชิงเทรา, ปราจีนบุรี, พระนครศรีอยุธยา, สระบุรี, ลำพูน |
| เมืองศูนย์กลาง | 13 | นครราชสีมา, ขอนแก่น, อุดรธานี, อุบลราชธานี, สกลนคร, บุรีรัมย์, นครสวรรค์, พิษณุโลก, ลำปาง, นครศรีธรรมราช, ตรัง, สงขลา, ยะลา |
| เมืองท่องเที่ยว | 17 | เชียงใหม่, เชียงราย, แม่ฮ่องสอน, น่าน, สุโขทัย, เลย, กาญจนบุรี, นครนายก, สมุทรสงคราม, เพชรบุรี, ประจวบคีรีขันธ์, ตราด, สุราษฎร์ธานี, พังงา, ภูเก็ต, กระบี่, สตูล |
| เมืองการค้าชายแดน | 8 | ตาก, หนองคาย, บึงกาฬ, นครพนม, มุกดาหาร, สระแก้ว, ระนอง, นราธิวาส |
| จังหวัดเกษตรและชุมชน | 26 | ศรีสะเกษ, สุรินทร์, ร้อยเอ็ด, ชัยภูมิ, กาฬสินธุ์, มหาสารคาม, ยโสธร, หนองบัวลำภู, อำนาจเจริญ, เพชรบูรณ์, กำแพงเพชร, พิจิตร, พะเยา, แพร่, อุตรดิตถ์, อุทัยธานี, ลพบุรี, ชัยนาท, อ่างทอง, สิงห์บุรี, ราชบุรี, สุพรรณบุรี, จันทบุรี, ปัตตานี, พัทลุง, ชุมพร |
| รวม | 77 | |

**ตัวอย่างตรวจรับ** ชลบุรีใช้ชุดเมืองอุตสาหกรรมกับฐาน Traffic 2,300,000 หน่วยต่อวัน ได้ทำเลรวม 230 แห่ง แบ่งตามลำดับการศึกษา / การค้า / ชุมชน / อุตสาหกรรม / ท่องเที่ยว **23 / 46 / 58 / 80 / 23** แห่ง หมวดอุตสาหกรรมได้รับ Traffic **805,000** หน่วยต่อวัน

## Nationwide Market Area inputs — AUM2-CHG-035

ใช้สัดส่วนระดับชุดเดียวกันกับทั้ง 5 หมวดในจังหวัดหนึ่ง โดยเลือกระดับจากกลุ่มจังหวัดที่จับคู่ไว้ข้างต้น จัดสรรจำนวนเต็มตาม [ไฟล์ 02](02_BUSINESS_MARKET_AND_WORLD.md#1-province--category--market-area)

| กลุ่มจังหวัด | สูง | กลาง | ต่ำ |
|---|---:|---:|---:|
| กรุงเทพฯ และปริมณฑล | 20% | 30% | 50% |
| เมืองอุตสาหกรรม | 20% | 35% | 45% |
| เมืองศูนย์กลาง | 15% | 35% | 50% |
| เมืองท่องเที่ยว | 15% | 30% | 55% |
| เมืองการค้าชายแดน | 15% | 30% | 55% |
| จังหวัดเกษตรและชุมชน | 10% | 30% | 60% |

**กระจาย Traffic** ใช้น้ำหนักต่อทำเล **สูง : กลาง : ต่ำ = 3 : 2 : 1** เป็นค่าเริ่มต้นทั้ง 77 จังหวัด โดยเกลี่ยยอด Traffic รวมภายในแต่ละหมวดตามจำนวนทำเลในทุกระดับ ใช้ตารางสัดส่วนลูกค้า 12 กลุ่มของแต่ละหมวดและค่าน้ำหนัก 24 ชั่วโมงรายกลุ่มจาก [§17](#17-bangkok-trial-profile--aum2-chg-030) ร่วมทั้งประเทศ

**ค่าเช่า เงินประกัน และคู่แข่ง** ใช้กับทุกหมวดในทั้ง 77 จังหวัด

| ระดับ | ตัวหารค่าเช่า | โอกาสจำนวนคู่แข่ง (AUM2-CHG-110) |
|---|---:|---|
| ต่ำ | 9 | 2 ร้าน 20% / 3 ร้าน 60% / 4 ร้าน 20% |
| กลาง | 8 | 3 ร้าน 20% / 4 ร้าน 60% / 5 ร้าน 20% |
| สูง | 6 | 4 ร้าน 20% / 5 ร้าน 30% / 6 ร้าน 30% / 7 ร้าน 20% |

```text
baseRentPerDay = roundHalfUp(baseDailyTraffic / divisor)
rentPerDay = roundHalfUp(baseRentPerDay × shopSizeRentMultiplier)
deposit = 60 × rentPerDay
```

**ขนาดร้าน (AUM2-CHG-152, ปรับกริด 40 ซม. ใน AUM2-CHG-176)** ผู้เล่นเลือกขนาดร้านตอนเลือกทำเล ค่าเช่าคูณตามขนาด เงินประกันเท่ากับค่าเช่า 60 วัน (2 เดือน, AUM2-CHG-230) ของขนาดนั้น ธุรกิจแต่ละประเภทมีแท็ก Takeaway (ขายกลับบ้านอย่างเดียว) หรือ Dine-in (นั่งกินได้และขายกลับบ้านได้) และเลือกได้เฉพาะขนาดของแท็กตัวเอง ร้านขนาดเล็กสุด 12 ตร.ม. (เดิม 10 ตร.ม.) ยังคงเป็น Takeaway ไม่มีเก้าอี้นั่งกินในร้าน ค่าอยู่ใน `data/market_areas.json` `shopSizes` และ `data/economy.json` `serviceStyleByBusiness`

| ขนาดร้าน | กริด (40×40 ซม.) | การขาย | ตัวคูณค่าเช่า | เคาน์เตอร์สูงสุด |
|---|---|---|---:|---:|
| 12 ตร.ม. | 15 × 5 ช่อง (6 × 2 ม.) | Takeaway | 0.8 | 2 ตัว |
| 24 ตร.ม. | 15 × 10 ช่อง (6 × 4 ม.) | Dine-in | 1.2 | 3 ตัว |
| 48 ตร.ม. | 20 × 15 ช่อง (8 × 6 ม.) | Dine-in | 1.8 | 5 ตัว |
| 80 ตร.ม. | 25 × 20 ช่อง (10 × 8 ม.) | Dine-in | 2.4 | 8 ตัว |

ใช้ Traffic ฐานต่อวันของทำเลจากการจัดสรร ปัดค่าเช่าฐานเป็นบาทเต็มแบบครึ่งขึ้น คูณตัวคูณของขนาดร้านแล้วปัดแบบครึ่งขึ้นอีกครั้ง แล้วใช้ค่าเช่าที่ปัดแล้วคำนวณเงินประกัน สุ่มจำนวนคู่แข่งหนึ่งครั้งต่อทำเลตาม Seed โดยสุ่มเลข 0–99 หนึ่งครั้งแล้วเทียบกับโอกาสในตารางเรียงจากจำนวนน้อยไปมาก (AUM2-CHG-110 แทนการสุ่มแบบสม่ำเสมอเดิม ต่ำ 1–3 กลาง 2–5 สูง 4–7) เก็บค่าเดิมตั้งแต่เปิดดูจนถึงโหลด Career Career ที่เลือกทำเลไปแล้วใช้จำนวนคู่แข่งเดิมต่อไป การ์ดทำเลบอกผู้เล่นเพียงจำนวนโดยประมาณ เช่น ประมาณ 2–4 ร้าน ไม่บอกโอกาส

**เวลาเปิดและน้ำไฟพื้นฐาน** ใช้คอลัมน์ช่วงเปิดที่พื้นที่อนุญาต ไฟพื้นฐาน และน้ำพื้นฐานในตาราง Area operating profile ของ §17 ตามหมวดทำเล ร่วมกันทั้ง 77 จังหวัด ข้อมูล weatherExposure ความพร้อมของระบบน้ำไฟ และประเภทธุรกิจที่อนุญาตใน §17 เป็นค่าของชุดกรุงเทพฯ ตามสถานะใน Audit GAP-11

**ตัวอย่างตรวจรับ** หมวดอุตสาหกรรมของชลบุรีมี 80 ทำเล ระดับสูง / กลาง / ต่ำ **16 / 28 / 36** แห่ง Traffic ต่อทำเลของทั้งสามระดับเท่ากับ **17,250 / 11,500 / 5,750** หน่วยต่อวัน ตามลำดับ ทำเลระดับกลางจึงมีค่าเช่าฐาน **1,438 บาทต่อวัน** ร้าน 12 ตร.ม. คิดค่าเช่า **1,150 บาทต่อวัน** และเงินประกัน **34,500 บาท**


# 19. CHG-062 — 26 Newly Approved Ingredient Options (DR-11)

| Ingredient ID | Option ID | Name | Purchase unit | Quantity | Recipe unit | BasePrice THB | Stars | StarMultiplier | Impact | Class |
|---|---|---|---|---:|---|---:|---:|---:|---:|---|
| egg | `chicken_egg` | ไข่ไก่ | ถาด | 30 | ฟอง | 120 | 1 | 0.40 | 1× | Fresh |
| egg | `duck_egg` | ไข่เป็ด | ถาด | 30 | ฟอง | 165 | 2 | 0.50 | 1× | Fresh |
| jasmine_rice | `sao_hai_rice` | ข้าวเสาไห้ | kg | 1000 | g | 22 | 1 | 0.40 | 1× | Dry |
| jasmine_rice | `jasmine_rice_plain` | ข้าวหอมมะลิ | kg | 1000 | g | 35 | 2 | 0.50 | 1× | Dry |
| jasmine_rice | `riceberry_rice` | ข้าวไรซ์เบอร์รี | kg | 1000 | g | 65 | 3 | 0.60 | 1× | Dry |
| holy_basil | `holy_basil_fresh` | ใบกะเพรา | kg | 1000 | g | 85 | 1 | 0.40 | 5× | Fresh |
| chili | `chili_fresh` | พริก | kg | 1000 | g | 85 | 1 | 0.40 | 5× | Fresh |
| garlic | `garlic_fresh` | กระเทียม | kg | 1000 | g | 90 | 1 | 0.40 | 5× | Dry |
| banana | `banana_fresh` | กล้วย | kg | 1000 | g | 35 | 1 | 0.40 | 1× | Fresh |
| mango | `mango_fresh` | มะม่วง | kg | 1000 | g | 70 | 1 | 0.40 | 1× | Fresh |
| watermelon | `watermelon_fresh` | แตงโม | kg | 1000 | g | 27 | 1 | 0.40 | 1× | Fresh |
| pineapple | `pineapple_fresh` | สับปะรด | kg | 1000 | g | 35 | 1 | 0.40 | 1× | Fresh |
| strawberry | `strawberry_fresh` | สตรอว์เบอร์รี | kg | 1000 | g | 140 | 1 | 0.40 | 1× | Fresh |
| orange | `orange_fresh` | ส้ม | kg | 1000 | g | 54 | 1 | 0.40 | 1× | Fresh |
| dragonfruit | `dragonfruit_fresh` | แก้วมังกร | kg | 1000 | g | 54 | 1 | 0.40 | 1× | Fresh |
| avocado | `avocado_fresh` | อะโวคาโด | kg | 1000 | g | 105 | 1 | 0.40 | 1× | Fresh |
| coconut | `coconut_fresh` | มะพร้าว | kg | 1000 | g | 45 | 1 | 0.40 | 1× | Fresh |
| kiwi | `kiwi_fresh` | กีวี | kg | 1000 | g | 135 | 1 | 0.40 | 1× | Fresh |
| cooking_oil | `cooking_oil_basic` | น้ำมันปรุงอาหาร | L | 1000 | ml | 55 | 1 | 0.40 | 1× | Dry |
| cream_cheese | `cream_cheese_basic` | ครีมชีส | kg | 1000 | g | 350 | 2 | 0.50 | 1× | Fresh |
| whipped_cream | `whipping_cream_basic` | วิปครีม | kg | 1000 | g | 180 | 1 | 0.40 | 1× | Fresh |
| butter | `margarine` | มาการีน | kg | 1000 | g | 100 | 1 | 0.40 | 1× | Fresh |
| butter | `fresh_butter` | เนยสด | kg | 1000 | g | 250 | 2 | 0.50 | 1× | Fresh |
| cooking_seasoning | `cooking_seasoning_basic` | ซอสอเนกประสงค์ | L | 1000 | ml | 90 | 1 | 0.40 | 5× | Dry |
| sweetener_base | `syrup_basic` | น้ำเชื่อม | L | 1000 | ml | 45 | 1 | 0.40 | 5× | Dry |
| ice | `ice_basic` | น้ำแข็ง | kg | 1000 | g | 9 | 1 | 0.40 | 1× | Fresh |

Retain the previous 47 options. Eggs: 30 whole eggs/tray, 60 g/egg = 1.8 kg-eq/tray for capacity only. Ice may use Fresh refrigerator. No per-option shelf-life limit. Use the approved 24-Product Compatibility Matrix in file 08 §28. CHG-048 confirmed 36 combinations remain; 54 expanded workbook pork combinations are analytical fixtures only.

## 19.1 Equipment source data (EQ-05 and EQ-06)

EQ-05 S01–S05 use the approved Balance below (CHG-072). EQ-06 BL/SP use the owner-revised data below. Shop Template points and their compatibility are set during UX/UI scene implementation per file 04. Durability is descriptive metadata only, not physical condition/wear/failure.

| Code | Stable ID | Purchase THB | Capacity/hour | Depreciation/day | Fuel THB/h | Electricity units/h | Water units/h | Staffing |
|---|---|---:|---|---:|---:|---:|---:|---|
| S01 | boxed_stove_high_pressure | 1500 | 15 boxes | 1.00% | 20 | 0 | 0 | 1 |
| S02 | boxed_stove_gas_shelf | 3500 | 25 boxes | 0.70% | 25 | 0 | 0 | 1 |
| S03 | boxed_stove_gas_oven | 8000 | 30 boxes | 0.50% | 20 | 0 | 0 | 1 |
| S04 | boxed_stove_3in1 | 12000 | 40 boxes | 0.40% | 28 | 0 | 0 | 1 |
| S05 | boxed_stove_commercial_6burner | 25000 | 60 boxes | 0.25% | 40 | 0 | 0 | 2 |
| BL01 | blender_home_300w | 1500 | 20 cups | 0.80% | 0 | 0.30 | 0 | 2 machines maximum per actor |
| BL02 | blender_commercial_1000w | 4000 | 25 cups | 0.70% | 0 | 1.00 | 0 | same cap |
| BL03 | blender_smoothie_tamper_1800w | 7500 | 30 cups | 0.50% | 0 | 1.80 | 0 | same cap |
| BL04 | blender_silent_auto_2200w | 12000 | 35 cups | 0.35% | 0 | 2.20 | 0 | same cap |
| BL05 | blender_vacuum_highend_2500w | 18000 | 40 cups | 0.25% | 0 | 2.50 | 0 | same cap |
| SP01 | ice_shaver_machine | 12500 | 30 bingsu units | 0.50% | 0 | 0.30 | 0 | counts as one BL/SP machine |
| SP02 | cream_cheese_foam_mixer | 4500 | none (accessory) | 0.20% | 0 | 0.50 | 0 | drink's Primary Production Actor |
| SP03 | cold_press_juicer | 18000 | 30 cold press cups | 0.35% | 0 | 0.25 | 0 | counts as one BL/SP machine |

**AUM2-CHG-132 (Aum 2026-12-02):** Staffing is the crew for full capacity. A unit with fewer people still runs at Capacity × people ÷ Staffing, so S05 makes 30 boxes an hour with one person and 60 with two.

G01–G05 per-model fuel replaces generic grill cost. S01–S05 use the fuel rate by Equipment ID and actual operating hours. It includes oven/hob. Charge it once without an additional generic stove charge, separate oven fuel or Fuel Inventory. One pan per actor; no rice cooker. SP01/SP03 replace BL within two-machine cap, produce only their own product group. SP02 no separate capacity. Use the EQ-05/EQ-06 Point IDs from the Shop Templates created during UX/UI scene implementation. Depreciation installed-only; pauses while stored; BookValue=0 stops use. Electricity 5 THB/unit, water 10 THB/unit, Area Base + actual Equipment Operating Hours.

## 19.2 FOOD / OPS and price

BasePreparationWaste = 10%; BaseFoodExecutionError = 2.5% per unit; BaseServiceError = 2.5% per order (combined `<= 5%`, `AUM2-CHG-207`); BaseOperationalError = 5% per task. Apply [file 01](01_CHARACTER_AND_TRAITS.md#first-slice-execution-rules) for existing production units, actor-owned reductions, exact fractional Preparation Waste and one OPS-scaled controllable-work retry. File 03 defines lot-based ledger outcomes. All enabled in First Slice. Every SetPrice entered by player after cost, quality and reference display. Preserve CHG-047 band. SP03 conditional +5 only in file 08 §23.

# 20. Global Topping Balance V1

Use the Order Modifier lifecycle in [file 02](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1). This catalog has six Topping IDs and four new Ingredient Option IDs. Total Global Ingredient Options = 77. Each Topping uses 30 g per cup, with fixed surcharge and Weight.

## New Ingredient Options

| Option ID | Parent Ingredient ID | Category ID | Name | BasePrice THB/kg | Purchase Unit | Quantity | Recipe Unit | Stars | StarMultiplier | Impact | Class |
|---|---|---|---|---:|---|---:|---|---:|---:|---:|---|
| `cocoa_powder_basic` | `cocoa_powder` | `seasoning_sauce_sweetener` | โกโก้ผง | 220 | kg | 1000 g | g | 1 | 0.40 | 1× | Dry |
| `wafer_basic` | `wafer` | `processed_ingredient` | เวเฟอร์ | 120 | kg | 1000 g | g | 1 | 0.40 | 1× | Dry |
| `pearl_ready_to_use_basic` | `tapioca_pearl` | `processed_ingredient` | ไข่มุกพร้อมใช้ | 60 | kg | 1000 g | g | 1 | 0.40 | 1× | Fresh |
| `fruit_jelly_basic` | `fruit_jelly` | `processed_ingredient` | เยลลี่ผลไม้พร้อมใช้ | 100 | kg | 1000 g | g | 1 | 0.40 | 1× | Fresh |

These four ready-to-use Options have no intermediate Recipe or preparation-production step. Their Catalog identities are approved under CHG-074 (TOP-I06). Category IDs follow [file 08 §2](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#2-หมวดวัตถุดิบกลาง). Existing `cream_cheese_basic` uses 350 THB/kg, two stars and 0.50. `whipping_cream_basic` uses 180 THB/kg, one star and 0.40, purchased kg and consumed g. Both are Fresh. Impact is 1× for all six.

## Topping catalog and reference arithmetic

| Topping ID | Name | Option ID | Per cup | Weight | Surcharge THB | Base-cost THB | Surcharge minus base cost THB |
|---|---|---|---|---:|---:|---:|---:|
| `topping_cream_cheese` | ครีมชีส | `cream_cheese_basic` | 30 g | 1 | 20 | 10.50 | 9.50 |
| `topping_whipped_cream` | วิปครีม | `whipping_cream_basic` | 30 g | 2 | 10 | 5.40 | 4.60 |
| `topping_cocoa` | โกโก้ | `cocoa_powder_basic` | 30 g | 1 | 10 | 6.60 | 3.40 |
| `topping_wafer` | เวเฟอร์ | `wafer_basic` | 30 g | 1 | 5 | 3.60 | 1.40 |
| `topping_pearl` | ไข่มุก | `pearl_ready_to_use_basic` | 30 g | 3 | 5 | 1.80 | 3.20 |
| `topping_jelly` | เยลลี่ | `fruit_jelly_basic` | 30 g | 3 | 5 | 3.00 | 2.00 |

The base-cost and difference columns are reference arithmetic before other expenses and Waste. Actual COGS uses FIFO lot cost. Topping Ingredient Options are used for Inventory and cost under [file 08 §29](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#29-topping-ingredient-consumption-and-quality).

## Count distribution and weighted selection

| Count | Probability |
|---:|---:|
| 1 | 50% |
| 2 | 20% |
| 3 | 15% |
| 4 | 10% |
| 5 | 5% |

Probability totals 100%. Before Candidate-count capping, expected count is 2 toppings / cup, corresponding to 60 g / cup. A smaller Candidate set reduces the effective mean under the capping rule below. The 100-cup counts 50/20/15/10/5 are expected counts from the distribution, not a required exact random sample.

With all six Candidates the Weight sum is 11. First-draw probabilities are exact fractions 1/11, 2/11, 1/11, 1/11, 3/11, 3/11 in catalog order (approximately 9.09%, 18.18%, 9.09%, 9.09%, 27.27%, 27.27%). After each draw remove the chosen kind and recalculate the remaining Weight total. All 12 Customer Segments use this same configuration.

For Candidate count C, select min(DrawnCount, C) distinct kinds. For 1–4 Candidates, probabilities of larger drawn counts accumulate at C. With zero Candidates use the base drink without Topping. With two Candidates the effective counts are 50% one kind / 50% two kinds.

## Fixed surcharge examples

Base drink 45 THB + whipped cream = 55 THB. Base 45 + cream cheese = 65 THB. Base 45 + whipped cream + pearl = 60 THB. Base 45 + cream cheese + whipped cream + cocoa = 85 THB. Use actual delivered modifiers when recording Revenue.

# 21. Coffee and Isan equipment, toaster and dine-in table — AUM2-CHG-156

Approved by Aum on 2026-12-06 (answers 3, 4 and 16 of `aum2-new-menus/new-menus-gap-summary-v1.md`). Capacities are trial values. One person runs one espresso machine or one mortar. The toaster has no capacity: a menu that needs toast (`requiresEquipmentFamilies`) can only be made while a working toaster is installed. Tables (Aum 2026-12-07, AUM2-CHG-168; updated to 6 seats on 2026-12-09, AUM2-CHG-176): TB01 is gone; the 20 tables TB02–TB21 all seat six (4 × 6 grid cells = 3.84 m², serving 12 seated customers per hour at 2 turns/hour) and differ only in look and price, in five price groups of four by design and finish: 3,500 / 5,000 / 6,000 / 7,000 / 8,000 THB. Counters (AUM2-CHG-176; updated in AUM2-CHG-180): standard counter 4 × 2 cells = 2,500 THB (holds 2 countertop items), compact counter 2 × 2 cells = 1,200 THB (holds 1 countertop item), with every countertop item occupying one 2 × 2 cell slot; daily depreciation 0.50% (before the 1.5× life rule), capped at 2 / 3 / 5 / 8 counters for 12 / 24 / 48 / 80 m². Listed daily rates are before the 1.5× life rule of §6.

| Code | Stable ID | Family | Purchase THB | Capacity/hour | Operators | Depreciation/day | Electricity units/h | Install point |
|---|---|---|---:|---:|---:|---:|---:|---|
| E01 | `espresso_home_semi_auto` | `espresso_machine` | 8,000 | 20 | 1 | 0.80% | 1.0 | kitchen counter |
| E02 | `espresso_single_group` | `espresso_machine` | 15,000 | 25 | 1 | 0.70% | 1.5 | kitchen counter |
| E03 | `espresso_single_group_pro` | `espresso_machine` | 30,000 | 30 | 1 | 0.50% | 2.0 | kitchen counter |
| E04 | `espresso_two_group` | `espresso_machine` | 55,000 | 35 | 1 | 0.35% | 2.5 | kitchen counter |
| E05 | `espresso_two_group_multiboiler` | `espresso_machine` | 90,000 | 40 | 1 | 0.25% | 3.0 | kitchen counter |
| M01 | `mortar_clay` | `mortar` | 500 | 20 | 1 | 0.80% | 0 | kitchen counter |
| T01 | `toaster_two_slot` | `toaster` | 1,200 | — | — | 0.50% | 0.5 | kitchen counter |
| TB02 | `table_tb02` | `table` | 3,500 | 6 seats | — | 0.50% | 0 | table point |
| TB03 | `table_tb03` | `table` | 6,000 | 6 seats | — | 0.50% | 0 | table point |
| TB04 | `table_tb04` | `table` | 5,000 | 6 seats | — | 0.50% | 0 | table point |
| TB05 | `table_tb05` | `table` | 6,000 | 6 seats | — | 0.50% | 0 | table point |
| TB06 | `table_tb06` | `table` | 7,000 | 6 seats | — | 0.50% | 0 | table point |
| TB07 | `table_tb07` | `table` | 8,000 | 6 seats | — | 0.50% | 0 | table point |
| TB08 | `table_tb08` | `table` | 8,000 | 6 seats | — | 0.50% | 0 | table point |
| TB09 | `table_tb09` | `table` | 5,000 | 6 seats | — | 0.50% | 0 | table point |
| TB10 | `table_tb10` | `table` | 3,500 | 6 seats | — | 0.50% | 0 | table point |
| TB11 | `table_tb11` | `table` | 6,000 | 6 seats | — | 0.50% | 0 | table point |
| TB12 | `table_tb12` | `table` | 8,000 | 6 seats | — | 0.50% | 0 | table point |
| TB13 | `table_tb13` | `table` | 3,500 | 6 seats | — | 0.50% | 0 | table point |
| TB14 | `table_tb14` | `table` | 5,000 | 6 seats | — | 0.50% | 0 | table point |
| TB15 | `table_tb15` | `table` | 7,000 | 6 seats | — | 0.50% | 0 | table point |
| TB16 | `table_tb16` | `table` | 5,000 | 6 seats | — | 0.50% | 0 | table point |
| TB17 | `table_tb17` | `table` | 3,500 | 6 seats | — | 0.50% | 0 | table point |
| TB18 | `table_tb18` | `table` | 7,000 | 6 seats | — | 0.50% | 0 | table point |
| TB19 | `table_tb19` | `table` | 8,000 | 6 seats | — | 0.50% | 0 | table point |
| TB20 | `table_tb20` | `table` | 6,000 | 6 seats | — | 0.50% | 0 | table point |
| TB21 | `table_tb21` | `table` | 7,000 | 6 seats | — | 0.50% | 0 | table point |
| DS01 | `dish_set_basic` | `dish_set` | 3,000 | — | — | 0.50% | 0 | dish set point (wall) |
| DW01 | `dishwasher_compact` | `dishwasher` | 15,000 | — | — | 0.50% | 1.0 | dishwasher point |

Espresso machines and the mortar use the blender depreciation rates (BL01–BL05; the mortar BL01). Fuel is 0. Water is 0 except the dishwasher: 0.015 unit (15 litres) per open hour.

**Dish set and dishwasher** (Aum, 2026-12-06 13:29 BKK): neither has an effect. A branch that sells dine-in needs both, installed and with Book Value above 0, before it can seat anyone; without either, the customers who want to sit eat elsewhere and are counted as customers with no seat. Take-away selling does not need them. Each has its own point that only dine-in branches have: the dish set hangs on the wall (`dish_rack`) and the dishwasher has its own place (`dishwasher`), so neither takes a kitchen point (positions per shop size in §23). Prices are Aum's; the dishwasher's electricity (1 unit per hour) and water (15 litres per hour) are Claude's values for a compact machine and are charged for every open hour like other equipment.

# 22. Dine-in, order add-on and crispy pork — AUM2-CHG-156

Approved by Aum: dine-in section 4 of `aum2-shop-size/shop-size-systems-proposal-v1.md` (2026-12-05 23:49 BKK) and answers 1, 6, 7, 9 and 15 of `aum2-new-menus/new-menus-gap-summary-v1.md` (2026-12-06). Data: `data/market.json` `dineIn`, `data/market_areas.json` `shopSizes[]`, `data/businesses/isan_food.json` and `northern_food.json` `orderAddOn`, `data/ingredients/ready_made.json`.

| Value | Number |
|---|---|
| Tables TB02–TB21 | 6 seats (12 customers/hour per table at 30 min/seat, AUM2-CHG-176), 3,500–8,000 THB by look (§21) |
| Table points by shop size 12 / 24 / 48 / 80 m² | 0 / 3 / 6 / 12 |
| Seat turns | 2 customers per seat per hour |
| Dine-in service time | 1.5 × a take-away order |
| Extra wait of a seated customer | 1 hour |
| Service charge | 10% of dine-in food |
| Seating-area electricity by size | 0 / 3 / 6 / 12 units per open hour (+20% on hot days like other electricity) |
| Takeaway conversion at 12 m² shops (AUM2-CHG-188) | 30% of dine-in-intent walk-in customers switch to takeaway (`dineIn.takeawayConvertPct`); remaining 70% leave without counting as unfulfilled, no-seat, or `choseCustomers`. In 24–80 m² shops, `noSeatUnits` is tracked and displayed separately (`ไม่มีที่นั่ง X`) from `ทำไม่ทัน`. |

**Dine-in share (%) by Segment and period.** Periods: morning 05:00–10:59, noon 11:00–13:59, afternoon 14:00–16:59, evening 17:00–20:59, late 21:00–04:59.

| Segment | Morning | Noon | Afternoon | Evening | Late |
|---|---:|---:|---:|---:|---:|
| school_student | 5 | 30 | 15 | 15 | 10 |
| white_collar | 10 | 70 | 15 | 40 | 30 |
| blue_collar | 20 | 70 | 20 | 40 | 30 |
| lower_income_family | 15 | 40 | 20 | 35 | 20 |
| middle_income_family | 30 | 70 | 40 | 65 | 40 |
| food_enthusiast | 50 | 80 | 60 | 80 | 70 |
| health_conscious | 10 | 40 | 15 | 25 | 15 |
| tourist | 60 | 85 | 60 | 85 | 70 |
| homemaker | 10 | 30 | 15 | 10 | 10 |
| university_student | 20 | 60 | 40 | 50 | 50 |
| wealthy_family | 50 | 85 | 60 | 85 | 60 |
| senior_citizen | 40 | 50 | 40 | 30 | 20 |

**Order add-on: sticky rice (Isan 75 g, Northern 90 g a portion).** Price per portion by the stars of the rice the shop picks: 1★ 10 THB, 2★ 15 THB, 3★ 20 THB (options plain / black / butterfly pea). Portions per order: at least the units in the order; the four family-like Segments (homemaker and the three families) at least 4. No machine, no service time.

**Crispy pork (ready-made, fresh, impact 2, wholesale event group meat):** `crispy_pork_regular` 2★ 280 THB/kg, `crispy_pork_lean` 3★ 360 THB/kg. The three crispy-pork menus use 46 / 52 / 75 g (0.8 × the raw belly in the file). Their reference prices therefore differ from the file: ขนมจีนน้ำเงี้ยวหมูกรอบ 47 → 59, ข้าวหมูกรอบผัดคะน้า 44 → 59, ข้าวกะเพราหมูกรอบไข่ดาว 47 → 68 THB; the other 87 menus match the file.

# 23. Install points per shop size — AUM2-CHG-168

Positions locked by Aum on 2026-12-07 on the redrawn scenes (`data/shop_layouts.json`); what each point takes decided the same day (`aum2-shop-size/points-v8/point-rules-proposal-v1.md`, `tables-and-support-proposal-v1.md`). Every business uses the same points of its shop size.

| Point | Takes | 10 m² | 20 m² | 40 m² | 80 m² |
|---|---|---:|---:|---:|---:|
| Kitchen counter (`counter_N`) | the business's counter machines and extras: grill, espresso machine, blender, cold-press juicer, ice shaver, foam mixer, toaster, mortar | 4 | 9 | 10 | 14 |
| Support slot on the kitchen counter (`support_N`) | the 24 small items (scale, queue caller, order tablet, fan, open sign, award, lucky cat, plant), nothing else | 0 | 1 | 2 | 2 |
| Cash counter (`cash_1–3`) | the same 24 small items | 3 | 3 | 3 | 3 |
| Stove (`stove_N`) | gas stoves; shown only in businesses that cook on a stove | 1 | 2 | 4 | 4 |
| Fridge / storage cabinet (`fridge`, `dry`) | one fridge, one cabinet | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 |
| Dish set / dishwasher / tables | only where the branch sells dine-in | — | 1 / 1 / 3 | 1 / 1 / 6 | 1 / 1 / 12 |

The number of production machines is not capped: a machine still works only with an operator (§2), so the staff slots of the size (2 / 4 / 6 / 9) are the real limit. A shop opens with at least one working production machine. A 10 m² shop has one stove point, so a stove-only business there runs one stove (Aum 2026-12-07: the cabinet point stays a cabinet).

Pictures (`tools/import_equipment_pictures.py`, `data/equipment_pictures.json`): each machine is drawn from four sides; a point shows the side that faces the camera. Real size = metres per picture pixel × scene pixels per metre of the size (438 / 336 / 252 / 172); the item sits in the middle of its slot, floor items against the wall. The 24 small items have no new pictures yet and show their name.

