# AUM2-CHG-062 Acceptance Review — 2026-11-25

Source: owner Decision Package AC-01–18 / TC-01–40. This is a review index; exact expected results are retained in the versioned workbook / CSV output registers. **Specification status: CURRENT ON MAIN — PR #66 merged at `f098fcc2c442ae950a49c590966f2fe776089f63`.** Approved-scope specification and static spreadsheet evidence are recorded below. Runtime NOT RUN for all 40 tests; this register does not claim Engine validation.

| AC | Requirement (summary) | Specification | Spreadsheet evidence / open issue | Runtime |
|---|---|---|---|---|
| AC-01 | DR-01–24 trace; EQ-05 pending | REVIEWED (spec only): 00, 05, 07 §14, Change Log; DR-01–24 covered, EQ-05 pending | Static source and decision trace reviewed; EQ-05 remains pending final Balance approval | NOT RUN |
| AC-02 | 73 unique options; 47 unchanged + 26 approved | REVIEWED (spec only): 06 §14/19; 73 source IDs and values, 47 unchanged, 26 status/source rows only | Static data checked: 73 source rows; 52 changed approval/source cells; other values retained | NOT RUN |
| AC-03 | 24 products 3+5+10+3+3; omelet 2 eggs; no future SKU | REVIEWED (spec only): 02 and Product Register; 24 original source recipes unchanged, omelet two eggs | Static data checked: IDs/ingredient columns preserved | NOT RUN |
| AC-04 | 30 eggs/tray; 60g/egg; 1.8kg/tray capacity only | REVIEWED (spec only): 06 §19, 08 §27; whole-egg units, tray and capacity verified | Rule and arithmetic checked | NOT RUN |
| AC-05 | 12 global Packaging options; exact prices/tier/weight | REVIEWED (spec only): 06 §13.1 and catalog CSV; 12 options, names/tiers/prices/pack units checked | Catalog and source comparison | NOT RUN |
| AC-06 | All 24 use independent primary Box/Cup + Bag; ordinary Cup for Bingsu | REVIEWED (spec only): 02, 04, 06, 08; 24 mapping rows, primary and bag independently required | Static mapping | NOT RUN |
| AC-07 | Tier +0..3 each; sum once max +6; ProductPreference only | REVIEWED (spec only): 02 ProductPreference, 06 §13.1, 08 §27; only approved packaging sum, OPEN-03 retained | Arithmetic only; demand path not executed | NOT RUN |
| AC-08 | Player enters every SetPrice; no prefill | REVIEWED (spec only): 02 and 04 Sell Price Screen; all player-entered, anchor historical | Specification review; no UI evidence | NOT RUN |
| AC-09 | Separate future Topping Product/Recipe; SP02 gate | REVIEWED (spec only): 02/08; separate future SKU and SP02 gate; OPEN-01/06 retained | No new SKU in dataset; OPEN-01/06 | NOT RUN |
| AC-10 | Conditional SP03 +5 only for three cold press Products | REVIEWED (spec only): 08 §23, 01, 02, 04, 05, 06; 3 conditional SKUs, no stacking or trait mutation | T110–112 analytical scores/price/cost; eligibility and nonstacking not executed | NOT RUN |
| AC-11 | Storage kg-eq and Fresh/Dry separation, recipe units unchanged | REVIEWED (spec only): 02, 04, 06 §5.1/13, 08 §27; model capacities and units | Static model table; not transfer/capacity enforcement | NOT RUN |
| AC-12 | Fresh expiry 24:00 outside fridge incl Central Bag; ice allowed; Dry no expiry | REVIEWED (spec only): 02, 03, 04, 06, 08; outside fridge expiry and Dry no expiry; OPEN-04 retained | Rule recorded; expiration behavior not executed | NOT RUN |
| AC-13 | FOOD/OPS 5% and actor-owned effects | REVIEWED (spec only): 01/03/06 §19.2; 5% each and separate outcomes; OPEN-05 remains | OPEN-05 eligibility/rounding/batch/retry; no runtime evidence | NOT RUN |
| AC-14 | Marketing dedup, Social +20% before D01, membership cap, no new MKT | REVIEWED (spec only): 02 D, 06 §11, 01; optional offers and dedup/cap/stage, OPEN-03 | OPEN-03 and allocation rounding/testing; no runtime evidence | NOT RUN |
| AC-15 | Fuel per model; EQ-05 pending and overlap | REVIEWED (spec only): 03 Fuel Expense, 06 §5.1/19.1; G01–G05 rate replaces generic; EQ-05 pending | Static cost arithmetic only; OPEN-07 | NOT RUN |
| AC-16 | Installed-only depreciation; BookValue; status not condition; EQ-05/06 status | REVIEWED (spec only): 03, 05, 06; installed-only and Book Value; EQ-05/06 status retained | OPEN-06/07; ledger not executed | NOT RUN |
| AC-17 | schemaVersion=1 and Save protection | REVIEWED (spec only): 04 Save and GameState; schemaVersion=1, backup/checksum/recovery requirements | No spreadsheet or runtime Save proof | NOT RUN |
| AC-18 | Original analytical fixtures preserved; spec/Excel/runtime distinct | REVIEWED (spec only): Reviewed changed sections/diff and static source comparison; no Engine test claimed | 112 rows, 18 AC and 40 TC registers; source and static checks recorded below | NOT RUN |

## TC register — runtime status

| TC | Static evidence scope | Engine result |
|---|---|---|
| TC-01 | Pack price/unit count/weight arithmetic | NOT RUN |
| TC-02 | Pack price/unit count/weight arithmetic | NOT RUN |
| TC-03 | 1.80 THB and +3 arithmetic | NOT RUN |
| TC-04 | 2.30 THB and +3 arithmetic | NOT RUN |
| TC-05 | Maximum +6 arithmetic | NOT RUN |
| TC-06 | Minimum of two required stock counts only | NOT RUN |
| TC-07 | COGS 18 THB arithmetic; posting untested | NOT RUN |
| TC-08 | Recipe mapping SP01 + ordinary Cup/Bag only | NOT RUN |
| TC-09 | 2 eggs; 28 remaining and 1.68 kg arithmetic | NOT RUN |
| TC-10 | Future +1 rule recorded; no SKU | NOT RUN |
| TC-11 | T091–T096 preserved, two eggs | NOT RUN |
| TC-12 | 5 kg + 5 L = 10 kg-eq capacity arithmetic | NOT RUN |
| TC-13 | F01/F05 model data | NOT RUN |
| TC-14 | D01/D05 model data | NOT RUN |
| TC-15 | Ice compatibility rule; no transfer test | NOT RUN |
| TC-16 | Specification/expected result only; no execution | NOT RUN |
| TC-17 | Specification/expected result only; no execution | NOT RUN |
| TC-18 | Specification/expected result only; no execution | NOT RUN |
| TC-19 | 5% × (1−6×0.05)=3.5% arithmetic | NOT RUN |
| TC-20 | 3.5% probability arithmetic only | NOT RUN |
| TC-21 | 3.5% probability arithmetic only | NOT RUN |
| TC-22 | Specification/expected result only; no execution | NOT RUN |
| TC-23 | T110 analytical 17 / 44 THB / 16.20 THB | NOT RUN |
| TC-24 | T111 analytical 15 / 41 THB / 10.50 THB | NOT RUN |
| TC-25 | T112 analytical 14 / 38 THB / 8.10 THB | NOT RUN |
| TC-26 | Specification/expected result only; no execution | NOT RUN |
| TC-27 | Specification/expected result only; no execution | NOT RUN |
| TC-28 | Specification/expected result only; no execution | NOT RUN |
| TC-29 | 20×8=160 THB; 1500×1%=15 THB | NOT RUN |
| TC-30 | Specification/expected result only; no execution | NOT RUN |
| TC-31 | 20×8=160 THB conditional on EQ-05 final approval | NOT RUN |
| TC-32 | Specification/expected result only; no execution | NOT RUN |
| TC-33 | Specification/expected result only; no execution | NOT RUN |
| TC-34 | Specification/expected result only; no execution | NOT RUN |
| TC-35 | Specification/expected result only; no execution | NOT RUN |
| TC-36 | Specification/expected result only; no execution | NOT RUN |
| TC-37 | Specification/expected result only; no execution | NOT RUN |
| TC-38 | Specification/expected result only; no execution | NOT RUN |
| TC-39 | Specification/expected result only; no execution | NOT RUN |
| TC-40 | Specification/expected result only; no execution | NOT RUN |

No seed, Engine version or observed gameplay result exists for these cases. OPEN-01–09 remain as recorded in file 07. PR #66 is merged; this does not authorize or prove Runtime implementation or testing. Do not label the project playable based on this register. Binary review workbooks are delivered separately, not committed to this branch. Their earlier IN REVIEW labels are a preparation snapshot; this record reports the subsequent specification review.

## Verification recorded 2026-11-26

- Source ZIP originals: extracted source bytes match every SOURCES_UNMODIFIED entry. Menu Plan: 24 source Product IDs and ingredient columns unchanged. Ingredient Catalog: 73 unique IDs, 47 original rows unchanged, exactly 26 approval rows updated (52 status/source cells only).
- Packaging: 12 unique option IDs, 24 mapping rows, one primary and one Bag per row; exact prices/units retained. Equipment: 28 model definitions, five EQ-05 pending final Balance; 15 pork models and eight EQ-06 owner-revised models. Storage 10 model rows reviewed.
- Independently recomputed all 498 ingredient-component scores/costs and 112 fixture inputs, including 336 FOOD/reference-price results; all matched workbook caches. T110–T112 FOOD=5: 17/15/14, 44/41/38 THB, 16.20/10.50/8.10 THB. Four workbooks: no cached formula error or missing formula cache found. All recorded manifest SHA-256 values and ZIP members matched; ZIP SHA-256 `3dad55eab9a7caf3d406805310bb8349c691134fe211fb6c8757f0baa7885fdd`.
- This records documentation/data review, not actual Game Engine, UI, Save or accounting execution. All TC-01–40 Runtime NOT RUN. OPEN-01–09 remain deferred/unresolved as in file 07. PR #66 merged CHG-062 into main; this register records specification/static evidence only.

## CHG-068 — Refrigerator lifecycle update

This addendum records the subsequent owner-approved Refrigerator Storage Duration Revision. CHG-068 is current on main ([PR #72 merged](https://github.com/aumsama/AUM2/pull/72)). The AC/TC evidence above records the CHG-062 review at its original date.

AC-12 storage requirements now follow file 02's [Fresh storage lifecycle](../../docs/02_BUSINESS_MARKET_AND_WORLD.md#fresh-ingredient-storage-lifecycle) and file 06's F01–F05 durations of 3/5/7/9/12 days. First refrigeration initializes daysLeft. Transfers use min(CurrentDaysLeft, TargetStorageDuration), Closing decrements daysLeft once and expires refrigerated stock at zero, and Fresh outside refrigeration expires at 24:00. FIFO and lot costs are preserved. OPEN-04 is DESIGN RESOLVED on merged main.

Acceptance cases below are specified expected results. Runtime status for every case is NOT RUN.

| Case | Input / action | Expected result |
|---|---|---|
| First refrigeration | New Fresh lot into each F01–F05 | daysLeft = 3 / 5 / 7 / 9 / 12 respectively |
| F01 to F05 | CurrentDaysLeft = 2, target duration = 12 | NewDaysLeft = 2 |
| F05 to F01 | CurrentDaysLeft = 10, target duration = 3 | NewDaysLeft = 3 |
| Same-day transfers | 10 days in F05 to F01, then back to F05 | 3 days after both transfers |
| Bag and re-entry | Previously chilled lot with 2 days through Central Bag into F05 before Closing | Retain 2 days before Closing |
| Closing | Refrigerated lot has 3 days, or 1 day | 2 days, or zero and expiry/Waste, respectively |
| Outside refrigeration | Fresh in Central Bag at Closing 24:00 | Expiry/Waste at actual lot cost |
| Save/Load | Save after transfer and after Closing, then Load | Restore remaining days, refrigeration history, storage references, FIFO and lot costs; each day's Closing decrement occurs once |



## CHG-069 — Global Recipe Option Compatibility V1 acceptance

CHG-069 is current on main ([PR #73 merged](https://github.com/aumsama/AUM2/pull/73)). Owner approved the Matrix for all 24 Product IDs and the selection/stock/production/COGS/quality/Save contract in [file 08 §28](../../docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1). This completes OPEN-08 Design on merged main. Integration and Runtime validation remain pending under GAP-14.

Storage acceptance reuses the approved CHG-068 lifecycle. The package's ST-01–11 and RC-01–12 are indexed below as expected results. Earlier CHG-062 review rows retain their dated evidence.

| Test ID | Case | Expected result | Runtime |
|---|---|---|---|
| ST-01 | F01 first refrigeration | daysLeft = 3 | NOT RUN |
| ST-02 | F02 first refrigeration | daysLeft = 5 | NOT RUN |
| ST-03 | F03 first refrigeration | daysLeft = 7 | NOT RUN |
| ST-04 | F04 first refrigeration | daysLeft = 9 | NOT RUN |
| ST-05 | F05 first refrigeration | daysLeft = 12 | NOT RUN |
| ST-06 | F01 → F05 with 2 days | Retain 2 days | NOT RUN |
| ST-07 | F05 → F01 with 10 days | 3 days | NOT RUN |
| ST-08 | Same-day F05 → F01 → F05 with 10 days | 3 days after both transfers | NOT RUN |
| ST-09 | Closing 24:00 with 3 days | 2 days; one decrement per Closing | NOT RUN |
| ST-10 | Fresh outside compatible fridge at Closing | Waste at actual lot cost | NOT RUN |
| ST-11 | Save/Load a transferred lot | Retain daysLeft, storage reference, Batch identity, FIFO and Unit Cost | NOT RUN |

| Test ID | Case | Expected result | Runtime |
|---|---|---|---|
| RC-01 | pork_ground in basil_pork_rice | Removed by AUM2-CHG-133 (sliced pork only) | N/A |
| RC-02 | pork_ground in garlic_pork_rice | Allowed | NOT RUN |
| RC-03 | turkey_ground in basil_chicken_rice | Allowed; use actual Option identity and 100 g meat quantity | NOT RUN |
| RC-04 | chicken_ground in garlic_chicken_rice | Allowed | NOT RUN |
| RC-05 | pork_ground in pork_omelet_rice | Allowed; other meat Options rejected | NOT RUN |
| RC-06 | chicken_whole in garlic_chicken_rice | Rejected | NOT RUN |
| RC-07 | chicken_leg_quarter in garlic_chicken_rice | Rejected | NOT RUN |
| RC-08 | pork_shank / pork_rib_roast in boxed-meal stir-fry | Rejected | NOT RUN |
| RC-09 | Check all Product IDs against file 08 §28 | 24 distinct Products, each Recipe slot mapped; pork = 36 combinations | NOT RUN |
| RC-10 | Use the selected Option across Inventory / Production / COGS / Quality | Same selected Option; actual lot cost and actual quantity consumed | NOT RUN |
| RC-11 | Selected Option is out of stock while another Option is stocked | No automatic substitution; fulfilment follows available selected stock | NOT RUN |
| RC-12 | Save/Load Active Recipe | Retain selected Option per slot and validate its Product Compatibility | NOT RUN |


## CHG-070 — Global Topping System V1 review

MERGE-GATED (IN_REVIEW until CHG-070 merges; CURRENT on main once merged). Owner's Global Topping System V1 package replaces the prior separate Topping Product design. Earlier CHG-062 AC-02 and AC-09 rows retain the evidence at their original date. Current Catalog has 77 Options and 24 base Products. File 06 §20 gives the four added Options and whipping_cream_basic at 180 THB/kg.

The approved core model and data are in [file 02](../../docs/02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1), [file 06](../../docs/06_BALANCE_CONFIG_V1.md#20-global-topping-balance-v1) and [file 08](../../docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#29-topping-ingredient-consumption-and-quality). OPEN-01 integration items are in [file 07](../../docs/07_VERTICAL_SLICE_READINESS_AUDIT.md#global-topping-integration).

| Criterion | Specification requirement | Runtime |
|---|---|---|
| TOP-01 | Six Topping IDs and Ingredient Option mappings in file 06 §20 | NOT RUN |
| TOP-02 | 30 g per selected kind per cup | NOT RUN |
| TOP-03 | Fixed surcharges 20/10/10/5/5/5 THB | NOT RUN |
| TOP-04 | Weights 1/2/1/1/3/3 | NOT RUN |
| TOP-05 | Count probabilities 50/20/15/10/5% total 100% | NOT RUN |
| TOP-06 | Independent count and kind draw for each cup | NOT RUN |
| TOP-07 | Each kind occurs at most once in a cup | NOT RUN |
| TOP-08 | Weighted Random Sampling Without Replacement | NOT RUN |
| TOP-09 | Same configuration for all 12 existing Segments | NOT RUN |
| TOP-10 | Existing 24 base Products and per-cup modifiers | NOT RUN |
| TOP-11 | Base Demand and Order counts preserved | NOT RUN |
| TOP-12 | Delivered price equals base plus selected surcharges | NOT RUN |
| TOP-13 | Deduct 30 g per actually used Topping | NOT RUN |
| TOP-14 | FIFO and actual lot Unit Cost | NOT RUN |
| TOP-15 | Cream-cheese gate requires installed/functional SP02 | NOT RUN |
| TOP-16 | Existing production Capacity, no Topping capacity | NOT RUN |
| TOP-17 | Actual component scores, per-item ceiling | NOT RUN |
| TOP-18 | One actual quantity posted once to COGS or Waste; no repeated Cash deduction | NOT RUN |
| TOP-19 | Future added kind gets its own Weight, existing weights and count distribution retained | NOT RUN |
| TOP-20 | Save/Load preserves activation, config, per-cup selection and recorded RNG state | NOT RUN |

| Package test | Case | Expected scope / pending decision | Runtime |
|---|---|---|---|
| 1 | 100-cup selection | Compare draws with configured count probabilities; 50/20/15/10/5 are expected counts, no exact frequency or statistical tolerance is specified | NOT RUN |
| 2 | 1000-cup selection | No repeated kind within any cup | NOT RUN |
| 3 | Weight config | 1/2/1/1/3/3, sum 11 | NOT RUN |
| 4 | Whipped cream and cream cheese enabled only | Subject to Compatibility/SP02, effective count 1/2 = 50%/50% | NOT RUN |
| 5 | All six enabled | Subject to Compatibility/SP02, count 1–5 and distinct weighted choices | NOT RUN |
| 6 | All disabled | Base drink with zero Toppings | NOT RUN |
| 7 | Future approved added kind | Recompute Candidate Weight sum while retaining existing weights/count distribution | NOT RUN |
| 8 | Multiple surcharges | 45 + whipped cream + pearl = 60; 45 + cream cheese + whipped cream + cocoa = 85 THB | NOT RUN |
| 9 | Stock consumption | 30 g per selected kind actually used, FIFO lot value | NOT RUN |
| 10 | Insufficient stock | TOP-I02 decision required before runtime expected outcome is finalized | NOT RUN |
| 11 | SP02 gate | Cream cheese requires installed/functional SP02; Actor assignment TOP-I04 | NOT RUN |
| 12 | Ingredient Quality | Scores 6/3/3/2/1/2 at 30 g; price integration TOP-I05 | NOT RUN |
| 13 | Revenue / COGS / Waste | Actual delivered modifiers and consumed/lost quantities, no double posting | NOT RUN |
| 14 | Save/Load | Preserve Order Line per-cup selections and activation, no redraw | NOT RUN |
| 15 | Seed replay | Same game seed and inputs reproduce draws, preserve saved draw state | NOT RUN |

Static arithmetic checks cover costs 10.50/5.40/6.60/3.60/1.80/3.00 THB and scores 6/3/3/2/1/2, Weight total 11, Probability total 100% and expected count 2 (60 g). These results do not execute the Game Engine, Order flow, Inventory, Accounting or Save/Load.

## CHG-071 — Final Owner Decisions

Owner-approved Final Decision Package for OPEN-01/02/03/05. The CHG-070 scoring, scope and shortage entries above are evidence at their original revision. Current Topping quality, compatibility and stock outcomes follow CHG-071. IDs below are local to this package, independent of the original CHG-062 cases.

| ID | Approved design | Specification evidence | Runtime |
|---|---|---|---|
| AC-01 | All six Topping IDs compatible with 10 Smoothie and 3 Bingsu Products | 02 Topping compatibility; 06 §20 | NOT RUN |
| AC-02 | Stock shortage omits only unavailable sampled kinds, without redraw | 02 and 03 Topping | NOT RUN |
| AC-03 | No extra Topping preparation time or separate Actor | 02 and 04 Topping | NOT RUN |
| AC-04 | Topping leaves Food Quality and MarketReferencePrice at base drink values | 08 §29 | NOT RUN |
| AC-05 | Revenue includes only delivered surcharges | 03 Topping accounting | NOT RUN |
| AC-06 | SP02 uses the drink's Primary Production Actor | 02 and 04 Topping | NOT RUN |
| AC-07 | No Extra Egg SKU or Modifier in First Slice | 02 and Product Register | NOT RUN |
| AC-08 | pork_omelet_rice uses chicken_egg ×2 | Product Register and 08 §28 | NOT RUN |
| AC-09 | Add Packaging and Menu Promotion before normalization | 02 Product Preference | NOT RUN |
| AC-10 | Normalize combined weights once and apply D01 once | 02 Product Preference | NOT RUN |
| AC-11 | Three 5% base rates for all starting businesses | 01 and 06 §19.2 | NOT RUN |
| AC-12 | Preparation Waste uses exact fractional quantity per lot | 01 and 03 | NOT RUN |
| AC-13 | Batch follows the three existing Production Patterns | 01 First Slice execution rules | NOT RUN |
| AC-14 | Retry only OPS-scaled ControllableWorkTime once | 01 First Slice execution rules | NOT RUN |
| AC-15 | No duplicate stock deduction, COGS, Waste or Cash | 03 First Slice accounting | NOT RUN |

| ID | Area | Runtime case | Result |
|---|---|---|---|
| TC-01 | Topping | All 78 approved pairs; Cold Press excluded | NOT RUN |
| TC-02 | Topping | For multiple selections, omit only those short of Stock | NOT RUN |
| TC-03 | Topping | Complete Topping shortage still allows eligible base drink sale | NOT RUN |
| TC-04 | Topping | Revenue equals base plus actual delivered surcharges | NOT RUN |
| TC-05 | Topping | FIFO and COGS use actual consumed lots | NOT RUN |
| TC-06 | Topping | No extra Preparation Time | NOT RUN |
| TC-07 | Topping | Primary Production Actor handles cup and SP02; verify cream-cheese gate | NOT RUN |
| TC-08 | Topping | Base Food Quality and MarketReferencePrice unchanged | NOT RUN |
| TC-09 | Topping | Save/Load retains per-cup draw without redrawing | NOT RUN |
| TC-10 | Extra Egg | pork_omelet_rice uses two chicken_egg | NOT RUN |
| TC-11 | Extra Egg | No separate Extra Egg SKU, Modifier or Product ID | NOT RUN |
| TC-12 | Packaging | Add both Tier Bonuses and active Menu Promotion +2 | NOT RUN |
| TC-13 | Packaging | Normalize FinalProductPreference once across menus | NOT RUN |
| TC-14 | Packaging | Floor quotas, Largest Remainder, ascending Product ID tie-break | NOT RUN |
| TC-15 | Packaging | Potential Market Demand is conserved | NOT RUN |
| TC-16 | FOOD/OPS | All three businesses use the 5% base rates | NOT RUN |
| TC-17 | FOOD/OPS | Reductions use FOOD or OPS of the responsible Actor as specified | NOT RUN |
| TC-18 | FOOD/OPS | Retain exact fractional Preparation Waste per Ingredient/Lot | NOT RUN |
| TC-19 | FOOD/OPS | Use existing Grill Batch, boxed-meal run and one-cup production | NOT RUN |
| TC-20 | FOOD/OPS | One Food Execution Error makes one Product Unit unsellable | NOT RUN |
| TC-21 | FOOD/OPS | One OPS-scaled controllable retry with no repeated FixedPhysicalTime | NOT RUN |
| TC-22 | FOOD/OPS | No duplicate ingredient consumption | NOT RUN |
| TC-23 | FOOD/OPS | Same lot quantity cannot appear in both Waste and COGS | NOT RUN |
| TC-24 | FOOD/OPS | Whole-baht posting uses Round Half Up without changing fractional quantity | NOT RUN |
| TC-25 | FOOD/OPS | Save/Load retains consistent Inventory and ledger | NOT RUN |

Specification and static arithmetic are reviewed separately. Data binding and runtime implementation/validation remain pending under the readiness audit.

## CHG-072 — EQ-05 and equipment scene timing

Earlier CHG-062 pending markers for EQ-05 and OPEN-06/07 record the original review. The current design uses approved S01–S05 Balance and defines EQ-05/EQ-06 installation points during UX/UI scene creation.

| Check | Specification expectation | Runtime |
|---|---|---|
| EQ-05 source values | Use the five unchanged source rows in file 06 §19.1, including per-ID fuel, capacity, staffing and depreciation. | NOT RUN |
| Fuel | Apply actual hours and the inclusive rate once. Example: S01 at 20 THB/hour for 8 hours posts 160 THB. | NOT RUN |
| Depreciation | Use per-ID rate and the installed-only whole-baht posting capped at Book Value. | NOT RUN |
| Shop setup | EQ-05/EQ-06 actual points and compatibility come from each Shop Template at UX/UI scene creation. | NOT RUN |
