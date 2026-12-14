// Stock screen strings (AUM2-CHG-089). Approved by Aum on 2026-11-29 with the mockup; the bag is "กระเป๋า" (Aum, 18:24).
const num = (v: number) => v.toLocaleString('th-TH', { maximumFractionDigits: 2 });

export const storage = {
  heading: 'คลังสินค้า',
  back: 'กลับ',
  canSellHeading: 'สต็อกวันนี้',
  sets: (n: number, unit = 'ชุด') => `${num(n)} ${unit}`,
  runsOutFirst: 'ของที่จะหมดก่อน',
  tabBag: 'กระเป๋า',
  tabWarehouse: 'คลังของร้าน',
  groupIngredients: 'วัตถุดิบ',
  groupPackaging: 'บรรจุภัณฑ์',
  fresh: 'ของสด',
  dry: 'ของแห้ง',
  freshInBag: 'ของสด · เสียตอนเที่ยงคืน',
  daysLeft: (n: number) => `เหลือ ${num(n)} วัน`,
  qty: (q: number, unit: 'g' | 'ml' | 'piece' | 'egg') =>
    unit === 'g' ? `${num(q / 1000)} กก.` : unit === 'ml' ? `${num(q / 1000)} ลิตร` : unit === 'egg' ? `${num(q)} ฟอง` : `${num(q)} ชิ้น`,
  bagSlots: (used: number, cap: number) => `ใช้ ${used}/${cap} ช่อง`,
  capUsed: (used: number, cap: number) => `ใช้ ${num(used)} / ${num(cap)} กก.`,
  freeNote: (fresh: number, dry: number) => `ตู้เย็นว่าง ${num(fresh)} กก. · ตู้ของแห้งว่าง ${num(dry)} กก.`,
  bagWarning: 'ของสดในกระเป๋าไม่ได้แช่เย็น จะเสียตอนเที่ยงคืน ย้ายเข้าตู้เย็นก่อน',
  fridgeHelp: ['ตู้เย็นเก็บของสดให้อยู่ได้นานกว่าวางข้างนอก'] as readonly string[],
  fridgeHelpTitle: 'ของสดในตู้เย็น',
  noFridge: 'ยังไม่มีตู้เย็น ติดตั้งตู้เย็นในโหมดตกแต่งร้านก่อน',
  noCabinet: 'ยังไม่มีตู้ของแห้ง ติดตั้งตู้ของแห้งในโหมดตกแต่งร้านก่อน',
  goDecorate: 'ไปตกแต่งร้าน',
  moveIn: 'ย้ายเข้าคลัง',
  moveAllIn: 'ย้ายทั้งหมดเข้าคลัง',
  moveOut: 'ย้ายออก',
  warehouseEmpty: 'ยังไม่มีของในคลัง',
  bagEmpty: 'ยังไม่มีของในกระเป๋า',

  // Shop Overview cards
  spoilTonight: (n: number) => `ของสด ${num(n)} รายการจะเสียตอนเที่ยงคืน`,
  items: (n: number) => `${num(n)} รายการ`,
  view: 'ดู ›',
};
