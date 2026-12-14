// AUM2-CHG-144: the company's money apart from the owner's (Aum 2026-12-03, company-phase-design-v4 part 3): the owner's
// cash, the guarantee debt paid from it, CEO salary and dividends at month end, withdrawals, the owner loan, more
// capital, one credit score with loans on the company, and the owner's bad debt taken from salary and dividends.
import { describe, expect, it } from 'vitest';
import {
  addCapital,
  addTruck,
  buyAndInstallEquipment,
  sellEquipment,
  removeTruck,
  rentWarehouse,
  returnWarehouse,
  canRestructure,
  capitalCreditRoomThb,
  checkAddCapital,
  checkWithdraw,
  companyNetAssetsThb,
  creditAvailableThb,
  creditScoreOf,
  debtStatusNow,
  finishDay,
  foundCompany,
  maxOwnerLoanThb,
  netWorthBreakdown,
  netWorthThb,
  ownerDebtStatus,
  ownerDebtThb,
  repayOwnerLoan,
  restructureDebt,
  setCeoSalary,
  setDividendPct,
  takeCredit,
  withdrawFromCompany,
  withdrawMaxThb,
} from '../../src/engine';
import { companyMonthKey, dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type BankCredit, type GameState } from '../../src/state';

/** A founded company: 1,000,000 capital in the company's cash, 684,500 of the owner's own. */
function company(day = dayOfDate(0, 3, 10)): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day, cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
}

/** Closes one day (no branch opens: no manager) and returns the next state and the report. */
const close = (s: GameState) => finishDay({ ...s, dayStartCashThb: s.cashThb });

describe('the owner\'s money after registration', () => {
  it('the guarantee debt is paid from the owner\'s cash, not the company\'s', () => {
    const s = company();
    const before = s.company!.ownerCashThb;
    const { state, result } = close(s);
    expect(state.company!.ownerCashThb).toBeLessThan(before);
    expect(result.owner!.debtPaidThb).toBe(before - state.company!.ownerCashThb);
    expect(result.debtPaidThb).toBe(0);
    // The company paid only its shops' bills (rent etc.), no guarantee debt.
    expect(s.cashThb - state.cashThb).toBe(result.rentThb + result.electricityThb + result.waterThb + result.fuelThb);
    expect(result.owner!.cashEndThb).toBe(state.company!.ownerCashThb);
  });

  it('the owner running short of cash falls behind on their own debt only; the one credit score drops', () => {
    const s = company();
    s.company!.ownerCashThb = 0;
    const score = creditScoreOf(s);
    const { state } = close(s);
    expect(state.loan!.overdueDays).toBe(1);
    expect(state.company!.overdueDays).toBe(0);
    expect(debtStatusNow(state)).toBe('normal');
    expect(creditScoreOf(state)).toBe(score - 1);
  });
});

describe('CEO salary and dividends at month end', () => {
  it('pays the salary from the company as a cost, and the dividend as a share of the month profit (AUM2-CHG-225)', () => {
    let s = company(dayOfDate(0, 3, 31));
    s = setCeoSalary(s, 50_000).state;
    s = setDividendPct(s, 50).state;
    s.company!.retainedEarningsThb = 200_000;
    s.company!.month = { key: companyMonthKey(s.day), revenueThb: 0, costThb: 0, profitThb: 300_000 };
    const owner = s.company!.ownerCashThb;
    const { state, result } = close(s);
    expect(result.ceoSalaryThb).toBe(50_000);
    // 50% of the month's profit including today's.
    const dividend = Math.round((300_000 + result.netProfitThb) * 0.5);
    expect(result.dividendThb).toBe(dividend);
    expect(result.dividendWhtThb).toBe(Math.round(dividend * 0.1));
    expect(result.operatingCostThb).toBeGreaterThanOrEqual(50_000);
    expect(state.company!.retainedEarningsThb).toBe(200_000 + result.netProfitThb - dividend);
    expect(state.company!.ownerCashThb).toBe(owner + 50_000 + dividend - Math.round(dividend * 0.1) - result.owner!.debtPaidThb - (result.ownerTaxPaidThb ?? 0));
    expect(result.cashEndThb).toBe(result.cashBeforeDebtThb - result.debtPaidThb - (result.marketingPaidThb ?? 0) - dividend - (result.taxPaidThb ?? 0));
  });

  it('pays nothing on other days and no dividend above the retained earnings', () => {
    let s = company(dayOfDate(0, 3, 30));
    s = setCeoSalary(s, 50_000).state;
    s = setDividendPct(s, 100).state;
    expect(close(s).result.ceoSalaryThb).toBeUndefined();
    const end = { ...s, day: dayOfDate(0, 3, 31) };
    end.company = { ...end.company!, retainedEarningsThb: 0 };
    expect(close(end).result.dividendThb).toBeUndefined();
  });

  it('while the owner\'s debt is bad debt the bank takes the salary and dividend for what is past due', () => {
    let s = company(dayOfDate(0, 3, 31));
    s = setCeoSalary(s, 50_000).state;
    s.company!.ownerCashThb = 0;
    s.loan = { ...s.loan!, overdueDays: 40, pastDueInterestThb: 20_000, pastDuePrincipalThb: 10_000, lateFeeDueThb: 4_000 };
    expect(ownerDebtStatus(s)).toBe('bad_debt');
    const { state, result } = close(s);
    expect(result.ceoSalaryThb).toBe(50_000);
    expect(result.owner!.takenByBankThb).toBe(34_000);
    expect(state.loan!.pastDuePrincipalThb + state.loan!.pastDueInterestThb + state.loan!.lateFeeDueThb).toBe(0);
    // Owner debt never ends the game.
    expect(state.gameOver ?? null).toBeNull();
  });
});

describe('withdrawals, the owner loan and more capital (design 3.3.1, 3.4)', () => {
  it('a withdrawal is a dividend up to the retained earnings and an owner loan beyond', () => {
    const s = company();
    s.company!.retainedEarningsThb = 30_000;
    const { state, result } = withdrawFromCompany(s, 100_000);
    expect(result).toEqual({ dividendThb: 30_000, ownerLoanThb: 70_000 });
    expect(state.cashThb).toBe(s.cashThb - 100_000);
    // The dividend part pays 10% withholding tax (AUM2-CHG-225): 30,000 -> 3,000; the owner loan part pays none.
    expect(state.company).toMatchObject({ retainedEarningsThb: 0, ownerLoanThb: 70_000, ownerCashThb: s.company!.ownerCashThb + 100_000 - 3_000 });
    // Net worth counts the player's share of the company's net assets today (AUM2-CHG-218), so moving cash from the
    // company to the owner changes it only by the withholding tax.
    expect(netWorthThb(state)).toBe(netWorthThb(s) - 3_000);
    const back = repayOwnerLoan(state, 70_000).state;
    expect(back.company!.ownerLoanThb).toBe(0);
    expect(back.cashThb).toBe(state.cashThb + 70_000);
  });

  it('refuses above the company\'s cash, off the steps, or while the company is behind', () => {
    const s = company();
    expect(checkWithdraw(s, s.cashThb + 10_000)).toBe('company_cash');
    expect(checkWithdraw(s, 5_000)).toBe('invalid_amount');
    const late = { ...s, company: { ...s.company!, overdueDays: 1 } };
    expect(checkWithdraw(late, 10_000)).toBe('company_overdue');
  });

  it('more capital comes from the owner with 500 baht per 100,000 and new shares at par', () => {
    const s = company();
    expect(checkAddCapital(s, 50_000)).toBe('invalid_amount');
    expect(checkAddCapital(s, 700_000)).toBe('owner_cash');
    const { state, result } = addCapital(s, 200_000);
    expect(result).toEqual({ feeThb: 1_000, shares: 20_000 });
    expect(state.company).toMatchObject({ capitalThb: 1_200_000, shareholders: [{ holderId: 'player', shares: 120_000 }] });
    expect(state.company!.ownerCashThb).toBe(s.company!.ownerCashThb - 201_000);
    expect(state.cashThb).toBe(s.cashThb + 200_000);
  });
});

describe('credit and loans on the company (design 3.5)', () => {
  it('the limit is the score\'s plus the capital; credit past the points uses the capital', () => {
    const s = company();
    const score = creditScoreOf(s);
    expect(creditAvailableThb(s)).toBe(score * 10_000 + 1_000_000);
    const { state } = takeCredit(s, score * 10_000 + 200_000);
    expect(state.cashThb).toBe(s.cashThb + score * 10_000 + 200_000);
    expect(creditScoreOf(state)).toBe(0);
    expect(capitalCreditRoomThb(state)).toBe(800_000);
  });

  it('missed bank payments make the company late, and its restructuring leaves the owner\'s debt alone', () => {
    const s = company();
    s.cashThb = 0;
    s.bankCredits = [
      { id: 'cr1', kind: 'credit', amountThb: 100_000, balanceThb: 100_000, annualRatePct: 15, dailyPaymentThb: 1_000, startDay: s.day - 10, termDays: 365, pastDueThb: 0 } as BankCredit,
    ];
    let { state } = close(s);
    expect(state.company!.overdueDays).toBe(1);
    expect(state.loan!.overdueDays).toBe(0);
    state = { ...state, cashThb: 0, company: { ...state.company!, overdueDays: 25 } };
    expect(canRestructure(state)).toBe(true);
    const guarantee = state.loanPrincipalThb;
    const after = restructureDebt(state).state;
    expect(after.loanPrincipalThb).toBe(guarantee);
    expect(after.company).toMatchObject({ overdueDays: 0, lateFeeDueThb: 0, lastRestructureDay: state.day });
    expect(after.bankCredits!.some((c) => c.kind === 'restructure')).toBe(true);
  });
});

describe('net worth breakdown (AUM2-CHG-218)', () => {
  it('adds up to the net worth, with the company share counted at today\'s net assets', () => {
    const s = company();
    const b = netWorthBreakdown(s);
    expect(b.totalThb).toBe(netWorthThb(s));
    expect(b.assets.map((l) => l.key)).toEqual(['ownerCash', 'companyShare']);
    expect(b.assets[1].amountThb).toBe(Math.round(companyNetAssetsThb(s) * b.assets[1].share!));
  });
  it('goes negative by itself when the debts are larger than what the player has', () => {
    const s = company();
    s.company!.ownerCashThb = 0;
    s.loanPrincipalThb = 1_000_000_000;
    expect(netWorthBreakdown(s).totalThb).toBeLessThan(0);
  });
});

describe('net worth after registration (design 4.3)', () => {
  it('is the owner\'s cash plus the company\'s value minus the owner\'s debts; the first value is the net assets', () => {
    const s = company();
    expect(s.company!.valuation.valueThb).toBe(companyNetAssetsThb(s));
    expect(netWorthThb(s)).toBe(Math.round(s.company!.ownerCashThb + companyNetAssetsThb(s) - ownerDebtThb(s)));
    // The company's cash (the capital) and the office deposit and desks are all in it.
    expect(companyNetAssetsThb(s)).toBeGreaterThanOrEqual(1_000_000 + 290_000);
  });
});

describe('money into the company that is not sales adds up in the Daily Summary (bugfix A5)', () => {
  const balance = (r: ReturnType<typeof close>['result']) =>
    r.startCashThb + r.cashInThb + (r.borrowedThb ?? 0) + (r.equipmentSoldThb ?? 0) + (r.depositRefundThb ?? 0) +
    (r.capitalInThb ?? 0) + (r.ownerLoanRepaidThb ?? 0) + (r.warehouseDepositBackThb ?? 0) + (r.truckSoldThb ?? 0) -
    (r.depositPaidThb ?? 0) - r.cashOutThb;

  it('100,000 capital: money in 100,000 on its own row, money out unchanged and never negative', () => {
    const s = company();
    const base = close(s).result;
    const start = { ...s, dayStartCashThb: s.cashThb };
    const r = finishDay(addCapital(start, 100_000).state).result;
    expect(r.capitalInThb).toBe(100_000);
    expect(r.cashInThb).toBe(0);
    expect(r.cashOutThb).toBe(base.cashOutThb);
    expect(r.cashOutThb).toBeGreaterThanOrEqual(0);
    expect(balance(r)).toBe(r.cashBeforeDebtThb);
  });

  it('owner loan paid back, a warehouse deposit returned and a bought truck sold each show and balance', () => {
    let s = withdrawFromCompany(company(), 200_000).state;
    s = rentWarehouse(s, 'bangkok').state;
    s = addTruck(s, 'bangkok', true).state;
    s = close(s).state;
    const base = close(s).result;
    const start = { ...s, dayStartCashThb: s.cashThb };
    let t = repayOwnerLoan(start, 50_000).state;
    t = returnWarehouse(t, 'bangkok').state;
    const truckId = t.company!.logistics!.regions.bangkok.trucks[0].truckId;
    t = removeTruck(t, 'bangkok', truckId).state;
    const r = finishDay(t).result;
    expect(r.ownerLoanRepaidThb).toBe(50_000);
    expect(r.warehouseDepositBackThb).toBeGreaterThan(0);
    expect(r.truckSoldThb).toBeGreaterThan(0);
    expect(balance(r)).toBe(r.cashBeforeDebtThb);
    // Fewer trucks and no warehouse: money out is no higher than the day before.
    expect(r.cashOutThb).toBeLessThanOrEqual(base.cashOutThb);
  });

  it('the next closing does not count them again', () => {
    const s = company();
    const after = finishDay(addCapital({ ...s, dayStartCashThb: s.cashThb }, 100_000).state).state;
    const next = close(after).result;
    expect(next.capitalInThb).toBeUndefined();
    expect(balance(next)).toBe(next.cashBeforeDebtThb);
  });

  it('the registration day balances from the company cash it starts with', () => {
    const s = company();
    const r = finishDay(s).result;
    expect(balance(r)).toBe(r.cashBeforeDebtThb);
    expect(r.cashOutThb).toBeGreaterThanOrEqual(0);
  });

  it('before registration a sale of equipment still balances once', () => {
    let s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
    s = buyAndInstallEquipment({ ...s, cashThb: 50_000 }, 'grill_iron').state;
    const id = s.branch.installedEquipment[0].instanceId;
    const r = finishDay(sellEquipment({ ...s, dayStartCashThb: s.cashThb }, id).state).result;
    expect(r.equipmentSoldThb).toBeGreaterThan(0);
    expect(balance(r)).toBe(r.cashBeforeDebtThb);
  });
});

describe('Company Phase 3: owner loan 50% cap and 6% annual interest (AUM2-CHG-183)', () => {
  it('caps owner loan at 50% of registered capital while still allowing pure retained-earnings withdrawals', () => {
    const s = company(); // capitalThb = 1,000,000 -> cap = 500,000
    expect(maxOwnerLoanThb(s.company!)).toBe(500_000);
    expect(withdrawMaxThb(s)).toBe(500_000);
    expect(checkWithdraw(s, 510_000)).toBe('owner_loan_cap');
    expect(checkWithdraw(s, 500_000)).toBeNull();

    const maxed = withdrawFromCompany(s, 500_000).state;
    expect(maxed.company!.ownerLoanThb).toBe(500_000);
    expect(withdrawMaxThb(maxed)).toBe(0);
    expect(checkWithdraw(maxed, 10_000)).toBe('owner_loan_cap');

    // Pure retained-earnings withdrawal (no additional loan) is still permitted even when ownerLoanThb is at cap.
    maxed.company!.retainedEarningsThb = 40_000;
    expect(withdrawMaxThb(maxed)).toBe(40_000);
    expect(checkWithdraw(maxed, 40_000)).toBeNull();
    expect(checkWithdraw(maxed, 50_000)).toBe('owner_loan_cap');
  });

  it('charges 6%/year interest on ownerLoanThb at month end, paying from ownerCashThb and capitalizing shortfalls', () => {
    // June has 30 days: roundHalfUp((500,000 * 6 * 30) / (100 * 365)) = roundHalfUp(2465.753...) = 2,466 THB.
    const s = company(dayOfDate(0, 6, 30));
    s.company!.ownerLoanThb = 500_000;
    s.company!.ownerCashThb = 50_000;
    const { state: paidState, result: paidReport } = close(s);
    expect(paidReport.ownerLoanInterestThb).toBe(2_466);
    expect(paidReport.ownerLoanInterestPaidThb).toBe(2_466);
    expect(paidReport.owner!.ownerLoanInterestPaidThb).toBe(2_466);
    expect(paidReport.owner!.ownerLoanInterestCapitalizedThb).toBeUndefined();
    expect(paidState.company!.ownerLoanThb).toBe(500_000);
    expect(paidReport.cashEndThb).toBe(
      paidReport.cashBeforeDebtThb - paidReport.debtPaidThb - (paidReport.marketingPaidThb ?? 0) + 2_466,
    );

    // When ownerCashThb is 0, interest is capitalized into ownerLoanThb (allowed past 50% cap, blocking new borrows).
    const dry = company(dayOfDate(0, 6, 30));
    dry.company!.ownerLoanThb = 500_000;
    dry.company!.ownerCashThb = 0;
    const { state: capState, result: capReport } = close(dry);
    expect(capReport.ownerLoanInterestThb).toBe(2_466);
    expect(capReport.ownerLoanInterestPaidThb).toBeUndefined();
    expect(capReport.owner!.ownerLoanInterestCapitalizedThb).toBe(2_466);
    expect(capState.company!.ownerLoanThb).toBe(502_466);
    expect(checkWithdraw(capState, 10_000)).toBe('owner_loan_cap');
  });
});

