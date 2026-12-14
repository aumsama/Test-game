// Thai player-facing copy for company and overseas incidents (AUM2-CHG-221).
import type { IncidentEffect, IncidentFactorId, IncidentOutcome } from '../config';
import { corporateChainNews, corporateIncidentTexts } from './incidentsCorp';
import { chainNews as earlyChainNews, earlyIncidentTexts as shopTexts } from './incidentsEarly';

const earlyIncidentTexts = { ...shopTexts, ...corporateIncidentTexts };
const chainNews = { ...earlyChainNews, ...corporateChainNews };

const num = (v: number) => Math.round(v).toLocaleString('th-TH');
const baht = (v: number) => `${num(v)} บาท`;
const sign = (v: number) => (v > 0 ? `+${num(v)}` : `${num(v)}`);

interface IncidentText {
  title: string;
  story: (brand: string, place: string) => string;
  options: Record<string, { label: string; detail: string }>;
  /** One headline per result, per option. */
  results: Record<string, Record<IncidentOutcome, string>>;
}

const texts: Record<string, IncidentText> = {
  partner_qc: {
    title: 'ร้านหุ้นส่วนทำคุณภาพตก',
    story: (brand, place) => `ผู้ตรวจพบว่าร้านแบรนด์ ${brand} ที่${place}ทำอาหารไม่ได้มาตรฐาน ลูกค้าเริ่มบ่นเรื่องรสชาติและความสะอาด`,
    options: {
      send_team: { label: 'ส่งทีมจากสำนักงานใหญ่ไปแก้ด้วยตัวเอง', detail: 'เสียค่าเดินทางและค่าทีม แต่คุมงานได้ใกล้ชิด' },
      negotiate: { label: 'เจรจาให้หุ้นส่วนแก้ไขเอง', detail: 'ราคาถูกกว่า แต่ต้องพึ่งความร่วมมือของอีกฝ่าย' },
    },
    results: {
      send_team: {
        great: 'ทีมแก้ปัญหาได้เร็ว ลูกค้ากลับมาและยอดขายดีขึ้น',
        plan: 'ทีมแก้ปัญหาได้ตามที่ตั้งใจ คุณภาพดีขึ้นพอสมควร',
        side: 'คุณภาพดีขึ้น แต่ทีมในสำนักงานใหญ่เหนื่อยและหุ้นส่วนไม่พอใจที่ถูกก้าวก่าย',
        bad: 'หุ้นส่วนมองว่าถูกดูถูก เกิดข้อพิพาทเรื่องสัญญาตามมา',
      },
      negotiate: {
        great: 'หุ้นส่วนยอมรับและแก้ไขอย่างจริงจัง คุณภาพดีขึ้นมาก',
        plan: 'หุ้นส่วนรับปากแก้ไข คุณภาพดีขึ้นเล็กน้อย',
        side: 'หุ้นส่วนแก้ไขแค่ผิวเผิน และขอส่วนแบ่งเพิ่มเป็นการแลกเปลี่ยน',
        bad: 'หุ้นส่วนไม่ทำตาม คุณภาพแย่ลงอีก',
      },
    },
  },
  fx_shock: {
    title: 'ค่าเงินผันผวนหนัก',
    story: (_brand, place) => `ค่าเงินของ${place}กำลังอ่อนลงเร็ว ถ้าปล่อยไว้ รายได้ที่แปลงกลับเป็นเงินบาทจะลดลง`,
    options: {
      hedge: { label: 'ทำสัญญาล็อกอัตราแลกเปลี่ยน 30 วัน', detail: 'เสียค่าธรรมเนียมตามรายได้ของตลาดนี้ แต่รายได้แปลงเป็นเงินบาทมั่นคงขึ้น' },
      float: { label: 'ปล่อยตามตลาด', detail: 'ไม่เสียค่าธรรมเนียม แต่ลูกค้าอาจซื้อน้อยลงถ้าเศรษฐกิจแย่ตามค่าเงิน' },
    },
    results: {
      hedge: {
        great: 'ล็อกอัตราได้ดี และนักลงทุนสายอนุรักษ์มั่นใจในการบริหารความเสี่ยงของบริษัท',
        plan: 'ล็อกอัตราได้ตามที่ตั้งใจ รายได้เป็นบาทไม่ผันผวน 30 วัน',
        side: 'ล็อกอัตราได้แค่บางส่วน ยังเสียเปรียบเล็กน้อย',
        bad: 'ล็อกช้าเกินไป ได้อัตราที่อ่อนกว่าเดิม',
      },
      float: {
        great: 'ค่าเงินอ่อนแต่สินค้าดูถูกลง นักท่องเที่ยวและลูกค้าในพื้นที่มาซื้อมากขึ้น',
        plan: 'ค่าเงินอ่อนลง ยอดขายลดลงเล็กน้อย',
        side: 'ค่าเงินอ่อนลงและลูกค้าลดการใช้จ่ายชัดเจน',
        bad: 'ค่าเงินอ่อนหนัก ยอดขายตกแรง และชื่อเสียงแบรนด์ถูกกระทบ',
      },
    },
  },
  audit_pr: {
    title: 'ข่าวสุขอนามัยในครัว',
    story: (brand, place) => `มีคลิปในโซเชียลอ้างว่าครัวของ ${brand} (${place}) ไม่สะอาด คลิปถูกแชร์ไปหลายพันครั้ง`,
    options: {
      open_kitchen: { label: 'เปิดครัวให้ตรวจและชี้แจงต่อสาธารณะ', detail: 'ไม่เสียเงินล่วงหน้า แต่ผลขึ้นกับว่าครัวเรามาตรฐานดีแค่ไหน' },
      close_and_consult: { label: 'จ้างที่ปรึกษามาตรวจครัวทั้งบริษัท 7 วัน', detail: 'เสียค่าที่ปรึกษา ร้านยังเปิดขายตามปกติ แต่ตลอด 7 วันจะถูกหักเงินทุกวัน เท่ากับกำไรส่วนที่ได้จากยอดขายเมื่อวาน' },
    },
    results: {
      open_kitchen: {
        great: 'ครัวสะอาดจริง ผู้คนชื่นชมความโปร่งใส ยอดขายพุ่งขึ้น',
        plan: 'ชี้แจงสำเร็จ เรื่องเงียบไปเอง',
        side: 'ชี้แจงได้ แต่ต้องจ่ายค่าทำความสะอาดและปรับปรุงครัวเพิ่ม',
        bad: 'ตรวจพบจุดบกพร่องจริง ยอดขายตกและใบรับรอง GMP ถูกเตือน',
      },
      close_and_consult: {
        great: 'ที่ปรึกษาช่วยยกระดับมาตรฐานทั้งระบบ คุณภาพดีขึ้นชัดเจน',
        plan: 'ที่ปรึกษาตรวจเสร็จตามแผน ข่าวจางหายไป',
        side: 'ที่ปรึกษาตรวจเสร็จ ยังต้องจ่ายค่าแก้ไขเพิ่ม',
        bad: 'ตรวจแล้วข่าวยังไม่เงียบ ชื่อเสียงแบรนด์ลดลง',
      },
    },
  },
  staff_exodus: {
    title: 'พนักงานหลายสาขาลาออกพร้อมกัน',
    story: (brand) => `พนักงานของ ${brand} หลายสาขายื่นลาออกพร้อมกัน บอกว่าที่อื่นให้ค่าตอบแทนดีกว่า`,
    options: {
      bonus_retain: { label: 'จ่ายโบนัสรั้งพนักงานไว้', detail: 'เสียเงินโบนัสก่อน แต่ทีมส่วนใหญ่จะอยู่ต่อ' },
      hire_new: { label: 'รับคนใหม่มาแทนเอง', detail: 'เสียเงินน้อยกว่า แต่คนใหม่ต้องใช้เวลาเรียนรู้งาน' },
    },
    results: {
      bonus_retain: {
        great: 'พนักงานซาบซึ้งที่บริษัทใส่ใจ กำลังใจทีมปฏิบัติการดีขึ้นมาก',
        plan: 'พนักงานส่วนใหญ่ยอมอยู่ต่อ ทุกอย่างกลับสู่ปกติ',
        side: 'พนักงานอยู่ต่อ แต่ต้องจ่ายโบนัสให้คนอื่นที่ขอบ้างเพิ่ม',
        bad: 'บางคนรับโบนัสแล้วก็ยังลาออก ร้านเสียยอดขายช่วงขาดคน',
      },
      hire_new: {
        great: 'ได้คนใหม่ฝีมือดีมาแทน คุณภาพงานดีขึ้น',
        plan: 'รับคนใหม่ได้ทัน ร้านเปิดต่อได้ตามปกติ',
        side: 'ช่วงเปลี่ยนคนงานช้าลง ยอดขายลดลงเล็กน้อย',
        bad: 'คนใหม่ยังไม่คล่อง คุณภาพตก และยอดขายลดลง',
      },
    },
  },
  supplier_hike: {
    title: 'ซัพพลายเออร์หลักขึ้นราคา',
    story: (brand) => `ซัพพลายเออร์หลักของ ${brand} แจ้งว่าจะขึ้นราคาวัตถุดิบ และอาจส่งของช้ากว่าเดิม`,
    options: {
      long_contract: { label: 'ทำสัญญาซื้อระยะยาวเพื่อล็อกราคา', detail: 'เสียค่าทำสัญญา แต่ได้ราคาที่มั่นคงขึ้น' },
      new_supplier: { label: 'หาซัพพลายเออร์เจ้าใหม่', detail: 'ไม่เสียเงินล่วงหน้า แต่คุณภาพของอาจไม่เท่าเดิม' },
    },
    results: {
      long_contract: {
        great: 'ต่อรองได้ราคาดีกว่าที่คิด ได้เงินส่วนลดย้อนหลังกลับมา',
        plan: 'ล็อกราคาได้ตามแผน ต้นทุนนิ่ง',
        side: 'ล็อกราคาได้ แต่ต้องจ่ายค่าปรับเงื่อนไขเพิ่ม',
        bad: 'ซัพพลายเออร์ส่งของช้าแม้มีสัญญา ยอดขายลดลง',
      },
      new_supplier: {
        great: 'เจ้าใหม่ให้ของคุณภาพดีกว่าเดิม',
        plan: 'เปลี่ยนเจ้าใหม่ได้ราบรื่น คุณภาพเท่าเดิม',
        side: 'ของเจ้าใหม่คุณภาพต่ำกว่าเดิมเล็กน้อย',
        bad: 'ของเจ้าใหม่ไม่ได้มาตรฐาน คุณภาพตกและยอดขายลดลง',
      },
    },
  },
  media_interview: {
    title: 'สื่อขอสัมภาษณ์เรื่องการขยายสาขา',
    story: (brand) => `นิตยสารธุรกิจอยากสัมภาษณ์เรื่องการขยายสาขาของ ${brand} ต้องตอบรับภายในไม่กี่วัน`,
    options: {
      give_interview: { label: 'ให้สัมภาษณ์และเตรียมทีมประชาสัมพันธ์', detail: 'เสียค่าเตรียมงาน แต่ได้ภาพลักษณ์ดีถ้าไปได้สวย' },
      decline: { label: 'ปฏิเสธการสัมภาษณ์', detail: 'ไม่เสียเงิน แต่ก็ไม่ได้โอกาสสร้างชื่อ' },
    },
    results: {
      give_interview: {
        great: 'บทสัมภาษณ์ถูกแชร์เป็นวงกว้าง ลูกค้าใหม่เข้าร้านเพิ่มและชื่อเสียงแบรนด์ดีขึ้น',
        plan: 'การสัมภาษณ์ผ่านไปด้วยดี ชื่อเสียงแบรนด์ดีขึ้นเล็กน้อย',
        side: 'ให้สัมภาษณ์แล้วไม่มีใครสนใจนัก เสียค่าเตรียมงานฟรี',
        bad: 'ตอบพลาดบางคำถาม ชื่อเสียงแบรนด์ลดลง',
      },
      decline: {
        great: 'การเงียบกลับถูกมองว่าถ่อมตัว ชื่อเสียงแบรนด์ดีขึ้นเล็กน้อย',
        plan: 'ไม่มีอะไรเกิดขึ้น ทุกอย่างเหมือนเดิม',
        side: 'คู่แข่งได้ลงสื่อแทน ยอดขายลดลงเล็กน้อย',
        bad: 'สื่อลงข่าวว่าบริษัทปิดกั้น ยอดขายลดลง',
      },
    },
  },
  pos_outage: {
    title: 'ระบบ POS ล่มทั้งบริษัท',
    story: (brand) => `ระบบ POS ของ ${brand} ล่มพร้อมกันทุกสาขา ลูกค้าจ่ายเงินไม่ได้และพนักงานออกบิลไม่ได้`,
    options: {
      fast_repair: { label: 'จ้างทีมช่างซ่อมด่วน', detail: 'เสียค่าซ่อมแพง แต่ระบบกลับมาได้เร็ว' },
      wait_it: { label: 'รอทีมไอทีของบริษัทแก้เอง', detail: 'ไม่เสียเงิน แต่อาจใช้เวลานานกว่า' },
    },
    results: {
      fast_repair: {
        great: 'ช่างซ่อมเสร็จภายในชั่วโมงเดียว ลูกค้าแทบไม่รู้ตัวและยอดขายพุ่งขึ้น',
        plan: 'ระบบกลับมาใช้ได้เร็ว ไม่เสียหายมาก',
        side: 'ซ่อมเสร็จ แต่ต้องจ่ายค่าตรวจระบบเพิ่ม',
        bad: 'ซ่อมแล้วยังมีปัญหาซ้ำ ยอดขายลดลง',
      },
      wait_it: {
        great: 'ทีมไอทีแก้ได้เร็วกว่าที่คิดและไม่เสียเงินเลย',
        plan: 'ระบบกลับมาหลังรอสักพัก ยอดขายลดลงเล็กน้อย',
        side: 'ระบบล่มนานกว่าที่คิด ยอดขายลดลง',
        bad: 'ระบบล่มต่อเนื่องหลายวัน ยอดขายลดลงมาก',
      },
    },
  },
  supply_bottleneck: {
    title: 'วัตถุดิบนำเข้าติดขัด',
    story: (brand, place) => `วัตถุดิบหลักจากไทยที่ส่งไปให้ ${brand} ที่${place}ติดขัดที่ด่าน ของอาจมาไม่ทัน`,
    options: {
      local_ingredients: { label: 'เปลี่ยนไปใช้วัตถุดิบท้องถิ่น', detail: 'ไม่เสียเงินเพิ่ม แต่รสชาติอาจเพี้ยนจากต้นตำรับ' },
      wait_for_thai: { label: 'รอวัตถุดิบจากไทยต่อไป', detail: 'รสชาติเหมือนเดิม แต่ต้นทุนส่งด่วนสูงขึ้น' },
    },
    results: {
      local_ingredients: {
        great: 'ทีมวิจัยปรับสูตรให้เข้ากับวัตถุดิบท้องถิ่นได้ดีมาก ต้นทุนถูกลงถาวร',
        plan: 'เปลี่ยนวัตถุดิบได้ราบรื่น ไม่มีผลเสีย',
        side: 'รสชาติเพี้ยนเล็กน้อย ลูกค้าบางส่วนบ่น',
        bad: 'วัตถุดิบท้องถิ่นไม่ตรงสูตร กำไรต่อจานลดลงชั่วคราว',
      },
      wait_for_thai: {
        great: 'ทีมจัดซื้อหาทางส่งด่วนราคาดี ต้นทุนเพิ่มน้อยมาก',
        plan: 'ของมาถึงช้าและค่าขนส่งสูงขึ้นระยะหนึ่ง',
        side: 'ของมาช้า ขายได้น้อยลงหลายวันและค่าขนส่งสูงขึ้น',
        bad: 'ของค้างนาน ขายได้น้อยลงและค่าขนส่งสูงมาก',
      },
    },
  },
  global_opportunity: {
    title: 'โอกาสระดับโลก',
    story: (brand, place) => `แบรนด์ ${brand} ที่${place}ได้รับเชิญให้ร่วมงานเทศกาลอาหารนานาชาติ ซึ่งเป็นโอกาสให้คนทั่วโลกรู้จักแบรนด์`,
    options: {
      accept: { label: 'รับเชิญและลงทุนจัดบูธเต็มรูปแบบ', detail: 'ลงทุนสูง ผลขึ้นกับความแข็งแรงของแบรนด์และทีมการตลาด' },
      decline: { label: 'ปฏิเสธอย่างสุภาพ', detail: 'ไม่เสียเงิน และไม่เกิดอะไรขึ้น' },
    },
    results: {
      accept: {
        great: 'บูธได้รับความสนใจอย่างล้นหลาม ยอดขายเพิ่มและชื่อเสียงแบรนด์สูงขึ้น',
        plan: 'งานไปได้ดี ยอดขายเพิ่มขึ้นพอสมควร',
        side: 'งานจัดได้ แต่ค่าใช้จ่ายบานปลายและได้ผลตอบแทนไม่คุ้ม',
        bad: 'ผู้ชมน้อยกว่าที่คาด เสียเงินลงทุนไปเปล่าๆ',
      },
      decline: {
        great: 'คุณปฏิเสธโอกาสนี้',
        plan: 'คุณปฏิเสธโอกาสนี้',
        side: 'คุณปฏิเสธโอกาสนี้',
        bad: 'คุณปฏิเสธโอกาสนี้',
      },
    },
  },
};

const factorLabel: Record<IncidentFactorId, string> = {
  ops_lv: 'ฝ่ายปฏิบัติการ',
  acct_lv: 'ฝ่ายบัญชี',
  purchasing_lv: 'ฝ่ายจัดซื้อ',
  mkt_lv: 'ฝ่ายการตลาด',
  rnd_lv: 'ฝ่ายวิจัย',
  hq_morale: 'กำลังใจพนักงานสำนักงานใหญ่',
  iso: 'ใบรับรอง ISO 9001',
  gmp: 'ใบรับรอง GMP',
  holding: 'บริษัทโฮลดิ้ง',
  neg: 'ทักษะการเจรจาของคุณ',
  brand_stars: 'ชื่อเสียงของแบรนด์',
  taste: 'ความถูกปากคนท้องถิ่น',
  qc: 'คะแนนคุณภาพของร้าน',
  localized: 'ปรับเมนูให้เข้ากับท้องถิ่นแล้ว',
  cook: 'ทักษะอาหารของคุณ',
  speed: 'ทักษะความอึดของคุณ',
  service: 'ทักษะบริการของคุณ',
  mgmt: 'ทักษะจัดการงานของคุณ',
  mkt: 'ทักษะการตลาดของคุณ',
  acct_skill: 'ทักษะธุรการของคุณ',
  rd_skill: 'ทักษะจัดซื้อของคุณ',
  lead: 'ทักษะผู้นำของคุณ',
  shop_morale: 'กำลังใจพนักงานในร้าน',
  clean_stock: 'ไม่มีของเสียเมื่อวาน',
  stock_ready: 'วัตถุดิบในร้านพร้อม',
  board_trust: 'ความเชื่อมั่นของผู้ร่วมก่อตั้งและกรรมการ',
  cash_buffer: 'เงินสดสำรองของบริษัท',
  public_listed: 'บริษัทจดทะเบียนในตลาดหลักทรัพย์',
  overseas_count: 'จำนวนตลาดต่างประเทศ',
};

const deptName: Record<string, string> = {
  operations: 'ฝ่ายปฏิบัติการ',
  accounting: 'ฝ่ายบัญชี',
  purchasing: 'ฝ่ายจัดซื้อ',
  marketing: 'ฝ่ายการตลาด',
  research: 'ฝ่ายวิจัย',
  hr: 'ฝ่ายบุคคล',
  logistics: 'ฝ่ายโลจิสติกส์',
  all: 'พนักงานสำนักงานใหญ่',
};

/** One short line for a result effect, e.g. "ยอดขาย +10% นาน 30 วัน". */
function effectLine(e: IncidentEffect): string | null {
  switch (e.op) {
    case 'sales_pct':
      return e.value <= -100 ? `ปิดร้าน ไม่มียอดขาย ${num(e.days)} วัน` : `ยอดขาย ${sign(e.value)}% นาน ${num(e.days)} วัน`;
    case 'margin_pts':
      return e.days == null ? `อัตรากำไรของตลาดนี้ ${sign(e.value)}% ถาวร` : `อัตรากำไรของตลาดนี้ ${sign(e.value)}% นาน ${num(e.days)} วัน`;
    case 'take_pts':
      return `ส่วนแบ่งที่บริษัทได้ ${sign(e.value)} จุด นาน ${num(e.days)} วัน`;
    case 'taste_pts':
      return `ความถูกปากคนท้องถิ่น ${sign(e.value)} นาน ${num(e.days)} วัน`;
    case 'no_new_branches':
      return `เปิดสาขาใหม่ไม่ได้ ${num(e.days)} วัน`;
    case 'qc':
      return `คะแนนคุณภาพ ${sign(e.value)}`;
    case 'cash':
      return `เงินสด ${sign(e.value)} บาท`;
    case 'brand_rep':
      return `ชื่อเสียงแบรนด์ ${sign(e.value)}`;
    case 'hq_morale':
      return `กำลังใจ${deptName[e.dept] ?? 'พนักงาน'} ${sign(e.value)}`;
    case 'trust':
      return `ความเชื่อมั่นของนักลงทุน ${sign(e.value)}`;
    case 'cert_warn':
      return 'ใบรับรอง GMP ถูกเตือนและเข้าสู่ช่วงทดลอง';
    case 'fx_lock':
      return e.mode === 'pre' ? 'ล็อกอัตราแลกเปลี่ยนเดิม 30 วัน' : e.mode === 'half' ? 'ล็อกอัตราได้แค่ครึ่งเดียว 30 วัน' : 'ล็อกอัตราที่อ่อนลง 30 วัน';
    case 'fx_shock':
      return 'ค่าเงินอ่อนลง';
    case 'chain':
      return e.delay ? 'จะมีเรื่องตามมาในอีกไม่กี่วัน' : 'จะมีเรื่องตามมาในอีก 1-2 สัปดาห์';
    case 'dine_pct':
      return `ลูกค้าหน้าร้าน ${sign(e.value)}% นาน ${num(e.days)} วัน${e.after ? ` หลังจากนั้น` : ''}`;
    case 'delivery_pct':
      return `ลูกค้าเดลิเวอรี่ ${sign(e.value)}% นาน ${num(e.days)} วัน${e.after ? ` หลังจากนั้น` : ''}`;
    case 'cost_pct':
      return `ราคาวัตถุดิบ ${sign(e.value)}% นาน ${num(e.days)} วัน`;
    case 'cook_pct':
      return `ความเร็วทำอาหาร ${sign(e.value)}% นาน ${num(e.days)} วัน`;
    case 'rent_pct':
      return `ค่าเช่า ${sign(e.value)}% นาน ${num(e.days)} วัน`;
    case 'morale':
      return `${e.who === 'best' ? 'กำลังใจพนักงานคนเก่งที่สุด' : 'กำลังใจพนักงานทั้งร้าน'} ${sign(e.value)}`;
    case 'wage_up':
      return `ค่าแรงพนักงานคนเก่งที่สุดเพิ่มวันละ ${baht(e.value)}`;
    case 'resign':
      return 'พนักงานคนเก่งที่สุดลาออก';
  }
}

const titleOfShop = (id: string) => earlyIncidentTexts[id]?.title ?? texts[id]?.title ?? id;

export const incidents = {
  hqButton: 'เหตุการณ์สำคัญของบริษัท',
  hqButtonPending: 'มีเหตุการณ์รอการตัดสินใจ',
  heading: 'เหตุการณ์สำคัญ',
  backLabel: 'กลับ',
  waitNote: (daysLeft: number) => `เลือกภายใน ${num(daysLeft)} วัน ถ้าไม่เลือก จะเป็นข้อ 2`,
  scopeCompany: 'สาขาในประเทศไทย',
  tendencyTitle: 'แนวโน้มผลลัพธ์',
  band: { low: 'ต่ำ', mid: 'กลาง', high: 'สูง' } as Record<'low' | 'mid' | 'high', string>,
  bandHint: 'โอกาสได้ผลดี',
  costNone: 'ไม่เสียเงิน',
  cost: (v: number) => `ค่าใช้จ่าย ${baht(v)}`,
  noCash: 'เงินสดไม่พอ',
  choose: 'เลือกข้อนี้',
  helps: 'จุดแข็งของคุณ',
  hurts: 'จุดอ่อนของคุณ',
  have: 'มี',
  haveNot: 'ยังไม่มี',
  factorLabel,
  factorFull: (id: IncidentFactorId, pct: number) => `${factorLabel[id]} ${num(pct)}%`,
  resultTitle: 'ผลที่เกิดขึ้น',
  resultAuto: 'ไม่ได้เลือกภายในเวลา จึงเป็นข้อ 2',
  outcomeName: { great: 'ผลดีมาก', plan: 'เป็นไปตามแผน', side: 'ได้แต่มีผลข้างเคียง', bad: 'ผลออกมาไม่ดี' } as Record<IncidentOutcome, string>,
  backToHq: 'กลับสำนักงานใหญ่',
  noneNow: 'ตอนนี้ไม่มีเหตุการณ์ที่ต้องตัดสินใจ',
  lastTitle: 'เหตุการณ์ล่าสุด',
  activeTitle: 'ผลที่ยังมีอยู่',
  activeLine: (label: string, until: number, today: number) => `${label} (เหลือ ${num(Math.max(0, until - today + 1))} วัน)`,
  hedgeLine: (code: string, until: number, today: number) => `ล็อกอัตราค่าเงิน ${code} (เหลือ ${num(Math.max(0, until - today + 1))} วัน)`,
  dayTitle: 'เหตุการณ์สำคัญวันนี้',
  dayAppeared: (title: string) => `เหตุการณ์ใหม่: ${title} (รอการตัดสินใจของคุณ)`,
  dayAuto: (title: string, outcome: string) => `${title}: ไม่มีการตัดสินใจ ระบบเลือกข้อ 2 ให้ ผล ${outcome}`,
  dayChain: 'เรื่องที่ตามมาจากเหตุการณ์ก่อนหน้าเกิดขึ้นแล้ว',
  dayChainOf: (id: string) => chainNews[id]?.text ?? 'เรื่องที่ตามมาจากเหตุการณ์ก่อนหน้าเกิดขึ้นแล้ว',
  cardNo: (n: number, total: number) => `เรื่องที่ ${num(n)} จาก ${num(total)}`,
  scopeShop: 'ร้านของคุณ',
  tabPending: 'รอตัดสินใจ',
  tabEffects: 'ผลกระทบและประวัติ',
  slots: (used: number, max: number) => `${num(used)} จาก ${num(max)} ช่อง`,
  noEffects: 'ตอนนี้ไม่มีผลที่กำลังทำงาน',
  historyTitle: 'ประวัติการตัดสินใจ',
  noHistory: 'ยังไม่เคยตัดสินใจเรื่องสำคัญ',
  historyDay: (d: number) => `วันที่ ${num(d)}`,
  tierName: { great: 'ดีเยี่ยม', plan: 'ตามแผน', side: 'มีผลข้างเคียง', bad: 'เสียหาย' } as Record<IncidentOutcome, string>,
  shopButton: (id: string) => `มีเรื่องรอให้ตัดสินใจ: ${titleOfShop(id)}`,
  dayIncome: 'รายได้จากผลของเหตุการณ์ในประเทศ',
  dayLoss: 'เงินที่ถูกหักจากผลของเหตุการณ์ในประเทศ',
  dayShortfall: (n: number) => `เงินสดไม่พอ หักได้ไม่ครบ ขาดอีก ${n.toLocaleString('th-TH')} บาท`,
  weekStop: 'มีเหตุการณ์สำคัญรอการตัดสินใจของคุณ',
  weekRefusal: 'มีเหตุการณ์สำคัญรอตัดสินใจอยู่ ต้องเลือกก่อนจึงเล่นผ่าน 7 วันได้',
  weekGo: 'ไปดูเหตุการณ์',
  titleOf: (id: string) => earlyIncidentTexts[id]?.title ?? chainNews[id]?.title ?? texts[id]?.title ?? id,
  storyOf: (id: string, brand: string, place: string) => earlyIncidentTexts[id]?.story ?? texts[id]?.story(brand, place) ?? '',
  optionOf: (id: string, optId: string) => earlyIncidentTexts[id]?.options[optId] ?? texts[id]?.options[optId] ?? { label: optId, detail: '' },
  resultOf: (id: string, optId: string, outcome: IncidentOutcome) => earlyIncidentTexts[id]?.results[optId]?.[outcome] ?? texts[id]?.results[optId]?.[outcome] ?? '',
  effectLines: (effects: IncidentEffect[]): string[] => effects.map(effectLine).filter((x): x is string => x != null),
  effectLabel: (kind: string, value: number): string => {
    switch (kind) {
      case 'sales_pct': return `ยอดขาย ${sign(value)}%`;
      case 'margin_pts': return `อัตรากำไร ${sign(value)}%`;
      case 'take_pts': return `ส่วนแบ่ง ${sign(value)} จุด`;
      case 'taste_pts': return `ความถูกปาก ${sign(value)}`;
      case 'dine_pct': return `ลูกค้าหน้าร้าน ${sign(value)}%`;
      case 'delivery_pct': return `ลูกค้าเดลิเวอรี่ ${sign(value)}%`;
      case 'cost_pct': return `ราคาวัตถุดิบ ${sign(value)}%`;
      case 'cook_pct': return `ความเร็วทำอาหาร ${sign(value)}%`;
      case 'rent_pct': return `ค่าเช่า ${sign(value)}%`;
      default: return 'เปิดสาขาใหม่ไม่ได้';
    }
  },
};
