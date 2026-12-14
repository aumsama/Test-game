# AUM2 UX/UI redesign — local testing candidate

Based on the user-supplied AUM2-main (2).zip, including all cumulative work from this chat. No GitHub branch, commit, PR or merge has been created.

## Scope
- Shop overview: compact readiness/opening hours, existing opening rules retained.
- Menu/recipe and price: unsaved edit safeguards, compact price presentation.
- Wholesale market: search/filter/sort grouped into collapsible toolbar; original price chart and purchase flow retained.
- Storage: grouping and expiry order.
- Selling day: original TSX restored byte-for-byte; CSS-only visual refresh.
- Daily summary retained; optional business analysis page: completed-day detail for all branches or a selected branch; history only for overall business.
- Finance, HQ, branch list, branch policy and stock market: CSS-only visual refresh with screen scope class names. Original JSX apart from these classes unchanged.

## Design locks
Keep GameHeader, Bottom Navigation, TH Mali Grade6, portrait viewport, locked zoom, HelpTip, DragSlider, decoration long-press/drag, onboarding/story, location choice, existing charts, game rules, data, assets and saving model. No additional decorative images or unnecessary charts.

## Verification status
- 352 TS/TSX files and 40 CSS files parsed without syntax errors. This is not type checking.
- 11 added pure-function test cases (46 assertions) passed using direct Node assertions with transpiled TypeScript; not the Vitest runner.
- Corporate screen mock layouts: 5 screens x 4 widths (320, 375, 393, 430 px) checked in Chromium using project CSS/fonts; checked selected content widths and scroll frames. Mock data and HTML, not running React game.
- Engine, state, config, data and original assets match the supplied ZIP byte-for-byte. Original SellingDayScreen, GameHeader, DragSlider and index.html also match.
- Full typecheck, Vitest and build NOT completed: npm cache lacks dependencies; offline installation fails ENOTCACHED; typecheck/build blocked by missing vite/client, Vitest executable missing.

## Test on the local machine
Extract this ZIP into a new directory rather than overwriting a newer checkout. In the project directory, with Node.js 22 and network access, run:

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

Test a fresh game and an existing save (back up the save first). Review each screen, especially unsaved recipe/price navigation, market filtering and checkout, storage transfers, selling with one/multiple branches, daily analysis selection and history, finance tabs, HQ actions, branch list/policy, stock market IPO/listed states and all four listed tabs. Compare figures with the unmodified game under identical state; confirm fixed headers/footers and no hidden controls.

This is a source-code testing candidate, not a fully verified release. Do not merge until the full checks and gameplay review pass.
