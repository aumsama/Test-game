// Thai player-facing copy for Sub-Brands, Rival Chains, M&A & Managed Units (AUM2-CHG-209).
import type { RivalHealth, RivalTier } from '../config';
import type { MaRefusal, MaVoteReasonCode } from '../engine';

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const dec1 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const rivalsMa = {
  hqButton: 'แบรนด์และซื้อกิจการ',
  hqButtonSub: (brandCount: number, managedBranches: number) =>
    managedBranches > 0
      ? `แบรนด์และซื้อกิจการ (${num(brandCount)} แบรนด์)`
      : `แบรนด์และซื้อกิจการ`,
  heading: 'แบรนด์และซื้อกิจการ',
  backLabel: 'กลับ',

  // Tabs (Tab 1 = overview per AGENTS.md §2 rule 7)
  tabBrands: 'แบรนด์ในเครือ',
  tabRivals: 'คู่แข่งและซื้อกิจการ',

  // Overview summary / HQ Quota card
  portfolioTitle: 'สาขาและโควตาสำนักงานใหญ่',
  ownedBranchesLabel: 'สาขาที่เปิดเอง',
  managedBranchesLabel: 'สาขาที่ซื้อมาจากซื้อกิจการ',
  ipoProgressLabel: 'เกณฑ์สาขาเปิดเองเข้าตลาดหุ้น',
  ipoProgressVal: (owned: number, maiNeed: number, setNeed: number) =>
    `${num(owned)} สาขา (mai ${num(maiNeed)} / SET ${num(setNeed)})`,
  hqQuotaLabel: 'โควตาที่ต้องใช้ (1:1 และ 1:3)',
  hqQuotaVal: (required: number, owned: number, managedQuota: number) =>
    `${num(required)} หน่วย (เปิดเอง ${num(owned)} + รวม ${num(managedQuota)})`,
  hqOpsLabel: 'ฝ่ายปฏิบัติการ',
  hqAccLabel: 'ฝ่ายบัญชี',
  hqCapVal: (cap: number, required: number) => `${num(cap)} / ${num(required)} หน่วย`,
  hqCoverageBadge: (pct: number) => `ครอบคลุม ${num(pct)}%`,
  hqShortWarn: (pct: number) =>
    `สาขาที่ซื้อมาดูแลไม่ทั่วถึง (สำนักงานใหญ่ดูแลได้ ${num(pct)}%) ยอดขายกำลังลด และถ้าต่ำกว่า 70 ดาวแบรนด์จะลดลงด้วย`,

  // Sub-Brand cards
  originOwned: 'ปั้นเอง',
  originAcquired: 'ซื้อกิจการ',
  starsBadge: (stars: string) => `★ ${stars}`,
  brandOwnedCount: (n: number) => `เปิดเอง ${num(n)} สาขา`,
  brandManagedCount: (n: number) => `บริหารรวม ${num(n)} สาขา`,
  integrationBadge: (daysLeft: number) => `ปรับระบบเหลือ ${num(daysLeft)} วัน (กำไร 70%)`,
  integrationDoneBadge: 'ปรับระบบครบแล้ว (กำไร 100%)',
  estDailyProfitLabel: 'ประมาณการกำไรสุทธิต่อวัน',
  // Store standard score (AUM2-CHG-214)
  ownQcLabel: 'มาตรฐานร้านของสาขาที่เปิดเอง',
  managedQcLabel: 'มาตรฐานร้านของสาขาที่ซื้อมา',
  qcVal: (qc: number) => `${num(Math.round(qc))} / 100`,
  qcNoData: 'ยังไม่มียอดขาย',
  provinceRowQc: (qc: number) => `มาตรฐานร้าน ${num(Math.round(qc))}`,
  baht: (v: number) => `${num(v)} บาท`,
  bahtPerDay: (v: number) => `${num(v)} บาท/วัน`,
  provinceListHeader: (provinces: number, branches: number) =>
    `รายชื่อสาขาที่ซื้อมารายจังหวัด (${num(provinces)} จังหวัด · ${num(branches)} สาขา)`,
  provinceRowBranches: (n: number) => `${num(n)} สาขา`,
  provinceRowIntegration: (daysLeft: number) => `ปรับระบบ ${num(daysLeft)} วัน`,
  rationalizeBtn: 'ปิดลดสาขา',
  noBrands: 'ยังไม่มีแบรนด์ในเครือ',

  // Rationalize modal
  rationalizeTitle: 'ปิดลดสาขาที่ซื้อมา',
  rationalizeTarget: (brandName: string, provinceName: string, total: number) =>
    `${brandName} จังหวัด${provinceName} (ปัจจุบันมี ${num(total)} สาขา)`,
  rationalizeCountLabel: 'จำนวนสาขาที่ต้องการปิด',
  rationalizeRemainLabel: 'คงเหลือหลังปิด',
  rationalizeConfirm: (count: number) => `ยืนยันปิด ${num(count)} สาขา`,
  rationalizeSuccess: (count: number, provinceName: string) =>
    `ปิดลดสาขาที่ซื้อมาในจังหวัด${provinceName}แล้ว ${num(count)} สาขา`,

  // Rival filters
  filterAll: 'ทั้งหมด',
  filterTierLabel: 'ระดับเชน',
  filterBizLabel: 'ประเภทธุรกิจ',
  filterHealthLabel: 'สถานะการเงิน',
  tierName: {
    provincial: 'เจ้าถิ่นจังหวัด',
    regional: 'ระดับภูมิภาค',
    national: 'ระดับประเทศ',
    giant: 'ยักษ์ใหญ่',
  } satisfies Record<RivalTier, string>,
  healthName: {
    strong: 'แข็งแกร่ง',
    stable: 'ทรงตัว',
    distressed: 'กำลังมีปัญหา',
  } satisfies Record<RivalHealth, string>,

  // Rival chain cards
  rivalsCountBadge: (shown: number, active: number) => `แสดง ${num(shown)} จาก ${num(active)} เชน`,
  rivalBranchesVal: (branches: number, provinces: number, regions: number) =>
    `${num(branches)} สาขา · ${num(provinces)} จังหวัด · ${num(regions)} ภูมิภาค`,
  rivalMarginVal: (pct: number) => `อัตรากำไร ${dec1(pct)}%`,
  rivalValuationLabel: 'มูลค่าประเมิน',
  rivalQuoteLabel: 'ราคาเสนอซื้อสุทธิ',
  rivalMultipleBadge: (mult: number) => `${dec2(mult)}×`,
  rivalNegDiscount: (pct: number, savedThb: number) => `ส่วนลดเจรจา −${num(pct)}% (ประหยัด ${num(savedThb)} บาท)`,
  rivalInspectBtn: 'พิจารณาซื้อกิจการ',
  rivalAcquiredBadge: 'ซื้อกิจการแล้ว',
  rivalDefunctBadge: 'ปิดกิจการแล้ว',
  noRivalsMatch: 'ไม่พบเชนคู่แข่งตามเงื่อนไขที่เลือก',

  // Acquisition modal & Board vote preview
  dealTitle: 'พิจารณาซื้อกิจการ',
  dealPriceSection: 'สรุปราคาซื้อกิจการ',
  dealValuationRow: 'มูลค่าประเมินคู่แข่ง',
  dealMultipleRow: 'ตัวคูณตามสถานะการเงิน',
  dealBasePriceRow: 'ราคาตั้งต้น',
  dealNegRow: (neg: number, pct: number) => `ส่วนลดทักษะการต่อรอง (${num(neg)} แต้ม · −${num(pct)}%)`,
  dealFinalPriceRow: 'ราคาเสนอซื้อสุทธิ',
  dealRebrandFeeRow: (branches: number) => `ค่ารีแบรนด์รวมแบรนด์หลัก (${num(branches)} สาขา × 50,000 บาท)`,
  dealTotalPayRow: 'ยอดเงินสดที่ต้องจ่ายรวม',
  dealCompanyCashRow: 'เงินสดบริษัทคงเหลือ',

  // Post-merger strategy choice
  strategyTitle: 'แนวทางหลังซื้อกิจการ',
  strategyKeepTitle: 'เก็บเป็นแบรนด์แยก',
  strategyKeepDesc: (name: string, stars: string) => `คงชื่อ "${name}" และดาวเดิม ★ ${stars} ทันที`,
  strategyMergeTitle: 'รีแบรนด์รวมเข้าแบรนด์หลัก',
  strategyMergeDesc: (targetName: string, feeThb: number) =>
    `รวมสาขาเข้าแบรนด์ "${targetName}" จ่ายเพิ่ม ${num(feeThb)} บาท`,
  strategyMergeBlocked: 'ต้องมีแบรนด์ในประเภทธุรกิจเดียวกันจึงจะรีแบรนด์รวมได้',
  strategyTargetLabel: 'เลือกแบรนด์ปลายทาง',

  // Board vote simulation
  boardTitle: 'จำลองผลโหวตคณะกรรมการบริษัท',
  boardSoleOwner: 'คุณถือหุ้นเต็ม 100% สามารถอนุมัติดีลนี้ได้ทันที',
  boardResultPass: (yesPct: number) => `ผ่านมติ (${dec1(yesPct)}% เห็นด้วย)`,
  boardResultFail: (yesPct: number) => `ไม่ผ่านมติ (${dec1(yesPct)}% เห็นด้วย ต้องเกิน 50%)`,
  boardCeoRow: 'คุณ (ผู้บริหารสูงสุด)',
  boardVoteYes: 'เห็นด้วย',
  boardVoteNo: 'คัดค้าน',
  boardDissentWarn: (count: number) =>
    `หากเดินหน้าซื้อกิจการ กรรมการที่คัดค้าน ${num(count)} คน จะเสียความเชื่อใจคนละ −5 คะแนน`,
  voteReason: {
    growth_support: 'สนับสนุนการขยายกิจการผ่านการซื้อกิจการ',
    brand_high_stars: 'ชื่อเสียงคู่แข่งอยู่ในระดับสูง คุ้มค่าต่อการถือครอง',
    brand_low_stars: 'ดาวแบรนด์คู่แข่งยังต่ำ ต้องใช้เวลาฟื้นฟู',
    cash_drain: 'ใช้เงินสดบริษัทเกิน 70% เสี่ยงต่อสภาพคล่อง',
    price_expensive: 'ราคาซื้อกิจการระดับแข็งแกร่งค่อนข้างสูง',
    bargain_deal: 'ราคาช้อนซื้อกิจการที่มีปัญหาอยู่ในระดับคุ้มค่า',
    hq_ready: 'พนักงานสำนักงานใหญ่พร้อมดูแลสาขาที่เพิ่มขึ้น',
    hq_short: 'พนักงานสำนักงานใหญ่ยังไม่พอรองรับสาขาใหม่',
    trust_support: 'เชื่อมั่นในการตัดสินใจของผู้บริหาร',
    trust_caution: 'ความเชื่อใจยังต่ำ กังวลความเสี่ยงของดีล',
  } satisfies Record<MaVoteReasonCode, string>,

  // Refusals & actions
  confirmBuyBtn: (totalThb: number) => `ยืนยันซื้อกิจการ (${num(totalThb)} บาท)`,
  cancelBtn: 'ยกเลิก',
  closeBtn: 'ปิด',
  refusal: {
    no_company: 'ต้องจดทะเบียนบริษัทจำกัดก่อนจึงจะซื้อกิจการได้',
    selling: 'ไม่สามารถซื้อกิจการระหว่างชั่วโมงเปิดขายได้',
    rival_not_found: 'ไม่พบข้อมูลเชนคู่แข่งรายนี้',
    rival_not_active: 'เชนคู่แข่งรายนี้ไม่สามารถเข้าซื้อได้แล้ว',
    board_rejected: 'คะแนนเสียงคณะกรรมการไม่เกิน 50% ไม่สามารถอนุมัติดีลได้',
    insufficient_cash: 'เงินสดบริษัทไม่เพียงพอสำหรับยอดจ่ายรวมของดีลนี้',
    business_mismatch: 'ไม่สามารถรีแบรนด์ข้ามประเภทธุรกิจได้',
    group_not_found: 'ไม่พบกลุ่มสาขาที่ซื้อมาที่เลือก',
    invalid_close_count: 'จำนวนสาขาที่ต้องการปิดไม่ถูกต้อง',
  } satisfies Record<MaRefusal, string>,
  acquisitionSuccess: (name: string, branches: number) =>
    `ซื้อกิจการ "${name}" สำเร็จ ได้รับสาขาที่ซื้อมา ${num(branches)} สาขา (เริ่มช่วงปรับระบบ 30 วัน)`,

  // Daily summary row
  daySummaryTitle: 'สาขาที่ซื้อมาจากซื้อกิจการ',
  daySummaryBranches: 'จำนวนสาขาที่ซื้อมา',
  daySummaryRevenue: 'ยอดขายรวม',
  daySummaryProfit: 'กำไรสุทธิเข้าบัญชีบริษัท',
  daySummaryHqCoverage: 'ความครอบคลุมสำนักงานใหญ่',
  daySummaryQc: 'มาตรฐานร้านเฉลี่ย',
};
