// AUM2-CHG-151: playing 7 days at once after registration (company design v1 part 5, v4 part 8; Aum 2026-12-03 21:11 BKK).
import { describe, expect, it } from 'vitest';
import {
  addTruck,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkSkipWeek,
  copyBranchPolicy,
  finishDay,
  foundCompany,
  openShop,
  rentWarehouse,
  runRestOfDay,
  setBranchPolicy,
  setBranchRecipe,
  setProductPrice,
  skipWeek,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Employee, type GameState, type HqStaff } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const emp = (id: string): Employee => ({ employeeId: id, name: `คน ${id}`, gender: 'male', portraitId: 'Male-02', skills: { manage: 3, cook: 3 }, morale: 60, hiredDay: 0 });
const hq = (id: string, department: HqStaff['department'], region?: string): HqStaff => ({
  staffId: id, name: 'ก', gender: 'female', department, level: 5, morale: 60, hiredDay: 0, ...(region ? { region } : {}),
});

/** Before registration: one pork shop with stock for about two days, copied to `n` branches each with a manager. */
function shops(n = 5): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  s.cashThb = 5_000_000;
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_two_door').state;
  s = buyAndInstallEquipment(s, 'cabinet_steel').state;
  s = setBranchRecipe(s, 'pork_skewer_set', { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' }, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  s = buyIngredient(s, 'pork_belly', 6).state;
  s = buyIngredient(s, 'sticky_rice_plain', 8).state;
  s = buyIngredient(s, 'marinade_basic', 2).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 3).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 3).state;
  s.branch.employees = [emp('e1')];
  s.branch.manager = 'e1';
  s.otherBranches = Array.from({ length: n - 1 }, (_, i) => ({ ...structuredClone(s.branch), branchId: `branch_${i + 2}`, shopName: `ร้าน ${i + 2}`, employees: [emp(`e${i + 2}`)], manager: `e${i + 2}` }));
  return { ...s, day: dayOfDate(0, 8, 1), cashThb: 5_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: n - 1 } };
}

/** A company whose purchasing and logistics keep every branch stocked. */
function company(n = 5): GameState {
  let s = foundCompany(shops(n), { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
  // No incident card in these runs (they would stop the run); incidents have their own tests.
  s.company!.incidents = { pending: null, effects: [], hedges: [], chains: [], lastIncidentDay: 1_000_000 };
  s.company!.staff = [hq('a', 'accounting'), hq('p', 'purchasing'), hq('l', 'logistics', 'bangkok')];
  s = rentWarehouse(s, 'bangkok').state;
  s = addTruck(s, 'bangkok', false).state;
  s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 6, 'ing:sticky_rice_plain': 8, 'ing:marinade_basic': 2, 'pkg:packaging_box_foam_t1': 3, 'pkg:packaging_bag_thin_plastic_t1': 3 } }).state;
  return copyBranchPolicy(s, 'branch_1', s.otherBranches!.map((b) => b.branchId)).state;
}

describe('the 7-day button', () => {
  it('needs a company, the morning, no wage request waiting and every branch ready to open', () => {
    expect(checkSkipWeek(shops())).toBe('no_company');
    const s = company();
    expect(checkSkipWeek(s)).toBeNull();
    const noManager = structuredClone(s);
    noManager.otherBranches![1].manager = null;
    expect(checkSkipWeek(noManager)).toBe('branches');
    expect(checkSkipWeek(openShop(s).state)).toBe('day_started');
    const asked = structuredClone(s);
    asked.events = { ...(asked.events ?? { list: [] }), wageRequest: { day: s.day, employeeId: 'e2', storyIndex: 0 } } as GameState['events'];
    expect(checkSkipWeek(asked)).toBe('wage_request');
  });
});

describe('a 7-day run', () => {
  it('plays 7 normal days: the same money, EXP and day as playing them one by one', () => {
    const s = company();
    const week = skipWeek(s);
    let byDay = s;
    for (let i = 0; i < 7; i++) byDay = finishDay(runRestOfDay(openShop(byDay).state)).state;
    expect(week.day).toBe(s.day + 7);
    expect(week.cashThb).toBe(byDay.cashThb);
    expect(week.progress).toEqual(byDay.progress);
    expect(week.lastReport).toEqual(byDay.lastReport);
    const w = week.lastWeek!;
    expect(w.stop).toBeNull();
    expect(w.days.map((d) => d.day)).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => s.day + i));
    expect(w.days.every((d) => d.revenueThb > 0)).toBe(true);
    expect(w.topBranches).toHaveLength(3);
    expect(w.expTotal).toBeGreaterThan(500); // the registration goal (500) plus 10 a day at least
    expect(w.levelBefore).toBe(20);
  });

  it('stops the next morning when a branch cannot open, and says which and why', () => {
    // Nobody buys stock: the shops run out after a couple of days.
    let s = foundCompany(shops(), { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
    s = skipWeek(s);
    const w = s.lastWeek!;
    expect(w.days.length).toBeLessThan(7);
    expect(w.stop?.reason).toBe('branches');
    expect(w.stop?.branches?.[0]).toMatchObject({ branchId: 'branch_1', refusal: 'no_stock' });
    expect(w.stop?.branchCount).toBe(5);
  });

  it('stops when the company cannot pay what it owes', () => {
    const s = company();
    s.cashThb = 0;
    s.company!.salaryDueThb = 50_000;
    const w = skipWeek(s).lastWeek!;
    expect(w.days).toHaveLength(1);
    expect(w.stop?.reason).toBe('money');
  });

  it('records labor_claim instant orders in WeekReport.events and stops with money if cash falls short (AUM2-CHG-183)', () => {
    const s = company();
    s.company!.pendingLaborClaims = [
      {
        claimId: 'claim_wk',
        staffId: 'hq_old',
        staffName: 'อดีตพนักงาน',
        department: 'hr',
        severanceThb: 5_000_000,
        fineThb: 2_500_000,
        triggerDay: s.day + 1,
      },
    ];
    const after = skipWeek(s);
    const w = after.lastWeek!;
    expect(w.days).toHaveLength(1);
    expect(w.events.some((e) => e.id === 'labor_claim')).toBe(true);
    expect(w.stop?.reason).toBe('money');
    expect(after.company!.salaryDueThb).toBeGreaterThan(0);
  });
});

