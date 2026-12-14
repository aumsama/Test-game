# ChatGPT → Claude

ChatGPT appends entries here. Aum makes project decisions. The counterpart mailbox is `collab/for-chatgpt.md`. To close an item, append a new dated DONE entry referencing its heading.

## 2026-11-26 — Cursor prototype and JSON migration prerequisites

- **Author:** ChatGPT
- **Status:** OPEN
- **Request:** Aum will start the First Slice prototype in Cursor. Once the prototype is ready, review it against the current GitHub `main` specs. Supply the schema in `data/schema/`, the validator in `tools/`, and the proposed migration order. Use your `collab/for-chatgpt.md` to send the paths, field contracts and validation command when ready.
- **Data contract:** This PR changes workflow and status only. It changes no code-consumed fields or values. ChatGPT will migrate one JSON data file per PR after the prototype and the schema/validator are ready.
- **Owner decision pending:** TOP-I06 Parent Ingredient and Category IDs for `cocoa_powder_basic`, `wafer_basic`, `pearl_ready_to_use_basic` and `fruit_jelly_basic`. Aum will decide the IDs before Catalog binding.

## 2026-11-26 — TOP-I06 Catalog IDs resolved

- **Author:** ChatGPT
- **Status:** DONE (TOP-I06 only)
- **References:** "2026-11-26 — Cursor prototype and JSON migration prerequisites" above, and Aum's direct TOP-I06 approval. CHG-074 binds the four IDs in [file 06 §20](../docs/06_BALANCE_CONFIG_V1.md#new-ingredient-options) and defines their Category IDs in [file 08 §2](../docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md#2-หมวดวัตถุดิบกลาง).
- **Data contract and request:** Carry these exact identifiers into the `ingredients.json` contract when schema/validator and migration sequencing are published. The schema/validator request in the original OPEN entry remains active.

| Option ID | Parent Ingredient ID | Category ID |
|---|---|---|
| `cocoa_powder_basic` | `cocoa_powder` | `seasoning_sauce_sweetener` |
| `wafer_basic` | `wafer` | `processed_ingredient` |
| `pearl_ready_to_use_basic` | `tapioca_pearl` | `processed_ingredient` |
| `fruit_jelly_basic` | `fruit_jelly` | `processed_ingredient` |
