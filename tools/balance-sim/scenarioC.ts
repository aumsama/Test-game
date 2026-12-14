// Scenario C: a company of 30 branches with every head office department staffed, measured over 90 days.
import { HQ_HIRING_DEPARTMENTS } from '../../src/config';
import { activeRegions, branchIdsInOrder, calendarDate, hqStaffOf, isMonthEnd } from '../../src/engine';
import type { GameState } from '../../src/state';
import { answerIncident, careerUntilCompany, equipLogistics, hqNeeds, injectCapital, registerCompany, seedStockTargets, setCompanyPolicies, staffHeadOffice } from './company';
import { playDay, type SimLog } from './player';
import { byCalendarMonth, monthCsv, pct, plTable, sumReports, thb } from './report';
import type { ScenarioOut } from './scenarioA';

export interface CompanyBuild {
  businessTypeId: string;
  branches: number;
  injectThb: number;
  /** Whole calendar months measured. */
  measureMonths: number;
}

/** Builds the company to its size, waits for the head office to settle, then measures. */
export function buildAndMeasure(b: CompanyBuild, seed: number, extraMorning?: (s: GameState, log: SimLog) => GameState) {
  let { state, log } = careerUntilCompany(b.businessTypeId, seed);
  const careerDays = state.day;
  state = registerCompany(state, log);
  state = injectCapital(state, log, b.injectThb);
  state = setCompanyPolicies(state);
  const morning = (s: GameState) => {
    let x = staffHeadOffice(s, log);
    x = equipLogistics(x, log);
    x = seedStockTargets(x);
    x = answerIncident(x, log);
    if (extraMorning) x = extraMorning(x, log);
    return x;
  };
  const growth = { targetBranches: b.branches, seed, perDay: b.branches };
  let readyDay: number | null = null;
  const setupStart = log.reports.length;
  for (let d = 0; d < 120; d++) {
    state = playDay(state, log, growth, morning);
    const needs = hqNeeds(state);
    const settled = branchIdsInOrder(state).length >= b.branches && !HQ_HIRING_DEPARTMENTS.some((x) => needs[x]);
    if (settled && readyDay == null) readyDay = state.day;
    // Onboarding takes 7 days; wait 14 after the head office is complete.
    if (readyDay != null && state.day >= readyDay + 14) break;
  }
  // Measure whole calendar months, so month-end costs (head office pay, office rent, warehouse) count every month.
  while (calendarDate(state.day).dayOfMonth !== 1) state = playDay(state, log, growth, morning);
  const measureStart = log.reports.length;
  for (let monthEnds = 0; monthEnds < b.measureMonths; ) {
    state = playDay(state, log, growth, morning);
    if (isMonthEnd(log.reports[log.reports.length - 1].day)) monthEnds += 1;
  }
  return { state, log, careerDays, setupDays: measureStart - setupStart, measured: log.reports.slice(measureStart) };
}

export function hqSummary(state: GameState): string {
  const staff = hqStaffOf(state);
  const parts = HQ_HIRING_DEPARTMENTS.map((d) => `${d} ${staff.filter((s) => s.department === d).length} คน`);
  return `พนักงานสำนักงานใหญ่ ${staff.length} คน (${parts.join(', ')}) ที่นั่ง ${state.company!.office.seats} ที่ ภาคที่มีสาขา ${activeRegions(state).join(', ')}`;
}

export function runScenarioC(seed: number, businessTypeId = 'pork_skewer'): ScenarioOut {
  const r = buildAndMeasure({ businessTypeId, branches: 30, injectThb: 30_000_000, measureMonths: 3 }, seed);
  const t = sumReports(r.measured);
  const months = byCalendarMonth(r.measured);
  const co = r.state.company!;
  const md: string[] = [
    `## สถานการณ์ ค: บริษัท 30 สาขา มีสำนักงานใหญ่ครบทุกฝ่าย (${businessTypeId})`,
    '',
    `- เล่นแบบสถานการณ์ ข จนตั้งบริษัทได้ในวันที่ ${r.careerDays} จากนั้นเจ้าของใส่เงินนอกเกมเป็นทุนเพิ่มเพื่อเปิดสาขาและจ้างสำนักงานใหญ่ให้ครบภายใน ${r.setupDays} วัน แล้ววัดผล 3 เดือนเต็มตามปฏิทิน (${r.measured.length} วัน)`,
    `- ตอนวัดผลมี ${branchIdsInOrder(r.state).length} สาขา ${hqSummary(r.state)}`,
    `- มูลค่าบริษัทตอนจบ ${thb(co.valuation.valueThb)} บาท (สินทรัพย์สุทธิ ${thb(co.valuation.netAssetsThb)} บาท กำไรเฉลี่ยต่อวัน ${thb(co.valuation.avgDailyProfitThb)} บาท)`,
    '',
    plTable([...months.map((m, i) => ({ title: `เดือน ${i + 1}`, t: sumReports(m) })), { title: `${r.measured.length} วัน`, t }]),
    '',
    `กำไรสุทธิคิดเป็น ${pct(t.net, t.revenue)} ของยอดขาย และกำไรจากการดำเนินงานคิดเป็น ${pct(t.opProfit, t.revenue)}`,
    '',
    '<details><summary>สิ่งที่ผู้เล่นจำลองทำระหว่างตั้งบริษัท</summary>',
    '',
    ...r.log.notes.filter((x) => x.startsWith('วัน ') && r.careerDays <= Number(x.split(' ')[1].replace(':', ''))).slice(0, 60).map((x) => `- ${x}`),
    '</details>',
  ];
  return { markdown: md.join('\n'), csv: monthCsv('C', businessTypeId, r.measured.map((x, i) => ({ ...x, day: i + 1 }))) };
}
