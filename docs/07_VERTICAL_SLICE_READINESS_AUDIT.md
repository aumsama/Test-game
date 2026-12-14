# Vertical Slice Readiness Audit — Current Specification and Runtime Readiness

## Status

**Specification baseline:** GitHub `main` is the sole current specification source. The current approved data includes 24 base Product IDs, 77 Ingredient Options (73 CHG-062 + four Topping additions), 12 Global Packaging Options, equipment-derived Fresh expiry, kg-eq storage, conditional SP03 FOOD +5, FOOD/OPS base error values, Marketing integration and Save V1.

**Readiness conclusion:** PARTIAL. Owner-approved specifications and static data are documented. Runtime implementation and execution are NOT RUN; TC-01–TC-40 have not been executed in the Game Engine. Do not infer playable or runtime readiness from specification completeness or spreadsheet checks.

**Current assessment:** §§11–14 contain the active completeness matrix, open gaps, implementation gate and CHG-062 acceptance status.

---

# Current Specification Integrity

The active Ingredient Catalog, Ingredient Options, Recipes and quality calculations are defined by file 08 and the approved CHG-062 Product Register.

- The 24 approved Product IDs and their Recipe quantities are the current product scope.
- The 77 Ingredient Options use their registered purchase units, prices, stars and Impact values.
- IngredientQualityScore is calculated from actual Recipe quantities and selected Ingredient Options using file 08 §13.
- FinalFoodQualityScore adds the Primary Production Actor FOOD and the conditional SP03 +5 exception only for the three approved Cold Press Product IDs under file 08 §23.
- Each Product Unit requires its approved Global Packaging selection. Packaging is a Consumable Resource and does not contribute Food Quality Points.
- No Customer Satisfaction, Quality Experience, Repeat Customer Pool, Quality Preference or QualityTarget / QualityTolerance model is part of the active D01 / Food Quality specification.

The market uses the approved Province → Market Category → procedural Market Area model, daily Traffic and 12 approved Customer Segments. Fixed Location catalogues and six-Segment profiles are not current inputs.

The D01 active path is Product Preference allocation → integer price response → Competition / Reputation allocation, subject to the approved demand cap and seeded integer allocation. Store Demand is not re-converted through a second purchase-intent or satisfaction stage.

Packaging uses the 12 Global Packaging Options. Fresh/Dry inventory, kg-eq capacity, equipment-derived Fresh duration, 24:00 unchilled Fresh expiry, FIFO, COGS and Save follow the current rules in files 02, 03, 06 and 08.

Runtime implementation and execution remain NOT RUN. TC-01–TC-40 have not been executed in the Game Engine. Specification completeness and static spreadsheet checks do not establish playable/runtime readiness.

---

# 11. Post-CHG-031 System & Config Completeness Audit

**Scope:** Current assessment by system. §§11.1–11.2 give the evidence and remaining work. This is a specification review, not a runtime test. Status meanings:

- **COMPLETE (SPEC):** required V1 logic and primary config are documented; runtime testing is tracked separately.
- **PARTIAL:** some logic is documented, but required values, integration boundaries or tests remain.
- **MISSING:** no sufficient active specification/config was found.
- **NOT REQUIRED FOR FIRST VERTICAL SLICE:** intentionally outside the first playable Bangkok slice; may still be required for the complete game.

| System | Current status | What is now specified | Remaining gap / evidence needed |
|---|---|---|---|
| New Game Setup / Bank meeting | SPECIFIED | Name, gender and appearance are selected first. The loan term is confirmed in the bank scene after Starting Traits and before Business Selection. See files 01, 03 and 04. | Character appearance assets for the first two scenes, runtime flow and save/load tests |
| Character Creation / Trait | PARTIAL | Q1–Q9 and core Trait / FOOD / OPS / END / MKT concepts are specified | Trait XP thresholds and actor-specific integration / runtime tests |
| Three starting businesses | COMPLETE (SPEC) for identity and hourly production direction | All produce during opening under CHG-036, using selling units, installed equipment and operator limits | G01–G05, S01–S05 and EQ-06 model data are specified. Boxed-meal and beverage installation points are UX/UI scene work. Staffing integration remains. |
| Ingredient / Recipe / Food Quality | SPECIFIED for approved Recipes and core scoring | 77 approved Ingredient Options and 24 approved base Product Recipes, per-ingredient rounding, main cook FOOD, and the [common price table](06_BALANCE_CONFIG_V1.md#15-global-quality-price-band-v1) | Compatibility Matrix for 24 Products specified in file 08 §28; integration and runtime purchase, production, scoring, COGS and Save/Load validation GAP-14; Topping implementation remains under OPEN-01. First Slice uses the approved egg Recipe without an Extra Egg feature. |
| Global Topping System V1 | DESIGN RESOLVED | All six Toppings for 13 Smoothie/Bingsu Products; omit unavailable selections; base actor, time and quality; files 02/03/04/06/08 | Catalog binding, integration and Runtime validation pending |
| Market Area Generation / Location Selection | SPECIFIED for shared CHG-034/035 inputs; PARTIAL for national rollout | [Balance Config §18](06_BALANCE_CONFIG_V1.md#18-province-profiles-for-market-category-shares--aum2-chg-034) and its shared inputs cover all 77 provinces. [Location Selection](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#location-selection) specifies province, Category, card and shop-name flow. | Additional province inputs in GAP-11; runtime generation, UI and Save validation |
| Customer / Potential Demand / D01 | COMPLETE (SPEC) for Bangkok trial | Traffic → Segment → Hourly Traffic → Purchase Propensity → Product Preference → D01 Price / Competition / Reputation | Runtime seeded allocation tests; Social Ads / Membership / Delivery audience integration and no-double-count tests |
| Order / Basket / Service | PARTIAL | Integer Basket Distribution, order/unit distinction and hourly service → production → stock fulfilment order are specified | End-to-end engine tests for all Segments, partial fulfilment and lost-sale accounting |
| Central Inventory Bag | COMPLETE (SPEC) for owner decisions | Shared bag, 20 starting slots, 100 maximum, one slot per equipment item, ingredient-option stack separation, Fresh expires at 24:00 outside compatible refrigeration, Dry Ingredients and Packaging do not expire, one-slot expansion with 1,000 THB first unlock and +500 THB per subsequent unlock | UI, capacity validation and Save persistence tests |
| Branch Warehouse / Storage | PARTIAL | Separate Fresh/Dry storage, FIFO, F01–F05 and D01–D05 with kg-eq capacity and equipment-derived Fresh duration are configured; unchilled Fresh expires at 24:00, Dry Goods and Packaging do not expire | Runtime capacity / transfer / Fresh-expiry / Dry-no-expiry and Save/Load tests |
| Packaging / Consumable Resources | PARTIAL | Packaging is distinct from Food Ingredients, uses shared bag slots and contributes to inventory / COGS | Runtime purchase, stock deduction, production gate, COGS and Save validation for the 12 approved Global Packaging options |
| Wholesale Market | SPECIFIED formula and seasonal rates; PARTIAL for data and runtime | Standard price per purchase option × seasonal factor × market-wide event factor; 7-day price history; shop and all-product views, one cart payment into the central bag | Complete harvest calendar and event inputs; validate filters, pricing, checkout and history |
| Sell Price / Branch Hours | SPECIFIED UI design in CHG-039 | Show actual unit cost, quality-based reference price and live unit profit. Show the location window before setting and saving branch hours | Validate UI against recipe and stock data, D01 price input and the branch operating schedule |
| Production / Preparation | SPECIFIED shared formula; PARTIAL for data and runtime | Sum eligible staffed points at their configured work/model rate during opening | Work/model data, production assignments and runtime integration; Trait parameters where applicable |
| Utilities | COMPLETE (SPEC) for formula and rates | Electricity 5 THB/unit, Water 10 THB/unit; Location base use + per-model equipment use by actual operating hours, including preparation | Generated Market Area utility values and runtime meter/accounting reconciliation |
| Advertising / Marketing | PARTIAL | The seven offers and their effects are specified in file 02 §D and file 06 §11. Social Ads +20% applies before D01 Competitor Allocation with Social/Delivery audience deduplication. Membership adds 20% of Base Store Demand within approved caps. | Integer audience allocation and combined-channel testing, Subscription settlement tests, Packaging / Menu Promotion integration and long-term Reputation sources |
| Equipment / Depreciation / Resale | PARTIAL | Per-ID rates for 15 pork models, five approved EQ-05 models and eight EQ-06 owner-revised models; installed-only straight-line depreciation, non-cash posting capped at remaining Book Value, and resale at Book Value | Runtime ledger and resale tests (GAP-08) |
| Daily Accounting | PARTIAL | P&L, Cash Flow, Balance Sheet, Daily Closing order, automatic debt settlement and whole-baht posting rules exist; CHG-031 adds non-cash depreciation | Runtime reconciliation tests after depreciation and new Delivery platform fee postings; remaining payroll / obligations and rounding cases |
| Save / Load | PARTIAL | Auto / Manual / Export / Import, 7-day snapshots, pinned World Config and Area snapshots are specified. CHG-031 requires migration, backup-before-migration, source preservation on failure, checksum rejection and recovery from latest valid snapshot | Concrete schema migration implementation, migration fixtures across versions, Auto Save failure transaction and cross-device import tests |
| Balance Testing | MISSING (runtime evidence) | Historical calculation fixtures and CHG-030 arithmetic checks exist | No evidence of current Game Engine end-to-end runtime tests for CHG-030 / CHG-031 |

## 11.1 Detailed Logic / Formula / Input / Config / Output / Validation / Test Matrix

This matrix audits the active specifications and Balance Config. It separates written design from executable readiness. A COMPLETE formula does not mean that the Engine has passed a test. `MISSING` in the Test column means no current CHG-030 / CHG-031 Engine runtime evidence was found.

| System | Logic | Formula | Input variables | Config values | Output / integration | Validation | Current Engine tests | Overall |
|---|---|---|---|---|---|---|---|---|
| New Game Setup / Bank meeting | COMPLETE for approved flow | COMPLETE for loan-term selection rules | Name, gender, appearance and confirmed term | COMPLETE for loan-term options and starting balances | SPECIFIED; bank scene uses the included art | PARTIAL: remaining appearance assets, runtime flow and state validation | MISSING | COMPLETE (SPEC) for the flow |
| Character Creation / starting Traits | COMPLETE | COMPLETE for Q1–Q9 scoring and starting Trait allocation | COMPLETE | COMPLETE for starting Trait set | COMPLETE for Character Result and confirmed Trait state | COMPLETE for 9 answers, one choice each, total 9 starting points and allowed Trait IDs | MISSING | COMPLETE (SPEC) for creation; long-term progression PARTIAL |
| Trait progression after start | PARTIAL | PARTIAL: some Trait effects have formulas, thresholds and progression controls are not complete | PARTIAL | MISSING: Trait XP thresholds / unlock progression values | PARTIAL: Actor-specific effect handoff to all systems needs validation | PARTIAL | MISSING | PARTIAL |
| Three starting businesses | COMPLETE for identity and opening-hours production | SPECIFIED shared formula; PARTIAL for work/model and operator integration | CHG-062 defines 24 Product IDs / Recipes (3 pork, 5 boxed meal, 10 smoothie, 3 bingsu, 3 Cold Press) and CHG-070 brings the current catalog to 77 Ingredient Options; Product-specific Compatibility specified in file 08 §28; Topping design resolved; Extra Egg feature closed for First Slice | SPECIFIED: 15 pork models, five approved EQ-05 models, eight EQ-06 owner-revised models. Design EQ-05/EQ-06 points and compatibility in UX/UI scene work | PARTIAL: hourly service / production / fulfilment runtime integration remains | PARTIAL: installation, swap, Bag, stock and Save runtime validation remain | NOT RUN | PARTIAL |
| Ingredient / Recipe / Food Quality | SPECIFIED (CHG-062) | actual quantity, per-item rounding, main cook FOOD, conditional SP03 +5 and unchanged reference-price bands | 77 Options and 24 existing base Product Recipes | Approved data and 24-Product Compatibility defined | Reference price and actual-lot cost including selected Packaging specified | Static fixtures only; runtime purchase/production/COGS tests remain | NOT RUN | PARTIAL |
| Market Area Generation / Location Selection | COMPLETE for the approved selection flow and shared generation rules | COMPLETE for Category / Tier / Area allocation, rent and deposit | 77-province Traffic baseline and shared 12-Segment / hourly tables | Shared Tier, Traffic, operating hours, base utilities and competition inputs approved; additional province-specific inputs in GAP-11 | Card displays seeded values; confirm and retain shop name with Area snapshot | Arithmetic examples documented; viewport, setup and Save runtime validation pending | MISSING | PARTIAL |
| Customer / Potential Demand / base D01 | COMPLETE for Bangkok trial | COMPLETE for base Price / Competition / Reputation fraction and integer Demand allocation | COMPLETE for base Traffic, Segment, hourly, propensity and menu preference inputs | COMPLETE for base Bangkok trial values | COMPLETE for base D01 Store Demand | PARTIAL: seeded Engine, cap, integer and cross-stage checks remain | MISSING | COMPLETE (SPEC) for base Bangkok D01 |
| Order / Basket / Service | COMPLETE for Customer → Order → Product Unit distinction | PARTIAL: Basket distributions are defined; full service/production/stock result composition needs runtime proof | COMPLETE for base Segment / business Basket inputs | COMPLETE for Bangkok Basket trial | PARTIAL: hourly Service → Production → Stock → fulfilled/lost output requires end-to-end validation | PARTIAL: partial fulfilment and lost-sale accounting need test fixtures | MISSING | PARTIAL |
| Central Inventory Bag | COMPLETE | COMPLETE for slot expansion pricing | COMPLETE for equipment, ingredient option and resource stack keys | COMPLETE: 20 starting slots, 100 maximum, first extra slot 1,000 THB, +500 THB per later extra slot | COMPLETE as design contract; UI / Save state not runtime-tested | PARTIAL: slot limits, stack separation and transfer validation need tests | MISSING | COMPLETE (SPEC) for owner-approved bag rules |
| Branch Warehouse / Storage | SPECIFIED for Fresh/Dry batch model and FIFO | kg-eq capacity and equipment-derived Fresh expiry; unchilled Fresh expires at 24:00 | F01–F05 / D01–D05 class, capacity and Fresh durations in file 06 | DATA DEFINED; transfer uses min(CurrentDaysLeft, TargetStorageDuration) | quantity, actual lot cost, quality, kg-eq and expiry state | Runtime capacity, FIFO, expiry and cross-batch tests remain | NOT RUN | PARTIAL |
| Packaging / Consumable Resources | COMPLETE for separation from Food Ingredients and absence of Food Quality Points | SPECIFIED: per-piece cost = pack price / 100; one primary Box/Cup plus one Bag consumed per Product Unit | COMPLETE: 12 Global Packaging Resource IDs | DATA DEFINED: purchase unit pack, 100 pieces / 500 g, 5 g / piece, exact prices, Dry / no expiry | SPECIFIED: stock deduction, production gate and COGS; Runtime posting remains untested | STATIC CHECKED: 12 catalog options and 24 mappings; Runtime stock/COGS/Save tests remain | NOT RUN | PARTIAL (SPEC CURRENT) |
| Wholesale Market | COMPLETE for price model and history UI | SPECIFIED CHG-037 formula and single-event rule | BasePrice per Ingredient Option; seasonal eligibility | 0.70 in harvest / 1.00 otherwise; missing per-ingredient harvest dates, event catalog and occurrence chance | PARTIAL: daily wholesale prices and price history require configured inputs | Check harvest boundaries, event expiry, no event overlap and combined multipliers | MISSING | PARTIAL |
| Production / Preparation | COMPLETE for the three business-specific production patterns | PARTIAL: task-time and full throughput / preparation-duration formula still need integration; FOOD/OPS base formulas are specified | PARTIAL: Equipment Physical Capacity, actor Trait and planned quantity must be connected | PARTIAL: equipment capacities and preparation Stamina drain exist; BasePreparationWaste, BaseFoodExecutionError and BaseOperationalError are now 5% each | PARTIAL: Effective Production Capacity and completion time cannot be calculated for every case; execution error design resolved: existing production units, exact fractional Waste and controllable-work retry | PARTIAL: readiness before opening, hourly capacity, waste bounds and retry outcomes need validation | NOT RUN | PARTIAL |
| Utilities | COMPLETE | COMPLETE for Location base use + per-model Equipment Operating Hours | COMPLETE for base and equipment operating-hour inputs | COMPLETE for electricity 5 THB/unit, water 10 THB/unit and documented per-model usage; generated-area base usage is shared by Category under file 06 §18 | COMPLETE at formula level, including equipment use during preparation | PARTIAL: generated-area meter / ledger reconciliation needs runtime validation | MISSING | COMPLETE (SPEC) for formula and rates; runtime PARTIAL |
| Reputation | COMPLETE for initial D01 state and Reputation effect in base D01 | COMPLETE for D01 RepNum / RepDen contribution | PARTIAL: initial Reputation and approved temporary effects are defined; long-term update sources are not | PARTIAL: initial Reputation 0 and Influencer +20 / 30 days are defined; long-term source values are not | PARTIAL: long-term Effective Reputation progression is not fully defined | PARTIAL | MISSING | PARTIAL |
| Advertising / Marketing / Delivery | COMPLETE for approved channel-specific intent and effects | SPECIFIED: Social Ads +20% before D01; Membership +20% from Base Store Demand within Potential Demand / Share cap; no additional numeric MKT offer bonus; combined-channel integer rounding pending; Packaging + Menu Promotion combined before normalization | PARTIAL: Traffic, 12 Segments, deduplicated Social / Delivery audience identities and active offer state require Engine integration | PARTIAL: approved offer prices/effects exist; long-term Reputation sources and MKT task mapping remain open | PARTIAL: channel-specific rules specified; unified D01 demand, discounts and fees require Runtime proof | PARTIAL: deduplication, Demand cap, discount exclusivity and fee posting tests remain | NOT RUN | PARTIAL |
| Equipment Depreciation / Resale | COMPLETE for policy | Straight-line expense, whole-baht posting capped at remaining Book Value, resale and installed-only accrual are specified | Purchase price, per-ID daily rate, Book Value and installed/stored state specified for 15 pork models plus EQ-05 / EQ-06 models | Pork 15-model rates defined, EQ-06 eight models owner-revised and EQ-05 S01–S05 approved. EQ-05/EQ-06 points and compatibility are UX/UI scene work | Depreciation, utilities and per-model Fuel rules specified. S01–S05 fuel is charged once at the inclusive model rate | Final-posting and reconciliation tests are required, along with installed/stored accrual, utility/fuel, resale and zero-value stop tests | NOT RUN | PARTIAL |
| Daily Accounting | COMPLETE for daily close sequence and statement definitions | COMPLETE for P&L, Cash Flow, Balance Sheet and whole-baht posting rules | COMPLETE for known transactions; some Payroll / repair due inputs remain open | PARTIAL: some obligation timing / Payroll / repair config is not defined | COMPLETE at statement-contract level, including non-cash depreciation | COMPLETE as written invariants; runtime reconciliation still required | MISSING | PARTIAL |
| Save / Load | COMPLETE for Auto / Manual / Export / Import and recovery requirements | N/A | COMPLETE: Game Seed, world versions, Area snapshots, GameState, accounting entries and Daily Reports are explicitly required | PARTIAL: schema versions and protection requirements are defined; concrete migration maps are not | PARTIAL: migration / recovery transaction not implemented | PARTIAL: checksum and source-preservation requirements exist; failure-path tests are missing | MISSING | PARTIAL |
| Balance Testing | PARTIAL: historical calculation fixtures exist | PARTIAL: selected arithmetic checks exist | PARTIAL | PARTIAL | MISSING for current Engine outputs | MISSING for current CHG-030 / CHG-031 runtime validation | MISSING | MISSING |

**Reading the matrix correctly:** A system can be COMPLETE (SPEC) while current Engine test evidence is MISSING. No current runtime pass is inferred from a specification, a hand calculation, the historical 111-check V3 result, or a merged documentation PR.


## 11.2 Open Gap Register — exact carry-forward work

The following gaps are evidenced by active specifications or Balance Config. They must be closed with owner-approved values or explicitly scoped out where permitted. Do not invent defaults.

| Gap ID | System | Exact remaining work | Blocked result / why it matters | First-slice treatment |
|---|---|---|---|---|
| GAP-01 | Storage Equipment | DATA DEFINED / SPEC CURRENT ON MAIN: F01–F05 kg-eq 20/40/60/100/200, duration 3/5/7/9/12 days; D01–D05 kg-eq 30/50/70/100/200, no expiry; Fresh outside compatible fridge at 24:00 including Central Bag expires. | OPEN-04 design resolved by CHG-068 ([PR #72 merged](https://github.com/aumsama/AUM2/pull/72)). Runtime first refrigeration, transfer, FIFO, Closing expiry and Save/Load validation NOT RUN. | All three businesses remain in first-slice scope. |
| GAP-02 | Packaging / Consumable Resources | DATA DEFINED / SPEC CURRENT ON MAIN: Global Packaging 12 options, 100 pieces/pack, 500 g/pack, exact price and two required recipe resources. | Runtime purchase/production gate/COGS/Waste/Save NOT RUN. OPEN-03 design resolved; integrate combined ProductPreference. | All 24 Products map to one Box/Cup and one Bag. |
| GAP-03 | Wholesale Market | Populate harvest start/end dates for eligible fruit and vegetables, wholesale event percentage and duration for each catalog entry, and daily occurrence chance. Use the approved multipliers and single-active-event rule in [file 02](02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง) and [file 06](06_BALANCE_CONFIG_V1.md#91-wholesale-market-pricing--chg-037). | Needed for varied prices across the game calendar and event periods. | The existing first-slice feature gate allows these systems to await configuration. |
| GAP-04 | Production Equipment and Staffing | G01–G05, approved S01–S05 and owner-revised BL01–BL05/SP01–SP03 model data are specified. | Build actual EQ-05/EQ-06 Shop Template points, compatible equipment mappings and SP02/pan placement during UX/UI. Runtime capacity and assignment validation NOT RUN. | All three starting businesses are in scope. |
| GAP-05 | FOOD / OPS execution parameters | DATA DEFINED / SPEC CURRENT ON MAIN: all three base rates 5%; actor-owned outcomes DR-17/18. | OPEN-05 design resolved. Integrate existing production units, fractional Waste and retry; seeded Runtime NOT RUN. | Enabled First Slice; no duplicate task time penalty or capacity bypass. |
| GAP-06 | Advertising / Marketing / Delivery | SPEC CURRENT ON MAIN: Social Ads +20% before D01, separate Social/Delivery audiences deduplicated; Membership +20% from Base Store Demand within cap; no numeric MKT offer bonus. | Combined-channel integer allocation and Runtime tests pending. Implement approved OPEN-03 bonus combination. | All seven approved offers optional; no repeated D01 or demand duplication. |
| GAP-07 | Reputation | Define long-term Reputation update sources and triggers beyond initial Reputation 0, explicitly configured equipment/item effects and Influencer +20 for 30 days. | Long-term branch Reputation cannot evolve completely across a Career. | Day-one Reputation 0 and the approved temporary campaign can be used; long-term progression remains PARTIAL. |
| GAP-08 | Equipment Depreciation | Per-ID rates specified for 15 pork, five approved EQ-05 and eight owner-revised EQ-06 models. Installed-only accrual, stored pause and stop at zero. | CHG-067 ([PR #71 merged](https://github.com/aumsama/AUM2/pull/71)) caps final posting at remaining Book Value. Validate actual-hours model fuel, depreciation ledger and resale at Runtime. NOT RUN. | F02 posts 32 THB on each of the first 140 eligible days and 20 THB on the final day. Accumulated depreciation is 4,500 THB and Book Value is zero. |
| GAP-09 | Save / Load | SPEC CURRENT ON MAIN: schemaVersion=1 for new release; no legacy user Save to migrate at initial release. Retain future migration backup/checksum/restore, 7-day recovery and Auto/Manual/Export/Import. | Implementation and failure-path evidence NOT RUN. | Complete game state payload required; future migration tests when applicable. |
| GAP-10 | Player Responsibility / Manager | Integrate pre-simulation Player Responsibility and Manager Assignment into UI, GameState and Save. Define manager eligibility, pay, schedule/coverage and handover. | The daily lock and branch-set-up-before-staffing rules are defined; persistence and manager-operation details remain open. | Required for the approved multi-branch portion of the current build; one Player-operated branch can validate the initial loop. |
| GAP-11 | Location / Market Area | Validate seeded Area properties, portrait UI, card-to-name confirmation and Save at runtime. For other provinces, complete remaining weather exposure, utility availability and business eligibility inputs. | The [77-province dataset](../data/thailand_population_70m_77provinces.json) supplies baseline Traffic; CHG-034/035 supply Category/Tier/Segment inputs, hourly weights, competition, rent/deposit, hours and base utilities. | Bangkok remains the first runtime validation run; other areas require the remaining inputs. |
| GAP-12 | Engine / Balance Testing | Build seeded tests for New Game → market visit → preparation → hourly Demand / Service / Production / Stock → Daily Closing → Save / Load. Reconcile D01 outputs, P&L, Cash Flow and Balance Sheet. | No current CHG-030 / CHG-031 end-to-end Engine evidence exists. | Required before calling the slice playable or balanced. |
| GAP-13 | Daily Accounting | Define due dates / settlement rules for Payroll, repairs and other obligations when those systems are introduced; test depreciation and Delivery platform-fee entries against all statements. | Some long-term / employee-related financial flows remain open. | Payroll / repair can be deferred while the first slice has no employees or repair gameplay. |
| GAP-14 | Menu / Recipe data | DATA DEFINED / SPEC CURRENT ON MAIN: 77 Options (73 CHG-062 + four Topping additions) and 24 Product IDs (3+5+10+3+3), omelet 2 eggs, ordinary cup Bingsu, conditional SP03 +5. | Compatibility Matrix for 24 Products approved, with 36 pork combinations. OPEN-08 Design resolved by CHG-069 ([PR #73 merged](https://github.com/aumsama/AUM2/pull/73)). Integration and Runtime purchase/production/score/COGS/Save NOT RUN. OPEN-01 Topping integration pending; OPEN-02 closed for First Slice. | Spreadsheet 112 analytical fixtures preserved; not Engine evidence. |



## 12. Not required for the first playable Bangkok Vertical Slice

These items may be deferred from the first playable slice. Deferral does not mean the systems are fully designed for the complete game.

- Remaining pre-playability inputs for the other 76 provinces under GAP-11; use the approved Bangkok trial first.
- Multi-branch operations and advanced manager staffing; first playable slice can use one branch operated by the Player.
- Manager eligibility, Manager Payroll and employee schedule / coverage, provided no Manager gameplay is included in the first slice.
- Wholesale seasonality and wholesale events may be deferred until the harvest calendar and event catalog inputs are configured. Weather + Forecast remains the enabled V1 store-weather gameplay.
- Demand uses the approved Product Preference allocation and D01 price / Competition / Reputation path; Food Quality determines MarketReferencePrice.
- Long-term Reputation progression sources beyond initial Reputation 0, explicitly approved equipment/item effects and the Influencer campaign.
- Cloud Sync / cloud backup; not approved by CHG-031. Local Save, Export / Import and update-safe migration / recovery remain required.
- Trait XP Thresholds and post-creation Trait progression are not required for Character Creation and the first playable day.

## 13. Next implementation-readiness gate and recommended work order

Claude builds the initial one-branch First Slice under [file 05 §25](05_CURSOR_AGENT_RULES.md#25-chatgpt-claude-and-cursor-collaboration) (CHG-081). Use the approved CHG-030 / CHG-031 design. Do not begin a full-game implementation on the assumption that all partial systems are complete. Use this order:

1. **Validate the initial one-branch loop.** One Bangkok Market Area with the Player as responsible operator, Weather + Forecast only, base D01 and the marketing offers whose integration has been specified. The approved current build covers all three starting business choices and progression through multiple branches in the same Career. The one-branch run is a validation milestone within that build; plan the multi-branch portion against GAP-10 and GAP-13. Company-level play is a later stage.
2. **Close first-slice blocking data.** Preserve the owner-selected pork Ingredient Option purchase and scoring Balance already recorded by CHG-048; do not reopen it under GAP-14. Complete GAP-14 runtime integration and purchase/stock validation. CHG-062 defines Packaging purchase units/prices under GAP-02 and single kg-eq storage capacity. Validate these and the approved equipment rates at runtime; refrigerator transfer and daysLeft persistence use the approved lifecycle in file 02; runtime tests remain pending. Use the approved EQ-05 Balance in file 06 §19.1.
3. **Complete production setup.** Use the specified model rates and staffing rules. Define EQ-05/EQ-06 points and compatibility as part of UX/UI scene creation, then verify purchase, swap, bag limits, unlocks and hourly fulfilment. Integrate the approved 5% FOOD / OPS outcomes with production and ledger. Validate fractional Waste by lot and controllable-work retry.
4. **Complete the wholesale price inputs.** Configure each applicable harvest calendar and the market-wide event catalog and daily chance before enabling them. Verify seasonal boundaries, event expiry, the combined multipliers and the seven-day price history.
5. **Complete selected marketing integration.** Implement the specified Social/Delivery deduplication, Social Ads +20% before D01 Competitor Allocation, and Membership +20% of Base Store Demand within the approved caps. Add Packaging and Menu Promotion bonuses before the single ProductPreference normalization, then complete integer allocation and combined-channel tests.
6. **Implement Save / Load protection.** Persist the required payload and implement schema migration, backup, checksum rejection, source preservation and 7-day recovery; test imports and migrations from supported prior versions.
7. **Run a fresh specification audit and runtime suite.** Verify setup, purchase, market, staffing, opening, hourly fulfilment, accounting and Save / Load. Historical 111-check V3 and CHG-030 arithmetic fixtures do not establish runtime readiness.

**Current overall result:** PARTIAL — suitable as an approved specification base for a scoped first-slice implementation plan, but not yet certified as a complete playable / balanced game without further configuration, integration and runtime tests.


# 14. CHG-062 Central Update — Current Status (post-merge)

**CHG-062 is CURRENT on main after PR #66.** Owner Decision Package dated 2026-11-25, DR-01–DR-24, AC-01–AC-18, TC-01–TC-40. Specification, static spreadsheet evidence and Engine status are recorded below.

| Layer | Status | Evidence / remaining work |
|---|---|---|
| Owner data and rules | DATA DEFINED (approved subset) | 24 existing base Products, 77 current Ingredient Options, 12 Packaging Options, storage and SP03 conditions; unresolved items remain explicitly open. |
| Specification | CURRENT ON MAIN — PR #66 MERGED | Approved requirements integrated in 00–08, data registers, Change Log and Handoff. AC-01–18 review evidence is recorded in the acceptance register. This status does not imply Runtime validation. |
| Spreadsheet | STATIC VALIDATION ONLY | 24 IDs and ingredient quantities preserved; 26 status/source changes only, 47 unchanged; 12 packaging IDs; 112 analytical fixtures retained (including T091–T096 and T110–T112). Independent verification matched all 498 ingredient-component calculations and 336 FOOD/reference-price results for 112 fixtures. No cached formula error or missing formula cache found. Source files and manifest hashes matched. This is not runtime evidence. |
| Game Engine | NOT RUN | No Engine tests on this specification repository; all TC-01–TC-40 NOT RUN. GAP-12 remains open. |

**Acceptance register:** [CHG-062 AC/TC review status](../data/CHG062/AUM2_CHG062_Acceptance_Status.md). The exact input/expected result for each criterion/test is the owner Decision Package; the versioned XLSX/CSV outputs are separately delivered review artifacts, not Engine results. Do not infer PASS from expected results or static arithmetic.

**OPEN-04 design status:** DESIGN RESOLVED on main by CHG-068 ([PR #72 merged](https://github.com/aumsama/AUM2/pull/72)). The approved duration and transfer lifecycle are in file 02 and file 06. Runtime validation remains NOT RUN under GAP-01.

**OPEN-08 design status:** DESIGN RESOLVED on main by CHG-069 ([PR #73 merged](https://github.com/aumsama/AUM2/pull/73)). [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1) covers all 24 Products. Integration and Runtime validation remain pending under GAP-14.


## Global Topping Integration

OPEN-01 design is resolved. All six Topping kinds are compatible with each of the 13 Smoothie/Bingsu Products. Files 02/03/04/06/08 define fulfilment and actual-lot accounting, the shared Primary Production Actor including SP02, and Base Recipe scoring. **TOP-I06 — CLOSED (CHG-074):** The owner-approved Parent Ingredient and Category IDs for all four Options are bound in the [Global Ingredient Catalog](06_BALANCE_CONFIG_V1.md#new-ingredient-options). Carry these IDs into `ingredients.json` when the Claude schema and validator are ready. Integrate Order Modifiers, Inventory, Production and Accounting, then run the package tests.

## Final owner decisions and validation

| Item | Design status | Remaining integration / evidence |
|---|---|---|
| OPEN-01 | DESIGN RESOLVED | Core Topping design resolved. TOP-I06 catalog binding closed in the specification by CHG-074. JSON migration awaits schema and validator. Topping order/stock/ledger integration pending. Runtime NOT RUN. |
| OPEN-02 | CLOSED / NO SEPARATE EXTRA-EGG FEATURE IN FIRST SLICE | Verify `chicken_egg` ×2 per omelet box and absence of separate SKU or Modifier. Runtime NOT RUN. |
| OPEN-03 | CLOSED / OWNER APPROVED | Integrate Packaging and Menu Promotion into the single ProductPreference normalization. Runtime NOT RUN. |
| OPEN-05 | OWNER DECISIONS RESOLVED | Integrate FOOD/OPS with Production and Ledger. Verify fractional Waste, batch effects, retry time and posting. Runtime NOT RUN. |

[Acceptance register](../data/CHG062/AUM2_CHG062_Acceptance_Status.md#chg-071--final-owner-decisions) records the package's 15 criteria and 25 Runtime cases. CHG-071 is effective on merged main.

## Equipment decisions and implementation

- **OPEN-06 — UX/UI at scene creation:** The schedule for defining EQ-05/EQ-06 points is resolved. Set actual Point IDs, compatibility, pan and SP02 installation access in the Shop Templates when designing and building each scene. SP02 uses the drink's Primary Production Actor under OPEN-01. Integration and Runtime validation remain pending.
- **OPEN-07 — DESIGN RESOLVED:** S01–S05 Balance approved in [file 06 §19.1](06_BALANCE_CONFIG_V1.md#191-equipment-source-data-eq-05-and-eq-06). Apply inclusive model fuel by actual operating hours once. Runtime fuel, depreciation and resale remain NOT RUN.

## Explicit owner decisions still open

- OPEN-09 Remaining wholesale calendars/events, long-term Reputation, nationwide Area data, managers/payroll, full engine and accounting, Save/recovery tests remain open.
