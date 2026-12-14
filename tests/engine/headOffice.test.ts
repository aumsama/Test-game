// AUM2-CHG-146: head office staff, the accounting department, more seats and the company value (Aum 2026-12-03,
// company-phase-design-v4 4.1–4.3, 5.1 and the accounting row of 5.2).
import { describe, expect, it } from 'vitest';
import {
  accountingCapacity,
  accountingFineThb,
  accountingLoanRateDiscountPct,
  addOfficeSeats,
  addSeatsCost,
  availableHqCandidates,
  branchCount,
  cancelHqTraining,
  checkCancelHqTraining,
  checkHireHq,
  checkHqBonus,
  checkRerollHqCandidates,
  checkWithdraw,
  companyNetAssetsThb,
  deptEffectiveLevel,
  deptPoliciesOf,
  effectiveCreditRatePct,
  finishDay,
  fireHqStaff,
  foundCompany,
  giveHqBonus,
  hireHqStaff,
  hqCandidates,
  hqRerollsLeft,
  hqSalaryDueThb,
  hqSalaryThb,
  hqTerminationQuote,
  isHqOnboarded,
  officeRentDueThb,
  processLaborClaims,
  rerollHqCandidates,
  setBranchOrder,
  setDeptPolicies,
  setDividendPct,
  severanceDaysForTenure,
  takeCredit,
  trainHqStaff,
} from '../../src/engine';
import { privatePeFor } from '../../src/config';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState, type HqStaff } from '../../src/state';

/** A founded company with five branches (none open: no manager), 1,000,000 in its cash. */
function company(day = dayOfDate(0, 6, 20)): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day, cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
}
const close = (s: GameState) => finishDay({ ...s, dayStartCashThb: s.cashThb });
const accountant = (over: Partial<HqStaff> = {}): HqStaff => ({
  staffId: 'hq_x', name: 'ก', gender: 'male', department: 'accounting', level: 1, morale: 50, hiredDay: 0, ...over,
});

describe('head office candidates and hiring', () => {
  it('three candidates a day (all 7 departments including operations, AUM2-CHG-181) at levels 1 to 3, hired into free seats', () => {
    const s = company();
    const c = hqCandidates(s);
    expect(c).toHaveLength(3);
    for (const x of c) {
      expect(['accounting', 'purchasing', 'logistics', 'hr', 'marketing', 'operations', 'research']).toContain(x.department);
      expect(x.level).toBeGreaterThanOrEqual(1);
      expect(x.level).toBeLessThanOrEqual(3);
    }
    const hired = hireHqStaff(s, c[0].staffId).state;
    expect(hired.company!.staff).toHaveLength(1);
    expect(checkHireHq(hired, c[0].staffId)).toBe('already_hired');
    const full = { ...hired, company: { ...hired.company!, office: { ...hired.company!.office, seats: 1 } } };
    expect(checkHireHq(full, c[1].staffId)).toBe('no_seat');
    expect(fireHqStaff(hired, c[0].staffId).state.company!.staff).toHaveLength(0);
  });
});

describe('salary, training, bonus and morale', () => {
  it('pays 25,000 + 10,000/level on the month\'s last day, pro-rated by days worked in the first month', () => {
    expect([1, 2, 3, 4, 5].map(hqSalaryThb)).toEqual([25_000, 35_000, 45_000, 55_000, 65_000]);
    const p = accountant({ level: 2, hiredDay: dayOfDate(0, 6, 21) });
    // 21–30 June: 10 of 30 days of 35,000 = 11,667.
    expect(hqSalaryDueThb(p, dayOfDate(0, 6, 30))).toBe(11_667);
    expect(hqSalaryDueThb({ ...p, hiredDay: 0 }, dayOfDate(0, 7, 31))).toBe(35_000);
    const s = company(dayOfDate(0, 6, 30));
    s.company!.staff = [{ ...p, hiredDay: dayOfDate(0, 6, 1) }];
    const { result } = close(s);
    expect(result.hqSalaryThb).toBe(35_000);
    expect(result.operatingCostThb).toBeGreaterThanOrEqual(35_000);
  });

  it('salary the company cannot pay stays owed, morale falls 2 a day and a person quits at 0', () => {
    const s = company(dayOfDate(0, 6, 30));
    s.cashThb = 0;
    s.company!.staff = [accountant({ morale: 3 })];
    let { state } = close(s);
    expect(state.company!.salaryDueThb).toBe(25_000);
    expect(state.company!.staff[0].morale).toBe(1);
    const next = close(state);
    expect(next.state.company!.staff).toHaveLength(0);
    expect(next.result.hqQuit).toEqual(['ก']);
  });

  it('on-the-job training takes 15 days at 2,000/day billed at closing, works at 100%, pauses on low cash and can cancel', () => {
    let s = company(dayOfDate(0, 6, 1));
    s.company!.staff = [accountant()];
    const cashBefore = s.cashThb;
    s = trainHqStaff(s, 'hq_x').state;
    // No upfront deduction when starting training.
    expect(s.cashThb).toBe(cashBefore);
    expect(s.company!.staff[0].trainingDaysLeft).toBe(15);
    // Works at 100% while training.
    expect(accountingCapacity(s)).toBe(10);
    s = giveHqBonus(s, 'hq_x').state;
    expect(checkHqBonus(s, 'hq_x')).toBe('bonus_given');
    expect(s.company!.staff[0].morale).toBe(51);

    // Day 1 closing deducts 2,000 daily training fee and 500 bonus.
    let r = close(s);
    expect(r.result.hqTrainingThb).toBe(2_000);
    expect(r.result.hqBonusThb).toBe(500);
    expect(r.state.company!.staff[0].trainingDaysLeft).toBe(14);

    // Low cash pauses training without deducting or adding to unpaidExpensesThb.
    const dry = { ...r.state, cashThb: 0 };
    const paused = close(dry);
    expect(paused.result.hqTrainingThb).toBeUndefined();
    expect(paused.state.company!.staff[0].trainingDaysLeft).toBe(14);
    expect(paused.state.unpaidExpensesThb).toBe(paused.result.rentThb + paused.result.electricityThb + paused.result.waterThb + paused.result.fuelThb);

    // Cancelling training clears trainingDaysLeft without refund.
    expect(checkCancelHqTraining(r.state, 'hq_x')).toBeNull();
    const cancelled = cancelHqTraining(r.state, 'hq_x').state;
    expect(cancelled.company!.staff[0].trainingDaysLeft).toBeUndefined();
    expect(checkCancelHqTraining(cancelled, 'hq_x')).toBe('not_training');

    // Run remaining 14 days to level up to Lv.2.
    let cur = r.state;
    for (let i = 0; i < 14; i++) cur = close(cur).state;
    expect(cur.company!.staff[0]).toMatchObject({ level: 2 });
    expect(cur.company!.staff[0].trainingDaysLeft).toBeUndefined();
  });
});

describe('accounting department, onboarding and loan rate discount', () => {
  it('one person looks after 10 branches at level 1 and 5 more per level, less below 50 morale, and works 100% while training', () => {
    const s = company();
    expect(accountingFineThb(s)).toBe(10_000);
    s.company!.staff = [accountant({ level: 3 })];
    expect(accountingCapacity(s)).toBe(20);
    s.company!.staff = [accountant({ morale: 20 })];
    expect(accountingCapacity(s)).toBe(4);
    expect(accountingFineThb(s)).toBe(2_000);
    s.company!.staff = [accountant({ trainingDaysLeft: 10 })];
    expect(accountingCapacity(s)).toBe(10);
  });

  it('onboarded accounting (7+ days) covering all branches reduces new company loan rate by 0 / 0.2 / 0.4 / 0.6 / 0.8%', () => {
    const s = company(dayOfDate(0, 6, 20));
    const baseRate = effectiveCreditRatePct(s);
    // Hired today (day - hiredDay = 0 < 7): counts for daily capacity, NOT yet onboarded for loan discount.
    s.company!.staff = [accountant({ level: 5, hiredDay: s.day })];
    expect(isHqOnboarded(s.company!.staff[0], s.day)).toBe(false);
    expect(accountingCapacity(s)).toBe(30);
    expect(accountingLoanRateDiscountPct(s)).toBe(0);
    expect(effectiveCreditRatePct(s)).toBe(baseRate);

    // After 7 days of onboarding: Lv.1..5 discount = 0, 0.2, 0.4, 0.6, 0.8%.
    for (const [lv, expected] of [
      [1, 0],
      [2, 0.2],
      [3, 0.4],
      [4, 0.6],
      [5, 0.8],
    ] as const) {
      s.company!.staff = [accountant({ level: lv, hiredDay: s.day - 7 })];
      expect(deptEffectiveLevel(s, 'accounting', true)).toBe(lv);
      expect(accountingLoanRateDiscountPct(s)).toBe(expected);
      expect(effectiveCreditRatePct(s)).toBe(Math.round((baseRate - expected) * 10) / 10);
    }
    const taken = takeCredit(s, 100_000).result;
    expect(taken.annualRatePct).toBe(Math.round((baseRate - 0.8) * 10) / 10);
  });

  it('accrues the accounting fine daily and settles the rounded total at month end (AUM2-CHG-182)', () => {
    // 1 uncovered day out of 30 in June: roundHalfUp(10,000 / 30) = 333.
    const oneDay = close(company(dayOfDate(0, 6, 30)));
    expect(oneDay.result.accountingFineThb).toBe(333);
    expect(oneDay.state.company!.accountingFineAccruedThb).toBe(0);
    // Mid-month closing accrues without charging yet.
    const mid = close(company(dayOfDate(0, 6, 29)));
    expect(mid.result.accountingFineThb).toBeUndefined();
    expect(mid.state.company!.accountingFineAccruedThb).toBeCloseTo(10_000 / 30);
    // Hiring an accountant on day 30 stops further accrual, so month end pays only day 29's 333 THB.
    mid.state.company!.staff = [accountant()];
    const end = close(mid.state);
    expect(end.result.accountingFineThb).toBe(333);
    expect(end.state.company!.accountingFineAccruedThb).toBe(0);
  });
});

describe('HQ candidate hiding, paid reroll, branchOrder and net assets (AUM2-CHG-182)', () => {
  it('hides hired HQ candidates immediately and supports general (3,000) & targeted (5,000) rerolls up to 3/day', () => {
    let s = company();
    const initial = availableHqCandidates(s);
    expect(initial).toHaveLength(3);
    expect(hqRerollsLeft(s)).toBe(3);

    // Hiring hides the candidate from availableHqCandidates immediately.
    s = hireHqStaff(s, initial[0].staffId).state;
    expect(availableHqCandidates(s)).toHaveLength(2);
    expect(availableHqCandidates(s).some((c) => c.staffId === initial[0].staffId)).toBe(false);

    // General reroll costs 3,000 THB and yields 3 fresh candidates.
    const cash1 = s.cashThb;
    const r1 = rerollHqCandidates(s);
    s = r1.state;
    expect(s.cashThb).toBe(cash1 - 3_000);
    expect(hqRerollsLeft(s)).toBe(2);
    expect(r1.result).toHaveLength(3);
    expect(r1.result[0].staffId).toContain('_r1');

    // Targeted reroll costs 5,000 THB and yields 3 candidates all in the requested department.
    const cash2 = s.cashThb;
    const r2 = rerollHqCandidates(s, 'operations');
    s = r2.state;
    expect(s.cashThb).toBe(cash2 - 5_000);
    expect(hqRerollsLeft(s)).toBe(1);
    expect(r2.result.every((c) => c.department === 'operations')).toBe(true);

    // 3rd reroll uses the last slot; 4th is refused with reroll_limit.
    s = rerollHqCandidates(s, 'hr').state;
    expect(hqRerollsLeft(s)).toBe(0);
    expect(checkRerollHqCandidates(s)).toBe('reroll_limit');

    // Insufficient cash refusal.
    const broke = { ...company(), cashThb: 2_000 };
    expect(checkRerollHqCandidates(broke)).toBe('company_cash');
  });

  it('setBranchOrder stores deduplicated valid branch IDs and appends any omitted branches', () => {
    const s = company();
    const res = setBranchOrder(s, ['branch_4', 'branch_2', 'branch_4', 'nonexistent']);
    expect(res.result).toEqual(['branch_4', 'branch_2', 'branch_1', 'branch_3', 'branch_5']);
    expect(res.state.company!.branchOrder).toEqual(['branch_4', 'branch_2', 'branch_1', 'branch_3', 'branch_5']);
  });

  it('companyNetAssetsThb deducts overdue HQ salaryDueThb', () => {
    const s = company();
    const base = companyNetAssetsThb(s);
    s.company!.salaryDueThb = 45_000;
    expect(companyNetAssetsThb(s)).toBe(base - 45_000);
  });
});

describe('more seats', () => {
  it('cost 3 months\' deposit and 20,000 a seat, and pay rent from the next month', () => {
    const s = company(dayOfDate(0, 6, 1));
    const cost = addSeatsCost(s, 10);
    expect(cost).toEqual({ depositThb: 150_000, equipmentThb: 200_000, totalThb: 350_000 });
    const more = addOfficeSeats(s, 10).state;
    expect(more.company!.office).toMatchObject({ seats: 20, depositThb: 300_000, equipmentThb: 400_000 });
    expect(more.cashThb).toBe(s.cashThb - 350_000);
    expect(officeRentDueThb(more, dayOfDate(0, 6, 30))).toBe(50_000);
    expect(officeRentDueThb(more, dayOfDate(0, 7, 31))).toBe(100_000);
  });
});

describe('company value (design 4.2, AUM2-CHG-228)', () => {
  it('is valued on the 1st: the larger of net assets and average daily profit × 365 × P/E, net assets alone when the average is below 0', () => {
    const s = company(dayOfDate(0, 6, 30));
    s.company!.profitHistory = Array(89).fill(10_000);
    const { state } = close(s);
    expect(state.company!.valuation.day).toBe(dayOfDate(0, 7, 1));
    const avg = state.company!.profitHistory.reduce((a, b) => a + b, 0) / 90;
    expect(state.company!.valuation.valueThb).toBe(
      Math.round(Math.max(companyNetAssetsThb(state), avg * 365 * privatePeFor(branchCount(state)))),
    );
    const loss = company(dayOfDate(0, 6, 30));
    loss.company!.profitHistory = [-5_000];
    const after = close(loss).state;
    expect(after.company!.valuation.valueThb).toBe(Math.max(0, companyNetAssetsThb(after)));
    // No new valuation in the middle of the month.
    const mid = close(company(dayOfDate(0, 6, 20))).state;
    expect(mid.company!.valuation.day).toBe(dayOfDate(0, 6, 20));
  });
});

describe('Company Phase 3: HQ severance, labor claims, salary_due locks and deptPolicies (AUM2-CHG-183)', () => {
  it('computes statutory severance days across all 7 tenure brackets and exact termination quote', () => {
    expect([0, 119, 120, 364, 365, 1094, 1095, 2189, 2190, 3649, 3650, 7299, 7300].map(severanceDaysForTenure)).toEqual([
      0, 0, 30, 30, 90, 90, 180, 180, 240, 240, 300, 300, 400,
    ]);
    // Career year 1, so no inflation applies (AUM2-CHG-229).
    const day = dayOfDate(0, 6, 15);
    const s = company(day);
    // Lv.3 salary = 45,000 THB/month, +10% for the one full year of service (AUM2-CHG-231) = 49,500 -> dailyWage = 1,650;
    // tenure 400 days -> 90 severance days.
    s.company!.staff = [accountant({ staffId: 'hq_senior', level: 3, hiredDay: day - 400 })];
    const q = hqTerminationQuote(s, 'hq_senior');
    expect(q.tenureDays).toBe(400);
    expect(q.accruedSalaryThb).toBe(24_750); // 15 of 30 days in June
    expect(q.noticePayThb).toBe(49_500); // 30 days
    expect(q.severanceDays).toBe(90);
    expect(q.severancePayThb).toBe(148_500);
    expect(q.totalCompensationThb).toBe(198_000);
    expect(q.totalPayWithCompensationThb).toBe(222_750);
    expect(q.potentialFineThb).toBe(99_000); // max(20,000, 50% of 198,000)
  });

  it('fireHqStaff(payCompensation=true) deducts cash and routes any shortfall to salaryDueThb (not unpaidExpensesThb)', () => {
    const day = dayOfDate(0, 6, 15);
    const s = company(day);
    s.cashThb = 10_000;
    s.company!.staff = [accountant({ staffId: 'hq_1', level: 1, hiredDay: day, trainingDaysLeft: 10 })];
    const q = hqTerminationQuote(s, 'hq_1');
    // Hired today: 1 day accrued (roundHalfUp(25000/30) = 833) + 30d notice (25,000) + 0 severance = 25,833.
    expect(q.accruedSalaryThb).toBe(833);
    expect(q.totalCompensationThb).toBe(25_000);
    const { state, result } = fireHqStaff(s, 'hq_1', true);
    expect(state.company!.staff).toHaveLength(0);
    expect(state.cashThb).toBe(0);
    expect(result.paidThb).toBe(10_000);
    expect(result.shortfallThb).toBe(15_833);
    expect(state.company!.salaryDueThb).toBe(15_833);
    expect(state.unpaidExpensesThb ?? 0).toBe(0);
    expect(state.company!.pendingLaborClaims ?? []).toHaveLength(0);
  });

  it('fireHqStaff(payCompensation=false) drops remaining HQ morale by 8 (quits at 0) and queues deterministic 80% labor claims', () => {
    const day = dayOfDate(1, 6, 15);
    let filed = 0;
    let triggerDayChecked = false;
    for (let i = 0; i < 40; i++) {
      const s = company(day);
      s.company!.staff = [
        accountant({ staffId: `hq_target_${i}`, name: `สมชาย ${i}`, level: 1, hiredDay: day - 150 }),
        accountant({ staffId: 'hq_stay', name: 'อยู่ต่อ', morale: 50 }),
        accountant({ staffId: 'hq_low', name: 'กำลังใจต่ำ', morale: 6 }),
      ];
      const { state, result } = fireHqStaff(s, `hq_target_${i}`, false);
      expect(state.company!.staff).toHaveLength(1);
      expect(state.company!.staff[0].morale).toBe(42);
      expect(result.quitNames).toEqual(['กำลังใจต่ำ']);
      if (result.claimFiled) {
        filed += 1;
        const claim = state.company!.pendingLaborClaims![0];
        expect(claim.severanceThb).toBe(result.quote.totalCompensationThb);
        expect(claim.fineThb).toBe(Math.max(20_000, Math.round(result.quote.totalCompensationThb * 0.5)));
        expect(claim.triggerDay).toBeGreaterThanOrEqual(day + 7);
        expect(claim.triggerDay).toBeLessThanOrEqual(day + 30);
        triggerDayChecked = true;
      }
    }
    expect(filed).toBeGreaterThan(20);
    expect(filed).toBeLessThan(40);
    expect(triggerDayChecked).toBe(true);
  });

  it('processLaborClaims enforces payment (shortfall to salaryDueThb), lowers HQ morale by 5, and adds instant news item', () => {
    const day = dayOfDate(1, 7, 10);
    const s = company(day);
    s.cashThb = 15_000;
    s.company!.staff = [accountant({ staffId: 'hq_stay', morale: 40 })];
    s.company!.pendingLaborClaims = [
      {
        claimId: 'claim_1',
        staffId: 'hq_fired',
        staffName: 'สมหญิง',
        department: 'marketing',
        severanceThb: 40_000,
        fineThb: 20_000,
        triggerDay: day,
      },
    ];
    const outcomes = processLaborClaims(s);
    expect(outcomes).toHaveLength(1);
    expect(s.cashThb).toBe(0);
    expect(s.company!.salaryDueThb).toBe(45_000);
    expect(s.company!.staff[0].morale).toBe(35);
    expect(s.company!.pendingLaborClaims).toHaveLength(0);
    expect(s.events!.news!.items).toHaveLength(1);
    expect(s.events!.news!.items[0]).toMatchObject({
      id: 'labor_claim',
      status: 'instant',
      params: {
        employeeName: 'สมหญิง',
        department: 'marketing',
        severanceThb: 40_000,
        fineThb: 20_000,
        totalThb: 60_000,
      },
    });
  });

  it('locks HQ hiring, owner withdrawals, and month-end dividends while salaryDueThb > 0', () => {
    let s = company(dayOfDate(0, 6, 30));
    s = setDividendPct(s, 50).state;
    s.company!.retainedEarningsThb = 200_000;
    s.company!.salaryDueThb = 25_000;
    const cand = hqCandidates(s)[0];
    expect(checkHireHq(s, cand.staffId)).toBe('salary_due');
    expect(checkWithdraw(s, 10_000)).toBe('salary_due');
    // Set cash to 0 so salaryDueThb remains > 0 after closeHeadOfficeBills and dividend is skipped.
    s.cashThb = 0;
    const { result } = close(s);
    expect(result.dividendThb).toBeUndefined();
  });

  it('validates and updates company-wide department policies via setDeptPolicies', () => {
    let s = company();
    expect(deptPoliciesOf(s)).toEqual({
      cashReserveThb: 0,
      hrMinSkillPoints: 0,
      hrAutoTrainStaff: false,
      purchasingStockMode: 'manual',
      marketingInfluencerOnlyProfitable: false,
    });
    s = setDeptPolicies(s, {
      cashReserveThb: 300_000,
      hrMinSkillPoints: 6,
      hrAutoTrainStaff: true,
      purchasingStockMode: 'auto_30',
      marketingInfluencerOnlyProfitable: true,
    }).state;
    expect(deptPoliciesOf(s)).toEqual({
      cashReserveThb: 300_000,
      hrMinSkillPoints: 6,
      hrAutoTrainStaff: true,
      purchasingStockMode: 'auto_30',
      marketingInfluencerOnlyProfitable: true,
    });
    expect(() => setDeptPolicies(s, { cashReserveThb: 123_456 })).toThrow('invalid_policy');
  });
});


describe('private P/E by branch count (AUM2-CHG-228)', () => {
  it('uses 4 / 5 / 6 times profit for 5-14 / 15-29 / 30+ branches', () => {
    expect([5, 14, 15, 29, 30, 300].map(privatePeFor)).toEqual([4, 4, 5, 5, 6, 6]);
  });
});
