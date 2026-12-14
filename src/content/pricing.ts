// Sell Price and Branch Hours strings (file 04 "Sell Price Screen", "Branch Hours Screen").
// Labels not in file 04 were approved by Aum on 2026-11-27.
const baht = (v: number) => `${v.toLocaleString('th-TH', { maximumFractionDigits: 2 })} บาท`;

export const pricing = {
  heading: 'ตั้งราคาขาย',
  back: 'กลับ',
  sellPrice: 'ราคาขาย (บาท/ชุด)',
  sellPriceUnit: (unit: string) => `ราคาขาย (บาท/${unit})`,
  savePrice: 'บันทึกราคาขาย',
  saved: 'บันทึกราคาแล้ว',
  unsaved: 'ยังไม่บันทึกราคา',
  ingredientCost: 'ต้นทุนวัตถุดิบต่อหน่วย',
  packagingCost: 'ค่ากล่องและถุงต่อหน่วย',
  packagingCostCup: 'ค่าแก้วและถุงต่อหน่วย',
  unitCost: 'ต้นทุนรวมต่อหน่วย',
  qualityScore: 'ความอร่อย',
  referencePrice: 'ราคาอ้างอิง',
  profit: 'กำไรต่อหน่วย',
  notComputable: 'ยังคำนวณไม่ได้ ซื้อวัตถุดิบให้ครบก่อน',
  baht,
  goHours: 'กลับหน้าร้าน',
  goHoursBlocked: 'บันทึกราคาให้ครบทุกเมนูก่อน',
  deliveryHeading: 'ราคาเดลิเวอรี',
  deliveryMarkup: 'บวกราคาจากหน้าร้าน',
  deliveryMarkupValue: (pct: number) => (pct > 0 ? `+${pct}%` : 'ไม่บวก'),
  deliveryPriceLine: (name: string, priceThb: number) => `${name} ${baht(priceThb)}`,

  hoursHeading: 'เวลาเปิด–ปิด',
  areaAllows: 'ทำเลนี้เปิดได้',
  hoursDuration: (openHours: number, maxHours: number) => `เปิด ${openHours}/${maxHours} ชม.`,
  openTime: 'เวลาเปิดร้าน',
  closeTime: 'เวลาปิดร้าน',
  hour: (h: number) => `${String(h).padStart(2, '0')}:00`,

} as const;
