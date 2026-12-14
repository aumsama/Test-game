// Thai player-facing copy for Stage 3B SET Uplift, Company Share Buyback & Exit Victory (AUM2-CHG-210).
import type { CorporateVoteReasonCode, SetExitRefusal } from '../engine';
import type { ExitListingTier, ExitRankId } from '../state';

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const pct2 = (v: number) => `${v.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
const dec1 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dec2 = (v: number) => v.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const million = (v: number) =>
  `${(v / 1_000_000).toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ล้านบาท`;

export const setExit = {
  baht: (v: number) => `${num(v)} บาท`,
  pct2,
  shares: (n: number) => `${num(n)} หุ้น`,

  // SET Main-Board Hero & Perks
  setHeading: 'ตลาดหุ้น SET',
  setBadgeListed: 'กระดานใหญ่ SET',
  setBankBenefit: 'สิทธิพิเศษกระดานใหญ่ SET: ลดดอกเบี้ยสินเชื่อธนาคารใหม่ −2.0% และขยายเพดานค่า P/E เป็น 10–18 เท่า',
  setActiveTitle: 'สถานะในตลาดหลักทรัพย์แห่งประเทศไทย',
  setActiveDateLabel: 'วันที่ย้ายขึ้นกระดานใหญ่',
  setActivePerks: 'ได้รับส่วนลดดอกเบี้ยสินเชื่อธนาคารใหม่ −2.0% และตัวคูณมูลค่า P/E ระดับ 10–18 เท่า',

  // SET Uplift Checklist Card
  setUpliftTitle: 'ย้ายขึ้นกระดานใหญ่ SET',
  setProgressBadge: (passed: number, total: number) => `ผ่าน ${num(passed)}/${num(total)} ข้อ`,
  setReqTenure: 'อยู่ในตลาด mai และปลอดป้ายเตือน C',
  setReqTenureVal: (days: number, need: number, hasC: boolean) =>
    hasC ? 'ติดป้ายเตือน C' : `${num(days)} / ${num(need)} วัน`,
  setReqScale: 'สาขาที่เปิดเองและพื้นที่ครอบคลุม',
  setReqScaleVal: (owned: number, needBranches: number, regions: number, needRegions: number) =>
    `${num(owned)}/${num(needBranches)} สาขา · ${num(regions)}/${num(needRegions)} ภูมิภาค`,
  setReqCapital: 'ทุนจดทะเบียน',
  setReqCapitalVal: (cur: number, need: number) => `${million(cur)} / ${million(need)}`,
  setReqNetAssets: 'ทรัพย์สินสุทธิ',
  setReqNetAssetsVal: (cur: number, need: number) => `${million(cur)} / ${million(need)}`,
  setReqProfit: 'กำไรสุทธิย้อนหลัง 4 ไตรมาส',
  setReqProfitVal: (q: number, profit: number, need: number) =>
    `${num(q)}/4 ไตรมาส · ${million(profit)} / ${million(need)}`,
  setReqValuation: 'มูลค่าบริษัทในตลาด',
  setReqValuationVal: (cur: number, need: number) => `${million(cur)} / ${million(need)}`,
  setReqBoard: 'มติคณะกรรมการบริษัท',
  setReqBoardVal: (passChancePct: number, autoPass: boolean, waitDays: number) =>
    waitDays > 0 ? `เสนอใหม่ได้ในอีก ${num(waitDays)} วัน` : autoPass ? 'ผ่านแน่นอน' : `โอกาสผ่าน ${dec1(passChancePct)}%`,

  // SET Secondary Offering option
  setModeTitle: 'รูปแบบการย้ายกระดาน',
  setModeUpliftOnly: 'ย้ายกระดานอย่างเดียว',
  setModeUpliftOnlyDesc: 'ไม่เพิ่มทุน สัดส่วนหุ้นของคุณคงเดิมทุกประการ',
  setModeSecondary: 'ย้ายกระดานพร้อมเพิ่มทุนรอบสอง',
  setModeSecondaryDesc: 'ออกหุ้นใหม่ระดมทุนเพิ่ม หุ้นประชาชนรวมไม่เกิน 50% ค่าธรรมเนียม 2%',
  setModeSecondaryCapped: 'สัดส่วนหุ้นประชาชนถึงเพดาน 50% แล้ว ไม่สามารถเพิ่มทุนรอบสองได้',
  setSecondaryPickPct: 'สัดส่วนหุ้นเพิ่มทุนรอบสองของหุ้นเดิม',
  setSecondaryNewShares: 'จำนวนหุ้นออกใหม่',
  setSecondaryGross: 'ยอดระดมทุนก่อนหักค่าธรรมเนียม',
  setSecondaryFee: 'ค่าธรรมเนียมจัดจำหน่าย 2%',
  setSecondaryNet: 'เงินสดสุทธิเข้าบัญชีบริษัท',
  setSecondaryOwnerAfter: 'สัดส่วนหุ้นของคุณหลังย้ายกระดาน',
  setSecondaryPublicAfter: 'สัดส่วนหุ้นประชาชนหลังย้ายกระดาน',
  setSubmitBtn: 'ยืนยันย้ายขึ้นกระดานใหญ่ SET',
  setSubmitBlocked: 'ยังไม่ครบเกณฑ์ย้ายขึ้นกระดานใหญ่ SET',
  setSuccess: (ticker: string, netProceeds: number) =>
    netProceeds > 0
      ? `ย้ายหุ้น ${ticker} ขึ้นกระดานใหญ่ SET สำเร็จ รับเงินเพิ่มทุนสุทธิ +${num(netProceeds)} บาท`
      : `ย้ายหุ้น ${ticker} ขึ้นกระดานใหญ่ SET สำเร็จแล้ว`,

  // Company Share Buyback Card (Tab 2)
  buybackTitle: 'ซื้อหุ้นคืนด้วยเงินสดบริษัท',
  buybackCompanyCash: 'เงินสดบริษัทคงเหลือ',
  buybackPickPct: 'สัดส่วนหุ้นที่จะซื้อคืนจากตลาด',
  buybackSharesRow: 'จำนวนหุ้นที่ซื้อคืนและตัดออก',
  buybackGrossRow: 'มูลค่าซื้อหุ้นคืน',
  buybackFeeRow: 'ค่าธรรมเนียมนายหน้า 0.15%',
  buybackTotalRow: 'ยอดเงินสดบริษัทที่ต้องจ่ายรวม',
  buybackOwnerAfterRow: 'สัดส่วนหุ้นของคุณหลังซื้อคืน',
  buybackPublicAfterRow: 'สัดส่วนหุ้นประชาชนคงเหลือ ขั้นต่ำ 15%',
  buybackConfirmBtn: (shares: number) => `ยืนยันซื้อหุ้นคืน ${num(shares)} หุ้น`,
  buybackBlockedCaution: 'ไม่สามารถซื้อหุ้นคืนด้วยเงินบริษัทระหว่างติดเครื่องหมายเตือน C',
  buybackBlockedFloat: 'สัดส่วนหุ้นประชาชนอยู่ที่ขั้นต่ำ 15% แล้ว ไม่สามารถซื้อคืนเพิ่มได้',
  buybackBlockedCash: 'เงินสดบริษัทไม่พอสำหรับการซื้อหุ้นคืนขั้นต่ำ',
  buybackSuccess: (shares: number, ownerAfterPct: number) =>
    `บริษัทซื้อหุ้นคืน ${num(shares)} หุ้นสำเร็จ สัดส่วนหุ้นของคุณเพิ่มเป็น ${pct2(ownerAfterPct)}`,

  // Exit Victory 100% Sale Card & Modal
  exitCardTitle: 'ขายกิจการ 100%',
  exitTierName: {
    private: 'บริษัทจำกัด',
    mai: 'บมจ. ตลาด mai',
    set: 'บมจ. กระดานใหญ่ SET',
  } satisfies Record<ExitListingTier, string>,
  exitValuationRow: 'มูลค่าประเมินบริษัทฐาน',
  exitMultipleRow: 'ตัวคูณราคาขายกิจการ',
  exitMultipleVal: (mult: number, stars: number) => `${dec2(mult)}× · ดาวเฉลี่ย ★ ${dec1(stars)}`,
  exitNegBonusRow: (neg: number, _pct: number) => `โบนัสเจรจาต่อรอง ${num(neg)} แต้ม`,
  exitGrossRow: 'ราคาเสนอซื้อกิจการ 100%',
  exitDebtRow: 'หักหนี้สินคงค้างของบริษัททั้งหมด',
  exitNetProceedsRow: 'เงินสุทธิหลังหักหนี้',
  exitFounderShareRow: (pct: number) => `ส่วนแบ่งของคุณ ${pct2(pct)}`,
  exitInspectBtn: 'พิจารณาขายกิจการ 100%',
  exitModalTitle: 'ยืนยันขายกิจการ 100%',
  exitConfirmBtn: (payoutThb: number) => `ยืนยันปิดดีล รับสุทธิ ${num(payoutThb)} บาท`,
  cancelBtn: 'ยกเลิก',

  // Board vote labels
  boardTitle: 'ผลโหวตคณะกรรมการบริษัท',
  boardSoleOwner: 'ผ่านแน่นอน',
  boardPassChance: (pct: number) => `โอกาสที่มติผ่าน ${dec1(pct)}%`,
  boardChance: (pct: number) => `โอกาส ${num(pct)}%`,
  boardResultPass: (yes: number, members: number) => `มติผ่าน เห็นด้วย ${num(yes)} จาก ${num(members)} คน`,
  boardResultFail: (yes: number, members: number, waitDays: number) =>
    `มติไม่ผ่าน เห็นด้วย ${num(yes)} จาก ${num(members)} คน เสนอใหม่ได้ในอีก ${num(waitDays)} วัน`,
  boardYes: 'เห็นด้วย',
  boardNo: 'คัดค้าน',
  voteReason: {
    set_growth_support: 'สนับสนุนการย้ายขึ้นกระดานใหญ่ SET เพื่อขยายมูลค่าบริษัท',
    debt_heavy: 'ภาระหนี้สูงเกิน 80% ของทรัพย์สินสุทธิ กังวลความเสี่ยง',
    dilution_concern: 'ออกหุ้นเพิ่มทุนรอบสองเกิน 20% ทำให้หุ้นเดิมถูกเจือจางมาก',
    financials_solid: 'ฐานะการเงินแข็งแรง พร้อมย้ายขึ้นกระดานใหญ่ SET',
    org_ready: 'องค์กรและทีมงานพร้อมสำหรับมาตรฐานกระดานใหญ่ SET',
    exit_payout_support: 'สนับสนุนการขายกิจการเพื่อรับผลตอบแทนก้อนใหญ่',
    exit_safe_harvest: 'ราคาประเมินคุ้มค่า เหมาะแก่การเก็บเกี่ยวผลตอบแทน',
    exit_premium_multiple: 'ตัวคูณราคาขายอยู่ในระดับสูง น่าพอใจมาก',
    exit_low_multiple: 'ตัวคูณราคาขายยังไม่สูงพอ อยากให้ปั้นแบรนด์โตต่อก่อน',
    trust_support: 'เชื่อมั่นในการตัดสินใจของผู้บริหารสูงสุด',
    trust_caution: 'ความเชื่อใจยังต่ำ กังวลต่อการตัดสินใจครั้งนี้',
  } satisfies Record<CorporateVoteReasonCode, string>,

  refusal: {
    no_company: 'ต้องจดทะเบียนบริษัทจำกัดก่อน',
    selling: 'ไม่สามารถดำเนินการระหว่างชั่วโมงเปิดขายได้',
    not_listed: 'ต้องจดทะเบียนในตลาดหลักทรัพย์ก่อน',
    not_on_mai: 'ต้องเข้าจดทะเบียนในตลาด mai ก่อนย้ายขึ้น SET',
    already_on_set: 'บริษัทอยู่บนกระดานใหญ่ SET แล้ว',
    caution_active: 'ไม่สามารถดำเนินการได้ระหว่างติดเครื่องหมายเตือน C',
    not_eligible: 'ยังไม่ผ่านเกณฑ์ย้ายขึ้นกระดานใหญ่ SET ครบทุกข้อ',
    invalid_secondary_pct: 'สัดส่วนหุ้นเพิ่มทุนรอบสองไม่ถูกต้อง',
    public_float_cap: 'สัดส่วนหุ้นประชาชนรวมหลังเพิ่มทุนต้องไม่เกิน 50%',
    board_rejected: 'คณะกรรมการไม่อนุมัติ',
    board_wait: 'คณะกรรมการเพิ่งไม่อนุมัติ เสนอใหม่ได้ในอีกไม่เกิน 30 วัน',
    invalid_buyback_pct: 'สัดส่วนหุ้นที่จะซื้อคืนไม่ถูกต้อง',
    free_float_floor: 'ต้องคงสัดส่วนผู้ถือหุ้นรายย่อยอย่างน้อย 15%',
    company_cash_short: 'เงินสดบริษัทไม่เพียงพอ',
    zero_valuation: 'มูลค่าประเมินบริษัทยังเป็น 0 บาท',
  } satisfies Record<SetExitRefusal, string>,

  // Exit Victory Screen (Hall of Fame)
  victoryHeading: 'ปิดดีลขายกิจการสำเร็จ',
  victorySubtitle: 'ใบสรุปเกียรติยศผู้ประกอบการ',
  victoryRankLabel: 'ระดับผู้ประกอบการ',
  victoryRankName: {
    founder: 'ผู้ก่อตั้งกิจการรุ่นใหม่',
    chain_builder: 'นักปั้นเครือข่ายร้านอาหาร',
    regional_tycoon: 'เจ้าสัวธุรกิจอาหารระดับภูมิภาค',
    national_mogul: 'มหาเศรษฐีอาหารระดับประเทศ',
    legend: 'ตำนานแห่งวงการอาหารสยาม',
  } satisfies Record<ExitRankId, string>,
  victoryPayoutLabel: 'เงินสดสุทธิส่วนตัวที่คุณได้รับ',
  victorySummaryTitle: 'บันทึกความสำเร็จของอาณาจักรธุรกิจ',
  victoryCompanyRow: 'ชื่อบริษัท',
  victoryTierRow: 'ระดับกิจการตอนปิดดีล',
  victoryGrossRow: 'มูลค่าดีลขายกิจการ 100%',
  victoryMultipleRow: 'ตัวคูณและโบนัสเจรจา',
  victoryMultipleVal: (mult: number, negPct: number) =>
    negPct > 0 ? `${dec2(mult)}× (+${num(negPct)}% จากทักษะต่อรอง)` : `${dec2(mult)}×`,
  victoryDebtRow: 'หนี้สินบริษัทที่ชำระปิดบัญชี',
  victoryOwnedBranchesRow: 'สาขาที่เปิดและบริหารเอง',
  victoryManagedBranchesRow: 'สาขาที่ซื้อมาจากซื้อกิจการ',
  victoryBrandsRow: 'จำนวนแบรนด์ในเครือ',
  victoryDaysRow: 'ระยะเวลาที่สร้างอาณาจักร',
  victoryBranchesVal: (n: number) => `${num(n)} สาขา`,
  victoryBrandsVal: (n: number) => `${num(n)} แบรนด์`,
  victoryDaysVal: (days: number) => `${num(days)} วัน`,
  victoryFinishBtn: 'บันทึกหอเกียรติยศและจบเกม',
  victoryContinueBtn: 'ย้อนกลับก่อนขายเพื่อเล่นต่อ',
  victoryHallCount: (n: number) => `บันทึกหอเกียรติยศสะสม ${num(n)} รายการ`,
};
