// Balance sim (economy rebalance step 0). Plays the real engine with a fixed standard player and writes a
// line-by-line profit and loss. It changes no game numbers.
// Run: npx vite-node tools/balance-sim/run.ts -- [A|B|C|D|all] [--days N] [--seed N] [--out DIR]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { runScenarioA } from './scenarioA';
import { runScenarioB } from './scenarioB';
import { runScenarioC } from './scenarioC';
import { runScenarioD } from './scenarioD';
import { CSV_HEAD } from './report';

const args = process.argv.slice(2).filter((a) => a !== '--');
const flag = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const which = (args.find((a) => /^(A|B|C|D|all)$/i.test(a)) ?? 'all').toUpperCase();
const seed = Number(flag('seed', '42'));
const out = flag('out', 'balance-sim-out');

const parts: string[] = [];
const csv: string[] = [CSV_HEAD];
const started = Date.now();
if (which === 'A' || which === 'ALL') {
  const r = runScenarioA(Number(flag('days', '365')), seed);
  parts.push(r.markdown);
  csv.push(...r.csv);
}
if (which === 'B' || which === 'ALL') {
  const r = runScenarioB(Number(flag('days-b', '730')), seed);
  parts.push(r.markdown);
  csv.push(...r.csv);
}
if (which === 'C' || which === 'ALL') {
  const r = runScenarioC(seed);
  parts.push(r.markdown);
  csv.push(...r.csv);
}
if (which === 'D' || which === 'ALL') {
  const r = runScenarioD(seed, Number(flag('days-d', String(365 * 6))));
  parts.push(r.markdown);
  csv.push(...r.csv);
}
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'balance-sim.md'), `# ผลจำลองสมดุลเศรษฐกิจ\n\nseed ${seed}\n\n${parts.join('\n\n')}\n`);
writeFileSync(join(out, 'balance-sim.csv'), csv.join('\n') + '\n');
console.log(`done in ${((Date.now() - started) / 1000).toFixed(0)} s -> ${out}`);
