# Economic Food Business Simulation — Project Specification

> **Current owner-approved specification:** approved scope is 24 existing Product IDs (3 pork / 5 boxed meal / 10 smoothie / 3 bingsu / 3 Cold Press), 77 Ingredient Option IDs (73 from CHG-062 + four Topping Options), and one Global Packaging Catalog with 12 options (4 Box / 4 Cup / 4 Bag). It establishes equipment-derived Fresh expiry, kg-eq storage capacity, conditional SP03 FOOD +5 for exactly three Cold Press Products, 5% FOOD/OPS base error values, revised Marketing integration and `schemaVersion=1` Save requirements. CHG-062 is CURRENT on main after PR #66 merged at `f098fcc2c442ae950a49c590966f2fe776089f63`; Runtime validation has not been performed.

> **AUM2-CHG-031:** Owner-approved post-CHG-030 decisions update equipment/inventory, 2-hour market visits, seasonal wholesale-price boundaries, channel-specific advertising/marketing, delivery, pre-simulation branch responsibility, equipment depreciation/resale and Save-update compatibility. See files 01–07 and the CHG-031 entry in `AUM2_CHANGELOG.md`. These are specification decisions, not proof of runtime implementation or balance testing.

> **Current source:** Use the specifications and Balance Config on [GitHub `aumsama/AUM2` · `main`](https://github.com/aumsama/AUM2/tree/main). Start at [AUM2_NEXT_CHAT_HANDOFF.md](AUM2_NEXT_CHAT_HANDOFF.md) for the reading order. [Readiness Audit §§11–13](07_VERTICAL_SLICE_READINESS_AUDIT.md#11-post-chg-031-system--config-completeness-audit) tracks the current gaps. ChatGPT attachments and the offline starter pack are historical snapshots.

> **D01 history (AUM2-CHG-009):** The redesign introduced 12 Segments and the D01 market, Basket and Subscription concepts. Follow file 02 and the Bangkok profile in file 06 §17 for the integrated trial.

> **Approved D02 design pending integration (AUM2-CHG-010):** The shared Global Clock and per-branch persistent Operating Schedule are recorded at the beginning of [03_SIMULATION_AND_FINANCE.md](03_SIMULATION_AND_FINANCE.md). This target design is not yet integrated into GameState, branch UI, Save/Load, or daily simulation; read its unresolved integration gate before implementing time or multi-branch behavior.

> **Approved D02 refinement pending integration (AUM2-CHG-011):** The fixed daily routine (24:00 common close, 05:00 wake/market, opening from 07:00 per branch), Point-and-Click branch management, and player/manager responsibility rules are recorded near the beginning of [03_SIMULATION_AND_FINANCE.md](03_SIMULATION_AND_FINANCE.md) and [04_TECHNICAL_UI_AND_BUILD_SCOPE.md](04_TECHNICAL_UI_AND_BUILD_SCOPE.md). CHG-031 adds a 2-hour Global Clock cost for each market visit and locks Player Responsibility / Manager Assignment before Daily Simulation; see the current wording in files 01, 03 and 04.

> **Approved Branch Responsibility design pending integration (AUM2-CHG-012):** Player/Manager one-branch assignment and the distinction between UI navigation and responsibility transfer are recorded in files 01, 03 and 04. CHG-031 confirms assignment changes occur only before Daily Simulation; no mid-day transfer, Queue cancellation or same-day reopening is implemented. Manager eligibility, pay, availability and handover details remain unresolved.

> **Approved Hourly Simulation Integration (AUM2-CHG-013):** The hourly Global Clock contract, branch eligibility gates, hourly engine handoff, and 24:00 handoff to Daily Closing are recorded in files 03 and 04. CHG-031 resolves the former mid-day responsibility-transfer / intra-hour closure case by prohibiting responsibility changes during active simulation. Location dataset values and GameState integration remain deferred.
> **Approved Daily Routine & Preparation Integration (AUM2-CHG-014):** Fixed 24:00/05:00/07:00 daily sequence, market/procurement via UI, preparation boundary, and pre-simulation decision boundary are recorded in `03_SIMULATION_AND_FINANCE.md` and `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`. The Stamina=0 vs 05:00 wake conflict has been resolved in CHG-014.

> **Approved Daily Closing & Accounting Integration (AUM2-CHG-016):** 24:00 closing sequence, automatic debt settlement using available cash and the existing payment priority, three-statement reconciliation, validation, Daily Report and Auto Save are specified in `03_SIMULATION_AND_FINANCE.md` and `04_TECHNICAL_UI_AND_BUILD_SCOPE.md`.

**D01 Core Mechanics and Segment IDs:** The Bangkok trial uses the approved 12-Segment dataset, integer price response, Competition and Reputation path. Food Quality affects demand through MarketReferencePrice only.


> **AUM2-CHG-031 owner decisions:** Central bag (20–100 slots), branch Fresh/Dry warehouses, equipment depreciation/resale, ingredient seasonality and supply-event boundaries, Flyer/Social/Influencer effects, Store-wide Discount, Membership, Delivery and Save migration protections are now recorded in the active specification. Remaining config and integration gaps are tracked in `07_VERTICAL_SLICE_READINESS_AUDIT.md`.

> **Traffic-Based Market System (AUM2-CHG-021, CURRENT on main):** The Province → Market Category → procedurally generated Market Area model uses daily Traffic, 12-Segment Traffic Composition and SegmentHourlyDistribution.

## Project purpose

Economic Food Business Simulation is a portrait-first mobile/tablet management and economic simulation game. The player begins as an individual with substantial debt and limited cash, starts a small food business, and grows through operational and financial decisions.

The game is designed to teach economic and business concepts through consequences inside the simulation rather than through quizzes or mandatory lessons.

## Starting state

```text
Cash = 50,000 THB
Outstanding loan principal = 5,000,000 THB
Employees = 0
Branches = 0 before business setup
Business assets = 0 before business setup
```

The player becomes responsible for the debt after a borrower defaults on a loan for which the player character signed as guarantor. The opening sequence and Character Creation flow are defined in `01_CHARACTER_AND_TRAITS.md`.

Players select a province, a Market Category and a procedurally generated Market Area. Use the [nationwide Market Area inputs](06_BALANCE_CONFIG_V1.md#nationwide-market-area-inputs--aum2-chg-035) and the [Location Selection](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#location-selection) flow. Daily Traffic measures the market size of each Area.

From **เกมใหม่**, the player opens the character setup screen and confirms name, gender and appearance. **เริ่มเกม** begins the Opening sequence. After the nine Starting Trait questions and result confirmation, the bank meeting sets the loan term (5 / 10 / 15 / 20 years), which determines financial difficulty. The player then chooses the first business. Each Market Area provides its generated competitor count.

## Core game principles

- The game has no fixed number of days and no mandatory ending after the debt is repaid.
- Repaying the 5,000,000 THB principal is an important milestone, not the end of play.
- Growth is driven by economic conditions and player decisions rather than experience levels that unlock systems on fixed dates.
- A player may progress from one small shop to multiple branches, multiple business types, employees, managers, and company-level operations.
- Results must be explainable through resources, market conditions, time, information, risk, actor capability, and player decisions.
- Market access is organized by province, Market Category and procedurally generated Market Areas; Traffic is the market-size input and must reconcile through the province → category → area hierarchy.
- The simulation must not secretly help the player win or punish the player to manufacture difficulty.
- There are no educational quizzes or knowledge scores.
- Economic concepts are surfaced after they arise naturally in gameplay.

## Examples of economic consequences

- Over-purchasing inventory reduces cash and increases spoilage risk.
- Under-purchasing inventory causes stockouts and lost sales.
- Raising price can increase margin per unit but reduce demand for price-sensitive segments.
- Lowering price can increase demand while reducing margin available for operating costs and debt service.
- Longer opening hours can increase sales opportunity while consuming stamina and utilities.
- Higher-rent locations can provide stronger traffic while increasing fixed costs.
- Stronger Market Areas can also attract more competitors, so higher daily Traffic does not automatically mean higher Store Demand.
- Market Area Traffic represents customer units passing through an area per day; Segment Traffic, Propensity and Weather are used to calculate Potential Market Demand before competition is applied.
- More competitors reduce the market share available to a standard undifferentiated shop.
- Advertising and Marketing Strategy subscriptions apply their specified effects without increasing underlying Market Area Traffic.
- Lower-cost equipment reduces startup investment but may have lower capacity, different utility usage, or a different service life derived from its configured depreciation rate.
- A profitable day can still end with lower cash if the business buys inventory, equipment, or repays principal.

## Continuous growth loop

```text
New Game Setup
Name / Gender / Appearance
↓
Opening story: debt + limited cash
↓
Character Creation: nine Starting Trait questions
↓
Bank meeting: confirm loan term / financial difficulty
↓
Business selection
↓
Business setup
↓
One small shop
↓
Stable daily cash flow
↓
Equipment upgrades / product expansion
↓
Improved shop performance
↓
Capital accumulation
↓
Relocation or additional branches
↓
Employees and delegation
↓
Managers and branch policies
↓
Multiple business types
↓
Company-level management
↓
Continued expansion
```

## Current development scope

CHG-033 sets the current build to cover one continuous career from the first shop through multiple branches, employees and appointed branch managers. The first shop can be a pork skewer, boxed meal or smoothie business. CHG-034/035 specify nationwide location selection, with a one-branch Bangkok run as the initial validation milestone. Company formation and company-level operations belong to a later development stage. See [Initial Playable Build](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#initial-playable-build) and [Readiness Audit §13](07_VERTICAL_SLICE_READINESS_AUDIT.md#13-next-implementation-readiness-gate-and-recommended-work-order).

## Player decision vs actor execution

The player is responsible for decisions such as:

```text
pricing
inventory quantity
business selection
location selection
equipment selection
opening hours
marketing action / campaign choice / target segment
borrowing
principal prepayment
investment
expansion
risk management
```

An actor is the character or employee who performs the work. Actor Traits affect execution, not strategic decisions.

Actor work includes:

```text
purchasing
preparation
production
cooking
customer service
negotiation
administration
market analysis
marketing campaign execution
staff coordination
```

The actor who actually performs an action supplies the Trait values used by the simulation.

## Organization architecture

The data model must support growth from the first shop onward without restructuring the core model.

```text
Player
Organization
Branches[]
Loans[]
Assets[]
Employees[]
InventoryByBranch[]
EquipmentByBranch[]
MarketStateByBranch[]
```

Initial organization state after the first business is created:

```text
Branches.length = 1
Employees.length = 0
Loans.length = 1
```

The same architecture must support:

```text
Branches.length > 1
Loans.length > 1
BusinessTypes > 1
```


## Specification precedence

For the **Ingredient / Recipe / Food Quality** system, `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` is the authoritative Source of Truth.

File `08` defines Ingredient Catalog structure, Ingredient Options, Recipe behavior, scoring and the Global Quality-Price Band. Its equipment contribution is the conditional SP03 +5 for the three approved Cold Press Products.

The executable V1 balance values that implement approved mechanics are stored in `06_BALANCE_CONFIG_V1.md`. The [CHG-062 Product Register](../data/CHG062/AUM2_Approved_Product_Register_CHG062.md) provides the 24 fixed Product Recipes. File 06 §§14, 19 and 20 provide the 77 Ingredient Options. Topping uses [per-cup Order Modifiers](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1) for the 10 Smoothie and 3 Bingsu Products, with six configured kinds and branch activation. Topping affects the delivered price and Inventory usage. Base Recipe quality and D01 use the base drink. First Slice has no separate Extra Egg feature. Packaging and Menu Promotion combine in ProductPreference before normalization. File 01 defines the 5% execution rates, fractional Preparation Waste and OPS retry. Fresh/Dry storage, Packaging, D01 Demand, accounting and Save rules follow their active canonical sections in files 02–08. Superseded formulas and state fields are not part of the active model.

## Specification files

- `00_PROJECT_OVERVIEW.md` — project purpose, global design principles, growth loop, and architecture.
- `01_CHARACTER_AND_TRAITS.md` — opening story, Character Creation, Trait mechanics, employee/manager Trait behavior, and Trait progression.
- `02_BUSINESS_MARKET_AND_WORLD.md` — business types, products, recipes, equipment, locations, customers, demand, market, inventory, weather, and events.
- `03_SIMULATION_AND_FINANCE.md` — debt, credit, liquidity, time, stamina, daily simulation, queue, accounting, and reports.
- `04_TECHNICAL_UI_AND_BUILD_SCOPE.md` — UI, save system, engine architecture, GameState, validation, balance testing, and implementation scope.
- `05_CURSOR_AGENT_RULES.md` — implementation rules for Cursor or another coding agent.
- `06_BALANCE_CONFIG_V1.md` — tunable Core V1 values used to make the first simulation executable; these values may be tuned through simulation/playtest without changing approved mechanics.
- `07_VERTICAL_SLICE_READINESS_AUDIT.md` — current completeness assessment, open-gap register and first-slice work order; includes the historical V3 audit.
- `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md` — authoritative Ingredient / Recipe / Food Quality system; overrides conflicting quality-system statements elsewhere.

## Change history and status

`AUM2_CHANGELOG.md` is the non-authoritative project maintenance record. It records previous wording, current wording, reasons, source references, and status. It does not define or override gameplay mechanics; the active specification files and their precedence rules remain authoritative. Every change to specification files `00`–`08` must follow Section 21 of `05_CURSOR_AGENT_RULES.md` and be recorded with a unique Change ID. Local Git version-control requirements are defined in Section 22 of that file.
