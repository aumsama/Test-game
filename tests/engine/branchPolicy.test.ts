// AUM2-CHG-147: branch policies, the HR department, the marketing department and the CEO's LEAD (Aum 2026-12-03,
// company-phase-design-v4 part 6, the HR / marketing rows of 5.2 and 2.3).
import { describe, expect, it } from 'vitest';
import {
  PLAYER_PERSON_ID,
  buyAndInstallEquipment,
  buyIngredient,
  checkOpenDay,
  checkSkipWeek,
  employeeCandidates,
  fireEmployee,
  hourlyProductionCapacity,
  moveEmployee,
  operatorCountOf,
  setStations,
  buyPackaging,
  ceoLeadPoints,
  checkPolicyChange,
  copyBranchPolicy,
  coveredBranchIds,
  finishDay,
  foundCompany,
  hqTrainingCostThb,
  hrAgrees,
  marketingBoost,
  marketingOf,
  openMenu,
  policyOf,
  preparationWasteRate,
  runDepartmentsMorning,
  setBranchOrder,
  setBranchPolicy,
  setBranchRecipe,
  setDeptPolicies,
  setMarketing,
  setPolicyHours,
  setProductPrice,
  skillPoints,
  switchBranch,
  wageOf,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type Employee, type GameState, type HqStaff } from '../../src/state';

const PORK = 'pork_skewer_set';
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

function worker(id: string, skills: Employee['skills'], over: Partial<Employee> = {}): Employee {
  return { employeeId: id, name: `คน ${id}`, gender: 'male', portraitId: 'Male-01', skills, morale: 50, hiredDay: 0, ...over };
}

/** A registered company with five pork branches; branch 1 can sell (grill, stock, a manager), the others are copies. */
function company(traits: Partial<GameState['traits']> = {}): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0, ...traits } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 20).state;
  s = buyIngredient(s, 'sticky_rice_plain', 10).state;
  s = buyIngredient(s, 'marinade_basic', 2).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(s, PORK, { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' }, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
  s = setProductPrice(s, PORK, 45).state;
  s.branch.employees = [worker('m1', { manage: 2, cook: 1 })];
  const extra = (n: number): Branch => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, employees: [], manager: null });
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day: dayOfDate(0, 6, 10), cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  const founded = foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
  founded.branch.manager = 'm1';
  return founded;
}

const hq = (department: HqStaff['department'], over: Partial<HqStaff> = {}): HqStaff => ({
  staffId: `hq_${department}`, name: 'ก', gender: 'female', department, level: 1, morale: 50, hiredDay: 0, ...over,
});
const branch = (s: GameState, id: string) => (s.branch.branchId === id ? s.branch : s.otherBranches!.find((b) => b.branchId === id)!);

describe('branch policies', () => {
  it('every branch gets a policy at registration that matches what it does today', () => {
    const s = company();
    for (const id of ['branch_1', 'branch_2', 'branch_5']) {
      const p = branch(s, id).policy!;
      expect(p.closedMenus).toEqual([]);
      expect(p.maxWageThb).toBeNull();
      expect(p.marketing.flyer).toBe(false);
    }
    expect(branch(s, 'branch_1').policy!.staffTarget).toBe(1);
    expect(branch(s, 'branch_2').policy!.staffTarget).toBe(0);
  });

  it('a menu the policy closes is not sold at that branch', () => {
    const s = company();
    s.branch.manager = 'm1';
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 2 })];
    expect(openMenu(s).map((m) => m.productId)).toEqual([PORK]);
    const closed = setBranchPolicy(s, 'branch_1', { closedMenus: [PORK] }).state;
    expect(openMenu(closed)).toEqual([]);
    expect(checkPolicyChange(s, 'branch_1', { closedMenus: ['nothing'] })).toBe('bad_menu');
    expect(checkPolicyChange(s, 'branch_1', { staffTarget: 99 })).toBe('bad_staff');
  });

  it('sets hours inside the allowed hours and copies a policy to other branches', () => {
    let s = company();
    s = setPolicyHours(s, 'branch_1', 9, 18).state;
    expect(branch(s, 'branch_1').schedule).toEqual({ open: 9, close: 18 });
    expect(() => setPolicyHours(s, 'branch_1', 5, 18)).toThrow();
    s = setBranchPolicy(s, 'branch_1', { staffTarget: 1, maxWageThb: 700, marketing: { flyer: true } }).state;
    branch(s, 'branch_3').allowedHours = { open: 10, close: 22 };
    const r = copyBranchPolicy(s, 'branch_1', ['branch_2', 'branch_3']);
    expect(r.result.copied).toBe(2);
    expect(branch(r.state, 'branch_2').policy!).toMatchObject({ staffTarget: 1, maxWageThb: 700, marketing: { flyer: true } });
    expect(branch(r.state, 'branch_2').schedule).toEqual({ open: 9, close: 18 });
    expect(branch(r.state, 'branch_3').schedule).toEqual({ open: 10, close: 18 });
    expect(branch(r.state, 'branch_4').policy!.staffTarget).toBe(0);
  });
});

describe('HR department', () => {
  it('looks after as many branches as its people can, in branch order', () => {
    const s = company();
    expect(coveredBranchIds(s, 'hr')).toEqual([]);
    s.company!.staff = [hq('hr', { morale: 10 })];
    // Level 1 covers 10 branches at full morale; morale 10 of 50 gives a fifth: 2.
    expect(coveredBranchIds(s, 'hr')).toEqual(['branch_1', 'branch_2']);
  });

  it('hires the best candidates up to the policy and fills an empty manager post each morning', () => {
    let s = company();
    s = setBranchPolicy(s, 'branch_2', { staffTarget: 1 }).state;
    s = setBranchPolicy(s, 'branch_3', { staffTarget: 1 }).state;
    s.company!.staff = [hq('hr', { morale: 10 })];
    runDepartmentsMorning(s, null);
    const b2 = branch(s, 'branch_2');
    // One hired into the one open slot, made manager (the post was empty), then one more hired for the freed slot.
    expect(b2.employees).toHaveLength(2);
    expect(b2.manager).not.toBeNull();
    const mgr = b2.employees!.find((e) => e.employeeId === b2.manager)!;
    const hiredHere = s.company!.deptToday!.hired.filter((h) => h.branchId === 'branch_2');
    expect(hiredHere).toHaveLength(2);
    expect(mgr.name).toBe(hiredHere[0].name);
    // Branch 3 is beyond what HR looks after.
    expect(branch(s, 'branch_3').employees).toHaveLength(0);
    expect(s.company!.deptToday!.managers).toEqual([{ name: mgr.name, branchId: 'branch_2' }]);
  });

  it('agrees to a wage request only up to the policy\'s highest wage', () => {
    let s = company();
    const e = s.branch.employees![0];
    const wage = wageOf(s, e);
    expect(hrAgrees(s, e)).toBe(true);
    s = setBranchPolicy(s, 'branch_1', { maxWageThb: wage + 50 }).state;
    expect(hrAgrees(s, e)).toBe(true);
    s = setBranchPolicy(s, 'branch_1', { maxWageThb: wage + 49 }).state;
    expect(hrAgrees(s, e)).toBe(false);
  });
});

describe('marketing department', () => {
  it('keeps the policy running at the branches it covers and hires a new influencer when one ends', () => {
    let s = company();
    s = setBranchPolicy(s, 'branch_1', { marketing: { flyer: true, influencer: true } }).state;
    s = setBranchPolicy(s, 'branch_2', { marketing: { socialAds: true } }).state;
    // Nobody in marketing yet: the policy waits.
    expect(marketingOf(s).flyer).toBe(false);
    s.company!.staff = [hq('marketing', { morale: 5 })];
    expect(coveredBranchIds(s, 'marketing')).toEqual(['branch_1']);
    const cash = s.cashThb;
    runDepartmentsMorning(s, null);
    expect(marketingOf(s).flyer).toBe(true);
    expect(marketingOf(s).influencerDaysLeft).toBeGreaterThan(0);
    expect(s.cashThb).toBeLessThan(cash);
    expect(s.company!.deptToday!.influencers).toEqual(['branch_1']);
    expect(branch(s, 'branch_2').marketing?.socialAds ?? false).toBe(false);
    // A change on a covered branch reaches it at once.
    s = setBranchPolicy(s, 'branch_1', { marketing: { flyer: false } }).state;
    expect(marketingOf(s).flyer).toBe(false);
  });

  it('a change on the branch\'s own marketing screen is also its policy', () => {
    let s = company();
    s = setMarketing(s, { flyer: true }).state;
    expect(policyOf(s, 'branch_1').marketing.flyer).toBe(true);
    s = switchBranch(s, 'branch_2').state;
    expect(policyOf(s, 'branch_2').marketing.flyer).toBe(false);
  });
});

describe('the CEO\'s LEAD (design 2.3)', () => {
  it('raises head office morale by 1 a day per point and lowers head office daily training fee by 5% a point', () => {
    const s = company({ LEAD: 4 });
    expect(ceoLeadPoints(s)).toBe(4);
    // 2,000/day × (1 - 4 × 0.05) = 1,600/day (AUM2-CHG-181).
    expect(hqTrainingCostThb(s)).toBe(1_600);
    s.company!.staff = [hq('accounting', { morale: 40 })];
    const next = finishDay({ ...s, dayStartCashThb: s.cashThb }).state;
    // No profit (nothing opened) and no salary owed: only the CEO's +4.
    expect(next.company!.staff[0].morale).toBe(44);
  });
});

describe('HR, marketing and operations Lv.1-5 quality bonuses (AUM2-CHG-181)', () => {
  it('HR lifts starting morale of newly hired shop candidates to 50/54/58/62/66 in covered branches', () => {
    const s = company();
    for (const [lv, expected] of [[1, 50], [2, 54], [3, 58], [4, 62], [5, 66]] as const) {
      s.company!.staff = [hq('hr', { level: lv })];
      expect(employeeCandidates(s)[0].morale).toBe(expected);
    }
    // Uncovered branch stays at 50 morale.
    s.company!.staff = [hq('hr', { level: 5, morale: 5 })]; // covers floor(30 * 0.1) = 3 branches (branch_1..3)
    const b4 = switchBranch(s, 'branch_4').state;
    expect(employeeCandidates(b4)[0].morale).toBe(50);
  });

  it('marketing adds +0/+3/+6/+9/+12% to marketingBoost in covered branches only', () => {
    const s = company({ MKT: 2 }); // base 1.10
    expect(marketingBoost(s)).toBeCloseTo(1.1);
    for (const [lv, add] of [[1, 0], [2, 0.03], [3, 0.06], [4, 0.09], [5, 0.12]] as const) {
      s.company!.staff = [hq('marketing', { level: lv })];
      expect(marketingBoost(s)).toBeCloseTo(1.1 + add);
    }
    s.company!.staff = [hq('marketing', { level: 5, morale: 5 })]; // covers 3 branches
    const b4 = switchBranch(s, 'branch_4').state;
    expect(marketingBoost(b4)).toBeCloseTo(1.1);
  });

  it('operations reduces remaining prep waste (5-30%) and daily equipment+counter depreciation (5-25%) in covered branches', () => {
    const s = company();
    const baseWaste = preparationWasteRate(s);
    const baseWasteB4 = preparationWasteRate(switchBranch(s, 'branch_4').state);
    expect(baseWaste).toBeGreaterThan(0);
    for (const [lv, pct] of [[1, 5], [2, 10], [3, 15], [4, 20], [5, 30]] as const) {
      s.company!.staff = [hq('operations', { level: lv })];
      expect(preparationWasteRate(s)).toBeCloseTo(baseWaste * (1 - pct / 100));
    }
    // Uncovered branch keeps its own base prep waste.
    s.company!.staff = [hq('operations', { level: 5, morale: 5 })]; // covers 3 branches
    expect(preparationWasteRate(switchBranch(s, 'branch_4').state)).toBeCloseTo(baseWasteB4);

    // Equipment + counter depreciation reduction at Lv.5 (-25%) vs no operations.
    let withCounters = company();
    withCounters = buyAndInstallEquipment(withCounters, 'fridge_commercial_kitchen').state;
    const counter = () => [{ id: 'c1', x: 0, y: 0, originalPurchasePriceThb: 2_500, bookValueThb: 2_500, accumulatedDepreciationThb: 0 }];
    withCounters.branch.shop40Counters = counter();
    branch(withCounters, 'branch_4').installedEquipment = structuredClone(withCounters.branch.installedEquipment);
    branch(withCounters, 'branch_4').shop40Counters = counter();
    const baseDep = finishDay({ ...structuredClone(withCounters), dayStartCashThb: withCounters.cashThb }).result.branches![0].depreciationThb;
    const opsState = structuredClone(withCounters);
    opsState.company!.staff = [hq('operations', { level: 5 })];
    const opsDep = finishDay({ ...opsState, dayStartCashThb: opsState.cashThb }).result.branches![0].depreciationThb;
    expect(opsDep).toBeLessThan(baseDep);
    // Uncovered branch_4 gets full depreciation while covered branch_1 gets reduced depreciation (ops morale 5 -> covers 3 branches, eff Lv.1 -> -5%).
    const partialOps = structuredClone(withCounters);
    partialOps.company!.staff = [hq('operations', { level: 5, morale: 5 })];
    const partialRes = finishDay({ ...partialOps, dayStartCashThb: partialOps.cashThb }).result.branches!;
    expect(partialRes[0].depreciationThb).toBeLessThan(partialRes[3].depreciationThb);
  });
});

describe('HR fills machines that lost their people (bugfix D1)', () => {
  const grills = (s: GameState) => s.branch.installedEquipment.filter((e) => e.equipmentId === 'grill_iron').map((e) => e.instanceId);
  /** Branch 1 with its duties set by the player at the grill, then the player became CEO; HR looks after it. */
  function ceoBranch(): GameState {
    const s = company();
    const [g] = grills(s);
    s.branch.stations = { [g]: [PLAYER_PERSON_ID] };
    s.branch.employees = [];
    s.branch.manager = null;
    s.company!.staff = [hq('hr')];
    return s;
  }

  it('after registration HR hires and someone takes the grill the player left; the shop can open', () => {
    const s = ceoBranch();
    const [g] = grills(s);
    expect(operatorCountOf(s)).toEqual(new Map([[g, []]]));
    runDepartmentsMorning(s, null);
    expect(s.branch.employees!.length).toBeGreaterThan(0);
    expect(s.branch.stations![g]).toHaveLength(1);
    expect(s.branch.stations![g][0]).not.toBe(PLAYER_PERSON_ID);
    expect((operatorCountOf(s) as Map<string, string[]>).get(g)).toHaveLength(1);
    expect(checkOpenDay(s)).toBeNull();
    expect(hourlyProductionCapacity(s.branch, 'grill', operatorCountOf(s))).toBeGreaterThan(0);
    expect(s.branch.vacatedStations).toBeUndefined();
  });

  it('a grill the player left empty on purpose stays empty', () => {
    let s = ceoBranch();
    s = buyAndInstallEquipment(s, 'grill_iron').state;
    const [g, g2] = grills(s);
    s.branch.stations = { [g]: [PLAYER_PERSON_ID], [g2]: [] };
    runDepartmentsMorning(s, null);
    expect(s.branch.stations![g]).toHaveLength(1);
    expect(s.branch.stations![g2]).toEqual([]);
  });

  it('a person who quits or moves leaves a machine HR fills from the staff there', () => {
    const s = company();
    const [g] = grills(s);
    s.company!.staff = [hq('hr')];
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 2 }), worker('c2', { cook: 1 })];
    s.branch.stations = { [g]: ['c1'] };
    // c1 moves to branch 2.
    const moved = moveEmployee(s, 'c1', 'branch_2').state;
    expect(moved.branch.stations![g]).toEqual([]);
    expect(moved.branch.vacatedStations).toEqual([g]);
    runDepartmentsMorning(moved, null);
    expect(moved.branch.stations![g]).toHaveLength(1);
    expect(['m1', 'c2']).toContain(moved.branch.stations![g][0]);
  });

  it('someone off sick or in training keeps their name on the duty list', () => {
    const s = company();
    const [g] = grills(s);
    s.company!.staff = [hq('hr')];
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 2 }, { trainingDaysLeft: 2, trainingSkill: 'cook' })];
    s.branch.stations = { [g]: ['c1'] };
    runDepartmentsMorning(s, null);
    expect(s.branch.stations![g]).toEqual(['c1']);
  });

  it('a branch HR does not look after keeps its duty list as it was', () => {
    const s = ceoBranch();
    const [g] = grills(s);
    s.company!.staff = [];
    runDepartmentsMorning(s, null);
    expect(s.branch.stations![g]).toEqual([PLAYER_PERSON_ID]);
  });

  it('running the morning again adds nobody twice and never more than the machine takes', () => {
    const s = ceoBranch();
    const [g] = grills(s);
    runDepartmentsMorning(s, null);
    const once = structuredClone(s.branch.stations);
    runDepartmentsMorning(s, null);
    expect(s.branch.stations).toEqual(once);
    expect(new Set(s.branch.stations![g]).size).toBe(s.branch.stations![g].length);
  });

  it('setting duties by hand clears the mark: what the player leaves empty is their choice', () => {
    const s = company();
    const [g] = grills(s);
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 2 })];
    s.branch.stations = { [g]: ['c1'] };
    const fired = fireEmployee(s, 'c1').state;
    expect(fired.branch.vacatedStations).toEqual([g]);
    expect(setStations(fired, 'm1', []).state.branch.vacatedStations).toBeUndefined();
  });
});

describe('HR finds a manager when the staff target is 0 (bugfix D2)', () => {
  /** Branch 2 runs on a manager alone (target 0) and the manager has left. */
  function managerLeft(): GameState {
    const s = company();
    s.company!.staff = [hq('hr')];
    return s;
  }

  it('hires one candidate straight into the manager post: 1 manager, 0 ordinary employees', () => {
    const s = managerLeft();
    expect(policyOf(s, 'branch_2').staffTarget).toBe(0);
    runDepartmentsMorning(s, null);
    const b2 = branch(s, 'branch_2');
    expect(b2.employees).toHaveLength(1);
    expect(b2.manager).toBe(b2.employees![0].employeeId);
    expect(s.company!.deptToday!.hired.filter((h) => h.branchId === 'branch_2')).toHaveLength(1);
    expect(s.company!.deptToday!.managers.filter((h) => h.branchId === 'branch_2')).toHaveLength(1);
    expect(s.ledger.filter((e) => e.branchId === 'branch_2' && e.type === 'hr_hired')).toHaveLength(1);
    expect(s.ledger.filter((e) => e.branchId === 'branch_2' && e.type === 'hr_manager')).toHaveLength(1);
  });

  it('promotes someone already there instead, and leaves a branch with a manager alone', () => {
    const s = managerLeft();
    branch(s, 'branch_2').employees = [worker('x1', { manage: 1 })];
    branch(s, 'branch_3').employees = [worker('x2', { manage: 1 })];
    branch(s, 'branch_3').manager = 'x2';
    runDepartmentsMorning(s, null);
    expect(branch(s, 'branch_2').manager).toBe('x1');
    expect(branch(s, 'branch_2').employees).toHaveLength(1);
    expect(branch(s, 'branch_3').employees).toHaveLength(1);
    expect(s.company!.deptToday!.hired.filter((h) => h.branchId === 'branch_2' || h.branchId === 'branch_3')).toEqual([]);
  });

  it('with no candidate left, or outside what HR covers, the post stays empty', () => {
    const s = managerLeft();
    s.company!.staff = [hq('hr', { morale: 5 })];
    expect(coveredBranchIds(s, 'hr')).toEqual(['branch_1']);
    runDepartmentsMorning(s, null);
    expect(branch(s, 'branch_2').manager).toBeNull();
    // Every candidate of the day already hired elsewhere.
    const t = managerLeft();
    const view = switchBranch(t, 'branch_2').state;
    const people = employeeCandidates(view);
    branch(t, 'branch_4').employees = people.map((p) => ({ ...p }));
    runDepartmentsMorning(t, null);
    expect(branch(t, 'branch_2').manager).toBeNull();
  });
});

describe('wage requests go to the branch that really decides (bugfix B3)', () => {
  /** CEO career: branch 1 run by employee manager m1 with low morale; find a morning m1 asks. */
  function askingMorning(withHr: boolean): { before: GameState; after: GameState } {
    for (let d = 0; d < 40; d++) {
      const s = company();
      s.branch.employees = [worker('m1', { manage: 2, cook: 1 }, { morale: 20 })];
      s.branch.manager = 'm1';
      if (withHr) s.company!.staff = [hq('hr')];
      s.day += d;
      const after = finishDay(s).state;
      if (after.ledger.some((e) => e.type === 'wage_request' && e.employeeId === 'm1')) return { before: s, after };
    }
    throw new Error('no wage request in 40 mornings');
  }

  it('a CEO without HR: branch 1 manager answers under the manager rule, no card waits, the week can be skipped', () => {
    const { after } = askingMorning(false);
    expect(after.events!.wageRequest).toBeFalsy();
    const entry = after.ledger.find((e) => e.type === 'wage_request' && e.employeeId === 'm1')!;
    expect(entry).toMatchObject({ branchId: 'branch_1', byManager: true });
    expect(checkSkipWeek(after)).not.toBe('wage_request');
    expect(after.ledger.filter((e) => e.type === 'wage_request' && e.employeeId === 'm1')).toHaveLength(1);
  });

  it('a CEO with HR at branch 1: HR answers by the highest wage of the policy', () => {
    const { after } = askingMorning(true);
    expect(after.events!.wageRequest).toBeFalsy();
    expect(after.company!.deptToday!.wage.filter((w) => w.branchId === 'branch_1')).toHaveLength(1);
    expect(checkSkipWeek(after)).not.toBe('wage_request');
  });

  it('a card left from before the company was registered is withdrawn the next morning, raising nothing', () => {
    const s = company();
    s.branch.employees = [worker('m1', { manage: 2 }, { morale: 60 })];
    s.events = { ...(s.events ?? { list: [], lastEnded: {} }), wageRequest: { day: s.day, employeeId: 'm1', storyIndex: 0 } } as GameState['events'];
    const after = finishDay(s).state;
    expect(after.events!.wageRequest).toBeFalsy();
    expect(after.ledger.some((e) => e.type === 'wage_request_cancelled')).toBe(true);
    expect(branch(after, 'branch_1').employees![0].wageRaiseThb ?? 0).toBe(0);
  });
});

describe('Company Phase 2: branchOrder, operations auto-replace & HR waitingStaff priority (AUM2-CHG-182)', () => {
  it('coveredBranchIds follows company branchOrder so higher-priority branches get coverage first', () => {
    let s = company();
    s.company!.staff = [hq('hr', { morale: 10 })]; // covers 2 branches
    s = setBranchOrder(s, ['branch_5', 'branch_3']).state;
    expect(coveredBranchIds(s, 'hr')).toEqual(['branch_5', 'branch_3']);
  });

  it('operations morning replaces expired installed equipment and expired counters, migrating station duties without adding to centralBag', () => {
    const s = company();
    s.company!.staff = [hq('operations')];
    const grill = s.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!;
    const oldId = grill.instanceId;
    grill.bookValueThb = 0;
    grill.shop40Placement = { surface: 'floor', x: 2, y: 1, quarterTurn: true };
    s.branch.stations = { [oldId]: ['m1'] };
    s.branch.shop40Counters = [{ id: 'c1', x: 0, y: 0, compact: true, originalPurchasePriceThb: 1_200, bookValueThb: 0, accumulatedDepreciationThb: 1_200 }];
    const cashBefore = s.cashThb;
    const bagBefore = s.centralBag.equipment.length;

    runDepartmentsMorning(s, null);

    // Grill replaced in place, station duty migrated, old item NOT in centralBag.
    const freshGrill = s.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!;
    expect(freshGrill.instanceId).not.toBe(oldId);
    expect(freshGrill.bookValueThb).toBeGreaterThan(0);
    expect(freshGrill.shop40Placement).toEqual({ surface: 'floor', x: 2, y: 1, quarterTurn: true });
    expect(s.branch.stations![freshGrill.instanceId]).toEqual(['m1']);
    expect(s.branch.stations![oldId]).toBeUndefined();
    expect(s.centralBag.equipment).toHaveLength(bagBefore);

    // Counter refreshed in place (same id/coords, full bookValueThb).
    expect(s.branch.shop40Counters[0]).toMatchObject({ id: 'c1', x: 0, y: 0, compact: true, bookValueThb: 1_200, accumulatedDepreciationThb: 0 });
    expect(s.cashThb).toBe(cashBefore - freshGrill.originalPurchasePriceThb - 1_200);
    expect(s.company!.deptToday!.replaced).toHaveLength(2);
  });

  it('operations skips replacement when autoReplaceEquipment is false and logs replaceShort when cash is insufficient', () => {
    let s = company();
    s.company!.staff = [hq('operations')];
    s.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!.bookValueThb = 0;
    s = setBranchPolicy(s, 'branch_1', { autoReplaceEquipment: false }).state;
    runDepartmentsMorning(s, null);
    expect(s.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!.bookValueThb).toBe(0);
    expect(s.company!.deptToday!.replaced ?? []).toHaveLength(0);

    // Turning it back on with 0 cash logs replaceShort.
    s = setBranchPolicy(s, 'branch_1', { autoReplaceEquipment: true }).state;
    s.cashThb = 0;
    runDepartmentsMorning(s, null);
    expect(s.company!.deptToday!.replaceShort).toEqual([{ branchId: 'branch_1', equipmentId: 'grill_iron' }]);
  });

  it('HR pulls from waitingStaff first (normal target and staffTarget=0 manager post) before hiring new candidates', () => {
    let s = company();
    s.company!.staff = [hq('hr')];
    s = setBranchPolicy(s, 'branch_2', { staffTarget: 1 }).state;
    s = setBranchPolicy(s, 'branch_3', { staffTarget: 0 }).state;
    s.waitingStaff = [
      { ...worker('wait_cook', { cook: 3, service: 2 }, { morale: 72 }), waitingSince: 1 },
      { ...worker('wait_mgr', { manage: 3 }, { morale: 68 }), waitingSince: 1 },
    ];

    runDepartmentsMorning(s, null);

    expect(s.waitingStaff).toHaveLength(0);
    // branch_1 (staffTarget 1, 0 ordinary staff) gets highest-skill waiting staff wait_cook first.
    const pulled = branch(s, 'branch_1').employees!.find((e) => e.employeeId === 'wait_cook')!;
    expect(pulled).toBeDefined();
    expect(pulled.morale).toBe(72);
    expect('waitingSince' in pulled).toBe(false);
    // branch_2 pulls the remaining wait_mgr, promotes them to manager, then hires 1 candidate for its open slot.
    expect(branch(s, 'branch_2').employees!.some((e) => e.employeeId === 'wait_mgr')).toBe(true);
    expect(branch(s, 'branch_2').manager).toBe('wait_mgr');
    // branch_3 (staffTarget 0, no manager) hires a candidate directly as manager.
    expect(branch(s, 'branch_3').manager).not.toBeNull();
  });
});

describe('Company Phase 3: Department Policies (AUM2-CHG-183)', () => {
  it('cashReserveThb blocks marketing influencer renewal, operations auto-replace, and HR auto-train when cash - cost < reserve', () => {
    let s = company();
    s.company!.staff = [hq('hr'), hq('marketing'), hq('operations')];
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 1 })];
    s.branch.manager = 'm1';
    s.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!.bookValueThb = 0;
    s = setBranchPolicy(s, 'branch_1', { staffTarget: 1, marketing: { influencer: true }, autoReplaceEquipment: true }).state;
    s = setDeptPolicies(s, { cashReserveThb: 300_000, hrAutoTrainStaff: true }).state;
    s.cashThb = 301_000; // leaves < 300,000 after any of training (2,000), grill replace, or influencer

    runDepartmentsMorning(s, null);

    expect(s.branch.employees![1].trainingDaysLeft).toBeUndefined();
    expect(s.company!.deptToday!.trained ?? []).toHaveLength(0);
    expect(s.company!.deptToday!.influencerShort).toContain('branch_1');
    expect(s.company!.deptToday!.replaceShort).toEqual([{ branchId: 'branch_1', equipmentId: 'grill_iron' }]);
    expect(s.cashThb).toBe(301_000);
  });

  it('hrAutoTrainStaff trains at most 1 non-manager employee per branch at a time when above cashReserveThb', () => {
    let s = company();
    s.company!.staff = [hq('hr')];
    s.branch.employees = [worker('m1', { manage: 2 }), worker('c1', { cook: 1 }), worker('c2', { cook: 2 })];
    s.branch.manager = 'm1';
    s = setBranchPolicy(s, 'branch_1', { staffTarget: 2 }).state;
    s = setDeptPolicies(s, { cashReserveThb: 100_000, hrAutoTrainStaff: true }).state;
    s.cashThb = 500_000;

    runDepartmentsMorning(s, null);

    const trained = s.branch.employees!.filter((e) => (e.trainingDaysLeft ?? 0) > 0);
    expect(trained).toHaveLength(1);
    expect(trained[0].employeeId).toBe('c1');
    expect(s.company!.deptToday!.trained).toHaveLength(1);

    // Running again next morning while c1 is still training does not start a second trainee in the same branch.
    s.company!.deptToday = undefined;
    runDepartmentsMorning(s, null);
    expect(s.branch.employees!.filter((e) => (e.trainingDaysLeft ?? 0) > 0)).toHaveLength(1);
  });

  it('hrMinSkillPoints filters market candidates by total skill points without blocking waitingStaff', () => {
    let s = company();
    s.company!.staff = [hq('hr')];
    s = setBranchPolicy(s, 'branch_1', { staffTarget: 2 }).state;
    s = setDeptPolicies(s, { hrMinSkillPoints: 6 }).state;
    s.waitingStaff = [{ ...worker('wait_low', { cook: 1 }), waitingSince: 1 }];

    const marketCandidates = employeeCandidates(s);
    const qualifiedCount = marketCandidates.filter((c) => skillPoints(c) >= 6).length;

    runDepartmentsMorning(s, null);

    // Waiting staff is pulled even with only 1 skill point; any additional market hires must have >= 6 skill points.
    const hired = branch(s, 'branch_1').employees!.filter((e) => e.employeeId !== 'm1');
    expect(hired.some((e) => e.employeeId === 'wait_low')).toBe(true);
    const fromMarket = hired.filter((e) => e.employeeId !== 'wait_low');
    expect(fromMarket.every((e) => skillPoints(e) >= 6)).toBe(true);
    expect(fromMarket.length).toBeLessThanOrEqual(qualifiedCount);
  });

  it('marketingInfluencerOnlyProfitable renews influencer only for branches with operatingProfitThb > 0 on last closing', () => {
    let s = company();
    s.company!.staff = [hq('marketing')];
    s = setBranchPolicy(s, 'branch_1', { marketing: { influencer: true } }).state;
    s = setBranchPolicy(s, 'branch_2', { marketing: { influencer: true } }).state;
    s = setDeptPolicies(s, { marketingInfluencerOnlyProfitable: true }).state;
    s.lastReport = {
      day: s.day - 1,
      operatingProfitThb: 5_000,
      branches: [
        { branchId: 'branch_1', shopName: 'ร้าน 1', operatingProfitThb: -1_000 },
        { branchId: 'branch_2', shopName: 'ร้าน 2', operatingProfitThb: 8_000 },
      ],
    } as GameState['lastReport'];

    runDepartmentsMorning(s, null);

    expect(s.company!.deptToday!.influencers).toEqual(['branch_2']);
    expect(s.company!.deptToday!.influencerShort).toEqual([]);
  });
});


