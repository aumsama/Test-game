// Monthly line-by-line profit and loss from the game's own Daily Closing reports (DayReport).
import { calendarDate } from '../../src/engine';
import type { DayReport } from '../../src/state';

/** One P&L line: its Thai label and how to read it from a day report. Costs are positive numbers. */
export interface Line {
  key: string;
  label: string;
  of: (r: DayReport) => number;
}

const n = (v: number | undefined) => v ?? 0;

export const LINES: Line[] = [
  { key: 'revenue', label: 'ยอดขาย (รวมค่าบริการ 10% ร้านนั่งทาน)', of: (r) => r.revenueThb },
  { key: 'cogs', label: 'ค่าวัตถุดิบและบรรจุภัณฑ์ที่ขายไป', of: (r) => r.cogsThb },
  { key: 'waste', label: 'ของเสีย (เตรียมเสียและของหมดอายุ)', of: (r) => r.wasteThb },
  { key: 'staff', label: 'ค่าแรงพนักงานร้าน (รวมโบนัสและค่าอบรม)', of: (r) => n(r.staffWageThb) + n(r.staffBonusThb) + n(r.staffTrainingThb) },
  { key: 'rent', label: 'ค่าเช่าร้าน', of: (r) => r.rentThb },
  { key: 'utilities', label: 'ค่าไฟ ค่าน้ำ ค่าเชื้อเพลิงเตา', of: (r) => r.electricityThb + r.waterThb + r.fuelThb },
  { key: 'depreciation', label: 'ค่าเสื่อมอุปกรณ์', of: (r) => r.depreciationThb },
  { key: 'marketing', label: 'ค่าการตลาด', of: (r) => n(r.marketingThb) },
  { key: 'delivery', label: 'ค่าธรรมเนียมแอปเดลิเวอรี', of: (r) => n(r.deliveryPlatformFeeThb) },
  {
    key: 'hq',
    label: 'ค่าใช้จ่ายสำนักงานใหญ่และบริษัท (ค่าเช่า เงินเดือน CEO และพนักงาน HQ ค่าปรับบัญชี)',
    of: (r) => n(r.officeRentThb) + n(r.ceoSalaryThb) + n(r.hqSalaryThb) + n(r.accountingFineThb) + n(r.hqBonusThb) + n(r.hqTrainingThb),
  },
  {
    key: 'logistics',
    label: 'ค่าขนส่ง (รถ น้ำมัน โกดัง คนขับ)',
    of: (r) => n(r.truckRentThb) + n(r.truckFuelThb) + n(r.truckDepreciationThb) + n(r.warehouseRentThb) + n(r.driverSalaryThb),
  },
  { key: 'otherOp', label: 'ค่าใช้จ่ายดำเนินงานอื่น (ปลดล็อกเมนู ตกแต่ง และอื่นๆ)', of: (r) => 0 },
  { key: 'opProfit', label: 'กำไรจากการดำเนินงาน', of: (r) => r.operatingProfitThb },
  { key: 'managed', label: 'กำไรจากกิจการที่ซื้อมาบริหาร (M&A)', of: (r) => n(r.managedUnits?.profitThb) },
  { key: 'franchise', label: 'รายได้แฟรนไชส์ในไทย (ค่าสิทธิ์และค่าแรกเข้า)', of: (r) => n(r.franchise?.royaltyThb) + n(r.franchise?.entryFeesThb) },
  { key: 'intl', label: 'รายได้จากต่างประเทศ', of: (r) => n(r.international?.incomeThb) + n(r.international?.newBranchFeesThb) },
  { key: 'incident', label: 'ผลเงินจากเหตุการณ์บริษัท', of: (r) => n(r.incident?.incomeThb) },
  {
    key: 'interest',
    label: 'ดอกเบี้ยและค่าปรับ (ร้านเดี่ยว: เงินกู้ตั้งต้นและสินเชื่อ บริษัท: สินเชื่อของบริษัท)',
    of: (r) => r.operatingProfitThb + n(r.managedUnits?.profitThb) + n(r.franchise?.royaltyThb) + n(r.franchise?.entryFeesThb) + n(r.international?.incomeThb) + n(r.international?.newBranchFeesThb) + n(r.incident?.incomeThb) - r.netProfitThb,
  },
  { key: 'net', label: 'กำไรสุทธิ', of: (r) => r.netProfitThb },
];

export type Totals = Record<string, number>;

/** Sums a run of day reports; otherOp is whatever operating cost the named lines do not explain. */
export function sumReports(reports: readonly DayReport[]): Totals {
  const t: Totals = {};
  for (const l of LINES) t[l.key] = 0;
  let opCost = 0;
  for (const r of reports) {
    for (const l of LINES) t[l.key] += l.of(r);
    opCost += r.operatingCostThb;
  }
  const named = ['cogs', 'waste', 'staff', 'rent', 'utilities', 'depreciation', 'marketing', 'delivery', 'hq', 'logistics'].reduce((a, k) => a + t[k], 0);
  t.otherOp = opCost - named;
  t.days = reports.length;
  t.openDays = reports.filter((r) => r.opened).length;
  t.units = reports.reduce((a, r) => a + r.unitsSold, 0);
  t.lostUnits = reports.reduce((a, r) => a + r.unfulfilledUnits, 0);
  return t;
}

/** Groups day reports into 30-day months (day 1–30 = month 1, ...). */
export function byMonth(reports: readonly DayReport[]): DayReport[][] {
  const out: DayReport[][] = [];
  for (const r of reports) {
    const m = Math.floor((r.day - 1) / 30);
    (out[m] ??= []).push(r);
  }
  return out.filter(Boolean);
}

/** Groups day reports by calendar month (for company runs, whose head office costs are paid at month end). */
export function byCalendarMonth(reports: readonly DayReport[]): DayReport[][] {
  const out: DayReport[][] = [];
  let key = '';
  for (const r of reports) {
    const d = calendarDate(r.day);
    const k = `${d.yearShort}-${d.month}`;
    if (k !== key) {
      out.push([]);
      key = k;
    }
    out[out.length - 1].push(r);
  }
  return out;
}

export const pct = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : '-');
export const thb = (v: number) => Math.round(v).toLocaleString('en-US');

/** A Markdown table: one row per P&L line, one column per period, plus % of sales for the last column. */
export function plTable(periods: { title: string; t: Totals }[]): string {
  const head = `| รายการ | ${periods.map((p) => p.title).join(' | ')} | % ของยอดขาย (${periods[periods.length - 1].title}) |`;
  const sep = `|---|${periods.map(() => '---:').join('|')}|---:|`;
  const last = periods[periods.length - 1].t;
  const rows = LINES.map((l) => `| ${l.label} | ${periods.map((p) => thb(p.t[l.key])).join(' | ')} | ${pct(last[l.key], last.revenue)} |`);
  return [head, sep, ...rows].join('\n');
}

/** CSV of every month: one row per month with every line. */
export function monthCsv(scenario: string, subject: string, reports: readonly DayReport[]): string[] {
  return byMonth(reports).map((m, i) => {
    const t = sumReports(m);
    return [scenario, subject, i + 1, t.days, t.openDays, t.units, t.lostUnits, ...LINES.map((l) => Math.round(t[l.key]))].join(',');
  });
}

export const CSV_HEAD = ['scenario', 'subject', 'month', 'days', 'open_days', 'units', 'lost_units', ...LINES.map((l) => l.key)].join(',');
