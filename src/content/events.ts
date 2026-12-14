// Random events (AUM2-CHG-131): labels of the morning news card, the shop icons and the screens that show an event.
// Event names, stories and effects live in data/events.json (approved by Aum 2026-12-02).
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const num = (v: number) => v.toLocaleString('th-TH');

export const events = {
  newsTitle: 'ข่าวเช้านี้',
  ok: 'รับทราบ',
  // AUM2-CHG-138: the news card with more than one branch.
  sectionAll: 'ข่าวทั่วไป',
  sectionProvince: (province: string) => `ข่าวสารจังหวัด · ${province}`,
  sectionShop: (shop: string) => `เหตุการณ์ในร้าน · ${shop}`,
  sectionOthers: 'สาขาอื่น',
  provinceLine: (names: string, more: number, branches: number) =>
    `${names}${more > 0 ? ` และอีก ${num(more)} จังหวัด` : ''} · มีสาขาของคุณ ${num(branches)} สาขา`,
  branchSummary: (events: number, branches: number) => `${num(events)} เรื่อง ใน ${num(branches)} สาขา`,
  showMore: (n: number) => `ดูเพิ่มอีก ${num(n)} เรื่อง`,
  /** Date label on the card head: "12 ม.ค. 69". */
  shortDate: (d: { dayOfMonth: number; month: number }) => `${d.dayOfMonth} ${MONTHS[d.month]}`,
  daysLeft: (n: number) => `เหลืออีก ${num(n)} วัน`,
  startsOn: (d: { dayOfMonth: number; month: number }) => `เริ่ม ${d.dayOfMonth} ${MONTHS[d.month]}`,
  happened: 'เกิดแล้ว',
  mustChoose: 'ต้องเลือก',
  startsToday: 'เริ่มวันนี้',
  lastsDays: (n: number) => (n > 1 ? ` นาน ${num(n)} วัน` : ''),
  directionUp: 'ขึ้น',
  directionDown: 'ลง',
  hour: (h: number) => `${String(h).padStart(2, '0')}:00`,
  /** Wholesale price tags. */
  priceUp: (pct: number) => `แพงขึ้น ${num(pct)}%`,
  priceDown: (pct: number) => `ถูกลง ${num(pct)}%`,
  harvest: 'หน้าผลผลิต ถูกลง 30%',
  unavailable: 'วันนี้ไม่มีขาย',
  checkoutUnavailable: 'มีของที่วันนี้ไม่มีขายอยู่ในตะกร้า',
  /** Selling-day hour row while the shop cannot sell. */
  blockedHour: { power_outage: 'ไฟดับ ขายไม่ได้', water_outage: 'น้ำไม่ไหล ขายไม่ได้' } as Record<string, string>,
  /** Day summary line. */
  summaryMore: (n: number) => `เหตุการณ์วันนี้ทำให้มีลูกค้าเลือกร้านเพิ่มประมาณ ${num(n)} คน`,
  summaryLess: (n: number) => `เหตุการณ์วันนี้ทำให้ลูกค้าที่เลือกร้านลดลงประมาณ ${num(n)} คน`,
  summaryClosed: (name: string) => `วันนี้ร้านเปิดขายไม่ได้เพราะ${name}`,
  summarySick: (name: string) => `${name}ลาป่วย`,
  weatherTitle: 'อากาศวันนี้',
  ended: 'จบแล้ว',
  /** Event calendar (Aum 2026-12-02). */
  calendarTitle: 'ปฏิทิน',
  calendarTabs: { month: 'ปฏิทิน', soon: 'กำลังจะมาถึง', year: 'ทั้งปี 12 เดือน' },
  relevanceBoost: 'ดีกับร้านคุณ',
  relevanceWarn: 'กระทบร้านคุณ',
  today: 'วันนี้',
  inDays: (n: number) => `อีก ${num(n)} วัน`,
  noFestivalsSoon: 'ใน 30 วันข้างหน้าไม่มีเทศกาลหรือวันสำคัญ',
  noFestivalsMonth: 'เดือนนี้ไม่มีเทศกาลหรือวันสำคัญ',
  monthName: (m: number) => ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'][m],
  monthShort: (m: number) => MONTHS[m],
  monthYear: (month: number, yearShort: number) =>
    `${['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'][month]} ${yearShort}`,
  weekdays: ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'],
  legendBad: 'เรื่องร้าย',
  legendGood: 'เรื่องดี',
  legendSoon: 'กำลังจะมา',
  dayTitle: (d: { dayOfMonth: number; month: number }) => `วันที่ ${d.dayOfMonth} ${MONTHS[d.month]}`,
  todayMark: '(วันนี้)',
  noEvents: 'ไม่มีเหตุการณ์ในวันที่เลือก',
  close: 'ปิด',
  netWorthTitle: 'ทรัพย์สินสุทธิ',
  netWorthAssets: 'สิ่งที่คุณมี',
  netWorthDebts: 'สิ่งที่คุณเป็นหนี้',
  netWorthTotal: 'ทรัพย์สินสุทธิของคุณ',
  netWorthNote: 'ถ้าหนี้มากกว่าสิ่งที่มี ยอดจะติดลบ',
  netWorthLine: {
    cash: 'เงินสด',
    stock: 'วัตถุดิบในคลัง',
    equipment: 'อุปกรณ์ในร้าน',
    deposits: 'เงินประกันที่ตั้งร้าน',
    ownerCash: 'เงินสดส่วนตัวของคุณ',
    companyShare: (pct: number) => `ส่วนที่คุณถือของทรัพย์สินสุทธิบริษัท (${pct}%)`,
    debts: 'หนี้ธนาคารและหนี้ค้ำประกัน',
    unpaid: 'บิลที่ยังไม่ได้จ่าย',
    guarantee: 'หนี้ค้ำประกันและดอกเบี้ยค้างจ่าย',
    ownerLoan: 'เงินที่ยืมจากบริษัท',
    tax: 'ภาษีที่ต้องจ่าย',
  },
};
