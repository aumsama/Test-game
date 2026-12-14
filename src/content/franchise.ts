// Thai player-facing copy for Thai franchise (AUM2-CHG-215).
const num = (v: number) => Math.round(v).toLocaleString('th-TH');

export const franchise = {
  sectionTitle: 'แฟรนไชส์ในไทย',
  statusOpen: 'เปิดรับอยู่',
  statusPaused: 'หยุดรับสาขาใหม่',
  statusClosed: 'ยังไม่เปิดรับ',
  franchiseBranchesLabel: 'สาขาแฟรนไชส์',
  franchiseCount: (n: number) => `แฟรนไชส์ ${num(n)} สาขา`,

  // Unlock rules, one row each, so the player sees what is still missing.
  needStars: (stars: string) => `แบรนด์มีดาวตั้งแต่ 3.5 ดาว (ตอนนี้ ${stars} ดาว)`,
  needBranches: (own: number, need: number) => `มีสาขาที่เปิดเอง ${num(need)} สาขา (ตอนนี้ ${num(own)} สาขา)`,
  needOperations: (level: number, need: number) => `ฝ่ายปฏิบัติการระดับ ${num(need)} (ตอนนี้ระดับ ${num(level)})`,
  ruleOk: 'ผ่าน',
  ruleMissing: 'ยังไม่ผ่าน',
  openBtn: 'เปิดรับแฟรนไชส์',
  openedNotice: (brand: string) => `เปิดรับแฟรนไชส์ให้แบรนด์ ${brand} แล้ว สาขาใหม่จะเริ่มเปิดในวันสิ้นเดือน`,

  capLabel: 'รับสาขาใหม่ไม่เกินเดือนละ',
  capVal: (n: number) => (n === 0 ? 'หยุดรับ' : `${num(n)} สาขา`),
  nextMonthLabel: 'สาขาใหม่ที่คาดว่าจะเปิดสิ้นเดือนนี้',
  nextMonthVal: (n: number, feeThb: number) => (n === 0 ? 'ไม่มี' : `${num(n)} สาขา ค่าแรกเข้า ${num(feeThb)} บาท`),
  nextMonthBlocked: 'ไม่มี เพราะแบรนด์ยังไม่ผ่านเงื่อนไขครบ',
  qcLabel: 'มาตรฐานร้านของสาขาแฟรนไชส์',
  salesPerBranchLabel: 'ยอดขายของสาขาแฟรนไชส์ต่อสาขาต่อวัน',
  royaltyLabel: 'ประมาณการค่าส่วนแบ่งยอดขายต่อวัน',

  provinceListHeader: (provinces: number, branches: number) =>
    `แฟรนไชส์แยกตามจังหวัด ${num(provinces)} จังหวัด ${num(branches)} สาขา`,
  cancelBtn: 'ยกเลิกสัญญา',
  cancelTitle: 'ยกเลิกสัญญาแฟรนไชส์',
  cancelTarget: (brand: string, province: string, branches: number) =>
    `สาขาแฟรนไชส์ของแบรนด์ ${brand} ในจังหวัด${province} ทั้ง ${num(branches)} สาขา จะเลิกใช้ชื่อแบรนด์ และบริษัทจะไม่ได้ค่าส่วนแบ่งยอดขายจากสาขาเหล่านี้อีก`,
  cancelLoseLabel: 'ค่าส่วนแบ่งที่จะหายไปต่อวัน',
  cancelConfirm: (branches: number) => `ยืนยันยกเลิก ${num(branches)} สาขา`,
  cancelBack: 'ไม่ยกเลิก',
  cancelledNotice: (branches: number, province: string) =>
    `ยกเลิกสัญญาแฟรนไชส์ ${num(branches)} สาขาในจังหวัด${province} แล้ว`,

  // Head office quota row
  hqQuotaLabel: 'โควตาที่ต้องใช้ (1:1, 1:3 และ 1:5)',
  hqQuotaFranchisePart: (quota: number) => ` + แฟรนไชส์ ${num(quota)}`,

  // Day summary card
  daySummaryTitle: 'แฟรนไชส์ในไทย',
  daySummaryBranches: 'จำนวนสาขาแฟรนไชส์',
  daySummarySales: 'ยอดขายของสาขาแฟรนไชส์',
  daySummaryRoyalty: 'ค่าส่วนแบ่งยอดขาย 5% เข้าบัญชีบริษัท',
  daySummaryNew: (n: number) => `เปิดสาขาแฟรนไชส์ใหม่ ${num(n)} สาขา`,
  daySummaryQc: 'มาตรฐานร้านเฉลี่ย',
};
