// Voluntary debt prepayment (AUM2-CHG-208): immediate, fee-free prepayment for guarantee debt, bank credit,
// emergency money, and company restructured debt. Clears past-due obligations first, then reduces principal.
import {
  DAYS_PER_YEAR,
  DEFAULT_LOAN_TERM_YEARS,
  LOAN_ANNUAL_INTEREST_PCT,
} from '../config';
import type { BankCredit, GameState, LoanState } from '../state';
import { bankCreditsOf, creditDaysLeft, releaseCreditPoints } from './bank';
import { dailyPrincipalThb } from './debt';
import { roundHalfUp } from './math';
import { cloneState, postLedger, type Step } from './step';

export type PrepayDebtTarget =
  | { kind: 'guarantee' }
  | { kind: 'bank_credit'; creditId: string };

export type PrepayScope = 'company' | 'owner';

export interface PrepayableDebt {
  /** Stable selection key ('guarantee' or credit.id). */
  key: string;
  target: PrepayDebtTarget;
  debtKind: 'guarantee' | BankCredit['kind'];
  /** Pocket that pays: company/shop cash (state.cashThb) or personal cash (state.company.ownerCashThb). */
  payer: PrepayScope;
  /** Full payoff amount right now (for guarantee: principal + past-due interest + late fees; for bank credits: balanceThb). */
  totalOwedThb: number;
  /** Principal / credit balance currently accruing interest. */
  principalThb: number;
  /** Past-due portion currently owed on this obligation. */
  pastDueThb: number;
  annualRatePct: number;
  dailyPaymentThb: number;
  /** Remaining term days for bank credits, or null for guarantee debt. */
  daysLeft: number | null;
  /** Credit points currently held by this contract (bank credit only). */
  creditPointsHeld: number;
}

export type PrepayRefusal =
  | 'shop_open'
  | 'not_found'
  | 'invalid_amount'
  | 'over_balance'
  | 'not_enough_cash';

export class PrepayDebtError extends Error {
  constructor(public readonly code: PrepayRefusal) {
    super(`Debt prepayment refused: ${code}`);
  }
}

export interface PrepayPreview {
  debt: PrepayableDebt;
  amountThb: number;
  pastInterestPaidThb: number;
  lateFeePaidThb: number;
  pastPrincipalPaidThb: number;
  extraPrincipalPaidThb: number;
  pastDuePaidThb: number;
  principalReducedThb: number;
  remainingAfterThb: number;
  dailyInterestSavedThb: number;
  creditPointsReturned: number;
  closesDebt: boolean;
  cashAfterThb: number;
}

function loanOf(state: GameState): LoanState {
  return (
    state.loan ?? {
      termYears: DEFAULT_LOAN_TERM_YEARS,
      originalPrincipalThb: state.loanPrincipalThb,
      pastDueInterestThb: 0,
      pastDuePrincipalThb: 0,
      lateFeeDueThb: 0,
    }
  );
}

function pocketCashOf(state: GameState, payer: PrepayScope): number {
  return payer === 'owner' && state.company ? state.company.ownerCashThb : state.cashThb;
}

function guaranteeDebtItem(state: GameState): PrepayableDebt | null {
  const loan = loanOf(state);
  const totalOwedThb = state.loanPrincipalThb + loan.pastDueInterestThb + loan.lateFeeDueThb;
  if (totalOwedThb <= 0) return null;
  const dailyInterest = roundHalfUp((state.loanPrincipalThb * LOAN_ANNUAL_INTEREST_PCT) / (100 * DAYS_PER_YEAR));
  const scheduledPrincipal = Math.min(dailyPrincipalThb(loan), state.loanPrincipalThb);
  return {
    key: 'guarantee',
    target: { kind: 'guarantee' },
    debtKind: 'guarantee',
    payer: state.company ? 'owner' : 'company',
    totalOwedThb,
    principalThb: state.loanPrincipalThb,
    pastDueThb: loan.pastDueInterestThb + loan.lateFeeDueThb + loan.pastDuePrincipalThb,
    annualRatePct: LOAN_ANNUAL_INTEREST_PCT,
    dailyPaymentThb: scheduledPrincipal + dailyInterest,
    daysLeft: null,
    creditPointsHeld: 0,
  };
}

function bankCreditDebtItem(state: GameState, c: BankCredit): PrepayableDebt | null {
  if (c.balanceThb <= 0) return null;
  return {
    key: c.id,
    target: { kind: 'bank_credit', creditId: c.id },
    debtKind: c.kind,
    payer: 'company',
    totalOwedThb: c.balanceThb,
    principalThb: c.balanceThb,
    pastDueThb: c.pastDueThb,
    annualRatePct: c.annualRatePct,
    dailyPaymentThb: Math.min(c.balanceThb, c.dailyPaymentThb),
    daysLeft: creditDaysLeft(state, c),
    creditPointsHeld: c.creditPointsHeld ?? 0,
  };
}

/**
 * List active bank obligations that can be voluntarily prepaid, sorted by highest interest rate first
 * so expensive debts (e.g. 24% emergency money) appear at the top.
 */
export function prepayableDebts(state: GameState, scope?: PrepayScope): PrepayableDebt[] {
  const out: PrepayableDebt[] = [];
  const g = guaranteeDebtItem(state);
  if (g && (!scope || g.payer === scope)) out.push(g);
  for (const c of bankCreditsOf(state)) {
    const item = bankCreditDebtItem(state, c);
    if (item && (!scope || item.payer === scope)) out.push(item);
  }
  return out.sort((a, b) => b.annualRatePct - a.annualRatePct || b.totalOwedThb - a.totalOwedThb);
}

/** Find a specific prepayable debt by target, or null if already paid off / missing. */
export function findPrepayableDebt(state: GameState, target: PrepayDebtTarget): PrepayableDebt | null {
  if (target.kind === 'guarantee') return guaranteeDebtItem(state);
  const c = bankCreditsOf(state).find((x) => x.id === target.creditId);
  return c ? bankCreditDebtItem(state, c) : null;
}

/**
 * Slider stops from a comfortable step up to max affordable payoff, always ending on exact `maxPay`
 * so the player can close odd balances cleanly in one tap/drag.
 */
export function prepayAmountSteps(cashAvailableThb: number, totalOwedThb: number): number[] {
  const maxPay = Math.min(Math.floor(Math.max(0, cashAvailableThb)), Math.floor(Math.max(0, totalOwedThb)));
  if (maxPay <= 0) return [];
  const step =
    maxPay <= 20_000
      ? 1_000
      : maxPay <= 100_000
        ? 5_000
        : maxPay <= 1_000_000
          ? 10_000
          : 50_000;
  const out: number[] = [];
  for (let v = step; v <= maxPay; v += step) out.push(v);
  if (out[out.length - 1] !== maxPay) out.push(maxPay);
  return out;
}

export function checkPrepayDebt(state: GameState, target: PrepayDebtTarget, amountThb: number): PrepayRefusal | null {
  if (state.today && !state.today.shopClosed) return 'shop_open';
  const debt = findPrepayableDebt(state, target);
  if (!debt) return 'not_found';
  if (!Number.isInteger(amountThb) || amountThb <= 0) return 'invalid_amount';
  if (amountThb > debt.totalOwedThb) return 'over_balance';
  if (amountThb > pocketCashOf(state, debt.payer)) return 'not_enough_cash';
  return null;
}

function applyPrepayInPlace(state: GameState, debt: PrepayableDebt, amountThb: number): PrepayPreview {
  const cashBefore = pocketCashOf(state, debt.payer);
  if (debt.target.kind === 'guarantee') {
    const loan = { ...loanOf(state) };
    const oldPrincipal = state.loanPrincipalThb;
    let rem = amountThb;
    const pastInterestPaidThb = Math.min(rem, loan.pastDueInterestThb);
    loan.pastDueInterestThb -= pastInterestPaidThb;
    rem -= pastInterestPaidThb;
    const lateFeePaidThb = Math.min(rem, loan.lateFeeDueThb);
    loan.lateFeeDueThb -= lateFeePaidThb;
    rem -= lateFeePaidThb;
    const pastPrincipalPaidThb = Math.min(rem, loan.pastDuePrincipalThb);
    loan.pastDuePrincipalThb -= pastPrincipalPaidThb;
    state.loanPrincipalThb -= pastPrincipalPaidThb;
    rem -= pastPrincipalPaidThb;
    const extraPrincipalPaidThb = Math.min(rem, state.loanPrincipalThb);
    state.loanPrincipalThb -= extraPrincipalPaidThb;
    rem -= extraPrincipalPaidThb;

    if (debt.payer === 'owner' && state.company) {
      state.company = { ...state.company, ownerCashThb: state.company.ownerCashThb - amountThb };
      const ownerPastDue = loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb;
      if (ownerPastDue === 0) loan.overdueDays = 0;
    } else {
      state.cashThb -= amountThb;
      const totalPastDue =
        loan.pastDueInterestThb +
        loan.pastDuePrincipalThb +
        loan.lateFeeDueThb +
        bankCreditsOf(state).reduce((s, c) => s + c.pastDueThb, 0);
      if (totalPastDue === 0) loan.overdueDays = 0;
    }
    state.loan = loan;

    const remainingAfterThb = state.loanPrincipalThb + loan.pastDueInterestThb + loan.lateFeeDueThb;
    const oldDailyInterest = roundHalfUp((oldPrincipal * LOAN_ANNUAL_INTEREST_PCT) / (100 * DAYS_PER_YEAR));
    const newDailyInterest = roundHalfUp((state.loanPrincipalThb * LOAN_ANNUAL_INTEREST_PCT) / (100 * DAYS_PER_YEAR));
    return {
      debt,
      amountThb,
      pastInterestPaidThb,
      lateFeePaidThb,
      pastPrincipalPaidThb,
      extraPrincipalPaidThb,
      pastDuePaidThb: pastInterestPaidThb + lateFeePaidThb + pastPrincipalPaidThb,
      principalReducedThb: pastPrincipalPaidThb + extraPrincipalPaidThb,
      remainingAfterThb,
      dailyInterestSavedThb: Math.max(0, oldDailyInterest - newDailyInterest),
      creditPointsReturned: 0,
      closesDebt: remainingAfterThb === 0,
      cashAfterThb: cashBefore - amountThb,
    };
  }

  // Bank credit / emergency money / company restructured debt
  const targetId = debt.target.creditId;
  let pastDuePaidThb = 0;
  let remainingAfterThb = 0;
  let oldBalance = 0;
  let annualRatePct = debt.annualRatePct;
  let creditPointsReturned = 0;
  const nextCredits: BankCredit[] = [];
  for (const original of bankCreditsOf(state)) {
    if (original.id !== targetId) {
      nextCredits.push(original);
      continue;
    }
    const c = { ...original };
    oldBalance = c.balanceThb;
    annualRatePct = c.annualRatePct;
    pastDuePaidThb = Math.min(amountThb, c.pastDueThb);
    c.pastDueThb -= pastDuePaidThb;
    c.balanceThb -= amountThb;
    remainingAfterThb = c.balanceThb;
    creditPointsReturned = releaseCreditPoints(state, c, true);
    if (c.balanceThb > 0) nextCredits.push(c);
  }
  state.bankCredits = nextCredits;
  state.cashThb -= amountThb;

  if (state.company) {
    const companyPastDue = nextCredits.reduce((s, c) => s + c.pastDueThb, 0) + state.company.lateFeeDueThb;
    if (companyPastDue === 0) state.company = { ...state.company, overdueDays: 0 };
  } else {
    const loan = { ...loanOf(state) };
    const totalPastDue =
      loan.pastDueInterestThb +
      loan.pastDuePrincipalThb +
      loan.lateFeeDueThb +
      nextCredits.reduce((s, c) => s + c.pastDueThb, 0);
    if (totalPastDue === 0) {
      loan.overdueDays = 0;
      state.loan = loan;
    }
  }

  const oldDailyInterest = roundHalfUp((oldBalance * annualRatePct) / (100 * DAYS_PER_YEAR));
  const newDailyInterest = roundHalfUp((remainingAfterThb * annualRatePct) / (100 * DAYS_PER_YEAR));
  return {
    debt,
    amountThb,
    pastInterestPaidThb: 0,
    lateFeePaidThb: 0,
    pastPrincipalPaidThb: 0,
    extraPrincipalPaidThb: amountThb,
    pastDuePaidThb,
    principalReducedThb: amountThb,
    remainingAfterThb,
    dailyInterestSavedThb: Math.max(0, oldDailyInterest - newDailyInterest),
    creditPointsReturned,
    closesDebt: remainingAfterThb === 0,
    cashAfterThb: cashBefore - amountThb,
  };
}

/** Preview exact prepayment breakdown without mutating GameState. Returns null if target or amount is invalid. */
export function previewPrepayDebt(state: GameState, target: PrepayDebtTarget, amountThb: number): PrepayPreview | null {
  const debt = findPrepayableDebt(state, target);
  if (!debt || !Number.isInteger(amountThb) || amountThb <= 0 || amountThb > debt.totalOwedThb) return null;
  const trial = cloneState(state);
  return applyPrepayInPlace(trial, debt, amountThb);
}

/** Voluntarily prepay a bank debt immediately with 0% prepayment fee. */
export function prepayDebt(input: GameState, target: PrepayDebtTarget, amountThb: number): Step<PrepayPreview> {
  const refusal = checkPrepayDebt(input, target, amountThb);
  if (refusal) throw new PrepayDebtError(refusal);
  const state = cloneState(input);
  const debt = findPrepayableDebt(state, target)!;
  const result = applyPrepayInPlace(state, debt, amountThb);
  postLedger(state, {
    type: 'debt_prepaid',
    payer: debt.payer,
    debtKind: debt.debtKind,
    ...(debt.target.kind === 'bank_credit' ? { creditId: debt.target.creditId } : {}),
    amountThb: result.amountThb,
    principalReducedThb: result.principalReducedThb,
    pastInterestPaidThb: result.pastInterestPaidThb,
    lateFeePaidThb: result.lateFeePaidThb,
    creditPointsReturned: result.creditPointsReturned,
  });
  return { state, result };
}

export interface DebtPrepaidTodayTotals {
  companyTotalThb: number;
  companyGuaranteePrincipalThb: number;
  companyGuaranteeInterestThb: number;
  companyGuaranteeLateFeeThb: number;
  companyCreditPaidThb: number;
  companyEmergencyPaidThb: number;
  ownerTotalThb: number;
  ownerPrincipalThb: number;
  ownerInterestThb: number;
  ownerLateFeeThb: number;
}

/**
 * Sum today's voluntary debt prepayments from the ledger so Daily Closing reconciles
 * `cashBeforeDebtThb`, `cashOutThb`, `debtPaidThb`, and `owner.debtPaidThb` without adding any save fields.
 */
export function debtPrepaidToday(state: GameState): DebtPrepaidTodayTotals {
  const out: DebtPrepaidTodayTotals = {
    companyTotalThb: 0,
    companyGuaranteePrincipalThb: 0,
    companyGuaranteeInterestThb: 0,
    companyGuaranteeLateFeeThb: 0,
    companyCreditPaidThb: 0,
    companyEmergencyPaidThb: 0,
    ownerTotalThb: 0,
    ownerPrincipalThb: 0,
    ownerInterestThb: 0,
    ownerLateFeeThb: 0,
  };
  for (const e of state.ledger) {
    if (e.day !== state.day || e.type !== 'debt_prepaid') continue;
    const amount = Number(e.amountThb ?? 0);
    const principal = Number(e.principalReducedThb ?? 0);
    const interest = Number(e.pastInterestPaidThb ?? 0);
    const lateFee = Number(e.lateFeePaidThb ?? 0);
    if (e.payer === 'owner') {
      out.ownerTotalThb += amount;
      out.ownerPrincipalThb += principal;
      out.ownerInterestThb += interest;
      out.ownerLateFeeThb += lateFee;
    } else {
      out.companyTotalThb += amount;
      if (e.debtKind === 'guarantee') {
        out.companyGuaranteePrincipalThb += principal;
        out.companyGuaranteeInterestThb += interest;
        out.companyGuaranteeLateFeeThb += lateFee;
      } else if (e.debtKind === 'emergency') {
        out.companyEmergencyPaidThb += amount;
      } else {
        out.companyCreditPaidThb += amount;
      }
    }
  }
  return out;
}
