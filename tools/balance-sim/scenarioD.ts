// Scenario D: a company of 150+ branches in 5 regions with two brands that goes for the stock market,
// then the holding company, Thai franchise, certifications and international markets (item 5 systems).
import { HQ_HIRING_DEPARTMENTS } from '../../src/config';
import { COUNTRIES } from '../../src/config/international';
import { COMPANY_CAPITAL_STEP_THB, OWNER_TRANSFER_STEP_THB } from '../../src/config/company';
import { MAI_REQUIREMENTS, SET_UPLIFT_RULES } from '../../src/config/stockMarket';
import {
  addCapital,
  setDividendPlan,
  capitalIncreaseFeeThb,
  checkWithdraw,
  withdrawFromCompany,
  allBranches,
  applyCertification,
  applyHolding,
  branchBrandKey,
  branchIdsInOrder,
  brandReputationOf,
  calendarDate,
  certApplyBlocks,
  certOf,
  checkExecuteSetUplift,
  checkMaiEligibility,
  checkRequestBoardIpoApproval,
  checkSetEligibility,
  checkSubmitMaiIpo,
  enterCountryMarket,
  entryCostThb,
  executeSetUplift,
  exitSaleQuote,
  franchiseEligibility,
  franchiseProgramOf,
  holdingApplyBlocks,
  holdingOf,
  intlEntryBlocks,
  intlOps,
  isHoldingActive,
  isMonthEnd,
  listingTierOf,
  logisticsRegionOf,
  openFranchiseProgram,
  requestBoardIpoApproval,
  submitMaiIpo,
} from '../../src/engine';
import type { GameState } from '../../src/state';
import { answerIncident, careerUntilCompany, equipLogistics, hqNeeds, injectCapital, registerCompany, seedStockTargets, setCompanyPolicies, staffHeadOffice } from './company';
import { playDay, type SimLog } from './player';
import { byCalendarMonth, monthCsv, pct, plTable, sumReports, thb } from './report';
import type { ScenarioOut } from './scenarioA';
import { hqSummary } from './scenarioC';

/** Branches built with the owner's outside money at the start. */
export const D_BUILD_BRANCHES = 150;
/** The five regions the build spreads over (SET needs 5 regions); the home region (south) is one of them. */
export const D_REGIONS = ['south', 'bangkok', 'central', 'northeast', 'north'] as const;
/** The second brand's shop name; one branch in three carries it (the holding company needs 2 brands). */
export const SECOND_BRAND = 'แบรนด์ที่สอง';
/** Outside money is added in steps of this size while the build needs it. */
export const INJECT_STEP_THB = 20_000_000;
/** During the build, money is added when cash is below this. */
export const BUILD_CASH_FLOOR_THB = 10_000_000;
/** After the build, a new branch opens only from the company's own cash, and only above this. */
export const ORGANIC_GROWTH_CASH_THB = 30_000_000;
/** Organic growth stops here (a cap so the run stays a few minutes long; SET needs 100 branches). */
export const ORGANIC_MAX_BRANCHES = 300;
/** Certificates and countries are paid only while this much cash stays after the fee. */
export const SYSTEM_CASH_BUFFER_THB = 10_000_000;
/** Longest run counted from the day the company is founded. */
export const D_MAX_COMPANY_DAYS = 365 * 6;
/** Monthly dividend while the listed company still needs capital for SET. */
export const MONTHLY_DIVIDEND_THB = 30_000_000;
export const IPO_TICKER = 'SIMFD';
export const IPO_FLOAT_PCT = 25;
/** International entry model the sim player uses everywhere (full profit, the company runs the branches). */
export const INTL_MODEL = 'direct_subsidiary' as const;

interface Milestone {
  day: number;
  text: string;
}

function brandCounts(s: GameState): Map<string, number> {
  const m = new Map<string, number>();
  for (const b of allBranches(s)) m.set(branchBrandKey(b), (m.get(branchBrandKey(b)) ?? 0) + 1);
  return m;
}

/** Next branch: the build region with the fewest branches; one branch in three is the second brand. */
function pickNext(s: GameState): { brandName?: string; region?: string } {
  const branches = allBranches(s);
  const byRegion = new Map<string, number>(D_REGIONS.map((r) => [r, 0]));
  for (const b of branches) {
    const r = logisticsRegionOf(b.provinceId);
    if (byRegion.has(r)) byRegion.set(r, byRegion.get(r)! + 1);
  }
  const region = [...byRegion.entries()].sort((a, b) => a[1] - b[1])[0][0];
  const second = brandCounts(s).get(branchBrandKey({ ...branches[0], shopName: SECOND_BRAND })) ?? 0;
  const brandName = second * 3 < branches.length ? SECOND_BRAND : undefined;
  return { brandName, region };
}

function exitLine(s: GameState): string {
  const q = exitSaleQuote(s);
  return `ถ้าขายกิจการวันนี้: ระดับ ${q.listingTier} มูลค่า ${thb(q.valuationThb)} บาท ตัวคูณ ${q.exitMultiple} ราคาขาย ${thb(q.grossSalePriceThb)} บาท เจ้าของได้ ${thb(q.founderPayoutThb)} บาท (ถือหุ้น ${q.founderSharePct}%) ตำแหน่ง ${q.rankId}`;
}

/** The sim player's company-level choices each morning once the build is done. */
function systemsMorning(input: GameState, log: SimLog, ms: Milestone[], done: Set<string>): GameState {
  let s = input;
  const mark = (key: string, text: string) => {
    if (done.has(key)) return;
    done.add(key);
    ms.push({ day: s.day, text });
  };
  // Registered capital for the stock market: the owner takes retained profit out as a dividend and puts it back as
  // new capital (no outside money), up to what mai or SET asks for.
  const needCapital = s.company?.stockMarket?.status === 'listed' ? SET_UPLIFT_RULES.minCapitalThb : MAI_REQUIREMENTS.minCapitalThb;
  const co0 = s.company!;
  if (co0.capitalThb < needCapital) {
    const step = Math.max(COMPANY_CAPITAL_STEP_THB, OWNER_TRANSFER_STEP_THB);
    const add = Math.ceil((needCapital - co0.capitalThb) / step) * step;
    const take = Math.ceil((add + capitalIncreaseFeeThb(add)) / OWNER_TRANSFER_STEP_THB) * OWNER_TRANSFER_STEP_THB;
    if (take <= co0.retainedEarningsThb && s.cashThb > take + SYSTEM_CASH_BUFFER_THB && checkWithdraw(s, take) === null) {
      s = withdrawFromCompany(s, take).state;
      s = addCapital(s, add).state;
      ms.push({ day: s.day, text: `เจ้าของถอนกำไรสะสม ${thb(take)} บาทเป็นเงินปันผล แล้วใส่กลับเป็นทุนจดทะเบียน ${thb(add)} บาท (ทุนรวม ${thb(s.company!.capitalThb)} บาท)` });
    }
  }
  // Once listed the owner can no longer withdraw: a monthly dividend pays the owner's share into their own cash, and the
  // owner adds it as capital until SET's minimum is met. Then the dividend stops.
  if (s.company!.stockMarket?.status === 'listed' && s.company!.stockMarket?.board !== 'set') {
    const short = SET_UPLIFT_RULES.minCapitalThb - s.company!.capitalThb;
    const plan = short > 0 ? MONTHLY_DIVIDEND_THB : 0;
    if (s.company!.dividendPlanThb !== plan) s = setDividendPlan(s, plan).state;
    if (short > 0) {
      const step = COMPANY_CAPITAL_STEP_THB;
      let add = Math.min(Math.ceil(short / step) * step, Math.floor((s.company!.ownerCashThb * 0.99) / step) * step);
      while (add > 0 && add + capitalIncreaseFeeThb(add) > s.company!.ownerCashThb) add -= step;
      if (add >= 5_000_000 || (add > 0 && add >= short)) {
        s = addCapital(s, add).state;
        mark(`set_capital_${Math.floor(s.company!.capitalThb / 50_000_000)}`, `เจ้าของนำเงินปันผลใส่เป็นทุนเพิ่ม ทุนรวม ${thb(s.company!.capitalThb)} บาท`);
      }
    }
  }
  // Stock market: board approval when needed, then file for mai, then move up to SET when allowed.
  const mai = checkMaiEligibility(s);
  if (mai.operationalPassed) mark('mai_ok', `ผ่านเงื่อนไขเข้า mai ครบ (กำไร 4 ไตรมาส ${thb(mai.annualProfitThb)} บาท สินทรัพย์สุทธิ ${thb(mai.netAssetsThb)} บาท)`);
  if (checkRequestBoardIpoApproval(s) === null) s = requestBoardIpoApproval(s).state;
  if (checkSubmitMaiIpo(s, IPO_TICKER, IPO_FLOAT_PCT) === null) {
    const r = submitMaiIpo(s, { ticker: IPO_TICKER, floatPct: IPO_FLOAT_PCT });
    s = r.state;
    mark('mai_filed', `ยื่นเข้า mai ขายหุ้น ${IPO_FLOAT_PCT}% ราคา IPO ${r.result.ipoPriceThb} บาทต่อหุ้น`);
  }
  if (s.company?.stockMarket?.status === 'listed') mark('mai_listed', `เข้าตลาด mai แล้ว ${exitLine(s)}`);
  if (checkExecuteSetUplift(s) === null) {
    s = executeSetUplift(s).state;
    mark('set_listed', `ย้ายขึ้นตลาด SET แล้ว ${exitLine(s)}`);
  }
  // Holding company once on SET with two brands.
  if (holdingApplyBlocks(s).length === 0) {
    s = applyHolding(s).state;
    mark('holding_applied', 'ยื่นตั้งโฮลดิ้ง');
  }
  if (isHoldingActive(s)) mark('holding_active', 'โฮลดิ้งเริ่มทำงาน');
  if (holdingOf(s)?.status === 'rejected') mark('holding_rejected', 'บอร์ดไม่อนุมัติโฮลดิ้ง');
  // Thai franchise for each brand as soon as it qualifies.
  for (const key of brandCounts(s).keys()) {
    if (!franchiseProgramOf(s, key) && franchiseEligibility(s, key).ok) {
      s = openFranchiseProgram(s, key).state;
      mark(`franchise_${key}`, `เปิดขายแฟรนไชส์แบรนด์ ${key}`);
    }
  }
  // GMP and ISO 9001 (the business sells pork, so no halal; ESG needs better packaging than the sim player buys).
  for (const certId of ['gmp', 'iso_9001'] as const) {
    const fee = 600_000;
    if (certApplyBlocks(s, certId).length === 0 && s.cashThb > fee + SYSTEM_CASH_BUFFER_THB) {
      s = applyCertification(s, certId).state;
      ms.push({ day: s.day, text: `ยื่นขอใบรับรอง ${certId}` });
    }
    const rec = certOf(s, certId);
    if (rec?.status === 'active') mark(`cert_${certId}`, `ได้ใบรับรอง ${certId}`);
  }
  // International: on the 1st of each month, the cheapest country this brand can enter, if cash allows.
  if (isHoldingActive(s) && calendarDate(s.day).dayOfMonth === 1) {
    const home = s.branch;
    const brand = { brandKey: branchBrandKey(home), nameTh: home.shopName ?? 'sim', businessTypeId: home.businessTypeId };
    const options = COUNTRIES.filter((c) => intlEntryBlocks(s, c.countryId, brand, INTL_MODEL).length === 0)
      .map((c) => ({ c, cost: entryCostThb(c, INTL_MODEL) }))
      .filter((x) => s.cashThb > x.cost + SYSTEM_CASH_BUFFER_THB)
      .sort((a, b) => a.cost - b.cost);
    if (options[0]) {
      s = enterCountryMarket(s, { countryId: options[0].c.countryId, brand, model: INTL_MODEL }).state;
      ms.push({ day: s.day, text: `เข้าตลาดต่างประเทศ ${options[0].c.countryId} ค่าเข้า ${thb(options[0].cost)} บาท` });
    }
  }
  return s;
}

export function runScenarioD(seed: number, maxCompanyDays = D_MAX_COMPANY_DAYS, businessTypeId = 'pork_skewer'): ScenarioOut {
  let { state, log } = careerUntilCompany(businessTypeId, seed);
  const careerDays = state.day;
  state = registerCompany(state, log);
  state = setCompanyPolicies(state);
  const foundedDay = state.day;
  const ms: Milestone[] = [{ day: foundedDay, text: 'ตั้งบริษัท' }];
  const done = new Set<string>();
  let injected = 0;
  let built = false;
  let builtDay = 0;
  const hqMorning = (s: GameState) => {
    let x = staffHeadOffice(s, log);
    x = equipLogistics(x, log);
    x = seedStockTargets(x);
    x = answerIncident(x, log);
    return x;
  };
  const companyStart = log.reports.length;
  while (state.day - foundedDay < maxCompanyDays) {
    const count = branchIdsInOrder(state).length;
    if (!built && count >= D_BUILD_BRANCHES && !HQ_HIRING_DEPARTMENTS.some((d) => hqNeeds(state)[d])) {
      built = true;
      builtDay = state.day;
      ms.push({ day: state.day, text: `สร้างครบ ${count} สาขา ใน ${D_REGIONS.length} ภาค สำนักงานใหญ่ครบ เงินนอกเกมที่ใส่รวม ${thb(injected)} บาท` });
    }
    if (!built && count < D_BUILD_BRANCHES && state.cashThb < BUILD_CASH_FLOOR_THB) {
      state = injectCapital(state, log, INJECT_STEP_THB);
      injected += INJECT_STEP_THB;
    }
    const growth = built
      ? { targetBranches: state.cashThb > ORGANIC_GROWTH_CASH_THB ? Math.min(ORGANIC_MAX_BRANCHES, count + 1) : count, seed, perDay: 1, pick: pickNext }
      : { targetBranches: D_BUILD_BRANCHES, seed, perDay: 20, pick: pickNext };
    state = playDay(state, log, growth, (s) => {
      const x = hqMorning(s);
      return built ? systemsMorning(x, log, ms, done) : x;
    });
    if (state.exitVictory) break;
    if (state.day % 100 === 0) console.log(`D day ${state.day} branches ${branchIdsInOrder(state).length} cash ${Math.round(state.cashThb)} tier ${listingTierOf(state)} mai-fail ${checkMaiEligibility(state).items.filter((i) => !i.passed).map((i) => i.id).join(',')} set-fail ${checkSetEligibility(state).items.filter((i) => !i.passed).map((i) => i.id).join(',')}`);
    // Stop once the company has been on SET with the item-5 systems running for a whole year.
    const setDay = ms.find((m) => m.text.startsWith('ย้ายขึ้นตลาด SET'))?.day;
    if (setDay != null && state.day >= setDay + 365 && isMonthEnd(state.day)) break;
  }
  const reports = log.reports.slice(companyStart);
  // Company years (365 days from founding) and the last 3 whole calendar months.
  const years: { title: string; t: ReturnType<typeof sumReports> }[] = [];
  for (let i = 0; i * 365 < reports.length; i++) years.push({ title: `บริษัทปีที่ ${i + 1}`, t: sumReports(reports.slice(i * 365, (i + 1) * 365)) });
  const months = byCalendarMonth(reports).filter((m) => m.length >= 28);
  const last3 = months.slice(-3);
  const co = state.company!;
  const set = checkSetEligibility(state);
  const intl = intlOps(state);
  const brands = [...brandCounts(state).entries()].map(([k, v]) => `${k} ${v} สาขา (ชื่อเสียงแบรนด์ ${brandReputationOf(state, k)})`).join(', ');
  const year = (d: number) => (d / 365).toFixed(1);
  const md: string[] = [
    `## สถานการณ์ ง: บริษัท 150 สาขาขึ้นไป 5 ภาค 2 แบรนด์ เข้าตลาดหุ้น โฮลดิ้ง แฟรนไชส์ ใบรับรอง ต่างประเทศ (${businessTypeId})`,
    '',
    `- เล่นแบบสถานการณ์ ข จนตั้งบริษัทได้ในวันที่ ${careerDays} จากนั้นเจ้าของใส่เงินนอกเกมเป็นทุนเพิ่มครั้งละ ${thb(INJECT_STEP_THB)} บาท จนสร้างครบ ${D_BUILD_BRANCHES} สาขา รวม ${thb(injected)} บาท (สร้างเสร็จวันที่ ${builtDay}) หลังจากนั้นไม่ใส่เงินเพิ่ม เปิดสาขาใหม่จากเงินบริษัทเองวันละไม่เกิน 1 สาขาเมื่อมีเงินสดเกิน ${thb(ORGANIC_GROWTH_CASH_THB)} บาท และหยุดที่ ${ORGANIC_MAX_BRANCHES} สาขา`,
    `- เล่นต่อจนอยู่ในตลาด SET ครบ 1 ปี หรือจนบริษัทอายุครบ ${D_MAX_COMPANY_DAYS / 365} ปี จบที่วันที่ ${state.day} (เล่นมาแล้ว ${year(state.day)} ปีของเกม)`,
    `- ตอนจบมี ${branchIdsInOrder(state).length} สาขา แบรนด์: ${brands}; ${hqSummary(state)}`,
    `- ตลาดหุ้น: ${listingTierOf(state)}; เงื่อนไข SET ผ่าน ${set.passedCount} จาก ${set.totalCount} ข้อ (กำไร 4 ไตรมาส ${thb(set.annualProfitThb)} บาท สินทรัพย์สุทธิ ${thb(set.netAssetsThb)} บาท มูลค่า ${thb(set.valuationThb)} บาท สาขา ${set.ownedBranches} ภาค ${set.ownedRegions})`,
    `- ต่างประเทศ: ${intl.length === 0 ? 'ยังไม่ได้เข้า' : intl.map((o) => `${o.countryId} ${o.branchCount} สาขา`).join(', ')}`,
    `- มูลค่าบริษัทตอนจบ ${thb(co.valuation.valueThb)} บาท (สินทรัพย์สุทธิ ${thb(co.valuation.netAssetsThb)} บาท กำไรเฉลี่ยต่อวัน ${thb(co.valuation.avgDailyProfitThb)} บาท)`,
    `- ${exitLine(state)}`,
    '',
    '### เหตุการณ์สำคัญ (วันที่นับจากเริ่มเกม)',
    '',
    '| วันที่ | ปีของเกม | เหตุการณ์ |',
    '|---:|---:|---|',
    ...ms.map((m) => `| ${m.day} | ${year(m.day)} | ${m.text} |`),
    '',
    '### งบกำไรขาดทุนรายปีของบริษัท',
    '',
    plTable(years),
    '',
    '### 3 เดือนสุดท้าย',
    '',
    plTable([...last3.map((m, i) => ({ title: `เดือน ${i + 1}`, t: sumReports(m) })), { title: '3 เดือน', t: sumReports(last3.flat()) }]),
    '',
    `กำไรสุทธิ 3 เดือนสุดท้ายคิดเป็น ${pct(sumReports(last3.flat()).net, sumReports(last3.flat()).revenue)} ของยอดขาย`,
  ];
  return { markdown: md.join('\n'), csv: monthCsv('D', businessTypeId, reports.map((x, i) => ({ ...x, day: i + 1 }))) };
}
