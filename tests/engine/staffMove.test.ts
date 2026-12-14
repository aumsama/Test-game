// AUM2-CHG-136: staff across branches — moving an employee, the waiting list and the wage rule for branches an
// employee manages (Aum, 2026-12-02 multi-branch design §6).
import { describe, expect, it } from 'vitest';
import { EVENT_RULES, MORALE } from '../../src/config';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkMoveEmployee,
  checkSendWaiting,
  employeeCandidates,
  finishDay,
  hireEmployee,
  letWaitingGo,
  managerWageRuleOf,
  moveEmployee,
  openShop,
  sendBranchStaffToWaiting,
  sendWaitingToBranch,
  setBranchRecipe,
  setManagerWageRule,
  setProductPrice,
  setStations,
  stationUnits,
  switchBranch,
  waitingStaffOf,
} from '../../src/engine';
import { answerWageRequest, rollManagedWageRequest } from '../../src/engine/events';
import { closeWaitingDay } from '../../src/engine/staffMove';
import { createNewGameState, type Branch, type Employee, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const AREA2 = { ...AREA, marketAreaId: 'TH-10-education-02', rentPerDay: 600 };

function readyShop(seed = 7): GameState {
  let s = createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
  s = buyIngredient(s, 'sticky_rice_plain', 5).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 2).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 2).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

function worker(id: string, skills: Employee['skills'], extra: Partial<Employee> = {}): Employee {
  return { employeeId: id, name: id, gender: 'female', portraitId: 'Female-01', skills, morale: 50, hiredDay: 1, ...extra };
}

/** Branch 1: the player plus `cook`; branch 2: manager `boss` and a free employee slot. */
function twoBranches(second: Partial<Branch> = {}): GameState {
  const s = readyShop();
  s.branch.employees = [worker('cook', { cook: 2 })];
  const two: Branch = {
    ...structuredClone(s.branch),
    branchId: 'branch_2',
    shopName: 'สาขาสอง',
    marketArea: AREA2,
    employees: [worker('boss', { manage: 2 })],
    manager: 'boss',
    ...second,
  };
  return { ...s, otherBranches: [two] };
}

const branch2 = (s: GameState) => (s.branch.branchId === 'branch_2' ? s.branch : s.otherBranches!.find((b) => b.branchId === 'branch_2')!);

describe('moving an employee to another branch (AUM2-CHG-136)', () => {
  it('moves the employee with their training, morale and raises; duties at the old branch are cleared', () => {
    let s = twoBranches();
    s.branch.employees![0] = { ...s.branch.employees![0], morale: 63, wageRaiseThb: 50, trainingDaysLeft: 2, trainingSkill: 'service' };
    const grill = stationUnits(s.branch)[0].instanceId;
    s = setStations(s, 'cook', [grill]).state;
    const out = moveEmployee(s, 'cook', 'branch_2');
    expect(out.result.leftWithoutManager).toBe(false);
    expect(out.state.branch.employees).toEqual([]);
    expect(Object.values(out.state.branch.stations ?? {}).flat()).not.toContain('cook');
    const moved = branch2(out.state).employees!.find((e) => e.employeeId === 'cook')!;
    expect(moved).toMatchObject({ morale: 63, wageRaiseThb: 50, trainingDaysLeft: 2, trainingSkill: 'service' });
    expect(out.state.cashThb).toBe(s.cashThb);
    // The input is untouched.
    expect(s.branch.employees!.length).toBe(1);
  });

  it('is refused once the shops have opened, to the same branch, and to a branch without a free slot', () => {
    const s = twoBranches();
    expect(checkMoveEmployee(s, 'cook', 'branch_1')).toBe('same_branch');
    expect(checkMoveEmployee(s, 'nobody', 'branch_2')).toBe('no_employee');
    const full = twoBranches({ employees: [worker('boss', { manage: 2 }), worker('helper', { cook: 1 }), worker('helper2', { cook: 1 })] });
    expect(checkMoveEmployee(full, 'cook', 'branch_2')).toBe('no_slot');
    const open = openShop(s).state;
    expect(checkMoveEmployee(open, 'cook', 'branch_2')).toBe('day_running');
    expect(() => moveEmployee(open, 'cook', 'branch_2')).toThrow('day_running');
  });

  it('moving the manager leaves the old branch without a manager; they are an ordinary employee at the new one', () => {
    let s = switchBranch(twoBranches(), 'branch_2').state;
    s = { ...s, otherBranches: s.otherBranches!.map((b) => ({ ...b, employees: [] })) };
    const out = moveEmployee(s, 'boss', 'branch_1');
    expect(out.result.leftWithoutManager).toBe(true);
    expect(out.state.branch.manager).toBeNull();
    const one = out.state.otherBranches!.find((b) => b.branchId === 'branch_1')!;
    expect(one.employees!.map((e) => e.employeeId)).toEqual(['boss']);
    expect(one.manager).toBe('player');
  });

  it('a person hired at one branch and moved away cannot be hired again from the same morning list', () => {
    let s = readyShop();
    s = { ...s, otherBranches: [{ ...structuredClone(s.branch), branchId: 'branch_2', marketArea: AREA2, employees: [], manager: null }] };
    const pick = employeeCandidates(s)[0];
    s = hireEmployee(s, pick.employeeId).state;
    s = moveEmployee(s, pick.employeeId, 'branch_2').state;
    expect(() => hireEmployee(s, pick.employeeId)).toThrow('already_hired');
  });
});

describe('employees waiting for a branch (AUM2-CHG-136)', () => {
  function withWaiting(): GameState {
    const s = structuredClone(twoBranches());
    sendBranchStaffToWaiting(s, 'branch_2');
    return s;
  }

  it('a closing branch sends its staff to the career-wide list; the branch loses its employee manager', () => {
    const s = withWaiting();
    expect(waitingStaffOf(s).map((e) => [e.employeeId, e.waitingSince])).toEqual([['boss', s.day]]);
    expect(branch2(s).employees).toEqual([]);
    expect(branch2(s).manager).toBeNull();
  });

  it('send to a branch with a free slot before opening; let go at any time', () => {
    const s = withWaiting();
    expect(checkSendWaiting(s, 'boss', 'branch_2')).toBeNull();
    const full = structuredClone(s);
    full.branch.employees!.push(worker('extra', { cook: 1 }));
    expect(checkSendWaiting(full, 'boss', 'branch_1')).toBe('no_slot');
    expect(checkSendWaiting(openShop(s).state, 'boss', 'branch_2')).toBe('day_running');
    const sent = sendWaitingToBranch(s, 'boss', 'branch_2').state;
    expect(waitingStaffOf(sent)).toEqual([]);
    const joined = branch2(sent).employees!.find((e) => e.employeeId === 'boss')!;
    expect(joined).not.toHaveProperty('waitingSince');
    const gone = letWaitingGo(s, 'boss').state;
    expect(waitingStaffOf(gone)).toEqual([]);
    expect(() => letWaitingGo(gone, 'boss')).toThrow();
  });

  it('each closing: no wage, morale -2, training goes on, and at 0 they quit', () => {
    const s = structuredClone(twoBranches());
    s.waitingStaff = [
      { ...worker('a', { cook: 1 }, { morale: 30, trainingDaysLeft: 1, trainingSkill: 'cook' }), waitingSince: 1 },
      { ...worker('b', { cook: 1 }, { morale: 2 }), waitingSince: 1 },
    ];
    expect(MORALE.waitingDay).toBe(-2);
    const quit = closeWaitingDay(s);
    expect(quit).toEqual(['b']);
    expect(s.waitingStaff).toHaveLength(1);
    expect(s.waitingStaff[0]).toMatchObject({ morale: 28, skills: { cook: 2 } });
    expect(s.waitingStaff[0].trainingDaysLeft).toBeUndefined();
  });

  it('Daily Closing runs the waiting list and names those who quit; they are paid nothing', () => {
    const base = twoBranches();
    const withList: GameState = { ...base, waitingStaff: [{ ...worker('w', { cook: 3 }, { morale: 1 }), waitingSince: 1 }] };
    const a = finishDay(base);
    const b = finishDay(withList);
    expect(b.result.waitingQuit).toEqual(['w']);
    expect(a.result.waitingQuit).toBeUndefined();
    expect(b.state.waitingStaff).toEqual([]);
    expect(b.state.cashThb).toBe(a.state.cashThb);
    expect(b.result.staffWageThb).toBe(a.result.staffWageThb);
  });
});

describe('wage rule for branches an employee manages (AUM2-CHG-136)', () => {
  it('defaults to agree and can be switched', () => {
    const s = twoBranches();
    expect(managerWageRuleOf(s)).toBe('accept');
    const r = setManagerWageRule(s, 'refuse').state;
    expect(managerWageRuleOf(r)).toBe('refuse');
    expect(setManagerWageRule(s, 'accept').state).toBe(s);
  });

  /** First day a low-morale employee asks (the roll is 50% a morning). */
  function firstAsk(accept: boolean): { s: GameState; e: Employee } {
    const wr = EVENT_RULES.wageRequest;
    for (let day = 2; day < 60; day++) {
      const s = structuredClone(twoBranches());
      s.day = day;
      s.branch.employees = [worker('low', { cook: 1 }, { morale: wr.moraleBelow - 5 })];
      rollManagedWageRequest(s, accept);
      const e = s.branch.employees[0];
      if (e.lastWageRequestDay === day) return { s, e };
    }
    throw new Error('no request in 60 days');
  }

  it('agree: +50 baht wage and morale +2, no card for the player', () => {
    const wr = EVENT_RULES.wageRequest;
    const { s, e } = firstAsk(true);
    expect(e.wageRaiseThb).toBe(wr.raiseThb);
    expect(e.morale).toBe(wr.moraleBelow - 5 + wr.acceptMorale);
    expect(s.events?.wageRequest ?? null).toBeNull();
    expect(s.events?.managedWage).toEqual({ day: s.day, raised: ['low'], refused: [] });
  });

  it('refuse: morale -5 and no raise', () => {
    const wr = EVENT_RULES.wageRequest;
    const { s, e } = firstAsk(false);
    expect(e.wageRaiseThb).toBeUndefined();
    expect(e.morale).toBe(wr.moraleBelow - 5 + wr.refuseMorale);
    expect(s.events?.managedWage?.refused).toEqual(['low']);
  });

  it('Daily Closing applies the rule at branch 2; the card still comes only from the branch the player runs', () => {
    const wr = EVENT_RULES.wageRequest;
    let s = twoBranches();
    s = { ...s, managerWageRule: 'refuse', otherBranches: s.otherBranches!.map((b) => ({ ...b, employees: [b.employees![0], worker('low2', { cook: 1 }, { morale: 10 })] })) };
    s.branch.employees = [];
    let asked = false;
    for (let i = 0; i < 20 && !asked; i++) {
      s = finishDay({ ...s, dayStartCashThb: s.cashThb }).state;
      expect(s.events?.wageRequest ?? null).toBeNull();
      const low = branch2(s).employees!.find((e) => e.employeeId === 'low2');
      if (low?.lastWageRequestDay === s.day) {
        asked = true;
        expect(low.wageRaiseThb).toBeUndefined();
        expect(s.events?.managedWage?.refused).toEqual(['low2']);
      }
    }
    expect(asked).toBe(true);
    expect(wr.refuseMorale).toBeLessThan(0);
  });

  it('a wage request answered after the employee moved still reaches them', () => {
    let s = twoBranches();
    s = { ...s, events: { list: [], lastEnded: {}, wageRequest: { day: s.day, employeeId: 'cook', storyIndex: 0 } } };
    s = moveEmployee(s, 'cook', 'branch_2').state;
    const out = answerWageRequest(s, true).state;
    expect(branch2(out).employees!.find((e) => e.employeeId === 'cook')!.wageRaiseThb).toBe(EVENT_RULES.wageRequest.raiseThb);
  });
});
