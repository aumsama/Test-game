// Stage 3A: mai stock market Phase A + Phase B (AUM2-CHG-191, AUM2-CHG-193, Aum 2026-12-09).
// Phase A: 7-criterion mai eligibility, board ipo_vote + quick approval, IPO filing (ticker + 20.00–35.00% Free Float),
//          30-day roadshow compliance, First Trading Day (บมจ., net proceeds, public shareholder slot, -1% bank rate),
//          and daily share price updates (+-15% Ceiling/Floor, 90-day capped priceHistory).
// Phase B: Owner open-market buy/sell (180d Silent Period, >=15% Free Float, 0.15% broker fee),
//          PO capital raise (0.01–100.00%, 1/yr, -10% discount, 2% fee), Corporate Bonds (3y 5.0% / 5y 5.5%,
//          cap 50% net assets, max 5 series, 1% early call fee, default -15% floor + C warning + -15 trust),
//          quarterly SEC late-filing fine (200k THB), Caution (C) warning lifecycle & Hostile Takeover.

import { globalBrandBonusPct } from './intlEffects';
import {
  INVESTOR_RULES,
  MAI_BOARD_VOTE_RULES,
  MAI_BOND_RULES,
  MAI_GOVERNANCE_RULES,
  MAI_IPO_RULES,
  MAI_PO_RULES,
  MAI_PRICING_RULES,
  MAI_REQUIREMENTS,
  MAI_TRADING_RULES,
  SET_UPLIFT_RULES,
  corporateBondTermOf,
  type CorporateBondTermId,
} from '../config';
import type {
  CautionReason,
  Company,
  CorporateBond,
  GameState,
  QuarterProfitRecord,
  StockPriceDriver,
  TakeoverNotice,
} from '../state';
import { allBranches } from './branches';
import { esgFairPriceFactor } from './certifications';
import { companyNetAssetsThb, ownerShare, PLAYER_HOLDER_ID } from './company';
import { mixSeed } from './demand';
import { accountingCapacity, adjustInvestorTrust } from './hqDept';
import {
  boardMembers,
  effectiveValuationThb,
  isBoardMeetingDay,
  newSharesForPct,
  shareWeightedAvgTrust,
  totalSharesOf,
} from './investors';
import { logisticsRegionOf } from './logistics';
import { roundHalfUp } from './math';
import { createRng } from './rng';
import { cloneState, postLedger, takeId, type Step } from './step';

export const PUBLIC_HOLDER_ID = 'public';

const IPO_DEBUT_SEED = 0x51a0;
const STOCK_DAILY_SEED = 0x51a1;

export type StockMarketRefusal =
  | 'no_company'
  | 'selling'
  | 'already_roadshow'
  | 'already_listed'
  | 'not_listed'
  | 'not_eligible'
  | 'invalid_ticker'
  | 'invalid_float'
  | 'no_board_needed'
  | 'already_approved'
  | 'operational_not_met'
  | 'low_board_trust'
  | 'silent_period'
  | 'invalid_trade_pct'
  | 'insufficient_shares'
  | 'free_float_floor'
  | 'owner_cash_short'
  | 'caution_active'
  | 'po_cooldown'
  | 'invalid_po_pct'
  | 'debt_unclean'
  | 'max_bonds_reached'
  | 'bond_below_min'
  | 'bond_over_cap'
  | 'bond_not_found'
  | 'company_cash_short';

export class StockMarketError extends Error {
  constructor(public readonly reason: StockMarketRefusal) {
    super(`Stock market action refused: ${reason}`);
  }
}

export interface MaiEligibilityItem {
  id: 'age' | 'scale' | 'capital' | 'net_assets' | 'profit' | 'governance' | 'board';
  passed: boolean;
}

export interface MaiEligibility {
  allPassed: boolean;
  operationalPassed: boolean;
  passedCount: number;
  totalCount: number;
  companyDays: number;
  branchCount: number;
  regionCount: number;
  capitalThb: number;
  netAssetsThb: number;
  completedQuarters: number;
  annualProfitThb: number;
  hasLossQuarter: boolean;
  accountingCovered: number;
  laborClean: boolean;
  debtClean: boolean;
  needsBoardVote: boolean;
  boardApproved: boolean;
  avgTrust: number;
  items: MaiEligibilityItem[];
}

export interface MaiIpoQuote {
  preMoneyValuationThb: number;
  currentShares: number;
  ipoPriceThb: number;
  newShares: number;
  totalSharesAfter: number;
  grossProceedsThb: number;
  feeThb: number;
  netProceedsThb: number;
  ownerShareAfterPct: number;
  publicShareAfterPct: number;
}

export interface OwnerTradeQuote {
  side: 'buy' | 'sell';
  shares: number;
  sharePriceThb: number;
  grossThb: number;
  feeThb: number;
  netOwnerCashDeltaThb: number;
  ownerShareAfterPct: number;
  publicShareAfterPct: number;
  pctOfTotal: number;
}

export interface PublicOfferingQuote {
  newShares: number;
  offerPriceThb: number;
  grossProceedsThb: number;
  feeThb: number;
  netProceedsThb: number;
  ownerShareAfterPct: number;
  publicShareAfterPct: number;
  totalSharesAfter: number;
}

export interface CorporateBondQuote {
  termId: CorporateBondTermId;
  years: number;
  days: number;
  annualRatePct: number;
  principalThb: number;
  quarterlyCouponThb: number;
  maturityDay: number;
}

export interface BondRedemptionQuote {
  principalThb: number;
  overdueThb: number;
  earlyFeeThb: number;
  totalPayThb: number;
}

export interface StockMarketDailyResult {
  event: 'listed' | 'roadshow_cancelled' | 'priced' | null;
  sharePriceThb?: number;
  netProceedsThb?: number;
  bondDefaulted?: boolean;
  secFined?: boolean;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clampDailyPrice(prevPrice: number, targetPrice: number): number {
  const lim = MAI_PRICING_RULES.dailyLimitPct / 100;
  const lo = Math.max(0.1, round2(prevPrice * (1 - lim)));
  const hi = Math.max(lo, round2(prevPrice * (1 + lim)));
  return Math.max(lo, Math.min(hi, round2(targetPrice)));
}

/** True once the company has listed on the mai stock exchange (บมจ.). */
export function isPublicCompany(state: GameState): boolean {
  return state.company?.stockMarket?.status === 'listed';
}

/** True when a listed public company currently carries an active mai Caution (`C`) warning. */
export function hasCautionWarning(state: GameState): boolean {
  return isPublicCompany(state) && (state.company?.stockMarket?.cautionReasons?.length ?? 0) > 0;
}

/** Extra bank credit interest discount (-1.0% on mai, -2.0% on SET) enjoyed by listed public companies without a `C` warning. */
export function publicLoanRateDiscountPct(state: GameState): number {
  if (!isPublicCompany(state) || hasCautionWarning(state)) return 0;
  return state.company?.stockMarket?.board === 'set'
    ? SET_UPLIFT_RULES.bankLoanDiscountPct
    : MAI_IPO_RULES.bankLoanDiscountPct;
}

/** Full Thai legal name: บริษัท ... จำกัด before listing, บริษัท ... จำกัด (มหาชน) after listing. */
export function companyLegalName(company: Company): string {
  return company.stockMarket?.status === 'listed'
    ? `บริษัท ${company.name} จำกัด (มหาชน)`
    : `บริษัท ${company.name} จำกัด`;
}

/** Number of shares held by the player (CEO/founder). */
export function ownerSharesOf(company: Company): number {
  return company.shareholders
    .filter((h) => h.holderId === PLAYER_HOLDER_ID)
    .reduce((sum, h) => sum + h.shares, 0);
}

/** Number of shares held by public retail investors (`holderId === 'public'`). */
export function publicSharesOf(company: Company): number {
  return company.shareholders
    .filter((h) => h.holderId === PUBLIC_HOLDER_ID)
    .reduce((sum, h) => sum + h.shares, 0);
}

/** Fraction of total shares held by public retail investors (0..1). */
export function publicShareRatio(company: Company): number {
  const total = totalSharesOf(company);
  return total > 0 ? publicSharesOf(company) / total : 0;
}

/** Current market capitalization (sharePriceThb × totalShares) for a listed company; 0 before listing. */
export function marketCapThb(company: Company): number {
  const price = company.stockMarket?.sharePriceThb;
  if (company.stockMarket?.status !== 'listed' || price == null) return 0;
  return roundHalfUp(price * totalSharesOf(company));
}

/** Distinct logistics regions covered by the career's currently open branches. */
export function companyRegionCount(state: GameState): number {
  const set = new Set<string>();
  for (const b of allBranches(state)) set.add(logisticsRegionOf(b.provinceId));
  return set.size;
}

/**
 * Append a completed calendar quarter's net profit to `company.quarterProfits`, deduplicating by `quarterKey`
 * and capping the list at `MAI_REQUIREMENTS.profitQuarters` (4) so save size never grows unbounded.
 */
export function archiveQuarterProfit(company: Company, quarterKey: number, profitThb: number): void {
  const list: QuarterProfitRecord[] = company.quarterProfits ? [...company.quarterProfits] : [];
  if (list.some((r) => r.quarterKey === quarterKey)) return;
  list.push({ quarterKey, profitThb });
  const keep = MAI_REQUIREMENTS.profitQuarters;
  company.quarterProfits = list.length > keep ? list.slice(list.length - keep) : list;
}

/** Normalize user-entered stock ticker to trimmed uppercase ASCII. */
export function normalizeTicker(raw: string): string {
  return raw.trim().toUpperCase();
}

/** Validate a mai stock ticker (3–6 uppercase ASCII letters A–Z). */
export function isValidTicker(raw: string): boolean {
  const t = normalizeTicker(raw);
  return (
    t.length >= MAI_IPO_RULES.tickerMinLen &&
    t.length <= MAI_IPO_RULES.tickerMaxLen &&
    /^[A-Z]+$/.test(t)
  );
}

/** Evaluate all 7 mai IPO eligibility criteria for the current company. */
export function checkMaiEligibility(state: GameState): MaiEligibility {
  const co = state.company;
  if (!co) {
    return {
      allPassed: false,
      operationalPassed: false,
      passedCount: 0,
      totalCount: 7,
      companyDays: 0,
      branchCount: 0,
      regionCount: 0,
      capitalThb: 0,
      netAssetsThb: 0,
      completedQuarters: 0,
      annualProfitThb: 0,
      hasLossQuarter: false,
      accountingCovered: 0,
      laborClean: true,
      debtClean: true,
      needsBoardVote: false,
      boardApproved: false,
      avgTrust: 0,
      items: [
        { id: 'age', passed: false },
        { id: 'scale', passed: false },
        { id: 'capital', passed: false },
        { id: 'net_assets', passed: false },
        { id: 'profit', passed: false },
        { id: 'governance', passed: false },
        { id: 'board', passed: false },
      ],
    };
  }

  const companyDays = Math.max(0, state.day - co.foundedDay);
  const branchCount = allBranches(state).length;
  const regionCount = companyRegionCount(state);
  const capitalThb = co.capitalThb;
  const netAssetsThb = companyNetAssetsThb(state);

  const quarters = co.quarterProfits ?? [];
  const completedQuarters = quarters.length;
  const annualProfitThb = quarters.reduce((sum, q) => sum + q.profitThb, 0);
  const hasLossQuarter = quarters.some((q) => q.profitThb <= 0);

  const accountingCovered = accountingCapacity(state, 'accounting');
  const debtClean = co.overdueDays === 0 && co.salaryDueThb === 0;
  const laborClean = co.lastLaborClaimDay == null || state.day - co.lastLaborClaimDay >= MAI_REQUIREMENTS.laborCleanDays;

  const needsBoardVote = (co.investors?.length ?? 0) > 0;
  const boardApproved = !needsBoardVote || Boolean(co.stockMarket?.boardApproved);
  const avgTrust = shareWeightedAvgTrust(co);

  const ageOk = companyDays >= MAI_REQUIREMENTS.minCompanyDays;
  const scaleOk = branchCount >= MAI_REQUIREMENTS.minBranches && regionCount >= MAI_REQUIREMENTS.minRegions;
  const capitalOk = capitalThb >= MAI_REQUIREMENTS.minCapitalThb;
  const netAssetsOk = netAssetsThb >= MAI_REQUIREMENTS.minNetAssetsThb;
  const profitOk =
    completedQuarters >= MAI_REQUIREMENTS.profitQuarters &&
    !hasLossQuarter &&
    annualProfitThb >= MAI_REQUIREMENTS.minAnnualProfitThb;
  const governanceOk = accountingCovered >= branchCount && debtClean && laborClean;

  const items: MaiEligibilityItem[] = [
    { id: 'age', passed: ageOk },
    { id: 'scale', passed: scaleOk },
    { id: 'capital', passed: capitalOk },
    { id: 'net_assets', passed: netAssetsOk },
    { id: 'profit', passed: profitOk },
    { id: 'governance', passed: governanceOk },
    { id: 'board', passed: boardApproved },
  ];

  const operationalPassed = ageOk && scaleOk && capitalOk && netAssetsOk && profitOk && governanceOk;
  const passedCount = items.filter((i) => i.passed).length;

  return {
    allPassed: operationalPassed && boardApproved,
    operationalPassed,
    passedCount,
    totalCount: items.length,
    companyDays,
    branchCount,
    regionCount,
    capitalThb,
    netAssetsThb,
    completedQuarters,
    annualProfitThb,
    hasLossQuarter,
    accountingCovered,
    laborClean,
    debtClean,
    needsBoardVote,
    boardApproved,
    avgTrust,
    items,
  };
}

/**
 * Fair fundamental company value: the larger of net assets and annualized profit × P/E (mai 8–14x, SET 11–18x by growth/profit),
 * floored at `effectiveValuationThb(co)`.
 */
export function fairMarketValuationThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const netAssets = Math.max(0, companyNetAssetsThb(state));
  const quarters = co.quarterProfits ?? [];
  const annualizedProfit =
    quarters.length >= 4
      ? quarters.reduce((s, q) => s + q.profitThb, 0)
      : co.profitHistory.length > 0
        ? Math.round((co.profitHistory.reduce((s, v) => s + v, 0) / co.profitHistory.length) * 365)
        : 0;

  const onSet = co.stockMarket?.status === 'listed' && co.stockMarket.board === 'set';
  let pe = onSet ? SET_UPLIFT_RULES.peBase : MAI_PRICING_RULES.peBase;
  if (quarters.length >= 2) {
    const prevQ = quarters[quarters.length - 2].profitThb;
    const lastQ = quarters[quarters.length - 1].profitThb;
    if (prevQ > 0 && lastQ > prevQ) {
      const growth = (lastQ - prevQ) / prevQ;
      pe += Math.min(5, Math.round(growth * 10));
    } else if (lastQ <= 0) {
      pe -= 2;
    }
  }
  if ((co.profitMonthsStreak ?? 0) >= 6) pe += 1;
  pe = Math.max(
    onSet ? SET_UPLIFT_RULES.peMin : MAI_PRICING_RULES.peMin,
    Math.min(onSet ? SET_UPLIFT_RULES.peMax : MAI_PRICING_RULES.peMax, pe),
  );

  const fundamental = Math.max(netAssets, Math.max(0, annualizedProfit) * pe);
  return Math.max(fundamental, effectiveValuationThb(co));
}

/** Fundamental fair value per share (THB, 2 decimals, min 0.10). */
export function fairSharePriceThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const total = totalSharesOf(co);
  if (total <= 0) return 0;
  // Green ESG certificate: fair share price +5% (AUM2-CHG-216).
  // Global Brand Bonus (AUM2-CHG-220): +3% per profitable country, at most +30%.
  const intl = 1 + globalBrandBonusPct(state) / 100;
  return Math.max(0.1, round2((fairMarketValuationThb(state) * esgFairPriceFactor(state) * intl) / total));
}

/** Preview IPO share issuance, fees, net proceeds, and post-IPO ownership split for a chosen Free Float % (20.00–35.00%). */
export function previewMaiIpo(state: GameState, floatPct: number): MaiIpoQuote {
  const co = state.company;
  if (!co) {
    return {
      preMoneyValuationThb: 0,
      currentShares: 0,
      ipoPriceThb: 0,
      newShares: 0,
      totalSharesAfter: 0,
      grossProceedsThb: 0,
      feeThb: 0,
      netProceedsThb: 0,
      ownerShareAfterPct: 0,
      publicShareAfterPct: 0,
    };
  }
  const pct = round2(floatPct);
  const preMoneyValuationThb = fairMarketValuationThb(state);
  const currentShares = totalSharesOf(co);
  const ipoPriceThb = Math.max(1, round2(preMoneyValuationThb / Math.max(1, currentShares)));
  const newShares = newSharesForPct(currentShares, pct);
  const totalSharesAfter = currentShares + newShares;
  const grossProceedsThb = roundHalfUp(newShares * ipoPriceThb);
  const feeThb = MAI_IPO_RULES.fixedFeeThb + roundHalfUp((grossProceedsThb * MAI_IPO_RULES.feeRatePct) / 100);
  const netProceedsThb = Math.max(0, grossProceedsThb - feeThb);
  const ownerShares = ownerSharesOf(co);
  const ownerShareAfterPct = totalSharesAfter > 0 ? round2((ownerShares / totalSharesAfter) * 100) : 0;
  const publicShareAfterPct = totalSharesAfter > 0 ? round2((newShares / totalSharesAfter) * 100) : 0;

  return {
    preMoneyValuationThb,
    currentShares,
    ipoPriceThb,
    newShares,
    totalSharesAfter,
    grossProceedsThb,
    feeThb,
    netProceedsThb,
    ownerShareAfterPct,
    publicShareAfterPct,
  };
}

/** Check whether the CEO can request an out-of-cycle board IPO approval vote right now. */
export function checkRequestBoardIpoApproval(state: GameState): StockMarketRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (co.stockMarket?.status === 'roadshow') return 'already_roadshow';
  if (co.stockMarket?.status === 'listed') return 'already_listed';
  if ((co.investors?.length ?? 0) === 0) return 'no_board_needed';
  if (co.stockMarket?.boardApproved) return 'already_approved';
  const elig = checkMaiEligibility(state);
  if (!elig.operationalPassed) return 'operational_not_met';
  if (elig.avgTrust < MAI_REQUIREMENTS.boardQuickApproveTrust) return 'low_board_trust';
  return null;
}

/** Request an immediate board IPO approval vote once all 6 operational criteria pass and avgTrust >= 60. */
export function requestBoardIpoApproval(input: GameState): Step<{ avgTrustAfter: number }> {
  const refusal = checkRequestBoardIpoApproval(input);
  if (refusal) throw new StockMarketError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  co.stockMarket = { ...(co.stockMarket ?? { status: 'pre_ipo' }), status: 'pre_ipo', boardApproved: true };
  const boardIds = new Set(boardMembers(co).map((b) => b.investorId));
  adjustInvestorTrust(co, (inv) => (boardIds.has(inv.investorId) ? MAI_BOARD_VOTE_RULES.acceptTrustDelta : 2));
  postLedger(state, { type: 'mai_board_approved', avgTrust: shareWeightedAvgTrust(co) });
  return { state, result: { avgTrustAfter: shareWeightedAvgTrust(co) } };
}

/** Check whether the company can file its mai IPO right now with the given ticker and Free Float % (20.00–35.00%). */
export function checkSubmitMaiIpo(state: GameState, ticker: string, floatPct: number): StockMarketRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (co.stockMarket?.status === 'roadshow') return 'already_roadshow';
  if (co.stockMarket?.status === 'listed') return 'already_listed';
  if (!checkMaiEligibility(state).allPassed) return 'not_eligible';
  if (!isValidTicker(ticker)) return 'invalid_ticker';
  const pct = round2(floatPct);
  if (!Number.isFinite(floatPct) || pct < MAI_IPO_RULES.floatPctMin || pct > MAI_IPO_RULES.floatPctMax) {
    return 'invalid_float';
  }
  return null;
}

/** File for mai IPO and begin the 30-day SEC review & roadshow countdown. */
export function submitMaiIpo(input: GameState, choice: { ticker: string; floatPct: number }): Step<MaiIpoQuote> {
  const refusal = checkSubmitMaiIpo(input, choice.ticker, choice.floatPct);
  if (refusal) throw new StockMarketError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  const ticker = normalizeTicker(choice.ticker);
  const floatPct = round2(choice.floatPct);
  const quote = previewMaiIpo(state, floatPct);
  co.stockMarket = {
    ...(co.stockMarket ?? { status: 'pre_ipo' }),
    status: 'roadshow',
    ticker,
    ipoFloatPct: floatPct,
    roadshowStartDay: state.day,
    roadshowEndDay: state.day + MAI_IPO_RULES.roadshowDays,
    ipoPriceThb: quote.ipoPriceThb,
  };
  postLedger(state, {
    type: 'mai_ipo_filed',
    ticker,
    floatPct,
    ipoPriceThb: quote.ipoPriceThb,
    roadshowEndDay: co.stockMarket.roadshowEndDay,
  });
  return { state, result: quote };
}

/** Days remaining in the 30-day IPO roadshow (0 if not in roadshow). */
export function roadshowDaysLeft(state: GameState): number {
  const sm = state.company?.stockMarket;
  if (sm?.status !== 'roadshow' || sm.roadshowEndDay == null) return 0;
  return Math.max(0, sm.roadshowEndDay - state.day);
}

/**
 * True when the company is close enough or ready for mai IPO so board members (especially VC / growth) can propose
 * the quarterly `ipo_vote` agenda item in `rollBoardEvent`.
 */
export function shouldProposeBoardIpoVote(state: GameState): boolean {
  const co = state.company;
  if (!co) return false;
  if (co.stockMarket?.boardApproved) return false;
  if (co.stockMarket?.status === 'roadshow' || co.stockMarket?.status === 'listed') return false;
  if (boardMembers(co).length === 0) return false;
  const elig = checkMaiEligibility(state);
  const opPassed = elig.items.filter((i) => i.id !== 'board' && i.passed).length;
  return opPassed >= 5;
}

// ---------------------------------------------------------------------------
// Phase B (AUM2-CHG-193): Caution (C) warning, Owner Trading, PO, Corporate Bonds & Governance
// ---------------------------------------------------------------------------

/** Compute all currently active mai Caution (`C`) warning reasons for a listed public company. */
export function evaluateCautionReasons(state: GameState): CautionReason[] {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || sm?.status !== 'listed') return [];
  const reasons: CautionReason[] = [];

  if ((sm.bonds ?? []).some((b) => b.overdueThb > 0)) {
    reasons.push('bond_default');
  }
  if (publicShareRatio(co) * 100 < MAI_IPO_RULES.minPublicFloatPct - 1e-6) {
    reasons.push('low_free_float');
  }
  const q = co.quarterProfits ?? [];
  const needLossQ = MAI_GOVERNANCE_RULES.cWarningLossQuarters;
  if (q.length >= needLossQ && q.slice(-needLossQ).every((r) => r.profitThb <= 0)) {
    reasons.push('loss_streak');
  }
  if (companyNetAssetsThb(state) <= 0) {
    reasons.push('negative_equity');
  }
  return reasons;
}

function pushStockNews(state: GameState, id: string): void {
  const ev = (state.events ??= { list: [], lastEnded: {} });
  if (!ev.news || ev.news.day !== state.day) ev.news = { day: state.day, items: [] };
  ev.news.items.push({
    id,
    status: 'instant',
    storyIndex: 0,
    startDay: state.day,
    endDay: state.day,
  });
}

function syncCautionWarning(state: GameState, emitNews = true): CautionReason[] {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || sm?.status !== 'listed') return [];
  const had = (sm.cautionReasons?.length ?? 0) > 0;
  const next = evaluateCautionReasons(state);
  sm.cautionReasons = next.length > 0 ? next : undefined;
  if (emitNews) {
    if (!had && next.length > 0) {
      pushStockNews(state, 'mai_c_warning');
      postLedger(state, { type: 'mai_c_warning', reasons: next });
    } else if (had && next.length === 0) {
      pushStockNews(state, 'mai_c_cleared');
      postLedger(state, { type: 'mai_c_cleared' });
    }
  }
  return next;
}

function setHolderShares(co: Company, holderId: string, shares: number): void {
  const clean = Math.max(0, Math.round(shares));
  const rest = co.shareholders.filter((h) => h.holderId !== holderId);
  co.shareholders = clean > 0 ? [...rest, { holderId, shares: clean }] : rest;
}

/** Days remaining in the 180-day post-IPO Silent Period during which the founder may not sell personal shares. */
export function silentPeriodDaysLeft(state: GameState): number {
  const sm = state.company?.stockMarket;
  if (sm?.status !== 'listed' || sm.listedDay == null) return 0;
  return Math.max(0, sm.listedDay + MAI_IPO_RULES.silentPeriodDays - state.day);
}

/** Maximum percentage of total shares (2 decimals) the founder can buy on the open market right now. */
export function maxOwnerBuyPct(state: GameState): number {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || sm?.status !== 'listed') return 0;
  const total = totalSharesOf(co);
  const price = sm.sharePriceThb ?? sm.ipoPriceThb ?? 0;
  if (total <= 0 || price <= 0) return 0;

  const minPublicShares = Math.ceil((total * MAI_IPO_RULES.minPublicFloatPct) / 100);
  const maxByFloat = Math.max(0, publicSharesOf(co) - minPublicShares);
  const unitWithFee = price * (1 + MAI_TRADING_RULES.brokerFeePct / 100);
  const maxByCash = Math.floor(co.ownerCashThb / unitWithFee);
  const maxShares = Math.min(maxByFloat, maxByCash);
  if (maxShares <= 0) return 0;
  return Math.floor((maxShares / total) * 10000) / 100;
}

/** Maximum percentage of total shares (2 decimals) the founder can sell on the open market right now. */
export function maxOwnerSellPct(state: GameState): number {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || sm?.status !== 'listed') return 0;
  if (silentPeriodDaysLeft(state) > 0) return 0;
  const total = totalSharesOf(co);
  const mine = ownerSharesOf(co);
  if (total <= 0 || mine <= 0) return 0;
  return Math.floor((mine / total) * 10000) / 100;
}

/** Preview a founder personal open-market share buy or sell for `pctOfTotal` (0.01–100.00% of total shares). */
export function previewOwnerMarketTrade(state: GameState, side: 'buy' | 'sell', pctOfTotal: number): OwnerTradeQuote {
  const co = state.company;
  const sm = co?.stockMarket;
  const total = co ? totalSharesOf(co) : 0;
  const sharePriceThb = sm?.sharePriceThb ?? sm?.ipoPriceThb ?? 0;
  const pct = round2(Math.max(0, pctOfTotal));
  if (!co || sm?.status !== 'listed' || total <= 0 || sharePriceThb <= 0 || pct <= 0) {
    return {
      side,
      shares: 0,
      sharePriceThb,
      grossThb: 0,
      feeThb: 0,
      netOwnerCashDeltaThb: 0,
      ownerShareAfterPct: co ? round2(ownerShare(co) * 100) : 0,
      publicShareAfterPct: co ? round2(publicShareRatio(co) * 100) : 0,
      pctOfTotal: pct,
    };
  }
  const shares = Math.max(1, Math.round((total * pct) / 100));
  const grossThb = roundHalfUp(shares * sharePriceThb);
  const feeThb = roundHalfUp((grossThb * MAI_TRADING_RULES.brokerFeePct) / 100);
  const netOwnerCashDeltaThb = side === 'buy' ? -(grossThb + feeThb) : Math.max(0, grossThb - feeThb);
  const mineNow = ownerSharesOf(co);
  const pubNow = publicSharesOf(co);
  const mineAfter = side === 'buy' ? mineNow + shares : Math.max(0, mineNow - shares);
  const pubAfter = side === 'buy' ? Math.max(0, pubNow - shares) : pubNow + shares;

  return {
    side,
    shares,
    sharePriceThb,
    grossThb,
    feeThb,
    netOwnerCashDeltaThb,
    ownerShareAfterPct: round2((mineAfter / total) * 100),
    publicShareAfterPct: round2((pubAfter / total) * 100),
    pctOfTotal: pct,
  };
}

/** Validate a founder personal open-market share buy or sell order. */
export function checkOwnerMarketTrade(
  state: GameState,
  side: 'buy' | 'sell',
  pctOfTotal: number,
): StockMarketRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (sm?.status !== 'listed') return 'not_listed';
  const pct = round2(pctOfTotal);
  if (!Number.isFinite(pctOfTotal) || pct < MAI_TRADING_RULES.minTradePct || pct > MAI_TRADING_RULES.maxTradePct) {
    return 'invalid_trade_pct';
  }
  const total = totalSharesOf(co);
  const shares = Math.round((total * pct) / 100);
  if (shares <= 0) return 'invalid_trade_pct';

  const quote = previewOwnerMarketTrade(state, side, pct);
  if (side === 'sell') {
    if (silentPeriodDaysLeft(state) > 0) return 'silent_period';
    if (shares > ownerSharesOf(co)) return 'insufficient_shares';
  } else {
    const pubAfter = publicSharesOf(co) - shares;
    if (pubAfter < 0 || (pubAfter / total) * 100 < MAI_IPO_RULES.minPublicFloatPct - 1e-6) {
      return 'free_float_floor';
    }
    if (quote.grossThb + quote.feeThb > co.ownerCashThb) return 'owner_cash_short';
  }
  return null;
}

/** Execute a founder personal open-market share buy or sell using `company.ownerCashThb`. */
export function executeOwnerMarketTrade(
  input: GameState,
  side: 'buy' | 'sell',
  pctOfTotal: number,
): Step<OwnerTradeQuote> {
  const refusal = checkOwnerMarketTrade(input, side, pctOfTotal);
  if (refusal) throw new StockMarketError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const pct = round2(pctOfTotal);
  const quote = previewOwnerMarketTrade(state, side, pct);

  const mineNow = ownerSharesOf(co);
  const pubNow = publicSharesOf(co);
  if (side === 'buy') {
    co.ownerCashThb -= quote.grossThb + quote.feeThb;
    setHolderShares(co, PLAYER_HOLDER_ID, mineNow + quote.shares);
    setHolderShares(co, PUBLIC_HOLDER_ID, pubNow - quote.shares);
    if (co.takeoverNotice && ownerShare(co) >= 0.5) {
      co.takeoverNotice = null;
    }
    if (pct >= MAI_TRADING_RULES.buySupportThresholdPct && sm.sharePriceThb != null) {
      const refPrev = sm.prevSharePriceThb ?? sm.sharePriceThb;
      sm.sharePriceThb = clampDailyPrice(refPrev, sm.sharePriceThb * (1 + MAI_TRADING_RULES.buySupportPriceImpactPct / 100));
      sm.lastPriceDriver = 'owner_buy';
      adjustInvestorTrust(co, () => MAI_TRADING_RULES.buySupportTrustDelta);
    }
  } else {
    co.ownerCashThb += quote.netOwnerCashDeltaThb;
    setHolderShares(co, PLAYER_HOLDER_ID, mineNow - quote.shares);
    setHolderShares(co, PUBLIC_HOLDER_ID, pubNow + quote.shares);
    if (pct >= MAI_TRADING_RULES.bigSaleThresholdPct && sm.sharePriceThb != null) {
      const refPrev = sm.prevSharePriceThb ?? sm.sharePriceThb;
      sm.sharePriceThb = clampDailyPrice(refPrev, sm.sharePriceThb * (1 + MAI_TRADING_RULES.bigSalePriceImpactPct / 100));
      sm.lastPriceDriver = 'owner_sell';
      adjustInvestorTrust(co, () => MAI_TRADING_RULES.bigSaleTrustDelta);
    }
  }

  if (sm.priceHistory && sm.priceHistory.length > 0 && sm.sharePriceThb != null) {
    sm.priceHistory = [...sm.priceHistory.slice(0, -1), sm.sharePriceThb];
  }
  syncCautionWarning(state, true);
  postLedger(state, {
    type: side === 'buy' ? 'mai_owner_buy' : 'mai_owner_sell',
    shares: quote.shares,
    pctOfTotal: pct,
    sharePriceThb: quote.sharePriceThb,
    grossThb: quote.grossThb,
    feeThb: quote.feeThb,
    ownerShareAfterPct: quote.ownerShareAfterPct,
  });

  return { state, result: quote };
}

// --- Public Offering (PO) ---

/** Days remaining before the company may issue another Public Offering (max 1 per 365 days). */
export function poCooldownDaysLeft(state: GameState): number {
  const sm = state.company?.stockMarket;
  if (sm?.status !== 'listed') return 0;
  const anchor = sm.lastPoDay ?? sm.listedDay;
  if (anchor == null) return 0;
  return Math.max(0, anchor + MAI_PO_RULES.cooldownDays - state.day);
}

/** Preview a Public Offering (PO) issuing `issuePctOfExisting` (0.01–100.00% of current total shares) at -10% discount. */
export function previewPublicOffering(state: GameState, issuePctOfExisting: number): PublicOfferingQuote {
  const co = state.company;
  const sm = co?.stockMarket;
  const total = co ? totalSharesOf(co) : 0;
  const curPrice = sm?.sharePriceThb ?? sm?.ipoPriceThb ?? 0;
  const pct = round2(Math.max(0, issuePctOfExisting));
  if (!co || sm?.status !== 'listed' || total <= 0 || curPrice <= 0 || pct <= 0) {
    return {
      newShares: 0,
      offerPriceThb: 0,
      grossProceedsThb: 0,
      feeThb: 0,
      netProceedsThb: 0,
      ownerShareAfterPct: co ? round2(ownerShare(co) * 100) : 0,
      publicShareAfterPct: co ? round2(publicShareRatio(co) * 100) : 0,
      totalSharesAfter: total,
    };
  }
  const newShares = Math.max(1, Math.round((total * pct) / 100));
  const offerPriceThb = Math.max(0.1, round2(curPrice * (1 - MAI_PO_RULES.discountPct / 100)));
  const grossProceedsThb = roundHalfUp(newShares * offerPriceThb);
  const feeThb = roundHalfUp((grossProceedsThb * MAI_PO_RULES.feeRatePct) / 100);
  const netProceedsThb = Math.max(0, grossProceedsThb - feeThb);
  const totalSharesAfter = total + newShares;
  const ownerShareAfterPct = round2((ownerSharesOf(co) / totalSharesAfter) * 100);
  const publicShareAfterPct = round2(((publicSharesOf(co) + newShares) / totalSharesAfter) * 100);

  return {
    newShares,
    offerPriceThb,
    grossProceedsThb,
    feeThb,
    netProceedsThb,
    ownerShareAfterPct,
    publicShareAfterPct,
    totalSharesAfter,
  };
}

/** Validate a Public Offering (PO) capital raise. */
export function checkPublicOffering(state: GameState, issuePctOfExisting: number): StockMarketRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (sm?.status !== 'listed') return 'not_listed';
  if (hasCautionWarning(state)) return 'caution_active';
  if (poCooldownDaysLeft(state) > 0) return 'po_cooldown';
  const pct = round2(issuePctOfExisting);
  if (!Number.isFinite(issuePctOfExisting) || pct < MAI_PO_RULES.minPct || pct > MAI_PO_RULES.maxPct) {
    return 'invalid_po_pct';
  }
  return null;
}

/** Execute a Public Offering (PO), crediting net cash to company account and pricing in dilution. */
export function issuePublicOffering(input: GameState, issuePctOfExisting: number): Step<PublicOfferingQuote> {
  const refusal = checkPublicOffering(input, issuePctOfExisting);
  if (refusal) throw new StockMarketError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const pct = round2(issuePctOfExisting);
  const oldTotal = totalSharesOf(co);
  const curPrice = sm.sharePriceThb ?? sm.ipoPriceThb ?? 1;
  const quote = previewPublicOffering(state, pct);

  co.capitalThb += quote.newShares * co.shareParThb;
  setHolderShares(co, PUBLIC_HOLDER_ID, publicSharesOf(co) + quote.newShares);
  state.cashThb += quote.netProceedsThb;
  state.dayStartCashThb = state.cashThb;
  sm.lastPoDay = state.day;

  // Diluted blended market price, bounded by daily +-15% floor/ceiling.
  const blended = (oldTotal * curPrice + quote.newShares * quote.offerPriceThb) / quote.totalSharesAfter;
  const refPrev = sm.prevSharePriceThb ?? curPrice;
  sm.sharePriceThb = clampDailyPrice(refPrev, blended);
  sm.lastPriceDriver = 'po_dilution';
  if (sm.priceHistory && sm.priceHistory.length > 0) {
    sm.priceHistory = [...sm.priceHistory.slice(0, -1), sm.sharePriceThb];
  }

  syncCautionWarning(state, true);
  postLedger(state, {
    type: 'mai_po_issued',
    issuePct: pct,
    newShares: quote.newShares,
    offerPriceThb: quote.offerPriceThb,
    grossProceedsThb: quote.grossProceedsThb,
    feeThb: quote.feeThb,
    netProceedsThb: quote.netProceedsThb,
    ownerShareAfterPct: quote.ownerShareAfterPct,
  });

  return { state, result: quote };
}

// --- Corporate Bonds ---

/** Total outstanding corporate bond principal + overdue amounts (THB). */
export function totalOutstandingBondsThb(company: Company): number {
  return (company.stockMarket?.bonds ?? []).reduce((s, b) => s + b.principalThb + b.overdueThb, 0);
}

/** Maximum total corporate bonds permitted (50% of company net assets). */
export function maxTotalBondsThb(state: GameState): number {
  if (!state.company) return 0;
  return Math.max(0, roundHalfUp(companyNetAssetsThb(state) * MAI_BOND_RULES.maxNetAssetsRatio));
}

/** Remaining corporate bond issuance capacity (THB). */
export function remainingBondCapacityThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  return Math.max(0, maxTotalBondsThb(state) - totalOutstandingBondsThb(co));
}

/** Convert a DragSlider percentage (0.01–100.00%) of remaining bond capacity into integer THB. */
export function bondAmountForCapacityPct(state: GameState, pctOfCapacity: number): number {
  const cap = remainingBondCapacityThb(state);
  if (cap <= 0) return 0;
  const pct = Math.max(0, Math.min(100, round2(pctOfCapacity)));
  return Math.min(cap, roundHalfUp((cap * pct) / 100));
}

/** Quarterly coupon payment for a bond principal & annual interest rate. */
export function bondQuarterlyCouponThb(principalThb: number, annualRatePct: number): number {
  return roundHalfUp((principalThb * annualRatePct) / 100 / 4);
}

/** Preview a new corporate bond series before issuing. */
export function previewCorporateBond(
  state: GameState,
  termId: CorporateBondTermId,
  amountThb: number,
): CorporateBondQuote {
  const def = corporateBondTermOf(termId);
  const principalThb = Math.max(0, Math.round(amountThb));
  return {
    termId: def.id,
    years: def.years,
    days: def.days,
    annualRatePct: def.ratePct,
    principalThb,
    quarterlyCouponThb: bondQuarterlyCouponThb(principalThb, def.ratePct),
    maturityDay: state.day + def.days,
  };
}

/** Validate issuing a new corporate bond series. */
export function checkIssueCorporateBond(
  state: GameState,
  termId: CorporateBondTermId,
  amountThb: number,
): StockMarketRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (sm?.status !== 'listed') return 'not_listed';
  if (hasCautionWarning(state)) return 'caution_active';
  if (co.overdueDays > 0 || co.salaryDueThb > 0) return 'debt_unclean';
  if ((sm.bonds?.length ?? 0) >= MAI_BOND_RULES.maxActiveBonds) return 'max_bonds_reached';
  const def = MAI_BOND_RULES.terms.find((t) => t.id === termId);
  if (!def) return 'bond_below_min';
  const amt = Math.round(amountThb);
  if (!Number.isFinite(amountThb) || amt < MAI_BOND_RULES.minIssueThb) return 'bond_below_min';
  if (amt > remainingBondCapacityThb(state)) return 'bond_over_cap';
  return null;
}

/** Issue a new corporate bond series and credit principal to `state.cashThb`. */
export function issueCorporateBond(
  input: GameState,
  termId: CorporateBondTermId,
  amountThb: number,
): Step<CorporateBond> {
  const refusal = checkIssueCorporateBond(input, termId, amountThb);
  if (refusal) throw new StockMarketError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const def = corporateBondTermOf(termId);
  const principalThb = Math.round(amountThb);
  const bond: CorporateBond = {
    bondId: takeId(state, 'bond'),
    termId: def.id,
    principalThb,
    annualRatePct: def.ratePct,
    issuedDay: state.day,
    maturityDay: state.day + def.days,
    nextCouponDay: state.day + MAI_BOND_RULES.couponIntervalDays,
    overdueThb: 0,
  };
  sm.bonds = [...(sm.bonds ?? []), bond];
  state.cashThb += principalThb;
  state.dayStartCashThb = state.cashThb;
  postLedger(state, {
    type: 'mai_bond_issued',
    bondId: bond.bondId,
    termId: bond.termId,
    principalThb,
    annualRatePct: bond.annualRatePct,
    maturityDay: bond.maturityDay,
  });

  return { state, result: bond };
}

/** Preview early redemption cost (principal + any overdue + 1.0% early call fee). */
export function previewBondRedemption(bond: CorporateBond): BondRedemptionQuote {
  const earlyFeeThb = roundHalfUp((bond.principalThb * MAI_BOND_RULES.earlyRedeemFeePct) / 100);
  const totalPayThb = bond.principalThb + bond.overdueThb + earlyFeeThb;
  return {
    principalThb: bond.principalThb,
    overdueThb: bond.overdueThb,
    earlyFeeThb,
    totalPayThb,
  };
}

/** Validate early redemption of an active corporate bond series. */
export function checkRedeemCorporateBond(state: GameState, bondId: string): StockMarketRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (state.today != null) return 'selling';
  if (sm?.status !== 'listed') return 'not_listed';
  const bond = (sm.bonds ?? []).find((b) => b.bondId === bondId);
  if (!bond) return 'bond_not_found';
  const quote = previewBondRedemption(bond);
  if (state.cashThb < quote.totalPayThb) return 'company_cash_short';
  return null;
}

/** Redeem an active corporate bond early (1.0% call fee) and re-evaluate Caution (`C`) status. */
export function redeemCorporateBondEarly(input: GameState, bondId: string): Step<BondRedemptionQuote> {
  const refusal = checkRedeemCorporateBond(input, bondId);
  if (refusal) throw new StockMarketError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const bond = (sm.bonds ?? []).find((b) => b.bondId === bondId)!;
  const quote = previewBondRedemption(bond);

  state.cashThb -= quote.totalPayThb;
  state.dayStartCashThb = state.cashThb;
  const remaining = (sm.bonds ?? []).filter((b) => b.bondId !== bondId);
  sm.bonds = remaining.length > 0 ? remaining : undefined;

  syncCautionWarning(state, true);
  postLedger(state, {
    type: 'mai_bond_redeemed',
    bondId,
    principalThb: quote.principalThb,
    overdueThb: quote.overdueThb,
    earlyFeeThb: quote.earlyFeeThb,
    totalPayThb: quote.totalPayThb,
  });

  return { state, result: quote };
}

function hasActiveMacroEvent(state: GameState, kind: 'crash' | 'boom'): boolean {
  const list = state.events?.list ?? [];
  for (const e of list) {
    if (e.startDay > state.day || e.endDay < state.day) continue;
    if (kind === 'crash' && (e.id === 'economy_downturn' || e.id === 'inflation_spike' || e.id === 'recession')) return true;
    if (kind === 'boom' && (e.id === 'economy_boom' || e.id === 'tourism_boom' || e.id === 'festival_week')) return true;
  }
  return false;
}

/**
 * Daily stock market step executed during `finishDay` after company closing & morning events (mutates state in place):
 * - During `roadshow`: cancels filing on debt/salary/labor compliance breach, or executes First Trading Day on `roadshowEndDay`.
 * - While `listed`: services corporate bonds (coupon / maturity / default), runs quarterly SEC accounting audit,
 *   syncs Caution (`C`) warning and Hostile Takeover triggers, and updates daily share price (+-15%, 90d cap).
 */
export function tickStockMarketDaily(
  state: GameState,
  opts: { companyNetProfitThb: number; dividendPaidTodayThb: number },
): StockMarketDailyResult {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || !sm) return { event: null };

  if (sm.status === 'roadshow') {
    const debtBad = co.overdueDays > 0 || co.salaryDueThb > 0;
    const laborBad = co.lastLaborClaimDay != null && state.day - co.lastLaborClaimDay < MAI_REQUIREMENTS.laborCleanDays;
    if (debtBad || laborBad) {
      sm.status = 'pre_ipo';
      sm.roadshowStartDay = undefined;
      sm.roadshowEndDay = undefined;
      sm.lastRoadshowCancelledDay = state.day;
      sm.lastRoadshowCancelReason = co.overdueDays > 0 ? 'overdue' : co.salaryDueThb > 0 ? 'salary_due' : 'labor';
      postLedger(state, { type: 'mai_roadshow_cancelled', ticker: sm.ticker, debtBad, laborBad });
      pushStockNews(state, 'mai_roadshow_cancelled');
      return { event: 'roadshow_cancelled' };
    }
    if (sm.roadshowEndDay != null && state.day >= sm.roadshowEndDay) {
      const floatPct = round2(sm.ipoFloatPct ?? MAI_IPO_RULES.floatPctMin);
      const currentShares = totalSharesOf(co);
      const ipoPriceThb = sm.ipoPriceThb ?? Math.max(1, round2(fairMarketValuationThb(state) / Math.max(1, currentShares)));
      const newShares = newSharesForPct(currentShares, floatPct);
      const grossProceedsThb = roundHalfUp(newShares * ipoPriceThb);
      const feeThb = MAI_IPO_RULES.fixedFeeThb + roundHalfUp((grossProceedsThb * MAI_IPO_RULES.feeRatePct) / 100);
      const netProceedsThb = Math.max(0, grossProceedsThb - feeThb);

      // Issue public shares, add par value to capitalThb, credit net IPO cash to company account.
      co.capitalThb += newShares * co.shareParThb;
      co.shareholders = [...co.shareholders, { holderId: PUBLIC_HOLDER_ID, shares: newShares }];
      state.cashThb += netProceedsThb;
      state.dayStartCashThb = state.cashThb;

      // Seeded First-Day trading demand (-4% to +15%, tilted up by profit streak & board trust).
      const rng = createRng(mixSeed(state.gameSeed, state.day, IPO_DEBUT_SEED));
      const baseDemandPct = rng.next() * 14 - 4;
      const streakBoost = Math.min(3, Math.floor((co.profitMonthsStreak ?? 0) / 2));
      const trustBoost = shareWeightedAvgTrust(co) >= 70 ? 2 : 0;
      const debutPct = Math.max(-MAI_PRICING_RULES.dailyLimitPct, Math.min(MAI_PRICING_RULES.dailyLimitPct, baseDemandPct + streakBoost + trustBoost));
      const debutPrice = Math.max(0.1, round2(ipoPriceThb * (1 + debutPct / 100)));

      sm.status = 'listed';
      sm.listedDay = state.day;
      sm.ipoPriceThb = ipoPriceThb;
      sm.ipoNetProceedsThb = netProceedsThb;
      sm.prevSharePriceThb = ipoPriceThb;
      sm.sharePriceThb = debutPrice;
      sm.priceHistory = [ipoPriceThb, debutPrice];
      sm.lastPriceDriver = 'ipo_debut';

      postLedger(state, {
        type: 'mai_ipo_listed',
        ticker: sm.ticker,
        floatPct,
        newShares,
        ipoPriceThb,
        debutPriceThb: debutPrice,
        grossProceedsThb,
        feeThb,
        netProceedsThb,
        ownerSharePct: round2(ownerShare(co) * 100),
      });
      pushStockNews(state, 'mai_ipo_listed');
      return { event: 'listed', sharePriceThb: debutPrice, netProceedsThb };
    }
    return { event: null };
  }

  if (sm.status === 'listed') {
    let bondDefaulted = false;
    let secFined = false;

    // 1. Service active corporate bonds (overdue settlement, quarterly coupon, maturity).
    if (sm.bonds && sm.bonds.length > 0) {
      const surviving: CorporateBond[] = [];
      for (const b of sm.bonds) {
        // Attempt to clear any existing overdue balance first when cash is available.
        if (b.overdueThb > 0 && state.cashThb > 0) {
          const payOld = Math.min(state.cashThb, b.overdueThb);
          state.cashThb -= payOld;
          b.overdueThb -= payOld;
          postLedger(state, { type: 'mai_bond_overdue_paid', bondId: b.bondId, paidThb: payOld, remainingOverdueThb: b.overdueThb });
        }

        const matured = state.day >= b.maturityDay;
        const couponDue = state.day >= b.nextCouponDay;
        if (couponDue || matured) {
          const couponThb = couponDue ? bondQuarterlyCouponThb(b.principalThb, b.annualRatePct) : 0;
          const principalDue = matured ? b.principalThb : 0;
          const totalDue = couponThb + principalDue;

          if (state.cashThb >= totalDue) {
            state.cashThb -= totalDue;
            postLedger(state, {
              type: matured ? 'mai_bond_matured' : 'mai_bond_coupon_paid',
              bondId: b.bondId,
              couponThb,
              principalThb: principalDue,
            });
            if (matured && b.overdueThb === 0) {
              continue; // Bond fully repaid and retired.
            }
            if (matured) {
              b.principalThb = 0;
              b.nextCouponDay = Number.MAX_SAFE_INTEGER;
            } else {
              b.nextCouponDay += MAI_BOND_RULES.couponIntervalDays;
            }
            surviving.push(b);
          } else {
            // Bond Default! Pay whatever cash is available and leave remainder in overdueThb.
            const paid = Math.max(0, state.cashThb);
            state.cashThb -= paid;
            const shortfall = totalDue - paid;
            b.overdueThb += shortfall;
            if (matured) {
              b.principalThb = 0;
              b.nextCouponDay = Number.MAX_SAFE_INTEGER;
            } else {
              b.nextCouponDay += MAI_BOND_RULES.couponIntervalDays;
            }
            bondDefaulted = true;
            sm.lastBondDefaultDay = state.day;
            postLedger(state, {
              type: 'mai_bond_default',
              bondId: b.bondId,
              dueThb: totalDue,
              paidThb: paid,
              shortfallThb: shortfall,
            });
            surviving.push(b);
          }
        } else if (b.principalThb > 0 || b.overdueThb > 0) {
          surviving.push(b);
        }
      }
      sm.bonds = surviving.length > 0 ? surviving : undefined;
      state.dayStartCashThb = state.cashThb;

      if (bondDefaulted) {
        adjustInvestorTrust(co, () => MAI_BOND_RULES.defaultTrustDelta);
        pushStockNews(state, 'mai_bond_default');
      }
    }

    // 2. Quarterly SEC accounting coverage audit (Jan 1 / Apr 1 / Jul 1 / Oct 1).
    if (isBoardMeetingDay(state.day) && sm.lastSecFineDay !== state.day) {
      const branches = allBranches(state).length;
      const covered = accountingCapacity(state, 'accounting');
      if (covered < branches) {
        const fine = MAI_GOVERNANCE_RULES.secLateFilingFineThb;
        const paid = Math.min(Math.max(0, state.cashThb), fine);
        state.cashThb -= paid;
        state.dayStartCashThb = state.cashThb;
        if (paid < fine) co.lateFeeDueThb += fine - paid;
        sm.lastSecFineDay = state.day;
        secFined = true;
        postLedger(state, { type: 'mai_sec_fine', fineThb: fine, paidThb: paid, coveredBranches: covered, totalBranches: branches });
        pushStockNews(state, 'mai_sec_fine');
      }
    }

    // 3. Synchronize Caution (C) warning status.
    const caution = syncCautionWarning(state, true);

    // 4. Quarterly Hostile Takeover check for listed public companies (even with 0 private investors).
    if (isBoardMeetingDay(state.day) && !co.takeoverNotice && ownerShare(co) < 0.5) {
      const reasons: TakeoverNotice['reasons'] = [];
      if (caution.length > 0) reasons.push('c_warning');
      if ((co.investors?.length ?? 0) > 0 && shareWeightedAvgTrust(co) < INVESTOR_RULES.takeoverTrustThreshold) {
        reasons.push('low_trust');
      }
      if (co.overdueDays >= INVESTOR_RULES.takeoverOverdueDaysThreshold) reasons.push('overdue');
      if ((co.lossQuartersStreak ?? 0) >= INVESTOR_RULES.takeoverLossQuartersThreshold) reasons.push('loss_streak');
      if (reasons.length > 0) {
        co.takeoverNotice = {
          issuedDay: state.day,
          deadlineDay: state.day + INVESTOR_RULES.takeoverDays,
          reasons,
        };
        postLedger(state, {
          type: 'takeover_notice',
          issuedDay: co.takeoverNotice.issuedDay,
          deadlineDay: co.takeoverNotice.deadlineDay,
          reasons,
          source: 'public_market',
        });
      }
    }

    // 5. Daily share price update (+-15% Ceiling/Floor, 90-day capped history).
    const cur = sm.sharePriceThb ?? sm.ipoPriceThb ?? fairSharePriceThb(state);
    let nextPrice: number;
    let driver: StockPriceDriver = 'steady';

    if (bondDefaulted) {
      // Bond default slams share price directly to the -15% daily floor.
      nextPrice = Math.max(0.1, round2(cur * (1 + MAI_BOND_RULES.defaultPriceDropPct / 100)));
      driver = 'bond_default';
    } else {
      const fair = fairSharePriceThb(state);
      const pullPct = cur > 0 ? ((fair - cur) / cur) * MAI_PRICING_RULES.meanReversionRate * 100 : 0;

      let shockPct = 0;
      const setDriver = (d: StockPriceDriver, delta: number) => {
        shockPct += delta;
        if (driver === 'steady') driver = d;
      };

      if (secFined) setDriver('sec_fine', MAI_GOVERNANCE_RULES.secFinePriceImpactPct);
      if (caution.length > 0) setDriver('c_warning', -1.5);
      if (co.lastLaborClaimDay === state.day) setDriver('labor_claim', -6);
      if (co.overdueDays > 0 || co.salaryDueThb > 0) setDriver('overdue_debt', -5);
      if (hasActiveMacroEvent(state, 'crash')) setDriver('market_crash', -3);
      else if (hasActiveMacroEvent(state, 'boom')) setDriver('market_boom', 2);
      if (opts.dividendPaidTodayThb > 0) setDriver('dividend_paid', 3);

      const avgProfit =
        co.profitHistory.length > 0
          ? co.profitHistory.reduce((s, v) => s + v, 0) / co.profitHistory.length
          : 0;
      if (opts.companyNetProfitThb < 0) setDriver('profit_loss', -1.5);
      else if (avgProfit > 0 && opts.companyNetProfitThb >= avgProfit * 1.2) setDriver('profit_strong', 1.2);

      const rng = createRng(mixSeed(state.gameSeed, state.day, STOCK_DAILY_SEED));
      const noisePct = (rng.next() * 2 - 1) * MAI_PRICING_RULES.dailyNoisePct;

      const totalPct = Math.max(
        -MAI_PRICING_RULES.dailyLimitPct,
        Math.min(MAI_PRICING_RULES.dailyLimitPct, pullPct + shockPct + noisePct),
      );
      nextPrice = Math.max(0.1, round2(cur * (1 + totalPct / 100)));
    }

    sm.prevSharePriceThb = cur;
    sm.sharePriceThb = nextPrice;
    const hist = [...(sm.priceHistory ?? [cur]), nextPrice];
    const keep = MAI_PRICING_RULES.historyKeepDays;
    sm.priceHistory = hist.length > keep ? hist.slice(hist.length - keep) : hist;
    sm.lastPriceDriver = driver;
    return { event: 'priced', sharePriceThb: nextPrice, bondDefaulted, secFined };
  }

  return { event: null };
}
