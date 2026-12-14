import { BUSINESS_LIST } from '../config/businesses';
/** Bank repayment scene + first business choice — docs/01. */
export const bank = {
  officerName: 'เจ้าหน้าที่ธนาคาร',
  imageCode: 'intro/bank-loan-dialogue',
  tap1: (name: string) =>
    `สวัสดีครับ คุณ${name} ผมเตรียมรายละเอียดแผนชำระหนี้ไว้ให้แล้วครับ ตอนนี้ยอดเงินต้นคงเหลืออยู่ที่ห้าล้านบาท ลองดูรายละเอียดแล้วเลือกแผนที่ต้องการได้เลยครับ`,
  planYears: (years: number) => `${years} ปี`,
  planDoc: {
    office: 'ฝ่ายสินเชื่อ',
    title: 'ข้อเสนอแผนการชำระหนี้',
    pageOf: (page: number, total: number) => `แผนที่ ${page} จาก ${total}`,
    borrowerLabel: 'ผู้ค้ำประกัน',
    principalLabel: 'เงินต้นคงเหลือ',
    principalValue: '5,000,000 บาท',
    rateLabel: 'อัตราดอกเบี้ย',
    rateValue: '15% ต่อปี คิดจากเงินต้นคงเหลือรายวัน',
    termLabel: 'ระยะเวลาผ่อนชำระ',
    termValue: (years: number) => `${years} ปี`,
    dailyPrincipalLabel: 'เงินต้นที่ต้องชำระต่อวัน',
    firstDayLabel: 'ยอดชำระวันแรก (เงินต้น + ดอกเบี้ย)',
    totalInterestLabel: 'ดอกเบี้ยรวมทั้งสัญญา (โดยประมาณ)',
    baht: (amount: string) => `${amount} บาท`,
    explainHeading: 'คำอธิบาย',
    explainGeneral:
      'ยอดชำระในแต่ละวันประกอบด้วยเงินต้นจำนวนคงที่ กับดอกเบี้ยที่คิดจากเงินต้นที่ยังค้างอยู่ เมื่อเงินต้นลดลง ดอกเบี้ยก็ลดลงตาม ยอดที่ต้องจ่ายในแต่ละวันจึงค่อย ๆ ต่ำลงจนครบสัญญา',
    explainPlan: {
      5: 'ยอดชำระต่อวันสูงที่สุดในสี่แผน แต่หนี้หมดเร็วที่สุดและเสียดอกเบี้ยรวมน้อยที่สุด',
      10: 'ยอดชำระต่อวันลดลงเกือบครึ่งเมื่อเทียบกับแผน 5 ปี แต่ผ่อนนานขึ้นเท่าตัว ดอกเบี้ยรวมจึงสูงขึ้นตาม',
      15: 'ยอดชำระต่อวันต่ำลงอีก แต่ต้องผ่อนนาน และดอกเบี้ยรวมจะสูงกว่าเงินต้นที่กู้',
      20: 'ยอดชำระต่อวันต่ำที่สุด แต่ใช้เวลานานที่สุดและเสียดอกเบี้ยรวมมากที่สุด',
    } as Record<number, string>,
    lateFee: 'หากชำระล่าช้า มีค่าปรับวันละ 100 บาท',
    prev: '‹ แผนก่อนหน้า',
    next: 'แผนถัดไป ›',
  },
  confirmPlan: 'ยืนยันแผนชำระ',
  tap5: (name: string, years: number) =>
    `เรียบร้อยครับ คุณ${name} ผมบันทึกแผนชำระ ${years} ปี ไว้แล้ว นี่เป็นสำเนาแผนชำระ เก็บไว้ดูยอดที่ต้องจ่ายได้เลยครับ กรุณาชำระให้ตรงเวลาด้วยนะครับ เพื่อหลีกเลี่ยงค่าปรับ ขอให้โชคดีครับ`,
  tap6: 'เอาล่ะ ทีนี้มาดูกันว่า ฉันควรจะขายอะไรดี',
} as const;

export const business = {
  heading: 'จะเริ่มจากอะไรดี?',
  cashLabel: 'เงินในบัญชี',
  cashAmount: '50,000 บาท',
  /** Card text of every business, from data/businesses/<id>.json (AUM2-CHG-156). */
  cards: Object.fromEntries(
    BUSINESS_LIST.map((b) => [b.businessTypeId, { title: b.text.name, body: b.text.cardBody, start: `เริ่ม${b.text.name}` }]),
  ) as Record<string, { title: string; body: string; start: string }>,
  /** Takeaway / dine-in tag on each business card (Aum, 2026-12-05, AUM2-CHG-152). */
  serviceStyle: { takeaway: 'Takeaway', dine_in: 'Dine-in' } as Record<string, string>,
  /** Selling unit of each business (file 02 business datasets): set, box, cup. */
  unit: Object.fromEntries(BUSINESS_LIST.map((b) => [b.businessTypeId, b.text.sellUnit])) as Record<string, string>,
  /** Future DLC storefront preview labels (AUM2-CHG-194). */
  dlcLockedBadge: 'แพ็กเสริม',
  dlcPackRequired: (packName: string) => `ปลดล็อกเมื่อซื้อ${packName}`,
} as const;
