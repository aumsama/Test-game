# Owner notes (Aum)

Comments, requirements, conclusions and decisions Aum gives during work. Claude and Cursor append entries here as soon as Aum says them; nobody edits earlier entries. Claude folds each OPEN note into the specification under a Change ID and appends a DONE entry. See file 05 §25.

Entry format:

```text
## YYYY-MM-DD — short subject
- Recorded by: Claude | Cursor
- Aum said: exact words or faithful summary
- Affects: file / screen / system
- Status: OPEN | DONE (Change ID or reason)
```

## 2026-11-26 — UI shell, screen fit, font and language
- Recorded by: Claude
- Aum said: use the code-layer idea from the mobile-game-builder pack with data read from JSON; do not use its Menu → Play → Result shell; screen fits the real device and the 2:3 ratio means the shop scene viewport, not the screen; TH Mali Grade6 for the whole game; Thai only for the first version; write these into files 04/05 before Cursor starts.
- Affects: files 04 and 05
- Status: DONE (AUM2-CHG-076)

## 2026-11-26 — Image intake rules in GitHub
- Recorded by: Claude
- Aum said: images are created on the computer; Cursor may pull them; the rules for bringing images in should be written in GitHub, not only in chat.
- Affects: file 04, `.cursor/rules/aum2.mdc`
- Status: DONE (AUM2-CHG-077)

## 2026-11-26 — Cursor builds the player flow, Claude builds the rest
- Recorded by: Claude
- Aum said: Cursor should be used to really start building what the player sees, from entering the game, pressing to start, choosing a character, going into the cutscene and onward; the skeleton, engine and other parts that can run anywhere are Claude's.
- Affects: file 05 §25, file 04 toolchain, `.cursor/rules/aum2.mdc`, Handoff
- Status: DONE (AUM2-CHG-078)

## 2026-11-26 — Cursor UI scope for New Game → Opening Scene
- Recorded by: Cursor
- Aum said: merge latest main into feature/first-slice; Cursor work is player-facing screens only; leave existing src/engine and src/config .mjs alone for Claude; run npm install and npm run dev; start from TitleScreen and build title → new game → character create (name/gender/portrait) → start → opening scene per file 04 New Game Setup and file 01 Opening Scene / Character Creation; all Thai in src/content/th.ts; missing images use empty frames with image codes; do not guess — put engine/data needs under PR #83 Engine requests; push and update the PR description before stopping each day.
- Affects: src/ui/, src/content/, tests/ui/, PR #83
- Status: DONE (AUM2-CHG-081) — Cursor's screens were merged into the game through PR #88.

## 2026-11-26 — Separate documents from game code
- Recorded by: Claude
- Aum said (Decision Package via Cursor): keep one repository but put specs, Change Log, Handoff and document READMEs in `docs/`; keep `collab/`, `data/`, `src/`, `assets/`, `tests/`; `npm run build` must publish only the game; no gameplay or First Slice behaviour changes.
- Affects: repository layout, file 04 "โครงสร้างโปรเจกต์", Cursor rule, PR template
- Status: DONE (AUM2-CHG-079)

## 2026-11-26 — After CHG-079: Cursor sync and delete legacy .mjs
- Recorded by: Cursor
- Aum said: CHG-079 / PR #86 is merged; tell Cursor to merge latest main into its branch, delete the old .mjs files, then continue screens.
- Affects: feature/first-slice, legacy `src/**/*.mjs` and `tests/**/*.mjs`, PR #83
- Status: DONE (AUM2-CHG-081) — Cursor's branch was merged; no `.mjs` files remain in `src/` or `tests/`.

## 2026-11-27 — Continue next system
- Recorded by: Cursor
- Aum said: ต่อไป
- Affects: Equipment Purchase screen after ตั้งชื่อร้าน (file 04)
- Status: DONE (AUM2-CHG-080, AUM2-CHG-081) — equipment is bought in Shop Overview and Decoration Mode instead of a separate screen.

## 2026-11-27 — Dark brown stage, soft cream cards, no pattern
- Recorded by: Cursor
- Aum said: ขอเป็นสีน้ำตาล มืดๆ ไม่มีลาย และสีของการ์ดข้อมูล ไม่เอาสีขาว เป็นสีครีมโทนอ่อนๆได้
- Affects: `.app-frame` stage (plain dark brown, no dots/stripes), card/paper cream in `src/ui/styles/global.css`
- Status: DONE (AUM2-CHG-081) — this is the current look: plain dark brown stage, soft cream cards.

## 2026-11-27 — Soft mid-blue stage + white cards
- Recorded by: Cursor
- Aum said: ไม่เอา ไม่สวย ลองคิดใหม่ว่าสีไหนจะเหมาะ และไม่ดูจืดชืด จนเป็นสีเดียวกับการ์ด หรือไม่ก็ปรับสีการ์ด (reject dark brown; rethink contrast vs cards)
- Affects: stage + card surfaces in `src/ui/styles/global.css` — soft mid-blue atmosphere, crisp white cards
- Status: DONE (superseded) — replaced by the later dark brown stage and soft cream cards.

## 2026-11-27 — Dark brown stage background
- Recorded by: Cursor
- Aum said: ไม่เอาอ่ะเเปลี่ยนสีเป็นน้ำตาลเข้ม (reject cool dark navy stage; want dark brown)
- Affects: `.app-frame` stage tokens in `src/ui/styles/global.css`
- Status: DONE (AUM2-CHG-081) — current stage colour.

## 2026-11-27 — Darker background behind cards
- Recorded by: Cursor
- Aum said (on ตั้งชื่อร้าน, cards nearly same colour as background): คือ สีพื้นหลังกับการ์ดข้อมูลเนี่ยมันแทบจะเป็นสีเดียวกันเลย ปรับสีพื้นหลังใหม่ให้ดูมีมิติมากกว่านี้ เอาเป็นสีเข้มขึ้นโทนมืดหน่อย
- Affects: `.app-frame` / screen background in `src/ui/styles/global.css`; keep card/paper colour
- Status: DONE (AUM2-CHG-081) — dark brown stage behind cream cards.

## 2026-11-27 — Keep current UI, continue next system
- Recorded by: Cursor
- Aum said: ทำระบบต่อไปเลย ยึด UI นี้ไว้ก่อน
- Affects: current blue–slate theme in `src/ui/styles/global.css` is the baseline for new screens; next screens are Location Selection and shop naming (file 04)
- Status: DONE (superseded) — Location Selection and Shop Naming were built; the blue–slate theme was later replaced by the dark brown stage and cream cards.

## 2026-11-27 — No yellow/orange palette
- Recorded by: Cursor
- Aum said: สีพื้นหลังอุบาทมาก เปลี่ยน ห้ามเอาโทนเหลือง ส้ม อะไรแบบนี้ ไม่เอาเลย มันไม่มีเกมไหนใช้แบบนี้
- Affects: `src/ui/styles/global.css` colour tokens and every surface that used yellow/orange/cream
- Status: DONE (AUM2-CHG-081) — no yellow/orange surfaces; Aum later asked for soft cream cards, which are kept.

## 2026-11-27 — Game-style visual design
- Recorded by: Cursor
- Aum said: ออกแบบ UI พื้นหลัง กล่องข้อความ ปุ่มและการ์ดต่างๆ ให้มันสวย และดูดี สมกับเป็นเกมหน่อย
- Affects: `src/ui/styles/global.css` (all screens), Title screen logo
- Status: DONE (AUM2-CHG-081) — game-style header, buttons and cards on every screen; Title uses the Siam Foodventure logo.

## 2026-11-27 — Opening Scene debt panel and dialogue text
- Recorded by: Cursor
- Aum said (pointing at the debt panel "ยอดเงินต้นคงเหลือ 5,000,000 บาท" and the bank dialogue in tap 12): ห่างเกินไป และไม่เว้นบรรทัด และตัวใหญ่เกินไป
- Affects: `src/ui/styles/global.css` type scale, debt panel spacing, `DialogueBox` paragraph spacing
- Status: DONE (AUM2-CHG-081) — implemented in the merged UI; later dialogue-card rules are recorded in the entries below.

## 2026-11-26 — Mobile typography and survey cards
- Recorded by: Cursor
- Aum said: ช่องว่างระหว่างบรรทัดห่างมาก ควรชิดกัน; ตัวหนังสือเล็กมากเมื่อเทียบกับจอ เกมเล่นบนมือถือ ไม่มีความบาลานซ์; ไม่ต้องแสดงตัวอักษร A–F บนการ์ดตัวเลือก (ใช้กำกับข้อมูลเท่านั้น); เพิ่มความหนาของฟอนต์มะลิ; เมื่อเนื้อหายาวจนเลื่อนได้ ไม่ต้องแสดงแถบ scroll
- Affects: `src/ui/styles/global.css` typography roles, survey choice cards, all scrolling screens
- Status: DONE (AUM2-CHG-081) — implemented in the merged UI.

## 2026-11-26 — Continue player UI after Opening Scene
- Recorded by: Cursor
- Aum said: ทำต่อเลย
- Affects: Starting Traits survey, bank repayment plan UI, first business choice UI, PR #83
- Status: DONE (AUM2-CHG-081) — Starting Traits survey, bank plan and business choice are in the game.

## 2026-11-27 — Equipment purchase follows the approved shop design
- Recorded by: Claude
- Aum said: Claude, not ChatGPT, is the one allowed to edit the files; fix the old equipment section in file 04 that conflicts with the approved Shop Overview and Decoration Mode design.
- Affects: file 04 "Equipment Purchase and Installation"
- Status: DONE (AUM2-CHG-080)

## 2026-11-27 — Claude builds the game alone
- Recorded by: Claude
- Aum said: Cursor doesn't look like it can manage any more; asked whether Claude or Cursor is more effective, then chose "Claude ทำคนเดียว". Aum wants to open the game and play it live, see the screens, and order changes on the spot.
- Affects: file 05 §25, `.cursor/rules/aum2.mdc`, Handoff, all of `src/`
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Cursor-recorded UI notes folded in
- Recorded by: Claude
- Aum said: (the OPEN entries recorded by Cursor on 2026-11-26 and 2026-11-27 about typography, colours, cards and continuing the player flow)
- Affects: `src/ui/styles/global.css` and the screens merged from `feature/first-slice`
- Status: DONE (AUM2-CHG-081) — implemented in the merged UI code; no specification change needed.

## 2026-11-27 — Screen must not scroll; province list scrolls alphabetically
- Recorded by: Claude
- Aum said: the screen doesn't fit the device and moves up and down with every swipe; it should stay still and fit a real phone. The province page should be a list you scroll down to pick from, sorted alphabetically.
- Affects: `src/ui/styles/global.css` app frame, Location Selection province step, file 04 "Dense content"
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Dialogue cards: same height, no quotation marks, one paragraph
- Recorded by: Claude
- Aum said: make all the speech cards the same height, because when they differ the scene moves up and down and it gives a headache. The dialogue itself needs reworking later; for now remove all quotation marks, and where a card has two sentences join them into one paragraph.
- Affects: `DialogueBox` styles, `src/content/th.ts`, `src/content/survey.ts`, file 01 Presentation rules
- Status: DONE (AUM2-CHG-081). Script rewrite itself still to come from Aum.

## 2026-11-27 — Ask before every code, file or GitHub change
- Recorded by: Claude
- Aum said: add a rule: before editing code, always ask first and restate the scope of the instruction and what it asks for; no guessing. Editing files and data on GitHub also needs permission every time.
- Affects: file 05 §25
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Apply the edited script and a document-style plan screen
- Recorded by: Claude
- Aum said: put the edits from the doc "บทและข้อความในเกม AUM2" into the game (item 1), and make the repayment-plan choice full screen like a real financial document that still fits the game, one plan per page with a next button, explained in plain standard Thai (item 2). Approved as "ข้อ 1 + ข้อ 2".
- Affects: `src/content/` (th, survey, bankBusiness, location), Opening, Survey intro/question/result and Bank screens, `src/ui/styles/global.css`, file 01
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Full-screen scenes, smaller dialogue card, no swipe movement
- Recorded by: Claude
- Aum said: fix TAP 14 to "เงินเก็บฉันทั้งชีวิต"; the dialogue card is too big; the screen looks odd with dark strips; when background pictures go in they must fill the screen and fit the picture size sent; the screen must not move up and down with a finger swipe.
- Affects: `src/content/th.ts`, `src/ui/styles/global.css`, `src/ui/lockPageScroll.ts`, play-link page, files 01 and 04
- Status: DONE (AUM2-CHG-081). The black bar with the time and X/share buttons is the Claude app's viewer, not the game.

## 2026-11-27 — Dialogue card smaller still; hint on the last line
- Recorded by: Claude
- Aum said: the card is still too big; make the text a little smaller, put the tap-to-continue on the same line as the text at the right; if the last line is full, shrink the text of that card only so it fits.
- Affects: `DialogueBox`, `src/ui/styles/global.css`, files 01 and 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Tap hint fixed on the card's 3rd line
- Recorded by: Claude
- Aum said: the tap button sat too high; it belongs on line 3 of the 3-line card every time, also when the text is only 1 or 2 lines, not following the text.
- Affects: `DialogueBox`, `src/ui/styles/global.css`, file 01
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Survey looks like a form; scroll only inside cards
- Recorded by: Claude
- Aum said: the survey header and footer must stay still instead of moving with the finger; it should look more like a survey form; long content scrolls inside the survey frame without moving the buttons or header; redesign the header so it is not plain text on the background. Standard for every design: when content is long, scroll inside that card, never the whole screen.
- Affects: survey question and result screens, `FormHeader`, `src/ui/styles/global.css`, files 01 and 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Apply the scroll-inside-card standard to every screen
- Recorded by: Claude
- Aum said: make the other five screens follow the same standard.
- Affects: Character Creation, Bank plan document, Business Selection, Location Selection, Shop Naming, `FormHeader`, `src/ui/styles/global.css`, file 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Menu and Recipe Setup screen
- Recorded by: Claude
- Aum said: go on to the next part (approved scope: pork-shop Menu and Recipe Setup per file 04, wholesale as a placeholder), and approved the new short labels.
- Affects: `MenuRecipeScreen`, `src/content/menu.ts`, `App`, `setBranchRecipe`, tests, file 04, Handoff
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Wholesale Market screen
- Recorded by: Claude
- Aum said: start (approved scope: Wholesale Market per file 04 with filters, list, item detail, 7-day chart and cart), and approved the new short labels.
- Affects: `WholesaleMarketScreen`, `FormHeader`, `src/engine/market.ts`, `src/content/market.ts`, `PackagingLot.location`, `App`, tests, file 04, Handoff
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Save system (auto-save on every screen)
- Recorded by: Claude
- Aum said: make a save system because opening the game always starts over; chose "เซฟทุกหน้าจอ" on the decision card. Manual Save, Export/Import and 7-day snapshots are out of this round.
- Affects: `src/state/save.ts`, `App`, `TitleScreen`, `src/content/th.ts` (title confirm and damaged-save labels, pending Aum's OK on wording), tests, file 04, Handoff
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Sell Price and Branch Hours screens
- Recorded by: Claude
- Aum said: "โอเค ต่อไป", then approved the scope (Sell Price and Branch Hours per file 04, market exit leads there, holding page for Daily Preparation) and the new labels.
- Affects: `SellPriceScreen`, `BranchHoursScreen`, `src/engine/pricing.ts`, `src/content/pricing.ts`, `Branch.allowedHours` / `schedule`, `App`, tests, file 04, Handoff
- Status: DONE (AUM2-CHG-081)

## 2026-11-27 — Save kept per account on the play link
- Recorded by: Claude
- Aum said: had to start over again because เล่นต่อ did not work; approved moving the save to the play page's per-account database ("โอเค") and asked what this means for future saves and other devices.
- Affects: `src/state/cloudSave.ts`, `src/state/save.ts`, `App`, tests, play link capabilities (db, user), file 04, Handoff
- Status: DONE (AUM2-CHG-081)

## 2026-11-28 — First batch of owner images, game name Siam Foodventure
- Recorded by: Claude
- Aum said: process the zipped images as agreed and ignore extra equipment not in the list; keep `.webp`; one equipment image serves both the card and the shop scene; use the Siam Foodventure cover and logo and that game name; sticky rice images later (empty frame for now); confirmed fridge_04 and cabinet_02 matches.
- Affects: `assets/catalog/**`, `assets/scenes/title_cover.webp`, `assets/ui/game_logo.webp`, `TitleScreen`, `GameImage`, Decoration Mode, `ShopScene`, file 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-28 — Images on menu, market and price screens; Shop Overview fix; market exit
- Recorded by: Claude
- Aum said: "ต่อไปล่ะ", approved adding image slots to the menu, market and price screens, asked to fix Shop Overview whole-screen scroll too, and to add a button that leaves the market back to Shop Overview.
- Affects: `MenuRecipeScreen`, `WholesaleMarketScreen`, `SellPriceScreen`, `ShopOverviewScreen`, `src/ui/imagePaths.ts`, `src/content/market.ts` (`goPricing`, awaiting Aum's OK on wording), `App`, CSS, file 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-28 — Compact screens and slot-based menu
- Recorded by: Claude
- Aum said: "แต่ละหน้าที่จัดมันใช้พื้นที่เปลืองมากเลย ... เน้นการใช้พื้นที่ให้คุ้มค่า" for Shop Overview, Menu and Market; asked for mockups first; asked for one slot per recipe ingredient with "+" between and a picker on tap; then "เอาตามนี้" to the mockups and new labels.
- Affects: `FormHeader` (all form screens), `ShopOverviewScreen`, `ShopScene` (`pan`), `MenuRecipeScreen`, `WholesaleMarketScreen`, `src/content/menu.ts` (`choose`, `pickSlotTitle`), CSS, file 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-28 — Recipe slot text inside boxes, ความอร่อย / ความน่าซื้อ, green tick
- Recorded by: Claude
- Aum said: put the ingredient name in the box and show the recipe amount while empty (a filled slot shows only the chosen name, no grams); the picker should say what each option adds, using the single word "ความอร่อย" (no "คะแนน"); boxes and bags show "ความน่าซื้อ"; selections should not turn blue but show a green tick in the middle, on every screen.
- Affects: `MenuRecipeScreen`, `src/content/menu.ts`, `src/content/pricing.ts`, CSS (all selection states), file 04
- Status: DONE (AUM2-CHG-081)

## 2026-11-28 — Opening hours inside Shop Overview
- Recorded by: Claude
- Aum said: use two drop-down fields instead of hour chips; then, since it is only two fields, it should live in the shop page rather than its own screen; confirmed the mockup and the Sell Price button **กลับหน้าร้าน**; asked whether files need updating (file 04, Changelog, owner-notes; area hour data unchanged).
- Affects: `ShopOverviewScreen`, `App` (Branch Hours and prep holding screens removed), `setBranchHours`, new-game `schedule` default, `src/content/pricing.ts`, CSS, file 04
- Status: DONE (AUM2-CHG-081)


## 2026-11-28 — Bring document statuses up to date after PR #88
- Recorded by: Claude
- Aum said: merge PR #88, then "ทำเลย ให้ทุกอย่างเป็นปัจจุบัน" — make every status in the documents current.
- Affects: Change Log status table and records for CHG-075–081, Handoff status list, owner-notes statuses
- Status: DONE (AUM2-CHG-082)

## 2026-11-28 — Wider slot cards, names never cut
- Recorded by: Claude
- Aum said: widen the cards so names show in full, lower the name strip, then move the letters up so the space above and below is equal.
- Affects: recipe slot CSS, file 04 recipe-slot description
- Status: DONE (AUM2-CHG-083)

## 2026-11-28 — Slot cards on wider screens
- Recorded by: Claude
- Aum said (screenshot from a wider screen with cut names): the other screen size was not fixed. Approved making the cards grow with the text size.
- Affects: recipe slot CSS, file 04 recipe-slot description
- Status: DONE (AUM2-CHG-083)

## 2026-11-28 — Owner image batch 2: sticky rice, shop themes, kitchen background
- Recorded by: Claude
- Aum said: sent Web.zip (sticky rice, 18 shop scenes = 3 businesses × 6 themes, kitchen background) and the correct black sticky rice image; painted items are each shop's basics and the empty front-counter space is for the grills; theme switch costs 2,000 THB each time; the kitchen picture is the background of every screen; start on ไทยอบอุ่น with names ไทยอบอุ่น / มินิมอลคาเฟ่ / ลอฟต์ / เรโทร / ทรอปิคอล / ริมทะเล; frames over the background must be opaque.
- Affects: `assets/`, `ShopScene`, `DecorationModeScreen`, `src/config/shopThemes.ts`, `src/config/shopTemplate.ts`, `src/engine/theme.ts`, GameState `shopThemeId`, CSS, files 04 and 06
- Status: DONE (AUM2-CHG-084)

## 2026-11-29 — Even image margins, lighter bank scene
- Recorded by: Claude
- Aum said: images load slowly and look different sizes; edit the image files directly so every picture has the same minimal border, convert the bank image to .webp and delete the large file.
- Then (11:47): preload every picture as soon as the game opens.
- Affects: `assets/catalog/**`, `assets/intro/`, `BankPlanScreen`, `App`, `src/ui/imageManifest.ts`, `src/ui/preloadImages.ts`, files 01 and 04
- Status: DONE (AUM2-CHG-085)

## 2026-11-29 — Wholesale Market v2
- Recorded by: Claude
- Aum said: shorten market rows and put − / + on each row so items go straight into the cart; the item detail shows the item's information (description from the docs, price trend) without the quantity and add-to-cart controls. From mockups: pastel blue/purple steppers, stand-out chips, one text colour for descriptions, sticky rice described by kind (not "นึ่ง"), price with the word "ราคา" above the stepper, row pictures as tall as the row, one pastel purple card as tall as the picture with no frames inside, star centred in its chip. Approved round 5 at 15:24. 15:33: removed the taste chip from the market (taste depends on each menu's amount).
- Affects: `WholesaleMarketScreen`, `src/content/market.ts`, CSS, files 04 and 06
- Status: DONE (AUM2-CHG-086)

## 2026-11-29 — Selling day
- Recorded by: Claude
- Aum said: the game must keep date and time; no TV news (the player knows the weather on waking); pork propensity uses the trial set; stamina as the docs say, tune in playtest; no "จำลอง" in the game — **เปิดร้าน**, **ขายของวันนี้**; date "1 ม.ค. 69"; **เงินคงเหลือ** not "เงินสดปลายวัน"; summary tabs **ผลประกอบการ** / **การเงิน**. Approved the scope with "โอเคทำมาเลย". 17:00: sleep gives +20 an hour instead of +10.
- Affects: `src/engine/day.ts`, `src/engine/demand.ts`, `src/config/market.ts`, GameState, `ShopOverviewScreen`, new `SellingDayScreen` / `DaySummaryScreen` / `StatusBar`, `src/content/day.ts`, files 02, 03, 04, 06
- Status: DONE (AUM2-CHG-087)

## 2026-11-29 — Docs use the current game terms
- Recorded by: Claude
- Aum said: merge PR #95, then bring the old wording in the docs up to date; approved the listed scope and marking CHG-082–087 as current ("ตามนั้นเลย").
- Affects: files 01, 02, 03, 04, Changelog, Handoff
- Status: DONE (AUM2-CHG-088)


## 2026-11-29 — Stock screen
- Recorded by: Claude
- Aum said: build the stock screen next ("เอาข้อ1ก่อนตามที่บอกหน้าคลังสินค้า"); Packaging takes 100 pieces = 1 kg in the dry cabinet; the shop sells from the warehouse only; "move all" into a full fridge/cabinet moves what fits and leaves the rest in the bag; remove the **อุปกรณ์ในร้าน** card from Shop Overview (not important); keep **พอขายได้วันนี้** so players can plan; use the proposed **เปิดร้าน** refusal. 18:24: call the bag **กระเป๋า** everywhere (not "กระเป๋ากลาง"), empty bag **ยังไม่มีของในกระเป๋า**, and make everything under the shop scene one continuous card (separate cards are tiring to look at). 18:57: the shop scene goes in the same single card, at its real proportion, not stretched; leave empty space empty; don't move what is already settled. 19:03: the card should reach down to the bottom bar, with the buttons at the bottom.
- Affects: new `src/engine/storage.ts`, `src/engine/day.ts`, `src/config/packaging.ts`, new `StorageScreen`, `ShopOverviewScreen`, `BottomNav`, `src/content/storage.ts`, files 02, 04, 06
- Status: DONE (AUM2-CHG-089)

## 2026-11-29 — Advertising and marketing
- Recorded by: Claude
- Aum said: of the open topics, do the ones the docs already decide first ("งั้นก็ทำในส่วนที่มีข้อสรุปแล้วมาก่อน") — advertising and marketing; fix the CHG-090 status inside the next feature PR, not a separate one; approved the mockup, its texts, the scope, Influencer paid in cash at once and Delivery sharing the shop's grill, stock and order-taking capacity ("โอเคเอาตามนี้เลย").
- Affects: new `src/engine/marketing.ts`, `src/config/marketing.ts`, `src/engine/demand.ts`, `src/engine/day.ts`, GameState, new `MarketingScreen`, `ShopOverviewScreen`, `DaySummaryScreen`, `src/content/marketing.ts`, `src/content/day.ts`, files 02, 03, 04, 06
- Status: DONE (AUM2-CHG-091)

## 2026-11-29 — Theme fee line and replacing storage
- Recorded by: Claude
- Aum said: approved the CHG-091 texts ("ก็ตกลงไว้ก่อน"); then "เอาตามนั้นเลย" to: the theme fee shows as **ค่าตกแต่งร้าน** in that day's summary, and a smaller fridge / cabinet moves what no longer fits to the bag while Fresh days drop to the new fridge's limit — both in one change.
- Affects: `src/engine/storage.ts`, `src/engine/installation.ts`, `src/engine/theme.ts`, `src/engine/day.ts`, GameState, `DaySummaryScreen`, `src/content/day.ts`, files 02, 04, 06
- Status: DONE (AUM2-CHG-092)

## 2026-11-29 — Debt status (Game Over phase 1)
- Recorded by: Claude
- Aum said: do Game Over phase 1 and the rear-counter / shelf equipment (22:27); then "เริ่ม 1 ให้เสร็จเลย" (22:33) to phase 1 as proposed: count consecutive overdue days on the bank loan, show **สถานะหนี้** with the file 03 status and **ค้างมา N วัน** in the Daily Summary; effects, Game Over screen and options wait for numbers. Equipment waits for Aum's item list, prices, effects, upgrade levels and images.
- Affects: `src/config/market.ts`, `src/engine/day.ts`, GameState, `DaySummaryScreen`, `src/content/day.ts`, files 03, 04
- Status: DONE (AUM2-CHG-093)

## 2026-11-30 — Rear-counter and shelf equipment, Shop Upgrade
- Recorded by: Claude
- Aum said: recommend the items; place by surface type; effects are fixed values carried by the item and stated as the item's own change ("ลดของเสียตอนเตรียม 2%", not from X to Y); nothing that repeats what the base scene already has (no prep table, storage boxes, cash register or skewer tray); usable by every business, with options to choose; options must really fit their point; approved the 24-model list and made the images; two-level Shop Upgrade; "เอาตามนี้" to the mockups, texts and electricity values.
- Affects: `src/config/equipment.ts`, `src/config/shopTemplate.ts`, new `src/engine/upgrade.ts`, `src/engine/day.ts`, `src/engine/demand.ts`, `src/engine/storage.ts`, GameState, `ShopOverviewScreen`, `DecorationModeScreen`, `DaySummaryScreen`, `src/content/equipment.ts`, `src/content/day.ts`, `assets/catalog/items/`, files 02, 04, 06
- Status: DONE (AUM2-CHG-094)

## 2026-11-30 — Finance screen (Game Over phase A)
- Recorded by: Claude
- Aum said: propose the Game Over numbers, then "ลองดูตามนี้" with simple wording; explanations in full sentences, one continuous paragraph per card, tight spacing; card titles as a coloured band (pastel indigo, black, larger); the first debt is **หนี้ค้ำประกัน**; **สินเชื่อ** instead of กู้เพิ่ม, Aum's own explanation, 1-year term, slider; emergency money 10,000 / 30,000 / 50,000 within 60 days with Aum's text; highlight the loan terms, daily payment and debt status; "โอเค เอาตามนี้" and **เริ่มเลย** on the scope card. Phase B (restructuring, forced sale, Game Over screen) comes later.
- Affects: `src/config/market.ts`, new `src/engine/bank.ts`, `src/engine/day.ts`, GameState, new `FinanceScreen`, `BottomNav`, `ShopOverviewScreen`, `App`, `DaySummaryScreen`, new `src/content/finance.ts`, `src/content/day.ts`, files 03, 04
- Status: DONE (AUM2-CHG-095)

## 2026-11-30 — Header redesign and full-screen cards
- Recorded by: Claude
- Aum said: every card should fill the screen with no background showing, and use the new header from the mockup (Shop Overview and Finance); "ทำตามเลยโอเค" (07:32 BKK) to the restated scope.
- Affects: `GameHeader` (Status Bar merged in, `StatusBar` removed), `ShopOverviewScreen`, `FinanceScreen`, `src/content/day.ts`, `src/ui/styles/global.css`, file 04
- Status: DONE (AUM2-CHG-096)

## 2026-11-30 — New header on form screens; "เงินในบัญชี"
- Recorded by: Claude
- Aum said: make mockups for the remaining screens (08:22); then "1. ป้ายเงิน เปลี่ยนเป็น เงินในบัญชี ละกัน 2. ก 3. ตามนั้น" (08:51): money tags read เงินในบัญชี (including the first screen, Business Select); the Daily Summary header shows the real current values with the summary date as a tag; the six screens follow the mockup. Then (09:00) status cells label on top / value below in one tile colour lighter than the header, and the summary date moved into the first results card; (09:14) "ทำเลยและเพิ่มหน่วยเป็นบาทด้วย": ต้นทุนขาย listed by item and บาท on every cost row.
- Affects: `GameHeader`, `StorageScreen`, `MarketingScreen`, `MenuRecipeScreen`, `WholesaleMarketScreen`, `SellPriceScreen`, `DaySummaryScreen`, `App`, `src/engine/production.ts`, `src/engine/day.ts`, GameState (`unitCogsByItem`, `cogsByItemExact`, `DayReport.cogsItems`), `src/content/day.ts`, `src/content/market.ts`, `src/content/bankBusiness.ts`, `src/ui/styles/global.css`, file 04
- Status: DONE (AUM2-CHG-097)

## 2026-11-30 — Debt restructuring, forced sale and Game Over (Game Over phase B)
- Recorded by: Claude
- Aum said: "โอเค ตามที่แนะนำ" to eight recommendations (keep NEG; move every past-due amount into the guarantee debt; a Finance card the player accepts; the ban covers bank credit only; seizure starts at bad debt; Game Over uses "cannot restructure now"; Daily Summary first; Game Over Screen with เริ่มใหม่ only); the offer should not last until day 90 and timings should suit play, not realism; approved 1–7 / 8–20 / 21–30 (offer) / 31+ bad debt, seizure every 7 days, credit +1 per 5 paid days, no bank credit for 60 days after restructuring; restructuring usable again after a 60-day wait ("เอาตามนี้" to the mockups); **เริ่มเลย** on the scope card.
- Affects: `data/economy.json`, `src/config/market.ts`, new `src/engine/debt.ts`, `src/engine/bank.ts`, `src/engine/day.ts`, GameState (`Traits.NEG`, `LoanState.dailyPrincipalThb / lastRestructureDay`, `DayReport` seizure fields, `gameOver`), `FinanceScreen`, `DaySummaryScreen`, new `GameOverScreen`, `App`, `src/content/finance.ts`, `src/content/day.ts`, new `src/content/gameOver.ts`, styles, files 03, 04, 06
- Status: DONE (AUM2-CHG-098, PR #116)

## 2026-11-30 — Location Selection: three Tier cards
- Recorded by: Claude
- Aum said: every area card of a tier has the same data, so show one card per tier with a counter (0/N, then 1/N) and no three-column switch; prepare a branch list because more branches will come; competitor count is random from the range and cannot be chosen; "โอเค" to the mockups and the restated scope.
- Affects: `LocationSelectScreen`, `src/engine/marketAreas.ts`, `src/engine/index.ts`, GameState (`branchAreaIds`), `App`, `src/content/location.ts`, `src/ui/styles/screens/location.css`, file 04
- Status: DONE (AUM2-CHG-099, PR #117)

## 2026-11-30 — Market from the ตลาด tab; pricing from the Menu screen
- Recorded by: Claude
- Aum said (play-link comment): open the market from the bottom menu, not from the recipe screen, and go back like other screens; "ตามที่แนะนำ" to the scope; the market does not need ไปตั้งราคาขาย; Sell Price opens from the Menu screen ("หน้าเมนู"); "เริ่มเลย".
- Affects: `BottomNav`, `ShopOverviewScreen`, `FinanceScreen`, `WholesaleMarketScreen`, `MenuRecipeScreen`, `App`, `src/engine/day.ts` (`marketEntryRefusal`), `src/content/market.ts`, `src/content/menu.ts`, file 04
- Status: DONE (AUM2-CHG-100, PR #118)

## 2026-11-30 — Faster selling clock; buy the same as last time
- Recorded by: Claude
- Aum said: the selling clock is too slow; wants a button that buys the same list as before instead of adding items one by one ("เหมือนจดไว้แล้วยื่นให้ร้านจัดให้"); "ไม่ต้องให้เลือกหรอก เอา 0.5 ไปตลอดนั่นแหละ"; "โอเค" to the mockups and the restated scope.
- Affects: `SellingDayScreen`, `WholesaleMarketScreen`, `src/engine/market.ts` (`lastWholesaleCart`), `src/engine/index.ts`, `src/content/market.ts`, file 04
- Status: DONE (AUM2-CHG-101, PR #119)

## 2026-11-30 — Larger text across the game
- Recorded by: Claude
- Aum said: make text a bit larger, body closer to heading size and headings a little larger; proportional so nothing is too small; the +12% mockup was too large; "โอเค ประมาณนี้" to the +6% mockup.
- Affects: `src/ui/styles/shared/base.css` (role sizes), label-based sub-sizes in screen and shared styles, Finance and Game Over fixed sizes, status cell weather, file 04
- Status: DONE (AUM2-CHG-102, PR #120)

## 2026-11-30 — Startup loading screen
- Recorded by: Claude
- Aum said (phone screenshot): at the start the font looks abnormally bold and not มะลิ, and the game-name logo is missing; chose "มีหน้าโหลด"; "โอเคเอาตามนี้" to the mockup.
- Affects: `src/ui/startupLoad.ts`, `StartupLoadingScreen`, `App`, `src/content/th.ts`, `src/ui/styles/screens/title.css`, file 04
- Status: DONE (AUM2-CHG-103, PR #121)

## 2026-11-30 — Delivery sales by menu
- Recorded by: Claude
- Aum said: the Delivery sales should show what they came from; "โอเคเห็นด้วย" to keeping the top menu table combined and adding a per-menu table in the Delivery card; align the rows, add units (ชุด/บาท), rename ค่าแพลตฟอร์ม to ค่าบริการแพลตฟอร์ม and ขายไม่ได้เพราะของหมด to ของไม่พอขาย.
- Affects: `src/engine/day.ts`, GameState (`DayProgress.delivery.byProduct`, `DayReport.deliveryProducts`), `DaySummaryScreen`, `src/content/day.ts`, `day-summary.css`, files 03 and 04
- Status: DONE (AUM2-CHG-104, PR #122)

## 2026-11-30 — Marketing screen fee wording
- Recorded by: Claude
- Aum said: "ก็เปลี่ยนให้มันเหมือนกันเลย" (make the Marketing screen say ค่าบริการแพลตฟอร์ม like the Daily Summary).
- Affects: `src/content/marketing.ts`
- Status: DONE (AUM2-CHG-105, PR #123)

## 2026-11-30 — Player characters
- Recorded by: Claude
- Aum said: players pick a character (pose 01) on Character Create; the character appears in the office scene (02, carrying a box), the bedroom (03, looking at the phone; also while the phone rings), the bank call (04) and after the call (05). 21 male and 10 female for now, more later. One full-body character at a time with a counter like 1/21, swiped. Placement A: Aum's values, dialogue box overlapping the feet so the character does not look like it floats. Redesign Character Create without wasted space; no green tick; no frame the same colour as what is behind it; gender options are real buttons, brown before picking, the picked one turns blue / pink and the other fades; men and women the same height. Approved 22:52 BKK ("เออ").
- Affects: `assets/characters/`, `assets/scenes/`, `src/ui/characters.ts`, `CharacterCreateScreen`, `OpeningSceneScreen`, `src/ui/opening/beats.ts`, styles, files 01 and 04
- Status: DONE (AUM2-CHG-106, PR #124)

## 2026-11-30 — Characters drawn at the same height
- Recorded by: Claude
- Aum said: with screenshots of Character Create, "เอาไมไม่ทำให้ทุกภาพ มันแสดงในสัดส่วนที่เท่ากันทุกรูป"; then "ปรับมาทั้งหมดสิ" (also in the scenes).
- Affects: `src/ui/characters.ts`, `CharacterCreateScreen`, `OpeningSceneScreen`, `character-create.css`, files 01 and 04
- Status: DONE (AUM2-CHG-107, PR #125)

## 2026-11-30 — Preload all character pictures
- Recorded by: Claude
- Aum said: "ทำไมภาพตัวละครมันโหลดช้า มันควรจะโหลดภาพทั้งหมดไว้ล่วงหน้าสิ"; then "ทำเลย" after the plan (standing pictures first, then scene backgrounds, then poses 02–05; about 31 MB extra on the first visit).
- Affects: `src/ui/imageManifest.ts`, `tests/ui/imageManifest.test.ts`, file 04
- Status: DONE (AUM2-CHG-108, PR #126)

## 2026-11-30 — Survey bridge line and kitchen page
- Recorded by: Claude
- Aum said: the two pages (the tap-to-start box in the bedroom and the kitchen page with "แต่ทำอาหารอร่อย…") are swapped, "แต่ทำอาหารอร่อย…" must come first; then "พอแตะปุ๊ปก็เข้าหน้าแบบสำรวจเลย ไม่ต้องมีฉากครัว".
- Affects: `OpeningSceneScreen` beats, `App.tsx` flow, `src/content`, file 01
- Status: DONE (AUM2-CHG-109, PR #127)

## 2026-11-30 — Competitor count odds per location tier
- Recorded by: Claude
- Aum said: "ปรับการสุ่มคู่แข่งในแต่ละทำเลใหม่ ทำเลประหยัดให้มี 2-4 ร้าน อัตราส่วนที่ออก 2 ร้าน 20% / 3 ร้าน 60% / 4ร้าน 20% ทำเลมาตรฐาน ให้มี 3-5 ร้าน อัตราส่วนที่ออก 3 ร้าน 20% / 4 ร้าน 60% / 5 ร้าน 20% ทำเลทอง 4-7 ร้าน อัตราส่วนที่ออก 4 ร้าน 20% / 5 ร้าน 30% / 6 ร้าน 30% / 7ร้าน 20 % และเช็คด้วยว่า ระบบคู่แข่งและการแบ่งส่วนตลาดมันมีอยู่จริงๆ"; then "ตามนี้เลย ไม่ต้องบอกในตัวเกมว่าสุ่มเท่าไหร่ๆ ให้ผู้เล่นรู้แค่ว่า มีคู่แข่งประมาณเท่าไหร่ก็พอ".
- Affects: `data/market_areas.json`, `src/config/marketAreas.ts`, `src/engine/marketAreas.ts`, `src/content/location.ts`, files 04 and 06
- Status: DONE (AUM2-CHG-110, PR #128)

## 2026-12-01 — Market overview: reputation and market share
- Recorded by: Claude
- Aum said: reputation and market share should be shown, inside the Marketing section; during Location Selection show only the estimate, but after picking show everything real, market share as a pie chart with the numbers needed; only shop vs competitors (they are equal); add estimated customers; no formula in the game; keep the file 02 reputation rule; no frames inside cards except headings, dashed lines and shades instead; tabs = joined 3D buttons, the picked one bulges out (not blue), black edge all round, keeps its corners, black centred text; then "เออทำมาสักที".
- Affects: `src/engine/demand.ts`, `src/engine/day.ts`, `src/engine/upgrade.ts`, `MarketingScreen`, new `MarketOverview`, `marketing.css`, `src/content/marketing.ts`, file 04
- Status: IN_REVIEW (AUM2-CHG-111)

## 2026-12-01 — Market overview colours
- Recorded by: Claude
- Aum said: the colours on the ภาพรวม tab looked muddled; asked for a proposal. After mockups: keep the original heading colours and cell backgrounds; the ผลขายเมื่อวาน card like option B (cream cells, coloured numbers); numbers coloured like option B. "เรื่องสีแก้เลยโอเค".
- Affects: file 04 Advertising and Marketing Screen, ภาพรวม tab
- Status: DONE (AUM2-CHG-112, PR #130)
- Update 2026-12-01 09:07–09:47 BKK: two annotated screenshots: tier · category as the area heading (no ทำเลของฉัน), name/number cells, expandable customer-group mix, new heading colours (pastel, white text, four different, no orange), short notes under each heading, shop name instead of ร้านเรา, คาดการณ์ลูกค้า only for our shop, sales headers อุปสงค์ตลาด / อุปสงค์ร้าน / ขายได้ / ขายไม่ทัน, reputation total without +, reputation notebook with only real items. Approved: "โอเค ก้เอาตามนี้" (Segment mix closed by default).

## 2026-12-01 — App Header and status cells
- Recorded by: Claude
- Aum said: status text overflows; make the cells full width with no side space; label and value in different shades; the screen title and cash need clearly visible backgrounds; join the back button to the title like the sample but with new colours; status cells keep the option A look, just join their top and bottom edges into one strip ("อันนี้อ่ะถูกแล้ว เอาตามนี้"). Aum was unhappy that the joined strip took several rounds.
- Affects: file 04 App shell Header, every screen with the app Header
- Status: DONE (AUM2-CHG-113, PR #131)

## 2026-12-01 — Icon set
- Recorded by: Claude
- Aum said: sent four sheets of 80 icons to cut out and keep as assets for the Header and other screens; "เปลี่ยนตรงนี้ก่อน" = put them in the Header first (date = festival calendar, time = hourglass, weather = sunny / rain / storm, debt = loan, stamina = tired battery, cash = money bag; then "เปลี่ยนจากถุงเงินเป็นเงินสดและเหรียญ" → cash = cash and coins).
- Affects: Header (file 04); later other screens
- Status: DONE (AUM2-CHG-114, PR #132); the other icons wait in project files aum2-icons/icons/

## 2026-12-01 — Homemaker segment name
- Recorded by: Claude
- Aum said: `homemaker` covers any gender, so the Thai name becomes พ่อบ้าน/แม่บ้าน ("ทำเลย").
- Affects: segment names in the game (overview tab customer mix), files 02 and 06, CHG-020 Decision Register
- Status: DONE (AUM2-CHG-115, PR #132)

## 2026-12-01 — Customer mix in Location Selection
- Recorded by: Claude
- Aum said: Location Selection must show the customer mix with icons; then: use the ภาพรวม tab Segment box with small emoji-like pictures before the names, only on the tier page (not the category page), in the location screen's cream theme, not the Marketing blue; no bars. Then sent category and tier pictures to put before the names (ย่านชุมชน picture not sent yet). Also sent 40 more icons and the 12 Segment pictures to cut out (kept in project files aum2-icons/).
- Affects: Location Selection (file 04)
- Aum (15:00 BKK): "ทำมาใหม่ประมาณนี้" with a sample card (pill name bar on top, picture over the top-left corner, description of the category's traits below), keep the existing colours; three new pictures (ท่องเที่ยว, อุตสาหกรรม, ชุมชน) replace the old ones.
- Aum (15:17 BKK): placing rule for the category picture: its left and right ends sit exactly on the card's edges (left edge and top edge); enlarge if short, shrink if over.
- Aum (15:38 BKK): new set of all five category pictures replaces the old ones; delete the old ones.
- Aum (15:51–15:52 BKK): new layout (long picture strip on top of the card, full-width name pill, description) with a new picture set; delete the old set; the strip's white edge must stick out a little past the card's sides.
- Status: DONE (AUM2-CHG-116, PR #133)

## 2026-12-01 — Tier picture on the tier card
- Recorded by: Claude
- Aum said: put the ทำเลทอง / ทำเลมาตรฐาน / ทำเลประหยัด pictures in the tier card's top left corner, on a light card of their own inside the tier card. Then (16:16): the name was shown twice (plain text and badge), remove one: the plain name was removed.
- Affects: Location Selection tier cards (file 04)
- Status: DONE (AUM2-CHG-117, PR #134)

## 2026-12-01 — Bank credit uses credit points
- Recorded by: Claude
- Aum said: taking bank credit should use up credit: borrowing 700,000 with 70 points uses 70 and leaves 0. Answers: points come back as principal is repaid (10,000 = 1 point); several loans but 30 days apart (from the second loan; the 60-day ban after restructuring stays); proportional; interest from the points left before borrowing, keep it simple; overdue and restructuring penalties unchanged, bank credit overdue counted with the 5-million debt; show "คะแนนเครดิต 70/100"; emergency money uses no credit; Finance card texts as proposed.
- Affects: file 03 credit and bank credit, Finance screen (file 04)
- Status: IN_REVIEW (AUM2-CHG-118)

## 2026-12-01 — Employees, management, bingsu, cold press, toppings (order of work)
- Recorded by: Claude
- Aum said: do bingsu / cold press / toppings and the employee system next; production keeps one hourly-capacity logic for all shops; order "PR Credit 30 → PR A บิงซู → PR B Topping → PR C พนักงานและการบริหาร"; menu and equipment Thai names to be settled together later
- Affects: smoothie shop, employees, management screen
- Status: PR A IN_REVIEW (AUM2-CHG-123); toppings and employees not started

## 2026-12-01 — Player credit score starts at 30
- Recorded by: Claude
- Aum said: "เครดิตของผู้เล่นน่ะมันควรจะเริ่มที่30ก็พอ70มันเยอะไปเพราะว่ามันจะกู้ได้700,000เลย"; then asked to do this PR first, followed by bingsu / cold press, toppings, employees and management
- Affects: file 03 credit score, new games, bank credit limit on day 1
- Status: IN_REVIEW (AUM2-CHG-122)

## 2026-12-01 — Boxed-meal and smoothie shops playable (F2)
- Recorded by: Claude
- Aum said: "เปิดเธรดใหม่ทำ F2 ร้านข้าวกล่องและร้านน้ำปั่น"; smoothie as specified (10 menus and blenders BL01–BL05, bingsu / cold press / toppings later); stoves on the floor where the boxed-meal rear counter is shorter (two stoves), blenders at the pork shop's grill points; boxed meal and smoothie use the original purchase rates; two PRs. Stove pictures: S01 = high-pressure stove, S02 = stove with shelf, S03 = range with oven (two burner), S04 = range with griddle, S05 = six-burner oven; the rest of the stove set is kept as unused items. One owner runs one stove (spec); a second stove and S05 wait for employees.
- Affects: files 02, 04, 06, boxed-meal and smoothie shops
- Status: DONE (AUM2-CHG-120 PR #137, AUM2-CHG-121 PR #138, both merged)


## 2026-12-06 — 45-menu file, four Dine-in businesses
- Recorded by: Claude
- Aum said: sent `AUM2_45_Menus.xlsx` with a note (kept in `collab/source-data/menus-45/`); treat it as proposed data, reuse existing IDs, summarise gaps first, then one PR. Answers to the 13 gap questions (11:47 BKK): the 4 new businesses are Dine-in and pick 10/20/40/80 m² (10 m² take-away only; fixed, change = move); turmeric chicken uses the stove; espresso E01–E05 as proposed; mortar 1 model 500 THB 20 plates/h; all equipment lasts longer (card 12:06: × 1.5); coconut ice cream fresh, toaster required as presence only; no preparation system; sticky rice add-on with no machine, no service time, price by the chosen rice's stars; crispy pork ready-made 2★ regular / 3★ lean; service times as proposed; dine-in as proposed in this PR on the 11 old points; market shows the business's items with ดูทั้งหมด; name labels instead of pictures; mineral water option in americano; source file in GitHub and data organised for long-term upkeep. 12:07: confirmed 15–17 (crispy pork 280/360 THB/kg, toaster 1,200 THB 0.5 unit/h, data split + integrity tests) and "ทำเลย". 13:21 and 13:29 (PR open): dine-in uses the shop's dishes, so dine-in orders take no bags or boxes; a dine-in shop must install a dish set (3,000 THB, hangs on the wall, own point) and a dishwasher (15,000 THB, own point, uses electricity and water at real rates); both have no other effect and are a condition to sell dine-in, coffee shops included; drinks count in แก้ว, pork in ชุด; 13:39 card: every food menu counts in ที่, boxed meal included.
- Affects: files 02, 03, 04, 05, 06; data layout
- Status: DONE (AUM2-CHG-156)

## 2026-12-06 — Rules and template for designing menus, shops and businesses
- Recorded by: Claude
- Aum said (16:5x BKK): "สรุปหรือวางกฎเกณฑ์ในการออกแบบเมนูใหม่ ร้านใหม่ ธุรกิจใหม่ให้เป็นระบบ ... รวมถึงคิดเทมเพลตสำหรับการใส่ข้อมูล ... เพื่อไม่ให้เราต้องเจอปัญหาเดิมๆ ซ้ำอีก เพื่อที่แชทจีพีทีจะได้ทำออกมาได้ถูกต้อง"; 17:16: "เอาขึ้นไว้ใน Github เลย แยกไปอยู่ในส่วนของการออกแบบเมนูและธุรกิจ"; 17:19 confirmed the scope with "ทำเลย".
- Affects: new `docs/menu-business-design/` (guide + Excel template), `tools/build-design-template.py`, `collab/for-chatgpt.md`
- Open for Aum: acceptable cost ratio (template uses 30–60% of the reference price, measured from the 114 current menus) and the largest gap to the real market price (30%) — answered 2026-12-06, see the next entry
- Status: DONE (AUM2-CHG-159, PR #180 merged)

## 2026-12-06 — Cost ratio, market price check and premium ceiling per customer group
- Recorded by: Claude
- Aum said: (17:41) "ต้นทุนให้อยู่ระหว่าง 30-60% ในกรณีที่ใช้วัตถุดิบแพงๆ ก้อาจจะขยายไปถึง 70% ได้ ขาดทุนมาก็เป็นตัวเลือกที่ผู้เล่นต้องบริหารเอง"; (17:58) wagyu basil at 300 THB is reasonable even if the market basil is 50, so the 30% market-price gap is checked only for the plain (1★) version and premium options are exempt; (18:02) "ถ้าผู้เล่นขายแต่ของแพงๆ เพื่อให้ได้เงินมากๆ จะทำยังไง ... ลองประเมินก่อน อย่าเออออตามไปหมด"; (18:12) never 0 buyers, premium still sells but few; (18:14) show it as people counts in a step table; (18:18) 10% steps, slower decline; (18:21) "โอเค ก้เอาตามนั้น" = table B and the 12 group ceilings (lower-income family 1.3, school student 1.3, blue collar 1.5, university student 1.5, homemaker 1.8, senior 1.8, middle-income family 2.0, white collar 2.0, tourist 3, health conscious 3, food enthusiast 5, wealthy family 6) as multiples of the menu's plain price (cheapest option in every slot, with FOOD and the machine bonus); no per-group speed. Then "ทำเลย" on the restated scope.
- 19:17: Aum chose to add 3 buyers per 100 to every step of table B (from options +1 / +3 / +5; target idea: the premium-only shop earns clearly more net profit than the plain shop, e.g. 30% vs 30–40% of capital). Rejected: raising star multipliers (reference price must not rise). Quantity cuts for 6 menus confirmed on a decision card at 19:39 (strawberry 100 g, kiwi 100 g, tangerine-passion orange 150 g, orange americano orange 150 g + coffee 10 g, khao soi beef 55 g, gaeng om beef 60 g) and added to this PR; after them every menu's plain version costs 30–60%.
- Side effect Aum was told: a plain menu priced far above its reference price loses a little more (50% above: school students 8 of 100 instead of 10).
- Not changed: elasticity E, area segment mix, ingredient prices, game screens.
- Affects: file 02 §B.3/§B.6, `data/market.json` (`premiumCeiling`), demand engine, design guide §4.4 / §6.3 / §6.5 / §9 and mistake #17, design template
- Status: DONE (AUM2-CHG-160, PR #181 merged)

## 2026-12-06 — Dessert cafe: bingsu out of the smoothie shop
- Recorded by: Claude
- Aum said: (20:0x) the smoothie shop has many menus and some do not look like takeaway; every bingsu melts as easily as the others; (20:12) "เอาบิงซูทั้งหมดออกไปไว้ที่คาเฟ่ เป็นธุรกิจใหม่"; (20:15) "เอาเป็นคาเฟ่ของหวานแทน"; (20:16) "ทำเลย" on the restated scope (unit ที่, dine-in 20 / 40 / 80 m² only, two ice-shaver points, toaster at the rear counter, market numbers copied from the smoothie shop for now, service 0.5 + 1.0).
- Affects: `data/businesses/dessert_cafe.json`, `data/products/dessert_cafe.json`, `data/businesses/smoothie.json`, `data/products/smoothie.json`, `shopSizesForBusiness`, file 02, design guide machine table
- Open for Aum: the cafe's own market numbers; shop and menu pictures
- Status: IN_REVIEW (AUM2-CHG-161)
