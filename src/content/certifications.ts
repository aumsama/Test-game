// Thai player-facing copy for food and business certifications (AUM2-CHG-216).
import type { CertId } from '../config';
import type { CertApplyBlock } from '../engine/certifications';
import type { CertCriterion, CertNotice, CertStatus } from '../state';

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const dec1 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export const certifications = {
  hqButton: 'มาตรฐานและใบรับรอง',
  heading: 'มาตรฐานและใบรับรอง',
  backLabel: 'กลับ',

  certName: {
    halal: 'ฮาลาล',
    gmp: 'GMP ความปลอดภัยอาหาร',
    iso_9001: 'ISO 9001 ระบบบริหารเครือร้าน',
    green_esg: 'Green ESG รักษ์โลก',
  } satisfies Record<CertId, string>,
  certScope: {
    halal: 'ขอแยกทีละแบรนด์',
    gmp: 'ใช้ทั้งบริษัท',
    iso_9001: 'ใช้ทั้งบริษัท',
    green_esg: 'ใช้ทั้งบริษัท',
  } satisfies Record<CertId, string>,
  effect: {
    halal: 'ลูกค้าเพิ่ม 5% ในสาขาภาคใต้ ย่านชุมชน และย่านท่องเที่ยว เมนูหมูของแบรนด์นี้จะปิดไว้',
    gmp: 'ลดของเสียตอนเตรียม 30% ทุกสาขา',
    iso_9001: 'มาตรฐานร้านของสาขาที่ซื้อมาและแฟรนไชส์ขึ้นเพิ่มวันละ 1 และลดช้าลง 25%',
    green_esg: 'ความเชื่อใจนักลงทุน +5 ราคาหุ้น +5%',
  } satisfies Record<CertId, string>,

  status: {
    none: 'ยังไม่ขอ',
    auditing: 'กำลังตรวจ',
    active: 'ผ่านแล้ว',
    probation: 'ถูกเตือน',
    suspended: 'ถูกพักใช้',
    failed: 'ตรวจไม่ผ่าน',
  } satisfies Record<CertStatus | 'none', string>,

  feeLabel: 'ค่าตรวจ',
  feeVal: (thb: number, days: number) => `${num(thb)} บาท รอผล ${num(days)} วัน`,
  renewLabel: 'ค่าต่ออายุ',
  renewVal: (thb: number) => `${num(thb)} บาทต่อปี`,
  effectLabel: 'ผลที่ได้',
  auditLeft: (days: number) => `อีก ${num(days)} วันรู้ผล`,
  expiresIn: (days: number) => `ใช้ได้อีก ${num(days)} วัน`,
  offDaysWarn: (days: number, suspendAt: number) =>
    `ไม่ถึงเกณฑ์มาแล้ว ${num(days)} วันติดกัน ถ้าครบ ${num(suspendAt)} วันใบรับรองจะถูกพักใช้`,
  suspendedExpired: 'ใบรับรองหมดอายุ จ่ายค่าต่ออายุเพื่อใช้ต่อ',
  suspendedCriteria: 'ไม่ถึงเกณฑ์นานเกินไป ต้องยื่นตรวจใหม่',
  failedWhy: (reasons: string) => `ครั้งก่อนตรวจไม่ผ่าน เพราะ${reasons} ยื่นใหม่รอผล 15 วัน`,

  criteriaTitle: 'เกณฑ์ผ่าน',
  critOk: 'ถึงเกณฑ์',
  critMiss: 'ยังไม่ถึง',
  critNoData: 'ยังไม่มีข้อมูล',
  crit: {
    halalNoPork: (n: number) => (n === 0 ? 'ไม่มีสาขาไหนขายเมนูหมู' : `ยังมี ${num(n)} สาขาขายเมนูหมู`),
    halalStars: (stars: string) => `ดาวแบรนด์ 3 ดาวขึ้นไป ตอนนี้ ${stars} ดาว`,
    gmpQc: (qc: number | null) => `มาตรฐานร้านที่เปิดเอง 85 ขึ้นไป${qc == null ? '' : ` ตอนนี้ ${dec1(qc)}`}`,
    isoHq: (pct: number) => `สำนักงานใหญ่ดูแลได้ครบ 100% ตอนนี้ ${num(pct)}%`,
    isoQc: (qc: number) => `มาตรฐานสาขาที่ซื้อมาและแฟรนไชส์ 80 ขึ้นไป ตอนนี้ ${dec1(qc)}`,
    esgPack: (pct: number | null) => `บรรจุภัณฑ์รักษ์โลก 80% ขึ้นไป${pct == null ? '' : ` เมื่อวานใช้ ${dec1(pct)}%`}`,
    esgWaste: (pct: number | null) =>
      `ของเสียไม่เกิน 15% ของต้นทุนวัตถุดิบ${pct == null ? '' : ` เมื่อวาน ${dec1(pct)}%`}`,
  },

  needTitle: 'ต้องมีก่อนยื่นขอ',
  block: {
    no_company: 'ต้องจดทะเบียนบริษัทก่อน',
    day_running: 'ยื่นขอได้ตอนร้านยังไม่เปิดขาย',
    cash: 'เงินบริษัทไม่พอจ่ายค่าตรวจ',
    already: 'มีใบรับรองนี้อยู่แล้ว',
    no_brand: 'แบรนด์นี้ไม่มีสาขาที่เปิดเอง',
    pork_business: 'ร้านหมูปิ้งขายแต่เมนูหมู จึงขอฮาลาลไม่ได้',
    pork_menu: 'ต้องปิดเมนูหมูทุกสาขาของแบรนด์ก่อน',
    brand_stars: 'ดาวแบรนด์ยังไม่ถึง 3 ดาว',
    own_qc: 'มาตรฐานร้านที่เปิดเองยังไม่ถึง 85',
    hq_coverage: 'สำนักงานใหญ่ยังดูแลไม่ครบทุกสาขา',
    stored_qc: 'มาตรฐานสาขาที่ซื้อมาและแฟรนไชส์ยังไม่ถึง 80',
    eco_packaging: 'เมื่อวานใช้บรรจุภัณฑ์รักษ์โลกยังไม่ถึง 80%',
    waste: 'เมื่อวานของเสียเกิน 15% ของต้นทุนวัตถุดิบ',
    operations_level: 'ฝ่ายปฏิบัติการระดับยังไม่ถึง',
    accounting_level: 'ฝ่ายบัญชีระดับยังไม่ถึง',
  } satisfies Record<CertApplyBlock, string>,
  needOps: (need: number, now: number) => `ฝ่ายปฏิบัติการระดับ ${num(need)} ตอนนี้ระดับ ${num(now)}`,
  needAcc: (need: number, now: number) => `ฝ่ายบัญชีระดับ ${num(need)} ตอนนี้ระดับ ${num(now)}`,

  applyBtn: (fee: number) => `ยื่นขอตรวจ ${num(fee)} บาท`,
  renewBtn: (fee: number) => `ต่ออายุ ${num(fee)} บาท`,
  closePorkBtn: (n: number) => `ปิดเมนูหมูทุกสาขาของแบรนด์ (${num(n)} สาขา)`,
  cancelHalalBtn: 'ยกเลิกฮาลาล',
  cancelHalalTitle: 'ยกเลิกฮาลาล',
  cancelHalalBody: (brand: string) =>
    `แบรนด์ ${brand} จะไม่มีใบรับรองฮาลาลแล้ว และกลับไปเปิดเมนูหมูได้ ค่าตรวจที่จ่ายไปแล้วจะไม่ได้คืน`,
  cancelConfirm: 'ยืนยันยกเลิก',
  cancelBack: 'ไม่ยกเลิก',
  brandRowStars: (stars: string) => `${stars} ดาว`,
  noBrands: 'ยังไม่มีแบรนด์',

  appliedNotice: (name: string, days: number) => `ยื่นขอ${name}แล้ว อีก ${num(days)} วันรู้ผล`,
  renewedNotice: (name: string) => `ต่ออายุ${name}แล้ว ใช้ได้อีก 360 วัน`,
  porkClosedNotice: (n: number) => `ปิดเมนูหมูแล้ว ${num(n)} สาขา`,
  cancelledNotice: (brand: string) => `ยกเลิกฮาลาลของแบรนด์ ${brand} แล้ว`,

  // Branch policy
  halalLockTag: 'ปิดเพราะฮาลาล',

  // Daily Summary
  daySummaryTitle: 'มาตรฐานและใบรับรอง',
  criterionText: {
    pork_menu: 'ยังมีสาขาขายเมนูหมู',
    brand_stars: 'ดาวแบรนด์ต่ำกว่า 3 ดาว',
    own_qc: 'มาตรฐานร้านที่เปิดเองต่ำกว่า 85',
    hq_coverage: 'สำนักงานใหญ่ดูแลไม่ครบ',
    stored_qc: 'มาตรฐานร้านบริหารรวมและแฟรนไชส์ต่ำกว่า 80',
    eco_packaging: 'บรรจุภัณฑ์รักษ์โลกไม่ถึง 80%',
    waste: 'ของเสียเกิน 15%',
    operations_level: 'ฝ่ายปฏิบัติการระดับไม่ถึง',
    accounting_level: 'ฝ่ายบัญชีระดับไม่ถึง',
    chance: 'ผู้ตรวจพบจุดบกพร่องเล็กน้อย',
  } satisfies Record<CertCriterion, string>,
  noticeLine: (name: string, kind: CertNotice['kind'], reasons: string) => {
    switch (kind) {
      case 'passed':
        return `${name} ตรวจผ่านแล้ว ใช้ได้ 360 วัน`;
      case 'failed':
        return `${name} ตรวจไม่ผ่าน เพราะ${reasons}`;
      case 'probation':
        return `${name} ถูกเตือน เพราะ${reasons}`;
      case 'suspended':
        return `${name} ถูกพักใช้ เพราะ${reasons}`;
      case 'expired':
        return `${name} หมดอายุแล้ว ต้องต่ออายุ`;
      case 'restored':
        return `${name} กลับมาถึงเกณฑ์แล้ว พ้นการเตือน`;
    }
  },
  brandSuffix: (brand: string) => `ของแบรนด์ ${brand}`,
};
