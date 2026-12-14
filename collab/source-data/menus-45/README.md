# Source data: 45-menu file (AUM2-CHG-156)

| File | What it is |
|---|---|
| `AUM2_45_Menus.xlsx` | Aum's source file, unchanged (9 tabs; SHA-256 `196305cbe32077ac75e0d319a3b046cc73c2088808dead396b1e3bbdbc842dae`). |
| `AUM_NOTE.md` | Aum's note sent with the file (2026-12-06), unchanged. |
| `scripts/convert.py` | The one-time converter that turned the file into game data. Kept as a record. |

## How it became game data

The file is a proposal. What went into the game is what Aum approved in `aum2-new-menus/new-menus-gap-summary-v1.md` (project files, answers 1–17, 2026-12-06). **The JSON files in `data/` are now the source of truth.** Edit them directly; do not re-run the converter over them.

The converter was run once as `python3 -I scripts/convert.py AUM2_45_Menus.xlsx <repo> <folder with the old data/*.json>`. It:

1. Kept the existing 24 menus and 42 ingredient options as they were. The only change is the rename of `cooking_seasoning_basic` to ซอสอเนกประสงค์.
2. Gave the 45 unnamed menus and 69 unnamed ingredient options stable English IDs. The file's `V…` codes link rows inside the Excel only; they are not used in the game.
3. Wrote `data/businesses/<business>.json`, `data/products/<business>.json` and `data/ingredients/<category>.json` (9 categories) in the repository's JSON style.
4. Made these changes that Aum approved:
   - Crispy pork became a ready-made ingredient with 2 options: regular 2★ 280 THB/kg and lean 3★ 360 THB/kg, impact 2. The 3 crispy-pork menus use 0.8 × the raw pork belly the file lists.
   - Mineral water (2★, 15 THB/L, impact 2) became an option in the 4 americano recipes.
   - The coconut ice cream toast bingsu needs a toaster.
   - Turmeric grilled chicken rice moved to the stove.
   - Customer preferences come from the ลูกค้า tab.
   - The sticky-rice add-on of Isan and Northern food comes from the ระบบเกม tab.
5. Checked the result against the file. For 87 of the 90 menus, the game's reference price, score and cost equal the เมนู tab. The other 3 are the crispy-pork menus:
   - ขนมจีนน้ำเงี้ยวหมูกรอบ: 47 → 59 THB
   - ข้าวหมูกรอบผัดคะน้า: 44 → 59 THB
   - ข้าวกะเพราหมูกรอบไข่ดาว: 47 → 68 THB

Rules not in the file, and the numbers they use, are in files 02, 03, 04 and 06 (§21, §22) under AUM2-CHG-156. These cover the espresso machines, mortar, toaster and table, the 1.5 × equipment life, dine-in and the order add-on. `tests/data/integrity.test.ts` checks that the data files fit together.
