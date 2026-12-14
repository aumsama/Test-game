// Overseas markets (AUM2-CHG-220): 12 countries, 3 entry models, one record per country x brand. The player decides
// where to go, which model, localization and branch packs; sales, QC, exchange rates and master franchise growth run
// by themselves at the daily closing and month end.
import { COUNTRIES, INTL_DATA, countryOf, type CountryDef, type IntlEntryModel } from '../config';
import type { GameState, IntlCountryOp, IntlDaySummary, InternationalState } from '../state';
import { dayStarted } from './branches';
import { mixSeed } from './demand';
import { hedgeRateOf, hasIncidentEffect, incidentEffectSum } from './incidentEffects';
import { isHoldingActive } from './holdingEffects';
import { roundHalfUp } from './math';
import { brandReputationOf, normalizeBrandKey } from './reputation';
import { rivalStarRevenueMultiplier } from './rivals';
import { createRng } from './rng';
import { stepIntlQc } from './qc';
import { cloneState, postLedger, takeId, type Step } from './step';

const INTL_SEED = 220;
const FX_SEED = 2201;
const STRENGTH_SEED = 2202;

export type IntlBlock =
  | 'no_company'
  | 'day_running'
  | 'no_holding'
  | 'no_brand'
  | 'brand_stars'
  | 'cert_halal'
  | 'cert_gmp'
  | 'already'
  | 'cash';

export class IntlError extends Error {
  constructor(public readonly reason: string) {
    super(`Overseas market action refused: ${reason}`);
  }
}

export function intlOps(state: GameState): readonly IntlCountryOp[] {
  return state.company?.international?.operations ?? [];
}

export function intlOpOf(state: GameState, countryId: string, brandKey: string): IntlCountryOp | undefined {
  const key = normalizeBrandKey(brandKey);
  return intlOps(state).find((op) => op.countryId === countryId && normalizeBrandKey(op.brandKey) === key);
}

/** Exchange rate (THB per 1 unit) this month; the base rate before the first month-end move. */
export function fxRateOf(state: GameState, c: CountryDef): { rateToThb: number; prevRateToThb: number } {
  const base = state.company?.international?.fxRates[c.currencyCode] ?? { rateToThb: c.baseFxToThb, prevRateToThb: c.baseFxToThb };
  const locked = hedgeRateOf(state, c.currencyCode);
  return locked == null ? base : { rateToThb: locked, prevRateToThb: base.prevRateToThb };
}

export function entryCostThb(c: CountryDef, model: IntlEntryModel): number {
  return roundHalfUp(c.entryCostThb * INTL_DATA.models[model].costMultiplier);
}

export function expandCostPerBranchThb(c: CountryDef, model: IntlEntryModel): number {
  return roundHalfUp(c.branchExpandCostThb * INTL_DATA.models[model].costMultiplier);
}

export function localizationCostThb(c: CountryDef, model: IntlEntryModel): number {
  return roundHalfUp(c.localizationCostThb * INTL_DATA.models[model].localizationCostMultiplier);
}

/** How well the menu fits local taste: by business kind until localized, then the country's localized value. */
export function tasteFitOf(op: Pick<IntlCountryOp, 'countryId' | 'businessTypeId' | 'localized'>): number {
  const c = countryOf(op.countryId);
  if (op.localized) return c.localizedTasteFit;
  return INTL_DATA.drinkBusinessTypeIds.includes(op.businessTypeId) ? c.tasteFit.drink : c.tasteFit.food;
}

function certEffective(state: GameState, certId: 'halal' | 'gmp', brandKey?: string): boolean {
  const key = brandKey != null ? normalizeBrandKey(brandKey) : undefined;
  const r = state.company?.certifications?.find(
    (x) => x.certId === certId && (certId === 'halal' ? x.brandKey === key : true),
  );
  return r != null && (r.status === 'active' || r.status === 'probation');
}

/** Required certificates the brand is missing for the country (empty when it may sell there). */
export function missingCerts(state: GameState, countryId: string, brandKey: string): ('halal' | 'gmp')[] {
  return countryOf(countryId).requiredCerts.filter((cert) => !certEffective(state, cert, brandKey));
}

export interface IntlBrandOption {
  brandKey: string;
  nameTh: string;
  businessTypeId: string;
}

/** What stops the brand from entering the country with this model now (empty when it can). */
export function intlEntryBlocks(
  state: GameState,
  countryId: string,
  brand: IntlBrandOption | undefined,
  model: IntlEntryModel,
): IntlBlock[] {
  if (!state.company) return ['no_company'];
  const out: IntlBlock[] = [];
  if (dayStarted(state)) out.push('day_running');
  if (INTL_DATA.unlock.needsHolding && !isHoldingActive(state)) out.push('no_holding');
  if (!brand) {
    out.push('no_brand');
    return out;
  }
  if (brandReputationOf(state, brand.brandKey) <= INTL_DATA.unlock.minBrandReputationExclusive) out.push('brand_stars');
  for (const cert of missingCerts(state, countryId, brand.brandKey)) out.push(cert === 'halal' ? 'cert_halal' : 'cert_gmp');
  if (intlOpOf(state, countryId, brand.brandKey)) out.push('already');
  if (state.cashThb < entryCostThb(countryOf(countryId), model)) out.push('cash');
  return out;
}

/** Market strength rolled once at entry: anywhere from the low to the high multiple of the country's base sales. */
function rollMarketMult(state: GameState, countryId: string, brandKey: string): number {
  let h = 0;
  for (const ch of `${countryId}|${brandKey}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const rng = createRng(mixSeed((state.gameSeed ^ h) >>> 0, state.day, STRENGTH_SEED));
  const { lowMult, highMult } = INTL_DATA.sales;
  return Math.round((lowMult + rng.next() * (highMult - lowMult)) * 1000) / 1000;
}

function ensureIntl(state: GameState): InternationalState {
  const co = state.company!;
  if (!co.international) {
    const fxRates: InternationalState['fxRates'] = {};
    for (const c of COUNTRIES) fxRates[c.currencyCode] = { rateToThb: c.baseFxToThb, prevRateToThb: c.baseFxToThb };
    co.international = { fxRates, operations: [] };
  }
  return co.international;
}

/** Pay the entry cost and start setting up the first branches of the brand in the country. */
export function enterCountryMarket(
  input: GameState,
  opts: { countryId: string; brand: IntlBrandOption; model: IntlEntryModel },
): Step<IntlCountryOp> {
  const blocks = intlEntryBlocks(input, opts.countryId, opts.brand, opts.model);
  if (blocks.length > 0) throw new IntlError(blocks[0]);
  const state = cloneState(input);
  const c = countryOf(opts.countryId);
  const cost = entryCostThb(c, opts.model);
  const intl = ensureIntl(state);
  const op: IntlCountryOp = {
    opId: takeId(state, 'intl'),
    countryId: c.countryId,
    brandKey: normalizeBrandKey(opts.brand.brandKey),
    businessTypeId: opts.brand.businessTypeId,
    model: opts.model,
    enteredDay: state.day,
    setupDaysLeft: INTL_DATA.models[opts.model].setupDays,
    branchCount: Math.min(INTL_DATA.initialBranches, c.maxBranches),
    qcScore: 90,
    localized: false,
    marketMult: rollMarketMult(state, c.countryId, opts.brand.brandKey),
    investedThb: cost,
  };
  intl.operations.push(op);
  state.cashThb -= cost;
  postLedger(state, { type: 'intl_entry', countryId: c.countryId, brandKey: op.brandKey, model: op.model, amountThb: cost });
  return { state, result: op };
}

function findOp(state: GameState, opId: string): IntlCountryOp {
  const op = state.company?.international?.operations.find((o) => o.opId === opId);
  if (!op) throw new IntlError('no_op');
  return op;
}

export type IntlOpRefusal = 'day_running' | 'cash' | 'localized' | 'localizing' | 'master' | 'cap' | 'invalid';

export function checkLocalization(state: GameState, opId: string): IntlOpRefusal | null {
  const op = findOp(state, opId);
  if (dayStarted(state)) return 'day_running';
  if (op.localized) return 'localized';
  if ((op.localizationDaysLeft ?? 0) > 0) return 'localizing';
  if (state.cashThb < localizationCostThb(countryOf(op.countryId), op.model)) return 'cash';
  return null;
}

/** Pay for localization; the menu fits local taste better after 15 days. */
export function startLocalization(input: GameState, opId: string): Step<null> {
  const refusal = checkLocalization(input, opId);
  if (refusal) throw new IntlError(refusal);
  const state = cloneState(input);
  const op = findOp(state, opId);
  const cost = localizationCostThb(countryOf(op.countryId), op.model);
  op.localizationDaysLeft = INTL_DATA.localizationDays;
  state.cashThb -= cost;
  postLedger(state, { type: 'intl_localization', countryId: op.countryId, brandKey: op.brandKey, amountThb: cost });
  return { state, result: null };
}

export function checkExpand(state: GameState, opId: string, add: number): IntlOpRefusal | null {
  const op = findOp(state, opId);
  if (dayStarted(state)) return 'day_running';
  if (op.model === 'master_franchise') return 'master';
  if (!Number.isInteger(add) || add <= 0) return 'invalid';
  const c = countryOf(op.countryId);
  if (op.branchCount + add > c.maxBranches) return 'cap';
  if (state.cashThb < add * expandCostPerBranchThb(c, op.model)) return 'cash';
  return null;
}

/** Joint venture and own company: pay for a pack of new branches (open the next day). */
export function expandIntlBranches(input: GameState, opId: string, add: number): Step<null> {
  const refusal = checkExpand(input, opId, add);
  if (refusal) throw new IntlError(refusal);
  const state = cloneState(input);
  const op = findOp(state, opId);
  const cost = add * expandCostPerBranchThb(countryOf(op.countryId), op.model);
  op.branchCount += add;
  op.investedThb += cost;
  state.cashThb -= cost;
  postLedger(state, { type: 'intl_expand', countryId: op.countryId, brandKey: op.brandKey, branches: add, amountThb: cost });
  return { state, result: null };
}

/** Close some branches, or leave the country at 0. No money comes back; the head office quota frees up at once. */
export function reduceIntlBranches(input: GameState, opId: string, remove: number): Step<null> {
  if (dayStarted(input)) throw new IntlError('day_running');
  const state = cloneState(input);
  const op = findOp(state, opId);
  const n = Math.min(op.branchCount, Math.max(0, Math.floor(remove)));
  if (n <= 0) throw new IntlError('invalid');
  const intl = state.company!.international!;
  if (n >= op.branchCount) {
    intl.operations = intl.operations.filter((o) => o.opId !== opId);
  } else {
    op.investedThb = roundHalfUp((op.investedThb * (op.branchCount - n)) / op.branchCount);
    op.branchCount -= n;
  }
  postLedger(state, { type: 'intl_reduce', countryId: op.countryId, brandKey: op.brandKey, branches: n });
  return { state, result: null };
}

/** Why a market cannot sell today: still setting up, or a required certificate is not usable. */
export function opPausedByCert(state: GameState, op: IntlCountryOp): boolean {
  return missingCerts(state, op.countryId, op.brandKey).length > 0;
}

function esgEffective(state: GameState): boolean {
  const r = state.company?.certifications?.find((x) => x.certId === 'green_esg');
  return r != null && (r.status === 'active' || r.status === 'probation');
}

/** Net margin after QC: 0.5 points less for each QC point below 80. */
export function effectiveMarginPct(op: IntlCountryOp, extraPts = 0): number {
  const m = INTL_DATA.marginLossPerQcPointBelow;
  return countryOf(op.countryId).localNetMarginPct + extraPts - Math.max(0, m.qc - op.qcScore) * m.points;
}

/** Timed incident effects on a market's take: margin points (own company, joint venture) and royalty or margin points. */
export interface IntlTakeAdjust {
  marginPts: number;
  takePts: number;
}
export function opTakeAdjust(state: GameState, op: IntlCountryOp): IntlTakeAdjust {
  return {
    marginPts: incidentEffectSum(state, 'margin_pts', op.countryId, op.brandKey),
    takePts: incidentEffectSum(state, 'take_pts', op.countryId, op.brandKey),
  };
}

/** One market's sales today in THB (noise 1 = no daily swing, for estimates on screen). */
export function opDailySalesThb(state: GameState, op: IntlCountryOp, noise = 1): number {
  const c = countryOf(op.countryId);
  const fx = fxRateOf(state, c);
  const taste = tasteFitOf(op) + incidentEffectSum(state, 'taste_pts', op.countryId, op.brandKey);
  let mult = (op.marketMult ?? 1) * rivalStarRevenueMultiplier(brandReputationOf(state, op.brandKey)) * (taste / 100) * (op.qcScore / 100);
  mult *= Math.max(0, 1 + incidentEffectSum(state, 'sales_pct', op.countryId, op.brandKey) / 100);
  if (c.trait === 'japan_qc_extremes' && op.qcScore >= INTL_DATA.japan.bonusQcFrom) mult *= 1 + INTL_DATA.japan.bonusSalesPct / 100;
  if (c.esgSalesBonus && esgEffective(state)) mult *= 1 + INTL_DATA.esgSalesBonusPct / 100;
  return roundHalfUp(op.branchCount * c.baseDailySalesThb * mult * noise * (fx.rateToThb / c.baseFxToThb));
}

/** The player's take from a day of sales: 6% royalty, or the player's share of the net profit (can be negative). */
export function opIncomeThb(op: IntlCountryOp, salesThb: number, adj: IntlTakeAdjust = { marginPts: 0, takePts: 0 }): number {
  const m = INTL_DATA.models[op.model];
  if (op.model === 'master_franchise') return roundHalfUp((salesThb * Math.max(0, (m.royaltyPct ?? 0) + adj.takePts)) / 100);
  return roundHalfUp((salesThb * effectiveMarginPct(op, adj.marginPts + adj.takePts) * m.profitSharePct) / 10000);
}

/** Daily closing: setup and localization countdowns, QC, sales and income. Returns null without overseas markets. */
export function settleInternationalDay(state: GameState): IntlDaySummary | null {
  const intl = state.company?.international;
  if (!intl || intl.operations.length === 0) return null;
  const opened: string[] = [];
  const localized: string[] = [];
  const paused: string[] = [];
  stepIntlQc(state);
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, INTL_SEED));
  const noisePct = INTL_DATA.dailyNoisePct / 100;
  let salesThb = 0;
  let incomeThb = 0;
  const countries = new Set<string>();
  for (const op of intl.operations) {
    if ((op.localizationDaysLeft ?? 0) > 0) {
      op.localizationDaysLeft = (op.localizationDaysLeft ?? 0) - 1;
      if (op.localizationDaysLeft <= 0) {
        delete op.localizationDaysLeft;
        op.localized = true;
        localized.push(op.opId);
      }
    }
    if (op.setupDaysLeft > 0) {
      op.setupDaysLeft -= 1;
      if (op.setupDaysLeft === 0) opened.push(op.opId);
      continue;
    }
    const noise = 1 - noisePct + rng.next() * 2 * noisePct;
    let income = 0;
    if (opPausedByCert(state, op)) {
      paused.push(op.opId);
    } else {
      const sales = opDailySalesThb(state, op, noise);
      income = opIncomeThb(op, sales, opTakeAdjust(state, op));
      salesThb += sales;
      countries.add(op.countryId);
    }
    incomeThb += income;
    op.profitDays = [...(op.profitDays ?? []), income].slice(-INTL_DATA.globalBrandBonus.lookbackDays);
  }
  state.cashThb += incomeThb;
  const totalBranches = intl.operations.reduce((s, op) => s + op.branchCount, 0);
  postLedger(state, { type: 'intl_operations_income', salesThb, incomeThb, totalBranches });
  return {
    totalBranches,
    activeCountries: countries.size,
    salesThb,
    incomeThb,
    newBranchFeesThb: 0,
    ...(opened.length ? { opened } : {}),
    ...(localized.length ? { localized } : {}),
    ...(paused.length ? { pausedByCert: paused } : {}),
  };
}

/** Master franchise growth score 0..1: stars from 3.5 to 5.0 (60%) and taste fit from 70 to 120 (40%). */
function masterScore(state: GameState, op: IntlCountryOp): number {
  const rep = brandReputationOf(state, op.brandKey);
  const stars = Math.max(0, Math.min(1, (rep - 350) / 150));
  const taste = Math.max(0, Math.min(1, (tasteFitOf(op) - 70) / 50));
  return 0.6 * stars + 0.4 * taste;
}

/** Master franchise branches the partner opens this month end (0 while setting up, paused or at the cap). */
export function masterNewBranches(state: GameState, op: IntlCountryOp): number {
  if (op.model !== 'master_franchise' || op.setupDaysLeft > 0 || opPausedByCert(state, op)) return 0;
  if (hasIncidentEffect(state, 'no_new_branches', op.countryId, op.brandKey)) return 0;
  const [lo, hi] = INTL_DATA.models.master_franchise.monthlyNewBranches ?? [1, 5];
  const n = lo + Math.floor((hi - lo) * masterScore(state, op));
  return Math.max(0, Math.min(n, countryOf(op.countryId).maxBranches - op.branchCount));
}

/** Month end: new exchange rates (within ±10% of the base) and master franchise partners open new branches. */
export function stepInternationalMonth(state: GameState): { newBranchFeesThb: number } {
  const intl = state.company?.international;
  if (!intl) return { newBranchFeesThb: 0 };
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, FX_SEED));
  const swing = INTL_DATA.fxMonthlySwingPct / 100;
  for (const c of COUNTRIES) {
    const prev = intl.fxRates[c.currencyCode]?.rateToThb ?? c.baseFxToThb;
    const rate = c.baseFxToThb * (1 - swing + rng.next() * 2 * swing);
    intl.fxRates[c.currencyCode] = { rateToThb: Math.round(rate * 1e6) / 1e6, prevRateToThb: prev };
  }
  const drift = INTL_DATA.sales.monthlyDriftPct / 100;
  const strengthRng = createRng(mixSeed(state.gameSeed >>> 0, state.day, STRENGTH_SEED));
  for (const op of intl.operations) {
    const next = (op.marketMult ?? 1) * (1 - drift + strengthRng.next() * 2 * drift);
    op.marketMult = Math.round(Math.max(INTL_DATA.sales.lowMult, Math.min(INTL_DATA.sales.highMult, next)) * 1000) / 1000;
  }
  let fees = 0;
  for (const op of intl.operations) {
    const n = masterNewBranches(state, op);
    if (n <= 0) continue;
    op.branchCount += n;
    fees += n * masterNewBranchFeeThb(op.countryId);
  }
  if (fees > 0) {
    state.cashThb += fees;
    postLedger(state, { type: 'intl_master_fees', amountThb: fees });
  }
  return { newBranchFeesThb: fees };
}

/** Revenue split for the screen: own + managed + franchise income at home vs overseas income, last 30 days. */
export function intlIncome30Thb(state: GameState): number {
  return intlOps(state).reduce((s, op) => s + (op.profitDays ?? []).reduce((a, v) => a + v, 0), 0);
}

/** Profit of the last 30 days: own branches at home (operating profit) vs the company's overseas income. */
export function intlProfitSplit30(state: GameState): { homeThb: number; abroadThb: number } {
  const closings = state.ledger.filter((l) => l.type === 'daily_closing').slice(-INTL_DATA.globalBrandBonus.lookbackDays);
  const homeThb = closings.reduce((s, l) => s + (Number(l.operatingProfitThb) || 0), 0);
  return { homeThb, abroadThb: intlIncome30Thb(state) };
}

/** Company income per day of one market at today's numbers (0 while setting up or paused), for the screen. */
export function opIncomeEstimateThb(state: GameState, op: IntlCountryOp): number {
  if (op.setupDaysLeft > 0 || opPausedByCert(state, op)) return 0;
  return roundHalfUp(opIncomeThb(op, opDailySalesThb(state, op), opTakeAdjust(state, op)));
}

/** Master franchise new-branch fee per branch in the country. */
export function masterNewBranchFeeThb(countryId: string): number {
  return roundHalfUp((countryOf(countryId).branchExpandCostThb * (INTL_DATA.models.master_franchise.newBranchFeePctOfExpandCost ?? 0)) / 100);
}

/** Company income per day of a market as a range: today's strength with the daily swing at its low and high end. */
export function opIncomeRangeThb(state: GameState, op: IntlCountryOp): { low: number; high: number } {
  if (op.setupDaysLeft > 0 || opPausedByCert(state, op)) return { low: 0, high: 0 };
  const swing = INTL_DATA.dailyNoisePct / 100;
  const adj = opTakeAdjust(state, op);
  const at = (noise: number) => roundHalfUp(opIncomeThb(op, opDailySalesThb(state, op, noise), adj));
  return { low: at(1 - swing), high: at(1 + swing) };
}

/** Income per day a new market of the brand could make anywhere in the country's range (weakest to strongest market). */
export function entryIncomeRangeThb(state: GameState, preview: IntlCountryOp): { low: number; high: number } {
  const { lowMult, highMult } = INTL_DATA.sales;
  const at = (m: number) => roundHalfUp(opIncomeThb(preview, opDailySalesThb(state, { ...preview, marketMult: m })));
  return { low: at(lowMult), high: at(highMult) };
}

/** Where the market sits in its range: 0 = weakest, 1 = strongest. */
export function marketStrength01(op: IntlCountryOp): number {
  const { lowMult, highMult } = INTL_DATA.sales;
  return Math.max(0, Math.min(1, ((op.marketMult ?? 1) - lowMult) / (highMult - lowMult)));
}
