// AUM2-CHG-208: voluntary debt prepayment (guarantee debt, bank credit, emergency money, company restructured debt).
import { describe, expect, it } from 'vitest';
import {
  checkPrepayDebt,
  checkTakeEmergency,
  creditScoreOf,
  emergencyInUse,
  finishDay,
  foundCompany,
  prepayableDebts,
  prepayAmountSteps,
  prepayDebt,
  previewPrepayDebt,
  restructureDebt,
  takeCredit,
  takeEmergency,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

function baseState(cashThb = 300_000): GameState {
  const s = createNewGameState(7, { shopName: 'ร้านทดสอบ', businessTypeId: 'pork_skewer' });
  return {
    ...s,
    cashThb,
    dayStartCashThb: cashThb,
    creditScore: 60,
  };
}

function companyState(companyCashThb = 500_000, ownerCashThb = 400_000): GameState {
  const s = baseState(2_000_000);
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready: GameState = {
    ...s,
    progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 },
  };
  const founded = foundCompany(ready, { name: 'บริษัททดสอบ', capitalThb: 1_000_000, seats: 10 }).state;
  return {
    ...founded,
    cashThb: companyCashThb,
    dayStartCashThb: companyCashThb,
    company: { ...founded.company!, ownerCashThb },
  };
}

describe('voluntary debt prepayment (AUM2-CHG-208)', () => {
  it('lists active debts sorted by highest annual interest rate first and respects company/owner scopes', () => {
    let s = baseState(200_000);
    s = takeCredit(s, 50_000).state;
    s = takeEmergency(s, 30_000).state;

    const list = prepayableDebts(s, 'company');
    expect(list.map((d) => d.debtKind)).toEqual(['emergency', 'credit', 'guarantee']);
    expect(list[0].annualRatePct).toBeGreaterThan(list[1].annualRatePct);
    expect(list[1].annualRatePct).toBeGreaterThan(list[2].annualRatePct);

    let co = companyState(500_000, 200_000);
    co = takeCredit(co, 50_000).state;
    co = takeEmergency(co, 10_000).state;

    const companyDebts = prepayableDebts(co, 'company');
    const ownerDebts = prepayableDebts(co, 'owner');
    expect(companyDebts.map((d) => d.debtKind)).toEqual(['emergency', 'credit']);
    expect(companyDebts.every((d) => d.payer === 'company')).toBe(true);
    expect(ownerDebts.map((d) => d.debtKind)).toEqual(['guarantee']);
    expect(ownerDebts[0].payer).toBe('owner');
  });

  it('builds slider steps ending cleanly on exact payoff or max affordable cash', () => {
    expect(prepayAmountSteps(0, 50_000)).toEqual([]);
    expect(prepayAmountSteps(50_000, 12_345)).toEqual([
      1_000, 2_000, 3_000, 4_000, 5_000, 6_000, 7_000, 8_000, 9_000, 10_000, 11_000, 12_000, 12_345,
    ]);
    const big = prepayAmountSteps(75_000, 5_000_000);
    expect(big[0]).toBe(5_000);
    expect(big.at(-1)).toBe(75_000);
    const tinyCash = prepayAmountSteps(450, 5_000_000);
    expect(tinyCash).toEqual([450]);
  });

  it('clears past-due interest, late fees, and past-due principal before reducing guarantee principal, and resets overdueDays', () => {
    const s = baseState(200_000);
    s.loanPrincipalThb = 100_000;
    s.loan = {
      termYears: 10,
      originalPrincipalThb: 100_000,
      pastDueInterestThb: 500,
      pastDuePrincipalThb: 1_400,
      lateFeeDueThb: 200,
      overdueDays: 5,
    };

    const preview = previewPrepayDebt(s, { kind: 'guarantee' }, 10_700)!;
    expect(preview.pastInterestPaidThb).toBe(500);
    expect(preview.lateFeePaidThb).toBe(200);
    expect(preview.pastPrincipalPaidThb).toBe(1_400);
    expect(preview.extraPrincipalPaidThb).toBe(8_600);
    expect(preview.principalReducedThb).toBe(10_000);
    expect(preview.remainingAfterThb).toBe(90_000);
    expect(preview.closesDebt).toBe(false);
    expect(preview.dailyInterestSavedThb).toBeGreaterThan(0);

    const { state: next, result } = prepayDebt(s, { kind: 'guarantee' }, 10_700);
    expect(result.remainingAfterThb).toBe(90_000);
    expect(next.cashThb).toBe(189_300);
    expect(next.loanPrincipalThb).toBe(90_000);
    expect(next.loan!.pastDueInterestThb).toBe(0);
    expect(next.loan!.lateFeeDueThb).toBe(0);
    expect(next.loan!.pastDuePrincipalThb).toBe(0);
    expect(next.loan!.overdueDays).toBe(0);
    expect(next.ledger.at(-1)).toMatchObject({ type: 'debt_prepaid', debtKind: 'guarantee', amountThb: 10_700 });

    // Full payoff closes the guarantee debt completely
    const closed = prepayDebt(next, { kind: 'guarantee' }, 90_000);
    expect(closed.result.closesDebt).toBe(true);
    expect(closed.state.loanPrincipalThb).toBe(0);
    expect(prepayableDebts(closed.state)).toEqual([]);
  });

  it('prepaying bank credit immediately returns credit points and removes the contract when paid in full', () => {
    const start = baseState(300_000);
    const { state: borrowed, result: credit } = takeCredit(start, 50_000);
    expect(creditScoreOf(borrowed)).toBe(55); // 60 - 5 points held

    // Partial prepay of 20,000 returns 2 credit points immediately
    const part = prepayDebt(borrowed, { kind: 'bank_credit', creditId: credit.id }, 20_000);
    expect(part.result.creditPointsReturned).toBe(2);
    expect(creditScoreOf(part.state)).toBe(57);
    expect(part.state.bankCredits![0].balanceThb).toBe(30_000);

    // Paying off the remaining 30,000 returns the last 3 points and removes the credit
    const full = prepayDebt(part.state, { kind: 'bank_credit', creditId: credit.id }, 30_000);
    expect(full.result.creditPointsReturned).toBe(3);
    expect(full.result.closesDebt).toBe(true);
    expect(creditScoreOf(full.state)).toBe(60);
    expect(full.state.bankCredits).toHaveLength(0);
  });

  it('prepaying emergency money in full immediately unlocks taking emergency money again', () => {
    const { state: borrowed, result: em } = takeEmergency(baseState(100_000), 30_000);
    expect(emergencyInUse(borrowed)).not.toBeNull();
    expect(checkTakeEmergency(borrowed, 10_000)).toBe('in_use');

    const { state: paid, result } = prepayDebt(borrowed, { kind: 'bank_credit', creditId: em.id }, 30_000);
    expect(result.closesDebt).toBe(true);
    expect(emergencyInUse(paid)).toBeNull();
    expect(checkTakeEmergency(paid, 10_000)).toBeNull();
  });

  it('separates company cash vs owner personal cash after company registration, including restructured company debt', () => {
    let co = companyState(400_000, 250_000);
    co.loanPrincipalThb = 150_000;
    co.loan = {
      termYears: 10,
      originalPrincipalThb: 150_000,
      pastDueInterestThb: 0,
      pastDuePrincipalThb: 0,
      lateFeeDueThb: 0,
      overdueDays: 0,
    };
    const { state: withCredit, result: cr } = takeCredit(co, 50_000);
    // Simulate serious default on company credit -> restructure into company restructured debt
    withCredit.bankCredits = [{ ...cr, pastDueThb: 20_000 }];
    withCredit.company = { ...withCredit.company!, overdueDays: 21, lateFeeDueThb: 400 };
    const restructured = restructureDebt(withCredit).state;
    const rs = restructured.bankCredits!.find((c) => c.kind === 'restructure')!;
    expect(rs).toBeDefined();

    // 1. Prepay company restructured debt from company cash (ownerCashThb untouched)
    const cashBefore = restructured.cashThb;
    const ownerBefore = restructured.company!.ownerCashThb;
    const afterCompanyPay = prepayDebt(restructured, { kind: 'bank_credit', creditId: rs.id }, rs.balanceThb).state;
    expect(afterCompanyPay.cashThb).toBe(cashBefore - rs.balanceThb);
    expect(afterCompanyPay.company!.ownerCashThb).toBe(ownerBefore);
    expect(afterCompanyPay.bankCredits!.some((c) => c.id === rs.id)).toBe(false);

    // 2. Prepay owner guarantee debt from owner personal cash (company cash untouched)
    const afterOwnerPay = prepayDebt(afterCompanyPay, { kind: 'guarantee' }, 50_000).state;
    expect(afterOwnerPay.cashThb).toBe(afterCompanyPay.cashThb);
    expect(afterOwnerPay.company!.ownerCashThb).toBe(ownerBefore - 50_000);
    expect(afterOwnerPay.loanPrincipalThb).toBe(100_000);
  });

  it('refuses invalid prepayment attempts cleanly', () => {
    const s = baseState(10_000);
    expect(checkPrepayDebt(s, { kind: 'guarantee' }, 0)).toBe('invalid_amount');
    expect(checkPrepayDebt(s, { kind: 'guarantee' }, 100.5)).toBe('invalid_amount');
    expect(checkPrepayDebt(s, { kind: 'guarantee' }, 20_000)).toBe('not_enough_cash');
    expect(checkPrepayDebt({ ...s, cashThb: 10_000_000 }, { kind: 'guarantee' }, 6_000_000)).toBe('over_balance');
    expect(checkPrepayDebt(s, { kind: 'bank_credit', creditId: 'missing' }, 1_000)).toBe('not_found');
    expect(
      checkPrepayDebt({ ...s, today: { day: 1, openHour: 7, closeHour: 19, shopClosed: false, hours: [], products: {}, prepWasteExactThb: 0 } }, { kind: 'guarantee' }, 1_000),
    ).toBe('shop_open');
  });

  it('reconciles Daily Closing cash flow accurately after voluntary prepayment (pre-company and owner post-company)', () => {
    // Pre-company: prepay 50,000 before closing -> cashOutThb must stay non-debt only, and cash flow equations must balance exactly.
    const s = baseState(300_000);
    const prepaid = prepayDebt(s, { kind: 'guarantee' }, 50_000).state;
    const { result: r } = finishDay(prepaid);
    expect(r.startCashThb + r.cashInThb - r.cashOutThb).toBe(r.cashBeforeDebtThb);
    expect(r.cashBeforeDebtThb - r.debtPaidThb - (r.marketingPaidThb ?? 0)).toBe(r.cashEndThb);
    expect(r.debtPaidThb).toBeGreaterThanOrEqual(50_000);
    expect(r.principalPaidThb).toBeGreaterThanOrEqual(50_000);

    // Post-company: owner prepays 50,000 guarantee debt -> owner.debtPaidThb includes it, company cash flow stays balanced.
    const co = companyState(500_000, 200_000);
    const coPrepaid = prepayDebt(co, { kind: 'guarantee' }, 50_000).state;
    const { result: rc } = finishDay(coPrepaid);
    expect(rc.startCashThb + rc.cashInThb - rc.cashOutThb).toBe(rc.cashBeforeDebtThb);
    expect(rc.debtPaidThb).toBe(0);
    expect(rc.owner!.debtPaidThb).toBeGreaterThanOrEqual(50_000);
    expect(rc.owner!.principalPaidThb).toBeGreaterThanOrEqual(50_000);
  });
});
