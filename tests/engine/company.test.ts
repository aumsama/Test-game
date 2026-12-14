// AUM2-CHG-143: company registration — conditions, DBD fees, head office, the player as CEO, the one-time move of
// FOOD/SER/END points and the head office rent at month end (Aum 2026-12-03, company-phase-design-v4 part 2).
import { describe, expect, it } from 'vitest';
import {
  addSkillPoint,
  assignPlayerManager,
  branchesLosingManager,
  checkFoundCompany,
  checkMoveSkillPoint,
  companyConditions,
  finishDay,
  finishSkillMove,
  foundCompany,
  minimumCompanyCashThb,
  moveSkillPoint,
  netWorthThb,
  officeRentDueThb,
  playerBranchIdOf,
  progressOf,
  registrationCost,
  registrationFeeThb,
  switchBranch,
} from '../../src/engine';
import { COMPANY_MEMORANDUM_FEE, COMPANY_REGISTRATION_FEE } from '../../src/config';
import { dayOfDate } from '../../src/engine/calendar';
import { businessGrossAssetsThb, companyNetAssetsThb } from '../../src/engine/company';
import { createNewGameState, type GameState } from '../../src/state';

const PLAYER = 'player';

/** Lv. 20, five branches, the player managing branch 1, and enough cash. */
function readyCareer(over: Partial<GameState> = {}): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = PLAYER;
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  return { ...s, cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 }, ...over };
}

describe('registration costs (design 2.2, DBD rates)', () => {
  it('fees go by each 100,000 of capital with a lowest and highest amount', () => {
    expect(registrationFeeThb(COMPANY_MEMORANDUM_FEE, 1_000_000)).toBe(500);
    expect(registrationFeeThb(COMPANY_REGISTRATION_FEE, 1_000_000)).toBe(5_000);
    expect(registrationFeeThb(COMPANY_MEMORANDUM_FEE, 5_000_000)).toBe(2_500);
    expect(registrationFeeThb(COMPANY_REGISTRATION_FEE, 5_000_000)).toBe(25_000);
    expect(registrationFeeThb(COMPANY_MEMORANDUM_FEE, 100_000_000)).toBe(25_000);
    expect(registrationFeeThb(COMPANY_REGISTRATION_FEE, 100_000_000)).toBe(250_000);
  });

  it('the smallest company (1,000,000 capital, 10 seats) pays 315,500 and needs 1,315,500 cash', () => {
    const c = registrationCost(readyCareer(), 1_000_000, 10);
    expect(c).toMatchObject({
      memorandumFeeThb: 500,
      registrationFeeThb: 5_000,
      advisorFeeThb: 20_000,
      officeDepositThb: 150_000,
      officeEquipmentThb: 200_000,
      paidThb: 375_500,
      cashNeededThb: 1_375_500,
      rentPerMonthThb: 50_000,
      shares: 100_000,
    });
  });

  it('NEG lowers the office deposit and ADM lowers the rent, 5% per point', () => {
    const c = registrationCost(readyCareer({ traits: { ...readyCareer().traits, NEG: 2, ADM: 3 } }), 1_000_000, 20);
    expect(c.officeDepositThb).toBe(270_000);
    expect(c.rentPerMonthThb).toBe(85_000);
    expect(c.officeEquipmentThb).toBe(400_000);
  });
});

describe('conditions (design 2.1)', () => {
  it('needs Lv. 20, five branches, the cash for the smallest company and nothing past due', () => {
    expect(companyConditions(readyCareer()).allMet).toBe(true);
    const low = companyConditions(readyCareer({ progress: { level: 19, exp: 0, points: 0, milestones: [], branchesRewarded: 0 } }));
    expect(low.level).toEqual({ ok: false, have: 19, need: 20 });
    const four = readyCareer();
    four.otherBranches = four.otherBranches!.slice(0, 3);
    expect(companyConditions(four).branches).toEqual({ ok: false, have: 4, need: 5 });
    const poor = companyConditions(readyCareer({ cashThb: 1_375_499 }));
    expect(poor.cash).toEqual({ ok: false, have: 1_375_499, need: 1_375_500 });
    const late = readyCareer();
    late.loan = { ...late.loan!, pastDuePrincipalThb: 100 };
    expect(companyConditions(late).noOverdue.ok).toBe(false);
    expect(minimumCompanyCashThb(readyCareer())).toBe(1_375_500);
  });

  it('refuses a missing name, capital off the 100,000 steps, seats off the 10 steps, or too little cash', () => {
    const s = readyCareer();
    expect(checkFoundCompany(s, { name: ' ', capitalThb: 1_000_000, seats: 10 })).toBe('name');
    expect(checkFoundCompany(s, { name: 'ก', capitalThb: 900_000, seats: 10 })).toBe('capital');
    expect(checkFoundCompany(s, { name: 'ก', capitalThb: 1_050_000, seats: 10 })).toBe('capital');
    expect(checkFoundCompany(s, { name: 'ก', capitalThb: 1_000_000, seats: 15 })).toBe('seats');
    expect(checkFoundCompany(s, { name: 'ก', capitalThb: 1_700_000, seats: 10 })).toBe('cash');
    expect(checkFoundCompany(s, { name: 'ก', capitalThb: 1_600_000, seats: 10 })).toBeNull();
  });
});

describe('founding the company', () => {
  it('counts all branch deposits in gross assets regardless of the selected branch or debts', () => {
    const career = readyCareer();
    career.branch.depositThb = 12_000;
    career.otherBranches![0].depositThb = 25_000;
    career.unpaidExpensesThb = 8_000;

    expect(businessGrossAssetsThb(career)).toBe(2_037_000);
    expect(businessGrossAssetsThb(switchBranch(career, 'branch_2').state)).toBe(2_037_000);

    const { state } = foundCompany(career, { name: 'สยามฟู้ด', capitalThb: 1_000_000, seats: 10 });
    state.unpaidExpensesThb = 8_000;
    expect(businessGrossAssetsThb(state)).toBe(1_387_000);
    expect(companyNetAssetsThb(state)).toBe(1_379_000);
    expect(businessGrossAssetsThb(switchBranch(state, 'branch_2').state)).toBe(1_387_000);
  });

  it('pays the costs, moves the capital into the company\'s cash, makes the office an asset and the player CEO', () => {
    const s = readyCareer();
    expect(branchesLosingManager(s).map((b) => b.branchId)).toEqual(['branch_1']);
    const worthBefore = netWorthThb(s);
    const { state, result } = foundCompany(s, { name: '  สยามฟู้ด  ', capitalThb: 1_000_000, seats: 10 });
    // The company's cash is the capital; the rest is the owner's (AUM2-CHG-144).
    expect(state.cashThb).toBe(1_000_000);
    expect(state.company!.ownerCashThb).toBe(2_000_000 - 375_500 - 1_000_000);
    expect(state.company).toMatchObject({
      name: 'สยามฟู้ด',
      foundedDay: s.day,
      capitalThb: 1_000_000,
      shareParThb: 10,
      shareholders: [{ holderId: 'player', shares: 100_000 }],
      office: { seats: 10, depositThb: 150_000, equipmentThb: 200_000 },
      skillMove: 'open',
    });
    expect(result.paidThb).toBe(375_500);
    // Only the fees and the advisor leave the net worth; the deposit and the desks stay as assets.
    expect(netWorthThb(state)).toBe(worthBefore - 25_500);
    expect(state.branch.manager).toBeNull();
    expect(playerBranchIdOf(state)).toBeNull();
    expect(state.ledger.at(-1)).toMatchObject({ type: 'company_founded', cashOutThb: 375_500, assetInThb: 350_000 });
    expect(checkFoundCompany(state, { name: 'อีก', capitalThb: 1_000_000, seats: 10 })).toBe('exists');
  });

  it('a CEO cannot take a manager\'s post', () => {
    const { state } = foundCompany(readyCareer(), { name: 'ก', capitalThb: 1_000_000, seats: 10 });
    expect(() => assignPlayerManager(state)).toThrow('ceo');
  });
});

describe('head office rent (design 2.2)', () => {
  it('is paid on the last day of each month; the founding month pays only its days', () => {
    const s = readyCareer();
    s.day = dayOfDate(0, 1, 22);
    const { state } = foundCompany(s, { name: 'ก', capitalThb: 1_000_000, seats: 10 });
    expect(officeRentDueThb(state, dayOfDate(0, 1, 30))).toBe(0);
    // 22–31 January: 10 of 31 days.
    expect(officeRentDueThb(state, dayOfDate(0, 1, 31))).toBe(Math.round((50_000 * 10) / 31));
    expect(officeRentDueThb(state, dayOfDate(0, 2, 28))).toBe(50_000);
    expect(officeRentDueThb(readyCareer(), dayOfDate(0, 2, 28))).toBe(0);
    // ADM put in after registration lowers the next rent.
    expect(officeRentDueThb({ ...state, traits: { ...state.traits, ADM: 2 } }, dayOfDate(0, 2, 28))).toBe(45_000);
  });

  it('shows on the Daily Summary and counts in the day\'s costs', () => {
    const s = readyCareer();
    s.day = dayOfDate(0, 2, 1);
    let { state } = foundCompany(s, { name: 'ก', capitalThb: 1_000_000, seats: 10 });
    state = { ...state, day: dayOfDate(0, 2, 28), dayStartCashThb: state.cashThb };
    const { result } = finishDay(state);
    expect(result.officeRentThb).toBe(50_000);
    expect(result.operatingCostThb).toBeGreaterThanOrEqual(50_000);
    const quiet = finishDay({ ...state, day: dayOfDate(0, 2, 27) }).result;
    expect(quiet.officeRentThb).toBeUndefined();
  });
});

describe('moving FOOD, SER and END points once (design 3.6)', () => {
  it('takes points out of those three only, back into the points to put anywhere, until confirmed', () => {
    const before = readyCareer();
    expect(checkMoveSkillPoint(before, 'FOOD')).toBe('no_company');
    let { state } = foundCompany(before, { name: 'ก', capitalThb: 1_000_000, seats: 10 });
    expect(checkMoveSkillPoint(state, 'PROC')).toBe('not_movable');
    state = moveSkillPoint(state, 'FOOD').state;
    state = moveSkillPoint(state, 'END').state;
    state = moveSkillPoint(state, 'END').state;
    expect(state.traits).toMatchObject({ FOOD: 3, END: 0 });
    expect(checkMoveSkillPoint(state, 'END')).toBe('empty');
    expect(progressOf(state).points).toBe(3);
    state = addSkillPoint(state, 'PROC').state;
    expect(progressOf(state).points).toBe(2);
    state = finishSkillMove(state).state;
    expect(state.company!.skillMove).toBe('done');
    expect(checkMoveSkillPoint(state, 'SER')).toBe('move_done');
    expect(() => finishSkillMove(state)).toThrow('move_done');
  });
});
