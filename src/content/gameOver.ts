// Game Over Screen strings (AUM2-CHG-098, mockup approved by Aum 2026-11-30; file 04 "Game Over Screen").
const num = (v: number) => v.toLocaleString('th-TH');

export const gameOver = {
  title: 'GAME OVER',
  heading: 'กิจการไปต่อไม่ได้แล้ว',
  sub: (shop: string, days: number) => `${shop} · เล่นมาทั้งหมด ${num(days)} วัน`,
  causeTitle: 'สาเหตุ',
  cause: (overdueDays: number) =>
    `หนี้ค้างชำระมาครบ ${num(overdueDays)} วันจนกลายเป็นหนี้เสีย ธนาคารไม่ให้กู้เพิ่มและปรับโครงสร้างหนี้ไม่ได้แล้ว ร้านไม่มีอุปกรณ์เหลือให้ขาย และเงินสดที่มีไม่พอซื้อวัตถุดิบมาทำเมนูที่ถูกที่สุดแม้แต่ 10 ชุด จึงเปิดร้านต่อไม่ได้`,
  summaryTitle: 'สรุปกิจการ',
  daysPlayed: 'จำนวนวันที่เล่น',
  days: (n: number) => `${num(n)} วัน`,
  finalCash: 'เงินสดสุดท้าย',
  debtLeft: 'หนี้คงเหลือ',
  assets: 'ทรัพย์สิน',
  lifetimeSales: 'ยอดขายตลอดเกม',
  lifetimeProfit: 'กำไรหรือขาดทุนสะสม',
  baht: (v: number) => `${v < 0 ? '−' : ''}${num(Math.abs(v))} บาท`,
  eventsTitle: 'เหตุการณ์สำคัญ',
  event: {
    first_open: () => 'เปิดร้านวันแรก',
    credit: (thb: number) => `กู้สินเชื่อ ${num(thb)} บาท`,
    emergency: (thb: number) => `ขอเงินฉุกเฉิน ${num(thb)} บาท`,
    equipment_sale: (name: string) => `ขาย${name}`,
    fell_behind: () => 'เริ่มค้างชำระ',
    fell_behind_again: () => 'เริ่มค้างชำระอีกครั้ง',
    restructure: () => 'ปรับโครงสร้างหนี้',
    bad_debt: () => 'กลายเป็นหนี้เสีย',
    seized: (name: string) => `ธนาคารยึด${name}`,
    game_over: () => 'ปิดกิจการ',
  },
  restart: 'เริ่มใหม่',
};
