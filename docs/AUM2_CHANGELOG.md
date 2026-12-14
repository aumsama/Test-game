# AUM2 Specification Change Log

**Revision date:** 2026-12-13

**Change set:** AUM2-CHG-254 — Income tax row also shown for periods recorded before the tax was kept (worked out from the rows that do not add up to net profit); the "?" box added in CHG-253 removed at Aum's request.

**Previous scope (CHG-253):** AUM2-CHG-253 — Monthly, quarterly and yearly reports now keep the income tax (and its late surcharge) and show it as its own row with a "?" box, so the breakdown adds up to net profit (`periodReports` state, engine, screen, content).

**Previous scope (CHG-252):** AUM2-CHG-252 — Seven extra random events from the first proposal that Aum's four documents do not cover (competitor closes, construction site, big concert, dairy shortage, rocket festival, northern cool season trip, big coffee chain opens), two new conditions (area has a competitor, area category) and the daily roll reads the event catalog from a different place each day so the events at its end get free slots too (`data/events.json`, `src/config/events.ts`, `src/engine/events.ts`, tests). Previous change set: AUM2-CHG-251 — Phase 4 of the events overhaul (Aum's phase 4 document, 2026-12-14): company cards roll 30% a day with a 3-day gap and a 45-day repeat wait, 2 cards can wait, 12 new company, public and overseas cards plus 2 follow-up cards and 1 automatic follow-up, 4 new readiness factors (board trust, cash buffer, listing, overseas markets), gates for the cards (shareholder, 3 branches, acquired branch, listed, overseas market), the last 50 answered cards kept, the shop cards, running effects and history go on into the company, and the incident screen gets the tabs "รอตัดสินใจ" and "ผลกระทบและประวัติ" (`data/incidents.json`, `src/config/incidents.ts`, `src/state/incidents.ts`, `src/engine/incidents.ts`, `weekSkip.ts`, `IncidentScreen.tsx`, `src/content/incidentsCorp.ts`, tests). Previous change set: AUM2-CHG-250 — Phase 3 of the events overhaul (Aum's phase 3 document, 2026-12-14): shop decision cards before the company from day 8 (25% a day, 3-day gap, 35-day repeat gap), 12 new cards and 2 follow-up cards (equipment breakdown, online backlash) plus the automatic follow-up "signature hit", 11 new readiness factors (8 own skills, shop morale, no waste yesterday, stock ready), 2 cards waiting at once, at most 5 running effects, shop effects on walk-in and Delivery customers, ingredient price, cooking speed and rent, and a button on the shop overview to answer a waiting card (`data/incidents.json`, `src/config/incidents.ts`, `src/state/incidents.ts`, `src/engine/incidents.ts`, `incidentEffects.ts`, `events.ts`, `day.ts`, `IncidentScreen.tsx`, `ShopOverviewScreen.tsx`, `src/content/incidentsEarly.ts`, tests). Previous change set: AUM2-CHG-249 — Phase 2 of the events overhaul (Aum's phase 2 document, 2026-12-14): 5 random events at once, tags that keep opposite events apart (demand up/down, price up/down per category, shop closures, morale up/down) with at most 2 demand events at a branch, repeat waits of 7 days and 21 days for disasters and crises, the 27 events rebalanced into 3 frequency tiers, 13 new random events (40 in all) with packaging price, cooking speed and category price effects, and wage requests and sickness from morale 45 (`data/events.json`, `src/config/events.ts`, `src/engine/events.ts`, `production.ts`, `market.ts`, `demand.ts`, `EventNews.tsx`, `WholesaleMarketScreen.tsx`, tests). Previous change set: AUM2-CHG-248 — Phase 1 of the events overhaul (Aum's phase 1 document, 2026-12-14): 20 calendar entries over 12 months with walk-in and Delivery changes, business changes, Songkran by area, price tolerance, 11 November Delivery markup penalty, wholesale price changes by supply category, calendar days no longer hold the random customer slot, demand ceiling 220% on a festival day, and the calendar card gets the tabs "กำลังจะมาถึง" and "ทั้งปี 12 เดือน" (`data/events.json`, `src/config/events.ts`, `src/engine/events.ts`, `demand.ts`, `day.ts`, `market.ts`, `EventNews.tsx`, `WholesaleMarketScreen.tsx`, `src/content/events.ts`, tests). Previous change set: AUM2-CHG-247 — Shop overview layout: the readiness box and the opening-hours box sit in a narrow strip left of the shop picture, the room is sized to its own shape, and the height left over goes to the shortcut buttons so no empty band remains above "open shop" (`ShopOverviewScreen.tsx`, `shop-overview.css`, `shop-scene.css`; no rule or number changed). Previous change set: AUM2-CHG-246 — The "?" boxes now say what the thing is first (company income tax with its two pay dates, holding fee, subsidiaries, stock dividend, caution C, fridge, topping, customer analysis, reputation stars, skills, auto stock target, survey skills) (`src/content/*.ts`, `CharacterScreen.tsx`, `SurveyResultScreen.tsx`; no rule or number changed). Previous change set: AUM2-CHG-245 — AGENTS.md section 2 gets the in-game wording and explanation rules Aum confirmed on 2026-12-13 to 12-14 (rules 17-29; documentation only). Previous change set: AUM2-CHG-244 — Character Create asks for first and last name on one row, like the co-founder page; both are needed to start (`CharacterCreateScreen.tsx`, `src/ui/stubs/playerDraft.ts`, `PlayerProfile.lastName`, `src/content/th.ts`, tests). Previous change set: AUM2-CHG-243 — ISO 9001 and green ESG cannot be applied for until today's head office coverage and managed/franchise QC (ISO) or yesterday's eco packaging and waste (ESG) meet the bar; the skill "ถึงสูงสุดแล้ว" tag for MKT also waits for the campaign boost cap (`src/engine/certifications.ts`, `src/content/certifications.ts`, `CertificationsScreen.tsx`, `CharacterScreen.tsx`, tests). Previous change set: AUM2-CHG-242 — The debt-prepayment confirmation box is drawn on the whole game frame, so the bottom menu no longer covers its buttons (`src/ui/components/PrepayDebtCard.tsx`; no rule or number changed). Previous change set: AUM2-CHG-241 — Screen text items needing screen changes: withdraw card hidden with outside shareholders (10), skills with no effect as CEO hidden (11, 12), real cause of a cancelled filing (37), units left for the brand reputation bonus (42), incident choice deadline wording (46), ISO managed-QC row hidden when there are none (52), short skill texts with caps in a "?" box and "ถึงสูงสุดแล้ว" when skill points reach a cap (54) (`src/content/*.ts`, `stockMarket.ts`, `CharacterScreen`, `FinanceScreen`, `CertificationsScreen`, `ShopNameScreen`, `StockMarketScreen`; no rule or number changed). Previous change set: AUM2-CHG-240 — Incident fixes: the kitchen hygiene news text now says what really happens (shop stays open, money is deducted daily; the day summary names the deduction), the CEO salary follows the cap down when branches close and the player is told, and four new company-only incidents (staff leaving together, supplier price rise, magazine interview, POS outage) so a company with no overseas market has more than one kind of news (`data/incidents.json`, `src/config/incidents.ts`, `src/engine/incidents.ts`, `day.ts`, content and summary screen, tests). Previous change set: AUM2-CHG-239 — Bug fixes from Aum's handoff list: 7-day summary shows important company news (bug 1), areas the player cannot afford are disabled with the shortfall shown (5), opening needs a manager (4), halal/GMP application needs the brand stars / own QC (6, partial), incident loss stops at cash 0 and tells the player the shortfall (8), staff target never below staff already hired (10), accounting coverage text (11), personal and company losses shown apart (14), delivery markup card only when delivery is on (15) (`src/engine/weekSkip.ts`, `day.ts`, `certifications.ts`, `incidents.ts`, `WeekSummaryScreen.tsx`, `LocationSelectScreen.tsx`, `BranchPolicyScreen.tsx`, `FinanceScreen.tsx`, `SellPriceScreen.tsx`, `DaySummaryScreen.tsx`, content files). Previous change set: AUM2-CHG-238 — Game-wide word replacements decided by Aum: ค่างวด → ยอดผ่อน, งวด → ช่วง / ปิดยอด, สินทรัพย์ → ทรัพย์สิน, ทบต้น, ค่าเสื่อม → ค่าเสื่อมราคา, มัดจำ → เงินประกัน, สาขาบริหารรวม → สาขาที่ซื้อมา, ส่วนต่างกำไร N จุด → อัตรากำไร N%, ปิดวัน → สิ้นวัน, CEO spelled out in explanation sentences (`src/content/*.ts`, `data/investors.json`; no rule or number changed). Previous change set: AUM2-CHG-237 — Shop, character, market, menu, storage and report wording (`src/content/character.ts`, `day.ts`, `marketing.ts`, `menu.ts`, `storage.ts`, `management.ts`, `international.ts`, `certifications.ts`, `periodReports.ts`, `equipment.ts`, `bankBusiness.ts` and the screens that show them; no rule or number changed). Previous change set: AUM2-CHG-236 — Head office, board, stock market and holding wording (`src/content/company.ts`, `holding.ts`, `setExit.ts`, `rivalsMa.ts`, `BranchPolicyScreen.tsx`, `HoldingScreen.tsx`, `StockMarketScreen.tsx`; no rule or number changed; also the CEO removal banner and the takeover end text, items 33-34 as Aum chose). Previous change set: AUM2-CHG-235 — Finance and tax screen wording (`src/content/finance.ts`, `company.ts`, `FinanceScreen.tsx`, `tax.ts`, `company.ts` engine helpers; no rule or number changed). Previous change set: AUM2-CHG-234 — Shared "?" help button and explanation box (`src/ui/components/HelpTip.tsx`, `src/content/th.ts` `help`, `cards.css`; no card uses it yet). Previous change set: AUM2-CHG-233 — Co-founder money comes out of the registered capital (capital no longer grows), creating a co-founder is a full scrolling page with a live share pie chart, and the department is picked in the game's own drop-down (`src/engine/cofounder.ts`, `company.ts`, `CofounderSection.tsx`, `CompanyRegisterScreen.tsx`, new `CofounderCreateScreen.tsx`, `GameSelect.tsx`, `SharePie.tsx`, tests, files 01 and 03). Previous change set: AUM2-CHG-232 — Shop overview and More menu drawer (file 04, device motion preference, confirmed manual saves). Previous change set: AUM2-CHG-231 — Tenure raises: +10% pay per full year of service, at most 2x, for shop staff, HQ staff and drivers (`data/economy.json` `tenureRaise`, `src/engine/inflation.ts`, tests) together with AUM2-CHG-230 — Area deposit 60 days of rent (`data/market_areas.json`, file 06, tests) together with AUM2-CHG-229 — Annual inflation 2.5% on Thai baht prices and per-branch delivery markup 0–35% (`data/economy.json`, `src/config/economy.ts`, `src/config/marketing.ts`, new `src/engine/inflation.ts`, market, purchase, quality, day, closing, staff, headOffice, cofounder, company, logistics, overhead, rivals, marketAreas, demand, marketing, pricing engines, `SellPriceScreen`, location and head office screens, tests, file 01 and this Change Log); CHG-228 marked CURRENT (PR #250 merged, `f95b193`). Previous change set: AUM2-CHG-228 — Company valuation = max(net assets, profit × P/E), P/E by size and market, SET profit threshold 60M, exit multiples 1.10–1.35 and NEG cap +15% (`data/company.json`, `data/stock_market.json`, `src/config/company.ts`, `src/config/stockMarket.ts`, `headOffice.ts`, `stockMarket.ts`, `setAndExit.ts`, tests, file 01 and this Change Log); CHG-227 marked CURRENT (PR #249 merged, `59f1158`). Previous change set: AUM2-CHG-227 — Co-founders at company founding: up to 7 (one per department), own money buys 1-10% each at par (at most 49% together), department director at level 3 on double salary, shareholder on the board with trust 70, leaves the post at trust 0 or when removed (`data/cofounders.json`, `src/config/cofounders.ts`, `src/engine/cofounder.ts`, company/headOffice/investors/day engine, registration screen co-founder card, head office titles, tests, files 01/03 and this Change Log); CHG-226 marked CURRENT (PR #248 merged, `b1f8d63`)

**Previous scope (CHG-118):** `data/economy.json` (`credit.repeatWaitDays`), `src/config/market.ts`, `src/state/gameState.ts`, `src/engine/bank.ts`, `src/engine/debt.ts`, `FinanceScreen.tsx`, `src/content/finance.ts`, tests, files 03 and 04, Changelog, Handoff and owner notes. CHG-117 marked CURRENT (PR #134 merged, `5b0b71d`).

> This file is a historical and status record, not a gameplay specification. The active wording in specification files 00–08 remains authoritative. Where a source-of-truth precedence rule exists, follow that rule. Historical wording below is retained only to explain what changed and must not be implemented as a current rule.

## Status definitions

- **CURRENT** — the active wording/rule now in the specification on merged main.
- **IN_REVIEW** — a user-authorized change exists on a branch / Pull Request but has not yet merged into main; it is not current.
- **MERGE-GATED** — conditional status for a change recorded in its own Pull Request: effective status is IN_REVIEW until merged, and CURRENT when included in merged main. GitHub's actual merge state determines this; Markdown is not automatically rewritten.
- **SUPERSEDED** — previous wording retained here for history only; do not use as an active rule.
- **REMOVED** — an obsolete instruction was removed and no replacement was introduced.
- **PROPOSED** — a suggestion that has not been approved.
- **UNRESOLVED** — a decision that still requires the project owner's direction.
- **DEFERRED** — intentionally postponed for a later milestone.

## Current status register

| Change ID | Area | Current status | Previous wording status | Remaining question |
|---|---|---|---|---|
| AUM2-CHG-001 | FOOD descriptions and summaries in `01_CHARACTER_AND_TRAITS.md` | **CURRENT** | SUPERSEDED | None for this wording cleanup |
| AUM2-CHG-002 | Queue randomness wording in `02_BUSINESS_MARKET_AND_WORLD.md` | **CURRENT** | SUPERSEDED | None for this wording cleanup |
| AUM2-CHG-003 | Manager `Minimum Ingredient Grade` example in `01_CHARACTER_AND_TRAITS.md` | **REMOVED** | REMOVED | Manager selection of actual Ingredient Options remains **UNRESOLVED** if/when that policy is designed |
| AUM2-CHG-004 | Pork starting-price label in `02_BUSINESS_MARKET_AND_WORLD.md` | **CURRENT** | SUPERSEDED | None; Market Reference Price remains separately calculated from the quality band |
| AUM2-CHG-005 | Mandatory specification change control and local Git workflow | **CURRENT** | No single mandatory procedure existed in the project rules | None |
| AUM2-CHG-006 | GitHub branch / Pull Request workflow and ChatGPT–Cursor handoff | **CURRENT** | IN_REVIEW before PR #1 merge | None; PR #1 merged into main at `10e25cce9bfb36eb57dc7c06d76a08f33e2ce200` |
| AUM2-CHG-007 | Audit of previously identified legacy wording and post-merge status reconciliation | **CURRENT** | IN_REVIEW before PR #2 merge; cleanup already verified | None; PR #2 merged at `af184e384c0748538ff7dc7d9732a23a05f42846` |
| AUM2-CHG-008 | Correct stale CHG-007 status and prevent recurring status-only PRs | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main after merge) | CHG-007 status remained IN_REVIEW after PR #2 merged | None when this PR is merged |
| AUM2-CHG-009 | Approved customer / D01 design handoff with integration gate | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main after merge) | Legacy 6-segment, repeat-pool, reputation and daily-marketing mechanics retained as executable V1 pending integration | Integration and balance values remain UNRESOLVED |
| AUM2-CHG-010 | Global Clock and Branch Operating Schedule design handoff | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main after merge) | Legacy time wording focuses on player-selected shop opening/closing and does not define persistent per-branch schedules for multi-branch simulation | Cross-midnight, branch schedule schema/defaults, schedule-copy validation, Location allowedHours dataset and Save/Load integration remain UNRESOLVED; preparation equipment-hour calculation is resolved by CHG-031 |
| AUM2-CHG-011 | Fixed daily routine, per-branch opening time, player/manager responsibility and Point-and-Click operation | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main after merge) | CHG-010 allowed independently selected opening and closing times and left daily routine / branch responsibility unresolved | Stamina=0 wake exception is resolved by CHG-014; preparation utility hours and branch assignment transition timing are resolved by CHG-031. Manager eligibility/pay/schedule and actual Location hours remain UNRESOLVED |
| AUM2-CHG-012 | Branch Manager Assignment and Player Responsibility rules | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main after merge) | CHG-011 approved owner/manager responsibility but left one-branch limits, assignment slot, explicit UI transfer and closure behavior insufficiently specified | Manager eligibility, pay, schedule/coverage and takeover/handover remain UNRESOLVED; same-day reopening, transfer-triggered Queue handling and Market Share reallocation are not required because CHG-031 prohibits mid-day responsibility changes |
| AUM2-CHG-013 | Hourly Simulation Integration — Global Clock, branch eligibility, hourly resolution and 24:00 handoff | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-012 locked Branch Responsibility; D02 still lacked an explicit hourly simulation contract tying schedule, allowedHours, responsibility and the existing demand/queue/sales engine together | Preparation duration, Location allowedHours dataset, branch schedule / responsibility GameState integration and Save migration remain UNRESOLVED; mid-day closure Queue and Market Share transfer cases are resolved as not required by CHG-031 |
| AUM2-CHG-014 | Daily Routine & Preparation Integration — fixed daily sequence, preparation boundary and pre-simulation decision boundary | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-013 established the hourly simulation contract but Daily Routine / Preparation remained split between approved D02 text and legacy time/Stamina text | Partial preparation / unfinished batch carry-over across days and exact preparation duration / effective-capacity integration remain UNRESOLVED; preparation utility-hour calculation and responsibility lock are resolved by CHG-031 |
| AUM2-CHG-015 | Correct Change Log merge-status records for merged CHG-013 and CHG-014 | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-013 and CHG-014 status cells were hard-coded as IN_REVIEW after their PRs had merged | No gameplay or implementation rules changed; this correction only reconciles status semantics required by Cursor Agent Rules §21.6 and §23.13 |
| AUM2-CHG-016 | Daily Closing & Accounting Integration — end-of-day sequence, automatic debt settlement, financial statement reconciliation and Auto Save | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Existing specifications defined the accounting formulas, debt payment priority, Late Fee, Daily Report and Auto Save separately but did not define one end-of-day transaction sequence or automatic settlement behavior | Payroll/repair settlement timing, voluntary extra principal amount/UI and some obligation due rules remain UNRESOLVED; CHG-031 specifies Auto Save recovery requirements, but migration/recovery implementation and tests remain open |
| AUM2-CHG-017 | D01 Core Mechanics Alignment — Price / Competition / Reputation, removal of Repeat Pool and Satisfaction, Quality Preference prototype | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-009 target design coexisted with legacy six-segment, PriceFactor, Repeat Pool, Customer Satisfaction, Reputation and Marketing / Basket configs across 02/04/06/07/08 | E final values, Quality Preference permanent formula/targets, long-term Reputation sources, MKT actor mapping, Marketing audience integration, Save migration implementation and current Engine Balance Tests remain UNRESOLVED; CHG-030/031 supply the Bangkok Basket and approved offer catalogue |
| AUM2-CHG-018 | Approve stable IDs for the 12 Customer Segments | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-017 aligned D01 mechanics but left the 12 Segment IDs unresolved | Segment behavioral data, Market Area Traffic / segmentTraffic values, SegmentHourlyDistribution weights, E values, BasePurchasePropensity, ProductPreference, Quality Preference targets, QueueTolerance and BasketDistribution remain UNRESOLVED |
| AUM2-CHG-019 | Integer Population / Potential Demand Allocation | **PARTIALLY SUPERSEDED by CHG-021** (Population-based Market Area input replaced; integer-allocation principles retained where applicable) | D01 had no approved rule for integer daily-to-hourly allocation and joint 24-hour Potential Market Demand rounding | Population input / Location schema superseded by CHG-021 Traffic model; Product Demand integer allocation, RNG seed-key composition and cross-area identity remain unresolved |
| AUM2-CHG-020 | Location & Market System — Consolidated Decision Register | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Latest Province → Market Category → Procedural Market Area decisions and D01–D16 answers were distributed across conversation handoffs and not consolidated | Final Category set/shares; MarketAreaCount rounding; Tier allocation / weights; 12-Segment Traffic composition; D10 schema; Category/business competition mapping; hourly profiles; Procedural Generation / Save details; Bangkok Balance targets remain open |
| AUM2-CHG-021 | Integrate Traffic-Based Province / Market Category / Procedural Market Area System | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Active Location / Demand target still used DailySegmentPopulation and legacy fixed-Location references; new Traffic-market direction was recorded only in the CHG-020 Decision Register | Category finalization / shares; MarketAreaCount rounding; Tier counts / weights; 12-Segment Traffic composition; generated-area utility / rent / deposit / competition values; Event Traffic modifiers; Seed / Save details; Product integer allocation remain unresolved |
| AUM2-CHG-022 | Approve Market Categories and 70m / 77-Province Traffic Baseline | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | The five Market Categories, classification rule, one-Category-per-Area rule and province Traffic baseline had been recorded as candidates / unresolved in CHG-020 | Category positive-share / minimum-Area rule; province-specific Category shares; integer Category allocation / remainder; all downstream Category effects and numerical configurations remain open |
| AUM2-CHG-023 | Require Positive Traffic and One Market Area per Category in Every Province | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-022 required all five Categories to be present but left positive Traffic and minimum Area count unresolved | Province-specific Category shares; integer allocation / remainder preserving positive Traffic; MarketAreaCount rounding and Category-to-Area count allocation remain unresolved |
| AUM2-CHG-024 | Record Bangkok Category Traffic Share Working Draft | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Bangkok Category Traffic shares had not been selected as a working starting point in the Decision Register | The selected option B shares are PROPOSED / WORKING DRAFT only; final approval, rationale review and province-specific shares remain open |
| AUM2-CHG-025 | Correct Market Area Capacity and Category / Tier Allocation Model | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | CHG-021 wording treated 10,000 as an average for estimating Area count and did not connect Category Share to both Area capacity and Traffic; stale CHG-021 IN_REVIEW labels remained after PR #16 merged | Category / Tier integer allocation and remainder rules, Tier shares, Traffic Weights, and final Bangkok Category Shares remain unresolved |
| AUM2-CHG-026 | Retain Two Global Traffic Weight Trial Candidates | **MERGE-GATED** (IN_REVIEW until merged; CURRENT documentation after merge; candidate numeric values remain PROPOSED) | The register showed `3:2:1` only as an illustrative unapproved weight; the owner had not yet directed a two-candidate comparative trial | Rent/sales model inputs, whole-number per-Area Traffic allocation, test scenarios/results and final global ratio remain unresolved |
| AUM2-CHG-027 | Confirm Provincial Category / Tier Share Structure and One Global Traffic Weight | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Active Market spec left per-Category Tier Share variation unresolved and incorrectly said Bangkok PR #19 was unmerged | Numeric province Category/Tier shares, allocation rounding/remainder, and final global Traffic Weight remain unresolved; CHG-024/026 only document trial values |
| AUM2-CHG-028 | Correct Remaining Stale Bangkok PR Status in Market Specification | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Legacy Market spec line still labelled PR #19 unmerged and described only 3:2:1 as illustrative | No mechanics or balance values changed; Bangkok Category Share B and both Traffic Weight numerical candidates remain non-final |
| AUM2-CHG-029 | Record Bangkok 20/30/50 Tier Share Working Draft | **MERGE-GATED** (IN_REVIEW until merged; CURRENT documentation after merge; numeric Tier Shares remain PROPOSED) | A Bangkok Tier Share numeric trial set had not been selected | Per-Category Area count allocation, exact integer tie/remainder rules, rent/sales balance tests, permanent province Tier Profiles and final Weight remain unresolved |
| AUM2-CHG-030 | Integrate the nine pre-Cursor decisions for the Bangkok trial | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Earlier open allocations and replaced trial rules are SUPERSEDED; exploratory scenarios remain historical | CHG-061/062 subsequently define per-ID equipment data, Storage capacities/durations, Global Packaging prices, FOOD/OPS bases and Marketing stages. Remaining: seasonal/event factors, long-term Reputation, Save/Runtime integration and CHG-062 OPEN-03 and OPEN-05–07 and OPEN-09 as tracked in file 07. |
| AUM2-CHG-031 | Owner-approved post-CHG-030 system decisions: equipment/inventory, wholesale seasonality/events, advertising/marketing, delivery, market-visit time, pre-simulation branch lock, depreciation/resale and Save update compatibility | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Previous generic marketing, no-depreciation V1, no-time-cost market access, mid-day branch transfer, and incomplete shared-bag wording are superseded where explicitly replaced | CHG-061/062 subsequently define storage models, per-ID equipment data, Global Packaging, FOOD/OPS bases and Social Ads/Membership stages. Remaining: seasonal/event calendars and factors, long-term Reputation, Save migration/runtime tests, EQ-05 final Balance, Points/compatibility, combined-channel rounding and OPEN-03 and OPEN-05–07 and OPEN-09. |
| AUM2-CHG-032 | One canonical GitHub `main` and one Handoff entry point | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | The Handoff's hard-coded CHG-031 review status and the Starter Pack as a current setup path are superseded | See Audit §§11–13 for implementation gaps and test evidence |
| AUM2-CHG-033 | Career opening, bank plan, three business cards and multi-branch scope | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Pre-opening loan-term selection and the direct Traits-to-business transition are SUPERSEDED | Remaining first-scene character art, gameplay/runtime evidence, branch staffing and payroll remain tracked in the Audit |
| AUM2-CHG-034 | Six province profiles and Category Shares for all 77 provinces | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Category Shares outside the Bangkok trial were unassigned | Tier Shares, Segment composition, applicable Area properties for other provinces and runtime validation remain open |
| AUM2-CHG-035 | Nationwide Market Area inputs and portrait selection / shop naming | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Goal 6 fixed rents and Bangkok-only scope for the approved shared inputs are superseded | Other province availability, exposure and business eligibility; runtime generation, UI and Save validation |
| AUM2-CHG-045 | Confirm meat options, recipe selection, rounded taste scores and the global menu price staircase | **MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)** | Five-point bands, active generic meat options, and stick-count pork recipe wording are SUPERSEDED | Global Packaging purchase values are defined by CHG-062; original meat Balance remains unchanged. Runtime purchase/stock/COGS and Recipe compatibility validation remain pending under GAP-14; Compatibility Design is resolved by CHG-069 on merged main. |
| AUM2-CHG-046 | Confirm first-day pork menu recipes and the menu/recipe setup flow | **MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)** | Pork menu portions of 100 g meat, 75 g rice, 12 g marinade and the 1 g ground-black-pepper draft are SUPERSEDED; no saved one-recipe-per-menu workflow or menu-setup step before wholesale existed | CHG-062 defines the 24 existing Product IDs / Recipes and Global Packaging; SetPrice is player-entered, not pre-filled. Runtime integration remains. Topping Order Modifier integration is OPEN-01 under CHG-070; extra-egg SKU is OPEN-02. |
| AUM2-CHG-047 | Set revised Global Quality-Price Band | **CURRENT** (PR #43 merged at `e640100`) | Earlier CHG-047 draft thresholds are SUPERSEDED; CHG-045 price schedule is historical | Runtime implementation and tests remain tracked in Audit |
| AUM2-CHG-048 | Record owner-selected pork-shop Balance and Impact weights | **CURRENT** (PR #44 merged at `3759545`) | Earlier all-kg liquid unit and 1 ml = 1 g conversion are superseded | CHG-062 defines Packaging costs and kg-eq storage; Runtime purchase/stock/COGS, capacity/expiry and Save/Load validation remain. |
| AUM2-CHG-049 | One-time post-merge documentation reconciliation | **CURRENT** (PR #45 merged at `fdc9ab1`) | Stale status, active price band, recipe pepper amount and purchase units after CHG-047 / CHG-048 | Final cross-file consistency audit and remaining implementation gaps |
| AUM2-CHG-050 | Final cross-file consistency verification after CHG-049 | **CURRENT** (PR #46 merged at `8ed98cc`) | Residual wording and duplicate historical price table could be read as active | Final audit completed; remaining product work is tracked in GAP-01, GAP-02, GAP-12 and GAP-14 |
| AUM2-CHG-051 | Close final handoff status wording | **CURRENT** (PR #47 merged at `ed63099`) | Handoff still labelled CHG-050 IN_REVIEW after PR #46 merged | None; this is a documentation status correction only |
| AUM2-CHG-052 | Register final handoff status correction | **CURRENT** (PR #48 merged at `3d34048`) | CHG-051 record existed in the history but was missing from the status register | None; status-register entry added |
| AUM2-CHG-053 | Register the PR #49 status-register correction | **CURRENT** (PR #49 merged at `23dd7dd`) | PR #49 was titled CHG-053 but its diff added the CHG-052 row; no separate gameplay/specification decision was introduced | Administrative documentation record only; PR #49's exact scope is documented below |
| AUM2-CHG-054 | Reconcile documentation after PR #49 | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | CHG-052/053 history was incomplete; Handoff stopped at CHG-050; Audit retained stale non-meat Balance wording | No gameplay or Balance changes; align affected documentation with merged CHG-048 and actual PR #47–#49 |
| AUM2-CHG-055 | Complete full-repository cross-file audit corrections | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Post-CHG-054 full audit found an inaccurate three-business recipe-readiness summary and stale Handoff / revision metadata | Correct only verified documentation wording and current references; no gameplay or Balance changes |
| AUM2-CHG-056 | Finalize current main references after CHG-055 merges | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | CHG-055 was merged through PR #53–#55; its Handoff SHA and Change Log header/scope still needed final synchronization | Documentation metadata only; no gameplay, Balance or code changes |
| AUM2-CHG-057 | Make repository-wide information synchronization and documentation auto-merge rules mandatory | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Existing rules required affected-file updates but did not define a repository-wide impact search, validation evidence or the owner's explicit documentation auto-merge authorization | Process rules and PR checklist only; no gameplay, Balance or Runtime changes |
| AUM2-CHG-058 | Synchronize Change Log, Handoff and local setup instructions after PR #60 | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Change Log header still identified CHG-056; Handoff omitted CHG-055/057 and stopped its CHG-056 PR range at #58; local setup still required owner review for every merge | Documentation and process-reference alignment only; no new gameplay or Balance decisions |
| AUM2-CHG-059 | Finalize Handoff wording after PR #61 | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Handoff described CHG-058 as recorded in the current PR, which became stale immediately after PR #61 merged | Stable status wording only; no gameplay or Balance changes |
| AUM2-CHG-060 | Complete remaining cross-file status and historical wording reconciliation | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Active specs still labelled merged CHG-013/014/016 designs as review-pending; Change Log detail retained unmerged status for PR #8/#9 and pending-merge text for PR #5/#7/#10; CHG-045/044 ingredient notes still implied CHG-048 pork options were unconfirmed; CHG-020 register did not label its old status table/work order as historical | Correct only documentation wording against approved CHG-048 data, merged PR metadata and later approved Change Sets; no gameplay or Balance decisions |
| AUM2-CHG-061 | Integrate owner-approved Shop Layout / UX/UI, 15-model pork-shop equipment, Fresh/Dry storage and revised equipment-life rules | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Equipment catalog, layout and storage values were incomplete; generic depreciation options and depreciation while stored remained active; Condition/Failure requirements and rice-cooker wording conflicted with the owner's clarification | CHG-062 defines Global Packaging prices, kg-eq capacity and EQ-05/EQ-06 models. Runtime validation remains pending; CHG-072 resolves EQ-05 Balance and places Point/compatibility design in UX/UI scene creation. Refrigerator transfer resolved by CHG-068 on merged main, with runtime tests pending. |
| AUM2-CHG-062 | Central Update: 24 Products / 73 Options / 12 Packaging; storage, SP03, error, marketing, fuel and Save | **CURRENT ON MAIN — PR #66 MERGED** | Owner-approved DR-01–DR-24 and AC-01–AC-18 are integrated in the current specification and CHG-062 data records | See CHG-071 for resolved OPEN-01/02/03/05 design and file 07 for remaining validation. See CHG-072 for approved EQ-05 Balance and scene-design timing. Original TC-01–40 Runtime NOT RUN. |
| AUM2-CHG-063 | Correct CHG-062 post-merge status and readiness records | **CURRENT** (PR #67 merged at `9ee8c585326846a3a579544a3d28b56bcf439266`) | Active status/readiness records still described PR #66 as awaiting merge and several approved data areas as unresolved | Documentation status correction only; Runtime remains NOT RUN. |
| AUM2-CHG-064 | Make Central Update execution atomic, resumable and evidence-gated | **CURRENT** (PR #68 merged) | Workflow allowed multi-file write batches and did not define per-file read-back checkpoints or recovery after uncertain tool outcomes | Process-only update to existing agent workflow; no gameplay or Balance changes. |
| AUM2-CHG-065 | Consolidate active Specification on current approved rules and remove obsolete active-model content | **MERGE-GATED** (IN_REVIEW until merge; CURRENT on main once merged) | Current files retained obsolete D01 Satisfaction/Repeat Pool descriptions, stale schema fields, outdated readiness summaries and storage wording | Documentation-only alignment to already-approved CHG-062 / D01 decisions; no new gameplay or Balance decisions. Runtime and explicitly unresolved owner decisions remain unchanged. |
| AUM2-CHG-066 | Reconcile current Recipe, D01, Global Clock, inventory, Food Quality, Readiness and Traffic references | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Conflicting active summaries, diagrams, examples and status rows corrected; original approved province Traffic file included | Accounting final depreciation posting tracked in GAP-08; Runtime NOT RUN. |
| AUM2-CHG-067 | Cap each rounded equipment depreciation posting at remaining Book Value | **CURRENT** ([PR #71 merged](https://github.com/aumsama/AUM2/pull/71), `0e98235`) | Resolves the final-posting specification question in GAP-08 | Runtime ledger / resale tests remain NOT RUN. EQ-05 Balance approved under CHG-072. |
| AUM2-CHG-068 | Refrigerator duration and remaining-life transfer rules | **CURRENT** ([PR #72 merged](https://github.com/aumsama/AUM2/pull/72), `524e63f`) | F01–F05 were 3/4/3/5/7 days and OPEN-04 awaited design direction | F01–F05 = 3/5/7/9/12 days. OPEN-04 DESIGN RESOLVED on merged main; Runtime lifecycle / Save/Load NOT RUN. |
| AUM2-CHG-069 | Global Recipe Option Compatibility V1 for 24 Products | **CURRENT** ([PR #73 merged](https://github.com/aumsama/AUM2/pull/73), `e467ee8`) | Compatibility beyond the 36 pork combinations awaited OPEN-08 direction | Matrix and selection contract approved; OPEN-08 DESIGN RESOLVED on merged main. Integration / Runtime NOT RUN. |
| AUM2-CHG-070 | Global Topping System V1 | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main once merged) | Separate future Topping Products replaced; whipping_cream_basic L/ml revised to kg/g | Six Order Modifier kinds and 77 current Ingredient Options. OPEN-01 has approved core design; CHG-071 resolves remaining design and CHG-074 closes TOP-I06 Catalog binding; integration and Runtime remain pending. |
| AUM2-CHG-071 | Final Owner Decisions: OPEN-01, OPEN-02, OPEN-03, OPEN-05 | **MERGE-GATED** (CURRENT on merged main) | Topping score contribution removed; pending scope / stacking / execution decisions resolved | CHG-074 binds the TOP-I06 IDs. Production/ledger/market integration and Runtime cases remain pending. |
| AUM2-CHG-072 | EQ-05 S01–S05 Balance and installation Point design timing | **MERGE-GATED** (CURRENT on merged main) | Former provisional EQ-05 values approved. EQ-05/EQ-06 points assigned to UX/UI scene creation. | Catalog Balance active. Scene integration and Runtime validation pending. |
| AUM2-CHG-073 | ChatGPT/Claude collaboration, Cursor First Slice handoff and snapshot manifest | **MERGE-GATED** (CURRENT on merged main) | Verified merge states replace pending references; repository snapshot manifest succeeds the dated Starter Pack manifest | Claude schema, validator and Runtime remain pending. TOP-I06 closed by CHG-074. |
| AUM2-CHG-074 | Bind Parent Ingredient and Category IDs for four Topping Options | **MERGE-GATED** (CURRENT on merged main) | TOP-I06 IDs awaited owner decision | TOP-I06 closed in specification. JSON migration and Runtime remain pending. |
| AUM2-CHG-075 | Claude as single repository writer; ChatGPT delivers Decision Packages through Aum | **CURRENT** ([PR #80 merged](https://github.com/aumsama/AUM2/pull/80), `de2a4d6`) | CHG-073 split file ownership between ChatGPT and Claude with two write mailboxes | File 05 §25, Handoff and Claude notes updated. Cursor scope unchanged. |
| AUM2-CHG-076 | Code layers, app shell, screen fit, TH Mali Grade6, Thai-only First Slice, Cursor rule file, owner notes | **CURRENT** ([PR #81 merged](https://github.com/aumsama/AUM2/pull/81), `3a4aae0`) | File 04 project tree used /data /engine /state /ui at root; no shell, fit, font or owner-note rules | Files 04/05, Handoff, `.cursor/rules/aum2.mdc`, `collab/owner-notes.md`, `assets/fonts/`. |
| AUM2-CHG-077 | Image asset intake rules | **CURRENT** ([PR #82 merged](https://github.com/aumsama/AUM2/pull/82), `d9e2dfa`) | Only equipment card/scene paths were defined | File 04 intake section, Cursor rule, owner note, Handoff. Non-equipment display sizes remain undefined. |
| AUM2-CHG-078 | Project skeleton and Cursor/Claude code split | **CURRENT** ([PR #84 merged](https://github.com/aumsama/AUM2/pull/84), `360fb61`) | Cursor could edit all of `src/` and `tests/`; no toolchain existed | Engine, state and Save implementation pending; Cursor's Engine requests arrive in its PR. |
| AUM2-CHG-079 | Move documents to `docs/` | **CURRENT** ([PR #86 merged](https://github.com/aumsama/AUM2/pull/86), `c6c256a`) | Specs, Change Log and Handoff lived at the repository root next to game code | None |
| AUM2-CHG-080 | Align file 04 equipment purchase with Shop Overview and Decoration Mode | **CURRENT** ([PR #87 merged](https://github.com/aumsama/AUM2/pull/87), `8f28b71`) | File 04 "Equipment Purchase and Installation" opened a separate equipment-select screen | None |
| AUM2-CHG-081 | Claude builds the game alone; Shop Overview and Decoration Mode screens | **CURRENT** ([PR #88 merged](https://github.com/aumsama/AUM2/pull/88), `1cc3028`) | Cursor built `src/ui/` on `feature/first-slice` under CHG-078 | Owner shop scene image and real point positions pending; Shop Upgrade remains UNRESOLVED. |
| AUM2-CHG-082 | Bring document statuses up to date after PR #88 | **CURRENT** (PR #89 merged, `d378fa1`) | CHG-075–079 and CHG-081 were labelled MERGE-GATED after merging; 13 owner-notes entries stayed OPEN; file 04 kept replaced recipe-slot and Branch Hours wording | None |
| AUM2-CHG-083 | Wider recipe slot cards | **CURRENT** (PR #90 + #91 merged, `d9519de` / `923cb92`) | Slot cards 72 px with a 22 px text strip cut long names with … | None |
| AUM2-CHG-084 | Owner image batch 2: sticky rice, themed shop scenes, kitchen background | **CURRENT** (PR #92 merged, `65e74f8`) | Drawn stand-in shop scene with TEMP point positions; sticky rice showed image-code frames; plain brown stage behind every screen | Daily-summary expense line for the theme fee UNRESOLVED |
| AUM2-CHG-085 | Even image margins, lighter bank scene, image preload | **CURRENT** (PR #93 merged, `81a6681`) | Catalog images kept the owner's empty borders, so some looked smaller; bank scene was a 1.8 MB `.png` | None |
| AUM2-CHG-086 | Wholesale Market v2: steppers on the list, info-only item detail | **CURRENT** (PR #94 merged, `b8f78cb`) | Buying needed a tap into each item; long rows; the detail sheet showed no item information | None |
| AUM2-CHG-087 | Selling day: clock and date, weather, hourly customers, Daily Closing with rent and loan | **CURRENT** (PR #95 merged, `17d4e38`) | The game had a day counter only: no time, weather, customers, sales day, rent or loan payment | Unpaid operating expenses vs bank debt order (UNRESOLVED, interim rule) |
| AUM2-CHG-088 | Docs: current day-flow wording; CHG-082–087 statuses CURRENT | **CURRENT** (PR #96 merged, `a586e65`) | Files 01–04 still used the old names (เริ่มจำลองวัน, เริ่มวันถัดไป, เงินสดและหนี้), sleep +10 and the TV-news weather step beside CHG-087 notes; CHG-082–087 still read MERGE-GATED after merging | None |
| AUM2-CHG-089 | Stock screen: bag ↔ warehouse transfers; selling from warehouse stock only | **CURRENT** (PR #97 merged, `1884bbc`) | Market goods stayed in the bag and the shop cooked from anywhere; the warehouse card was a placeholder; capacity, transfers and Packaging space were not implemented | None |
| AUM2-CHG-090 | Status record: CHG-088 and CHG-089 CURRENT | **CURRENT** (PR #98 merged, `ade12b7`) | CHG-088 and CHG-089 were still labelled MERGE-GATED after merging | None |
| AUM2-CHG-091 | Advertising and marketing: seven offers, management screen, Subscription settlement | **CURRENT** (PR #99 merged, `90ab61f`) | Marketing offers were specified but not in the game; demand always used A = 10,000 and Reputation 0; no Delivery channel | None |
| AUM2-CHG-092 | Theme fee in the Daily Summary; replacing storage re-checks capacity and days | **CURRENT** (PR #100 merged, `8f3537b`) | The theme fee left cash without a Daily Summary line; a smaller fridge or cabinet could hold more than its capacity and keep the old fridge's days | None |
| AUM2-CHG-093 | Debt status in the Daily Summary (Game Over phase 1) | **CURRENT** (PR #101 merged, `4fc31cb`) | File 03 defined debt status bands by overdue days, but the game did not count overdue days or show a status | Effects of each status (credit score, new loan limit, restructuring), Game Over trigger and screen: numbers UNRESOLVED |
| AUM2-CHG-094 | Rear-counter and shelf equipment; two-level Shop Upgrade | **CURRENT** (PR #102 merged, `920b475`) | Points 3–5 and 8–11 had no models and the Shop Upgrade levels, prices and conditions were UNRESOLVED | None |
| AUM2-CHG-095 | Finance screen: credit score, bank credit, emergency money, selling equipment (Game Over phase A) | **CURRENT** (PR #103 merged, `705e816`) | File 03 named credit score, new-loan limits and asset sales as status effects without numbers; the การเงิน tab was disabled | Phase B: restructuring, forced sale at 70%, Game Over trigger and screen |
| AUM2-CHG-096 | Header redesign and full-screen cards | **CURRENT** (PR #104 merged, `d32b8b3`) | The header showed the title and cash with a "เงินสด" label, the status sat in small chips under it, and the kitchen picture showed around the cards on Shop Overview and Finance | None |
| AUM2-CHG-097 | New header on form screens, status cells, money label "เงินในบัญชี", cost of goods by item | **CURRENT** (PR #105 merged, `9806e30`) | Storage, Marketing, Menu, Wholesale Market, Sell Price and Daily Summary kept the old blue form header over the kitchen picture; money tags said "เงินที่ใช้ได้" and "เงินสด"; ต้นทุนขาย was one total and cost rows had no unit | None |
| AUM2-CHG-098 | Debt restructuring, forced sale and Game Over (Game Over phase B); shorter debt timings | **CURRENT** (PR #116 merged, `818123e`) | Restructuring, the bank's forced sale and the Game Over trigger and screen were not in the game; debt status bands ran 8–30 / 31–89 / 90+ and credit +1 needed 10 paid days | None |
| AUM2-CHG-099 | Location Selection: three Tier cards with a branch counter | **CURRENT** (PR #117 merged, `4361d40`) | The area step listed every area as its own card over many pages, although all areas of a tier share traffic, rent, deposit and hours | None |
| AUM2-CHG-100 | Wholesale Market from the ตลาด tab; ตั้งราคาขาย from the Menu screen | **CURRENT** (PR #118 merged, `ff5124f`) | The market opened only from **ไปตลาดค้าส่ง** on the Menu screen, its exit read **ออกจากตลาด**, and Sell Price opened only from **ไปตั้งราคาขาย** inside the market; the ตลาด tab was disabled | None |
| AUM2-CHG-101 | Faster selling-day clock; ซื้อเหมือนครั้งก่อน in the Wholesale Market | **CURRENT** (PR #119 merged, `63af7ad`) | One game hour took 1.2 s of real time while selling, and every market trip meant adding each item one by one again | None |
| AUM2-CHG-102 | Larger text across the game | **CURRENT** (PR #120 merged, `3f7e336`) | Body text was much smaller than headings and hard to read on a phone | None |
| AUM2-CHG-103 | Startup loading screen before the title screen | **CURRENT** (PR #121 merged, `69ca1cf`) | On a slow connection the title screen appeared with the plain fallback font and without the logo until the files finished downloading | None |
| AUM2-CHG-104 | Delivery sales by menu in the Daily Summary | **CURRENT** (PR #122 merged, `a55446a`) | The Delivery card showed only totals, so the player could not see which menus the Delivery sales came from | None |
| AUM2-CHG-105 | Delivery fee wording on the Marketing screen | **CURRENT** (PR #123 merged, `ad9a273`) | The Marketing screen still said **หักค่าแพลตฟอร์ม** while the Daily Summary says **ค่าบริการแพลตฟอร์ม** | None |
| AUM2-CHG-106 | Player characters in Character Create and the opening scenes | **CURRENT** (PR #124 merged, `536865b`) | Character Create and the opening scenes showed empty frames with temporary image codes | None |
| AUM2-CHG-107 | Every player character drawn at the same height | **CURRENT** (PR #125 merged, `9b68515`) | Some characters are drawn shorter inside their pictures, so they looked smaller than others in Character Create and the scenes | None |
| AUM2-CHG-108 | Preload all character pictures | **CURRENT** (PR #126 merged, `045a99a`) | Character pictures loaded only when needed, so the pictures in Character Create and the opening scenes appeared slowly | None |
| AUM2-CHG-109 | Survey bridge line moved into the bedroom scene; kitchen bridge page removed | **CURRENT** (PR #127 merged, `86e65f4`) | After the bedroom scene the game showed the tap-to-start box first and then a kitchen page with the bridge line and a button | None |
| AUM2-CHG-110 | Competitor count odds per location tier; card shows an estimate only | **CURRENT** (PR #128 merged, `b4bbdf1`) | Competitor count was a uniform draw: Low 1–3, Medium 2–5, High 4–7; card said "สุ่มได้ x–y ร้าน" | None |
| AUM2-CHG-111 | Market overview tab (area, live market share pie, yesterday's sales, reputation) on the Marketing screen | **CURRENT** (PR #129 merged, `daa21de`) | After picking an area the player could not see the real competitor count, market share or total reputation anywhere | None |
| AUM2-CHG-112 | Market overview layout, wording and colours: area heading, Segment mix, shop name, notes, sales table, reputation notebook | **CURRENT** (PR #130 merged, `734a064`) | Mixed tints, black numbers, no Segment mix, ร้านเรา instead of the shop name, competitor customer estimate, reputation cells | None |
| AUM2-CHG-113 | App Header: back button joined to the screen title (blue), cash in a teal pill with a money bag, status row as one cream card of five cells with icon label tags | **CURRENT** (PR #131 merged, `a681688`) | Plain title and gold cash text on the dark bar; five separate dark status tiles that were hard to read, with ฝนตกหนัก cut off on narrow screens | None |
| AUM2-CHG-114 | Header icons are pictures from Aum's icon set instead of emoji | **CURRENT** (PR #132 merged, `d66918a`) | Header icons were phone emoji (📅 🕐 weather 🪙 💪 💰) | None |
| AUM2-CHG-115 | Thai name of segment `homemaker` is พ่อบ้าน/แม่บ้าน (any gender) | **CURRENT** (PR #132 merged, `d66918a`) | The segment was named แม่บ้าน, which reads as women only | None |
| AUM2-CHG-116 | Location Selection: customer mix with Segment pictures on the tier page; category and tier pictures | **CURRENT** (PR #133 merged, `fe9ef4a`) | Location Selection showed no customer mix | None |
| AUM2-CHG-117 | Tier card: tier picture on a light card at the top left, the tier badge beside it | **CURRENT** (PR #134 merged, `5b0b71d`) | The tier picture was a small icon before the name | None |
| AUM2-CHG-118 | Bank credit spends credit points (1 per 10,000), repaid principal returns them, 30-day wait between loans | **CURRENT** (PR #135 merged, `ca43333`) | The limit was score × 10,000 minus what was owed and the score did not move when borrowing | None |
| AUM2-CHG-133 | ข้าวกะเพราหมู becomes ข้าวกะเพราหมูชิ้น (no ground pork); 80 modern employee full names | **CURRENT** (PR #151 merged, `ecc9bf0`) | ข้าวกะเพราหมู with ground pork / belly / tenderloin / shoulder; 32 first names | A separate ground-pork basil menu may come later |
| AUM2-CHG-134 | Many-branch storage: shop fields move into the branch, `otherBranches`, older saves become branch 1; approved multi-branch design recorded in file 03 | **CURRENT** (PR #152 merged, `c77dc02`) | Shop name, business, province, Market Area, installation points and theme on GameState; `branchAreaIds` list | Screens and rules of the approved design come in later change sets |
| AUM2-CHG-135 | สาขาทั้งหมด screen, opening a new branch (day 31, 100,000 THB), one เปิดร้าน for every ready branch, many-branch selling day and Daily Closing with per-branch results, the player working at one branch, job candidates per branch | **CURRENT** (PR #153 merged, `c3fcaa9`) | One branch; candidates, player traits and the day's spending counters career-wide | Relocation, closing, moving employees, waiting list, wage-request rule and events by scope come in later change sets |
| AUM2-CHG-136 | Moving an employee to another branch, the career's พนักงานรอจัดสาขา list (no wage, morale −2 a day, training goes on, quits at 0) and the wage-request rule for branches an employee manages | **CURRENT** (PR #154 merged, `92e5d02`) | Employees stayed at the branch that hired them; wage requests came only from the branch being looked at | Closing a branch (which fills the waiting list), relocation and events by scope come in later change sets |
| AUM2-CHG-137 | Moving a branch to another Market Area (deposit back and paid, closed that day, hours fitted) and closing a branch (deposit back, stock first then equipment into the bag, the rest sold or thrown away, staff to the waiting list); deposit lines in the Daily Summary | **CURRENT** (PR #155 merged, `81594ff`) | A branch stayed in its first Area for good and could not be closed | Events by scope and the new news card come in a later change set |
| AUM2-CHG-138 | Events at three levels: country, province (weather per province, flood, earthquake, tourism) and branch, each counted per branch; news card: ข่าวทั่วไป, ข่าวสารจังหวัด and เหตุการณ์ในร้าน of the player's branch in full, other branches in one สาขาอื่น drop-down; weather and event icons on branch cards; the selling day lists the branches when the player runs none | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Events happened to the whole career and touched the player's branch; one weather for every province; flood raised wholesale prices 25% for 5 days | Nothing known |
| AUM2-CHG-141 | Weather: 13 types (new: drizzle, thunderstorm, typhoon, hail, fog, dust; smog shown as ฝุ่นอันตราย), chances per month and per weather region (7 regions from the province dataset, Andaman coast split from the South), flood months and chance per region (Central most often), hot weather raises electricity 20%, heavy rain / storm / typhoon add 1 hour to the market trip; six new weather icons from Aum's sheet | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | 7 weather types with one table of three seasons for every province; flood only in Sep–Oct at 0.5% for every province; weather changed only customer demand | Nothing known; bad-weather odds calibrated so each region's yearly average stays near the old one (design file aum2-weather/weather-regions-v2.md) |
| AUM2-CHG-142 | Character level: EXP at Daily Closing (10 when the player's branch sold, 2 × √units of every branch, first-time goals, 200 per new branch at most one per closing), 100 × level EXP per level and 200 × level from Lv. 20, one skill point per level put into any skill, skill levels 7 / 8 / 9 / 10 need Lv. 10 / 15 / 20 / 25; character screen (Lv., EXP, net worth, nine skills) behind เพิ่มเติม with a dot while points wait; EXP card in the Daily Summary | **CURRENT** (PR #160 merged, `f7e474c`) | Skills were fixed after Character Creation; เพิ่มเติม was disabled; no net worth anywhere | Company phase steps 2–10 of the approved design come later |
| AUM2-CHG-143 | Company registration: conditions (Lv. 20, 5 branches, cash, nothing past due) on the character screen; registration screen (name, capital from 1,000,000 in 100,000 steps, head office seats from 10 in steps of 10, DBD fees, advisor, office deposit and desks); head office rent at month end; the player becomes CEO (no manager's post, no stamina); one-time move of FOOD / SER / END points; Game Over reads as the company's bankruptcy | **CURRENT** (PR #161 merged, `9aa489d`) | No company could be founded | Company money, CEO salary, dividends, company credit and loans (step 3); more seats and head office staff (step 5) |
| AUM2-CHG-144 | Company money apart from the owner's: capital becomes the company's cash, the rest the owner's; header shows the company's cash; guarantee debt paid from the owner's cash; CEO salary and monthly dividend set by the player and paid at month end; retained earnings; withdrawals (dividend up to retained earnings, owner loan beyond), paying back and adding capital (500 per 100,000); one credit score with credit, emergency money and restructuring on the company and a limit of score + capital; the owner's bad debt taken from salary and dividends; Finance screen บริษัท / ส่วนตัว tabs; personal cash on the character screen and the Daily Summary | **CURRENT** (PR #162 merged, `3c2148d`) | One pot of money after founding; the guarantee debt and bank loans shared one overdue count | Investors and the stock market; the company's value (step 5) |
| AUM2-CHG-145 | One recipe set after registration: units per menu per branch over the last 30 closings; at registration each menu takes the recipe, packaging and sell price of the branch that sold it most (first branch with the recipe when none sold it), toppings from the branch that sold most topping menus; afterwards a recipe, price or topping change at any branch reaches every branch of that business type; branches opened later start with the company's set; a strip on the menu and price screens names the branches using it | **CURRENT** (PR #163 merged, `bd957ca`) | Every branch set its own recipes, prices and toppings for good | Which menus each branch sells (branch policy, step 6); new menus from research (step 8) |
| AUM2-CHG-146 | Head office screen from the company card: 3 head office candidates a day (accounting only in this step, level 1–3), salary 15,000 at level 1 + 3,000 per level paid at month end (first month by days worked, owed salary carried), training +1 level in 3 days for 5,000, bonus 500 (morale +1), morale 50 start / +1 profitable day / −2 per day owed / quits at 0, let go anytime; 1 seat per person, 10 more seats for a 3-month deposit + 20,000 a seat with rent from next month; accounting covers 10 branches at level 1 + 5 per level, month-end fine 2,000 per branch over; company value = net assets + 90-day average daily profit × 365 × 5 (never below net assets on a loss, never below 0) at the start of each 1st of the month, shown with its date on the character screen and the Finance บริษัท tab; net worth uses the company value | **CURRENT** (PR #164 merged, `f7d5882`) | No head office staff; seats only at registration; net worth used the company's net assets | Other head office departments (steps 6–8); investors and the stock market |
| AUM2-CHG-147 | Branch policies after registration (menus sold, opening hours, staff count without the manager, highest wage HR agrees to, marketing; copy to branches of the same business type) on a นโยบายสาขา screen from the head office; HR and marketing candidates; each department covers 10 branches at level 1 + 5 per level in branch order; HR each morning hires the best candidates up to the policy, appoints the employee with most LEAD when the manager post is empty and answers wage requests by the highest wage; marketing each morning puts the policy into effect and hires a new influencer when one ends; branches beyond a department keep the old rules; the CEO's LEAD gives head office morale +1 a day per point and 5% cheaper head office training per point | **CURRENT** (PR #165 merged, `901b63a`) | No branch policies; every branch sold every menu with a recipe and price; only accounting candidates; LEAD did nothing for a CEO | Stock targets (step 7 with purchasing); the operations department (step 9 with the company report) |
| AUM2-CHG-148 | Stock targets in the branch policy (market purchase units, only what the branch's open menus and toppings use, 0 to start); purchasing department (10 branches at level 1 + 5 per level) buys each morning up to the targets at the day's price after PROC less 5%, from company cash into the shop's fridge / dry storage, as much as cash, storage and the market allow, with the shortfall on its card; logistics by the 7 dataset regions: a branch is delivered to when its region has a logistics person (player picks the region), a warehouse (30,000 a month after ADM, 3-month deposit after NEG, refunded on return; a condition only, holds no stock) and 1 truck per 50 branches (rent 1,500 a day or buy 600,000 over 5 years, fuel 400 a truck on delivery days, a driver at 12,000 a month each); head office purchasing card and a card per region with rent / return / buy / sell buttons; Daily Summary rows for truck rent, fuel, truck depreciation, warehouse rent and drivers | **CURRENT** (PR #166 merged, `ecb7967`) | The player bought every branch's stock at the market; head office candidates were accounting, HR and marketing only | Research department (step 8); the operations department and the company report (step 9) |
| AUM2-CHG-149 | Menu unlocks at every stage of the game: a menu with `unlockPriceThb` in data/products.json shows in the menu list with its price and cannot be given a recipe or price, or be sold, until paid for (none of the 24 menus has a price yet); without a company each branch pays for itself; research department (head office staff, 50 branches a person at any level, scaled by morale, nobody while training): when it supports every branch one payment unlocks the menu at every branch of its business type, later branches included; branches that already paid are not charged again; head office research card; Daily Summary unlock cost | **CURRENT** (PR #167 merged, `da397c3`) | Every menu was open from the start; no research department | The company report and EXP after founding (step 9) |
| AUM2-CHG-150 | Daily EXP after registration: 10 when any branch sold, plus 5 × the 4th root of the company's net profit when above 0 (replaces sales EXP); company goals once each (registered 500, every department staffed 300, 10/50/100/500 branches 300/1,000/2,000/5,000, a calendar month's company profit reaching 1M/10M 500/2,000 checked at the month's last closing); no 200 EXP per new branch after founding; company report from the head office (latest day and month-to-date sales, costs and profit, company value with its date, only branches with a problem, searchable) | **CURRENT** (PR #168 merged, `7ec0fd1`) | Sales EXP and new-branch EXP continued after founding; no company report | Speed and the 7-day skip (step 10) |
| AUM2-CHG-151 | Faster day calculation with identical results (hourly demand worked out once a day, calendar events once a year, the rest of the day copies the game once, traits once an hour, events indexed by place, branch lookups by a checked position map; 500 branches × 7 days 22 s → about 4 s); the 7-day button after registration on the branch list and the company report (morning, no wage request waiting, every branch ready to open; says which branch lacks what); every day is a normal day; stops the next morning on money owed, a wage request, a branch that cannot open, or game over; 7-day summary (totals, daily profit bars, top 3 branches, problem branches, events, EXP, level, unspent points, why it stopped with a button to fix it) | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Every day was played one by one; the day copied the whole game every hour | — (company phase design v4 complete) |
| AUM2-CHG-152 | Shop sizes 10 / 20 / 40 / 80 m² picked on the location page (rent × 0.8 / 1.2 / 1.8 / 2.4 on the Area's base rent); deposit 30 days of the shop's rent (was 10); Takeaway / Dine-in tag per business shown on the business cards, and only the tag's sizes offered (Takeaway = 10 m²; the three businesses so far are Takeaway); size buttons when a business has more than one size; size tag on each tier card; relocation picks a size the same way | **CURRENT** (PR #173 merged, `fb9ef2e`) | One shop size; rent = traffic ÷ tier divisor; deposit 10 × rent | — (step 1 of the shop size design; 20:9 shop picture, item scale and dine-in wait for Aum's pictures) |
| AUM2-CHG-153 | 20:9 shop scenes, one per shop size (10 / 20 / 40 / 80 m², 2400 × 1080 WebP, camera 52°) shared by every business and, for now, every theme; Shop Overview scene frame 20:9 with the rest of the card moved up and no equipment pictures until the new points; Decoration Mode shows the new scene full height with sideways pan; shop-name sign on the counter removed | **CURRENT** (PR #174 merged, `20be7c1`) | 18 scenes, one per business and theme, 1672 × 941 | — (step 2 of the shop size design; points, 52° equipment and removing the upgrade come in step 3) |
| AUM2-CHG-154 | The 18 old shop scenes (one per business and theme) deleted from assets and the preload list; the shop-name sign stays removed for good | **CURRENT** (PR #175 merged, `a6c379a`) | 18 unused scene files (about 3.9 MB) still in assets and preloaded | — |
| AUM2-CHG-155 | Shop Upgrade removed (button, sheet, fee line, locked points and locked employee slots); every installation point open from the start; employee slots by shop size 2 / 4 / 6 / 9 for 10 / 20 / 40 / 80 m²; level goals 'every installation point filled' and 'every employee slot filled' (100 EXP each) replace the two upgrade goals; theme switch 200 THB per m² | **CURRENT** (PR #176 merged, `3c6f0e2`) | Two upgrade levels (15,000 / 10,000 THB) opened points 3–5 and 8–11 and one employee slot each (1 to 3 slots); theme switch 2,000 THB flat | New points per shop size (10 m² = 8) wait for the 52° equipment pictures; dine-in selling waits for the first Dine-in business |
| AUM2-CHG-156 | Aum's 45-menu file: 90 new menus (pork 5, boxed meal 8, smoothie 17, coffee / Isan / Northern / made-to-order 15 each) and 188 ingredient options; four Dine-in businesses that pick 10 / 20 / 40 / 80 m²; data split into `data/businesses/`, `data/products/` and `data/ingredients/` with data-integrity tests; source file in `collab/source-data/menus-45/`; espresso E01–E05, mortar M01, toaster T01 (presence only), table TB01, dish set DS01 and dishwasher DW01 (needed to seat customers); every equipment model lasts 1.5 × longer; dine-in selling (table points 3 / 6 / 12, seats × 2 an hour, share by Segment and period, 1.5 × service time, one extra hour of waiting, 10% service charge, seating electricity, no packaging for dine-in) with take-away customers the same in every size; Isan / Northern sticky-rice add-on; crispy pork ready-made; mineral water; Daily Summary dine-in rows; table buttons in Decoration Mode; rice picker; market tab ดูทั้งหมด; Thai name in place of missing pictures; moving to a smaller shop (tables to the bag, player picks staff who stay) | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Three Takeaway businesses, 24 menus, one data file each for products and ingredients; depreciation at the listed rates; no dine-in | New installation points per shop size and table places on the scene wait for Aum's 52° pictures; menu, ingredient and machine pictures wait for Aum |
| AUM2-CHG-157 | Ingredient clean-up (Aum 2026-12-06): plain market names (ไส้หมู, กุ้งขาว / กุ้งลายเสือ / กุ้งแม่น้ำ / กุ้งมังกร, ปลาทู, ข้าวโพดหวาน, ใบย่านาง, ส้มจี๊ด) with recipe weights for the whole item; one sticky rice set for every shop (ข้าวเหนียว ★1, ดำ ★2, เขี้ยวงู ★2, อัญชัน ★3, ดำลืมผัว ★3; กข6 and ลืมผัวอินทรีย์ removed); one sticky rice add-on (75 g) in `data/order_add_ons.json`; shared milk / palm sugar / tomato sets; fruit instead of orange, lime and calamansi juice; one peanut | **CURRENT** (PR #178 merged, `ae1d00b`) | Prepared names (ปอกเปลือก, หมักเกลือ, คั้น, ต้มสุก, แกะเม็ด); sticky rice options differed by shop; two sticky rice add-ons (Isan 75 g, Northern 90 g) | Ingredient pictures wait for Aum |
| AUM2-CHG-158 | Sticky rice add-on price counts in the customer's price judgement: the gap is (P − R) + (add-on price at the chosen stars − the ★1 price), so rice above the 10-baht normal price acts like a dearer dish | **CURRENT** (PR #179 merged, `4d1e306`) | The add-on price did not affect demand, so 3★ rice always gave the most money | Nothing |
| AUM2-CHG-159 | Design guide and Excel template for new menus, ingredients, shops and businesses in `docs/menu-business-design/` (12 rules, field rules, calculations, 16 past mistakes, ChatGPT prompt; template with automatic checks), builder `tools/build-design-template.py` | **CURRENT** (PR #180 merged, `669b4bc`) | No written design procedure; designs arrived in free-form Excel and were compared by hand | Nothing (Aum answered both open questions on 2026-12-06; guide and template updated in CHG-160) |
| AUM2-CHG-160 | Premium ceiling per customer group: each group buys at full rate up to a multiple of the menu's plain price (cheapest option in every slot, same FOOD and machine bonus; 1.3 to 6 by group), then by one shared 10%-step table that never reaches 0; design guide and template: cost 30–60% for the plain version and at most 70% for the dearest, market price compared for the plain version only (30%), section on group ceilings, past mistake #17, "how many of 100 still buy the dearest version" column | **CURRENT** (PR #181 merged, `3d4288c`) | Customers compared only P with R, so the dearest options raised R and the price with the same customers (hot americano R 32 → 557, profit per cup 23 → 445) | Nothing |
| AUM2-CHG-161 | New Dine-in business คาเฟ่ของหวาน (`dessert_cafe`): the 8 bingsu move out of the smoothie shop unchanged; the cafe rents 20 / 40 / 80 m² only (new optional `shopSizesSqm` in a business file), has two ice-shaver points, toaster and cream-cheese foam mixer at the rear counter, sells by ที่, service 0.5 + 1.0 min, market numbers copied from the smoothie shop for now; the smoothie shop keeps 25 menus and no longer takes the ice shaver or toaster | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | The smoothie shop (takeaway only) sold 8 bingsu, which melt and do not suit takeaway | Market numbers of the cafe (temporary copy of the smoothie shop); pictures |
| AUM2-CHG-162 | Shop logos: the 8 in-game businesses get a logo per area tier (low / medium / high) from Aum's 12-06 set; shown on the location screen by tier (replacing the tier pictures) and small in the branch list, branch pick, Daily Summary branch rows and the shop header; the ribbon stays empty | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Location screen showed generic tier pictures; no shop logos | None |
| AUM2-CHG-163 | Food and ingredient pictures: 103 menu pictures and 187 ingredient pictures from Aum's 12-06 set (16 old menu pictures replaced, 11 spare pictures kept in `collab/assets-spare/`, not loaded) | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Most new menus and ingredients showed name labels | 8 menus still without pictures (Aum sends later) |
| AUM2-CHG-164 | Staff faces and names: shop staff take faces from 380 store pictures, head office staff from 177 office pictures (never mixed); names drawn from Aum's names CSV (first and last name of the same nationality, gender from the face, Western names only on NonAsian faces, full names unique); faces shown wherever staff appear; the 80 old names removed | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Staff had an empty picture frame and 80 fixed names | Share of Western / Thai names follows the picture and name counts (Claude's choice, open to change) |
| AUM2-CHG-165 | Picture sheets: staff faces and menu and ingredient pictures (887 single files, now in `art/`) are packed into 45 sheets in `assets/atlas/` by `tools/build_atlases.py`; the game cuts each picture out of its sheet, so screens look the same and the play link stays under its 512-file limit | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | One file per picture (1,225 files), too many for the play link | None |
| AUM2-CHG-166 | Shop scenes: Aum's ธีมต้นแบบ (theme 00) for 10 / 20 / 40 / 80 m² replaces the four shop scenes for every business; the old shop scenes are deleted (the 10 m² scene no longer has the upper kitchen counter) | **CURRENT** (PR #185 merged, `1fcd438`) | Earlier 20:9 scenes of CHG-153 | Install points per size still wait for the new equipment pictures |
| AUM2-CHG-167 | Shop scenes redrawn by Aum (lower kitchen counters, new kitchen arrangement) for 10 / 20 / 40 / 80 m²; same file names, the old pictures are replaced | **CURRENT** (PR #186 merged, `d179273`) | CHG-166 scenes with high kitchen counters | Install points per size (positions locked by Aum 2026-12-07, what each point accepts not decided yet), new equipment pictures, counter drawn over items behind it |
| AUM2-CHG-168 | Install points per shop size on the redrawn scenes (positions locked by Aum 2026-12-07): kitchen counters take the business's machines with no machine cap, support slots (20 / 40 / 80 m²: 1 / 2 / 2) and the 3 cash-counter points take the small items, stove points only where the business cooks on a stove, one fridge and one cabinet, dish set / dishwasher / tables on the scene; Aum's new equipment pictures (137, only the sides the points show) drawn at real size in the middle of each slot on Shop Overview and Decoration Mode; old equipment pictures deleted; tables TB02–TB21 (3,500–8,000 THB by look) replace TB01; the 24 small items show their name until they get pictures | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | The 11 old points of CHG-084 at their old places; no equipment on the Overview; one table TB01 listed as buttons | Pictures of the 24 small items; nicer table names |
| AUM2-CHG-169 | Play-test fixes round 12-07: every picture loads on the first screen (fonts, single files, then every sheet picture cut once); dialogs never grow past the phone screen and only their list scrolls; the menu picker starts below the header with cards as tall as the dish picture; the page stays still when the phone keyboard opens; recipe slots show Thai names (45 group names for ingredients with several choices, otherwise the ingredient table's name); recipe slot pictures fill the same width; market rows keep the stepper at the right, price and event tag on one line, and a step button (1 / 5 / 10); the market lists the shop's sticky rice; when sticky rice runs out customers still buy the food and only the missing rice portions are lost (counted on the Daily Summary); a menu card names the machine kind the shop still needs | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Pictures loaded in the background after the title; menu picker taller than the screen; raw ingredient ids in empty slots; slot pictures of different sizes; stepper moved with the price text; tags on a second line; + / − by 1 only; sticky rice missing from the market lists; an order with too little sticky rice was lost whole, so a shop with no rice sold nothing; menus without a machine were skipped silently | — |
| AUM2-CHG-170 | Pictures no longer wait for the network after the first screen: every single picture file is downloaded once while the game loads and kept in memory, and every screen shows the kept copy (src/ui/assetUrl.ts); the 155 player character pictures are saved again at WebP quality 75, same size (29 MB to 7.3 MB) | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | The play link tells the browser not to remember files, so a screen downloaded its single picture files again each time it opened and pictures appeared late; character pictures were saved almost lossless (29 MB of the 55 MB the game loads) | — |
| AUM2-CHG-175 | Bugfix round 12-08 (14 items A7, A2, A6, D1, D2, B3, B1, A1, A4, B5, A3, A5, B4, C1): game over checks every branch's cheapest menu; selling or seizing a fridge or cabinet keeps its stock (sale refused when the bag has no room, seizure discards only what does not fit as owner-branch waste); duty lists follow removed or replaced machines; HR refills machines emptied by quits, moves or the player becoming CEO and hires a manager when the staff target is 0; wage requests only when the player can answer; player cannot take the manager post when staff slots are full; event waste per branch; failed dishes cost their ingredients and get their own summary line; company add-on rice for new branches and in purchasing; company money-in rows in the day summary; event customer delta measured at the start of closing; ledger and event history keep 180 days in detail plus a save-failure warning | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Aum's audit file listed 14 confirmed bugs | — |
| AUM2-CHG-176 | Shop layout overhaul Phase 1: 40 cm angled floor grid across 12 / 24 / 48 / 80 m² (`15×5 / 15×10 / 20×15 / 25×20`, 12 m² remains takeaway-only); 6-seat tables TB02–TB21 (12 seated customers/hour at 2 turns/hour); paid counters (`2,500` THB 4×2 / `1,200` THB 2×1, capped at `2 / 3 / 5 / 8` per size, daily depreciation, book value and NEG sale); store-to-bag, free re-install from bag, and in-decoration sell with confirmation modal; theme change fee updated to 200 THB × new sqm (`2,400 / 4,800 / 9,600 / 16,000` THB); 24 small support/cash items temporarily hidden from decoration mode pending angled art | **CURRENT** (PR #197 merged, `17d858c`) | Static 20:9 painted 2D scene with fixed `+` points, 10 / 20 / 40 / 80 m² sizes, 4-seat tables, auto-swap on tap, no counter purchase/quota or in-decoration store/sell | Phase 2 mobile decoration UI redesign for iPhone 15; Phase 3 theme palettes/assets on angled canvas |
| AUM2-CHG-177 | Shop layout overhaul Phase 2 — Mobile Decoration Mode UI for iPhone 15: replaces browser `<select>` dropdowns with a game-styled bottom dock (category tabs with live quota badges, horizontal scrollable item cards showing picture/name/price/grid size/specs, pending placement preview + translucent equipment sprite + Rotate/Cancel/Confirm Buy bar to prevent accidental purchases, selected placed item inspector bar with Rotate/Store to Bag/Sell + in-game confirm modal, unified compact viewport overlay pills, and focused mode without `<BottomNav>`) | **CURRENT** (PR #198 merged, `a07438a`) | Temporary Phase 1 `<select>` dropdown toolbar without item specs or pre-purchase confirmation bar | Phase 3 angled-scene theme architecture and 4-size window polish (`AUM2-CHG-178`) |
| AUM2-CHG-178 | Shop layout overhaul Phase 3 — Retire 6 legacy themes for Original theme (`original`), extensible theme/asset-pack registry, live angled theme preview, and balanced windows/sunlight across all 4 shop sizes (`12 / 24 / 48 / 80` m²) | **CURRENT** (PR #199 merged, `67dd504`) | 6 legacy painted themes (`warm_thai`, `minimal_cafe`, `loft`, `retro`, `tropical`, `coastal`) with hardcoded 48 m² window coordinates and identical `shop_t00` 2D preview images | 14 upcoming themes and bundled per-theme decoration assets (owner in production) |
| AUM2-CHG-179 | Shop Overview full-width angled viewport fix and stable Decoration Mode camera: removes `aspect-ratio` + `max-height` width shrinkage in iPhone 15 Safari so the green viewport spans full card width with zero cream strip, and floats the bottom dock + zoom pill over a full-height viewport so switching modes or tabs never resizes the viewport or shifts the shop room | **CURRENT** (PR #200 merged, `e702705`) | `.ov-scene.ov-scene--angled` shrank horizontally on shorter Safari `svh`, leaving a cream gap on the right; Decoration Mode bottom dock changed viewport height across Mode A/B/C causing the room to jump vertically | Counter compact 2×2 size and 2×2 counter-item slots (`AUM2-CHG-180`) |
| AUM2-CHG-180 | Compact counter resized to 2×2 cells (`0.80 × 0.80` m, price kept at 1,200 THB) and fixed 2×2 countertop equipment slots: every countertop item occupies one 2×2 slot centered with its natural sprite proportion, so a compact 2×2 counter holds 1 item and a standard 4×2 counter holds 2 items (left/right) with automatic slot snapping | **CURRENT** (PR #201 merged, `e56fb00`) | Compact counter was 2×1 cells (`0.80 × 0.40` m) and countertop items used variable 1×1 to 2×2 footprints placed on any single grid cell (allowing up to 8 small items on a 4×2 counter) | 14 upcoming themes and bundled per-theme decoration assets (owner in production) |
| AUM2-CHG-181 | Company Phase 1: rename all 7 HQ departments from แผนก to ฝ่าย, enable hiring ฝ่ายปฏิบัติการ, update HQ salaries to 20,000 + 5,000/level, switch HQ training to 15-day on-the-job (2,000 THB/day billed at closing, pause on low cash, cancelable), add 7-day onboarding for org perks, and implement Lv.1–5 capacity and quality bonuses across all 7 departments | **CURRENT** (PR #202 merged, `4100c53`) | Departments used แผนก prefix, operations was not hireable, salaries were 15,000 + 3,000/level, training took 3 days off-duty at 5,000 upfront, and Lv.2–5 logistics/research/other departments had no quality scaling | Company Phase 2 (`AUM2-CHG-182`) |
| AUM2-CHG-182 | Company Phase 2: branch priority order (`branchOrder`), morning loop order (`HR → Marketing → Operations → Purchasing`), operations auto-replacement for expired equipment & counters, HR `waitingStaff` priority + station assignment, expired owned trucks stopping work/driver pay + retire button, daily accrued accounting fine, `salaryDueThb` in net assets, company add-on & recipe `stockTargets` sync, and candidate hiding + paid rerolls (branch 500 THB, HQ 3,000 general / 5,000 targeted, max 3/day) | **CURRENT** (PR #203 merged, `a64320c`) | Departments always sliced branches by creation order, operations had no morning auto-replacement, HR ignored `waitingStaff`, expired owned trucks kept delivering and billing driver salary, accounting fine was snapshot-only on month end, `companyNetAssetsThb` omitted `salaryDueThb`, hired candidates stayed visible, and no paid reroll existed | Company Phase 3 (`AUM2-CHG-183`) |
| AUM2-CHG-183 | Company Phase 3: HQ dismissal with accrued salary, 30-day notice pay, 7-tier statutory severance, unpaid-compensation morale penalty (−8) & 80% seeded Department of Labour Protection orders (`processLaborClaims`, fine ≥ 20,000 / 50%, −5 HQ morale, instant news & weekSkip stop), `salaryDueThb > 0` locks (HQ hire, owner withdrawal, month-end dividend), company-wide department policies (`Company.deptPolicies`: `cashReserveThb`, `hrMinSkillPoints`, `hrAutoTrainStaff`, `purchasingStockMode` manual/auto_20/auto_30, `marketingInfluencerOnlyProfitable`), and owner loan 50% registered-capital cap (`owner_loan_cap`) + 6%/yr month-end interest (paid from `ownerCashThb`, shortfall capitalized) | **CURRENT** (PR #204 merged, `d562447`) | `fireHqStaff` dismissed HQ staff free with no accrued pay/severance/labor claims; no company-wide department policies existed; `ownerLoanThb` had no cap and 0% interest; `salaryDueThb > 0` did not block hiring, withdrawals, or dividends | Company Phase 4 (`AUM2-CHG-184`: investors, board meetings, takeover) |
| AUM2-CHG-184 | Company Phase 4: 8 investor archetypes with non-stacking perks (`data/investors.json`), 15th-of-month share sale offers (3–5 offers, 5%–25%, 32 gender-matched pitches, dilution, dividend split, `not_sole_owner` lock), personal-cash share buyback formula (+25% / +40% / +10% + 15% VC − NEG, min 10%), Board of Directors (≥ 5% shares, max 10 seats, share-weighted `avgTrust`), quarterly board meetings (`BoardMeetingScreen`, 1st of Jan/Apr/Jul/Oct, 24-mission catalog, automatic trust deltas, 3 board events; `ipo_vote` hidden until Stage 3A), 15-day takeover countdown & buyback rescue, dedicated `'takeover'` `GameOverScreen`, and `weekSkip` stops (`investor_offer` / `board_meeting` / `takeover_warning`) | **CURRENT** (PR #205 merged, `3608be8`) | Companies remained 100% sole-owned with no external investors, share sales, buybacks, board meetings, or takeover Game Over | Shop Takeover & Brand Inheritance (`AUM2-CHG-186`) |
| AUM2-CHG-185 | Save size & cloud save fix: shorten `LEDGER_KEEP_DAYS` from 180 to 14 days, compact `daily_closing` ledger entries to the 8 fields still read after day close (keeping `state.lastReport` and `branch.recentUnits` intact), compress cloud saves ≥ 1 KB with gzip + base64 (`gz:` prefix with transparent backward-compatible decompression), flush pending cloud saves on `visibilitychange` / `pagehide`, surface cloud save failure warning in `App.tsx` (`save.cloudFailedText`) instead of failing silently, and record permanent save-size & 7,000-branch scaling rules in `AGENTS.md` §5 | **CURRENT** (PR #206 merged, `805f5fd`) | `daily_closing` entries duplicated full daily reports (~50 fields including `cogsItems`, `staff`, `deliveryProducts`) for 180 days (~202 KB by day 60, ~296.5 KB by day 90 on 3 branches) and `cloudSave.ts` swallowed `doc.set` errors silently so oversized saves reverted to ~February on reload | Long-term IndexedDB + multi-doc cloud chunking PR before scaling to 1,000–7,000 branches / mobile apps |
| AUM2-CHG-186 | Shop Takeover & Brand Inheritance for new branches: deterministic weekly shop takeover offers (70% chance/week, 3 packages: budget 25–45% / ready 50–75% / upgraded 60–85% book value, excluding 24 hidden `SUPPORT_FAMILIES` items, collision-free auto-placement on the 40 cm angled shop grid), takeover badge & detail modal on `LocationSelectScreen`, separate takeover & deposit breakdown + Brand Inheritance selector (defaulting to highest 7-day sales same-business branch, locked `Branch.brandLaunch` snapshot cleared after 14 days for save-size hygiene, `+1` rep per `20` signature units in last 7 days capped at `+10` for 14 days from first open selling day, works pre- and post-company registration) on `ShopNameScreen`, and reputation notebook display on `MarketOverview` | **CURRENT** (PR #207 merged, `13478a5`) | New branches always opened empty with 0 reputation and no option to take over used equipment/counters or inherit an existing brand | Long-term IndexedDB + cloud chunking (`AUM2-CHG-187`) |
| AUM2-CHG-187 | Long-term save architecture for 1,000–7,000 branches & mobile apps: add IndexedDB primary local storage (`src/state/localSaveDb.ts`, gzip-compressed ≥ 1 KB, 150 ms debounced sequential queue, `visibilitychange`/`pagehide` flush, failure listener) with `localStorage` kept as a ≤ 2 MB sync mirror (auto-cleared when oversized/full so IndexedDB takes over cleanly), merge `localStorage` + `IndexedDB` + cloud on startup via `newerSave` and clear all 3 on new game in `App.tsx`, upgrade `src/state/cloudSave.ts` to double-buffered multi-doc chunking (`CLOUD_CHUNK_SIZE = 200,000`, `career_s0_c<i>` / `career_s1_c<i>`, checksum verified, prior save remains 100% readable if a chunk write fails), and fix WHATWG `CompressionStream`/`DecompressionStream` backpressure deadlock for payloads > 64 KB via concurrent read/write | **CURRENT** (PR #208 merged, `905dfbd`) | Local saves were limited to `localStorage` (~5 MB cap), cloud saves lived in a single document, and `compressSaveText`/`decompressSaveText` could deadlock when compressed/decompressed bytes exceeded the 64 KB stream buffer | 12 m² dine-in takeaway conversion & no-seat unit reporting (`AUM2-CHG-188`) |
| AUM2-CHG-188 | 12 m² dine-in takeaway conversion (30%) & separate no-seat unit display: at 12 m² takeaway-only shops of dine-in businesses, 30% of dine-in-intent walk-in customers (`dineIn.takeawayConvertPct`) convert to takeaway and the remaining 70% leave without inflating `unfulfilledUnits`, `noSeatCustomers`, or `choseCustomers` (and no dine-in card is shown on Daily Summary); at 24–80 m² dine-in shops, `noSeatUnits` is tracked separately and displayed in `DaySummaryScreen` as `ไม่มีที่นั่ง X` distinct from `ทำไม่ทัน Y` | **CURRENT** (PR #209 merged, `85452dd`) | 100% of dine-in-intent customers at 12 m² shops left and inflated `unfulfilledUnits` / `ทำไม่ทัน`, and 24–80 m² no-seat units were lumped into `ทำไม่ทัน` on Daily Summary | Dedicated dessert cafe market profile (`AUM2-CHG-189`) |
| AUM2-CHG-189 | Dedicated dessert cafe (`dessert_cafe`) market numbers: replace temporary smoothie-copied `purchasePropensityPct`, `basketPct`, and `weatherDeltaHundredths` in `data/businesses/dessert_cafe.json` with Aum-approved dessert-cafe values (strongest in `university_student` 26%, `food_enthusiast` 24%, `tourist` 23%, `school_student` 22%, `wealthy_family` 22%, `middle_income_family` 20%, and `health_conscious` reduced from 26% to 7%; dine-in group/sharing baskets; indoor cold-dessert weather deltas +30% hot / +15% sunny / −25% cold / softer rain & dust penalties); keep bingsu `productPreference` unchanged | **CURRENT** (PR #210 merged, `01def67`) | `data/businesses/dessert_cafe.json` copied all 3 market tables from `smoothie.json` temporarily (e.g., `health_conscious` 26%, takeaway baskets, takeaway weather penalties) | Pre-company branch menu & selling price copy (`AUM2-CHG-190`) |
| AUM2-CHG-190 | Copy menus and selling prices from an existing same-business branch when opening a new branch before company registration: add `menuCopyCandidatesForBusiness` and `copyMenuFromBranchId` in `openNewBranch` (deep-copying unlocked `recipes`, `setPrices`, `activeToppings` for topping businesses, and `orderAddOnOptionId` for order-add-on businesses so the new branch can still edit or add menus independently; post-company branches continue to inherit the company central menu automatically without showing the manual copy card) plus the `เมนูและราคาขายของสาขาใหม่` card (`ใช้เมนูสาขาเดิม` / `จัดเมนูใหม่เอง`) on `ShopNameScreen` | **CURRENT** (PR #211 merged, `3cf5b26`) | Before company registration (branches 2–4), every newly opened branch started with empty `recipes` and `setPrices` even when opening the same business type or inheriting an existing brand | Stage 3A `mai` stock market Phase A (`AUM2-CHG-191`) |
| AUM2-CHG-191 | Stage 3A `mai` stock market Phase A: 7-criterion `mai` IPO eligibility (`data/stock_market.json`: 365 days, 30 branches across 3 regions, 30M capital & net assets, 4 profit quarters ≥ 10M with zero loss quarters tracked in `Company.quarterProfits` capped at 4, 100% accounting + 90-day clean debt/labor tracked via `lastLaborClaimDay`, board `ipo_vote` + out-of-cycle approval at `avgTrust >= 60`), unlock `ipo_vote` board event in `rollBoardEvent` / `resolveBoardMeeting` / `BoardMeetingScreen`, IPO filing (3–6 letter Ticker + 20–35% Free Float), 30-day roadshow with compliance cancellation (`mai_roadshow_cancelled`), First Trading Day listing as บมจ. (net IPO proceeds after 500k+2% fee, `public` retail shareholder slot sharing dividends, −1% bank loan discount, `mai_ipo_listed` news, `weekSkip` stop `'ipo_listed'`), daily share pricing within ±15% Ceiling/Floor with 90-day capped `priceHistory`, and `StockMarketScreen` accessible from `HeadOfficeScreen` | **CURRENT** (PR #212 merged, `26263d0`) | Companies remained private limited (`บริษัท ... จำกัด`) with `ipo_vote` hidden and no stock exchange listing, ticker, or share price board | Auto-linked ingredient-to-menu system (`AUM2-CHG-192`), DLC/entitlement foundation & Stage 3A `mai` Phase B |
| AUM2-CHG-192 | Systematic ingredient-to-menu auto-linking & `optionGroup` sub-groups: add optional `optionGroup` (`cut`/`ground` on `pork_meat` & `chicken_meat`, `boiled`/`sour` on `bamboo_shoot`) and `ingredientOptionsOf()` in `src/config/ingredients.ts`; remove all hardcoded `allowedOptions` from all 8 `data/products/*.json` (114 menus / 740 slots) and `data/order_add_ons.json` so `resolveRecipeSlotOptions()` in `src/config/products.ts` and `src/config/businesses.ts` auto-resolve options (1★ → 3★) from `parentIngredientId` / `optionGroups` with documented `excludeOptions` / `restrictOptions` + `restrictionReason`; auto-link missing 2★–3★ ingredients across older businesses (minced pork, kurobuta cut pork, organic chicken, duck/organic eggs, black pepper, turmeric, Geisha coffee, lobster, mineral water on coffee, 2★–3★ fruits on smoothie/bingsu); support multi-file product packs `data/products/<biz>.<pack>.json` for future DLCs; add gatekeeper integrity tests and permanent rules in `AGENTS.md` §5 and file 08 §28 | **CURRENT** (PR #213 merged, `3cb130b`) | Every menu slot in `data/products/*.json` and `data/order_add_ons.json` hardcoded `allowedOptions`, so newly added 2★–3★ ingredients from newer businesses never linked back to older menus (29 partial slot patterns) | Stage 3A `mai` Phase B (`AUM2-CHG-193`) and DLC & Feature Gate foundation (`AUM2-CHG-194`) |
| AUM2-CHG-193 | Stage 3A `mai` stock market Phase B & game-wide `DragSlider` standard: owner personal market buy/sell (180d Silent Period, ≥ 15% Free Float floor, 0.15% broker fee, takeover rescue on ≥ 50%), PO capital raise (0.01–100.00%, 1/yr cooldown, −10% discount, 2% fee), Corporate Bonds (3y 5.0% / 5y 5.5%, cap 50% net assets with liability accounted in `companyNetAssetsThb`, max 5 series, 1% early call fee, default −15% floor + `C` warning + −15 trust), quarterly SEC late-filing fine (200k THB), Caution (`C`) warning lifecycle & public-market Hostile Takeover, 4-tab listed `StockMarketScreen`, reusable press-and-hold `DragSlider` replacing all native range sliders (`StockMarketScreen`, `CompanyRegisterScreen`, `FinanceScreen`) and documented in `AGENTS.md` §2 | **CURRENT** (PR #215 merged, `59b0616`) | Listed companies had quote/chart view only (no post-IPO owner trading, PO, corporate bonds, SEC audit, `C` warning, or public hostile takeover); IPO float used 4 fixed buttons and 5 existing range inputs allowed accidental track-tap jumps | Future full-game UI navigation overhaul & paid DLC storefront when ordered by Aum |
| AUM2-CHG-194 | DLC & Feature Gate foundation (`AUM2-CHG-193` reserved for Stage 3A `mai` Phase B): add central pack registry (`data/dlcs.json`, `src/config/dlcs.ts`, `packs: []` with per-pack `visibility: 'hidden' | 'locked'`, Play Store / App Store `storeProductIds`, `features`, and `assetGroup`), optional `dlcId` on businesses/products (including file-level `<biz>.<pack>.json` inheritance & `unlockSource`)/equipment/themes/events, account-level entitlement storage separate from `GameState` (`src/state/entitlements.ts` with `EntitlementProvider` / `restoreEntitlements`), central gate engine (`src/engine/entitlements.ts` including `missingDlcsInSave` for cross-device save safety), dynamic `BUSINESS_IDS` in `ShopLogo.tsx`, gate hooks in `BusinessSelectScreen.tsx` & `MenuRecipeScreen.tsx`, integrity/unit tests, and permanent rules in `AGENTS.md` §5 — all 8 base businesses and 114 menus remain 100% free base game | **CURRENT** (PR #214 merged, `48d5527`) | No DLC pack registry, feature gate, or account-level entitlement store existed, and `ShopLogo.tsx` hardcoded the 8 business IDs | Future paid DLC storefront UI & mobile billing SDK integration when ordered by Aum |
| AUM2-CHG-195 | Remove Stamina system and cap branch operating hours at 10 hours/day (`MAX_OPEN_HOURS = 10`, selectable within location `allowedHours`, defaulting to the first 10 hours of the area); repurpose `END` trait to `+5%` hourly production capacity per point at the branch where the player works; repurpose desk fans (`RC10`–`RC12`) from `stamina_per_hour` to `morale_per_day` (`+1 / +2 / +3` employee morale on working days); remove stamina cell from `GameHeader` (4 status cells always) and stamina bar from `SellingDayScreen` | **CURRENT** (PR #216 merged, `ee07660`) | Player had 0–100 Stamina (−10/open hour, capacity penalties below 30, early shop close at 0, morale −1); branches had no 10-hour daily cap; `END` lowered stamina drain 5%/pt; desk fans `RC10`–`RC12` lowered stamina drain 1/2/3 per hour | None |
| AUM2-CHG-196 | Decoration Mode drag-only furniture & equipment placement (`AngledShopScene.tsx`, `shop-scene.css`, `src/content/equipment.ts`): remove tap-to-jump placement for both pending preview items and selected placed items; require pressing and holding an item (sprite or padded footprint) with finger or mouse to drag it; tapping empty floor while an item is selected clears selection instead of teleporting the item | **CURRENT** (PR #217 merged, `355312d`) | Tapping anywhere on the floor while placing a pending item or while a placed item was selected teleported/jumped the item immediately to the tapped spot | None |
| AUM2-CHG-197 | Raise maximum daily branch opening hours from 10 to 12 (`data/economy.json` → `clock.maxOpenHours = 12`, `MAX_OPEN_HOURS = 12`); new/relocated branches default to the first 12 hours of the location's `allowedHours` (e.g., `07:00–19:00`) and both `ShopOverviewScreen` and `BranchPolicyScreen` enforce `close - open <= 12` | **CURRENT** (PR #218 merged, `a320000`) | Branches were capped at 10 hours/day (`clock.maxOpenHours = 10`) | None |
| AUM2-CHG-198 | Actionable Customer Segment details & analytics: add `src/engine/segmentAnalysis.ts` (`segmentProfile`, `areaCustomerAnalysis`, `scheduleCoveragePct`), tap-to-inspect `SegmentDetailModal` (business interest %, 24h peak-hour chart, spending ceiling multiplier `1.3×–6.0×`, price sensitivity `E`, average basket size, dine-in intent for dine-in businesses, `+10%` delivery family badge, and DLC-gated favorite menus), weighted area customer & hourly analysis card with current 12h open-schedule coverage vs optimal 12h window on `MarketOverview` & compact summary on `LocationSelectScreen`, icons + tap-to-inspect on `SegmentMix` in both screens, and yesterday's per-segment sales (`segmentSales` on `DayReport` / `BranchDayResult` only, stripped from `ledger` and never stored on `Branch`) with collapsible breakdown in `MarketOverview` | **CURRENT** (PR #219 merged, `9ecd37e`) | Customer segments only showed names and foot-traffic share % (`SegmentMix`), with no segment detail inspection, no hourly/business-weighted area analysis, and no yesterday per-segment sales breakdown | None |
| AUM2-CHG-199 | Game-wide image & asset interaction guard (`src/ui/styles/shared/base.css`, `src/ui/lockPageScroll.ts`, `src/main.tsx`): disable iOS/Android long-press image callouts and Live Text cutout (`-webkit-touch-callout: none`, `user-select: none`, `-webkit-user-drag: none`, `img { pointer-events: none }`) and block `contextmenu`, `dragstart`, and `selectstart` via `protectGameAssets()` while keeping `input`, `textarea`, and `[contenteditable="true"]` editable/selectable and preserving Decoration Mode drag-and-drop | **CURRENT** (PR #220 merged, `248d41f`) | Pressing and holding an image on iOS Safari popped up the native Save/Share/Cutout sheet, and right-clicking or dragging images on desktop allowed saving game artwork directly | None |
| AUM2-CHG-200 | Fix multi-branch yesterday sales scoping in `MarketOverview` (`src/engine/segmentAnalysis.ts` → `branchYesterdaySales`, `src/ui/screens/MarketOverview.tsx`), move inline Thai spending-multiplier label `"เท่า"` into `src/content/marketing.ts` (`areaAnalysis.spendingValue`), add multi-branch unit tests in `tests/engine/marketOverview.test.ts`, and sync project status docs (`AGENTS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`) | **CURRENT** (PR #221 merged, `e1c6536`) | On multi-branch careers, the 4-column yesterday sales table (`อุปสงค์ตลาด`, `อุปสงค์ร้าน`, `ขายได้`, `ขายไม่ทัน`) in `MarketOverview` read all-branch totals from `state.lastReport` while the collapsible segment breakdown below read only the active branch (`branchReport.segmentSales`), and closed or brand-new branches showed other branches' totals; `"เท่า"` was hardcoded in JSX and `AGENTS.md` / changelog header / handover log were behind `AUM2-CHG-199` | None |
| AUM2-CHG-201 | Synchronize active project documentation and handoff with `main` (`AUM2-CHG-200`): update `AGENTS.md` §3 & §7 (`2026-12-10` pending list: 24 small items hidden pending angled art, ฝ่ายสำนักงานใหญ่, 14 upcoming themes, R&D menu research & DLC storefront), rewrite `docs/AUM2_NEXT_CHAT_HANDOFF.md` from `AUM2-CHG-129` to current reality (`AUM2-CHG-200`, 8 businesses / 114 menus / 224 ingredient options / 74 files 743 tests, no stamina, 12h max open hours, 40 cm angled grid, 7 HQ departments, `mai` stock market, IndexedDB/chunked cloud save, DLC gate, asset save guard), and reconcile `AUM2-CHG-200` to `CURRENT` / `MERGED` (`e1c6536`, PR #221) in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md` | **CURRENT** (PR #222 merged, `451d5ae`) | `AGENTS.md` §7 still reflected `2026-12-07` wording (24 small items shown as labels, แผนกสำนักงานใหญ่), `docs/AUM2_NEXT_CHAT_HANDOFF.md` stopped at `AUM2-CHG-129` with obsolete stamina/Shop Upgrade/24-menu rules, and `AUM2-CHG-200` remained marked `OPEN` / `MERGE-GATED` after PR #221 merged | None |
| AUM2-CHG-202 | Record permanent code-file size and JS bundle code-splitting guidelines in `AGENTS.md` §5 (incrementally split only the part being edited when touching files over 1,000 lines instead of big-bang refactors; defer Vite JS code splitting until pre-release/app packaging and cap at 4–5 main chunks to respect the 512-file play-link limit) and reconcile `AUM2-CHG-201` to `CURRENT` / `MERGED` (`451d5ae`, PR #222) in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md` | **CURRENT** (PR #223 merged, `2efbc83`) | `AGENTS.md` §5 had no written rule on handling 1,000+ line source files or when/how to apply Vite JS bundle code splitting, and `AUM2-CHG-201` remained marked `OPEN` / `MERGE-GATED` after PR #222 merged | None |
| AUM2-CHG-203 | Two-Tier Reputation System (`1.0 ★ – 5.0 ★`, Branch + Brand Reputation): add `src/engine/reputation.ts` (`100..500` score, `250 = 2.5 ★` neutral default, `-30%..+50%` demand modifier separate from decor/Influencer/Brand Investor/14-day Brand Launch bonuses, `70/30` Branch/Brand mix when `>= 2` branches share `brandKey`, daily gains/losses capped at `+8`/`-20` with half gain at `>= 400`, HQ Operations Lv.1–5 `-5%..-25%` penalty shield, 7-day volume-weighted brand convergence capped at `±3/day`, `closedByStamina` omitted per `AUM2-CHG-195`), optional `Branch.reputationScore` / `Branch.brandKey` / `GameState.brandReputations` / `DayReport.reputation` (stripped from `ledger`), `openNewBranch` brandKey inheritance, `relocateBranch` halfway pull toward `250`, `brand_avg_reputation` board mission updated to `>= 3.8 ★` or `+0.3 ★`, two-tier star card in `MarketOverview`, daily star delta in `DaySummaryScreen`, compact `★ X.X` badges in `BranchListScreen` & `ShopOverviewScreen`, and `tests/engine/reputation.test.ts` | **CURRENT** (PR #224 merged, `f534166`) | Reputation was solely additive temporary/decor bonuses starting at 0 with no persistent branch or brand star rating, no daily service feedback, and an unreachable `brand_avg_reputation` target (`>= 75`) | Ready for Stage 4 `Sub-Brand`, `Rival Chains`, and `M&A` when ordered by Aum |
| AUM2-CHG-204 | Fix multi-branch `DaySummaryScreen` per-branch view leaking omitted optional fields & company-wide costs (`resolveBranchReportView` in `src/engine/companyReport.ts` stops dine-in / service charge / no-seat / add-on / segmentSales / reputation and HQ/logistics costs from leaking from `report` onto a takeaway branch like `หมูม้าลา สาขา 2`, preventing negative takeaway sales), and collapse the 4 detail cards (`ยอดขายรายเมนู`, `นั่งกินและซื้อกลับ`, `เดลิเวอรี`, `ต้นทุนและค่าใช้จ่าย`) by default in the combined multi-branch (`รวมทุกสาขา`) view while keeping them expandable and auto-expanded when inspecting a single branch | **CURRENT** (PR #225 merged, `e98f26f`) | `{ ...report, ...picked }` kept omitted optional fields (such as another branch's dine-in sales, service charge, and reputation, causing takeaway branches to show negative takeaway revenue) and company-wide HQ/logistics cost rows when viewing a single branch; all 4 detail cards opened expanded by default in the multi-branch combined summary | None |
| AUM2-CHG-205 | Rebalance daily branch reputation calculation in `src/engine/reputation.ts` (`computeBranchDailyRepDelta`) against the game's real natural error floor (`5% + 5%` base, `~4.94%` even at max skill `10`) and low-tier peak traffic (`~5,900/day`): fulfillment gain tiers `>= 85%` (`+4`), `>= 75%` (`+2`), `>= 65%` with zero stockouts (`+1`); `failedLoss` only above `6%` baseline (`max(0, failedRate - 0.06) × 28`); `capMissLoss` only above `15%` peak-hour tolerance with `10` multiplier (`max(0, capMissRate - 0.15) × 10`); preserve `stockOutRate × 24`; raise overpriced penalty (`avgPriceRatio > 1.35`) from `-1` to `-3` to prevent price-gouging star farming; update `tests/engine/reputation.test.ts`, `docs/02_BUSINESS_MARKET_AND_WORLD.md`, `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md` | **CURRENT** (PR #226 merged, `b3eac64`) | `AUM2-CHG-203` daily formula (`>= 95%`/`>= 90%` gain tiers, zero tolerance on `failedRate × 28` and `capMissRate × 14`, `-1` overpriced) caused well-stocked fair-priced shops across Low/Med tiers to drop stars continuously toward `1.0 ★` | Pending live playtest feedback |
| AUM2-CHG-206 | Fix mobile software keyboard covering `<input>` fields while keeping the header and outer page pinned: (1) move primary name inputs to the top of key form screens (`ShopNameScreen.tsx` places Shop Name / Brand Name & suffix preview above the area summary card; `CharacterCreateScreen.tsx` places the player name field directly under the gender buttons above the character stage) and (2) add dynamic `--kb-inset` bottom padding across internal scroll containers (`base.css`, `cards.css`, `form.css`, `full-screen.css`, `menu.css`) paired with `computeKeyboardInsetPx()` and inner-container reveal in `keepPageStill()` (`src/ui/lockPageScroll.ts`) so long multi-input screens (`SellPriceScreen`, `PhoneOrderSheet`, `StockMarketScreen`, `DaySummaryScreen`) scroll the active input above the keyboard without moving the page or header | **CURRENT** (PR #227 merged, `525f28e`) | `ShopNameScreen` placed the Shop Name input beneath the area/rent summary card and `CharacterCreateScreen` placed the player Name input below the full-body character stage, so the iOS software keyboard covered the text box while `keepPageStill()` pinned the page; inner scroll containers had no dynamic keyboard inset room | None |
| AUM2-CHG-207 | Adjust base kitchen/service rates in `data/economy.json` (`preparationWaste`: `5% -> 10%`, `foodExecutionError`: `5% -> 2.5%`, `serviceError`: `5% -> 2.5%`, combined `<= 5%`), rename failed-order UI wording to `"หลุดมาตรฐานขายไม่ได้"` (`src/content/day.ts`) and `"อาหารหลุดมาตรฐานขายไม่ได้"` (`src/content/marketing.ts`), align `failedRate` tolerance in `src/engine/reputation.ts` (`6% -> 3%`), and update tests (`upgrade.test.ts`, `storage.test.ts`, `firstSliceLoop.test.ts`, `reputation.test.ts`, `failedDishes.test.ts`, `branchPolicy.test.ts`, `market.test.ts`) and specs (`01`, `02`, `06`, Changelog, `AGENTS.md`, `collab/antigravity-log.md`) | **CURRENT** (PR #228 merged, `15c2578`) | `preparationWaste = 5%`, `foodExecutionError = 5%`, and `serviceError = 5%` caused ~10% unsellable dishes displayed as `"ทำพลาดหรือเสิร์ฟผิด"` (e.g. 42 failed sets/day), feeling unrealistic and eating ~35–40% of early-game net profit | None |
| AUM2-CHG-208 | Voluntary bank debt prepayment (`src/engine/debtPrepay.ts`, `src/engine/index.ts`, `src/engine/day.ts`, `src/content/finance.ts`, `src/ui/components/PrepayDebtCard.tsx`, `src/ui/screens/FinanceScreen.tsx`, `src/ui/styles/screens/finance.css`, `tests/engine/debtPrepay.test.ts`, `docs/03_SIMULATION_AND_FINANCE.md`): immediate, fee-free (`0%`) prepayment for all 4 bank debt types (guarantee debt, bank credit, emergency money, company restructured debt) respecting company vs owner pockets, clearing past-due obligations first (`pastDueInterest` → `lateFee` → `pastDuePrincipal` → principal, resetting `overdueDays = 0` when fully cleared), returning credit points immediately via `releaseCreditPoints`, preserving daily scheduled payment while shortening payoff & lowering daily interest, recording `debt_prepaid` ledger entries with zero new `GameState` fields, and reconciling Daily Closing cash flow (`AUM2-CHG-207` reserved for parallel open PR #228) | **CURRENT** (PR #229 merged, `1af9ee8`) | Players could not voluntarily prepay any bank debt (only automatic end-of-day deduction existed; CHG-016 item 2 remained unresolved) | None |
| AUM2-CHG-209 | Sub-Brands, National Rival Chains (77 provinces / ~7,000 Market Area slots), M&A & Managed Units (`data/rivals.json`, `src/config/rivals.ts`, `src/state/rivalsMa.ts`, `src/engine/rivals.ts`, `src/engine/ma.ts`, `src/engine/company.ts`, `src/engine/day.ts`, `src/content/rivalsMa.ts`, `src/ui/screens/RivalsMaScreen.tsx`, `src/ui/styles/screens/rivals-ma.css`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/DaySummaryScreen.tsx`, `src/ui/App.tsx`, `tests/engine/rivalsMa.test.ts`, `tests/state/save.test.ts`): multi-brand company portfolio (`SubBrand` owned/acquired), deterministic 25–35 national rival chains across 4 tiers (`provincial`, `regional`, `national`, `giant`) bounded by real province Market Area slots with monthly strong/stable/distressed evolution & defunct closure, local competitor pressure (`+1`/`+2`) and post-M&A relief (`-1`), M&A pricing (`0.70–0.90×` / `1.10–1.40×` / `1.50–2.00×`, `NEG` `-2%/pt` max `-20%`, rebrand `50,000 THB/branch`), mandatory share-weighted Board voting (`> 50%`, `-5 trust` on dissenting members), lightweight `Sub-Brand × Province` `Managed Units` (30-day `70%` integration, `1:3` HQ Operations & Accounting quota, understaffed profit & brand-star penalty, rationalization, excluded from IPO branch-count thresholds while included in revenue/profit/net assets/valuation) | **CURRENT** (PR #230 merged, `6163ef8`) | Companies held a single implicit brand with numeric area competitors only (`competitorCount`), no national rival chains, no M&A acquisitions or share-weighted deal voting, and no lightweight Managed Units | None |
| AUM2-CHG-210 | Stage 3B `SET` Main-Board Uplift (`mai` → `SET`), Company-Funded Share Buyback & 100% Exit Victory (`data/stock_market.json`, `src/config/stockMarket.ts`, `src/state/exitVictory.ts`, `src/state/gameState.ts`, `src/engine/setAndExit.ts`, `src/engine/stockMarket.ts`, `src/content/setExit.ts`, `src/content/company.ts`, `src/ui/components/SetUpliftCard.tsx`, `src/ui/components/CompanyBuybackCard.tsx`, `src/ui/components/ExitSaleCard.tsx`, `src/ui/screens/ExitVictoryScreen.tsx`, `src/ui/screens/StockMarketScreen.tsx`, `src/ui/App.tsx`, `tests/engine/setAndExit.test.ts`): preserves all existing Stage 3A `mai` rules intact while adding 7-criterion `SET` uplift (`mai >= 90d` & caution-free, `>= 100` owned branches excluding `Managed Units` across `>= 5` regions, `>= 300M` capital, `>= 500M` net assets, `>= 100M` 4-quarter profit, `>= 1B` valuation, share-weighted Board vote `> 50%` with `-5 trust` dissent penalty), optional Secondary Offering via `DragSlider` (capped at `50%` total public float, `2%` fee), `SET` perks (`-2.0%` bank loan discount & `10–18x` P/E band, base `12x`), company-cash share buyback retiring shares with `>= 15%` Free Float floor & caution-warning block, and 100% Company Sale (`Exit Victory`: `2.0–2.5×` private / `2.5–3.0×` mai / `3.0–3.5×` SET, `NEG +5%/pt`, company debt settled before owner-share payout, Board vote `> 50%`, Hall of Fame persistence & lossless revert-to-continue) | **CURRENT** (PR #231 merged, `aeee7b5`) | Companies could only list on Stage 3A `mai` with no `SET` main-board uplift, could only buy shares personally (no company-funded share buyback retiring float), and had no 100% Company Sale (`Exit Victory`) or Hall of Fame ending | None |
| AUM2-CHG-211 | Lock iOS Home Screen / Safari pinch & gesture zoom (`index.html`, `src/main.tsx`, `src/ui/lockPageScroll.ts`, `src/ui/styles/shared/base.css`, `src/ui/styles/screens/character-create.css`, `tests/ui/zoomLock.test.ts`): lock `viewport` scale (`minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`) + iOS standalone Web App meta tags (`apple-mobile-web-app-capable`, `black-translucent`), add `lockPageZoom()` blocking Safari `gesturestart`/`gesturechange`/`gestureend`, multi-touch pinch (`touches.length > 1`), and `ctrl+wheel` across the game while preserving Decoration Mode's in-canvas PointerEvent pinch (`.angled-shop--edit .angled-shop__viewport`), and restrict compositor `touch-action` (`manipulation` on `html, body, #root`, `pan-y` on `.scroll-frame`, `pan-x` on `.cc-track`) | **CURRENT** (PR #232 merged, `ee8edae`) | Opening the web build via iPhone "Add to Home Screen" allowed Safari pinch/gesture zoom to scale the page up (zoomed into a character) or shrink the frame into the top-left corner because `index.html` omitted `maximum-scale=1, user-scalable=no` and `lockPageScroll.ts` let multi-touch gestures pass through unblocked | None |
| AUM2-CHG-212 | Monthly, Quarterly & Yearly Financial Performance Reports from Day 1 (`src/state/periodReports.ts`, `src/state/gameState.ts`, `src/engine/periodReports.ts`, `src/engine/day.ts`, `src/content/periodReports.ts`, `src/ui/screens/PeriodReportScreen.tsx`, `src/ui/styles/screens/period-report.css`, `src/ui/screens/FinanceScreen.tsx`, `src/ui/screens/CompanyReportScreen.tsx`, `src/ui/screens/DaySummaryScreen.tsx`, `src/ui/App.tsx`, `tests/engine/periodReports.test.ts`): career-level periodic summaries tracked from Day 1 both pre- and post-company (bounded rolling windows of `24 months` / `12 quarters` / `20 years`, `< 20 KB` serialized over 25 years, zero COGS/waste double-counting, automatic month/quarter/year-end sealing in `finishDay`), 3-tab `PeriodReportScreen` with period selector, KPI cards & `%` comparison vs prior period, interactive comparison bar chart, and revenue/cost/debt/cash/branch breakdown; accessible from `FinanceScreen` (Day 1), `CompanyReportScreen`, and month/quarter/year-end closing card in `DaySummaryScreen` | **CURRENT** (PR #233 merged, `c55e67f`) | Before company incorporation players had no monthly/quarterly/yearly report at all (daily ledger trimmed after 14 days into all-time totals only), and `CompanyReportScreen` showed only the latest day and current month with no historical periods, quarterly breakdown, or yearly summary | None |
| AUM2-CHG-213 | Player-selectable add-ons & active toppings in Phone Orders and 50%–70% sticky rice order rate (`data/order_add_ons.json`, `src/config/businesses.ts`, `src/state/gameState.ts`, `src/engine/phoneOrder.ts`, `src/engine/day.ts`, `src/engine/logistics.ts`, `src/content/phoneOrder.ts`, `src/ui/components/PhoneOrderSheet.tsx`, `src/ui/styles/screens/phone-order.css`, `tests/engine/phoneOrder.test.ts`, `tests/engine/dineIn.test.ts`, `docs/02_BUSINESS_MARKET_AND_WORLD.md`): add `"ของเสริมและท็อปปิ้ง"` section in `PhoneOrderSheet` letting players freely set quantities (`0..999`) for enabled usable toppings (`30 g/unit`, excluding toppings missing required equipment) and business order add-ons (sticky rice `75 g/unit` at the shop's chosen star grade), removing hidden 1:1 sticky rice auto-inclusion per dish, supporting add-on-only orders and optional `ScheduledPhoneOrder.addOns` (omitted when empty for 7,000-branch save-size hygiene); change sticky rice customer demand from 100% of orders to **50%–70%** per segment (`70%` families/homemaker/blue-collar, `60%` white-collar/university/food-enthusiast/senior, `50%` school-student/health-conscious/tourist; `60%` default) using deterministic seeded RNG in `src/engine/day.ts` and scale HQ auto-purchasing estimate in `src/engine/logistics.ts` to `60%` | **CURRENT** (PR #234 merged, `b2d7bca`) | Phone Orders did not let players order smoothie/bingsu toppings at all, silently auto-added sticky rice 1:1 per dish on Isan/Northern shops with no quantity control, and 100% of Isan/Northern orders demanded sticky rice | None |
| AUM2-CHG-214 | Store standard score (QC 0–100) and one head office quota for every kind of branch (`data/qc.json`, `src/config/qc.ts`, `src/engine/qc.ts`, `src/engine/ma.ts`, `src/engine/day.ts`, `ManagedUnitGroup.qcScore`, `GameState.ownQcDays`, `ManagedUnitsDaySummary.avgQcScore`, `RivalsMaScreen`, `DaySummaryScreen`): Managed Units start at QC 80, gain +1/day when operations and accounting cover the whole quota, lose 3 × the missing share otherwise; revenue × QC/100 replaces the old `0.5 + 0.5 × coverage` profit cut; brand stars drop only for groups below QC 70 (2/day) or 50 (4/day), weighted by branch share; own-branch QC = 100 − 2 × cooked-or-served-wrong % over the last 7 open days per brand; quota ratios own 1:1, Managed Units 1:3 (franchise 1:5, overseas 1:3 / 1:5 / 1:8 stored for later work) | **CURRENT** (PR #235 merged, `329c4e6`) | Managed Units lost profit instantly (`0.5 + 0.5 × coverage`) and brand stars 1–3/day whenever head office was short; no store standard score existed | Thai franchise, certifications, holding company, overseas markets and multi-outcome incidents follow in later PRs (proposal v1, Aum 2026-12-12) |
| AUM2-CHG-215 | Thai franchise (`data/franchise.json`, `src/config/franchise.ts`, `src/state/franchise.ts`, `src/engine/franchise.ts`, `Company.franchise`, `DayReport.franchise`, `FranchiseBrandSection`, `RivalsMaScreen`, `DaySummaryScreen`): a brand with 3.5 stars or more, 10 own branches or more and operations level 2 or more can open to franchise buyers; at each month end buyers open 1–5 branches (by brand stars and QC, capped by the player 0–5), spread over provinces weighted by Market Areas; 150,000 THB entry fee per new branch and a 5% daily royalty on franchise sales (one franchise branch = 70% of the brand's own-branch average daily sales over the last 14 open days × weather/event factor × QC/100; 5,000 THB fallback before any own sales; stars not multiplied again); stored as brand × province groups starting at QC 90, head office quota 1:5, same QC and brand-star drag rule as Managed Units; the player can cancel a province group's contracts at no cost; franchise branches do not take customers from own branches and do not count toward stock-market branch rules | **CURRENT** (PR #236 merged, `188d2bd`) | No franchise system existed | Certifications, holding company, overseas markets and multi-outcome incidents follow in later PRs |
| AUM2-CHG-216 | Food and business certifications (`data/certifications.json`, `src/engine/certifications.ts`, `src/engine/halal.ts`, `Company.certifications`, `DayReport.certNotices`, `CertificationsScreen`): head office screen "มาตรฐานและใบรับรอง" with Halal (per brand, 150,000 THB, 20-day audit, renew 50,000), GMP (400,000, 30 days, renew 120,000, operations level 2), ISO 9001 (600,000, 30 days, renew 180,000, operations + accounting level 3) and Green ESG (300,000, 15 days, renew 200,000); pass criteria measured over the audit window (halal: no pork menu open + brand stars ≥ 3; GMP: own-branch QC ≥ 85; ISO: head office covers 100% every day + managed/franchise QC ≥ 80; ESG: tier 3–4 packaging ≥ 80% of pieces + waste ≤ 15% of COGS); criteria met still fail 10%; a fail needs a new fee and a 15-day audit; valid 360 days, renew in the last 30 days, expired = suspended until renewed; criteria broken 30 days in a row = probation, 60 = suspended + new audit; effects: halal +5% customers in the South and community/tourism areas and pork menus locked, GMP preparation waste −30%, ISO stored QC +1/day and −25% loss, ESG +5 trust (brand and VC investors), fair share price +5%, exit quality +0.05 | **CURRENT** (PR #237 merged, `0822536`) | No certifications existed | Holding company, overseas markets and multi-outcome incidents follow in later PRs |
| AUM2-CHG-217 | All Branches layout: gross business assets in the header, counts on one line, search and a filter panel, three full cards on iPhone 15 with ten branches, a compact action row, and the wage rule under the manager in the staff tab | **CURRENT** (PR #238 merged, `656d2c7`) | Debt in the header, three count tiles, permanent filter and wage controls, and a crowded footer | The เพิ่มเติม drawer is a separate task |
| AUM2-CHG-218 | Net worth in the status row (`netWorthBreakdown`, `netWorthThb`, `GameHeader`, `NetWorthCard`): the fourth status cell on every screen shows the player's net worth instead of debt (and instead of CHG-217's gross assets on All Branches), red with a minus sign when negative; tapping it opens a card listing what the player has, what the player owes and the total; after registration the company part is the player's share of the company's net assets today instead of the monthly valuation | **CURRENT** (PR #239 merged, `6e1944b`) | Debt in the status row; gross business assets on All Branches; net worth after registration moved only on the 1st of each month | Debt figures stay on Finance, Debt Prepayment and Game Over; the holding company follows |
| AUM2-CHG-219 | Holding company (`data/holding.json`, `Company.holding`, `src/engine/holding.ts`, `HoldingScreen`): with the company on the SET main board and at least 2 brands the player can restructure for 2% of the company value (at least 5,000,000 THB) over 30 days, then the quarterly board votes (share-weighted vote like a SET uplift; no board members = passes); once active, ingredient purchasing costs 1% less per brand beyond the first (at most 5%), the company pays 300,000 THB plus 50,000 THB per brand every month end, and the holding screen lists each brand as a subsidiary with its branch counts and yesterday's sales and profit; if the board votes no or a condition is lost before the vote the fee is refunded in full | **CURRENT** (PR #240 merged, `c7384da`) | No holding company | Overseas markets and multi-outcome incidents follow in later PRs; subsidiary cash and own stock listing stay out of scope |
| AUM2-CHG-220 | Overseas markets (`data/countries.json`, `Company.international`, `src/engine/international.ts`, `InternationalScreen`): a holding company can take a brand above 3.5 stars into 12 countries (3 tiers) with one of 3 models per country × brand (master franchise 35% of entry cost / 6% royalty / partner opens 1–5 branches a month and pays 10% of the branch cost per new branch; joint venture 50% / half the profit or loss; own company 100% / full profit or loss), starting with 5 branches after 15–30 setup days; Malaysia and UAE need the brand's halal, 6 countries need GMP, otherwise selling stops; localization raises taste fit after 15 days; QC starts at 90 and follows the managed-unit rules (strict countries fall 1.5× faster, Japan +20% sales at QC 95 and double star drag below 80); exchange rates move ±10% each month end; each country with profit in the last 30 days adds 3% company value (max 30%); reducing or leaving gives no refund; overseas branches count in the head office quota (own /3, JV /5, master /8) | **CURRENT** (PR #241 merged, `e9f3a87`) | No overseas markets | Multi-outcome incidents (partner cost cuts, currency swings, audits, FX hedge) follow in the next PR |
| AUM2-CHG-221 | Multi-outcome incidents (`data/incidents.json`, `Company.incidents`, `src/engine/incidents.ts`, `IncidentScreen`): about 5% a day (at least 7 days apart) one of 5 incidents appears on the head office page — partner quality drop, exchange-rate shock, kitchen hygiene news, ingredient supply jam, global opportunity (brand above 4 stars) — each with 2 options; the result is one of great / as planned / side effect / bad, with odds that move with HQ department levels, certificates, CEO negotiation, brand stars and QC (shown to the player as a low / mid / high tendency); effects last at most 30 days (one permanent +2 margin) and can be sales %, margin points, cash, QC, brand reputation, investor trust, an exchange hedge, no new branches or a follow-up contract dispute; an unanswered card is decided with option 2 after 3 days; the 7-day run stops and refuses while a card waits | **CURRENT** (PR #242 merged, `808c390`) | Overseas markets had steady income with no surprises | Existing branch-level random events unchanged; no other incident types |
| AUM2-CHG-222 | Stock dividend (`payStockDividend`, Finance screen company tab card "จ่ายหุ้นปันผล"): retained earnings become registered capital in 100,000 steps, new shares at par 10 baht for every shareholder by their share (rounding leftovers to the player), no cash out except the capital-increase registration fee from company cash, a listed share price moves down in proportion, not during the IPO roadshow | **CURRENT** (PR #244 merged, `9a84c47`) | Capital could grow only from the owner's own cash or the par value of new shares sold, so SET's 300 million capital was out of reach | Debt-to-equity and non-cash assets not added |
| AUM2-CHG-223 | Balance caps: resale = Book Value + 5%/NEG point but at most 85% of the price new (equipment, counters, trucks); ADM rent discount max 25%; OPS expired-stock recovery max 60%; prep waste floor 2.5%; ops-dept depreciation cut 3/6/9/12/15%; purchasing dept + investor discount max 8%; MKT marketing cost cut max 40% and marketing boost max 1.6x; HQ training cut max 50%, min 900 baht; a lone shop's market share max 85%; own same-business branches in the same province count as half a competitor; same company incident type at least 90 days apart | **CURRENT** (PR #245 merged, `ccbf8b0`) | Skill and department bonuses stacked without limit and resale with NEG could pay more than the price new | Tax, labor, inflation and valuation untouched (later PRs) |
| AUM2-CHG-224 | Labor and overhead: shop wage 40 + 5/skill point per hour of opening, 1.5x past 8 hours (training day 8 hours); employer social security 5% capped at 875 per person per month from the first employee (shop staff, HQ staff, drivers); 70% of the dine-in service charge to the employees who worked (+1 morale); equipment maintenance 1.5%/4% of price a month; HQ seat 5,000; POS 2,000 per branch a month; audit 60k/400k/1M a year; HQ salary 25,000 + 10,000/level; driver 18,000; 15/18/22/26/30 branches per truck; fuel 300 per truck + 25 per branch | **CURRENT** (PR #246 merged, `fbf8586`) | Wages ignored opening hours and the game had no employer social security, maintenance or company overhead | Tax, tenure raises, inflation and valuation untouched |
| AUM2-CHG-225 | Thai tax + dividend %: net VAT 7/107 of sales less ingredients/packaging used or wasted (company from founding, sole shop once calendar-year sales pass 1.8M, paid at month end); personal income tax (60k allowance, 8 brackets) on the sole shop profit or the CEO salary; company income tax SME 0/15/20 or 20%; losses kept 5 years; paid end of June and end of December; unpaid tax +1.5% a month, paid on the next closing with cash; 10% withholding on the owner's dividend, the dividend part of a withdrawal and the player's stock dividend at par; CEO salary cap min(500k, 50k + 10k/branch); tax owed off net assets; dividend = 0-100% of the month net profit before income tax in 0.5% steps, changed once a calendar quarter | **CURRENT** (PR #247 merged, `ad72d30`) | The game had no tax and the dividend was a fixed amount | Board vote, valuation, inflation untouched; overseas income not taxed again |
| AUM2-CHG-226 | Board vote by headcount: board = 10 largest shareholders other than the CEO (5% minimum removed); each member votes yes with chance = trust + the existing archetype view (0-100), rolled when proposed; more than half of the members passes, a tie fails, no board passes, CEO shares no longer count; a failed vote changes nothing and the same kind waits 30 days; SET uplift, exit sale, holding restructure | **CURRENT** (PR #248 merged, `b1f8d63`) | Votes were share-weighted with the founder's shares counting yes, so the board rarely mattered | M&A vote and the mai IPO agenda unchanged |
| AUM2-CHG-231 | Tenure raises: pay = base × inflation of the hire day (HQ: level-up day) × min(2, 1.10^full years of service); shop staff, HQ staff incl. co-founders, drivers (truck age) | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Pay followed inflation of the current day for everyone | Wage-request raises and manager allowance stay flat; social security stays 5% capped on actual pay |
| AUM2-CHG-233 | Co-founders pay their % of the capital the player chose (capital fixed, player pays the rest and keeps the remaining shares); create-co-founder is a full page (character picker 2x5 swipe, share pie chart, scrolls with the finger); department chosen in the game's own drop-down | **MERGE-GATED** (IN_REVIEW until merged) | AUM2-CHG-227: capital grew by the co-founders' money (1,000,000 + 2 × 10% became 1,250,000) | Other text and bug fixes from Aum's 2026-12-13 list follow in later changes |
| AUM2-CHG-234 | Shared "?" help button that opens a game-drawn explanation box (title, scrolling text, "เข้าใจแล้ว" button) so cards can move how-it-is-worked-out text off the screen | **MERGE-GATED** (IN_REVIEW until merged) | The game had no help button | No card uses it yet; moving the explanation texts is done in the later text-fix changes |
| AUM2-CHG-235 | Finance and tax wording: "สิ้นวัน" for end of day, "ยอดผ่อน" for instalment, VAT remaining line, unpaid tax by name with this month's surcharge, current company rate with a "?" for the rate table, next dividend-change date, stock-dividend fee and tax labels | **MERGE-GATED** (IN_REVIEW until merged) | Older wording; rate table and explanations printed on the card | No rule or number changed; word replacements in other files follow in the game-wide word change |
| AUM2-CHG-236 | Head office, board, stock market and holding wording: short lines on screen, explanations in "?" boxes, trust changes written beside the buttons, "ผ่านแน่นอน" / "โอกาสผ่าน N%" | **MERGE-GATED** (IN_REVIEW until merged) | Longer explanation lines on the cards | No rule or number changed; items 25, 33, 34, 37 and the day count of item 61 wait for Aum's choice |
| AUM2-CHG-237 | Shop, character, market, menu, storage and report wording: notes cut or moved into "?" boxes, short seizure and restructuring notices, "วันละ N บาท" wage unit, plain market strength words | **MERGE-GATED** (IN_REVIEW until merged) | Longer notes printed on the cards | No rule or number changed; items 10, 11, 12, 42, 46, 52, 54 (screen changes) and the bug list follow |
| AUM2-CHG-238 | Game-wide word replacements (see change set line); "เสียงข้างมาก" and "บริษัทลูก" kept; short label "ซีอีโอ" kept, explanation sentences say "ประธานเจ้าหน้าที่บริหาร (CEO)" | **CURRENT** (PR #257 merged, `2904e93`) | Older words in player text | No rule or number changed |
| AUM2-CHG-239 | Bug fixes 1, 4, 5, 6 (partial), 8, 10, 11, 14, 15 (see change set line); bug 12 solved by CHG-237 | **CURRENT** (PR #258 merged, `6546bfd`) | Several wrong or silent behaviours | Rules unchanged except: unaffordable areas cannot be chosen; incident loss no longer goes below 0 cash |
| AUM2-CHG-240 | Bugs 2, 3 and 13 (see change set line) | **CURRENT** (PR #259 merged, `980d164`) | Misleading incident text, silent salary cut, one lone incident kind | Four new company-only incidents; CEO salary auto-lowered to cap |
| AUM2-CHG-241 | Screen text items 10, 11, 12, 37, 42, 46, 52, 54 (see change set line) | **CURRENT** (PR #260 merged, `d9de3cc`) | Explanations and rows that did not help the player | No rule or number changed |
| AUM2-CHG-242 | Prepay confirmation box above the bottom menu (see change set line) | **CURRENT** (PR #261 merged, `f52b94e`) | Bottom menu covered the box's buttons on shorter screens | No rule or number changed |
| AUM2-CHG-243 | ISO / ESG apply checks and MKT cap tag (see change set line) | **CURRENT** (PR #262 merged, `24ca71f`) | ISO and ESG could be paid for while clearly below the bar | Apply needs the bar met now; the audit still checks every day |
| AUM2-CHG-244 | Player first + last name on Character Create (see change set line) | **CURRENT** (PR #262 merged, `24ca71f`) | Only one name box | People in the game still call the player by first name |
| AUM2-CHG-245 | AGENTS.md rules 17-29 on in-game wording and "?" explanations (see change set line) | **CURRENT** (PR #263 merged, `2e829b9`) | The rules lived only in a handoff file and project memory | Documentation only |
| AUM2-CHG-246 | Rewrite of the "?" help boxes so each says what the thing is first | **CURRENT** (PR #264 merged, `2697173`) | Aum asked for every "?" box to explain what it is, not only how it is worked out | Wording only |
| AUM2-CHG-247 | Shop overview: status and hours boxes in a left strip, room sized to fit, buttons fill the rest | **MERGE-GATED** (IN_REVIEW until merged) | The empty band above "open shop" wasted space and the picture was small | Layout only |
| AUM2-CHG-248 | Events phase 1: 12-month festival calendar, channel and category effects, calendar tabs | **MERGE-GATED** (IN_REVIEW until merged) | Only 5 calendar days a year, and calendar days blocked random customer events | Numbers and wording follow Aum's phase 1 document; the existing calendar card is extended with tabs instead of a new screen |
| AUM2-CHG-249 | Events phase 2: 40 random events, exclusive tags, two repeat waits | **MERGE-GATED** (IN_REVIEW until merged; stacked on CHG-248) | Random events were rare and one customer event blocked all others | One event per group is no longer enforced (5 slots, 4 groups); tags and the demand cap replace it; rival price cut uses price tolerance -5% because the document gave no number |
| AUM2-CHG-250 | Events phase 3: shop decision cards before the company | **MERGE-GATED** (IN_REVIEW until merged; stacked on CHG-249) | The decision cards existed only after the company was founded | Document skill names mapped to the game's 9 skills (cook=FOOD, speed=END, mgmt=OPS, acct=ADM, rd=PROC); the Delivery promo's 15% price cut is not applied (no price effect exists); cards of the shop are dropped when the company is founded |
| AUM2-CHG-251 | Events phase 4: company, public and overseas decision cards, history, 2 tabs | **MERGE-GATED** (IN_REVIEW until merged; stacked on CHG-250) | Company cards were rare, one at a time, and had no history | Cook speed of overseas shops is not modelled so those two numbers are left out; acquired-branch sales and morale use company sales and head office morale; franchise fees are paid in addition to the cost of the choice; history keeps ids and the screen writes the words |
| AUM2-CHG-254 | Tax row for older periods, remove "?" box on breakdown card | **IN_REVIEW** | Saves recorded before CHG-253 had no stored tax. |
| AUM2-CHG-253 | Period reports show income tax row | **IN_REVIEW** | Tax was subtracted from net profit but never listed in the month, quarter and year breakdown. |
| AUM2-CHG-252 | Seven extra random events | **MERGE-GATED** (IN_REVIEW until merged; stacked on CHG-251) | Events at the end of the catalog almost never found a free slot | The night market was left out because the sports event already raises business and community traffic the same way |
| AUM2-CHG-232 | Compact shop overview with state-aware opening action, direct warehouse tab, and shared More drawer with confirmed manual save | **MERGE-GATED** (PR #243, pending screenshot review) | Tall shop scene, fixed pair of footer buttons, and More led straight to the character page | Existing opening rules and save format retained |
| AUM2-CHG-230 | Shop area deposit raised from 30 to 60 days of the shop's rent for branches opened or moved from now on | **CURRENT** (PR #251 merged, `5450713`) | Deposit 30 days (AUM2-CHG-152) | Takeover equipment stays random per package; existing branch rent keeps +5% a year; no deposit top-up on rent raises |
| AUM2-CHG-229 | Inflation: 1.025^(career year - 1) on Thai baht prices (ingredients, packaging, reference price, add-on, hourly wage, HQ and driver salaries, office/warehouse/truck rent, fuel, utilities, POS, audit fee, rival sales per branch, new-lease rent); delivery markup 0-35% per branch with 115% customer tolerance | **CURRENT** (PR #251 merged, `5450713`) | Fixed prices all game; delivery sold at the store price | Equipment, assets, one-time fees, taxes, overseas and existing debt not inflated; per-person hire base pay left to the tenure raise PR |
| AUM2-CHG-228 | Valuation: larger of net assets and annual profit × P/E (private 4/5/6× by 5–14/15–29/30+ branches, mai 10× range 8–14, SET 14× range 11–18); SET profit threshold 60M; exit sale multiples private 1.10–1.25, mai 1.15–1.30, SET 1.20–1.35; NEG bonus +1%/pt max +15%; growth/brand investors approve exit at ≥ 1.25× | **CURRENT** (PR #250 merged, `f95b193`) | Net assets + profit × 5 years; mai 8–15×, SET 10–18× base 12; SET threshold 100M; exit 2.0–3.5×; NEG +5%/pt uncapped | Phase-3 price-band flattening, bank floor, hqFactor not built (decided) |
| AUM2-CHG-227 | Co-founders: chosen at founding (gender, full-body character not the player's or another's, first/last name, department, 1-10% shares); up to 7, one per department; own money buys shares at par, total at most 49%; director = head office person of the department at level 3, double salary, title CFO/CPO/CSCO/CHRO/CMO/COO/CTO; shareholder with trust 70 (board vote, dividends; no perk, no board mission); never quits on morale; leaves the post at trust 0 or when removed (trust -20), shares kept | **CURRENT** (PR #249 merged, `59f1158`) | The player always founded the company alone | Adding co-founders after founding not built |
| AUM2-CHG-132 | Play-test fixes: S05 runs with one person at half capacity; shop Management card names the real manager; readable "province not found" card | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | S05 idle without a second person (shop could not open); card always said "คุณดูแลร้านเอง"; light text on the photo | — |
| AUM2-CHG-131 | Random events: morning roll with 3-event cap, group slots and warnings; calendar events; 27 random events, rent / interest / wage-request permanent events; 7 seasonal weather types; harvest-season prices; news card, header calendar, wholesale tags, selling-day and summary lines | **MERGE-GATED** (IN_REVIEW until merged; CURRENT on main after merge) | Weather only (3 types by forecast pattern); `EventFactor = SeasonalFactor = 1` | Harvest dates and the storm / heavy-rain icon wait for Aum's check; opportunity events come next |
| AUM2-CHG-129 | Skills at work: OPS fridge life and spoilage saved, END stamina, PROC buying price, NEG deposit and equipment sale, MKT marketing cost and effects, FOOD / SER error rates, LEAD morale and training fee | **CURRENT** (PR #146 merged, `954cd52`) | Only FOOD waste, SER speed and NEG debt had an effect | Nothing known |
| AUM2-CHG-128 | ADM renamed งานธุรการ; it lowers the daily rent by 5% per point; the four other starting traits (END, MKT, ADM, LEAD) are now stored | **CURRENT** (PR #145 merged, `eb08198`) | ADM had no effect and was not stored | END, MKT, LEAD effects follow in CHG-129 |
| AUM2-CHG-126 | Topping surcharge follows the order's Discount / Membership share of SetPrice | **CURRENT** (PR #143 merged, `2df6545`) | Surcharge was added in full on discounted orders | Nothing |
| AUM2-CHG-125 | Employee and manager: การบริหาร screen (manager slot player or employee, up to 3 employees by shop upgrade, 1–3 random skills, wage 400+50/skill point, training 2,000 THB / 3 days, per-machine duties, morale) | **CURRENT** (PR #142 merged, `2c660f5`) | No staff in the game; the shop opened with no manager | Nothing known open except LEAD formula (no numbers in spec) and employee pictures |
| AUM2-CHG-124 | Toppings (6 kinds) on smoothies and bingsu: per-branch switch, random per cup, surcharge, 30 g stock use; cream cheese needs SP02 | **CURRENT** (PR #141 merged, `c8d7a46`) | The smoothie shop sold plain drinks only | Employees (CHG-125) follow |
| AUM2-CHG-123 | Bingsu (3 menus, SP01) and cold press (3 menus, SP03) in the smoothie shop; the two share the two-machine limit; SP03 +5 food quality | **CURRENT** (PR #140 merged, `f9487be`) | The smoothie shop sold only the 10 blender smoothies | Toppings (CHG-124) and employees follow |
| AUM2-CHG-122 | Credit score starts at 30 (was 70): first loan at most 300,000 | **CURRENT** (PR #139 merged, `eedbfa1`) | New games started with 70 points and could borrow 700,000 on day 1 | Other credit formulas unchanged |
| AUM2-CHG-121 | Smoothie shop playable: blenders BL01–BL05, cups, 10 smoothie menus with fruit, syrup, ice and milk, smoothie customers, weather and service time | **CURRENT** (PR #138 merged, `24ea468`) | After choosing the smoothie shop the game stopped at an empty page | Bingsu, cold press and toppings come later |
| AUM2-CHG-120 | Boxed-meal shop playable: stoves S01–S05, 5 menus, rice / chicken / eggs, boxed-meal customers and service time | **CURRENT** (PR #137 merged, `363268c`) | After choosing the boxed-meal shop the game stopped at an empty page | Smoothie shop is the next change (CHG-121) |

---

## AUM2-CHG-001 — Align FOOD descriptions with the approved FOOD mechanics

**Date:** 2026-11-13  
**File:** `01_CHARACTER_AND_TRAITS.md`  
**Sections affected:** Trait detail tooltip; FOOD overview; OPS vs FOOD; Trait Effect Summary; Cook actor example.  
**Status:** CURRENT  
**Reason:** The detailed FOOD mechanics already include the approved additive quality contribution, but several summary descriptions mentioned only preparation waste and execution error. This change aligns summaries with the existing rule; it does not create a new mechanic.

### 1. Trait detail tooltip

**Before (SUPERSEDED):**

````text
> ช่วยลดความผิดพลาดและการสูญเสียระหว่างการเตรียมหรือทำอาหาร เมื่อเราเป็นคนลงมือทำเอง
````

**After (CURRENT):**

````text
> ช่วยเพิ่มคะแนนคุณภาพอาหารสุดท้าย (FinalFoodQualityScore) +1 คะแนนต่อ 1 แต้ม FOOD เมื่อเราเป็นคนทำหลักของการผลิต และช่วยลดของเสียจากการเตรียมอาหาร (Preparation Waste) กับความผิดพลาดในการทำอาหาร (Food Execution Error)
````

### 2. FOOD overview

**Before (SUPERSEDED):**

````text
เตรียมอาหาร
ทำสูตร
รักษาความสม่ำเสมอ
ลดการสูญเสียจากการลงมือทำ
````

**After (CURRENT):**

````text
เตรียมอาหาร
ทำสูตร
รักษาความสม่ำเสมอ
ลดการสูญเสียจากการลงมือทำ
เพิ่มคะแนนคุณภาพอาหารสุดท้าย +1 ต่อ 1 แต้ม FOOD ของคนทำหลัก (Primary Production Actor)
````

### 3. OPS vs FOOD summary

**Before (SUPERSEDED):**

````text
= ทำอาหารแม่นและสูญเสียน้อย
````

**After (CURRENT):**

````text
= เพิ่ม FinalFoodQualityScore และลด Preparation Waste กับ Food Execution Error
````

### 4. Trait Effect Summary

**Before (SUPERSEDED):**

````text
| FOOD | Preparation Waste และ Food Execution Error ลด 5% ต่อแต้ม |
````

**After (CURRENT):**

````text
| FOOD | FinalFoodQualityScore เพิ่ม 1 คะแนนต่อแต้ม (Primary Production Actor); Preparation Waste และ Food Execution Error ลด 5% ต่อแต้ม |
````

A clarification was also added immediately after the existing 50% cap: the cap applies to percentage-based effects, not to the additive `+1 FinalFoodQualityScore` per FOOD point.

### 5. Cook actor example

**Before (SUPERSEDED):**

````text
> Cook ทำอาหาร → FOOD ลด Preparation Waste และ Execution Error
````

**After (CURRENT):**

````text
> Cook ทำอาหาร → FOOD ของ Primary Production Actor เพิ่ม FinalFoodQualityScore +1 ต่อแต้ม และลด Preparation Waste กับ Food Execution Error
````

**Authoritative basis:** `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, especially sections 11 and 21–22; the detailed FOOD formulas already present in `01_CHARACTER_AND_TRAITS.md` are retained. `FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD`, and 1 FOOD point adds exactly 1 score point. FOOD also reduces Preparation Waste and Food Execution Error through their existing formulas.

**Not changed:** Ingredient Quality Points, Recipe quantities, Quality-Price Bands, FOOD reduction rates, Primary Production Actor rules, or any balance values.

---

## AUM2-CHG-002 — Make Queue V1 deterministic in the customer randomness summary

**Date:** 2026-11-13  
**File:** `02_BUSINESS_MARKET_AND_WORLD.md`  
**Section affected:** Individual Customer / Basket Generation / Queue explanation.  
**Status:** CURRENT  
**Reason:** The old sentence grouped queue waiting with seeded probabilistic decisions, while Queue V1 is explicitly deterministic.

**Before (SUPERSEDED):**

````text
ลูกค้าแต่ละคนใช้ Seeded Randomness ที่ทำซ้ำได้เมื่อระบบต้องเลือกระหว่างผลลัพธ์ที่มีความน่าจะเป็น เช่น Basket หรือการยอมรอคิว
````

**After (CURRENT):**

````text
ลูกค้าแต่ละคนใช้ Seeded Randomness ที่ทำซ้ำได้เฉพาะเมื่อระบบต้องเลือกระหว่างผลลัพธ์ที่มีความน่าจะเป็น เช่น Basket Generation ส่วน Queue V1 ใช้ QueueLimit แบบ Deterministic จาก QueuePressure และ QueueTolerance โดยไม่สุ่มการออกจากคิว
````

**Authoritative basis:** `03_SIMULATION_AND_FINANCE.md` Queue Model; `06_BALANCE_CONFIG_V1.md` Queue V1; `05_CURSOR_AGENT_RULES.md` deterministic queue invariant. Seeded randomness remains available for Basket Generation. Queue V1 compares Queue Pressure with the segment's Queue Limit and does not randomize queue abandonment.

**Not changed:** Queue formula, QueueTolerance, Service Capacity, Basket distributions, seed handling, or customer-generation order.

---

## AUM2-CHG-003 — Remove the obsolete Minimum Ingredient Grade manager example

**Date:** 2026-11-13  
**File:** `01_CHARACTER_AND_TRAITS.md`  
**Section affected:** Manager / Delegation System — policy example.  
**Status:** REMOVED  
**Reason:** Food Ingredients no longer use a universal grade system. Ingredient selection is based on actual Ingredient Options, not a `Minimum Ingredient Grade` threshold.

**Before (REMOVED):**

````text
Minimum Ingredient Grade
````

**After:** Removed from the example. No replacement policy was inserted.

**Authoritative basis:** `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` and the Global Ingredient / Ingredient Option rules in `02_BUSINESS_MARKET_AND_WORLD.md`.

**Important unresolved item:** This cleanup does not decide whether a Manager may choose a specific Ingredient Option, follow a Player-selected Option, or use another policy. That behavior remains **UNRESOLVED** until separately designed and approved. The removed grade threshold must not be recreated under another name without approval.

---

## AUM2-CHG-004 — Distinguish the pork starting-set price from Market Reference Price

**Date:** 2026-11-13  
**File:** `02_BUSINESS_MARKET_AND_WORLD.md`  
**Section affected:** Pork Skewer — product / sales-unit introduction.  
**Status:** CURRENT  
**Reason:** The old label could be read as saying that the Product's stored starting price is the Market Reference Price. The Business Dataset later defines `startingSetPrice` as the Player's initial price / Balance Anchor, while Market Reference Price is calculated from `FinalFoodQualityScore` through the Global Quality-Price Band.

**Before (SUPERSEDED):**

````text
Reference Price เริ่มต้น = 30 บาท/ชุด
````

**After (CURRENT):**

````text
startingSetPrice (Starting Set Price / Balance Anchor) = 30 บาท/ชุด
````

**Clarification retained from file 08:**

````text
หมูปิ้ง 5 ไม้ + ข้าวเหนียวมี Reference Price เริ่มต้นที่ 30 บาท
````

This file-08 statement is retained because it describes the baseline Market Reference Price outcome for a standard pork-skewer quality score in the 26–30 band. It does not redefine `startingSetPrice`. The two values may both be 30 THB in the baseline case, but they have different roles.

**Authoritative basis:** `02_BUSINESS_MARKET_AND_WORLD.md` Business Definition and pricing section; `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` sections 18–19. The Global Quality-Price Band and all price values are unchanged.

---


## AUM2-CHG-005 — Make specification change control and local Git history mandatory

**Date:** 2026-11-13
**Files:** `00_PROJECT_OVERVIEW.md`, `05_CURSOR_AGENT_RULES.md`
**Sections affected:** Project change-history guidance; new Sections 21 and 22 in Cursor Agent Rules.
**Status:** CURRENT
**Authorization:** Approved by the project owner in the conversation on 2026-11-13.

**Before:** The project had a Change Log with four cleanup records, but the Cursor Agent Rules did not yet define one mandatory, repeatable procedure requiring every future specification change to receive a unique ID, a before/after record, a reason, source references, status, and verification. Local Git use was also not yet governed by a project-specific rule.

**After:**

- Every specification change to files `00`–`08` must receive a unique sequential `AUM2-CHG-###` ID.
- The agent must record previous wording/state, new wording/state, reason, source-of-truth references, authorization basis, status, validation, and unresolved follow-up in `AUM2_CHANGELOG.md`.
- The active specification remains authoritative; the Change Log is historical and must not override source precedence.
- Unapproved proposals and unresolved decisions must not be silently implemented.
- When a local Git repository is available, agents must inspect status, review and stage only scoped files, use a commit message containing the Change ID, and verify the resulting commit. No remote or push is permitted without explicit user authorization.
- `00_PROJECT_OVERVIEW.md` now points to the mandatory process in `05_CURSOR_AGENT_RULES.md`.

**Reason:** Prevent specification drift, preserve decision history, distinguish current rules from obsolete wording, and provide an offline-capable version history while GitHub is unavailable.

**Authoritative basis:** Project-owner approval on 2026-11-13; existing execution, scope, no-silent-reconciliation, and post-execution requirements in `05_CURSOR_AGENT_RULES.md`.

**Not changed:** Gameplay mechanics, balance values, datasets, formulas, architecture, narrative, UI behavior, or any code. No Git repository was initialized by this document update.

## Files and scope verification

- `00_PROJECT_OVERVIEW.md`: added a pointer to this maintenance log only.
- `01_CHARACTER_AND_TRAITS.md`: aligned FOOD summaries with the already-approved FOOD mechanics and removed the obsolete Manager grade example.
- `02_BUSINESS_MARKET_AND_WORLD.md`: corrected Queue wording and clarified the starting-price label.
- `03_SIMULATION_AND_FINANCE.md` through `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`: copied without content changes.
- No formulas, balance values, datasets, architecture, narrative, UI flows, or gameplay mechanics were changed.


---

## AUM2-CHG-006 — Establish the GitHub branch and Pull Request workflow

**Date:** 2026-11-14  
**Files:** 05_CURSOR_AGENT_RULES.md, README_AUM2_LOCAL_SETUP.md, .github/pull_request_template.md, AUM2_CHANGELOG.md  
**Sections affected:** New Section 23; Local Git rule 6; Change Log status definitions; README sections 9–10; new Pull Request template.  
**Status:** CURRENT  
**Authorization:** The project owner requested setup of the GitHub branch / Pull Request workflow after confirming the repository baseline.  
**Post-merge confirmation:** PR #1 was merged into `main` on 2026-11-13; merge commit `10e25cce9bfb36eb57dc7c06d76a08f33e2ce200`.

**Before:** The repository had mandatory Change IDs, before/after records, and Local Git rules, but it did not define a consistent branch naming scheme, Pull Request review boundary, status for an approved-but-unmerged change, or a reusable Pull Request template. The README still described ChatGPT-to-Cursor handoff as a manual snapshot process.

**After:**
- main is defined as the shared approved state. Routine changes use one scoped branch and Pull Request.
- Branch naming is standardized: spec/AUM2-CHG-###-slug, feature/slug, fix/slug, and chore/slug.
- Specification changes and their Change Log entries must be included in the same Pull Request.
- IN_REVIEW identifies an authorized branch / Pull Request that has not merged; it must not be treated as current. CURRENT applies after merge into main.
- The README now explains GitHub as the shared source, Cursor as the local working copy, and ChatGPT as the design/review workspace.
- A standard .github/pull_request_template.md is added for change identification, scope, sources, validation, and review checks.
- Local Git rule 6 now explicitly connects remote publishing authorization to the branch / Pull Request workflow.

**Reason:** Prevent direct, unreviewed changes to the shared current state; preserve traceability between approved decisions, file diffs, and implementation; and keep ChatGPT, Cursor, and GitHub aligned without implying live synchronization.

**Authoritative basis:** Existing Sections 21–22 of 05_CURSOR_AGENT_RULES.md; the project's approved Change Log status definitions; the project owner's instruction to establish a GitHub branch / Pull Request workflow.

**Not changed:** Gameplay mechanics, balance values, datasets, formulas, technical architecture, narrative, UI behavior, code, or the existing CHG-001 through CHG-005 records.

**Validation:** The workflow was checked against the current GitHub repository state. The repository rulesets endpoint reports that enforced repository rulesets are unavailable for this private repository on the current GitHub plan. Therefore, this change establishes a mandatory manual Pull Request process; it does not claim that branch protection is technically enforced. Keep the repository private.

**Closure:** Project-owner approval received and PR #1 merged successfully. The post-merge status is `CURRENT`.


---

## AUM2-CHG-007 — Verify legacy wording cleanup and reconcile post-merge status

**Date:** 2026-11-14  
**File changed:** `AUM2_CHANGELOG.md` only  
**Files audited:** Active specification files `00`–`08`  
**Status:** CURRENT  
**Authorization:** The project owner explicitly requested AUM2-CHG-007 to clean older wording that conflicts with current approved rules.  
**Post-merge confirmation:** PR #2 merged into main on 2026-11-13; merge commit `af184e384c0748538ff7dc7d9732a23a05f42846`.

### Audit result

The four wording items previously identified for cleanup were already corrected in the Baseline imported to GitHub and are recorded by AUM2-CHG-001 through AUM2-CHG-004. The active specifications were rechecked on GitHub `main`; no duplicate edits were necessary.

1. **FOOD descriptions — `01_CHARACTER_AND_TRAITS.md`: VERIFIED CURRENT.** The active tooltip and summaries include the approved `+1 FinalFoodQualityScore` per FOOD point for the Primary Production Actor, while retaining the existing Preparation Waste and Food Execution Error reductions. No edit required.
2. **Queue randomness — `02_BUSINESS_MARKET_AND_WORLD.md`: VERIFIED CURRENT.** The active wording limits seeded randomness to probabilistic outcomes such as Basket Generation and states that Queue V1 uses a deterministic QueueLimit without random queue abandonment. No edit required.
3. **Manager Minimum Ingredient Grade — `01_CHARACTER_AND_TRAITS.md`: VERIFIED REMOVED.** The obsolete example is absent from the active specification. Its prior wording remains only in the historical AUM2-CHG-003 record, where it must remain as audit history. Whether a Manager may choose a specific actual Ingredient Option remains UNRESOLVED and was not decided by this audit.
4. **Pork starting price — `02_BUSINESS_MARKET_AND_WORLD.md`: VERIFIED CURRENT.** The active product definition labels 30 THB per set as `startingSetPrice` / Starting Set Price / Balance Anchor, not Market Reference Price. The separate example in file `08` stating that the standard pork-skewer quality band has a Market Reference Price of 30 THB is valid and remains unchanged.

### Post-merge status reconciliation

AUM2-CHG-006 was still marked `IN_REVIEW` in the Change Log after PR #1 had already merged. This record corrects the current status register and confirms that AUM2-CHG-006 is now `CURRENT`. The original PR #1 merge commit is recorded above.

### Scope and non-changes

- No active specification file `00`–`08` was modified by this audit.
- No gameplay mechanics, formulas, quality values, price values, queue thresholds, balance values, data structures, UI behavior, or code were changed.
- Historical wording in the Change Log was retained; it is not active specification.
- `AUM2_SHA256_MANIFEST.txt` was not changed. It is labelled as the Local Starter Pack baseline manifest dated 2026-11-13, not as a live checksum manifest for the current GitHub repository.

### Validation

- Re-read active files `00`–`08` from GitHub `main`.
- Checked the four previously identified wording patterns and their active contexts.
- Confirmed that the four cleanup outcomes match the existing AUM2-CHG-001 through AUM2-CHG-004 records.
- Confirmed PR #1 is merged and recorded merge commit `10e25cce9bfb36eb57dc7c06d76a08f33e2ce200`.
- No gameplay or balance tests were needed because no active gameplay specification or executable values changed.

**Closure:** The owner approved CHG-007; PR #2 was merged. The status correction is recorded under AUM2-CHG-008. No gameplay rules changed.


---

## AUM2-CHG-008 — Close the post-merge Change Log status loop

**Date:** 2026-11-14  
**Files:** `05_CURSOR_AGENT_RULES.md`, `README_AUM2_LOCAL_SETUP.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** Agent Rules sections 21 and 23; README section 10; Change Log status definitions, register and CHG-007 closure.  
**Status:** MERGE-GATED (IN_REVIEW until this PR is merged; CURRENT when included in main)  
**Authorization:** The project owner explicitly requested correction of CHG-007 status and a fix preventing repeated status corrections.

### Before (SUPERSEDED)

- CHG-007 was still marked IN_REVIEW with a pending merge instruction although PR #2 had already been merged.
- New Change Log records were hard-coded IN_REVIEW, but a GitHub merge does not change file text. Requiring a status rewrite after each merge caused a never-ending series of correction PRs.

### After (effective upon merge)

- CHG-007 is recorded as CURRENT, referencing PR #2 and merge SHA af184e384c0748538ff7dc7d9732a23a05f42846.
- New records use MERGE-GATED: effective IN_REVIEW while unmerged and effective CURRENT when the same record reaches main through a merged PR. The literal Markdown remains conditional.
- The agent verifies the PR is merged and checks the main SHA. Closed without merge is not enough.
- Independent changes or corrections still require their own Change ID. An ordinary conditional status transition does not.

### Reason

Prevent stale statuses after merging and avoid creating a new Change ID solely to correct the status of the previous change.

### Authoritative basis

- `05_CURSOR_AGENT_RULES.md`, Sections 21-23, and the project owner's explicit instruction.
- GitHub Pull Request #2 merged into main at af184e384c0748538ff7dc7d9732a23a05f42846.

### Not changed

No game mechanics, balance values, datasets, formulas, financial rules, UI, game code, or historical CHG-001 through CHG-006 records are altered.

### Validation

- Confirmed PR #2 merged status and merge SHA against current main before preparing this change.
- Verified CHG-007 status register and detail both change to CURRENT.
- Verified MERGE-GATED convention gives the correct effective status before and after merge without automatic file rewriting.
- Modified only the three process/history files. No executable game tests were needed.

### Closure instruction

After project-owner review and merge, verify the GitHub merged state. The effective status of this MERGE-GATED entry is then CURRENT automatically by interpretation. Do not create CHG-009 solely to rewrite its status.

---

## AUM2-CHG-009 — Record approved customer and D01 redesign without premature V1 integration

**Date:** 2026-11-15  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** overview link to design register; new `Approved Customer / D01 Design — Pending Integration` register at the beginning of `02`; Change Log status register and this entry.  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT when present on merged main).  
**Authorization:** Project owner approved recording the stable, previously approved design decisions in GitHub before continuing design, explicitly requiring a Branch → Pull Request → main review process and separation from unapproved balance values.

### Before (legacy executable V1; retained, not erased)

- `02` defines 6 Customer Segments and legacy price multiplier `PriceRatio^(-Elasticity)` clamped to `0.25..1.60`, normalized store-attraction Market Share, `RepeatCustomerPool`, daily Marketing Actions and Reputation from Customer Satisfaction.
- `04` persists `repeatCustomerPoolBySegment` and uses the 6-Segment market architecture; `06` contains legacy 6-Segment basket averages, Repeat Pool and Reputation/Marketing balances; `08` contains the existing Food Quality → Satisfaction → Repeat/Reputation path.
- The user-approved future design was documented in conversations and a design handoff, but not findable in canonical GitHub specifications. This creates a risk of treating obsolete future-planning assumptions as current or mixing incompatible mechanics.

### After (approved design register; implementation pending)

- `02` begins with the approved 12 Segment names and concepts; integer-only Price/Market Share/Reputation formula with segment-specific `E` (percentage Demand loss per +10% price); unbounded price setting but nonnegative/capped realized demand; Reputation baseline `0`, signed scores and `+1 point = +1% base demand`; the approved Seeded Integer Allocation; removal of separate Repeat Pool in the target model; integer Customer/Order/Unit with partial stock fulfillment; and continuous daily Advertising/Marketing Subscription principles.
- The register explicitly marks **approved mechanic vs unapproved balance/config** and names the unresolved source-of-truth/integration points. Legacy executable V1 sections are **not silently converted**; this entry is a design handoff and **does not authorize Cursor to implement a hybrid V1**.
- `00` links to this register so new chats/agents discover it before relying on old market rules.

### Reason

Create a durable, reviewable record of agreed design while preventing context drift and unintentional premature integration of a 12-segment model into incomplete legacy V1 datasets or accounting/quality rules.

### Sources and approval basis

- User-confirmed `AUM2 — Customer Segment, Reputation & Marketing Redesign` handoff dated 2026-11-14, sections 1, 3, 5–9 (mechanics approved; tentative tables excluded).
- Subsequent owner approval in the D01 discussion of linear segment price response, `Price × Base Market Share × Reputation`, +1 Reputation = +1% baseline, Seeded Integer Allocation, market-size and 80%/100% share caps.
- `00_PROJECT_OVERVIEW.md` principles and `05_CURSOR_AGENT_RULES.md` sections 1–12, 13, 21–23 (change control); `02_BUSINESS_MARKET_AND_WORLD.md` customer/market sections; `03_SIMULATION_AND_FINANCE.md` Cash rules; `04_TECHNICAL_UI_AND_BUILD_SCOPE.md` GameState/validation; `06_BALANCE_CONFIG_V1.md` legacy values; `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` quality→reference-price and quality experience.

### Unresolved / deferred

Segment IDs and 12-Segment Location Mix, 24h profiles, propensity/preferences, elasticity `E` values, queue/quality sensitivity, basket distribution, Reputation source values / limits, Customer Satisfaction's revised role and 08 reconciliation, Subscription effect combining, daily accounting & insufficient-cash behavior, Save migration, and simulation/balance testing. **All remain UNRESOLVED until separately designed/approved.**

### Validation / scope safeguards

- Compare full diff with main: only the three listed documentation/history files must change; no other sections or previous change records may be rewritten.
- Verify the approved register does not claim that a new engine, 12-Segment dataset, Advertising config, or balance values were implemented.
- Verify old active values are explicitly marked legacy pending integration, not copied into the approved-design config.
- No game engine or automated gameplay balance run is claimed by this documentation-only change.

**Intentionally not changed:** `03` finance, `04` GameState, `05` agent rules, `06` balance values, `08` food quality, `07` readiness audit, game code, all existing datasets, active Subscription accounting, executable customer market formulas, or historical Change Log records.

---

## AUM2-CHG-010 — Record approved Global Clock and Branch Operating Schedule design

**Date:** 2026-11-17  
**Files:** `00_PROJECT_OVERVIEW.md`, `03_SIMULATION_AND_FINANCE.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** D02 pointer in Project Overview; new Approved D02 Design register at the beginning of `03`; Change Log status register and this record.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authorization:** The project owner approved the Global Clock + Branch Operating Schedule direction and explicitly instructed that it be recorded in GitHub before continuing.

### Before

- `03` defines a shared game clock and player-selected wake, market, preparation, opening, closing, media and sleep times, with opening/closing adjusted in one-hour increments. It says shops may operate at any time subject to Demand, but does not define a persistent schedule per branch for multi-branch operation.
- `02` stores Location-level `allowedHours` and hourly traffic / Demand profiles; these are not a per-branch operating schedule.
- `04` has a global `time.day/hour/calendar` structure and branch-scoped inventory/equipment, but does not yet specify branch operating schedules, schedule-copy behavior or their persistence.
- Existing cost rules distinguish Location cost per Open Hour, Equipment cost per Operating Hour, and Rent per Day.

### After

- Record one shared Global Clock for the Career, with hourly simulation.
- Record a persistent opening/closing schedule per Branch, reusable day-to-day until changed.
- Allow copying a schedule from one branch to another as a setup convenience; copying does not create permanent linked schedules.
- Start the daily simulation once; Engine automatically simulates each branch during its own scheduled opening hours. No manual start/stop action per branch.
- Validate each branch schedule against its Location `allowedHours`.
- Keep demand hourly and costs on their existing correct bases (Open Hours, Equipment Operating Hours, Rent per Day), avoiding duplicate charging.
- Explicitly retain unresolved integration questions instead of silently deciding them.

### Reason

Support growth from one shop to multiple branches without multiplying clocks or forcing repetitive daily controls, while preserving a simple shared daily simulation flow.

### Authoritative sources and approval basis

- Project owner's approval in the D02 discussion on 2026-11-17: Global Clock + Branch Operating Schedule, persistent schedules, copy between branches, automatic multi-branch simulation.
- `03_SIMULATION_AND_FINANCE.md`: Time in One Day, 24-hour shop operation, Stamina, daily simulation lock and hourly Queue Model.
- `02_BUSINESS_MARKET_AND_WORLD.md`: Location `allowedHours`, hourly traffic, Purchase Time Profile and branch business operations.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: shared GameState clock, branch-scoped inventory/equipment and Save/Load architecture.
- `06_BALANCE_CONFIG_V1.md`: Location utility per Open Hour and Equipment Operating Expense per Equipment Operating Hour.
- `05_CURSOR_AGENT_RULES.md`, Sections 21–23: Change ID, Change Log, Branch and Pull Request workflow.

### Unresolved / deferred

Cross-midnight schedule support and daily accounting boundary; Equipment Operating Hours during preparation; exact schedule edit lock / UX; new-branch defaults and copy validation for differing `allowedHours`; GameState schema, Save/Load, Auto Save and multi-branch hourly simulation order. These are integration blockers and must not be guessed by Cursor.

### Validation

- Read current `main` before change and created a dedicated specification branch from its current head.
- Scope is limited to the Project Overview pointer, D02 design register in `03`, and this Change Log entry/status row.
- Documentation-only change. No Engine, GameState, UI, Save/Load or Balance Config test is claimed.
- PR #5 merged at `a9112e3ea215af638568cc62a4277891daf5cac9`; the D02 design record is current on main. The cross-midnight, schedule schema/copy and runtime integration questions listed above remain unresolved.

**Intentionally not changed:** `02` Location data, `04` GameState schema, `05` Cursor rules, `06` Balance Config, `07` readiness audit, `08` Ingredient/Food Quality, game code, existing clock/stamina/daily accounting formulas, or historical Change Log entries.

---

## AUM2-CHG-011 — Refine D02 with fixed daily routine and Point-and-Click branch responsibility

**Date:** 2026-11-17  
**Files:** `00_PROJECT_OVERVIEW.md`, `03_SIMULATION_AND_FINANCE.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** D02 pointer; new D02 refinement register in `03`; new Point-and-Click branch management design register in `04`; Change Log status register and this record.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authorization:** The project owner approved the fixed daily routine, separate branch opening times with common 24:00 close, player/manager branch responsibility, and Point-and-Click interaction. The owner clarified that previously mentioned location examples are not approved Location data and that no travel system exists.

### Before

- CHG-010 records a Global Clock and persistent per-branch operating schedules with branch-specific opening/closing times; cross-midnight and other integration matters remain unresolved.
- `03` legacy wording allows the player to choose wake, market, preparation, opening, closing and sleep times; it also permits 24-hour operation and contains a Stamina=0 next-day `EarliestWakeTime = 10:00` rule.
- `04` contains a shared Game Clock, branch-scoped inventory/equipment and dashboard navigation, but no approved Point-and-Click branch responsibility / manager assignment rule.
- `02` contains a Location `allowedHours` field and V1 Location values; the owner clarified that conversational location examples are not newly approved data.

### After

- One Global Clock; all branches end trading and close at 24:00 for the common daily boundary.
- Daily routine: wake at 05:00; market/procurement through UI; preparation before opening; branches may begin opening from 07:00 onward.
- Each branch has its own selected opening time, but no independently selected closing time; common daily close is 24:00.
- A branch must also respect its actual Location `allowedHours` once those values are established. If its Location disallows later trading, sales stop at the permitted boundary even though daily closing/reporting occurs at 24:00.
- A branch can operate only when the player is responsible for it or an assigned branch manager is present. If the player changes responsibility to another branch and the previous branch has no manager, that previous branch closes immediately. A branch with its own manager may continue.
- All interaction is Point-and-Click via Dashboard, branch cards and in-branch menus; there is no character movement, travel map, distance or travel-time mechanic.
- The manager menu allows the player to assign themselves or appoint an employee as branch manager. Manager qualifications, salary and staffing rules remain unresolved.
- Existing D02 design is refined, not historically erased; CHG-011 is authoritative where it conflicts with CHG-010.

### Reason

Make daily operation predictable and simple, reduce multi-branch micromanagement, and express branch presence / management as a UI assignment rather than physical movement.

### Authoritative sources and approval basis

- Project owner decisions in the D02 discussion on 2026-11-17: common 24:00 close, 05:00 wake/market, opening from 07:00, branch-specific opening time, selected option B (separate opening per branch), option A for Location constraints, owner/manager presence, and Point-and-Click UI with no travel.
- `03_SIMULATION_AND_FINANCE.md`: legacy Time in One Day, Stamina, Daily Simulation and Queue Model.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: Dashboard / Bottom Navigation, GameState, Save System.
- `02_BUSINESS_MARKET_AND_WORLD.md`: Location `allowedHours` and hourly Demand.
- `06_BALANCE_CONFIG_V1.md`: Stamina, Preparation and hourly operating-cost rules.
- `05_CURSOR_AGENT_RULES.md`, Sections 21–23: Change Control, Change Log and Branch / Pull Request workflow.

### Unresolved / deferred

Stamina=0 next-day 10:00 wake exception versus fixed 05:00 wake; exact sleep recovery accounting; preparation duration and equipment operating hours; manager qualifications / pay / branch limits; exact player responsibility transition timing in hourly simulation; actual Location `allowedHours` dataset; daily closing / accounting / Auto Save / recovery boundary; GameState schema and migration. These must be separately decided before implementation.

### Validation

- Read current main and relevant sections of `03`, `04`, `02`, `06` and `05` before editing.
- Created a dedicated branch from main; changed only the four files listed above.
- Read back changed files and compare the full branch diff with main before opening PR.
- Documentation-only change; no engine, UI, Stamina, payroll, Save/Load or balance test is claimed.

**Intentionally not changed:** `01`, `02` Location datasets, `05` Cursor rules, `06` Balance Config values, `07` Readiness Audit, `08` Food Quality, employee / manager balance, GameState schema, game code, D01 mechanics and CHG-010 historical record.

---

## AUM2-CHG-012 — Define Branch Manager Assignment and Player Responsibility

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `01_CHARACTER_AND_TRAITS.md`, `03_SIMULATION_AND_FINANCE.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** Project Overview D02 pointer; Actor Ownership / Manager Delegation in `01`; D02 / Daily Simulation in `03`; Point-and-Click branch management UI in `04`; Change Log status register and this record.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authorization:** Owner approved switching Player Responsibility between branches during the day; a branch without an assigned manager closes when the Player leaves responsibility; one Manager may manage only one branch. The earlier CHG-011 Point-and-Click and owner/manager model remains in force.

### Before

- `01` defines Actor Ownership, Employee/Branch System Maps, Manager/Delegation, and LEAD usage, but does not define one-branch assignment limits or distinguish `Employee.managerId` from Branch Manager assignment.
- `03` / CHG-011 says a branch operates while the Player is responsible or an assigned Employee Manager exists, and closes when the Player changes responsibility away without a manager; exact assignment constraints and integration behavior remain unresolved.
- `04` describes Point-and-Click branch navigation and a manager menu but does not define explicit assignment actions or distinguish viewing another branch from transferring responsibility.

### After

- Each branch has one Branch Manager assignment at a time: Player or one appointed Employee Manager.
- Player may be responsible for one branch at a time and may change responsibility between branches during the day via UI.
- An Employee Manager may be assigned to one branch only; one person cannot manage multiple branches simultaneously.
- A general employee does not count as Branch Manager unless explicitly appointed.
- If Player transfers responsibility away from Branch A, A continues only if it has an assigned Employee Manager; otherwise A closes immediately when the transfer takes effect.
- Viewing Dashboard, reports, Inventory or another branch screen does not by itself transfer responsibility. An explicit “take responsibility / assign myself” action is required.
- Managers execute owner-defined policies rather than setting the owner's strategy; Actor Traits follow the actual actor performing each task. LEAD is not double-counted.
- A closed branch stops Store Demand / Orders / Sales for the closed period. Closing does not sell/delete the branch or liquidate its assets.
- Existing Rent per Day remains governed by its own rule; Open-Hour and Equipment-Operating-Hour costs follow actual operation. Payroll is not changed.

### Reason

Make multi-branch management predictable and prevent accidental branch closure from simple screen navigation, while making manager assignment meaningful and bounded.

### Sources and consistency checks

- Owner decision in the conversation dated 2026-11-18: option A, Player may change responsible branch during the day; previous branch closes if no manager.
- Owner decision in the conversation dated 2026-11-18: one Manager may manage one branch only.
- `01_CHARACTER_AND_TRAITS.md`: Actor Ownership Rule; LEAD and Manager; Employee System Map; Branch System Map; Manager / Delegation System; Management Hierarchy.
- `03_SIMULATION_AND_FINANCE.md`: CHG-011 fixed routine and 24:00 close; Stamina; hourly Queue Model; Utilities and Accounting.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: Point-and-Click Branch Management; Dashboard / Bottom Navigation; GameState; Save System.
- `05_CURSOR_AGENT_RULES.md`: Sections 21–23, mandatory Change Control and GitHub Branch / Pull Request workflow.

### Unresolved / deferred

Manager eligibility/skills, salary and payroll, Employee Manager schedule/coverage, Player takeover of a branch already assigned to an Employee Manager, reopening a branch after Player returns, exact intra-hour handling of existing Queue/Orders when a branch closes, market-share reallocation after a branch closes/opens, staffing required for actual production/service, and GameState/Save migration. These are not inferred or implemented by CHG-012.

### Validation

- Read current main at `d0cc877b0693a505fc40bb871048fbf099e1c702`; verified PR #6 merged.
- Checked the relevant Actor Ownership, Employee/Branch System Map, Manager/Delegation and LEAD sections in `01`; D02, Stamina, Daily Simulation and Queue/Accounting sections in `03`; Point-and-Click UI, GameState and Save sections in `04`; and mandatory Change Control / PR rules in `05`.
- Created a dedicated specification branch from current main.
- Documentation-only change. No GameState schema, Engine, UI code, payroll, Stamina, Demand formula or Balance Config tests are claimed.
- PR #7 merged at `fdab7af59e32b8f0669cc0156521c91abfd65f90`; the Branch Manager / Player Responsibility design record is current on main. Manager eligibility, pay, schedule/coverage and GameState/Save integration remain unresolved.

**Intentionally not changed:** `02` demand formulas / datasets, `05` Cursor rules, `06` Balance Config, `07` Readiness Audit, `08` Ingredient/Recipe/Food Quality, game code, Employee wages/skills/qualification, Manager schedules, and the historical CHG-010 / CHG-011 records.
---

## AUM2-CHG-013 — Hourly Simulation Integration

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `03_SIMULATION_AND_FINANCE.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Status:** CURRENT on main (PR #8 merged at `84c4ce0a196230bf9ff719074f2deae37268dc43`). Runtime / GameState / UI integration remains pending.  
**Change type:** Specification integration / simulation contract.

### Before

- D02 approved a Global Clock, branch-specific schedules, 24:00 common close and automatic multi-branch simulation, but the integration contract was still pending.
- CHG-011/012 locked the daily routine and Branch Responsibility, but the relationship between branch eligibility and the existing hourly Demand → Queue → Capacity → Sales engine was not recorded as one explicit lifecycle.
- Legacy `เวลาในหนึ่งวัน` text still described player-selectable wake/market/preparation/open/close times and could conflict with the approved fixed daily routine if an implementation agent read it without the newer precedence.

### After

- One shared Global Clock remains authoritative; simulation resolution is hourly only.
- The day uses the approved fixed boundary: 05:00 wake/market phase, 07:00 earliest branch opening, branch-specific opening schedule, and 24:00 common close.
- Each hourly step first checks Branch Schedule + Location `allowedHours` + Player/Employee Manager responsibility.
- Closed branches create no Store Demand / Orders / Sales.
- Open branches enter the already approved hourly Demand → Product/Basket → Queue → Capacity/Stock → Actual Sales flow.
- All branches simulate together under the same Global Clock; no per-branch Start/Stop and no travel simulation.
- 24:00 is the handoff from hourly simulation to Daily Closing / Accounting / Report / Save; the detailed closing transaction order remains a separate task.
- CHG-012 responsibility-transfer rules remain authoritative; intra-hour queue treatment is explicitly deferred rather than invented.

### Reason

Create a single, deterministic hourly simulation contract before integrating Daily Routine & Preparation and Daily Closing & Accounting. This prevents the implementation from mixing the approved fixed daily routine with the legacy selectable-time text or inventing minute-level mechanics.

### Sources and consistency

- `03_SIMULATION_AND_FINANCE.md`: D02 Global Clock, CHG-011 daily routine, CHG-012 Branch Responsibility, Queue Model, Stamina, Accounting.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: deterministic Core Simulation Engine, Initial Playable Build and GameState boundaries.
- `02_BUSINESS_MARKET_AND_WORLD.md`: hourly Traffic, Demand, Market Share and Store Demand rules.
- `06_BALANCE_CONFIG_V1.md`: hourly utilities/equipment and preparation balance parameters.
- Owner-approved decisions: Global Clock, 24:00 common close, 05:00 wake/market, 07:00 earliest opening, per-branch opening time, Location `allowedHours` as constraint, no minute-by-minute simulation.

### Unresolved / deferred

Preparation duration and effective-capacity integration; partial preparation / unfinished-batch carry-over; manager eligibility/pay/schedule/coverage and handover; actual Location `allowedHours` values; GameState/Save migration and runtime tests. Sleep/Stamina recovery was resolved by CHG-014; preparation equipment-hour utilities and mid-day responsibility transfer cases were resolved by CHG-031; Daily Closing transaction order was specified by CHG-016.

### Validation

- Based on current `main` after merged AUM2-CHG-012 (`fdab7af59e32b8f0669cc0156521c91abfd65f90`).
- Documentation-only change; no Engine, UI, GameState, Balance Config or Dataset implementation.
- Legacy selectable-time section is superseded for D02 interpretation by the approved CHG-011/012/013 precedence; it is not used to create a second time model.
- No new Demand, Price, Quality, Queue or Accounting formula was introduced.
- PR #8 merged at `84c4ce0a196230bf9ff719074f2deae37268dc43`; the approved hourly simulation specification is current on main. Runtime integration remains pending.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `05_CURSOR_AGENT_RULES.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, game code, balance values and datasets.
---

## AUM2-CHG-014 — Daily Routine & Preparation Integration

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `03_SIMULATION_AND_FINANCE.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Status:** CURRENT on main (PR #9 merged at `24f33d5b958f93d8f9e176007a8cac7d06fa83bc`). Runtime / GameState / UI integration remains pending.  
**Change type:** Specification integration / daily lifecycle.

### Locked

- 24:00 common end-of-day.
- 05:00 normal wake and market/procurement via UI.
- 05:00–07:00 is the primary preparation window, not a hard two-hour production cap.
- 07:00 is the earliest branch opening; branch-specific schedule and Location `allowedHours` still apply.
- Preparation uses the existing `BASE_PREPARATION_STAMINA_DRAIN_PER_HOUR = 7` before approved actor modifiers; no new END formula is invented.
- Business-specific production modes were recorded at the time of CHG-014. The boxed-meal pre-production plan was later superseded by CHG-036, which moved all three starting businesses to production during opening hours.
- Daily pre-simulation decisions are separated from the hourly simulation; CHG-013 remains authoritative for hourly execution.

### Owner-approved resolutions and remaining unresolved items

- **Resolved by owner approval (2026-11-18):** remove `Stamina = 0 → EarliestWakeTime = 10:00`; next day uses the fixed 05:00 wake. Stamina = 0 still prevents work and retains the existing automatic branch-closure effect.
- **Resolved by owner approval (2026-11-18):** if required preparation is incomplete at Scheduled Opening Time, the branch remains closed and opens at the next hourly boundary after preparation is complete and all other opening conditions are met.
- Exact preparation duration/capacity interaction and partial preparation / unfinished batch carry-over across days remain unresolved.

### Scope safeguards

- No new ingredient, recipe, quality, price, demand, queue or accounting formula.
- No new balance values.
- No GameState or executable implementation.
- No travel or minute-level simulation.
- `01_CHARACTER_AND_TRAITS.md` and `06_BALANCE_CONFIG_V1.md` are referenced but not modified; existing trait and balance values remain authoritative.

### Validation basis

- Based on current `main` after merged AUM2-CHG-013 (`84c4ce0a196230bf9ff719074f2deae37268dc43`).
- PR #9 merged at `24f33d5b958f93d8f9e176007a8cac7d06fa83bc`; the approved daily routine / preparation specification is current on main. Runtime integration remains pending.

### Owner decisions added after initial PR review

- 2026-11-18: Owner approved removing the delayed-wake exception `Stamina = 0 → EarliestWakeTime = 10:00`; the next day follows the fixed 05:00 routine. Stamina = 0 continues to prevent further work and trigger the existing branch closure.
- 2026-11-18: Owner approved the Preparation Readiness Gate; if required preparation is incomplete at Scheduled Opening Time, the branch remains closed and can open at the next hourly boundary after preparation is complete and all other opening conditions are met.
- 2026-11-18: Owner approved sleep from 00:00–05:00 as 5 hours; the existing `+10 Stamina per sleep hour` rule restores 50 Stamina per night, capped at 100. Market/procurement is not sleep and restores no Stamina.
- Partial preparation / unfinished batch carry-over across days and exact preparation duration/capacity remain unresolved.
---

## AUM2-CHG-015 — Reconcile Change Log Status for Merged CHG-013 and CHG-014

**Date:** 2026-11-18  
**Files:** `AUM2_CHANGELOG.md`  
**Sections affected:** Current status register; status interpretation for CHG-013 and CHG-014.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Before

- CHG-013 and CHG-014 status cells were hard-coded as `IN_REVIEW` even though PR #8 and PR #9 had merged into `main`.
- The unresolved list for CHG-013 still included Stamina recovery, which CHG-014 subsequently resolved.

### After

- Both merged records use the required conditional `MERGE-GATED` notation; their effective status is CURRENT on main.
- CHG-013 unresolved items no longer list Stamina recovery as unresolved; preparation duration remains unresolved.
- Historical CHG-013 and CHG-014 records remain intact; this is a new correction record, not a rewrite of their history.

### Reason

Comply with `05_CURSOR_AGENT_RULES.md` Sections 21.6 and 23.13: merged changes are CURRENT on main and a hard-coded incorrect status must be corrected through a new Change ID.

### Validation

- Verified PR #8 and PR #9 are merged.
- Based on main after CHG-014 merge: `24f33d5b958f93d8f9e176007a8cac7d06fa83bc`.
- Change Log only; no gameplay, balance, code, or specification mechanics changed.
- PR #10 merged at `b803485a65273b4285c54c09a052be259203b08f`; the status-reconciliation record is current on main.

**Intentionally not changed:** all active gameplay specifications, engine code, balance values, datasets, and prior Change Log records.
---

## AUM2-CHG-016 — Daily Closing & Accounting Integration

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `03_SIMULATION_AND_FINANCE.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** Project Overview pointer; new Daily Closing sequence and debt settlement integration in `03`; Daily Closing UI/Save boundary in `04`; status register and this record.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Before

- `03` defined P&L, Cash Flow, Balance Sheet, debt interest, payment priority, Late Fee, waste, equipment assets and Daily Report separately.
- Automatic end-of-day debt settlement was not explicitly defined.
- The relationship between the Late Fee trigger at end of day and its position in the existing payment priority was not sequenced.
- `04` defined Auto Save after day close and 7-day internal snapshots but did not define the Accounting validation handoff.

### After

- At 24:00, all branches stop; operating records and inventory are finalized; expenses and daily interest are accrued.
- Available Cash after the day's actual cash movements is used for automatic debt settlement in the existing priority order.
- Payment can be partial; when Cash is exhausted, settlement stops and lower-priority obligations remain unpaid. Cash cannot become negative.
- Existing Late Fee is paid at priority 3; a new 100 THB Late Fee is assessed after settlement if scheduled obligations remain unpaid and is available for payment in the next closing cycle.
- Additional principal remains voluntary and requires an explicit player instruction; remaining Cash is not automatically swept into principal.
- P&L, Cash Flow and Balance Sheet retain their existing formulas and are reconciled before Daily Report and Auto Save.
- Daily Report retains the existing approved metrics and drill-down sections.

### Reason

Provide one deterministic end-of-day sequence, avoid double-counting expenses/cash movements, and make the already-approved debt payment priority executable without creating new financial formulas.

### Owner authorization

- Owner selected Automatic Debt Settlement: at daily close, use available Cash and allocate payments according to the existing debt priority.
- All existing accounting formulas, 15% annual interest, 100 THB Late Fee, no-depreciation V1 rule and accounting invariants are preserved.

### Sources

- `03_SIMULATION_AND_FINANCE.md`: Loan Interest, Overdue Debt, Late Fee, Accounting, Equipment Assets, Waste and Daily Report.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: Save System, GameState, Simulation Engine return contract.
- `05_CURSOR_AGENT_RULES.md`: Sections 11–14 and 21–23.
- `06_BALANCE_CONFIG_V1.md`: Debt / Accounting / Assets V1; Utilities and Equipment Operating Cost V1.

### Unresolved / deferred

- Payroll / Repairs / other operating obligations settlement timing where not specified.
- Player instruction amount and UI for voluntary extra principal payment.
- Currency rounding / precision policy for daily interest.
- Auto Save failure recovery and GameState migration.
- Intra-hour branch closure Queue / Order handling remains outside CHG-016.

### Validation

- Based on current `main` after merged CHG-015 (`b803485a65273b4285c54c09a052be259203b08f`).
- Documentation-only; no accounting formula, Balance Config value, Engine code, GameState schema or Save implementation changed.
- PR diff must be reviewed before merge.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `05_CURSOR_AGENT_RULES.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, all game code, all balance values and datasets.
---

## AUM2-CHG-017 — D01 Core Mechanics Alignment and Legacy Retirement

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Before

- CHG-009 target D01 rules coexisted with legacy six-segment data, PriceFactor exponent/clamp, Repeat Customer Pool, Customer Satisfaction / Quality Experience, old Reputation formula, daily Marketing Actions and decimal AverageBasket values.
- `04` GameState and engine sequence still stored Repeat Customer Pool and post-purchase Satisfaction / Repeat logic.
- `06` still contained active-looking V1 values for Customer Satisfaction, Repeat Pool, Reputation, Marketing and decimal Basket Generation.
- `07` readiness audit reported 111 checks and READY for an earlier baseline without validating the later D01 redesign.
- `08` still described post-purchase Quality Experience → Customer Satisfaction.

### After

- Reassert the approved D01 PriceNum / PriceDen, Competition, Reputation and SeededIntegerAllocation rules from CHG-009 as the target mechanics.
- Add the previously owner-approved QualityTarget + Linear Quality Factor as a **Balance Test prototype only**; no permanent QualityTarget / QualityTolerance values are introduced.
- Record the approved E unit: percentage Demand reduction per +10% of MarketReferencePrice. Historical trial E values are explicitly not permanent Balance Config.
- Mark the legacy six-segment dataset, exponent PriceFactor / clamp, Repeat Pool, Satisfaction / Quality Experience, old Reputation formula, daily Marketing actions and decimal Basket averages as legacy / removed for D01 target.
- Keep Food Quality and MarketReferencePrice from file 08. Remove only the separate post-purchase Customer Satisfaction / Quality Experience path.
- Update GameState / engine flow references to remove Repeat Customer Pool and Satisfaction; do not invent new segment IDs or dataset values.
- Clarify that the previous 111-check audit applies only to its historical baseline and does not certify D01 integration.

### Reason

Prevent Cursor from combining approved D01 target mechanics with incompatible legacy V1 formulas and data. Preserve the already-approved Food Quality / Market Reference Price system while removing the separately cancelled Satisfaction / Quality Experience and Repeat Pool systems.

### Owner approval basis

- User-approved CHG-009 target D01 design: 12 Segments; unrestricted SetPrice; segment-specific linear price response; integer formula; Competition / Reputation applied once; SeededIntegerAllocation; no separate Repeat Customer Pool; integer Customer / Order / Product Units; partial Order fulfillment allowed; Advertising / Marketing subscriptions.
- User decision 2026-11-16: remove Customer Satisfaction and Quality Experience; retain Food Quality / MarketReferencePrice; use Quality Preference for the 12 Segments; retain Reputation.
- User decision 2026-11-16: approve QualityTarget + Linear Quality Factor only as a prototype for Balance Testing, not a permanent formula or permanent values.
- Current `02` remains authoritative for D01 formula structure; current `08` remains authoritative for Ingredient / Recipe / Food Quality and MarketReferencePrice.

### Unresolved / deferred

- 12 Segment IDs and full segment data.
- E values for all 12 Segments; prior trial values are not permanent.
- QualityTarget / QualityTolerance per Segment and final Quality Preference factor.
- Segment Mix per Location, PurchaseTimeProfile, BasePurchasePropensity and ProductPreference.
- QueueTolerance and integer BasketDistribution.
- Reputation update sources / item score values beyond confirmed D01 rules.
- Advertising / Marketing Subscription catalogue, aggregation into A, compatibility, end-of-day accounting and unpaid shutdown handling.
- Save migration and full D01 Balance / Golden Test validation.

### Validation

- Based on main after CHG-016 merge: `c65277191a81d2945162f0a66023b8d3977a6be1`.
- Documentation-only. No code, Engine, GameState migration, Balance Config final values or dataset values are implemented.
- Full diff must be reviewed before PR merge; no unrelated files are in scope.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `03_SIMULATION_AND_FINANCE.md`, `05_CURSOR_AGENT_RULES.md`, Game Engine code, final Segment / Location datasets, permanent E / Quality Preference values, Subscription balance and Save migration.
---

## AUM2-CHG-018 — Approve Stable IDs for the 12 Customer Segments

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Sections affected:** D01 status pointer; approved 12 Customer Segments; D01 target data schema; Change Log status register and this record.  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Before

- CHG-017 approved the 12 Customer Segment names but explicitly left their stable Segment IDs unresolved.
- `04` instructed implementation not to infer IDs and still described all 12-Segment IDs as unresolved.
- `00` described CHG-017 as pending review.

### After

- The following 12 stable IDs are approved and mapped one-to-one to the existing Thai Segment names:
- `school_student` — นักเรียน
- `white_collar` — พนักงานออฟฟิศ
- `blue_collar` — ผู้ใช้แรงงาน
- `lower_income_family` — ครอบครัวชนชั้นล่าง
- `middle_income_family` — ครอบครัวชนชั้นกลาง
- `food_enthusiast` — นักชิม
- `health_conscious` — คนรักสุขภาพ
- `tourist` — นักท่องเที่ยว
- `homemaker` — แม่บ้าน
- `university_student` — นักศึกษา
- `wealthy_family` — ครอบครัวเศรษฐี
- `senior_citizen` — ผู้สูงอายุ
- IDs use lowercase `snake_case`; they are stable identifiers for data / Save references. Display names remain Thai.
- Legacy six-Segment IDs remain historical only and must not be reused for the 12-Segment model.
- `00`, `02` and `04` now distinguish approved IDs from still-unresolved behavioral and location-specific data.

### Reason

Give the approved 12 Customer Segments stable, unambiguous identifiers before building Segment datasets and Save references. Correctly distinguish `white_collar` (office workers) from `blue_collar` (manual / labor workers).

### Owner authorization

- Owner reviewed the proposed mapping and confirmed the correction: `white_collar` = พนักงานออฟฟิศ; `blue_collar` = ผู้ใช้แรงงาน.
- The other ten proposed IDs were accepted unchanged.

### Unresolved / deferred

- Segment Mix per Location.
- Price Response E for each Segment.
- PurchaseTimeProfile, BasePurchasePropensity and ProductPreference.
- QualityTarget / QualityTolerance prototype values.
- QueueTolerance and integer BasketDistribution.
- Advertising / Marketing Subscription data and accounting.
- No behavior or Balance value is set by CHG-018.

### Validation

- Based on main after merged CHG-017 (`f5a2f09d607baed1624b52a359aa1a3a1a58eb6f`).
- Documentation-only; no gameplay formula, Balance Config value, Engine code or Save migration changed.
- The 12 IDs are unique, lowercase snake_case and mapped one-to-one to the approved Thai names.
- Full Diff review and PR merge remain pending.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `03_SIMULATION_AND_FINANCE.md`, `05_CURSOR_AGENT_RULES.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, game code, behavioral values and datasets.
---

## AUM2-CHG-019 — Location-independent Integer Population and Potential Market Demand Allocation

**Date:** 2026-11-18  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Define the target Location population input and integer allocation from daily Segment population to hourly population and Potential Market Demand, without requiring a fixed Location catalogue or count.

### Before

- The legacy Location data used hourlyTraffic and Segment Mix, while the target 12-Segment model had no approved per-Location population schema.
- The former Potential Market Demand formula included PurchaseTimeProfile, but no target rule defined whether time should be represented by population allocation or a separate purchase-time multiplier.
- The existing D01 SeededIntegerAllocation covered Market Share; it did not define daily-to-hourly population allocation or joint 24-hour Potential Market Demand rounding.
- Existing Location tables still looked like an 18-Location launch catalogue even though the actual Location list and count were not approved.

### After — owner-approved rules

1. **DailySegmentPopulation**
   - Each Location has a daily integer population count for each of the 12 approved Segment IDs.
   - The count represents unique target individuals within that Location/day/Segment.
   - The Location daily population total is derived from the sum of the 12 Segment counts; no separate total input is required.

2. **SegmentHourlyDistribution**
   - Each of the 12 Segments has one shared 24-hour integer-weight profile, reused across Locations.
   - The profile distributes each Segment's daily population to one primary hour only. A person is not allocated to multiple hours in the same day.
   - Weights are non-negative integers and their sum must be greater than zero. CHG-019 does not impose a fixed storage basis or denominator.
   - Use Largest Remainder Method to allocate the integer daily population across all 24 hours. The 24 hourly counts must sum exactly to DailySegmentPopulation.
   - Equal-remainder ties are resolved with Seeded RNG; the exact RNG seed-key composition remains unresolved for integration.

3. **Potential Market Demand**
   - PurchaseTimeProfile is not used as a separate multiplier in the D01 target Demand formula; time is already represented by SegmentHourlyDistribution.
   - EffectiveDemandRate = min(1, BasePurchasePropensity × WeatherDemandModifier). The combined rate is capped at 100% as approved by the owner.
   - Calculate expected Potential Market Demand for all 24 hours using each hour's HourlySegmentPopulation and EffectiveDemandRate.
   - Round the sum of the 24 expected values to the nearest integer, with exactly 0.5 rounded up. Use Largest Remainder Method to allocate that integer daily total back to the 24 hours.
   - Use exact integer numerator / denominator arithmetic, not floating-point customer counts. Equal-remainder ties use Seeded RNG.
   - Each hourly Potential Market Demand must be an integer no greater than that hour's HourlySegmentPopulation; the daily total must not exceed DailySegmentPopulation.

4. **Downstream boundary**
   - ProductPreference still normalizes and allocates existing Potential Market Demand without creating demand.
   - The method for converting Potential Market Demand into integer PotentialProductDemand is not decided by CHG-019 and remains UNRESOLVED. CHG-019 does not approve Largest Remainder or another method for Product allocation.
   - Store Demand continues to use the existing approved D01 SeededIntegerAllocation for Market Share; Price / Competition / Reputation / Advertising must not be applied again after Store Demand.

5. **Location independence**
   - The allocation rules do not define the number, names or geography of Locations.
   - The existing 18 Location entries and 3 × 6 arrangement remain illustrative legacy candidates only, not an approved launch catalogue.
   - DailySegmentPopulation values and SegmentHourlyDistribution weights are not approved Balance Dataset values.

### Owner decisions confirmed

- Use daily population counts per Location and Segment rather than hourly Foot Traffic plus Segment Mix.
- Treat each daily population count as unique individuals within that Location/day; allocate each individual to one primary hour only.
- Use Largest Remainder Method for daily population allocation to 24 hours.
- Cap EffectiveDemandRate at 100% of HourlySegmentPopulation.
- Use Largest Remainder Method for joint 24-hour Potential Market Demand allocation.
- Round the daily expected Potential Market Demand total to the nearest integer; 0.5 rounds up.

### Remaining unresolved / deferred

- Actual Location catalogue, identities and count.
- DailySegmentPopulation values for each approved Location and Segment.
- SegmentHourlyDistribution weights for all 12 Segments; the fixed storage basis is not set by this change.
- BasePurchasePropensity values for 12 Segments × 3 starting business types and the underlying Weather Balance values.
- Exact RNG seed-key composition / stream separation for equal-remainder tie resolution.
- ProductPreference values and the integer allocation method from Potential Market Demand to PotentialProductDemand.
- Cross-Location overlapping population / deduplication.
- Whether one individual may contribute Potential Market Demand to more than one Business Type in the same Location/hour.
- All other Segment behavior values and Balance Testing remain subject to their existing unresolved status.

### Not changed

- No Location names, count, geography, rent, deposit, traffic profile, Segment population values, Competition Tier or launch catalogue approved.
- No Price Elasticity E values, Quality Preference values, ProductPreference values, QueueTolerance, BasketDistribution or final Balance values approved.
- No Product-level integer allocation algorithm approved.
- No Game Engine code, Save schema, GameState, Balance Config or production dataset changed.

### Validation

- Based on main after CHG-018 merge: `117ddfd49b42ec461dff1a8bcd6d85b5a20a88bc`.
- Documentation-only. Arithmetic example checked: daily population 101 distributes to hourly counts 31 / 20 / 25 / 15 / 10; a 3/8 demand rate gives expected daily demand 303/8 = 37.875, rounded to 38 and allocated as 12 / 7 / 9 / 6 / 4.
- Reviewed branch diff: exactly four intended files changed (`00`, `02`, `04`, `AUM2_CHANGELOG.md`); no unrelated files changed.
- Verified the synthetic integer-allocation example and invariants for daily totals, hourly population caps, and integer-only outputs. No Engine tests were run because this is documentation-only.
- Project owner must review the PR before merge.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `03_SIMULATION_AND_FINANCE.md`, `05_CURSOR_AGENT_RULES.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, Engine code, GameState / Save schema, Location catalogue, Product integer allocation and all final Balance values.

## AUM2-CHG-020 — Location & Market System Consolidated Decision Register

**Date:** 2026-11-19  
**File:** `AUM2_CHG_020_DECISION_REGISTER.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge). Planning / decision-record change only; no active rule in specifications `00`–`08` is amended by this record.

### Purpose

Consolidate the owner's latest Location & Market System handoff and answers already given to D01–D16 so future work uses one durable record and does not repeat resolved questions.

### Before

- Design decisions were distributed across conversation handoffs and earlier D01–D16 questions.
- CHG-019 on main still uses `DailySegmentPopulation`; the Traffic model had not yet been integrated into active specifications.
- Approved directions, proposed examples and unresolved details were not recorded together.

### After

- Added `AUM2_CHG_020_DECISION_REGISTER.md` containing the Province → Market Category → Market Area direction, Traffic rules, 12 Segment handling, family Traffic unit, one-player-branch / one-business-per-area rule, Events, proposed Market Area schema, competition, operating hours, hourly profiles, Procedural Generation, Balance Testing and D01–D16 status table.
- Recorded D06: one family / household counts as one Traffic unit, one Customer and one Order, regardless of household member count.
- Recorded D08: one player branch and one selected business type per Market Area; multiple allowed business types are alternatives, not simultaneous player businesses.
- Recorded hierarchical Province → Category → Area Traffic conservation and the 10,000 average per Market Area, while leaving remainder rules unresolved.
- Marked candidate Categories, Category shares, High / Medium / Low proportions, 3:2:1 Traffic weights, Market Area properties and Balance thresholds according to their actual status.
- Preserved CHG-019 as the active main specification until a later approved Traffic-model change is merged. No active specification wording or Engine behavior is changed by this register.

### Reason

Preserve the owner's latest decisions, prevent superseded Population assumptions from returning, and distinguish approved decisions from proposed values and unresolved mechanics.

### Sources

- Owner-provided `AUM2 — Consolidated Design Handoff` dated 2026-11-19.
- Owner's subsequent confirmations of D06 family Traffic unit and D08 one-business-per-player-branch-per-Market-Area.
- Current main specifications `00`–`08`, `05_CURSOR_AGENT_RULES.md` Sections 21–23, and CHG-019 in `AUM2_CHANGELOG.md`.

### Unresolved follow-up

- Final Market Category list / definitions; province-specific Category shares; integer remainder rules for Category and MarketAreaCount allocation.
- High / Medium / Low proportions, Traffic weights, Tier counts and allocation rules.
- 12-Segment Traffic composition and hourly weights.
- D10 final Market Area schema; D11 Category / business competition mapping.
- D13 hourly Traffic profiles and D14 Global Clock / calendar mapping.
- Procedural Generation Config, Seed hierarchy, stable IDs, Preview, persistence and Save / Load behavior.
- D16 Balance methodology, run count, target ranges and pass / fail thresholds.
- CHG-019 → CHG-021 integration into active specifications, including affected legacy Location / utility / audit references.

### Validation

- Checked latest main SHA before creating this register: `dd24e02459c8b082ced5709d0282d8f1057b5f99`.
- Checked `05_CURSOR_AGENT_RULES.md` Sections 21–23, confirmed CHG-020 is the next unused Change ID, and confirmed no existing CHG-020 branch or open PR.
- Reconciled D01–D16 against the owner-provided handoff and subsequent D06 / D08 confirmations.
- Documentation-only decision register. Active gameplay specifications, Balance Config, Engine code and Save schema are intentionally unchanged.
- Project owner review is required before merge.

**Intentionally not changed:** active specifications `00`–`08`, CHG-019 history, Market Category / Tier / Segment numerical Balance Config, Engine code, GameState, Save schema, generated Market Area data and Product Demand integer allocation.

## AUM2-CHG-021 — Integrate Traffic-Based Province / Market Category / Procedural Market Area System

**Date:** 2026-11-19  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `06_BALANCE_CONFIG_V1.md`, `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Integrate the owner-approved structural direction for a Traffic-based Province → Market Category → procedurally generated Market Area system into the active specifications, while leaving unapproved numerical distributions and generation mechanics unresolved.

### Before

- Active Location target schema used `DailySegmentPopulation` and `SegmentHourlyDistribution` to allocate unique target individuals to one primary hour.
- Active Demand / Engine contracts described a Population-based Location market input.
- The former fixed 18 Location datasets and their six-Segment `hourlyTraffic` / `segmentMix` values remained in the legacy Location sections; `06` still presented 18 Location-ID utility values as active V1 Balance Config, and `07` counted them as current coverage.
- The new Province → Category → Area Traffic model existed only in the CHG-020 Decision Register.

### After

- `00` now identifies the Province → Market Category → Market Area Traffic model as the market-selection direction.
- `02` now defines Province Daily Traffic, province-specific Market Category shares, the 10,000 average Traffic-per-Area planning rule, procedural Market Areas, High / Medium / Low Tiers, proposed Market Area fields, 12-Segment Traffic units, family Traffic units, one-player-branch / one-selected-business rule, hourly Traffic profiles and unresolved allocation boundaries.
- `02` replaces the Population-based Market Area target input with `dailyTraffic` and `segmentTraffic[12]`. Segment Traffic is allocated to 24 hours using the retained `SegmentHourlyDistribution` and Largest Remainder Method. The Potential Market Demand formula retains the 100% rate cap, exact integer arithmetic, Round Half Up and Largest Remainder allocation across 24 hours.
- `02` marks the previous fixed 18 Location records, hourlyTraffic arrays and six-Segment segmentMix values as LEGACY / SUPERSEDED reference only.
- `04` updates the Location / Segment data contract and deterministic Engine flow to Province Traffic → Category → Area → Segment Traffic → hourly Traffic → Potential Market Demand. It explicitly leaves upstream Traffic allocation, Product Demand integer allocation and Procedural Save details unresolved.
- `06` marks the 18 Location-ID Base Utility Usage values as legacy reference only; no generated Market Area utility values are invented.
- `07` clarifies that the old 18/18 utility and Location coverage results apply only to the historical fixed-Location baseline and do not certify the new procedural Traffic market.
- `AUM2_CHG_020_DECISION_REGISTER.md` now identifies CHG-019's Population input as superseded when CHG-021 merges, while retaining the integer-allocation principles that carry forward.

### Owner authorization / source

- Owner-provided Consolidated Design Handoff (2026-11-19).
- Owner-confirmed D06: one family / household = one Traffic unit, one Customer and one Order, independent of household member count.
- Owner-confirmed D08: one player branch and one selected business type per Market Area; multiple allowed types are alternatives.
- CHG-019 approved integer principles carried forward where applicable: integer counts, 24-hour Largest Remainder allocation, EffectiveDemandRate cap 100%, daily Round Half Up, exact integer arithmetic and Seeded RNG tie resolution.
- `AUM2_CHG_020_DECISION_REGISTER.md` merged through PR #15; this PR updates its migration note to reflect CHG-021.

### Explicitly unresolved / not approved

- Final Market Category list, definitions and province-specific Category shares.
- Exact integer allocation / remainder rule for Province → Category.
- MarketAreaCount rounding when ProvinceDailyTraffic / 10,000 is not a whole number.
- Market Area Traffic allocation and High / Medium / Low Tier counts / proportions / relative weights; whether Tier proportions vary by Category.
- Integer allocation of Market Area dailyTraffic into the 12 Segment Traffic values and the numerical Segment Traffic Composition.
- Exact 24-hour SegmentHourlyDistribution weights.
- Generated Market Area rent, deposit, competition mapping, weather exposure, storage, electricity / water and allowedHours values.
- Traffic Event catalogue, numerical modifiers and stacking with WeatherDemandModifier.
- Procedural Seed hierarchy, stable IDs, Preview RNG isolation, persistence boundary, Save / Load versioning and future area generation.
- Integer allocation from Potential Market Demand to PotentialProductDemand.
- D16 Balance methodology, sample size, Seed coverage and pass / fail targets.

### Validation

- Main baseline before CHG-021: `bf5a6ce271848fe312b2df17a0dcf65892009ee9` (after PR #15 / CHG-020 merge).
- Documentation-only. Reviewed the six changed active / audit files and the updated Decision Register for consistent Traffic terminology and source precedence. Checked the arithmetic fixture: 101 Segment Traffic units allocate to 31/20/25/15/10; at a 3/8 rate the expected Demand total is 303/8 = 37.875, Round Half Up gives 38, and hourly Largest Remainder allocation gives 12/7/9/6/4. No Engine tests were run.
- No numerical Market Category shares, Tier ratios, Segment Composition, generated-area Balance values, Engine code or Save schema are introduced.
- The prior 18/18 utility and Location coverage checks are explicitly limited to the historical fixed-Location baseline.
- Project owner review is required before merge.

**Intentionally not changed:** `01_CHARACTER_AND_TRAITS.md`, `03_SIMULATION_AND_FINANCE.md` (existing Global Clock / allowed-hours rules remain), `05_CURSOR_AGENT_RULES.md`, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, Engine code, GameState / Save schema, final Market Category values, numerical Traffic datasets, generated Market Area data and Product Demand integer allocation.

## AUM2-CHG-022 — Approve Market Categories and 70m / 77-Province Traffic Baseline

**Date:** 2026-11-19  
**Files:** `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Record the owner's MC-01 decisions: standard five Market Categories, classification by main Traffic-generating activity, one Category per Market Area, all five Categories in every province, six Category influence domains, and the national / province Traffic baseline derived from the attached 77-province dataset.

### Before

- The five Market Categories were marked PROPOSED and their definitions / boundary rules were open.
- It was not decided whether a Market Area could belong to more than one Category.
- The source and values for Province Daily Traffic were not recorded in the active Category section.
- Category influence domains had been suggested but were not yet owner-confirmed.

### After

- Approved the five standard Categories across every province: Education, Commercial, Community, Industrial and Tourism.
- Approved classification by the main activity generating Traffic; each Market Area belongs to exactly one Category. Mixed-use areas are classified by their main activity and their Traffic is not duplicated.
- Approved that all five Categories must be present in every province. Whether each must have a strictly positive Traffic share and at least one generated Market Area remains unresolved.
- Approved that Category meanings are consistent across provinces while each province has its own Category Traffic composition.
- Approved Category as an input to six systems: Segment Traffic Composition, hourly Traffic Profile characteristics, Competition, Market Events, baseline Rent and Business Eligibility / allowedBusinessTypes. Detailed mechanics and numerical effects remain unapproved.
- Recorded the national game baseline of 70,000,000 daily Traffic units across 77 provinces, with each province's integer value taken from `thailand_population_70m_77provinces.json`.
- Recorded that the source file is adjusted to a 70-million national base, rounded once to 100,000-unit increments, and marks 18 province values as estimates. This is a game Traffic baseline derived from population data, not measured pedestrian counts.
- The source dataset assigns Bangkok 8,900,000, so the earlier 10,000,000 Bangkok illustration remains unapproved and is not used as the province value.

### Reason

Close MC-01 structure and preserve the owner's chosen province baseline before designing Category shares, Area counts and downstream Traffic distributions.

### Sources

- Owner decisions MC-01A, MC-01B, MC-01C, MC-01D, MC-01E and MC-01F in the conversation dated 2026-11-19.
- Owner-provided `thailand_population_70m_77provinces.json` (77 provinces; national total 70,000,000; 18 estimated province values).
- CHG-020 Decision Register and CHG-021 Traffic-based Market System on main.

### Explicitly unresolved / not approved

- Whether all five Categories in every province must have strictly positive Traffic and at least one generated Market Area.
- Province-specific Category Traffic shares and the integer allocation / tie / remainder rule from Province to Category.
- Bangkok Category shares; the previous 15/30/25/15/15 example remains illustrative only.
- MarketAreaCount rounding, Tier distributions, Segment Traffic Composition, hourly profile values, and all numerical effects of Category on the six influence domains.

### Validation

- Checked main baseline before change: `7746e249d5399b9a939ae1a45d266aceceb1433a`.
- Read the complete attached JSON source; metadata reports 77 provinces, total_population 70,000,000, rounding unit 100,000 and 18 estimated provinces.
- Confirmed the province-level `population` values are the integer source values selected for ProvinceDailyTraffic; do not use the rounded `share_percent` fields as allocation inputs.
- Checked that the five Category definitions and MC-01 decisions are represented in both the active Market section and the Decision Register.
- No Category shares, MarketAreaCount rules, Tier ratios, Segment shares or downstream numeric modifiers were introduced.
- Project owner review is required before merge.

**Intentionally not changed:** `00`, `01`, `03`, `04`, `05`, `06`, `07`, `08`, Engine code, Save schema, procedural generation mechanics, Category share values and all Balance Config values.

## AUM2-CHG-023 — Require Positive Traffic and One Market Area per Category in Every Province

**Date:** 2026-11-19  
**Files:** `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Record the owner's MC-02A decision that all five standard Market Categories in every province must each receive positive Traffic and at least one generated Market Area.

### Before

- CHG-022 required all five Market Categories to be present in every province.
- Whether each Category must have positive Traffic and at least one generated Market Area remained UNRESOLVED.

### After

- Every province must contain all five standard Market Categories.
- Each Category must have `CategoryDailyTraffic > 0` and at least one generated Market Area in that province.
- Each province must therefore contain at least five Market Areas in total.
- The 10,000 Traffic-per-Area figure remains a planning average, not a minimum Traffic value for each individual Market Area.
- Exact Category Traffic integer allocation, remainder handling, MarketAreaCount rounding and Category-to-Area count allocation remain UNRESOLVED. Future algorithms must preserve the approved positive-Traffic and minimum-one-Area constraints.

### Reason

Ensure all five market types are represented and selectable in every province, including provinces with smaller Traffic totals, without prematurely deciding the distribution algorithm.

### Sources

- Owner confirmation of MC-02A in the conversation dated 2026-11-19.
- `02_BUSINESS_MARKET_AND_WORLD.md` — Province and Market Category; Market Area generation and Traffic.
- `AUM2_CHG_020_DECISION_REGISTER.md` — MC-01 / MC-02 decision record.
- Owner-provided `thailand_population_70m_77provinces.json`.

### Validation

- Checked the 77-province source dataset: national total 70,000,000; 77 provinces; smallest Province Traffic value 200,000.
- At the 10,000 planning average, the smallest province corresponds to approximately 20 Market Areas before any rounding rule is selected; this is a feasibility check only, not approval of a final MarketAreaCount algorithm.
- Confirmed the 10,000 value is not a per-Area minimum; the rule only requires each Category's total Traffic to be positive.
- No Category shares, rounding rules, Tier values, Segment compositions or per-Area Traffic values were created.
- Project owner review is required before merge.

**Intentionally not changed:** `00`, `01`, `03`, `04`, `05`, `06`, `07`, `08`, Engine code, Save schema, Category shares, Category allocation algorithm, MarketAreaCount rounding, Tier distribution and Segment Traffic Composition.

## AUM2-CHG-025 — Correct Market Area Capacity and Category / Tier Allocation Model

**Date:** 2026-11-19  
**Files:** `00_PROJECT_OVERVIEW.md`, `02_BUSINESS_MARKET_AND_WORLD.md`, `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Correct the active specification and decision record to match the owner's clarified Market Area calculation model, and reconcile stale CHG-021 review wording after PR #16 merged.

### Before

- CHG-021 described 10,000 Traffic per Market Area as a planning average and used `MarketAreaCount ≈ ProvinceDailyTraffic / 10,000`.
- Category Shares were described as allocating Category Traffic, without explicitly allocating the same share of the province's maximum Market Area capacity.
- Tier counts and Traffic Weights were listed as unresolved but their separate roles were not clearly stated.
- `00` and the D01 integration note in `02` still labelled CHG-021 `IN_REVIEW` even though PR #16 had merged.
- The Decision Register retained the average-based formula and the earlier Bangkok 10,000,000 illustration.

### After

- Define `MaxMarketAreaCount = ProvinceDailyTraffic / 10,000`. This is the maximum number of Market Areas available in the province; 10,000 is not an average or a per-Area Traffic minimum.
- The selected 77-province dataset uses 100,000-unit increments, so the province-level division by 10,000 produces whole-number maximum Area capacity for every province.
- The same Category Share allocates both `CategoryDailyTraffic` and the Category's share of `MaxMarketAreaCount`.
- Whole-number CategoryAreaCount values must sum to the province maximum; each of the five Categories must receive at least one Area.
- High / Medium / Low Tier Shares divide each Category's Area count into whole-number Tier Area counts.
- Traffic Weights distribute each Category's Traffic among the Areas in its Tiers; they do not determine the number of Areas.
- All integer remainder / tie methods for Category Area counts, Tier Area counts and per-Area Traffic remain UNRESOLVED. No method is silently selected.
- Update `00` and `02` to identify CHG-021 as CURRENT on main.
- Update the Decision Register and Engine Flow to show Province Traffic → maximum Area capacity → Category allocation → Tier Area counts → Traffic Weight allocation → per-Area Traffic → Segment Traffic.
- The Bangkok baseline is 8,900,000; the option B shares remain only a working draft in unmerged PR #19.

### Reason

Restore the exact sequential calculation model specified by the owner and prevent the 10,000 value from being misinterpreted as an average Traffic target for every Area.

### Sources

- Owner's clarification: Bangkok 8,900,000 Traffic yields a maximum of 890 Areas at one Area per 10,000 Traffic units; Category Shares allocate both Traffic and Area counts; High / Medium / Low split Area counts; Traffic Weights allocate Traffic among those Areas.
- Owner's MC-01E decision and `thailand_population_70m_77provinces.json`.
- Owner's MC-02A decision requiring positive Traffic and at least one Area for each Category.
- Merged PR #16 / CHG-021, PR #17 / CHG-022 and PR #18 / CHG-023.
- `05_CURSOR_AGENT_RULES.md` Sections 11, 21 and 23.

### Validation

- Verified main baseline before this change: `b0a4a9e864b2b8fb1ed1f22be67b3294e8df6b8c`.
- Verified PR #16 is merged; the stale `IN_REVIEW` references in `00` and `02` are corrected to CURRENT.
- Read the owner-provided 77-province dataset: all province population values use 100,000-unit increments; national total is 70,000,000; Bangkok is 8,900,000; smallest province value is 200,000.
- Bangkok maximum Area capacity: 8,900,000 / 10,000 = 890. Smallest-province maximum Area capacity: 200,000 / 10,000 = 20.
- The same Category Share is specified to allocate Traffic and Area capacity. No fractional Area count is accepted; the whole-number allocation method remains open.
- Confirmed High / Medium / Low shares and Traffic Weights remain unapproved; no values such as 10/30/60 or 3:2:1 were activated.
- PR #19 remains open and unmerged; its option B shares remain PROPOSED / WORKING DRAFT, not current main rules.
- No Engine code, Save schema, Balance Config or generated Market Area dataset changed.
- Project owner review is required before merge.

### Current-state reconciliation of earlier Change IDs

- PR #16 / CHG-021 is merged and CURRENT on main; the stale `IN_REVIEW` labels corrected by this change were documentation errors.
- CHG-022 established the five standard Categories, classification rule and province Traffic baseline.
- CHG-023 established positive Traffic and at least one Market Area per Category in every province.
- Earlier Change Log records remain intact as historical records; this entry documents the current reconciled state without rewriting their history.

**Intentionally not changed:** `01`, `03`, `05`, `06`, `07`, `08`, Engine code, Save schema, Category Share values, Category / Tier integer allocation algorithms, Tier proportions, Traffic Weights, 12-Segment Composition and final Bangkok share approval.

## AUM2-CHG-024 — Record Bangkok Category Traffic Share Working Draft

**Date:** 2026-11-19  
**Files:** `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT as a documented working draft on main after merge). The numerical shares remain PROPOSED and do not become approved Balance Config upon merging.

### Purpose

Record the owner's selection of option B as the starting point for designing Bangkok's Market Category Traffic shares, explicitly preserving its status as a working draft rather than a final-approved Balance Config.

### Before

- Bangkok ProvinceDailyTraffic was 8,900,000 from the selected 77-province dataset.
- Category Traffic shares were unresolved; the Decision Register noted the earlier 15/30/25/15/15 illustration as unapproved.

### After

- Added Bangkok working shares: Education 15%, Commercial 30%, Community 25%, Industrial 10%, Tourism 20%.
- Calculated corresponding daily Traffic: 1,335,000; 2,670,000; 2,225,000; 890,000; and 1,780,000 respectively.
- The shares sum to 100%; the integer Traffic amounts sum exactly to 8,900,000.
- Explicitly marked the set PROPOSED / WORKING DRAFT ONLY. It is for Bangkok only, not copied to other provinces, not a final province profile and not an approved Balance Config.

### Reason

Preserve the owner's chosen starting point for the next design discussion without promoting a tentative option into a permanent rule.

### Sources

- Owner's MC-02B response: selected option B as a starting point only, not a permanent approval.
- CHG-022 / CHG-023 current Market Category and province Traffic rules.
- Owner-selected `thailand_population_70m_77provinces.json` baseline, which assigns Bangkok 8,900,000 Traffic units.

### Validation

- 8,900,000 × 15% = 1,335,000.
- 8,900,000 × 30% = 2,670,000.
- 8,900,000 × 25% = 2,225,000.
- 8,900,000 × 10% = 890,000.
- 8,900,000 × 20% = 1,780,000.
- Shares total 100%; calculated Traffic totals 8,900,000; all outputs are whole numbers.
- No active Market Area schema, numerical Balance Config, other-province share, integer allocation algorithm or Engine behavior changed.
- Project owner review is required before merge.

**Intentionally not changed:** `02_BUSINESS_MARKET_AND_WORLD.md`, all active specifications `00`–`08`, Balance Config, MarketAreaCount rules, Tier distribution, Segment Traffic Composition and Engine / Save behavior.

## AUM2-CHG-026 — Retain Two Global Traffic Weight Trial Candidates

**Date:** 2026-11-19  
**Files:** `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT as a record of the testing decision after merge; both numerical candidates remain PROPOSED and not approved Balance Config).

### Purpose

Document the owner's decision to retain both `High:Medium:Low = 3:2:1` and `4:2:1` for comparative testing with rent, sales and business results before final selection. This does not activate either set in the Engine.

### Before

- The Decision Register listed `3:2:1` as an illustrative unapproved Traffic Weight, and no approved two-candidate trial plan was recorded.
- Traffic Weight ratios and per-Area integer allocation remained UNRESOLVED.

### After

- Record two candidate global Traffic Weight ratios, `3:2:1` and `4:2:1`, as parallel balance-testing scenarios only.
- Confirm the already agreed direction: one global Traffic Weight set applies to all provinces and Categories within a scenario; Category Shares and the single Tier Share set per province may differ by province.
- Compare both candidates holding province/category Traffic and Area counts fixed within each pair of runs, with rent, sales and profitability outcomes assessed when the required economic inputs are available.
- Both values remain PROPOSED / TRIAL ONLY; no final numerical Traffic Weight or permanent Balance Config selection is made.

### Reason

Avoid choosing a permanent global ratio from Traffic distribution alone, before considering rent, revenue and downstream business balance.

### Sources and authorization

- Owner's explicit instruction in this conversation (2026-11-19): keep both `3:2:1` and `4:2:1` to test with rent and sales; do not choose a permanent value yet.
- Owner-approved global-versus-provincial scope in MC-03 discussion.
- Current `02_BUSINESS_MARKET_AND_WORLD.md`, Market Area generation and Traffic, and `AUM2_CHG_020_DECISION_REGISTER.md` Section 4.
- `05_CURSOR_AGENT_RULES.md` Sections 21 and 23.

### Validation and unresolved follow-up

- Checked the scope as a documentation-only decision; the two ratios are treated as separate test candidates, not active parameters.
- Confirmed the existing category/area Traffic-conservation constraints are unchanged and both trial sets need the same underlying Area counts and Traffic.
- Actual rent, sales, profit simulations were **not run** in this change; detailed economic assumptions and integer remainder/tie methods are unresolved.
- PR #19 / CHG-024 has since merged into main as a documented Bangkok Category Share Working Draft; its numeric values remain PROPOSED and must not be promoted to final approval by this decision.
- No code, Balance Config, generated dataset, active `00`–`08` specification or Save behavior changed.

**Intentionally not changed:** final Traffic Weight values; province/category Traffic Shares; Tier Share numerical proportions; integer allocation methods; rent/sales/competition mechanics; Engine and Balance Config.

## AUM2-CHG-027 — Confirm Provincial Category / Tier Shares and Global Traffic Weight Scope

**Date:** 2026-11-19  
**Files:** `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Purpose

Finish recording the owner's already-approved MC-03A/MC-03B and global Traffic Weight design choices in the current Market Area specification, while retaining unapproved numerical values as trials only.

### Before

- The active Market spec stated that whether Tier Shares differed by Category was unresolved, and its Bangkok paragraph incorrectly described PR #19 as unmerged.
- The Decision Register allowed provincial Tier differences but did not unambiguously specify one Tier Share set shared by all Categories in each province.
- The active Market spec did not explicitly state that one global Traffic Weight ratio is used across all provinces and Categories per scenario.

### After

- Each province has its own five-Category Share set. Category proportions may differ by province and allocate both Category Traffic and Category Area slots.
- Each province has **one** High/Medium/Low Tier Share set, applied to **all five** Categories inside that province. Tier proportions may differ across provinces but not across Categories within the same province.
- Each test scenario uses **one global** High:Medium:Low Traffic Weight ratio across all provinces and Categories. Candidates `3:2:1` and `4:2:1` remain **TRIAL ONLY**, pending rent/sales/profitability testing and a final owner selection.
- Correct the current Bangkok status: CHG-024 / PR #19 is merged and its option B shares remain documented as a PROPOSED / WORKING DRAFT, not an approved numerical Balance Config.
- Whole-number allocation and remainder/tie methods, numeric Category/Tier Shares, final global Traffic Weight and other Balance Config details remain UNRESOLVED.

### Reason

Reduce specification ambiguity and avoid re-deciding approved scope principles, while preventing any proposed numerical ratios from being silently made executable or permanent.

### Sources and authorization

- Owner's MC-03A response: Category and Tier proportions should reflect province characteristics.
- Owner's MC-03B choice of option A: one Tier Share set per province applied to all Categories, not separate sets per Category.
- Owner's approval of one global Traffic Weight ratio for the full game, with specific values left for later testing.
- Merged CHG-025 (Market Area capacity), CHG-024 (Bangkok share working draft), CHG-026 (two Traffic Weight trial candidates).
- `02_BUSINESS_MARKET_AND_WORLD.md` Market Area generation and Traffic; `05_CURSOR_AGENT_RULES.md` Sections 21 and 23.

### Validation

- Confirmed the already-merged CHG-024 and CHG-026 statuses in GitHub before authoring.
- Aligned the active Market specification, Decision Register and Change Log with the owner's choices.
- No new integer allocation rule or permanent numeric balance value was introduced.
- No Engine, Save, other specifications `00`, `01`, `03`–`08`, Balance Config or generated province dataset changed.
- Review the PR diff and verify merge state on main before declaring CURRENT.

**Intentionally not changed:** MaxMarketAreaCount formula; Category/Area conservation; numerical trial percentages; province dataset; integer remainder methods; permanent global Traffic Weight; rent/sales/competition mechanics; Engine code and Balance Config.

## AUM2-CHG-028 — Correct Remaining Stale Bangkok PR Status in Market Specification

**Date:** 2026-11-19  
**Files:** `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).

### Before

- The remaining legacy summary sentence in the Market Area section said Bangkok option B remained only in unmerged PR #19 and named `3:2:1` alone as illustrative.

### After

- Explicitly state that PR #19 / CHG-024 has merged but Bangkok numeric Category Shares B remain PROPOSED / WORKING DRAFT.
- Explicitly state that `3:2:1` and `4:2:1` are both CHG-026 comparative testing candidates and neither is final Balance Config.
- Keep the five Market Categories approved and the illustrative Tier Shares 10/30/60 unapproved.

### Reason

Correct the last stale status sentence missed by CHG-027 verification without revising historical entries or activating numerical parameters.

### Sources and authorization

- The owner's instruction to close step 1 and reconcile all approved decisions, following approved MC-03 choices.
- Merged PR #19, PR #21, PR #22; `05_CURSOR_AGENT_RULES.md` Sections 21/23.

### Validation and unresolved follow-up

- Replaced exactly one legacy sentence in the active Market Area section; no other active specification lines modified.
- Retained all approved numerical conservation rules and distinct PROPOSED status of the trial values.
- Did not change Balance Config, Engine, other specs, per-province trial values or integer allocation logic.

**Intentionally not changed:** all Market Area mechanics, province dataset, trial ratios/percentages, rent/sales/competition rules and Engine behavior.

## AUM2-CHG-029 — Record Bangkok 20/30/50 Tier Share Working Draft

**Date:** 2026-11-19  
**Files:** `02_BUSINESS_MARKET_AND_WORLD.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_CHANGELOG.md`  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT as documentation after merge; numeric candidate remains PROPOSED / WORKING DRAFT).

### Before
- Bangkok Category Shares B (15/30/25/10/20) were documented as a working draft but the province's High/Medium/Low Tier Share numeric trial set was unselected.

### After
- Record the owner's chosen Bangkok-only Tier Share **High 20% / Medium 30% / Low 50%**, used as **one shared set across all five Categories** under the previously approved MC-03B structure.
- Under Bangkok's maximum 890 Areas, the nominal total is High 178 / Medium 267 / Low 445, before per-Category integer allocation.
- Mark all numeric percentages **PROPOSED / WORKING DRAFT**, not final Balance Config or a province-production profile.
- Preserve Category Share B and the two global Traffic Weight candidates `3:2:1` and `4:2:1` as non-final testing inputs.

### Reason
- Prepare Bangkok's controlled Market Area allocation trials while preserving the owner's instruction not to treat exploratory shares as permanent values.

### Sources and authorization
- Owner's explicit selection in this conversation (2026-11-19) of Tier Share Bangkok option B `20/30/50` as a Working Draft, followed by a request to continue to integer allocation design.
- Existing `02_BUSINESS_MARKET_AND_WORLD.md` Market Area generation and Traffic; consolidated MC-02B/MC-03B/MC-03C Decision Register; `05_CURSOR_AGENT_RULES.md` Sections 21 and 23.

### Validation and unresolved work
- Confirmed exact arithmetic at province level: 890 Areas × 20%, 30%, 50% = 178, 267, 445; sum 890.
- No per-Category Tier Area count allocation has been selected; do not silently implement a remainder or tie algorithm.
- No code, executable Balance Config, Engine, Save, 77-province dataset, financial rules, Category Share values or permanent Traffic Weight changed.
- Next step: propose and approve the integer allocation / remainder / tie algorithm, then evaluate the two Traffic Weight candidates with rent and sales.

**Intentionally not changed:** Existing approved structural rules, numerical Market Area capacity, permanent province datasets, integer allocation rules, Traffic Weight choice, or business balance mechanics.



## AUM2-CHG-030 — Integrate the pre-Cursor Bangkok trial

**Date:** 2026-11-20

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Baseline:** GitHub `main` at `2b7ea878fc476facfae619ba83fda7c15f18f416`, merged PR #24 / CHG-029.

**Sources and authorization:** AUM2_PRE_CURSOR_GOALS.md version 39, goals 1–9 and owner confirmation in the AUM2 project conversation on 2026-11-20. The owner requested that the master specification and Config reflect the closed decisions.

| Files / sections | Before | After |
|---|---|---|
| 00 and 01 — New Game Setup | Loan term and selectable Competition Difficulty | Loan term sets difficulty; rivals belong to the generated area |
| 02 — Market allocation and generation | Province/Category/Area structure existed; exact upstream allocation ties, preview and persistence details open | Exact Category, Tier, Area and Segment allocation; deterministic stable area generation and fixed competitor count |
| 02 and 06 — D01 and trial profile | Partial definitions and incomplete trial data | Bangkok-specific 12-Segment values, menu allocation and expansion, integer Basket, reputation inputs and selected comparison |
| 02, 03, 05, 06 and 08 — fulfilment, equipment and quality | QueueTolerance, wear/failure and separate operating expense in older V1; prototype direct quality factor | Service → production → stock, elapsed equipment life and configured storage, reference-price quality path; actual equipment utility usage |
| 03, 04 and 06 — accounting | Water 5 per unit, precision and subscription settlement open; prior report format | Water 10 and electricity 5, whole-baht postings, two report pages, subscription settlement after existing loan priority |
| 04 — Save System | General end-of-day save and procedural previews | Pin world config and rules per career; preserve confirmed Area snapshot; autosave on area confirmation and validated day close |
| 07 and the decision register — readiness and follow-up | Historical audit and prior open design questions | Track which design decisions were closed and which data/implementation details remain |

The Bangkok profile retains 20/30/50 Tier Share, chooses 3:2:1 as initial trial Traffic weight and uses 9/8/6 rent divisors (Low/Medium/High) for the Commercial comparison. The price-equals-reference scenario is a comparison. Product starting prices remain the player-facing data.

### Validation and remaining work

- Checked all 890 Areas under both Traffic ratios, preservation of Segment/hourly totals, ten trial data tables against the goal record, and the worked rent/deposit, utilities, fulfilment, Subscription and example operating profit arithmetic.
- The design and the comparison do not certify the runtime build. Remaining data includes equipment model lifetimes and storage limits/duration, the expired asset posting counterpart, additional province profiles, and other Subscription combinations.
- No Engine source or release-wide balance is changed by this specification change.




## AUM2-CHG-031 — Integrate owner-approved post-CHG-030 system decisions and refresh readiness

**Date:** 2026-11-21

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Baseline:** Current GitHub main at the time this branch was created. This change is documentation/configuration only; no Engine source code or runtime behavior was modified.

**Sources and authorization:** Owner decisions made in the AUM2 project conversation on 2026-11-21, including equipment/inventory, wholesale seasonality/event, Advertising/Marketing, delivery, depreciation/resale, Save compatibility and daily branch-responsibility clarifications. The owner explicitly requested that all decisions be integrated into the existing Source of Truth and that the original readiness assessment be updated, rather than producing a separate conversation summary.

### Before / after

| Area / files | Before | After |
|---|---|---|
| 01, 03, 04 — Player Responsibility | Branch responsibility could be changed during an active day; Queue cancellation, same-day reopening and Market Share reallocation were left unresolved | Player Responsibility / Manager Assignment is changed only during Daily Preparation and locked from Daily Simulation start to 24:00. No mid-day branch transfer workflow is implemented; transfer-caused Queue / Market Share rules are no longer required |
| 02, 03 — Market visit | Market is accessed through UI with no movement, but the time cost was not explicit in the active daily routine | Every market visit costs 2 Global Clock hours; no walking or travel animation. Example: 05:00 entry → 07:00 exit |
| 02, 04, 06 — Equipment Template / installation | Equipment catalog and capacities existed; per-business mandatory/optional template rules and shared inventory decisions were incomplete | Each business has its own fixed Equipment Template; mandatory equipment is required to open; optional points may remain empty; equipment points do not independently grant upgrades or bonuses. Exact point count and item mapping remain open; owner expects at least 10 points per business |
| 02, 04, 06 — Inventory | Storage was equipment-dependent but central bag and branch warehouse rules were not complete | One central bag stores equipment, ingredients and packaging. Starts at 20 slots, expands one slot at a time to 100; first extra slot 1,000 THB and each next slot costs 500 THB more. Same ingredientId + ingredientOptionId stacks together without quantity limit; different options/qualities remain separate. Equipment uses one slot each. Central-bag ingredients do not spoil across days. Branch warehouse is separate Fresh/Dry, quantity/weight based, batch tracked and FIFO |
| 02, 06 — Storage | Model capacity and duration were not complete | Branch storage remains tied to compatible installed equipment; kg/L capacity and storage duration by Equipment ID remain unresolved |
| 02, 06 — Wholesale Market / Seasonality | Wholesale factor list included Weather Supply; seasonal, supply, trend and daily-noise values were incomplete | Weather is removed from wholesale price. Fruit and plant crops have individual seasonal calendars; meat and grains do not receive automatic SeasonalFactor. Seasonal and ingredient-event factors multiply. Events have defined durations (e.g. 1/3/5/7/10 days), may be forecast or unexpected, and affect ingredient price/supply only—not store Demand/sales. Calendar/factor/Event Catalog values remain unresolved |
| 02, 03, 06 — Advertising | Generic advertising offer and generic A aggregation remained; channel-specific responsibilities were not separated | Flyer: 500 THB/day, A +10% (10,000 → 11,000). Social Media Ads: 2,000 THB/day, Digital Audience +30% of Market Area Traffic and Purchase Intent ×1.20 for that audience. Influencer: 30,000 THB once, Effective Reputation +20 for 30 days. All three may run together; each uses its own designated mechanism |
| 02, 06 — Marketing Strategies | Strategies and discount scope were not fully defined | Menu Promotion: 50 THB/day, selected menu ProductPreference +2. Store-wide Discount: 5/10/15/20% applies to all menus and base customers. Membership: +20% incremental customers, 20% discount only for incremental group, 500 THB/day maintenance; no points/tiers/member database. Membership and general discount never stack on the same customer |
| 02, 06 — Delivery | Delivery audience / family propensity / platform fee not fully integrated | Delivery Audience = 30% of Market Area Traffic, separate from Physical Traffic; all 12 Segments use normal mix; all three family Segments receive +10 percentage points Purchase Propensity; same menu prices as in-store; platform fee 30% of Delivery gross sales |
| 02, 03, 04, 05, 06 — Equipment life / accounting | Equipment purchase was an asset; V1 depreciation was disabled; service-life and expiry posting remained open | Depreciation enabled, straight-line from Original Purchase Price at 0.25%, 0.40%, 0.50% or 1.00% per day. Rate assigned by actual Equipment ID, not generic tier. Depreciation continues while installed or in central bag. Book Value zero stops equipment. Resale price equals current Book Value. Depreciation is non-cash P&L expense and reduces Equipment Book Value |
| 03, 04, 05 — Save compatibility | Save structure, world pinning and snapshots existed; update migration / source preservation requirements were incomplete | Game updates must preserve Careers. Schema migration requires backup before migration; failure must not overwrite source Save. Invalid checksum is rejected. Recovery uses latest valid internal snapshot within 7 days. Preserve Game Seed, pinned World Config/rules, Area snapshots, branches, equipment/inventory, accounting and reports |
| 02, 03, 04, 05, 06, 07 — Readiness | Historical V3 111-check result and original CHG-030 audit did not reflect these new owner decisions | Active specifications and Balance Config updated; 07 now has a post-CHG-031 system/config completeness table. It explicitly separates design completeness from runtime implementation and testing |

### Files changed

- 00_PROJECT_OVERVIEW.md — current CHG-031 pointer and corrected responsibility / integration status.
- 01_CHARACTER_AND_TRAITS.md — supersede mid-day responsibility changes; clarify pre-simulation lock.
- 02_BUSINESS_MARKET_AND_WORLD.md — equipment templates, central bag / branch warehouse, 2-hour market visit, wholesale seasonality/events, channel-specific Advertising/Marketing, delivery and D01 A clarification.
- 03_SIMULATION_AND_FINANCE.md — daily routine, 2-hour market visits, pre-simulation responsibility lock, preparation utility-hours clarification, depreciation/resale/accounting.
- 04_TECHNICAL_UI_AND_BUILD_SCOPE.md — responsibility lock, central bag / warehouse / asset state, Save migration protections and V1 depreciation/event scope.
- 05_CURSOR_AGENT_RULES.md — coding guardrails for the new owner-approved rules and no-double-counting.
- 06_BALANCE_CONFIG_V1.md — depreciation rate options, central bag, storage requirements, packaging cost gap and channel-specific Marketing Balance.
- 07_VERTICAL_SLICE_READINESS_AUDIT.md — historical baseline preserved; post-CHG-031 system/config assessment, seven-dimension readiness matrix and exact open-gap register added.
- AUM2_CHANGELOG.md — this change record and status register.
- AUM2_NEXT_CHAT_HANDOFF.md — durable continuation guide for the next chat, linking to the active Source of Truth and listing resolved decisions, open gaps and the next work order.

08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md and AUM2_CHG_020_DECISION_REGISTER.md were not changed because CHG-031 does not alter the Global Ingredient / Recipe / Food Quality schema or the existing Province / Category / Area allocation decisions.

### Owner-approved values recorded

- Market visit: 2 hours per visit.
- Central Bag: 20 starting slots; 100 maximum; unlock first extra slot 1,000 THB; each subsequent slot +500 THB.
- Flyer: 500 THB/day; A +10%.
- Social Media Ads: 2,000 THB/day; Digital Audience +30% of Market Area Traffic; Purchase Intent ×1.20 for that audience.
- Influencer: 30,000 THB once; Effective Reputation +20 for 30 days.
- Menu Promotion: 50 THB/day; ProductPreference +2 for selected menu.
- Store-wide Discount: 5%, 10%, 15%, 20% across all menus for base customers.
- Membership: 500 THB/day; incremental customers +20%; 20% discount only on incremental customers.
- Delivery: Audience = 30% of Market Area Traffic; family Segments +10 percentage points Purchase Propensity; same price as in-store; platform fee 30% of Delivery gross sales.
- Equipment depreciation: 0.25%, 0.40%, 0.50%, 1.00% per game day, straight-line; exact rate assigned per Equipment ID after catalog review.
- Equipment resale: at current Book Value.
- Save updates: preserve Career; backup before migration; never overwrite valid source on failure; invalid checksum rejected; 7-day recovery snapshot.

### Validation and unresolved work

- Cross-file wording was updated in the active specification files; this does not certify the Game Engine implementation.
- The old 111-check V3 result remains historical only.
- 07_VERTICAL_SLICE_READINESS_AUDIT.md assesses each system across Logic, Formula, Inputs, Config, Output, Validation and current Engine Test evidence. It corrects the earlier audit statement about BasePreparationWaste / BaseFoodExecutionError: these identifiers are explicitly referenced by active Trait formulas in file 01, but their base values are not configured in file 06. BaseOperationalError is likewise referenced by the OPS formula and remains unconfigured.
- The audit records exact remaining gaps for Storage Equipment capacity/duration; Packaging purchase units/prices; per-ingredient seasonal calendars and wholesale factors; effective production capacity / preparation duration; Social Ads / Delivery audience overlap and D01 placement; Membership source/cap; Equipment-ID depreciation mapping; Save migration/recovery implementation; and current Engine tests.
- The previous marketing simulation figures in conversation are illustrative estimates only, not accepted Engine test results. They must not be recorded as runtime Balance Test evidence.
- The neutral D01 A=10,000 is a market-share weight scale, not Traffic or a customer count.
- Existing production patterns remain unchanged: Pork Skewer = Batch during opening; Boxed Meal = planned pre-production by menu; Smoothie = made-to-order. Existing utility formula already counts actual EquipmentOperatingHours during preparation; no new formula was added. Market visits and preparation share the same Global Clock and must not overlap; validating the remaining preparation window is part of GAP-04.
- No Engine source, runtime behavior, Save migration implementation, or automated test result was changed by this documentation PR.

**Intentionally not changed:** D01 Price / Competition / Reputation core formula; CHG-030 Bangkok Traffic allocation and 12-Segment dataset; Ingredient / Recipe / Food Quality rules in file 08; business-specific production patterns; existing utility rates and per-model usage; character/trait mechanics; debt rates and payment priority; no mid-day branch-transfer mechanics; no cloud sync feature.


## AUM2-CHG-032 — Unify the entry point for approved specifications

**Date:** 2026-11-21
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

### Before and after

| File / section | Before | After |
|---|---|---|
| `AUM2_NEXT_CHAT_HANDOFF.md` | Called CHG-031 an unmerged proposal and repeated rules, values and open gaps from the specification | Records the verified CHG-031 merge and directs each new session to current `main`, the source files and the Audit |
| `00_PROJECT_OVERVIEW.md` — opening pointers and specification index | Did not identify `main` at the entry point; three merged design records still said pending review | Links to `main` and the Handoff; removes stale review labels for merged CHG-013, CHG-014 and CHG-016 |
| `07_VERTICAL_SLICE_READINESS_AUDIT.md` — Status and §10 | The current work order was below the historical result and a cross-reference included a nonexistent §14 | Links to current §§11–13 next to Status and fixes the section range in §10 |
| `README_AUM2_LOCAL_SETUP.md` | Foregrounded the November 13 archive and offline Git initialization | Starts with clone or fast-forward of the shared repository, and identifies the Starter Pack and its manifest as historical |

**Reason and authorization** — The owner requested one current source and a consistent path to continue work in Cursor and ChatGPT.

**Sources** — Cursor Agent Rules §§21.6 and 23, Readiness Audit §§11–13, and merged PRs [#8](https://github.com/aumsama/AUM2/pull/8), [#9](https://github.com/aumsama/AUM2/pull/9), [#11](https://github.com/aumsama/AUM2/pull/11) and [#27](https://github.com/aumsama/AUM2/pull/27). CHG-031 is effective on `main` at `de573e5448034f74be8d306eb22089e826497846`. Its existing conditional Change Log entry retains the recorded status convention.

**Validation** — Checked the scoped diff, internal links and Audit section anchors against the repository tree. Compared all out-of-scope specification files and the Audit gap tables with the merged baseline. Audit §§11–13 retain the outstanding first-slice decisions and runtime evidence requirements.


## AUM2-CHG-033 — Record the approved Career opening and multi-branch scope

**Date:** 2026-11-21

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

### Before and after

| Files / sections | Before | After |
|---|---|---|
| 00, 01, 03, 04 — Career opening | Loan term was selected at New Game Setup, and Starting Trait confirmation led to Business Selection | The player selects name, gender and appearance, sees the opening story, confirms Starting Traits, then chooses the debt term at the bank before choosing the first business |
| 01 — Opening art and bank dialogue | Two opening locations with male/female scene art; phone call only | Shared exterior and room backgrounds use the selected appearance in matching poses. Add the author-approved first-person bank dialogue and single-officer illustration with player-selectable repayment plan |
| 01, 04 — Business Selection | Listed the three starting business names | Show current cash and the owner-reviewed descriptions for pork skewers, boxed meals and smoothies, then route the confirmed choice to setup and location selection |
| 01, 02, 03, 04 — Branch ownership / operation | The manager requirement for the former branch was unqualified in files 03/04 | Additional locations can be confirmed and set up before staffing. The existing assignment condition controls trading. An unstaffed original branch may stay closed; applicable rent still accrues |
| 00, 04, 07, Handoff — Build scope | The top-level handoff foregrounded a single-shop first-day proof | The current Bangkok build spans one shop through multi-branch play. A single-shop run remains the initial validation milestone. Company play belongs to a later stage |

**Authorization and sources** — The owner confirmed the continuous first-shop-to-multi-branch scope, setup before staffing, character appearance step, bank meeting after the nine Trait questions, the bank illustration and dialogue, and requested the accumulated changes to be recorded on GitHub after reviewing the business-card copy. Previous authority is the scope and flow on `main` at `8f38930c049449f659c870fb9843756282e8bc55`.

**Validation and follow-up** — Checked the scoped Markdown diff and internal references, the agreement of opening sequence across the active specs, the original bank image blob hash, and the four existing first-day loan amounts. The historical V3 audit remains archived in the same file. Character art for the first two scenes, manager/payroll details listed in the Audit, and runtime tests remain outstanding.


## AUM2-CHG-034 — Province profiles and Market Category Shares

**Date:** 2026-11-22

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** — The national dataset supplied daily Traffic for each province and §17 supplied the Bangkok trial profile. File 06 §18 now records six approved groups, exactly one group per province, and five Category Shares per group. Each province uses its own Traffic total and allocates that total and its location count with the same approved Category Shares. Files 02 and 07 plus the historical Decision Register point to §18.

**Authorization and source** — The owner approved the complete 77-province grouping and the latest five-share table for each group, then requested the conclusion be recorded on GitHub. Allocation follows file 02 at `a87031171221c6fa2f4f95cd9fa47da52ce9b4a7` and the owner-selected 77-province baseline.

**Validation and remaining work** — Match all 77 province names against the baseline and validate each 100% share profile, both allocation sums, minimum one Area per Category, and the Chonburi worked example. Bangkok's existing §17 fixtures remain in effect. Other provincial Tier Shares, Segment composition and applicable Area properties remain GAP-11 inputs. Runtime map generation and tests are outside this documentation change.


## AUM2-CHG-035 — Approved nationwide Area inputs and Location Selection

**Date:** 2026-11-22

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** — CHG-034 recorded six Category Share profiles, with most remaining Area inputs scoped to Bangkok. File 06 §18 now adds Tier Shares, 3:2:1 initial Traffic weights, shared Segment and hourly tables, Category opening hours and basic utility usage, seeded Tier competition, whole-baht rent using divisor 9/8/6 for Low/Medium/High in every Category, and refundable deposit at ten times the rounded rent. File 06 §17 marks its old fixed rates as historical. Files 00, 01, 02 and 04 align the active flow and card data. File 04 specifies responsive portrait layout on phones and tablets including iPad, the three player-facing Tier labels, full details on the location cards, shop name input after location selection and persisted branch/snapshot confirmation. File 07 and the CHG-020 register record the resolved and remaining inputs.

**Authorization and source** — The owner approved these inputs and UI labels in the AUM2 conversation and requested that every additional decision be recorded on GitHub. CHG-034 supplies the group mapping. CHG-030 supplies the Segment tables, opening and base utility fixture. Use the existing allocation, Seed and pinned Save rules.

**Validation and follow-up** — Validate 77 provinces, 385 Category allocations, 7,000 Areas, 70,000,000 daily Traffic units, Chonburi's per-Tier figures and rent rounding. Verify UI labels, selection/naming sequence and the preserved historical inputs. Runtime generation, viewport behavior, Save and remaining non-Bangkok inputs under GAP-11 are separate validation work.


## AUM2-CHG-036 — Equipment purchase, installation and hourly production

**Date:** 2026-11-22

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** — The old catalog grouped models by tier, had no unlocks for installed equipment points, converted pork capacity from skewers and scheduled boxed-meal production before opening. File 02 defines model-specific equipment and point unlocks, immediate install and replacement with a full-bag guard. Files 02–06 align the shared work/model hourly formula in selling units, with one pan, two grills or two blenders per operator for the respective work. All three starting businesses produce during opening. File 04 covers purchase UI and Save state. The Audit and Handoff link the active work and remaining data.

**Authorization and source** — The owner confirmed the purchase, swap and operator rules, moved boxed-meal production into opening hours, deferred actual models and numeric values, and requested the GitHub update. See [Equipment Templates](02_BUSINESS_MARKET_AND_WORLD.md#equipment-templates-and-installation), [Production](02_BUSINESS_MARKET_AND_WORLD.md#production--preparation-policy--core-v1), [UI](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#equipment-purchase-and-installation) and the previous rules on main at `8acf54672c86cd811c67683a01a59240c6280dbf`.

**Validation and follow-up** — Checked the document diff, cross-references and archived rules, and exercised representative capacity and replacement boundaries as specification examples. The actual model catalog, work rates, required combinations, price, per-model properties, slot counts and criteria, business-specific hours and runtime verification remain open.


## AUM2-CHG-037 — Correct wholesale pricing to the owner decisions

**Date:** 2026-11-22

**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** — CHG-031 in [PR #27](https://github.com/aumsama/AUM2/pull/27/files) removed Weather from the wholesale formula but retained three older modifiers and described per-ingredient targeting and possible market event overlap. The active [price formula](02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง) now uses BasePrice × SeasonalFactor × EventFactor. [Balance Config §9.1](06_BALANCE_CONFIG_V1.md#91-wholesale-market-pricing--chg-037) records 0.70 in the eligible harvest season and 1.00 otherwise. A wholesale event uses one percentage for the whole ingredient market, one active event at a time, for its configured duration. One event roll is allowed per day with no active wholesale event. Files 04 and 05 align scope and implementation, and file 07 removes obsolete inputs from GAP-03.

**Authorization and sources** — Owner instructions to integrate all decisions for CHG-031 and to correct stale GitHub rules. The project conversation of 2026-11-21 (Thailand time) confirms standard pricing, harvest effects and event stacking with the harvest factor; decisions 26 and 27 set the market-wide percentage and daily event check. The owner's 2026-11-22 recap limits seasonal eligibility to vegetables and fruit, and specifies seasonality and events as the price changes. Previous spec snapshot: `75c804ed59ebd087d4b61c855c796c0da6e5ee6f`.

**Validation and follow-up** — Reviewed the scoped Markdown diff and checked baseline, harvest-only, event-only and combined-price examples plus event expiry. Seasonal calendar dates, event percentages and durations by event and the daily chance remain config work. The existing runtime feature gate and seven-day history remain in force. No game engine changes.


## AUM2-CHG-038 — Record wholesale purchasing and central-bag checkout

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Change** Document the shop and all-products filters backed by one catalog, one shared cart, and one payment into the central bag. Files 02 and 04 define the flow and file 03 records the purchase accounting. Files 02, 05, 06, 07 and 08 remove standalone skewers from the active purchase and inventory requirements. The pork-skewer selling unit remains a set of five grilled skewers and one portion of sticky rice. The Handoff points to the new purchase flow.

**Authorization and sources** The owner approved the two views and cart checkout in the topic 4 design conversation, specified that starting ingredients were still to be agreed, and rejected separate tracking for minor supplies such as skewers. See [purchase rules](02_BUSINESS_MARKET_AND_WORLD.md#การซื้อสินค้าในตลาดค้าส่ง), [Wholesale Market Screen](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#wholesale-market-screen) and CHG-037 for pricing.

**Validation and follow-up** Checked consistency across recipes, purchase data, the accounting contract and readiness gaps. Checked representative filter, checkout and bag-capacity examples at specification level. Confirm final starting ingredients and recipes, resource prices and missing wholesale-pricing data during catalog work. This change is to specifications.


## AUM2-CHG-039 — Record sell-price and branch-hours screens

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** The initial playable flow listed pricing and operating hours, while the schedule specification left initial branch setup open. File 04 now records the two approved screens. The price screen shows actual unit cost, quality-based reference price, and live unit profit alongside the price input and save action. The hours screen shows the location's allowed window first and saves the opening and closing hours selected by the player. File 03 aligns first-time setup with this flow. The Audit and Handoff identify the applicable specifications and remaining runtime checks.

**Authorization and sources** The owner approved the price screen example and specified that the hours screen shows the location's allowed hours first and lets the player choose their own branch hours. See the [price screen](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#sell-price-screen), [hours screen](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#branch-hours-screen), and [D01 price rules](02_BUSINESS_MARKET_AND_WORLD.md#b-ข้อสรุปที่อนุมัติ--d01-price--market-share--reputation).

**Validation and follow-up** Checked cost, reference price and profit examples, schedule boundaries, diff scope, and source links. Runtime screens, branch schedule integration, copying validation and cross-midnight handling remain separate work.


## AUM2-CHG-040 — Record optional marketing setup and offer controls

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** The initial playable flow listed marketing selection after pricing, and offer costs, effects and settlement were already defined. File 04 now makes marketing an optional action before starting daily simulation and records the approved three tabs, offer states and confirmation controls. The readiness audit links the UI decision to its existing integration gaps.

**Authorization and sources** The owner approved optional entry, three tabs and the interactive screen example in the AUM2 topic 6 discussion. See [screen](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#advertising-and-marketing-screen), [offers](06_BALANCE_CONFIG_V1.md#11-advertising--marketing-v1--chg-031) and [settlement](03_SIMULATION_AND_FINANCE.md#subscription-settlement).

**Validation and follow-up** Checked labels and controls against the approved offers, the diff and cross-references. Runtime UI, D01 channel overlap, Membership allocation and the remaining integration items are tracked separately in GAP-06.

## AUM2-CHG-041 — Hourly simulation screen and transition to Daily Report

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** CHG-013 in [file 04](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#aum2-chg-013--hourly-simulation-ui--engine-integration-boundary-pending-integration) left hourly presentation and skip behavior open. File 03 used **เปิดร้าน**, **ข้ามไปดูผลวันนี้** and referred to a shop animation. The approved [หน้าจอจำลองวัน](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#หน้าจอจำลองวัน-aum2-chg-041) shows the shared clock, progress to 24:00 and each branch's schedule, operating status and actual cumulative sales. [File 03](03_SIMULATION_AND_FINANCE.md#การจำลองวัน) uses the same labels. The summary shortcut removes the display wait and processes all remaining hours in the usual order before Daily Closing.

**Authorization and reason** The owner approved the interactive topic 7 prototype, which demonstrated both the hour-by-hour view and the shortcut. The same day can be inspected as it runs or completed without waiting for the display. The visual example's hours and sales are illustrative.

**Validation and follow-up** Compared the affected sections with CHG-013 and CHG-016 and checked that closing, reports and save refer to their existing contracts. Checked that both paths in the demonstration reached 24:00 with identical branch totals. Runtime integration and display pacing remain to be validated.

## AUM2-CHG-042 — Daily Report screen

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** CHG-016 specified two Daily Report pages and their accounting sources but left the layout open. [File 04](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#หน้าสรุปวัน-aum2-chg-042) presents those pages as two portrait tabs. Opening the report shows operating totals for a selected branch and expandable menu and expense details. The cash and debt tab shows consolidated closing cash, actual debt payments and remaining principal at a glance, with expandable statement details.

**Authorization and sources** The owner approved the topic 8 interactive preview. The two views and expandable details are based on [file 03 §C](03_SIMULATION_AND_FINANCE.md#c-financial-statements-and-daily-report) and the Daily Closing UI flow in file 04. Example figures are for the preview.

**Validation and follow-up** Mapped both tabs to the existing Daily Report fields and checked that the scoped diff preserves the closing flow and Save contract. The preview fixture reconciles branch results, paid cash flow and assets, liabilities and equity. Runtime binding, viewport validation and the next-day action are separate work.

## AUM2-CHG-043 — Continue from the Daily Report to the next day

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** The [Daily Closing UI flow](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#daily-closing-ui-flow) went from automatic saving to the next 05:00 routine without defining the player action. The report now stays open for review. After automatic saving completes, the player can press **เริ่มวันถัดไป** to open the next day's preparation at 05:00 using the state produced by closing.

**Authorization and sources** The owner approved the explicit next-day action in the topic 9 design conversation. The [existing day-close contract](03_SIMULATION_AND_FINANCE.md#a-daily-closing-sequence) supplies the report, saves NextState and sets the next-day routine.

**Validation and follow-up** Checked the transition ordering and scoped diff against CHG-016. The existing Daily Closing, automatic saving, and validation/recovery contracts govern the action. Runtime validation of the button and transition remains part of integration.

## AUM2-CHG-044 — Weight ingredient quality by quantity and revise reference-price steps

**Date** 2026-11-22

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before / after** The prior score counted each actual Ingredient Option without weighting quantity. The global price steps widened at multiple bands above 30 THB. File 08 §13 weights actual option points by consumed quantity divided by the Ingredient's shared reference quantity. The final score adds the main cook's FOOD. Balance Config §15 defines 5 THB per band through 80 THB and 10 THB per band afterward. Files 01, 02, 04, 05 and 07 align their references and validation guidance. The owner further specified naming buyable options by the product sold, with option-specific prices and taste scores. The Thai player-facing term is คะแนนความอร่อย. Generic supplier rows remain arithmetic fixtures while actual buyable options are designed.

**Authorization and sources** The owner confirmed a common ingredient rate across dishes, review of true recipe quantities and ingredients against design target ranges, and the 5/10 THB band steps. See [สูตรถ่วงตามปริมาณ](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน) and [Balance Config §15](06_BALANCE_CONFIG_V1.md#15-global-quality-price-band-v1).

**Validation and follow-up** Rechecked the sample comparisons with the same 100 g pork, fractional score edges and the 80-to-90 THB transition. Recorded the [13-recipe design draft](02_BUSINESS_MARKET_AND_WORLD.md#ร่างเมนู-13-รายการของสามร้าน) and its [20 shared reference quantities](06_BALANCE_CONFIG_V1.md#ปริมาณอ้างอิงร่างสำหรับเมนู-13-รายการ). Checked sample scores and reference-price bands for all 13 recipes. Buyable option names, prices and taste scores, including the four pork cuts, still require approval along with final recipe and reference quantities. Runtime integration and testing remain pending.


## AUM2-CHG-045 — Confirm the meat catalog and revise recipe scoring and reference prices

**Date** 2026-11-23

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Before** CHG-044 retained generic supplier fixtures and weighted their assigned taste points by quantity without rounding each item. Its reference price used five-point bands. File 02 contained both the 100 g draft portions and an older 150 g pork set counted by sticks.

**After** File 06 §14 defines the 40 confirmed options from the meat catalog, with base prices, stars and tags. File 08 §§6–13 defines option selection by tags or exact option ID, the 40/50/60% meat multipliers applied to the actual portion at base price, and rounding up each ingredient before summing and adding the main actor's FOOD. File 06 §15 defines the two-point global bands starting at THB 20 with the approved THB 2/10/15 steps. File 02 records three pork menu variants using 100 g of pork per set and removes the old stick-count recipe from active guidance. Files 01, 04, 05, 07 and the Handoff align their scoring, menu, validation or readiness references.

**Authorization and sources** The owner accepted the meat decisions and the recalculated bands, then authorized updating GitHub after checking coverage. See [catalog](06_BALANCE_CONFIG_V1.md#บัญชีเนื้อสัตว์ที่ยืนยันแล้ว), [recipe draft](02_BUSINESS_MARKET_AND_WORLD.md#ร่างเมนู-13-รายการของสามร้าน), [score calculation](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน) and [reference prices](06_BALANCE_CONFIG_V1.md#15-global-quality-price-band-v1). The approved ingredient and recipe scope covers the meat portion only.

**Validation and follow-up** Checked all 40 catalog rows and 100 g scores against the accepted data, all 250 price bands represented in the calculation sheet, and the latest comparison examples and cross-file references. The example costs and scores of non-meat ingredients are trial inputs. See [GAP-14](07_VERTICAL_SLICE_READINESS_AUDIT.md#112-open-gap-register--exact-carry-forward-work) for full recipe data, GAP-02 for Packaging and GAP-12 for runtime validation.


## AUM2-CHG-046 — Confirm first-day pork menu recipes and the menu/recipe setup flow

**Date** 2026-11-23

**Status** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).

**Files and sections affected**
- `02_BUSINESS_MARKET_AND_WORLD.md`: pork business summary, Global Ingredient Catalog, Recipe rule, three pork menu portions/options, pork shop Dataset.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: new Menu and Recipe Setup Screen and the first playable flow between Equipment Purchase and Wholesale Market.
- `06_BALANCE_CONFIG_V1.md`: approved non-meat option names and unresolved purchase/quality fields; labels in the historical reference-quantity table.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md`: Required Player Flow, Ingredient / Recipe readiness rows, GAP-14 and first-slice work order.
- `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`: one saved Recipe per menu and the exact pork options allowed for pork-skewer recipes.
- `AUM2_NEXT_CHAT_HANDOFF.md`: current decision summary and next work.
- `AUM2_CHANGELOG.md`: this record and status register.

**Before (SUPERSEDED for the pork shop)** CHG-045 recorded 100 g pork portions and left non-meat recipe components, the first-day lineup and the menu/recipe setup interaction unresolved. The UI flow went from equipment purchase directly to wholesale market. The Recipe specification did not state the owner's one-saved-recipe-per-menu rule.

**After (IN_REVIEW)** The first-day pork lineup is all three menus: original, fresh milk and black pepper. Each set uses 80 g pork, 100 g sticky rice and 15 g marinade; the milk variant adds 15 ml milk and the black-pepper variant adds 5 g black pepper. Pork-skewer recipes may choose only pork belly, pork tenderloin or pork shoulder; minced and bone-in pork options remain in the global meat catalog but are not available for these pork-skewer recipes. Each menu stores one current Recipe with its own independently selected Ingredient Options and keeps using it until the player edits it. The menu/recipe setup step now follows equipment purchase and precedes wholesale market.

Approved non-meat option names are ordinary / black / butterfly-pea sticky rice and regular / special marinade. Marinade is generic and can be used with any meat. Milk remains `milk_base`; black pepper is recorded as `black_pepper` and named “พริกไทยดำ”. Rice is one Ingredient with options; marinade is one generic Ingredient with options. Wooden skewers remain outside Recipe, inventory and purchasing. Rice is not split into raw/cooked states and no rice-steaming step is introduced.

**Authorization and sources** The owner explicitly confirmed the three-menu first-day lineup, pork/rice/marinade/milk/black-pepper quantities, the three allowed boneless pork options, the rice and marinade option names, independent option selection per menu, one saved Recipe per menu until edited, and the menu-setup sequence after equipment and before wholesale. Sources: files 02, 04 and 08 as updated in this change; CHG-045 meat catalog in file 06 §14 remains unchanged.

**Validation and unresolved follow-up** Cross-file wording and flow were checked against the current Global Ingredient Catalog / Ingredient Option structure. No purchase prices, shelf lives, non-meat Quality Points, new option IDs, black-pepper purchase unit, packaging purchase values, or sell prices for the two variants were invented. `pork_marinade` retains its existing Ingredient ID while its generic use is clarified. The historical CHG-045 arithmetic examples and CHG-044 reference quantities are marked as non-current for recipe portions. Runtime UI, inventory, cost, quality-score and Save integration tests remain pending.

## AUM2-CHG-047 — Set revised Global Quality-Price Band

**Date** 2026-11-23

**Original status at creation: PROPOSED. Final status: CURRENT on main after PR #43 merged at `e640100421f06952091b026784a807802da58fb0`.**

**Files and sections affected**
- `06_BALANCE_CONFIG_V1.md` §15: append a clearly separated proposed alternative; preserve the CHG-045 table as the active V1 table.
- `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` §19: identify the alternative as PROPOSED and explicitly retain CHG-045 as current.
- `AUM2_CHANGELOG.md`: register and document this proposal.
- `AUM2_NEXT_CHAT_HANDOFF.md`: record the proposed status and the next comparison task.

**Before** CHG-045 defines the current band schedule: 1–2 starts at THB 20; +THB 2 per 2-point band through score 70; +THB 10 per band for 71–120; +THB 15 per band from 121 upward.

**After (PROPOSED only)** The initial draft used 1–2 starts at THB 20; 3–50 +2; 51–120 +5; 121–200 +10; 201+ +15. This initial draft was superseded by the owner's later revision. The band calculation remains `ceil(FinalFoodQualityScore / 2)`. The proposed prices at transition points are 49–50 = THB 68, 51–52 = THB 73, 119–120 = THB 243, 121–122 = THB 253, 199–200 = THB 643 and 201–202 = THB 658.

**Authorization and sources** The owner explicitly asked to try the alternative thresholds and then asked to record the values for now. The current CHG-045 schedule in file 06 §15 and the authoritative scoring / reference-price path in file 08 §§13 and 19 remain the comparison baseline.

**Validation and unresolved follow-up** Checked the 2-point band arithmetic and continuity at all four thresholds. The owner subsequently selected revised bands and PR #43 merged them. Current schedule: 1–2 = THB 20; 3–50 +3; 51–100 +5; 101–200 +10; 201+ +15 per 2-point band. Boundary prices: 49–50 = 92; 51–52 = 97; 99–100 = 217; 101–102 = 227; 199–200 = 717; 201–202 = 732. The active rule is in Balance Config §15.

**CHG-047 owner revision (2026-11-23):** The owner selected the revised bands for the pork-menu balance trial: 1–2 = THB 20 starting price; 3–50 = +THB 3 per 2-point band; 51–100 = +THB 5; 101–200 = +THB 10; 201+ = +THB 15. This replaces the earlier CHG-047 draft bands (3–50 +2; 51–120 +5; 121–200 +10). PR #43 merged into main at `e640100421f06952091b026784a807802da58fb0`; CHG-047 is CURRENT and supersedes the CHG-045 price staircase.


## AUM2-CHG-048 — Pork-shop Balance and Impact multipliers

**Date** 2026-11-23
**Status** CURRENT on main after PR #44 merged at `3759545f4147982f703bf85eb108055988049978`.

**Owner-selected trial BasePrices / stars:** pork belly 155 THB/kg ★; pork tenderloin 150 THB/kg ★; pork shoulder 135 THB/kg ★. Ordinary sticky rice 20 THB/kg ★; black sticky rice 35 THB/kg ★★; butterfly-pea sticky rice 60 THB/kg ★★★. Regular marinade 40 THB/kg ★; special marinade 80 THB/kg ★★. Milk 35 THB/L ★. Black pepper 300 THB/kg ★.

**Units and recipe portions:** solids purchased kg and used g; liquids purchased L and used ml. Pork 80 g, rice 100 g, marinade 15 g; milk menu adds 15 ml; black-pepper menu adds 2.5 g.

**Scoring:** ★=0.40, ★★=0.50, ★★★=0.60. Impact is 1× for meat and rice, 5× for marinade, milk and black pepper. Apply `ceil(BasePrice × actual quantity ratio × starMultiplier × impactMultiplier)` per ingredient, then sum and add FOOD. Impact affects score only, never ingredient cost or stock. Trial FOOD=5.

**Per-serving ingredient costs:** belly 12.40 / tenderloin 12.00; ordinary rice 2.00; black rice 3.50; butterfly-pea rice 6.00; regular/special marinade 0.60 / 1.20; milk 0.525; black pepper 2.5 g 0.75 THB. Packaging and operating expenses excluded.

**Reference prices:** use the current CHG-047 Global Quality-Price Band on main (PR #43 merged). For 36 combinations with FOOD=5: original 13–17 points / THB 38–44; milk 15–19 / THB 41–47; black pepper 15–19 / THB 41–47.

**Outstanding:** packaging cost GAP-02, equipment-based storage GAP-01, runtime integration and Save/load validation.

## AUM2-CHG-049 — One-time post-merge documentation reconciliation

**Date** 2026-11-23  
**Status** CURRENT on main. Documentation-only correction; no new gameplay decisions.

**Source of truth verified:** PR #43 merged at `e640100421f06952091b026784a807802da58fb0`; PR #44 merged at `3759545f4147982f703bf85eb108055988049978`. Main before this reconciliation was `3759545f4147982f703bf85eb108055988049978`.

**Corrections:** CHG-047 / CHG-048 register statuses set to CURRENT; initial CHG-047 draft thresholds retained as superseded history; revised CHG-047 table made the only active price table; pork pepper quantity corrected to 2.5 g; milk unit L and pepper unit kg; obsolete 1 ml = 1 g conversion removed; Impact clarified as score-only; GAP-14 and Handoff aligned with merged status and remaining implementation tasks.

No new Balance values were introduced. The owner-selected CHG-048 BasePrices, stars, Impact, recipe portions and FOOD=5 trial were preserved.


## AUM2-CHG-050 — Final cross-file consistency verification

**Date** 2026-11-23  
**Status** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Scope:** Documentation-only final consistency pass. No new gameplay decisions, BasePrices, stars, Impact multipliers, recipe quantities or price-band values were introduced.

**Corrections:** Clarified the catalog unit note (solids purchase kg/use g; milk purchase L/use ml); labelled the CHG-045 price table HISTORICAL / SUPERSEDED and pointed to CHG-047 as the only active table; clarified FOOD=5 as the calculation assumption for the 36 recipe combinations; updated CHG-045 / CHG-046 remaining-work notes to reflect CHG-046 / CHG-048 decisions already merged; added CHG-049 and CHG-050 to the current status register.

**Validation:** Current main was `fdc9ab16b8c784e60a48772246cdad3d07505348`. PR #41, #43, #44 and #45 were verified merged. Balance values and calculation examples were not changed. Remaining work continues under GAP-01, GAP-02, GAP-12, GAP-14 and Product ID / starting sell-price items described in files 02, 06 and 07.


## AUM2-CHG-051 — Close final handoff status wording

**Date** 2026-11-23  
**Status** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Scope:** Documentation-only closure of the final handoff status and labels. No gameplay or Balance changes.

**Corrections:** Handoff now records CHG-050 as CURRENT after PR #46 merged; Balance Config identifies the pork Balance as selected rather than merely experimental and labels the current purchase-unit column accurately. CHG-050 status register now reflects the actual merge SHA `8ed98cc75c88420d330f1bd95d87f1a919381d46`.


## AUM2-CHG-052 — Register final handoff status correction

**Date:** 2026-11-23  
**Status:** CURRENT on main after PR #48 merged at `3d34048c3dbf980d97bbd39eb4ec79c32636ada2`.

**Actual PR scope:** PR #48 added the CHG-051 row to the Current Status Register in `AUM2_CHANGELOG.md`. It did not add a separate gameplay or Balance rule.

**Validation:** Compared PR #48's merged diff with the resulting main file. The register entry now records CHG-051. No specification or Balance values changed.

## AUM2-CHG-053 — Register the PR #49 status-register correction

**Date:** 2026-11-23  
**Status:** CURRENT on main after PR #49 merged at `23dd7dde57eb9bf1ce38b561e26e389af1149095`.

**Actual PR scope:** PR #49 was titled `AUM2-CHG-053: Register final status-register correction`. Its only changed file was `AUM2_CHANGELOG.md`; its diff added the CHG-052 row to the Current Status Register. The PR did not add a CHG-053 row or a separate gameplay/specification decision.

**Record clarification:** This entry documents the actual administrative change made by PR #49. It does not claim that PR #49 implemented a new game rule. The missing CHG-053 register/history entry is corrected by this documentation reconciliation.

**Validation:** Compared PR #49 metadata, merged commit and exact diff with main. PR #49 merged at `23dd7dde57eb9bf1ce38b561e26e389af1149095`.

## AUM2-CHG-054 — Reconcile documentation after PR #49

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files and sections affected**
- `AUM2_CHANGELOG.md`: current header, CHG-053 / CHG-054 register entries and detailed records for CHG-052 / CHG-053 / CHG-054.
- `AUM2_NEXT_CHAT_HANDOFF.md`: update through PR #49 and identify remaining confirmed gaps.
- `06_BALANCE_CONFIG_V1.md` §14: clarify that the opening draft statement applies only to the 40-item meat catalog and does not describe the owner-selected pork-shop options recorded by CHG-048.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md` §§11, 11.1, 11.2 and 13: distinguish completed owner-selected pork Balance from remaining runtime integration, packaging, storage and unconfirmed Product data.

**Reason:** PR #44 / CHG-048 already records selected purchase BasePrices, stars, Impact multipliers, purchase units and recipe quantities for all seven non-meat pork-shop options. The Audit summary and implementation order still described those selected options as missing purchase/score data. PR #47–#49 were merged, but Handoff and Change Log did not fully record the resulting state.

**After:** The selected pork-shop Balance is identified as approved/current documentation. GAP-14 remains for runtime integration, purchase/stock validation and Save/Load tests. Packaging remains GAP-02; Storage Equipment capacity and duration remain GAP-01; milk and black-pepper menu Product IDs and starting sell prices remain unresolved in file 02. Other businesses' menus remain drafts.

**Not changed:** No approved BasePrice, star, Impact, quantity, formula, Product ID, starting sell price, packaging price, equipment value or gameplay rule was invented or changed. No Runtime or Cursor development was started.

**Validation:** Checked PR #41–#49 merged states and diffs; compared active CHG-048 data in files 02 / 06 / 08 with readiness statements in file 07. PR #50 merged at `1aacac3f050b921dc0ed05aff868781dc1cf3b73`. PR #51 merged at `3b92f0e455183cbc90f9c9a11be2229d96aa2b1f` to update the Handoff's CHG-054 status after PR #50. Current main at this validation: `3b92f0e455183cbc90f9c9a11be2229d96aa2b1f`.


## AUM2-CHG-055 — Complete full-repository cross-file audit corrections

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected:** `07_VERTICAL_SLICE_READINESS_AUDIT.md`, `AUM2_CHANGELOG.md`, `AUM2_NEXT_CHAT_HANDOFF.md`.

**Corrections:** The business-readiness matrix now distinguishes the confirmed first-day pork-shop recipes from the still-draft boxed-meal and smoothie menus. The Change Log revision date is current. The Handoff records the verified main SHA and PR #51 / #52 follow-up history.

**Reason:** Full repository review found the phrase “meat portions confirmed, full recipes in draft” under the three starting businesses could incorrectly imply that the confirmed pork-shop recipes were still drafts. Handoff and Change Log metadata also lagged the latest documentation-only follow-up merges.

**Not changed:** No approved game rule, recipe, BasePrice, star, Impact, quantity, Product ID, selling price, equipment value or runtime code was changed. No Cursor development was started.

**Validation:** Reviewed all 18 tracked repository paths at main `d0d05e9bb4a51b2935d740fd272f00fa964c1e1e`, including all 00–08 specifications, Change Log, Decision Register, Handoff, local setup instructions, PR template, Git attributes/ignore rules, manifest and asset path. Rechecked the affected sections after correction. PR #53 merged at `1417d0e052b0efa11ac23ee6147139e6906ada50`; PR #54 merged at `5f61c2779af3ddd53cf7861634e2f78acee23428`; PR #55 merged at `1a474f9316c3e3f0d4b2c9916b9c5d18f4947f5d`; PR #56 merged at `556504136e81f2aad36d233fb545c9c30a5bf576`; PR #57 merged at `8efcee5f229267f0a88ecf103fb6fdcc338c127d`; PR #58 merged at `6a41a37e688ed42211e448b23d33173fd20e3dbb`.


## AUM2-CHG-056 — Finalize current main references after CHG-055 merges

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected:** `AUM2_CHANGELOG.md` and `AUM2_NEXT_CHAT_HANDOFF.md`.

**Corrections:** Change Log header and scope now identify CHG-055 as the latest full-repository audit. Handoff directs the next agent to fetch the live main HEAD instead of relying on a pinned SHA, preventing stale references after later merges; it consolidates the CHG-054/055 follow-up status. CHG-055 validation records PR #53, #54 and #55 merge commits.

**Reason:** PR #53–#58 were merged while reconciling the audit and Handoff. A fixed SHA in Handoff becomes stale after every later merge, so Handoff now directs the next agent to read the live main HEAD rather than treating a historical SHA as current.

**Not changed:** No gameplay, Balance, Recipe, Product, equipment or Runtime rule/value was changed. No Cursor development was started.

**Validation:** Compared PR #53–#58 merged metadata. PR #56 merged at `556504136e81f2aad36d233fb545c9c30a5bf576`; PR #57 merged at `8efcee5f229267f0a88ecf103fb6fdcc338c127d`; PR #58 merged at `6a41a37e688ed42211e448b23d33173fd20e3dbb`. Handoff now uses live-HEAD lookup rather than a fixed SHA.


**Post-merge record:** PR #59 (`AUM2-CHG-056: Prevent stale main SHA in Handoff`) merged at `ccd1e661980a079c7fb4972d5a1dec59a856ef2b`. It removed reliance on a pinned main SHA in Handoff.

## AUM2-CHG-057 — Make repository-wide information synchronization and documentation auto-merge rules mandatory

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected**
- `05_CURSOR_AGENT_RULES.md`: §2, §21.10, §21.12, §23.8 and new §24.
- `.github/pull_request_template.md`: repository-wide impact search, cross-file validation and merge-authorization checklist.
- `AUM2_CHANGELOG.md`: this record and Current Status Register.
- `AUM2_NEXT_CHAT_HANDOFF.md`: operating instruction for future tasks.

**Owner authorization:** The project owner explicitly authorized the agent to merge documentation work that faithfully implements already-approved decisions and passes validation. New or unresolved material decisions must still be referred to the owner.

**Before:** Rules required relevant-file reading and updates, but did not explicitly require a repository-wide search/classification of every affected reference, numeric rechecks, a recorded cross-file validation result, or a clear owner-authorized documentation auto-merge boundary. The PR template lacked this dedicated integrity checklist.

**After:** Section 24 defines repository-wide information integrity, required validation before and after merge, and the boundary between authorized documentation alignment and material decisions requiring owner approval. Section 2 clarifies that directly affected files are part of the requested outcome, not scope expansion. Sections 21 and 23 and the PR template enforce the same process.

**Not changed:** No gameplay, Balance, Product, Recipe, price, quantity, formula, equipment, architecture or Runtime decision/value was changed. No game development or Cursor implementation was started.

**Validation:** Compared the new rules with existing §1–§23, the Change Log status semantics and the PR template. Checked that documentation auto-merge is explicitly limited to already-approved decisions and that all new/material decisions remain owner-gated. PR #60 merged at `ad5812da79b3d43f73ff24b973a89d433109bfb0`; post-merge verification confirmed §24, the amended §2 / §21 / §23 rules and the PR Template checklist on main.


## AUM2-CHG-058 — Synchronize Change Log, Handoff and local setup instructions after PR #60

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected**
- `AUM2_CHANGELOG.md`: current Change Set header/scope, register, and post-merge records for CHG-056 / CHG-057.
- `AUM2_NEXT_CHAT_HANDOFF.md`: complete recent Change Set map through CHG-057 and PR #60; align freeze and workflow wording.
- `README_AUM2_LOCAL_SETUP.md`: align merge instructions with the owner-authorized documentation auto-merge rule in file 05 §23.8 / §24.

**Before:** The Change Log header still named CHG-056 and its scope stopped at CHG-055. The Handoff omitted CHG-055 and CHG-057, described CHG-056 as PR #53–#58, and did not summarize the PR #59 / #60 outcomes. The local setup guide still said the owner must review and approve every Pull Request before merge, conflicting with the owner's explicit authorization and file 05 §23.8.

**After:** The Change Log identifies CHG-058 as the current documentation synchronization, records the actual PR #59 and #60 merge outcomes, and includes CHG-058 in the register. Handoff maps CHG-054 through CHG-058 to their actual PR ranges and describes the current workflow. README distinguishes documentation-only alignment to approved decisions (Agent may merge after §24 validation) from new/material decisions (owner approval required).

**Owner authorization:** The owner approved the proposed three-file scope and explicitly authorized Agent merge for documentation changes that faithfully implement already-approved decisions and pass validation.

**Not changed:** No gameplay, Balance, Product, Recipe, price, quantity, formula, equipment, architecture or Runtime rule/value was changed. No game development or Cursor work was started.

**Validation:** Verified PR #59 merged at `ccd1e661980a079c7fb4972d5a1dec59a856ef2b` and PR #60 merged at `ad5812da79b3d43f73ff24b973a89d433109bfb0`. Compared current Change Log and Handoff statements with those PR titles, diffs and merge commits. Confirmed file 05 §23.8 / §24 and the PR Template are already merged and authoritative.

**Post-merge record:** PR #61 merged at `519178aa1240ff28a888621186559f874a40774b`.



## AUM2-CHG-059 — Finalize Handoff wording after PR #61

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected**
- `AUM2_NEXT_CHAT_HANDOFF.md`: replace the temporary phrase “recorded in the current PR” with stable merged-state wording for CHG-058 and add this correction.
- `AUM2_CHANGELOG.md`: add CHG-059 to the Current Status Register and record PR #61's actual merge result under CHG-058.

**Before:** Handoff described CHG-058 as “recorded in the current PR”, which became stale as soon as PR #61 merged.

**After:** Handoff states that CHG-058 is CURRENT (PR #61 merged) and describes CHG-059 without referring to an open/current PR. The Change Log records PR #61's merge commit and this correction.

**Not changed:** No specification, gameplay, Balance, Product, Recipe, price, quantity, formula, equipment, architecture or Runtime value/rule was changed. No Cursor or game development.

**Validation:** Verified PR #61 merged at `519178aa1240ff28a888621186559f874a40774b`, PR #62 merged at `76ee856f5df075735045fb4000626df107ca8941`, and PR #63 merged at `d216b97de1f99de9804b2878b734d5848f600ae8`. Confirmed the replacement Handoff wording does not depend on the current/open status of a PR and that the Change Log reflects the merged state.


## AUM2-CHG-060 — Complete remaining cross-file status and historical wording reconciliation

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Files affected**
- `02_BUSINESS_MARKET_AND_WORLD.md`: clarify that the CHG-045 arithmetic table is historical and that CHG-048 completed the selected non-meat purchase / scoring Balance for the pork-shop menus.
- `03_SIMULATION_AND_FINANCE.md` and `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: distinguish merged / approved CHG-013, CHG-014 and CHG-016 specifications from their still-pending runtime integration.
- `06_BALANCE_CONFIG_V1.md` and `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`: scope old CHG-044 / CHG-045 draft wording to historical fixtures and other businesses; preserve historical 5 g black-pepper fixture without presenting it as current.
- `AUM2_CHG_020_DECISION_REGISTER.md`: label D01–D16 status and next-work-order sections as historical through CHG-029; point to current specifications and Readiness Audit.
- `AUM2_CHANGELOG.md`: reconcile CHG-010 / 012 / 013 / 014 / 015 merge records, add this Change Set and record PR #63.
- `AUM2_NEXT_CHAT_HANDOFF.md`: align CHG-059 status and identify CHG-060.

**Before**
- CHG-013 / CHG-014 detail records said “IN_REVIEW — pending owner review; not merged” although PR #8 / #9 are merged; active sections in files 03 / 04 also said “DESIGN / REVIEW PENDING”. CHG-016 active sections said “APPROVED DESIGN — IN_REVIEW” although PR #11 is merged.
- CHG-010, CHG-012 and CHG-015 Change Log validation text still said owner review / PR merge were pending although PR #5, #7 and #10 are merged.
- CHG-045 / CHG-044 historical examples in files 02, 06 and 08 still implied that non-meat purchase / scoring data were unconfirmed, even though CHG-048 approved the seven non-meat pork-shop options.
- The CHG-020 Decision Register's D01–D16 status table and next-work list could be mistaken for current status / instructions despite being a historical record through CHG-029.

**After**
- Merged design records are labelled CURRENT / approved specification, while runtime integration remains explicitly pending. No implementation readiness is implied.
- Historical CHG-044 / CHG-045 examples remain intact but are clearly distinguished from the current CHG-046 / CHG-048 pork-shop recipes and Balance. The historical 5 g pepper row remains only as a test fixture; current pork-shop recipe quantity remains 2.5 g.
- CHG-020 D01–D16 status and work-order sections are explicitly identified as historical snapshots. Current work status remains in Readiness Audit §§11–13.
- Handoff and Change Log reflect the actual merged PR sequence through PR #63 and the current CHG-060 reconciliation.

**Not changed**
No approved gameplay rule, BasePrice, star, Impact, recipe quantity, Product ID, starting sell price, packaging price, equipment value, formula, architecture or Runtime code was changed. No new decision was inferred. No Cursor or game development was started.

**Validation**
- Verified PR #5, #7, #8, #9, #10 and #11 merged from GitHub PR metadata.
- Verified PR #61, #62 and #63 merged; current main before this change was `d216b97de1f99de9804b2878b734d5848f600ae8`.
- Compared active pork-shop ingredient options and Balance in files 02 / 06 / 08 against CHG-048 and the 36-combination calculations.
- Searched the tracked specification / history files for the stale review-status phrases and non-meat confirmation wording; preserved explicitly historical values and unresolved owner decisions.


## AUM2-CHG-061 — Integrate owner-approved Shop Layout, Equipment Catalog, Storage and equipment-life rules

**Date:** 2026-11-24  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Owner authorization and sources**
- Owner Decision Package: `Shop_Design_and_UX_UI.txt` and `Equipment_and_Storage_Decision_Package.txt` in `AUM2_Central_Update_Package_2026-11-24(1).zip`.
- Owner clarification in this Central Update conversation: Water Rate remains 10 THB/unit; no Equipment Condition / Wear / Failure system; equipment stored in the Central Inventory Bag does not depreciate; only Book Value = 0 stops an otherwise functional equipment item; pork uses grills only and no rice menu uses a rice cooker or separate rice-cooking Capacity Source.
- Asset reference: `AUM2_Shop_Design_Reference_COMPLETE.zip`, Prototype V12 and its 15 Catalog / Scene image pairs. Prototype remains NOT FINAL ACCEPTED.

**Files affected**
- `01_CHARACTER_AND_TRAITS.md`: remove the obsolete Equipment Condition reference from the FOOD/OPS summary.
- `02_BUSINESS_MARKET_AND_WORLD.md`: add the 15-model Stable ID / Prototype ID catalog, 11 initial Installation Points, Surface compatibility and shop equipment restrictions; specify grill-only pork production and no rice cooker / rice-cooking Capacity Source for any rice menu; distinguish Fresh expiry from Dry no-expiry; correct the equipment service-life and Central Bag rules.
- `03_SIMULATION_AND_FINANCE.md`: accrue depreciation only for equipment installed at a branch; pause it while stored; preserve non-cash accounting and Book Value rules.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: record Shop Overview, Decoration Mode, scene viewport, point interaction, asset presentation, shop naming and Save state without Condition / failed fields.
- `05_CURSOR_AGENT_RULES.md`: guard against stored-equipment depreciation, Condition/Failure mechanics and rice-cooker capacity sources.
- `06_BALANCE_CONFIG_V1.md`: record all 15 model prices, production rates, utilities, Fresh/Dry capacities and durations, asset mapping and per-ID depreciation rates.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md`: reconcile equipment/storage/production/depreciation readiness and GAP-01 / GAP-04 / GAP-08 while retaining runtime gates.
- `AUM2_CHANGELOG.md`: register and detail this Change Set.
- `AUM2_NEXT_CHAT_HANDOFF.md`: update current status and remaining gaps.

**Before (SUPERSEDED where replaced)**
- Depreciation was described as starting on purchase date and continuing while equipment was stored in the Central Inventory Bag.
- A generic limited rate set of 0.25%, 0.40%, 0.50% and 1.00% was described as the only allowed rate set; exact per-ID mapping was unresolved.
- The owner package's earlier §8.3 / §9.4 / AC-06 wording requested Equipment Condition, Condition-based Capacity and Condition Save state; its EQ-T15 expected depreciation while stored.
- A draft boxed-meal equipment sentence listed a rice cooker in addition to a pan.
- Fresh and Dry inventory wording did not consistently distinguish expiry fields and Dry Goods no-expiry behavior.

**After (CURRENT when merged)**
- Depreciation is posted only for equipment installed at a branch at the Daily Closing depreciation posting. It pauses in the Central Inventory Bag and resumes after reinstallation. Accumulated Depreciation and Book Value do not change while stored.
- The exact 15 Equipment-ID rates are recorded: 1.00%, 0.50%, 0.50%, 0.40%, 0.25%, 0.80%, 0.70%, 0.50%, 0.35%, 0.25%, 0.50%, 0.40%, 0.30%, 0.20% and 0.10% for the corresponding grill, refrigerator and cabinet IDs. The sum is 393.50 THB/day only if all 15 are installed and eligible for depreciation.
- No Equipment Condition, wear, failure check, random failure or condition-based Capacity reduction exists. Equipment works at its configured model rate while Book Value is above zero; Book Value = 0 is the only equipment-specific stop condition.
- Pork production uses G01–G05 grills only. No rice cooker, separate rice-cooking step or Rice Cooker Capacity Source exists for pork or any rice-menu business. Boxed-meal work retains the CHG-036 pan limit; rice remains an Ingredient in Recipes.
- Fresh Ingredient batches retain expiry tracking. Dry Ingredient and Packaging / Consumable batches in Dry Storage have no expiry countdown and do not create expiry waste. FIFO remains for stock withdrawal.
- The 11 initial shop points, surface compatibility, Shop Upgrade unlock grouping, Shop Overview / Decoration Mode and asset mapping are recorded. Prototype V12 remains a design reference, not final UI acceptance.

**Not changed**
- Water Rate remains 10 THB/unit as already current in files 03 / 06.
- CHG-046 / CHG-048 Recipe, Ingredient BasePrice, Star, Impact and Food Quality values are unchanged; file 08 is unchanged.
- Packaging purchase unit / price / occupancy, mixed-goods kg/L validation behavior, Shop Upgrade prices/levels/conditions, Decoration prices/bonuses and other-business equipment catalogs remain UNRESOLVED.
- No runtime code, Prototype source code or binary assets are added. No Runtime Integration or Runtime Validation is claimed complete.

**Numeric validation**
- Equipment purchase prices total 117,500 THB across the 15 models.
- Per-ID daily depreciation amounts total 393.50 THB/day when all 15 models are installed and eligible; stored items contribute zero while in the Central Inventory Bag.
- Refrigerator electricity cost/hour matches 5 THB/unit: F01 0.50, F02 0.90, F03 2.00, F04 2.25 and F05 3.00 THB/hour.
- Grill fuel costs remain model-specific: G01/G02 20, G03 10, G04 20 and G05 30 THB/hour. Grill electricity and water usage are zero; no Fuel Inventory is created.
- Cabinet utilities are zero. Water Rate remains 10 THB/unit.

**Validation performed**
- Re-read live main at base SHA `c8abfd7184f07c7e88e0addd60c23a0649d1691c` before editing.
- Enumerated tracked repository files and searched active Specification 00–08 for depreciation, stored equipment, Condition / Failure, rice-cooker and Fresh/Dry expiry references.
- Inspected the two owner decision documents and the nested Design Reference ZIP. Confirmed 15 Prototype IDs, 15 card assets at 420 × 300 px, 15 model-specific scene assets, and the 2048 × 1143 base shop scene. Confirmed D02's approved name is Melamine; the earlier Prototype JSON label “ไม้อัด” is not the active name.
- Verified the full PR diff, affected file coverage, no unrelated file changes, and the numeric checks above before merge.

**Remaining validation / unresolved items**
- Runtime tests for purchase, installation, capacity, Fuel, utilities, depreciation pause/resume, resale, Book Value = 0 and Save/Load remain pending.
- Fresh expiry interaction with Storage Duration / Ingredient Shelf Life and mixed-goods kg/L capacity validation remain unresolved.
- Packaging purchase unit, purchase price and occupancy remain unresolved.
- Shop Upgrade and Decoration Balance remain unresolved.
- Boxed-meal and smoothie equipment models remain unresolved.


## AUM2-CHG-062 — Owner Central Update (2026-11-25)

- Base: main 54f3ced36ae475d0700c939093f725fb9d9b2908, CHG-061. Source: Owner Decision Package 25 Nov 2026, DR-01–24 / AC-01–18 / TC-01–40; original SOURCE files preserved. Owner authorized specification/data update and PR only; **no merge or Runtime development**.
- 00 project scope/precedence; 01 actor execution + SP03 non-Trait exception; 02 product/recipe/packaging/demand/storage; 03 accounting/fuel/expiry/errors; 04 UI/Save schemaVersion=1; 05 invariants; 06 Balance/catalog data; 07 review and unresolved gaps; 08 canonical conditional SP03 quality and recipe/packaging/stock/price; Product Register and packaging CSV under data/CHG062.
- Preserve 24 IDs, source recipe quantities, 73 Options (47+26), 12 Packaging IDs. Omelet 2 eggs, extra egg +1 only for a future defined SKU; Topping separate future Product/Recipe, SP02 no new capacity. Equipment-derived Fresh duration, outside refrigerator expiry at 24:00, kg-eq capacity only. SP03 +5 for exactly three cold press SKUs. All SetPrice manual. CHG-047 price band unchanged. Base FOOD/OPS errors 5%; existing trait reduction and approved distinct outcomes. Marketing dedup/stage/cap, no new MKT bonus. Existing Accounting and Save protection retained. EQ-05 pending, EQ-06 owner-revised but setup/runtime open.
- Superseded active rules: four legacy packaging mappings; separate kg/L capacity; Central Bag Fresh no-expiry; 1-egg omelet advice; automatic initial price; blanket no-equipment-quality statement only as to SP03. Historical CHG-061 records preserved, not current where replaced.
- **Historical pre-merge status snapshot:** the following review-status wording reflects the state when the CHG-062 record was first written. PR #66 later merged; CHG-063 corrects the current active status without rewriting that original record.
- Review output XLSX/CSV: separate versioned artifact bundle, static check only. All 18 AC registered; all 40 TC specified but Runtime NOT RUN. 112 original analytical fixtures retained. OPEN-01–09 tracked in file 07. Approved-scope specification review recorded in the AC/TC register on 2026-11-26; owner acceptance and explicit merge authorization remain pending. Independently verified 498 component rows, 112 fixtures and 336 FOOD/price results; source bytes and manifest hashes matched. No Runtime validated, no playable claim.


## AUM2-CHG-063 — Correct CHG-062 post-merge status records

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until this correction PR merges; CURRENT on main once merged).

**Source / reason**
- PR #66 merged successfully into `main` at `f098fcc2c442ae950a49c590966f2fe776089f63`.
- Post-merge inspection found CHG-062 still described as IN_REVIEW / MERGE-GATED in active overview, readiness, handoff and acceptance text. This was inaccurate because the PR was already merged.
- This correction changes status and history references only. It does not alter gameplay, Balance, Product/Ingredient IDs, Recipe quantities, formulas, Runtime scope or any unresolved owner decision.

**Files corrected**
- `00_PROJECT_OVERVIEW.md`: CHG-062 marked CURRENT on main with the actual merge commit; Runtime remains unvalidated.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: remove stale Marketing/Storage parameter notes superseded by CHG-062; preserve OPEN-03 and Runtime gates.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md`: current readiness conclusion, §13 readiness matrix (24 business Product Recipes, Packaging prices, FOOD/OPS bases, Marketing stages and EQ-05/EQ-06 equipment), §14 merge state, Specification layer and affected GAP status labels corrected; Runtime remains NOT RUN.
- `AUM2_CHANGELOG.md`: current revision header updated to CHG-063; current status-register remaining questions for CHG-030/031/045/046/048/061/062 reconciled with later CHG-061/062 decisions; original CHG-062 pre-merge status is explicitly labelled historical; the CHG-063 correction record is added.
- `AUM2_NEXT_CHAT_HANDOFF.md`: CHG-062 current status and post-merge handoff wording corrected.
- `data/CHG062/AUM2_CHG062_Acceptance_Status.md`: merge state corrected; stale pre-merge approval wording removed; AC-01 / AC-18 static review notes clarified; all 40 Runtime cases remain NOT RUN.


**Validation boundary**
- Verify the complete PR diff and all corrected files before merge.
- After merge, fetch the live `main` SHA and re-read every changed file. Confirm no active CHG-062 wording still says PR #66 is unmerged / awaiting merge, while preserving explicitly historical references.
- CHG-062 AC/TC status is not upgraded to Engine PASS by this correction. TC-01–TC-40 Runtime remain NOT RUN; OPEN-01–09 and EQ-05 final Balance remain unchanged.


## AUM2-CHG-064 — Central Update execution reliability and recovery

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Source / reason**
- Owner request: fix the repeated Central Update failures already observed (large multi-file write batches, rerunning whole operations after one failure, exceeding tool limits, inconsistent cross-file references, and completion reports made before complete post-merge verification).
- Baseline: GitHub `main` at `9ee8c585326846a3a579544a3d28b56bcf439266`.
- Existing authority: `05_CURSOR_AGENT_RULES.md` §§1, 11–12, 17–24. This change tightens the existing workflow; it does not create a parallel workflow or a new gameplay rule.

**File affected**
- `05_CURSOR_AGENT_RULES.md`: §§11–12 (pre/post execution), §17 (file-by-file write and recovery), §18 (change discipline), §21 (Change ID and per-file checkpoint), §23 (resume existing branch/PR, PR evidence and unknown remote outcomes), and §24 (atomic edit, recovery and post-merge integrity).
- `.github/pull_request_template.md`: add a per-file checkpoint table and require read-back verification and exact validation coverage in the PR description.

**Before**
- The rules required a plan, affected-file updates, validation and post-merge checking, but did not explicitly prohibit multi-file write batches.
- The rules did not require immediate read-back after each file write or a persistent per-file checkpoint.
- The rules did not prescribe inspecting remote state before retrying an operation whose result was unknown.
- Reports described changed files and unresolved items, but did not distinguish EDITED, READ-BACK VERIFIED, COMMITTED, PR OPEN, MERGED and POST-MERGE VERIFIED.

**After**
- The plan includes live baseline SHA, in-progress work, authority, a cross-file impact map and file-by-file checkpoints.
- Each file is read, patched with validated preconditions, written once, fetched again and verified before moving to the next file.
- Writes are sequential and one file per operation; independent reads may be batched.
- Checkpoints preserve completed work and identify the first unverified step. Resume retains the same Change ID, branch and PR.
- Unknown write / commit / PR / merge outcomes require remote-state inspection before retry. A failed file is retried alone after diagnosis; successful work is not rerun.
- Completion reporting distinguishes edit, read-back, commit, PR, merge and post-merge verification. A merged PR alone is not completion evidence.

**Not changed**
- No gameplay, Balance, Product / Ingredient IDs, Recipe quantities, formulas, UI, Save or Runtime behavior.
- No new agent, skill, process document, or separate tracking file.
- No automatic permission to merge material decisions; existing §23.8 / §24.3 approval boundaries remain.

**Validation performed**
- Read live main and confirmed baseline SHA `9ee8c585326846a3a579544a3d28b56bcf439266`.
- Read existing §11–12, §17–18, §21–24 before editing.
- Changed only `05_CURSOR_AGENT_RULES.md` in the first commit; its branch read-back SHA is `0318c036ee8eb7912db6485debbe0f04081001fb`.
- Compared the branch against main after all edits: exactly three files changed (`05_CURSOR_AGENT_RULES.md`, `.github/pull_request_template.md`, `AUM2_CHANGELOG.md`); no unrelated files. The first rules-only commit changed one file (57 additions / 36 deletions); the existing PR template was then aligned with the new checkpoint requirement.
- Re-read the complete changed sections and confirmed the new requirements are present.
- Numeric / Spreadsheet recalculation: not applicable. Runtime tests: not run; this is a process-rule change.
- PR #68 merged into `main` at `bf5c679e339f24f7b2356785a787f9ffdafe41d2`; post-merge file verification was completed for all three changed files.



## AUM2-CHG-065 — Current specification consolidation

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until this PR merges; CURRENT on main once merged).

**Source / reason**
- Owner instruction: make current approved information complete and self-contained in active specification; replace obsolete text directly rather than retaining old rules alongside newer explanations.
- Baseline: GitHub main at `bf5c679e339f24f7b2356785a787f9ffdafe41d2`.
- Authority: current approved D01 and CHG-062 rules in files 00–08, with file 08 authoritative for Ingredient / Recipe / Food Quality and file 07 tracking unresolved/runtime status.

**Files changed on the existing CHG-065 branch**
- `00_PROJECT_OVERVIEW.md`: current specification precedence and source-of-truth wording.
- `01_CHARACTER_AND_TRAITS.md`: remove the inactive SER Satisfaction section and obsolete Service Component reference from the current Trait summary.
- `02_BUSINESS_MARKET_AND_WORLD.md`: remove replaced D01, Reputation, old packaging mappings, Product starting-price anchors and obsolete fixed-Location / Segment model descriptions; align the three business datasets with Global Packaging and approved Product / Recipe records.
- `03_SIMULATION_AND_FINANCE.md`: remove the replaced configurable daily-clock passage; the approved global daily routine and operating schedule remain the active model.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`: align current GameState and D01 integration wording with approved demand, inventory and pricing rules.
- `05_CURSOR_AGENT_RULES.md`: add mandatory current-specification editorial integrity rules and reconcile Change Log rules §21.6 / §21.10 so replaced wording is removed from active specification and retained only in designated historical records.
- `06_BALANCE_CONFIG_V1.md`: remove replaced Reputation, fixed-Location utility, decimal Basket and obsolete Global Quality-Price Band models; retain current approved balance tables and unresolved owner items.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md`: replace the historical top-level readiness summary and quality status with the current specification/runtime status.
- `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`: remove the inactive Satisfaction section and obsolete draft menu reference.
- `AUM2_NEXT_CHAT_HANDOFF.md`: use the approved Product Register as the single menu/Recipe source and remove duplicate menu/Balance tables.
- `.github/pull_request_template.md`: add a current-specification editorial-integrity checklist.

**Not changed**
- No new gameplay, Balance values, Product IDs, Recipe quantities, or Runtime behavior were approved or added.
- OPEN-01–09, EQ-05 final Balance and Runtime NOT RUN remain unresolved.
- Required owner acceptance evidence and historical Change Log records are retained in their designated records.

**Validation performed**
- Every successful file write was followed by a fetch and byte-for-byte read-back verification.
- The full diff and repository-wide current-specification reconciliation remain subject to PR review; any remaining inconsistency must be corrected before merge.

---

## AUM2-CHG-066 — Reconcile current specifications and restore approved province Traffic data

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).  
**Authority:** Owner-directed Central Update reconciliation. Baseline: `7e15f7f0d8dcfacc0984c7a4aa609af08a130e1b` (PR #69). Use the CHG-062 Decision Package (DR-01–24, OPEN-08), approved Product Register and the CHG-048 trial selection; current D01, CHG-011/013/014 Global Clock and CHG-034/035 province profiles. Files 03 and 06 §§6/8 continue to govern accounting and configured equipment rates.

**Before and after**
- **00 / 01 / 02 / 03 / 04 / 05:** Remove the obsolete customer and Awareness fields, SER-to-Satisfaction/Repeat/Reputation chain and MKT Action model. State the current service capacity, D01 Reputation and Subscription effects. Replace the 24-hour opening example and stale cross-midnight/wake statements with the approved 07:00 earliest opening, Area schedule limits and 24:00 Daily Closing. Align the equipment and branch-readiness examples with the Book Value rule.
- **02 / 06 / 08:** Use the 24-Product Register directly for boxed-meal Recipe quantities; its three rows for garlic pork, garlic chicken and pork omelet contain Ingredients missing from the duplicate 02 tables. Make the Ingredient deduction example use the approved basil pork Recipe and its Packaging. The 36 confirmed pork combinations use belly/tenderloin; shoulder is still in the Global Meat Catalog and expanded compatibility is OPEN-08. The linked 13-recipe draft fixture remains available in [its original CHG-044 specification](https://github.com/aumsama/AUM2/blob/c176925cf9cb6078d33d972a6ba23084e6888df6/06_BALANCE_CONFIG_V1.md#14-ingredient-purchase-options-v1).
- **02 / 04 / 06 / 07 / 08:** Align Fresh expiry and lot costs in the Central Inventory Bag, single kg-eq storage capacity, ProductPreference before product allocation, and approval status of Marketing and EQ-06 data. Add conditional SP03 EquipmentFoodBonus to the quality diagrams and reference-price input summary. Repair the affected Recipe and Balance Config links.
- **02 / 06 / 07 / Handoff / data:** Include the original owner-selected `data/thailand_population_70m_77provinces.json` byte-for-byte and link references to it. It is the approved game dataset from CHG-020/021; CHG-034/035 define profile / Area generation rules. Its SHA-256 is `c44280441199c14829387d4f8ddbb8c8da9fbbe9bb9f14b7ed6c4a9e8afadd3e`. Handoff records the merged PR statuses for CHG-063–065.
- **03 / 05 / 06 / 07 / Handoff:** Record GAP-08 for the final whole-baht depreciation posting when the configured full-day amount exceeds remaining Book Value. F02 illustrates the existing rules: THB 31.50 per day rounds to 32, leaving THB 20 Book Value after 140 postings. The final posting rule awaits owner direction.

**Scope and validation**
- Existing Product Register, Recipe quantities, Ingredient and Packaging options, equipment rates, and owner data sources are preserved. No Game Engine or Spreadsheet artifact is changed. OPEN-01–09 remain tracked and Runtime is NOT RUN.
- Validate the 24 Product IDs and all affected Recipe references, 73 Ingredient Option IDs, 12 Packaging IDs, 36 pork combinations and the three Cold Press reference prices. Compare the original province file hash, unique names and all six profile groups, national total and Bangkok/Chonburi controls. Check current document links and search for retired active models. The PR contains file checkpoints and exact validation evidence.

---

## AUM2-CHG-067 — Cap equipment depreciation at remaining Book Value

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).  
**Authority:** Owner confirmed in Central Update on 2026-11-26 that depreciation cannot exceed the original purchase price and the final posting is limited to remaining Book Value. Baseline: `5a0422e2984e7193190017c0568be131ea2d8652` (PR #70).

**Before:** CHG-066 recorded an open specification question in GAP-08 when the rounded full-day amount exceeded remaining Book Value.

**After:** File 03 defines full-day calculation, whole-baht half-up rounding per item, and the cap at pre-posting Book Value. The same posted amount reaches P&L and accumulated depreciation, which cannot exceed purchase price. File 02 links the service-life rule to the accounting contract. File 04 supplies the validation invariant. File 05 aligns agent rules. File 06 distinguishes the unrounded model amounts from amounts actually posted. File 07 and Handoff record the approved cap, with runtime checks and EQ-05 OPEN-07 still tracked.

**Validation:** F02 at 4,500 THB and 0.70% posts 32 THB for 140 eligible days and 20 THB on the final day, giving cumulative depreciation of 4,500 THB and Book Value zero. Static checks cover the below/at/above-cap cases and the installed/stored boundary. Configured model rates and purchase prices are preserved. Runtime ledger and resale tests remain NOT RUN.


---

## AUM2-CHG-068 — Refrigerator Storage Duration Revision

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).  
**Authority:** Owner-approved Refrigerator Storage Duration Revision supplied in Central Update, followed by an explicit instruction to update the changed information. Baseline main `0e98235c35871087fb1b8aa8bc8996e0991f4a1c` (CHG-067).  
**Branch:** `spec/AUM2-CHG-068-refrigerator-storage-duration`.

**Previous state:** F01–F05 durations were 3/4/3/5/7 days. OPEN-04 recorded transfer daysLeft as undecided.

**Approved state:** F01–F05 durations are 3/5/7/9/12 days. First refrigeration initializes daysLeft from the target model. A previously chilled lot transfers using `NewDaysLeft = min(CurrentDaysLeft, TargetStorageDuration)`. Longer-duration equipment retains remaining days and shorter-duration equipment caps them. Each Closing 24:00 decrements refrigerated daysLeft once, with expiry at zero. Fresh outside compatible refrigeration expires at Closing, including Central Bag stock. FIFO and lot costs persist through transfers and Save/Load.

**Affected sections:** File 02 Inventory / Fresh storage lifecycle and capacity summary; file 03 Daily Closing and storage boundary; file 04 Save payload and storage validation status; file 06 refrigerator model durations and Storage notes; file 07 Storage rows, GAP-01 and OPEN-04; file 08 §27 storage reference; Handoff GAP-01; CHG-062 acceptance register AC-12 follow-on evidence. The current Change Log status register is aligned with the OPEN-04 decision. Earlier change records and owner acceptance evidence retain their dated context.

**Acceptance:** A transfer cannot increase remaining days or leave more days than the target model duration. Examples: 2 days F01→F05 stays 2; 10 days F05→F01 becomes 3; returning to F05 stays 3. Save/Load retains the remaining lifetime and lot accounting. First-refrigeration, transfer, Closing, outside-refrigeration and persistence cases are recorded in the acceptance register with Runtime NOT RUN.

**Scope:** This change updates approved specification and evidence/status references. Existing capacities, equipment prices, depreciation rates, utilities, Recipes and stock-cost rules retain their configured values.

**Execution checkpoints:** Record each changed file's read-back blob SHA in this Change Set's PR and mark POST-MERGE VERIFIED only after fetching live main. Review the complete diff and repeat the duration, lifecycle and affected-reference checks after merge. OPEN-04 becomes DESIGN RESOLVED on merged main; runtime validation remains pending under GAP-01.


---

## AUM2-CHG-069 — Global Recipe Option Compatibility V1

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).  
**Authority:** Owner-approved Decision Package in Central Update, covering Refrigerator Storage Duration & Transfer, Global Recipe Option Compatibility V1, Runtime Rules, Acceptance Criteria and ST-01–11 / RC-01–12. Baseline main `524e63fed4d055008bc0cab298a8f75264aec46a` (CHG-068 / PR #72).  
**Branch:** `spec/AUM2-CHG-069-global-recipe-option-compatibility`.

**Before:** Storage was already approved and merged in CHG-068. Recipe Compatibility for the 24 Products remained partly open under OPEN-08; tag-based selection descriptions and references did not express the new Product-specific approvals.

**After:** File 08 §28 records all 24 Products and their allowed Options by Recipe slot. Pork retains two meats × three sticky rice × two marinades per menu (36 total). Boxed meals use the approved pork, poultry, rice and fixed supporting Options. Ground turkey is allowed only in basil_chicken_rice. Pork omelet uses pork_ground and two chicken eggs. Smoothie, Bingsu and Cold Press fruits match their Products. Production uses saved Options, with no automatic substitution on stock shortage. Inventory resolves the actual selected Global Catalog identity; COGS and Quality use the consumed Option, quantity and lot cost. Save/Load retains the selection and validates Compatibility.

**Affected files / sections**
- File 08 §§6/8/24/27/28 — canonical Matrix, Recipe slots and selected Option identity.
- File 02 Recipe and Wholesale purchasing — apply Product-specific choices and saved Options.
- File 04 Recipe Setup / Save / validation / Business Dataset — filter, persist and use the approved selections throughout the pipeline.
- File 05 §13 and file 06 §§14/19 — apply the Matrix in place of unresolved/tag-only references.
- File 07 Ingredient/Recipe rows, GAP-14 and OPEN-08 — Design resolved on merged main; Integration/Runtime pending.
- Handoff — source link and next-work status.
- CHG-062 Product Register — Compatibility reference and OPEN-08 metadata only.
- CHG-062 acceptance register — subsequent ST/RC acceptance index, every Runtime case NOT RUN.
- Current Change Log status rows — reconcile OPEN-08; prior detailed records retain their dates.

**Storage:** Rechecked the CHG-068 durations 3/5/7/9/12, transfer min rule, Closing and Save requirements against this package. No second Storage change is required.

**Validation / evidence:** Verify exact Product and Option IDs, every Recipe slot, 36 pork combinations, allowed ground-meat cases, prohibited poultry/bone-in cases, fruit identity, no automatic substitution and Save/Load requirements. Compare every Product Register table row and file 06 model/catalog row against the baseline. Validate all affected links and retire active unresolved OPEN-08 references. Record exact read-back blob SHAs and per-file checkpoints in the PR; fetch all changed files after merge and repeat critical checks. Static data/allowlist checks are specification evidence. Engine integration, accounting and Save/Load Runtime cases remain NOT RUN.

**Other open decisions:** OPEN-01/02/03/05/06/07/09 retain their recorded scope. Product IDs, Recipe quantities and Ingredient Balance remain as approved in CHG-062; 54 analytical pork fixtures remain unactivated.


---

## AUM2-CHG-070 — Global Topping System V1

**Date:** 2026-11-26  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged).  
**Authority:** Owner-supplied attachment `ข้อความที่วาง (1)(1).txt`, titled "AUM2 — Decision Package: Global Topping System V1", Owner-approved Design, and explicit instruction to understand and update. Its cited base `524e63f` is CHG-068; actual live baseline is `e467ee8e07cf5d561fafb535c3d0d82ad88c8039` after CHG-069 / PR #73.  
**Branch:** `spec/AUM2-CHG-070-global-topping-system`.

**Previous state:** Current specifications represented Topping as separate future Product/Recipe with undefined quantities/SKUs. Active Global Ingredient Catalog had 73 Options. Whipping cream was purchased L and consumed ml at 180 THB per purchase unit.

**Approved state:** Six Topping IDs attach to per-cup Order Line Modifiers. Each uses 30 g. Weights are 1/2/1/1/3/3 and fixed surcharges 20/10/10/5/5/5 THB. Count probabilities for 1–5 kinds are 50/20/15/10/5%, expected count 2. Kinds use weighted sampling without replacement, with count capped to Candidate count and zero modifiers when no Candidates. All 12 Segments share the configuration. Base D01 Demand is calculated once. Delivered surcharges add Revenue; actual consumed Options and lots drive FIFO/COGS and component quality. Cream cheese uses SP02 as installed/functional Accessory gate. Order results/config/activation/RNG state persist through Load without redraw.

**Catalog / Balance:** Add cocoa_powder_basic 220 THB/kg Dry, wafer_basic 120 THB/kg Dry, pearl_ready_to_use_basic 60 THB/kg Fresh, fruit_jelly_basic 100 THB/kg Fresh. All four are one star, 0.40, Impact 1× and ready-to-use. Whipping cream becomes 180 THB/kg, purchase kg / use g. Current total = 77 Ingredient Options. Source base Product IDs and Recipe table rows remain the same 24 entries.

**Affected files / sections**
- 00 current catalog count and Topping source link.
- 02 Topping model, SP02, Candidate scope, weighted draws, branch activation, pricing/consumption and persistence.
- 03 order fulfilment and accounting integration.
- 04 Menu/Recipe activation, Order Line state, Save payload and validation.
- 05 Order Modifier / no duplicate Product / no redraw instructions.
- 06 active whipped-cream unit and §20 Ingredient Options, Topping catalog, probabilities/weights and reference arithmetic.
- 07 readiness counts, OPEN-01 status and TOP-I01–06 Integration register.
- 08 active catalog count, replacement Topping rule and §29 consumption/quality.
- Handoff current catalog / Topping / open work.
- CHG-062 Product Register metadata only.
- CHG-062 acceptance register subsequent TOP-01–20 and package test 1–15 index.
- Change Log current status and this detailed record.

**Open integration / scope interpretation:** Package §9 describes 10 Smoothie / 3 Bingsu excluding Cold Press as proposed V1 scope and §18 leaves per-drink Compatibility, multi-Topping shortage outcomes, preparation/Actor, SP02 assignment and quality-to-MarketReferencePrice integration open. Keep those as TOP-I01–05. The four new Options have exact IDs/data but no parent Ingredient/Category IDs in the package, recorded as Catalog binding TOP-I06. No per-drink Compatibility, stock fallback, Actor timing or parent IDs are inferred. OPEN-01 is APPROVED CORE DESIGN / PARTIAL Integration, not closed Runtime acceptance.

**Validation:** Recompute reference costs/surcharges/margins and per-item quality ceilings, Weight and count Probability sums, expected count/mass, Candidate-count capping and weighted no-duplicate selection. Compare all 24 base Recipe rows and existing catalog/model values, allowing only the authorized whipping-cream unit correction and four new rows. Search affected current text for old Topping Product rules and catalog counts. Validate links and acceptance coverage. Record per-file read-back SHAs in the PR, inspect full diff and fetch every changed file from live main after merge. Spreadsheet and Game Engine Runtime are NOT RUN.

**Evidence boundaries:** Original CHG-062 acceptance rows and prior detailed Change Log records retain their dated content. Expected random sample counts are distribution expectations. The package specifies no statistical acceptance tolerance for random 100/1000-cup samples.

---

## AUM2-CHG-071 — Final Owner Decisions

**Date:** 2026-11-26  
**Status:** MERGE-GATED, current once merged into main.  
**Authority:** Owner-approved “AUM2 — Final Decision Package”, sections 1–8, sent with the Central Update request. Baseline `9fe78b707fa012f7fa40bd60e876a34f4415a4f4` (PR #74). Branch `spec/AUM2-CHG-071-final-owner-decisions`.

**Before:** CHG-070 scored consumed Toppings and left compatibility, shortages, prep time, actor assignment and price interaction open. The retired CHG-070 reference scores were 6/3/3/2/1/2. Extra Egg, Packaging/Menu Promotion stacking and FOOD/OPS details awaited decisions.

**Approved current specification:**

- OPEN-01: All six Toppings compatible with the 10 Smoothie and 3 Bingsu Products. Omit only short selections after the draw. Preserve remaining choices and continue with the base drink when all are short. Actual delivered surcharges and actual lot value drive Revenue and COGS. Use the drink's Primary Production Actor for Topping and SP02, with the existing time and Capacity. Base Recipe alone supplies ingredient quality; Topping changes no Food Quality, EquipmentFoodBonus, MarketReferencePrice, Base SetPrice or Base Demand. Save/Load preserves the recorded draw.
- OPEN-02: First Slice has no separate Extra Egg feature. The omelet retains `chicken_egg` ×2. Additional whole eggs in a future Product require its separately approved Recipe.
- OPEN-03: Add primary + bag Tier Bonuses (Packaging maximum +6) and active Menu Promotion +2 before a single normalization. The 50 THB/day menu offer, existing floor quotas, Largest Remainder, ascending Product ID tie-break and single D01 call are preserved.
- OPEN-05: Three shared 5% rates and existing actor reductions. Preserve exact fractional Preparation Waste per Ingredient/Lot. Use existing production patterns and one unsellable Product Unit per Food Execution Error. Retry only OPS-scaled controllable time once. Post actual lot-valued losses with whole-baht Round Half Up and avoid duplicate Inventory use, COGS, Waste and Cash.

**Files and impact:** 00 current cross-system overview; 01 execution outcomes; 02 compatibility/stock/actor and ProductPreference; 03 actual deliveries and execution ledger; 04 UI/Save and actor contract; 05 current Agent rules; 06 Balance references and removal of the Topping score column; 07 design and runtime status; 08 Base Recipe score and modifier consumption; Product Register metadata; Acceptance Register 15 criteria and 25 test cases; Change Log and Handoff.

**Validation:** Check 13 × 6 compatibility and 24 original Recipe rows, exact 12 Packaging and six Topping economic rows, both bonus stages, 5% trait formulas, fractional quantities, retry time and whole-baht posting arithmetic. Review all affected references and GitHub Diff and record per-file read-backs before and after merge. No spreadsheet or Game Engine Runtime validation performed.

**Remaining technical integration:** Catalog Parent Ingredient/Category bindings for four Options, Topping Order/Inventory/Production/Accounting, the ProductPreference pipeline, FOOD/OPS execution and ledger, and runtime tests. Existing shop installation Point questions remain under OPEN-06.

---

## AUM2-CHG-072 — EQ-05 Balance and equipment scene timing

**Date:** 2026-11-26  
**Status:** MERGE-GATED, current once merged into main.  
**Authority:** The owner confirmed OPEN-07 as presented and specified that installation points are UX/UI work to be defined when the scenes are built. Baseline `265ac9ac63561f46a10d6931a7be93e6b20f84b4` (CHG-071, PR #75). Branch `spec/AUM2-CHG-072-boxed-stove-balance-and-installation`.

**Before:** The S01–S05 source rows awaited approval and the stove fuel overlap was flagged. Actual EQ-05/EQ-06 points were tracked as an open design item.

**After:** Use the five existing S01–S05 rows in file 06 §19.1 as approved Balance. The rate for each Equipment ID includes gas for its integrated components. Post fuel from actual operating hours once and exclude a duplicate generic stove charge. Define EQ-05/EQ-06 installation Point IDs, positions, compatible equipment and pan/SP02 access in Shop Templates during actual UX/UI scene creation. Preserve the approved pork-shop initial layout and existing equipment/Actor rules.

**Impact:** Files 02/03/04/05/06/07, Handoff, Product Register, Acceptance Register and Change Log. No numeric data row, recipe or existing layout point changed. Shop scene integration and Runtime capacity, fuel, ledger and resale tests remain NOT RUN.

---

## AUM2-CHG-073 — Collaboration and Cursor First Slice handoff

**Date:** 2026-11-26  
**Status:** MERGE-GATED (CURRENT on merged main).  
**Authority:** Aum's collaboration instructions and Cursor-first sequence in the attached conversation. Baseline `c4ded5ee0bbede4e4ce83cec069c4ba96aa6c7fb`.

**Before:** Handoff and Audit still expressed CHG-067–069 as conditional or waiting for merge. Handoff still carried the earlier pause on Cursor development. The manifest was for the November 13 Local Starter Pack.

**After:** Verified CHG-067/068/069 in merged PRs #71/72/73. Record current design statuses in the Handoff, Audit, status register and related acceptance addenda. File 05 §25 defines file ownership, append-only mailboxes and format-change notices. Cursor can build the initial one-branch prototype first on a feature branch with centralized numeric config in its code scope. Claude supplies the inbound mailbox, schema and validator. Data migration waits for that tooling and the prototype, one JSON file per PR. TOP-I06 awaits the owner's ID decision before catalog binding. The new manifest checks a pinned Git snapshot. The Starter Pack manifest remains available in Git history.

**Validation:** Verify live PR merge metadata, all scoped diffs and newly declared links. Recompute snapshot hashes from exact Git blob bytes. No game code, data layout or balance value changes. Runtime remains NOT RUN.

---

## AUM2-CHG-074 — TOP-I06 Topping Catalog binding

**Date:** 2026-11-26  
**Status:** MERGE-GATED (CURRENT on merged main).  
**Authority:** Aum's explicit decision in Central Update. Baseline `95aff3a1ab23445baed4ac75d7582f7f10590823` (PR #77).

**Before:** Parent Ingredient and Category IDs for the four new Topping Options were pending under TOP-I06.

**After:** File 06 §20 binds all four Catalog Options. File 08 §2 fixes the two Category IDs and specifies English snake_case IDs for the remaining categories when `ingredients.json` is prepared.

| Option ID | Parent Ingredient ID | Category ID |
|---|---|---|
| `cocoa_powder_basic` | `cocoa_powder` | `seasoning_sauce_sweetener` |
| `wafer_basic` | `wafer` | `processed_ingredient` |
| `pearl_ready_to_use_basic` | `tapioca_pearl` | `processed_ingredient` |
| `fruit_jelly_basic` | `fruit_jelly` | `processed_ingredient` |

**Verification and remaining work:** Check the four approved mappings, unique parent IDs, exact category references and all unchanged Balance cells. Audit, Handoff, agent rules and the Claude mailbox use the closed specification status. JSON migration waits for the published schema and validator. Order/stock/ledger integration and Runtime validation remain pending.


---

## AUM2-CHG-075 — Claude as single repository writer

**Date:** 2026-11-26  
**Status:** CURRENT — merged in [PR #80](https://github.com/aumsama/AUM2/pull/80) at `de2a4d6`.  
**Authority:** Aum's explicit decision in the Claude project thread on 2026-11-26 ("เอาแบบที่สอง"), choosing Claude to maintain both data and code while ChatGPT reads, analyses and settles details into final conclusions for Claude. Baseline `b9cc821` (CHG-074 / PR #79).

**Before:** File 05 §25 (CHG-073) assigned specs 00–08, Change Log, Handoff and content data to ChatGPT, and code, schemas and validators to Claude. Each agent wrote one mailbox. ChatGPT would migrate JSON data after Claude published the schema.

**After:** Claude is the only agent that writes to the repository, including specs, data, Change Log, Handoff, schemas, validators, code and tests. ChatGPT reads `main` and `collab/for-chatgpt.md`, discusses with Aum and delivers final Decision Packages through Aum; it does not open branches or Pull Requests. Claude applies each package, records it as authority and changes data with its reading code in one PR. `collab/for-claude.md` is retained as history. Claude performs the JSON migration after the Cursor prototype.

**Affected files:** File 05 §25; `AUM2_NEXT_CHAT_HANDOFF.md` (status list, next-work and working-method paragraphs); `collab/for-chatgpt.md` (new note); this Change Log.

**Not changed:** Cursor First Slice scope in §25; §§21–24 process rules; all gameplay, Balance, Product, Recipe and data values; `collab/for-claude.md` content.

**Validation:** Searched current files for ChatGPT/Claude role, mailbox and JSON-migration ownership statements (files 00–08, Handoff, README, Audit, collab). Updated every current statement assigning repository writes or migration to ChatGPT. README line on ChatGPT reading `main` and Audit "JSON migration awaits schema and validator" remain accurate. No numeric or ID changes.


---

## AUM2-CHG-076 — Code layers, app shell, screen fit, typography and owner notes

**Date:** 2026-11-26  
**Status:** CURRENT — merged in [PR #81](https://github.com/aumsama/AUM2/pull/81) at `3a4aae0`.  
**Authority:** Aum's decisions in the Claude project thread on 2026-11-26 after reviewing the imported mobile-game-builder pack: (1) adopt its code-layer idea with data read from JSON; (2) do not use its Menu → Play → Result shell; (3) fit the real device, and the 2:3 ratio refers to the shop scene viewport; (4) TH Mali Grade6 for the whole game; (5) Thai only in the first version; (6) write these into files 04/05 now; (8) let Claude or Cursor record Aum's comments and decisions during work. Baseline `de2a4d6` (CHG-075 / PR #80).

**Before:** File 04 "โครงสร้างโปรเจกต์" listed `/data`, `/engine`, `/state` and `/ui` at the repository root while file 05 §25 limited code to `src/` and `tests/`. No rules existed for app shell, screen fit, dense-content pagination, touch targets, font or string storage. There was no owner-note log or Cursor rule file.

**After:**
- File 04: new section "App Shell, Screen Fit and Typography — AUM2-CHG-076"; "โครงสร้างโปรเจกต์" rewritten as a layer table (data / content / engine / state / UI / tests / assets) with editing rules, keeping the existing engine, state and UI module names under `src/`.
- File 05: §13 points to the file 04 layers; §16 points to the new UI section; §25 lets Cursor add files under `assets/` and append to `collab/owner-notes.md`, and defines Owner notes.
- New `collab/owner-notes.md` (append-only), `.cursor/rules/aum2.mdc` (always-applied Cursor summary pointing to files 04/05), and `assets/fonts/` with the four TH Mali Grade6 files from the pack.
- Handoff: CHG-076 status and next-work pointers.

**Not changed:** Gameplay, Balance, data values, the shop scene spec, Game Over Screen, Save System, Simulation Engine contract.

**Validation:** Searched current files for project-tree, `src/`, font, language, portrait and screen-ratio statements; updated every current statement affected. The shop scene "approximately 2:3 viewing area" wording in file 04 is unchanged and now explicitly referenced as the scene viewport. No numeric or ID changes.


---

## AUM2-CHG-077 — Image asset intake rules

**Date:** 2026-11-26  
**Status:** CURRENT — merged in [PR #82](https://github.com/aumsama/AUM2/pull/82) at `d9e2dfa`.  
**Authority:** Aum in the Claude project thread on 2026-11-26: images exist on Aum's computer, Cursor may pull them, and the rules must be written in GitHub. Baseline `3a4aae0` (CHG-076 / PR #81).

**Before:** File 04 defined only equipment Catalog and Scene image paths (`assets/catalog/items/{prototype_id}_card.png` / `_scene.png`). No rules covered other image kinds or how to bring images in.

**After:** File 04 "Image asset intake — AUM2-CHG-077": copy-only from the source folder, no overwrite without confirmation, ID-based paths for equipment (unchanged), ingredients, products, packaging, toppings, scenes and UI, no guessing, pixels kept as created, PR mapping report; Claude maintains `data/assets.json` at JSON migration. `.cursor/rules/aum2.mdc` points to it. Owner note recorded; Handoff updated.

**Not changed:** Equipment image paths and 420 × 300 card rule; file 06 §5.2 mapping. Display sizes for non-equipment images are not defined.

**Validation:** Searched current files for `assets/` paths; existing equipment and intro paths unchanged and consistent. No numeric or ID changes.

---

## AUM2-CHG-078 — Project skeleton and Cursor/Claude code split

**Date:** 2026-11-26  
**Status:** CURRENT — merged in [PR #84](https://github.com/aumsama/AUM2/pull/84) at `360fb61`.  
**Authority:** Aum in the Claude project thread on 2026-11-26: Cursor should build the real player flow from the first screen (enter, New Game, choose character, cutscene and onward); the parts that can run anywhere (skeleton, engine, state, tests) are Claude's. Baseline `d9e2dfa` (CHG-077 / PR #82).

**Before:** No code or toolchain. File 05 §25 let Cursor edit all of `src/` and `tests/`.

**After:** Vite 7 + React 19 + TypeScript 5.9 (strict) + Vitest 3 skeleton: `package.json` scripts dev/build/test/typecheck, `assets/` as the public folder, TH Mali Grade6 `@font-face` and typography role tokens, portrait frame up to 3:4 width, placeholder title screen with strings in `src/content/th.ts`, seeded RNG with `GameSeed + Day` day seed in `src/engine/`, minimal GameState (`schemaVersion` 1, cash 50,000 THB, loan 5,000,000 THB from file 00) in `src/state/` and `src/config/`, four tests. File 04 "Toolchain" paragraph; file 05 §25 Cursor bullet limited to `src/ui/`, `src/content/`, `tests/ui/`, assets and owner notes, with "Engine requests" and `src/ui/stubs/` TEMP-STUB rule; Claude owns skeleton, engine, state, config and data. Cursor rule, Handoff next-work and README run section updated.

**Not changed:** Gameplay rules, numbers and IDs; image intake; owner-notes and ChatGPT workflow.

**Validation:** `npm run typecheck`, `npm test` (4 passed) and `npm run build` pass; title screen checked at 390×844 and 820×1180 with TH Mali Grade6 loaded. Searched current files for Cursor edit-scope statements and updated each.

---

## AUM2-CHG-079 — Move documents to `docs/`

**Date:** 2026-11-26  
**Status:** CURRENT — merged in [PR #86](https://github.com/aumsama/AUM2/pull/86) at `c6c256a`.  
**Authority:** Decision Package from Aum (via Cursor), pasted in the Claude project thread on 2026-11-26: keep one repository, separate documents from game code and data, and make `npm run build` publish only the game. Baseline `86d5782` (PR #85).

**Before:** Specifications 00–08, `AUM2_CHANGELOG.md`, `AUM2_NEXT_CHAT_HANDOFF.md`, `AUM2_CHG_020_DECISION_REGISTER.md`, `AUM2_SHA256_MANIFEST.txt` and `README_AUM2_LOCAL_SETUP.md` were at the repository root.

**After:** Those 14 files are in `docs/` with unchanged names and content apart from links. Every relative Markdown link in the repository was recomputed (docs ↔ `collab/`, `data/`, `assets/`; `data/CHG062` → `docs/`). New root `README.md` points to `docs/` and lists the run commands. File 04 "โครงสร้างโปรเจกต์" adds the Docs layer, `/docs` and `/collab` in the tree, and states that `dist/` holds only the game. `.cursor/rules/aum2.mdc` and the PR template use the new paths. Pinned-revision GitHub URLs and the SHA-256 manifest's recorded paths refer to their own revisions and are unchanged.

**Not changed:** Game rules, balance, products, recipes, IDs, First Slice code and behaviour; `collab/`, `data/`, `src/`, `assets/`, `tests/` locations.

**Validation:** Link check over all tracked Markdown found no broken relative links. `npm run typecheck`, `npm test` (14 passed) and `npm run build` pass; `dist/` contains `index.html`, the JS/CSS bundle and `assets/` files only, with no `.md` or `.txt` spec files.

## AUM2-CHG-080 — Align file 04 equipment purchase with Shop Overview and Decoration Mode

**Date:** 2026-11-27  
**Status:** CURRENT — merged in [PR #87](https://github.com/aumsama/AUM2/pull/87) at `8f28b71`.  
**Authority:** Documentation alignment under file 05 §23.8, requested by Aum in the Claude project thread on 2026-11-27. Restates the already-approved [Shop Overview and Decoration Mode](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#shop-overview-and-decoration-mode--owner-approved-shop-design) design (CHG-061). Baseline `c6c256a` (PR #86).

**Before:** File 04 "Equipment Purchase and Installation" opened a separate **เลือกอุปกรณ์** screen after **ยืนยันตั้งร้าน** that listed installation points, and the location flow ended with "เข้าสู่ขั้นเลือกอุปกรณ์". This contradicted the approved design, which has no separate shop page and installs equipment from `+` markers on the 2D scene in Decoration Mode.

**After:** After **ยืนยันตั้งร้าน** the player enters Shop Overview. The section points to Shop Overview and Decoration Mode for buying and installing, keeps the existing atomic replacement, full-bag message and Save rules, and places the equipment status display in Shop Overview.

**Not changed:** Equipment models, prices, points, unlocks, bag rules, game code and tests.

**Validation:** Anchors to `#shop-overview-and-decoration-mode--owner-approved-shop-design` and `#equipment-purchase-and-installation` (linked from file 02) resolve.

## AUM2-CHG-081 — Claude builds the game alone; Shop Overview and Decoration Mode screens

**Date:** 2026-11-27  
**Status:** CURRENT — merged in [PR #88](https://github.com/aumsama/AUM2/pull/88) at `1cc3028`.  
**Authority:** Aum's decision in the Claude project thread on 2026-11-27 ("Claude ทำคนเดียว"), and Aum's wish to play each build and request changes directly. Screens follow the approved file 04 Shop Overview and Decoration Mode design (CHG-061, CHG-080). Baseline `8f28b71` (PR #87).

**Before:** File 05 §25 split code between Cursor (`src/ui/`, `src/content/`, UI tests) and Claude (engine, state, config). Cursor's branch `feature/first-slice` ended with a separate equipment-select screen that replaced an occupied point's equipment without moving it to the Central Inventory Bag.

**After:**
- File 05 §25 retires Cursor; Claude writes all code, specs, data and assets, and publishes a private play link for Aum to review each change. `.cursor/rules/aum2.mdc` removed. Files 04, 07 and the Handoff no longer name Cursor as an active agent.
- `feature/first-slice` merged: Title through Shop Naming screens and their tests are kept as built.
- New Shop Overview (Header, shop name, scene thumbnail, Decoration and Shop Upgrade actions, equipment by point, Central Inventory Bag, warehouse, single Bottom Navigation) and Decoration Mode (pannable 2D scene, small `+` markers with short labels, compatible models only, confirm to install). The equipment-select screen and its UI stub are removed.
- Engine `buyAndInstallAtPoint`: checks unlock, compatibility, cash and bag space; an occupied point moves the previous item to the Central Inventory Bag with its identity and values in the same step; a full bag refuses with **ต้องมีช่องว่าง 1 ช่องเพื่อเก็บเครื่องเดิม**. `payAreaDeposit` posts the Area deposit. GameState gains `centralBag` (20 slots), `shopName`, `unlockedPointIds` and `EquipmentInstance.pointId`. Pork Shop Template points move to `src/config/shopTemplate.ts`.
- Build uses relative paths (`base: './'`) so the same build runs from a play link. The game screen is locked to the device height and never scrolls as a page; only inner lists scroll.
- Dialogue cards (Aum, 2026-11-27): every card has the same fixed height so the scene no longer jumps; quotation marks removed and a card's sentences joined into one paragraph; file 01 Presentation rules record both.
- Province selection (Aum, 2026-11-27): one scrolling list sorted in Thai alphabetical order instead of pages of ten; file 04 "Dense content" records the exception.
- Permission rule (Aum, 2026-11-27): file 05 §25 requires Claude to ask Aum, restating the request, scope and planned action, before every code, file or GitHub change and before republishing the play link; one approval covers one request; wording requests are answered with text first.
- Script and plan screen (Aum, 2026-11-27, from the doc "บทและข้อความในเกม AUM2"): Opening Scene rewritten as TAP 1–16 with the bank officer using the player's name and no debt panel; one bridge thought then **เริ่มสำรวจตัวเอง** straight into Q1 (intro page and section headings removed); survey prompts use "คุณ" with a single company-event booth line for Q7–Q9 and new Q2, Q3, Q7–Q9 choices; the result page lists each Trait's score with its short explanation only; bank scene keeps tap 1, 5 and 6 with new text; shorter boxed-meal and smoothie cards; Location labels "ย่าน…", **ปริมาณคนสัญจร** and **เวลาเปิด/ปิด**. Repayment-plan choice is a full-screen loan document, one plan per page with previous/next, showing principal, 15% rate, daily principal, first-day payment, approximate total interest and a plain explanation. File 01 updated to match.
- Screen and dialogue card (Aum, 2026-11-27): story scene pictures fill the whole screen including the safe-area strips with the dialogue card floating over them; the card is 3 lines high with text at 90% of the body size, the tap hint stays fixed at the right end of the card's 3rd line whatever the text length, and a card whose text does not fit shrinks only its own text (down to 70%); a swipe never moves the game unless it scrolls a real list; TAP 14 now reads "เงินเก็บฉันทั้งชีวิตยังไม่ถึงเศษของมันเลย". Files 01 and 04 record the rules.
- Survey and result redesign (Aum, 2026-11-27): fixed blue clipboard header (**แบบสำรวจตัวเอง**, **ข้อ X จาก 9**, progress bar), the questions on a lined form sheet with radio rows, fixed footer; the result page uses the same header and sheet. Owner design standard: long content scrolls only inside its own card, never the whole screen (file 04).
- Same standard on the remaining screens (Aum, 2026-11-27): Character Creation, repayment-plan document, Business Selection, Location Selection (all three steps) and Shop Naming now have a fixed header bar and footer, with their content in a frame that scrolls inside itself.
- Menu and Recipe Setup (Aum, 2026-11-27): new screen after Shop Overview for the pork shop: add any of the three day-one menus, choose an Ingredient Option per slot plus one box and one bag, save one active recipe per menu (`setBranchRecipe` now also checks the box/bag category); **ไปตลาดค้าส่ง** opens a placeholder until the Wholesale Market screen is built.
- Wholesale Market (Aum, 2026-11-27): replaces the placeholder. Fixed header with cash and central-bag slots, **ของที่ร้านนี้ใช้** / **สินค้าทั้งหมด** filter, ingredient and packaging rows with price per purchase unit and stock held, item detail with today's price, up-to-7-day price chart and quantity stepper, one cart paid at once. New engine `checkCheckout` / `checkoutCart` (atomic: refuses the whole cart on short cash or bag slots, puts lots in the central bag, posts a `wholesale_purchase` entry); packaging lots carry `location` and count as one bag stack per type. V1 uses BasePrice and does not yet spend the 2 in-game hours (no clock yet). **ออกจากตลาด** returns to Shop Overview.
- Save System, first part (Aum, 2026-11-27): Aum chose to auto-save on every screen. The game saves the current screen and all progress (pre-shop drafts and the full GameState) in browser storage after every change, inside a `schemaVersion` / `gameVersion` / `savedAt` / `checksum` envelope (`src/state/save.ts`). **เล่นต่อ** on the title screen resumes where the player left; **เกมใหม่** asks before deleting an existing save; a damaged save (bad JSON, other schema version, checksum mismatch) is refused and kept, with a message on the title screen. Manual Save, Export/Import and 7-day snapshots are not built yet. Validation: `npm test` 39 passed (5 new save tests); a browser run at 390 × 844 and 375 × 667 bought goods, reloaded, pressed **เล่นต่อ** and returned to the market with the same cash and bag slots, then confirmed a tampered save is refused.
- Recipe slot cards round 3 (Aum, 2026-11-28, option 1 of two mockups): every slot card is the same 72 px wide in every menu, with a 52 px picture area on top and one text line below (long names end in …); the slot row swipes sideways; the menu screen's side margins drop to 4 px with thinner frame and card padding.
- Hours moved into Shop Overview (Aum, 2026-11-28): the separate Branch Hours screen and the prep holding page are removed; Shop Overview has a **เวลาเปิด–ปิด** card above the equipment table with **ทำเลนี้เปิดได้** and two drop-downs that save at once; the closing list only offers hours after opening; a new shop starts with the whole allowed range; Sell Price's footer button is now **กลับหน้าร้าน** and returns to Shop Overview; older saves on the removed screens reopen at Shop Overview. Validation: `npm test` 46 passed; browser run at 390 × 844 and 375 × 667 set 18:00–20:00, reloaded, continued and kept the hours, no page errors.
- Branch Hours drop-downs (Aum, 2026-11-28): the grid of hour chips is replaced by two drop-down fields side by side, **เวลาเปิดร้าน** and **เวลาปิดร้าน**, in one card under **ทำเลนี้เปิดได้**; each lists only the hours the Market Area allows and opens the phone's own picker. The ingredient / box / bag picker now marks the chosen option with a green edge and a green tick at the top-right corner (Aum's picture).
- Recipe slots round 2 and selected state (Aum, 2026-11-28): slot name and recipe amount sit inside each slot box (**80 กรัม**, **15 มล.**, **1 ใบ**); a filled slot shows only the picture and chosen name; the slot picker shows **ความอร่อย +X** for ingredients and **ความน่าซื้อ +X** for boxes and bags; **ความอร่อย** replaces "คะแนนคุณภาพอาหาร" on Sell Price; every selection in the game drops the blue/teal fill and shows a green tick instead (file 04 Selected state). Validation: `npm test` 46 passed; browser run at 390 × 844 and 375 × 667 with no whole-screen scroll and no page errors.
- Compact screens (Aum, 2026-11-28, from approved mockups): every form header is one row (back, title, tag); Shop Overview shows the shop name in the Header, lets the scene fill the free space (pans sideways when cropped, equipment scales with the scene), and lists equipment, bag and warehouse as compact tables with bag and warehouse side by side; Menu cards show a small menu image beside the name and one slot per recipe part joined by **+**, each slot opening a picker **{ชื่อเมนู} · เลือก{ชื่อช่อง}** with only that slot's options, their images and today's market price (new labels **เลือก** and the picker title, approved); Wholesale Market puts cash and bag on one line, shortens the filter, uses one-line rows, places the detail image beside the name and price with a shorter chart and quantity, stepper and total on one row, and shows a compact cart; footers are shorter. Validation: `npm test` 46 passed; a browser run at 390 × 844 and 375 × 667 through menu slots, market, cart, pricing and hours with no whole-screen scroll and no page errors.
- Images on menu, market and price screens; Shop Overview scroll; market exit (Aum, 2026-11-28): menu picker and menu cards show the menu image; ingredient, box and bag choices are image tiles in a sideways-scrolling row; Wholesale Market rows and item detail show the item image; Sell Price cards show the menu image (sizes in file 04 Image asset intake). Shop Overview keeps the shop card and **ไปจัดการเมนู** still and scrolls only the info cards. The market header button **ออกจากตลาด** returns to Shop Overview; the footer has **ตะกร้า (n)** and the new **ไปตั้งราคาขาย**.
- Title screen layout (Aum, 2026-11-28): the Siam Foodventure logo sits in the empty sky at the top so it no longer covers the characters, with a gentle 3 s bob-and-tilt loop (still when reduced motion is on); **เกมใหม่** / **เล่นต่อ** moved down over the table.
- Owner images, first batch (Aum, 2026-11-28): from Aum's zip of 160 `.webp` files, 34 were copied unchanged into `assets/` by Stable ID — 3 pork menus (`catalog/products/`), 6 ingredient options (pork belly, pork tenderloin, marinade basic/special, fresh milk, black pepper; `catalog/ingredients/`), 8 packaging options (`catalog/packaging/`), all 15 pork-shop equipment models (`catalog/items/{prototype_id}.webp`; Aum confirmed side-by-side fridge = `fridge_04`, laminate cabinet = `cabinet_02`) — plus the title cover and logo. Game name is now **Siam Foodventure** on the title screen. Decoration Mode cards and the shop scene show the equipment images (new `GameImage` component falls back to the image-code frame). Still missing: `sticky_rice_plain`, `sticky_rice_black`, `sticky_rice_butterfly_pea`, the shop scene base. The other 124 files (other businesses, extra equipment, toppings) are not used yet, per Aum.
- Save fix (Aum, 2026-11-27): Aum reopened the play link and could not continue: browser storage is not kept inside the Claude app. The save now goes to the play page's own per-account database (`data/users/<id>/career`, private to the player; `src/state/cloudSave.ts`, one write at a time, bursts collapsed) with browser storage as a backup; on start the newer copy wins, so the same account continues on any device. Validation: `npm test` 46 passed (3 new cloud-save tests); a browser run with storage blocked and a stand-in page database saved, reloaded, enabled **เล่นต่อ** once the database answered, resumed, and cleared on **เกมใหม่** → **เริ่มใหม่**.
- Sell Price and Branch Hours (Aum, 2026-11-27): **ออกจากตลาด** now leads to **ตั้งราคาขาย** → **ตั้งเวลาเปิด–ปิดร้าน** → a **เตรียมเปิดร้าน** holding page. New engine `productPricingSummary` (per-unit ingredient cost from FIFO stock, box + bag cost, FinalFoodQualityScore = recipe Ingredient Score + player FOOD, MarketReferencePrice; costs are null until stock covers one unit), `checkBranchHours` / `setBranchHours` and `parseHour`; Branch gains optional `allowedHours` (set at shop confirm) and `schedule`. SetPrice stays empty until the player types it; profit per unit updates live and may be negative. Validation: `npm test` 43 passed (4 new pricing tests); browser runs at 390 × 844 and 375 × 667 bought every used item, saw costs, a negative then positive profit, saved prices, refused 18:00–10:00, saved hours, reloaded and resumed with **เล่นต่อ**, no page errors.

**Not changed:** Game rules, Balance, equipment models and prices, the 11 approved points and their start states. Points 3–5 and 8–11 stay locked; Shop Upgrade levels, prices and conditions remain UNRESOLVED. Rear-counter and shelf points list no models because the pork catalog has none for them.

**Pending:** The owner's `shop_scene_base_2048x1143.png` is not in `assets/` yet; a drawn stand-in scene and placeholder marker positions (marked TEMP in `src/config/shopTemplate.ts`) are used until it is copied in under file 04 "Image asset intake". The 15 equipment images arrived on 2026-11-28 (`assets/catalog/items/{prototype_id}.webp`).

**Validation:** `npm run typecheck`, `npm test` (28 passed, including 4 new installation tests) and `npm run build` pass. A scripted browser run at 390 × 844 walked Title → Shop Overview → Decoration Mode, installed a grill and a fridge, replaced the grill and saw the old one in the bag, with no page errors.
Wholesale Market validation (2026-11-27): `npm run typecheck`, `npm test` (34 passed, including 4 new market tests) and `npm run build` pass. A scripted browser run at 390 × 844 and 375 × 667 walked the full flow to the market, switched filters, opened an item, added two items, paid and saw cash and bag slots update, with no page errors and no whole-screen scroll.
At merge (2026-11-28, PR #88 `1cc3028`): `npm test` 46 passed; scripted runs at 390 × 844 and 375 × 667 walked every screen from Title to Sell Price and back to Shop Overview with no page errors and no whole-screen scroll.

---

## AUM2-CHG-082 — Bring document statuses up to date after PR #88

**Date:** 2026-11-28  
**Status:** CURRENT — merged in [PR #89](https://github.com/aumsama/AUM2/pull/89) at `d378fa1`.  
**Authority:** Aum in the Claude project thread on 2026-11-28 after merging PR #88: "ทำเลย ให้ทุกอย่างเป็นปัจจุบัน".

**Before:** The Change Log table, the CHG-075–081 records and the Handoff still showed CHG-075–079 and CHG-081 as MERGE-GATED although PRs #80, #81, #82, #84, #86 and #88 had merged. Thirteen owner-notes entries from 2026-11-26/27 (Cursor tasks and the background colour rounds) stayed OPEN. File 04 described the recipe slots in three rounds, with the first two replaced by the third, and the Branch Hours section still described a separate page with a save button.

**After:**
- CHG-075–081 read CURRENT with their PR and merge commit (075 #80 `de2a4d6`, 076 #81 `3a4aae0`, 077 #82 `d9e2dfa`, 078 #84 `360fb61`, 079 #86 `c6c256a`, 080 #87 `8f28b71`, 081 #88 `1cc3028`) in the table, their records and the Handoff.
- Owner-notes: the 13 OPEN entries are DONE (AUM2-CHG-080/081) or DONE (superseded) with a one-line reason; a new entry records this request.
- File 04: one current recipe-slot description (fixed 72 px cards, picture above one lavender text line, sideways swipe, picker effects and green corner tick); Branch Hours describes the hours card inside Shop Overview that saves at once.
- CHG-081 Pending no longer lists the equipment images (they arrived 2026-11-28); its validation adds the result at merge.

**Not changed:** Game code, game rules, Balance and data. Older MERGE-GATED rows (CHG-008–070) keep the conditional label defined by CHG-008; their PRs are merged, so their effective status is CURRENT.

---

## AUM2-CHG-083 — Wider recipe slot cards

**Date:** 2026-11-28  
**Status:** CURRENT — merged in [PR #90](https://github.com/aumsama/AUM2/pull/90) and [PR #91](https://github.com/aumsama/AUM2/pull/91) at `d9519de`, `923cb92`.  
**Authority:** Aum in the Claude project thread on 2026-11-28 (phone screenshot with cut names circled; approved the 88 px comparison and asked for equal space above and below the text).

**Before:** Slot cards were 72 px wide with a 22 px text strip; names such as เครื่องหมักสูตรพิเศษ and ถุงกระดาษอาร์ตพิมพ์ลาย were cut with …, and the letters sat closer to the strip's bottom edge.

**After:** Cards are 88 px wide (longest name ถุงกระดาษอาร์ตพิมพ์ลาย is 77 px), the picture area stays 52 px, and the text strip is 16 px with the letters' body centred top to bottom. About 3½ cards show per row on a 390 px screen; the row still swipes sideways. File 04 recipe-slot description updated.

**Validation:** `npm test` 46 passed; `npm run build` pass; scripted runs at 390 × 844 and 375 × 667 walked every screen with no page errors; every slot name across the three menus fits without …

Scaling fix (Aum, 2026-11-28, after PR #90): on wider screens the game's text grows with screen width but the cards stayed 88 px, so names were cut again. Card width, picture area and text strip are now multiples of the strip's font size, so they grow together; at 390 px they are still 88 / 52 / 16 px. Checked at 375, 390, 430 and 680 px wide: no name cut, letters centred, no page errors.

---

## AUM2-CHG-084 — Owner image batch 2: sticky rice, themed shop scenes, kitchen background

**Date:** 2026-11-28  
**Status:** CURRENT — merged in [PR #92](https://github.com/aumsama/AUM2/pull/92) at `65e74f8`.  
**Authority:** Aum in the Claude project thread on 2026-11-28: sent Web.zip and the black sticky rice image; theme switch in Decoration Mode costs 2,000 THB each time; the kitchen picture replaces the brown background on every screen; starting theme ไทยอบอุ่น and the six theme names; approved the point positions, the theme sheet mockup and background option 2 with fully opaque frames ("ให้เป็นทึบๆ แบบแถวล่างไม่เอาแบบใส").

**Before:** The shop scene was a drawn stand-in with placeholder marker positions (TEMP in `src/config/shopTemplate.ts`) because `shop_scene_base_2048x1143.png` never arrived. The three sticky rice options showed image-code frames. Every screen sat on a plain brown gradient, with see-through scroll frames.

**After:**
- Images copied unchanged by ID: `assets/catalog/ingredients/sticky_rice_plain.webp` (zip "classic"), `sticky_rice_butterfly_pea.webp`, `sticky_rice_black.webp` (sent separately; the zip's "premium" picture is not used); 18 scenes `assets/scenes/shop_{moo_ping|boxed_meal|smoothie}_{warm_thai|minimal_cafe|loft|retro|tropical|coastal}.webp` (1672 × 941); `assets/scenes/kitchen_game_background.webp`.
- Shop scene: the pork shop shows `shop_moo_ping_{theme}.webp`; scene size 1672 × 941; the stand-in drawing is removed; the 11 points use the approved positions; the shop name is written inside the blank front-counter sign.
- Shop themes: new `shopThemeId` in GameState (new careers start on `warm_thai`; older saves show `warm_thai`); engine `changeShopTheme` charges `SHOP_THEME_CHANGE_COST_THB` = 2,000 and refuses the same theme or short cash; Decoration Mode has a **เปลี่ยนธีม** button and theme sheet with the approved texts.
- Kitchen picture behind every screen; scroll frames are opaque dark brown; footer notes sit on a solid dark pill.
- Equipment placement (Aum, 2026-11-29, after a mockup with every point filled): installed items stand on their surface (bottom centre on a per-point base, height a share of the scene, front items drawn over back ones) instead of floating centred on the marker; names show only on the tapped item; the teal dot on Shop Overview is removed. Equipment for the rear counter and shelves is to be discussed later.
- Docs: file 04 (Shop scene and viewport, point positions, Shop themes, Kitchen background, shop name sign, image intake); file 06 §13.0 theme change cost.

**Pending:** Which daily-summary expense line the theme fee uses is UNRESOLVED (the selling day and daily summary are not built). The `boxed_meal` and `smoothie` scenes wait for those businesses. This resolves CHG-081's pending shop scene image and point positions.

**Validation:** `npm run typecheck`; `npm test` 50 passed (4 new theme tests); `npm run build`. Scripted runs at 390 × 844, 375 × 667 and 680 × 900 walked every screen from Title to Sell Price and back, installed a grill, opened the theme sheet and switched to ลอฟต์ (cash −2,000), with no page errors and no whole-screen scroll.

---

## AUM2-CHG-085 — Even image margins, lighter bank scene, image preload

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #93](https://github.com/aumsama/AUM2/pull/93) at `81a6681`.  
**Authority:** Aum in the Claude project thread on 2026-11-29 (screenshot of uneven recipe slot pictures; "ทำไมไม่แก้ไฟล์ภาพไปทีเดียวเลยล่ะ ให้ทุกภาพมีขอบน้อยที่สุดเหมือนๆ กัน และแปลงภาพธนาคารเป็น .webp เลย และลบไฟล์ที่ใหญ่ๆ ออกไปด้วย").

**Before:** The first-batch ingredient images had 12–24% empty transparent space above the tray, while the sticky rice images had almost none, so pork, marinade, milk and pepper looked smaller than rice in the same frame. The bank scene `assets/intro/bank-loan-dialogue.png` was 1.8 MB, the largest file in the game.

**After:**
- All 35 catalog images (`assets/catalog/ingredients|items|packaging|products`) are trimmed to their visible picture plus a 6 px transparent border and saved as `.webp` quality 90 (total 1,183 KB → 983 KB; sticky rice 97–110 KB → 28–38 KB each).
- The bank scene is `assets/intro/bank-loan-dialogue.webp` (133 KB, same 941 × 1672 size); the `.png` is removed. `BankPlanScreen` and file 01 point to the `.webp`.
- Preload (Aum, 2026-11-29: "ก็ทำให้โหลดล่วงหน้าได้ไปเลยก็คือตอนเข้าเกมก็โหลดไปเลย"): when the game opens it downloads all 45 game pictures in the background, four at a time, in the order the player meets them (`src/ui/imageManifest.ts`, `src/ui/preloadImages.ts`). A new test keeps the list equal to the pictures in `assets/`.
- File 04 image intake: new "Even margins" and "Preload" rules.

**Validation:** `npm run typecheck`, `npm test` (51 passed, 1 new), `npm run build`; scripted runs at 390 × 844 and 375 × 667 walked every screen, no page errors; recipe slots, picker, market, Sell Price and Decoration Mode cards checked by screenshot; on the title screen all 45 pictures finished downloading within 3 seconds on the local preview, none failed.

---

## AUM2-CHG-086 — Wholesale Market v2: steppers on the list, info-only item detail

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #94](https://github.com/aumsama/AUM2/pull/94) at `b8f78cb`.  
**Authority:** Aum in the Claude project thread on 2026-11-29: asked for shorter market rows with − / + buttons on each row and an item detail that shows the item's information (description from the docs, price trend) instead of the quantity and add-to-cart controls; then reviewed five mockups (pastel steppers, stand-out chips, one text colour for descriptions, sticky rice described by kind and not "นึ่ง", price above the stepper with the word "ราคา", larger row pictures, one pastel purple card as tall as the picture with no inner frames, star centred in its chip) and approved round 5: "แบบนี้แหละโอเคแก้มาเลยใช้ได้แล้ว"; chose to remove the taste chip from the market; approved the item descriptions written without tying them to หมูปิ้ง: "คำอธิบายชุดใหม่โอเคทำทุกอย่างไปตามกระบวนการได้เลย"; approved the packaging descriptions with two edits (กล่องโฟม, ถุงพลาสติกบาง).

**Before:** Each market row showed picture, name, stock and price; tapping it opened a sheet with picture, today's price, stock, the 7-day chart, a quantity stepper and **ใส่ตะกร้า**.

**After:**
- List rows: 56 × 56 px picture as tall as the row; **ราคา X บาท/กก.** above pastel − / + buttons that set the cart quantity directly (0 removes it); rows in the cart get a green border; tapping the picture or name opens the detail.
- Item detail (information only): pastel purple card with picture, name, **ราคาวันนี้** and **มีอยู่**; chips for stars and **ของสด** / **ของแห้ง** for ingredients (no taste chip: the score depends on each menu's recipe amount and stays in the recipe picker, Aum's choice 2026-11-29), **ความน่าซื้อ +N** for packaging; description box; 7-day chart; **ปิด**. The quantity stepper and **ใส่ตะกร้า** are removed from this sheet. The cart sheet is unchanged.
- New text in `src/content/market.ts`: row price prefix **ราคา**, chip texts and the 17 item descriptions (9 ingredients, 8 boxes and bags).
- Docs: file 04 Wholesale Market Screen (new v2 bullet, compact display sizes); file 06 new "คำอธิบายสินค้าในตลาดค้าส่ง — AUM2-CHG-086" table.

**Pending:** The four cups in file 06 §13.1 have no description yet (not in the game).

**Validation:** `npm run typecheck`, `npm test` (51 passed), `npm run build`; scripted runs at 390 × 844 and 375 × 812 walked Title → Menu → Wholesale Market, set quantities with the row steppers (cart count 3), opened the detail for หมูสามชั้น, ข้าวเหนียวดำ and กล่องโฟม, and opened the cart; no page errors, no sideways scroll in the list; rows 68 px with 56 px pictures at both widths.

---

## AUM2-CHG-087 — Selling day: clock and date, weather, hourly customers, Daily Closing with rent and loan

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #95](https://github.com/aumsama/AUM2/pull/95) at `17d4e38`.  
**Authority:** Aum in the Claude project thread on 2026-11-29: asked whether the game records date and time (it did not); approved the plan with these choices: pork propensity uses the **อัตราสนใจทดลอง** set; stamina follows file 03 as written and is tuned in playtest; no TV-news step, the player knows today's weather on waking; no word "จำลอง" in the game (button **เปิดร้าน**, screen **ขายของวันนี้**); date **1 ม.ค. 69**; **เงินคงเหลือ** instead of "เงินสดปลายวัน"; second summary tab **การเงิน**; then "โอเคทำมาเลย". After seeing the first playtest: sleep gives +20 an hour instead of +10 ("โอเคตามนั้นเลย").

**Before:** GameState had only a day counter. `closeDay` charged fuel and equipment utilities and threw when cash was short; it had no rent, Market Area utilities or loan payment. Sales were a temporary engine call with a fixed unit count; no screen ran a day.

**After:**
- State: `hour`, `stamina`, `dayStartCashThb`, `marketArea` (category, traffic, rent, competitors), `loan` (term, past-due interest / principal, late fee), `unpaidExpensesThb`, `today` (selling progress) and `lastReport`. Older saves get the area and loan term from the session and start at 05:00 with 100 stamina.
- Engine `src/engine/demand.ts`: D01 per file 02 — Segment Traffic and hourly Traffic by largest remainder, Potential Market Demand (daily round half up, then largest remainder), Product Preference split, integer D01 share with the 4/5 cap, SeededIntegerAllocation, Integer Basket orders; daily weather from the two-step forecast roll (file 06 §10). Separate seeds per day / hour / Segment / product, so watching hour by hour and **ไปสรุปวัน** give the same day.
- Engine `src/engine/day.ts`: calendar date, readiness check, open shop, run hour (service capacity, grill capacity, stock with preparation waste, stock-out vs capacity misses, stamina −10 and early close at 0), Daily Closing in the file 03 order, sleep +20 an hour (+100, Aum's change after the first playtest; file 03 said +10) and the next day at 05:00; a market visit adds 2 hours.
- Config `src/config/market.ts`: file 06 §1 / §10 / §17 tables and the stamina and loan constants.
- Screens: status bar on Shop Overview (date, time, weather, debt, stamina); footer note + **ไปจัดการเมนู** / **เปิดร้าน**; new **ขายของวันนี้** and **สรุปวัน** (tabs **ผลประกอบการ** / **การเงิน**, folding sections, **ไปวันถัดไป**); the menu's **ไปตลาดค้าส่ง** is disabled when under 2 hours remain.
- Interim rule (flagged): cash never goes below 0; operating expenses that cash cannot cover become UnpaidObligations and are paid first at the next closing.
- New text in `src/content/day.ts`, waiting for Aum's review where Aum has not named it.
- Docs: file 02 Forecast note; file 03 "วันขายของในเกม"; file 04 "วันขายของ" and the Daily Report note; file 06 §17 note.

**Not in this change:** advertising and marketing, employees, seasonal wholesale prices, Game Over screen.

**Validation:** `npm run typecheck`, `npm test` (68 passed, 17 new in `tests/engine/sellingDay.test.ts`), `npm run build`; scripted runs at 390 × 844 and 375 × 667 walked Title → setup → menu → market → prices → **เปิดร้าน**, watched hours pass, reloaded mid-day and continued, **ไปสรุปวัน**, both tabs with all sections open, **ไปวันถัดไป** to day 2 at 05:00 with full stamina; no page errors.

---

## AUM2-CHG-088 — Docs: replace old day-flow wording with the current game terms; CHG-082–087 statuses CURRENT

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #96](https://github.com/aumsama/AUM2/pull/96) at `a586e65`.  
**Authority:** Aum in the Claude project thread on 2026-11-29 after merging PR #95: asked for the old wording to be brought up to date ("ไล่แก้ข้อความเก่าให้เป็นปัจจุบัน"), then approved the listed scope and the status update with "ตามนั้นเลย".

**Before:** CHG-087 recorded the new names, sleep +20 and the no-TV weather rule as notes beside the old wording, so files 01–04 still said **เริ่มจำลองวัน**, **เริ่มวันถัดไป**, **เงินสดและหนี้**, "เงินสดปลายวัน", "นอน 1 ชั่วโมง = +10", and described the TV-news forecast step. CHG-082 to CHG-087 were labelled MERGE-GATED in this log and the Handoff after they merged.

**After:**
- File 01: Player Responsibility changes happen before **เปิดร้าน**.
- File 03: day-flow wording uses **เปิดร้าน** (D02, CHG-012, CHG-013 sections); heading "การจำลองวัน" is now "วันขายของ" and links to file 04 "หน้าจอขายของวันนี้"; Stamina reads "นอน 1 ชั่วโมง = +20".
- File 04: heading "หน้าจอจำลองวัน" is now "หน้าจอขายของวันนี้"; button **เปิดร้าน**; **ไปวันถัดไป**; Daily Report tab **การเงิน** with **เงินคงเหลือ** and the money in/out rows used in the game; the CHG-087 notes are shortened to the source line.
- File 02: the weather text says the player knows today's weather from 05:00 and not tomorrow's; the TV-news step and the morning-market weather ban are removed; the two-step forecast roll stays as the hidden daily roll.
- Technical uses of "จำลอง" (engine simulating hours, replaying a day from its seed, balance runs) are kept; they are not player-facing names.
- Statuses: CHG-082 (PR #89, `d378fa1`), CHG-083 (PR #90 + #91, `d9519de` / `923cb92`), CHG-084 (PR #92, `65e74f8`), CHG-085 (PR #93, `81a6681`), CHG-086 (PR #94, `b8f78cb`), CHG-087 (PR #95, `17d4e38`) are CURRENT in the table, their records and the Handoff; CHG-083 gets its missing Handoff line; owner note for CHG-087 is DONE.

**Validation:** text search of files 00–08 finds no "เริ่มจำลองวัน", "การจำลองวัน", "ระหว่างจำลอง", "เริ่มวันถัดไป", "เงินสดปลายวัน", "เงินสดและหนี้" or "นอน 1 ชั่วโมง = +10"; the file 03 link to file 04 matches the renamed heading. No code or play-link change.

---

## AUM2-CHG-089 — Stock screen: move stock between the Central Inventory Bag and the branch warehouse; selling uses warehouse stock only

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #97](https://github.com/aumsama/AUM2/pull/97) at `1884bbc`.  
**Authority:** Aum in the Claude project thread on 2026-11-29: chose the stock screen as the next task ("เอาข้อ1ก่อนตามที่บอกหน้าคลังสินค้า"), reviewed the mockup and decided Packaging 100 pieces = 1 kg-eq, selling from the warehouse only, a full fridge/cabinet keeps the rest in the bag, and removing the **อุปกรณ์ในร้าน** card; then kept **พอขายได้วันนี้** and approved the **เปิดร้าน** refusal text; then asked for **กระเป๋า** instead of "กระเป๋ากลาง", **ยังไม่มีของในกระเป๋า**, and one continuous card under the scene (confirmed with "ใช่").

**Before:** Market checkout put every lot in the Central Inventory Bag and the selling day used stock from any location; the warehouse card on Shop Overview said only **ยังไม่มีของในคลัง**; the bag card counted ingredient stacks in its slot total but listed only equipment; the **คลัง** tab was disabled. Capacity, transfers and Packaging space were pending in files 02 and 06.

**After:**
- Engine `src/engine/storage.ts`: kg-eq capacity per class from installed working fridges / dry cabinets; Packaging 100 pieces = 1 kg-eq (`PACKAGING_PIECES_PER_KG_EQ`); `moveToWarehouse` / `moveAllToWarehouse` (FIFO, whole grams / pieces, what fits; Fresh days = target first time, min(current, target) after); `moveToBag` (whole stack, keeps days, needs a bag slot for a new stack); `menuStockFromWarehouse` (whole sets per saved menu, with Preparation Waste, and what runs out first); `freshSpoilingTonight`.
- Selling day: production uses fridge / dry-cabinet ingredients and warehouse Packaging only; `checkOpenShop` returns `no_stock` (**ของในคลังไม่พอทำเมนู ย้ายของเข้าคลังก่อน**) when no priced menu can make one unit.
- Screens: new **คลังสินค้า** (tabs **กระเป๋ากลาง** / **คลังของร้าน**, as in the approved mockup); Shop Overview drops the equipment card, the bag card lists ingredient and packaging stacks and stored equipment, the warehouse card opens the stock screen and warns about Fresh spoiling tonight; the **คลัง** tab in the bottom bar opens the stock screen.
- Text in `src/content/storage.ts`. Aum's follow-up the same evening: the bag is called **กระเป๋า** on every screen (was "กระเป๋ากลาง"; market, Decoration Mode, Shop Overview, stock screen) and an empty bag shows **ยังไม่มีของในกระเป๋า**.
- Shop Overview (Aum's follow-up): everything under the shop scene — **ตกแต่งร้าน** / **อัปเกรดร้าน**, opening hours, bag and warehouse, the status line and **ไปจัดการเมนู** / **เปิดร้าน** — is one continuous card with thin dividers instead of separate cards. Second pass (Aum, 18:57, confirmed "เออ"): the shop scene joins the same card on top at its true 1672 × 941 ratio — no longer stretched to the free height, cropped or panned; the card reaches the bottom bar with the status line and buttons at its bottom, and the space without content stays empty inside the card (third pass, Aum 19:03, "โอเค"); on small screens the middle scrolls inside the card.
- Docs: file 02 warehouse bullets and storage capacity note; file 04 "หน้าคลังสินค้า — AUM2-CHG-089" and the Shop Overview note; file 06 storage note.

**Not in this change:** what happens to stock when a fridge is replaced by a smaller or shorter-storage model (capacity and days are not re-checked yet); stored equipment and bag-slot purchase on the stock screen.

**Validation:** `npm run typecheck`, `npm test` (77 passed, 9 new in `tests/engine/storage.test.ts`), `npm run build`; scripted run at 390 × 844 walked setup → install grill, fridge and cabinet → menu → market → prices → Shop Overview (refusal shown) → **คลังสินค้า** → move one, move all, move out, move back → **เปิดร้าน** → day summary → day 2; no page errors.

---

## AUM2-CHG-090 — Status record: CHG-088 and CHG-089 CURRENT

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #98](https://github.com/aumsama/AUM2/pull/98) at `ade12b7`.  
**Authority:** Aum in the Claude project thread on 2026-11-29 after merging PR #97: "ก้แก้เลยสิ" (fix the stale statuses).

**Before:** CHG-088 (merged in PR #96, `a586e65`) and CHG-089 (merged in PR #97, `1884bbc`) were labelled MERGE-GATED in this log's table and records and in the Handoff; their owner notes read IN_REVIEW.

**After:** both are CURRENT with their PR numbers and merge commits in the table, their records and the Handoff; owner notes read DONE.

**Validation:** text search of the Changelog, Handoff and owner notes finds no MERGE-GATED or IN_REVIEW label for CHG-088 or CHG-089. No code, specification rule or play-link change.

---

## AUM2-CHG-091 — Advertising and marketing: seven offers, management screen, Subscription settlement

**Date:** 2026-11-29  
**Status:** CURRENT — merged in [PR #99](https://github.com/aumsama/AUM2/pull/99) at `90ab61f`.  
**Authority:** Aum in the Claude project thread on 2026-11-29: after a check of which open topics the docs already decide, "งั้นก็ทำในส่วนที่มีข้อสรุปแล้วมาก่อน" (do the decided parts first); approved the mockup, the scope and the two proposals below with "โอเคเอาตามนี้เลย". Aum also chose to record CHG-090 as CURRENT inside this change rather than in a separate status PR.

**Before:** file 02 §D, file 06 §11 and the file 04 marketing screen were approved but not built. D01 always used A = 10,000 and Effective Reputation 0, Product Preference had no Menu Promotion bonus, and there was no Digital Audience, Membership or Delivery demand. File 03 listed advertising and marketing as not built.

**After:**
- Engine `src/engine/marketing.ts` and `src/config/marketing.ts`: settings per branch (`Branch.marketing`), changed only before **เปิดร้าน**; Flyer A = 11,000 for walk-in customers; Social Media Digital Audience = 30% of Market Area Traffic with Purchase Intent ×1.20 before D01; Influencer 30,000 THB paid from cash on **ยืนยันจ้าง** (refused when cash is short), Effective Reputation +20 for 30 days counting the hiring day; Menu Promotion +2 Product Preference; Store-wide Discount 5 / 10 / 15 / 20% for walk-in customers; Membership +20% of Base Store Demand within the Potential Demand / share cap at 20% off; Delivery Audience = 30% of Market Area Traffic, family Segments +10 points, same menu prices, 30% platform fee.
- `src/engine/demand.ts`: walk-in, Social and Delivery are separate customer sources with their own seeded streams; walk-in results are unchanged when nothing is on. `storeShare` takes the store's A and the share of SetPrice paid.
- Daily Closing: the platform fee is taken from today's Delivery sales; after loan settlement the daily fees of working items are paid oldest due first, then activation order, then item ID; unpaid fees are carried and the item is suspended (no effect, no new fee) until paid (file 03 "Subscription settlement"). The report adds Delivery orders / sales / platform fee, the marketing expense, marketing paid and marketing still owed.
- Aum's decisions on points the docs left open: Influencer is paid in cash at once; Delivery orders use the same grill, warehouse stock and order-taking capacity as the shop.
- Implementation choices recorded for review: Flyer affects walk-in customers only; Social and Delivery customers pay SetPrice (the discounts are for walk-in customers); the Social ×1.20 rate is rounded down to the whole rate unit; the Delivery fee and both 30% audiences round half up.
- Screens: new **โฆษณาและการตลาด** (tabs **โฆษณา** / **โปรโมชั่น** / **ช่องทางขาย**, Influencer confirm sheet) as in the approved mockup; Shop Overview gets a **โฆษณาและการตลาด** section under bag / warehouse (active items, daily total, **จัดการ ›**); Daily Summary adds **หน้าร้าน · เดลิเวอรี**, a **เดลิเวอรี** card, **ค่าโฆษณาและการตลาด** and **ค่าแพลตฟอร์มเดลิเวอรี**, a marketing payment line in **เงินเข้า–ออก**, and unpaid marketing fees in **ค่าใช้จ่ายค้างจ่าย**. Text in `src/content/marketing.ts` and `src/content/day.ts`.
- Docs: file 02 §D, file 03 (selling-day note, Subscription settlement), file 04 marketing screen, file 06 §11.

**Not in this change:** combined-channel balance tests; Reputation sources other than equipment and the Influencer; seasonal wholesale prices, staff and the Game Over screen.

**Validation:** `npm run typecheck`, `npm test` (86 passed, 9 new in `tests/engine/marketing.test.ts`, including the file 03 settlement fixture), `npm run build`; scripted runs at 390 × 844 and 375 × 667: setup → stock → **โฆษณาและการตลาด** (Flyer on, Influencer sheet refused for cash, Menu Promotion, 10% discount, Delivery) → Shop Overview section → **เปิดร้าน** → summary with Delivery and marketing lines → day 2; cash reconciles (cash before debt − debt paid − marketing paid = cash left); no page errors.

---

## AUM2-CHG-092 — Theme fee in the Daily Summary; replacing a fridge or dry cabinet re-checks storage

**Date:** 2026-11-29  
**Status:** CURRENT (PR #100 merged, `8f3537b`).  
**Authority:** Aum in the Claude project thread on 2026-11-29 (22:01): "เอาตามนั้นเลย" to the proposals for the theme fee line and the smaller-fridge rule, done together; also approved the CHG-091 texts **หยุดชั่วคราว · ค้างจ่าย N บาท** and **ตั้งได้ก่อนเปิดร้าน** ("ก็ตกลงไว้ก่อน").

**Before:** the 2,000 THB theme fee left cash with no Daily Summary line (file 06 §13.0 UNRESOLVED). Replacing a fridge or dry cabinet with a smaller or shorter-storage model kept all stock inside and kept the old fridge's days (gap noted in CHG-089).

**After:**
- Theme fee: today's fees are listed as **ค่าตกแต่งร้าน** under **ต้นทุนและค่าใช้จ่าย** and counted in operating cost (`GameState.decorationSpentTodayThb`, `DayReport.decorationThb`).
- Storage replacement (`fitStorageToCapacity`, called by `buyAndInstallAtPoint` when a fridge or dry cabinet replaces another): Fresh left in the fridge keeps `min(daysLeft, new target)`; stock above the new capacity moves to the bag, newest lots first, split to whole grams / pieces; `checkInstallAtPoint` returns `bag_full` when the bag has no slot for the old equipment and the moved stacks.
- Docs: file 02 storage bullets, file 04 theme bullets, file 06 §13.0.
- CHG-091 marked CURRENT (PR #99, `90ab61f`) in this log, the Handoff and owner notes.

**Validation:** `npm run typecheck`, `npm test` (89 passed, 3 new in `tests/engine/storage.test.ts`), `npm run build`.

## AUM2-CHG-093 — Debt status in the Daily Summary (Game Over phase 1)

**Date:** 2026-11-29  
**Status:** CURRENT (PR #101 merged, `4fc31cb`).  
**Authority:** Aum in the Claude project thread on 2026-11-29: chose Game Over phase 1 (22:27), then "เริ่ม 1 ให้เสร็จเลย" (22:33) to the proposed scope and texts **สถานะหนี้** and **ค้างมา N วัน**.

**Before:** file 03 "สถานะผิดนัดและเครดิต" defined status bands by days overdue, but the game kept no overdue-day count and the Daily Summary showed only the past-due amount.

**After:**
- Daily Closing counts consecutive closings that end with any loan obligation unpaid (past-due interest, principal or late fee) in `LoanState.overdueDays`; it returns to 0 at the first closing with nothing past due. Unpaid operating expenses and Subscription dues are not counted.
- Status (`debtStatusOf`): 0 days ปกติ, 1–7 เริ่มค้าง, 8–30 ค้างชำระ, 31–89 ผิดนัดรุนแรง, 90+ หนี้เสีย.
- Daily Summary, **รายละเอียดการจ่ายหนี้**: a **สถานะหนี้** line under **ค้างชำระ**, showing **ปกติ** or the status with **ค้างมา N วัน** (red).
- Docs: file 03 debt status, file 04 Daily Report.
- CHG-092 marked CURRENT (PR #100, `8f3537b`) in this log, the Handoff and owner notes.

**Not in this change:** the effects of each status (credit score, new loan limit, restructuring offer), the Game Over trigger and Game Over Screen, and the recovery options before Game Over — file 03 gives no numbers for them yet.

**Validation:** `npm run typecheck`, `npm test` (90 passed, 1 new in `tests/engine/sellingDay.test.ts`), `npm run build`.

## AUM2-CHG-094 — Rear-counter and shelf equipment; two-level Shop Upgrade

**Date:** 2026-11-30  
**Status:** CURRENT (PR #102 merged, `920b475`).  
**Authority:** Aum in the Claude project thread, 2026-11-29 to 2026-11-30: asked Claude to recommend the items (22:41); placement by surface type; effects are fixed values carried by each item, stated as the item's own change; nothing that repeats the base scene (the cash register, skewer tray, prep table and storage boxes were rejected); models fit every business with three options each and must physically fit their point (23:15–23:29); approved the list (23:43) and sent all 24 images (00:14); chose the two-level Shop Upgrade on the decision card; "เอาตามนี้" to the buy-screen and upgrade mockups, texts and electricity values (00:22).

**Before:** points 3–5 (rear counter) and 8–11 (shelves) stayed locked with no compatible models; file 04 left the Shop Upgrade levels, prices and conditions UNRESOLVED.

**After:**
- 24 models (file 06 §5.1a): rear counter — scale, queue caller, order tablet, desk fan; shelves — open sign, credibility, lucky cat, potted plant; three models per family with price, electricity and one effect. Images `assets/catalog/items/{scale,queue,tablet,fan,sign,award,luckycat,plant}_0{1,2,3}.webp` from Aum.
- Effects in the engine (`equipmentEffects`): Preparation Waste −pp, service time −min/order, Delivery Audience +%, stamina per open hour −N, walk-in Attraction A +N, Reputation +N; the same family counts its best model only; Book Value 0 stops it.
- Shop Upgrade (`buyShopUpgrade`): level 1 opens the rear counter for 15,000 THB, level 2 the shelves for 10,000 THB, in order, before opening; `DayReport.upgradeThb` → **ค่าอัปเกรดร้าน** in the Daily Summary and operating cost. The level is derived from the open points (no new save field).
- UI: **อัปเกรดร้าน** on Shop Overview opens the upgrade sheet; Decoration Mode model cards show the effect line.
- Docs: file 02 points and catalog note, file 04 Shop Upgrade and item bases, file 06 §5.1a.
- CHG-093 marked CURRENT (PR #101, `4fc31cb`) in this log, the Handoff and owner notes.

**Validation:** `npm run typecheck`, `npm test` (97 passed, 7 new in `tests/engine/upgrade.test.ts`), `npm run build`; scripted UI walk at 390×844: both upgrade levels bought, three rear-counter and four shelf models installed and drawn on the scene, no page errors.

## AUM2-CHG-095 — Finance screen: credit score, bank credit, emergency money and selling equipment (Game Over phase A)

**Date:** 2026-11-30  
**Status:** CURRENT (PR #103 merged, `705e816`).  
**Authority:** Aum in the Claude project thread, 2026-11-30: asked Claude to propose the Game Over numbers, then "ลองดูตามนี้" (00:40) with simple wording; reviewed the finance mockup (00:45–01:22): one continuous paragraph per card with tight spacing; title bands in pastel indigo with black text, then raised with a gradient and shadow, as tall as the text (01:43–01:54); the first debt is **หนี้ค้ำประกัน** (guarantor debt), not a loan; **กู้เพิ่ม** renamed **สินเชื่อ** with Aum's own explanation, a fixed 1-year term and a slider; emergency money 10,000 / 30,000 / 50,000 repaid within 60 days with Aum's text; highlighted loan terms and daily payment; coloured debt status; "โอเค เอาตามนี้" (01:22) and chose **เริ่มเลย** on the scope card (01:24).

**Before:** file 03 "สถานะผิดนัดและเครดิต" listed credit score, smaller new-loan limits and asset sales as effects of debt status with no numbers; the **การเงิน** tab in the bottom navigation was disabled; the only debt was the guarantor loan.

**After:**
- Config (`src/config/market.ts`): credit score start 70 / max 100, +1 per 10 paid closings, −1 a day overdue (−2 from day 31); bank credit limit score × 10,000 by status share (1, 1, ½, ¼, 0), rate 15% + 0.1% per point below 100, 365-day term, 10,000 steps; emergency 10,000 / 30,000 / 50,000 at 24% over 60 days.
- Engine (new `src/engine/bank.ts`): `takeCredit`, `takeEmergency` (refusals `bad_debt`, `over_limit`, `invalid_amount`, `in_use`), `sellEquipment` at Book Value (installed items not while the shop is open), `settleBankCredits` and `updateCreditScore`, called by `finishDay` after the guarantor loan. Missed payments stay past due on each credit, add the day's 100 THB late fee and count toward overdue days. `totalDebtThb` includes what is owed on credit and emergency money.
- State: `GameState.creditScore`, `creditPaidStreakDays`, `bankCredits` (`BankCredit`), `borrowedTodayThb`, `equipmentSoldTodayThb`; older saves read score 70 and no credits. `DayReport` adds `borrowedThb`, `equipmentSoldThb`, `creditPaidThb`, `emergencyPaidThb`, `creditBalanceThb`, `emergencyBalanceThb`, `creditScore`; their interest is in `interestChargedThb`.
- UI: new `FinanceScreen` from the **การเงิน** tab (file 04); Daily Summary rows **รับเงินกู้**, **ขายอุปกรณ์**, **ค่างวดสินเชื่อ**, **ค่างวดเงินฉุกเฉิน**; **เงินต้นคงเหลือ** includes credit and emergency balances. Text in `src/content/finance.ts` and `src/content/day.ts`.
- Implementation choices recorded for review: several credits can be open at once within the limit, each with the rate of the day it was taken; credits are repaid before emergency money; the daily payment rounds up to whole baht; selling equipment needs no confirmation (as in the mockup).
- Docs: file 03 phase A rules, file 04 Finance screen and Daily Summary rows.
- CHG-094 marked CURRENT (PR #102, `920b475`) in this log, the Handoff and owner notes.

**Not in this change (phase B):** debt restructuring, the bank's forced sale at 70% of Book Value, the Game Over trigger and Game Over screen.

**Validation:** `npm run typecheck`, `npm test` (106 passed, 9 new in `tests/engine/bank.test.ts`), `npm run build`; scripted UI walk at 390 × 844: setup → **การเงิน** → slider to 300,000 → **กู้ 300,000 บาท** → emergency 30,000 → open shop → Daily Summary rows → day 2 balances; save edited to 18 overdue days (score 52) and to bad debt (score 20) to check limits, pills and refusals; one item sold; no page errors.

## AUM2-CHG-096 — Header redesign and full-screen cards

**Date:** 2026-11-30  
**Status:** CURRENT (PR #104 merged, `d32b8b3`).  
**Authority:** Aum in the Claude project thread, 2026-11-30: asked for every card to fill the screen with no background showing and for a new header; reviewed the mockup of Shop Overview and Finance (hud3) and answered "ทำตามเลยโอเค" (07:32 BKK) to the restated scope.

**Before:** the Header showed the screen title and cash under a small **เงินสด** label; Shop Overview and Finance had a separate Status Bar of coloured chips (date, time, weather, debt in baht, stamina); the kitchen picture showed around the Shop Overview card and the Finance frame.

**After:**
- `GameHeader` is one full-width bar like the Bottom Navigation: top row screen title (left) and cash in gold with a coin (right), no **เงินสด** label; when the screen passes `state`, a status row of five equal cells, value over label: **วันที่**, **เวลา**, **อากาศ**, **หนี้** (in millions, two decimals, e.g. **5.00 ล้าน**, in red) and **แรงกาย** (bar and number). `StatusBar` is removed (merged into `GameHeader`).
- Full-screen content on `.shell` screens (Shop Overview, Finance, Selling Day, Decoration Mode): the shell has a solid dark brown background; the Shop Overview card runs edge to edge with no border, corners or shadow; the Finance frame fills the space with its cards 10 px from the edges.
- Docs: file 04 Header and kitchen-background notes.
- CHG-095 marked CURRENT (PR #103, `705e816`) in this log, the Handoff and owner notes.

**Not in this change:** screens with the form header (Storage, Marketing, Menu, Market, Daily Summary and setup screens) keep their layout; no numbers, rules or card texts change.

**Validation:** `npm run typecheck`, `npm test` (106 passed), `npm run build`; scripted UI walk at 390 × 844: Shop Overview → **การเงิน** → Decoration Mode.

## AUM2-CHG-097 — New header on form screens, status cells, money label "เงินในบัญชี", cost of goods by item

**Date:** 2026-11-30  
**Status:** CURRENT (PR #105 merged, `9806e30`).  
**Authority:** Aum in the Claude project thread, 2026-11-30: "โอเคลองทำมาให้ดู" (08:22 BKK) to mockups of the form screens; then (08:51 BKK) "1. ป้ายเงิน เปลี่ยนเป็น เงินในบัญชี ละกัน 2. ก 3. ตามนั้น" to the restated scope — money tags become **เงินในบัญชี**; on สรุปวัน the header shows the current (real) values while the summarised day stays as a tag; the six screens follow the mockup.

**Before:** Storage, Marketing, Menu & Recipe, Wholesale Market, Sell Price and Daily Summary used the blue form header (back button, title, shop-name tag) with the kitchen picture around the frames; Wholesale Market showed **เงินที่ใช้ได้** and Business Select **เงินสด 50,000 บาท**.

**After:**
- The six screens use `GameHeader` with the status row; the back button sits left of the title (**‹ กลับ**, **‹ ออกจากตลาด**); the shop-name tag is dropped; Daily Summary keeps the summarised day as a tag after the title, and its status row shows the current game values (the day after closing). `DaySummaryScreen` now takes `state`.
- `.screen--head`: solid dark brown background, the scrolling frame runs the full width without border, the other blocks keep a 10 px side margin; no Bottom Navigation is added.
- Money tags: Wholesale Market **เงินในบัญชี {n} บาท**; Business Select **เงินในบัญชี 50,000 บาท**. **เงินคงเหลือ** in the Daily Summary and the **เงินสดไม่พอ** messages are unchanged.
- Second review (Aum, 09:00–09:14 BKK, on the real screens): status cells show the label on top and the value below, each cell a tile of one colour (`#3b2c22`) lighter than the header; the Daily Summary date tag moves into the first card of both tabs (ผลประกอบการ and การเงิน, Aum "ทำเลย" 09:20) as the row **วันที่ 1 ม.ค. 69** (the `GameHeader` tag is removed); "ทำเลยและเพิ่มหน่วยเป็นบาทด้วย" — ต้นทุนขาย lists each item and every row of the cost card shows **บาท**.
- Engine: `FinishedGoods.unitCogsByItem` (weighted average when stock is added) and `ProductDayTotals.cogsByItemExact` record cost per ingredient option / packaging resource; `cogsItemsOf` builds `DayReport.cogsItems` with the largest-remainder rounding so the rows add up to `cogsThb`; cost with no item record (stock made before the update) is `other` (**อื่นๆ**). Older reports have no rows. No number or rule changes.
- CHG-096 marked CURRENT (PR #104, `d32b8b3`) in this log, the Handoff and owner notes.

**Not in this change:** setup screens (Business Select, Location, Shop Name and earlier) keep the form header; no numbers or rules change.

**Validation:** `npm run typecheck`, `npm test` (109 passed, 3 new in `tests/engine/cogsItems.test.ts`), `npm run build`; scripted screenshots at 390 × 844 of the six screens, Business Select, Daily Summary (cost rows 434 + 70 + 21 + 17 + 11 = 553 บาท) and Shop Overview.

## AUM2-CHG-098 — Debt restructuring, forced sale and Game Over (Game Over phase B); shorter debt timings

**Date:** 2026-11-30  
**Status:** CURRENT (PR #116 merged, `818123e`).  
**Authority:** Aum in the Claude project thread, 2026-11-30: phase B numbers proposed 2026-11-30 00:37 BKK and approved "ลองดูตามนี้"; "โอเค ตามที่แนะนำ" (14:15 BKK) to eight recommendations (keep NEG; every past-due amount moves into the guarantee debt; a Finance card the player accepts; the 60-day ban covers bank credit only; forced sale on the first bad-debt day then on a fixed step; Game Over uses "cannot restructure now"; check at every closing with the Daily Summary first; Game Over Screen with **เริ่มใหม่** only); "ระยะเวลาควรปรับให้เหมาะสมกับการเล่น" then (14:30 BKK) the new timings "เอาตามนี้"; (14:34 BKK) mockups "เอาตามนี้" with restructuring usable again after 60 days; **เริ่มเลย** on the scope card.

**Before:** debt status 1–7 / 8–30 / 31–89 / 90+; credit +1 after 10 paid closings and −2 a day from day 31; no restructuring, no forced sale, no Game Over; Survey NEG was not kept in the career state.

**After:**
- Debt status 1–7 เริ่มค้าง / 8–20 ค้างชำระ / 21–30 ผิดนัดรุนแรง / 31+ หนี้เสีย (`data/economy.json` `debtStatusMinDays`); credit +1 after 5 paid closings, −2 a day from overdue day 21. Bank credit limit shares follow the new bands.
- Restructuring (`src/engine/debt.ts`): offered at serious default when no 60-day wait is running; every past-due amount (guarantee debt interest, principal, late fees left after the 50% + 5% × NEG waiver, bank credit / emergency money past due) moves into the guarantee debt principal; new daily principal = principal ÷ (days left + 5 × 365) kept in `LoanState.dailyPrincipalThb`; overdue days 0; credit −10; no bank credit for 60 days; the next restructuring waits 60 days (`LoanState.lastRestructureDay`). `Traits.NEG` is stored from the Survey (older saves 0).
- Forced sale: at the closing that reaches overdue day 31 and every 7 days after, the bank seizes the owned equipment with the highest Book Value and sells it for 70%; the money pays what is past due, the rest stays as cash. `DayReport.seizedEquipmentId / seizedThb / nextSeizureInDays / restructureOffered`.
- Game Over at Daily Closing: bad debt, no restructuring, no equipment, cash below 10 sets of the cheapest menu (whole purchase units at today's price) and stock that cannot make one set; sets `GameState.gameOver`. The Daily Summary shows first; **ไปวันถัดไป** opens the new Game Over Screen (cause, career summary, key events from the ledger, **เริ่มใหม่**). **เล่นต่อ** on a finished career reopens it.
- UI: Finance restructuring card and credit-ban text; Daily Summary notices (seizure, restructuring offer) and rows **ธนาคารยึดอุปกรณ์ขาย** / **ธนาคารยึดอุปกรณ์ครั้งถัดไป**; `src/content/gameOver.ts`, `src/ui/styles/screens/game-over.css`.
- Docs: file 03 debt status, credit, phase B rules and effects table; file 04 Finance card, Daily Summary notices, Game Over Screen V1 and the styles pointer (`src/ui/styles/` instead of `global.css`); file 06 §11 runtime pointer (`data/economy.json`). Data checks in `tests/data/economy.test.ts` cover the new numbers; the two config fingerprints are updated on purpose.
- CHG-097 marked CURRENT (PR #105, `9806e30`) in this log, the Handoff and owner notes.

**Not in this change:** ย้อนต้นวัน, โหลด Auto Save ก่อนหน้า and Import Save on the Game Over Screen (DEFERRED until save snapshots and import exist); selling branches or downsizing.

**Validation:** `npm run typecheck`, `npm test` (178 passed, 14 new in `tests/engine/debt.test.ts`), `npm run build`; scripted walk at 390 × 844 on real engine closings (a player who stops paying: offer on overdue day 21–30, restructuring accepted, seizure on day 31 and 38, Game Over on day 38, **เล่นต่อ** reopens it, **เริ่มใหม่** goes to character creation).

---
## AUM2-CHG-099 — Location Selection: three Tier cards with a branch counter

**Date:** 2026-11-30  
**Status:** CURRENT (PR #117 merged, `4361d40`).  
**Authority:** Aum in the Claude project thread, 2026-11-30: every area card of a tier carries the same data, so show one card per tier with a counter (0/N before choosing, 1/N after) and no three-column switch; the counter should be backed by a branch list because more branches will come ("เตรียมโครงไว้"); the competitor count is drawn at random from the tier's range and the player cannot choose it; "โอเค" to the mockups and the restated scope.

**Before:** after choosing a category the screen showed a tier switch (ทอง / มาตรฐาน / ประหยัด) and a pager over one card per area (Bangkok education: 9 / 14 / 23 pages of 3 cards).

**After:**
- The area step shows three cards, one per tier, in one scrolling frame: tier name, traffic, rent, deposit, opening hours, competitor range (**สุ่มได้ 4–7 ร้าน**) and **ทำเลของฉัน N / total**. Pressing **เลือกทำเลนี้** gives the first area of that tier the player does not own; its competitor count is the seeded draw already stored for that area.
- `tierOffers`, `competitorRangeOf` and `branchAreaIdsOf` in `src/engine/marketAreas.ts`; `GameState.branchAreaIds` lists the Market Area ids of the player's branches (set to the first branch at Shop Naming; older saves fall back to `marketArea`).
- Removed the tier chips, the pager and their styles and texts (`pageOf`, `prevPage`, `nextPage`, `shops` in `src/content/location.ts`).
- File 04 Location Selection describes the three cards and the counter.
- CHG-098 marked CURRENT (PR #116, `818123e`) in this log, the Handoff and owner notes.

**Not in this change:** an add-branch action, branch costs and per-branch reports (DEFERRED until multi-branch play is designed). Area numbers, rent, deposit and competitor ranges are unchanged.

**Validation:** `npm run typecheck`, `npm test` (183 passed, 5 new in `tests/engine/locationTiers.test.ts`), `npm run build`; scripted walk at 390 × 844 from character creation to Location Selection (Bangkok, education: 0 / 27, 0 / 40 and the low tier; choosing ทำเลประหยัด opens Shop Naming with area 0068 and rent 651).

---
## AUM2-CHG-100 — Wholesale Market from the ตลาด tab; ตั้งราคาขาย from the Menu screen

**Date:** 2026-11-30  
**Status:** CURRENT (PR #118 merged, `ff5124f`).  
**Authority:** Aum's comment on the play link (2026-11-30 17:03 BKK): the market should open from the bottom menu, not from the recipe screen, and leaving it should go back like other screens; "ตามที่แนะนำ" to the restated scope (remove the Menu-screen market button, show the bottom menu in the market, keep the saved-recipe and 2-hour rules, explain when the market cannot open); comment on the mockup: the market does not need **ไปตั้งราคาขาย**; chose **หน้าเมนู** for the Sell Price entry; **เริ่มเลย** on the final scope.

**Before:** Menu screen **ไปตลาดค้าส่ง** → Wholesale Market (header **ออกจากตลาด**, footer **ไปตั้งราคาขาย**) → Sell Price (back to the market); the ตลาด tab was disabled (**เร็ว ๆ นี้**).

**After:**
- **🛒 ตลาด** in the Bottom Navigation (Shop Overview, Finance, Wholesale Market) enters the market and charges 2 game hours, as the old button did. `marketEntryRefusal` in `src/engine/day.ts` returns `no_recipe` (no saved recipe) or `market_closed` (less than 2 hours before 24:00); the app then shows **ยังไปตลาดไม่ได้** with the reason, **ปิด**, and **ไปจัดการเมนู** for `no_recipe`.
- Wholesale Market: header back **‹ กลับ** → Shop Overview; Bottom Navigation with ตลาด active; **ไปตั้งราคาขาย** removed (only **ตะกร้า (n)** in the footer).
- Menu and Recipe: **ไปตลาดค้าส่ง** replaced by **ตั้งราคาขาย** (enabled with at least one saved recipe) → Sell Price; Sell Price **กลับ** returns to the Menu screen, **กลับหน้าร้าน** to Shop Overview as before.
- File 04: market entry rule, Menu screen footer, Wholesale Market footer and header, Sell Price entry, Bottom Navigation note.
- CHG-099 marked CURRENT (PR #117, `4361d40`) in this log, the Handoff and owner notes.

**Not in this change:** a Bottom Navigation on the Storage screen (it has none today); the **☰ เพิ่มเติม** tab.

**Validation:** `npm run typecheck`, `npm test` (186 passed, 3 new in `tests/engine/marketEntry.test.ts`), `npm run build`; scripted run at 390 × 844 on real saves: ตลาด tab from Shop Overview opens the market and the clock moves 05:00 → 07:00; **กลับ** returns to Shop Overview; Menu screen shows **ตั้งราคาขาย**; no recipe → dialog with **ไปจัดการเมนู**; at 23:00 → **วันนี้ไปตลาดไม่ทันแล้ว**.

---
## AUM2-CHG-101 — Faster selling-day clock; ซื้อเหมือนครั้งก่อน in the Wholesale Market

**Date:** 2026-11-30  
**Status:** CURRENT (PR #119 merged, `63af7ad`).  
**Authority:** Aum (2026-11-30 17:56 BKK): the selling clock is too slow, and the market needs a button that buys the same list as last time instead of adding items one by one; "ไม่ต้องให้เลือกหรอก เอา 0.5 ไปตลอดนั่นแหละ" (fixed 0.5 s per game hour, no speed buttons); "โอเค" to the mockups and the restated scope.

**Before:** Selling Day advanced one game hour every 1.2 s. The Wholesale Market footer had only **ตะกร้า (n)**; each trip started with an empty cart.

**After:**
- Selling Day: one game hour every 0.5 s (`MS_PER_GAME_HOUR` in `SellingDayScreen`), no speed control. **ไปสรุปวัน** and the results are unchanged.
- Wholesale Market: primary button **ซื้อเหมือนครั้งก่อน** beside **ตะกร้า (n)**. It replaces the cart with the lines of the most recent paid checkout (`lastWholesaleCart` in `src/engine/market.ts`, read from the latest `wholesale_purchase` ledger entry, so older saves work with no new save field), priced at today's price, and opens the cart with **ใส่รายการเหมือนครั้งก่อนแล้ว ราคาเป็นราคาวันนี้ ตรวจแล้วกดจ่ายเงินได้เลย**. The player can change or remove lines before **จ่ายเงิน**; cash and bag-slot checks are the same. Disabled before the first paid checkout.
- File 04: Selling Day clock speed; Wholesale Market buy-again rule.
- CHG-100 marked CURRENT (PR #118, `ff5124f`) in this log, the Handoff and owner notes.

**Not in this change:** speed buttons; adding up every purchase of the previous day (only the last paid checkout is used).

**Validation:** `npm run typecheck`, `npm test` (189 passed, 3 new in `tests/engine/buyAgain.test.ts`), `npm run build`; scripted run at 390 × 844 on real saves: no earlier purchase → button disabled; after a checkout of 5 lines → the button fills the cart with the same 5 lines and quantities and paying works (cash 42,060 → 38,120, bag 5/20); Selling Day clock 07:00 → 17:00 in about 5.1 s (about 0.52 s per hour).

---
## AUM2-CHG-102 — Larger text across the game

**Date:** 2026-11-30  
**Status:** CURRENT (PR #120 merged, `3f7e336`).  
**Authority:** Aum (2026-11-30 18:17 BKK): make the game text a bit larger, body text closer to the size of headings and headings a little larger too; "ลองปรับตามสัดส่วนให้มันไม่เล็กจนอ่านยากเกินไป"; the first mockup (+12%) was too large, "ใหญ่กว่าเวอร์ชันก่อนหน้าแต่ใหญ่ไม่ต้องเยอะ"; "โอเค ประมาณนี้" to the second mockup (+6%, small text floor 0.85 × label).

**Before:** role sizes title 2.5 / heading 1.6 / body 1.4 / label 1.2 / button and number 1.5 rem minimum; many label sub-sizes between 0.62 and 0.8 × label.

**After:**
- `src/ui/styles/shared/base.css`: all six role sizes × 1.06 (minimum, cqw and maximum).
- Every `calc(var(--type-label) * k)` with k below 0.85 is now 0.85 (52 places in the screen and shared styles); larger factors are unchanged but grow with the label.
- A few fixed sizes in Finance (`.fin-meta`, `.fin-rangeval`) and Game Over (title, heading, sub) × about 1.06.
- Status cell: the weather value **ฝนตกหนัก** uses 0.8 × label so the name fits.
- File 04 typography paragraph records the sizes.
- CHG-101 marked CURRENT (PR #119, `63af7ad`) in this log, the Handoff and owner notes.

**Not in this change:** icon, checkmark and stepper glyph sizes; scene marker labels; any layout, number or rule.

**Validation:** `npm run typecheck`, `npm test` (189 passed), `npm run build`; scripted run at 390 × 844 on real saves of Shop Overview, Menu, Sell Price, Storage, Finance, Marketing, Wholesale Market, Daily Summary and Selling Day: no text overflows its box; Daily Summary note stays on one line.

---
## AUM2-CHG-103 — Startup loading screen before the title screen

**Date:** 2026-11-30  
**Status:** CURRENT (PR #121 merged, `69ca1cf`).  
**Authority:** Aum (2026-11-30 18:27 BKK, with a phone screenshot): at the start the font looks abnormally bold and not TH Mali, and the game-name logo is missing. Cause found by simulating a slow connection: the title screen showed before the font and logo had downloaded. Aum chose **มีหน้าโหลด** and said "โอเคเอาตามนี้" to the mockup.

**Before:** the title screen rendered at once; buttons used the fallback font and the logo was empty until the files finished downloading.

**After:**
- `src/ui/startupLoad.ts`: `loadStartupAssets` waits for the bold and regular TH Mali fonts, the title cover and the logo (4 steps, a failed file counts as done) with a 5 s limit; outside a browser it resolves at once.
- `StartupLoadingScreen`: dark screen, **Siam Foodventure**, progress bar, **กำลังโหลดเกม…** (`content.startup.loading`).
- `App`: shows the loading screen until the wait ends; the background preload of all other pictures starts only after that.
- File 04: startup loading rule beside the preload rule.
- CHG-102 marked CURRENT (PR #120, `3f7e336`) in this log, the Handoff and owner notes.

**Not in this change:** font or logo files, the title screen layout, the picture list.

**Validation:** `npm run typecheck`, `npm test` (191 passed, 2 new in `tests/ui/startupLoad.test.ts`), `npm run build`; headless Chromium at 390 × 844 with the network slowed to 300 KB/s: the loading screen shows with the bar at 0 %, 50 %, 75 %, then the title screen appears with both fonts loaded and the logo complete. The published phone page itself could not be opened from this session, so the fix is verified by simulation only.

---
## AUM2-CHG-104 — Delivery sales by menu in the Daily Summary

**Date:** 2026-11-30  
**Status:** CURRENT (PR #122 merged, `a55446a`).  
**Authority:** Aum (2026-11-30 19:03 BKK, with a phone screenshot): the Delivery sales should be broken down to show what they came from. Aum agreed to keep **ยอดขายรายเมนู** as the combined total and add a per-menu table to the Delivery card ("โอเคเห็นด้วย"), and asked for: aligned rows, units (**ชุด**, **บาท**), **ค่าแพลตฟอร์ม** renamed **ค่าบริการแพลตฟอร์ม**, and **ขายไม่ได้เพราะของหมด** renamed **ของไม่พอขาย**.

**Before:** the Delivery card showed **ออร์เดอร์**, **ยอดขาย** and **ค่าแพลตฟอร์ม 30%** as bare numbers; the game kept Delivery units and sales only as day totals.

**After:**
- `runHour` also tallies Delivery units and exact sales per menu (`DayProgress.delivery.byProduct`); `DayReport.deliveryProducts` lists them rounded once at closing. Orders, prices, stock, fees and totals are unchanged.
- Delivery card: **ออร์เดอร์** N **รายการ**, **ยอดขาย** N **บาท**, **ค่าบริการแพลตฟอร์ม 30%** N **บาท**, with one indented line under **ยอดขาย** per menu (**ชื่อเมนู N ชุด**, N **บาท** at the right edge; same menu order as **ยอดขายรายเมนู**; Aum chose this nested layout over a table, 2026-11-30 19:34 BKK) and the note **รวมอยู่ในยอดขายรายเมนูด้านบนแล้ว**. Reports of days saved earlier have no per-menu data, so they show the card without the menu lines.
- Wording: **ค่าบริการแพลตฟอร์ม** (card row) and **ค่าบริการแพลตฟอร์มเดลิเวอรี** (cost line); the missed-sales note reads **ของไม่พอขาย N ชุด**.
- File 04 (Daily Summary and note wording), file 03 (one label); CHG-103 marked CURRENT (PR #121, `69ca1cf`) in this log, the Handoff and owner notes.

**Not in this change:** the **โฆษณาและการตลาด** screen text (**หักค่าแพลตฟอร์ม …%**) keeps its current wording; **ยอดขายรายเมนู** above still counts store and Delivery together.

**Validation:** `npm run typecheck`, `npm test` (193 passed, 2 new in `tests/engine/deliveryByMenu.test.ts`: the menu rows add up to the Delivery sales and are empty with Delivery off), `npm run build`; real day at 390 × 844 with Delivery on and three menus: 25 orders, 1,530 บาท = 225 + 585 + 720 (5 + 13 + 16 ชุด), menu lines nested under ยอดขาย, note shown; the same day from an older save shows the card without the menu lines.

---
## AUM2-CHG-105 — Delivery fee wording on the Marketing screen

**Date:** 2026-11-30  
**Status:** CURRENT (PR #123 merged, `ad9a273`).
**Authority:** Aum (2026-11-30 19:40 BKK): change the Marketing screen wording to match the Daily Summary ("ก็เปลี่ยนให้มันเหมือนกันเลย").

**Before:** the Delivery option on the Marketing screen read **ไม่มีค่าเปิด · หักค่าแพลตฟอร์ม 30% ของยอดขายเดลิเวอรี**.  
**After:** **ไม่มีค่าเปิด · หักค่าบริการแพลตฟอร์ม 30% ของยอดขายเดลิเวอรี**. The fee rate and every calculation are unchanged. File 04 does not quote this line.

**Validation:** `npm run typecheck`, `npm test`, `npm run build`.

---
## AUM2-CHG-106 — Player characters in Character Create and the opening scenes

**Date:** 2026-11-30  
**Status:** CURRENT (PR #124 merged, `536865b`).
**Authority:** Aum (2026-11-30 21:09 BKK) uploaded 10 female and 21 male characters, each in 5 poses, plus the office and bedroom backgrounds: the player picks a character's pose 01 in Character Create; pose 02 carries a box in the office scene, 03 looks at the phone in the bedroom, 04 talks to the bank, 05 follows the call. Answers (22:21 BKK): pose 03 while the phone rings; the picker is the Character Create screen after เกมใหม่; one full-body picture at a time with a counter such as 1/21, changed by swiping; character centred with Aum's own placement. 22:34 BKK: placement A (the dialogue box overlaps the feet on purpose) and a redesigned Character Create screen; 22:41–22:50 BKK: no frame the same colour as the card behind it, gender options are real buttons that are brown before picking and turn blue / pink when picked while the other fades, men and women the same height; 22:52 BKK: approved ("เออ").

**Before:** Character Create listed temporary appearance ids with empty picture frames; the opening scenes showed empty frames with image codes, and file 01 used one sitting pose for the whole bedroom scene.

**After:**
- 155 owner pictures in `assets/characters/` (`Female-01-01.webp` … `Male-21-05.webp`) and `scenes/AUM2-office-1080x2340.webp`, `scenes/AUM2-bedroom-1080x2340.webp`, kept as delivered. Catalogue `src/ui/characters.ts` (21 male, 10 female; saved `appearanceId` such as `Female-03`) replaces `src/ui/stubs/appearanceCatalog.ts`.
- Character Create redesigned as in file 04 "New Game Setup": gender buttons, one character at a time with peeking neighbours, swipe or arrows, counter, name field in one row. The green tick is not used on this screen.
- Opening Scene: office pose 02; bedroom pose 03 (TAP 3 and the ringing phone), 04 (TAP 4–13), 05 (TAP 14–16). Placement office 77% / 50% / feet 92%, bedroom 73% / 53% / feet 95%.
- The two backgrounds join the start-up preload; character pictures load on demand (pose 01 on Character Create, the chosen character's poses 02–05 on เริ่มเกม).
- Saves holding a temporary id from before this change use the first character of the same gender.

**Not in this change:** the opening script, the incoming-call panel, the bank plan scene and every other screen; the player picture is not shown after the opening scenes.

**Validation:** `npm run typecheck`, `npm test` (197 passed, 4 new in `tests/ui/characters.test.ts`: counts, all 155 files present with no extras, old-save fallback, pose per beat), `npm run build`; real game at 390 × 844: Character Create empty / female 2/10 / male 5/21, opening office, bedroom, ringing, call and after-call.

---
## AUM2-CHG-107 — Every player character drawn at the same height

**Date:** 2026-11-30  
**Status:** CURRENT (PR #125 merged, `9b68515`).
**Authority:** Aum (2026-11-30 23:13 BKK, with four screenshots of Character Create): every picture should be shown at the same proportion; "ปรับมาทั้งหมดสิ" (23:15 BKK) — apply it everywhere, including the opening scenes.

**Before:** every character file is 1280 px tall, but characters drawn shorter have more empty space above the head, so in Character Create (for example male 6, 7 and 11 next to male 5) and in the scenes they looked smaller than others.  
**After:** `STANDING_FIGURE` in `src/ui/characters.ts` records, for each of the 31 characters, where the head top and the soles of the feet are in the standing picture (measured from the alpha channel). Character Create scales each picture so every figure is the same height with the feet on one floor line. In the opening scenes each picture is scaled to the height of Female-02 (the character Aum used to place the scenes), so the placement numbers in file 01 stay the same and every character reaches the same head height. All five poses of a character share the same empty space and feet line, so one measurement per character is enough. A new character needs one line in the table.

**Not in this change:** pictures, script, placement numbers, saves, any other screen.

**Validation:** `npm run typecheck`, `npm test` (198 passed; the new check covers all 31 characters and the reference scale), `npm run build`; real game at 390 × 844: Character Create male 1, 5, 6, 7, 11, 14 with heads and feet in line; office and bedroom scenes with Female-02, Female-06, Male-05 and Male-15 at the same height.

---
## AUM2-CHG-108 — Preload all character pictures

**Date:** 2026-11-30  
**Status:** CURRENT (PR #126 merged, `045a99a`).
**Authority:** Aum (2026-11-30 23:27 BKK): "ทำไมภาพตัวละครมันโหลดช้า มันควรจะโหลดภาพทั้งหมดไว้ล่วงหน้าสิ"; after the plan was explained (about 31 MB more data on the first visit): "ทำเลย" (23:28 BKK).

**Before:** character pictures were left out of the start-up preload (CHG-106): the standing pictures started loading when Character Create opened and poses 02–05 of the chosen character when เริ่มเกม was pressed, so the pictures appeared slowly.  
**After:** all 155 character pictures are in the preload list that starts once the first screen is ready. Order: the standing picture of every character, the office and bedroom backgrounds, poses 02–05 of every character, then the shop and catalogue pictures. Pressing เริ่มเกม still asks for the chosen character's poses 02–05 again so they come first. The cost is about 31 MB more data on a device's first visit.

**Not in this change:** the pictures, layout, script and every number.

**Validation:** `npm run typecheck`, `npm test` (199 passed; the preload-list test now covers the character pictures and checks the order), `npm run build`.

---
## AUM2-CHG-109 — Survey bridge line moved into the bedroom scene

**Date:** 2026-11-30  
**Status:** CURRENT (PR #127 merged, `86e65f4`).  
**Authority:** Aum (2026-11-30 23:36 BKK, with two screenshots): the two pages are in the wrong order, "แต่ทำอาหารอร่อย…" must come first; (23:38 BKK): after the tap-to-start box, tapping goes straight to the survey, no kitchen page.

**Before:** the bedroom scene ended with the box **แตะเพื่อเริ่มสำรวจตัวเอง**, then a kitchen page showed the bridge line **แต่ทำอาหารอร่อย…** with a button **เริ่มสำรวจตัวเอง**, then question 1.  
**After:** the bridge line is TAP 17 in the bedroom scene (pose 05), followed by the box **แตะเพื่อเริ่มสำรวจตัวเอง**; tapping it opens question 1 at once. The kitchen bridge page (`SurveyIntroScreen`, screen `survey_intro`) and the button **เริ่มสำรวจตัวเอง** are removed. The text of the line is unchanged. A save left on the removed page reopens on question 1.

**Not in this change:** the text of any line, the survey questions, every other screen.

**Validation:** `npm run typecheck`, `npm test`, `npm run build`; real game at 390 × 844: bedroom TAP 16 → TAP 17 → tap-to-start box → question 1.

## AUM2-CHG-110 — Competitor count odds per location tier

**Date:** 2026-11-30  
**Status:** CURRENT (PR #128 merged, `b4bbdf1`).  
**Authority:** Aum (2026-11-30 23:56 BKK): new competitor draw per location tier with set odds, and check that the competitor and market share system really exists; (23:59 BKK): "ตามนี้เลย" and the game must not show the odds, only roughly how many competitors there are.

**Before:** competitor count per area was a uniform whole number: ทำเลประหยัด (low) 1–3, ทำเลมาตรฐาน (medium) 2–5, ทำเลทอง (high) 4–7. The tier card said **สุ่มได้ x–y ร้าน**.  
**After:** one draw of 0–99 per area against the tier odds in `competitorOdds` (`data/market_areas.json`, file 06 §18):

| Tier | Odds |
|---|---|
| ทำเลประหยัด (low) | 2 shops 20% / 3 shops 60% / 4 shops 20% |
| ทำเลมาตรฐาน (medium) | 3 shops 20% / 4 shops 60% / 5 shops 20% |
| ทำเลทอง (high) | 4 shops 20% / 5 shops 30% / 6 shops 30% / 7 shops 20% |

The card now says **ประมาณ x–y ร้าน** (lowest to highest count of the tier) and never shows the odds. The draw stays one per area from the game seed; a Career that already picked an area keeps its competitor count.

**Check requested by Aum:** the competitor and market share system exists and runs every selling hour: `hourOrders` in `src/engine/demand.ts` splits the hour's Potential Product Demand with `storeShare` = A ÷ (A + competitors × 10,000) × price factor × reputation factor, capped at 4/5 with competitors (file 02 §B.4–§B.6). Competitors are a count only (no individual rival shops) and the player is not shown the drawn count after picking; both are outside this change.

**Not in this change:** the market share formula, rent, deposit, traffic, other screens.

**Validation:** `npm run typecheck`, `npm test` (odds test over 20,000 draws per tier within 1.5 points; Market Area fingerprint for every field except `competitorCount` unchanged), `npm run build`.

## AUM2-CHG-111 — Market overview tab on the Marketing screen

**Date:** 2026-12-01  
**Status:** CURRENT (PR #129 merged, `daa21de`).  
**Authority:** Aum in the project thread, 2026-12-01 00:08–01:26 BKK: show the shop reputation and market share; they belong in the Marketing section; after picking an area show every real number (competitor count, market share as a pie chart of the shop against all competitors, estimated customers); no formula text in the game; keep the file 02 reputation rule (decision card); mockups revised until approved ("เออทำมาสักที").

**Before:** the Marketing screen had tabs โฆษณา / โปรโมชั่น / ช่องทางขาย. No screen showed the real competitor count after picking, the market share, or the total Effective Reputation.  
**After:** a first tab **ภาพรวม** with four cards (file 04 "Advertising and Marketing Screen"): ทำเลของฉัน, ส่วนแบ่งตลาด (live pie and estimated customers per day), ผลขายเมื่อวาน (อยากซื้อ / เลือกเรา / ขายได้ / ขายไม่ทัน) and ชื่อเสียงร้าน. The selling day now records, per hour and in the Daily Report, the people who wanted to buy (Potential Product Demand) and who chose the shop (Store Demand + Membership extra); orders and sales are unchanged. The Marketing screen's tabs are four joined 3D buttons; the picked one bulges out in orange.

**Not in this change:** any formula or number, the tab style of other screens, Location Selection.

**Validation:** `npm run typecheck`, `npm test` (new `tests/engine/marketOverview.test.ts`: tally leaves orders unchanged, wanted ≥ chose ≥ served, expected share at the market price = A ÷ (A + C × 10,000) and × 1.05 for reputation +5, expected share within 3 points of a selling day; reputation item list), `npm run build`; real game at 390 × 844.

## AUM2-CHG-112 — Market overview layout, wording and colours

**Date:** 2026-12-01  
**Status:** CURRENT (PR #130 merged, `734a064`).  
**Authority:** Aum in the project thread, 2026-12-01 07:13–09:47 BKK: the colours looked muddled ("เรื่องสีแก้เลยโอเค"), then two annotated screenshots and mockups, approved with "โอเค ก้เอาตามนี้".

**Before:** heading **ทำเลของฉัน** with a tier tag; four sales cells in sky / blue / green / rose with black numbers headed อยากซื้อ / เลือกเรา / ขายได้ / ขายไม่ทัน under **ผลขายเมื่อวาน**; legend **ร้านเรา** with **ลูกค้าประมาณ N คน/วัน** on both sides; reputation total **+N** and a 2×2 grid including **อินฟลูเอนเซอร์ ยังไม่จ้าง**; no notes; no Segment mix.  
**After:** as file 04 "ภาพรวม tab": tier · category is the blue heading; name/number cells; expandable Segment mix (closed by default); pink **ส่วนแบ่งตลาด**, teal **ยอดขายเมื่อวาน**, violet **ชื่อเสียงร้าน**, each with a short note; shop name and **คาดการณ์ลูกค้า N คน/วัน** only on the shop side; sales table อุปสงค์ตลาด / อุปสงค์ร้าน / ขายได้ / ขายไม่ทัน with coloured numbers; reputation total as a plain number in a yellow circle; a ruled notebook listing only what adds reputation now.

**Not in this change:** any formula, number or game rule; other Marketing tabs; other screens.

**Validation:** `npm run typecheck`, `npm test`, `npm run build`; real game at 390 × 844 (Segment mix closed and open).

## AUM2-CHG-113 — App Header colours and joined status strip

**Date:** 2026-12-01  
**Status:** CURRENT (PR #131 merged, `a681688`).  
**Authority:** Aum in the project thread, 2026-12-01 09:57–10:51 BKK: status text overflowed and was hard to read; cells full width with label and value in different shades; title and cash need clear backgrounds; back button joined to the title (new colours, not the sample's); the status cells keep the cream look and shape of option A; draw the top and bottom lines across and change the dark brown between the cells to another colour so it does not blend into the background ("อันนี้อ่ะถูกแล้ว เอาตามนี้", 10:51–11:00); final look from Aum's own mockup image ("เนี่ย แบบเนี้ย ทำได้มั้ย" → "ทำมา", 11:17).

**Before:** plain title text and gold cash text on the dark bar; separate back button; five separate dark tiles with muted labels, inset from the screen edges; ฝนตกหนัก cut off on narrow screens.  
**After:** as file 04 "สีแถบหัวและแถวสถานะ": blue back joined to a light blue title; cash in a dark teal pill with a money bag in a cream circle and a divider; the status row is one rounded cream card of five cells split by light gold lines, each with a light orange icon label tag (📅 🕐 weather 🪙 💪) over a pale value box; wider weather cell.

**Not in this change:** header texts, Bottom Navigation, the early setup screens' Form Header.

**Validation:** `npm run typecheck`, `npm test`, `npm run build`; real game at 390 × 844 and 360 × 844 (Marketing and Shop Overview).

## AUM2-CHG-156 — 45-menu file: four Dine-in businesses, dine-in selling, data by business

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: the file `AUM2_45_Menus.xlsx` with Aum's note (11:17); answers 1–13 to the gap summary `aum2-new-menus/new-menus-gap-summary-v1.md` (11:47); equipment life × 1.5 on a decision card (12:06); "ยืนยันข้อ 15–17 และ"ทำเลย"" (12:07); dish set, dishwasher and no packaging for dine-in (13:21 and 13:29). Dine-in rules: section 4 of `aum2-shop-size/shop-size-systems-proposal-v1.md`, approved 2026-12-05 23:49.

**Before:**
- 3 Takeaway businesses with 24 menus.
- `data/products.json` and `data/ingredients.json` held every business; business settings were spread over `data/economy.json` (`serviceByBusiness`, `serviceStyleByBusiness`) and `data/market.json` (`businesses`, pork fields).
- Equipment depreciated at the listed daily rates.
- No dine-in selling, no order add-on, no machine-presence rule.

**After:**
- **Data:**
  - `data/businesses/*.json` (7 files): tag, production points, rear-counter extras, service time, market profile, order add-on and texts.
  - `data/products/*.json`: 114 menus.
  - `data/ingredients/*.json`: 9 categories, 230 options.
  - `src/config/businesses.ts` reads every business file, so business lists in the code (Business Select, cards, units, no-equipment texts) come from the files.
  - `tests/data/integrity.test.ts` checks that the files fit together.
  - The source file, Aum's note, a README and the converter are in `collab/source-data/menus-45/`.
  - The 24 old menus and 42 old options are unchanged (checked against the old files). The only change is that `cooking_seasoning_basic` is renamed ซอสอเนกประสงค์ (file 06 §19).
- **Businesses:**
  - coffee, isan_food, northern_food and made_to_order are Dine-in, with sizes 10 / 20 / 40 / 80 m².
  - Production points come from each business file (file 02). Isan has 3 machine families.
  - Turmeric grilled chicken rice moved to the stove.
- **Equipment (file 06 §21):**
  - New models: E01–E05, M01, T01, TB01, dish set DS01 (3,000 THB, wall) and dishwasher DW01 (15,000 THB, 1 electricity unit and 15 litres of water per open hour).
  - `depreciationLifeMultiplier` 1.5 applies to every model.
  - `Product.requiresEquipmentFamilies` covers the toaster for coconut ice cream toast bingsu.
  - New function `missingTools`.
- **Dine-in (file 03 Hourly Order Fulfilment, file 06 §22):**
  - Table points per shop size, `seatTurnsThisHour`, the dine-in share by Segment and period, 1.5 × service time and one extra hour of waiting (`DayProgress.dineInWaiting`).
  - 10% service charge (`DayProgress.dineIn`; `DayReport` fields `dineInCustomers`, `dineInRevenueThb`, `serviceChargeThb`, `noSeatCustomers`).
  - Seating-area electricity by size.
  - Social Media orders are marked (`Order.social`) and always take away.
  - A Dine-in business splits customers in every size, so a 10 m² shop loses those who want to sit (shop-size design §3.1).
  - Seating needs a working dish set and dishwasher, each on its own point (`DINE_IN_WARE_POINTS`, `missingDineInWare`).
  - Dine-in orders take no packaging; a shop that can seat customers may open without packaging.
  - Unit words: every food menu counts in ที่ (boxed meal included), pork in ชุด, drinks in แก้ว (Aum's card, 2026-12-06 13:39).
- **Order add-on:**
  - Isan and Northern sticky rice: `orderAddOn`, `Branch.orderAddOnOptionId`, `setOrderAddOnOption` and `addOnShortOrders`.
- **Moving to a smaller shop:**
  - New function `downsizePlan` and the field `RelocateInput.keepEmployeeIds`.
  - New function `sendEmployeesToWaiting`.
- **UI (file 04):**
  - Daily Summary dine-in rows.
  - Table buttons in Decoration Mode.
  - Rice card on the recipe page.
  - Wholesale Market tabs ของที่ร้านนี้ใช้ / ของธุรกิจนี้ / ดูทั้งหมด (by category).
  - The Thai name shows in place of a missing picture, and missing pictures are not requested.
  - Lists on the relocation confirmation.
  - Names and capacity texts for the new machines.
- **Docs:** files 02, 03, 04, 05 and 06.

**Tests:**
- New: `tests/data/integrity.test.ts` and `tests/engine/dineIn.test.ts`.
- Fingerprints of the config exports were recaptured on purpose. The test comments say why.
- First Slice depreciation is now 10 instead of 15.

**Not in this change:**
- The new installation points per shop size, and places on the scene for tables. These wait for Aum's 52° pictures.
- Pictures of the new menus, ingredients and machines.
- A preparation system (Aum answer 5: not built).

**Validation:** `npx tsc --noEmit`, `npx vitest run`, `npm run build`. The real game was checked at 390 × 844.

## AUM2-CHG-155 — Shop Upgrade removed; staff slots and theme price by shop size

**Date:** 2026-12-05  
**Status:** CURRENT (PR #176 merged, `3c6f0e2`).  
**Authority:** Aum in the project thread "ปรับหน้าร้านเป็นภาพ 20:9", 2026-12-05 BKK: remove the shop upgrade (21:32); on the proposal `aum2-shop-size/shop-size-systems-proposal-v1.md` (project files): 10 m² = 8 points with the cash counter, employees 2 / 4 / 6 / 9 (23:27), the two new level goals, smaller-shop moving rules, seating-area electricity and theme price 200 THB per m² "ได้" (23:27, repeated 23:49), dine-in section "ได้" (23:49); "ทำเลย" (23:51) to the four parts that need no pictures.

**Before:** Shop Upgrade level 1 (15,000 THB) opened points 3–5, level 2 (10,000 THB) points 8–11, each one employee slot more (1 to 3); fee line ค่าอัปเกรดร้าน; locked markers and locked slot cards; goals ขยายร้านขั้นที่ 1 / 2 (100 EXP each); theme switch 2,000 THB.  
**After:** `src/engine/upgrade.ts` keeps only the equipment effects; `SHOP_UPGRADE_LEVELS`, `buyShopUpgrade`, `checkShopUpgrade`, `nextShopUpgrade`, `shopUpgradeLevel`, `UpgradeError` removed; `InstallPoint.unlockedAtStart`, `Branch.unlockedPointIds` and the `point_locked` refusal removed (an old save's point list is dropped on load); `upgradeSpentTodayThb` / `upgradeThb` removed from the day books and Daily Summary; Shop Overview has two buttons (ตกแต่งร้าน, สาขาทั้งหมด); `data/market_areas.json` `shopSizes[].employeeSlots` 2 / 4 / 6 / 9 and `employeeSlotsOfBranch`; `openEmployeeSlots` and `EMPLOYEE_SLOTS_TOTAL` removed; `data/progression.json` milestones `all_points_filled` and `all_staff_slots_filled` (100 EXP each); `SHOP_THEME_CHANGE_COST_PER_SQM_THB` 200 and `themeChangeCostThb` (replaces `SHOP_THEME_CHANGE_COST_THB`); files 01, 02, 03, 04 and 06.  
**Not in this change:** the new installation points per shop size (10 m² = 8 points with the cash counter) and their facings, which wait for the 52° equipment pictures; the smaller-shop moving rules and the seating-area electricity, which only matter once a business has more than one size; dine-in selling.  
**Validation:** `npm run typecheck`, `npm test`, `npm run build`; the real game at 390 × 844: Shop Overview, Decoration Mode with every point open, employee tab with two slots, character goals.

## AUM2-CHG-154 — Old shop scenes removed

**Date:** 2026-12-05  
**Status:** CURRENT (PR #175 merged, `a6c379a`).  
**Authority:** Aum in the project thread 2026-12-05 22:37 BKK: "เอาออกเลย" for the shop-name sign and for the 18 old scene files.

**Before:** `assets/scenes/shop_{moo_ping|boxed_meal|smoothie}_{theme}.webp` (18 files, about 3.9 MB) unused but still preloaded.  
**After:** files deleted and removed from `src/ui/imageManifest.ts`; file 04 notes.  
**Validation:** `npm run typecheck`, `npm test`, `npm run build`.

## AUM2-CHG-153 — 20:9 shop scenes by shop size

**Date:** 2026-12-05  
**Status:** CURRENT (PR #174 merged, `20be7c1`).  
**Authority:** Aum in the project thread "ปรับหน้าร้านเป็นภาพ 20:9", 2026-12-05 BKK: four base scenes 2400 × 1080, camera changed from 68° to 52° (22:05); convert to WebP for phones (22:07); restaurant-1..4 = 10 / 20 / 40 / 80 m², one theme for every business, no scenes per business any more, other themes coming, equipment being redrawn at 52° with four facings (22:13); "เริ่มได้" (22:17) to the restated step 2 scope.

**Before:** 18 scenes `shop_{business}_{theme}.webp` at 1672 × 941; Shop Overview frame 1672 : 941; shop name written on the front counter.  
**After:** `assets/scenes/shop_{10|20|40|80}sqm.webp` (2400 × 1080 WebP, 37–53 KB); `shopSceneFileFor(theme, size)` in `src/config/shopThemes.ts` (replaces `SHOP_SCENE_KEY`); `SHOP_SCENE_WIDTH_PX` / `SHOP_SCENE_HEIGHT_PX` 2400 / 1080; `ShopScene` picks the scene by `BranchMarketArea.shopSizeSqm`, gets `showItems` (off on the Overview) and no longer draws the counter sign (`SHOP_SIGN_X_PCT` / `SHOP_SIGN_Y_PCT` removed); `.ov-scene` 20 / 9; preload list; file 04.  
**Not in this change:** installation points on the new counters, facings, item scale by px per metre, 52° equipment pictures, removing the shop upgrade (step 3); deleting the 18 old scene files (left in place, unused).  
**Validation:** `npm run typecheck`, `npm test` (489 pass), `npm run build`; the real game at 390 × 844: Shop Overview at 10, 20, 40 and 80 m² (20, 40 and 80 shown with a temporary Dine-in tag, not committed), Decoration Mode at 10 and 80 m².

## AUM2-CHG-152 — Shop sizes, Takeaway / Dine-in tag, 30-day deposit

**Date:** 2026-12-05  
**Status:** CURRENT (PR #173 merged, `fb9ef2e`).  
**Authority:** Aum in the project thread "ปรับหน้าร้านเป็นภาพ 20:9", 2026-12-05 BKK: four shop sizes 10 / 20 / 40 / 80 m², 10 m² takeaway only, 20–80 m² dine-in and takeaway (20:48); rent multipliers "0.8 / 1.2/1.8/2.4" (21:01) and "เออ ก็ตามนี้" (21:03); deposit one month (21:05); businesses are Takeaway or Dine-in, the three current ones are Takeaway (21:05, 21:13); a Takeaway business can pick only 10 m² and the tag is shown on the business choice, then only the sizes of that tag are offered (21:14, 21:19); a bigger shop through the existing relocation with a size choice (21:14); "เริ่มมาก่อนเลย" (21:34) to the restated step 1 scope. Design file: `aum2-shop-size/shop-size-design-v1.md` (project files).

**Before:** one shop size; rent per day = Area traffic ÷ tier divisor; deposit = 10 × rent.  
**After:** `data/market_areas.json` `shopSizes` (sqm, rentMultiplier, serviceStyle) and `depositMultiplier` 30; `data/economy.json` `serviceStyleByBusiness`; `src/config/marketAreas.ts` `SHOP_SIZES`, `DEFAULT_SHOP_SIZE_SQM`, `shopSizeOf`, `ServiceStyle`; `src/config/economy.ts` `SERVICE_STYLE_BY_BUSINESS`; `src/engine/marketAreas.ts` `shopSizesForBusiness`, `shopRentPerDay`, `generateMarketAreas(…, shopSizeSqm = 10)` and `MarketArea.shopSizeSqm`; `BranchMarketArea.shopSizeSqm` (set at setup, new branch and relocation); Business Selection tag; Location Selection size buttons (only when a business has more than one size) and size tag on each tier card; files 03, 04 and 06.  
**Not in this change:** the 20:9 shop picture, item sizes by shop size, new installation points, removing the shop upgrade, and dine-in selling (seats, waiting, more customers, 10% service charge) — they wait for Aum's new scene pictures and the first Dine-in business.  
**Validation:** `npm run typecheck`, `npm test` (489 pass; 1 new test in `tests/engine/marketAreas.test.ts`), `npm run build`; the market-area fingerprint still matches once the old base rent and 10-day deposit are put back; the real game at 390 × 844: business cards with the tag, tier cards with the size tag and the new rent and deposit.

## AUM2-CHG-151 — Speed and the 7-day button

**Date:** 2026-12-03  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "โอเคเริ่มได้" (20:59) for step 10; "โอเคตามนั้นเลย" (21:11) to the restated scope, the speed option "ทำให้เร็ว" (same results), and "policy complete" meaning every branch has a manager, a menu with recipe and price, and stock to open on the first morning. After the first speed-up (500 branches about 10 s) Aum asked for more and chose "เร่งต่อ" (22:31): faster again with the same results.

**Before:** a company played every day one by one; `runRestOfDay` copied the whole game every hour; each hour worked out every Segment's hourly demand again; calendar events were rebuilt on every lookup.  
**After:** `src/engine/demand.ts` keeps each Segment's hourly Potential Market Demand for the day (`dayPotential`); `src/engine/events.ts` keeps each year's calendar occurrences; `src/engine/day.ts` `runRestOfDay` copies the game once (`runHourOn`, `runRestOfDayOn` for the 7-day run, which copies nothing more) and `sellBranchHour` reads the traits once an hour. Second round: `src/engine/events.ts` indexes the scheduled events by place (`eventsAt`, checked by the list's length; events in a list are never changed), keeps each day's calendar events and stories, and looks event definitions up by id; `src/engine/branches.ts` finds a branch through a position map that every answer is checked against (`slotOf`), and `dayStarted` / `dayRunning` / `branchNumber` no longer search the branch list. Same-seed runs give the same state and reports byte for byte (5, 12, 30, 50, 200 and 500 branches over 7 days, checked after each round). 7 days at 500 branches: about 22 s before, 10 s after round one, about 4 s after round two (test machine). `src/engine/weekSkip.ts` (`checkSkipWeek`, `weekBlockers`, `weekStopAfterDay`, `startWeek`, `playWeekDay`, `finishWeek`, `skipWeek`); `GameState.lastWeek` (`WeekReport`, `WeekStop`); `WeekButton` / `WeekProgress` components on the branch list and the company report; `WeekSummaryScreen` (`week_summary`); content strings and `policy.css`.  
**Not in this change:** equipment lifespans (none exist yet, so no stop for them); a faster method that changes the results.  
**Validation:** `npm run typecheck`, `npm test` (488 pass; 4 new tests in `tests/engine/weekSkip.test.ts`, including a 7-day run equal to playing day by day), `npm run build`; timing script before and after; the real game at 390 × 844: branch list with the button ready and not ready, company report, progress card, 7-day summary, a run that stopped.

## AUM2-CHG-150 — Company EXP, company goals and the company report

**Date:** 2026-12-03  
**Status:** CURRENT (PR #168 merged, `7ec0fd1`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "โอเคต่อได้เลย" for step 9; the five branch problems approved and the operations department left out ("ยังไม่ทำ" on the decision card); "เริ่มได้เลย" (20:36) to the restated step 9 scope.

**Before:** after founding the player kept earning sales EXP and 200 EXP per new branch; no company report.  
**After:** `data/progression.json` `companyExp` (operating 10, profit factor 5, root 4, eight goals); `src/config/progression.ts` constants and `COMPANY_GOALS`; `Company.month` (`CompanyMonth`: calendar month key, sales, costs, profit, added at each closing); `DayReport.companyNetProfitThb`; `DayExp.companyProfitThb` / `profitExp`; `companyMonthKey` in `src/engine/calendar.ts`; `companyProfitExp` and the company branch of `addDayExp` in `src/engine/level.ts`; `src/engine/companyReport.ts` (`problemBranches`: loss, closed, stock out, no manager, purchasing short); `CompanyReportScreen` opened by a new button on the head office; Daily Summary EXP card rows for the company.  
**Not in this change:** the operations department (Aum: not now); speed and the 7-day skip (step 10).  
**Validation:** `npm run typecheck`, `npm test` (484 pass; 5 new tests in `tests/engine/companyExp.test.ts`), `npm run build`; the real game at 390 × 844: company report, head office button, Daily Summary EXP card after a company closing.

## AUM2-CHG-149 — Menu unlocks and the research department

**Date:** 2026-12-03  
**Status:** CURRENT (PR #167 merged, `da397c3`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "ไปขั้นที่8ได้เลย" (19:02), "เริ่มได้" (19:47) to the restated step 8 scope with its two proposals (build the system with a trial price only, morale scales research like the other departments), and "ต่อได้" (20:04) after checking it against the earlier decision (11:39: unlocks are for menus added later, usable without a company, pay once then pick ingredients as usual, no score). Design file: `aum2-company/company-phase-design-v4.md` 5.5 and the research row of 5.2.

**Before:** every menu was open from the start; head office candidates had no research department.  
**After:** `Product.unlockPriceThb` (optional, none set); `data/company.json` `research.branchesPerPerson` 50 and `research` in `headOffice.hiringDepartments`; `Branch.unlockedMenus`, `Company.unlockedMenus`, `GameState.menuUnlockTodayThb`, Daily Report `menuUnlockThb`. `src/engine/menuUnlock.ts`: `menuUnlockPriceThb`, `isMenuUnlocked`, `researchPersonCapacity`, `researchCapacity`, `researchCoversAll`, `checkUnlockMenu`, `unlockMenu`. `setBranchRecipe` / `setProductPrice` refuse a locked menu; `openMenu`, `policyMenuIds` and `policyStockKeys` leave it out (`policyMenuIds` / `policyStockKeys` now take the state). `finishDay` adds the day's unlocks to the operating cost. File 01 owner decision. UI: menu picker shows locked menus with their price and opens an unlock window that says whether it unlocks one shop, one branch or the whole company; a locked menu card (a company recipe at a branch that has not paid) shows "ยังไม่ได้ปลดล็อก" and the unlock button; the Sell Price screen leaves locked menus out; head office research card (branches supported, menus unlocked for the company) and research tiles on staff and candidate cards; Daily Summary row; icon icon_research_development from Aum's set.  
**Not in this change:** any real unlock price (set when Aum adds a new menu); the company report and EXP after founding (step 9).  
**Validation:** `npm run typecheck`, `npm test` (479 pass; 5 new tests in `tests/engine/menuUnlock.test.ts` with a trial price), `npm run build`; the real game at 390 × 844 with a trial price of 20,000 on หมูปิ้งพริกไทยดำ (not committed): menu picker, unlock window for one shop and for the whole company, a branch that has not unlocked, head office research card, Daily Summary row; no console errors.

## AUM2-CHG-148 — The purchasing department, logistics by region and stock targets

**Date:** 2026-12-03  
**Status:** CURRENT (PR #166 merged, `ecb7967`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "ต่อไปเลย" (18:00) for step 7; logistics by region instead of by branch ("ปรับเป็นโลจิสติกดูแลรายภาคดีกว่า ผูกอยู่กับภาค ภาคละ 1 คน ไม่ผูกกับสาขา กี่สาขาก็ได้ถ้าภาคเดียวกัน", 18:13); answers to the four questions (logistics people are head office staff, one warehouse per region, "เอาเป็นรายภาคเหมือนกัน 50 สาขา ต่อคันในภาค", the 7 dataset regions, 18:17); "โอเค" (18:18) to the final restated scope. Design file: `aum2-company/company-phase-design-v4.md` 5.2 and 5.3 as changed by Aum.

**Before:** every branch's stock was bought by the player at the market; head office candidates were accounting, HR and marketing.  
**After:** `data/company.json`: `headOffice.hiringDepartments` adds `purchasing` and `logistics`; `purchasing.bulkDiscountPct` 5; `logistics` (warehouse rent / deposit months, truck rent / price / life / fuel, branches per truck, driver salary, the 7 regions with their dataset names). `Province.region` (dataset region). State: `BranchPolicy.stockTargets`, `DeptMorning.purchases` / `purchaseShort`, `Company.logistics` (`LogisticsState`, `RegionLogistics`, `Truck`), `HqStaff.region`, Daily Report `truckRentThb` / `truckFuelThb` / `truckDepreciationThb` / `warehouseRentThb` / `driverSalaryThb`. `src/engine/logistics.ts`: `logisticsRegionOf`, `activeRegions`, `branchIdsInRegion`, `warehouseRentPerMonthThb`, `warehouseDepositThb`, `truckDailyDepreciationThb`, `regionHasLogistics`, `regionGap`, `truckCapacity`, `deliveryBranchIds`, `rentWarehouse` / `returnWarehouse`, `addTruck` / `removeTruck`, `setLogisticsRegion`, `defaultLogisticsRegion` (a new logistics person starts on the first region with branches and nobody yet), `logisticsAssetsThb` (in the company's net assets), `policyStockKeys`, `shopStockUnits`, `purchasingUnitPriceThb`, `runPurchasingMorning` (last in the departments' morning, books the day's fuel), `closeLogistics` (in `finishDay` next to the head office bills; shortfalls become unpaid expenses). `setBranchPolicy` / `copyBranchPolicy` take stock targets (`bad_stock` refusal). File 01 owner decision. UI: policy editor "วัตถุดิบที่ต้องมี" with a stepper per item and the stock on hand, purchasing tag on the branch; head office purchasing card (coverage, branches it cannot deliver to, this morning's purchases and shortfalls), "โลจิสติกส์รายภาค" with a card per region (person, warehouse, trucks needed, rented / owned, drivers, branches delivered; rent / return warehouse, rent / buy truck, return a rented truck, sell an owned truck), region select on logistics staff cards; Daily Summary rows; icons icon_shopping_basket and icon_on_time_delivery from Aum's set.  
**Not in this change:** the research department (step 8); the operations department and the company report (step 9); a separate delivery fee (v1's 100 baht a delivery is dropped).  
**Validation:** `npm run typecheck`, `npm test` (474 pass; 11 new tests in `tests/engine/logistics.test.ts`), `npm run build`; the real game at 390 × 844: head office purchasing card and region cards, policy editor stock section, month-end Daily Summary rows; no console errors.

## AUM2-CHG-147 — Branch policies, the HR department and the marketing department

**Date:** 2026-12-03  
**Status:** CURRENT (PR #165 merged, `901b63a`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "ขั้นต่อไปคือขั้นที่ 6 เริ่ม" (17:18) and "โอเค" (17:37) to the restated step 6 scope with its proposals (stock targets moved to step 7, branches beyond a department keep the old rules, the CEO's LEAD effect added here); the operations department moved to step 9 as recommended on the decision card, since equipment does not wear out in the game. Design file: `aum2-company/company-phase-design-v4.md` part 6, 5.2 and 2.3.

**Before:** no branch policies; every branch sold every menu with a recipe and price; head office candidates were accounting only; the CEO's LEAD had no effect.  
**After:** `Branch.policy` (`BranchPolicy`: `closedMenus`, `staffTarget`, `maxWageThb`, `marketing` as `MarketingPolicy`); `Company.deptToday` (`DeptMorning`); `data/company.json` `headOffice.hiringDepartments` adds `hr` and `marketing`. `src/engine/branchPolicy.ts`: `defaultPolicy`, `policyOf`, `ensurePolicies` (registration, new branches, the morning), `policyMenuIds`, `isMenuClosed`, `coveredBranchIds` / `isCovered` (department capacity in branch order), `checkPolicyChange` / `setBranchPolicy`, `setPolicyHours`, `copyBranchPolicy`, `hrAgrees`, `runDepartmentsMorning` (HR hiring and manager, marketing policy and influencer, HR answering the wage request waiting for the player), `rollBranchWageRequests`. `openMenu` leaves out closed menus. `setMarketing` / `hireInfluencer` also write the branch policy after registration (`applyMarketingSettings`, `startInfluencer`). `events.ts`: `answerWageRequestIn`, `rollManagedWageRequest` takes a rule per employee. `headOffice.ts`: `hqTrainingCostThb`, `ceoLeadPoints` (morale +1 a day per point in `closeHeadOfficeMorale`). `finishDay`: HR's wage answers, then after the valuation the departments' morning. File 01 owner decision. UI: `BranchPolicyScreen` (branch list with search, hours / staff / menu facts and department tags; editor with menus, hours, staff, highest wage, marketing; copy sheet with search and select all); head office: นโยบายสาขา button, HR and marketing cards with coverage and this morning's actions, department icons (icon_hiring, icon_viral_trend), training fee after LEAD; `policy.css`.  
**Not in this change:** stock targets and buying (step 7); the operations department (step 9); the company report (step 9).  
**Validation:** `npm run typecheck`, `npm test` (463 pass; 9 new tests in `tests/engine/branchPolicy.test.ts`), `npm run build`; the real game at 390 × 844: policy list, policy editor (menus, hours, staff, marketing), copy sheet, head office with the HR and marketing cards after a morning; no console errors.

## AUM2-CHG-146 — Head office staff, the accounting department and the company's value

**Date:** 2026-12-03  
**Status:** CURRENT (PR #164 merged, `f7d5882`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: "ต่อไปเลย" and "เริ่มได้" to the restated step 5 scope, changing the valuation to the start of each 1st of the month, also when days are skipped ("ถ้าเป็นประเมินทุกวันที่ 1 ของเดือนจะดีกว่ามั้ย ... ถ้าเล่นแบบข้าม 7 วัน จะตกวันไหนก็ประเมินวันนั้น", 14:49). Design file: `aum2-company/company-phase-design-v4.md` 3.1, 3.2, 3.6 and 4.3.

**Before:** no head office staff; office seats were set only at registration; net worth after founding counted the company's net assets.  
**After:** `data/company.json` `headOffice` (candidates, levels, salary, training, bonus, departments, seat step, morale, accounting) and `valuation`; `src/config/company.ts` constants. `Company` gains `staff` (`HqStaff`), `salaryDueThb`, `hqBonusTodayThb`, `hqTrainingTodayThb`, `profitHistory`, `valuation` (`CompanyValuation`); `HeadOffice` gains `seatsAddedDay` / `seatsAdded`. `src/engine/headOffice.ts`: `hqCandidates` (3 a day from the game seed), `checkHireHq` / `hireHqStaff`, `fireHqStaff`, `checkTrainHq` / `trainHqStaff`, `checkHqBonus` / `giveHqBonus`, `hqSalaryThb`, `hqSalaryDueThb` (first month by days), `hqMoraleFactor`, `branchesPerAccountant`, `accountingCapacity` (people in training do not count), `accountingFineThb`, `addSeatsCost` / `checkAddSeats` / `addOfficeSeats`, `valueCompany`, `valuationDue`, `closeHeadOfficeBills` (training, salaries and owed salary, month-end fine; unpaid fine to unpaid expenses), `closeHeadOfficeMorale` (morale, quitting, 90-day profit history). `finishDay`: head office costs in the operating cost, morale after retained earnings, valuation once the day moves to a 1st; `DayReport` `hqSalaryThb`, `accountingFineThb`, `hqBonusThb`, `hqTrainingThb`, `hqQuit`. `foundCompany` values the company at its net assets; `officeRentDueThb` leaves out seats added this month; `netWorthThb` = owner's cash + company value × share − owner's debts. File 01 owner decision. UI: `HeadOfficeScreen` (seats with add 10 seats, accounting coverage and fine warning, staff cards with level / covers / salary tiles, morale bar, bonus, train and let go with a confirm card, candidate cards with hire); มูลค่าบริษัท with its date on the character screen company card and the Finance บริษัท tab; สำนักงานใหญ่ button on the company card; head office salary, fine, bonus and training rows and a quit alert on the Daily Summary.  
**Not in this change:** other departments' candidates and effects (steps 6–8); portraits for head office staff (empty frames for now); investors and the stock market.  
**Validation:** `npm run typecheck`, `npm test` (454 pass; 8 new tests in `tests/engine/headOffice.test.ts`), `npm run build`; the real game at 390 × 844: head office screen with staff and candidates, with no staff, character screen with the company value, Finance บริษัท tab, Daily Summary on 1 July; no console errors.

## AUM2-CHG-145 — One recipe set for every branch after registration

**Date:** 2026-12-03  
**Status:** CURRENT (PR #163 merged, `bd957ca`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: after founding every branch of the same business type shares one recipe set and one standard sell price set at the company (11:25, 11:39); design v4 order approved (11:39); "ขั้นต่อไป" (13:56) and "เริ่มได้" to the restated step 4 scope, which proposed the starting price from the same branch as the recipe and company-wide toppings (13:59). Design file: `aum2-company/company-phase-design-v4.md` 5.6.

**Before:** each branch kept its own recipes, sell prices and toppings, also after registration.  
**After:** `Branch.recentUnits` (units per menu at each of the last 30 closings, recorded in `closeBranchSales`); `data/company.json` `menu.salesLookbackDays`; `Company.menu` (`CompanyMenu`: recipes, setPrices, activeToppings). `src/engine/companyMenu.ts`: `recordRecentUnits`, `recentUnitsOf`, `companyMenuFromBranches` (top seller in 30 days, first branch with the recipe on no sales; price from the same branch; toppings from the branch that sold most topping menus), `applyCompanyMenu` / `applyCompanyMenuTo` (each branch keeps a copy of its business type's menus), `companyMenuBranchCount`. `foundCompany` builds and applies the set; `setBranchRecipe`, `setProductPrice` and `setToppingActive` write the company's set and copy it to every branch after registration; `openNewBranch` gives a new branch the company's set. File 01 owner decision. UI: `CompanyMenuBadge` strip (org chart icon) on the menu / recipe and sell price screens after registration.  
**Not in this change:** which menus each branch sells (branch policy, step 6); new menus and research (step 8).  
**Validation:** `npm run typecheck`, `npm test` (446 pass; 7 new tests in `tests/engine/companyMenu.test.ts`), `npm run build`; the real game at 390 × 844: menu / recipe and sell price screens after registration with the strip; no console errors.

## AUM2-CHG-144 — Company money apart from the owner's

**Date:** 2026-12-03  
**Status:** CURRENT (PR #162 merged, `3c2148d`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: company money apart from the owner's (10:54); monthly dividends, CEO salary set by the player, the 5M debt personal, one credit score with loans on the company (11:25); the owner's bad debt taken from salary and dividends (11:39); withdrawals as dividend then owner loan, not above the company's cash, not while overdue (11:46); "เริ่มได้เลย" to the restated 11-point step 3 scope (13:09). Design file: `aum2-company/company-phase-design-v4.md` part 3 (3.3, 3.3.1, 3.4, 3.5) and 4.3.

**Before:** after founding the player and the company shared one cash pot; the guarantee debt, bank credit and emergency money shared one overdue count and one restructuring onto the guarantee debt.  
**After:** `data/company.json` `capitalIncreaseFee` and `ownerMoney` steps; `Company` gains `ownerCashThb`, `retainedEarningsThb`, `ownerLoanThb`, `ceoSalaryThb`, `dividendPlanThb`, `lateFeeDueThb`, `overdueDays`, `lastRestructureDay`. `foundCompany` puts the capital in `GameState.cashThb` (the company's cash) and the rest in `ownerCashThb`. `src/engine/company.ts`: `setCeoSalary`, `setDividendPlan`, `checkWithdraw` / `withdrawalSplit` / `withdrawFromCompany`, `checkRepayOwnerLoan` / `repayOwnerLoan`, `capitalIncreaseFeeThb` / `checkAddCapital` / `addCapital`, `payOwnerIncome` (bad debt takes past-due interest, late fees, then principal), `companyPastDueThb`, `ownerPastDueThb`, `ownerDebtThb`, `companyNetAssetsThb`, `ownerShare`, `isMonthEnd`. `finishDay`: CEO salary at month end in the operating cost, the company's late fee and bank debts from its cash, the guarantee debt from the owner's cash, separate overdue counts (`loan.overdueDays`, `company.overdueDays`) with the credit score on the worse, seizure and bankruptcy on the company's count, retained earnings and the month-end dividend; with a company the report's debt lines are the company's and `DayReport.owner` holds the owner's. `bank.ts`: `overdueDaysNow`, `ownerDebtStatus`, capital-backed credit room (`capitalCreditRoomThb`), credit points used capped at the score, `restructure` bank debt kind. `debt.ts`: the company's restructuring moves its past due into a new 5-year debt at 15%. `netWorthThb` after founding = owner's cash + company net assets × share − owner's debts. File 01 owner decision. UI: Finance screen บริษัท tab (company money, salary and dividend steppers with the pay date, withdraw slider with the dividend / loan split, credit score with the company status, company debts with the restructured debt, the company's restructuring card, the capital line on the loan card) and ส่วนตัว tab (personal cash, guarantee debt with its own status, pay back, add capital with fee and shares); เงินส่วนตัว on the character screen; Daily Summary: CEO salary in the costs, dividend in the cash flow, a เงินส่วนตัวของคุณ card.  
**Not in this change:** investors, other shareholders and the stock market; the company's value (step 5); the header debt cell still shows every debt.  
**Validation:** `npm run typecheck`, `npm test` (439 pass; 11 new tests in `tests/engine/companyMoney.test.ts`), `npm run build`; the real game at 390 × 844: Finance บริษัท and ส่วนตัว tabs, character screen after founding, Daily Summary on 30 June with salary and dividend; no console errors.

## AUM2-CHG-143 — Company registration, the head office and the CEO

**Date:** 2026-12-03  
**Status:** CURRENT (PR #161 merged, `9aa489d`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: company needs Lv. 20 and 5 branches, founding must cost money, the player is CEO only, no dissolving and bankruptcy ends the game (10:54); FOOD / SER / END points move once at founding (11:25); design v4 order approved (11:39); "ขั้นที่ 2 ต่อ" (12:19) and "โอเค" to the restated scope (12:23). Design file: `aum2-company/company-phase-design-v4.md` part 2.

**Before:** no company could be founded; the player always worked at a branch or none after closing theirs.  
**After:** `data/company.json` + `src/config/company.ts`; `src/engine/company.ts`: `companyConditions`, `registrationCost` / `registrationFeeThb` (DBD rates), `officeDepositThb` (NEG), `officeRentPerMonthThb` (ADM), `checkFoundCompany` / `foundCompany` (fees and advisor paid, office deposit and desks as assets, shares at par 10 held 100% by the player, every manager's post the player held emptied, `playerBranchId` null), `officeRentDueThb` (last day of each month, founding month by days), `checkMoveSkillPoint` / `moveSkillPoint` / `finishSkillMove`; `GameState.company` (`Company`, `HeadOffice`, `Shareholder`); `DayReport.officeRentThb` (in the bills and `operatingCostThb`); `netWorthThb` adds the office deposit and desks; `assignPlayerManager` refuses `ceo`. File 01 "Company System Map" owner decision. UI: ตั้งบริษัท card on the character screen, `CompanyRegisterScreen` (gold name plaque, capital slider, one desk per seat, receipt with icons, cash bar; 7 icons from Aum's set added to `assets/ui/icons`, Aum 12:42–12:44), company card and the one-time − buttons on the character screen (skill buttons 36 px, Aum 12:42), CEO skill texts, no stamina cell in the header for a CEO, ค่าเช่าสำนักงานใหญ่ on the Daily Summary, no "take the post" for a CEO in the team panel, บริษัทล้มละลาย on Game Over.  
**Not in this change:** company money apart from the owner's, CEO salary, dividends, withdrawals, company credit and loans (step 3); one recipe set for every branch (step 4); more seats, head office staff and the company's value (step 5); EXP after founding (step 9). Office desks keep their cost (no depreciation yet).  
**Validation:** `npm run typecheck`, `npm test` (428 pass; 10 new tests), `npm run build`; the real game at 390 × 844: character screen with the conditions met and not met, registration screen, confirm card, character screen after founding with the company card and − buttons, header with four cells, Daily Summary with office rent on 30 June, Game Over as bankruptcy; no console errors.

## AUM2-CHG-142 — Character level, skill points and the character screen

**Date:** 2026-12-03  
**Status:** CURRENT (PR #160 merged, `f7e474c`).  
**Authority:** Aum in the project thread 2026-12-03 BKK: a level system where each level gives one point for any skill (09:56); sales EXP with no ceiling but falling off (decision card แต้มค่อยๆ ลด, 10:31); skill level 7 needs Lv. 10 then +5 per step, "Lv. 6 EXP 230/600" style (10:54); 200 × level from Lv. 20 for everyone (11:25); design v4 with its 10-step order approved and "เริ่มได้" for step 1 (11:39, 11:49). Design file: `aum2-company/company-phase-design-v4.md` part 1 and 4.3.

**Before:** the nine skills stayed as Character Creation left them; เพิ่มเติม in the Bottom Navigation was disabled; the game showed no net worth.  
**After:** `data/progression.json` + `src/config/progression.ts` hold the numbers; `src/engine/level.ts`: `addDayExp` (called by `finishDay`, result in `DayReport.exp`), `expToNextLevel`, `salesExp`, `checkAddSkillPoint` / `addSkillPoint` (refusals selling / no_points / max / needs_level), `levelNeededFor`, `netWorthThb`, `progressOf`; `GameState.progress` (`CareerProgress`). File 01 "Trait Progression หลังเริ่มเกม" owner decision. UI: `CharacterScreen` (เพิ่มเติม), dot on เพิ่มเติม while points wait, EXP card on the Daily Summary with a ไปใส่แต้มทักษะ button on a level-up.  
**Not in this change:** the company phase (steps 2–10), EXP after a company exists, employee growth.  
**Validation:** `npm run typecheck`, `npm test` (418 pass; 13 new tests), `npm run build`; the real game at 390 × 844: Daily Summary with a level-up, character screen with 2 points, confirm card, dot on เพิ่มเติม; no console errors.

## AUM2-CHG-138 — Events at three levels and the many-branch news card

**Date:** 2026-12-03  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread: event levels as proposed (2026-12-02 19:4x BKK) and design v1 §8 approved (20:14 BKK); "โอเคเมิร์จ PR 155แล้วก็ทำรอบที่3ต่อ" (2026-12-03 00:14 BKK); a country or province event may start while at least one branch it touches has room (decision card ให้เกิดได้, 00:23 BKK); the Wholesale Market is one market for everyone (decision card ตลาดเดียว, 01:14 BKK) and "น้ำท่วมก็ไม่ควรจะเป็นเกี่ยวข้องกับราคาของในตลาด" (01:14 BKK).

**Before:** every random event happened to the whole career; events that touch one shop touched the player's branch; every province had the same weather; the news card listed every item in full; the selling day showed the first open branch's shop when the player ran none; flood lasted 5 days, raised wholesale prices 25% and held the wholesale group.  
**After:** wholesale prices and missing goods follow only country events; flood lasts 2 days (shops in its province closed), has no price effect and holds only the customer group. File 03 "Multi-branch design" points 8 and 19–21, file 04 "สาขาทั้งหมด". Engine: `scope` per random event, `EventPlace` / `placeOf` / `appliesTo` / `eventScopeOf`, `provinceWeather` / `homeProvinceOf`, `marketPlace` (trip time) / `marketEvents` (country events only); `activeEvents`, `upcomingEvents`, `calendarDayEvents` and `closedByEvent` take a place; `rollMorningEvents` rolls per country / province / branch with an index of events by place; `dayWeather` takes a province salt.  
**Single-branch games are unchanged except for flood** (after the flood change the bot's 14 summaries and issues are still the same, since no flood starts in them): the 14-scenario play-test bot gives the same Daily Reports and the same final state on main (`81594ff`) and on this branch, once the new place fields (`provinceId` / `branchId` tags, `homeProvinceId`, `wasteToday.byBranch`, `id@place` repeat keys, `branchId` on theft ledger lines) are set aside.  
**Also in this change:** high morale reads each branch's own profit streak (`Branch.profitStreakDays`) when the career has many branches; the Daily Summary กำไรแต่ละสาขา list has a shop-name search with more than 3 branches (design §8).  
**Not in this change:** opportunity events.  
**Validation:** `npm run typecheck`, `npm test` (399 pass; 9 new tests), `npm run build`; the real game at 390 × 844 from a two-branch save in Bangkok and Chiang Mai: the three-part news card closed and opened, branch cards with weather and event icons, เฉพาะมีเหตุการณ์, and the selling day with the player at no branch; no console errors.

## AUM2-CHG-137 — Moving a branch and closing a branch

**Date:** 2026-12-03  
**Status:** CURRENT (PR #155 merged, `81594ff`).  
**Authority:** Aum in the project thread: design v1 §7 approved (2026-12-02 19:35–20:14 BKK, including §9: equipment that does not fit the bag is sold automatically, relocation keeps the business, upgrades and theme); "ก็เมิร์จและอัปเดตลิงก์เลยจากนั้น PR ไหนที่ยังเหลือก็ทำต่อ" (2026-12-02 23:55 BKK); bag order when closing: ingredients first (decision card, 2026-12-03 00:00 BKK).

**Before:** a branch stayed in the Area it opened in; no branch could be closed; the Daily Summary had no deposit lines.  
**After:** file 03 "Multi-branch design" points 17–18 and file 04 "สาขาทั้งหมด". Engine: `relocateQuote` / `checkRelocate` / `relocateBranch`, `fitSchedule`, `branchDepositThb`; `closePlan` / `checkCloseBranch` / `closeBranch`; `nextBranchId`; refusal `relocated`; `playerBranchIdOf` may return null and `assignPlayerManager` puts the player back to work; day counters `depositPaidTodayThb` / `depositRefundTodayThb` feed `DayReport.depositPaidThb` / `depositRefundThb`.  
**Single-branch games are unchanged:** the 14-scenario play-test bot gives the same final state and Daily Reports, number for number, on main (`92e5d02`) and on this branch. Visible change for every game: the ทำเลร้าน card on การบริหาร → ภาพรวม.  
**Not in this change:** events by country / province / branch and the new morning news card (design step 5); the selling day showing only the branch list when the player runs no branch (step 6 wording); reputation reset, since the game stores no reputation that grows over time.  
**Validation:** `npm run typecheck`, `npm test` (390 pass; 9 new tests), `npm run build`; the real game at 390 × 844 from a day-32 save with two branches: ทำเลร้าน card, ย้ายร้าน through the location pages and ยืนยันย้ายร้าน, the moved branch tagged ย้ายร้านวันนี้, ปิดสาขา confirmation and the branch list after closing with the waiting-staff button; no console errors.

## AUM2-CHG-136 — Moving employees, the waiting list and the wage-request rule

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-02: design v1 §6 approved (19:45–20:14 BKK: staff can move between branches, waiting staff get no wage, morale −2 a day, quit at 0, training goes on; managers follow one wage-request rule); "โอเคทำต่อไปเลย" (23:13 BKK) after the next step was named as moving employees, the waiting page and the wage rule.

**Before:** an employee stayed at the branch that hired them; there was no waiting list; wage requests were rolled only for the branch being looked at in the morning (the player's branch) and always waited for the player's answer.  
**After:** file 03 "Multi-branch design" points 14–16 and file 04 "สาขาทั้งหมด". Engine: `moveEmployee` / `checkMoveEmployee` (before opening, into a free slot of the target branch, duties cleared, a moved manager empties the post); `waitingStaffOf`, `sendWaitingToBranch` / `checkSendWaiting`, `letWaitingGo`, `sendBranchStaffToWaiting` (for closing a branch later), `closeWaitingDay` at Daily Closing (training day, morale `staff.json` `morale.waitingDay` −2, quit at 0, `DayReport.waitingQuit`); `managerWageRuleOf` / `setManagerWageRule`; `rollManagedWageRequest` runs each morning at every other branch with an employee manager and answers under the rule (`EventsState.managedWage` keeps this morning's names; ledger `wage_request` with `branchId` and `byManager`). `hireEmployee` refuses a person already hired at any branch or waiting. `answerWageRequest` finds the employee at any branch.  
**Single-branch games are unchanged:** the 14-scenario play-test bot gives the same final state and Daily Reports, number for number, on main and on this branch. The new buttons and rows show only with two or more branches or someone waiting.  
**Not in this change:** closing a branch (the only way people enter the waiting list) and relocation (design step 4), events by country / province / branch and the new morning news card (step 5).  
**Validation:** `npm run typecheck`, `npm test` (381 pass; 13 new tests), `npm run build`; the real game at 390 × 844 from a day-32 save with two branches: the wage-rule choice, the waiting page (send to a branch, let go), the branch list after, ย้ายสาขา of the manager with the confirmation, and both branches' state after the move.

## AUM2-CHG-135 — Branch list, opening a new branch and the many-branch selling day

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-02: design v1 approved (19:35–20:14 BKK); "งั้นก็ลงมือทำต่อได้เลย" (21:44 BKK) after the plan to build design step 2 (branch list and opening a new branch) together with step 6 (many-branch selling day and report) so every branch really sells from this change.

**Before:** one branch in practice; `openShop`, `runHour` and `finishDay` worked on the branch being looked at only; job candidates, the player's FOOD / SER / stamina and the day's spending counters were career-wide.  
**After:** file 03 "Multi-branch design" points 10–13 and file 04 "สาขาทั้งหมด". Engine: `focusBranch` / `forEachBranch` bring each branch forward in place (its day progress swaps with `Branch.heldToday`, the Central Inventory Bag's lots travel with the branch being looked at); `checkOpenDay` / `readyBranchIds`; `openShop` opens every ready branch; `runHour` runs every open branch for the shared hour; `finishDay` closes each branch's books and pays bills and debt once, `DayReport.branches` holds each branch's figures when there is more than one; `playerBranchIdOf` / `playerWorksHere`; `assignPlayerManager` moves the player and empties the old post; `checkNewBranch` / `openNewBranch` (data `economy.json` `newBranch.minDay` 31, `minCashThb` 100,000); `createBranch` builds an empty branch; candidates per branch; `rentRaiseFactor` counts a later branch's years from its `openedDay`; the bank's seizure and the Game Over check look at the equipment of every branch. Day spending counters moved from GameState to the branch.  
**Single-branch games are unchanged:** the 14-scenario play-test bot (up to 596 days) gives the same final state and Daily Reports, number for number, on main and on this branch; screens opened from saves look pixel-identical to main except Shop Overview's action row, which has the new สาขาทั้งหมด button.  
**Not in this change:** relocation and closing, moving employees, the waiting list and the wage-request rule (design step 3–4), events by country / province / branch and the new morning news card (step 5), a filter for branches with events, weather per province on the cards. Until step 5 events touch the career as a whole, and one-shop events touch the player's branch.  
**Validation:** `npm run typecheck`, `npm test` (368 pass; 14 new many-branch tests; economy and market fingerprints updated on purpose for the new-branch numbers), `npm run build`; the real game at 390 × 844 from a day-32 save: สาขาทั้งหมด, เปิดสาขาใหม่ through business / location / name, the new branch's shop page, one เปิดร้าน with one branch not ready, the all-branches bar and list on the selling day, Daily Summary all branches and each branch, the next day's branch list, and taking another branch's manager post with the confirmation.

## AUM2-CHG-134 — Many-branch storage

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-02 19:25–20:14 BKK: multi-branch, relocation and closing design approved ("โอเคตามที่เสนอเลย", job candidates per branch); first step as restated (store many branches, old saves become branch 1, no visible change), "ลงมือเลยอย่างรอบคอบและละเอียดถี่ถ้วนรัดกุม" (20:17 BKK).

**Before:** GameState held one `branch` plus the shop's name, business type, province, Market Area, unlocked installation points and theme on GameState itself, and a `branchAreaIds` list.  
**After:** those six fields live on `Branch`; GameState has `branch` (the branch being looked at) and optional `otherBranches`. New engine helpers `allBranches`, `branchCount`, `findBranch`, `switchBranch` (swaps the branch being looked at without reordering the others). `branchAreaIdsOf` reads every branch's Market Area. On load, `upgradeLegacyBranchFields` moves the fields of an older save into branch 1 (a value already on the branch wins; a missing theme stays the default; missing installation points get the starting points) and drops `branchAreaIds`. The approved multi-branch design is recorded in file 03 "Multi-branch design"; file 04 Save System notes the new shape. Fix found on the way (Aum 21:25 BKK, "อะไรที่มันไม่ถูกก็แก้แค่นั้น"): a new game now stores the province the player chose; before, every career stored Bangkok, so the Marketing overview could not find the Traffic Tier of a shop outside Bangkok. Old saves are not corrected (Aum: saves do not matter before release).  
**Not in this change:** branch list screen, opening / relocating / closing branches, moving employees, per-branch events and the many-branch selling day and reports (later change sets, each asked for first). Random events, the day in progress and the last Daily Report stay career-level for now.  
**Validation:** `npm run typecheck`, `npm test`, `npm run build`; the 14-scenario play-test bot (up to 596 days) gives the same final state, number for number, on main and on this branch; 49 saves written by main load and convert correctly; 168 screens opened from those old saves look pixel-identical to main (only the running selling-day clock differs); one day played through the UI from four old saves ends on identical screens; a new game for each business reaches the shop screen.

## AUM2-CHG-133 — ข้าวกะเพราหมูชิ้น and employee names

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-02 18:55 and 18:58 BKK: basil pork rice is sliced pork only, renamed กะเพราหมูชิ้น with the ข้าว prefix every boxed meal has; a ground-pork basil menu may be added later as its own menu (any deboned meat can be ground); employee names are first name + surname, modern and international (Thai, Western, Japanese, Korean), 20–40 per gender.

**Before:** `basil_pork_rice` "ข้าวกะเพราหมู" allowed pork_ground / pork_belly / pork_tenderloin / pork_shoulder; 16 male and 16 female first names, some old-fashioned (สมชาย, สมหญิง).  
**After:** "ข้าวกะเพราหมูชิ้น" allows pork_belly / pork_tenderloin / pork_shoulder. On load, a saved recipe holding an option its menu no longer allows takes the menu's first option (ground pork → pork belly). 40 male and 40 female full names in `data/staff.json`; employees already hired keep their names. ข้าวหมูกระเทียม keeps ground pork.  
**Validation:** `npm run typecheck`, `npm test` (products fingerprint recaptured on purpose), real game at 390 × 844 (Management card, employee tab, candidates list with the longer names).

## AUM2-CHG-132 — Play-test fixes

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-02 18:41 BKK, after the play-test report: S05 should work with one person at half capacity ("ให้สามารถใช้คนเดียวได้แต่กำลังการผลิตก็ลดลงครึ่งหนึ่ง"); the other two fixes as proposed ("นอกนั้นก็แก้ไปตามนั้น").

**Before:** S05 (needs 2 operators) stood idle with one person, so a boxed-meal shop with only S05 could not open on a day its employee was sick, and the message asked to install a stove; the shop Management card always said "คุณดูแลร้านเอง" with the player's picture even when an employee was manager; "ไม่พบจังหวัดนี้" was light text over the kitchen photo.  
**After:** a machine built for more people runs with fewer at capacity × people ÷ crew (S05: 1 person 30 boxes an hour, 2 people 60), in automatic and assigned duties; equipment and duty texts say "ใช้ 2 คนทำได้เต็มที่ คนเดียวทำได้ครึ่งเดียว". The Management card shows the player (picture + "คุณดูแลร้านเอง") or the employee manager (empty frame + "{ชื่อ} ดูแลร้าน"). "ไม่พบจังหวัดนี้" sits in a cream card with dark text. Files 02, 04, 06 updated.  
**Validation:** `npm run typecheck`, `npm test`, play-test bot (boxed-meal shops open on sick days), real game at 390 × 844.

## AUM2-CHG-131 — Random events

**Date:** 2026-12-02  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the thread "วางแผนระบบเหตุการณ์สุ่ม", 2026-12-02: event list from the icon set; no effect longer than 7 days; few overlapping events and never opposite customer effects on one day; answers to the 10 decisions (15:51 BKK) and to the 4 clarifications (15:58 BKK); notification mockups OK; "เริ่มได้เลย". Follow-up the same day ("ลงมือเลย"): refuse a wage request costs morale −5 instead of −20; shop-scene icons replaced by a calendar opened from the header date cell (red count dot), day cells show only events that have started, holidays and payday appear only once announced, upcoming events stay as purple rows in the list.

**Before:** weather only, 3 types picked through 3 forecast patterns; wholesale prices always BasePrice (feature gate in file 06 §9.1); no events.  
**After:** file 02 "Random Events — AUM2-CHG-131": a morning roll at 05:00 (seeded) with at most 3 random events, one per group, one customer-changing event at a time (calendar included), group held from the warning day, 14-day repeat wait, no bad event in the first 7 days, total customer effect 40%–180%; 5 calendar events; 27 random events; permanent rent raise (+5% a year), bank interest change (±1% on new credit) and wage request (morale below 30, 50%, 15-day wait; accept +50 baht/day for good and morale +2, refuse morale −5). Weather has 7 types with seasonal chances (file 06 §10). Fruit and vegetables cost 70% in their 120-day harvest season. UI as file 04 "Random Events UI" (calendar, `GameState.events.history` keeps ended random events for it).  
**Not in this change:** opportunity events (partnership, table booking) — next task; quality-based events (influencer review, negative review, award) — dropped for now; machine breakdown, tax, fire, hygiene inspection.  
**Open points for Aum:** harvest start dates (file 02) are the developer's draft; heavy rain and storm both use the storm icon (Aum chose weather_storm for heavy rain on 2026-12-01); day 1 of every career is New Year (31 Dec–1 Jan), so its customer change applies on day 1.  
**Validation:** `npm run typecheck`, `npm test` (345 pass; economy and market fingerprints updated on purpose), `npm run build`; real game at 390 × 844 (news card, wage-request card, header calendar, weather story, wholesale, selling day, day summary).

## AUM2-CHG-129 — Skills at work

**Date:** 2026-12-02  
**Status:** CURRENT (PR #146 merged, `954cd52`).  
**Authority:** Aum in the project thread, 2026-12-02 09:32 and 09:40 BKK: FOOD as proposed; OPS adds +1 fridge day per point (bound to the character, every shop); END, PROC, NEG, SER, MKT as proposed; ADM rent only; LEAD as redesigned ("ทำเลย").

**Before / After:** see the owner-decision note in file 01 ("what each trait does in the game"). Code: `storage.ts` (`ageFreshLot`, `fridgeStorageDays`), `day.ts` (END stamina, FOOD / SER error draws, Closing spoilage, LEAD morale), `market.ts` (PROC price), `installation.ts` (`depositAfterNeg`), `bank.ts` (`equipmentSalePriceThb`), `marketing.ts` (MKT fees and boost), `demand.ts` (Social, Membership), `staff.ts` (`leadPointsOf`, `trainingCostThb`), data `economy.json` (`baseRates.serviceError`).  
**Open points for Aum:** the SER base error of 5% is the developer's proposal; Menu Promotion +2 is rounded, so it only changes from 5 MKT points; fridge life is not extended for lots already in the fridge; second branches do not yet show the NEG deposit; an employee manager lends their บริหารงาน level as LEAD.  
**Validation:** `npm run typecheck`, `npm test` (327 pass, fingerprints of economy.json updated).

## AUM2-CHG-128 — ADM (งานธุรการ) lowers the rent

**Date:** 2026-12-02  
**Status:** CURRENT (PR #145 merged, `eb08198`).  
**Authority:** Aum in the project thread, 2026-12-02 08:39–09:32 BKK: paperwork is "too silly"; ADM covers running costs and was then narrowed to the rent only; use the word งานธุรการ.

**Before:** ADM was not stored and did nothing.  
**After:** `Traits` also holds END, MKT, ADM, LEAD (optional, old saves 0), passed from the survey. At Daily Closing the rent is multiplied by `1 - ADM x 5%` (rounded half up). Electricity, water and the late fee are unchanged. Survey name and description say งานธุรการ. File 01 has an owner-decision note.  
**Validation:** `npm run typecheck`, `npm test` (320 pass).

## AUM2-CHG-126 — Topping surcharge follows Discount / Membership

**Date:** 2026-12-02  
**Status:** CURRENT (PR #143 merged, `2df6545`).  
**Authority:** Aum in the project thread, 2026-12-02 07:59 BKK: "ส่วนลดสมาชิกลดค่าท็อปปิ้งไหมก็ลดไปด้วยรวมๆกันไป".

**Before:** the topping surcharge was added in full even when the order paid a Discount / Membership share of SetPrice.  
**After:** `day.ts` multiplies each topping surcharge by the order's price share (`pricePct`), so SetPrice and surcharge are reduced together. Delivery (100%) is unchanged.  
**Reason:** open point of CHG-124.  
**Validation:** `npm run typecheck`, `npm test` (319 pass).

## AUM2-CHG-125 — Employee and manager (การบริหาร)

**Date:** 2026-12-01  
**Status:** CURRENT (PR #142 merged, `2c660f5`).  
**Authority:** Aum in the project thread, 2026-12-01 22:17–22:54 BKK: manager and employee decisions, final morale rules, and the order "PR Credit 30 → PR A → PR B → PR C พนักงานและการบริหาร".

**Before:** no staff; the player was always the operator and nobody had to be manager.  
**After:** file 03 (new "พนักงานและผู้จัดการ" bullet). "โฆษณาและการตลาด" is now **การบริหาร** with one tab row: ภาพรวม, พนักงาน (manager slot on top, employee below), โฆษณา, โปรโมชั่น, ช่องทางขาย (the four marketing tabs unchanged). Employee pictures are empty frames until Aum supplies pictures. A new game starts with an empty manager slot and the shop cannot open until the player picks "ตัวเอง"; saves from before the slot count the player as manager. One employee per branch from three candidates a morning (picture, name, two skills of ทำอาหาร / บริการ / บริหารงาน worth 1–3); hiring is free, letting go is free before opening. Wage 500 THB a day is paid first at closing on days worked; a shortfall is carried as an unpaid bill. If any unpaid bill is carried in the morning the employee stays home (no wage, morale −15, the shop can still open). A working employee is a second operator for the machines and each skill they have is averaged with the player's trait (cook → FOOD, service → SER, manage → OPS); below morale 50 their skill counts in proportion. Morale starts at 50, cap 100, 0 quits: +1 wage paid in full, +1 profit day, +1 bonus of 200 THB (once a day), +2 day ended without opening; −15 no-show, −1 shop closed early by stamina, −1 stock-outs turned away more than 1/5 of the orders.    
Wage and bonus are rows in the Daily Summary costs (no separate staff card); yesterday's staff news (morale change with its reason, no-show, rest day, wage paid short, quit) is written as full sentences under the bar on the employee tab. In-game "morale" is worded "กำลังใจ"; the employee tab carries no rules text.
**Reason:** F2 follow-up; staff was the last of the ordered work.  
**Source of Truth:** Aum's decisions above; file 03 "Branch responsibility gate"; file 01 trait names.

**Update 2026-12-02 (Aum 00:20–00:42 BKK, "ทำให้ครบทุกอย่างในไฟล์"):** the system is now complete in one pass: employee can be manager (wage +500, outside the slot count; player taking the post back turns them into a normal employee); slots 1 manager + 1 open + 2 locked (shop upgrade levels); candidates have 1–3 random skills; wage = 400 + 50 x skill points; training (pick a skill, +1, 2,000 THB, 3 days, wage still paid, row ค่าอบรมพนักงาน); duties modal "กำหนดหน้าที่" (who runs which machine, one person may run different kinds, existing group limits kept, unassigned machines idle once duties are set; `Crew` map in production.ts). Old saves are not supported. Data: data/staff.json (wageThbPerDay removed). Assumptions to confirm: trait averaging gives one share per skilled employee; crew is auto-placed until the player sets duties; the player always runs machines; LEAD not built.

**Open points for Aum (my readings):**
- Cash never goes below 0 in this game, so "cash negative in the morning" is read as "an unpaid bill is carried from closing".
- A skill the employee lacks does not dilute the player's trait (average only over people who have the skill). The employee's บริหารงาน (OPS) has no effect yet because nothing in the game uses OPS.
- Employee stamina is the same number as the player's (both start 100 and lose the same per open hour), so it is not stored twice.
- "End day without opening" is the existing path (a day that reaches the Daily Summary without opening); no new button was added.

**Validation:** `npm run typecheck`, `npm test` (tests/engine/staff.test.ts, 26 tests), `npm run build`; real game at 390 × 844.

## AUM2-CHG-124 — Toppings and the cream-cheese foam mixer

**Date:** 2026-12-01  
**Status:** CURRENT (PR #141 merged, `c8d7a46`).  
**Authority:** Aum in the project thread, 2026-12-01 22:54 BKK: order of work "PR Credit 30 → PR A บิงซู → PR B Topping → PR C พนักงาน".

**Before:** the smoothie shop sold plain drinks only.  
**After:** files 02 "Global Topping System V1", 06 §19 / §20, 08 §29, 03 "Topping Order and Accounting Integration": six topping kinds (cream cheese, whipped cream, cocoa, wafer, pearl, jelly) for the 10 smoothies and 3 bingsu (not cold press). The Menu / Recipe screen has a card **ท็อปปิ้งของสาขา** with an on / off button per kind, saved in the career save (`branch.activeToppings`). In the selling hour every sold cup draws its own toppings (seeded from game seed, day, hour, order and cup, so a replay gives the same result): 1–5 kinds by 50 / 20 / 15 / 10 / 5 %, capped at the number of candidates, then kinds by weight 1 / 2 / 1 / 1 / 3 / 3 without repeats. After the draw a kind with less than 30 g in the warehouse is dropped and the cup is still sold; the delivered kinds add their fixed surcharge (20 / 10 / 10 / 5 / 5 / 5 THB) to revenue and take 30 g each at FIFO lot cost into the menu's cost of goods (ต้นทุนขาย by item). Toppings add no time, demand or quality change. Cream cheese is a candidate only while the foam mixer SP02 (4,500 THB, 0.20 % a day, 0.50 electricity units an hour, no capacity) is installed; SP02 goes on the three rear-counter points of the smoothie shop. Six new ingredient options (cream cheese, whipped cream, cocoa powder, wafer, ready pearls, ready jelly) are sold in the Wholesale Market of the smoothie shop with Thai descriptions.  
**Reason:** F2 follow-up; the approved topping system was not built.  
**Source of Truth:** file 02 "Global Topping System V1", file 06 §19.1 and §20, file 08 §29, file 03.

**Open points for Aum:** the picture for cream cheese is the owner's `topping-custard-cream` (no cream-cheese picture in the pack); the Thai name of SP02 (เครื่องตีครีมชีส) is a translation of the stable ID; the surcharge is added in full, not reduced by Discount / Membership; the Daily Summary does not yet list toppings apart (they are inside the menu's sales and cost).

**Validation:** `npm run typecheck`, `npm test` (tests/engine/topping.test.ts; data tests for SP02 and the topping options; fingerprints updated), `npm run build`; real game at 390 × 844.

## AUM2-CHG-123 — Bingsu and cold press

**Date:** 2026-12-01  
**Status:** CURRENT (PR #140 merged, `f9487be`).  
**Authority:** Aum in the project thread, 2026-12-01 22:11–22:54 BKK: do the rest first (bingsu, cold press, toppings, employees); production keeps one hourly-capacity logic for every shop; order of work "PR Credit 30 → PR A บิงซู → PR B Topping → PR C พนักงาน"; "โอเคเริ่มเลย".

**Before:** the smoothie shop sold only the 10 blender smoothies.  
**After:** files 02 / 06 / 08: bingsu `mango_bingsu`, `strawberry_bingsu`, `watermelon_bingsu` made on the ice shaver SP01, and cold press `orange_cold_press_juice`, `pineapple_cold_press_juice`, `watermelon_cold_press_juice` made on the juicer SP03, with the Product Register recipes and Cup + Bag. SP01 and SP03 (price, 30 cups an hour, electricity, depreciation) go on the same two machine points as the blenders. Blenders, SP01 and SP03 share one operator's limit of two machines (one owner runs two in all) and each machine makes only its own menus, so capacity is read per machine family. A menu whose machine is missing or has no operator is not offered to customers. SP03 adds +5 food quality to the three cold press menus only (file 08 §23). Bingsu and cold press have no Product Preference row in file 06 §17, so they use the default Base Preference 10 for every Segment plus the cup and bag bonus. The two machines' names are translations of the stable IDs. Pictures from the owner's pack: the 2 machines, 3 bingsu and 3 cold press menus.  
**Reason:** F2 follow-up; the smoothie business has 16 menus in the approved Register.  
**Source of Truth:** file 02 "ร้านน้ำปั่น", Production equipment restrictions; file 06 §19.1; file 08 §23, §28; CHG-062 Product Register.

**Not in this change:** toppings and SP02 (PR B); employees; a Product Preference row for bingsu and cold press (none in the spec).

**Validation:** `npm run typecheck`, `npm test` (tests/engine/smoothie.test.ts extended; data tests for SP01 / SP03, bingsu and cold press products; fingerprints updated), `npm run build`; real game at 390 × 844.

## AUM2-CHG-122 — Credit score starts at 30

**Date:** 2026-12-01  
**Status:** CURRENT (PR #139 merged, `eedbfa1`).  
**Authority:** Aum in the project thread, 2026-12-01 22:48 BKK: "เครดิตของผู้เล่นน่ะมันควรจะเริ่มที่30ก็พอ70มันเยอะไปเพราะว่ามันจะกู้ได้700,000เลย", and 22:54: start with the credit PR first.

**Before:** a new game started with 70 credit points, so the bank limit on day 1 was 700,000 (score × 10,000 at normal debt status).  
**After:** file 03 "คะแนนเครดิต": a new game starts at 30 points, so the first loan is at most 300,000; saves with no stored score also read as 30. The formulas (1 point per 10,000 borrowed, points back on repayment, +1 per 5 clean closings, overdue penalties, rate 15% + 0.1% per point below 100) are unchanged; the CHG-118 example with 70 points stays as an example of the rule.  
**Reason:** a 700,000 loan on day 1 made "borrow the maximum" too strong (2026-12-01 balance review).  
**Source of Truth:** file 03 credit score; `data/economy.json`.

**Not in this change:** any other credit rule, existing loans, the 5,000,000 guarantee debt.

**Validation:** `npm run typecheck`, `npm test` (bank and debt tests keep a 70-point shop as their fixture; new test that a new game starts at 30 with a 300,000 limit; config fingerprints updated), `npm run build`.

## AUM2-CHG-121 — Smoothie shop playable

**Date:** 2026-12-01  
**Status:** CURRENT (PR #138 merged, `24ea468`).  
**Authority:** Aum in the project thread, 2026-12-01 19:31–21:47 BKK: "ทำ F2 ร้านข้าวกล่องและร้านน้ำปั่น", split into two PRs; smoothie as specified (10 menus and blenders BL01–BL05; bingsu, cold press and toppings later); blenders stand at the same points as the pork grills; smoothie uses the original (control) purchase rates of file 06 §17; "โอเคเริ่มมาเลยเดี๋ยวทำทีเดียว".

**Before:** choosing the smoothie shop led to an empty page; the catalog had cups but no menu used them.  
**After:** the smoothie shop plays the whole loop. Files 02 / 06: blenders BL01–BL05 (price, cups per hour, electricity per hour, depreciation; no fuel; one operator runs two blenders, so the owner alone runs both); two blender points `blender_1` and `blender_2` at the pork shop's grill places, other points as the pork shop; ten menus (fruit 200 g, or 150 g with 50 ml milk for banana, strawberry and avocado; syrup 20 ml; ice 200 g) with the Product Register recipes; 12 new ingredient options (10 fruits, syrup, ice); the four cups are now in the packaging catalog and a smoothie takes one cup and one bag (recipes keep an optional cup, older saves have none); smoothie propensity, Basket, Product Preference, weather (+0.20 / 0 / −0.35) and service time (0.5 + 1.0 minutes). Blender names are translations of the stable IDs. Wholesale Market descriptions were written for the 25 new items (rice, basil, chili, garlic, oil, seasoning, egg, fruits, syrup, ice, cups) in the style of the pork items (Aum, 2026-12-01 21:58 BKK), table in file 06 after CHG-086. The owner's pictures are used for the 5 blenders, 4 cups, 12 ingredient trays and 10 smoothies; the smoothie scenes are now in the preload list.  
**Reason:** F2 of the 2026-12-01 features audit.  
**Source of Truth:** file 02 business dataset "ร้านน้ำปั่น"; file 06 §1, §2, §10, §13.1, §17, §19, §19.1; file 08 §28; CHG-062 Product Register and Packaging Catalog.

**Not in this change:** bingsu, cold press and toppings (SP01–SP03 machines); employees; chicken breast / tenderloin and similar pictures still missing.

**Validation:** `npm run typecheck`, `npm test` (new `tests/engine/smoothie.test.ts`; data tests extended to blenders, cups, smoothie products and options; config fingerprints updated), `npm run build`; real game at 390 × 844.

## AUM2-CHG-120 — Boxed-meal shop playable

**Date:** 2026-12-01  
**Status:** CURRENT (PR #137 merged, `363268c`).  
**Authority:** Aum in the project thread, 2026-12-01 19:31–19:54 BKK: "ทำ F2 ร้านข้าวกล่องและร้านน้ำปั่น", split into two PRs (boxed meal first); stoves stand on the floor in the gap where the boxed-meal scene's rear counter is shorter (two stoves); boxed meal uses the original (control) purchase rates in file 06 §17; one owner runs one stove per the specification; stove pictures chosen by Aum (S01 = high-pressure stove, S02 = stove with shelf, S03 = range with oven, S04 = range with griddle, S05 = six-burner oven), the other stove pictures are kept in the project files as unused items.

**Before:** choosing the boxed-meal shop led to an empty page; only the pork shop had menus, equipment, a Shop Template and customers.  
**After:** the boxed-meal shop plays the whole loop. Files 02 / 06: stoves S01–S05 (price, boxes per hour, fuel, depreciation, one operator for S01–S04 and two for S05; one operator runs one stove, two grills for pork); five menus with the Product Register recipes (eggs kept as 60 g-eq, bought by the tray of 30); 15 new ingredient options (6 meats, 3 rice, basil, chili, garlic, oil, seasoning, eggs); boxed-meal customers (control purchase propensity, Integer Basket, weather 0 / 0 / −0.10, service 0.5 + 1.0 minutes, Product Preference table per Segment); the boxed-meal Shop Template (two floor points `stove_1`, `stove_2`, same rear-counter, fridge, cabinet and shelf points as the pork shop); the wholesale market lists only what the business uses. A stove with no operator is idle and burns no fuel. Selling-unit words follow the business (ชุด, กล่อง).  
**Reason:** F2 of the 2026-12-01 features audit.  
**Source of Truth:** file 02 business dataset "ร้านข้าวกล่อง"; file 06 §1, §2, §10, §14, §17, §19, §19.1; file 08 §28; CHG-062 Product Register.

**Not in this change:** the smoothie shop (CHG-121); employees (a second operator); boxed-meal product pictures, chicken breast / tenderloin, turkey and egg pictures (shown as named empty frames until supplied); bingsu, cold press and toppings.

**Validation:** `npm run typecheck`, `npm test` (new `tests/engine/boxedMeal.test.ts`; data tests extended to stoves, boxed-meal products and options; config fingerprints updated), `npm run build`; real game at 390 × 844 and the full shop scene.

## AUM2-CHG-118 — Bank credit spends credit points

**Date:** 2026-12-01  
**Status:** CURRENT (PR #135 merged, `ca43333`).  
**Authority:** Aum in the project thread, 2026-12-01 16:33–16:42 BKK: "กดกู้ 700,000 ก็ใช้เครดิตไป 70 เครดิตก็จะต้องเหลือ 0"; answers to Claude's questions: points come back as principal is repaid (10,000 = 1 point); several loans with a 30-day wait (from the second loan; the 60-day restructuring ban stays); proportional; interest from the points left before borrowing ("คิดง่ายๆ จากเครดิตที่เหลือ"); overdue and restructuring penalties unchanged, bank credit overdue counted with the guarantee debt (already so); show "คะแนนเครดิต 70/100"; emergency money uses no credit; card texts "ตามที่เสนอ".

**Before:** limit = score × 10,000 × debt-status share minus bank credit still owed; borrowing did not change the score; loans could be taken back to back.  
**After:** file 03 "การกู้ใช้คะแนนเครดิต": borrowing takes 1 point per 10,000 off the score at once; the limit is the score left × 10,000 × debt-status share (nothing subtracted again); the rate uses the score before the loan; every 10,000 of principal repaid returns 1 point (max 100), including money from a forced sale; the past-due part moved by a restructuring returns no points; the next loan waits 30 days. Finance screen: new credit and loan card texts, the line **การกู้ครั้งนี้ใช้เครดิต N คะแนน**, and the grey button **กู้ได้อีกครั้งในอีก N วัน** while waiting (file 04). Credits from older saves hold no points and return none.

**Not in this change:** emergency money, overdue and restructuring penalties, debt status shares, the guarantee debt.

**Validation:** `npm run typecheck`, `npm test` (new cases in `tests/engine/bank.test.ts` and `tests/engine/debt.test.ts`; file 03 wording checked in `tests/data/economy.test.ts`; config fingerprints updated for `credit.repeatWaitDays`), `npm run build`; real game at 390 × 844.

## AUM2-CHG-117 — Tier picture on a light card at the tier card's top left

**Date:** 2026-12-01  
**Status:** CURRENT (PR #134 merged, `5b0b71d`).  
**Authority:** Aum in the project thread, 2026-12-01 16:10 BKK: "เอาภาพทำเลทอง ทำเลมาตรฐาน ทำเลประหยัดไปใส่ในช่องด้วย โดยเอาไว้ที่มุมซ้ายบน มีการ์ดสีอ่อนเป้นพื้นหลัง อยู่ในการ์ดทำเลอีกที".

**Before:** each tier card showed its picture as a small icon before the tier name, with the tier badge at the right.  
**After:** file 04 "ภาพย่านและระดับทำเล": the tier picture sits at the tier card's top left on a light card of its own (84 px square, rounded, cream-white with a thin soft outline) inside the tier card; beside it is only the coloured tier badge. The plain tier name, which repeated the badge, was removed (Aum, 16:16 BKK: "ทำไมต้องมี 2 อัน เอาออกไปอันนึง").

**Not in this change:** the stats, the select button, game logic, numbers.

**Validation:** `npm run typecheck`, `npm test`; real game at 390 and 360 px wide.

## AUM2-CHG-116 — Customer mix with Segment pictures in Location Selection

**Date:** 2026-12-01  
**Status:** CURRENT (PR #133 merged, `fe9ef4a`).  
**Authority:** Aum in the project thread, 2026-12-01 13:42–13:49 BKK: "ในหน้าเลือกทำเล ต้องแสดงข้อมูลสัดส่วนลูกค้าด้วย พร้อมใส่ไอคอน"; on two sample images (A: top 3 on each category card, B: all 12 above the tier cards) chose both pages, "แต่เอาเป็นไอคอนเล็กๆ เหมือนอีโมจิหน้าข้อความ ไม่ต้องทำเป็นการ์ด".

**Before:** Location Selection showed no customer mix; it appeared only in the ภาพรวม tab after the shop opened.  
**After:** file 04 "สัดส่วนลูกค้า": the tier page starts with the ภาพรวม tab's 12-Segment box **สัดส่วนกลุ่มลูกค้าที่ผ่านทำเลนี้** with a small Segment picture before each name and no bars (the percent follows the longest name of its column, both columns centred), in the Location Selection cream and brown colours. The category page shows no customer mix. Earlier drafts in this PR (plain lines; then the blue Marketing box also on the category cards) were replaced on Aum's feedback, 13:54, 14:12 and 14:18 BKK (bars removed). The pictures (128 px, cut from Aum's Segment picture sheet) are in `assets/ui/segments/` and the preload list. Aum then sent category and tier pictures (14:25 BKK, "ตัดแล้วเอาไปใส่"): file 04 "ภาพย่านและระดับทำเล" puts them before the category and tier names (`assets/ui/locations/`); on Aum's sample (14:38 BKK) the category picture is large, overlaps the card's left end and sticks out above it with its white sticker edge whole, and the card is shortened so it starts under the picture's right end and no card edge shows through gaps in the picture (14:43 BKK); then, on Aum's side-by-side comparison (14:49 BKK), a thin card with small rounded corners and the large picture standing on its bottom line, as one button; ย่านชุมชน has no picture yet and keeps an empty space. Then, on Aum's new sample (15:00 BKK, "ทำมาใหม่ประมาณนี้"), each category card is a rounded card with a white pill name bar along its top, the large picture covering the card's top-left corner and the pill's left end, and a short description of the category's distinctive traits below (new `content.location.categoryDescriptions`; the ย่านการค้า text is Aum's own), with the area count at the bottom right, in the screen's existing colours; Aum's three new pictures replace ย่านท่องเที่ยว and ย่านอุตสาหกรรม and add ย่านชุมชน. On Aum's check (15:07 BKK, "มั่นใจว่าทำตามตัวอย่าง ทั้งขนาด ทั้งแนวการวาง ?") the card was re-measured from the sample and scaled ×1.115: the picture is turned 30° anticlockwise and centred on the card's top-left corner, the name and description sizes, pill height and spacing follow the sample; long names keep clear of the picture, and compound words no longer break across lines. Then Aum gave the placing rule (15:17 BKK): the left end of the picture's ground lies exactly on the card's left edge and the right end exactly on its top edge, enlarging a picture that falls short and shrinking one that overshoots; each picture's size, turn and position are computed from its own ground ends, with the left end at the same height on every card. The turn is 36° anticlockwise (Aum, 15:30 BKK: the angle had not been measured); it was found by turning the real picture over the sample in 0.25° steps and keeping the best overlap. Aum then sent a new set of all five category pictures (15:38 BKK, "ทำใหม่ทั้งหมด ใช้ภาพชุดนี้แทน แล้วลบอันเก่าทิ้งเลย"): rows of buildings on a straight base; they replace every earlier category picture (old files deleted), keep the 36° turn and the edge rule, with the ends at the base's bottom corners. Finally (15:51 BKK, "ทำมาใหม่ แบบนี้ ใช้ภาพชุดใหม่ แล้วลบชุดเก่าออกไปเลย" with a new sample and a new set of long picture strips): the strip lies on top of the card, covering its top edge, with its ends at the card's left and right edges and the white sticker edge sticking out a little past them (Aum, 15:52 BKK); the full-width name pill and the description follow, all measured on the 318 px sample card and kept in proportion with cqw. Every earlier category picture was deleted. Aum accepted the layout (16:04 BKK) and asked for a smaller description font with the rest tightened to save space: description 6.4cqw, name 9cqw, pill 11cqw tall, smaller padding and gaps.

**Not in this change:** the ภาพรวม tab segment list, game logic, numbers.

**Validation:** `npm run typecheck`, `npm test` (image preload list matches assets/), `npm run build`; real game at 390 px wide.

## AUM2-CHG-115 — Thai name of the homemaker segment

**Date:** 2026-12-01  
**Status:** CURRENT (PR #132 merged, `d66918a`).  
**Authority:** Aum in the project thread, 2026-12-01 13:18 BKK: confirmed `homemaker` means any gender, "งั้นก็ต้องปรับในภาษาไทยเป้น พ่อบ้าน/แม่บ้าน", then "ทำเลย".

**Before:** segment `homemaker` was named แม่บ้าน.  
**After:** it is named พ่อบ้าน/แม่บ้าน in the game and in files 02, 06 and the CHG-020 Decision Register. The Segment ID `homemaker` and every number for the segment are unchanged. Older Changelog entries keep the old name as history.

**Validation:** `npm run typecheck`, `npm test`.

## AUM2-CHG-114 — Header icons from Aum's icon set

**Date:** 2026-12-01  
**Status:** CURRENT (PR #132 merged, `d66918a`).  
**Authority:** Aum in the project thread, 2026-12-01 12:24–12:35 BKK: sent four icon sheets (80 icons) to cut out as assets, then "เปลี่ยนตรงนี้ก่อน" on the Header with the proposed icon for each slot.

**Before:** the Header status labels and cash pill used phone emoji.  
**After:** they use pictures from Aum's set (file 04 "สีแถบหัวและแถวสถานะ"), slightly larger than the emoji were; the emoji remains only as a fallback if a picture fails to load. The 8 used pictures are in `assets/ui/icons/` and in the preload list. The other 72 cut-out icons stay in the project files (`aum2-icons/icons/`) until a screen uses them.

**Not in this change:** any other screen's icons, game logic, texts.

**Validation:** `npm run typecheck`, `npm test` (image preload list matches assets/), `npm run build`; real game at 390 and 360 px wide.


## AUM2-CHG-157 — Ingredient clean-up: plain market names, one sticky rice set

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: ingredients must be the plain item bought at the market, preparation loss goes into the recipe weight, and the same item must be the same in every shop (14:36); proposal `aum2-missing-images/ingredient-cleanup-proposal-v1.md` accepted with sticky rice changes (14:47); stars, calamansi 30 THB/kg, yanang leaf 50 THB/kg and "ทำเลย" (14:56).

**After:**
- Sticky rice (`sticky_rice`): ข้าวเหนียว ★1, ข้าวเหนียวดำ ★2, ข้าวเหนียวเขี้ยวงู ★2, ข้าวเหนียวอัญชัน ★3, ข้าวเหนียวดำลืมผัว ★3 in every sticky rice slot; black sticky rice bingsu takes only the two black ones. `sticky_rice_rd6` and `sticky_rice_black_luem_phua_organic` removed.
- One order add-on `sticky_rice_add_on` (75 g, 10 / 15 / 20 THB by stars) in `data/order_add_ons.json`; Isan and Northern name it with `orderAddOnId`.
- Whole items, quantity = old quantity ÷ usable share, price = old price × usable share (cost per plate unchanged): shrimp `white_shrimp` / `tiger_prawn` / `river_prawn` / `lobster` (0.6), `thai_mackerel` / `thai_mackerel_maeklong` (0.55), `sweet_corn` / `sweet_corn_bicolor` (0.5).
- Juice replaced by the fruit: orange 270 g (all three oranges) for 120 ml juice, lime 35 g for 12 ml, ส้มจี๊ด `calamansi_fresh` 80 g at 30 THB/kg for 28 ml, ใบย่านาง `yanang_leaf_fresh` 20 g at 50 THB/kg for 80 ml.
- One peanut `peanut_basic` (ถั่วลิสง 92 THB/kg); roasted-peanut slots use it at 1.1 × the weight.
- Palm sugar: น้ำตาลมะพร้าว ★1 78, น้ำตาลโตนด `palm_sugar_tanode` ★2 90, น้ำตาลโตนดเมืองเพชร ★3 115 in every palm sugar slot. Milk: นมสด / นมสดเต็มมันเนย / นมสดออร์แกนิก in every milk slot. Tomato: both kinds in every tomato slot.
- Names without preparation words: ไส้หมู, เลือดหมู, ปลาสลิด, ปลาสลิดบางบ่อ, หัวไหล่หมู, ซี่โครงอ่อน, งาขาว, งาดำ, มะพร้าวขูด, หัวกะทิ, น้ำปลาร้า, น้ำปลาร้าปลากระดี่, มะขามเปียก, ซอสหอยนางรมพรีเมียม, บะหมี่กึ่งสำเร็จรูป, รามยอนเกาหลี, ราเม็งญี่ปุ่น; Northern curry pastes are "พริกแกง…" ★1 and "…ตำมือ" ★2.

**Not in this change:** screens, selling prices, other systems.

**Validation:** `npm run typecheck`, `npm test`, `npm run build`.


## AUM2-CHG-158 — Sticky rice price counts when the customer judges the price

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: pointed out that dear rice was free money (15:41); chose "นับราคารวม" on a decision card (15:42); confirmed the scope with "ทำเลย" (15:43).

**Before:** the order add-on price (sticky rice 10 / 15 / 20 THB by stars) was charged after the sale and did not enter `storeShare`, so the 3★ rice always earned the most.  
**After:** `MenuEntry.addOnPriceThb` / `addOnReferencePriceThb` (the ★1 price) are filled by `openMenu` for a business with an add-on; `storeShare` adds `addOnPrice × pricePct − 100 × addOnRef` to the price gap, `PriceDen` unchanged (file 02 §B.3). ★1 rice leaves demand as before.

**Not in this change:** add-on prices, screens, businesses without an add-on.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (new test in tests/engine/dineIn.test.ts), `npm run build`.

## AUM2-CHG-159 — Design guide and template for new menus, shops and businesses

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: asked for systematic rules and a detailed template so ChatGPT designs correctly and old problems do not repeat; asked to keep them in GitHub in their own design section (17:16); confirmed the scope with "ทำเลย" (17:19).

**Before:** no written procedure for designing menus, ingredients, shops or businesses. Designs arrived as free-form Excel and were checked by hand, which let prepared-ingredient names, duplicate options and per-shop sticky rice sets into the data (CHG-157).  
**After:** `docs/menu-business-design/README.md` is the guide (flow and roles, 12 rules, business / menu / ingredient fields, quality score, reference price and cost calculations with the egg fried rice example, equipment, add-ons and toppings, 16 real past mistakes, submission steps and a ChatGPT prompt). `docs/menu-business-design/design-template-v1.xlsx` is the template: 15 sheets, existing ingredients (224) and menus (114) from `data/`, dropdowns, and checks for duplicate IDs or names, wrong options, repeated parents, missing preferences, cost ratio and basket totals. `tools/build-design-template.py` rebuilds the template from `data/`. `collab/for-chatgpt.md` points ChatGPT to both.

**Not in this change:** game data, code, tests, specification files 00–08.

**Validation:** template recalculated with 0 formula errors; the egg fried rice example gives score 10, reference price 32 THB, cost 34.9%, same as the game; `npx vitest run`.

## AUM2-CHG-160 — Premium ceiling per customer group

**Date:** 2026-12-06  
**Status:** CURRENT (PR #181 merged, `3d4288c`).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: cost ratio 30–60%, up to 70% with dear ingredients, a loss is the player's own choice (17:41); compare the market price only for the plain version, premium options exempt (after the wagyu basil example, 17:58); raised the premium exploit and asked for an honest evaluation (18:02); never 0 buyers, people counts in a 10%-step table, slower decline (18:12–18:18); chose table B with the 12 group ceilings (18:21); confirmed the restated scope with "ทำเลย".

**Before:** `storeShare` used only the gap between P and R, so choosing the dearest option in every slot raised R and the price with the same customers. Measured in the game: hot americano R 32 → 557 THB (profit per cup 23 → 445), shrimp fried rice 56 → 527.  
**After:**
- `openMenu` gives each menu `plainReferencePriceThb`: the reference price of the same recipe with the plain option in every slot (fewest stars, then the lowest market price; `plainOptionId` in `src/engine/quality.ts`), with the same FOOD and equipment bonus as R.
- `data/market.json` → `premiumCeiling`: ceiling multiplier per group (lower-income family 1.3, school student 1.3, blue collar 1.5, university student 1.5, homemaker 1.8, senior 1.8, middle-income family 2.0, white collar 2.0, tourist 3, health conscious 3, food enthusiast 5, wealthy family 6) and one step table B (buyers per 100 by how far the price is over the ceiling, 10% steps up to 100%, then wider; 6 per 100 beyond 1000%, never 0; table B values plus 3 buyers per 100 on every step, chosen by Aum 2026-12-06 19:17 after saying the premium shop should earn clearly more in total).
- `premiumBuyersPer100` (`src/engine/demand.ts`) compares SetPrice × pricePct (discounts count; the sticky rice add-on is not part of it) with the group's ceiling; `storeShare` multiplies the share by it. A menu within the ceiling keeps exactly the same fraction as before; above it, the share goes on a fixed denominator of 1,000,000,000 so the whole-number draws stay within safe integers.
- File 02 §B.3 and §B.6 hold the rule and the table.
- Design guide (`docs/menu-business-design/README.md`): §4.4 and §6.3 cost 30–60% for the plain version and at most 70% for the dearest; market price compared for the plain version only, 30% gap; §6.5 group ceilings and the step table; past mistake #17 (premium exploit); §9.3 checks and §9.6 open questions now decided.
- Template (`design-template-v1.xlsx`, builder `tools/build-design-template.py`): dearest-version reference price, cost and cost check (≤70%); market gap on the plain version; "how many of 100 still buy the dearest version" (commercial area, by the ceilings and table B); constants in ค่าที่อนุญาต.

**Recipe quantities (Aum 2026-12-06 19:04 and 19:39, cut so the plain version costs 30–60%):** strawberry smoothie strawberry 150 → 100 g (cost 64% → 51%); kiwi smoothie kiwi 200 → 100 g (80% → 53%); tangerine passion cold-press juice orange 345 → 150 g (69% → 47%, dearest 76% → 58%); orange americano orange 270 → 150 g and coffee 20 → 10 g (62% → 45%); north khao soi beef beef 90 → 55 g (68% → 60%); Isan gaeng om beef beef 85 → 60 g (68% → 58%). Reference prices fall with the amounts (e.g. kiwi smoothie 38 → 32). The CHG-062 register rows of the two smoothies and the products fingerprint in tests/data/products.test.ts are updated. Left as they are: basil chicken rice (dearest 76%) and baked pork palo egg rice (dearest 70.3%).

**Side effect (told to Aum):** a plain menu priced far above its reference price loses a little more, because groups with a low ceiling pass it (e.g. 50% above R: school students 8 of 100 instead of 10). Up to 1.3 × the plain price nothing changes for anyone.

**Not in this change:** price elasticity E, segment mix by area, ingredient prices, game screens (no in-game warning text).

**Validation:**
- `npx tsc --noEmit`, `npx vitest run` (new tests/engine/premiumCeiling.test.ts; the two config fingerprints updated on purpose and checked: with the three new exports taken out the old fingerprints hold), `npm run build`.
- Full selling days (real engine, 7 days, 10 m² commercial, old code vs new code): plain hot americano at R 35 and pork skewer at R 35 (plain and dearest) give identical results; dearest hot americano at R 577 dropped from 1,642 customers and 938,762 THB profit after ingredients to 147 customers (about 9%) and 79,829 THB; net profit of the whole shop (operating profit, after rent, wear, utilities, ingredients and packaging) 69,676 THB against 39,528 THB for the plain shop (1.8×).
- Demand over 14 days for all 7 businesses × commercial / tourism / education: every plain menu at R and at 1.2 × R is unchanged; at 1.5 × R 0–3% fewer dishes; dearest versions at their R 0–39% fewer dishes (coffee most).

## AUM2-CHG-161 — Dessert cafe (bingsu moved out of the smoothie shop)

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 BKK: the smoothie shop has many menus and some do not suit takeaway (20:0x); every bingsu melts, fruit bingsu included; "เอาบิงซูทั้งหมดออกไปไว้ที่คาเฟ่ เป็นธุรกิจใหม่" (20:12); "เอาเป็นคาเฟ่ของหวานแทน" (20:15); "ทำเลย" (20:16) on the restated scope: unit ที่, dine-in 20 / 40 / 80 m² without 10 m², two ice-shaver points with the toaster at the rear counter, market numbers copied from the smoothie shop for now, service 0.5 + 1.0 minutes, name labels instead of pictures.

**Before:** the smoothie shop (Takeaway, 10 m²) sold 33 menus, 8 of them bingsu, on points that took blender, ice shaver and juicer; the rear counter took the foam mixer and the toaster.  
**After:**
- New `data/businesses/dessert_cafe.json`: คาเฟ่ของหวาน, order 8, Dine-in, `shopSizesSqm` [20, 40, 80], production points `shaver_1` / `shaver_2` (counter spots) for the ice shaver SP01, rear counter adds the foam mixer SP02 (cream-cheese topping of the three fruit bingsu) and the toaster T01 (coconut ice cream toast bingsu), unit ที่, service 0.5 + 1.0. Market block copied from the smoothie shop and marked temporary; the five bingsu menu preferences move with their menus, the three fruit bingsu keep the default.
- New `data/products/dessert_cafe.json`: the 8 bingsu moved from `data/products/smoothie.json` with recipes, packaging flags and toppings unchanged (take-away orders still use cup and bag; dine-in orders skip packaging as in every Dine-in shop).
- `data/businesses/smoothie.json`: production families and points blender / juicer only; rear counter adds the foam mixer only; bingsu preferences removed. 25 menus remain.
- `shopSizesForBusiness` (`src/engine/marketAreas.ts`) honours the optional `shopSizesSqm` of a Dine-in business file (`src/config/businesses.ts`).
- File 02 business table and design guide machine table updated.

**Not in this change:** new dessert menus, the cafe's own market numbers, shop scene and pictures (name labels as for the other new businesses).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (new tests/engine/dessertCafe.test.ts; smoothie, topping, dine-in and integrity tests moved to the cafe; product fingerprint updated on purpose: only the businessTypeId of the 8 bingsu changed, +4 characters in each of their 16 appearances, and their place in the list), `npm run build`.

## AUM2-CHG-162 — Shop logos by area tier

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-06 22:02–22:04 BKK: use only the 8 businesses in the game, keep the rest as spare files; logo by tier on the location screen; small logos in the branch list, branch info, branch summary and shop header "try it"; the ribbon stays empty and the shop name stays where it was; "เริ่มเลย".

**After:** `assets/ui/logos/<business>_<low|medium|high>.webp` (24 files; 39 spares in `collab/assets-spare/logos/`), `src/ui/components/ShopLogo.tsx`, `LocationIcon.tsx` uses the logo of the chosen business by tier, `assets/ui/locations/tier_*.webp` deleted; `GameHeader` takes an optional logo; branch list, branch pick, Daily Summary and shop overview show the small logo.

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build`, iPhone 15 screenshots.

## AUM2-CHG-163 — Food and ingredient pictures

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum, 2026-12-06 22:02–22:04 BKK: new pictures replace the 16 old menu pictures (old ones deleted); name map นมโคพาสเจอร์ไรส์เต็มมันเนย → `coffee_barista_milk`, …สูตรตีฟอง → `coffee_selected_farm_milk`, หัวกะทิคั้นเข้มข้น → `north_coconut_cream`, ผงโกโก้ → `cocoa_powder_basic`; ซุบหน่อไม้ picture on ซุปหน่อไม้; lobster, extra coffees, cocoa, yoghurts, apple and juices kept as spares; 8 menus without pictures wait; "เริ่มเลย".

**After:** `assets/catalog/products/` 106 pictures, `assets/catalog/ingredients/` 194 pictures, 11 spares in `collab/assets-spare/ingredients/`; image manifest lists them.

**Validation:** `npx vitest run` (image manifest equals files on disk), iPhone 15 screenshots.

## AUM2-CHG-164 — Staff faces and names

**Date:** 2026-12-06  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum, 2026-12-06 21:xx–22:04 BKK: store faces for shop staff only, office faces for head office staff only; the CSV names replace the 80 old names; show Thai, keep English for translation later; first and last names drawn at random, unique, matching gender; Asian names on faces without NonAsian, Western names only on NonAsian faces; F/M in the file name is the gender, the rest is picture order; a staff member made manager keeps the face; faces wherever staff appear; "เริ่มเลย". 2026-12-07 00:12 BKK: "เปิด pr เลย" after the screenshots.

**After:**
- `assets/staff/store/` (380) and `assets/staff/office/` (177); `data/staff_faces.json` lists them; `data/staff_names.json` holds the CSV names by nationality (first names by gender, last names) in Thai and English; `names` removed from `data/staff.json` and `EMPLOYEE_NAMES` from `src/config/staff.ts`.
- `src/config/staffIdentity.ts`, `src/engine/staffIdentity.ts`: a new person takes a face of the right set (re-rolled while in use), gender from the face, Western names for NonAsian faces, otherwise Thai / Chinese / Japanese / Korean weighted by the number of first names; first and last name of the same nationality; a full name in use by anyone in the career (all branches, waiting staff, head office, the player) is drawn again. Face and name use their own random numbers, so a hired candidate keeps theirs and the other candidates of the morning do not change.
- `employeeCandidates` and `hqCandidates` use it; `HqStaff.portraitId` added (optional); `Employee.portraitId` now holds the face id.
- `Portrait` shows staff faces whole (head and shoulders); faces on the shop overview rows, staff cards, manager pick, applicants, waiting staff and head office staff and applicants; `PersonName` breaks a long name only between first and last name.

**Not in this change:** nationality has no gameplay effect; descriptions of menus and ingredients (text proposal pending).

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run` (61 files, 551 tests; new `tests/engine/staffIdentity.test.ts`), `npm run build`, iPhone 15 screenshots.

## AUM2-CHG-165 — Picture sheets for the play link

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07 00:30 BKK: chose "รวมรูปก่อน" after the play link refused 1,225 files (a version holds at most 512); asked whether offline play or an app would suffer (answer: no, the sheets ship inside the game like any picture).

**Before:** every picture was its own file in `assets/`; after CHG-163/164 the game had 1,225 files and the play link could not be updated.  
**After:**
- The single pictures move from `assets/` to `art/` (`art/staff/store`, `art/staff/office`, `art/catalog/ingredients`, `art/catalog/products`); `art/` is not served.
- `tools/build_atlases.py` (Python 3 + Pillow) packs them into sheets of at most 1600 x 1600 in `assets/atlas/` (staff-store 11, staff-office 5, ingredients 19, products 10) and writes `src/ui/atlas.json` (sheet, x, y, width, height for each old path). Run it after adding, replacing or removing any picture in `art/`.
- `src/ui/atlas.ts`: a picture is still asked for by its old path; it is cut out of its sheet once with a canvas and shown as a normal `<img>`, so every style works as before. At most 4 sheets stay open at a time.
- `GameImage` uses it; the image manifest preloads the sheets instead of the single files (staff sheets last).
- The built game now has about 380 files (pictures, fonts, code); the play link limit is 512.

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run` (62 files, 555 tests; new `tests/ui/atlas.test.ts` checks the sheets against `art/`, no overlaps, sheet size, and the 512 limit), `npm run build`, iPhone 15 screenshots of staff, applicants, head office, menu pick and wholesale market.

## AUM2-CHG-166 — Shop scenes from the ธีมต้นแบบ

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07 01:05 BKK: "ธีมต้นแบบอยู่ในโฟล์เดอร์นี้ เอามาใช้แทนฉากร้านปัจจุบัน และลบฉากทั้งหมดที่ยังมีอยู่ออก"; 01:07 chose "ลบแค่ฉากร้าน" (delete only the shop scenes; the title, opening scenes and page background stay).

**Before:** `assets/scenes/shop_{10|20|40|80}sqm.webp` (CHG-153).  
**After:** `assets/scenes/shop_t00_{10|20|40|80}sqm.webp`, converted from Aum's PNG files (2400 × 1080, WebP quality 88) without other change; the four old files are deleted. `shopSceneFileFor` and the image manifest point to the new files; file 04 updated. The 10 m² scene now has one kitchen counter and the cash counter (the upper counter is gone); 20 / 40 / 80 m² have 3 / 3 / 4 kitchen counters and one cash counter.

**Not in this change:** install points per shop size (they wait for the new equipment pictures), the equipment pictures in Aum's "ภาพนำเข้า" folder.

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run` (555 tests), `npm run build`, iPhone 15 screenshots of the shop screen and Decoration Mode.

## AUM2-CHG-167 — Redrawn shop scenes (lower counters)

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07: sent the 4 redrawn scenes (11:20 BKK, "ไฟล์ฉากใหม่ ... อย่าลืมลบไฟล์ฉากเก่าที่ไม่ใช้แล้วออกด้วยนะ"); 12:01 BKK "ทำเลย" to put them in the game in place of the old scenes.

**Before:** `assets/scenes/shop_t00_{10|20|40|80}sqm.webp` from CHG-166 (high kitchen counters).  
**After:** the same four files hold Aum's redrawn pictures (lower kitchen counters, new kitchen arrangement), converted from Aum's PNG files (2400 × 1080, WebP quality 88) without other change. File names, code and the image manifest are unchanged, so the old pictures are gone and no unused shop scene is left in `assets/scenes`.

**Not in this change:** install points per shop size (positions locked by Aum 2026-12-07; what each point accepts is not decided yet), the new equipment pictures, drawing the counter over items that stand behind it.

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run`, `npm run build`, iPhone 15 screenshots of the shop screen.

## AUM2-CHG-168 — Install points per shop size and the new equipment pictures

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07: positions locked 11:48 BKK ("กำหนดตำแหน่งวางตามนี้ ... ล็อกตรงนี้ไว้ก่อน"), items in the middle of their slot 11:51, point rules and tables 12:42 (no machine cap per type, 10 m² keeps one stove point and its cabinet point, the small items on the cash counter plus 1 / 2 / 2 kitchen slots for 20 / 40 / 80 m², 20 tables priced by look from 3,500), 12:45 "โอเค ตามที่เสนอ" to build it; 12:47 the counter-over-item layer is not needed on the new scenes. Earlier: delete every old equipment picture and import only the sides the points use (01:12).

**Before:** 11 points of the pork-shop layout (AUM2-CHG-084) for every business and size, placed for the old 16:9 scenes; Shop Overview drew no equipment; tables were buttons over the scene; one table TB01; one picture per model in `assets/catalog/items/`.  
**After:**
- `data/shop_layouts.json`: the points of each size (box, facing side, anchor), exported from the layout Aum locked (`aum2-shop-size/points-v8`). `src/config/shopTemplate.ts` builds a branch's points from its size and business: `counter_N`, `support_N`, `cash_1–3`, `stove_N`, `fridge`, `dry`, `dish_rack`, `dishwasher`, `table_N`. Business files keep only `shop.counterExtraFamilies` (the old production points and short rear counter are gone).
- `tools/import_equipment_pictures.py` copies the used sides of Aum's pictures into `art/catalog/equipment/` (137 files) and writes `data/equipment_pictures.json` (metres per pixel, floor depth); `tools/build_atlases.py` packs them into the picture sheets. `itemPlacement` draws each item at real size in the middle of its slot; the 52 old pictures in `assets/catalog/items/` are deleted.
- Tables TB02–TB21 (`table_tb02` … `table_tb21`): 4 seats, 3,500 / 5,000 / 6,000 / 7,000 / 8,000 THB in groups of four; TB01 removed.
- Shop Overview shows installed equipment; Decoration Mode shows small `+` markers (name only on the selected one) and no table button row.
- File 02, file 04 and file 06 (§21 tables, new §23) updated.

**Not in this change:** pictures of the 24 small items (they show their name), nicer table names, a layer that draws the counter over items behind it (not needed on the redrawn scenes).

**Validation:** `npx tsc --noEmit -p .`, `npx vitest run` (561 tests), `npm run build`, full-scene shots of the four sizes with every point filled and iPhone 15 shots of Shop Overview.

## AUM2-CHG-169 — Play-test fixes round 12-07

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07: six play-test items (14:11 BKK); fix items 1, 2, 3, 5, 6 approved 14:53; menu picker below the header and cards fitted to the picture plus the 45 group names approved 15:13; commit and PR 15:17.

**Before:** the first screen waited only for the font and title pictures, the rest loaded in the background (pictures appeared late); dialogs could grow taller than the phone; the page moved up when the keyboard opened; empty recipe slots showed raw ids such as `shallot` (only 25 slot names existed); slot pictures were height-limited so trays looked different sizes; market steppers sat under the middle of the price text and event tags took a second line; + / − changed the amount by 1.  
**After:**
- `src/ui/startupLoad.ts`: the loading bar counts both fonts, every single picture file in the image manifest (6 at a time) and every picture in the sheets (cut once, sheet by sheet); 120 s safety timeout; the background preload in `App.tsx` is removed.
- `cards.css`: `.modal-card` is at most the screen height, its list (`.menu-pick`, `.slot-pick__grid`) scrolls and its cards do not shrink; dialogs sit below the camera area and above the back button. `MenuRecipeScreen.tsx` starts the menu picker below the header (status bar stays in view); menu cards are as tall as the dish picture.
- `base.css` (`body` fixed) and `lockPageScroll.ts` `keepPageStill()` keep the page at the top when the keyboard opens.
- `src/content/menu.ts`: 45 group names for ingredients with several choices (Aum's approved list); `MenuRecipeScreen.tsx` falls back to the ingredient table's Thai name, so no raw id is shown.
- `menu.css`: recipe slot picture box as tall as the tallest ingredient picture needs, so every tray fills the same width.
- `WholesaleMarketScreen.tsx`, `market.css`, `src/content/market.ts`: stepper always at the right edge, price and event / harvest tag on one line, step button "เพิ่ม/ลดทีละ 1 / 5 / 10".

- Item 4 (Aum 15:25 BKK "ทำเลย"): `WholesaleMarketScreen.tsx` lists every sticky rice choice under "ของธุรกิจนี้" and the chosen one under "ของที่ร้านนี้ใช้"; when the sticky rice runs out the customer still buys the food and only the missing portions are lost (`engine/day.ts`; `addOnShortOrders` renamed `addOnShortUnits`, Daily Summary line "ข้าวเหนียวหมด พลาดโอกาสขาย N ที่", file 03 updated; Aum 15:48–15:50 BKK chose no open-shop block and food still sold); `missingEquipmentFamilies` (`engine/production.ts`) gives the machine kinds a menu needs that the shop has none of, and the menu card shows "ยังทำเมนูนี้ไม่ได้ ต้องติดตั้ง…ก่อน" with the machine names in `content/menu.ts`.
- Daily Summary wording (Aum 15:56 BKK): "ของไม่พอ พลาดโอกาสขาย N ที่ ทำไม่ทัน N ที่" without the weather; the line is hidden when both are 0.
- `tests/engine/dineIn.test.ts`: the zero-rice day now sells food with no rice; a new test runs out of rice during the day; a new test checks the missing machine kinds.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (563 tests), `npx vite build`, iPhone 15 shots of the menu picker, recipe slots, market (sticky rice in the used tab), menu card red line and the Daily Summary rice line. The keyboard behaviour needs a real iPhone.

## AUM2-CHG-170 — Kept pictures and smaller character pictures

**Date:** 2026-12-07  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-07 16:24 BKK: fix the late pictures after loading, and save the character pictures again at 75%.

**Before:** the first screen loaded single picture files with `new Image()` only; the play link host answers with `no-store`, so each screen downloaded its pictures again and they appeared late. Character pictures were saved almost lossless (155 files, 29 MB).

**After:** `src/ui/assetUrl.ts` downloads each single picture once (`keepAsset`, fetch to a blob kept in memory) and `assetUrl(path)` gives every screen the kept copy (normal file address until it is kept). The first screen keeps every single picture; sheet pictures were already kept as cut copies. GameImage, ShopScene, HeaderIcon, LocationIcon, SegmentIcon, ShopLogo, the title, bank plan, character create, opening scene, decoration and company registration screens use it. Character pictures saved again at WebP quality 75, same size 480x1280 (7.3 MB); the whole game now loads about 33 MB.

**Check:** with every file answered as `no-store`, the old build downloaded 10 pictures again when opening the shop and menu screens; the new build downloads none after the first screen.

## AUM2-CHG-175 — Bugfix round 12-08 (14 items)

**Date:** 2026-12-08  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the project thread, 2026-12-09 BKK: carry out the plan file "แก้บั๊คล่าสุด ใช้อันนี้อันเดียว.md" (base main `0ff7012`); Aum approved the recommended rules ("ทำตามที่แนะนำ") and one PR for all 14 items.

**Rules Aum decided:**
- A2: a seizure with a full bag discards only what does not fit and books its value once as waste of the owner branch; a sale is refused while the bag has no room.
- D1: HR fills only machines emptied by a quit, a move or the player becoming CEO; machines the player left empty on purpose stay empty.
- B5: the company add-on choice for each business type starts as the first-opened branch's choice; existing branches keep their own until the player next changes it, then every branch of that type follows.
- A4: the day summary has a separate line "ทำพลาดหรือเสิร์ฟผิด X ที่".
- C1: ledger entries and event history keep 180 days in detail; older entries fold into `ledgerArchive` totals.

**After (by item):**
- 01 A7 `debt.ts`: `isGameOver` uses `careerCheapestMenuCostThb` (all branches).
- 02 A2 `storage.ts` `fitStorageAfterRemoval`, `bank.ts` refusal `bag_full`, `debt.ts` seizure on the owner branch, `day.ts` owner waste; Finance screen shows the reason under the item.
- 03 A6 `staff.ts` `moveStationDuty`, used by sale, seizure and `installation.ts` replace.
- 04 D1 `Branch.vacatedStations`, `staff.ts` `dropPeopleFromStations` / `refillStations`, `branchPolicy.ts` HR loop.
- 05 D2 `branchPolicy.ts` `hireManagerDirectly`.
- 06 B3 `events.ts` `rollMorningEvents(state, playerAnswersWage)` and `answerWageRequestIn` (waiting staff, left career); `day.ts` includes the first branch when the player is CEO.
- 07 B1 `staff.ts` `checkAssignPlayerManager` (`no_slot`); Management screen disables the button with the reason.
- 08 A1 `events.ts` event waste split by branch (`addEventWaste`, `eventWasteTodayThb`).
- 09 A4 `day.ts` `failedUnits` (hour log, report, branch result) and costed failed dishes; summary line.
- 10 B5 `CompanyMenu.addOnOptions`, `companyMenu.ts` `companyAddOnOptionOf`, `newBranch.ts`, `purchase.ts`.
- 11 A3 `logistics.ts` stock keys include the branch's add-on choice.
- 12 A5 `day.ts` `companyMoneyInToday`; summary rows capital in, owner loan repaid, warehouse deposit back, truck sold.
- 13 B4 `day.ts` `eventCustomerDeltaOf` at the start of `closeBranchSales`.
- 14 C1 new `archive.ts` `trimOldHistory` (180 days), readers use the archive (`debt.ts`, `newBranch.ts`, `branchMove.ts`, `market.ts`, `phoneOrder.ts`); `save.ts` `writeSaveTextResult`; `App.tsx` save-failure dialog.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (66 files, 641 tests), `npx vite build`; 47 new tests fail on the old code; iPhone 15 shots of the Finance sell list, Management staff tab, Day Summary failed-dish line and cash flow, and the save-failure dialog. No manual multi-day play-through.

## AUM2-CHG-176 — Shop layout overhaul Phase 1: 40 cm angled grid, 12/24/48/80 m², 6-seat tables, paid counters and store/sell

**Date:** 2026-12-09  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (attached `AUM2-layout-code-and-guide-ปรับระบบแต่งร้าน.zip` and approved Phase 1 scope and rules: "โอเค ลงมือเลย").

**Before:**
- Shop Overview and Decoration Mode showed a static 20:9 painted 2D scene with fixed `+` installation points across `10 / 20 / 40 / 80` m² shops.
- Tables TB02–TB21 seated 4 customers (`8` customers/hour at 2 turns/hour).
- Replacing equipment tapped the old slot to auto-swap into the Central Inventory Bag; there was no grid placement, no rotation, no paid counters, and no in-decoration unmount/store or sell flow.
- Theme change fee was `2,000 / 4,000 / 8,000 / 16,000` THB.

**After:**
- **Shop sizes and grid:** `data/market_areas.json`, `data/businesses/dessert_cafe.json`, `src/config/marketAreas.ts` use `12 / 24 / 48 / 80` m² on a 40 × 40 cm grid (`15×5 / 15×10 / 20×15 / 25×20` cells; `legacySqm` preserved for existing balance data and save lookup), with `12` m² remaining takeaway-only (no seating) across all 8 businesses and a reserved 3 × 3 cell front-right entrance.
- **6-seat tables:** `data/equipment.json` updates TB02–TB21 from `4` to `6` seats (`12` seated customers/hour at 30 min/seat = 2 turns/hour).
- **Theme fee:** `src/engine/theme.ts` charges `200 × sqm` (`2,400 / 4,800 / 9,600 / 16,000` THB).
- **Paid counters and accounting:** `src/engine/tablePlacement.ts`, `src/engine/installation.ts`, `src/engine/assets.ts`, `src/engine/day.ts`, `src/engine/closing.ts`, `src/engine/branchMove.ts`, `src/state/gameState.ts` add standard (`4×2`, `2,500` THB) and compact (`2×1`, `1,200` THB) counters capped at `2 / 3 / 5 / 8` per shop size, with daily depreciation (`0.50% / 1.5`), book value inclusion, ledger posting, NEG-adjusted sale (`sellShopCounter`), Central Bag storage (`storeShopCounter` / `placeStoredCounter`), occupancy protection (cannot store or sell a counter while equipment sits on top), and counter preservation on branch size relocation or branch close.
- **Store / re-install / sell and hidden small items:** `storeInstalledEquipment` and `installFromBagAtPoint` let players unmount installed equipment into the Central Inventory Bag and re-place it for free. `AngledShopScene.tsx` replaces the old 2D scene in `ShopScene.tsx` and `DecorationModeScreen.tsx`, connects counter purchase/quotas, bag re-install, in-game sell confirmation dialog, and hides the 24 small support/cash items (`SUPPORT_FAMILIES`) from Decoration Mode pending new angled art.
- **Docs updated:** `docs/06_BALANCE_CONFIG_V1.md`, `docs/02_BUSINESS_MARKET_AND_WORLD.md`, `docs/AUM2_CHANGELOG.md`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 652 tests), `npx vite build`, and iPhone 15 Playwright screenshots covering 48 m² overview/decoration/selected-bar/sell-modal plus 12 m², 24 m², and 80 m² shops across multiple businesses.

## AUM2-CHG-177 — Shop layout overhaul Phase 2: Mobile Decoration Mode UI for iPhone 15

**Date:** 2026-12-09  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Phase 2 scope: "ต่อเลย").

**Before:**
- Decoration Mode used temporary `<select>` dropdowns for categories and models, did not display equipment specs (capacity, seats, storage kg, fresh days, utilities), deducted cash immediately on drag-release without a confirmation bar, and placed the theme switch button separately over the top-right corner of the scene.

**After:**
- **Unified viewport overlays (`AngledShopScene.tsx`, `ShopScene.tsx`, `DecorationModeScreen.tsx`, `shop-scene.css`):** compact top-left shop-size / toast pill, top-right teal game button for `เปลี่ยนธีม`, and compact bottom-right zoom pill (`−` / `ทั้งร้าน` / `+`).
- **Mode A (Catalog Dock):** dark-wood game dock with horizontally scrollable category tabs (`เคาน์เตอร์`, `ชุดโต๊ะ`, `บนเคาน์เตอร์`, `บนพื้น`, `ติดผนัง`, `กระเป๋า`) showing live `used/limit` badges (red when full), inline warnings when a category is full or a counter is needed first, and horizontal scrollable cream cards displaying item thumbnails, grid dimensions, real game specs, and prices (or free-from-bag / full badges).
- **Mode B (Pending Placement Confirmation):** tapping a card finds the nearest valid spot to the viewport center and opens a live preview (green/red footprint + translucent 3D counter/table or translucent equipment sprite); players can drag the preview, tap another tile to move it, tap blue `หมุน 90°`, then press green `ซื้อและวาง · ราคา` (or `วางจากกระเป๋า`) or red `ยกเลิก`.
- **Mode C (Selected Placed Item Inspector):** tapping any installed counter, table, or equipment opens the inspector bar with thumbnail, full name, footprint, spec, and semantic buttons (`หมุน 90°`, `เก็บเข้ากระเป๋า`, `ขาย · ราคา` with in-game confirmation dialog).
- **Focused Decoration Mode (`DecorationModeScreen.tsx`, `shop-scene.css`):** removed `<BottomNav>` only inside Decoration Mode so players cannot navigate away mid-decoration (exiting via the top `กลับ` button instead), while keeping bottom safe-area breathing room (`calc(12px + var(--safe-bottom))` on `.deco-dock` and `calc(14px + var(--safe-bottom))` on `.model-sheet`).
- **Handover log:** updated `collab/antigravity-log.md` with `AUM2-CHG-176` (MERGED) and `AUM2-CHG-177`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 652 tests), `npx vite build`, and iPhone 15 Playwright screenshots covering all 3 modes (catalog tabs/cards, pending equipment & table confirmation, selected inspector, central bag tab, theme sheet, and 12 m² takeaway shop) without `<BottomNav>`.

## AUM2-CHG-178 — Shop layout overhaul Phase 3: Original theme architecture, live angled theme preview, and 4-size window polish

**Date:** 2026-12-09  
**Status:** CURRENT (PR #199 merged, `67dd504`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Phase 3 scope with explicit direction to remove the 6 legacy themes and use the Original theme while 14 new themed asset packs are being produced, and keep `?test-shop48=ready|empty`).

**Before:**
- `src/config/shopThemes.ts` registered 6 legacy 2D themes (`warm_thai`, `minimal_cafe`, `loft`, `retro`, `tropical`, `coastal`).
- `src/ui/shopLayout/scene.ts` hardcoded room colors and a single 48 m² window/sunlight coordinate (`x = 3.26..5.63` m), causing awkward framing on 12 / 24 m² (`6` m wide) and large blank walls on 80 m² (`10` m wide).
- The Theme Picker in `DecorationModeScreen.tsx` rendered identical old `shop_t00` 2D images across all cards.

**After:**
- **Original theme and extensible theme-pack registry (`src/config/shopThemes.ts`, `src/engine/theme.ts`, `src/content/equipment.ts`):** retired all 6 legacy themes in favor of `original` (**ธีมต้นฉบับ**); saves referencing removed or missing theme IDs safely fall back to `original`. Added typed `ShopThemeDefinition` (`unlockMode: 'starter' | 'in_game_fee' | 'iap_pack'`, `includedAssetIds`, and full `ShopThemePalette`) ready for the upcoming 14 themed asset packs without rewriting rendering code.
- **Palette-driven angled scene and 4-size windows (`src/ui/shopLayout/scene.ts`, `src/ui/shopLayout/AngledShopScene.tsx`):** routed all wall, wainscot, trim, window, floor, sunlight, threshold, counter, and viewport backdrop colors through `shopThemeOf(themeId).palette`. Added `windowSpans(columns)` so 12 / 24 m² shops render 1 centered window (`2.55..4.65` m) with non-clipping sunlight, 48 m² keeps its balanced 1 window (`3.26..5.63` m), and 80 m² renders 2 symmetrical windows (`1.85..4.05` m and `5.95..8.15` m).
- **Live angled theme preview (`src/ui/screens/DecorationModeScreen.tsx`, `src/ui/shopLayout/scene.ts`, `src/ui/styles/screens/shop-scene.css`):** replaced the old `shop_t00` image in the Theme Picker with `<ThemePreviewCanvas>` (`paintThemePreview`) rendering a crisp miniature angled room in the current shop size, with a clean full-width single-theme card and note while additional themes are in production.
- **Docs & tests:** updated `docs/04_TECHNICAL_UI_AND_BUILD_SCOPE.md`, `docs/06_BALANCE_CONFIG_V1.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, `tests/engine/theme.test.ts`, and `tests/engine/storage.test.ts`.

**Validation:** `npx tsc --noEmit`, `npx vitest run`, `npx vite build`, and iPhone 15 Playwright screenshots across all 4 shop sizes (`12 / 24 / 48 / 80` m²) plus the updated Theme Picker sheet.

## AUM2-CHG-179 — Shop Overview full-width angled scene and stable Decoration Mode camera

**Date:** 2026-12-09  
**Status:** CURRENT (PR #200 merged, `e702705`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (reported two visual issues on real iPhone 15 Safari via `IMG_3711.png`–`IMG_3714.png` and approved scope + PR creation after iPhone 15 screenshot review).

**Before:**
- `.ov-scene.ov-scene--angled` set `aspect-ratio: 1.40` together with `max-height: 35svh`. On real iPhone 15 Safari (where the bottom address bar reduces `svh`), `max-height` capped the height and `aspect-ratio` shrank the width, exposing a cream card strip on the right side of the scene.
- In Decoration Mode, `.deco-dock` sat in the normal flex column below `.angled-shop__viewport`. Switching between Mode A catalog cards (`226–259` px) and Mode B/C pending/inspector bars (`178` px) resized the viewport and triggered camera re-centering, causing the shop room to jump vertically whenever the player picked or placed an item.

**After:**
- **Full-width Shop Overview scene (`src/ui/styles/screens/shop-scene.css`):** set `.ov-scene.ov-scene--angled` to `align-self: stretch; aspect-ratio: auto; height: clamp(195px, 34svh, 280px); max-height: none;` so the dark-green angled viewport always fills 100% of the card width with zero cream gap on both full-height and shorter Safari viewports, while scaling the whole room cleanly inside.
- **Zero-jump Decoration Mode camera (`src/ui/shopLayout/AngledShopScene.tsx`, `src/ui/styles/screens/shop-scene.css`):** kept `.angled-shop__viewport` at full container height and floated `.deco-bottom` (containing `.deco-zoom-pill` and `.deco-dock`) over the bottom edge. Camera framing, zoom centering, and initial item drop targeting reserve a constant bottom band (`bottomReserve`) so mode and tab changes never resize the viewport or shift the room (`0 / 33,600` changed pixels on the back-wall verification strip across Mode A → Mode B → post-place Mode A).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 653 tests), `npx vite build`, and iPhone 15 Playwright screenshots (393×664 Safari-short overview, 393×852 full overview, and 4-step Decoration Mode stability sequence).

## AUM2-CHG-180 — Compact counter 2×2 cells and fixed 2×2 countertop equipment slots

**Date:** 2026-12-09  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (directed that the compact counter be 2×2 cells instead of 2×1, every countertop item reserve a 2×2 slot so compact holds 1 item and standard 4×2 holds 2 items, keeping natural item sprite proportions centered in the slot, and keeping the 1,200 THB compact counter price).

**Before:**
- Compact counter was `2×1` cells (`0.80 × 0.40` m) and could not fit 2×2 countertop machines such as the 2-group espresso machine.
- Countertop items used variable footprints (`1×1` to `2×2`) placeable on any grid cell on top of a counter, allowing up to 8 small items on a 4×2 counter and requiring single-cell aiming.
- Counter catalog cards displayed `วางของได้ 8 ช่อง` / `วางของได้ 2 ช่อง`.

**After:**
- **2×2 compact counter & 2×2 countertop slots (`src/engine/tablePlacement.ts`, `src/engine/index.ts`):** changed `counterSize()` for compact counters to `2×2` cells (`0.80 × 0.80` m, price kept at `1,200` THB). Added `COUNTER_SLOT_SIZE` (`2 × SHOP_GRID`) and `counterSlotCount()` (`1` for compact, `2` for standard). Updated `localCounterFootprint()` and `canSetShopEquipment()` so every countertop item occupies one aligned `2×2` slot (`(0,0)` on compact 2×2; `(0,0)` left or `(2,0)` right on standard 4×2), rejecting unaligned or overlapping placements while centering each item's natural sprite via `equipmentAnchor()`.
- **Decoration Mode slot snapping & labels (`src/ui/shopLayout/AngledShopScene.tsx`, `src/content/equipment.ts`):** updated `atTarget()` and `findInitialTarget()` to snap countertop items directly to the nearest valid `2×2` counter slot; updated counter cards to show `วางของได้ 2 ชิ้น` (4×2) / `วางของได้ 1 ชิ้น` (2×2), and countertop item cards/bars to show `2×2 ช่อง`.
- **Docs & tests:** updated `docs/02_BUSINESS_MARKET_AND_WORLD.md`, `docs/06_BALANCE_CONFIG_V1.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, and `tests/engine/tablePlacement.test.ts`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 653 tests), `npx vite build`, and iPhone 15 Playwright screenshots covering the counter catalog, 2×2 compact counter preview, 2×2 countertop item badges, centered natural-scale preview on compact counter, and full 2+1 item layout.

## AUM2-CHG-181 — Company System Phase 1: 7 ฝ่าย, 20k+5k/level salaries, 15-day on-the-job training, 7-day onboarding, and Lv.1–5 department abilities

**Date:** 2026-12-09  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Company Phase 1 from `ปรับระบบบริษัท.md` with explicit override setting HQ starting salary to 20,000 + 5,000/level, and confirming operations department perks cover branches managed by operations including counter depreciation).

**Before:**
- All company labels used the prefix `แผนก`, and `operations` was not enabled in `headOffice.hiringDepartments`.
- HQ salaries were `15,000 + 3,000 × (level − 1)` (max 27,000 THB/month).
- HQ training cost a 5,000 THB lump sum upfront and took staff 100% off-duty for 3 days.
- No 7-day onboarding rule existed for organizational perks, and Lv.2–5 staff had no quality bonuses (fixed 5% purchasing discount, fixed 1 region & 50 branches/truck & 400 THB fuel in logistics, fixed 50 branches/person in research, no accounting/HR/marketing/operations quality bonuses).

**After:**
- **7 standard ฝ่าย & operations enabled (`data/company.json`, `src/config/company.ts`, `src/content/company.ts`, `src/content/character.ts`, `src/content/menu.ts`):** renamed all department labels from `แผนก` to `ฝ่าย` without double prefixes (`ฝ่ายบัญชีและการเงิน`, `ฝ่ายจัดซื้อ`, `ฝ่ายโลจิสติกส์`, `ฝ่ายทรัพยากรบุคคล`, `ฝ่ายการตลาด`, `ฝ่ายปฏิบัติการ`, `ฝ่ายวิจัยและพัฒนา`), enabled `operations` in `headOffice.hiringDepartments`, and added the Operations card in `HeadOfficeScreen.tsx` plus coverage tag in `BranchPolicyScreen.tsx`.
- **Salaries, 15-day on-the-job training & 7-day onboarding (`src/engine/hqDept.ts`, `src/engine/headOffice.ts`):** updated `hqSalaryThb` to `20,000 + 5,000 × (level − 1)` (20k / 25k / 30k / 35k / 40k THB/month). Switched training to 15 days on-the-job (100% active while training), billed daily at closing (`2,000` THB/day minus 5% per CEO `LEAD`) after operating bills, HQ salaries, and month-end accounting fines; pauses cleanly without deducting or adding to `unpaidExpensesThb` if cash is insufficient; added `cancelHqTraining()`. Added `isHqOnboarded(s, day)` (`day - hiredDay >= 7`) and `deptEffectiveLevel(state, dept, requireOnboarded)`.
- **Lv.1–5 Capacity & Quality across all 7 departments (`src/engine/hqDept.ts`, `logistics.ts`, `menuUnlock.ts`, `bank.ts`, `marketing.ts`, `staff.ts`, `storage.ts`, `day.ts`, `pricing.ts`, `production.ts`, `HeadOfficeScreen.tsx`, `FinanceScreen.tsx`, `MenuRecipeScreen.tsx`):**
  - `accounting`: 10–30 branches/person; onboarded full coverage reduces new company bank credit rate by 0 / −0.2 / −0.4 / −0.6 / −0.8%.
  - `purchasing`: 10–30 branches/person; wholesale bulk discount 5 / 6 / 7 / 8 / 9%.
  - `logistics`: 1 / 1 / 2 / 2 / 3 regions/person (`HqStaff.regions`, compatible with `region`), 50 / 60 / 70 / 80 / 90 branches/truck, 0 / 5 / 10 / 15 / 20% fuel discount by highest region logistics level.
  - `hr`: 10–30 branches/person; newly hired shop staff in covered branches start with 50 / 54 / 58 / 62 / 66 morale.
  - `marketing`: 10–30 branches/person; +0 / +3 / +6 / +9 / +12% added to `marketingBoost` in covered branches.
  - `operations`: 10–30 branches/person; in covered branches reduces remaining preparation waste rate by 5 / 10 / 15 / 20 / 30% and daily depreciation of installed equipment and counters by 5 / 10 / 15 / 20 / 25%.
  - `research`: 25 / 40 / 55 / 70 / 85 branches/person; onboarded full coverage gives 0 / 5 / 10 / 15 / 20% menu unlock discount and +0 / +0 / +1 / +2 / +3 SOP food quality points.
- **Docs & tests:** updated `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, and tests (`headOffice.test.ts`, `branchPolicy.test.ts`, `logistics.test.ts`, `menuUnlock.test.ts`, `companyExp.test.ts`).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 660 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `HeadOfficeScreen` and `BranchPolicyScreen`.

## AUM2-CHG-182 — Company System Phase 2: Branch priority order, morning loop, operations auto-replacement, expired trucks, daily accounting fine, and candidate reroll

**Date:** 2026-12-09  
**Status:** CURRENT (PR #203 merged, `a64320c`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Company Phase 2 from `ปรับระบบบริษัท.md` after merging PR #202).

**Before:**
- Department coverage (`coveredBranchIds`) and logistics delivery (`deliveryBranchIds`) always followed branch creation order with no way to prioritize branches.
- Operations had no morning auto-replacement for expired equipment or expired counters.
- HR ignored `waitingStaff` when hiring up to `staffTarget` or filling a vacant manager post, and did not assign newly hired staff to newly added/vacated machines.
- Owned logistics trucks that reached `bookValueThb === 0` continued counting toward delivery capacity and accruing driver salary.
- Accounting fines were charged as a single end-of-month snapshot rather than accrued daily, and `companyNetAssetsThb` omitted `salaryDueThb`.
- `applyCompanyMenuTo` did not sync `addOnOptions` on registration, and `setBranchRecipe` left stale ingredient keys in `stockTargets`.
- Hired branch and HQ candidates remained visible in candidate lists, and players could not pay to reroll candidates.

**After:**
- **Branch priority order (`src/state/gameState.ts`, `src/engine/hqDept.ts`, `src/engine/headOffice.ts`, `src/engine/logistics.ts`, `src/ui/screens/BranchPolicyScreen.tsx`):** added `Company.branchOrder`, `orderedBranchIdsForCompany()`, and `setBranchOrder()`, wired into `coveredBranchIds()` and `deliveryBranchIds()`, with ▲/▼ reorder controls in `BranchPolicyScreen.tsx`.
- **Morning loop & Operations auto-replacement (`src/engine/branchPolicy.ts`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/BranchPolicyScreen.tsx`):** ordered `runDepartmentsMorning` as `HR → Marketing → Operations → Purchasing`; added `BranchPolicy.autoReplaceEquipment` (default `true`, toggled in Policy Editor) and `runOperationsMorning()` to replace expired installed equipment (`bookValueThb <= 0`, preserving `pointId`/`shop40Placement`/`tablePlacement` and migrating `moveStationDuty` without adding old items to `centralBag`) and expired counters in place, logging `replaced` and `replaceShort` to `DeptMorning` and displaying them on the Operations card.
- **HR `waitingStaff` priority & station assignment (`src/engine/branchPolicy.ts`, `src/engine/staff.ts`):** updated `hireToTarget()` and `hireManagerDirectly()` to pull from `waitingStaff` first (stripping `waitingSince`, preserving morale/skills/training) before hiring from `availableEmployeeCandidates()`, and added `assignNewStaffToStations()` while respecting stations deliberately left empty by the player.
- **Expired owned trucks (`src/engine/logistics.ts`, `src/ui/screens/HeadOfficeScreen.tsx`):** added `isTruckWorking(t)` so expired owned trucks (`bookValueThb <= 0`) stop providing capacity and stop accruing `driverSalaryAccruedThb`, with a warning and 0 THB retire button in `RegionCard`.
- **Daily accounting fine, net assets & company menu sync (`src/engine/headOffice.ts`, `src/engine/company.ts`, `src/engine/companyMenu.ts`, `src/engine/purchase.ts`):** accrued `accountingFineThb / daysInMonth` daily into `co.accountingFineAccruedThb` and settled the rounded sum on `monthEnd`; deducted `co.salaryDueThb` in `companyNetAssetsThb()`; synced `addOnOptions` in `applyCompanyMenuTo()` and migrated unused `stockTargets` keys in `setBranchRecipe()`.
- **Candidate hiding & paid reroll (`src/engine/staff.ts`, `src/engine/headOffice.ts`, `src/ui/screens/ManagementPanels.tsx`, `src/ui/screens/HeadOfficeScreen.tsx`):** added `availableEmployeeCandidates()` / `availableHqCandidates()` (hiding hired candidates immediately and showing empty-state copy when all are hired) plus daily paid rerolls (max 3/day): branch 500 THB, HQ general 3,000 THB or department-targeted 5,000 THB.
- **Docs & tests:** updated `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, and 5 engine test files (`headOffice.test.ts`, `branchPolicy.test.ts`, `logistics.test.ts`, `companyMenu.test.ts`, `staff.test.ts`).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 671 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `HeadOfficeScreen`, `BranchPolicyScreen`, and `ManagementPanels`.

## AUM2-CHG-183 — Company System Phase 3: HQ severance & labor protection claims, company-wide department policies, and owner loan cap & 6% annual interest

**Date:** 2026-12-09  
**Status:** CURRENT (PR #204 merged, `d562447`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Company Phase 3 `[LOCKED]` spec, confirmed capitalized owner-loan interest may exceed the 50% borrow cap while blocking new borrows, and confirmed auto-stock falls back to manual `stockTargets` when a branch has no `recentUnits` history).

**Before:**
- `fireHqStaff()` dismissed HQ employees for free without paying accrued salary, notice pay, or statutory severance, and without labor-claim risk.
- `company.salaryDueThb > 0` did not block hiring new HQ staff, withdrawing owner money, or paying month-end dividends.
- Companies had only per-branch policies (`BranchPolicy`) and no company-wide department policies (`cashReserveThb`, `hrMinSkillPoints`, `hrAutoTrainStaff`, `purchasingStockMode`, `marketingInfluencerOnlyProfitable`).
- `ownerLoanThb` had no borrowing cap and 0% interest.

**After:**
- **HQ dismissal, statutory severance & labor claims (`data/company.json`, `data/events.json`, `src/config/company.ts`, `src/state/gameState.ts`, `src/engine/headOffice.ts`, `src/engine/day.ts`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/components/EventNews.tsx`, `src/ui/imageManifest.ts`):** added `severanceDaysForTenure()`, `hqTerminationQuote()`, updated `fireHqStaff(input, staffId, payCompensation = true)` with 30-day notice pay + 7-tier statutory severance (`0/30/90/180/240/300/400` days), shortfall routed to `company.salaryDueThb` (never `unpaidExpensesThb`), unpaid-compensation morale penalty (−8, quit at 0) and 80% seeded `pendingLaborClaims` (fine ≥ 20,000 or 50%, trigger in 7–30 days), and morning `processLaborClaims()` after `rollMorningEvents()` posting instant `labor_claim` news (locked Thai copy, HQ morale −5, weekSkip stops with `'money'` on shortfall). Locked HQ hiring (`salary_due`), owner withdrawal (`salary_due`), and month-end dividends while `salaryDueThb > 0`. Updated dismissal modal on `HeadOfficeScreen.tsx` with full breakdown and both dismissal choices.
- **Company-wide department policies (`src/state/gameState.ts`, `src/engine/hqDept.ts`, `src/engine/headOffice.ts`, `src/engine/branchPolicy.ts`, `src/engine/logistics.ts`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/BranchPolicyScreen.tsx`, `src/ui/styles/screens/policy.css`):** added `DepartmentPolicies` (`cashReserveThb`, `hrMinSkillPoints`, `hrAutoTrainStaff`, `purchasingStockMode`, `marketingInfluencerOnlyProfitable`), `deptPoliciesOf()`, `setDeptPolicies()`, and `effectiveBranchStockTargets()`. Enforced `cashReserveThb` in Marketing influencer renewal, Operations auto-replace, and HR auto-train while exempting essential Purchasing; filtered HR market hires by `hrMinSkillPoints` (not `waitingStaff`); added HR auto-training (max 1 non-manager/branch/time); added 7-day average `auto_20` / `auto_30` purchasing targets with manual fallback; restricted influencer renewal to profitable branches (`operatingProfitThb > 0`) when enabled.
- **Owner loan 50% cap & 6%/yr interest (`src/engine/company.ts`, `src/engine/day.ts`, `src/ui/screens/FinanceScreen.tsx`, `src/ui/screens/DaySummaryScreen.tsx`):** added `maxOwnerLoanThb()` (`50%` of `capitalThb`) and `'owner_loan_cap'` refusal in `checkWithdraw()` / `withdrawMaxThb()`, and charged `6%` annual interest at `monthEnd` paid from `ownerCashThb` into company cash (shortfall capitalized into `ownerLoanThb`), displayed in `FinanceScreen` and `DaySummaryScreen`.
- **Docs & tests:** updated `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, and 5 engine test suites (`headOffice.test.ts`, `branchPolicy.test.ts`, `logistics.test.ts`, `companyMoney.test.ts`, `weekSkip.test.ts`).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (67 files, 686 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `HeadOfficeScreen` (department policies + dismissal modal), `FinanceScreen` (owner loan cap & 6% interest), and `EventNews` (labor protection order).

## AUM2-CHG-184 — Company System Phase 4: 8 Investor Archetypes & Perks, 15th-of-Month Share Offers, Share Buyback, Quarterly Board Meetings & 24 Missions, and 15-Day Takeover + Game Over

**Date:** 2026-12-09  
**Status:** CURRENT (PR #205 merged, `3608be8`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Company Phase 4 from `aum2_company_system_master_spec.md` §4 with explicit overrides: share sale offers every 15th of the month, 3–5 offers, 5%–25% shares; `"หนุนกำลังใจ"` in `people` pitch #4; hide `ipo_vote` until Stage 3A).

**Before:**
- Registered companies remained 100% sole-owned with no external investors, share issuance/dilution, buyback, board of directors, quarterly board meetings, or takeover Game Over.

**After:**
- **Investor data & config (`data/investors.json`, `src/config/investors.ts`, `src/config/index.ts`):** added 8 archetypes (`dividend`, `growth`, `conservative`, `brand`, `supply_chain`, `digital`, `vc`, `people`), all 24 board mission definitions, all 32 gender-matched Thai pitch dialogues, rules, and trust deltas.
- **8 non-stacking Investor Perks (`src/engine/hqDept.ts`, `bank.ts`, `newBranch.ts`, `company.ts`, `logistics.ts`, `marketing.ts`, `headOffice.ts`, `day.ts`, `investors.ts`):** `dividend` −0.5% company bank credit rate, `growth` −10% new branch deposit, `conservative` −5% office & warehouse rent, `brand` +5 reputation across all branches, `supply_chain` +2% purchasing discount & −5% truck fuel, `digital` +5% `marketingBoost` & +5% `deliveryAudiencePct`, `vc` +15% entry share price & +15% buyback premium, `people` −10% HQ daily training fee & +1/day HQ morale.
- **15th-of-month share offers, dividend split & buyback (`src/engine/investors.ts`, `src/engine/day.ts`, `src/engine/company.ts`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/FinanceScreen.tsx`):** `rollMonthlyInvestorOffers()` generates 3–5 offers (5%–25% shares) on the 15th, `acceptInvestorOffer()` issues dilutive shares and adds cash to `state.cashThb` (included in `companyMoneyInToday`), locks `withdrawFromCompany` (`not_sole_owner`), splits month-end `dividendThb` by `ownerShare(co)`, and `buybackInvestorQuote()` / `buybackInvestor()` compute personal-cash buyback (+25% / +40% 3-mo profit / +10% distressed +15% VC − NEG, min 10%) with in-game confirmation modal and immediate takeover cancellation upon regaining ≥ 50%.
- **Board of Directors, quarterly meetings & 15-day takeover (`src/engine/investors.ts`, `src/engine/weekSkip.ts`, `src/ui/screens/BoardMeetingScreen.tsx`, `src/ui/screens/GameOverScreen.tsx`, `src/ui/screens/WeekSummaryScreen.tsx`, `src/ui/components/WeekButton.tsx`, `src/ui/App.tsx`, `src/ui/styles/screens/policy.css`):** `boardMembers()` selects ≥ 5% holders up to 10 seats, `shareWeightedAvgTrust()` weights trust by shares, `openBoardMeetingIfDue()` / `resolveBoardMeeting()` run 3-agenda quarterly meetings on the 1st of Jan/Apr/Jul/Oct (24 missions, forced mission when `ownerShare < 0.5`, automatic trust deltas, 3 board events; `ipo_vote` hidden until Stage 3A), `takeoverNotice` issues a 15-day fight-back countdown (urgent red banner on `HeadOfficeScreen`) ending in `gameOver.reason = 'takeover'` with dedicated copy on `GameOverScreen`, and `weekSkip` stops on `'investor_offer'`, `'board_meeting'`, and `'takeover_warning'`.
- **Docs & tests:** added `tests/engine/investors.test.ts`, updated `tests/engine/weekSkip.test.ts`, `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (68 files, 698 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `HeadOfficeScreen` (takeover banner, 15th-of-month investor offers, shareholders & buyback modal), `BoardMeetingScreen`, and `GameOverScreen` (`takeover`).

## AUM2-CHG-185 — Fix save-revert bug (~Feb / day 60): 14-day ledger compaction, gzip cloud save, cloud save failure warning & flush, and AGENTS.md save-size rules

**Date:** 2026-12-09  
**Status:** CURRENT (PR #206 merged, `805f5fd`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (reported web save reverting to ~February after playing past day 60; approved ledger compaction, gzip cloud save, failure warning + flush, permanent 7,000-branch save-size rules in `AGENTS.md`, and merge onto `main`).

**Before:**
- `src/engine/archive.ts` kept 180 days of `state.ledger` entries (`LEDGER_KEEP_DAYS = 180`) where every `daily_closing` entry duplicated the full daily report (~50 fields including `cogsItems`, `staff`, `deliveryProducts`). On a 3-branch career, the encoded save grew to ~108 KB at day 30, ~202 KB at day 60, and ~296.5 KB at day 90 (~85% ledger bloat).
- `src/state/cloudSave.ts` wrote uncompressed JSON text and silently swallowed `doc.set` errors (`catch {}`), so once a save hit the cloud document limit around day 45–60 (~February) or the user closed the tab during the 500 ms debounce window, newer progress never saved to cloud and reloading restored the older February snapshot.
- `AGENTS.md` had no permanent checklist governing save growth across future features/DLCs or the 77-province / 7,000-area scale.

**After:**
- **Ledger window & compaction (`src/engine/archive.ts`):** shortened `LEDGER_KEEP_DAYS` from `180` to `14` and added `compactLedgerEntry()` using `DAILY_CLOSING_LEDGER_KEYS` (`day`, `type`, `opened`, `openHours`, `revenueThb`, `operatingProfitThb`, `netProfitThb`, `overdueDays`) while leaving `state.lastReport` and `branch.recentUnits` (30-day rolling sales used by company menu / auto-purchasing / brand inheritance) untouched. Measured 3-branch day-60 save dropped from 202 KB to 37.3 KB (ledger steady at 8.6 KB).
- **Cloud save compression, flush & error surfacing (`src/state/cloudSave.ts`, `src/state/index.ts`, `src/content/th.ts`, `src/ui/App.tsx`):**
  - Added `compressSaveText()` / `decompressSaveText()` (gzip + base64 with `gz:` prefix for payloads ≥ 1 KB when smaller; measured 50-branch save 184 KB → 4.8 KB), with transparent backward compatibility for legacy plain-text cloud saves and `null` on corrupt gzip data.
  - Added `flushCloudSave()` hooked to `visibilitychange` (`hidden`) and `pagehide` in `App.tsx` so pending debounced writes flush before closing/switching tabs.
  - Added `CloudSaveStatus` and `setCloudSaveListener()` so cloud write failures show the in-game modal (`save.cloudFailedText`) instead of failing silently, clearing once both local and cloud saves succeed.
- **Permanent save-size rules (`AGENTS.md` §5):** documented 5 rules for all future features, systems, and DLCs (no unbounded history, caution on `Branch` fields × 7,000 areas across 77 provinces, store IDs/mutable fields only, never swallow save errors + add save-size tests, and long-term IndexedDB + multi-doc cloud chunking plan for 1,000–7,000 branches / mobile apps).
- **Tests & docs (`tests/state/save.test.ts`, `tests/state/cloudSave.test.ts`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`):** updated ledger trimming windows, added a 120-day compaction & `< 40 KB` size test, added cloud listener failure/success/flush and gzip round-trip/legacy/corrupt tests, and updated `AUM2-CHG-184` to CURRENT (`3608be8`, PR #205).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (68 files, 701 tests), `npx vite build`, save-size benchmarks (3-branch day 60: 202 KB → 37.3 KB; 50-branch gzip: 184 KB → 4.8 KB), and iPhone 15 Playwright screenshot of the cloud-save failure warning modal (`fix_cloud_save_modal.png`).

## AUM2-CHG-186 — Shop Takeover on 40 cm Grid & Brand Inheritance for New Branches

**Date:** 2026-12-09  
**Status:** CURRENT (PR #207 merged, `13478a5`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved all 3 design decisions: default source branch = highest 7-day sales with switcher for same-business branches; snapshot `brandLaunch` locked at branch creation so source move/rename/close does not revoke bonus and deleted once the 14-day bonus expires per `AGENTS.md` save-size rules; full compatibility with company registration via `BranchPolicy.closedMenus`).

**Before:**
- Opening a new branch (`openNewBranch`) always started with an empty room, no option to take over used counters/equipment, and 0 starting reputation with no brand inheritance from existing branches.

**After:**
- **Shop Takeover engine (`src/engine/shopTakeover.ts`, `src/engine/newBranch.ts`, `src/engine/index.ts`):** added deterministic weekly takeover offers (`generateTakeoverOffer`, 70% chance per 7-day week) across 3 packages (`budget` 25–45%, `ready` 50–75%, `upgraded` 60–85% book value), excluding the 24 hidden `SUPPORT_FAMILIES` items. Auto-places counters (`4×2` / `2×2` within `counterLimitOf`), countertop machines (`2×2` slots), wall dish sets, floor equipment, and dine-in tables collision-free on the 40 cm angled shop grid clear of the `3×3` entrance across all 8 business types and all valid shop sizes. `openNewBranch` accepts `takeoverOffer`, validates cash against `depositThb + takeoverPriceThb`, deducts both, remaps counter IDs, populates `shop40Counters` + `installedEquipment` with accurate accounting, and posts a `shop_takeover` ledger entry.
- **Brand Inheritance engine (`src/state/gameState.ts`, `src/engine/shopTakeover.ts`, `src/engine/marketing.ts`, `src/engine/day.ts`):** added optional `Branch.brandLaunch` (`BranchBrandLaunch`), `brandCandidatesForBusiness()` (ranking same-business branches by 7-day sales and selecting the top-selling menu as `signatureProductId` with `reputationBonus = min(10, floor(signatureUnits7d / 20))`), `createBrandLaunch()` snapshot, `isBrandLaunchMenuServing()` (checks recipe + sell price > 0 + not in `Branch.policy.closedMenus`), `brandLaunchReputationBonus()` wired into `marketingReputationBonus()`, and 14-day countdown ticking in `closeBranchResult` starting on the branch's first open selling day (automatically deleting `branch.brandLaunch` upon reaching 0 days left so expired bonuses leave 0 bytes in save files).
- **UI & Thai copy (`src/content/location.ts`, `src/content/marketing.ts`, `src/ui/screens/LocationSelectScreen.tsx`, `src/ui/screens/ShopNameScreen.tsx`, `src/ui/screens/MarketOverview.tsx`, `src/ui/App.tsx`, `src/ui/styles/screens/location.css`):** added `"มีร้านประกาศเซ้ง"` badge, `"ดูประกาศเซ้ง"` button, and in-game Takeover Detail Modal (package tier, separate takeover & deposit totals, item breakdown with original price / book value / estimated days left) on `LocationSelectScreen` during new-branch flow only; added separate takeover cost rows and `"ใช้แบรนด์เดิม"` / `"ตั้งแบรนด์ใหม่"` selector with source branch picker, signature menu, launch bonus summary, and live name preview on `ShopNameScreen`; added brand launch & brand investor lines to the reputation notebook on `MarketOverview`.
- **Docs & tests:** added `tests/engine/shopTakeover.test.ts` (verifying all 8 business types × all shop sizes for zero collisions, entrance clearance, accounting accuracy, takeover installation, and brand inheritance lifecycle including cleanup after expiry), updated `docs/03_SIMULATION_AND_FINANCE.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (69 files, 706 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `LocationSelectScreen` (takeover badge & buttons), Takeover Detail Modal, `ShopNameScreen` (separate takeover cost + Brand Inheritance selector), `ShopOverviewScreen` (angled 40 cm room with taken-over counters & equipment placed), and `MarketOverview` (brand launch reputation bonus).

## AUM2-CHG-187 — Long-term Save Architecture for 1,000–7,000 Branches & Mobile Apps: IndexedDB Primary Local Store, Double-Buffered Cloud Chunking, and Large-Payload Gzip Stream Fix

**Date:** 2026-12-09  
**Status:** CURRENT (PR #208 merged, `905dfbd`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved implementing long-term IndexedDB local storage + multi-document cloud chunking for 1,000–7,000 branch / mobile app scale).

**Before:**
- Local saves persisted only in `localStorage` (~5 MB browser quota), which would overflow on careers scaling to thousands of branches.
- Cloud saves (`src/state/cloudSave.ts`) wrote everything into a single document (`data/users/<id>/career`), leaving no automatic split path if compressed payloads grew past per-document limits.
- `compressSaveText()` / `decompressSaveText()` awaited `writer.write()` before starting `readStreamBytes()`, which could deadlock on WHATWG `CompressionStream`/`DecompressionStream` backpressure once compressed or decompressed bytes exceeded ~64 KB.

**After:**
- **IndexedDB primary local store (`src/state/localSaveDb.ts`, `src/state/index.ts`, `src/ui/App.tsx`):**
  - Added `localSaveDb.ts` (`LOCAL_SAVE_DB_NAME = 'aum2'`, `LOCAL_SAVE_STORE = 'saves'`, `LOCAL_STORAGE_MAX_BYTES = 2_000_000`) with gzip compression for payloads ≥ 1 KB, 150 ms debounced sequential write queue, `flushLocalSaveDb()` hooked to `visibilitychange`/`pagehide`, `clearLocalSaveDbQueued()`, and `setLocalSaveDbListener()`.
  - `App.tsx` merges `localStorage`, `IndexedDB`, and cloud saves on startup via `newerSave` (guarded against racing with `startNewGame`), mirrors saves ≤ 2 MB to `localStorage` for instant title-screen detection, clears stale `localStorage` once IndexedDB persists an oversized/quota-exceeded save (warning the player only if neither local store can persist), and clears all 3 stores on `startNewGame`.
- **Double-buffered cloud chunking & gzip stream fix (`src/state/cloudSave.ts`):**
  - Added `CLOUD_CHUNK_SIZE = 200_000`. Payloads ≤ 200 KB keep the single-document format; larger payloads write into alternating inactive chunk slots (`data/users/<id>/career_s<0|1>_c<i>`) before updating the manifest `{ format: 'chunked', version: 1, slot, gen, chunks, checksum }`, then clean up the prior slot. If any chunk write fails, the previous manifest and slot remain 100% readable. `loadCloudSave()` verifies slot, generation, index, and `saveChecksum`, and `clearCloudSave()` deletes both manifest and all chunks even after a fresh reload.
  - Fixed `compressSaveText()` / `decompressSaveText()` to run `writer.write`/`close` concurrently with `readStreamBytes()` via `Promise.all`, eliminating backpressure deadlocks on multi-megabyte payloads.
- **Tests & docs (`tests/state/localSaveDb.test.ts`, `tests/state/cloudSave.test.ts`, `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`):** added 3 IndexedDB tests (including a > 2.3 MB / 2,500-branch payload compressed to < 15%) and a full double-buffered cloud chunking test (split, interrupted chunk failure keeping prior save readable, slot rotation, checksum corruption rejection, shrink cleanup, and fresh-reload delete), updated `AGENTS.md` §5, and reconciled `AUM2-CHG-186` to CURRENT (`13478a5`, PR #207).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (70 files, 710 tests), and `npx vite build` (no UI layout changes).

## AUM2-CHG-188 — 12 m² Takeaway Conversion (30%) for Dine-In Businesses & Separate No-Seat Units Display

**Date:** 2026-12-09  
**Status:** CURRENT (PR #209 merged, `85452dd`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (after reviewing a 12 m² coffee shop playtest showing inflated "ทำไม่ทัน 86 แก้ว", approved 30% conversion of dine-in-intent customers to takeaway at 12 m² shops, excluding the remaining 70% walk-aways from missed/no-seat counts, and separating `ไม่มีที่นั่ง` from `ทำไม่ทัน` on Daily Summary for 24–80 m² shops).

**Before:**
- At 12 m² takeaway-only shops of dine-in businesses (`coffee`, `isan_food`, `northern_food`, `made_to_order`), 100% of walk-in customers who wanted to sit left and were counted inside `unfulfilledUnits` and `noSeatCustomers`, making `SellingDayScreen` and `DaySummaryScreen` show inflated `ทำไม่ทัน` counts and an empty `นั่งกินและซื้อกลับ` card.
- At 24–80 m² dine-in shops, units lost due to lack of seats were lumped into `ทำไม่ทัน` in `DaySummaryScreen`.

**After:**
- **Config & State (`data/market.json`, `src/config/market.ts`, `src/state/gameState.ts`):** added `dineIn.takeawayConvertPct: 30` (`DINE_IN_TAKEAWAY_CONVERT_PCT`) and optional `noSeatUnits?: number` on `HourResult`, `DayProgress.dineIn`, `DayReport`, and `BranchDayResult` (omitted when 0; not persisted in compacted ledger).
- **Simulation (`src/engine/day.ts`):** in `sellBranchHour`, when a dine-in business operates a 12 m² takeaway-only shop (`!sellsDineIn(branch)`), 30% of dine-in-intent walk-in customers switch to takeaway (`dineIn = false`), while the other 70% leave without incrementing `unfulfilledUnits` or `noSeatCustomers` and are subtracted from `choseCustomers`. For 24–80 m² dine-in shops, orders turned away for lack of seats record `noSeatUnits` alongside `noSeatCustomers`.
- **Daily Summary UI (`src/content/day.ts`, `src/ui/screens/DaySummaryScreen.tsx`):** subtracted `noSeatUnits` from `capacityMissed` and displayed `ไม่มีที่นั่ง X แก้ว/ชุด` separately from `ทำไม่ทัน Y แก้ว/ชุด`.
- **Docs & tests:** updated `tests/engine/dineIn.test.ts`, `tests/data/market.test.ts`, `tests/data/economy.test.ts`, `docs/06_BALANCE_CONFIG_V1.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (70 files, 711 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `DaySummaryScreen` for both a 12 m² takeaway coffee shop and a 24 m² dine-in coffee shop with separate `ไม่มีที่นั่ง` display.

## AUM2-CHG-189 — Dedicated Dessert Cafe (`dessert_cafe`) Market Profile

**Date:** 2026-12-09  
**Status:** CURRENT (PR #210 merged at `01def67`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (reviewed and approved the 3 proposed market tables for `dessert_cafe`: 12-segment propensity, dine-in sharing baskets, and indoor cold-dessert weather deltas).

**Before:**
- `data/businesses/dessert_cafe.json` temporarily copied `purchasePropensityPct`, `basketPct`, and `weatherDeltaHundredths` from `data/businesses/smoothie.json` (giving `health_conscious` 26% propensity for bingsu, takeaway single-cup baskets, and outdoor takeaway weather penalties).

**After:**
- **`data/businesses/dessert_cafe.json`:**
  - `purchasePropensityPct` (12-segment avg 16.6% vs smoothie 16.9%): `university_student` 26%, `food_enthusiast` 24%, `tourist` 23%, `school_student` 22%, `wealthy_family` 22%, `middle_income_family` 20%, `white_collar` 15%, `homemaker` 13%, `senior_citizen` 10%, `lower_income_family` 9%, `blue_collar` 8%, `health_conscious` 7%. Weighted demand per 100 traffic now peaks in tourism (`23.7`) and education (`23.1`) and drops in industrial (`18.5`).
  - `basketPct`: tuned for dine-in group/sharing orders (lower/middle-income families sharing 1–3 bowls, wealthy families 2–4 bowls, students/food enthusiasts/tourists higher 2–3 bowl share; every segment sums to 100%).
  - `weatherDeltaHundredths`: indoor cold-dessert response (`hot` +30%, `sunny` +15%, `cold` −25%, softer rain/dust penalties than takeaway: `drizzle` −8%, `thunderstorm` −25%, `heavy_rain` −28%, `storm` −45%, `typhoon` −80%, `hail` −60%, `fog` −10%, `dust` −5%, `smog` −12%).
  - Kept all 8 bingsu `productPreference` tables unchanged.
- **Tests & docs:** added market-profile assertions in `tests/engine/dessertCafe.test.ts`, updated `docs/02_BUSINESS_MARKET_AND_WORLD.md`, removed the completed item from `AGENTS.md` §7, reconciled `AUM2-CHG-188` to CURRENT (`85452dd`, PR #209), and updated `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit`, `npx vitest run` (70 files, 712 tests), and `npx vite build` (no UI layout changes).

## AUM2-CHG-190 — Copy Menus & Selling Prices from Existing Branch When Opening a New Branch Before Company Registration

**Date:** 2026-12-09  
**Status:** CURRENT (PR #211 merged, `3cf5b26`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (requested optional copying of menus and selling prices from an existing branch when opening a new branch before company registration while still allowing independent edits and new menus afterward; authorized branch creation, code changes, and PR creation after reviewing iPhone 15 screenshots).

**Before:**
- Before company registration (branches 2–4), `openNewBranch` always initialized `recipes` and `setPrices` as empty `{}` and omitted `activeToppings` / `orderAddOnOptionId`, forcing the player to manually re-create every recipe and sell price from scratch even when opening another branch of the same business type (after company registration, `applyCompanyMenuTo` already copied the company's central menu automatically).

**After:**
- **Engine (`src/engine/newBranch.ts`, `src/engine/index.ts`):**
  - Added `MenuCopyCandidate` and `menuCopyCandidatesForBusiness(state, businessTypeId)`, returning open same-business branches with at least one unlocked copyable recipe sorted by 7-day sales (then branch number), including recipe count, priced count, active topping count (for topping-eligible businesses), and add-on rice name (for order-add-on businesses). Returns `[]` once `state.company` exists so post-registration branches keep using the automatic central company menu.
  - Added optional `copyMenuFromBranchId?: string | null` to `NewBranchInput`. Before company registration, `openNewBranch` deep-copies unlocked `recipes`, positive `setPrices`, `activeToppings` (when non-empty for topping businesses), and `orderAddOnOptionId` (when allowed) from the chosen same-business source branch. The copied data belongs solely to the new branch, so later recipe edits, price changes, or added menus do not affect the source branch. No new fields were added to `GameState` or `Branch`.
- **UI & Content (`src/ui/screens/ShopNameScreen.tsx`, `src/ui/App.tsx`, `src/content/location.ts`, `src/ui/styles/screens/location.css`):**
  - Added the `เมนูและราคาขายของสาขาใหม่` card on `ShopNameScreen` when opening a pre-company branch with eligible same-business source branches, defaulting to `ใช้เมนูสาขาเดิม` with a toggle to `จัดเมนูใหม่เอง`.
  - Selecting a Brand Inheritance source branch automatically keeps the default menu copy source in sync unless the player explicitly selects a different source branch; added left padding on active segmented tabs in `.brand-card` and `.menu-copy-card` so the green checkmark badge never overlaps Thai text on iPhone 15.
- **Tests & Docs:** added 4 unit tests in `tests/engine/multiBranch.test.ts` (candidate sorting + empty after registration, independent deep copy of recipes/prices, empty start when skipped or mismatched business type, and toppings/order-add-on copying); reconciled `AUM2-CHG-189` to CURRENT (`01def67`, PR #210) in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (70 files, 716 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright verification (`393×852 @2x`, confirming both `ใช้เมนูสาขาเดิม` and `จัดเมนูใหม่เอง` layouts and end-to-end branch creation copying 4 recipes, 4 prices, and 3 toppings into `branch_3`).

## AUM2-CHG-191 — Stage 3A `mai` Stock Market (Phase A): 7-Criterion Eligibility, `ipo_vote` Board Agenda, 30-Day Roadshow, First Trading Day (บมจ.), Daily Share Pricing & 90-Day Chart

**Date:** 2026-12-09  
**Status:** CURRENT (PR #212 merged at `26263d0`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Stage 3A `mai` rules: 1 year / 30 branches across 3 regions / 30M capital & net assets / 10M 4-quarter profit with zero loss quarters / 100% accounting & 90-day clean labor & debt / board `ipo_vote`; deferred full-game UI navigation overhaul until core systems are complete; approved Phase A scope).

**Before:**
- Registered companies remained private (`บริษัท ... จำกัด`) with `ipo_vote` hidden in `rollBoardEvent` and no stock exchange eligibility, IPO filing, public shareholder slot, or daily share price board.

**After:**
- **Config & State (`data/stock_market.json`, `data/events.json`, `src/config/stockMarket.ts`, `src/state/gameState.ts`, `src/state/index.ts`):**
  - Added `data/stock_market.json` and typed exports (`MAI_REQUIREMENTS`, `MAI_IPO_RULES`, `MAI_PRICING_RULES`, `MAI_BOARD_VOTE_RULES`) plus `mai_ipo_listed` and `mai_roadshow_cancelled` permanent instant news events.
  - Added optional `Company.quarterProfits` (capped at 4 quarters), `Company.lastLaborClaimDay`, `Company.stockMarket` (`StockMarketState` with `priceHistory` capped at 90 days and code-only `lastPriceDriver` per `AGENTS.md` save-size rules; zero new `Branch` fields), `'ipo_vote'` in `BoardMeetingEvent`, and `'ipo_listed'` in `WeekStopReason`.
- **Engine (`src/engine/stockMarket.ts`, `src/engine/investors.ts`, `src/engine/day.ts`, `src/engine/headOffice.ts`, `src/engine/bank.ts`, `src/engine/weekSkip.ts`, `src/engine/index.ts`):**
  - Added `checkMaiEligibility()`, `previewMaiIpo()`, `requestBoardIpoApproval()` (out-of-cycle approval at `avgTrust >= 60` once 6 operational criteria pass), `submitMaiIpo()` (3–6 uppercase letter Ticker + 20–35% Free Float), and `tickStockMarketDaily()` (30-day roadshow compliance check, First Trading Day conversion to `บมจ.`, net IPO proceeds after 500,000 + 2% fee, `public` retail shareholder entry sharing month-end dividends, −1.0% bank loan discount via `publicLoanRateDiscountPct()`, and daily ±15% Ceiling/Floor share pricing with 90-day history cap).
  - Unlocked `'ipo_vote'` in `rollBoardEvent()` and `resolveBoardMeeting()` (accept → `boardApproved = true`, board trust +8; decline → speaker trust −4), guarded `openBoardMeetingIfDue()` when no private investors exist, recorded `lastLaborClaimDay` in `processLaborClaims()`, and stopped `weekSkip` with `'ipo_listed'` on First Trading Day.
- **UI & Copy (`src/content/company.ts`, `src/ui/screens/StockMarketScreen.tsx`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/BoardMeetingScreen.tsx`, `src/ui/screens/WeekSummaryScreen.tsx`, `src/ui/App.tsx`, `src/ui/styles/screens/policy.css`):**
  - Added `ตลาดหุ้น mai` button on `HeadOfficeScreen` (without altering `BottomNav`), added `StockMarketScreen` covering Pre-IPO 7-item checklist + filing form, 30-day roadshow countdown, and listed `mai` quote board with 30/90-day SVG price chart, driver summary, and shareholder breakdown; added `ipo_vote` rendering on `BoardMeetingScreen` and `ipo_listed` stop button on `WeekSummaryScreen`.
- **Tests & Docs:** added `tests/engine/stockMarket.test.ts` (4 comprehensive test suites), updated `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md` (reconciling `AUM2-CHG-190` to CURRENT `3cf5b26`, PR #211).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (71 files, 720 tests), `npx vite build`, and iPhone 15 Playwright screenshots of `HeadOfficeScreen`, `StockMarketScreen` (Pre-IPO, Roadshow, and Listed with SVG chart), and `BoardMeetingScreen` (`ipo_vote`).

## AUM2-CHG-192 — Systematic Ingredient-to-Menu Auto-Linking, `optionGroup` Sub-Groups & DLC Product-Pack Loading

**Date:** 2026-12-09  
**Status:** CURRENT (PR #213 merged, `3cb130b`).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (requested a permanent systematic solution so newly added higher-star ingredients link automatically across older and newer menus, approved the `optionGroup` + auto-link + documented-exclusion rules and all 4 edge-case decisions, and authorized branch creation, code changes, and PR creation after reviewing iPhone 15 screenshot evidence).

**Before:**
- All 740 recipe slots across the 8 `data/products/*.json` files and `data/order_add_ons.json` hardcoded `allowedOptions` manually, causing 29 partial slot patterns where newer 2★–3★ ingredients failed to link back to older menus (e.g., `pork_omelet_rice` only had 1★ `pork_ground` and 1★ `chicken_egg`; older `pork_skewer` / `boxed_meal` cut-pork menus missed 3★ `pork_neck_kurobuta`; `smoothie` / `dessert_cafe` missed 2★–3★ fruits; 13 coffee menus missed 3★ `coffee_bean_geisha`; `pork_skewer_black_pepper_set` missed 2★–3★ black pepper; `north_sai_ua` missed 2★ turmeric; `made_to_order_tom_yum_shrimp_noodle` missed 3★ `lobster`).
- `data/products/*.json` enforced strictly one file per business, preventing future DLC menu packs from adding expansion menus without editing base business product files.

**After:**
- **Ingredients & Sub-Groups (`data/ingredients/meat_seafood.json`, `data/ingredients/vegetables_herbs.json`, `src/config/ingredients.ts`):**
  - Kept existing `parentIngredientId` values intact (preserving save keys, `data/events.json` supply-shortage categories, and all engine tests) while tagging `optionGroup` on the 3 multi-form parents: `pork_meat` (`cut` / `ground`), `chicken_meat` (`cut` / `ground`), and `bamboo_shoot` (`boiled` / `sour`).
  - Added `ingredientOptionsOf(parentIngredientId, optionGroups?)` sorting options cleanly from 1★ → 3★ (preserving catalog order on ties).
- **Auto-Linked Product & Add-On Loaders (`src/config/products.ts`, `src/config/businesses.ts`, `data/products/*.json`, `data/order_add_ons.json`):**
  - Added `RawRecipeSlot` and `resolveRecipeSlotOptions()` so every recipe slot automatically pulls all options matching `parentIngredientId` (and optional `optionGroups`), with explicit `excludeOptions` or `restrictOptions` allowed only when paired with `restrictionReason`.
  - Migrated all 114 menus (740 slots) and `sticky_rice_add_on`: 679 pure auto-linked slots, 41 `optionGroups` slots, 19 `excludeOptions` slots (`drinking_water_mineral` excluded from cooking/dessert dishes while all 15 coffee menus allow mineral water), 1 `restrictOptions` slot (`black_sticky_rice_bingsu` restricted to black sticky rice varieties), and 0 hardcoded `allowedOptions`.
  - Extended `src/config/products.ts` and `tests/data/integrity.test.ts` to support multi-file business product packs (`data/products/<businessTypeId>.<pack>.json`, sorted after `<businessTypeId>.json`) ready for future DLCs.
- **Gatekeeper Tests & Permanent Docs (`tests/data/integrity.test.ts`, `tests/data/products.test.ts`, `tests/data/ingredients.test.ts`, `tests/engine/debt.test.ts`, `docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`, `AGENTS.md`):**
  - Added integrity tests forbidding hardcoded `allowedOptions` in JSON, requiring `restrictionReason` for every exclusion/restriction, validating `optionGroup` completeness per split parent, and asserting cross-business auto-linking across representative menus.
  - Updated `docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` §28, added permanent ingredient/menu authoring rules in `AGENTS.md` §5, updated `tests/engine/debt.test.ts` (pork skewer 10-set minimum cost 290 → 275 THB after `pork_shoulder` joined `pork_meat` `cut`), recaptured config fingerprints, and reconciled `AUM2-CHG-191` to `CURRENT` (`26263d0`, PR #212).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (71 files, 722 tests passed after fast-forward with PR #212), `npx vite build` (clean build, JS bundle shrunk by ~34 KB), and iPhone 15 Playwright verification (`393×852 @2x`, confirming `ข้าวไข่เจียวหมูสับ` displays all 3 auto-linked ground pork grades 1★ → 3★).

## AUM2-CHG-193 — Stage 3A `mai` Stock Market (Phase B) & Game-Wide `DragSlider` Standard

**Date:** 2026-12-09  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge).  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (approved Stage 3A `mai` Phase B scope and directed replacing fixed ratio buttons and tap-to-jump range inputs with a press-and-hold drag-only slider supporting 2-decimal precision across `mai` and existing game sliders).

**Before:**
- Listed `mai` companies could view share prices and 30/90-day charts only, without personal owner share trading, Public Offerings (PO), corporate bonds, quarterly SEC accounting audits, Caution (`C`) warnings, or public-market Hostile Takeover triggers.
- IPO Free Float used 4 fixed preset buttons (20/25/30/35%), and the 5 existing range inputs across `CompanyRegisterScreen` and `FinanceScreen` used native `<input type="range">` that jumped on accidental track taps during mobile scrolling.

**After:**
- **Config & State (`data/stock_market.json`, `data/events.json`, `src/config/stockMarket.ts`, `src/state/gameState.ts`, `src/state/index.ts`):**
  - Added Phase B rules (`trading`, `publicOffering`, `bonds`, `governance`) and `floatPctStep: 0.01`, plus 4 permanent instant news events (`mai_bond_default`, `mai_sec_fine`, `mai_c_warning`, `mai_c_cleared`).
  - Added `CorporateBond`, `CautionReason`, extended `StockPriceDriver`, and added optional fields (`lastPoDay`, `bonds` capped at 5, `cautionReasons`, `lastSecFineDay`, `lastBondDefaultDay`) on `StockMarketState` plus `'c_warning'` in `TakeoverNotice['reasons']` (zero fields added to `Branch`).
- **Engine (`src/engine/stockMarket.ts`, `src/engine/company.ts`, `src/engine/investors.ts`, `src/engine/index.ts`):**
  - Added owner open-market buy/sell (`executeOwnerMarketTrade`, 180-day Silent Period, ≥ 15.00% Free Float floor, 0.15% broker fee via `ownerCashThb`, takeover rescue at ≥ 50%), Public Offering (`issuePublicOffering`, 0.01%–100.00%, 365-day cooldown, −10% discount, 2% fee, dilution pricing), and Corporate Bonds (`issueCorporateBond` / `redeemCorporateBondEarly`, 3y 5.0% & 5y 5.5%, cap 50% of net assets with bond liabilities deducted in `companyNetAssetsThb`, max 5 series, 1.0% early redemption fee).
  - Extended `tickStockMarketDaily()` to service quarterly bond coupons & maturities (default triggers −15% floor, Caution `C` warning, −15 board trust, and `mai_bond_default` news), run quarterly SEC accounting audits (200,000 THB fine on under-coverage), sync `C` warning (blocking PO/bonds & suspending −1.0% bank discount), and trigger 15-day Hostile Takeover on listed companies when `ownerShare < 50%` with `C` warning / overdue / loss streak.
- **Game-Wide `DragSlider` & 4-Tab Stock Market UI (`src/ui/components/DragSlider.tsx`, `src/ui/styles/shared/form.css`, `src/ui/screens/StockMarketScreen.tsx`, `src/ui/screens/CompanyRegisterScreen.tsx`, `src/ui/screens/FinanceScreen.tsx`, `src/content/company.ts`, `src/ui/styles/screens/policy.css`):**
  - Built reusable press-and-hold `DragSlider` (thumb-only drag, no track-tap jump, 4× vertical precision scrub for 0.01 accuracy) and migrated all 9 slider points across `StockMarketScreen`, `CompanyRegisterScreen`, and `FinanceScreen`.
  - Upgraded listed `StockMarketScreen` to a fixed 4-tab console (`ภาพรวม`, `ซื้อขายหุ้น`, `เพิ่มทุน PO`, `หุ้นกู้`) with Caution `C` alert banner and 1-card-per-bond management.
- **Tests & Docs:** added 5 Phase B test suites in `tests/engine/stockMarket.test.ts`, documented the `DragSlider` standard in `AGENTS.md` §2, updated `docs/01_CHARACTER_AND_TRAITS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md` (reconciling `AUM2-CHG-192` `3cb130b` PR #213 and `AUM2-CHG-194` `48d5527` PR #214 to CURRENT).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (72 files, 733 tests after merging `main` `48d5527`), `npx vite build`, and iPhone 15 Playwright verification (`393×852 @2x`, verifying `DragSlider` drag-only interaction, Pre-IPO, all 4 Listed tabs, Caution `C` banner, and `FinanceScreen` / `CompanyRegisterScreen` `DragSlider`).

## AUM2-CHG-194 — DLC & Feature Gate Foundation (Registry, Account Entitlements & Central Access Layer)

**Date:** 2026-12-09  
**Status:** CURRENT (PR #214 merged, `48d5527`). *(Note: `AUM2-CHG-193` was reserved for Stage 3A `mai` Stock Market Phase B.)*  
**Authority:** Aum in the Antigravity thread on 2026-12-09 (requested an architecture ready for future paid DLCs and gated features on Play Store / App Store with per-pack `hidden` / `locked` visibility, assigned Change ID `AUM2-CHG-194` to leave `AUM2-CHG-193` for `mai` Phase B, and authorized branch creation, code changes, and PR creation after reviewing iPhone 15 screenshot evidence).

**Before:**
- There was no central DLC registry (`data/dlcs.json`), no account-level entitlement storage separate from `GameState`, and no central feature/content gate layer for future paid expansions (businesses, menu packs, equipment, themes, events, or major systems).
- `src/ui/components/ShopLogo.tsx` hardcoded the list of 8 business IDs instead of reading `BUSINESS_IDS` dynamically.

**After:**
- **Central Pack Registry & Optional `dlcId` Tags (`data/dlcs.json`, `src/config/dlcs.ts`, `src/config/businesses.ts`, `src/config/products.ts`, `src/config/equipment.ts`, `src/config/shopThemes.ts`, `src/config/events.ts`, `src/config/index.ts`):**
  - Added `data/dlcs.json` (`packs: []`, leaving all 8 existing businesses, 114 menus, and all current features 100% free base game) and typed helpers (`DLC_LIST`, `DLC_PACKS`, `DLC_IDS`, `FEATURE_DLC_MAP`, `getDlcPack`, `dlcIdForFeature`).
  - Added optional `dlcId?: string` on `BusinessDefinition`, `Product` (plus `ProductFile.dlcId` inheritance for `<biz>.<pack>.json` and `unlockSource?: 'base' | 'research' | 'dlc'`), `EquipmentModel`, `ShopThemeDefinition`, and `RandomEventDef`.
- **Account-Level Entitlement Store (`src/state/entitlements.ts`, `src/state/index.ts`):**
  - Stored owned DLC IDs separately from `GameState` under `aum2.entitlements` (zero growth to 1,000–7,000 branch saves; persists across careers and new games) with `readEntitlements`, `writeEntitlements`, `grantDlc`, `revokeDlc`, `mergeEntitlements`, and `EntitlementProvider` / `restoreEntitlements` ready for Google Play Billing / Apple StoreKit.
- **Central Gate Engine & UI Wiring (`src/engine/entitlements.ts`, `src/engine/index.ts`, `src/ui/components/ShopLogo.tsx`, `src/ui/screens/BusinessSelectScreen.tsx`, `src/ui/screens/MenuRecipeScreen.tsx`, `src/content/bankBusiness.ts`, `src/content/menu.ts`, `src/ui/styles/screens/location.css`):**
  - Added `hasDlc`, `dlcAccessOf`, `featureAccessOf`, `isFeatureEnabled`, `businessAccessOf`, `visibleBusinessIds`, `productDlcIdOf`, `productAccessOf`, `visibleProductIdsOf`, `isEquipmentOwned`, `isThemeOwned`, `isEventOwned`, and `missingDlcsInSave` (detecting unowned DLC assets in cross-device saves safely without crashing).
  - Replaced hardcoded 8-business list in `ShopLogo.tsx` with `BUSINESS_IDS`, and connected `BusinessSelectScreen` and `MenuRecipeScreen` to the gate (hiding `hidden` packs, showing purple `แพ็กเสริม` lock badges on `locked` packs, keeping already-saved recipes visible on cross-device saves, and leaving all 8 base businesses visually unchanged).
- **Tests & Docs (`tests/engine/entitlements.test.ts`, `tests/data/integrity.test.ts`, `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`):**
  - Added 5 unit test suites in `tests/engine/entitlements.test.ts` and `data/dlcs.json` referential-integrity validation in `tests/data/integrity.test.ts`; documented permanent DLC & Feature Gate rules in `AGENTS.md` §5 and reconciled `AUM2-CHG-192` to `CURRENT` (`3cb130b`, PR #213).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (72 files, 728 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright verification (`393×852 @2x`, confirming `BusinessSelectScreen` renders all 8 base businesses cleanly with zero regression).

---

## AUM2-CHG-195 — Remove Stamina System, Enforce 10-Hour Daily Operating Cap, Repurpose `END` & Desk Fans

**Date:** 2026-12-10
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (instructed to remove the Stamina system, enforce a 10-hour daily operating cap per branch selectable within each location's allowed hours, repurpose desk fans `RC10`–`RC12` to daily employee morale `+1/+2/+3`, and repurpose `END` to `+5%` hourly production capacity per point at the player's branch; authorized branch creation and code edits).

**Before:**
- Player stamina (0–100) drained 10/open hour, reduced service/production speed below 30 (×0.85 / ×0.70), forced early shop closure at 0 with `-1` employee morale, and restored on sleep.
- Branches defaulted to the full location `allowedHours` (14–17 hours) with no 10-hour daily cap.
- `END` lowered stamina drain by 5% per point; desk fans (`RC10`–`RC12`) lowered stamina drain by `1 / 2 / 3` per open hour.
- `GameHeader` showed 5 status cells before company registration (including Stamina) and `SellingDayScreen` rendered a stamina progress bar.

**After:**
- **Stamina Removal (`data/economy.json`, `data/staff.json`, `src/config/market.ts`, `src/config/staff.ts`, `src/state/gameState.ts`, `src/engine/day.ts`, `src/engine/index.ts`, `src/content/day.ts`, `src/content/branches.ts`):** Removed `stamina`, `staminaCapacityPct`, `currentStamina`, `no_stamina`, and `closedByStamina` across data, state, engine, and content.
- **10-Hour Daily Cap (`data/economy.json` → `clock.maxOpenHours: 10`, `src/config/market.ts` → `MAX_OPEN_HOURS`, `src/state/gameState.ts`, `src/engine/pricing.ts`, `src/engine/branchMove.ts`, `src/engine/day.ts`, `src/ui/screens/ShopOverviewScreen.tsx`, `src/ui/screens/BranchPolicyScreen.tsx`):** Every branch opens for at most 10 hours/day within its location's `allowedHours`; new and relocated branches default to the first 10 hours of the area (e.g., `07:00–17:00`), and both `HoursCard` and `BranchPolicyScreen` enforce `close - open <= 10` while displaying `เปิด X/10 ชม.`.
- **Repurposed `END` & Desk Fans (`src/engine/production.ts`, `data/equipment.json`, `src/config/equipment.ts`, `src/engine/upgrade.ts`, `src/engine/day.ts`, `src/content/character.ts`, `src/content/survey.ts`, `src/content/equipment.ts`):** `END` increases hourly production capacity by `+5%` per point at the branch where the player works (`effectiveHourlyProductionCapacity`); desk fans `RC10` / `RC11` / `RC12` now grant `morale_per_day` `+1 / +2 / +3` to working employees at daily closing.
- **Header & Selling Screen UI (`src/ui/components/GameHeader.tsx`, `src/ui/components/HeaderIcon.tsx`, `src/ui/screens/SellingDayScreen.tsx`, `src/ui/styles/shared/shell.css`, `src/ui/styles/screens/character.css`, `src/ui/styles/screens/selling-day.css`):** Header status row consistently renders 4 cells (วันที่, เวลา, อากาศ, หนี้) throughout the career; removed stamina bar from `SellingDayScreen`.
- **Specs & Tests (`docs/01_CHARACTER_AND_TRAITS.md`, `docs/03_SIMULATION_AND_FINANCE.md`, `docs/06_BALANCE_CONFIG_V1.md`, `docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`, and 10 updated test files):** Reconciled `AUM2-CHG-194` to `CURRENT` (`48d5527`, PR #214) and updated all affected specs and unit tests.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (72 files, 733 tests passed after syncing `main` `59b0616`), `npx vite build` (clean build), and iPhone 15 Playwright verification (`393×852 @2x` on `ShopOverviewScreen`, `CharacterScreen`, and `SellingDayScreen`).

---

## AUM2-CHG-196 — Decoration Mode Drag-Only Furniture & Equipment Placement

**Date:** 2026-12-10
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (directed that furniture and equipment placement in Decoration Mode must use press-and-hold drag with finger or mouse only, never tap-to-jump to a tapped floor position; authorized branch creation and code edits).

**Before:**
- In `AngledShopScene.tsx`, tapping empty floor while placing a pending item jumped the preview straight to the tapped coordinate.
- Tapping empty floor while an already-placed item was selected immediately teleported and moved that item to the tapped spot.
- The pending preview sprite had `pointer-events: none`, and `hitPendingFootprint` lacked counter/table height planes, making it harder to grab tall furniture directly.

**After:**
- **Drag-Only Placement (`src/ui/shopLayout/AngledShopScene.tsx`, `src/ui/styles/screens/shop-scene.css`):**
  - Removed tap-to-jump placement in `end()` for both `pending` preview items and `selected` placed items.
  - Tapping empty floor while an item is selected now clears selection instead of teleporting the item; dragging empty floor still pans the camera and two-finger pinch zooms as before.
  - Added `data-pending="true"` and enabled `.angled-shop--edit .angled-shop__point--preview { pointer-events: auto; cursor: grab; }` plus counter/table height planes and slight touch padding (`0.16 m`) in `hitPendingFootprint()` so pressing and holding directly on any furniture/equipment smoothly drags it.
- **Thai Hints (`src/content/equipment.ts`):** Updated `shopLayoutTopHelp`, `shopLayoutDragHelp`, `shopLayoutPendingHint`, `shopLayoutPendingBlocked`, and `shopLayoutSelectedHint` to describe press-and-hold drag placement accurately.
- **Change Log (`docs/AUM2_CHANGELOG.md`, `collab/antigravity-log.md`):** Reconciled `AUM2-CHG-195` to `CURRENT` (`ee07660`, PR #216) and logged `AUM2-CHG-196`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (72 files, 733 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright interaction & screenshot verification (`393×852 @2x`, verifying tapping empty floor does not jump pending/selected items while press-and-hold drag moves them accurately).

---

## AUM2-CHG-197 — Raise Maximum Daily Branch Opening Hours from 10 to 12

**Date:** 2026-12-10
**Status:** CURRENT (PR #218 merged, `a320000`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (instructed to raise the per-branch daily opening hours cap from 10 to 12 hours; authorized branch creation and code edits).

**Before:**
- `data/economy.json` set `clock.maxOpenHours = 10` (`MAX_OPEN_HOURS = 10`), capping branch schedules at 10 hours/day and defaulting new/relocated branches to the first 10 hours of the location's `allowedHours`.

**After:**
- Updated `data/economy.json` (`clock.maxOpenHours = 12`), automatically raising `MAX_OPEN_HOURS` across `src/config/market.ts`, `src/state/gameState.ts`, `src/engine/pricing.ts`, `src/engine/branchMove.ts`, `src/engine/day.ts`, `src/ui/screens/ShopOverviewScreen.tsx`, and `src/ui/screens/BranchPolicyScreen.tsx` (displaying `เปิด X/12 ชม.` and defaulting new/relocated branches to the first 12 hours of the location, e.g., `07:00–19:00`).
- Updated 7 test files (`tests/data/economy.test.ts`, `tests/data/market.test.ts`, `tests/engine/branchMove.test.ts`, `tests/engine/multiBranch.test.ts`, `tests/engine/pricing.test.ts`, `tests/engine/sellingDay.test.ts`, `tests/engine/staff.test.ts`), `docs/03_SIMULATION_AND_FINANCE.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md` (also reconciling `AUM2-CHG-196` to `CURRENT` / `355312d`, PR #217).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (72 files, 733 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` on `ShopOverviewScreen` showing `เปิด 12/12 ชม.`).

---

## AUM2-CHG-198 — Actionable Customer Segment Details, Weighted Area Hourly Analysis, and Yesterday's Segment Sales

**Date:** 2026-12-10
**Status:** CURRENT (PR #219 merged, `9ecd37e`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (requested richer, actionable Customer Segment details and analytics; approved 3-part scope and authorized branch creation and code edits).

**Before:**
- Customer segments appeared only as a static list of names and foot-traffic share `%` (`SegmentMix` in `LocationSelectScreen` and `MarketOverview`, with `MarketOverview` also lacking segment icons). Players could not inspect any segment's peak hours, spending ceiling, price sensitivity, basket size, dine-in preference, delivery bonus, or favorite menus, nor see weighted hourly demand vs their 12-hour open schedule or yesterday's sales broken down by customer segment.

**After:**
- Added pure read-only analytics engine `src/engine/segmentAnalysis.ts` (exported via `src/engine/index.ts`):
  - `segmentProfile(segmentId, businessTypeId, entitlements?)` deriving real-engine metrics from `data/market.json` and `data/businesses/*.json`: purchase propensity % & interest level, price elasticity `E` & sensitivity, premium ceiling multiplier (`1.3×–6.0×`) & spending tier, weighted average & min–max basket size, 24-hour activity weights & peak-hour ranges, weighted dine-in intent % (shown only for dine-in businesses), `+10%` delivery family flag, and DLC-gated favorite menus (`visibleProductIdsOf`, preference > `DEFAULT_PRODUCT_PREFERENCE`).
  - `areaCustomerAnalysis(categoryId, businessTypeId, allowedHours?)` and `scheduleCoveragePct(analysis, schedule)` computing weighted hourly demand across `allowedHours`, top 3 target segments by buyer demand share, demand-weighted average spending ceiling and dine-in %, and the optimal contiguous `<= 12h` opening window.
- Added tap-to-inspect `SegmentDetailModal` (`src/ui/components/SegmentDetailModal.tsx`) and upgraded `SegmentMix` (`src/ui/components/SegmentMix.tsx`) to support tap-to-inspect rows with icons and helper hint in both `LocationSelectScreen` and `MarketOverview`.
- Added compact business-specific area customer insight card (`ภาพรวมลูกค้าสำหรับธุรกิจนี้`) on `LocationSelectScreen`, and full `วิเคราะห์ลูกค้าและช่วงเวลา` card on `MarketOverview` (top 3 target segment pills, hourly traffic bar chart highlighting current open schedule vs closed hours with coverage `%` and optimal 12-hour window, weighted spending power, and dine-in share).
- Added yesterday's per-segment sales tracking (`SegmentSalesRow` in `src/state/gameState.ts`, transient accumulator on `DayProgress.segmentSales` in `src/engine/day.ts`, finalized on `DayReport.segmentSales` and `BranchDayResult.segmentSales` sorted by revenue desc, explicitly stripped before `postLedger` and never stored on `Branch` to honor the 7,000-branch save-size rule) with a collapsible `แยกตามกลุ่มลูกค้า ▼/▲` breakdown inside the `ยอดขายเมื่อวาน` card in `MarketOverview`.
- Added unit and integration tests in `tests/engine/segmentAnalysis.test.ts` and updated `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md` (also reconciling `AUM2-CHG-197` to `CURRENT` / `a320000`, PR #218).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (73 files, 738 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` across `LocationSelectScreen`, `SegmentDetailModal`, and `MarketOverview` hourly analysis + yesterday's segment sales).

---

## AUM2-CHG-199 — Game-Wide Image & Asset Interaction Guard

**Date:** 2026-12-10
**Status:** CURRENT (PR #220 merged, `248d41f`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (reported that pressing and holding character artwork on iOS Safari popped up the native Save/Share/Cutout sheet and desktop right-click/drag allowed saving game images directly; approved implementing global CSS + event guards).

**Before:**
- `src/ui/styles/shared/base.css` did not set `-webkit-touch-callout: none`, `user-select: none`, `-webkit-user-drag: none`, or `img { pointer-events: none }`, and `src/main.tsx` did not install a `contextmenu` / `dragstart` / `selectstart` guard. Pressing and holding images on iPhone Safari opened the native Save to Photos / Copy Subject menu, and desktop right-click / drag let users save images directly.

**After:**
- Updated `src/ui/styles/shared/base.css` to disable `-webkit-touch-callout` and `user-select` globally on `html, body, #root`, disable callout/selection/dragging on `img, svg, canvas`, and set `pointer-events: none` on `img` (blocking both iOS long-press save and Live Text subject cutout while keeping all buttons and Decoration Mode wrappers interactive, and restoring `user-select: text` / `-webkit-touch-callout: default` on `input, textarea, [contenteditable='true']`).
- Added `protectGameAssets()` in `src/ui/lockPageScroll.ts` and invoked it at startup in `src/main.tsx` to block `contextmenu`, `dragstart`, and `selectstart` outside editable text fields.
- Added unit tests in `tests/ui/assetProtection.test.ts` and updated `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md` (also reconciling `AUM2-CHG-198` to `CURRENT` / `9ecd37e`, PR #219).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (74 files, 740 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright live browser verification confirming computed CSS, blocked `contextmenu`/`dragstart` on character portraits, allowed `contextmenu`/selection inside text inputs, and clean Character screen rendering.

---

## AUM2-CHG-200 — Fix Multi-Branch Yesterday Sales Scoping in Market Overview & Sync Project Status Docs

**Date:** 2026-12-10
**Status:** CURRENT (PR #221 merged, `e1c6536`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (approved fixing the multi-branch yesterday sales bug in `MarketOverview.tsx`, moving the inline Thai `"เท่า"` unit string into `src/content/marketing.ts`, and synchronizing stale status docs).

**Before:**
- In `src/ui/screens/MarketOverview.tsx`, the collapsible per-segment breakdown (`segSales`) read the active branch's `BranchDayResult`, whereas the 4-column yesterday sales table (`อุปสงค์ตลาด`, `อุปสงค์ร้าน`, `ขายได้`, `ขายไม่ทัน`) still read all-branch totals from `state.lastReport`. On multi-branch careers, the 4-column numbers did not match the per-segment list below, and a branch that was closed yesterday (or newly opened today) still displayed other branches' combined numbers.
- Line 197 of `MarketOverview.tsx` concatenated `"เท่า"` inline in JSX instead of reading from `src/content/marketing.ts`.
- `AGENTS.md` still listed 64 test files / 566 tests and latest change `AUM2-CHG-170`, `collab/antigravity-log.md` still marked `AUM2-CHG-199` as `OPEN`, and the top header of `docs/AUM2_CHANGELOG.md` still pointed to `AUM2-CHG-138`.

**After:**
- Added pure helper `branchYesterdaySales(report, branchId)` (and `BranchYesterdaySales` type) in `src/engine/segmentAnalysis.ts`, exported from `src/engine/index.ts`, which isolates the active branch's `BranchDayResult` whenever `report.branches` exists (returning `null` when that branch did not open yesterday or is newly opened) while preserving single-branch behavior.
- Updated `src/ui/screens/MarketOverview.tsx` to render both the 4-column summary table and the collapsible `แยกตามกลุ่มลูกค้า` list from `branchYesterdaySales(state.lastReport, state.branch.branchId)`, and moved `"เท่า"` into `content.marketing.overview.areaAnalysis.spendingValue` in `src/content/marketing.ts`.
- Added 3 unit/integration tests in `tests/engine/marketOverview.test.ts` covering single-branch sum consistency, multi-branch isolation, closed-branch `null`, and brand-new branch `null`.
- Synchronized `AGENTS.md` (74 files / 743 tests, latest `AUM2-CHG-200`), `collab/antigravity-log.md` (`AUM2-CHG-199` → `MERGED` `248d41f`, added `AUM2-CHG-200`), and `docs/AUM2_CHANGELOG.md` header and `AUM2-CHG-199` status (`CURRENT`, PR #220 `248d41f`).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (74 files, 743 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x`) confirming multi-branch `MarketOverview` shows only the active branch's yesterday totals matching its expanded per-segment breakdown.

---

## AUM2-CHG-201 — Synchronize Active Project Documentation and Next-Chat Handoff

**Date:** 2026-12-10
**Status:** CURRENT (PR #222 merged, `451d5ae`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (approved updating active project documentation and handoff to match `main` through `AUM2-CHG-200` without touching game code, data, or historical audit files).

**Before:**
- `AGENTS.md` §7 (`งานที่ค้างอยู่`) still carried `2026-12-07` wording stating that the 24 small items used label placeholders (they have been temporarily hidden from Decoration Mode pending angled art since `AUM2-CHG-176`) and referred to `แผนกสำนักงานใหญ่` instead of `ฝ่ายสำนักงานใหญ่` (`AUM2-CHG-181`), without listing the 14 upcoming themes or R&D menu research / DLC storefront.
- `docs/AUM2_NEXT_CHAT_HANDOFF.md` stopped at `AUM2-CHG-129` (71 changes behind `main`) and still described superseded rules (stamina, `END` lowering stamina drain, Shop Upgrade, 2048×1143 painted 2D shop scene, 24 menus / 77 ingredient options, Runtime NOT RUN).
- `AUM2-CHG-200` remained `OPEN` in `collab/antigravity-log.md` and `MERGE-GATED` in `docs/AUM2_CHANGELOG.md` after PR #221 merged at `e1c6536`.

**After:**
- Updated `AGENTS.md` §3 (`AUM2-CHG-201`) and §7 (`ณ 2026-12-10`) to reflect the real pending items (24 small items hidden pending angled art, 14 upcoming themes, table names, ฝ่ายสำนักงานใหญ่ icons, 8 missing menu pictures, R&D menu research / DLC storefront / `missingDlcsInSave` hook, and paused PR #136) while leaving all owner rules in §§1–6 untouched.
- Rewrote `docs/AUM2_NEXT_CHAT_HANDOFF.md` to summarize the real state of `main` through `AUM2-CHG-200` (8 businesses, 114 menus, 224 ingredient options, 74 test files / 743 tests, no stamina, 12h max open hours, 40 cm angled grid, 7 HQ departments, `mai` stock market Phase A+B, IndexedDB + chunked cloud save, DLC gate, asset save guard, and recent change summary).
- Reconciled `AUM2-CHG-200` to `CURRENT` / `MERGED` (`e1c6536`, PR #221) and recorded `AUM2-CHG-201` in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** Documentation-only change (zero game code, data, or UI files modified). Verified `npx tsc --noEmit` (0 errors), `npx vitest run` (74 files, 743 tests passed), and `npx vite build` (clean build); no UI screens changed so no new screenshots were required.

---

## AUM2-CHG-202 — Record Permanent Code-File Size and JS Bundle Code-Splitting Guidelines in `AGENTS.md`

**Date:** 2026-12-10
**Status:** CURRENT (PR #223 merged, `2efbc83`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (asked whether code-organization and JS bundle code-splitting rules should be recorded in project instructions, and approved adding them now).

**Before:**
- `AGENTS.md` §5 did not state how future AI agents should handle source files exceeding 1,000 lines (`day.ts`, `gameState.ts`, `AngledShopScene.tsx`, `stockMarket.ts`, `HeadOfficeScreen.tsx`, `investors.ts`, `App.tsx`) or when/how to apply Vite JS bundle code splitting.
- `AUM2-CHG-201` remained `OPEN` in `collab/antigravity-log.md` and `MERGE-GATED` in `docs/AUM2_CHANGELOG.md` after PR #222 merged at `451d5ae`.

**After:**
- Added permanent guideline in `AGENTS.md` §5 (`กฎการคุมขนาดไฟล์โค้ดและการแยกไฟล์ JavaScript ตอนสร้างเว็บ`): prohibit big-bang refactors of large files without explicit order, require incrementally splitting only the touched slice when editing 1,000+ line files so they stop growing, and defer Vite JS code splitting until pre-release/mobile packaging capped at 4–5 chunks to respect the 512-file play-link limit.
- Updated `AGENTS.md` §3 (`AUM2-CHG-202`), reconciled `AUM2-CHG-201` to `CURRENT` / `MERGED` (`451d5ae`, PR #222), and recorded `AUM2-CHG-202` in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** Documentation-only change (zero game code, data, or UI files modified). Verified `npx tsc --noEmit` (0 errors), `npx vitest run` (74 files, 743 tests passed), and `npx vite build` (clean build); no UI screens changed so no new screenshots were required.

---

## AUM2-CHG-203 — Two-Tier Reputation System (Branch + Brand Reputation, 1.0 ★ – 5.0 ★)

**Date:** 2026-12-10
**Status:** CURRENT (PR #224 merged, `f534166`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (provided full design spec `gemini-code-1796918897086.md` and approved adapting it to `AUM2-CHG-203` with stamina omitted per `AUM2-CHG-195` and `GameHeader` preserved).

**Before:**
- Shop reputation was purely temporary/additive bonuses (equipment, Influencer, Brand Investor `+5`, 14-day Brand Launch `0..+10`) starting at `0`, with no persistent Branch or Brand star rating (`1.0 ★ – 5.0 ★`), no daily service feedback, and an unreachable `brand_avg_reputation` board mission target (`>= 75`).

**After:**
- Added optional compact state fields in `src/state/gameState.ts` (`Branch.reputationScore`, `Branch.brandKey`, `GameState.brandReputations`, `DayReport.reputation` / `BranchDayResult.reputation` stripped before `postLedger` for 7,000-branch save-size hygiene) with full legacy-save defaulting to `250` (`2.5 ★`).
- Created dedicated engine module `src/engine/reputation.ts` (exported from `src/engine/index.ts`):
  - `100..500` integer star scale (`100 = 1.0 ★ -> -30%`, `250 = 2.5 ★ -> 0%`, `500 = 5.0 ★ -> +50%` via `starsToDemandReputation`), kept separate from hype/decor bonuses in `totalEffectiveReputation`.
  - `effectiveStarsScore`: 100% Branch for 1-branch brands; `70% Branch + 30% Brand` when `>= 2` open branches share `brandKey`.
  - `computeBranchDailyRepDelta`: daily gains (`>= 95%` `+4`, `>= 90%` `+2`, fair price `<= 1.15` `+1`, halved at `>= 400`, cap `+8`), severity-ordered losses (`failedUnits × 28`, `stockOutUnits × 24`, `capMiss × 14`, `noSeatUnits × 8`, `waitedCustomers / 5` cap 4, `overpriced > 1.35` `-1`, cap `-20`; `closedByStamina` omitted per `AUM2-CHG-195`), HQ Operations Lv.1–5 `-5%..-25%` penalty shield when covered and onboarded, and top 3 reason tags.
  - `updateBrandReputations`: 1:1 sync for 1-branch brands; 7-day volume-weighted convergence moving `10%` toward target (min `±1` at `|diff| >= 5`, cap `±3/day`) for multi-branch brands.
- Integrated into `src/engine/day.ts`, `src/engine/newBranch.ts` (`brandKey` inheritance + starting `250`), `src/engine/branchMove.ts` (halfway pull toward `250` on relocate, preserve brand score on close), and `src/engine/investors.ts` + `data/investors.json` (`brand_avg_reputation` updated to `>= 3.8 ★` or `+0.3 ★` with pre-CHG-203 baseline migration).
- Updated UI in `MarketOverview.tsx` (two-tier star card + yesterday delta + up to 3 reason tags + separate hype/decor bonus notebook), `DaySummaryScreen.tsx` (daily star delta row & reasons), `BranchListScreen.tsx` & `ShopOverviewScreen.tsx` (compact `★ X.X` badges keeping `GameHeader` untouched), plus `tests/engine/reputation.test.ts` (12 tests) and `docs/02_BUSINESS_MARKET_AND_WORLD.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (75 files, 755 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` across `MarketOverview`, `DaySummaryScreen`, `BranchListScreen`, and `ShopOverviewScreen`).

---

## AUM2-CHG-204 — Fix Multi-Branch DaySummaryScreen Field Leakage & Collapse Combined Detail Cards by Default

**Date:** 2026-12-10
**Status:** CURRENT (PR #225 merged, `e98f26f`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (reported that viewing a takeaway pork-skewer branch on `DaySummaryScreen` showed another branch's dine-in sales/service charge and negative takeaway revenue, approved collapsing the 4 detail cards by default in the combined multi-branch view, and authorized rebasing to `AUM2-CHG-204` after PR #224 merged).

**Before:**
- In `src/ui/screens/DaySummaryScreen.tsx`, selecting a single branch merged `{ ...report, ...picked }`. Any optional field omitted on `picked` (such as `dineInCustomers`, `dineInRevenueThb`, `serviceChargeThb`, `noSeatCustomers`, `noSeatUnits`, `addOnShortUnits`, `segmentSales`, `reputation`) and any company-wide cost field (`officeRentThb`, `ceoSalaryThb`, `hq*`, `truck*`, `warehouseRentThb`, `driverSalaryThb`) leaked from the all-branches `report` into that branch's view — causing takeaway branches (e.g., `หมูม้าลา สาขา 2` with `revenueThb = 0`) to show another branch's dine-in sales and negative takeaway revenue (`0 - 5,850 - 585 = -6,435`).
- In the multi-branch combined summary (`ดูผลของ: รวมทุกสาขา`), all 4 detail cards (`ยอดขายรายเมนู`, `นั่งกินและซื้อกลับ`, `เดลิเวอรี`, `ต้นทุนและค่าใช้จ่าย`) opened expanded by default, creating a very long scroll list across many businesses/menus.

**After:**
- Added pure helper `resolveBranchReportView(report, picked)` in `src/engine/companyReport.ts` (exported from `src/engine/index.ts` and used by `src/ui/screens/DaySummaryScreen.tsx`) so per-branch views strictly use `picked`'s own optional fields (including `reputation`) and clear company-wide HQ/logistics cost rows.
- Collapsed the 4 detail cards (`ยอดขายรายเมนู`, `นั่งกินและซื้อกลับ`, `เดลิเวอรี`, `ต้นทุนและค่าใช้จ่าย`) by default when viewing `รวมทุกสาขา` on multi-branch careers (`closed={collapseAllSummary}` with `key={`${pick}-...`}`), while keeping them expandable on tap and automatically expanded when viewing a single branch (or on single-branch careers).
- Added unit tests in `tests/ui/daySummaryBranchView.test.ts`, reconciled `AUM2-CHG-203` to `CURRENT` / `MERGED` (`f534166`, PR #224), and recorded `AUM2-CHG-204` in `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (76 files, 758 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x`) confirming both the compact collapsed `รวมทุกสาขา` summary and the clean `หมูม้าลา สาขา 2` per-branch view with zero leaked dine-in, reputation, or negative takeaway figures.

---

## AUM2-CHG-205 — Rebalance Daily Branch Reputation Thresholds and Tolerances

**Date:** 2026-12-10
**Status:** CURRENT (PR #226 merged, `b3eac64`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (requested a real-engine balance audit after playtesting showed stars dropping continuously, and approved the recommended rebalance).

**Before:**
- In `src/engine/reputation.ts` (`computeBranchDailyRepDelta`), fulfillment gains required `>= 95%` (`+4`) or `>= 90%` (`+2`), while penalties applied `failedRate × 28` and `capMissRate × 14` with zero tolerance and `-1` for `avgPriceRatio > 1.35`. Because `data/economy.json` has `BASE_FOOD_EXECUTION_ERROR_RATE = 0.05` + `BASE_SERVICE_ERROR_RATE = 0.05` (giving `~9.75%` error at skill `0` and `~4.94%` even at maxed `TRAIT_CAP = 10`) and low-tier areas generate `~5,900` daily traffic with peak rushes, even well-stocked fair-priced shops dropped steadily toward `1.0 ★` across Low/Medium tiers.

**After:**
- Rebalanced `computeBranchDailyRepDelta` in `src/engine/reputation.ts`:
  - Positive service gains: `>= 85%` (`+4`), `>= 75%` (`+2`), and `>= 65%` with `stockOutUnits === 0` (`+1`), plus fair price `avgPriceRatio <= 1.15` (`+1`), still halved at `>= 400` (`4.0 ★`) and capped at `+8`.
  - Baseline tolerances on penalties: `failedLoss = roundHalfUp(max(0, failedRate - 0.06) × 28)` (6% baseline kitchen/service error tolerance) and `capMissLoss = roundHalfUp(max(0, capMissRate - 0.15) × 10)` (15% peak-hour queue tolerance and reduced multiplier `10`).
  - Preserved `stockOutLoss = roundHalfUp(stockOutRate × 24)`, `noSeatLoss = roundHalfUp(noSeatRate × 8)`, `waitLoss = min(4, floor(waitedCustomers / 5))`, and HQ Operations Lv.1–5 `-5%..-25%` shield.
  - Raised `overpricedLoss` (`avgPriceRatio > 1.35`) from `-1` to `-3` so players cannot farm stars by price-gouging to shrink demand.
- Updated unit tests in `tests/engine/reputation.test.ts`, reconciled `AUM2-CHG-204` (`e98f26f`, PR #225), and aligned `docs/02_BUSINESS_MARKET_AND_WORLD.md`, `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (76 files, 758 tests passed), `npx vite build` (clean build), plus 13-scenario real-engine simulation across Bangkok Low/Med/High tiers, boxed meal, dine-in Isan food, stockouts, overpricing, and under-equipped Influencer rush.

---

## AUM2-CHG-206 — Move Primary Name Inputs to Top of Form Screens & Add Keyboard-Aware Internal Scroll Inset (`--kb-inset`)

**Date:** 2026-12-10
**Status:** CURRENT (PR #227 merged, `525f28e`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (shared screenshots `IMG_3771.png` / `IMG_3772.png` showing the iPhone software keyboard covering the Shop Name input while the outer page stayed locked, and approved the two-layer fix).

**Before:**
- On `ShopNameScreen.tsx`, the Shop Name (`ชื่อร้าน`) / Brand Name section appeared below the entire area/rent/deposit/takeover summary card (and when inheriting a brand, the suffix input appeared below the source branch selector and bonus box), so tapping the field on mobile caused the iOS software keyboard to completely cover the text box.
- On `CharacterCreateScreen.tsx`, the player Name input (`ชื่อ`) sat at the bottom of the card below the full-body character stage, inside the mobile keyboard's reach.
- `keepPageStill()` in `src/ui/lockPageScroll.ts` pinned `window.scrollTo(0, 0)` without adjusting internal scroll containers or adding bottom scroll room for the keyboard height, so lower inputs on multi-input screens (`SellPriceScreen`, `PhoneOrderSheet`, `StockMarketScreen`, `DaySummaryScreen`) could remain hidden under the keyboard.

**After:**
- Moved primary name inputs to the top of key form screens (above the mobile keyboard zone from the start):
  - `src/ui/screens/ShopNameScreen.tsx`: moved the Shop Name / Brand Name section above the area summary card; inside `brand-card`, moved the suffix input (`ชื่อสาขาต่อท้าย`) and live full-name preview (`ชื่อร้านที่จะใช้`) above the source-branch selector and bonus box.
  - `src/ui/screens/CharacterCreateScreen.tsx`: moved `.cc-name` (`ชื่อ`) directly beneath `.cc-gender` and above `.cc-stage`.
- Added system-wide keyboard-aware internal scrolling without moving the outer page or fixed header:
  - Defined `--kb-inset: 0px;` in `:root` (`src/ui/styles/shared/base.css`) and added `+ var(--kb-inset)` to the bottom padding of internal scroll containers across `base.css`, `cards.css`, `form.css`, `full-screen.css`, and `menu.css`.
  - Exported pure helper `computeKeyboardInsetPx(layoutHeight, viewportHeight, viewportOffsetTop = 0)` (`>= 120 px` threshold so browser address-bar shifts are ignored) and upgraded `keepPageStill()` in `src/ui/lockPageScroll.ts` to keep `window.scrollTo(0, 0)` pinned while setting `--kb-inset` and scrolling only the focused input's inner vertical scroll container when covered by the keyboard (clamped so the input never scrolls past the top of its container), resetting `--kb-inset` to `0px` on `focusout`.
- Added unit tests in `tests/ui/keyboardInset.test.ts`, reconciled `AUM2-CHG-205` to `CURRENT` / `MERGED` (`b3eac64`, PR #226), and updated `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (77 files, 761 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x`) confirming `CharacterCreateScreen` (`ชื่อ` at `y = 211–253 px`), first-shop `ShopNameScreen` (`ชื่อร้าน` at `y = 184–237 px`, clear above a 336 px keyboard overlay), and brand-inheritance `ShopNameScreen`.

---

## AUM2-CHG-207 — Adjust Base Preparation Waste (10%), Off-Standard Error Rates (2.5% + 2.5%), and Thai Wording ("หลุดมาตรฐานขายไม่ได้")

**Date:** 2026-12-10
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (decided to set `preparationWaste` to `10%`, reduce combined `foodExecutionError` + `serviceError` to `<= 5%`, rename the displayed copy to `"หลุดมาตรฐานขายไม่ได้"`, and approved full scope including aligning the reputation `failedRate` tolerance to `3%`).

**Before:**
- `data/economy.json` set `preparationWaste = 0.05` (5%), `foodExecutionError = 0.05` (5%), and `serviceError = 0.05` (5%), producing `~9.75%` unsellable dishes at start (`~4.94%` even at max skill `10`), which displayed as `"ทำพลาดหรือเสิร์ฟผิด X ชุด"` (e.g., 42 sets in a busy day) in `src/content/day.ts` and `"ทำอาหารเสียหรือเสิร์ฟผิด"` in `src/content/marketing.ts`.
- `computeBranchDailyRepDelta` in `src/engine/reputation.ts` used a `6%` baseline tolerance on `failedRate`.

**After:**
- Updated `data/economy.json`: `preparationWaste = 0.1` (`10%`), `foodExecutionError = 0.025` (`2.5%`), `serviceError = 0.025` (`2.5%`, combined `4.94% <= 5%` at start and `2.48%` at max skill `10`).
- Updated Thai copy in `src/content/day.ts` (`"หลุดมาตรฐานขายไม่ได้ X ชุด"`) and `src/content/marketing.ts` (`"อาหารหลุดมาตรฐานขายไม่ได้"`).
- Aligned `failedRate` tolerance in `src/engine/reputation.ts` from `0.06` to `0.03` (`3%`).
- Updated affected unit tests (`tests/engine/upgrade.test.ts`, `tests/engine/storage.test.ts`, `tests/engine/firstSliceLoop.test.ts`, `tests/engine/reputation.test.ts`, `tests/engine/failedDishes.test.ts`, `tests/engine/branchPolicy.test.ts`, `tests/data/market.test.ts`) and active specifications (`docs/01_CHARACTER_AND_TRAITS.md`, `docs/02_BUSINESS_MARKET_AND_WORLD.md`, `docs/06_BALANCE_CONFIG_V1.md`, `docs/AUM2_CHANGELOG.md`, `AGENTS.md`, `collab/antigravity-log.md`), and reconciled `AUM2-CHG-206` to `CURRENT` / `MERGED` (`525f28e`, PR #227).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (78 files, 769 tests passed), `npx vite build` (clean build).

---

## AUM2-CHG-208 — Voluntary Bank Debt Prepayment (`โปะหนี้`)

**Date:** 2026-12-10
**Status:** CURRENT (PR #229 merged, `1af9ee8`)
**Authority:** Aum in the Antigravity thread on 2026-12-10 (requested a debt prepayment system and approved all 4 rules: all 4 bank debt types eligible, immediate deduction with past-due cleared first, 0% prepayment fee with `DragSlider` + confirm dialog, and unchanged daily payment with shorter payoff & lower daily interest).

**Before:**
- Players could only wait for automatic end-of-day deduction to pay down bank debts (`loanPrincipalThb` guarantee debt, bank credit, emergency money, and company restructured debt). Only `repayOwnerLoan` (personal loan from company) existed in `FinanceScreen`; `docs/03_SIMULATION_AND_FINANCE.md` §E item 2 remained unresolved.

**After:**
- Created dedicated pure engine module `src/engine/debtPrepay.ts` (exported via `src/engine/index.ts`):
  - `prepayableDebts(state, scope)`: lists active bank debts sorted by highest annual interest rate first (e.g. 24% emergency money → bank credits → 15% guarantee/restructure), strictly separating company cash (`state.cashThb`) from personal cash (`state.company.ownerCashThb`) after company registration.
  - `prepayAmountSteps(cashAvailable, totalOwed)`: generates clean `DragSlider` steps always ending on exact full payoff or max affordable cash.
  - `checkPrepayDebt`, `previewPrepayDebt`, and `prepayDebt`: enforces pre-open timing (`!state.today || state.today.shopClosed`), deducts immediately with `0%` fee, clears past-due items first (`pastDueInterest` → `lateFee` → `pastDuePrincipal` → remaining principal) and resets `overdueDays = 0` when all past-due in that scope is cleared, immediately returns credit points on bank credits via `releaseCreditPoints`, closes contracts cleanly on full payoff (unlocking emergency money immediately), keeps daily scheduled payment unchanged while reducing daily interest immediately, and logs `debt_prepaid` to `state.ledger` (zero new `GameState` fields).
  - `debtPrepaidToday(state)` hooked into `src/engine/day.ts` so Daily Closing separates voluntary prepayments from `cashOutThb` and includes them in `debtPaidThb` / `owner.debtPaidThb`, preserving exact cash flow reconciliation.
- Added `src/ui/components/PrepayDebtCard.tsx` (debt selector cards, `DragSlider`, one-tap `โปะปิดยอดทั้งหมด` button, live preview of remaining balance / daily interest saved / past-due cleared / credit points returned, and game-native confirmation modal), mounted in both main and personal tabs of `src/ui/screens/FinanceScreen.tsx`, with Thai strings in `src/content/finance.ts` and styles in `src/ui/styles/screens/finance.css`.
- Added 8 comprehensive tests in `tests/engine/debtPrepay.test.ts`, updated `docs/03_SIMULATION_AND_FINANCE.md`, reconciled `AUM2-CHG-206` (`525f28e`, PR #227), and updated `docs/AUM2_CHANGELOG.md` and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (78 files, 769 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x`) across pre-company multi-debt view, confirmation modal, post-payoff state, and post-company personal guarantee debt tab.

---

## AUM2-CHG-209 — Multi-Brand (`Sub-Brand`), National Rival Chains (77 Provinces / ~7,000 Slots), M&A & Managed Units

**Date:** 2026-12-10  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum in the Antigravity thread on 2026-12-10 (reviewed codebase audit, approved adjusted plan keeping existing Stage 3A `mai` rules intact, approved scope for `AUM2-CHG-209`, reviewed 6 iPhone 15 simulated screenshots, and authorized commit & PR creation).

**Before:**
- Companies had only implicit branch-level `brandKey` values from `AUM2-CHG-203` with no multi-brand portfolio registry, no national rival restaurant chains across the 77-province Thailand map, only numeric area competitor counts (`competitorCount`), no corporate M&A acquisition or share-weighted deal voting, and no lightweight `Managed Units` tier for acquired chains.

**After:**
- **Config & State (`data/rivals.json`, `src/config/rivals.ts`, `src/state/rivalsMa.ts`, `src/state/gameState.ts`):**
  - Defined 4 rival tiers (`provincial`: 5–30 branches / 15–20 chains, `regional`: 30–150 / 6–8, `national`: 150–600 / 3–4, `giant`: 600–2,200 / 1–2; 25–35 total chains), health multipliers (`distressed 0.70–0.90×`, `stable 1.10–1.40×`, `strong 1.50–2.00×`), `NEG` discount (`2%/pt`, max `20%`), rebrand cost (`50,000 THB/branch`), 30-day `70%` integration, `1:3` HQ quota (`MANAGED_UNITS_PER_HQ_QUOTA = 3`), `-5 trust` dissent penalty, and Thai name pools across all 8 business types.
  - Added optional `Company.subBrands`, `Company.managedUnits`, `GameState.rivals`, and `DayReport.managedUnits` (omitted when unused to preserve 7,000-branch save hygiene).
- **Engine (`src/engine/rivals.ts`, `src/engine/ma.ts`, `src/engine/company.ts`, `src/engine/day.ts`, `src/engine/index.ts`):**
  - Deterministic rival chain generation across 77 provinces strictly bounded by real province Market Area slots (`floor(population / 10_000)`), monthly evolution at month-end (`strong` expansion, `stable` drift, `distressed` shrinkage & `defunct` closure), local competitor pressure (`+1`/`+2` for dense stronger same-business rivals; `-1` relief after acquisition), and M&A quotes.
  - Share-weighted Board voting (`> 50%` of `player` + `boardMembers` shares; 100% owner auto-approves; `-5 trust` applied to dissenting board members on override) with archetype logic (`growth`/`vc`, `brand`, `conservative`/`dividend`, `supply_chain`/`digital`/`people`).
  - Acquisition execution (`keep_sub_brand` vs same-business `rebrand_merge`), daily `Managed Units` settlement (revenue × star multiplier × weather/event factor × margin × integration × HQ coverage) credited to company cash/profit/monthly/quarterly stats and included in net assets/valuation, `rationalizeManagedUnits`, and `companyBranchFootprint` excluding `Managed Units` from IPO branch-count thresholds (`mai >= 30`, `SET >= 100`).
- **UI & Copy (`src/content/rivalsMa.ts`, `src/ui/screens/RivalsMaScreen.tsx`, `src/ui/styles/screens/rivals-ma.css`, `src/ui/screens/HeadOfficeScreen.tsx`, `src/ui/screens/DaySummaryScreen.tsx`, `src/ui/App.tsx`):**
  - Added Head Office entry button to the new 2-tab `RivalsMaScreen` (Tab 1 overview: `แบรนด์ในเครือ` with HQ `1:3` quota bar, IPO branch progress, sub-brand cards, 30-day integration status, collapsible province list & `ปิดลดสาขา` modal; Tab 2: `คู่แข่งและซื้อกิจการ` with tier/health/business filters, quote cards, and deal confirmation modal with live share-weighted Board vote preview and `-5` trust warning) plus compact `Managed Units` summary card in `DaySummaryScreen`.
- **Tests & Docs:** Added 10 unit/integration tests in `tests/engine/rivalsMa.test.ts` and 1 save-size test in `tests/state/save.test.ts` (materialized 77-province rivals stay `< 40 KB` UTF-8); reconciled `AUM2-CHG-207` (`15c2578`, PR #228) to `CURRENT` / `MERGED` and updated `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (79 files, 780 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` with Dynamic Island & Home Bar) across `HeadOfficeScreen`, `RivalsMaScreen` (both tabs, expanded province breakdown, and M&A deal/board-vote modal), and `DaySummaryScreen`.

---

## AUM2-CHG-210 — Stage 3B `SET` Main-Board Uplift (`mai` → `SET`), Company-Funded Share Buyback & 100% Exit Victory

**Date:** 2026-12-10  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum in the Antigravity thread on 2026-12-10 (reviewed codebase audit, approved keeping all existing Stage 3A `mai` rules untouched, authorized `AUM2-CHG-210` implementation scope, reviewed 7 iPhone 15 simulated screenshots, and authorized commit & PR creation).

**Before:**
- Companies could list only on Stage 3A `mai` (`AUM2-CHG-191` / `CHG-193`) with no path to uplift to the `SET` main board, could buy back shares only from the owner's personal pocket (no company-cash share buyback retiring public float shares), and had no 100% Company Sale (`Exit Victory`) or Hall of Fame ending.

**After:**
- **Config & State (`data/stock_market.json`, `src/config/stockMarket.ts`, `src/state/exitVictory.ts`, `src/state/gameState.ts`, `src/state/index.ts`):**
  - Added additive `setUplift` rules (`minDaysOnMai: 90`, `minOwnedBranches: 100`, `minOwnedRegions: 5`, `minCapitalThb: 300M`, `minNetAssetsThb: 500M`, `minAnnualProfitThb: 100M`, `minValuationThb: 1B`, `maxPublicFloatPct: 50`, `secondaryFeeRatePct: 2.0`, `bankLoanDiscountPct: 2.0`, `peBase: 12`, `peMin: 10`, `peMax: 18`) and `exitVictory` rules (`multiples`: private `2.0–2.5×`, mai `2.5–3.0×`, set `3.0–3.5×`; `negBonusPerPointPct: 5`, `dissentTrustPenalty: 5`) without changing any existing `mai` rule.
  - Added optional `StockMarketState.board?: 'mai' | 'set'`, `StockMarketState.setListedDay?: number`, `GameState.exitVictory?: ExitVictoryRecord`, and Hall of Fame storage helpers (`aum2.hall_of_fame`) with zero per-branch save bloat and no Thai strings stored in save data.
- **Engine (`src/engine/setAndExit.ts`, `src/engine/stockMarket.ts`, `src/engine/index.ts`):**
  - Preserved all Stage 3A `mai` rules intact while hooking `publicLoanRateDiscountPct` (`−2.0%` on `SET`, `0%` under `C` warning) and `fairMarketValuationThb` (`10–18x` P/E on `SET`).
  - Implemented 7-criterion `checkSetEligibility` (using `companyBranchFootprint` so `Managed Units` never count toward the 100 owned-branch threshold), share-weighted `evaluateCorporateBoardVote` (`> 50%` of `player` + `boardMembers` shares, `−5 trust` applied to dissenting directors on override), `executeSetUplift` (uplift-only or Secondary Offering capped at `50%` public float with `2%` fee), `executeCompanyBuyback` (company-funded share retirement respecting `>= 15%` Free Float floor and blocked under `C` warning), and `exitSaleQuote` / `executeExitSale` (tier multiple positioned by average brand stars & profit growth, `NEG +5%/pt`, company debt settled before founder-share net payout).
- **UI & Copy (`src/content/setExit.ts`, `src/content/company.ts`, `src/content/th.ts`, `src/ui/styles/screens/set-exit.css`, `src/ui/components/SetUpliftCard.tsx`, `src/ui/components/CompanyBuybackCard.tsx`, `src/ui/components/ExitSaleCard.tsx`, `src/ui/screens/ExitVictoryScreen.tsx`, `src/ui/screens/StockMarketScreen.tsx`, `src/ui/App.tsx`):**
  - Preserved the 4-tab structure of `StockMarketScreen`, switched `GameHeader` title to `ตลาดหุ้น SET` and added golden `กระดานใหญ่ SET` badge & `−2.0%` perk banner once uplifted, mounted `SetUpliftCard` and `ExitSaleCard` in Tab 1 (`ภาพรวม`), `CompanyBuybackCard` (`DragSlider`, `step = 0.01`) in Tab 2 (`ซื้อขายหุ้น`), and `ExitSaleCard` on Pre-IPO (`บจก.`).
  - Added celebratory `ExitVictoryScreen` with Hall of Fame persistence (`บันทึกหอเกียรติยศและจบเกม`) and lossless pre-sale snapshot restoration (`ย้อนกลับก่อนขายเพื่อเล่นต่อ`).
- **Tests & Docs:** Added 6 comprehensive tests in `tests/engine/setAndExit.test.ts`; reconciled `AUM2-CHG-209` (`6163ef8`, PR #230) to `CURRENT` / `MERGED` and updated `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (80 files, 786 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` with Dynamic Island & Home Bar) across all 7 states (`mai` SET checklist, Secondary Offering `DragSlider`, `CompanyBuybackCard`, `SET` listed hero & header, 100% Exit modal with Board vote, `ExitVictoryScreen` + verified revert flow, and Pre-IPO Private Company Exit card).

---

## AUM2-CHG-211 — Lock iOS Home Screen / Safari Pinch & Gesture Zoom

**Date:** 2026-12-10  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum in the Antigravity thread on 2026-12-10 (reported iOS "Add to Home Screen" pinch-zoom/shrink bug with 2 iPhone screenshots, approved `AUM2-CHG-211` scope, reviewed iPhone 15 verification screenshot, and authorized commit & PR creation).

**Before:**
- `index.html` set only `width=device-width, initial-scale=1, viewport-fit=cover` with no `minimum-scale=1, maximum-scale=1, user-scalable=no` and no iOS Home Screen standalone meta tags (`apple-mobile-web-app-capable` / `black-translucent`).
- `src/ui/lockPageScroll.ts` returned early on `event.touches.length > 1` and had no Safari `gesturestart` / `gesturechange` / `gestureend` handlers, allowing iOS Safari / Add to Home Screen to zoom into characters or shrink the entire app frame into the top-left corner.

**After:**
- **`index.html`:** Locked viewport to `width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover` and added `apple-mobile-web-app-capable="yes"`, `mobile-web-app-capable="yes"`, `apple-mobile-web-app-status-bar-style="black-translucent"`, `apple-mobile-web-app-title`, and dark `theme-color="#100a07"`.
- **`src/ui/lockPageScroll.ts` & `src/main.tsx`:** Added `lockPageZoom()` blocking Safari `gesturestart` / `gesturechange` / `gestureend`, multi-touch pinch (`touchstart` / `touchmove` with `touches.length > 1`), and `ctrl+wheel` zoom across the game while preserving Decoration Mode's in-canvas PointerEvent pinch zoom (`.angled-shop--edit .angled-shop__viewport`).
- **`src/ui/styles/shared/base.css` & `src/ui/styles/screens/character-create.css`:** Hardened `html, body, #root` (`width: 100%; max-width: 100%; height: 100%; touch-action: manipulation;`) and restricted compositor pan axes (`touch-action: pan-y` on `.scroll-frame` and `touch-action: pan-x` on `.cc-track`).
- **Tests & Docs:** Added 3 tests in `tests/ui/zoomLock.test.ts`; reconciled `AUM2-CHG-210` (`aeee7b5`, PR #231) to `CURRENT` / `MERGED` and updated `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (81 files, 789 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright verification (`393×852 @2x`, `scale = 1`, `frameWidth = 393`, `frameHeight = 852`, `.cc-track touch-action = pan-x`).

---

## AUM2-CHG-212 — Monthly, Quarterly & Yearly Financial Performance Reports from Day 1

**Date:** 2026-12-10  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum in the Antigravity thread on 2026-12-10 (requested monthly/quarterly/yearly summaries usable even before incorporating a company, approved the recommended design and `AUM2-CHG-212` implementation scope, reviewed 6 iPhone 15 simulated screenshots, and authorized commit & PR creation).

**Before:**
- Daily ledger entries older than 14 days (`LEDGER_KEEP_DAYS = 14`) were folded into all-time totals only (`ledgerArchive.salesThb` / `netProfitThb`) with no monthly, quarterly, or yearly breakdowns before company incorporation.
- `CompanyReportScreen` was accessible only after incorporating a company and displayed only the latest closing day and current month-to-date totals without historical periods, quarterly reports, or yearly reports.

**After:**
- **State & Engine (`src/state/periodReports.ts`, `src/state/gameState.ts`, `src/state/index.ts`, `src/engine/periodReports.ts`, `src/engine/day.ts`, `src/engine/index.ts`):**
  - Added career-level `GameState.periodReports` (omitted until the first closing day; zero per-branch save bloat; numeric period keys only with no Thai strings in saves) holding in-progress buckets and strictly bounded rolling windows (`PERIOD_MONTH_KEEP = 24`, `PERIOD_QUARTER_KEEP = 12`, `PERIOD_YEAR_KEEP = 20`; total serialized JSON stays `< 20 KB` even over 25 full calendar years).
  - Wired `recordPeriodDay(state, report)` into `finishDay` to accumulate storefront/delivery/Managed Units revenue, COGS, waste, operating expenses (net of COGS & waste so nothing is double-counted), finance costs, debt cash paid, net profit, ending cash, and branch counts seamlessly across pre- and post-company play, sealing months, quarters, and years on their exact calendar boundary days.
- **UI & Copy (`src/content/periodReports.ts`, `src/content/th.ts`, `src/ui/styles/screens/period-report.css`, `src/ui/styles/index.css`, `src/ui/screens/PeriodReportScreen.tsx`, `src/ui/screens/FinanceScreen.tsx`, `src/ui/screens/CompanyReportScreen.tsx`, `src/ui/screens/DaySummaryScreen.tsx`, `src/ui/App.tsx`):**
  - Built 3-tab `PeriodReportScreen` (`รายเดือน` | `รายไตรมาส` | `รายปี`) with period navigator (`‹ / ›`), status pill (`กำลังดำเนินอยู่` / `ปิดงวดแล้ว`), KPI overview cards with `%` comparison vs prior period, interactive comparison bar chart (6 months / 4 quarters / 5 years — tapping any bar selects that period), and full revenue/cost/debt/cash/branch breakdown.
  - Added entry cards/buttons in `FinanceScreen` (available from Day 1) and `CompanyReportScreen`, plus a gold month-end / quarter-end / year-end closing card on `DaySummaryScreen` with a deep-link button (`ดูรายงานงวดนี้ทั้งหมด`) and return navigation back to the origin screen.
- **Tests & Docs:** Added 4 unit & save-size tests in `tests/engine/periodReports.test.ts`; reconciled `AUM2-CHG-211` (`ee8edae`, PR #232) to `CURRENT` / `MERGED` and updated `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (82 files, 793 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` with Dynamic Island & Home Bar) across pre-company `FinanceScreen`, `PeriodReportScreen` (Monthly, Breakdown, Quarterly, Yearly), and Year-End `DaySummaryScreen` + live deep-link check.

---

## AUM2-CHG-213 — Player-Selectable Add-Ons & Active Toppings in Phone Orders and 50%–70% Sticky Rice Order Rate

**Date:** 2026-12-11  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum in the Antigravity thread on 2026-12-11 (reported missing add-on/topping ordering in Phone Orders, confirmed players should freely choose quantities for both toppings and sticky rice, requested sticky rice be ordered on only 50%–70% of orders instead of 100%, approved the `AUM2-CHG-213` scope, reviewed iPhone 15 verification screenshots, and authorized commit & PR creation).

**Before:**
- `PhoneOrderSheet` / `quotePhoneOrder` (`src/engine/phoneOrder.ts`) did not list active toppings (`smoothie` / `dessert_cafe`), so players could not buy toppings by phone at all.
- On Isan/Northern shops, `quotePhoneOrder` silently auto-added 1 portion (`75 g`) of sticky rice per food dish with no input for the player to control sticky rice quantity.
- `src/engine/day.ts` treated 100% of orders on Isan/Northern shops as demanding sticky rice, and HQ auto-purchasing (`src/engine/logistics.ts`) estimated sticky rice at 100% of menu demand.

**After:**
- **Phone Order Engine & State (`src/state/gameState.ts`, `src/state/index.ts`, `src/engine/phoneOrder.ts`):**
  - Added `PhoneAddOnPlan = Record<string, number>` and optional `ScheduledPhoneOrder.addOns?: PhoneAddOnPlan` (omitted from both `scheduledPhoneOrder` and `phone_order` ledger entries when empty to preserve 7,000-branch save-size hygiene).
  - Added `phoneOrderAddOns(state)` returning the shop's order add-on (e.g., sticky rice at `75 g/unit` using the branch's selected star grade) and enabled, equipment-ready toppings (`30 g/unit`, excluding toppings whose required equipment is not installed, e.g., cream cheese without `foam_mixer`).
  - Removed automatic 1:1 sticky rice addition from main menus in `quotePhoneOrder`, added explicit `addOns` support (including add-on-only phone orders with 0 main menus, and morning scheduled repeats via `savePhoneOrderSchedule` / `runScheduledPhoneOrders`), and attached `labelTh` to portions for clean review-stage labels.
- **Phone Order UI & Copy (`src/content/phoneOrder.ts`, `src/ui/components/PhoneOrderSheet.tsx`, `src/ui/styles/screens/phone-order.css`):**
  - Added the `"ของเสริมและท็อปปิ้ง"` section in `PhoneOrderSheet` (`plan` tab) with `GameImage` thumbnails, per-unit gram subtitles, and free numeric inputs (`0..999`), restoring prior `addOns` from `scheduledPhoneOrder` or `lastPhoneOrder` and displaying clean add-on names in the `review` breakdown.
- **Sticky Rice 50%–70% Order Rate (`data/order_add_ons.json`, `src/config/businesses.ts`, `src/engine/day.ts`, `src/engine/logistics.ts`):**
  - Added `orderChancePctBySegment` (`70%` families/homemaker/blue-collar, `60%` white-collar/university/food-enthusiast/senior, `50%` school-student/health-conscious/tourist; `defaultOrderChancePct: 60`) and `orderAddOnChancePct(addOn, segment)`.
  - Gated sticky rice demand per order in `src/engine/day.ts` via deterministic seeded RNG (`mixSeed(state.gameSeed, state.day, hour, orderIndex, 0xadd0)`), and scaled HQ auto-purchasing sticky rice stock estimate in `src/engine/logistics.ts` by `(addOn.defaultOrderChancePct ?? 100) / 100` (`60%`).
- **Tests & Docs:** Updated `tests/engine/dineIn.test.ts` (including segment chance bounds test), added 2 new test suites in `tests/engine/phoneOrder.test.ts`, updated `docs/02_BUSINESS_MARKET_AND_WORLD.md`, reconciled `AUM2-CHG-212` (`c55e67f`, PR #233) to `CURRENT` / `MERGED`, and updated `AGENTS.md`, `docs/AUM2_CHANGELOG.md`, and `collab/antigravity-log.md`.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (82 files, 796 tests passed), `npx vite build` (clean build), and iPhone 15 Playwright screenshot verification (`393×852 @2x` with Dynamic Island & Home Bar) across Smoothie Phone Order (`ตั้งยอดขาย` & `ตรวจของ` expanded topping) and Isan Food Phone Order (`ตั้งยอดขาย` with sticky rice add-on).

## AUM2-CHG-214 — Store Standard Score (QC) and One Head Office Quota for Every Kind of Branch

**Date:** 2026-12-12  
**Status:** CURRENT (PR #235 merged 2026-12-12, `329c4e6`)  
**Authority:** Aum in the Claude project thread on 2026-12-12: asked Claude to design holding company, Thai franchise and QC (not in items 1–4 of the plan), approved proposal v1 "ตามที่เสนอ" (20:32 BKK, including Managed Units using QC instead of the old profit cut), approved building PR 1 (20:38 BKK), reviewed iPhone 15 screenshots and authorized commit & PR (20:53 BKK). Proposal file: `/mnt/project-files/aum2-global/holding-franchise-qc-proposal-v1.md` (project files, outside the repo).

**Before:**
- Managed Units (`AUM2-CHG-209`) scaled daily net profit by `0.5 + 0.5 × hqCoverageRatio` and dropped the brand's stars by 1–3 points every day the head office was short (`ma.understaffedRepDropMin/Max` in `data/rivals.json`).
- The 1:3 Managed Units quota lived in `data/rivals.json` (`ma.managedUnitsPerHqQuota`); there was no store standard score anywhere in the game.

**After:**
- **Config:** new `data/qc.json` + `src/config/qc.ts` (start scores: Managed Units 80, Thai franchise 90, overseas 90; +1/day when covered; −3 × missing share; strict-country ×1.5; brand drag 4/day below 50 and 2/day below 70; own branches 7 days × 2; display green from 80, red below 70; quota ratios own 1:1, Managed Units 1:3, Thai franchise 1:5, overseas own company 1:3, joint venture 1:5, master franchise 1:8). `MANAGED_UNITS_PER_HQ_QUOTA` now reads `data/qc.json`; `managedUnitsPerHqQuota` and `understaffedRepDrop*` removed from `data/rivals.json`.
- **Engine (`src/engine/qc.ts`):** `globalHqQuotaStatus` (one quota for the whole company; `managedUnitsHqStatus` in `ma.ts` now wraps it), `managedGroupQc` / `nextQc` / `dailyQcDelta`, `stepManagedUnitsQc` (daily QC move + weighted brand drag), `recordOwnBranchQcDay` / `ownBranchesQc` (own branches: 100 − 2 × cooked-or-served-wrong % over the last 7 open days per brand, kept in `GameState.ownQcDays`, brands with no own branch dropped), `brandQc` (branch-weighted own + Managed Units), `qcTone`.
- **Managed Units (`src/engine/ma.ts`):** new groups start at `qcScore: 80`; `settleManagedUnitsDay` runs the QC step first, then revenue × QC/100; the 70% integration factor stays; `ManagedUnitsDaySummary.avgQcScore` added.
- **Daily closing (`src/engine/day.ts`):** branch rows built once and reused; `recordOwnBranchQcDay` after the ledger entry.
- **UI:** `RivalsMaScreen` brand cards show "มาตรฐานร้านของสาขาที่เปิดเอง" / "มาตรฐานร้านของสาขาบริหารรวม" and each province row "มาตรฐานร้าน N" (green ≥ 80, red < 70); the estimated daily profit uses QC; the short-staff warning explains the daily QC fall. `DaySummaryScreen` Managed Units card adds "มาตรฐานร้านเฉลี่ย".
- **Save size:** one optional number per Managed Unit group and at most 7 pairs per brand; nothing added per branch.

**Balance note:** a fresh acquisition now sells about 80% of its old revenue on day 1 and recovers to 100% in about 20 days when the head office covers the quota.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (83 files, 806 tests passed; `tests/engine/qc.test.ts` added, the CHG-209 understaffed test updated to the approved gradual QC rule), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`, Dynamic Island + Home Bar) of the brands tab, an expanded province list and the Daily Summary Managed Units card.

## AUM2-CHG-215 — Thai Franchise

**Date:** 2026-12-12  
**Status:** CURRENT (PR #236 merged 2026-12-12 21:33 BKK, `188d2bd`)  
**Authority:** Aum in the Claude project thread on 2026-12-12: approved proposal v1 part 2 "ตามที่เสนอ" (20:32 BKK) and said "เริ่มเลย" to the restated PR 2 scope (Thai franchise only; no certifications, holding company or overseas work). Chose the 70% own-branch sales rule on a decision card (21:23 BKK), reviewed iPhone 15 screenshots and authorized commit & PR (21:32 BKK). Proposal file: `/mnt/project-files/aum2-global/holding-franchise-qc-proposal-v1.md` (project files, outside the repo).

**Before:** no franchise system. The head office quota (`AUM2-CHG-214`) already stored the Thai franchise ratio 1:5 and QC start 90 for later work.

**After:**
- **Config:** `data/franchise.json` + `src/config/franchise.ts` (unlock: brand reputation ≥ 350 = 3.5 stars, ≥ 10 own branches of the brand, operations effective level ≥ 2; entry fee 150,000 THB per new branch; royalty 5% of franchise sales; 1–5 new branches per month; player cap 0–5, default 5; growth weights stars 60% from 3.5 to 5.0 stars and QC 40% from 70 to 100; sales: franchise branch = 70% of the brand's own-branch average daily sales over the last 14 open days, fallback 5,000 THB before any own sales — Aum chose 70% on a decision card 2026-12-12 21:23 BKK after asking that franchise sales follow the real own branches without inflating income).
- **State:** `Company.franchise?: { programs, groups }` (`src/state/franchise.ts`): one program per brand (opened day, monthly cap) and brand × province groups (branch count, first opened day, QC). `DayReport.franchise?` summary (kept out of the `daily_closing` ledger row). Nothing per branch.
- **Engine (`src/engine/franchise.ts`):** `franchiseEligibility`, `openFranchiseProgram`, `setFranchiseMonthlyCap`, `cancelFranchiseGroup` (no payment, ledger `franchise_cancelled`), `franchiseMonthlyDemand` = 1 + floor(4 × score), `franchiseNextMonthBranches` (0 while a rule is missing or cap is 0), `recordOwnBranchSalesDay` / `ownBranchAvgDailySalesThb` / `franchiseBaseSalesThb` (own sales per brand in `GameState.ownSalesDays`, ≤ 14 rows), `settleFranchiseDay` (QC step, royalty into company cash, month-end new branches into existing or new province groups — new branches join at QC 90 by branch-weighted average — entry fees, ledger `franchise_income`).
- **QC (`src/engine/qc.ts`):** `globalHqQuotaStatus` counts franchise branches ÷ 5 (rounded up); `stepFranchiseQc` uses the Managed Units rule (+1/day covered, −3 × missing share, brand stars −2/day below 70 and −4/day below 50, weighted by the brand's own + managed + franchise branches); `brandQc` includes franchise groups.
- **Daily closing (`src/engine/day.ts`):** royalty + entry fees count as company revenue and profit (no cost), added to cash in, the month stats and company net profit next to Managed Units.
- **UI:** each brand card on "แบรนด์ในเครือ" gets a "แฟรนไชส์ในไทย" block: before opening, the three rules with ผ่าน / ยังไม่ผ่าน and a green "เปิดรับแฟรนไชส์" button; after opening, a 0–5 monthly cap selector ("หยุดรับ" … "5 สาขา"), franchise branch count, expected new branches and entry fees this month end, franchise QC, sales per franchise branch per day, estimated royalty per day, and a ▼/▲ province list with a red "ยกเลิกสัญญา" button and a game confirm dialog. The overview card shows a franchise branch box and the quota row adds the franchise part. `DaySummaryScreen` adds a "แฟรนไชส์ในไทย" card (branches, sales, 5% royalty, new branches with entry fees, average QC).
- **Not in this change:** franchise branches do not take customers from own branches and do not count toward mai/SET branch rules; no certifications, holding company or overseas markets.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (84 files, 817 tests passed; `tests/engine/franchise.test.ts` added), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`, Dynamic Island + Home Bar) of the overview card, the franchise block, the province list, a brand that has not met the rules, the cancel dialog and the Daily Summary franchise card.

## AUM2-CHG-216 — Food and Business Certifications

**Date:** 2026-12-12  
**Status:** CURRENT (PR #237 merged 2026-12-12 22:18 BKK, `0822536`)  
**Authority:** Aum in the Claude project thread on 2026-12-12: kept certifications from the item 5 spec (Gemini fees and audit days), asked for real pass criteria instead of waiting only, asked to lower the ESG waste weight and add eco packaging (paper/eco cups, boxes and bags), chose "criteria + 10% fail chance; a fail pays again and waits 15 days" and said "โอเค เริ่มเลย" to the consolidated scope (21:56 BKK). Not in scope: overseas markets, audit incidents, GMP slower star drop.

**Before:** no certifications. Brands could not lock pork menus; preparation waste, stored QC, fair share price and exit quality had no certification inputs.

**After:**
- **Config:** `data/certifications.json` + `src/config/certifications.ts` (fees, audit days, renewals, unlock levels, pass criteria, effects; validity 360 days, renew window 30, retry audit 15 days, fail chance 10% when criteria are met, probation after 30 days off, suspension after 60).
- **State:** `Company.certifications?: CertificationRecord[]` (one per company certificate, one per brand for halal; status auditing / active / probation / suspended / failed; the running audit tally is a few numbers). `DayReport.certNotices?` for the Daily Summary. Nothing per branch.
- **Engine (`src/engine/certifications.ts`, `src/engine/halal.ts`):** `certApplyBlocks`, `applyCertification` (fee from company cash, ledger `certification_audit_fee`), `renewCertification`, `cancelCertification` (halal), `closeBrandPorkMenus` (closes pork menus in every own branch of the brand through branch policy), `certDayMetrics` and `stepCertificationsDay` (daily tally while auditing, result on the last audit day with failing criteria listed, seeded 10% chance, expiry, probation/suspension counters that reset on recovery). Pork = a recipe slot whose parent ingredient is pork; pork skewer brands cannot apply.
- **Effects:** halal +5% daily traffic for branches of the brand in the South region or in community/tourism Market Areas and pork menus cannot open (`openMenu`, branch policy refusal `halal_pork`); GMP × 0.7 on `preparationWasteRate`; ISO +1 daily QC gain and loss × 0.75 for managed and franchise groups (`qc.ts`); ESG +5 trust for brand and VC investors on pass and renewal, `fairSharePriceThb` × 1.05, exit quality score +0.05. Only active or probation certificates give effects.
- **UI:** head office button "มาตรฐานและใบรับรอง" opens `CertificationsScreen`: a halal card with one row per brand (stars, status, criteria with current values, close pork menus button, apply, cancel with a confirm dialog) and cards for GMP, ISO 9001 and Green ESG (scope, fee, renewal, effect, status line with days left or last failing reason, criteria with current values, missing department levels, apply/renew buttons). Branch policy shows locked pork menus as "ปิดเพราะฮาลาล". `DaySummaryScreen` adds a "มาตรฐานและใบรับรอง" card for pass, fail, probation, suspension, expiry and recovery.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (85 files, 832 tests passed; `tests/engine/certifications.test.ts` added), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`, Dynamic Island + Home Bar) of the halal card, GMP auditing, ISO and ESG cards, a failed ESG audit and the Daily Summary card.

## AUM2-CHG-217 — All Branches Layout

**Date:** 2026-12-13 (Bangkok)

**Status:** CURRENT (PR #238 merged, `656d2c7`)

**Authority:** Aum supplied the annotated IMG_3475.JPG and IMG_3476.JPG, then approved the work on the สาขาทั้งหมด screen with “เออ เริ่ม” on 2026-12-12. After the screenshot comparison was shared, Aum authorized commit and PR creation with “เออ อนุญาต” on 2026-12-13.

**Before:** the header showed debt, branch counts occupied two rows within three tiles, the filters and wage rule took permanent space, and branch opening conditions and three large actions crowded the footer.

**After:** the header shows gross business assets on this screen, and branch counts use one line. Shop-name search stays visible with a single filter button. The scrolling tray fits three full cards in the ten-branch iPhone 15 test. The button above the list opens branch setup or explains unmet conditions. The footer uses a 40:60 split for เล่นผ่าน 7 วัน and เปิดร้าน, with a full-width primary action when shown alone. The career-wide wage rule and its morning result are under the manager card in การบริหาร → พนักงาน.

**Reason:** give the branch list more vertical space and make the daily actions easy to tell apart. Branch-opening and wage rules, debt values on other screens, save data and the เพิ่มเติม menu retain their existing behavior.

**Sources:** [Simulation and Finance](03_SIMULATION_AND_FINANCE.md), Multi-branch design §16, and [Technical UI and Build Scope](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#สาขาทั้งหมด-aum2-chg-135).

**Validation:** TypeScript and production build passed. All 833 tests across 85 files passed with Vitest at two workers. Playwright at 393×852 @2x with iPhone 15 safe areas showed one full card before and three after, with the list area growing from 123 to 318 CSS pixels. Checked the one-branch state, province filter, name search, unmet opening conditions, the blocked seven-day action, opening nine ready branches, and persistence of the wage choice after switching branches.

## AUM2-CHG-218 — Net Worth in the Status Row

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #239 merged 2026-12-13 01:45 BKK, `6e1944b`)  
**Authority:** Aum in the Claude project thread on 2026-12-13: asked that every screen show the player's net worth instead of debt (negative when debts are larger), chose option ก (count the player's share of the company's net assets today), asked for a tap-to-open detail card like the calendar, and said "เริ่ม" to the restated scope (01:14 BKK).

**Before:** the fourth status cell showed debt on every screen (CHG-217 showed gross business assets on All Branches only); after registration the net worth used the company value from the monthly valuation, so it moved only on the 1st.

**After:** the cell shows ทรัพย์สินสุทธิ everywhere, red with a minus sign when negative; tapping it opens `NetWorthCard` (what the player has, what the player owes, total). `netWorthBreakdown` is the single source; `netWorthThb` returns its total and the Character screen uses it, so both numbers match. After registration: owner cash + player share × company net assets today − owner debts. Not changed: Finance, Debt Prepayment and Game Over debt figures, the holding company.

**Test change:** `tests/engine/companyMoney.test.ts` withdrawal test expected the old monthly-valuation lag (+30,000); it now expects net worth unchanged, because moving company cash to the owner does not change the total. Two tests added for the breakdown.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (85 files, 835 tests passed), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`) of the status row and the card before registration, in debt, and after registration.

## AUM2-CHG-219 — Holding Company

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #240 merged 2026-12-13 01:47 BKK, `c7384da`)  
**Authority:** Aum in the Claude project thread: approved proposal v1 part 3 "ตามที่เสนอ" (2026-12-12 20:32 BKK), had the restated holding scope shown (2026-12-13 01:03 BKK) and said "ทำเรื่องต่อไปมาเลย" (01:28 BKK). Proposal file: `/mnt/project-files/aum2-global/holding-franchise-qc-proposal-v1.md` (project files, outside the repo). Not in scope: separate subsidiary cash, subsidiary stock listing, overseas markets.

**Before:** no holding company; brands were only labels (`SubBrand`) and purchasing had no brand-count effect.

**After:**
- **Config:** `data/holding.json` + `src/config/holding.ts` (SET board required, at least 2 brands, fee 2% of company value, at least 5,000,000 THB, 30 days, monthly 300,000 + 50,000 per brand, purchasing −1% per extra brand up to −5%).
- **State:** `Company.holding?: HoldingState` (status restructuring / awaiting_vote / active / rejected, fee, ready day, vote result); `DayReport.holding?` for the Daily Summary; `ManagedUnitsDaySummary.byBrand?` (today's revenue and profit of managed units per brand).
- **Engine:** `holdingApplyBlocks`, `applyHolding` (fee from company cash, ledger `holding_fee`), `stepHoldingDay` at the daily closing (restructure becomes awaiting_vote after 30 days; on the first quarterly board day after that `evaluateCorporateBoardVote(state, 'holding_restructure')` decides, voted like a SET uplift; a pass makes it active; a no, or a lost SET listing or brand count, refunds the full fee — ledger `holding_refund` — and lets the player apply again; at month end the monthly fee is paid from company cash and any shortfall goes to unpaid bills; it is part of the day's operating cost), `holdingPurchasingDiscountPct` (in `holdingEffects.ts`, added to the purchasing department's discount in `purchasingUnitPriceThb` and its head office stat), `holdingSubsidiaries` (one row per brand with own, managed and franchise branch counts and yesterday's sales and profit of own and managed branches; franchise royalties are company income and not in the rows).
- **UI:** head office button "บริษัทโฮลดิ้ง" opens `HoldingScreen`: status, fee and monthly fee, effect, the three conditions with ถึงเกณฑ์ / ยังไม่ถึง, a green apply button, and the brand rows ("แบรนด์ที่จะเป็นบริษัทลูก" before approval, "บริษัทลูก" after). `DaySummaryScreen` adds a card for the monthly fee and the ready / established / rejected events.
- **Decision flagged for Aum:** the proposal did not say what happens to the fee when the board votes no; the build refunds it in full.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (86 files, 841 tests passed; `tests/engine/holding.test.ts` added), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`) of the screen on mai (not eligible), eligible on SET, restructuring, active with subsidiary rows, and the Daily Summary card at month end.

## AUM2-CHG-231 — Tenure Raises

**Date:** 2026-12-13 (Bangkok)  
**Status:** MERGE-GATED (IN_REVIEW until merged; CURRENT on main after merge)  
**Authority:** Aum "โอเคเริ่ม PR6" and "เริ่ม" (12-13 19:55 BKK) to the restated scope.

**Before:** every employee's pay followed the inflation of the current day.

**After:** pay = base × inflation of the hire day (HQ staff: day of the last level-up, `HqStaff.payBaseDay`) × `min(2, 1.10^floor(days of service / 365))`. Shop staff use `hiredDay`, HQ staff and co-founders `hiredDay`, drivers the truck's `since`. Wage-request raises and the manager allowance stay flat; candidates show the new-hire wage; social security is 5% (cap 875) of the actual pay.
- **Config:** `data/economy.json` `tenureRaise` (`annualPct` 10, `maxMultiplier` 2, `everyDays` 365).
- **Engine:** `tenureMultiplier`, `payWithTenureThb` in `inflation.ts`; `hourlyWageOf`, `hqStaffSalaryThb`, new `driverSalaryThb` / `driversSalaryThb`; logistics accrual and overhead social security use them.
- **Tests:** inflation tests added; HQ severance test updated for the one-year raise; market config fingerprint adjusted.

**Validation:** `npx tsc --noEmit`, `npx vitest run`, `npx vite build`.

## AUM2-CHG-230 — Shop Area Deposit 2 Months

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #251 merged, `5450713`)  
**Authority:** Aum 2026-12-13 19:39 BKK asked for a 2-month deposit; 19:41 BKK "เอาตามที่แนะนำไปเลย" (existing branches keep +5% a year, no top-up) and said the shop takeover equipment stays random.

**Before:** `depositMultiplier` 30 (deposit = 30 × daily rent).

**After:** `data/market_areas.json` `depositMultiplier` 60; file 06 formula and shop size text updated; Market Area, inflation and market fingerprint tests adjusted. Branches that already paid keep their paid deposit (refunded as paid).

**Validation:** `npx tsc --noEmit`, `npx vitest run` (94 files, 922 tests passed), `npx vite build`.

## AUM2-CHG-229 — Inflation and Delivery Markup

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #251 merged, `5450713`)  
**Authority:** Aum approved the inflation scope (12-13 08:34/08:37 BKK: one multiplier on all Thai baht amounts, not overseas, not retroactive on debt and stock) and said "เริ่ม" (19:24 BKK) to the restated scope.

**Before:** all baht prices were fixed for the whole career; delivery was sold at the store price.

**After:**
- **Config:** `data/economy.json` `inflation.annualRatePct` 2.5 and `marketing.delivery` `maxMarkupPct` 35, `markupStepPct` 5, `referenceTolerancePct` 115; `INFLATION_ANNUAL_RATE_PCT`, `DELIVERY_*` constants.
- **Engine:** new `inflation.ts` (`inflationMultiplier(day)`, `inflatedThb`); applied in wholesale and direct purchase prices, `marketReferencePriceForComponents` (day argument; quality score unchanged), add-on prices, hourly wage and manager allowance, HQ and co-founder salary, driver salary, office seat rent, warehouse and truck rent, logistics fuel, electricity / water / cooking fuel, POS and audit fee, rival revenue per branch and managed units (each January month end from year 2) and rival asset value, `generateMarketAreas` rent and deposit by signing day. `Branch.deliveryMarkupPct`, `setDeliveryMarkup`, `DemandMarketing.deliveryMarkupPct`; the delivery source pays `100 + markup` percent and compares with 115% of the reference price in `storeShare`.
- **UI:** `SellPriceScreen` delivery card (stepper 0-35% in steps of 5 and the delivery price of each menu); salary, wage, driver and truck rent labels show inflated values; location screens pass the day.
- **Docs:** file 01 owner decision AUM2-CHG-229.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (94 files, 922 tests passed; `tests/engine/inflation.test.ts` added, market config fingerprint and HQ severance test adjusted), `npx vite build`, iPhone 15 screenshots of the sell price screen.

## AUM2-CHG-228 — Valuation, Stock Market and Exit Sale

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #250 merged, `f95b193`)  
**Authority:** Aum approved spec phase 4 items 7-8 (decisions 12-13 08:34/08:37 BKK: exit numbers as in the spec) and said "เริ่มได้เลย" (19:07 BKK) to the restated scope.

**Before:** valuation = net assets + 90-day average profit × 365 × 5; mai P/E 8–15 (base 10), SET 10–18 (base 12); SET needs 100M profit; exit multiples 2.0–3.5 and NEG +5%/pt without cap.

**After:**
- **Data/config:** `data/company.json` `valuation.privatePe` (4/5/6 by branches) replaces `profitYears`; `data/stock_market.json` mai P/E max 14, SET base 14 range 11–18, SET profit 60M, exit multiples 1.10–1.25 / 1.15–1.30 / 1.20–1.35, `negBonusMaxPct` 15, `growthBrandVoteMinMultiple` 1.25.
- **Engine:** `valueCompany` and `fairMarketValuationThb` use the larger of net assets and profit × P/E; `exitSaleQuote` caps the NEG bonus; growth/brand investor vote uses the new threshold. Global brand bonus and ESG factors are unchanged on top.
- **Docs:** file 01 owner decision AUM2-CHG-228.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (93 files, 916 tests passed; headOffice and setAndExit tests updated, private P/E test added), `npx vite build` (clean). No UI change, so no screenshots.

## AUM2-CHG-227 — Co-founders

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #249 merged, `59f1158`)  
**Authority:** Aum in the Claude project thread: co-founder request (2026-12-13 15:03 BKK), salary 2x (15:15), "ก็เอาตามที่แนะนำได้เลย" approving design v1 `/mnt/project-files/aum2-company/cofounder-design-v1.md` (own money at par, 1-10% each, at most 49%, level 3, CTO for research), then "merge แล้วตามด้วยเริ่ม" (15:21) approving Claude's restated scope. Claude's own choices told to Aum: removal costs 20 trust; a co-founder who leaves the post cannot return to one.

**Before:** the player founded the company alone; every head office person was hired from candidates.

**After:**
- **Config:** new `data/cofounders.json` + `src/config/cofounders.ts`; `InvestorArchetypeId` adds `cofounder` (no perk, no missions, never offered).
- **State:** `Investor.cofounder` (department, left day); `HqStaff.cofounderId`; DayReport `cofounderLeft`.
- **Engine:** new `cofounder.ts` (`checkCofounders`, `cofounderShares`, `cofounderMoneyThb`, `addCofounders`, `hqStaffSalaryThb`, `removeCofounderFromRole`, `closeCofounderDay`, `cofounderTitle`); `foundCompany` takes `cofounders` (refusal `cofounders`); head office salary, termination quote and month salary use `hqStaffSalaryThb`; morale quits and labor-claim quits skip co-founders; `fireHqStaff` refuses `cofounder`; board missions skip co-founders; active perks skip them; day closing runs `closeCofounderDay`.
- **UI:** registration screen co-founder card (rows with title and share, creator with gender, character, names, department and share stepper; player share pill); head office staff title badge, double salary and "ปลดจากตำแหน่ง" confirm; investor card label; Daily Summary alert when a co-founder leaves.
- **Docs:** file 01 owner decision AUM2-CHG-227; file 03 co-founder share formula.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (93 files, 915 tests passed; `tests/engine/cofounder.test.ts` added), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-226 — Board Vote by Headcount

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #248 merged, `b1f8d63`)  
**Authority:** Aum in the Claude project thread: board vote request with the dividend change, "the rest as recommended" (archetype modifiers added to trust; separate PR), then "เริ่ม" (2026-12-13 14:39 BKK) with a failed vote waiting 30 days. Aum's standing rule from the same message: what Aum explains to Claude is not copied into game text.

**Before:** board = investors with at least 5% of shares (up to 10); SET uplift, exit sale and holding votes were share-weighted with the founder's shares counting yes, and each member's vote was fixed (score >= 50).

**After:**
- **Config:** `data/investors.json` removes `boardMinShareRatio`, adds `boardVoteRetryDays` 30.
- **State:** `Company.boardVotes` (`failDay` per kind, `last` result); `HoldingState`/`HoldingDaySummary` keep `yesCount`/`memberCount` instead of `yesPct`.
- **Engine:** `boardMembers` = top 10 holders, no minimum; `setAndExit.ts` `previewCorporateBoardVote` (chances, pass chance by headcount, wait days), `rollCorporateBoardVote` (seeded by game seed + day), `recordCorporateBoardVote`, `boardVoteWaitDaysLeft` (replace `evaluateCorporateBoardVote`); `executeSetUplift` and `executeExitSale` roll the vote and do nothing else when it fails (`ExitSaleResult.record` null), refusal `board_wait`; SET eligibility board item = not waiting; holding vote rolled at the quarterly meeting, apply blocked by `board_wait`.
- **UI:** `BoardVoteBox` (members with chance of yes, pass chance; after the vote yes/no and the result) on the SET uplift card and the exit sale confirmation; holding screen pass chance row; holding text shows "yes X of Y"; board seat labels drop "5%".
- **Docs:** file 01 owner decision AUM2-CHG-226 and board definition; file 03 board vote rule and holding vote.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (92 files, 910 tests passed; headcount, tie, 30-day wait, pass chance and top-10 board tests in `setAndExit.test.ts`), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-225 — Thai Tax System and Dividend Share

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #247 merged, `ad72d30`)  
**Authority:** Aum in the Claude project thread: "ทำต่อ", then "ก. ข. ตามความจริง" (CEO salary taxed with personal income tax; stock dividend taxed 10% from the owner's own cash) with the dividend share request, then "เอาทีละ 0.5%" and "the rest as recommended" (2026-12-13 14:13 BKK) approving Claude's restated PR3 scope. Board vote redesign moved to the next PR. Claude's own choices told to Aum: no monthly income tax provision (income tax shows in June and December only); the dividend uses the month net profit before income tax.

**Before:** no tax of any kind; the monthly dividend was a fixed amount set in 10,000 steps; the CEO salary had no cap.

**After:**
- **Config:** new `data/tax.json` + `src/config/tax.ts` (VAT 7/107 and 1.8M threshold, PIT allowance and brackets, CIT 20% and SME rules, loss years 5, surcharge 1.5%, withholding 10%, CEO cap); `data/company.json` `dividendPctStep` 0.5 replaces `dividendStepThb`.
- **Engine:** new `tax.ts` (`progressiveTaxThb`, `personalIncomeTaxThb`, `isSmeCompany`, `companyIncomeTaxThb`, `vatOfDayThb`, `dividendWithholdingThb`, `ceoSalaryCapThb`, `isVatRegistered`, `businessTaxOwedThb`, `ownerTaxOwedThb`, `closeTaxDay`); `day.ts` charges VAT as a cost, closes the tax day, takes income tax off net profit, pays the dividend as a % of the month profit with withholding; `company.ts` `setDividendPct`/`checkDividendPct`/`canChangeDividendPct`/`dividendForProfitThb` (replace `setDividendPlan`), withdrawal withholding, CEO cap refusal, net assets less tax owed; `stockDividend.ts` owner tax and `owner_cash_tax` refusal; `level.ts` net worth tax line; `GameState.tax`, `Company.dividendPct`/`dividendPctQuarterKey`, DayReport tax fields.
- **UI:** Finance company tab dividend slider (0-100% in 0.5% steps, estimate from last month's profit, locked after one change in the quarter), CEO salary cap row, tax rows on withdraw and stock dividend cards, new "ภาษี" card; Daily Summary rows for VAT, income tax, surcharge, tax paid, dividend withholding.
- **Docs:** file 01 owner decision AUM2-CHG-225 and dividend wording; file 03 tax rules.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (92 files, 908 tests passed; `tests/engine/tax.test.ts` added, dividend tests moved to % semantics), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-224 — Labor and Overhead Costs

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #246 merged, `fbf8586`)  
**Authority:** Aum in the Claude project thread: "ทำต่อ" then "เริ่ม ตามความจริง" (2026-12-13 13:36 BKK) approving Claude's restated PR2 scope from Aum's rebalance spec phase 2, with employer social security from the first employee as in real life. Claude's own choices told to Aum: a training day pays 8 hours, wage-request raises stay per day, maintenance covers installed equipment only, existing HQ seats pay 5,000 from the next month with no extra deposit.

**Before:** shop staff were paid 400 + 50 per skill point a day whatever the hours; no employer social security, no equipment maintenance, no POS or audit fee; the dine-in service charge stayed with the shop; HQ seat 3,000, HQ salary 20,000 + 5,000/level, driver 12,000, 50–90 branches per truck, fuel 400 per truck.

**After:**
- **Config:** `data/staff.json` `hourlyWage` (40, 5, 8 hours, 1.5x, training 8 hours); new `data/overhead.json` + `src/config/overhead.ts`; `data/company.json` seat 5,000, HQ 25,000 + 10,000, driver 18,000, trucks 15/18/22/26/30, fuel 300 + 25 per branch.
- **Engine:** `staff.ts` `hourlyWageOf`, `hoursPayThb`, `overtimePayThb`, `shopHoursToday`, `paidHoursOf`, `wageOf(state, e, hours?)`; new `overhead.ts` (`recordMonthWage`, `socialSecurityOfThb`, `maintenanceOfThb`, `monthlyMaintenanceThb`, `auditFeePerYearThb`, `serviceChargePayoutThb`, `closeMonthOverhead`); `day.ts` records wages for the month, pays the service charge share (+1 morale), and runs the month-end overhead on every career (not only a company); `logistics.ts` `regionFuelThb`; `GameState.monthWagesThb`; DayReport `serviceChargeStaffThb`, `socialSecurityThb`, `maintenanceThb`, `posSystemThb`, `auditFeeThb`.
- **UI:** Daily Summary cost rows for the five new costs; staff cards show the day wage at the shop's hours and the hourly rate.
- **Docs:** file 01 owner decision AUM2-CHG-224 and current numbers in the CHG-146/148/181 blocks; file 03 wage and month-end overhead rules.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (91 files, 896 tests passed; `tests/engine/overhead.test.ts` added, wage reference table in `staff.test.ts`), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-223 — Balance Exploits and Caps

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #245 merged, `ccbf8b0`)  
**Authority:** Aum in the Claude project thread: "ทำต่อเลย" then "เริ่ม" (2026-12-13 11:50 BKK) approving Claude's restated PR1 scope; resale cap picked on a decision card ("เพดาน 85% ของราคาซื้อ"). made_to_order: no game number change (low result came from the simulation buying the cheapest stove).

**Before:** NEG resale bonus could sell gear above its price new; ADM/OPS/MKT skill bonuses, purchasing department + investors and HQ training discounts had no total limit; a shop with no competitor could take 100% of a segment; a player's own branches in one province did not compete; the same incident type could repeat back to back.

**After:**
- **Config:** `data/balance_caps.json` + `src/config/balanceCaps.ts` (all caps in one place); `data/company.json` operations depreciation 3/6/9/12/15; `data/market.json` `shareCapWithoutCompetitors` 17/20; `data/incidents.json` `frequency.sameIncidentGapDays` 90.
- **Engine:** `src/engine/balanceCaps.ts` (`admRentFactor`, `resaleCapThb`, `resalePriceThb`) used by shop, office and warehouse rent and by equipment, counter, truck and branch-move sales; caps in `storage.ts`, `marketing.ts`, `hqDept.ts`, `headOffice.ts`; `shareCapFor` in `demand.ts`; `ownSameProvinceCompetitors` in `day.ts`; incident gap via `IncidentsState.lastDayById`.
- **Text:** OPS/NEG/MKT/ADM skill effects and CEO effects state the caps; resale wording on Finance and day screens.
- **Docs:** file 01 owner decision AUM2-CHG-223, file 02 share cap formula, file 03 resale rule.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (90 files, 887 tests passed; `tests/engine/balanceCaps.test.ts` and an incident gap test added), `npx vite build` (clean).

## AUM2-CHG-222 — Stock Dividend (Retained Earnings to Capital)

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #244 merged, `9a84c47`)  
**Authority:** Aum in the Claude project thread: real-world capital rules explained (2026-12-13 11:22 BKK: founding capital from the founder's pocket only; later increases from shareholder cash, non-cash assets, debt-to-equity, or a stock dividend from retained earnings), then "โอเคก็เอาตามนั้น" (11:29 BKK) approving Claude's proposal: a stock dividend button in a small separate PR; debt-to-equity and non-cash assets skipped for now.

**Before:** registered capital grew only when the owner added personal cash (`addCapital`) or by the par value of new shares sold (IPO, PO, investors). A balance simulation found a 300-branch company with over 1,000 million baht cash after mai still far below SET's 300 million capital rule.

**After:**
- **Engine:** `src/engine/stockDividend.ts`: `checkStockDividend` (no company, day running, IPO roadshow, steps of 100,000, not above retained earnings, company cash for the fee), `previewStockDividend`, `stockDividendMaxThb`, `payStockDividend` (retained earnings → capital, new shares = amount ÷ par split by holding with leftovers to the player, `investors[].shares` kept in step, fee from company cash, listed price, previous price and price history × old shares ÷ new shares, ledger `stock_dividend`).
- **UI:** Finance screen company tab card "จ่ายหุ้นปันผล" (amount slider, new shares for the player, all new shares when there are other holders, fee, capital after, button), placed before the withdraw card.
- **Docs:** file 01 owner decision AUM2-CHG-222.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (89 files, 878 tests passed; `tests/engine/stockDividend.test.ts` added), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-221 — Multi-Outcome Incidents

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #242 merged, `808c390`)  
**Authority:** Aum in the Claude project thread: "โอเคเริ่ม" (2026-12-13 02:56 BKK) approving `incidents-scope-v1.md` as written (the proposed numbers, auto-pick of option 2 after 3 days, exchange hedge 30 days).

**Before:** only branch-level random events existed.

**After:**
- **Config:** `data/incidents.json` (frequency, outcome weights, tendency bands, 5 incidents × 2 options × 4 outcome effect lists, chains, hedge, FX shock) + `src/config/incidents.ts`.
- **State:** `Company.incidents` (pending card, timed effects, FX hedges, scheduled follow-ups, last result); `DayReport.incident`.
- **Engine:** `stepIncidentsDay` at the daily closing after overseas settlement (expire, pay Thai-business sales effects as cash at 50% of the sales %, follow-ups, auto-pick, roll), `resolveIncident`, `incidentPreview`/`outcomeOdds`/`bandOf`; `incidentEffects.ts` helpers used by `international.ts` (sales, margin, take, taste, no-new-branches, hedged exchange rate). `weekSkip` stops and refuses while a card waits.
- **UI:** head office card or button, `IncidentScreen` (story, two options with cost, tendency, strengths and weaknesses, result, active effects), Daily Summary card, week stop button.
- **Simplifications to tell Aum:** domestic effects are paid as cash, a QC effect on the Thai side becomes brand reputation at half value, only the partner bad result has a follow-up.

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (88 files, 873 tests passed; `tests/engine/incidents.test.ts` added), `npx vite build` (clean), iPhone 15 screenshots.

## AUM2-CHG-220 — Overseas Markets in 12 Countries

**Date:** 2026-12-13 (Bangkok)  
**Status:** CURRENT (PR #241 merged, `e9f3a87`)  
**Authority:** Aum in the Claude project thread: "เริ่มทำเลย" (2026-12-13 01:48 BKK) to write the scope, then "เริ่ม" (01:51 BKK) approving scope v1 as written, including the proposed country number table, no refund when reducing or leaving, and many brands per country (one model per brand per country). Scope file: `/mnt/project-files/aum2-global/international-scope-v1.md` (project files, outside the repo). Not in scope: multi-outcome incidents, FX hedge, hourly shop play abroad.

**Before:** the company could only sell in Thailand.

**After:**
- **Config:** `data/countries.json` + `src/config/international.ts`: unlock (holding company, brand reputation above 350 = 3.5 stars), 5 starting branches, 3 models (cost multiplier, setup days, royalty / profit share, localization cost multiplier, master franchise 1–5 new branches a month and new-branch fee 10% of the branch cost, head office quota per unit 8 / 5 / 3), branch packs 5 / 10 / 20, localization 15 days, daily swing ±10%, monthly FX swing ±10%, market strength range 0.6–1.5 times the country's base sales (rolled once per country × brand at entry, drifting at most 10% a month), margin −0.5 point per QC point below 80, Japan rules, ESG +8%, Global Brand Bonus 3% per country up to 30%, and the 12-country table (currency and base rate, cap, entry cost, branch cost, sales per branch, net margin, taste fit food / drink, after localization, localization cost, strict QC, required certificates).
- **State:** `Company.international?: InternationalState` (exchange rates of 12 currencies, operations one per country × brand: model, setup days left, branch count, QC, localized, localization days left, invested THB, last 30 days of income); `DayReport.international?`.
- **Engine:** `intlEntryBlocks` / `enterCountryMarket` (ledger `intl_entry`), `startLocalization`, `expandIntlBranches` (JV and own company only, within the cap), `reduceIntlBranches` (no refund; 0 removes the market), `settleInternationalDay` at the daily closing after the Thai franchise (QC step `stepIntlQc`, countdowns, sales = branches × base sales × brand star multiplier × taste ÷ 100 × QC ÷ 100 × Japan / ESG bonus × daily swing × this month's rate ÷ base rate; income = 6% royalty or margin × share; paused while a required certificate is suspended, expired or missing; ledger `intl_operations_income`), `stepInternationalMonth` at month end (new rates, master franchise growth with score 60% stars 3.5–5 and 40% taste 70–120, fees ledger `intl_master_fees`). Overseas income and new-branch fees count as company revenue and profit like franchise income. `qc.ts`: overseas branches added to the head office quota and to the brand QC drag. `intlEffects.ts`: invested capital counts in business gross assets at cost; the Global Brand Bonus multiplies the monthly company value and the fair share price.
- **UI:** head office button "ตลาดต่างประเทศ" opens `InternationalScreen`: unlock card while locked, 30-day profit bar home vs abroad with the Global Brand Bonus, then 3 tier cards with every country (name, this month's rate with ▲ / ▼, branches used of the cap, certificate and rule tags), one block per brand in the country (model, status, branches, QC, taste fit, estimated income per day, master's next-month branches, localization button, +5 / +10 / +20 buttons, reduce or leave dialog) and an open-market dialog (brand, model, cost, setup days, estimated income, what is missing). `DaySummaryScreen` adds an overseas card (branches, sales, company income, master fees, opened / localized / paused lines).
- **Numbers (revised 2026-12-13 after Aum asked for real-world levels and ranges):** base sales per branch per day and branch cost in THB: LA 6,000 / 300,000; KH 6,500 / 350,000; VN 7,000 / 450,000; MY 12,000 / 1,200,000; TW 28,000 / 3,000,000; KR 40,000 / 4,000,000; JP 52,000 / 3,500,000; AE 70,000 / 10,000,000; SG 50,000 / 5,500,000; AU 75,000 / 9,000,000; GB 90,000 / 13,000,000; US 130,000 / 24,000,000; entry cost of the first 5 branches = 5 × branch cost × 1.2 for MY and above (LA, KH, VN unchanged), localization 20% of entry cost. Sources: US restaurant sales and cost (Toast), UK and Australia start-up cost (Square), Japan daily sales (sogyotecho.jp) and opening cost survey (Money Forward), Singapore set-up cost (SingSaver); KR, TW, AE and MY are scaled estimates.
- **Decisions to tell Aum:** invested capital counts as a company asset at cost so net worth does not drop on entry; Japan's star drag below QC 80 is twice the normal drag (at least 2 a day × 2).

**Validation:** `npx tsc --noEmit` (0 errors), `npx vitest run` (87 files, 860 tests passed; `tests/engine/international.test.ts` added), `npx vite build` (clean), iPhone 15 Playwright screenshots (`393×852 @2x`) of the locked screen, the market list with operations, the open-market and reduce dialogs, the head office button and the Daily Summary card at month end.

## AUM2-CHG-232 — Shop Overview and More Menu Drawer

- **Authorization:** Aum approved combining the two shop states with PR #243, bringing in current main, replacing the conflicting Change ID, and reviewing tests and iPhone 15 images before merge.
- **Before:** The shop scene used 280 px on iPhone 15, the opening blocker sat below the content, and More opened the character page.
- **After:** The 202 px shop scene leaves room for an opening status, expandable hours, and shortcuts. The single footer action takes the player to the next available step and states how many branches will open in a multi-branch career. The warehouse shortcut opens its own tab. More reveals character, company, motion settings, save and return to title.
- **Reason:** Make the first action and access to daily shop controls visible, while letting the player dismiss the drawer and resume the same page.
- **Source:** File 04, Shop Overview, Dashboard and Bottom Navigation, Branch Hours, and Save System.
- **Status:** MERGE-GATED in PR #243. CHG-222 on main is stock dividend.

## AUM2-CHG-233 — Co-founders Pay Out of the Registered Capital

- **Authorization:** Aum 2026-12-13 23:14 BKK ("เลือกทุนจดทะเบียนก่อน ... แต่ละคนจ่ายตามเปอร์เซ็นจากยอด 1 ล้าน", department as the game's own drop-down) and "ทำได้" 23:16 BKK after the scope was restated.
- **Before:** Co-founder money was added on top of the registered capital (1,000,000 with two 10% co-founders became 1,250,000), and the create dialog could grow past a short screen so its buttons fell off.
- **After:** The registered capital stays what the player chose. Each co-founder pays their % of it at par (two at 10% on 1,000,000: 100,000 each); the player pays the rest and keeps the remaining shares (80%). The cash the player needs is capital − co-founder money + fees. Creating a co-founder is now a full page (`CofounderCreateScreen`): fixed header and footer, body scrolls, gender buttons, first and last name in one row, characters in a 2x5 swipe pager, the department in `GameSelect` (a drop-down drawn by the game), and a live share pie chart (`SharePie`); the registration card shows a compact pie and smaller role, share and remove tags.
- **Reason:** The capital could pass 5,000,000 without warning and lose the small-company tax rate; the dialog blocked registration on short screens.
- **Source:** File 01 (co-founder decision of AUM2-CHG-227, amended) and file 03.
- **Status:** MERGE-GATED.

## AUM2-CHG-234 — Shared "?" Help Button

- **Authorization:** Aum 2026-12-13 ("เริ่ม", then "โอเค แล้วต่อเลย" after seeing the screenshots).
- **Before:** The game had no help button; explanations of how a number is worked out stayed on the card.
- **After:** `HelpTip` draws a round blue "?" button; tapping it opens a box drawn by the game with the card's name as the heading, one paragraph per line of text (scrolls inside its own frame) and a "เข้าใจแล้ว" button. It also closes on Escape or a tap outside. The text lives in `src/content/*.ts`; the fixed words of the box are in `content.help`.
- **Reason:** Aum's 2026-12-13 text rule A2: explanations move into a "?" button on the card.
- **Source:** Handoff file of 2026-12-13, section A.
- **Status:** MERGE-GATED.

## AUM2-CHG-235 — Finance and Tax Wording

- **Authorization:** Aum 2026-12-14 ("ทำ" after the scope was restated, "ทำเลย" for commit).
- **Before:** Finance text said "ปิดวัน" and "ค่างวด"; the tax card showed a rate table, an unnamed unpaid tax line and the VAT threshold inside a label.
- **After:** "สิ้นวัน" and "ยอดผ่อน" replace those words in the finance and company texts; the tax card shows the year's sales and "อีก N บาทต้องจดทะเบียนภาษีมูลค่าเพิ่ม (VAT)", unpaid tax by name (company, shop or personal) with "ค่าปรับเดือนนี้", the rate the company pays now (rate table in the "?" box), "ภาษีมูลค่าเพิ่ม (VAT) จ่ายเกิน"; a locked dividend share shows the date it can be changed again; stock dividend shows "ค่าธรรมเนียม" and "ภาษีที่คุณจ่าย" with the explanation in a "?" box.
- **Reason:** Aum's 2026-12-13 text rules (explanations go into "?", plain words, numbers say what they are).
- **Source:** Handoff file of 2026-12-13, items 2-9 and 55-60 of section 2.
- **Status:** MERGE-GATED. The word "ค่างวด" in `day.ts` and "ปิดวัน" in other files stay until the game-wide word change.

## AUM2-CHG-236 — Head Office, Board, Stock Market and Holding Wording

- **Authorization:** Aum 2026-12-14 ("ทำเลย", then "ได้เลย เอาตามที่แนะนำ" for commit).
- **Before:** Cards printed long explanations (cash reserve, auto stock target, caution label effects, holding fee formula, franchise note) and board offers described trust changes in a sentence.
- **After:** Cards show short lines; explanations moved into "?" boxes (auto stock target, caution label C, holding fee formula, holding subsidiaries); board offers show "+8 ความไว้วางใจ" and "−5 ความไว้วางใจ" beside the buttons; investor, board, roadshow, buyback and accounting-fine lines are shorter; sole-owner votes say "ผ่านแน่นอน"; the vote chance reads "โอกาสผ่าน N%"; the bought branches line of the rival-chain card says "สาขาที่ซื้อมา".
- **Reason:** Aum's 2026-12-13 text rules (explanations go into "?", plain words, numbers say what they are).
- **Source:** Handoff file of 2026-12-13, items 23-24, 26, 28-36 (33 and 34 with the drafts Aum chose on 2026-12-14), 38, 47-48, 61-62.
- **Status:** MERGE-GATED. Items 25 and 37 and the exact day count of item 61 wait for Aum's choice; the word "สาขาบริหารรวม" in other files stays until the game-wide word change.

## AUM2-CHG-237 — Shop, Character, Market, Menu, Storage and Report Wording

- **Authorization:** Aum 2026-12-14 ("ใช่", then "ทำเลย" for commit).
- **Before:** Cards printed explanation notes (market share note, theme note, next-step hint, topping and fridge notes, star and customer-analysis notes); wages mixed per-hour and per-day units; seizure and restructuring notices were long.
- **After:** Notes cut (share note, theme note, next-step hint, "when you are the manager" bracket); the customer analysis, star rating, topping and fridge explanations and the nine skill descriptions of the survey result sit in "?" boxes; the survey result shows the same short skill line as the character page; seizure and restructuring notices are one short sentence; the elasticity hint says "ถ้าขึ้นราคาอีก 10% ลูกค้าจะหายไปราว N%"; the hourly chart is "ลูกค้าแต่ละชั่วโมง"; wages read "วันละ N บาท" everywhere; market strength reads "แรง / ปานกลาง / ค่อนข้างอ่อน"; the ESG line reads "ความเชื่อใจนักลงทุน +5 ราคาหุ้น +5%"; the empty report says "เมื่อปิดยอดวันแรก รายงานจะขึ้นที่นี่".
- **Reason:** Aum's 2026-12-13 text rules (explanations go into "?", plain words, one unit).
- **Source:** Handoff file of 2026-12-13, items 13-22, 39-41, 43-45, 49-51, 53, 63.
- **Status:** MERGE-GATED. Items 10, 11, 12, 42, 46, 52 and 54 need screen changes and follow with the bug list.

## AUM2-CHG-238 — Game-wide Word Replacements

- **Authorization:** Aum 2026-12-14 ("ต่อ", "ตามแนะนำ").
- **Before:** Player text used ค่างวด, งวด, สินทรัพย์, ค่าเสื่อม, มัดจำ, สาขาบริหารรวม, ส่วนต่างกำไร N จุด and short CEO words in explanations.
- **After:** The words listed in the change set line replace them (period reports use "ช่วง" because they cover months, quarters and years; the investor perk text and warehouse rent lines say "เงินประกัน"). "เสียงข้างมาก", "บริษัทลูก" and the short label "ซีอีโอ" stay as Aum decided.
- **Reason:** Aum's 2026-12-13 text rules (plain words, one word for one thing).
- **Source:** Handoff file of 2026-12-13, section 3.
- **Status:** MERGE-GATED.

## AUM2-CHG-239 — Bug Fixes From The Handoff List

- Bug 1: the 7-day summary has a "ข่าวสำคัญของบริษัท" card: certificate results, holding vote, overseas markets opened or paused, incidents, new franchise branches.
- Bug 4: a shop with no manager cannot open (`no_manager`).
- Bug 5: Location Select disables an area whose deposit is more than the player's cash and shows how much is missing (new game, new branch, relocate).
- Bug 6 (partial): halal needs the brand at 3 stars and GMP needs own-shop QC 85 before the application; ESG and ISO criteria are measured during the audit, so they cannot be checked earlier.
- Bug 8: an incident loss stops at cash 0; the day summary says how much was short; no new debt.
- Bug 10: the staff target cannot be lowered below the staff already hired.
- Bug 11: accounting coverage reads "ดูแลครบทุกสาขา" when it covers every branch.
- Bug 14: the tax card shows personal and company carried losses on separate rows.
- Bug 15: the delivery markup card shows only when the branch sells by delivery.

## AUM2-CHG-240 — Incident Fixes (Bugs 2, 3, 13)

- Bug 2: the kitchen hygiene "close and consult" option now says the shop stays open and money is deducted daily for 7 days; the deducted row on the day summary is named as a deduction.
- Bug 3: new target `company` and four new incidents (`staff_exodus`, `supplier_hike`, `media_interview`, `pos_outage`), two options and four outcomes each; a company without overseas markets can now meet five kinds of news.
- Bug 13: when the CEO salary cap falls below the set salary, the salary is lowered to the cap and the day summary says from what to what.

## AUM2-CHG-241 — Screen Text Items Needing Screen Changes

- Item 10: the withdraw card is not shown once the company has outside shareholders.
- Items 11, 12: as CEO, the food, service, stamina and leadership skills are hidden (still shown while moving their points out).
- Item 37: a cancelled filing names its one real cause (`StockMarketState.lastRoadshowCancelReason`: overdue debt, unpaid salary or labor case).
- Item 42: "ขายเมนูหลักอีก N ชุด จะได้โบนัสชื่อเสียง" on the brand launch box.
- Item 46: "เลือกภายใน N วัน ถ้าไม่เลือก จะเป็นข้อ 2".
- Item 52: the ISO managed/franchise QC row is hidden when there are none.
- Item 54: skill texts without caps; caps listed in the skills card "?" box; "ถึงสูงสุดแล้ว" when skill points alone reach the OPS, MKT or ADM cap.

## AUM2-CHG-242 — Prepay Confirmation Above The Bottom Menu

- The "ยืนยันการโปะหนี้" box was drawn inside the scrolling card list, so on shorter screens (Safari with its bars) the bottom menu covered its cancel and confirm buttons. It is now portaled to the game frame like the "?" help box.

## AUM2-CHG-243 — ISO And ESG Apply Checks, MKT Cap Tag

- ISO 9001: applying is blocked while head office does not cover every branch today (`hq_coverage`) or the managed/franchise QC average is below 80 (`stored_qc`).
- Green ESG: applying is blocked while yesterday's eco packaging is below 80% or there was no sale yet (`eco_packaging`), or yesterday's waste was above 15% of ingredient cost (`waste`). `certLastDayMetrics` moved from the screen into the engine.
- The audit itself is unchanged: the figures must still hold every day of the wait.
- Character screen: OPS, ADM and the MKT cost discount come from skill points only (unchanged); MKT shows "ถึงสูงสุดแล้ว" only when the campaign boost (skill + marketing department + investors) is also at its 1.6x cap.

## AUM2-CHG-244 — Player First And Last Name

- Character Create shows "ชื่อ" and "นามสกุล" side by side (same look as the co-founder page); both must be filled to start.
- `PlayerProfile.lastName` (optional, older saves have none); `name` stays the first name used in dialogue.

## AUM2-CHG-245 — In-Game Wording Rules In AGENTS.md

- Rules 17-29 added to AGENTS.md section 2: what stays on screen, "?" boxes (say what it is, then how it works), hide what is unusable, text must match the real effect, disable unaffordable actions, fixed words, full names with bracketed abbreviations, numbers say what they are, no builder explanations in the game, change only what Aum circled.

## AUM2-CHG-246 — "?" Boxes Say What The Thing Is First

Aum's rule (AGENTS.md section 2): a "?" box explains what the thing is first, then how it works. Twelve boxes were rewritten with Aum's own wording: company income tax (pay dates 30 June and 31 December), holding restructure fee, subsidiaries row, stock dividend, caution C, fridge, topping, customer and time analysis, reputation stars, skills card (no numeric caps), auto stock target, survey skill boxes. `capHelp` is now a plain list; the character screen no longer passes cap numbers. No rule or number changed.

## AUM2-CHG-247 — Shop Overview Layout

On the main shop screen the readiness box and the opening-hours box moved into a narrow strip left of the shop picture (the hours fields open as a pop-up over the picture only while pressed). The picture is sized to the room's shape (aspect 1 : 0.8) and the height left over is shared by the shortcut buttons, so no empty band remains above the open-shop button. Decoration mode and other users of the shop picture are unchanged. No rule or number changed.
