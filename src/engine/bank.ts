// Finance screen: credit score, bank credit (สินเชื่อ), emergency money (เงินฉุกเฉิน) and selling equipment
// (AUM2-CHG-095; numbers approved by Aum 2026-11-30, file 03 "สถานะผิดนัดและเครดิต").
// AUM2-CHG-118 (Aum 2026-12-01): bank credit spends credit points (1 per 10,000) and repaying principal returns them.
import { resalePriceThb } from './balanceCaps';
import { accountingLoanRateDiscountPct, hasInvestorArchetype } from './hqDept';
import { publicLoanRateDiscountPct } from './stockMarket';
import { interestAdjustPct } from './events';
import {
  CREDIT_BASE_RATE_PCT,
  CREDIT_LIMIT_PER_POINT_THB,
  CREDIT_LIMIT_SHARE,
  CREDIT_MIN_THB,
  CREDIT_PAID_STREAK_DAYS,
  CREDIT_PENALTY_SERIOUS_FROM_DAY,
  CREDIT_REPEAT_WAIT_DAYS,
  CREDIT_RATE_PCT_PER_MISSING_POINT,
  CREDIT_SCORE_MAX,
  CREDIT_SCORE_START,
  CREDIT_STEP_THB,
  CREDIT_TERM_DAYS,
  DAYS_PER_YEAR,
  debtStatusOf,
  EMERGENCY_AMOUNTS_THB,
  EMERGENCY_ANNUAL_RATE_PCT,
  EMERGENCY_TERM_DAYS,
  getEquipment,
  RESTRUCTURE_CREDIT_BAN_DAYS,
  type DebtStatus,
} from '../config';
import type { BankCredit, EquipmentInstance, GameState } from '../state';
import { roundHalfUp } from './math';
import { cloneState, postLedger, takeId, type Step } from './step';
import { centralBagUsedSlots } from './installation';
import { moveStationDuty } from './staff';
import { fitStorageAfterRemoval } from './storage';

export function creditScoreOf(state: GameState): number {
  return state.creditScore ?? CREDIT_SCORE_START;
}

/**
 * Debt status of what the career's loans run on: the guarantee debt and bank credit before a company exists; the
 * company's bank credit after (AUM2-CHG-144: the guarantee debt is then the owner's, see ownerDebtStatus).
 */
export function debtStatusNow(state: GameState): DebtStatus {
  return debtStatusOf(overdueDaysNow(state));
}

/** Closings in a row with a loan payment missed: the company's once it exists, the career's before. */
export function overdueDaysNow(state: GameState): number {
  return state.company ? state.company.overdueDays : (state.loan?.overdueDays ?? 0);
}

/** AUM2-CHG-144: status of the owner's guarantee debt once a company exists (before, it is debtStatusNow). */
export function ownerDebtStatus(state: GameState): DebtStatus {
  return debtStatusOf(state.loan?.overdueDays ?? 0);
}

/** Career day of the last restructuring: the company's once it exists. */
export function lastRestructureDayOf(state: GameState): number | undefined {
  return state.company ? state.company.lastRestructureDay : state.loan?.lastRestructureDay;
}

/** Days until bank credit can be taken again after a restructuring (0 = allowed; AUM2-CHG-098). */
export function creditBanDaysLeft(state: GameState): number {
  const last = lastRestructureDayOf(state);
  return last == null ? 0 : Math.max(0, last + RESTRUCTURE_CREDIT_BAN_DAYS - state.day);
}

/** Days until the next bank credit after the last one (0 = allowed; AUM2-CHG-118). */
export function creditWaitDaysLeft(state: GameState): number {
  const last = state.lastCreditDay;
  return last == null ? 0 : Math.max(0, last + CREDIT_REPEAT_WAIT_DAYS - state.day);
}

/** Credit points a loan of this size spends (AUM2-CHG-118): 1 per 10,000. */
export function creditPointsFor(amountThb: number): number {
  return Math.ceil(amountThb / CREDIT_LIMIT_PER_POINT_THB);
}

export function bankCreditsOf(state: GameState): BankCredit[] {
  return state.bankCredits ?? [];
}

/** What is still owed on bank credit or emergency money. */
export function bankBalanceThb(state: GameState, kind: BankCredit['kind']): number {
  return bankCreditsOf(state)
    .filter((c) => c.kind === kind)
    .reduce((s, c) => s + c.balanceThb, 0);
}

/** Yearly rate of new bank credit: 15% + 0.1% for every point below 100 (one decimal), plus the bank's interest changes. */
export function creditRatePct(score: number, adjustPct = 0): number {
  return Math.round((CREDIT_BASE_RATE_PCT + CREDIT_RATE_PCT_PER_MISSING_POINT * (CREDIT_SCORE_MAX - score) + adjustPct) * 10) / 10;
}

/** Yearly rate of new bank credit for this state, including bank events, accounting discount, dividend investor perk (-0.5%, AUM2-CHG-184), and public mai company discount (-1.0%, AUM2-CHG-191). */
export function effectiveCreditRatePct(state: GameState): number {
  const dividendDiscount = state.company && hasInvestorArchetype(state, 'dividend') ? 0.5 : 0;
  return Math.max(
    0,
    creditRatePct(
      creditScoreOf(state),
      interestAdjustPct(state) - accountingLoanRateDiscountPct(state) - dividendDiscount - publicLoanRateDiscountPct(state),
    ),
  );
}

/** Yearly rate of new emergency money: 24% plus the bank's interest changes (AUM2-CHG-131). */
export function emergencyRatePct(state: GameState): number {
  return EMERGENCY_ANNUAL_RATE_PCT + interestAdjustPct(state);
}

/** Equal daily payment that repays amount with interest over termDays (rounded up to whole baht). */
export function dailyPaymentThb(amountThb: number, annualRatePct: number, termDays: number): number {
  const r = annualRatePct / 100 / DAYS_PER_YEAR;
  if (r === 0) return Math.ceil(amountThb / termDays);
  return Math.ceil((amountThb * r) / (1 - (1 + r) ** -termDays));
}

/**
 * New bank credit the player can take now, in steps of 10,000: the credit score left × 10,000 by debt status
 * (AUM2-CHG-118: points already spent are out of the score, so what is owed is not subtracted again).
 */
export function creditAvailableThb(state: GameState): number {
  if (creditBanDaysLeft(state) > 0 || creditWaitDaysLeft(state) > 0) return 0;
  const limit = creditScoreOf(state) * CREDIT_LIMIT_PER_POINT_THB * CREDIT_LIMIT_SHARE[debtStatusNow(state)];
  return Math.max(0, Math.floor((limit + capitalCreditRoomThb(state)) / CREDIT_STEP_THB) * CREDIT_STEP_THB);
}

/**
 * AUM2-CHG-144 (design 3.5): a company's registered capital adds to the bank credit limit. The part of it still free
 * is the capital less the principal of bank credit that no credit point backs.
 */
export function capitalCreditRoomThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const unbacked = bankCreditsOf(state)
    .filter((c) => c.kind === 'credit')
    .reduce((s, c) => s + Math.max(0, (c.principalLeftThb ?? c.balanceThb) - (c.creditPointsHeld ?? 0) * CREDIT_LIMIT_PER_POINT_THB), 0);
  return Math.max(0, co.capitalThb - unbacked);
}

export type BankRefusal = 'bad_debt' | 'over_limit' | 'invalid_amount' | 'in_use' | 'restructure_ban' | 'wait';

export class BankError extends Error {
  constructor(public readonly code: BankRefusal) {
    super(`Bank refused: ${code}`);
  }
}

export function checkTakeCredit(state: GameState, amountThb: number): BankRefusal | null {
  if (debtStatusNow(state) === 'bad_debt') return 'bad_debt';
  if (creditBanDaysLeft(state) > 0) return 'restructure_ban';
  if (creditWaitDaysLeft(state) > 0) return 'wait';
  if (!Number.isInteger(amountThb) || amountThb < CREDIT_MIN_THB || amountThb % CREDIT_STEP_THB !== 0) return 'invalid_amount';
  if (amountThb > creditAvailableThb(state)) return 'over_limit';
  return null;
}

function addCredit(state: GameState, kind: BankCredit['kind'], amountThb: number, ratePct: number, termDays: number): BankCredit {
  const credit: BankCredit = {
    id: takeId(state, kind === 'credit' ? 'cr' : kind === 'emergency' ? 'em' : 'rs'),
    kind,
    amountThb,
    balanceThb: amountThb,
    annualRatePct: ratePct,
    dailyPaymentThb: dailyPaymentThb(amountThb, ratePct, termDays),
    startDay: state.day,
    termDays,
    pastDueThb: 0,
  };
  state.bankCredits = [...bankCreditsOf(state), credit];
  state.cashThb += amountThb;
  state.borrowedTodayThb = (state.borrowedTodayThb ?? 0) + amountThb;
  postLedger(state, { type: kind === 'credit' ? 'bank_credit' : 'emergency_money', cashInThb: amountThb, annualRatePct: ratePct, termDays });
  return credit;
}

/** AUM2-CHG-144: the company's restructured debt, a new loan that brings in no cash (the missed payments move into it). */
export function addRestructuredDebt(state: GameState, amountThb: number, ratePct: number, termDays: number): BankCredit {
  const credit: BankCredit = {
    id: takeId(state, 'rs'),
    kind: 'restructure',
    amountThb,
    balanceThb: amountThb,
    annualRatePct: ratePct,
    dailyPaymentThb: dailyPaymentThb(amountThb, ratePct, termDays),
    startDay: state.day,
    termDays,
    pastDueThb: 0,
  };
  state.bankCredits = [...bankCreditsOf(state), credit];
  return credit;
}

/**
 * Take bank credit at the rate of the score before borrowing; it spends 1 credit point per 10,000 and is repaid daily
 * at closing over 1 year (AUM2-CHG-118).
 */
export function takeCredit(input: GameState, amountThb: number): Step<BankCredit> {
  const refusal = checkTakeCredit(input, amountThb);
  if (refusal) throw new BankError(refusal);
  const state = cloneState(input);
  const score = creditScoreOf(state);
  // The score's points back the credit first; with a company the rest is backed by its capital (AUM2-CHG-144).
  const points = Math.min(creditPointsFor(amountThb), score);
  const credit = addCredit(state, 'credit', amountThb, effectiveCreditRatePct(state), CREDIT_TERM_DAYS);
  credit.principalLeftThb = amountThb;
  credit.creditPointsHeld = points;
  state.creditScore = Math.max(0, score - points);
  state.lastCreditDay = state.day;
  return { state, result: credit };
}

/**
 * After a bank credit balance goes down, the principal left is the lower of the old principal and the new balance
 * (payments cover interest first). With returnPoints the points no longer held go back to the score (capped at 100);
 * without (a restructuring moves the debt, it does not repay it) they are dropped. Changes state and c in place.
 */
export function releaseCreditPoints(state: GameState, c: BankCredit, returnPoints: boolean): number {
  if (c.kind !== 'credit' || c.principalLeftThb == null || c.creditPointsHeld == null) return 0;
  c.principalLeftThb = Math.max(0, Math.min(c.principalLeftThb, c.balanceThb));
  const held = Math.min(c.creditPointsHeld, creditPointsFor(c.principalLeftThb));
  const back = c.creditPointsHeld - held;
  c.creditPointsHeld = held;
  if (!returnPoints || back === 0) return 0;
  state.creditScore = Math.min(CREDIT_SCORE_MAX, creditScoreOf(state) + back);
  return back;
}

export function emergencyInUse(state: GameState): BankCredit | null {
  return bankCreditsOf(state).find((c) => c.kind === 'emergency') ?? null;
}

export function checkTakeEmergency(state: GameState, amountThb: number): BankRefusal | null {
  if (debtStatusNow(state) === 'bad_debt') return 'bad_debt';
  if (emergencyInUse(state)) return 'in_use';
  if (!(EMERGENCY_AMOUNTS_THB as readonly number[]).includes(amountThb)) return 'invalid_amount';
  return null;
}

/** Take emergency money: one at a time, 24% a year, repaid daily at closing within 60 days. */
export function takeEmergency(input: GameState, amountThb: number): Step<BankCredit> {
  const refusal = checkTakeEmergency(input, amountThb);
  if (refusal) throw new BankError(refusal);
  const state = cloneState(input);
  const credit = addCredit(state, 'emergency', amountThb, emergencyRatePct(state), EMERGENCY_TERM_DAYS);
  return { state, result: credit };
}

/** Days left to repay (the closing of the last day counts). */
export function creditDaysLeft(state: GameState, credit: BankCredit): number {
  return Math.max(0, credit.startDay + credit.termDays - state.day);
}

/** Equipment the player owns: installed first, then the Central Inventory Bag. */
export function ownedEquipment(state: GameState): EquipmentInstance[] {
  return [...state.branch.installedEquipment.filter((e) => e.installed), ...state.centralBag.equipment];
}

export type SellRefusal = 'shop_open' | 'not_found' | 'bag_full';

export class SellError extends Error {
  constructor(public readonly code: SellRefusal) {
    super(`Sell refused: ${code}`);
  }
}

/** Installed equipment cannot be sold while the shop is open; stored equipment can. */
export function checkSellEquipment(state: GameState, instanceId: string): SellRefusal | null {
  const installed = state.branch.installedEquipment.find((e) => e.instanceId === instanceId && e.installed);
  const stored = state.centralBag.equipment.find((e) => e.instanceId === instanceId);
  if (!installed && !stored) return 'not_found';
  if (installed && state.today && !state.today.shopClosed) return 'shop_open';
  // Selling a fridge or dry cabinet: stock that no longer fits must find bag slots, as when one is replaced (bugfix A2).
  if (installed && isStorageUnit(installed)) {
    const trial = cloneState(state);
    removeInstalled(trial, instanceId);
    const before = centralBagUsedSlots(state);
    const after = centralBagUsedSlots(trial);
    if (after > before && after > trial.centralBag.slotCapacity) return 'bag_full';
  }
  return null;
}

function isStorageUnit(eq: EquipmentInstance): boolean {
  const family = getEquipment(eq.equipmentId).family;
  return family === 'fridge' || family === 'dry_cabinet';
}

/** Take an installed item off the branch being looked at: its duty list entry goes and stock fits what storage is left. */
function removeInstalled(state: GameState, instanceId: string): void {
  const eq = state.branch.installedEquipment.find((e) => e.instanceId === instanceId);
  if (!eq) return;
  state.branch.installedEquipment = state.branch.installedEquipment.filter((e) => e.instanceId !== instanceId);
  moveStationDuty(state.branch, instanceId, null);
  if (eq.installed && isStorageUnit(eq)) fitStorageAfterRemoval(state, false);
}

/**
 * What the buyer pays now: the Book Value plus 5% per NEG point of it (AUM2-CHG-129), never more than 85% of the price
 * new (AUM2-CHG-223), in whole baht.
 */
export function equipmentSalePriceThb(state: GameState, bookValueThb: number, purchasePriceThb?: number): number {
  return resalePriceThb(state, bookValueThb, purchasePriceThb);
}

/** Sell equipment to the bank's buyer for its current Book Value (file 03: selling it yourself gets 100%). */
export function sellEquipment(input: GameState, instanceId: string): Step<{ priceThb: number }> {
  const refusal = checkSellEquipment(input, instanceId);
  if (refusal) throw new SellError(refusal);
  const state = cloneState(input);
  const all = [...state.branch.installedEquipment, ...state.centralBag.equipment];
  const eq = all.find((e) => e.instanceId === instanceId)!;
  removeInstalled(state, instanceId);
  state.centralBag.equipment = state.centralBag.equipment.filter((e) => e.instanceId !== instanceId);
  const priceThb = equipmentSalePriceThb(state, eq.bookValueThb, eq.originalPurchasePriceThb);
  state.cashThb += priceThb;
  state.equipmentSoldTodayThb = (state.equipmentSoldTodayThb ?? 0) + priceThb;
  postLedger(state, { type: 'equipment_sale', equipmentId: eq.equipmentId, instanceId, cashInThb: priceThb, assetOutThb: eq.bookValueThb });
  return { state, result: { priceThb } };
}

export interface BankSettlement {
  creditPaidThb: number;
  emergencyPaidThb: number;
  interestChargedThb: number;
  /** Scheduled payments today and before that stay unpaid. */
  pastDueThb: number;
  unpaidTodayThb: number;
  /** AUM2-CHG-118: credit points returned by principal repaid today. */
  creditPointsReturned: number;
}

/**
 * Daily Closing for bank credit and emergency money, after the guarantee debt: add the day's interest, collect the
 * daily payment plus anything missed (the last day collects the whole balance), and keep what cash cannot cover as
 * past due. Changes state in place; finishDay calls it on its own clone.
 */
export function settleBankCredits(state: GameState): BankSettlement {
  const out: BankSettlement = { creditPaidThb: 0, emergencyPaidThb: 0, interestChargedThb: 0, pastDueThb: 0, unpaidTodayThb: 0, creditPointsReturned: 0 };
  const kept: BankCredit[] = [];
  // Bank credit first, then emergency money.
  const ordered = [...bankCreditsOf(state)].sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'credit' ? -1 : 1));
  for (const original of ordered) {
    const c = { ...original };
    const interest = roundHalfUp((c.balanceThb * c.annualRatePct) / (100 * DAYS_PER_YEAR));
    c.balanceThb += interest;
    out.interestChargedThb += interest;
    const lastDay = state.day >= c.startDay + c.termDays - 1;
    const due = lastDay ? c.balanceThb : Math.min(c.balanceThb, c.dailyPaymentThb + c.pastDueThb);
    const paid = Math.min(state.cashThb, due);
    state.cashThb -= paid;
    c.balanceThb -= paid;
    out.unpaidTodayThb += due - paid;
    c.pastDueThb = due - paid;
    if (c.kind === 'emergency') out.emergencyPaidThb += paid;
    else out.creditPaidThb += paid;
    out.pastDueThb += c.pastDueThb;
    out.creditPointsReturned += releaseCreditPoints(state, c, true);
    if (c.balanceThb > 0) kept.push(c);
  }
  state.bankCredits = kept;
  return out;
}

/** Credit score after a closing: +1 per 5 straight days with nothing past due; −1 a day overdue, −2 from day 21. */
export function updateCreditScore(state: GameState, overdueDays: number): void {
  let score = creditScoreOf(state);
  let streak = state.creditPaidStreakDays ?? 0;
  if (overdueDays === 0) {
    streak += 1;
    if (streak >= CREDIT_PAID_STREAK_DAYS) {
      score += 1;
      streak = 0;
    }
  } else {
    streak = 0;
    score -= overdueDays >= CREDIT_PENALTY_SERIOUS_FROM_DAY ? 2 : 1;
  }
  state.creditScore = Math.min(CREDIT_SCORE_MAX, Math.max(0, score));
  state.creditPaidStreakDays = streak;
}
