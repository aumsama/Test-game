// Thai player-facing copy for the holding company (AUM2-CHG-219).
import type { HoldingBlock } from '../engine/holding';
import type { HoldingStatus } from '../state';

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const baht = (v: number) => `${num(v)} บาท`;

export const holding = {
  hqButton: 'บริษัทโฮลดิ้ง',
  heading: 'บริษัทโฮลดิ้ง',
  backLabel: 'กลับ',
  intro: 'ปรับโครงสร้างให้บริษัทเป็นโฮลดิ้ง โดยแต่ละแบรนด์เป็นบริษัทลูก',
  status: {
    none: 'ยังไม่ปรับโครงสร้าง',
    restructuring: 'กำลังปรับโครงสร้าง',
    awaiting_vote: 'รอบอร์ดลงมติ',
    active: 'เป็นโฮลดิ้งแล้ว',
    rejected: 'บอร์ดไม่เห็นชอบ',
  } satisfies Record<HoldingStatus | 'none', string>,

  rulesTitle: 'เงื่อนไขการปรับโครงสร้าง',
  ruleSet: 'บริษัทอยู่บนกระดาน SET',
  ruleBrands: (n: number, need: number) => `มีอย่างน้อย ${need} แบรนด์ ตอนนี้มี ${n} แบรนด์`,
  ruleCash: (fee: number) => `มีเงินสดบริษัทพอจ่ายค่าปรับโครงสร้าง ${baht(fee)}`,
  met: 'ถึงเกณฑ์',
  notMet: 'ยังไม่ถึง',
  feeLabel: 'ค่าปรับโครงสร้าง',
  feeVal: (fee: number, days: number) => `${baht(fee)} ใช้เวลา ${days} วัน`,
  feeHelpTitle: 'ค่าปรับโครงสร้าง',
  feeHelp: ['ค่าปรับโครงสร้าง คือ ค่าใช้จ่ายในการเปลี่ยนบริษัทให้เป็นโฮลดิ้ง(บริษัทแม่) โดยแต่ละแบรนด์จะกลายเป็นบริษัทลูก คิด 2% ของมูลค่าบริษัท ขั้นต่ำ 5,000,000 บาท ระหว่างปรับโครงสร้างเล่นได้ตามปกติ'] as readonly string[],
  monthlyLabel: 'ค่าบริหารโฮลดิ้งต่อเดือน',
  monthlyVal: (fee: number, brands: number) => `${baht(fee)} สำหรับ ${brands} แบรนด์`,
  effectLabel: 'ผลที่ได้',
  effectPurchase: 'ฝ่ายจัดซื้อซื้อวัตถุดิบถูกลง 1% ต่อแบรนด์ที่เกินแบรนด์แรก สูงสุด 5%',
  effectSubs: 'หน้านี้แสดงยอดขายและกำไรของแต่ละแบรนด์แยกเป็นบริษัทลูก',
  applyBtn: (fee: number) => `ปรับโครงสร้างเป็นโฮลดิ้ง ${baht(fee)}`,
  block: {
    no_company: 'ต้องจดทะเบียนบริษัทก่อน',
    day_running: 'ทำได้ตอนเช้าก่อนเปิดร้านเท่านั้น',
    not_set: 'ต้องย้ายขึ้นกระดาน SET ก่อน',
    brands: 'ต้องมีอย่างน้อย 2 แบรนด์',
    already: 'ปรับโครงสร้างอยู่แล้ว',
    cash: 'เงินสดบริษัทไม่พอจ่ายค่าปรับโครงสร้าง',
    board_wait: 'บอร์ดเพิ่งไม่เห็นชอบ ขอใหม่ได้ในอีกไม่เกิน 30 วัน',
  } satisfies Record<HoldingBlock, string>,

  appliedNotice: (fee: number, days: number) =>
    `จ่ายค่าปรับโครงสร้าง ${baht(fee)} แล้ว ใช้เวลา ${days} วัน แล้วรอบอร์ดลงมติในการประชุมรายไตรมาส`,
  restructuringLine: (daysLeft: number) => `อีก ${daysLeft} วัน การปรับโครงสร้างจะเสร็จ จากนั้นรอบอร์ดลงมติ`,
  awaitingLine: (date: string) => `ปรับโครงสร้างเสร็จแล้ว บอร์ดจะลงมติวันที่ ${date}`,
  activeLine: (date: string) => `เป็นบริษัทโฮลดิ้งตั้งแต่ ${date}`,
  rejectedBoard: (yes: number, members: number, waitDays: number) =>
    waitDays > 0
      ? `บอร์ดไม่เห็นชอบ (เห็นด้วย ${num(yes)} จาก ${num(members)} คน) คืนค่าปรับโครงสร้างให้แล้ว ขอใหม่ได้ในอีก ${num(waitDays)} วัน`
      : `บอร์ดไม่เห็นชอบ (เห็นด้วย ${num(yes)} จาก ${num(members)} คน) คืนค่าปรับโครงสร้างให้แล้ว ขอใหม่ได้`,
  passChanceLabel: 'โอกาสผ่าน',
  passChanceVal: (pct: number, members: number) =>
    members === 0 ? 'ผ่านแน่นอน' : `${pct.toLocaleString('th-TH', { maximumFractionDigits: 1 })}% (กรรมการ ${num(members)} คน)`,
  rejectedConditions: 'ตอนลงมติเงื่อนไขไม่ครบ คืนค่าปรับโครงสร้างให้แล้ว ขอใหม่ได้เมื่อครบเงื่อนไข',

  subsTitle: 'บริษัทลูก',
  subsEmpty: 'ยังไม่มีแบรนด์',
  subsPreview: 'แบรนด์ที่จะเป็นบริษัทลูก',
  subsOwn: (n: number) => `สาขาที่เปิดเอง ${num(n)}`,
  subsManaged: (n: number) => `สาขาที่ซื้อมา ${num(n)}`,
  subsFranchise: (n: number) => `แฟรนไชส์ ${num(n)}`,
  subsSales: 'ยอดขายเมื่อวาน',
  subsProfit: 'กำไรเมื่อวาน',
  subsAcquired: 'ซื้อกิจการมา',
  subsNoData: 'ยังไม่มียอดของเมื่อวาน',
  subsHelpTitle: 'บริษัทลูก',
  subsHelp: ['บริษัทลูก คือ แต่ละแบรนด์ที่แยกเป็นบริษัทภายใต้โฮลดิ้ง(บริษัทแม่) แถวนี้แสดงยอดขายและกำไรของแต่ละแบรนด์ รายได้จากแฟรนไชส์เป็นรายได้ของบริษัทแม่ จึงไม่รวมในแถวนี้'] as readonly string[],

  daySummaryTitle: 'บริษัทโฮลดิ้ง',
  dayFee: 'ค่าบริหารโฮลดิ้งเดือนนี้',
  dayReady: 'ปรับโครงสร้างเสร็จแล้ว รอบอร์ดลงมติในการประชุมรายไตรมาส',
  dayEstablished: (yes: number, members: number) =>
    members === 0 ? 'บริษัทเป็นโฮลดิ้งแล้ว' : `บอร์ดเห็นชอบ (${num(yes)} จาก ${num(members)} คน) บริษัทเป็นโฮลดิ้งแล้ว`,
  dayRejectedBoard: (yes: number, members: number, refund: number) =>
    `บอร์ดไม่เห็นชอบ (เห็นด้วย ${num(yes)} จาก ${num(members)} คน) คืนค่าปรับโครงสร้าง ${baht(refund)}`,
  dayRejectedConditions: (refund: number) => `เงื่อนไขไม่ครบตอนลงมติ คืนค่าปรับโครงสร้าง ${baht(refund)}`,
};
