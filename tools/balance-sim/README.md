# balance-sim

Offline economy simulator. It runs the real engine with one fixed "plain" player (plain menus at the reference price, buys yesterday's sales, opens 10-20, 20-year loan, fixed skill build) and writes a monthly P&L as markdown and CSV. It is not part of the game build and no game code imports it.

Run: `npx vite-node tools/balance-sim/run.ts -- A|B|C|D` (output goes to `balance-sim-out/`, which is not tracked).

- A: first pork-skewer shop, 30 days. B: 5 branches. C: 30-branch company. D: 300 branches.
- Scenario A runs in about 9 seconds on main.
- **Scenario D is out of date.** It calls the old dividend plan (`setDividendPlan`, `dividendPlanThb`), which AUM2-CHG-225 replaced with `setDividendPct`. Fix that before running D.
- One fixed player cannot show whether the game is balanced. Use it to find exploits and rule gaps, not to tune fun.
