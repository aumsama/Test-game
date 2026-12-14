// Debt restructuring, the bank's forced sale and Game Over (AUM2-CHG-098; numbers approved by Aum 2026-11-30,
// file 03 "สถานะผิดนัดและเครดิต" and "Game Over").
import {
  DAYS_PER_YEAR,
  DEBT_STATUS_MIN_DAYS,
  LOAN_ANNUAL_INTEREST_PCT,
  FORCED_SALE_EVERY_DAYS,
  FORCED_SALE_SHARE_PCT,
  GAME_OVER_CHEAPEST_MENU_SETS,
  getEquipment,
  getIngredientOption,
  PACKAGING_OPTIONS,
  PRODUCTS,
  stockPerPurchaseUnit,
  RESTRUCTURE_COOLDOWN_DAYS,
  RESTRUCTURE_CREDIT_PENALTY,
  RESTRUCTURE_EXTEND_YEARS,
  RESTRUCTURE_FEE_WAIVER_BASE_PCT,
  RESTRUCTURE_FEE_WAIVER_PCT_PER_NEG,
  type DebtStatus,
} from '../config';
import type { EquipmentInstance, GameState, LedgerEntry, LoanState } from '../state';
import { allBranches, focusBranch } from './branches';
import { moveStationDuty } from './staff';
import { fitStorageAfterRemoval } from './storage';
import { addRestructuredDebt, bankCreditsOf, dailyPaymentThb, creditScoreOf, debtStatusNow, lastRestructureDayOf, overdueDaysNow, releaseCreditPoints } from './bank';
import { companyPastDueThb } from './company';
import { roundHalfUp } from './math';
import { cloneState, postLedger, type Step } from './step';

const minDays = (status: DebtStatus) => DEBT_STATUS_MIN_DAYS.find(([s]) => s === status)![1];
/** First overdue day of bad debt (31) and of serious default (21). */
export const BAD_DEBT_FROM_DAY = minDays('bad_debt');
export const RESTRUCTURE_FROM_DAY = minDays('serious_default');

function loanOf(state: GameState): LoanState {
  return state.loan ?? { termYears: 10, originalPrincipalThb: state.loanPrincipalThb, pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: 0 };
}

/** Scheduled principal of the guarantee debt per day: original ÷ term days, or the amount set by a restructuring. */
export function dailyPrincipalThb(loan: LoanState): number {
  return loan.dailyPrincipalThb ?? roundHalfUp(loan.originalPrincipalThb / (loan.termYears * DAYS_PER_YEAR));
}

/** Everything past due now: guarantee debt interest, principal and late fees, plus bank credit / emergency money. */
export function pastDueTotalThb(state: GameState): number {
  const loan = loanOf(state);
  return (
    loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb +
    bankCreditsOf(state).reduce((s, c) => s + c.pastDueThb, 0)
  );
}

/** Days until a restructuring can be asked for again (0 = no wait). */
export function restructureWaitDaysLeft(state: GameState): number {
  const last = lastRestructureDayOf(state);
  return last == null ? 0 : Math.max(0, last + RESTRUCTURE_COOLDOWN_DAYS - state.day);
}

/** The bank offers restructuring while the debt is a serious default and the 60-day wait is over. */
export function canRestructure(state: GameState): boolean {
  return debtStatusNow(state) === 'serious_default' && restructureWaitDaysLeft(state) === 0;
}

/** Days left to accept, counting today: the offer ends at the closing that reaches bad debt. */
export function restructureDaysLeft(state: GameState): number {
  return Math.max(0, BAD_DEBT_FROM_DAY - overdueDaysNow(state));
}

export interface RestructurePlan {
  pastDueThb: number;
  waiverPct: number;
  lateFeeWaivedThb: number;
  movedThb: number;
  principalAfterThb: number;
  dailyPrincipalNowThb: number;
  dailyPrincipalAfterThb: number;
}

/** What a restructuring would do now (shown on the Finance screen card). */
export function restructurePlan(state: GameState): RestructurePlan {
  if (state.company) return companyRestructurePlan(state);
  const loan = loanOf(state);
  const pastDueThb = pastDueTotalThb(state);
  const waiverPct = Math.min(100, RESTRUCTURE_FEE_WAIVER_BASE_PCT + RESTRUCTURE_FEE_WAIVER_PCT_PER_NEG * (state.traits.NEG ?? 0));
  const lateFeeWaivedThb = roundHalfUp((loan.lateFeeDueThb * waiverPct) / 100);
  const movedThb = pastDueThb - lateFeeWaivedThb;
  // Past-due principal is already part of the principal; the rest of what moves is added to it.
  const principalAfterThb = state.loanPrincipalThb + movedThb - loan.pastDuePrincipalThb;
  const dailyNow = dailyPrincipalThb(loan);
  const daysLeft = dailyNow > 0 ? Math.ceil(Math.max(0, state.loanPrincipalThb - loan.pastDuePrincipalThb) / dailyNow) : 0;
  const dailyAfter = Math.max(1, roundHalfUp(principalAfterThb / (daysLeft + RESTRUCTURE_EXTEND_YEARS * DAYS_PER_YEAR)));
  return {
    pastDueThb,
    waiverPct,
    lateFeeWaivedThb,
    movedThb,
    principalAfterThb,
    dailyPrincipalNowThb: dailyNow,
    dailyPrincipalAfterThb: dailyAfter,
  };
}

export type RestructureRefusal = 'not_offered' | 'waiting';

export class RestructureError extends Error {
  constructor(public readonly code: RestructureRefusal) {
    super(`Restructuring refused: ${code}`);
  }
}

export function checkRestructure(state: GameState): RestructureRefusal | null {
  if (debtStatusNow(state) !== 'serious_default') return 'not_offered';
  if (restructureWaitDaysLeft(state) > 0) return 'waiting';
  return null;
}

/**
 * AUM2-CHG-144 (design 3.5): a company's restructuring moves its missed bank payments and late fees (after the NEG
 * waiver) into a new restructured debt at the guarantee debt's rate over the extension years; the owner's guarantee
 * debt is not touched.
 */
function companyRestructurePlan(state: GameState): RestructurePlan {
  const co = state.company!;
  const pastDueThb = companyPastDueThb(state);
  const waiverPct = Math.min(100, RESTRUCTURE_FEE_WAIVER_BASE_PCT + RESTRUCTURE_FEE_WAIVER_PCT_PER_NEG * (state.traits.NEG ?? 0));
  const lateFeeWaivedThb = roundHalfUp((co.lateFeeDueThb * waiverPct) / 100);
  const movedThb = pastDueThb - lateFeeWaivedThb;
  const dailyNow = bankCreditsOf(state).reduce((s, c) => s + c.dailyPaymentThb, 0);
  return {
    pastDueThb,
    waiverPct,
    lateFeeWaivedThb,
    movedThb,
    principalAfterThb: movedThb,
    dailyPrincipalNowThb: dailyNow,
    dailyPrincipalAfterThb: dailyPaymentThb(movedThb, LOAN_ANNUAL_INTEREST_PCT, RESTRUCTURE_EXTEND_YEARS * DAYS_PER_YEAR),
  };
}

function restructureCompanyDebt(input: GameState, plan: RestructurePlan): Step<RestructurePlan> {
  const state = cloneState(input);
  state.bankCredits = bankCreditsOf(state)
    .map((c) => {
      const moved = { ...c, balanceThb: c.balanceThb - c.pastDueThb, pastDueThb: 0 };
      releaseCreditPoints(state, moved, false);
      return moved;
    })
    .filter((c) => c.balanceThb > 0);
  if (plan.movedThb > 0) addRestructuredDebt(state, plan.movedThb, LOAN_ANNUAL_INTEREST_PCT, RESTRUCTURE_EXTEND_YEARS * DAYS_PER_YEAR);
  state.company = { ...state.company!, lateFeeDueThb: 0, overdueDays: 0, lastRestructureDay: state.day };
  state.creditScore = Math.max(0, creditScoreOf(state) - RESTRUCTURE_CREDIT_PENALTY);
  state.creditPaidStreakDays = 0;
  postLedger(state, {
    type: 'debt_restructure',
    company: true,
    pastDueThb: plan.pastDueThb,
    lateFeeWaivedThb: plan.lateFeeWaivedThb,
    movedThb: plan.movedThb,
    dailyPaymentThb: plan.dailyPrincipalAfterThb,
  });
  return { state, result: plan };
}

/** Accept the bank's restructuring offer. */
export function restructureDebt(input: GameState): Step<RestructurePlan> {
  const refusal = checkRestructure(input);
  if (refusal) throw new RestructureError(refusal);
  const plan = restructurePlan(input);
  if (input.company) return restructureCompanyDebt(input, plan);
  const state = cloneState(input);
  const loan = { ...loanOf(state) };
  state.loanPrincipalThb = plan.principalAfterThb;
  loan.pastDueInterestThb = 0;
  loan.pastDuePrincipalThb = 0;
  loan.lateFeeDueThb = 0;
  loan.overdueDays = 0;
  loan.dailyPrincipalThb = plan.dailyPrincipalAfterThb;
  loan.lastRestructureDay = state.day;
  state.loan = loan;
  // Missed bank credit / emergency payments moved into the guarantee debt leave those balances.
  // AUM2-CHG-118: the moved part is not repaid, so the points it held are dropped, not returned.
  state.bankCredits = bankCreditsOf(state)
    .map((c) => {
      const moved = { ...c, balanceThb: c.balanceThb - c.pastDueThb, pastDueThb: 0 };
      releaseCreditPoints(state, moved, false);
      return moved;
    })
    .filter((c) => c.balanceThb > 0);
  state.creditScore = Math.max(0, creditScoreOf(state) - RESTRUCTURE_CREDIT_PENALTY);
  state.creditPaidStreakDays = 0;
  postLedger(state, {
    type: 'debt_restructure',
    pastDueThb: plan.pastDueThb,
    lateFeeWaivedThb: plan.lateFeeWaivedThb,
    movedThb: plan.movedThb,
    dailyPrincipalThb: plan.dailyPrincipalAfterThb,
  });
  return { state, result: plan };
}

/** Closings at bad debt when the bank seizes equipment: day 31, then every 7 days. */
export function isSeizureDay(overdueDays: number): boolean {
  return overdueDays >= BAD_DEBT_FROM_DAY && (overdueDays - BAD_DEBT_FROM_DAY) % FORCED_SALE_EVERY_DAYS === 0;
}

/** Days from this closing to the next seizure while the debt stays bad. */
export function nextSeizureInDays(overdueDays: number): number {
  if (overdueDays < BAD_DEBT_FROM_DAY) return BAD_DEBT_FROM_DAY - overdueDays;
  const r = (overdueDays - BAD_DEBT_FROM_DAY) % FORCED_SALE_EVERY_DAYS;
  return FORCED_SALE_EVERY_DAYS - r;
}

export interface Seizure {
  equipmentId: string;
  instanceId: string;
  priceThb: number;
  interestPaidThb: number;
  lateFeePaidThb: number;
  principalPaidThb: number;
  creditPaidThb: number;
  emergencyPaidThb: number;
  /** The branch the item was installed at; null when it came from the bag. */
  branchId: string | null;
  /** Stock thrown away because the bag had no slot for it (bugfix A2). */
  stockDiscardedThb: number;
}

/**
 * The bank seizes the owned equipment with the highest Book Value and sells it for 70%; the money pays what is
 * past due (guarantee debt interest, late fees, principal, then bank credit and emergency money) and the rest stays
 * as cash. Changes state and loan in place (finishDay works on its own clone). Returns null when nothing is owned.
 */
export function seizeEquipment(state: GameState, loan: LoanState): Seizure | null {
  const owned = careerEquipment(state);
  if (owned.length === 0) return null;
  const eq = owned.reduce((best, e) => (e.bookValueThb > best.bookValueThb ? e : best));
  // The bank takes it from whichever branch has it (AUM2-CHG-135). That branch's duty list drops the machine, and a
  // fridge or dry cabinet leaves its stock fitted to the storage left: what the bag cannot take is thrown away and
  // booked once as that branch's waste (bugfix A2/A6, Aum 2026-12-09).
  let stockDiscardedThb = 0;
  let ownerBranchId: string | null = null;
  const owner = allBranches(state).find((b) => b.installedEquipment.some((e) => e.instanceId === eq.instanceId));
  if (owner) {
    ownerBranchId = owner.branchId;
    const home = state.branch.branchId;
    focusBranch(state, owner.branchId);
    state.branch.installedEquipment = state.branch.installedEquipment.filter((e) => e.instanceId !== eq.instanceId);
    moveStationDuty(state.branch, eq.instanceId, null);
    const family = getEquipment(eq.equipmentId).family;
    if (eq.installed && (family === 'fridge' || family === 'dry_cabinet')) {
      const { discarded } = fitStorageAfterRemoval(state, true);
      for (const d of discarded) {
        stockDiscardedThb += d.valueThb;
        postLedger(state, { type: 'seized_stock_discarded', branchId: owner.branchId, stack: d.key, assetOutThb: d.valueThb });
      }
      stockDiscardedThb = Math.round(stockDiscardedThb * 100) / 100;
    }
    focusBranch(state, home);
  }
  state.centralBag.equipment = state.centralBag.equipment.filter((e) => e.instanceId !== eq.instanceId);
  const priceThb = roundHalfUp((eq.bookValueThb * FORCED_SALE_SHARE_PCT) / 100);
  state.cashThb += priceThb;
  const pay = (due: number) => {
    const paid = Math.min(state.cashThb, due);
    state.cashThb -= paid;
    return paid;
  };
  const interestPaidThb = pay(loan.pastDueInterestThb);
  loan.pastDueInterestThb -= interestPaidThb;
  const lateFeePaidThb = pay(loan.lateFeeDueThb);
  loan.lateFeeDueThb -= lateFeePaidThb;
  const principalPaidThb = pay(loan.pastDuePrincipalThb);
  loan.pastDuePrincipalThb -= principalPaidThb;
  state.loanPrincipalThb -= principalPaidThb;
  let creditPaidThb = 0;
  let emergencyPaidThb = 0;
  state.bankCredits = bankCreditsOf(state)
    .map((c) => {
      const paid = pay(c.pastDueThb);
      if (c.kind === 'emergency') emergencyPaidThb += paid;
      else creditPaidThb += paid;
      const next = { ...c, pastDueThb: c.pastDueThb - paid, balanceThb: c.balanceThb - paid };
      releaseCreditPoints(state, next, true); // AUM2-CHG-118: money from the sale repays it
      return next;
    })
    .filter((c) => c.balanceThb > 0);
  postLedger(state, { type: 'equipment_seized', equipmentId: eq.equipmentId, instanceId: eq.instanceId, cashInThb: priceThb, assetOutThb: eq.bookValueThb });
  return {
    equipmentId: eq.equipmentId,
    instanceId: eq.instanceId,
    priceThb,
    interestPaidThb,
    lateFeePaidThb,
    principalPaidThb,
    creditPaidThb,
    emergencyPaidThb,
    branchId: ownerBranchId,
    stockDiscardedThb,
  };
}

/**
 * Cost of the ingredients and packaging for 10 sets of the cheapest menu at today's wholesale price, bought in
 * whole purchase units (kg / L / pack of 100), cheapest allowed option for every slot.
 */
export function cheapestMenuCostThb(sets = GAME_OVER_CHEAPEST_MENU_SETS, businessTypeId = 'pork_skewer'): number {
  const cheapestPack = (category: string) =>
    Math.min(...Object.values(PACKAGING_OPTIONS).filter((p) => p.category === category).map((p) => p.packPriceThb));
  let best = Infinity;
  for (const product of Object.values(PRODUCTS).filter((p) => p.businessTypeId === businessTypeId)) {
    let cost = 0;
    for (const slot of product.recipeSlots) {
      cost += Math.min(
        ...slot.allowedOptions.map((id) => {
          const option = getIngredientOption(id);
          return Math.ceil((slot.quantity * sets) / stockPerPurchaseUnit(option)) * option.basePriceThb;
        }),
      );
    }
    if (product.requiresBox) cost += cheapestPack('box');
    if (product.requiresBag) cost += cheapestPack('bag');
    if (product.requiresCup) cost += cheapestPack('cup');
    best = Math.min(best, cost);
  }
  return best;
}

/**
 * Game Over (file 03, Aum 2026-11-30): bad debt, no restructuring possible, no bank credit or emergency money,
 * no equipment left to sell, cash short of 10 sets of the cheapest menu and stock that cannot make one set.
 */
export function isGameOver(state: GameState, canMakeOneSet: boolean): boolean {
  return (
    debtStatusNow(state) === 'bad_debt' &&
    !canRestructure(state) &&
    careerEquipment(state).length === 0 &&
    state.cashThb < careerCheapestMenuCostThb(state) &&
    !canMakeOneSet
  );
}

/**
 * The cheapest 10-set cost over the business types of every branch the career still runs, so Game Over gives the
 * same answer whichever branch the player is looking at (bugfix A7, 2026-12-08).
 */
export function careerCheapestMenuCostThb(state: GameState): number {
  const types = new Set(allBranches(state).map((b) => b.businessTypeId));
  return Math.min(...[...types].map((t) => cheapestMenuCostThb(GAME_OVER_CHEAPEST_MENU_SETS, t)));
}

export interface CareerEvent {
  day: number;
  kind:
    | 'first_open'
    | 'credit'
    | 'emergency'
    | 'equipment_sale'
    | 'fell_behind'
    | 'restructure'
    | 'bad_debt'
    | 'seized'
    | 'game_over';
  amountThb?: number;
  equipmentId?: string;
}

/** Key events of the career for the Game Over Screen, from the ledger. */
export function careerEvents(state: GameState): CareerEvent[] {
  const a = state.ledgerArchive;
  const run = foldCareerEvents(state.ledger, { events: (a?.careerEvents ?? []) as CareerEvent[], lastOverdue: a?.lastOverdueDays ?? 0, opened: a?.firstOpened ?? false });
  const out = run.events;
  if (state.gameOver) out.push({ day: state.gameOver.day, kind: 'game_over' });
  // Same-day events read in story order (the seizure is posted before that day's closing entry).
  const rank: CareerEvent['kind'][] = ['first_open', 'credit', 'emergency', 'equipment_sale', 'fell_behind', 'restructure', 'bad_debt', 'seized', 'game_over'];
  return out
    .map((e, i) => ({ e, i }))
    .sort((a, b) => a.e.day - b.e.day || rank.indexOf(a.e.kind) - rank.indexOf(b.e.kind) || a.i - b.i)
    .map(({ e }) => e);
}

/** Career events of some ledger entries, carried on from where an earlier run stopped (bugfix C1 folds old entries). */
export function foldCareerEvents(
  entries: readonly LedgerEntry[],
  from: { events: CareerEvent[]; lastOverdue: number; opened: boolean },
): { events: CareerEvent[]; lastOverdue: number; opened: boolean } {
  const out: CareerEvent[] = [...from.events];
  let lastOverdue = from.lastOverdue;
  let opened = from.opened;
  for (const e of entries) {
    const day = e.day;
    if (e.type === 'daily_closing') {
      if (!opened && e.opened) {
        out.push({ day, kind: 'first_open' });
        opened = true;
      }
      const od = Number(e.overdueDays ?? 0);
      if (od > 0 && lastOverdue === 0) out.push({ day, kind: 'fell_behind' });
      if (od >= BAD_DEBT_FROM_DAY && lastOverdue < BAD_DEBT_FROM_DAY) out.push({ day, kind: 'bad_debt' });
      lastOverdue = od;
    } else if (e.type === 'bank_credit') out.push({ day, kind: 'credit', amountThb: Number(e.cashInThb) });
    else if (e.type === 'emergency_money') out.push({ day, kind: 'emergency', amountThb: Number(e.cashInThb) });
    else if (e.type === 'equipment_sale') out.push({ day, kind: 'equipment_sale', equipmentId: String(e.equipmentId) });
    else if (e.type === 'debt_restructure') {
      out.push({ day, kind: 'restructure' });
      lastOverdue = 0;
    } else if (e.type === 'equipment_seized') out.push({ day, kind: 'seized', equipmentId: String(e.equipmentId) });
  }
  return { events: out, lastOverdue, opened };
}

/** Career totals from the Daily Closing ledger: sales and profit or loss over every closed day. */
export function careerTotals(state: GameState): { salesThb: number; netProfitThb: number } {
  let salesThb = state.ledgerArchive?.salesThb ?? 0;
  let netProfitThb = state.ledgerArchive?.netProfitThb ?? 0;
  for (const e of state.ledger) {
    if (e.type !== 'daily_closing' || e.netProfitThb == null) continue;
    salesThb += Number(e.revenueThb ?? 0); // includes delivery sales
    netProfitThb += Number(e.netProfitThb ?? 0);
  }
  return { salesThb, netProfitThb };
}

/** Installed equipment of every branch, then the Central Inventory Bag (AUM2-CHG-135); with one branch the same as ownedEquipment. */
function careerEquipment(state: GameState): EquipmentInstance[] {
  return [...allBranches(state).flatMap((b) => b.installedEquipment.filter((e) => e.installed)), ...state.centralBag.equipment];
}
