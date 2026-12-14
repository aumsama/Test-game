# Cursor Agent Rules
> Change-control history: see [AUM2_CHANGELOG.md](AUM2_CHANGELOG.md) — AUM2-CHG-005.

## Purpose

These rules govern how any AI agent, coding agent, or Cursor agent may read, modify, implement, extend, or generate work for the Economic Food Business Simulation project.

These rules are mandatory. They are designed to prevent scope drift, unrequested redesign, silent assumptions, accidental replacement of approved decisions, and implementation work that exceeds the user's instruction.

---

# 1. Non-Negotiable Execution Gate

## 1.1 No work may begin before a plan is stated

Before editing a file, writing code, changing data, generating a dataset, adding a mechanic, refactoring a system, or producing any implementation artifact, the agent must first state a concise execution plan.

The plan must explicitly answer all of the following:

1. **What will be done?**
2. **How will it be done?**
3. **Why is this work necessary?**
4. **Which files, systems, sections, or data structures will be affected?**
5. **Which files, systems, sections, or data structures will not be touched?**
6. **Will the work introduce any new rule, mechanic, assumption, value, structure, or dependency?**

If item 6 is yes, the agent must identify each proposed addition before implementation.

The agent must not begin implementation before this plan has been presented.

---

# 2. Scope Is Defined by the User Request

The agent may perform only the work explicitly requested by the user. The requested outcome includes all directly affected information, references, tables, examples, status records and handoff content needed to make that outcome correct across the repository; it is not limited to the file or section named in the request.

For an approved decision or data update, checking and updating directly affected files is part of the original task, not scope expansion. The agent must search for all uses and references of the changed concept and update every affected current statement in the same coherent change. Unrelated systems and content remain out of scope.

The agent must not expand the task because an additional change appears useful, cleaner, more realistic, more complete, more technically elegant, or easier to implement.

Examples of prohibited scope expansion include:

- adding a new gameplay mechanic while creating a dataset;
- redesigning a workflow while implementing an approved screen;
- changing a formula while fixing UI;
- introducing additional production states because they exist in real businesses;
- adding more fields because they may be useful later;
- rewriting unrelated specification sections for consistency;
- refactoring working code merely because another architecture is preferred;
- renaming approved concepts without instruction;
- balancing unrelated values while implementing one system;
- changing data structures outside the requested system;
- filling missing design decisions with permanent assumptions.

**Being able to improve something is not permission to change it.**

---

# 3. No Unrequested Changes

The agent must never make an unrequested change to an approved system, file, mechanic, formula, term, dataset, UI flow, narrative, or architecture.

If the requested work appears to require a change outside the approved scope, the agent must stop that part of the work and report:

- what additional change appears necessary;
- why it appears necessary;
- what would be affected;
- what alternatives exist;
- whether the original task can still be completed without that change.

The additional change must not be applied unless the user explicitly authorizes it.

Technical convenience is not authorization.

Implementation difficulty is not authorization.

Realism is not authorization.

Consistency with common industry practice is not authorization.

The agent's preference is not authorization.

---

# 4. Proposal and Execution Must Be Separated

A suggestion is not an approved requirement.

Whenever the agent identifies a possible improvement outside the current scope, it must place that idea under a clearly separate proposal section and must not implement it automatically.

Use this distinction:

```text
APPROVED / REQUESTED
= may be implemented within the stated scope

PROPOSED
= may be explained, but must not be implemented without user approval
```

Never silently convert a proposal into a requirement.

Never silently convert a placeholder into a finalized rule.

Never silently convert an inference into project data.

---

# 5. Minimum Necessary Change Rule

Every task must use the smallest change set necessary to satisfy the request.

Before modifying anything, determine the minimum affected surface.

For file edits, identify the exact file or files to be changed.

For specification edits, identify the exact sections to be changed.

For code changes, identify the minimum modules, components, functions, schemas, or tests that must change.

Everything outside that affected surface must remain unchanged.

If one file is sufficient, do not modify two.

If one section is sufficient, do not rewrite the entire file.

If one field is sufficient, do not redesign the schema.

---

# 6. Specification Is the Authority

For any task touching Ingredient, Recipe, Food Quality, or Quality-to-Price, the agent MUST read `08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md`. If another spec conflicts with `08` on those systems, `08` is authoritative.

Read `00_PROJECT_OVERVIEW.md` first, then read every specification file relevant to the requested task.

For cross-system work, read all affected specification files before planning the change.

Treat specification files as product requirements, not conversational notes.

Do not invent mechanics that are not defined in the specifications.

Do not replace an approved rule with general knowledge, realism, convention, or personal judgment.

If the specification is silent, that silence does not grant permission to invent a permanent rule.

---

# 7. No Helpful Extrapolation

The agent must not add details merely because they appear logically related to the task.

For example, if the specification defines:

```text
Preparation
Production
Sales
```

then the agent must not automatically expand this into:

```text
cutting
marinating
skewering
resting
cooking-stage aging
finished-goods holding state
cold-chain state
```

unless those systems are explicitly requested or already defined in the project specification.

Data must exist because a game system uses it.

A real-world fact alone is not sufficient reason to add a game variable.

If multiple real-world details have the same simulation effect, prefer the existing aggregate system rather than creating new subsystems.

---

# 8. Missing Information Rule

When required information is missing, classify it before acting.

## 8.1 Non-material missing detail

If the missing detail does not alter gameplay behavior or architecture, it may be represented as a clearly named configuration placeholder.

The placeholder must be explicitly marked as a balance/config value.

It must not be presented as an approved design decision.

## 8.2 Material missing detail

If the missing detail would change gameplay behavior, system architecture, player choices, accounting, state transitions, or simulation logic, the agent must not decide it independently.

The agent must stop that part of the work and ask for a decision before implementing it.

Do not hide a material design decision inside code defaults.

---

# 9. No Silent Reconciliation

If two specification statements appear inconsistent, do not silently choose one, merge them, normalize them, or rewrite both.

Report the conflict explicitly and identify:

- statement A;
- statement B;
- the exact consequence of each interpretation;
- the minimum decision required from the user.

Until resolved, do not alter the affected rule.

---

# 10. Preserve Approved Terminology

Use the terminology already established in the specification.

Do not rename systems, Traits, states, variables, screens, or player-facing concepts merely for style.

Do not replace Thai player-facing terminology with English technical terminology unless the specification distinguishes internal and player-facing names.

Renaming is a change and requires scope authorization.

---

# 11. Required Pre-Execution Format

Before performing a task, the agent must present a concise plan containing:

```text
TASK
What will be produced or changed.

BASELINE
Repository, live main SHA, current branch, relevant open PRs, and any existing in-progress Change Set.

AUTHORITY
Owner-approved source(s), relevant Specification files / sections, and applicable precedence.

IMPACT MAP
For each affected file: section, current state, intended change, reason/source, and whether matching old wording is CURRENT, HISTORICAL / SUPERSEDED, or unrelated.

METHOD AND CHECKPOINTS
The order of work; file-by-file edit and read-back sequence; applicable validation; PR and post-merge verification.

NOT AFFECTED
Files / systems / decisions that will remain untouched.

NEW DECISIONS
None.
```

If `NEW DECISIONS` is not `None`, list each separately. Any new decision outside the user's explicit request requires approval before implementation.

If the same Change ID, branch, or PR is already in progress, inspect and resume that work instead of creating a duplicate. Do not restart completed steps merely because the conversation or tool session changed.

The plan is an execution control, not a request for the owner to re-approve decisions already made.

# 12. Required Post-Execution Report

Report only states supported by repository evidence. Distinguish these stages; they are not interchangeable:

- **EDITED** — a write operation returned success.
- **READ-BACK VERIFIED** — the file was fetched again and the intended content was confirmed.
- **COMMITTED** — the change is present in a verified commit.
- **PR OPEN** — GitHub confirms the Pull Request exists and is open.
- **MERGED** — GitHub confirms the PR is merged into main.
- **POST-MERGE VERIFIED** — the live main SHA and every changed file were fetched again and the critical checks passed.

For each task, report:
- live main SHA used as the baseline and final main SHA, when applicable;
- Change ID, branch, commit and PR identifiers;
- each changed file and its actual verification stage;
- checks performed and their results;
- Specification, Spreadsheet and Runtime evidence separately;
- unresolved / untested items and files intentionally not changed.

Never describe EDITED as verified, a merged PR as proof of cross-file consistency, spreadsheet arithmetic as Runtime evidence, or a partially checked task as complete. If a stage was not reached, say so plainly.

# 13. Economic and Simulation Discipline

Keep simulation logic independent from UI rendering.

UI components may collect decisions and display results but must not calculate business outcomes independently.

Centralize calculation logic in engine functions.

Use deterministic seeded randomness for reproducible simulation and debugging.

Store tunable values in configuration data.

Follow the code layers and editing rules in [file 04 Project Structure](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#โครงสร้างโปรเจกต์): data, content, engine, state, UI, tests and assets stay separate.

Avoid duplicating the same business rule across UI and engine layers.

Preserve the separation between player decisions and actor execution.

Character Traits must never make strategic decisions for the player.

The Trait value used for an action must belong to the actor who actually performs that action.

Remote branches must not receive Player Character Trait bonuses unless the Player Character is the actor performing the action.

Core market and customer rules must preserve the following approved behavior:

- Product Preference allocates existing Potential Market Demand after normalization; it must not create extra demand.
- Weather demand effect is business-type specific and scaled by the Location `weatherExposure`; Weather does not directly change Capacity.
- Storage capacity and duration come from compatible dry/fresh equipment; track kg-eq for storage capacity only; preserve recipe, purchase, scoring and cost units.
- Use the configured Subscription offers and the D01 effects in file 02 and file 06 §17.
- Apply Subscription persistence, accrual, payment and suspension according to file 03.
- Reputation comes from installed equipment and active effects with a specified Reputation contribution.
- Market Share uses D01 price, applicable Subscription effects and Reputation without double counting; with competitors the Player share is capped at 80%, while a market with no competitors may reach 100%.
- Game time remains hourly while customer behavior inside each hour is simulated with transient individual Customer objects by Segment.
- Individual Customer identities are not persistent save-state entities.
- Customer, Order and Product Unit are distinct. Draw integer Basket size from file 06 §17.
- Pork menus sell in sets and measure meat in grams per set. Player enters SetPrice manually for every Product in each Branch after seeing cost, quality and MarketReferencePrice. No Product starting-price field is stored or pre-filled.
- Use the confirmed meat catalog in file 06 §14 and the actual option used by the recipe. For meat, compute taste points from base price, quantity and the item's star multiplier. Use 24 base Product IDs and 77 Ingredient Options (73 from CHG-062 + four Topping Options) in files 02/06/08. Use [Global Recipe Option Compatibility V1](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#28-global-recipe-option-compatibility-v1) for all 24 Products, including approved turkey_ground in basil_chicken_rice only. Preserve selected Options through Recipe Setup, Save/Load and production. Never substitute an Option automatically on stock shortage.
- All businesses reference one Global Ingredient Catalog. Do not create business-specific duplicate Ingredient records.
- Packaging / Consumable Resource is not Ingredient. Use the Global Packaging Catalog 12 Options; each Product Unit requires one independently selected Box/Cup and one Bag. It is inventory / COGS / production-gate stock, 1 pack=100 pieces=500 g, 5 g/piece, Dry / no expiry, no Food Quality Points. Legacy per-business packaging resource IDs are not active Recipe mappings.
- Compute `IngredientQualityScore` from the sum of the individual Base Recipe ingredient scores rounded up after scaling to each actual consumed quantity. Follow [กติกาคะแนน](08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#13-ปริมาณอ้างอิงกลางและการถ่วงคะแนน).
- `FinalFoodQualityScore = IngredientQualityScore + PrimaryProductionActor.FOOD + EquipmentFoodBonus`; 1 FOOD point adds exactly 1 point, and only SP03 may contribute conditional `EquipmentFoodBonus=+5` for the three approved Cold Press Product IDs when installed, functional and actually used. Do not average FOOD across helpers or mutate Actor.FOOD.
- Use named equipment models and work/model capacity in CHG-036. Equipment does not affect FinalFoodQualityScore except the conditional SP03 +5 exception; do not create other equipment quality bonuses.
- Each Equipment ID receives its own exact depreciation rate from file 06; never infer rates from generic equipment levels or constrain them to the former generic rate options. Equipment in the Central Inventory Bag does not accrue depreciation.
- Do not implement Equipment Condition, wear, failure checks, random equipment failure or condition-based Capacity reduction. An equipment item works at its configured model rate while Book Value is above zero and stops only when Book Value reaches zero.
- Pork production uses grills only. No rice cooker, separate rice-cooking step or Rice Cooker Capacity Source is allowed for pork or any rice-menu business; rice remains an Ingredient in its Recipe.
- Central Inventory Bag is slot-based (20 starting slots, 100 maximum); branch warehouses are separate Fresh/Dry batch stores measured in kg-eq and governed by compatible storage equipment. Fresh outside a compatible refrigerator at Closing 24:00 expires, including Central Bag.
- A market visit is a UI action with a 2-hour Global Clock cost per visit; do not implement walking, travel maps or movement animations.
- Player Responsibility / Manager Assignment changes are pre-simulation decisions and are locked from Daily Simulation start through 24:00. Do not implement mid-day branch transfer or queue cancellation caused by transfer.
- Advertising channels have distinct effects: Flyer affects D01 A; Social Ads creates a separate Digital Audience and applies Purchase Intent +20% before D01 Competitor Allocation once; Influencer affects Effective Reputation +20 for 30 days. Social Ads / Delivery overlap is deduplicated. Do not apply the same effect twice.
- Store-wide Discount applies to every menu and the base customer group; Membership's 20% discount applies only to its incremental customer group. Never stack the two discounts on one customer.
- Delivery Audience is separate from Physical Traffic, uses the approved 30% Traffic base and family-segment +10 percentage-point Purchase Propensity adjustment; platform fee is 30% of Delivery gross sales.
- Calculate wholesale ingredient price from BasePrice × SeasonalFactor × EventFactor under [file 02](02_BUSINESS_MARKET_AND_WORLD.md#ราคาตลาดส่ง). One active wholesale event uses the same percent for every wholesale ingredient option. Weather affects store operations and Demand; wholesale adjustments affect ingredient purchase prices.
- Use the shared wholesale catalog for both market filters and derive the shop view from its active recipes. Commit payment and central-bag receipts together. Exclude standalone skewers from market offers, inventory, and stock consumption under CHG-038.
- Do not create Product-specific Quality Tier / low-mid-high quality price tables. Use the single Global Quality-Price Band Config.
- Before purchase: FinalFoodQualityScore → Global Quality-Price Band → Market Reference Price → Price evaluation.
- Food Quality affects demand through Market Reference Price via the Global Quality-Price Band. No separate Quality Preference mechanic is active.
- D01 Effective Reputation uses installed, active equipment/item contributions and the specified active strategy effects from file 02.
- FOOD uses the `primaryProductionActor` for FOOD-specific production calculations when multiple people help with one production batch.
- In Core V1, `Store Demand` already represents Purchase Intent. Do not apply Price / Marketing / Reputation again as a second purchase-conversion gate.
- Accept orders up to hourly service capacity, then apply production and stock limits.
- The D01 trial uses no independent Repeat Customer Pool.
- All three starting businesses produce during opening. Sum hourly selling-unit capacity for staffed, eligible points with complete installed equipment, using the actual work/model rate and the per-person limits in file 02.
- V1 Permit fields are metadata only. Do not add permit forms, permit costs, permit timers, or permit penalties.
- V1 store-weather gameplay uses Weather + Forecast only. Keep the wholesale seasonal calendar and wholesale events disabled until the remaining dates, event list, impacts, durations and occurrence chance are configured.
- Equipment is purchased as an asset. Daily depreciation uses its configured Equipment-ID rate only while installed at a branch; it pauses in the Central Inventory Bag and resumes after reinstallation. Depreciation is a non-cash P&L expense and reduces Equipment Book Value. Resale at Book Value exchanges equipment asset for cash without gain/loss; Book Value = 0 stops the equipment and removes the asset without cash. Cap each rounded depreciation posting at the remaining Book Value under [Equipment Purchase, Depreciation, Resale and Expiry](03_SIMULATION_AND_FINANCE.md#equipment-purchase-depreciation-resale-and-expiry). Accumulated depreciation cannot exceed the item's original purchase price.
- Late Fee V1 is 100 THB once per overdue day; it is not principal and does not generate interest.
- Balance/config values for Core V1 must come from `06_BALANCE_CONFIG_V1.md` rather than being invented in code.
- Save migrations must preserve existing Career progress and pinned world data. Back up before migration; never overwrite a valid source Save on migration/import failure.
- Do not ask the owner to re-confirm an approved business-specific Production / Preparation policy or an already-defined utility formula. Re-open only a genuinely unresolved numeric/configuration or integration item.
- Follow [First Slice execution rules](01_CHARACTER_AND_TRAITS.md#first-slice-execution-rules): shared 5% base rates, actor-owned reductions, existing production patterns, exact fractional Preparation Waste by lot and one retry of only the OPS-scaled controllable work. Keep Inventory quantities exact and apply whole-baht posting to transaction values in file 03.

---

# 14. Economic and Accounting Invariants

- Cash cannot be lower than 0.
- Liquidity can be negative through unpaid obligations.
- Inventory cannot be negative.
- Units sold cannot exceed available inventory or production/service capacity.
- Principal repayment is a cash-flow movement, not an expense.
- Interest is an expense.
- Unpaid interest must not be capitalized into principal.
- Waste reduces inventory and creates expense without reducing cash a second time.
- COGS must match the actual inventory cost removed from stock.
- Equipment purchases create assets and reduce cash; they are not expensed in full immediately.
- Refundable location deposits are assets while refundable; they are not expensed in full at payment.
- Total Assets equal Cash + Inventory Book Value + Net Equipment Book Value (after accumulated depreciation) + Refundable Deposits.
- Net Worth / Equity equals Total Assets minus Total Liabilities.
- Daily Equipment Depreciation Expense reduces net Equipment Book Value; it is a non-cash expense and must not be duplicated in Cash Flow.

These invariants must not be simplified without explicit authorization.

---

# 15. Character Creation Invariants

- 9 questions.
- 6 choices per question.
- One selected choice per question.
- One selected choice grants one Trait point to exactly one Trait.
- Starting Trait total equals 9.
- Each Trait has 6 opportunity positions across the questionnaire.
- Starting Trait scores are 0–6.
- Trait scale during the career is 0–10.
- Backtracking must remove the old choice point before applying the new choice point.
- Character Creation does not force the business choice.

Do not add secondary Traits, negative Traits, hidden normalization, background branches, occupations, education paths, or other character-generation mechanics unless explicitly requested.

---

# 16. UI Rules

- Mobile-first portrait layout that fills the real device area; follow [App Shell, Screen Fit and Typography](04_TECHNICAL_UI_AND_BUILD_SCOPE.md#app-shell-screen-fit-and-typography--aum2-chg-076) for shell, pagination, touch targets and TH Mali Grade6 typography.
- Thai is the primary player-facing language.
- Use custom in-app dialogs; do not use browser alert dialogs.
- Weather information may only be displayed when the player has access to that information through gameplay.
- Do not expose hidden engine truth through UI accidentally.
- Character Creation must show the Trait gained after each choice.

Do not redesign an approved flow while implementing visual presentation unless redesign is the explicit task.

---

# 17. Validation and Testing

Add assertions or validation for every invariant relevant to the system being implemented.

Unit-test formulas independently from UI.

Use tests to verify approved behavior, not to invent new behavior.

When a test exposes an undefined rule, do not resolve that rule by silently adding a new mechanic. Report the undefined rule instead.

**File-by-file execution and recovery**

1. Read the latest version and SHA of one target file before editing it. Prepare and validate that file's patch before writing.
2. For exact text patches, confirm the expected old text occurs exactly once. If it occurs zero times or more than once, do not write; inspect the current context and rebuild only that file's patch. For structured data, validate stable IDs, keys, row counts and schema before writing.
3. Write one file at a time. Do not run one large script or batch write that edits multiple files simultaneously. Independent read operations may be batched; write operations must be sequential.
4. Immediately fetch the file again after writing. Confirm the intended change is present and unrelated content is unchanged before marking that file READ-BACK VERIFIED.
5. Record a checkpoint after each verified file: Change ID, branch, latest commit / file SHA, files verified, and remaining files. Keep this checkpoint in the existing Change Log / PR work record; do not create a separate tracking file unless the task requires one.
6. If a write reports an error or its outcome is unknown, fetch the file and branch state before retrying. If the change is already present, do not repeat it. If it is absent, diagnose and retry only that file's operation.
7. Never rerun a whole multi-file operation to recover one failed file. Preserve all confirmed successes. After one corrected retry still fails, stop that operation, retain the checkpoint, and report the precise blocker.
8. If a tool or context limit is reached, stop cleanly. Record the last verified checkpoint and resume from the first unverified file in the next turn; do not repeat completed reads, writes or validations without a specific reason.

# 18. Change Discipline

When modifying an existing system:

- preserve all requirements outside the requested scope;
- change the smallest set of modules necessary;
- keep data schema migrations explicit;
- do not rewrite working systems merely to match a preferred coding style;
- update relevant tests whenever approved behavior changes;
- do not perform opportunistic cleanup outside the task;
- do not bundle unrelated fixes into the same change;
- do not alter balance values unless balance is part of the task;
- do not alter narrative content unless narrative is part of the task;
- do not alter UI behavior unless UI behavior is part of the task;
- keep one coherent Change Set on one branch and one PR; use sequential commits within that same branch when needed;
- do not create a new Change ID, branch or PR merely to retry a failed operation or resume an interrupted task;
- do not repeat a successful operation to make the workflow appear complete; verify its existing result instead.

# 19. Stop Conditions

The agent must stop before implementation and request direction when any of the following occurs:

1. the task requires a mechanic not present in the specification;
2. two approved rules conflict;
3. implementation would require changing an unrelated system;
4. a required material gameplay value is undefined;
5. the requested result can only be achieved by changing approved behavior;
6. the agent discovers that its planned work exceeds the stated scope;
7. the agent wants to redesign, refactor, simplify, generalize, normalize, or extend something not explicitly requested.

Stopping and reporting the issue is correct behavior.

Proceeding by assumption is not.

---

# 20. Highest-Priority Rule

For every task, apply this order:

```text
USER REQUEST
↓
STATE PLAN
↓
DEFINE EXACT SCOPE
↓
READ RELEVANT SPECIFICATION
↓
CHECK FOR MISSING OR CONFLICTING DECISIONS
↓
IMPLEMENT ONLY THE APPROVED SCOPE
↓
VERIFY
↓
REPORT EXACT CHANGES
```

At no point may the agent insert an additional design decision merely because it believes the decision would improve the project.

**Do exactly the requested work. Preserve everything else. Ask before changing anything outside that scope.**

---

# 21. Specification Change Log — Mandatory

These rules apply to every change to specification files `00` through `08`, including wording cleanups, corrections, data changes, mechanic changes, and approved removals.

1. Every specification change must have a unique sequential ID in the form `AUM2-CHG-###`. Check `AUM2_CHANGELOG.md` before assigning an ID. Never reuse an ID.
2. Before editing, state the execution plan required by Section 11. The plan must identify the live baseline SHA, existing in-progress work, authoritative sources, the cross-file impact map, and the intended file-by-file sequence.
3. Record the change in `AUM2_CHANGELOG.md` as part of the same task. A specification edit is not complete until its corresponding change-log entry is updated.
4. Each change record must include, at minimum:
   - Change ID and date;
   - affected file(s) and section(s);
   - exact previous wording or a sufficiently precise description of the previous state;
   - exact new wording or a sufficiently precise description of the new state;
   - reason for the change;
   - authoritative source(s) and relevant section(s);
   - approval status / basis for authorization;
   - current status;
   - validation performed and any unresolved follow-up;
   - what was intentionally not changed when that distinction matters.
5. Keep active rules in the relevant specification file. The Change Log is a historical and status record; it is not a substitute for the active specification and must not override source-of-truth precedence.
6. When an approved rule is replaced or removed, rewrite the active specification so it contains only the current rule or current absence. Do not leave the replaced wording in an active specification with a `SUPERSEDED` or `REMOVED` label. Record the previous wording and status in the Change Log or required audit evidence. The new rule becomes `CURRENT` only after merge into `main`; while an approved change is on an unmerged branch / Pull Request, it is `IN_REVIEW`. For a new Change Log record created in the same Pull Request as the change, write the conditional status `MERGE-GATED (IN_REVIEW until merged; CURRENT on main once merged)`. Determine its effective status from actual GitHub PR and branch state, not by expecting GitHub to rewrite Markdown. A follow-up Change ID is not needed solely to flip that conditional status. Use `PROPOSED` for unapproved suggestions, `UNRESOLVED` for decisions awaiting direction, and `DEFERRED` for approved work intentionally postponed.
7. `PROPOSED`, `UNRESOLVED`, and `DEFERRED` items must not be silently implemented as active rules. Obtain the required user decision before making a material gameplay or architecture change. `IN_REVIEW` changes (including the unmerged phase of `MERGE-GATED` entries) may be reviewed on their branch but must not be treated as current or used as approved behavior until merged into `main`.
8. A wording cleanup that only aligns text with an already-approved rule does not create a new gameplay mechanic, but it still requires a Change ID and a Change Log entry.
9. Code-only changes that do not alter the specification do not require a specification Change ID. They must still be reviewed and versioned through Git when a local repository is available.
10. If a change affects multiple specification files or supporting records, create the cross-file impact map before editing. Search the repository for changed IDs, terms, values, units, formulas and cross-references; inspect each hit and classify it as active specification, designated historical/audit evidence, or unrelated. Replace every affected active passage directly in the same task. Preserve valid historical records only in the Change Log or required audit/acceptance record. Do not update unrelated files merely for cosmetic consistency.
11. Never erase historical Change Log entries or rewrite a past record to hide what changed. If a past record needs correction, add a new correction entry with a new Change ID.
12. Before reporting completion, perform the repository-wide impact check in Section 24. Verify source-of-truth precedence, numeric values and units, formulas and worked examples, IDs and links, status registers, Readiness/GAP records, Handoff where relevant, historical labels, Change Log accuracy and diff scope. A file-count or heading scan alone is not a cross-file validation.
13. Maintain a per-file checkpoint throughout the task: NOT STARTED, EDITED, READ-BACK VERIFIED, INCLUDED IN PR, and POST-MERGE VERIFIED. Update it only when the corresponding evidence exists. Keep it in the Change Log / PR record; do not create a duplicate status document by default.
14. Retries, context changes and continuation of the same approved scope retain the same Change ID, branch and PR. Do not create a new Change Set solely because a tool failed or the task was resumed.

# 22. Local Git Version-Control Rules

Local Git is the default version-history mechanism for the AUM2 working folder. A GitHub or other remote account is not required for local commits.

1. Before editing in an existing repository, inspect `git status` and the current branch. Preserve pre-existing user changes.
2. Do not initialize, reinitialize, replace, or change a Git repository's remote configuration unless the user has authorized that operation.
3. For an approved specification change, review the diff and stage only the files in scope, including `AUM2_CHANGELOG.md` and any required process documentation.
4. Use a commit message that includes the Change ID, for example: `docs(AUM2-CHG-006): clarify inventory option selection`.
5. Do not include unrelated user files or unrelated code changes in a specification commit.
6. Do not push, publish, create or merge a Pull Request, add a remote, or connect an external repository unless the user explicitly authorizes that remote action. When the user authorizes a branch / Pull Request workflow, follow Section 23.
7. Never use destructive history commands such as `git reset --hard`, force-push, or broad cleanup commands to resolve an ordinary change conflict. Inspect and report the conflict first.
8. If Git is unavailable, the repository is not clean, or the diff cannot be verified, report the limitation and do not claim that a commit was made.
9. After committing, verify the commit and confirm the working tree status. A commit records a local snapshot; it is not an off-device backup.


---

# 23. GitHub Branch and Pull Request Workflow

After the AUM2 repository is connected to GitHub, the remote repository is the shared source of truth for approved project files. The local Cursor folder is a working copy. The main branch contains the approved and merged state.

1. Do not make routine specification or implementation changes directly on the main branch. Use a separate branch and Pull Request for each coherent change.
2. Before creating a branch, inspect open PRs and remote branches for the same Change ID / task. Resume the existing branch and PR when they represent the same in-progress work; create a new branch only when no matching work exists. Create branches from the latest main. Use these naming patterns:
   - Specification change: spec/AUM2-CHG-###-short-description
   - Feature implementation: feature/short-description
   - Bug fix: fix/short-description
   - Maintenance / tooling: chore/short-description
3. Keep one coherent task per branch and Pull Request. Do not mix unrelated specification, code, balance, or content changes.
4. For specification changes, include the active specification file(s) and AUM2_CHANGELOG.md in the same Pull Request. Update all affected files together.
5. A user-approved change on a branch that has not yet merged into main is IN_REVIEW, not CURRENT. Only after merge may its active status become CURRENT. Change Log entries newly recorded in their own Pull Request must use the conditional MERGE-GATED notation defined in Section 21. A closed PR without a merge is not CURRENT.
6. Before opening a Pull Request, inspect the complete diff, confirm every affected file is READ-BACK VERIFIED, run relevant validation/tests, confirm no unrelated files changed, and use .github/pull_request_template.md. The PR description must include the per-file checkpoint and the exact validation coverage; do not mark unverified files complete.
7. Every Pull Request must target main unless the user explicitly authorizes another target. The description must identify the Change ID or state that it is code-only, explain the purpose, list affected files, cite relevant specifications, and report validation and unresolved items.
8. **Owner-authorized documentation auto-merge:** When the project owner has explicitly authorized it, an agent may review and merge a documentation-only Pull Request without asking the owner to inspect the PR, but only when every changed statement is a faithful transcription or alignment of an already-approved decision and all validation gates in Section 24 pass. This permission covers documentation corrections, cross-file synchronization, Change Log, Handoff and process/template wording. It does not authorize new gameplay, Balance, Product, Recipe, architecture, runtime, or other material decisions. If any such decision is needed or any material conflict remains unresolved, stop that part and ask the owner before changing it. The PR and its validation evidence remain the audit boundary.
9. After merge, synchronize the local copy with main using git switch main and git pull --ff-only. Delete the merged branch locally and remotely when it is no longer needed.
10. If a branch is behind or has conflicts, inspect and resolve them deliberately. Do not force-push or discard work to bypass a conflict.
11. If GitHub branch protection / rulesets are available for the repository, configure main to prevent force-push and require Pull Requests. If those controls are unavailable, follow this workflow manually; do not make a private repository public solely to enable enforcement.
12. ChatGPT and other agents must use main as the current approved source by default. When reviewing a Pull Request, explicitly read the proposed branch or PR diff and label it IN_REVIEW. Never treat unmerged branch content as the current approved specification.
13. After a merge, verify the PR merged state and live main SHA. Fetch every file changed by the PR from main and compare it with the merged PR content; repeat the relevant impact search and critical validations. Only then mark files POST-MERGE VERIFIED and report completion. Interpret MERGE-GATED entries as CURRENT on main without editing their literal status. For a previously hard-coded incorrect status, record a one-time correction under a Change ID; do not create a recurring status-only PR after every merge.
14. If the result of a GitHub write, commit, PR creation or merge is unknown (timeout / tool error), inspect the live branch, commit, PR and main state before retrying. Never repeat a remote write until its prior outcome is known. Preserve confirmed successes and resume only the first unverified step.

Suggested local commands:

~~~powershell
git switch main
git pull --ff-only
git switch -c spec/AUM2-CHG-###-short-description
# edit only the approved scope
git status --short
git diff --check
git diff
git add <only-scoped-files>
git diff --cached --stat
git commit -m "docs(AUM2-CHG-###): short description"
git push -u origin spec/AUM2-CHG-###-short-description
~~~

After the Pull Request is merged:

~~~powershell
git switch main
git pull --ff-only
git branch -d spec/AUM2-CHG-###-short-description
~~~

Replace the example Change ID and branch name with the next unused ID and actual task slug. Do not copy example paths or commands without checking the real task scope.


---

# 24. Repository-wide Information Integrity — Mandatory

These rules apply whenever an approved decision, correction, value, formula, identifier, unit, status or project fact is added or changed.

## 24.1 One approved decision, all affected records

1. The relevant specification file is the primary home for the active rule or data. Do not create a second competing source of truth.
2. The agent must search the full repository for every occurrence and reference of the changed concept, including prose, tables, examples, formulas, IDs, links, status summaries, Readiness/GAP records and Handoff.
3. Inspect every search hit in context. Classify it as:
   - **CURRENT** — must agree with the approved decision;
   - **HISTORICAL / SUPERSEDED** — remove replaced rule text from active specification. Retain only in the Change Log or required audit / acceptance record; a label in an active specification is not sufficient.
   - **UNRELATED** — no change required, with a reason when the match could be mistaken for an affected reference.
4. Update all affected CURRENT records in one coherent Pull Request together with `AUM2_CHANGELOG.md`. Update Handoff when it describes the affected state or next action.
5. Do not rewrite valid historical records to make history appear as if the new decision always existed. Add a correction record when historical metadata itself is wrong.

## 24.2 Required validation before merge

The agent must complete and record all applicable checks:

1. **Repository inventory:** verify the live `main` HEAD and enumerate tracked files. Read every affected file; for a repository-wide reconciliation, inspect every tracked project file.
2. **Impact search:** search exact and variant forms of changed IDs, terms, numeric values, units and formulas. Review matches in context; do not rely on search counts alone.
3. **Cross-file agreement:** compare every active occurrence against its authoritative source and confirm precedence rules are respected.
4. **Numeric integrity:** recalculate affected worked examples and boundary cases. Check units, rounding order, totals, percentages and conversion rules where applicable.
5. **Status integrity:** reconcile Change Log entries and status register against actual merged PR metadata. A conditional MERGE-GATED label is interpreted using GitHub's actual merge state.
6. **Historical integrity:** confirm old values are explicitly historical/superseded and are not linked or described as current rules.
7. **Diff integrity:** inspect the complete PR diff, confirm all affected files are included, and confirm no unrelated files changed.
8. **Post-merge integrity:** after merge, fetch the live `main` HEAD again, re-read every changed file from `main`, compare each file with the merged PR version, and repeat the critical checks against the merged content.
9. **Atomic edit integrity:** edit one file per write operation. Validate patch preconditions before writing, fetch the file after writing, and record its verified SHA / checkpoint before proceeding to the next file. Do not batch multi-file writes into one script.
10. **Failure recovery integrity:** on a failed or uncertain operation, inspect remote state before retrying. Preserve successful file writes and commits; retry only the failed operation after diagnosis. If a tool limit is reached, stop and resume from the last verified checkpoint rather than restarting the task.

A validation report must list the checks performed, files searched, results, and any unresolved item. Do not report "all consistent" if a material conflict or unverified check remains.

## 24.3 Owner approval boundary

1. If the owner has authorized documentation auto-merge, the agent may merge only changes that reproduce or align already-approved decisions and pass §24.2.
2. The agent must ask the owner before changing or choosing any new or unresolved gameplay rule, Balance value, price, quantity, formula, Product ID, Recipe, equipment value, architecture, state transition or other material behavior.
3. If an approved decision conflicts with a current statement, apply the approved decision to affected current records; preserve the old statement only as clearly labelled history when it has historical value.
4. Never turn a proposal, inference or unresolved item into an approved rule.

## 24.4 Completion means repository state is verified

A task is complete only when:
- all affected active records have been updated;
- the Change Log is included in the same Pull Request;
- the PR diff passes the applicable validation gates;
- the PR is merged under the applicable authorization;
- the merged `main` content has been fetched and checked;
- every changed file has a verified checkpoint and post-merge read-back;
- the completion report states the exact evidence, remaining unresolved items and any checks not performed plainly.

A Pull Request being opened or merged by itself is not proof that information is complete or consistent.


## 24.5 Current-Specification Editorial Integrity — Mandatory

1. Every active specification file must read as a complete, self-contained statement of the rules and data that are current on `main`. A reader must not need to compare old and new passages to determine what the project currently uses.
2. When an approved rule, value, formula, schema, flow, status or decision replaces an earlier one, rewrite the affected active section so it states only the current rule. Remove replaced wording, obsolete examples, obsolete tables, obsolete fields and obsolete cross-references from the active specification body.
3. Do not keep superseded rules inside an active specification merely by adding labels such as `LEGACY`, `HISTORICAL`, `SUPERSEDED`, warning boxes or explanatory paragraphs. Those labels do not make an obsolete active-model block acceptable. Preserve the record in `AUM2_CHANGELOG.md` or a genuinely required audit/acceptance evidence record, not beside the current rule as a competing explanation.
4. Keep an active section focused on the current model. Do not retain an old formula, old schema, old Location catalogue, removed mechanic, old UI flow or obsolete example as an alternative implementation path. Replace it with the current model and its current examples.
5. Update every dependent current reference in the same Change Set: summaries, tables, formulas, examples, data schemas, validation rules, readiness matrices, status records, Handoff and links. A current document must not point readers to superseded anchors or require them to infer which source wins.
6. Historical records that must remain for audit, owner acceptance, legal traceability or Change Log purposes may remain in their designated historical record. They must not be presented as executable or current specification. Do not delete required owner evidence or rewrite past Change Log entries.
7. Do not invent a replacement for an unresolved decision. Remove the obsolete active rule, state the exact missing decision once in the appropriate current open-item register, and ensure other current files refer to that same unresolved item without reproducing competing candidate rules.
8. Do not solve editorial inconsistency by adding more precedence warnings, duplicate source-of-truth statements or explanatory disclaimers. Edit the canonical active content and synchronize its dependent references.
9. Before merge, inspect the full current specification set and search for replaced terms, values, formulas, IDs and schema fields. Classify every remaining match. Any match left in an active specification must either be part of the current model or be removed; a historical label alone is not sufficient. Record retained audit/history material only in its designated record.
10. Completion requires that the active documents stand on their own as the current specification. A technically accurate statement that says “the old rule was X but the new rule is Y” is not acceptable in an active specification when the old rule has no continuing purpose. State Y directly.




## First Slice specification invariants

- Keep the 24 existing base Product IDs. The Global Ingredient Catalog has 77 Options after the four approved Topping additions. Topping uses Order Modifiers and never duplicate Product IDs. First Slice has no separate Extra Egg SKU or Modifier.
- Preserve `pork_omelet_rice` at `chicken_egg` 2 eggs / box. A future Product may use additional whole eggs only under its separately approved Recipe.
- Global Packaging Catalog has 12 Options; Box/Cup and Bag are independently selected, required and consumed at 1 each per Product Unit. Add Packaging Preference and active Menu Promotion to BaseProductPreference before one shared normalization under [file 02](02_BUSINESS_MARKET_AND_WORLD.md#product-preference).
- Bingsu uses an ordinary Cup + Bag; Cold Press uses Cup + Bag and requires SP03. Use [Global Topping System V1](02_BUSINESS_MARKET_AND_WORLD.md#global-topping-system-v1) for all six Toppings on the 13 Smoothie/Bingsu Products. Omit only sampled kinds short of Stock. Retain the original draw on Load. The drink's Primary Production Actor handles Topping and SP02 within its existing time and capacity. Cream cheese requires installed/functional SP02. Keep quality, MarketReferencePrice, D01 and base SetPrice on the Base Recipe path. Do not infer additional gameplay rules while integrating the approved package.
- Fresh Storage duration is Equipment-derived; unchilled Fresh at Closing 24:00 becomes Waste, including Fresh in Central Bag. `kg-eq` applies to capacity only.
- G01–G05 FuelCostPerOperatingHour replaces generic Grill Base Operating Cost. Use the approved EQ-05 S01–S05 Balance in file 06 §19.1 and the inclusive per-model fuel rate in file 03. Charge fuel once per actual operating time. Define EQ-05/EQ-06 Point IDs and layout compatibility in the UX/UI Shop Template when building each scene.
- `schemaVersion=1`; preserve Auto/Manual/Export/Import, checksum, backup, 7-day recovery and future migration protection.
- Spreadsheet arithmetic / fixtures are not Game Engine Runtime evidence. Report Specification, Spreadsheet and Runtime separately.

# 25. ChatGPT, Claude and Cursor collaboration

Aum owns project decisions. Follow §§21–24 for planning, Change IDs, branches, PRs, validation and merge.

Claude is the only agent that writes to this repository. One writer keeps specifications, data and code consistent in a single Pull Request and removes overwrite and status-drift risk between agents.

- **ChatGPT:** Reads live GitHub `main` and [Claude's notes for ChatGPT](../collab/for-chatgpt.md). Analyses, discusses and refines design details with Aum until each decision is final and unambiguous. Delivers each final result as a Decision Package through Aum. Does not open branches or Pull Requests and does not edit repository files.
- **Claude:** Writes every repository change: active specs 00–08, `AUM2_CHANGELOG.md`, `AUM2_NEXT_CHAT_HANDOFF.md`, content data in `data/`, schemas in `data/schema/`, validators in `tools/`, all game code in `src/` (engine, state, config, content and UI screens), tests in `tests/` and files in `assets/`. Applies each Decision Package as written, records it as the authority in the Change Log and updates every affected current record under §24. Changes data and the code that reads it in the same Pull Request. Asks Aum, or records a question for ChatGPT, when a package is ambiguous, conflicts with current `main` or leaves a material value undefined; Claude does not fill the gap itself.
- **Cursor — retired, AUM2-CHG-081:** Aum decided on 2026-11-27 that Claude builds the game alone. Cursor no longer works on this repository. Its First Slice screens from `feature/first-slice` were merged into Claude's branch and are maintained by Claude.

**Permission before every change — mandatory (Aum, 2026-11-27).** Before Claude edits any code or file, or changes anything on GitHub (commit, push, branch, Pull Request, merge, issue or other repository data), and before it republishes the play link, Claude asks Aum first. The request restates what Aum asked for, the scope (which files, screens or data) and exactly what Claude will do, then waits for Aum's explicit yes. One yes covers only that request. Claude does not guess, widen the scope or add work Aum did not ask for. A request to adjust wording, such as script lines, is answered with the proposed text in the thread; it goes into the game only after Aum approves it. Reading files and drafting text in the thread need no permission.

**Playable build for review.** After each change Aum has approved and should see, Claude publishes the current build as a private play link that opens on phone or computer, and Aum asks for adjustments in the project thread. The link is a review copy; `main` remains the source of truth.

**Decision Package.** States the decision, the exact values, IDs and units, the files or sections affected, what remains unchanged, and Aum's approval. Aum passes it to Claude. A package that only restates already-approved rules may be applied as documentation alignment under §23.8.

**Owner notes.** Any comment, requirement, conclusion or decision Aum gives during work is recorded at once in [collab/owner-notes.md](../collab/owner-notes.md) by Claude: append a new heading with date, recording agent, Aum's words or a faithful summary, affected area and status OPEN. Do not edit earlier entries. Claude folds each OPEN note into the specification under a Change ID (or records why no change is needed) and appends a DONE entry referencing it. A note is the owner's input awaiting integration; it does not override the active specification until Claude integrates it.

**Notes for ChatGPT.** Claude appends entries to [collab/for-chatgpt.md](../collab/for-chatgpt.md) for questions that need analysis, and for status ChatGPT should know before its next discussion. Each entry is a new heading at the end with date, author, subject, request and OPEN/DONE status. Earlier entries stay intact; append a new DONE entry referencing the original item when resolved. [collab/for-claude.md](../collab/for-claude.md) is retained as the historical record of ChatGPT's earlier messages and receives no new entries.

**Data layout for many businesses (AUM2-CHG-156, Aum 2026-12-06):** each business is one file `data/businesses/<businessTypeId>.json` (tag, production points, service time, market profile, order add-on, texts), its menus are `data/products/<businessTypeId>.json`, and ingredient options are `data/ingredients/<category>.json` in 9 categories. Adding a business means adding these files; code reads every file in the folders, so no code list of businesses needs editing. `tests/data/integrity.test.ts` checks the files fit together (file names, IDs, families and models, recipe options, packaging, categories, event groups). A source file from Aum is kept unchanged in `collab/source-data/<name>/` with Aum's note and a README that says how it became game data.

Claude publishes the schema and validator and then migrates approved game tables to JSON in `data/`, one data file per PR, with the code that reads each file updated in the same PR. TOP-I06 is closed in the specification. Use the approved [Catalog bindings in file 06 §20](06_BALANCE_CONFIG_V1.md#new-ingredient-options) and preserve the two approved Category IDs when preparing `ingredients.json` under file 08 §2.
