// Scenario A: the first shop's first year, one run per business type, with the starting loan.
import { BUSINESS_IDS } from '../../src/config';
import { newLog, newShop, playDay } from './player';
import { byMonth, monthCsv, pct, plTable, sumReports, thb } from './report';

export interface ScenarioOut {
  markdown: string;
  csv: string[];
}

export function runScenarioA(days: number, seed: number): ScenarioOut {
  const md: string[] = ['## สถานการณ์ ก: ร้านแรกปีแรก (มีเงินกู้ตั้งต้น)', ''];
  const csv: string[] = [];
  const summary: string[] = [
    '| ธุรกิจ | ยอดขายทั้งปี | กำไรดำเนินงาน | กำไรสุทธิ | กำไรสุทธิ % | วันที่เปิดได้ | เงินสดสิ้นปี | วันที่เงินหมด |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  ];
  const detail: string[] = [];
  for (const biz of BUSINESS_IDS) {
    let { state, notes } = newShop(biz, seed);
    const log = newLog(notes);
    for (let d = 0; d < days; d++) state = playDay(state, log);
    const t = sumReports(log.reports);
    const broke = log.reports.find((r, i) => i > 0 && !r.opened && r.cashEndThb <= 0);
    summary.push(
      `| ${biz} | ${thb(t.revenue)} | ${thb(t.opProfit)} | ${thb(t.net)} | ${pct(t.net, t.revenue)} | ${t.openDays}/${t.days} | ${thb(state.cashThb)} | ${broke ? `วัน ${broke.day}` : 'ไม่หมด'} |`,
    );
    const months = byMonth(log.reports);
    const pick = [0, 2, 5, 11].filter((i) => months[i]);
    detail.push(`### ${biz}`, '', ...notes.slice(0, 3).map((x) => `- ${x}`), '');
    detail.push(plTable([...pick.map((i) => ({ title: `เดือน ${i + 1}`, t: sumReports(months[i]) })), { title: 'ทั้งปี', t }]), '');
    detail.push(`ตอนจบช่วงจำลองร้านขาย ${Object.keys(state.branch.recipes).length} เมนู ขายได้ทั้งหมด ${thb(t.units)} ที่ และมีลูกค้าที่ขายให้ไม่ได้ ${thb(t.lostUnits)} ที่`, '');
    const events = log.notes.filter((x) => x.startsWith('วัน '));
    if (events.length) detail.push('<details><summary>สิ่งที่ผู้เล่นจำลองทำระหว่างปี</summary>', '', ...events.slice(0, 40).map((x) => `- ${x}`), events.length > 40 ? `- ... อีก ${events.length - 40} รายการ` : '', '</details>', '');
    csv.push(...monthCsv('A', biz, log.reports));
  }
  md.push(...summary, '', ...detail);
  return { markdown: md.join('\n'), csv };
}
