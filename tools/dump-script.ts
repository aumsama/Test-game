// Prints every player-facing line of the current build, screen by screen, as Markdown.
// Run: npx vite-node tools/dump-script.ts > script.md
import { th } from '../src/content/th';
import { buildOpeningBeats } from '../src/ui/opening/beats';

const out: string[] = [];
const h = (s: string) => out.push(`\n## ${s}\n`);
const sub = (s: string) => out.push(`\n**${s}**\n`);
const line = (who: string, text: string) => out.push(`- **${who}:** ${text}`);
const ui = (label: string, text: string) => out.push(`- ${label}: ${text}`);
const NAME = '[ชื่อผู้เล่น]';

out.push('# บทและข้อความในเกม AUM2 (ตามหน้าจอ)');
out.push('');
out.push('ข้อความด้านล่างดึงจากเกมเวอร์ชันปัจจุบัน เรียงตามลำดับที่ผู้เล่นเห็น บทของตัวละครแสดงแบบผู้ชาย ถ้าเลือกตัวละครหญิง คำลงท้ายเปลี่ยนเป็น ค่ะ/คะ และ ผม เป็น ฉัน');

h('1. หน้าแรก');
ui('ชื่อเกม', th.app.title);
ui('ปุ่ม', `${th.title.newGame} / ${th.title.continue}`);

h('2. สร้างตัวละคร');
const c = th.characterCreate;
ui('หัวข้อ', c.heading);
ui('ช่องกรอก', `${c.nameLabel} (ตัวอย่างในช่อง: ${c.namePlaceholder})`);
ui('เลือกเพศ', `${c.genderLabel}: ${c.genderMale} / ${c.genderFemale}`);
ui('รูปตัวละคร', `${c.appearanceLabel} — ${c.appearanceMissingHint}`);
ui('ปุ่ม', `${c.startGame} / ${c.back}`);

h('3. ฉากเปิด');
let tapNo = 0;
for (const beat of buildOpeningBeats('male', NAME)) {
  if (beat.id === 'tap1') sub('ฉาก 1 — วันสุดท้ายที่บริษัท');
  if (beat.id === 'tap3') sub('ฉาก 2 — ห้องพัก');
  if (beat.kind === 'incoming_call') {
    sub('สายเข้า');
    ui('ป้ายสายเข้า', th.opening.bankCaller);
    ui('ปุ่ม', th.opening.answerCall);
    continue;
  }
  if (beat.kind !== 'dialogue') continue;
  tapNo += 1;
  line(`TAP ${tapNo} · ${beat.speaker === 'bank' ? 'เจ้าหน้าที่ธนาคาร' : 'ตัวละคร'}`, beat.body ?? '');
}
ui('ปุ่มท้ายฉาก', th.opening.endHint);
ui('ทุกการ์ด', th.opening.tapToContinue);

h('4. ก่อนเริ่มแบบสำรวจ');
const s = th.survey;
line('ตัวละคร (คิดในใจ)', s.bridge);
ui('ปุ่ม', s.startSurvey);

h('5. แบบสำรวจ 9 ข้อ');
ui('สถานการณ์บูธ (แสดงในข้อ 7–9)', s.boothContext);
ui('ปุ่ม', `${s.back} / ${s.next} / ${s.seeOverview}`);
for (const [n, q] of Object.entries(s.questions)) {
  const num = Number(n);
  out.push(`\n${num}. ${q.prompt}`);
  for (const [k, v] of Object.entries(q.choices)) out.push(`   - ${k}. ${v}`);
}

h('6. ผลสำรวจ');
ui('หัวข้อ', s.resultTitle);
sub('ชื่อและคำอธิบายความถนัด');
for (const [k, v] of Object.entries(s.traitNames)) out.push(`- ${v}: ${(s.traitDetails as Record<string, string>)[k]}`);
ui('ปุ่ม', `${s.reviewAnswers} / ${s.confirmContinue}`);
ui('กล่องยืนยัน', `${s.confirmTitle} — ${s.confirmBody} (ปุ่ม ${s.confirmBack} / ${s.confirmYes})`);

h('7. คุยกับธนาคาร');
const bk = th.bank;
line(bk.officerName, bk.tap1(NAME));
const pd = bk.planDoc;
sub(`เอกสารแผนชำระ (เต็มจอ ทีละแผน) — ${pd.office} · ${pd.title}`);
ui('ช่องข้อมูล', [pd.borrowerLabel, pd.principalLabel, pd.rateLabel, pd.termLabel, pd.dailyPrincipalLabel, pd.firstDayLabel, pd.totalInterestLabel].join(' · '));
for (const y of [5, 10, 15, 20]) ui(`แผน ${y} ปี`, pd.explainPlan[y]);
ui('คำอธิบายทุกแผน', pd.explainGeneral);
ui('หมายเหตุ', pd.lateFee);
ui('ปุ่มเปลี่ยนแผน', `${pd.prev} / ${pd.next}`);
ui('ปุ่ม', bk.confirmPlan);
line(bk.officerName, bk.tap5(NAME, 20));
line('ตัวละคร (คิดในใจ)', bk.tap6);

h('8. เลือกธุรกิจ');
const bz = th.business;
ui('หัวข้อ', bz.heading);
ui('เงินสด', bz.cashAmount);
for (const card of Object.values(bz.cards)) ui(card.title, `${card.body} (ปุ่ม: ${card.start})`);

h('9. เลือกทำเล');
const l = th.location;
ui('หัวข้อ', `${l.provinceHeading} (ช่องค้นหา: ${l.provinceSearchPlaceholder}; ไม่เจอ: ${l.provinceNotFound})`);
ui('หมวดทำเล', `${l.categoryHeading('[จังหวัด]')}: ${Object.values(l.categoryNames).join(' / ')}`);
ui('ระดับทำเล', Object.values(l.tierNames).join(' / '));
ui('การ์ดทำเล', `${l.areaName(1)} · ${l.trafficLabel} · ${l.rentLabel} · ${l.depositLabel} · ${l.competitorLabel} · ${l.hoursLabel}`);
ui('ปุ่ม', l.selectArea);

h('10. ตั้งชื่อร้าน');
ui('หัวข้อ', l.nameHeading);
ui('ข้อมูล', `${l.nameBusinessLabel} / ${l.nameAreaLabel}`);
ui('ช่องกรอก', `${l.nameLabel} (ตัวอย่างในช่อง: ${l.namePlaceholder})`);
ui('ปุ่ม', l.confirmShop);

h('11. ภาพรวมร้าน');
const e = th.equipment;
ui('หัวข้อ', e.overviewHeading);
ui('ปุ่ม', `${e.decorate} / ${e.upgrade}`);
ui('ส่วนต่าง ๆ', `${e.equipmentHeading} · ${e.bagHeading} · ${e.warehouseHeading}`);
ui('ข้อความ', `${e.depositPaid} / ${e.depositSkipped} / ${e.continueBlocked}`);
ui('ปุ่มไปต่อ', e.continue);
ui('แถบเมนูล่าง', Object.values(e.nav).join(' | '));

h('12. โหมดตกแต่ง');
ui('หัวข้อ', `${e.decorationHeading} (ปุ่ม ${e.exitDecoration})`);
ui('คำแนะนำ', e.swipeHint);
ui('ป้ายจุดติดตั้ง', [...new Set(Object.values(e.pointLabels))].join(' / '));
ui('รายการรุ่น', `${e.modelsHeading} — ${e.currentItem('[ชื่อเครื่องเดิม]')}`);
ui('ปุ่ม', `${e.confirmBuy('[ราคา]')} / ${e.cancel}`);
ui('ข้อความแจ้ง', Object.values(e.refusal).join(' / '));
ui('ชื่ออุปกรณ์', Object.values(e.names).join(', '));

console.log(out.join('\n'));
