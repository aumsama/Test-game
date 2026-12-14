// Player-facing Thai strings, keyed by ID (file 04 "App Shell, Screen Fit and Typography").
// UI code reads text only from here; engine, state and data never hold player-facing paragraphs.
import { bank, business } from './bankBusiness';
import { branches } from './branches';
import { character } from './character';
import { company } from './company';
import { day } from './day';
import { equipment } from './equipment';
import { events } from './events';
import { location } from './location';
import { market } from './market';
import { menu } from './menu';
import { pricing } from './pricing';
import { finance } from './finance';
import { gameOver } from './gameOver';
import { management } from './management';
import { marketing } from './marketing';
import { storage } from './storage';
import { survey } from './survey';
import { rivalsMa } from './rivalsMa';
import { franchise } from './franchise';
import { certifications } from './certifications';
import { holding } from './holding';
import { international } from './international';
import { incidents } from './incidents';
import { setExit } from './setExit';
import { periodReports } from './periodReports';

export const th = {
  app: {
    title: 'Siam Foodventure',
  },
  help: {
    openLabel: 'ดูคำอธิบาย',
    close: 'เข้าใจแล้ว',
  },
  startup: {
    loading: 'กำลังโหลดเกม…',
  },
  title: {
    newGame: 'เกมใหม่',
    continue: 'เล่นต่อ',
    confirmNewTitle: 'เริ่มเกมใหม่?',
    confirmNewBody: 'เกมที่เล่นค้างไว้จะถูกลบ และเริ่มใหม่ตั้งแต่สร้างตัวละคร',
    confirmNewYes: 'เริ่มใหม่',
    confirmNewCancel: 'ยกเลิก',
    saveCorrupt: 'โหลดเกมเดิมไม่ได้ เพราะข้อมูลเซฟเสียหาย',
  },
  characterCreate: {
    heading: 'สร้างตัวละคร',
    nameLabel: 'ชื่อ',
    lastNameLabel: 'นามสกุล',
    genderLabel: 'เพศ',
    genderMale: 'ชาย',
    genderFemale: 'หญิง',
    appearanceLabel: 'รูปตัวละคร',
    pickGenderHint: 'เลือกเพศด้านบน แล้วปัดเพื่อเลือกตัวละคร',
    previous: 'ตัวละครก่อนหน้า',
    next: 'ตัวละครถัดไป',
    startGame: 'เริ่มเกม',
    back: 'กลับ',
  },
  opening: {
    tapToContinue: 'แตะเพื่อไปต่อ',
    bankCaller: 'ธนาคาร',
    answerCall: 'รับสาย',
    endHint: 'แตะเพื่อเริ่มสำรวจตัวเอง',
  },
  gender: {
    male: 'ชาย',
    female: 'หญิง',
  },
  survey,
  company,
  bank,
  business,
  location,
  equipment,
  menu,
  market,
  pricing,
  day,
  events,
  storage,
  management,
  marketing,
  finance,
  gameOver,
  branches,
  character,
  rivalsMa,
  franchise,
  certifications,
  holding,
  international,
  incidents,
  setExit,
  periodReports,
  gameMenu: {
    heading: 'เพิ่มเติม',
    character: 'ข้อมูลตัวละคร',
    company: 'ข้อมูลบริษัท',
    settings: 'การตั้งค่า',
    reduceMotion: 'ลดการเคลื่อนไหวของเมนู',
    skillPoints: 'มีแต้มทักษะให้ใช้',
    save: 'บันทึกเกม',
    saving: 'กำลังบันทึก…',
    savedOnDevice: 'บันทึกเกมลงเครื่องแล้ว',
    savedToCloud: 'บันทึกเกมขึ้นคลาวด์แล้ว',
    saveFailed: 'ยังยืนยันการบันทึกไม่ได้ ลองบันทึกอีกครั้ง',
    exit: 'กลับหน้าแรก',
    exitTitle: 'กลับหน้าแรกหรือไม่?',
    saveAndExit: 'บันทึกแล้วกลับหน้าแรก',
    cancel: 'ยกเลิก',
    close: 'ปิดเมนู',
    back: 'กลับไปเมนูเพิ่มเติม',
  },
  /** Bugfix C1: the game could not be saved on this device (storage full). */
  save: {
    failedTitle: 'บันทึกเกมไม่สำเร็จ',
    failedText: 'บันทึกเกมลงเครื่องนี้ไม่สำเร็จ เพราะพื้นที่เก็บข้อมูลของเบราว์เซอร์เต็ม เกมที่บันทึกไว้ก่อนหน้านี้ยังอยู่ แต่สิ่งที่เล่นหลังจากนั้นอาจยังไม่ถูกบันทึกลงเครื่อง',
    cloudFailedText: 'บันทึกเกมขึ้นคลาวด์ไม่สำเร็จ เกมที่บันทึกไว้ก่อนหน้านี้ยังอยู่ แต่หากปิดหน้าเว็บแล้วเปิดใหม่ สิ่งที่เล่นหลังจากนั้นอาจย้อนกลับไปวันที่บันทึกไว้ล่าสุด',
    failedClose: 'รับทราบ',
  },
  /**
   * Opening Scene beats — file 01 § Opening Scene.
   * Lines spoken to someone else are gendered (male ผม/ครับ, female ฉัน/ค่ะ);
   * self-talk uses ฉัน for both genders, so male and female are identical.
   */
  openingBeats: {
    tap1: {
      male: 'เฮ้อ...ในที่สุดก็กลายเป็นคนตกงานจริง ๆ แล้วสินะ ไม่คิดว่าจะเร็วขนาดนี้',
      female: 'เฮ้อ...ในที่สุดก็กลายเป็นคนตกงานจริง ๆ แล้วสินะ ไม่คิดว่าจะเร็วขนาดนี้',
    },
    tap2: {
      male: 'อย่างน้อยก็ได้เงินชดเชยมานิดหน่อยล่ะนะ ใช้อย่างประหยัดก็น่าจะพออยู่ได้จนกว่าจะได้งานใหม่',
      female: 'อย่างน้อยก็ได้เงินชดเชยมานิดหน่อยล่ะนะ ใช้อย่างประหยัดก็น่าจะพออยู่ได้จนกว่าจะได้งานใหม่',
    },
    tap3: {
      male: 'เฮ้อ...ผ่านมาเป็นเดือนแล้ว สมัครงานไปตั้งหลายที่ ยังไม่มีที่ไหนตอบกลับมาเลย เงินก็เหลือไม่มากแล้วด้วย',
      female: 'เฮ้อ...ผ่านมาเป็นเดือนแล้ว สมัครงานไปตั้งหลายที่ ยังไม่มีที่ไหนตอบกลับมาเลย เงินก็เหลือไม่มากแล้วด้วย',
    },
    tap4: (name: string) =>
      `สวัสดีครับ คุณ${name} ผมโทรจากฝ่ายสินเชื่อของธนาคาร เรื่องสินเชื่อที่คุณเซ็นค้ำประกันไว้ครับ ตอนนี้สะดวกคุยไหมครับ`,
    tap5: {
      male: 'ค้ำประกัน...? สะดวกครับ มีปัญหาอะไรหรือเปล่าครับ',
      female: 'ค้ำประกัน...? สะดวกค่ะ มีปัญหาอะไรหรือเปล่าคะ',
    },
    tap6: 'ผู้กู้ค้างชำระมาหลายวันและติดต่อไม่ได้แล้วครับ ตอนนี้ธนาคารยื่นฟ้องผู้กู้ไปแล้ว',
    tap7: {
      male: 'ฟ้องแล้วเหรอครับ? เขาไม่เคยบอกผมเลยว่ามีปัญหา',
      female: 'ฟ้องแล้วเหรอคะ? เขาไม่เคยบอกฉันเลยว่ามีปัญหา',
    },
    tap8: 'ครับ ในฐานะผู้ค้ำประกัน ธนาคารจำเป็นต้องเรียกให้คุณชำระยอดที่เหลือตามสัญญาครับ',
    tap9: {
      male: 'หมายความว่ายังไงครับ? คือผมต้องเป็นคนรับผิดชอบหนี้ที่เขาไม่จ่ายต่อเหรอครับ? แล้ว...ยอดที่เหลืออยู่เท่าไหร่ครับ',
      female: 'หมายความว่ายังไงคะ? คือฉันต้องเป็นคนรับผิดชอบหนี้ที่เขาไม่จ่ายต่อเหรอคะ? แล้ว...ยอดที่เหลืออยู่เท่าไหร่คะ',
    },
    tap10: 'ส่วนที่คุณต้องรับผิดชอบอยู่ที่ 5,000,000 บาทครับ',
    tap11: {
      male: 'ห้าล้าน...? ผมเพิ่งตกงานวันนี้เองนะครับ จะเอาเงินที่ไหนไปจ่าย',
      female: 'ห้าล้าน...? ฉันเพิ่งตกงานวันนี้เองนะคะ จะเอาเงินที่ไหนไปจ่าย',
    },
    tap12: 'ธนาคารไม่ได้ให้คุณจ่ายทั้งหมดทันทีครับ เรามีแผนการผ่อนชำระหลายแบบ ผมจะส่งรายละเอียดไปให้ แล้วนัดเข้ามาคุยกันนะครับ',
    tap13: {
      male: '...ครับ แล้วผมจะเข้าไปคุยครับ',
      female: '...ค่ะ แล้วฉันจะเข้าไปคุยค่ะ',
    },
    tap14: {
      male: 'บ้าไปแล้ว ห้าล้าน... เงินเก็บฉันทั้งชีวิตยังไม่ถึงเศษของมันเลย',
      female: 'บ้าไปแล้ว ห้าล้าน... เงินเก็บฉันทั้งชีวิตยังไม่ถึงเศษของมันเลย',
    },
    tap15: {
      male: 'ต่อให้ได้งานใหม่ รอเงินเดือนอย่างเดียวก็คงไม่พอ ต้องหารายได้ทางอื่นแล้วล่ะ',
      female: 'ต่อให้ได้งานใหม่ รอเงินเดือนอย่างเดียวก็คงไม่พอ ต้องหารายได้ทางอื่นแล้วล่ะ',
    },
    tap16: {
      male: 'อืม...สิ่งที่เราพอจะมั่นใจ ก็มีแต่ฝีมือการทำอาหารนี่แหละ ถ้าจะหาเงินก็คงต้องเริ่มจากตรงนี้ เอาล่ะ! ตัดสินใจแล้ว ฉันจะเปิดร้านอาหาร!!',
      female: 'อืม...สิ่งที่เราพอจะมั่นใจ ก็มีแต่ฝีมือการทำอาหารนี่แหละ ถ้าจะหาเงินก็คงต้องเริ่มจากตรงนี้ เอาล่ะ! ตัดสินใจแล้ว ฉันจะเปิดร้านอาหาร!!',
    },
    tap17: {
      male: 'แต่ทำอาหารอร่อย กับการเปิดร้านอาหารไม่ให้เจ๊งนี่มันก็ต่างกันเอาเรื่องนะ คงต้องวางแผนให้ดีๆ ก่อน เริ่มจากสำรวจตัวเองก่อนดีกว่า ไหนลองดูแบบสำรวจซิ',
      female: 'แต่ทำอาหารอร่อย กับการเปิดร้านอาหารไม่ให้เจ๊งนี่มันก็ต่างกันเอาเรื่องนะ คงต้องวางแผนให้ดีๆ ก่อน เริ่มจากสำรวจตัวเองก่อนดีกว่า ไหนลองดูแบบสำรวจซิ',
    },
  },
} as const;

export type Content = typeof th;
export type GenderId = 'male' | 'female';
