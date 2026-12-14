# AUM2-CHG-020 — Location & Market System Decision Register

**Date:** 2026-11-19
**Source baseline:** `main` at `dd24e02459c8b082ced5709d0282d8f1057b5f99` (post-CHG-019).
**Status:** Historical decision record through CHG-029. CHG-030 outcomes below govern the interpretation of the earlier open items. This file records owner decisions and open questions; it does not replace or amend active specifications `00`–`08`. Unapproved items must not be implemented as active rules.

## CHG-030 — Bangkok trial outcomes

| Pre-Cursor goal | Outcome | Active specification |
|---|---|---|
| 1–3 | Exact Category/Tier/Area allocation and tie rules. Bangkok keeps 15/30/25/10/20 Category shares and 20/30/50 Tier shares within the trial. | File 02 §Integer Traffic and Potential Demand Allocation; file 06 §17 |
| 4–5 | Twelve-Segment composition, hourly profiles, Demand, E and current-menu Product Preference. | Files 02 and 06 §17 |
| 6 | Area properties and generated rivals, one loan-term difficulty selection, configured equipment storage and standard utility rates. | Files 00–02 and 06 |
| 7 | Integer Basket and capacity/stock, quality via reference price, equipped/active Reputation, elapsed equipment life, whole-baht ledger and Subscription settlement. | Files 02–03, 05–06, 08 |
| 8 | Fixed world inputs per save and deterministic preview and snapshots. | Files 02 and 04 |
| 9 | Bangkok Commercial comparison uses 3:2:1 starting Traffic, 9/8/6 rent divisors Low/Medium/High, and price equal to reference per menu in the comparison. | File 06 §17 |

## CHG-034 — Category Shares for 77 provinces

The owner assigned each province to one of six profiles and approved the five Category Shares for each profile in [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034). This closes the historical open Category Share grouping and value decisions for the approved profiles.

## CHG-035 — Nationwide Area inputs and Location Selection

The owner approved [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) for Tier Shares, baseline 3:2:1 Area weights, shared 12-Segment composition and hourly weights, Traffic-based rent in every Category, 10× deposit, competitor ranges, opening hours and base utilities. The approved cards and naming flow are in [Location Selection](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#location-selection).

Sections 1–16 record the earlier design state. Open items closed by CHG-030, CHG-034 or CHG-035 are superseded within each change's scope.

## 1. Core market-system direction — APPROVED

- The player selects a province in Thailand.
- The selected province presents Market Categories. Each province may have different Category Traffic shares and a different number of Market Areas.
- Market Areas are created through Procedural Generation from configuration and Seed rather than by authoring a fixed list of every area.
- Each Market Area has a Traffic Tier: `High`, `Medium`, or `Low`.
- A player may operate at most one branch in a Market Area. Expansion requires selecting another Market Area.
- Competition continues to use the Standard Competitors system approved in D01; competitors do not need to be instantiated as fully simulated shops.
- A Market Area may be exclusive to one business type or allow a choice of multiple business types. If multiple types are allowed, they are alternatives for the player's one branch, not simultaneous businesses operated by the player in that area.

## 2. Traffic model — APPROVED DIRECTION

- The market-size input is **Traffic**, meaning the number of customer units passing through a Market Area in one day. Population is no longer the intended primary Market Area input.
- `MaxMarketAreaCount = ProvinceDailyTraffic / 10,000`. This defines the maximum number of Market Areas available in a province; 10,000 is not an average Traffic value or minimum Traffic requirement for each individual Area.
- In the selected 77-province dataset, every ProvinceDailyTraffic value is a multiple of 100,000, so division by 10,000 produces a whole-number maximum without province-level rounding.
- The same Category Share allocates both `CategoryDailyTraffic` and the Category's share of `MaxMarketAreaCount`. Whole-number `CategoryAreaCount` values must sum exactly to `MaxMarketAreaCount`; each Category must receive at least one Area. The integer allocation / remainder / tie rule remains UNRESOLVED.
- Within each Category, High / Medium / Low Tier shares divide `CategoryAreaCount` into whole-number Area counts. Whether Tier shares are common to all Categories or vary by Category remains UNRESOLVED.
- Traffic Weights distribute the Category's `CategoryDailyTraffic` among the Areas assigned to its Tiers. Tier Weights do not determine the number of Areas. The exact weights and integer Traffic allocation method remain UNRESOLVED.
- Traffic is allocated hierarchically: Province → Market Category → Market Area. Category Traffic totals must reconcile to Province Daily Traffic; the sum of Market Area Traffic in each Category must equal that Category's allocated Traffic.
- Bangkok Province Daily Traffic is `8,900,000` according to the selected 77-province dataset.
- Exact integer allocation / remainder rules for Category Traffic, Category Area counts, Tier Area counts and per-Area Traffic remain UNRESOLVED. Do not assume CHG-019's 24-hour rule defines these upstream allocations.

## 3. Market Categories — MC-01 APPROVED

The game uses the same five standard Market Categories in every province:

| ID | Category | Main Traffic-generating activity |
|---|---|---|
| `education` | Education | สถานศึกษาและกิจกรรมด้านการศึกษา |
| `commercial` | Commercial | การค้า สำนักงาน และกิจกรรมทางธุรกิจ |
| `community` | Community | ชุมชน ที่อยู่อาศัย และกิจกรรมในย่านชุมชน |
| `industrial` | Industrial | โรงงาน โกดัง และกิจกรรมอุตสาหกรรม / แรงงาน |
| `tourism` | Tourism | การท่องเที่ยว แหล่งท่องเที่ยว และกิจกรรมพักผ่อน |

Owner-approved classification rules:
- The main activity generating Traffic is the classification criterion.
- Each Market Area belongs to exactly one Market Category. A mixed-use area is assigned to its single main activity Category; its Traffic is not duplicated across Categories.
- All five Categories must be present in every province. Each Category must have strictly positive CategoryDailyTraffic and at least one generated Market Area; therefore each province has at least five Market Areas.
- Category meanings are consistent across all provinces, while each province has its own Category Traffic shares.
- Market Category is an input to the design of six systems: Segment Traffic Composition, hourly Traffic Profile characteristics, Competition, Market Events, baseline Rent and Business Eligibility / `allowedBusinessTypes`. These are approved influence domains only; detailed mechanics, modifiers and numerical values are not approved by MC-01.

## 3.1 National and Province Traffic Baseline — MC-01E APPROVED

- The national game baseline is `70,000,000` Traffic units per day across 77 provinces.
- Each province's `ProvinceDailyTraffic` uses the integer `population` value assigned to that province in the owner-provided file `thailand_population_70m_77provinces.json`.
- The selected file states that its values are based on the 2025 Population and Housing Census (สำมะโนประชากรและเคหะ พ.ศ. 2568), adjusted to a 70-million national base and rounded once to 100,000-unit increments.
- 18 of the 77 province values are marked as estimates in the source file.
- This is the owner's selected game Traffic baseline derived from the province dataset. It is not a claim that the figures are measured pedestrian / passerby counts.
- Category Traffic shares within each province remain UNRESOLVED. Shares must total 100% using exact integer ratios when later approved.
- The exact integer allocation / remainder rule from Province Traffic to the five Categories remains UNRESOLVED.
- MC-02A is APPROVED: every province's five Categories must each have strictly positive Traffic and at least one generated Market Area. The minimum total is therefore five Market Areas per province. The allocation / remainder algorithm that preserves these minimums remains UNRESOLVED.
- The previous Bangkok example total of 10,000,000 and Category shares 15/30/25/15/15 remain illustrative only; the selected source file assigns Bangkok 8,900,000 baseline Traffic units.

## 3.2 Bangkok Category Traffic Shares — MC-02B WORKING DRAFT

**Status: PROPOSED / WORKING DRAFT ONLY. Not an approved Balance Config and not a permanent rule.**

The owner selected option B as the starting point for designing Bangkok's Category Traffic shares:

| Category | Working share | Bangkok Traffic / day |
|---|---:|---:|
| Education | 15% | 1,335,000 |
| Commercial | 30% | 2,670,000 |
| Community | 25% | 2,225,000 |
| Industrial | 10% | 890,000 |
| Tourism | 20% | 1,780,000 |
| **Total** | **100%** | **8,900,000** |

Calculation basis: Bangkok `ProvinceDailyTraffic = 8,900,000`, from the owner-selected 77-province dataset. Each Category Traffic is the exact integer product of the working share and the province total.

Rules for handling this working draft:
- These shares are a starting point for further design and review only.
- They apply to Bangkok only as a working example; do not copy them to other provinces.
- They are not CURRENT mechanics, not a final province profile and not approved Balance Config.
- The owner has not yet approved these values as final.
- Revisions may be made after reviewing Bangkok's market characteristics and downstream Market Area / Tier / Segment behavior.
- The values sum to 100% and the calculated Traffic totals reconcile exactly to 8,900,000.

## 4. Market Area Traffic Tiers — direction selected; values unresolved

- Tiers are `High`, `Medium`, and `Low`.
- **MC-03A / MC-03B APPROVED (AUM2-CHG-027):** each province has its own Category Share set and exactly one High / Medium / Low Tier Share set. Category Share and Tier Share values may differ between provinces, but all five Categories within a single province must use that province's one Tier Share set. Category Shares allocate both Category Traffic and Category Area slots. The numeric percentages, province profiling method and whole-number remainder / tie rules remain UNRESOLVED.
- Tier Shares divide the Category's Area count; Traffic Weights distribute the Category's Traffic among those Areas. The sum of Area Traffic must equal Category Traffic; the 10,000 basis determines the province's maximum Area count, not an average Traffic value per Area.
- Example Tier shares `10% / 30% / 60%` are not approved.
- **Owner-approved testing plan (MC-03C, AUM2-CHG-026):** keep two candidate global Traffic Weight ratios, `High:Medium:Low = 3:2:1` and `4:2:1`, for side-by-side testing with rent, sales and resulting business outcomes. The decision to test both candidates is approved; **neither ratio is an approved permanent value or active Balance Config**. Hold province/category total Traffic, numbers of Areas at each Tier and other scenario inputs equal when comparing. The Traffic Weight ratio is one global parameter set used across all provinces and Categories per test scenario; Category Share and province-level Tier Share can vary by province. Actual ratios remain UNRESOLVED until test evidence and an explicit owner choice.
- Number of Areas per Tier, Tier assignment, per-Tier Traffic calculation and integer remainder handling remain UNRESOLVED.
- `Small / Medium / Large` is not an approved universal tier scheme.

## 4.1 Bangkok MC-03D — Tier Share Working Draft (AUM2-CHG-029)

**Status: PROPOSED / WORKING DRAFT numeric test values only; NOT approved Balance Config.**

The owner selected **Bangkok only** Tier Share option B: High **20%**, Medium **30%**, Low **50%**. The existing approved MC-03 rule remains one provincial Tier Share set shared across all five Categories.

| Bangkok tier | Working share | Nominal province-level Area slots (of 890) |
|---|---:|---:|
| High | 20% | 178 |
| Medium | 30% | 267 |
| Low | 50% | 445 |
| **Total** | **100%** | **890** |

- These province-level nominal counts are arithmetically exact but **do not prescribe per-Category Tier Area counts**; the integer allocation / remainder / tie method is the next design step.
- Bangkok Category Share option B (Education 15% / Commercial 30% / Community 25% / Industrial 10% / Tourism 20%) remains a separate PROPOSED / WORKING DRAFT, as recorded under MC-02B.
- Neither Bangkok working draft is a production Balance Config or final 77-province profile. No approved permanent Traffic Weight value is implied; both `3:2:1` and `4:2:1` remain balance-testing candidates.
- Do not copy Bangkok Tier Share percentages to any other province.

## 5. Customer Segment Traffic — 12 approved IDs, composition unresolved

| Segment ID | กลุ่มลูกค้า |
|---|---|
| `school_student` | นักเรียน |
| `white_collar` | พนักงานออฟฟิศ |
| `blue_collar` | ผู้ใช้แรงงาน |
| `lower_income_family` | ครอบครัวชนชั้นล่าง |
| `middle_income_family` | ครอบครัวชนชั้นกลาง |
| `food_enthusiast` | นักชิม |
| `health_conscious` | คนรักสุขภาพ |
| `tourist` | นักท่องเที่ยว |
| `homemaker` | พ่อบ้าน/แม่บ้าน |
| `university_student` | นักศึกษา |
| `wealthy_family` | ครอบครัวเศรษฐี |
| `senior_citizen` | ผู้สูงอายุ |

Owner decisions:
- Every Market Area has Traffic represented across the 12 approved Segments; composition differs according to market characteristics.
- **D06 — unit of family Traffic:** every Segment is counted in customer units. For individual Segments, one individual = one unit. For family Segments, one family / household = one unit regardless of member count.
- One family unit that becomes a buyer creates one Customer and one Order. That Order may contain multiple Product Units; the existing partial-fulfilment rule applies when stock is insufficient.
- Illustrative Category affinities only: Education—students; Commercial—office workers; Industrial—workers; Community—families, homemakers and seniors; Tourism—tourists and food enthusiasts. These are not numerical weights or permanent formulas.
- Segment Traffic shares and values are not yet approved. `Area Affinity` is not an approved permanent formula.

## 6. Business eligibility and cross-business Demand — D01 / D08 RESOLVED

- Proposed field: `allowedBusinessTypes`, listing the business types permitted in a Market Area.
- A Market Area supports at most one player branch, and that branch operates one selected business type.
- If multiple business types are allowed, they are alternatives from which the player selects one; they are not simultaneously operated by the player in the same area.
- **D08:** calculate the player's Demand for the business type selected for that branch. Do not calculate simultaneous player-branch Demand for all permitted business types in the same Market Area.
- Standard Competitors remain governed by D01. How competitor composition / strength varies by Category and selected business type remains UNRESOLVED.

## 7. Daily Traffic and Events — D09 APPROVED PRINCIPLE

- Baseline Traffic for each Market Area is stable configuration data.
- Events may increase or decrease Traffic on a particular day. Examples: tourism festivals, weather-related changes, school activities and special events.
- Event catalogue, stacking / priority, affected Categories / Tiers, numerical modifiers, and separation between Traffic changes and Weather Demand effects remain UNRESOLVED.

## 8. Market Area property schema — D10 PROPOSED

| Field | Intended meaning | Status |
|---|---|---|
| `marketAreaId` | Stable Market Area identifier | PROPOSED |
| `provinceId` | Parent province | PROPOSED |
| `marketCategoryId` | Parent Category | PROPOSED |
| `trafficTier` | High / Medium / Low | Direction selected; schema pending |
| `dailyTraffic` | Daily Traffic units in the area | PROPOSED |
| `segmentTraffic[12]` | Daily Traffic by approved Segment | PROPOSED |
| `allowedBusinessTypes` | Business types permitted in the area | PROPOSED |
| `rentPerDay` | Daily rent | PROPOSED |
| `deposit` | Deposit; accounting semantics must retain existing finance rules | PROPOSED |
| `competitionTier` | Competition structure input | Existing concept; area mapping pending |
| `weatherExposure` | Sensitivity to weather | Existing field; generated values pending |
| `storageIndex` | Storage capacity tier | Existing field; generated values pending |
| `electricity`, `water` | Utility availability / capability | Existing fields; generated values pending |
| `allowedHours` | Permitted operating hours | Existing field; generated values pending |

This is a proposed schema, not an approved final record. Additional / removed fields require owner direction before integration.

## 9. Competition and operating hours — D11 PARTIAL; D12 APPROVED

Competition:
- Continue using the Standard Competitors model from D01.
- `competitionTier` and the player's Career Competition Difficulty remain the conceptual inputs under D01.
- Competitors do not need to be generated as fully simulated individual shops.
- Category- and business-specific competitor variation remains UNRESOLVED.

Operating hours:
- The player chooses each branch's schedule within the selected Market Area's `allowedHours`.
- Preserve the existing Global Clock: earliest branch opening 07:00 and common end-of-day close at 24:00, subject to current D02 / CHG-011–014 rules.
- `allowedHours` is a location constraint, not a Traffic or Demand Profile.

## 10. Hourly Traffic Profiles — D13 / D14 direction selected

- The design direction is to maintain a 24-hour Traffic Profile for each of the 12 Segments. Profiles may differ by Segment; they are not required to have different values in every case.
- The same Segment Profile is used every day; weekday / weekend variants are not part of the current selected direction.
- Profiles are evaluated against the game's Global Clock.
- Exact hourly weights remain UNRESOLVED.
- CHG-019's `SegmentHourlyDistribution` currently applies to Population allocation and remains the active main rule until a later approved change is merged. The Traffic model must explicitly adapt / replace its Population input; do not silently treat CHG-019 as already changed.

## 11. Procedural Market Area Generation — D15 APPROVED DIRECTION

- Generate Market Areas procedurally from configuration and Seed rather than authoring a complete fixed list.
- Present generated previews when the player selects a province / Market Category.
- Generate / commit the selected area's data to the player's game state and save it when the player selects that area.
- Revisiting the same selected area must reproduce the same data using the same Seed / stable identity.
- Still UNRESOLVED: configuration schema; Seed hierarchy; stable MarketArea ID construction; preview RNG isolation; exact preview-to-persist point; Save / Load versioning and migration; and how new areas are added without changing previously selected areas.

## 12. Balance Testing — D16 PROPOSED

Compare Market Areas with the same business type, recipes, prices, equipment and operating assumptions while varying:
- High / Medium / Low Traffic Tier;
- Market Category;
- Daily Traffic and Segment Traffic Composition;
- rent and competition.

Candidate metrics: Daily / hourly Traffic, Potential Market Demand, Store Demand, Sales and Product Units, profit after rent, cash, remaining inventory, Lost Sales and unfulfilled demand.

Test design, run count, Seed coverage, target profitability bands and pass / fail thresholds remain UNRESOLVED. No profit target or final Balance values are approved by this register.

## 13. CHG-019 carry-forward and migration boundary

CHG-021 is CURRENT on `main`. Its Traffic-based Market Area input supersedes CHG-019's `DailySegmentPopulation` input; the following approved integer-allocation principles are retained where applicable:
- Integer Traffic / customer counts; no fractional people or customer units.
- Largest Remainder Method for allocating each Segment's daily total across 24 hours.
- `EffectiveDemandRate` capped at 100% of the relevant hourly Segment Traffic.
- Daily expected Potential Market Demand rounded to nearest integer, with 0.5 rounded up.
- Exact integer numerator / denominator arithmetic; no floating-point customer counts.
- Seeded RNG for equal-remainder tie resolution and reproducible results.

CHG-021 has replaced CHG-019's `DailySegmentPopulation` input with Province / Category / Market Area Traffic and `segmentTraffic[12]` on `main`. The old Population input is superseded; the retained integer-allocation principles apply to Traffic. The exact allocation rules for Province → Category → Market Area and Tier distribution still need to be specified; the 24-hour Largest Remainder rule does not automatically define those upstream allocations.

Product Demand integer allocation remains UNRESOLVED. D08's one-business-per-player-branch decision does not define the conversion from Product Preference to integer Product Demand.

## 14. Superseded / not approved concepts

- Population as the primary Market Area market-size input.
- Fixed 25% Population-to-Traffic conversion.
- Population-based Province Market Pool.
- The previous fixed list of 18 Location IDs as the new catalogue.
- Manually authoring every Market Area as the primary generation method.
- `Small / Medium / Large` as mandatory universal tiers.
- `Area Affinity` as a permanent formula.
- Bangkok Traffic `10,000,000`, Category shares `15/30/25/15/15`, Tier shares `10/30/60`, and Tier weights `3:2:1` as approved Balance Config values.

| MC-01A | Market Category set | Standardize Education, Commercial, Community, Industrial and Tourism across provinces. | APPROVED |
| MC-01B | Category classification | Classify each Market Area by the main activity generating its Traffic. | APPROVED |
| MC-01C | Category membership | Exactly one Market Category per Market Area; mixed-use areas are classified by their main Traffic-generating activity. | APPROVED |
| MC-01D | Categories in every province | All five standard Categories are present in every province. | APPROVED |
| MC-02A | Positive Category Traffic and minimum Area count | Every Category in every province must have positive Traffic and at least one generated Market Area; at least five Areas per province. | APPROVED; allocation details open |
| MC-03A | Province-specific Category Shares | Each province has its own five-Category Share set, used for both Traffic and Area slots; proportions may differ according to province characteristics. Numeric province profiles remain unresolved. | APPROVED STRUCTURE; VALUES UNRESOLVED |
| MC-03B | Province-specific Tier Shares | One High / Medium / Low Tier Share set per province, applied unchanged to all five Categories in that province; it may differ across provinces. Numeric shares and integer allocation remain unresolved. | APPROVED STRUCTURE; VALUES UNRESOLVED |
| MC-03C | Global Traffic Weight trial candidates | Run both `3:2:1` and `4:2:1` against identical area/traffic assumptions, then compare rent, sales and profitability before choosing. Global weights are shared across provinces and Categories for each scenario. | APPROVED TEST PLAN ONLY; BOTH VALUES PROPOSED / NOT FINAL |
| MC-03D | Bangkok Tier Share Working Draft | Use High/Medium/Low = 20%/30%/50% for Bangkok trial only, shared across all five Categories; nominal province-wide counts 178/267/445 of 890. Not final or Balance Config; per-Category rounding unresolved. | PROPOSED / WORKING DRAFT; trial choice approved, numeric profile not final |
| MC-02B | Bangkok Category Traffic shares | Option B (15/30/25/10/20) selected as a working starting point only; calculated Traffic totals 1,335,000 / 2,670,000 / 2,225,000 / 890,000 / 1,780,000. | PROPOSED / WORKING DRAFT; not final-approved |
| MC-01E | National / Province Traffic baseline | 70,000,000 total daily Traffic units across 77 provinces, using each province's integer value from the owner-provided 70m / 77-province JSON. | APPROVED |
| MC-01F | Category influence domains | Category informs Segment Composition, hourly Traffic Profile characteristics, Competition, Market Events, baseline Rent and Business Eligibility. Detailed mechanics remain open. | APPROVED DIRECTION |

## 15. D01–D16 consolidated status — historical snapshot through CHG-029

**หมายเหตุ:** ตารางนี้บันทึกสถานะการตัดสินใจ ณ สิ้น CHG-029 ไม่ใช่ทะเบียน GAP หรือรายการงานปัจจุบัน. CHG-030, CHG-034 และ CHG-035 ปรับ/ปิดประเด็นที่เกี่ยวข้องภายหลังตามขอบเขตของแต่ละ Change Set. ให้ใช้ Specification 00–08 และ Readiness Audit §11–13 สำหรับสถานะปัจจุบัน.

| Question | Topic | Consolidated answer | Status |
|---|---|---|---|
| D01 | Business eligibility per Market Area | Both exclusive-business areas and areas allowing a choice of business types; one player branch and one selected business per area. | APPROVED |
| D02 | Number of areas | Maximum Market Area capacity = ProvinceDailyTraffic / 10,000; Category Share allocates whole-number Area slots, then Tier Shares divide those slots. Category / Tier integer remainder rules remain open. | APPROVED DIRECTION / PARTIAL |
| D03 | Previous 18 areas | Redesign; old list is not the new catalogue. | APPROVED |
| D04 | Province / area unlocking | Province-first selection is the direction; starting province availability and unlock progression open. | PARTIAL |
| D05 | Market-size input | Daily Traffic replaces Population as the design input; Traffic means customer units passing through an area per day. | APPROVED; integrated by CHG-021 |
| D06 | Family Traffic unit | One family / household = one Traffic unit, one Customer and one Order, regardless of member count. | APPROVED |
| D07 | Cross-area allocation | Allocate Province Traffic to Categories and Areas; preserve totals at each level. No person-level identity model is specified. | APPROVED PRINCIPLE |
| D08 | Demand across businesses | One player branch and one selected business type per Market Area; Demand is for that selected business. | RESOLVED |
| D09 | Daily variation | Stable baseline Traffic; Events may change Traffic on specific days. Mechanics / values open. | APPROVED PRINCIPLE / DETAILS OPEN |
| D10 | Market Area properties | Proposed schema in Section 8. | PROPOSED |
| D11 | Competition | Standard Competitors per D01; Category / business-specific variation open. | PARTIAL |
| D12 | Operating hours | Player selects branch hours within `allowedHours`, preserving Global Clock. | APPROVED |
| D13 | Segment hourly profile | Distinct 24-hour Traffic Profile per Segment; exact weights open. | APPROVED DIRECTION / VALUES OPEN |
| D14 | Day-type profile | Same Profile every day, evaluated against Global Clock; calendar mapping details open. | APPROVED DIRECTION / DETAILS OPEN |
| D15 | Dataset generation | Procedural generation from Config + Seed, preview, persist on selection, deterministic revisit. | APPROVED DIRECTION / DETAILS OPEN |
| D16 | Balance Testing | Compare Tiers, Categories, rent and competition using common business inputs and candidate metrics. | PROPOSED |

## 16. Historical next work order at CHG-029 — superseded by later decisions

**หมายเหตุ:** รายการต่อไปนี้เป็นแผนงาน ณ CHG-029 เท่านั้น ไม่ใช่คำสั่งงานปัจจุบัน. หลังจากนั้นมีการอนุมัติ/บันทึก CHG-030, CHG-034 และ CHG-035 แล้ว. ห้ามเริ่มงานจากรายการนี้โดยไม่ตรวจ Readiness Audit §13 บน main ล่าสุด.

1. Review and refine the Bangkok MC-02B working shares; the same shares allocate both Category Traffic and Category Area slots.
2. Define the integer allocation / remainder / tie rule for Category Traffic and whole-number CategoryAreaCount while preserving positive Traffic and at least one Area per Category.
3. Define High / Medium / Low Tier shares and the integer allocation of whole-number Area counts within each Category.
4. Define Traffic Weights and the integer allocation of each Category's Traffic among its Areas, preserving exact Category totals.
5. Define the 12-Segment Traffic Composition by Category / Market Area.
6. Complete Market Area properties and competition mapping.
7. Define 12 Segment hourly Traffic Profiles and Global Clock mapping.
8. Complete Procedural Generation, Preview, Seed, stable ID and Save rules.
9. Run the Bangkok synthetic simulation and Balance tests.
10. Continue the remaining approved Traffic-system design through subsequent Change IDs and PRs.

**Important:** This register is a consolidated planning record. It does not make PROPOSED or UNRESOLVED values active rules. CHG-019's Population input is superseded by merged CHG-021; its retained integer-allocation principles continue to apply where specified.
