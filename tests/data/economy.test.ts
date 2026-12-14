// Data check for data/economy.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import economyData from '../../data/economy.json';
import { BUSINESSES } from '../../src/config/businesses';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import financeDoc from '../../docs/03_SIMULATION_AND_FINANCE.md?raw';
import * as market from '../../src/config/market';

const E = economyData;
const M = E.marketing;
/** 50000 → "50,000" as the docs write it. */
const thb = (n: number) => n.toLocaleString('en-US');

/** Rows of the first Markdown table after `marker` in `doc`, keyed by header cell. */
function tableAfter(doc: string, marker: string): Array<Record<string, string>> {
  const start = doc.indexOf(marker);
  expect(start, `"${marker}"`).toBeGreaterThan(-1);
  const lines = doc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('|'));
  const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
  const head = cells(lines[first]);
  const rows: Array<Record<string, string>> = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(Object.fromEntries(cells(line).map((c, i) => [head[i], c])));
  }
  return rows;
}
/** Text of one file 06 section, from its heading to the next top-level heading. */
function section(heading: string): string {
  const start = balanceDoc.indexOf(heading);
  expect(start, heading).toBeGreaterThan(-1);
  const end = balanceDoc.indexOf('\n# ', start + heading.length);
  return balanceDoc.slice(start, end < 0 ? undefined : end);
}

describe('data/economy.json', () => {
  it('has schemaVersion 1 and every number is finite and not negative', () => {
    expect(E.schemaVersion).toBe(1);
    const walk = (v: unknown, path: string): void => {
      if (typeof v === 'number') expect(Number.isFinite(v) && v >= 0, path).toBe(true);
      else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
    };
    walk(E, 'economy');
  });

  it('service times match file 06 §1 (pork_skewer)', () => {
    const row = tableAfter(balanceDoc, '# 1. Service Capacity V1').find((r) => r.Business === 'pork_skewer');
    expect(row!['Fixed Service Time']).toBe(`${BUSINESSES.pork_skewer.service.fixedMin} นาที/Order`);
    expect(row!['Controllable Service Time']).toBe(`${BUSINESSES.pork_skewer.service.controllableMin} นาที/Order`);
    expect(section('# 1. Service Capacity V1')).toContain(`SER × ${E.service.serPowerPerPoint}`);
  });

  it('utility rates match file 06 §7', () => {
    const s = section('# 7. Utilities V1');
    expect(s).toMatch(new RegExp(`ELECTRICITY_RATE\\s*=\\s*${E.utilities.electricityRateThbPerUnit} THB/unit`));
    expect(s).toMatch(new RegExp(`WATER_RATE\\s*=\\s*${E.utilities.waterRateThbPerUnit} THB/unit`));
  });

  it('starting sheet and late fee match file 06 §8', () => {
    const s = section('# 8. Debt / Accounting / Assets V1');
    expect(s).toContain(`Cash = ${thb(E.startingSheet.cashThb)}`);
    expect(s).toContain(`Loan Principal = ${thb(E.startingSheet.loanPrincipalThb)}`);
    expect(s).toContain(`LATE_FEE_PER_OVERDUE_DAY = ${E.loan.lateFeeThb} THB`);
  });

  it('marketing offers match the file 06 §11 table', () => {
    const rows = Object.fromEntries(tableAfter(balanceDoc, '# 11. Advertising / Marketing V1').map((r) => [r['Offer ID'], r]));
    for (const [id, fee] of Object.entries(M.dailyFeeThb)) expect(rows[id].Cost, id).toBe(`${thb(fee)} THB/day`);
    expect([...M.feeIdOrder].sort()).toEqual(Object.keys(M.dailyFeeThb).sort());
    expect(rows.flyer_distribution.Effect).toContain(`→ ${thb(M.flyerAttractionA)}`);
    expect(rows.social_media_ads.Effect).toContain(`+${M.socialAudiencePct}% of Market Area Traffic`);
    expect(rows.social_media_ads.Effect).toContain(`×${(M.socialIntent.num / M.socialIntent.den).toFixed(2)}`);
    expect(rows.influencer_review.Cost).toBe(`${thb(M.influencer.costThb)} THB once`);
    expect(rows.influencer_review.Effect).toBe(`Effective Reputation +${M.influencer.reputation}`);
    expect(rows.influencer_review.Duration).toBe(`${M.influencer.days} days`);
    expect(rows.menu_promotion.Effect).toContain(`ProductPreference +${M.menuPromotionPreferenceBonus}`);
    const rates = M.storeDiscountRatesPct.map((r) => `${r}%`);
    expect(rows.store_wide_discount.Effect).toContain(`Choose ${rates.slice(0, -1).join(', ')} or ${rates.at(-1)}`);
    expect(rows.membership_program.Effect).toContain(`+${M.membership.extraPct}% of Base Store Demand`);
    expect(rows.membership_program.Effect).toContain(`discount ${M.membership.discountPct}% only`);
    expect(rows.delivery_service.Effect).toContain(`Delivery Audience = ${M.delivery.audiencePct}% of Market Area Traffic`);
    expect(rows.delivery_service.Effect).toContain(`family Segment Purchase Propensity +${M.delivery.familyPropensityBonusPct} percentage points`);
    expect(rows.delivery_service.Effect).toContain(`platform fee ${M.delivery.platformFeePct}%`);
    expect(new Set(M.delivery.familySegments)).toEqual(new Set(market.SEGMENT_IDS.filter((s) => s.endsWith('_family'))));
  });

  it('loan, debt status, credit and emergency money match file 03', () => {
    expect(financeDoc).toContain(`${E.loan.annualInterestPct}% ต่อปี`);
    expect(financeDoc).toContain(`OutstandingPrincipal × ${E.loan.annualInterestPct / 100} / ${E.clock.daysPerYear}`);
    expect(financeDoc).toContain(`| ${E.loan.defaultTermYears} ปี |`);
    expect(financeDoc).toContain(`Late Fee ${E.loan.lateFeeThb} บาท/วัน`);
    // Debt status table: "1–7 วัน = เริ่มค้าง" … "90+ วัน = หนี้เสีย".
    const days = Object.fromEntries(E.debtStatusMinDays as [string, number][]);
    for (const [label, from, to] of [
      ['เริ่มค้าง', days.falling_behind, days.past_due - 1],
      ['ค้างชำระ', days.past_due, days.serious_default - 1],
      ['ผิดนัดรุนแรง', days.serious_default, days.bad_debt - 1],
    ] as const) expect(financeDoc).toMatch(new RegExp(`${from}–${to} วัน\\s+= ${label}`));
    expect(financeDoc).toMatch(new RegExp(`${days.bad_debt}\\+ วัน\\s+= หนี้เสีย`));
    expect(days.normal).toBe(0);
    const C = E.credit;
    expect(financeDoc).toContain(`คะแนนเครดิต** 0–${C.scoreMax} เริ่มที่ ${C.scoreStart}.`);
    expect(financeDoc).toContain(`ติดต่อกันครบ ${C.paidStreakDays} วัน +1`);
    expect(financeDoc).toContain(`ค้าง 1–${C.penaltySeriousFromDay - 1} วัน −1 ต่อวัน, ตั้งแต่วันที่ ${C.penaltySeriousFromDay} −2 ต่อวัน`);
    expect(financeDoc).toContain(`วงเงิน = คะแนนเครดิต × ${thb(C.limitPerPointThb)} บาท`);
    expect(financeDoc).toContain(`กู้ได้ครั้งละ ${thb(C.minThb)} บาทขึ้นไปทีละ ${thb(C.stepThb)}`);
    expect(financeDoc).toContain(`ใช้คะแนนเครดิต 1 คะแนนต่อเงินกู้ ${thb(C.limitPerPointThb)} บาท`);
    expect(financeDoc).toContain(`ต้องรอ ${C.repeatWaitDays} วันนับจากการกู้ครั้งล่าสุด`);
    expect(financeDoc).toContain(`ดอกเบี้ยต่อปี = ${C.baseRatePct}% + ${C.ratePctPerMissingPoint}% ต่อทุกคะแนนที่ต่ำกว่า ${C.scoreMax}`);
    expect(financeDoc).toContain(`ผ่อน 1 ปี (${C.termDays} วัน)`);
    expect(C.limitShare).toEqual({ normal: 1, falling_behind: 1, past_due: 0.5, serious_default: 0.25, bad_debt: 0 });
    expect(financeDoc).toContain('(ปกติ / เริ่มค้าง เต็ม, ค้างชำระ ครึ่งหนึ่ง, ผิดนัดรุนแรง หนึ่งในสี่, หนี้เสีย 0)');
    const em = E.emergency;
    expect(financeDoc).toContain(`เลือก ${em.amountsThb.map(thb).join(' / ')} บาท ดอกเบี้ย ${em.annualRatePct}% ต่อปี คืนครบใน ${em.termDays} วัน`);
    // AUM2-CHG-098: restructuring, forced sale and Game Over.
    const R = E.restructure;
    expect(financeDoc).toContain(`(จำนวนวันผ่อนที่เหลือ + ${R.extendYears} × ${E.clock.daysPerYear})`);
    expect(financeDoc).toContain(`ยกเว้นค่าปรับค้าง ${R.feeWaiverBasePct}% + ${R.feeWaiverPctPerNeg}% ต่อแต้ม NEG`);
    expect(financeDoc).toContain(`คะแนนเครดิต −${R.creditPenalty} กู้สินเชื่อไม่ได้ ${R.creditBanDays} วัน และต้องรอ ${R.cooldownDays} วันจึงขอปรับได้อีกครั้ง`);
    expect(financeDoc).toContain(`กู้ไม่ได้ภายใน ${R.creditBanDays} วันหลังปรับโครงสร้างหนี้`);
    const F = E.forcedSale;
    expect(financeDoc).toContain(`ตอนปิดวันที่ค้างครบ ${days.bad_debt} วัน และทุก ${F.everyDays} วันหลังจากนั้น`);
    expect(financeDoc).toContain(`ขายได้ ${F.sharePct}% ของมูลค่า`);
    expect(financeDoc).toContain(`ของเมนูที่ถูกที่สุด ${E.gameOver.cheapestMenuSets} ชุด`);
  });

  it('clock and max open hours match file 03', () => {
    const pad = (h: number) => `${String(h).padStart(2, '0')}:00`;
    expect(E.clock.maxOpenHours).toBe(12);
    expect(market.MAX_OPEN_HOURS).toBe(12);
    expect(financeDoc).toContain(`ไม่เกิน ${E.clock.maxOpenHours} ชั่วโมงต่อวัน`);
    expect(financeDoc).toContain(`${pad(E.clock.dayEndHour)}:** ปิดวัน`);
    expect(financeDoc).toContain(`เข้าตลาดหนึ่งครั้งใช้ ${E.clock.marketVisitHours} ชั่วโมง`);
    expect(financeDoc).toContain(`**1 ม.ค. ${E.clock.startYearShort}**`);
  });

  it('config exports stay consistent with economy JSON', () => {
    expect([0, 1, 7, 8, 30, 31, 89, 90, 500].map(market.debtStatusOf)).toEqual([
      'normal', 'falling_behind', 'falling_behind', 'past_due', 'serious_default', 'bad_debt', 'bad_debt', 'bad_debt', 'bad_debt',
    ]);
    expect(market.DINE_IN_TAKEAWAY_CONVERT_PCT).toBe(30);
    expect(market.MAX_OPEN_HOURS).toBe(12);
    expect(market.DAY_START_HOUR).toBe(5);
    expect(market.DAY_END_HOUR).toBe(24);
  });
});
