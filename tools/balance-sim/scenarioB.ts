// Scenario B: grow to 5 branches before registering a company (two years from a new game).
import { BUSINESS_IDS } from '../../src/config';
import { branchIdsInOrder } from '../../src/engine';
import { newLog, newShop, playDay } from './player';
import { byMonth, monthCsv, pct, plTable, sumReports, thb } from './report';
import type { ScenarioOut } from './scenarioA';

export function runScenarioB(days: number, seed: number, target = 5): ScenarioOut {
  const md: string[] = [`## สถานการณ์ ข: ขยายเป็น ${target} สาขาก่อนตั้งบริษัท (${days} วันนับจากเริ่มเกม)`, ''];
  const csv: string[] = [];
  const summary: string[] = [
    `| ธุรกิจ | วันที่ครบ ${target} สาขา | ยอดขาย 3 เดือนสุดท้าย | กำไรดำเนินงาน | กำไรสุทธิ | กำไรสุทธิ % | เงินสดตอนจบ |`,
    '|---|---:|---:|---:|---:|---:|---:|',
  ];
  const detail: string[] = [];
  for (const biz of BUSINESS_IDS) {
    let { state, notes } = newShop(biz, seed);
    const log = newLog(notes);
    let fullDay: number | null = null;
    for (let d = 0; d < days; d++) {
      state = playDay(state, log, { targetBranches: target, seed });
      if (fullDay == null && branchIdsInOrder(state).length >= target) fullDay = state.day;
    }
    const months = byMonth(log.reports);
    const last3 = months.slice(-3).flat();
    const t = sumReports(last3);
    summary.push(
      `| ${biz} | ${fullDay ? `วัน ${fullDay}` : `ไม่ครบ (${branchIdsInOrder(state).length} สาขา)`} | ${thb(t.revenue)} | ${thb(t.opProfit)} | ${thb(t.net)} | ${pct(t.net, t.revenue)} | ${thb(state.cashThb)} |`,
    );
    const pick = [2, 5, 11, 17, 23].filter((i) => months[i]);
    detail.push(`### ${biz}`, '');
    detail.push(plTable([...pick.map((i) => ({ title: `เดือน ${i + 1}`, t: sumReports(months[i]) })), { title: '3 เดือนสุดท้าย', t }]), '');
    const events = log.notes.filter((x) => x.includes('เปิดสาขา') || x.includes('เปิดร้านไม่ได้'));
    if (events.length) detail.push('<details><summary>การเปิดสาขาและวันที่เปิดร้านไม่ได้</summary>', '', ...events.slice(0, 40).map((x) => `- ${x}`), '</details>', '');
    csv.push(...monthCsv('B', biz, log.reports));
  }
  md.push(...summary, '', ...detail);
  return { markdown: md.join('\n'), csv };
}
