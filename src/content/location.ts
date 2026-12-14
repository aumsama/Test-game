// Location Selection and shop naming (file 04 "Location Selection").
const J = '\u2060';
export const location = {
  provinceHeading: 'เลือกจังหวัด',
  provinceSearchPlaceholder: 'พิมพ์ชื่อจังหวัด',
  provinceNotFound: 'ไม่พบจังหวัดนี้',
  provinceAreaCount: (count: number) => `${count.toLocaleString('th-TH')} ทำเล`,

  categoryHeading: (province: string) => `เลือกหมวดทำเลใน${province}`,
  categoryNames: {
    education: 'ย่านการศึกษา',
    commercial: 'ย่านการค้า',
    community: 'ย่านชุมชน',
    industrial: 'ย่านอุตสาหกรรม',
    tourism: 'ย่านท่องเที่ยว',
  },
  /**
   * What marks each Market Category, shown on its card (AUM2-CHG-116, Aum's sample 2026-12-01). J (word joiner)
   * keeps compound words such as สามทุ่ม and นักชิม on one line.
   */
  categoryDescriptions: {
    education: `ย่านโรงเรียนและมหาวิทยาลัยที่คึกคักช่วงเช้าและหลังเลิกเรียน ลูก${J}ค้าหลักคือนัก${J}เรียนและนัก${J}ศึกษา เปิด${J}ร้านได้ถึงสาม${J}ทุ่ม`,
    commercial: `ศูนย์กลางธุรกิจและออฟฟิศที่มีคนพลุกพล่านตลอดวัน กำลังซื้อสูงและลูก${J}ค้าหลากหลาย แลกมากับค่า${J}เช่าที่แพงและการแข่งขันที่ดุเดือด`,
    community: `ย่านที่พักอาศัยของคนในพื้นที่ ลูก${J}ค้ากระจายหลายกลุ่ม ทั้งครอบครัว ผู้${J}ใช้${J}แรงงาน พ่อ${J}บ้าน${J}แม่${J}บ้าน และผู้${J}สูง${J}อายุ เปิด${J}ร้านได้ถึงสี่${J}ทุ่ม`,
    industrial: `ย่านโรงงานและนิคมอุตสาหกรรม ลูก${J}ค้าเกือบหนึ่งในสามเป็นผู้${J}ใช้${J}แรงงาน ส่วน${J}ที่${J}เหลือกระจายหลายกลุ่ม เปิด${J}ร้านได้ถึงสาม${J}ทุ่ม`,
    tourism: `ย่านสถานที่${J}ท่อง${J}เที่ยวที่มีนัก${J}ท่อง${J}เที่ยวและนัก${J}ชิมแวะ${J}เวียนมามากกว่าย่านอื่น เปิด${J}ร้านได้จนถึงเที่ยง${J}คืน`,
  },
  categoryAreaCount: (count: number) => `${count.toLocaleString('th-TH')} ทำเล`,

  areaHeading: (province: string, category: string) => `ทำเล${category} · ${province}`,
  tierNames: {
    high: 'ทำเลทอง',
    medium: 'ทำเลมาตรฐาน',
    low: 'ทำเลประหยัด',
  },
  /** TEMP: area display name is not specified yet (Spec question in PR #83). */
  areaName: (ordinal: number) => `ทำเลหมายเลข ${String(ordinal).padStart(4, '0')}`,
  trafficLabel: 'ปริมาณคนสัญจร',
  rentLabel: 'ค่าเช่าต่อวัน',
  depositLabel: 'เงินประกัน',
  depositShort: (n: number) => `เงินสดไม่พอจ่ายเงินประกัน ขาดอีก ${n.toLocaleString('th-TH')} บาท`,
  competitorLabel: 'คู่แข่ง',
  hoursLabel: 'เวลาเปิด/ปิด',
  people: (n: number) => `${n.toLocaleString('th-TH')} คน`,
  baht: (n: number) => `${n.toLocaleString('th-TH')} บาท`,
  hours: (open: string, close: string) => `${open}–${close} น.`,
  emptyTier: 'ไม่มีทำเลระดับนี้ในหมวดนี้',
  /** The card gives only an estimate of competitors; the odds stay hidden (AUM2-CHG-110). */
  competitorRange: (min: number, max: number) => `ประมาณ ${min}–${max} ร้าน`,
  ownedLabel: 'ทำเลของฉัน',
  /** Shop size (AUM2-CHG-152): the tag on each tier card and the size buttons when a business has more than one size. */
  shopSize: (sqm: number) => `ร้าน ${sqm} ตร.ม.`,
  shopSizeHeading: 'ขนาดร้าน',
  ownedCount: (owned: number, total: number) => `${owned.toLocaleString('th-TH')} / ${total.toLocaleString('th-TH')}`,
  tierFull: 'เลือกครบทุกทำเลแล้ว',
  back: 'กลับ',
  selectArea: 'เลือกทำเลนี้',

  nameHeading: 'ตั้งชื่อร้าน',
  nameBusinessLabel: 'ธุรกิจ',
  nameAreaLabel: 'ทำเล',
  nameLabel: 'ชื่อร้าน',
  namePlaceholder: 'พิมพ์ชื่อร้าน',
  confirmShop: 'ยืนยันตั้งร้าน',
  equipmentPending: 'ขั้นต่อไปคือเลือกอุปกรณ์',

  // Shop Takeover (AUM2-CHG-186)
  takeoverBadge: 'มีร้านประกาศเซ้ง',
  takeoverViewBtn: 'ดูประกาศเซ้ง',
  takeoverSelectBtn: 'รับเซ้งร้านนี้',
  takeoverCloseBtn: 'ปิด',
  takeoverModalTitle: 'ประกาศเซ้งร้านพร้อมอุปกรณ์',
  takeoverTierNames: {
    budget: 'ชุดประหยัด',
    ready: 'ชุดพร้อมขาย',
    upgraded: 'ชุดอัปเกรด',
  },
  takeoverSummaryPrice: 'ค่าเซ้งอุปกรณ์และเคาน์เตอร์',
  takeoverDepositRow: 'เงินประกันพื้นที่',
  takeoverTotalToday: 'ยอดจ่ายรวมวันนี้',
  takeoverCashAfter: 'เงินสดคงเหลือหลังจ่าย',
  takeoverItemsHeading: (count: number) => `รายการของในร้าน ${count.toLocaleString('th-TH')} ชิ้น`,
  takeoverOriginalPrice: (thb: number) => `ราคาใหม่ ${thb.toLocaleString('th-TH')} บาท`,
  takeoverBookValue: (thb: number) => `ราคาเซ้ง ${thb.toLocaleString('th-TH')} บาท`,
  takeoverDaysLeft: (days: number) => `เหลืออายุใช้งานประมาณ ${days.toLocaleString('th-TH')} วัน`,
  takeoverSavedNote: (savedThb: number) => `ประหยัดกว่าซื้อใหม่ ${savedThb.toLocaleString('th-TH')} บาท`,
  takeoverCashShort: 'เงินสดไม่พอจ่ายเงินประกันพื้นที่และค่าเซ้งร้านรวมกัน',
  takeoverChip: (tierName: string, count: number) => `รับเซ้ง · ${tierName} · ${count.toLocaleString('th-TH')} ชิ้น`,

  // Brand Inheritance (AUM2-CHG-186)
  brandHeading: 'แบรนด์ของสาขาใหม่',
  brandModeInherit: 'ใช้แบรนด์เดิม',
  brandModeNew: 'ตั้งแบรนด์ใหม่',
  brandSourceLabel: 'สาขาต้นแบบ',
  brandSourceSales: (units: number) => `ขาย 7 วันล่าสุด ${units.toLocaleString('th-TH')} ชุด`,
  brandSignatureLabel: 'เมนูหลักที่ต้องขาย',
  brandSignatureNone: 'ยังไม่มีเมนูที่ขาย',
  brandBonusLabel: 'โบนัสชื่อเสียง',
  brandBonusValue: (rep: number, days: number) => `+${rep.toLocaleString('th-TH')} คะแนน · ${days.toLocaleString('th-TH')} วัน`,
  brandBonusZero: (units: number) => `ขายเมนูหลักอีก ${units.toLocaleString('th-TH')} ชุด จะได้โบนัสชื่อเสียง`,
  brandBonusRule: (menuName: string, units: number) => `จากยอดขาย${menuName} ${units.toLocaleString('th-TH')} ชุดใน 7 วันล่าสุด`,
  brandSuffixLabel: 'ชื่อสาขาต่อท้าย',
  brandSuffixPlaceholder: 'เช่น สาขา 2 หรือ สีลม',
  brandFullNameLabel: 'ชื่อร้านที่จะแสดง',

  // Branch Menu & Price Copy before company registration (AUM2-CHG-190)
  menuCopyHeading: 'เมนูและราคาขายของสาขาใหม่',
  menuCopyModeCopy: 'ใช้เมนูสาขาเดิม',
  menuCopyModeFresh: 'จัดเมนูใหม่เอง',
  menuCopySourceLabel: 'สาขาต้นแบบ',
  menuCopySourceCount: (recipes: number, priced: number) =>
    recipes === priced
      ? `${recipes.toLocaleString('th-TH')} เมนูพร้อมขาย`
      : `${recipes.toLocaleString('th-TH')} สูตร · ตั้งราคา ${priced.toLocaleString('th-TH')} เมนู`,
  menuCopyRecipesLabel: 'สูตรอาหาร',
  menuCopyRecipesValue: (n: number) => `${n.toLocaleString('th-TH')} เมนู`,
  menuCopyPricesLabel: 'ราคาขาย',
  menuCopyPricesValue: (n: number) => (n > 0 ? `ตั้งราคาแล้ว ${n.toLocaleString('th-TH')} เมนู` : 'ยังไม่ได้ตั้งราคา'),
  menuCopyToppingsLabel: 'ท็อปปิ้งที่เปิดไว้',
  menuCopyToppingsValue: (n: number) => `${n.toLocaleString('th-TH')} รายการ`,
  menuCopyAddOnLabel: 'ข้าวแนบ',
  menuCopyFlexibleNote: 'เปิดร้านแล้วสามารถเพิ่มเมนู แก้สูตร หรือปรับราคาขายของสาขานี้เองได้',
} as const;
