// Holding company (AUM2-CHG-219): the company restructures into a holding with each brand as a subsidiary. It needs the
// SET main board and two brands, takes 30 days and a board vote at a quarterly meeting, then gives a cheaper purchasing
// price and costs a monthly management fee.
import { HOLDING_RULES } from '../config';
import type { GameState, HoldingDaySummary, HoldingState } from '../state';
import { allBranches, dayStarted } from './branches';
import { holdingBrandCount, holdingOf, holdingPurchasingDiscountPct, isHoldingActive } from './holdingEffects';
import { effectiveValuationThb, isBoardMeetingDay } from './investors';
import { subBrandsOf } from './ma';
import { branchBrandKey, normalizeBrandKey } from './reputation';
import { boardVoteWaitDaysLeft, isSetListed, recordCorporateBoardVote, rollCorporateBoardVote } from './setAndExit';
import { cloneState, postLedger, type Step } from './step';

export type HoldingBlock = 'no_company' | 'day_running' | 'not_set' | 'brands' | 'already' | 'cash' | 'board_wait';

export class HoldingError extends Error {
  constructor(public readonly reason: HoldingBlock) {
    super(`Holding company action refused: ${reason}`);
  }
}

/** The restructure fee: 2% of the company value, at least 5,000,000 THB. */
export function holdingFeeQuoteThb(state: GameState): number {
  const co = state.company;
  const value = co ? effectiveValuationThb(co) : 0;
  const r = HOLDING_RULES.restructure;
  return Math.max(r.minFeeThb, Math.round((value * r.feePctOfCompanyValue) / 100));
}

/** The monthly management fee: a base amount plus an amount per brand. */
export function holdingMonthlyFeeThb(state: GameState): number {
  return HOLDING_RULES.monthly.baseFeeThb + HOLDING_RULES.monthly.perBrandFeeThb * holdingBrandCount(state);
}

/** What stops the player from applying now (empty when the player can). */
export function holdingApplyBlocks(state: GameState): HoldingBlock[] {
  if (!state.company) return ['no_company'];
  const out: HoldingBlock[] = [];
  if (dayStarted(state)) out.push('day_running');
  const h = holdingOf(state);
  if (h && h.status !== 'rejected') out.push('already');
  if (!isSetListed(state)) out.push('not_set');
  if (holdingBrandCount(state) < HOLDING_RULES.unlock.minBrands) out.push('brands');
  if (state.cashThb < holdingFeeQuoteThb(state)) out.push('cash');
  if (boardVoteWaitDaysLeft(state, 'holding_restructure') > 0) out.push('board_wait');
  return out;
}

/** Pay the restructure fee and start the 30-day restructure. */
export function applyHolding(input: GameState): Step<HoldingState> {
  const blocks = holdingApplyBlocks(input);
  if (blocks.length > 0) throw new HoldingError(blocks[0]);
  const state = cloneState(input);
  const fee = holdingFeeQuoteThb(state);
  const record: HoldingState = {
    status: 'restructuring',
    appliedDay: state.day,
    feeThb: fee,
    readyDay: state.day + HOLDING_RULES.restructure.days,
  };
  state.company!.holding = record;
  state.cashThb -= fee;
  postLedger(state, { type: 'holding_fee', amountThb: fee });
  return { state, result: record };
}

export interface HoldingClosing {
  /** The monthly fee charged today; it is part of the day's operating cost. */
  monthlyFeeThb: number;
  summary: HoldingDaySummary | null;
}

/** Daily step at closing: restructure progress, the board vote at a quarterly meeting, and the monthly fee at month end. */
export function stepHoldingDay(state: GameState, monthEnd: boolean): HoldingClosing {
  const co = state.company;
  const h = co?.holding;
  if (!co || !h) return { monthlyFeeThb: 0, summary: null };
  let summary: HoldingDaySummary | null = null;
  const note = (patch: Partial<HoldingDaySummary>) => {
    summary = { feeThb: 0, ...(summary ?? {}), ...patch };
  };

  if (h.status === 'restructuring' && state.day >= h.readyDay) {
    h.status = 'awaiting_vote';
    note({ event: 'ready' });
  }
  if (h.status === 'awaiting_vote' && isBoardMeetingDay(state.day)) {
    const conditionsOk = isSetListed(state) && holdingBrandCount(state) >= HOLDING_RULES.unlock.minBrands;
    const vote = conditionsOk ? rollCorporateBoardVote(state, 'holding_restructure') : null;
    if (vote) recordCorporateBoardVote(co, 'holding_restructure', state.day, vote);
    const counts = vote ? { yesCount: vote.yesCount, memberCount: vote.memberCount } : {};
    if (vote?.passed) {
      h.status = 'active';
      h.establishedDay = state.day;
      Object.assign(h, counts);
      note({ event: 'established', ...counts });
    } else {
      h.status = 'rejected';
      h.rejectedDay = state.day;
      h.rejectedReason = vote ? 'board' : 'conditions';
      Object.assign(h, counts);
      state.cashThb += h.feeThb;
      postLedger(state, { type: 'holding_refund', amountThb: h.feeThb });
      note({ event: 'rejected', rejectedReason: h.rejectedReason, refundThb: h.feeThb, ...counts });
    }
  }

  let monthlyFeeThb = 0;
  if (h.status === 'active' && monthEnd) {
    monthlyFeeThb = holdingMonthlyFeeThb(state);
    const paid = Math.min(Math.max(0, state.cashThb), monthlyFeeThb);
    state.cashThb -= paid;
    state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (monthlyFeeThb - paid);
    note({ feeThb: monthlyFeeThb });
  }
  return { monthlyFeeThb, summary };
}

export interface HoldingSubsidiaryRow {
  brandKey: string;
  nameTh: string;
  origin: 'owned' | 'acquired';
  ownBranches: number;
  managedBranches: number;
  franchiseBranches: number;
  /** Yesterday's sales and profit of the brand's own and managed branches (franchise royalties are company income). */
  revenueThb: number;
  profitThb: number;
}

/** One row per brand ("subsidiary") for the holding screen. */
export function holdingSubsidiaries(state: GameState): HoldingSubsidiaryRow[] {
  const co = state.company;
  if (!co) return [];
  const brandOf = new Map<string, string>();
  const ownCount = new Map<string, number>();
  for (const b of allBranches(state)) {
    const key = branchBrandKey(b);
    brandOf.set(b.branchId, key);
    ownCount.set(key, (ownCount.get(key) ?? 0) + 1);
  }
  const money = new Map<string, [number, number]>();
  const last = state.lastReport;
  const rows = last?.branches;
  if (rows && rows.length > 0) {
    for (const r of rows) {
      const key = brandOf.get(r.branchId);
      if (!key) continue;
      const cur = money.get(key) ?? [0, 0];
      money.set(key, [cur[0] + r.revenueThb, cur[1] + r.operatingProfitThb]);
    }
  } else if (last) {
    const key = branchBrandKey(state.branch);
    money.set(key, [last.revenueThb, last.operatingProfitThb]);
  }
  for (const [key, v] of Object.entries(last?.managedUnits?.byBrand ?? {})) {
    const cur = money.get(key) ?? [0, 0];
    money.set(key, [cur[0] + v[0], cur[1] + v[1]]);
  }
  const managed = new Map<string, number>();
  for (const g of co.managedUnits ?? []) managed.set(g.brandKey, (managed.get(g.brandKey) ?? 0) + g.branchCount);
  const franchise = new Map<string, number>();
  for (const g of co.franchise?.groups ?? []) {
    const key = normalizeBrandKey(g.brandKey);
    franchise.set(key, (franchise.get(key) ?? 0) + g.branchCount);
  }
  return subBrandsOf(state).map((sb) => ({
    brandKey: sb.brandKey,
    nameTh: sb.nameTh,
    origin: sb.origin,
    ownBranches: ownCount.get(sb.brandKey) ?? 0,
    managedBranches: managed.get(sb.brandKey) ?? 0,
    franchiseBranches: franchise.get(normalizeBrandKey(sb.brandKey)) ?? 0,
    revenueThb: money.get(sb.brandKey)?.[0] ?? 0,
    profitThb: money.get(sb.brandKey)?.[1] ?? 0,
  }));
}

export { holdingBrandCount, holdingOf, holdingPurchasingDiscountPct, isHoldingActive };
