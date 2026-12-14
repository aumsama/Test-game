// Thai player-facing copy for monthly, quarterly, and yearly financial summaries (AUM2-CHG-212).
import type { DecodedPeriodKey } from '../engine';
import type { PeriodKind } from '../state';

const MONTHS_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'] as const;
const MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
] as const;

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const dec1 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const periodReports = {
  heading: 'รายงานการเงิน',
  back: 'กลับ',
  baht: (v: number) => `${num(v)} บาท`,
  signedBaht: (v: number) => (v > 0 ? `+${num(v)} บาท` : v < 0 ? `−${num(Math.abs(v))} บาท` : '0 บาท'),
  shortBaht: (v: number) => {
    const abs = Math.abs(v);
    const sign = v < 0 ? '−' : '';
    if (abs >= 1_000_000_000) return `${sign}${dec1(abs / 1_000_000_000)} พันล้าน`;
    if (abs >= 1_000_000) return `${sign}${dec1(abs / 1_000_000)} ล้าน`;
    if (abs >= 10_000) return `${sign}${Math.round(abs / 1_000).toLocaleString('th-TH')} พัน`;
    return `${sign}${num(abs)}`;
  },

  tabs: {
    month: 'รายเดือน',
    quarter: 'รายไตรมาส',
    year: 'รายปี',
  } satisfies Record<PeriodKind, string>,

  periodLabel: (kind: PeriodKind, d: DecodedPeriodKey): string => {
    if (kind === 'month') return `${MONTHS_FULL[d.monthIndex ?? 0]} พ.ศ. 25${d.yearShort}`;
    if (kind === 'quarter') return `ไตรมาส ${d.quarterNum ?? 1} ปี 25${d.yearShort}`;
    return `ประจำปี พ.ศ. 25${d.yearShort}`;
  },

  periodShortLabel: (kind: PeriodKind, d: DecodedPeriodKey): string => {
    if (kind === 'month') return `${MONTHS_SHORT[d.monthIndex ?? 0]} ${d.yearShort}`;
    if (kind === 'quarter') return `ไตรมาส ${d.quarterNum ?? 1}/${d.yearShort}`;
    return `ปี ${d.yearShort}`;
  },

  statusInProgress: 'กำลังดำเนินอยู่',
  statusClosed: 'ปิดยอดแล้ว',
  prevPeriod: 'ช่วงก่อนหน้า',
  nextPeriod: 'ช่วงถัดไป',
  emptyTitle: 'ยังไม่มีข้อมูลสรุปผลประกอบการ',
  emptyBody: 'เมื่อปิดยอดวันแรก รายงานจะขึ้นที่นี่',

  // Overview hero card
  overviewTitle: 'ภาพรวมผลประกอบการ',
  revenueLabel: 'ยอดขายรวม',
  netProfitLabel: 'กำไรสุทธิ',
  marginLabel: 'อัตรากำไรสุทธิ',
  marginValue: (pct: number) => `${dec1(pct)}%`,
  daysOpenLabel: 'วันที่เปิดขาย',
  daysOpenValue: (open: number, recorded: number) => `${num(open)} จาก ${num(recorded)} วัน`,
  unitsSoldLabel: 'จำนวนที่ขายได้',
  unitsSoldValue: (n: number) => `${num(n)} ชุด`,
  compareUp: (pct: number) => `เพิ่มขึ้น ${dec1(pct)}% จากช่วงก่อน`,
  compareDown: (pct: number) => `ลดลง ${dec1(Math.abs(pct))}% จากช่วงก่อน`,
  compareFlat: 'เท่ากับช่วงก่อน',
  compareFirst: 'ช่วงแรกที่บันทึก',

  // Comparison bar chart card
  chartTitle: {
    month: 'แนวโน้มย้อนหลัง 6 เดือนล่าสุด',
    quarter: 'แนวโน้มย้อนหลัง 4 ไตรมาสล่าสุด',
    year: 'แนวโน้มย้อนหลัง 5 ปีล่าสุด',
  } satisfies Record<PeriodKind, string>,
  chartLegendRev: 'ยอดขาย',
  chartLegendProfit: 'กำไรสุทธิ',
  chartLegendLoss: 'ขาดทุนสุทธิ',
  chartHint: 'แตะแท่งกราฟเพื่อสลับดูรายละเอียดของช่วงนั้น',

  // Breakdown card
  breakdownTitle: 'แจกแจงรายได้และค่าใช้จ่าย',
  shopRevenueRow: 'ยอดขายหน้าร้านและซื้อกลับ',
  deliveryRevenueRow: 'ยอดขายเดลิเวอรี',
  managedRevenueRow: 'รายได้สาขาที่ซื้อมา',
  managedProfitRow: 'กำไรสุทธิสาขาที่ซื้อมา',
  cogsRow: 'ต้นทุนวัตถุดิบและบรรจุภัณฑ์',
  wasteRow: 'ของเสียและวัตถุดิบหมดอายุ',
  opExRow: 'ค่าใช้จ่ายดำเนินงานทั้งหมด',
  financeCostRow: 'ดอกเบี้ยและค่าปรับล่าช้า',
  incomeTaxRow: 'ภาษีเงินได้',
  debtPaidRow: 'เงินสดจ่ายชำระหนี้ธนาคารในช่วงนี้',
  endCashRow: 'เงินสดคงเหลือสิ้นช่วง',
  endBranchesRow: 'จำนวนสาขา ณ สิ้นช่วง',
  endBranchesValue: (owned: number, managed: number) =>
    managed > 0 ? `เปิดเอง ${num(owned)} สาขา · บริหารรวม ${num(managed)} สาขา` : `${num(owned)} สาขา`,

  // Entry buttons on FinanceScreen & CompanyReportScreen
  entryCardTitle: 'รายงานผลประกอบการ',
  entryCardSub: 'สรุปยอดขาย ต้นทุน และกำไรสุทธิแบบรายเดือน รายไตรมาส และรายปี',
  entryBtn: 'เปิดดูรายงาน เดือน · ไตรมาส · ปี',
  entryLatestMonth: (label: string, profitThb: number) => `${label}: กำไรสุทธิ ${profitThb > 0 ? `+${num(profitThb)}` : profitThb < 0 ? `−${num(Math.abs(profitThb))}` : '0'} บาท`,

  // Month-end / Quarter-end / Year-end closing card in DaySummaryScreen
  dayCloseMonthTitle: (label: string) => `สรุปปิดยอดเดือน ${label}`,
  dayCloseQuarterTag: (q: number, yearShort: number) => `ปิดไตรมาส ${q}/${yearShort}`,
  dayCloseYearTag: (yearShort: number) => `ปิดงบปี 25${yearShort}`,
  dayCloseQuarterRow: (q: number, yearShort: number) => `กำไรสุทธิไตรมาส ${q}/${yearShort}`,
  dayCloseYearRow: (yearShort: number) => `กำไรสุทธิประจำปี 25${yearShort}`,
  dayCloseOpenBtn: 'ดูรายงานเดือนนี้ทั้งหมด',
};
