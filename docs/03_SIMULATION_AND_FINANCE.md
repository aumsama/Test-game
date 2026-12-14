# Simulation & Finance Specification

> **AUM2-CHG-062 active rules:** Fresh Ingredient outside compatible Fresh Storage at Closing 24:00 expires and posts Waste, including Fresh in Central Inventory Bag. Fresh duration comes from F01–F05; Dry Ingredient / Packaging do not expire. Packaging is purchased into inventory and included in COGS when consumed; never deduct Cash again at sale. Storage capacity is kg-eq only. Model-specific equipment Fuel is an operating expense; no Fuel Inventory is created.

> **AUM2-CHG-030:** The active trial uses whole-baht postings, hourly fulfilment limits, current utilities and subscription settlement, with a two-page Daily Report.

> **AUM2-CHG-036:** All three starting businesses produce during opening under the [work and installed-model capacity contract](02_BUSINESS_MARKET_AND_WORLD.md#production--preparation-policy--core-v1).

> **Approved D02 design pending integration (AUM2-CHG-010):** See the Global Clock & Branch Operating Schedule register below. It is the approved target direction, not yet an executable GameState/Engine/UI change. Branch schedule persistence still requires GameState integration. CHG-031 confirms the 2-hour market visit, pre-simulation responsibility lock, and use of existing EquipmentOperatingHours for preparation utilities; see below.

---

# Approved D02 Design — Global Clock & Branch Operating Schedule (Pending Integration)

> **สถานะ: APPROVED DESIGN — PENDING INTEGRATION (AUM2-CHG-010).** หัวข้อนี้บันทึกแนวทางที่เจ้าของโครงการอนุมัติแล้ว แต่ยังไม่ใช่การเปลี่ยน GameState, Engine, UI หรือ Balance Config ที่พร้อม Implement. ตารางทุกสาขาใช้ Global Clock เดียวกันและ Engine จำลองเวลาเปิด–ปิดตามตารางของสาขา.

## A. Approved design decisions

1. **Global Clock เดียว:** ทุกสาขาใช้ Game Clock ชุดเดียวกันของ Career. เวลาในเกมเดินเป็นรายชั่วโมง (00:00–24:00) ไม่สร้าง Clock อิสระต่อสาขา และไม่จำลอง Timeline รายวินาที/นาที.
2. **Branch Operating Schedule:** แต่ละสาขามีตารางเวลาเปิด–ปิดของตนเองใน Global Clock เดียวกัน ตาม CHG-039 ให้แสดงช่วง `allowedHours` ของทำเลก่อนและให้ผู้เล่นเลือกเวลาเปิดกับเวลาปิดเอง ตารางของสาขาใช้ค่าที่ผู้เล่นยืนยันตาม [หน้าเวลาเปิด–ปิดร้าน](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#branch-hours-screen)
3. **Persistent schedule:** ตารางที่กำหนดให้สาขาใช้ต่อเนื่องในวันถัด ๆ ไปจนกว่าเจ้าของจะเปลี่ยน ไม่ต้องตั้งใหม่ทุกวัน.
4. **Bulk convenience:** ผู้เล่นสามารถคัดลอกตารางจากสาขาหนึ่งไปใช้กับอีกสาขาได้ เพื่อลดงานซ้ำเมื่อมีหลายสาขา. การคัดลอกเป็นการช่วยตั้งค่า ไม่ใช่การผูกตารางสาขาให้เปลี่ยนตามกันตลอดเวลา เว้นแต่จะออกแบบเพิ่มเติมภายหลัง.
5. **Automatic branch simulation:** เมื่อผู้เล่นกด **เปิดร้าน** Engine ใช้ Global Clock ตรวจตารางของแต่ละสาขาและจำลองเฉพาะสาขาที่อยู่ในเวลาทำการโดยอัตโนมัติ. ผู้เล่นไม่ต้องกด Start/Stop แยกทุกสาขา.
6. **Location constraint:** ตารางสาขาต้องอยู่ภายใน `allowedHours` ของ Location ที่สาขานั้นตั้งอยู่. `allowedHours` เป็นข้อจำกัดของทำเล ไม่ใช่ตัวกำหนด Demand Profile.
7. **Demand and costs:** Demand คำนวณตามข้อมูลรายชั่วโมงของ Location / Segment / Business และเฉพาะช่วงที่สาขาเปิด. ค่าใช้จ่ายที่สเปกระบุว่าคิดตาม Open Hours หรือ Equipment Operating Hours ยังคงใช้ฐานเวลาของรายการนั้น ห้ามนำค่าเช่ารายวันไปคิดซ้ำเป็นรายชั่วโมง.
8. **One shared day flow:** ผู้เล่นเตรียมการตัดสินใจของสาขาก่อนเริ่มวัน จากนั้นกด **เปิดร้าน** หนึ่งครั้ง. ทุกสาขาเดินไปพร้อม Global Clock และสรุปผลตาม Daily Simulation Lifecycle เดียวกัน.

## B. Scope and boundaries

- รองรับตั้งแต่หนึ่งสาขาจนถึงหลายสาขา โดยไม่เพิ่ม Game Clock ต่อสาขา.
- การตั้งเวลาแยกตามสาขาเป็นข้อมูลการดำเนินงานของ Branch; รายละเอียด schema และการ migration ไปยัง GameState ยังไม่ถูกอนุมัติใน Change นี้.
- กิจวัตรเริ่มเวลา 05:00 ตามหัวข้อ Fixed Daily Routine. การจัดซื้อ การเตรียมร้าน การนอน และ Stamina ใช้เวลาและกิจกรรมของตัวละครใน Global Clock เดียวกัน.
- ไม่เพิ่มระบบค่าปรับเปิดร้านนอกเวลา; การป้องกันทำผ่าน validation ของ `allowedHours`.
- ไม่กำหนดเวลาทำการบังคับตามประเภทธุรกิจเป็นกฎกลาง. ผู้เล่นเลือกตารางสาขาภายในข้อจำกัดของทำเล.

## C. Unresolved — do not infer during implementation

1. **Schedule edit lock:** จุดเวลาที่ผู้เล่นแก้ตารางได้และผลของการเปลี่ยนตารางหลังเริ่มวัน ต้องระบุร่วมกับ Daily Simulation Lifecycle. หลักการที่อนุมัติคือการตัดสินใจของวันถูก Lock เมื่อกดเปิดร้าน; รายละเอียด UX/การตั้งค่าล่วงหน้าต้อง Integration.
2. **Schedule copying validation:** การคัดลอกตารางไปยังสาขาที่มี `allowedHours` ต่างกันยังต้องกำหนดวิธีจัดการ ตารางครั้งแรกของสาขาให้ใช้ขั้นตอนเลือกเวลาใน CHG-039
3. **Branch state / concurrency:** รูปแบบเก็บตารางและสถานะสาขาใน GameState, Save/Load, Auto Save และลำดับการจำลองรายชั่วโมงหลายสาขา ต้องกำหนดใน Integration Design.

## D. Integration gate

ก่อน Implement ต้องตรวจและปรับ Specification ที่เกี่ยวข้องร่วมกันอย่างน้อย:
- `03_SIMULATION_AND_FINANCE.md`: Global Clock, daily preparation, Stamina, daily lock, Open Hours, accounting and close-day sequence.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: GameState branch schedule, persistence, UI setup/copy, validation and Save/Load.
- `02_BUSINESS_MARKET_AND_WORLD.md`: Location `allowedHours`, hourly traffic and demand gating.
- `06_BALANCE_CONFIG_V1.md`: Location and Equipment hourly operating/utility cost definitions.
- `AUM2_CHANGELOG.md`: record the subsequent integration decision and its tests.

**Out of scope of CHG-010:** changing GameState schema, implementing a new Time Engine, changing daily simulation order, changing preparation/Stamina rules, changing rates or Balance Config values, adding branch staffing automation, changing Demand formulas, or modifying game code.

---

# Multi-branch design — approved by Aum 2026-12-02 (AUM2-CHG-134 onward)

> **Status:** owner-approved design. AUM2-CHG-134 built the branch storage; AUM2-CHG-135 built point 1 (opening a new branch), the player's one branch (point 3), per-branch job candidates (from point 4) and the many-branch selling day and Daily Closing (point 10); AUM2-CHG-136 built moving employees, the waiting list and the wage-request rule (point 4, points 14–16); AUM2-CHG-137 built relocation and closing (points 5–6, points 17–18); AUM2-CHG-138 built events by scope and the new news card (point 8, points 19–21). Every part of the design is now built. Full wording with screens: `/mnt/project-files/aum2-multibranch/multibranch-design-v1.md` (project files, approved 2026-12-02 20:14 BKK).

1. **Opening a new branch:** allowed once the career has played 30 days (from day 31) and cash is at least 100,000 THB at confirmation; the 100,000 THB is a condition, not a fee. The player picks the business, a Market Area (one player branch per Area, file 02), a shop size allowed by the business's takeaway / dine-in tag (AUM2-CHG-152) and a shop name, then pays the deposit (30 × the shop's rentPerDay, NEG applies). Rent accrues from that day. A new branch starts empty: reputation 0, default theme, starting installation points, no manager or employees. It gets the 7-day grace from branch-level random events.
2. **Shared vs per branch:** cash, loans, bank credit, credit score, the player (stamina, Traits, portrait), the Central Inventory Bag, the Global Clock and country-level events are shared. Shop name, business, province, Market Area, rent and deposit, equipment, installation points, theme, warehouse, finished goods, menu, recipes, prices, toppings, schedule, marketing, reputation, manager, employees, duties, branch-level events and the yearly rent raise (counted from the branch's own opening day) belong to each branch.
3. **Player skills:** FOOD and SER of the player count only at the branch the player manages (averaged with that branch's working employees as today); the player's other Traits (NEG, PROC, ADM, OPS, END, MKT, LEAD) apply to every branch. The player uses stamina and runs machines only at the branch they manage.
4. **Employees:** each branch has its own job candidates (3 a day, different people per branch) and its own slots. Employees can move between branches during Daily Preparation, start work at the new branch the same day, keep any training in progress, and lose their machine duties. Employees of a closed branch wait in one career-wide **waiting list**: no wage, morale −2 a day, they quit at 0; from there they can be sent to a branch or let go. Wage requests at branches with an employee manager are decided by one career-wide rule the player sets (always accept — default — or always refuse); at the branch the player manages the card appears as today.
5. **Relocation:** keeps the business type. The old deposit is refunded in full and the new one paid; equipment, warehouse stock, finished goods, menu, prices, employees, manager, upgrade level and theme move along free; reputation resets to 0; the branch cannot sell on the moving day; the new Area's rent applies from that day; the schedule is fitted into the new `allowedHours`.
6. **Closing a branch:** not allowed for the last branch. The deposit is refunded; equipment and ingredients go to the Central Inventory Bag (equipment that does not fit is sold at the normal equipment sale price, listed on the confirmation first); finished goods are discarded; employees go to the waiting list; upgrades and theme are lost; rent stops that day.
7. **Ingredients:** bought at the wholesale market into the Central Inventory Bag and moved into each branch's warehouse by the player; central procurement comes later.
8. **Random events by scope (built in AUM2-CHG-138, see points 19–21):** country (calendar, economy, all wholesale events, electricity cost, bank interest), province (weather rolled per province each morning, flood, earthquake, tourism peak) and branch (local customer events, in-shop events, staff events, rent raise). Branch-level events roll per branch at today's chances; the 3-active and one-customer-event limits count per branch. The morning news card stays short whatever the branch count: country news, the player's province and the player's branch in full; other provinces and branches in one drop-down bar with one line each (Aum, 2026-12-03 01:06 BKK). With one branch the card stays as before.
9. **Branch storage (built in AUM2-CHG-134):** `GameState.branch` is the branch being looked at and `GameState.otherBranches` holds the rest; every engine step works on `branch`. Shop name, business, province, Market Area, installation points and theme live on the branch. Saves made before CHG-134 move these fields into branch 1 on load; the owned-Area list is read from the branches. Random events, the day in progress and the last Daily Report stay career-level until their own change sets.
10. **Many-branch selling day and Daily Closing (built in AUM2-CHG-135):** one เปิดร้าน button opens every branch that is ready, each at its own opening hour; a branch that is not ready (no manager, menu, stock or working machine) stays closed that day and still pays its rent. The Global Clock is shared: each hour every open branch sells, the clock moves once, and the player's stamina drops only when the player's branch sold that hour. The player's tiredness slows only the player's branch, and running out of stamina closes only that branch; the others sell until their own closing hour. Branches cannot be switched while the shops are open. At Daily Closing each branch closes its own books (stock, sales, waste, depreciation, fuel and utilities, rent, delivery fee, wages, marketing, operating profit, employee morale), branch by branch in branch-number order; operating bills, debt, bank credit and the credit score are paid once for the whole career in the existing order. The Daily Report shows all branches together and, with more than one branch, each branch's own figures (`DayReport.branches`, same field names). Game Over's "cannot make one set" and "no equipment left" check every branch, and the bank's seizure takes the most valuable equipment from any branch. Random events happen at their own level (AUM2-CHG-138, points 19–21). The yearly rent raise of a branch opened later counts full years from its opening day.
11. **The player's branch (built in AUM2-CHG-135):** `GameState.playerBranchId` (missing = branch 1) is where the player works. Taking the manager's post of another branch moves the player there and leaves the branch the player managed without a manager (the game asks first). At other branches the shop's FOOD and SER come from the working employees alone (0 when nobody working has the skill), the player is not counted as a machine operator, and the player's stamina is not used.
12. **Opening a new branch (built in AUM2-CHG-135):** สาขาทั้งหมด → เปิดสาขาใหม่ → business → Market Area (Areas the career already has cannot be chosen) → shop name and confirmation (rent, deposit after NEG, cash now and after). The deposit is paid at once (ledger `area_deposit` with the branch id); the new branch gets the next branch number, `openedDay`, no manager and the Area's allowed hours as its schedule, and becomes the branch being looked at. The player stays at their own branch.
12a. **Shop Takeover and Brand Inheritance (built in AUM2-CHG-186):** During เปิดสาขาใหม่ only (never New Game or Relocation), each open Market Area tier card rolls a deterministic weekly takeover listing (`generateTakeoverOffer`, 70% chance per 7-day week) in one of 3 used-equipment packages: ชุดประหยัด (`budget`, 25–45% book value), ชุดพร้อมขาย (`ready`, 50–75%), or ชุดอัปเกรด (`upgraded`, 60–85%), excluding the 24 hidden `SUPPORT_FAMILIES` items. All counters (`4×2` / `2×2` within the shop's counter quota) and equipment (countertop on `2×2` slots, wall dish set, floor machines/storage, and dine-in tables for dine-in businesses ≥ 24 m²) are pre-placed collision-free on the 40 cm angled shop grid clear of the `3×3` entrance. Confirming on `ShopNameScreen` shows ค่าเซ้งอุปกรณ์และเคาน์เตอร์ separately from มัดจำพื้นที่ (deposit keeps NEG and growth investor −10% perk), deducts both from cash (ledger `shop_takeover`), and installs the used assets with accurate `originalPurchasePriceThb` / `bookValueThb` / `accumulatedDepreciationThb`. On `ShopNameScreen`, whenever at least one existing open branch shares the same `businessTypeId`, the player may choose ใช้แบรนด์เดิม (defaulting to the highest 7-day sales branch, with a selector to switch to any same-type branch) or ตั้งแบรนด์ใหม่ (`+0`). Choosing ใช้แบรนด์เดิม locks `Branch.brandLaunch` (`brandName`, `sourceBranchId`, `signatureProductId`, `reputationBonus = min(10, floor(signatureUnits7d / 20))`, `daysLeft = 14`, `startedDay = null`) onto the new branch at opening so later relocation, rename, or closure of the source branch never revokes it, and automatically deletes `Branch.brandLaunch` once the 14 days expire to keep saves compact. The bonus works both before and after company registration whenever `daysLeft > 0` and the signature menu has a recipe, sell price > 0, and is not in `Branch.policy.closedMenus`; the 14-day countdown begins on the branch's first open selling day and is shown in การตลาด → ภาพรวม.
13. **Job candidates per branch (built in AUM2-CHG-135):** each branch draws its own three candidates a day from the save's seed, the day and the branch number; branch 1 keeps the candidates it always had, other branches' ids carry the branch number so the same person can never be hired twice.
14. **Moving an employee (built in AUM2-CHG-136):** in a branch's พนักงาน tab each employee card has ย้ายสาขา (shown when the career has two or more branches). It works only before the shops open; the player picks a branch that has a free employee slot (that branch's shop size counts, AUM2-CHG-155). The move is free and the employee works at the new branch the same day. Morale, skills, training in progress, wage raises and the day's bonus go with them; their machine duties at the old branch are cleared. Moving the manager asks first and leaves the old branch without a manager; at the new branch they are an ordinary employee. A person hired anywhere in the career cannot be hired again from a morning list.
15. **Employees waiting for a branch (built in AUM2-CHG-136):** `GameState.waitingStaff` is one list for the whole career (filled when a branch closes, design step 4). Each person shows name, skills, morale and days waited, with ส่งเข้าสาขา (before the shops open, into a branch with a free slot, works there the same day) and ให้ออก (free, at any time). Waiting people get no wage; each Daily Closing their training goes on and their morale falls by 2 (`staff.json` `morale.waitingDay`); at 0 they quit, and the Daily Report names them (`DayReport.waitingQuit`).
16. **Wage-request rule (built in AUM2-CHG-136):** with two or more branches, set the career-wide `GameState.managerWageRule` (missing = agree) below the manager card in การบริหาร → พนักงาน: ผู้จัดการยอมขึ้นค่าจ้างเสมอ or ผู้จัดการไม่ขึ้นค่าจ้าง (AUM2-CHG-217). Each morning, every branch other than the player's whose manager is an employee rolls wage requests with the same chance and wait as the player's branch (one a branch a morning) and the manager answers at once: agree = wage +50 THB and morale +2, refuse = morale −5. No card waits for the player; the staff tab shows how many were raised or refused this morning. At the branch where the player works the choice card appears as before. A request answered after the employee moved still reaches them.
17. **Relocation (built in AUM2-CHG-137):** การบริหาร → ภาพรวม → ทำเลร้าน → ย้ายร้าน, before the shops open, with or without other branches. The player picks a province, Market Category, a shop size allowed by the business's tag (AUM2-CHG-152) and an Area for the same business (Areas the career already has cannot be chosen); the confirmation shows the old and new Area, both rents, the old deposit refunded, the new deposit (after NEG) and cash after. Confirm is refused when cash plus the refund cannot pay the new deposit. The branch keeps everything; `Branch.depositThb` holds the deposit now paid (branch 1 and older branches fall back to their last `area_deposit` ledger entry); `Branch.relocatedDay` keeps it closed that day (refusal `relocated`, ย้ายร้านวันนี้) and the new Area's rent is paid at that day's closing. A saved schedule is fitted into the new allowed hours, or cleared when it no longer fits. Ledger: `area_deposit_refund`, `area_deposit`, `branch_relocated`. The game stores no reputation that grows over time, so nothing else resets (equipment reputation goes with the equipment, a running influencer keeps running).
17a. **Moving to a smaller shop (built in AUM2-CHG-156, shop-size design §2 approved 2026-12-05):** equipment on a point the new size does not have goes into the Central Inventory Bag, or is sold at the normal equipment sale price when the bag is full. Every point except the dine-in points is the same in every size for now, so only tables, the dish set and the dishwasher can lose their point: table points `table_1`…`table_N` keep the lowest numbers, and a 10 m² shop has no table, dish set or dishwasher point. When the branch has more employees (besides the manager) than the new size's staff slots, the confirmation lists them and the player picks exactly as many as the slots to stay (`RelocateInput.keepEmployeeIds`; default the first hired); the others go to the waiting list like a closed branch's staff (no wage, morale −2 a day). Fridge and dry cabinet points are the same in every size, so no stock moves. `downsizePlan` gives the confirmation its lists.
18. **Closing a branch (built in AUM2-CHG-137):** ทำเลร้าน → ปิดสาขา (grey with one branch or once the shops open). The confirmation lists the deposit refunded, what goes into the Central Inventory Bag, equipment sold because the bag is full (with prices), stock thrown away because the bag is full (with value), finished goods thrown away, employees going to the waiting list, that upgrades and theme are lost, and, at the player's branch, that the player must pick a branch to run. Bag order (Aum, 2026-12-03 00:00 BKK): ingredient and packaging stacks first (a kind already in the bag needs no slot), then equipment; equipment that does not fit is sold at the normal equipment sale price; stock that still does not fit is thrown away. The branch then disappears: its rent stops that day and it has no Daily Closing. If the player worked there, `GameState.playerBranchId` becomes null (the player's FOOD / SER / stamina count nowhere) until the player takes a manager's post. The next branch number is one past the highest ever used, so a closed branch's id is never given again. The Daily Summary's cash flow shows เงินประกันที่ได้คืน and เงินประกันที่จ่าย on days a branch opens, moves or closes (`DayReport.depositRefundThb` / `depositPaidThb`).
19. **Event levels (built in AUM2-CHG-138):** each random event in `data/events.json` has `scope`. Country: economic_stimulus, market_down, economic_crisis, epidemic, health_trend, the six wholesale events, energy_cost, plus calendar events and the interest change. Province: tourism_peak, flood, earthquake. Branch: food_festival, sports_event, viral_trend, high_competition, traffic_jam, long_queue, power_outage, water_outage, damaged_goods, theft, staff_sick, high_morale, plus the rent raise and wage requests. A stored event carries `provinceId` or `branchId` (neither = country); a branch sees country events, its province's and its own. Each morning every event of the catalog, in catalog order, rolls once for the country, once for each province with a branch, or once for each branch, at its normal chance. The 3-event cap, one event per group and one customer change at a time count per branch, country and province events counting at every branch they touch; a country or province event may start while at least one branch it touches has room (Aum, decision card 2026-12-03 00:23 BKK), so a full branch can get a fourth. The 14-day repeat wait counts per place (`lastEnded` keys `id`, `id@province`, `id@branch`). A branch opened during the career has no bad branch event in its first 7 days. Conditions read the branch concerned (its menu, fridge, staff, schedule, yesterday's sales from `DayReport.branches`; high morale's 3 profitable days in a row read the branch's own `profitStreakDays`, updated at each closing from its operating profit while the career has more than one branch, and the career's daily closings with one branch); late delivery picks from the recipes of every branch. Spoiled stock is kept per branch (`EventsState.wasteToday.byBranch`), sick staff from any branch go in one list, and theft takes 5% of that branch's sales (ledger `event_theft` with `branchId`). Events of a closed branch end with it. Each branch's rent raise is announced on its own anniversary (branch 1 keeps the career's).
20. **Weather per province (built in AUM2-CHG-138):** every province rolls its own weather each morning with the same seasonal chances; `GameState.homeProvinceId` (the province the career started in) keeps the career's original roll. A branch sells with its own province's weather; flood needs heavy rain or storm in its province; damaged goods' hot-weather chance uses the branch's province.
21. **The Wholesale Market (built in AUM2-CHG-138):** one market for every branch (Aum, 2026-12-03 01:13 BKK): prices and goods that cannot be bought follow only country events, so every branch and every player sees the same prices; province and branch events never change them. Flood only closes the shops in its province for 2 days and no longer raises wholesale prices (Aum, 2026-12-03 01:14 BKK). The trip time still follows the player's branch (a traffic jam there adds 1 hour); with the player at no branch, the branch being looked at. One branch: the same as before except the flood price rise.

# Approved D02 Refinement — Fixed Daily Routine, Branch Opening & Manager Presence (Pending Integration)

> **สถานะ: APPROVED DESIGN — PENDING INTEGRATION (AUM2-CHG-011).** ข้อกำหนดนี้ปรับรายละเอียดจาก CHG-010 และมีลำดับอ้างอิงเหนือกว่าส่วนที่ขัดกันในทะเบียน CHG-010. ยังคงใช้ Global Clock เดียว แต่เปลี่ยนเป็นเวลาเปิดแยกสาขาและเวลาปิดรอบวันที่ 24:00 ร่วมกันทุกสาขา. ยังไม่ใช่การอนุมัติ GameState schema หรือ Engine implementation.

## A. Approved daily routine

1. **24:00 — End of day:** ทุกสาขาหยุดขายและปิดการดำเนินงานประจำวัน จากนั้นเข้าสู่ Daily Closing, รายงาน และบันทึกข้อมูล.
2. **05:00 — Wake:** ตัวละครตื่นเวลา 05:00.
3. **05:00 onward — Market / procurement:** ผู้เล่นเข้าหน้าตลาดผ่าน UI เพื่อซื้อวัตถุดิบ. ไม่มีการเดินทางหรือ Travel UI แต่การเข้าตลาดไม่ใช้เวลา Global Clock (0 ชั่วโมง ตั้งแต่ 2026-12-07) เข้าซ้ำได้อิสระก่อนเปิดร้านของวัน.
4. **Daily setup:** ตรวจสต็อกและตั้งค่าร้านก่อนเวลาเปิด กิจกรรมจัดซื้อใช้ Global Clock ตามเดิม ธุรกิจเริ่มต้นผลิตสินค้าระหว่างเปิดขายตาม CHG-036
5. **07:00 — Earliest opening:** สาขาเริ่มเปิดได้ตั้งแต่ 07:00 เป็นต้นไป.
6. **Branch-specific opening:** ผู้เล่นกำหนดเวลาเปิดแยกแต่ละสาขาได้ เวลาเปิดต้องไม่ก่อน 07:00 และต้องผ่านข้อจำกัด `allowedHours` ของทำเลเมื่อมีการกำหนดข้อมูลทำเล.
7. **24:00 — Common closing boundary:** ทุกสาขาปิดพร้อมกันเมื่อถึง 24:00 และไม่มีสาขาใดเปิดข้ามไปวันถัดไปในรอบเดียวกัน.

## B. Approved player / manager responsibility

1. เกมเป็น Point-and-Click management simulation. ผู้เล่นเปลี่ยนฉาก/หน้าจอด้วย Dashboard, การ์ดสาขา และเมนูภายในร้าน ไม่มีการเดินตัวละคร ไม่มีพิกัด/ระยะทาง และไม่มี Travel UI.
2. การจัดการสาขาทำผ่านเมนู เช่น พนักงาน, ผู้จัดการ, วัตถุดิบ, สินค้า/การผลิต, เวลาเปิดร้าน และรายงานสาขา.
3. ผู้เล่นเลือกตนเองเป็นผู้รับผิดชอบสาขา หรือเลือกพนักงานที่ได้รับแต่งตั้งเป็นผู้จัดการประจำสาขา.
4. สาขาเปิดดำเนินงานได้เมื่อมีผู้รับผิดชอบอย่างใดอย่างหนึ่ง: (a) ผู้เล่นรับผิดชอบสาขานั้น หรือ (b) มีผู้จัดการประจำสาขาที่ได้รับมอบหมาย.
5. การเปลี่ยน Player Responsibility และการแต่งตั้ง/เปลี่ยน Employee Manager ทำได้เฉพาะช่วง Daily Preparation ก่อนกดเปิดร้านเท่านั้น. ผู้เล่นต้องแต่งตั้งผู้จัดการให้สาขาเดิมก่อนออกไปดูแลสาขาอื่น.
6. การดู Dashboard, รายงาน หรือหน้าจอสาขาอื่นก่อนกดเปิดร้านไม่ใช่การย้ายความรับผิดชอบ เว้นแต่ผู้เล่นสั่งเปลี่ยนผู้รับผิดชอบอย่างชัดเจน. เมื่อกดเปิดร้านแล้ว Player Responsibility และ Manager Assignment ถูก Lock จนถึง 24:00.
7. สาขาที่ไม่มี Player หรือ Employee Manager รับผิดชอบก่อนกดเปิดร้านจะไม่ผ่านเงื่อนไขเปิดร้านและไม่สร้าง Demand / Order / Sales ในวันนั้น. ไม่มีการเปลี่ยนผู้รับผิดชอบกลางวัน.


## C. Location constraints

- 07:00 เป็นเวลาเปิดได้เร็วที่สุดตามกิจวัตร ไม่ได้ยกเลิกข้อจำกัดทำเล.
- `allowedHours` เป็นข้อจำกัดของ Location; หากทำเลไม่อนุญาตให้เปิดในบางช่วง สาขาต้องหยุดขายตามข้อจำกัดนั้น แม้ Daily Cycle จะยังดำเนินต่อถึง 24:00.
- รายชื่อทำเลและเวลาอนุญาตที่เคยยกเป็นตัวอย่างในการสนทนา **ไม่ใช่ข้อมูลทำเลที่อนุมัติใหม่**. ห้ามถือว่าตัวอย่างดังกล่าวเป็น Location Dataset ที่เจ้าของโครงการยืนยัน.
- การกำหนด/ปรับ Location Dataset เป็นงานแยกต่างหาก.

## D. Point-and-Click UI direction

- Dashboard แสดงสาขาของกิจการ; ผู้เล่นกดการ์ดสาขาเพื่อเข้า Branch Management Screen.
- หน้าสาขามีเมนูจัดการ เช่น พนักงาน, ผู้จัดการ, วัตถุดิบ/คลัง, สินค้าและการผลิต, เวลาเปิดร้าน และรายงานสาขา.
- เมนูผู้จัดการให้เลือกตนเองเป็นผู้รับผิดชอบ หรือแต่งตั้งพนักงานเป็นผู้จัดการประจำสาขา.
- ไม่มี UI แผนที่การเดินทาง, การเคลื่อนที่ของตัวละคร, ระยะทาง หรือ Travel Time.
- รายละเอียดหน้าจอและ GameState schema ยังเป็นงาน Integration; รายการเมนูเป็นทิศทางการใช้งาน ไม่ใช่ mockup หรือ schema พร้อม Implement.

## E. Unresolved — do not infer during implementation

1. **Stamina at zero:** ตัวละครหยุดทำงานเมื่อ Stamina เหลือ 0 และเริ่มกิจวัตรวันถัดไปเวลา 05:00.
2. **Sleep / Stamina recovery — APPROVED by CHG-014:** ช่วง 00:00–05:00 เป็นเวลานอน 5 ชั่วโมง. ใช้กฎเดิม `+10 Stamina ต่อชั่วโมงที่นอน` รวมฟื้นได้ 50 Stamina ต่อคืน และ Stamina สูงสุดไม่เกิน 100. กิจกรรมตลาด/จัดซื้อไม่ถือเป็นการนอนและไม่ฟื้น Stamina.
3. **Preparation and equipment hours — RESOLVED by CHG-031:** preparation uses the existing per-model EquipmentOperatingHours and hourly utility values in file 06. No additional utility formula is required.
4. **Manager rules:** คุณสมบัติผู้จัดการ การแต่งตั้ง/ถอดถอน จำนวนสาขาที่ผู้จัดการหนึ่งคนดูแลได้ ค่าจ้าง และผลต่อ Capacity / Quality ยังไม่กำหนด.
5. **Player assignment transitions — RESOLVED by CHG-031:** Player Responsibility / Manager Assignment is finalized before Daily Simulation and locked through 24:00. No mid-day transfer, forced closure, same-day reopening, Queue cancellation or Market Share reallocation is required. The pre-simulation assignment UI and GameState persistence remain Integration work.
6. **Location dataset:** ค่า `allowedHours` ของทำเลจริงยังต้องตรวจ/กำหนดในงาน Location.
7. **Daily Closing / Save boundary:** ลำดับธุรกรรมปิดวัน รายงาน Auto Save และ recovery ต้องกำหนดใน Daily Simulation Lifecycle Integration.

## F. Integration gate

ก่อน Implement ต้องตรวจและปรับ Specification ร่วมกันอย่างน้อย:
- `03_SIMULATION_AND_FINANCE.md`: fixed daily routine, 24:00 closing, 05:00 wake/market, preparation, Stamina, daily accounting.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: Point-and-Click branch navigation, manager assignment UI, branch responsibility state, Save/Load.
- `02_BUSINESS_MARKET_AND_WORLD.md`: Location `allowedHours`, hourly Demand and branch open/closed gating; do not treat conversational example locations as approved data.
- `06_BALANCE_CONFIG_V1.md`: Stamina recovery/drain, preparation and hourly operating-cost rules; values remain unchanged until separately approved.
- `AUM2_CHANGELOG.md`: subsequent Integration change and tests.

**Out of scope of CHG-011:** manager salary/skills/limits, employee roster and staffing formulas, location dataset redesign, travel system, cross-midnight trading, minute-level simulation, new Stamina values, new production values, GameState schema implementation, engine/UI code, and changes to D01 or Quality Preference.

---

# Branch Manager Assignment in Daily Simulation — AUM2-CHG-012

> **OWNER CLARIFICATION — CHG-031:** Assignment and Player Responsibility are pre-simulation decisions. The earlier wording that allowed a responsibility change during an active day is superseded.

- Player รับผิดชอบได้ครั้งละหนึ่งสาขา.
- Employee Manager หนึ่งคนรับผิดชอบได้เพียงหนึ่งสาขา.
- แต่ละสาขามีผู้รับผิดชอบได้หนึ่งราย: Player หรือ Employee Manager.
- หากผู้เล่นย้าย Player Responsibility ไปสาขาอื่นและต้องการให้สาขาเดิมเปิดขายวันนั้น ให้แต่งตั้ง Employee Manager ให้สาขาเดิมก่อน สาขาที่ไม่มีผู้รับผิดชอบจะปิดขายตามกติกาเดิม.
- การเปลี่ยน Player Responsibility / Manager Assignment ทำได้เฉพาะช่วง Daily Preparation ก่อนกดเปิดร้าน.
- เมื่อกดเปิดร้านแล้ว Assignment ทั้งหมดถูก Lock จนถึง 24:00; ไม่มีการย้ายสาขาระหว่างเปิดร้าน.
- การดู Dashboard / รายงาน / ข้อมูลสาขาอื่นไม่เปลี่ยน Player Responsibility.
- สาขาที่ไม่มี Player หรือ Employee Manager รับผิดชอบก่อนเริ่มวันจะไม่เปิดและไม่สร้าง Demand / Order / Sales.
- การปิดสาขาก่อนเริ่มวันไม่ขาย ลบ หรือชำระบัญชีสินทรัพย์/Inventory ของสาขา; ค่าเช่ารายวันยังเป็นไปตามสัญญา.

**ยังเป็น UNRESOLVED:** คุณสมบัติผู้จัดการ, ค่าจ้าง, ตารางงาน/ความครอบคลุม, การรับช่วงเมื่อมีผู้จัดการเดิม, และ GameState/Save integration.

**RESOLVED by CHG-031:** Intra-hour queue cancellation, same-day reopening after a mid-day transfer, and Market Share reallocation after a mid-day transfer are not required because mid-day responsibility changes are not allowed.


# AUM2-CHG-013 — Hourly Simulation Integration (Pending Integration)

> **สถานะ: APPROVED SPECIFICATION — PENDING RUNTIME INTEGRATION (PR #8 merged).** ส่วนนี้กำหนดสัญญาการจำลองรายชั่วโมงของ D02 จากกฎที่อนุมัติแล้ว แต่ยังไม่ใช่การแก้ Engine/GameState จริง. ไม่สร้างการจำลองรายนาที และไม่ปิดประเด็นที่ถูกระบุว่า Unresolved ใน CHG-011/012.

## A. Locked simulation contract

1. **Global Clock เดียว:** Career ใช้ Clock เดียวร่วมกันทุกสาขา. เวลาเดินเป็นรายชั่วโมง; ไม่สร้าง Clock แยกสาขาและไม่จำลองวินาที/นาที.
2. **Daily boundary:** รอบวันสิ้นสุดที่ 24:00 ทุกสาขาหยุดขายและปิดการดำเนินงานของวันนั้นพร้อมกัน. ไม่มีการเปิดข้ามวันในรอบเดียวกัน.
3. **Daily pre-simulation phase:** 05:00 เป็นเวลาตื่นและเริ่มกิจกรรมตลาด/จัดซื้อผ่าน UI; 07:00 เป็นเวลาเปิดสาขาได้เร็วที่สุด. รายละเอียดเวลา/ค่า Stamina ของ Preparation ให้กำหนดในงาน Daily Routine & Preparation แยกต่างหาก.
4. **Branch schedule:** แต่ละสาขามีเวลาเปิดของตัวเอง. เวลาเปิดต้องไม่ก่อน 07:00 และต้องอยู่ภายใน `allowedHours` ของ Location. `allowedHours` เป็นข้อจำกัดการดำเนินงานของทำเล.
5. **Branch responsibility gate:** สาขาดำเนินงานได้เมื่อมี Player รับผิดชอบ หรือมี Employee Manager ประจำตาม CHG-012. พนักงานทั่วไปไม่ทำให้สาขามีสิทธิ์เปิด.
6. **Closed branch:** หากสาขาไม่ผ่านเงื่อนไขการเปิดในชั่วโมงนั้น จะไม่สร้าง Store Demand, Order หรือ Sales สำหรับช่วงที่ปิด.
7. **Automatic multi-branch simulation:** เมื่อกดเปิดร้าน Engine เดินทุกสาขาพร้อมกันตาม Global Clock; ผู้เล่นไม่ต้องกด Start/Stop แยกแต่ละสาขา.
8. **Daily decision lock:** เมื่อกดเปิดร้าน การตัดสินใจที่กำหนดให้ล็อกในวันนั้นจะไม่ถูกแก้กลางวัน. รายละเอียด UX ของจุด Lock และการแก้ Schedule ล่วงหน้าจะอยู่ใน Integration งาน Daily Routine & Preparation.
9. **Transient customers:** Customer objects ถูกสร้างเฉพาะภายในชั่วโมงที่จำลองและไม่ถูกบันทึกข้ามวัน. State ระยะยาวเก็บเป็น Aggregate Branch/Segment state ตามสเปกเดิม.
10. **Deterministic resolution:** ชั่วโมงหนึ่งใช้ลำดับ Engine เดิม: Demand → Product/Basket → Service Capacity → Production Capacity → Stock → Actual Sales → Accounting. ห้ามเพิ่ม random minute simulation.

## B. Hourly branch resolution

ทุกชั่วโมงที่ Global Clock เดินผ่าน ให้ประเมินสาขาแต่ละแห่งตามลำดับ:

```text
Global Clock Hour
    ↓
Branch Eligibility
    ├─ Branch Schedule
    ├─ Location allowedHours
    └─ Player / Employee Manager Responsibility
    ↓
[Closed] → no Store Demand / Order / Sales
    ↓
[Open]
    ↓
Traffic / Segment / SegmentHourlyDistribution / Weather
    ↓
Potential Market Demand
    ↓
Product Preference
    ↓
Potential Product Demand
    ↓
D01 price, active Subscription and Reputation inputs
    ↓
Market Share
    ↓
Store Demand
    ↓
Transient Individual Customers
    ↓
Product / Basket Decision
    ↓
Service Capacity → Production Capacity → Stock / Recipe
    ↓
Actual Sales
    ↓
Hourly operating / financial accumulators
```

กฎนี้เป็นการกำหนด **ลำดับการเรียกใช้ระบบที่มีอยู่แล้ว** ไม่ได้สร้างสูตร Demand, Price, Quality, Queue หรือ Accounting ใหม่.

## C. Responsibility changes during the day

CHG-031 clarifies the daily decision lock:

- Player Responsibility and Employee Manager assignment are completed during Daily Preparation, before the player starts the day's simulation.
- Once the player presses the start/open-shop command, Player Responsibility and Manager Assignment remain locked until the common 24:00 close.
- The player may inspect other branch screens during simulation without changing responsibility.
- No branch handover, forced mid-day closure, queue cancellation or same-day reopening occurs due to Player Responsibility changes during active simulation.

Therefore, no intra-hour Queue handling or Market Share reallocation rule is needed for a mid-day responsibility transfer in V1. Do not implement a mid-day transfer workflow.


## D. Costs and Stamina boundary

- Open Hours และ Equipment Operating Hours ที่เกิดจากการเปิด/ใช้งานจริงยังใช้ฐานชั่วโมงเดิม.
- Rent per Day ไม่ถูกคูณซ้ำเป็นรายชั่วโมง.
- Utilities ใช้ปริมาณพื้นฐานช่วงเปิดและปริมาณอุปกรณ์ตามชั่วโมงใช้งานจริงจาก Balance Config.
- Stamina ถูกส่งต่อเป็น input/output ของ Simulation Engine แต่ **Preparation, Sleep Recovery และ Actor-specific Stamina ของ Player/Manager ยังไม่ถูกตัดสินใหม่ใน CHG-013**.
- ไม่ถือว่าการเปิดสาขาหลายสาขาทำให้ Player Stamina ถูกหักซ้ำหลายครั้งโดยอัตโนมัติ.

## E. End-of-day handoff

เมื่อ Global Clock ถึง 24:00:

```text
All Branches Stop
→ finalize hourly accumulators
→ Daily Closing / Accounting
→ Daily Report
→ Save / Auto Save
→ Next Day
```

CHG-013 กำหนดเพียง **จุดส่งต่อ** ไปยัง Daily Closing เท่านั้น. รายละเอียดลำดับบัญชี การจ่ายเงิน Daily Report และ Save/Recovery จะถูกกำหนดในงาน Daily Closing & Accounting.

## F. Explicit non-goals

CHG-013 ไม่กำหนดหรือเปลี่ยน:

- สูตร Price / Market Share / Reputation ของ D01
- Ingredient / Recipe / Food Quality
- Customer Segment data
- Manager salary / qualification / schedule
- Preparation duration
- Sleep/Stamina recovery
- Location Dataset `allowedHours` values
- Intra-hour Queue handling after immediate closure — RESOLVED by CHG-031: mid-day Player Responsibility changes are prohibited, so transfer-triggered immediate closure does not occur.
- Market Share reallocation after mid-day branch closure — RESOLVED by CHG-031 for the same reason.
- GameState schema migration
- Save/Load implementation
- Equipment replacement accounting

---

# AUM2-CHG-014 — Daily Routine & Preparation Integration (Pending Integration)

> **สถานะ: APPROVED SPECIFICATION — PENDING RUNTIME INTEGRATION (PR #9 merged).** ส่วนนี้เชื่อมกิจวัตรประจำวันที่อนุมัติแล้วเข้ากับ Daily Simulation โดยไม่เพิ่มกฎเวลาใหม่หรือเปลี่ยนค่าดุลยภาพ; ข้อขัดแย้ง Stamina=0 และ Readiness Gate ได้รับการตัดสินตามมติของเจ้าของโครงการที่บันทึกไว้ด้านล่าง.

## A. Locked daily sequence

```text
24:00  End of day / all branches close
↓
00:00–05:00  Rest / sleep interval
↓
05:00  Wake
↓
05:00 onward  Market / procurement via UI
↓
Branch setup and stock check
↓
07:00  Earliest branch opening
↓
Branch-specific opening schedule + allowedHours + responsibility gate
↓
Hourly Simulation
↓
24:00  Common close
```

- 24:00 is the common end-of-day boundary already locked by D02.
- 05:00 is the normal wake point already locked by D02.
- 05:00 onward allows market/procurement through UI; there is no movement/travel simulation, but each market visit consumes 2 hours of Global Clock time under CHG-031.
- The 05:00–07:00 window is available for procurement and setup. Production for the starting businesses runs during opening.
- 07:00 is the earliest branch opening; each branch may use its own approved opening time subject to `allowedHours`.

## B. Preparation contract

1. A separately specified preparation activity uses the preparation rules below.
2. `BASE_PREPARATION_STAMINA_DRAIN_PER_HOUR = 7` remains the existing Balance Config V1 base. CHG-014 does not change this value.
3. END may modify Stamina usage when the Character is the actor performing the preparation activity, according to the existing trait rule. CHG-014 does not invent a new END formula.
4. Equipment operating time and utility consumption associated with preparation use the existing EquipmentOperatingHours and per-model hourly usage in file 06. Count actual equipment operating hours during preparation as well as during shop opening; do not add a new utility formula or duplicate equipment expense.
5. Preparation may require more time than the normal 05:00–07:00 preparation window. CHG-014 therefore does **not** assume that every production task must finish within two hours.
6. **Readiness Gate:** Check required installed equipment, the branch schedule, Location `allowedHours` and Player/Manager responsibility. Incomplete or unstaffed points contribute zero production capacity that hour.

## C. Business-specific preparation boundary

- `boxed_meal`: produces during opening, in boxes, under installed-equipment and operator limits. Apply existing accounting to applicable waste.
- `pork_skewer`: no finished product is pre-defined; grilling occurs as Batch production during open operation according to Demand/Order under the existing rule.
- `smoothie`: prepared to Order under the existing rule.

CHG-014 does not change recipe quantities, ingredient quality, food quality, purchase units, production capacity, or integer-quantity rules.

## D. Stamina boundary

Existing V1 rules remain unchanged:

- Maximum Stamina remains 100.
- Normal open-shop work uses the existing hourly Stamina rule.
- Preparation uses the existing base drain of 7 Stamina per preparation hour before any approved actor modifier.
- Market/procurement is not treated as sleep and does not restore Stamina.
- Stamina effects below 30 and the `0 = cannot continue working` rule remain Balance Config rules.

When Stamina reaches 0, the actor stops work and the existing automatic branch-closure rule applies. The next daily routine starts at 05:00.

## E. Daily lock boundary

Daily decisions that are already defined as pre-simulation decisions are completed before the hourly simulation begins. The exact UI lock point for each decision is not expanded here.

At minimum, the following are treated as pre-simulation setup inputs:

- Market / procurement decisions (each market visit consumes 2 Global Clock hours)
- Installed equipment and production staff assignments
- Branch opening schedule
- Branch responsibility / manager assignment state
- Pricing / operating setup already defined by the current build scope
- Advertising / Marketing offers and channel activation state

After the daily simulation starts, CHG-013 remains authoritative: the Engine advances by Global Clock hour and does not introduce minute-level editing.

## F. Explicit non-goals

CHG-014 does not define:

- a new Stamina recovery formula (the existing +10 per sleep hour rule is used)
- partial preparation / unfinished batch carry-over across days
- a hard maximum preparation duration
- new production capacity values
- new ingredient or recipe quantities
- manager-specific preparation rules
- new equipment operating-cost values
- Daily Closing transaction order
- Save/Load implementation

---

# หนี้ 5 ล้านบาท

## สัญญาเงินกู้

ต้นเงิน

```text
5,000,000 บาท
```

อัตราดอกเบี้ย

```text
15% ต่อปี
```

ใช้ระบบ **ลดต้นลดดอก**

```text
DailyInterest =
OutstandingPrincipal × 0.15 / 365
```

ดอกเบี้ยค้างไม่ทบเข้าเงินต้น

```text
PastDueInterest += UnpaidInterest
```

ห้ามทำ

```text
Principal += PastDueInterest
```

---

# ความยากของ Career — ระยะเวลาชำระหนี้

ความยากมาจากระยะเวลาชำระหนี้ซึ่งกำหนดภาระที่ถึงกำหนดต่อวัน

เลือกระยะเวลาชำระหนี้ใน **ฉากธนาคารหลังยืนยัน Starting Traits จากแบบสำรวจ 9 ข้อ** ผู้เล่นยืนยันแผนก่อนเข้าสู่หน้าเลือกธุรกิจแรก

## 1. Financial Pressure — ระยะเวลาชำระหนี้

หน้าฉากธนาคารแสดงยอดชำระวันแรกโดยประมาณ (เงินต้นและดอกเบี้ย) ของทั้งสี่ระยะ การกด **ยืนยันแผนชำระ** ใช้ระยะที่เลือกกับหนี้เดิมของ Career

| อายุสัญญา | เงินต้นที่ต้องชำระ/วันโดยประมาณ | ภาระวันแรก ต้น+ดอก |
|---|---:|---:|
| 5 ปี | 2,740 | 4,795 |
| 10 ปี | 1,370 | 3,425 |
| 15 ปี | 913 | 2,968 |
| 20 ปี | 685 | 2,740 |

ใช้ **เงินต้นเท่ากันในแต่ละวัน** เพราะเข้าใจง่ายที่สุด

```text
ScheduledPrincipal =
OriginalPrincipal / LoanTermDays
```

ส่วนดอกลดลงเรื่อย ๆ ตามเงินต้นคงเหลือ

**5 ปี**

ภาระต่อวันสูงมาก แต่หมดหนี้เร็วและเสียดอกเบี้ยรวมน้อยกว่า

**20 ปี**

ภาระเริ่มต้นต่ำกว่า ทำธุรกิจง่ายกว่า แต่แบกหนี้นานและเสียดอกเบี้ยรวมมากกว่า

## การแข่งขันตามทำเล

จำนวน Standard Competitors เป็นข้อมูลที่สร้างและคงไว้กับ Market Area ตามไฟล์ 02 ระยะเวลาชำระหนี้เป็นตัวเลือกความยากตอนเริ่ม Career.

---

# การผิดนัดชำระหนี้

ต้องแยก

```text
OutstandingPrincipal
PastDuePrincipal
CurrentInterest
PastDueInterest
LateFee
```

เงินต้นที่ค้างยังเป็นส่วนหนึ่งของเงินต้นคงเหลือ จึงยังสร้างดอกเบี้ยตามปกติ

แต่

```text
PastDueInterest
```

ไม่สร้างดอกซ้ำ

ลำดับการนำเงินไปชำระเป็น

```text
1. ดอกเบี้ยค้างเดิม
2. ดอกเบี้ยของวันนี้
3. ค่าปรับการผิดนัด
4. เงินต้นที่ค้าง
5. เงินต้นที่ถึงกำหนดวันนี้
6. เงินโปะต้นเพิ่มเติม
```

ผู้เล่นสามารถโปะข้อ 6 ได้ทุกวัน

**ระบบโปะหนี้ธนาคารโดยสมัครใจ (AUM2-CHG-208, Aum อนุมัติ 2026-12-10):**
- โปะได้ทุกหนี้ธนาคารที่มีอยู่ ได้แก่ หนี้ค้ำประกัน, สินเชื่อธนาคาร, เงินฉุกเฉิน และหนี้ปรับโครงสร้างบริษัท (ก่อนตั้งบริษัทจ่ายจากเงินสดกิจการ; หลังตั้งบริษัท แท็บบริษัทใช้เงินบริษัทโปะหนี้บริษัท และแท็บส่วนตัวใช้เงินส่วนตัวโปะหนี้ค้ำประกัน)
- ตัดเงินและลดยอดหนี้ทันทีเมื่อกดยืนยันในหน้าการเงิน (ทำได้เมื่อร้านยังไม่เปิดขายในวันนั้น) โดย **ไม่มีค่าธรรมเนียมการโปะ (`0%`)**
- หากหนี้ก้อนที่เลือกมียอดค้างชำระอยู่ เงินที่โปะจะไปล้างยอดค้างชำระก่อน (ดอกเบี้ยค้าง → ค่าปรับค้าง → เงินต้นค้าง) แล้วส่วนที่เหลือจึงตัดเงินต้น หากล้างยอดค้างทั้งหมดในขอบเขตนั้นจนเป็น `0` ให้รีเซ็ต `overdueDays = 0` ทันที
- หลังโปะบางส่วน ค่างวดรายวันคงเดิม แต่ดอกเบี้ยรายวันลดลงตามเงินต้นที่ลดทันทีและหนี้จะหมดเร็วขึ้น; หากโปะสินเชื่อธนาคาร คะแนนเครดิตที่ผูกอยู่จะถูกคืนทันที `1 คะแนนต่อทุก 10,000 บาท` ที่เงินต้นลดลง; หากโปะครบเต็มยอดจะปิดสัญญาหนี้ก้อนนั้นทันที (เงินฉุกเฉินจะปลดล็อกให้ขอใหม่ได้ทันที)
- บันทึกรายการ `debt_prepaid` ลง `ledger` (ไม่เพิ่มฟิลด์ใหม่ใน `GameState`) และตอนปิดวัน (`finishDay`) แยกยอดโปะหนี้ออกจาก `cashOutThb` ไปรวมใน `debtPaidThb` / `owner.debtPaidThb` เพื่อให้สมการกระแสเงินสดตรงทุกบาท

---

## Late Fee — Core V1

ถ้าปิดวันแล้วภาระที่ถึงกำหนดของวันนั้นยังชำระไม่ครบ ให้คิด **ค่าติดตามหนี้ 100 บาทต่อวัน** เพียงหนึ่งครั้ง

```text
if EndOfDayScheduledObligationUnpaid > 0:
    LateFee += 100
```

- ไม่คิด 100 บาทซ้ำหลายครั้งภายในวันเดียว
- Late Fee ไม่ถูกนำไปทบเป็นเงินต้น
- Late Fee ไม่สร้างดอกเบี้ยซ้อน
- เมื่อเกิด Late Fee ให้บันทึก `Late Fee Expense` และเพิ่มยอดค้างชำระ; Cash ลดเมื่อมีการจ่ายจริง ไม่ลดซ้ำตอนตั้งยอดค้าง
- การชำระวันถัดไปยังใช้ลำดับชำระเดิมที่กำหนดไว้

---

# สถานะผิดนัดและเครดิต

ไม่ควร Game Over เมื่อพลาดจ่ายเพียงวันเดียว

ใช้สถานะต่อเนื่อง

```text
0 วัน       = ปกติ
1–7 วัน     = เริ่มค้าง
8–20 วัน    = ค้างชำระ
21–30 วัน   = ผิดนัดรุนแรง
31+ วัน     = หนี้เสีย / ขั้นบังคับจัดการ
```

ใช้วันที่ 31 เป็น **จุดเปลี่ยนสถานะสำคัญ** ไม่ใช่ “ครบแล้วล้มละลายทันที” (AUM2-CHG-098: Aum ย่นช่วงเวลาให้เหมาะกับการเล่น 2026-11-30 จากเดิม 8–30 / 31–89 / 90+)

**การนับวัน (AUM2-CHG-093):** นับจำนวนรอบปิดวันติดต่อกันที่ปิดแล้วยังมีภาระเงินกู้ค้าง (ดอกเบี้ยค้าง เงินต้นค้าง หรือค่าปรับค้าง) เก็บใน `LoanState.overdueDays`; รอบปิดวันแรกที่ไม่มียอดค้างให้กลับเป็น 0. ค่าใช้จ่ายดำเนินงานค้างจ่ายและค่าบริการโฆษณาค้างจ่ายไม่นับ. สรุปวันแสดง **สถานะหนี้** ตามช่วงข้างบน. ผลของแต่ละสถานะอยู่ในระยะแรกและระยะที่สองด้านล่าง. ตั้งแต่ AUM2-CHG-095 ยอดค้างของสินเชื่อและเงินฉุกเฉินนับรวมด้วย.

**ระยะแรก: คะแนนเครดิต สินเชื่อ เงินฉุกเฉิน และขายอุปกรณ์ (AUM2-CHG-095, Aum อนุมัติตัวเลข 2026-11-30 "ลองดูตามนี้" และปรับระยะผ่อน / ตัวเลือกเงินฉุกเฉินตอนตรวจภาพตัวอย่าง):**

- **คะแนนเครดิต** 0–100 เริ่มที่ 30. ปิดวันโดยไม่มียอดค้างติดต่อกันครบ 5 วัน +1 (แล้วเริ่มนับใหม่). ปิดวันที่ยังค้าง: ค้าง 1–20 วัน −1 ต่อวัน, ตั้งแต่วันที่ 21 −2 ต่อวัน (AUM2-CHG-098 จากเดิม 10 วัน และ 1–30 / 31). วันที่ค้างทำให้การนับ 10 วันเริ่มใหม่.
- **สินเชื่อ:** วงเงิน = คะแนนเครดิต × 10,000 บาท คูณสัดส่วนตามสถานะหนี้ (ปกติ / เริ่มค้าง เต็ม, ค้างชำระ ครึ่งหนึ่ง, ผิดนัดรุนแรง หนึ่งในสี่, หนี้เสีย 0) ปัดลงทีละ 10,000. กู้ไม่ได้ภายใน 60 วันหลังปรับโครงสร้างหนี้ (AUM2-CHG-098). กู้ได้ครั้งละ 10,000 บาทขึ้นไปทีละ 10,000. ดอกเบี้ยต่อปี = 15% + 0.1% ต่อทุกคะแนนที่ต่ำกว่า 100 คิดจากคะแนนที่เหลือก่อนกู้ (ล็อกไว้ตอนกู้). ผ่อน 1 ปี (365 วัน) ด้วยค่างวดรายวันเท่ากัน (ปัดขึ้นเป็นบาท).
- **การกู้ใช้คะแนนเครดิต (AUM2-CHG-118, Aum 2026-12-01):** ใช้คะแนนเครดิต 1 คะแนนต่อเงินกู้ 10,000 บาท ตามสัดส่วน (มี 70 คะแนน กู้ 700,000 คะแนนเหลือ 0; กู้ 300,000 เหลือ 40; เกมใหม่เริ่มที่ 30 คะแนน จึงกู้ได้สูงสุด 300,000 ตอนเริ่ม) และหักออกจากคะแนนเครดิตทันที คะแนนจึงเป็นตัวเลขเดียวที่แสดงว่ากู้ได้อีกเท่าไร (ไม่ลบยอดสินเชื่อที่ค้างซ้ำ). เงินต้นที่ผ่อนคืนครบทุก 10,000 บาทได้คะแนนคืน 1 คะแนน (ค่างวดจ่ายดอกเบี้ยของวันก่อน ส่วนที่เหลือลดเงินต้น; คะแนนที่ก้อนนั้นยังถือ = เงินต้นคงเหลือ ÷ 10,000 ปัดขึ้น) คะแนนสูงสุด 100. เงินจากธนาคารยึดอุปกรณ์ที่จ่ายสินเชื่อนับเป็นการผ่อนคืน; ยอดค้างที่ย้ายไปหนี้ค้ำประกันตอนปรับโครงสร้างหนี้ไม่ใช่การผ่อนคืน คะแนนของส่วนนั้นจึงไม่ได้คืน. กู้ได้หลายครั้ง แต่ครั้งต่อไปต้องรอ 30 วันนับจากการกู้ครั้งล่าสุด. การหักคะแนนเมื่อค้างชำระและ −10 ตอนปรับโครงสร้างหนี้ใช้เหมือนเดิม (ต่ำสุด 0). เงินฉุกเฉินไม่ใช้คะแนนเครดิต. สินเชื่อที่กู้ก่อนอัปเดตไม่ได้ใช้คะแนน จึงไม่คืนคะแนน.
- **เงินฉุกเฉิน:** เลือก 10,000 / 30,000 / 50,000 บาท ดอกเบี้ย 24% ต่อปี คืนครบใน 60 วันด้วยค่างวดรายวันเท่ากัน ขอได้ครั้งละหนึ่งก้อน ขอไม่ได้เมื่อเป็นหนี้เสีย.
- **การหักคืนตอนปิดวัน:** หลังชำระหนี้ค้ำประกันตามลำดับเดิม หักสินเชื่อก่อนแล้วจึงเงินฉุกเฉิน. แต่ละก้อนบวกดอกเบี้ยของวัน (ยอดคงเหลือ × อัตรา ÷ 365 ปัดครึ่งขึ้น) แล้วเก็บค่างวดของวันรวมกับยอดที่ค้างจากก่อนหน้า; วันสุดท้ายของระยะผ่อนเก็บยอดคงเหลือทั้งหมด. เงินสดไม่พอ ส่วนที่ขาดเป็นยอดค้างชำระ ทำให้มีค่าปรับ 100 บาทของวันนั้นและนับวันค้าง.
- **ค่าใช้จ่ายสิ้นเดือน (AUM2-CHG-224, Aum 2026-12-13):** ปิดวันสุดท้ายของเดือนจ่าย (1) ประกันสังคมส่วนของนายจ้าง 5% ของค่าจ้างทั้งเดือนของพนักงานร้านแต่ละคน ไม่เกินคนละ 875 บาท เริ่มตั้งแต่พนักงานคนแรกแม้ยังไม่ตั้งบริษัท; มีบริษัทแล้วคิดพนักงานสำนักงานใหญ่ทุกคนตามเงินเดือนของเดือนนั้น และคนขับรถทุกคันที่ใช้งานได้ (2) ค่าซ่อมบำรุงอุปกรณ์ที่ติดตั้งในทุกสาขา เดือนละ 1.5% ของราคาซื้อเมื่อยังมีมูลค่า และ 4% เมื่อค่าเสื่อมหมดแล้ว (ไม่คิดเคาน์เตอร์ โต๊ะ ของตกแต่ง รถ) (3) มีบริษัทแล้ว ค่าระบบขายหน้าร้านสาขาละ 2,000 บาท (4) วันสุดท้ายของปี ค่าสอบบัญชี บริษัทจำกัด 60,000 / mai 400,000 / SET 1,000,000 บาท. จ่ายจากเงินสด ส่วนที่ขาดเป็นบิลค้างจ่าย และแสดงเป็นแถวในสรุปวัน (`data/overhead.json`).
- **ผู้ร่วมก่อตั้ง (AUM2-CHG-227, Aum 2026-12-13):** ผู้ร่วมก่อตั้งแต่ละคนถือหุ้น p% ของหุ้นทั้งหมด (AUM2-CHG-233: หุ้นทั้งหมด = ทุนจดทะเบียนที่ผู้เล่นเลือก ÷ พาร์ 10 บาท ทุนไม่เพิ่มตามผู้ร่วมก่อตั้ง) แต่ละคนซื้อ round(หุ้นทั้งหมด × p/100) หุ้นที่ราคาพาร์ ส่วนที่เหลือเป็นของผู้เล่น เงินของผู้ร่วมก่อตั้งเป็นส่วนหนึ่งของทุนจดทะเบียนและเงินสดบริษัท ผู้เล่นจ่ายเงินสดเท่ากับทุน − เงินผู้ร่วมก่อตั้ง + ค่าจดทะเบียนและค่าสำนักงาน เป็นพนักงานสำนักงานใหญ่ระดับ 3 ของฝ่ายตัวเอง เงินเดือน 2 เท่า ไม่ลาออกเพราะกำลังใจ ความไว้ใจถึง 0 ออกจากตำแหน่งตอนปิดวัน ปลดจากตำแหน่งได้ (ความไว้ใจ −20) หุ้นยังคงอยู่ (`data/cofounders.json`)
- **โหวตบอร์ด (AUM2-CHG-226, Aum 2026-12-13):** การย้ายขึ้น SET การขายกิจการ และการตั้งโฮลดิ้ง ต้องผ่านมติบอร์ด บอร์ด = ผู้ถือหุ้น 10 อันดับแรก ไม่รวมซีอีโอ ไม่มีขั้นต่ำ (`boardMembers`) กรรมการแต่ละคนเห็นด้วยด้วยโอกาส = ความไว้ใจ + ผลตามนิสัยนักลงทุน (ตัดเป็น 0-100%) สุ่มด้วย seed ของเกมและวัน ผ่านเมื่อเห็นด้วยเกินครึ่งของจำนวนกรรมการ เสียงเท่ากันไม่ผ่าน ไม่มีกรรมการผ่านทันที ไม่ผ่านแล้วเรื่องเดียวกันเสนอใหม่ได้หลัง 30 วัน (`data/investors.json` `boardVoteRetryDays`) ผ่านแล้วกรรมการที่คัดค้านเสียความไว้ใจคนละ 5
- **ภาษี (AUM2-CHG-225, Aum 2026-12-13):** (1) VAT: ร้านที่จด VAT คิดทุกวัน 7/107 × (ยอดขาย − วัตถุดิบและบรรจุภัณฑ์ที่ใช้หรือเสีย) เป็นค่าใช้จ่าย สะสมทั้งเดือนและจ่ายวันสุดท้ายของเดือน ยอดติดลบเป็นเครดิตยกไป; บริษัทจดตั้งแต่ตั้งบริษัท ร้านเดี่ยวจดเมื่อยอดขายปีปฏิทินเกิน 1,800,000 บาท (2) ภาษีบุคคลธรรมดาของเจ้าของ: รายได้ = กำไรร้านเดี่ยวก่อนภาษี หรือเงินเดือนซีอีโอ หัก 60,000 แล้วคิดขั้น 150k 0% / 300k 5% / 500k 10% / 750k 15% / 1M 20% / 2M 25% / 5M 30% / เกิน 35% (3) ภาษีบริษัท: กำไรก่อนภาษี (ไม่รวมรายได้ต่างประเทศ) SME 300k แรก 0% ถึง 3M 15% เกิน 20% หรือ 20% ทั้งหมด (4) ปลายมิถุนายนจ่ายภาษีของครึ่งปีแรก (ทดสอบ SME ด้วยรายได้ครึ่งปี × 2) ปลายธันวาคมจ่ายส่วนที่เหลือของปี จ่ายเกินได้คืน ขาดทุนของปีเก็บไว้ 5 ปี ใช้ปีเก่าก่อน (5) จ่ายจากเงินสดบริษัท (ภาษีบริษัทและ VAT ของบริษัท) หรือเงินส่วนตัว/เงินร้านเดี่ยว ส่วนที่ไม่พอค้างไว้ เพิ่ม 1.5% ทุกสิ้นเดือน และหักจ่ายก่อนอย่างอื่นในการปิดวันถัดไปที่มีเงิน (6) หัก ณ ที่จ่าย 10% จากปันผลส่วนของผู้เล่น ส่วนปันผลของการเบิกเงิน และหุ้นปันผลของผู้เล่นตามราคาพาร์ (7) ภาษีที่ค้างและ VAT ที่สะสมในเดือนหักจากทรัพย์สินสุทธิ (`data/tax.json`). ปันผลรายเดือน = เปอร์เซ็นต์ที่ตั้ง (0-100% ทีละ 0.5% ปรับได้ไตรมาสละครั้ง) × กำไรสุทธิของเดือนก่อนภาษีเงินได้ ไม่เกินกำไรสะสมและเงินสด
- **ขายอุปกรณ์:** ขายอุปกรณ์ที่ติดตั้งอยู่หรืออยู่ในกระเป๋าได้เงินเท่ามูลค่าปัจจุบัน (Book Value) บวกทักษะต่อรอง 5% ต่อแต้ม แต่ไม่เกิน 85% ของราคาซื้อใหม่ (AUM2-CHG-223). อุปกรณ์ที่ติดตั้งอยู่ขายไม่ได้ระหว่างเปิดร้าน.
- สรุปวันแสดงเงินกู้ที่รับเข้าและเงินจากการขายอุปกรณ์ในเงินเข้า–ออก, ค่างวดสินเชื่อ / เงินฉุกเฉินในรายละเอียดการจ่ายหนี้, ดอกเบี้ยของทั้งสองรวมในดอกเบี้ยของกำไรหรือขาดทุนรวม, และยอดคงเหลือรวมในเงินต้นคงเหลือ.

**ระยะที่สอง: ปรับโครงสร้างหนี้ ธนาคารยึดอุปกรณ์ และ Game Over (AUM2-CHG-098, Aum อนุมัติ 2026-11-30 "โอเค ตามที่แนะนำ" และย่นระยะเวลา / ใช้ซ้ำได้ตอนตรวจภาพตัวอย่าง):**

- **ปรับโครงสร้างหนี้:** ธนาคารเสนอเมื่อสถานะเป็นผิดนัดรุนแรง (ค้าง 21–30 วัน) ผู้เล่นกดยอมรับเองในหน้าการเงิน. ยอดค้างทั้งหมด (ดอกเบี้ยค้าง เงินต้นค้าง ค่าปรับค้างที่เหลือหลังยกเว้น และยอดค้างของสินเชื่อ / เงินฉุกเฉิน) ย้ายไปรวมกับเงินต้นหนี้ค้ำประกัน. ค่างวดเงินต้นต่อวันใหม่ = เงินต้นหลังปรับ ÷ (จำนวนวันผ่อนที่เหลือ + 5 × 365) ปัดครึ่งขึ้น โดยจำนวนวันที่เหลือ = เงินต้นที่ยังไม่ถึงกำหนด ÷ ค่างวดเงินต้นต่อวันเดิม ปัดขึ้น. ยกเว้นค่าปรับค้าง 50% + 5% ต่อแต้ม NEG (สูงสุด 100%; เกมที่บันทึกก่อนมี NEG นับเป็น 0). วันค้างกลับเป็น 0 คะแนนเครดิต −10 กู้สินเชื่อไม่ได้ 60 วัน และต้องรอ 60 วันจึงขอปรับได้อีกครั้ง (ใช้ได้หลายครั้ง). ข้อเสนอหมดอายุเมื่อค้างครบ 31 วัน. สรุปวันแจ้งเมื่อธนาคารเสนอ.
- **ธนาคารยึดอุปกรณ์:** ตอนปิดวันที่ค้างครบ 31 วัน และทุก 7 วันหลังจากนั้น (วันค้างที่ 31, 38, 45 …) ธนาคารยึดอุปกรณ์ที่มีมูลค่าปัจจุบันสูงสุด (ติดตั้งหรือในกระเป๋า) ขายได้ 70% ของมูลค่า (ปัดครึ่งขึ้น) นำไปจ่ายยอดค้างก่อนตามลำดับ ดอกเบี้ยค้าง ค่าปรับค้าง เงินต้นค้าง แล้วยอดค้างของสินเชื่อและเงินฉุกเฉิน ส่วนที่เหลือเข้าเงินสด. การยึดเกิดหลังหักหนี้ประจำวันและนับวันค้างแล้ว. สรุปวันแสดงอุปกรณ์ที่ถูกยึด เงินที่ได้ และจำนวนวันถึงการยึดครั้งถัดไป.
- **Game Over:** ตรวจตอนปิดวันทุกวันหลังการยึด เมื่อทุกข้อเป็นจริงพร้อมกัน: เป็นหนี้เสีย, ปรับโครงสร้างหนี้ไม่ได้แล้ว, กู้สินเชื่อและขอเงินฉุกเฉินไม่ได้, ไม่มีอุปกรณ์เหลือ, เงินสดไม่พอซื้อวัตถุดิบและบรรจุภัณฑ์ของเมนูที่ถูกที่สุด 10 ชุด (ราคาวันนั้น ซื้อเป็นหน่วยเต็ม: กก. / ลิตร / แพ็ก 100 ชิ้น ตัวเลือกที่ถูกที่สุดของแต่ละช่อง) และของในคลังทำเมนูที่บันทึกสูตรไว้ไม่ได้แม้แต่ชุดเดียว. ผู้เล่นเห็นสรุปวันก่อน แล้วจึงเข้าหน้า Game Over ตามไฟล์ 04.

ตัวอย่างผลในเกม

| สถานะ | ผล |
|---|---|
| เริ่มค้าง | มีค่าปรับ / คะแนนเครดิตเริ่มลด |
| ค้างหลายวัน | วงเงินกู้ใหม่ลด |
| 21–30 วัน | ธนาคารเสนอปรับโครงสร้างหนี้ |
| 31+ วัน | เครดิตเสียอย่างหนัก / เงินกู้ใหม่เข้าไม่ถึง / ธนาคารยึดอุปกรณ์ทุก 7 วัน |
| ต่อเนื่อง | ไม่มีอุปกรณ์และเงินไม่พอเปิดร้าน → Game Over |

นี่เป็น **กลไกธนาคารในเกม** ไม่จำลองกระบวนการกฎหมายไทยทุกขั้นแบบตรงตัว

---

# เงินสดติดลบไม่เท่ากับหนี้

ตัวแปร `CashOnHand` ไม่สามารถติดลบได้ เงินสดจริงต่ำสุดคือ

```text
0
```

แต่มีอีกตัวหนึ่งชื่อ

```text
LiquidityPosition
```

ซึ่งติดลบได้

เช่น

```text
CashOnHand = 0
UnpaidObligations = 8,000
LiquidityPosition = -8,000
```

จากนั้นผู้เล่นต้องเลือกว่าจะ

```text
กู้เพิ่ม
ขายทรัพย์สิน
ลด Stock
ปรับโครงสร้างหนี้
ใช้วงเงินฉุกเฉิน
```

ถ้ากู้เพิ่ม เงินที่กู้จะกลายเป็น **หนี้บัญชีใหม่จริง ๆ**

จึงไม่ปนกันระหว่าง

```text
เงินสด
ขาดสภาพคล่อง
หนี้
```

---

# Game Over

ไม่ใช้

```text
Cash < 0 → Game Over
```

อีกต่อไป

Game Over เกิดเมื่อผู้เล่นเข้าสู่ **ภาวะล้มละลายจริง**

เมื่อเงื่อนไขต่อไปนี้เกิดร่วมกัน

```text
ไม่มีเงินสด
+
ไม่มีวงเงินกู้ที่เข้าถึงได้
+
ไม่มีสินทรัพย์ที่สามารถขายเพื่อกลับมาเดินกิจการ
+
ไม่สามารถซื้อวัตถุดิบขั้นต่ำเพื่อเปิดร้าน
+
หนี้ผิดนัดถึงขั้นบังคับจัดการ
+
ไม่สามารถปรับโครงสร้างหนี้ได้
```

ก่อน Game Over ต้องเปิดทางเลือก

```text
ขายอุปกรณ์
ขายสาขา
กู้เพิ่ม
ปรับโครงสร้าง
ลดขนาดกิจการ
```

ก่อนเสมอ

---

---

# เวลาเปิด–ปิดร้าน

สาขาเปิดได้ตั้งแต่ 07:00 ตามตารางสาขาและช่วง `allowedHours` ของทำเล. ตารางต้องสิ้นสุดภายในวันเดียวและไม่เกิน 24:00. Daily Closing ของทุกสาขาเริ่มที่ 24:00.

---

# Stamina

ใช้

```text
MaximumStamina = 100
```

ตามรูปแบบที่กำหนด

# เวลาเปิดร้านสูงสุดต่อวัน — AUM2-CHG-195 (ปรับเป็น 12 ชม. ใน AUM2-CHG-197)

ระบบแรงกาย (Stamina) ถูกถอดออกแล้ว แต่ละสาขาสามารถเปิดขายได้ **ไม่เกิน 12 ชั่วโมงต่อวัน** (`maxOpenHours = 12`) โดยเลือกช่วงเวลาเปิด–ปิดได้อิสระภายในช่วงเวลาที่ทำเลอนุญาต (`allowedHours`)

- ค่าเริ่มต้นเมื่อเปิดสาขาใหม่หรือย้ายร้าน คือ 12 ชั่วโมงแรกของทำเล (เช่น ทำเลเปิดได้ `07:00–24:00` จะตั้งต้นเป็น `07:00–19:00`)
- ผู้เล่นสามารถปรับเวลาเปิด–ปิดได้ในหน้า **ภาพรวมร้าน** และหน้า **นโยบายสาขา** โดยมีเงื่อนไข `open >= allowed.open`, `close <= allowed.close`, `close > open` และ `close - open <= 12`
- พัดลมตั้งโต๊ะ (`RC10` / `RC11` / `RC12`) เปลี่ยนผลเป็นเพิ่มกำลังใจพนักงานที่ทำงานในสาขาวันละ `+1 / +2 / +3`

---

# ไม่มีวันหยุดที่เลือกเอง

ผู้เล่นไม่มีปุ่ม `Take Day Off` แต่สามารถเลือกเปิดร้านสั้นลง (เช่น `12:00–16:00`) หรือจบวันโดยไม่เปิดร้านได้ และสาขาอาจเปิดไม่ได้หากอุปกรณ์หลักมี Book Value เท่ากับ 0, ไม่มีวัตถุดิบ, ไม่มีผู้จัดการ หรือเกิดเหตุการณ์น้ำท่วม

---

# วันขายของ

ปุ่ม **เปิดร้าน** เริ่มการประมวลผลรายชั่วโมงของทุกสาขาผ่าน Global Clock เดียว การตัดสินใจของวันรวมถึงราคาขายอยู่ภายใต้กฎล็อกตาม CHG-013 ข้างต้น Engine ประมวลผลลูกค้า ยอดขาย และสต็อกตามกฎที่เกี่ยวข้อง

ดูการแสดงผลเวลา สถานะสาขา และยอดขายสะสมที่ [หน้าจอขายของวันนี้](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#หน้าจอขายของวันนี้-aum2-chg-041) ปุ่ม **ไปสรุปวัน** ประมวลผลชั่วโมงที่เหลือตามลำดับจนครบ 24:00 แล้วเข้าสู่ Daily Closing ตามปกติ เช่นเดียวกับการรอดูทีละชั่วโมง

## วันขายของในเกม — AUM2-CHG-087 (ปรับปรุง AUM2-CHG-195 / AUM2-CHG-197)

ชื่อที่ผู้เล่นเห็น (Aum, 2026-11-29): ปุ่มเริ่มวันชื่อ **เปิดร้าน** หน้าระหว่างวันชื่อ **ขายของวันนี้** ปุ่มบนหน้าสรุปวันชื่อ **ไปวันถัดไป** และไม่ใช้คำว่า "จำลอง" ในหน้าเกม

- **นาฬิกาและวันที่:** เซฟเก็บชั่วโมงของ Global Clock ทุกวันเริ่ม 05:00 วันที่แสดงแบบ **1 ม.ค. 69** วันที่ 1 ของ Career คือ 1 มกราคม ปี 69 ปีละ 365 วัน ครบ 365 วันขึ้นปี 70 ไม่แสดงวันในสัปดาห์
- **ตลาดค้าส่ง:** เข้าตลาดหนึ่งครั้งใช้ 0 ชั่วโมง (Aum 2026-12-07 ไปได้อิสระ ไม่เสียเวลาในเกม) ไม่มีเหตุการณ์หรือสภาพอากาศใดทำให้ไปตลาดช้าลง
- **เปิดร้าน:** ต้องมีอุปกรณ์หลักที่ใช้ได้ มีเมนูที่บันทึกสูตรและราคาขายอย่างน้อย 1 เมนู มีผู้จัดการ และยังไม่เลยเวลาปิดร้าน แต่ละสาขาเปิดได้ไม่เกิน 12 ชั่วโมงภายในช่วงเวลาของทำเล ถ้ากดก่อนเวลาเปิด นาฬิกาเดินไปถึงเวลาเปิด ถ้าเลยเวลาปิดแล้ว ปุ่มเป็น **ไปสรุปวัน** และปิดวันโดยไม่มียอดขาย
- **แต่ละชั่วโมงที่เปิด:** ลูกค้ามาตาม D01 ในไฟล์ 02 ร้านรับออร์เดอร์ได้ไม่เกินกำลังบริการ (60 / ActualServiceTime) อุปกรณ์ทำอาหารทำได้ไม่เกินกำลังผลิตต่อชั่วโมง (บวกโบนัสทักษะ `END` +5% ต่อแต้มเฉพาะสาขาที่ผู้เล่นทำงานอยู่) วัตถุดิบตัดจากสต็อกพร้อมของเสียช่วงเตรียมตาม FOOD ส่วนที่ขายไม่ได้นับแยก "ของหมด" กับ "ทำไม่ทัน"
- **24:00:** ปิดวันตามลำดับ CHG-016: ของสดนอกตู้เย็นเป็นของเสีย ค่าเสื่อม ค่าเชื้อเพลิงเตา ค่าไฟและค่าน้ำ (อุปกรณ์ + ค่าพื้นฐานของทำเลต่อชั่วโมงที่เปิด) ค่าเช่าทำเลรายวัน ดอกเบี้ย แล้วตัดหนี้อัตโนมัติตามลำดับ ดอกเบี้ยค้าง → ดอกเบี้ยวันนี้ → ค่าปรับค้าง → เงินต้นค้าง → เงินต้นวันนี้ ถ้ายังจ่ายไม่ครบ ยอดที่เหลือเป็นค้างชำระและเพิ่มค่าปรับ 100 บาทหนึ่งครั้งต่อวัน จากนั้นบันทึกเกมและเริ่มวันใหม่ 05:00
- **เงินสดไม่ติดลบ (ค่าชั่วคราว):** ค่าใช้จ่ายดำเนินงานจ่ายจากเงินสดก่อนหนี้ ส่วนที่จ่ายไม่ได้เป็น UnpaidObligations ตามหัวข้อ "เงินสดติดลบไม่เท่ากับหนี้" และจ่ายก่อนในการปิดวันถัดไป ลำดับระหว่างค่าใช้จ่ายค้างกับหนี้ธนาคารยัง UNRESOLVED
- **โฆษณาและการตลาด (AUM2-CHG-091):** ตั้งก่อนเปิดร้าน ค่าบริการรายวันลงบัญชีตอนปิดวันและจ่ายหลังตัดหนี้ตาม [Subscription settlement](#subscription-settlement); ค่าบริการแพลตฟอร์มเดลิเวอรี 30% หักจากยอดขายเดลิเวอรีของวันนั้น; จ้างอินฟลูเอนเซอร์จ่ายเงินสดทันที
- **พนักงานและผู้จัดการ (AUM2-CHG-125, Aum 2026-12-01/02):** เมนูหน้าร้านชื่อ **การบริหาร** 5 แท็บ: ภาพรวม, พนักงาน, โฆษณา, โปรโมชั่น, ช่องทางขาย. แท็บพนักงานมี 1 ช่องผู้จัดการ (ผู้เล่นหรือพนักงาน) กับช่องพนักงานตามขนาดร้าน 10 / 20 / 40 / 80 ตร.ม. = 2 / 4 / 6 / 9 คน เปิดครบตั้งแต่เริ่ม (AUM2-CHG-155 แทนการปลดล็อกตามอัปเกรดร้าน; ผู้จัดการที่เป็นพนักงานไม่นับในช่อง). รูปพนักงานเป็นกรอบว่างจนกว่า Aum ส่งรูป. ชื่อพนักงาน (AUM2-CHG-133, Aum 2026-12-02): ชื่อและนามสกุลแบบทันสมัย มีทั้งไทย ฝรั่ง ญี่ปุ่น และเกาหลี เพศละ 40 ชื่อ ใน `data/staff.json` (`names`) พนักงานที่จ้างไว้ในเซฟเก่าใช้ชื่อเดิม. พนักงานแต่ละคนสุ่ม 1–3 ทักษะจาก ทำอาหาร/บริการ/บริหารงาน ระดับ 1–3 (FOOD/SER/OPS). ค่าจ้างรายชั่วโมง (AUM2-CHG-224) = 40 + 5 × ผลรวมระดับทักษะ บาทต่อชั่วโมง คูณชั่วโมงเปิดร้านของวันนั้น ชั่วโมงที่เกิน 8 ชั่วโมงจ่าย 1.5 เท่า (ปัดเป็นบาท) วันที่อบรมจ่าย 8 ชั่วโมง; ถ้าเป็นผู้จัดการบวกอีกวันละ 500 และค่าแรงที่ขึ้นจากเหตุการณ์ขอขึ้นค่าแรงบวกเป็นรายวัน. การ์ดพนักงานแสดงค่าจ้างต่อวันตามเวลาเปิดร้านคู่กับค่าจ้างต่อชั่วโมง. ค่าบริการ 10% ของการทานที่ร้าน 70% จ่ายให้พนักงานที่มาทำงานวันนั้น (ร้านเก็บ 30%) และพนักงานได้กำลังใจ +1 ในวันนั้น; ไม่มีพนักงานมาทำงาน ร้านเก็บทั้งหมด. จ้างฟรี ให้ออกฟรีก่อนเปิดร้าน. ผู้เล่นรับตำแหน่งคืนได้ ผู้จัดการเดิมกลับเป็นพนักงานปกติ; ผู้จัดการมีทักษะเท่าไรก็ได้. อบรม: เลือก 1 ทักษะ +1 ระดับ (เต็ม 3; ทักษะที่ไม่มีเริ่มที่ 1) ค่า 2,000 บาท (แถว ค่าอบรมพนักงาน ในสรุปวัน) ใช้เวลา 3 วัน ระหว่างนั้นไม่มาทำงานแต่ยังได้ค่าจ้างทุกวัน ไม่มีเหตุการณ์กำลังใจ; ผู้จัดการอบรมและไล่ออกไม่ได้. หน้าที่ประจำเครื่อง (กำหนดหน้าที่): ผู้เล่นเลือกว่าใครคุมเครื่องไหน คนเดียวคุมเครื่องต่างชนิดได้ ภายใต้ขีดจำกัดต่อกลุ่มเดิม (กระทะ 2, เครื่องดื่ม 2, เตา 1; S05 ใช้ 2 คน); ก่อนผู้เล่นกำหนด ระบบจัดให้อัตโนมัติ; หลังกำหนด เครื่องที่ไม่มีคนคุมไม่ทำงาน. ค่าจ้างจ่ายตอนปิดวันสำหรับวันที่มาทำงานหรืออบรม (ส่วนที่เงินสดไม่พอเป็นบิลค้างจ่าย). เช้าที่มีบิลค้างจ่าย พนักงานไม่มา: ไม่มีค่าจ้าง กำลังใจ −15 ร้านยังเปิดได้. ทักษะที่ใช้: (ค่าผู้เล่น + ผลรวมค่าพนักงานที่ทำงานและมีทักษะนั้น × กำลังใจ/50 สูงสุด 1) ÷ (1 + จำนวนพนักงานที่มีทักษะนั้น). กำลังใจเริ่ม 50 สูงสุด 100 เหลือ 0 ลาออก: เพิ่ม — จ่ายค่าจ้างครบ +1/วัน, วันกำไร +1, โบนัส 200 บาท +1 (วันละครั้งต่อคน), จบวันโดยไม่เปิดร้าน +2, พัดลมตั้งโต๊ะในสาขา +1/+2/+3 ต่อวันทำงาน; ลด — ไม่มาทำงาน −15, ของหมดเกิน 1 ใน 5 ของออร์เดอร์ −1. ค่าจ้าง โบนัส ค่าอบรม อยู่ในสรุปวันเป็นแถวค่าใช้จ่าย; ข่าวเมื่อวานของพนักงานเป็นประโยคเต็มในการ์ดของแต่ละคน.
- **ยังไม่ทำในรอบนี้:** ผู้จัดการที่เป็นพนักงาน, ผูกพนักงานกับเครื่องรายตัว, พนักงานหลายคนต่อสาขา, และราคาส่งตามฤดูกาล (หน้า Game Over ทำแล้วใน AUM2-CHG-098)

---

## เหตุการณ์ในวันขายของ — AUM2-CHG-131

- เช้า 05:00 หลังปิดร้านเมื่อคืน ระบบสุ่มเหตุการณ์ของวันใหม่ก่อนบันทึกเงินสดต้นวัน โจรกรรมหักเงินสดทันที (เงินต้นวันจึงลดแล้ว) สินค้าเสียหายหักของสดในตู้เย็นของร้าน 10% (ปัดลง) และบวกเข้าแถวของเสียของวันนั้นตอนปิดร้าน
- ไฟดับ / น้ำไม่ไหล: ชั่วโมงที่ระบุขายไม่ได้ ไม่มีลูกค้า ไม่นับเป็นชั่วโมงเปิดร้านสำหรับค่าไฟ ค่าน้ำ และค่าเชื้อเพลิง แต่นาฬิกาเดินและแรงกายลดตามปกติ ตู้เย็นเก็บของได้ตามเดิม
- น้ำท่วม: 2 วันแรกปุ่มเปิดร้านใช้ไม่ได้ ปิดวันโดยไม่เปิดร้านจ่ายค่าเช่าตามปกติ พนักงานไม่มาทำงานจึงไม่ได้ค่าจ้าง (ได้กำลังใจวันพักตามกติกาเดิม)
- ค่าไฟและพลังงาน: ค่าไฟของวัน × 1.15 / ค่าเช่าสถานที่: ค่าเช่าต่อวัน × (1 − 5% × ADM) × 1.05^จำนวนครั้งที่ขึ้นแล้ว
- พนักงานลาป่วย: ไม่มาทำงาน ไม่ได้ค่าจ้าง กำลังใจไม่ลด / ขอขึ้นค่าแรงที่ยอมจ่าย: บวกเข้าค่าจ้างต่อวันของคนนั้นตลอดไป
- ดอกเบี้ย: อัตราสินเชื่อก้อนใหม่ = 15% + 0.1% ต่อแต้มที่ขาดจาก 100 + การปรับของธนาคาร / เงินฉุกเฉิน 24% + การปรับของธนาคาร หนี้เดิมเท่าเดิม
- สรุปวันมีบรรทัดเดียวบอกว่าเหตุการณ์ทำให้ลูกค้าเลือกร้านเพิ่มหรือลดประมาณกี่คน คำนวณจากจำนวนที่คาดว่าเลือกร้านในชั่วโมงที่เปิด มีเหตุการณ์ลบไม่มีเหตุการณ์ (รวมคู่แข่งที่เพิ่มจากการแข่งขันสูง)

# Topping Order and Accounting Integration

Calculate base D01 Demand and accept Orders within Service Capacity. For eligible cups, sample and retain the per-cup selection under [Global Topping System V1](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1). After drawing, omit only selected Toppings with insufficient Stock. Continue with the available selections and do not redraw. If all selected Toppings are short, fulfil the base drink whenever it can be produced. Keep the recorded draw through Save/Load. The drink's Primary Production Actor handles Topping and SP02 with the existing production time and capacity.

Delivered-unit Revenue includes the base drink SetPrice and only the surcharges of Toppings actually delivered. Deduct 30 g per Topping actually used, at FIFO lot cost. COGS uses actual consumed base Recipe, Toppings and Packaging for sold units. Value actual losses as Waste. One inventory quantity cannot be charged to both COGS and Waste. Post aggregate source transaction amounts under the existing whole-baht rule. Consumption has no second Cash deduction.

# Hourly Order Fulfilment

Start with the integer Store Demand and one Basket per Order from file 02. Accept orders in order up to the hourly service capacity, using the existing Service Time/Capacity and actor rules. For accepted orders check production capacity and then stock/recipe components for the units requested. Sell the units available and record the unfulfilled units. An order with any units sold counts as one fulfilled order; count a wholly unfulfilled order once, against its first failure reason. Apply no queue-tolerance or abandonment gate.

Use [file 02](02_BUSINESS_MARKET_AND_WORLD.md#production--preparation-policy--core-v1) to sum eligible staffed points by their selling-unit rate for the actual installed models. Apply this hourly limit at the production step before checking stock for fulfilment.

**Dine-in, order add-on and tools (AUM2-CHG-156, Aum 2026-12-05/06):**

1. A Dine-in business (coffee, Isan, Northern, made-to-order) splits every walk-in order by the dine-in share of its Segment and period (file 06 §22), seeded per order; Delivery and Social Media orders always take away. This happens in every shop size: a 10 m² shop has no seats, so those who want to sit eat elsewhere. Take-away customers are therefore the same in every size; a bigger shop gains only the seated customers its tables can take (shop-size design §3.1 and §4.2). Take-away businesses do not split.
2. Seats: installed tables with Book Value left × 4 seats × 2 turns an hour (`seatTurnsThisHour`). The shop also needs a working dish set and dishwasher (file 06 §21, Aum 2026-12-06); without either it has no seats (`missingDineInWare`). A customer who wants to sit and finds no free seat leaves at once (`noSeatCustomers`, units counted unfulfilled).
3. Service time: a take-away order takes one order's service time, a dine-in order 1.5 × (counted in tenths of an order, so 40 take-away orders an hour = 26 dine-in orders).
4. A seated customer the shop cannot start this hour, for lack of service time or because the machines cannot make the whole order this hour, keeps the seat and waits one more hour; waiting customers are served first the next hour and leave if they still cannot be served, when the shop closes or when the power or water goes. A take-away customer who cannot be served leaves at once, as before. Stock-outs are lost at once in both cases.
5. Service charge: 10% of the dine-in order's food (menus and add-on) is added to the hour's revenue and kept apart in `DayProgress.dineIn` / `DayReport.serviceChargeThb`.
6. Order add-on (sticky rice, file 06 §22; one shared definition in data/order_add_ons.json, 75 g per portion, Aum 2026-12-06): when at least one unit is sold the customer wants max(units sold, the Segment's minimum) portions; the shop sells as many of them as its chosen rice in stock covers (whole portions of 75 g) and the rest are counted as `addOnShortUnits` (shown on the Daily Summary). Running out of rice never stops the customer buying the food (Aum 2026-12-07, AUM2-CHG-169; it was: the customer left). The rice sold is taken from stock (FIFO cost to COGS), priced by the chosen rice's stars, with the order's price share (Discount / Membership). It uses no machine and no service time. Its sales and cost appear as their own row (`sticky_rice_add_on`) in the per-menu table.
7. Packaging: a dine-in order is served on the shop's dishes and cups, so it takes no packaging and costs none; the recipe is the same. A take-away order takes its packaging as before. A shop that can seat customers may open with ingredients but no packaging, and then sells only to customers who sit (Aum 2026-12-06).
8. A menu with `requiresEquipmentFamilies` (coconut ice cream toast bingsu needs a toaster) is not offered and cannot be made unless an installed toaster with Book Value left is in the shop; the toaster has no capacity.

Report order and unit totals separately. Requested units = sold units + unfulfilled units. An order may be lost to service capacity, production capacity or stock. If 55 orders request 73 boxes and 44 orders are accepted, then 11 orders/15 boxes can be service-capacity losses. With 3 whole stockouts/4 boxes and 4 partly served orders missing 5 boxes, the result is 41 fulfilled orders, 49 boxes sold and 24 boxes unfulfilled.

---

# Utilities — Core V1

Vertical Slice คิดค่าไฟและค่าน้ำจาก **ปริมาณใช้จริงแบบย่อ**

```text
ElectricityUnits =
LocationBaseElectricityPerOpenHour × OpenHours
+ Sum(EquipmentElectricityPerOperatingHour × EquipmentOperatingHours)

WaterUnits =
LocationBaseWaterPerOpenHour × OpenHours
+ Sum(EquipmentWaterPerOperatingHour × EquipmentOperatingHours)

ElectricityExpense = ElectricityUnits × ElectricityRate
WaterExpense       = WaterUnits × WaterRate
UtilitiesExpense   = ElectricityExpense + WaterExpense
```

อัตรา V1

```text
ElectricityRate = 5 บาท/หน่วย
WaterRate       = 10 บาท/หน่วย
```

ค่าการใช้ของ **แต่ละ Location และแต่ละ Equipment** เป็น Balance Config ใน `06_BALANCE_CONFIG_V1.md` โดยกำหนดเป็นหน่วยต่อชั่วโมงของรายการนั้นเอง ไม่แปลง `none / limited / full` เป็นตัวเลขด้วยสูตรกลาง

`electricity / water = none / limited / full` ยังคงเป็นข้อมูล Infrastructure ของ Location ตาม Dataset เดิม แต่ Vertical Slice V1 ยัง **ไม่สร้าง Utility Capacity Limit หรือบล็อก Equipment จากสถานะนี้เพิ่มขึ้นเอง** หากอนาคตต้องการให้สถานะ Infrastructure จำกัดการใช้อุปกรณ์ ต้องมีสเปกแยกก่อน

ลงบัญชีค่าไฟและค่าน้ำอย่างละหนึ่งรายการต่อสาขา ปัดหลังรวมปริมาณพื้นฐานและอุปกรณ์ตามกติกาบาทเต็ม คิดอุปกรณ์ตามชั่วโมงใช้งานจริงรวมก่อนเปิดร้าน.

---

# Equipment Fuel Expense — AUM2-CHG-062

- G01–G05 use `FuelCostPerOperatingHour` by Equipment ID instead of any generic Grill Base Operating Cost; do not charge both.
- EQ-05 S01–S05 use the approved fuel rate per Equipment ID from [file 06 §19.1](06_BALANCE_CONFIG_V1.md#191-equipment-source-data-eq-05-and-eq-06), multiplied by actual operating hours. The model rate includes integrated components such as the oven and hob. Post the resulting Fuel Expense once under the whole-baht rule. Do not add a duplicate generic Base Stove Operating Cost, separate `ovenFuelCost` or Fuel Inventory.
- EQ-06 BL01–BL05 and SP01–SP03 use electricity by Equipment ID / actual operating hours; no Fuel Expense or Fuel Inventory.
- Electricity Rate remains 5 THB/unit and Water Rate remains 10 THB/unit. Utility expense uses Area Base + actual Equipment operating hours, posted once per branch.

---

# AUM2-CHG-016 — Daily Closing & Accounting Integration (Pending Integration)

> **สถานะ: APPROVED DESIGN — PENDING RUNTIME INTEGRATION (PR #11 merged).** ส่วนนี้กำหนดลำดับการปิดวันและเชื่อมบัญชีสามมุมกับ Automatic Debt Settlement ตามกฎเดิม ไม่สร้างสูตรบัญชีใหม่ ไม่เปลี่ยน Balance Config และยังไม่ใช่ Engine implementation.

## A. Daily Closing sequence

เมื่อ Global Clock ถึง 24:00 ให้ดำเนินการตามลำดับเดียวกันทั้งกิจการ:

1. **Stop all branches:** ทุกสาขาหยุด Demand, Order และ Sales ของวันนั้นพร้อมกันตาม CHG-011/013. สาขาที่ปิดไปก่อนหน้านี้ไม่สร้างยอดขายเพิ่ม.
2. **Finalize operating results:** สรุป Revenue, Product Units Sold, COGS, service/production-capacity losses and stockout losses และผลการดำเนินงานรายสาขาจากธุรกรรมจริงของวัน. Store Demand ไม่ใช่ Revenue.
3. **Reconcile inventory and waste:** ตรวจยอดวัตถุดิบและสินค้าคงเหลือ; ตัด COGS ตามมูลค่าสต็อกที่ถูกใช้/ขายจริง รวม Packaging Resource ที่ใช้ต่อ Product Unit. ก่อนปิดวันให้ตรวจ Fresh Ingredient ทุก Lot: หากไม่ได้อยู่ใน compatible Fresh Refrigerator ณ 24:00 ให้หมดอายุและเป็น Waste รวม Fresh ที่คงอยู่ใน Central Inventory Bag; Fresh ใน compatible refrigerator ลด `daysLeft` ลง 1 วันเพียงครั้งเดียวเมื่อ Closing ของวันนั้น และหมดอายุเมื่อวันคงเหลือถึง 0 ตาม [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle). Dry Ingredient และ Packaging ไม่หมดอายุ. บันทึก Waste ตามมูลค่า Inventory Book Value ที่ตัดออก. Waste ลด Inventory และเพิ่ม Expense แต่ไม่ลด Cash ซ้ำ.
4. **Accrue operating expenses and depreciation:** Post rent, utilities, payroll, other defined operating obligations and daily Equipment Depreciation Expense for equipment installed at a branch, following the [daily depreciation posting rule](#equipment-purchase-depreciation-resale-and-expiry). Equipment stored in the Central Inventory Bag does not accrue depreciation. Rent still accrues when closed. Depreciation is non-cash and reduces Equipment Book Value; it does not create a cash outflow. Post the current Subscription charge for each active service according to §Subscription settlement.
5. **Accrue daily interest:** คำนวณดอกเบี้ยรายวันตามสูตรเดิม `DailyInterest = OutstandingPrincipal × 0.15 / 365` ก่อนตัด Principal Payment ของวันนั้น. การคำนวณนี้เป็น Interest Expense ของวัน ไม่ขึ้นกับว่ามีเงินสดพอจ่ายหรือไม่. ดอกเบี้ยค้างไม่ทบเข้าเงินต้นและไม่สร้างดอกเบี้ยซ้ำ. การจ่าย PastDueInterest ในวันถัดไปเป็นการชำระหนี้ค้างและเป็น Cash Flow เท่านั้น ไม่บันทึก Interest Expense ซ้ำ.
6. **Determine cash available for debt settlement:** ใช้ Cash ที่เหลือจริงหลังบันทึกรายรับและรายจ่ายเงินสดของวันตาม Cash Flow เดิม และก่อนตัดชำระหนี้. ห้ามทำให้ Cash ติดลบ.
7. **Automatic Debt Settlement:** ระบบนำเงินสดที่มีไปชำระหนี้อัตโนมัติตามลำดับในหัวข้อ B. จ่ายได้เต็มจำนวนหรือบางส่วนตาม Cash ที่เหลือ; เมื่อ Cash หมดให้หยุด ไม่ข้ามไปจ่ายลำดับที่ต่ำกว่า.
8. **Assess Late Fee:** หลังการชำระอัตโนมัติ หากภาระเงินกู้ที่ถึงกำหนดของวันยังคงค้าง ให้ประเมิน Late Fee 100 บาทเพียงครั้งเดียวตามกฎเดิม. Late Fee ที่เพิ่งเกิดในขั้นนี้บันทึกเป็น Expense และ Outstanding Obligation; จะเข้าสู่ลำดับชำระข้อ 3 ในรอบปิดวันถัดไป ไม่ย้อนกลับไปหักเงินสดซ้ำในรอบที่เพิ่งประเมิน.
9. **Settle Subscriptions:** After loan settlement and loan late-fee assessment, pay the remaining Subscription dues according to §Subscription settlement.
10. **Finalize statements:** ปิด P&L, Cash Flow และ Balance Sheet จากรายการบัญชีที่เกิดขึ้นจริง; ตรวจ Accounting Invariants ก่อนยืนยันผล.
11. **Generate Daily Report:** สร้างรายงานสองหน้าตามหัวข้อ C.
12. **Auto Save:** บันทึก NextState, AccountingEntries และ Daily Report หลังปิดบัญชีสำเร็จ พร้อมใช้ Snapshot ภายในย้อนหลังตาม Save System เดิม (7 วัน). จากนั้นจึงพร้อมเริ่มกิจวัตรวันใหม่ 05:00.

## B. Automatic Debt Settlement

เจ้าของโครงการเลือก **Automatic Settlement**: เมื่อปิดวัน Engine ใช้เงินสดที่มีชำระภาระหนี้โดยไม่ต้องให้ผู้เล่นกดยืนยันรายการชำระประจำวัน.

ใช้ลำดับเดิมจากหัวข้อการผิดนัดชำระหนี้ในไฟล์นี้:

```text
1. PastDueInterest
2. CurrentInterest
3. Existing LateFee
4. PastDuePrincipal
5. ScheduledPrincipalDueToday
6. AdditionalPrincipalPayment (only when explicitly authorized by the player)
```

- ชำระแต่ละลำดับได้ไม่เกินยอดคงค้างของรายการนั้นและไม่เกิน Cash ที่เหลือ.
- หาก Cash ไม่พอ ให้ชำระบางส่วนในรายการลำดับปัจจุบัน แล้วหยุด; ห้ามข้ามไปจ่ายรายการลำดับถัดไป.
- เงินต้นที่ค้าง (PastDuePrincipal) ยังคงเป็นส่วนหนึ่งของ Loan Principal; ห้ามนับซ้ำเป็น Outstanding Obligations.
- PastDueInterest และ Late Fee ที่ยังไม่ชำระคงอยู่ใน Outstanding Obligations; ไม่ทบเข้า Principal และไม่สร้างดอกเบี้ยซ้อน. การจ่ายยอดค้างเหล่านี้ภายหลังเป็น Cash Flow เท่านั้น ไม่บันทึก Expense ซ้ำ เพราะ Expense ถูกบันทึกเมื่อเกิดรายการครั้งแรกแล้ว.
- ข้อ 6 เป็นการโปะต้นเพิ่มเติมโดยสมัครใจตามกฎเดิม ไม่ใช่การกวาดเงินสดคงเหลือทั้งหมดไปลดต้นโดยอัตโนมัติ. จะดำเนินการได้เมื่อผู้เล่นระบุจำนวนเงินโปะไว้ล่วงหน้า; หากไม่มีคำสั่ง ให้เก็บ Cash ที่เหลือไว้ในกิจการ.
- Automatic Settlement ใช้ Cash จริงเท่านั้น. ห้ามสร้างเงินกู้ใหม่ วงเงินเบิกเกินบัญชี หรือ Cash ติดลบเพื่อให้ชำระครบ.

## C. Financial statements and Daily Report

**Whole-baht posting.** Compute the amount for each source transaction from its quantities and rates, then round half up to whole baht once before posting and apply the entry's sign. This applies to interest, principal, fees, costs and receipts. Use posted amounts in balances and report totals. For each utility sum base plus equipment usage before converting and posting its amount. For a total, sum its posted entries.

**Page 1 — Branch daily operating results.** For each branch and selected day, group fulfilled units, sales and COGS by menu and include waste, rent, electricity, water, payroll and any operating charge posted to that branch. Show branch totals for revenue, expenses and operating profit/loss. Keep the accounting measure separate from the order-count diagnostics. Sales revenue follows units delivered; recognize COGS from the inventory used. Inventory purchases remain cash movements and inventory additions.

**Page 2 — Consolidated cash flow, debts and financial position.** Show the sum of branch revenue and operating results, and net income after consolidated expenses including loan interest/fees. Show opening cash, inflows and outflows as paid, cash before debt service and closing cash, including purchases/asset movements, refundable deposits and payments. Show debt opening balance, payments (including interest and principal), remaining loan principal and other outstanding liabilities. Show cash, inventory, equipment, refundable deposits, total assets, total liabilities and equity at close. Principal payment reduces cash and principal only. Avoid duplicate expense when a prior obligation is later paid.

## Subscription settlement

At day close accrue each active day's Subscription fee as an expense. After the existing loan payment sequence use the cash available to pay Subscription obligations, ordered by oldest due date, activation order, then item ID. Pay up to available cash, including partial payments. Stop when cash is zero. Carry unpaid balances as liabilities and suspend each underpaid item from the following day; suspend both its effect and any new fee during the suspension. Carry the old dues in their original payment order. A payment of old dues reduces cash and that liability. Subscription shortfalls are not loan late fees.

Fixture: after loan settlement cash is 120 baht, older ad is due 100 and menu promotion is due 50. Pay 100 and 20 respectively. Record today's fee expense of 150, cash payments of 120, unpaid liability of 30 and closing cash 0. Suspend only menu promotion next day.

In the game since AUM2-CHG-091: a suspended item comes back the day after its dues are fully paid. Unpaid marketing fees show in the Daily Summary under **ค่าใช้จ่ายค้างจ่าย** and in total liabilities.

## D. Accounting validation before Save

ก่อนยืนยัน Daily Closing ต้องตรวจอย่างน้อย:

- `Cash >= 0`.
- `Inventory >= 0` และ `DebtPrincipal >= 0`.
- `COGS` เท่ากับ Book Value ของ Stock ที่ถูกตัดออกจริง.
- Waste ลด Inventory และไม่ลด Cash ซ้ำ.
- Principal Payment ลด Loan Principal และ Cash แต่ไม่ลด Net Income.
- Interest และ Late Fee ถูกบันทึกเป็น Expense เมื่อเกิด; การจ่ายเงินจริงถูกบันทึกใน Cash Flow เท่านั้น.
- Unpaid Interest ไม่ถูก Capitalize เข้า Principal.
- PastDuePrincipal ไม่ถูกนับซ้ำใน Outstanding Obligations.
- `Total Assets = Cash + Inventory Book Value + Net Equipment Book Value (after accumulated depreciation) + Refundable Deposits`.
- For each item, `0 <= AccumulatedDepreciation <= OriginalPurchasePrice`. The posted Equipment Depreciation Expense equals the increase in accumulated depreciation and the decrease in the item's Book Value.
- `Total Liabilities = Loan Principal + Outstanding Obligations`.
- `Net Worth / Equity = Total Assets - Total Liabilities`.
- Cash Flow reconciliation ต้องตรงกับ Opening Cash และ Closing Cash.

หาก Invariant ใดไม่ผ่าน ให้ Daily Closing รายงาน Error และไม่บันทึกผลลัพธ์ที่ไม่สมดุลเป็นสถานะวันใหม่.

## E. Explicitly unresolved / deferred

1. การกำหนดเวลา/วิธีจ่าย Payroll และ Operating Obligations ที่ไม่มี Due Date/Settlement Rule ระบุไว้ในสเปกที่มีอยู่.
2. **การกำหนดจำนวนเงินโปะต้นเพิ่มเติมและ UI — RESOLVED by AUM2-CHG-208:** ผู้เล่นโปะหนี้ธนาคารทุกก้อนได้ทันทีในหน้าการเงินก่อนเปิดร้านโดยไม่มีค่าธรรมเนียม (`0%`) ผ่าน `DragSlider` พร้อมกล่องยืนยันของเกมเอง และบันทึกรายการ `debt_prepaid` ลง `ledger` (ดูรายละเอียดด้านบนในหัวข้อลำดับการชำระหนี้).
3. **Equipment depreciation:** every model lasts 1.5 × longer than its listed rate (AUM2-CHG-156, Aum 2026-12-06): the daily rate used is the file 06 rate ÷ 1.5 (`depreciationLifeMultiplier`), e.g. grill G01 1,500 × 1% ÷ 1.5 = 10 THB a day. Owner-approved daily rates are mapped to all 15 pork-shop Equipment IDs in CHG-061. Depreciation applies only while an item is installed at a branch and pauses in the Central Inventory Bag; runtime ledger validation remains untested.
4. **Save migration / recovery:** owner requirements are specified in CHG-031 (backup before migration, preserve source Save, reject invalid checksum, recover from latest valid 7-day snapshot). Exact schema migration implementation and Auto Save recovery transaction remain implementation/test tasks.
5. **Mid-day branch transfer Queue handling — RESOLVED by CHG-031:** player/manager assignment is locked before Daily Simulation; no mid-day transfer or transfer-triggered branch closure occurs in V1, so no special Queue cancellation or Market Share reallocation rule is required.

**Out of scope of CHG-016:** เปลี่ยนดอกเบี้ย 15% ต่อปี, สูตร DailyInterest, Loan Term, Payment Priority, Late Fee 100 บาท/วัน, สูตร P&L/Cash Flow/Balance Sheet, Payroll rate, GameState schema และ Engine code. The earlier depreciation exclusion is superseded by owner-approved CHG-031.

---

# Accounting

เกมควรมีบัญชีจริงสามมุม

## กำไรขาดทุน

```text
Revenue
- COGS
= Gross Profit

- Waste
- Rent
- Utilities
- Payroll
- Other Operating Expense
- Equipment Depreciation Expense
= Operating Profit

- Interest Expense
- Late Fee Expense
= Net Income
```

## กระแสเงินสด

```text
Opening Cash
+ Sales Cash
+ Refundable Deposit Returns
- Inventory Purchases
- Operating Cash Costs
- Interest Paid
- Late Fees Paid
- Principal Paid
- Equipment Purchases
- Refundable Deposits Paid
= Closing Cash
```

## ฐานะการเงิน

```text
Assets
  Cash
  Inventory
  Equipment
  Refundable Deposits
  Total Assets

Liabilities
  Loans
  Outstanding Obligations
  Total Liabilities

Total Assets = Cash + Inventory Book Value + Net Equipment Book Value (after accumulated depreciation) + Refundable Deposits
Total Liabilities = Loan Principal + Outstanding Obligations
Net Worth / Equity = Total Assets - Total Liabilities
```

ตอนเริ่ม Career ก่อนตั้งร้าน

```text
Cash                = 50,000
Inventory           = 0
Equipment           = 0
Refundable Deposits = 0
Total Assets        = 50,000

Loan Principal      = 5,000,000
Outstanding Obligations = 0
Total Liabilities   = 5,000,000

Net Worth / Equity  = -4,950,000
```

เงินประกันทำเลที่ยังมีสิทธิ์ได้รับคืนบันทึกเป็น `Refundable Deposits` ไม่หักเป็น Expense ทั้งก้อนในวันที่จ่าย

รายงานเหล่านี้เป็นข้อมูลจริงของกิจการและเปิดให้ผู้เล่นเห็นเหมือนกัน ไม่ขึ้นกับ Character Trait

---

# Wholesale Inventory Purchase

A completed [wholesale checkout](02_BUSINESS_MARKET_AND_WORLD.md#การซื้อสินค้าในตลาดค้าส่ง) posts one cash outflow for the cart total and adds purchased items to central inventory at the recorded purchase cost. Recognize COGS when stock is consumed or sold under the existing accounting rules. A checkout rejected for insufficient cash or bag capacity leaves cash and inventory unchanged.

# Equipment Purchase, Depreciation, Resale and Expiry

Follow [equipment purchase and placement](02_BUSINESS_MARKET_AND_WORLD.md#equipment-templates-and-installation). For replacements, post the purchase only if the old unit can move to the central bag, as part of the same transaction. Buying equipment is an investment transaction:

~~~
Cash -= PurchasePrice
EquipmentAsset += PurchasePrice
~~~

**Daily depreciation**

- Every Equipment ID receives its own configured DailyDepreciationRate from the exact mapping in file 06; do not assign rates by generic Economy / Standard / Commercial class or by a limited generic rate set.
- Depreciation is straight-line from Original Purchase Price, not compounded.
- Daily depreciation is posted only for equipment installed at a branch at the Daily Closing depreciation posting. Equipment held in the Central Inventory Bag does not accrue depreciation; accumulated depreciation and Book Value remain unchanged while stored. Depreciation resumes after the item is installed at a branch again.
- For each eligible installed item, compute the full-day amount from its original purchase price and configured rate. Round it half up to whole baht once, then cap the posted amount at the item's Book Value immediately before posting.
  ```text
  RoundedDailyAmount = roundHalfUp(OriginalPurchasePrice × DailyDepreciationRate)
  PostedDepreciation = min(RoundedDailyAmount, BookValueBeforePosting)
  AccumulatedDepreciationAfter = AccumulatedDepreciationBefore + PostedDepreciation
  BookValueAfter = OriginalPurchasePrice - AccumulatedDepreciationAfter
  ```
- Use the same posted amount for the non-cash P&L expense and the increase in accumulated depreciation. Cumulative depreciation is capped at the item's original purchase price.
- **F02 example:** 4,500 THB × 0.70% = 31.50 THB, rounded to 32 THB. After 140 eligible postings, Book Value is 20 THB. The final posting is 20 THB, bringing accumulated depreciation to 4,500 THB and Book Value to zero.
- When Book Value reaches zero, the equipment stops working and cannot be installed or used. This is the only equipment-specific stop condition. There is no Equipment Condition, wear, random failure, failure check, repair-based life extension or condition-based Capacity reduction.
- Resale price equals current Book Value. Depreciation is a non-cash P&L expense and must not create a Cash Flow outflow.

**Resale**

- The player may sell a removed equipment item.
- Resale price equals its current Equipment Book Value.
- On sale: Cash increases by the resale proceeds and Equipment Asset decreases by the same Book Value; no gain or loss is recorded when sold at Book Value.
- Equipment with zero Book Value cannot be sold for a positive amount.

**Accounting**

- Depreciation is an Operating Expense in P&L and reduces Equipment Book Value in the Balance Sheet.
- Depreciation is non-cash; do not post it as a Cash Flow outflow.
- Equipment purchase remains an Investment / Equipment Purchase cash outflow and asset addition, not an immediate full Expense.
- At expiry with Book Value zero, remove the equipment from the asset register without a cash transaction.
- Total Assets use net Equipment Book Value after accumulated depreciation.


# ของเสีย

วัตถุดิบหมดอายุ

```text
WasteExpense += InventoryBookValue
InventoryAsset -= InventoryBookValue
```

ไม่ลด Cash ซ้ำ

เพราะเงินถูกจ่ายไปตั้งแต่วันที่ซื้อแล้ว

---

# หน้าปิดวัน

แสดงผลการดำเนินงานแยกรายสาขาในหน้าแรก และกระแสเงินสด หนี้สิน และฐานะการเงินรวมในหน้าที่สองตามหัวข้อ C. ข้อมูลต้นทางมาจากรายการบัญชีเดียวกัน.

---

# วิเคราะห์หลังจบวัน

ใช้ภาษาไทยธรรมดา

ตัวอย่าง

> ช่วง 12:00–13:00 น. มี 55 ออร์เดอร์ ร้านรับได้ 44 ออร์เดอร์ อีก 11 ออร์เดอร์เกินกำลังบริการ

ไม่ใช้

> Capacity bottleneck detected +28%

ในหน้าผู้เล่น

---

---


## First Slice execution, packaging and accounting

Apply the [First Slice execution rules](01_CHARACTER_AND_TRAITS.md#first-slice-execution-rules) to all starting businesses.

| Event | Inventory | Ledger |
|---|---|---|
| Preparation Waste | Deduct the exact lost quantity per Ingredient and Inventory Lot, preserving fractions. | Waste Expense at the actual lot value. |
| Food Execution Error | One Product Unit per event cannot be sold in its Batch. Track actual lost ingredients and resources. | Waste at the value actually lost, with no Revenue for that unit. |
| Operational Error | Use the retry duration from file 01 and do not consume Ingredients a second time. | Record lost time. No duplicate COGS or Waste. |

Compute loss values from actual quantities at lot cost. Apply whole-baht Round Half Up once to the source transaction under the existing posting rule. Preserve the exact fractional Inventory quantity. Do not post the same quantity to COGS and Waste or deduct Cash again at consumption.
- Check both independently selected Packaging resources before production. Stock deduction uses actual produced quantity and appropriate lots; COGS for sold units and Waste for unsellable units must be posted only once. Do not post the same lot consumption to both COGS and Waste, or deduct Cash again after inventory purchase.
- At 24:00 close, all Fresh outside compatible refrigerator becomes Waste including Central Bag. Fresh in a compatible refrigerator follows the [Fresh storage lifecycle](02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle), including one daysLeft decrement at each Closing and expiry at zero. Dry no expiry. Preserve FIFO and unit costs. Refrigerator transfers preserve remaining days under that lifecycle.
- Fuel is a per-model operating expense, not inventory. G01–G05 replace generic Grill Base Operating Cost. For S01–S05, apply the approved per-model fuel rates in [Equipment Fuel Expense](#equipment-fuel-expense--aum2-chg-062), inclusive of oven/hob and without a duplicate generic stove charge. Preserve installed-only straight-line Depreciation from configured ID, Book Value stop at zero and existing debt/settlement/accounting rules. Physical Condition, Wear/Failure and Repair are not reinstated.

## Store standard score (QC) and head office quota (AUM2-CHG-214)

- **QC** is a score from 0 to 100 for branches the player does not run by hand. It is stored for each Managed Unit group (acquired branches, starts at 80); Thai franchise groups and overseas markets will start at 90 when those systems are built. Numbers live in `data/qc.json`.
- **Daily change (at closing):** +1 when the head office covers the whole quota in both operations and accounting; otherwise −3 × the missing share (example: 60% covered loses 1.2 per day). Strict overseas countries lose 1.5 times faster (later work).
- **Effect:** the group's revenue is multiplied by QC ÷ 100. A group below 70 lowers its brand's stars by 2 points per day, below 50 by 4 points, weighted by the group's share of the brand's branches (own + managed). This replaces the earlier instant profit cut for a short head office.
- **Own branches** keep no stored QC: it is 100 − 2 × the share of units cooked or served wrong over the last 7 days the brand's branches opened (the 5% base error rate gives 90).
- **Brand QC** is the branch-weighted average of the brand's own branches and its stored-QC groups.
- **Head office quota** for the whole company: own branches 1:1, Managed Units 1:3, Thai franchise 1:5, overseas own company 1:3, joint venture 1:5, master franchise 1:8, each rounded up and checked against operations and accounting capacity (accounting Lv.1 covers 10, +5 per level, Lv.5 covers 30).

## Thai franchise (AUM2-CHG-215)

- **Unlock (per brand):** company registered, brand stars 3.5 or more (reputation ≥ 350), 10 or more own branches of the brand, operations department effective level 2 or more. The player presses "เปิดรับแฟรนไชส์" and sets a cap of 0–5 new branches per month (0 stops new buyers; existing branches keep paying). Numbers live in `data/franchise.json`.
- **Month end:** buyers open 1 + floor(4 × score) branches, at most the cap, where score = 60% × stars position between 3.5 and 5.0 + 40% × brand QC position between 70 and 100. No new branches while any unlock rule is missing. Each new branch picks a province at random weighted by its Market Areas and joins that brand × province group (new groups start at QC 90).
- **Money:** 150,000 THB entry fee per new branch once; every day a 5% royalty of franchise sales, where one franchise branch sells 70% of the average daily sales of one own branch of the same brand over its last 14 open days × the province's weather/event factor × QC ÷ 100 (brand stars are not multiplied again because own sales already include them; before the brand has any own sales, 5,000 THB stands in). Own sales per brand are kept as at most 14 daily rows in `GameState.ownSalesDays`. Both go to company cash and count as company revenue and profit; franchise has no costs.
- **QC and quota:** franchise branches use 1 head office quota unit per 5 branches (rounded up) and follow the Managed Units QC rule in the section above, including the brand-star drop below QC 70.
- **Cancel:** the player can end the contracts of one province group at no cost; its royalty stops.
- **Not modelled:** franchise branches have no Market Area, so they do not take customers from own branches, and they do not count toward the mai/SET branch rules.

## Food and business certifications (AUM2-CHG-216)

- **Where:** head office button "มาตรฐานและใบรับรอง"; needs a registered company. Numbers live in `data/certifications.json`.
- **Certificates:** Halal per brand (audit 150,000 THB, 20 days, renewal 50,000); GMP for the company (400,000, 30 days, renewal 120,000, operations level 2); ISO 9001 (600,000, 30 days, renewal 180,000, operations and accounting level 3); Green ESG (300,000, 15 days, renewal 200,000). Halal can be applied for only when no own branch of the brand has a pork menu open; pork skewer brands cannot apply.
- **Pass criteria (measured every day of the audit):** Halal = no pork menu open and brand stars 3 or more; GMP = own-branch QC average 85 or more; ISO = head office covers 100% of the quota every day and managed/franchise QC average 80 or more (skipped if there are none); ESG = tier 3–4 packaging at least 80% of pieces used and waste at most 15% of COGS.
- **Result:** a criterion missed on audit day = fail with the reasons listed; all met = pass with a 10% fail chance. After a fail the player pays the fee again and the audit takes 15 days.
- **Lifecycle:** valid 360 days; renew in the last 30 days; expired = suspended until the renewal is paid. Criteria broken 30 days in a row = probation (warning, effect kept), 60 days = suspended and a new audit is needed; recovering resets the count.
- **Effects (active or probation only):** Halal +5% customers for branches of the brand in the South or in community/tourism areas, pork menus locked; GMP preparation waste −30%; ISO managed/franchise QC +1 more per day when covered and losses 25% slower; ESG +5 trust from brand and VC investors on pass and renewal, fair share price +5%, exit quality +0.05.

## Player net worth (AUM2-CHG-218)

- **Before a company exists:** cash + stock and equipment at book value + Area deposits − all debts (bank, guarantee loan, past-due interest and fees) − bills not yet paid.
- **After registration:** the owner's own cash + (the player's share of the company's net assets **today**) − what the owner owes (guarantee debt and money borrowed from the company). It no longer waits for the monthly company valuation, so it moves every day. Moving company cash to the owner as a dividend or an owner loan leaves it unchanged.
- It is shown in the status row on every screen with a tap-to-open card, and on the Character screen (same function, `netWorthBreakdown`). A negative result is shown as a negative number.

## Holding company (AUM2-CHG-219)

- **Unlock:** company on the SET main board and at least 2 brands (owned or acquired). Numbers live in `data/holding.json`.
- **Restructure:** the player pays 2% of the company value (at least 5,000,000 THB) from company cash and waits 30 days (play continues). On the first quarterly board meeting day after that the Board of Directors votes like a SET uplift (AUM2-CHG-226: the board is the 10 largest shareholders other than the CEO; each member votes yes with chance = trust + archetype view, clamped 0-100; more than half of the members passes, a tie fails, no board passes). A yes makes the company a holding company. A no, or a lost SET listing or brand count at vote time, refunds the fee in full; after a board no the player can apply again once 30 days have passed.
- **When it is a holding company:** ingredient purchasing costs 1% less for each brand beyond the first, at most 5%, added to the purchasing department's discount; the company pays 300,000 THB + 50,000 THB per brand at every month end as an operating cost (an amount it cannot pay becomes unpaid bills); the holding screen shows every brand as a subsidiary with branch counts and yesterday's sales and profit.
- **Not modelled:** separate subsidiary cash, subsidiaries listing on the stock market themselves, overseas markets.

## Incidents (AUM2-CHG-221)

- **Rolling:** after overseas settlement each closing, if no card waits and 7 days passed since the last one, 5% chance; an incident type is picked among those with a valid target (overseas types need a market; global opportunity needs a brand above 4 stars), then a target. Numbers live in `data/incidents.json`.
- **Choosing:** 2 options; the option's score is the average of its factors (department level ÷ max, certificates 0/1, CEO NEG ÷ 10, brand stars, taste fit, QC). Odds: great 5+30s, as planned 30+20s, side effect 35−25s, bad 30−25s (rounded, sum 100). The player sees only low (<0.4) / mid / high (≥0.65).
- **Effects:** sales %, margin points, take points, taste, no new branches (all timed, at most 30 days; one permanent +2 margin), QC, cash, brand reputation, HQ morale, investor trust, GMP warning, exchange hedge (30 days) or shock, follow-up contract dispute 7–14 days later. Thai-business sales effects pay cash each day at 50% of the percent × yesterday's revenue.
- **Waiting:** a card unanswered for 3 days is decided with option 2. The 7-day run stops and refuses while a card waits.

## Overseas markets (AUM2-CHG-220)

- **Unlock:** the company is a holding company and the brand is above 3.5 stars (reputation above 350). Numbers live in `data/countries.json`.
- **Countries:** 12 in 3 tiers: Laos, Cambodia, Vietnam, Malaysia; Singapore, Taiwan, Japan, South Korea; Australia, UAE (Dubai), United Kingdom, United States. Each has a branch cap (30 to 800), an entry cost for the first 5 branches, a cost per extra branch, sales per branch per day at the base rate, a net margin, taste fit for food and for drinks / cafés, taste fit after localization and a localization cost. Malaysia and UAE need the brand's halal certificate; Singapore, Japan, South Korea, Australia, UK and US need the company's GMP. While a required certificate is suspended, expired or missing, that market stops selling (probation still sells).
- **Models (one per country × brand):** master franchise pays 35% of the entry cost, sets up in 30 days, earns 6% of sales (never a loss), the partner opens 1–5 branches each month end (by stars and taste fit) and pays 10% of the country's branch cost per new branch; joint venture pays 50% of every cost (localization −50%), sets up in 15 days and earns half the profit or loss; own company pays 100%, sets up in 30 days and earns the full profit or loss. JV and own company add branches in packs of 5 / 10 / 20 up to the cap. Reducing or leaving is allowed any time with no refund.
- **Daily:** sales = branches × base sales × brand star multiplier (as managed units) × taste fit ÷ 100 × QC ÷ 100 × Japan bonus (+20% at QC 95) × ESG bonus (+8% in Japan, Australia, UK with an active Green ESG) × market strength × ±10% daily swing × this month's exchange rate ÷ base rate. Net margin falls 0.5 point per QC point below 80. Income goes to company cash and counts as company revenue and profit.
- **QC:** starts at 90 and follows managed units (head office quota met +1 a day, short falls); strict countries (Singapore, Japan, UK, US) fall 1.5× faster; ISO 9001 helps as usual; below 70 drags the brand's stars like managed units; Japan below 80 drags twice as hard. Overseas branches use head office quota: own /3, JV /5, master /8.
- **Sales range:** every country × brand market rolls a market strength once at entry between 0.6 and 1.5 times the country's base sales (like a lucky or unlucky site), shown on the screen as a range of income per day; at every month end it drifts by at most 10% and stays inside the range. Base sales and branch costs follow real-world levels (see the Change Log for the table and sources).
- **Month end:** each currency gets a new rate within ±10% of its base rate.
- **Global Brand Bonus:** every country with positive income in the last 30 days adds 3% to the company value (max 30%), which also lifts the fair share price and the exit sale price. Money invested abroad counts as a business asset at cost.
- **Not modelled:** multi-outcome incidents and FX hedge (next PR), hourly shop play abroad.
