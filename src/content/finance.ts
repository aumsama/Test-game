// Finance screen strings (AUM2-CHG-095; credit and loan card texts AUM2-CHG-118). Texts approved by Aum with the finance mockup on 2026-11-30
// (card text edited by Aum: สินเชื่อ and เงินฉุกเฉิน paragraphs; status pills in colour).
const num = (v: number) => v.toLocaleString('th-TH');

export const finance = {
  heading: 'การเงิน',
  baht: (v: number) => `${num(v)} บาท`,
  num,
  // คะแนนเครดิต
  creditTitle: 'คะแนนเครดิต',
  tax: {
    title: 'ภาษี',
    vatStatus: 'ภาษีมูลค่าเพิ่ม (VAT)',
    vatOn: 'เข้าระบบแล้ว',
    vatOff: 'ยังไม่เข้าระบบ',
    salesYear: 'ยอดขายปีนี้',
    vatRemaining: (n: number) => `อีก ${num(n)} บาทต้องจดทะเบียนภาษีมูลค่าเพิ่ม (VAT)`,
    vatDue: 'VAT ของเดือนนี้ที่ต้องนำส่งสิ้นเดือน',
    vatCredit: 'ภาษีมูลค่าเพิ่ม (VAT) จ่ายเกิน',
    personalIncome: 'รายได้ส่วนตัวที่ต้องเสียภาษีปีนี้',
    personalPaid: 'ภาษีเงินได้บุคคลธรรมดาที่จ่ายแล้วปีนี้',
    companyProfit: 'กำไรบริษัทที่ต้องเสียภาษีปีนี้',
    companyPaid: 'ภาษีนิติบุคคลที่จ่ายแล้วปีนี้',
    companyRate: 'อัตราภาษีบริษัทที่ใช้ตอนนี้',
    companyRateValue: (pct: number) => `${num(pct)}%`,
    companyRateHelpTitle: 'อัตราภาษีเงินได้นิติบุคคล',
    companyRateHelp: [
      'ภาษีเงินได้นิติบุคคล คือ ภาษีที่บริษัทจ่ายจากกำไรสุทธิของปี ชำระปีละ 2 ครั้ง คือวันที่ 30 มิถุนายน และ 31 ธันวาคม',
      'บริษัทขนาดเล็ก (SME) คือบริษัทที่ทุนจดทะเบียนไม่เกิน 5,000,000 บาท รายได้ทั้งปีไม่เกิน 30,000,000 บาท และยังไม่ได้เข้าตลาดหุ้น',
      'บริษัท SME เสียภาษี 0% สำหรับกำไร 300,000 บาทแรก 15% สำหรับกำไรส่วนที่เกินนั้นถึง 3,000,000 บาท และ 20% สำหรับกำไรส่วนที่เกิน 3,000,000 บาท',
      'บริษัทที่ไม่เข้าเงื่อนไข SME เสียภาษี 20% ตั้งแต่บาทแรก',
    ] as readonly string[],
    unpaidCompany: 'ภาษีเงินได้นิติบุคคลค้างจ่าย',
    unpaidShop: 'ภาษีของร้านค้างจ่าย',
    unpaidOwner: 'ภาษีเงินได้บุคคลธรรมดาค้างจ่าย',
    surchargeMonth: 'ค่าปรับเดือนนี้',
    lossesPersonal: 'ขาดทุนสะสมส่วนตัวที่ยกไปหักได้',
    lossesCompany: 'ขาดทุนสะสมของบริษัทที่ยกไปหักได้',
    nextPay: 'รอบจ่ายภาษีเงินได้ถัดไป',
  },
  creditMeta: (score: number) => `${num(score)}/100`,
  creditText:
    'คะแนนเครดิตคือคะแนนที่ธนาคารใช้วัดความน่าเชื่อถือของผู้เล่น ทุกครั้งที่กู้สินเชื่อ ผู้เล่นจะใช้เครดิต 1 คะแนนต่อเงินกู้ 10,000 บาท และจะได้คะแนนคืนเมื่อผ่อนเงินต้นคืน หากจ่ายหนี้ครบทุกวัน คะแนนจะเพิ่มขึ้นทีละน้อย หากมีหนี้ค้างชำระ คะแนนจะลดลง',
  debtStatus: 'สถานะหนี้',
  overdueDays: (n: number) => `ค้างมา ${num(n)} วัน`,
  // หนี้ของฉัน
  debtsTitle: 'หนี้ของฉัน',
  debtsText:
    'หนี้ทั้งหมดที่ผู้เล่นต้องชำระให้ธนาคาร ระบบจะหักชำระอัตโนมัติตอนสิ้นวัน หากเงินสดไม่พอ ยอดที่จ่ายไม่ได้จะกลายเป็นยอดค้างชำระ',
  guaranteeDebt: 'หนี้ค้ำประกัน',
  creditDebt: 'สินเชื่อ',
  emergencyDebt: 'เงินฉุกเฉิน',
  emergencyDaysLeft: (amount: number, days: number) => `${num(amount)} (เหลือเวลาคืน ${num(days)} วัน)`,
  pastDue: 'ค้างชำระ',
  // สินเชื่อ
  loanTitle: 'สินเชื่อ',
  loanText:
    'ผู้เล่นขอกู้เงินจากธนาคารได้โดยใช้คะแนนเครดิต หากคะแนนเหลือมากจะกู้ได้มากและเสียดอกเบี้ยต่ำ เมื่อกู้แล้วต้องรอ 30 วันจึงจะกู้ครั้งต่อไปได้ หากมีหนี้ค้างชำระ จะกู้ได้น้อยลง',
  loanNow: (limit: number, rate: number) =>
    `ปัจจุบันคุณกู้ได้ ${num(limit)} บาท ดอกเบี้ย ${rate.toLocaleString('th-TH')}% ต่อปี ระยะเวลาผ่อนชำระ 1 ปี`,
  loanAmount: 'จำนวนเงินที่ขอกู้',
  loanDaily: (n: number) => `ระบบจะหักคืนอัตโนมัติตอนสิ้นวัน วันละประมาณ ${num(n)} บาท`,
  loanButton: (n: number) => `กู้ ${num(n)} บาท`,
  // AUM2-CHG-118 (texts approved by Aum 2026-12-01): credit points spent and the 30-day wait between loans.
  loanCreditUse: (points: number) => `การกู้ครั้งนี้ใช้เครดิต ${num(points)} คะแนน`,
  loanWaitButton: (days: number) => `กู้ได้อีกครั้งในอีก ${num(days)} วัน`,
  // เงินฉุกเฉิน
  emergencyTitle: 'เงินฉุกเฉิน',
  // The rate follows the bank's interest changes (AUM2-CHG-131).
  emergencyText: (ratePct: number) =>
    `ผู้เล่นขอเงินฉุกเฉินจากธนาคารได้เมื่อเงินสดไม่พอใช้ในอัตราดอกเบี้ย ${num(ratePct)}% ต่อปี และต้องคืนให้ครบภายใน 60 วัน ระบบจะหักคืนอัตโนมัติตอนสิ้นวัน ขอได้ครั้งละหนึ่งก้อน เมื่อคืนครบแล้วจึงขอใหม่ได้`,
  emergencyButton: (n: number) => `ขอเงินฉุกเฉิน ${num(n)} บาท`,
  emergencyInUse: 'กำลังใช้อยู่ คืนครบแล้วจึงขอใหม่ได้',
  // ขายอุปกรณ์
  sellTitle: 'ขายอุปกรณ์',
  sellText:
    'ผู้เล่นขายอุปกรณ์เพื่อเปลี่ยนเป็นเงินสดได้ โดยจะได้เงินเท่ากับมูลค่าปัจจุบันของอุปกรณ์ แต่ไม่เกิน 85% ของราคาซื้อ หากหนี้ค้างนานจนกลายเป็นหนี้เสีย ธนาคารจะยึดอุปกรณ์ไปขาย และผู้เล่นจะได้เงินเพียง 70% ของมูลค่า',
  sellButton: 'ขาย',
  sellBagFull: 'ขายตอนนี้ไม่ได้ เพราะกระเป๋ากลางไม่มีช่องว่างพอเก็บของที่อยู่ในตู้นี้',
  // ปรับโครงสร้างหนี้ (AUM2-CHG-098, mockup approved by Aum 2026-11-30)
  restructureTitle: 'ปรับโครงสร้างหนี้',
  restructureText: (banDays: number, waitDays: number) =>
    `ธนาคารเสนอให้ปรับโครงสร้างหนี้ เพราะผู้เล่นค้างชำระเกิน 20 วัน ยอดค้างชำระทั้งหมดจะย้ายไปรวมกับเงินต้นของหนี้ค้ำประกัน และระยะเวลาผ่อนจะยืดออกไปอีก 5 ปี ทำให้ยอดผ่อนต่อวันลดลง ธนาคารจะยกเว้นค่าปรับที่ค้างให้ 50% และเพิ่มอีก 5% ต่อแต้มการต่อรองของผู้เล่น จำนวนวันค้างจะกลับเป็น 0 แต่คะแนนเครดิตจะลดลง 10 คะแนน และกู้สินเชื่อไม่ได้ ${num(banDays)} วัน เมื่อปรับโครงสร้างหนี้แล้ว ต้องรอ ${num(waitDays)} วันจึงขอปรับได้อีกครั้ง`,
  restructureExpires: (days: number) => `ข้อเสนอจะหมดอายุในอีก ${num(days)} วัน`,
  restructurePastDue: 'ยอดค้างชำระ',
  restructureWaived: (pct: number) => `ค่าปรับที่ได้รับยกเว้น (${num(pct)}%)`,
  restructureMoved: 'ยอดที่ย้ายไปรวมกับเงินต้น',
  restructurePrincipalAfter: 'หนี้ค้ำประกันหลังปรับ',
  restructureDailyNow: 'ยอดผ่อนเงินต้นต่อวันตอนนี้',
  restructureDailyAfter: 'ยอดผ่อนเงินต้นต่อวันหลังปรับ',
  restructureButton: 'ยอมรับการปรับโครงสร้างหนี้',
  restructureWaitMeta: (days: number) => `รอ ${num(days)} วัน`,
  restructureUsed: (days: number) =>
    `ขอปรับโครงสร้างหนี้ได้อีกครั้งในอีก ${num(days)} วัน หากในตอนนั้นยังค้างชำระเกิน 20 วัน`,
  loanBanned: (days: number) => `ช่วงนี้กู้สินเชื่อไม่ได้ เพราะเพิ่งปรับโครงสร้างหนี้ กู้ได้อีกครั้งในอีก ${num(days)} วัน`,
  loanBannedButton: (days: number) => `กู้ได้อีกครั้งในอีก ${num(days)} วัน`,
  // โปะหนี้ (AUM2-CHG-208)
  prepay: {
    title: 'โปะหนี้',
    ownerTitle: 'โปะหนี้ค้ำประกัน',
    noFeeMeta: 'ไม่มีค่าธรรมเนียม',
    debtNames: {
      guarantee: 'หนี้ค้ำประกัน',
      credit: 'สินเชื่อธนาคาร',
      emergency: 'เงินฉุกเฉิน',
      restructure: 'หนี้ปรับโครงสร้าง',
    },
    creditIndex: (n: number) => `สินเชื่อธนาคาร ใบที่ ${num(n)}`,
    restructureIndex: (n: number) => `หนี้ปรับโครงสร้าง ก้อนที่ ${num(n)}`,
    rateBadge: (ratePct: number) => `ดอกเบี้ย ${ratePct.toLocaleString('th-TH')}% ต่อปี`,
    owedMeta: (owed: number, daily: number) => `คงเหลือ ${num(owed)} บาท · ผ่อนวันละประมาณ ${num(daily)} บาท`,
    owedMetaDays: (owed: number, daily: number, days: number) =>
      `คงเหลือ ${num(owed)} บาท · ผ่อนวันละ ${num(daily)} บาท · เหลือ ${num(days)} วัน`,
    pastDueBadge: (amount: number) => `ค้างชำระ ${num(amount)} บาท`,
    amountLabel: 'จำนวนเงินที่ต้องการโปะ',
    payAllChip: 'โปะปิดยอดทั้งหมด',
    useAllCashChip: 'ใช้เงินที่มีทั้งหมด',
    remainingAfter: 'ยอดหนี้คงเหลือหลังโปะ',
    closedLabel: '0 บาท · ปิดหนี้ก้อนนี้หมดแล้ว',
    interestSaved: 'ดอกเบี้ยรายวันที่ลดลง',
    interestSavedVal: (n: number) => (n > 0 ? `ลดลงวันละ ${num(n)} บาท` : 'ลดลงน้อยกว่าวันละ 1 บาท'),
    pastDueCleared: 'นำไปล้างยอดค้างชำระก่อน',
    creditReturned: 'คะแนนเครดิตที่ได้คืนทันที',
    creditReturnedVal: (n: number) => `+${num(n)} คะแนน`,
    button: (amount: number) => `โปะหนี้ ${num(amount)} บาท`,
    buttonClose: (amount: number) => `โปะปิดหนี้ ${num(amount)} บาท`,
    noCash: 'เงินสดไม่พอสำหรับโปะหนี้ในตอนนี้',
    confirmTitle: 'ยืนยันการโปะหนี้',
    confirmDebt: 'หนี้ที่เลือกโปะ',
    confirmPay: 'ยอดที่จ่ายทันที',
    confirmCashAfter: 'เงินสดคงเหลือหลังโปะ',
    confirmOwnerCashAfter: 'เงินส่วนตัวคงเหลือหลังโปะ',
    confirmCancel: 'ยกเลิก',
    confirmSubmit: 'ยืนยันโปะหนี้',
    doneNotice: (debtLabel: string, amount: number, closed: boolean, creditBack: number) =>
      `${closed ? 'โปะปิด' : 'โปะ'}${debtLabel} ${num(amount)} บาทเรียบร้อยแล้ว${creditBack > 0 ? ` และได้รับเครดิตคืน ${num(creditBack)} คะแนน` : ''}`,
  },
};
