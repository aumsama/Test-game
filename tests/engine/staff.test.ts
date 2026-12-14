// AUM2-CHG-125: employees and manager — slots, hiring, wage by skill, manager post, training, duties, morale and skills.
import { describe, expect, it } from 'vitest';
import staffData from '../../data/staff.json';
import { faceGender, STAFF_FACES } from '../../src/config/staffIdentity';
import {
  EMPLOYEE_BASE_WAGE_THB,
  EMPLOYEE_BONUS_THB,
  EMPLOYEE_HOURLY_WAGE,
  MANAGER_ALLOWANCE_THB,
  MORALE,
  TRAINING_COST_THB,
  TRAINING_DAYS,
} from '../../src/config';
import {
  PLAYER_PERSON_ID,
  appointManager,
  availableEmployeeCandidates,
  branchRerollsLeft,
  checkHire,
  checkRerollBranchCandidates,
  assignPlayerManager,
  checkAssignPlayerManager,
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkOpenShop,
  effectiveTraits,
  employeeCandidates,
  rerollBranchCandidates,
  employeeById,
  hourlyWageOf,
  overtimePayThb,
  shopHoursToday,
  employeeSlotsOpen,
  employeeSlotsUsed,
  employeeWorks,
  employeesOf,
  finishDay,
  fireEmployee,
  giveEmployeeBonus,
  hasManager,
  hireEmployee,
  hourlyProductionCapacity,
  leadPointsOf,
  trainingCostThb,
  idleProductionUnits,
  openShop,
  operatorCountOf,
  runRestOfDay,
  sellEquipment,
  setBranchRecipe,
  setProductPrice,
  setStations,
  StaffError,
  stationUnits,
  stationsOfPerson,
  trainEmployee,
  unstaffedStations,
  wageOf,
  workingEmployees,
} from '../../src/engine';
import { seizeEquipment } from '../../src/engine/debt';
import { createNewGameState, type Employee, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

/** Smoothie shop ready to open, a 4-hour day so stamina never runs out. */
function shop(extra: Parameters<typeof createNewGameState>[1] = {}): GameState {
  let s: GameState = {
    ...createNewGameState(5, { businessTypeId: 'smoothie', marketArea: AREA, allowedHours: { open: 8, close: 12 }, ...extra }),
    cashThb: 1_000_000,
  };
  s = buyAndInstallAtPoint(s, 'blender_home_300w', 'counter_1').state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  for (const [id, kg] of [['mango_fresh', 60], ['syrup_basic', 5], ['ice_basic', 60]] as const) s = buyIngredient(s, id, kg).state;
  s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(s, 'mango_smoothie', { mango: 'mango_fresh', sweetener_base: 'syrup_basic', ice: 'ice_basic' }, {
    cupResourceId: 'packaging_cup_thin_plastic_t1',
    bagResourceId: 'packaging_bag_thin_plastic_t1',
  }).state;
  s = setProductPrice(s, 'mango_smoothie', 40).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

/** The same branch in a shop of another size (AUM2-CHG-155: employee slots follow the shop size). */
function sized(s: GameState, shopSizeSqm: number): GameState {
  return { ...s, branch: { ...s.branch, marketArea: { ...s.branch.marketArea!, shopSizeSqm } } };
}

const hire = (s: GameState, i = 0) => hireEmployee(s, employeeCandidates(s)[i].employeeId).state;

/** An employee with chosen skills, put straight into the branch. */
function withEmployees(s: GameState, list: { skills: Employee['skills']; morale?: number }[]): GameState {
  const employees = list.map((e, i) => ({
    employeeId: `emp_t_${i + 1}`,
    name: `คนที่ ${i + 1}`,
    gender: 'male' as const,
    portraitId: 'Male-01',
    skills: e.skills,
    morale: e.morale ?? 50,
    hiredDay: 1,
  }));
  return { ...s, branch: { ...s.branch, employees } };
}

describe('data/staff.json (Aum, 2026-12-01 and 12-02)', () => {
  it('has the approved numbers', () => {
    expect(EMPLOYEE_HOURLY_WAGE).toMatchObject({ baseHourlyThb: 40, perSkillPointHourlyThb: 5, regularHoursPerDay: 8, overtimeMultiplier: 1.5, trainingDayHours: 8 });
    expect(EMPLOYEE_BASE_WAGE_THB).toBe(320);
    expect(MANAGER_ALLOWANCE_THB).toBe(500);
    expect(TRAINING_COST_THB).toBe(2000);
    expect(TRAINING_DAYS).toBe(3);
    expect(EMPLOYEE_BONUS_THB).toBe(200);
    expect(staffData.skillCountRange).toEqual([1, 3]);
    expect(MORALE).toMatchObject({
      start: 50, max: 100, fullSkillAt: 50, wagePaid: 1, profitDay: 1, bonus: 1, restDay: 2, noShow: -15, stockOut: -1,
    });
    expect(MORALE.stockOutShareOfOrders).toEqual([1, 5]);
    expect(staffData.candidatesPerDay).toBe(3);
    expect(staffData.skills.map((s) => [s.skillId, s.trait])).toEqual([['cook', 'FOOD'], ['service', 'SER'], ['manage', 'OPS']]);
  });
});

describe('wage by skill', () => {
  it('hourly 40 plus 5 per skill point, overtime 1.5x past 8 hours (AUM2-CHG-224 reference table)', () => {
    const s = withEmployees(shop(), [{ skills: {} }, { skills: { cook: 2, manage: 1 } }, { skills: { cook: 3, service: 3 } }, { skills: { cook: 3, service: 3, manage: 3 } }]);
    const [z, three, six, nine] = employeesOf(s);
    expect([6, 8, 10, 12].map((h) => wageOf(s, z, h))).toEqual([240, 320, 440, 560]);
    expect([6, 8, 10, 12].map((h) => wageOf(s, three, h))).toEqual([330, 440, 605, 770]);
    expect([6, 8, 10, 12].map((h) => wageOf(s, six, h))).toEqual([420, 560, 770, 980]);
    expect([6, 8, 10, 12].map((h) => wageOf(s, nine, h))).toEqual([510, 680, 935, 1190]);
    expect(hourlyWageOf(three)).toBe(55);
    expect(overtimePayThb(55, 10)).toBe(165);
  });

  it("pays for the shop hours: the saved schedule before opening, today's hours once open", () => {
    const s = withEmployees(shop(), [{ skills: {} }]);
    const e = employeesOf(s)[0];
    expect(wageOf({ ...s, branch: { ...s.branch, schedule: { open: 10, close: 20 } } }, e)).toBe(440);
    expect(wageOf({ ...s, branch: { ...s.branch, schedule: { open: 8, close: 20 } } }, e)).toBe(560);
    expect(wageOf({ ...s, branch: { ...s.branch, schedule: null } }, e)).toBe(320);
    expect(shopHoursToday({ ...s, today: { ...(s.today ?? {}), day: 1, openHour: 12, closeHour: 20, shopClosed: false, hours: [], products: {}, prepWasteExactThb: 0 } })).toBe(8);
  });

  it('a manager who is an employee gets 500 more per day', () => {
    let s = withEmployees(shop(), [{ skills: { cook: 2, manage: 1 } }]);
    expect(wageOf(s, employeesOf(s)[0], 8)).toBe(440);
    s = appointManager(s, 'emp_t_1').state;
    expect(wageOf(s, employeesOf(s)[0], 8)).toBe(940);
  });
});

describe('manager post', () => {
  it('a shop with no manager cannot open; the player takes the post; old saves count as managed', () => {
    const s = shop({ manager: null });
    expect(s.branch.manager).toBeNull();
    expect(hasManager(s.branch)).toBe(false);
    expect(checkOpenShop(s)).toBe('no_manager');
    expect(() => openShop(s)).toThrow('no_manager');
    const ok = assignPlayerManager(s).state;
    expect(ok.branch.manager).toBe('player');
    expect(checkOpenShop(ok)).toBeNull();
    expect(() => assignPlayerManager(ok)).toThrow(StaffError);
    const old = JSON.parse(JSON.stringify(shop()));
    delete old.branch.manager;
    expect(hasManager(old.branch)).toBe(true);
    expect(checkOpenShop(old)).toBeNull();
  });

  it('defaults to the player; cannot change while the shop is open', () => {
    expect(shop().branch.manager).toBe('player');
    const open = openShop(shop()).state;
    expect(() => assignPlayerManager({ ...open, branch: { ...open.branch, manager: null } })).toThrow(/shop_open/);
  });

  it('an employee can be appointed manager; the shop opens with them; the player can take the post back', () => {
    let s = hire(shop({ manager: null }));
    const id = employeesOf(s)[0].employeeId;
    expect(checkOpenShop(s)).toBe('no_manager');
    s = appointManager(s, id).state;
    expect(s.branch.manager).toBe(id);
    expect(checkOpenShop(s)).toBeNull();
    expect(() => appointManager(s, id)).toThrow(/manager_taken/);
    // The player takes the post back: the employee is an ordinary employee again.
    s = assignPlayerManager(s).state;
    expect(s.branch.manager).toBe('player');
    expect(employeeById(s, id)).not.toBeNull();
  });

  it('the manager cannot be fired or trained; a quitting manager leaves the post empty', () => {
    let s = hire(shop());
    const id = employeesOf(s)[0].employeeId;
    s = appointManager(s, id).state;
    expect(() => fireEmployee(s, id)).toThrow(/is_manager/);
    expect(() => trainEmployee(s, id, 'cook')).toThrow(/is_manager/);
  });

  it('appointing someone who is in training is refused', () => {
    let s = withEmployees(shop(), [{ skills: { cook: 1 } }]);
    s = trainEmployee(s, 'emp_t_1', 'cook').state;
    expect(() => appointManager(s, 'emp_t_1')).toThrow(/in_training/);
  });
});

describe('candidates', () => {
  it('three a day, the same for the same save and day, new faces the next day', () => {
    const s = shop();
    const a = employeeCandidates(s);
    expect(a).toHaveLength(3);
    expect(employeeCandidates(s)).toEqual(a);
    expect(employeeCandidates({ ...s, day: 2 })).not.toEqual(a);
    expect(new Set(a.map((c) => c.employeeId)).size).toBe(3);
  });

  it('each has a picture, a name, morale 50 and one to three different skills worth 1–3', () => {
    const counts = new Set<number>();
    for (let day = 1; day <= 80; day++) {
      for (const c of employeeCandidates({ ...shop(), day })) {
        expect(c.name.length).toBeGreaterThan(0);
        expect(c.morale).toBe(50);
        // A shop-staff face whose gender matches (Aum 2026-12-06).
        expect(STAFF_FACES.store).toContain(c.portraitId);
        expect(c.gender).toBe(faceGender(c.portraitId));
        const entries = Object.entries(c.skills);
        counts.add(entries.length);
        expect(entries.length).toBeGreaterThanOrEqual(1);
        expect(entries.length).toBeLessThanOrEqual(3);
        for (const [, v] of entries) expect([1, 2, 3]).toContain(v);
      }
    }
    expect([...counts].sort()).toEqual([1, 2, 3]);
  });
});

describe('employee slots', () => {
  it('slots follow the shop size: 2 / 4 / 6 / 9 for 10 / 20 / 40 / 80 m² (AUM2-CHG-155)', () => {
    expect(employeeSlotsOpen(shop())).toBe(2);
    expect(employeeSlotsOpen(sized(shop(), 20))).toBe(4);
    expect(employeeSlotsOpen(sized(shop(), 40))).toBe(6);
    expect(employeeSlotsOpen(sized(shop(), 80))).toBe(9);
  });

  it('hiring needs a free slot; a bigger shop has more', () => {
    let s = hire(shop());
    expect(employeeSlotsUsed(s)).toBe(1);
    s = hire(s, 1);
    expect(employeesOf(s)).toHaveLength(2);
    expect(() => hire(s, 2)).toThrow(/no_slot/);
    s = hire(sized(s, 20), 2);
    expect(employeesOf(s)).toHaveLength(3);
  });

  it('the manager does not use an employee slot: appoint one, then hire another', () => {
    let s = hire(shop());
    s = appointManager(s, employeesOf(s)[0].employeeId).state;
    expect(employeeSlotsUsed(s)).toBe(0);
    s = hire(s, 1);
    s = hire(s, 2);
    expect(employeesOf(s)).toHaveLength(3);
    expect(employeeSlotsUsed(s)).toBe(2);
    expect(checkHire(s)).toBe('no_slot');
  });
});

describe('hiring and firing', () => {
  it('hire a candidate for free before opening; the same person cannot be hired twice', () => {
    let s = shop();
    const cash = s.cashThb;
    const pick = employeeCandidates(s)[1];
    s = hireEmployee(s, pick.employeeId).state;
    expect(employeesOf(s)).toEqual([pick]);
    expect(s.cashThb).toBe(cash);
    expect(() => hireEmployee(s, pick.employeeId)).toThrow(/already_hired/);
    expect(() => hireEmployee(shop(), 'emp_nobody')).toThrow(/unknown_candidate/);
  });

  it('firing before opening is free; there must be someone to fire', () => {
    let s = hire(shop());
    const id = employeesOf(s)[0].employeeId;
    const cash = s.cashThb;
    s = fireEmployee(s, id).state;
    expect(employeesOf(s)).toHaveLength(0);
    expect(s.cashThb).toBe(cash);
    expect(() => fireEmployee(s, id)).toThrow(/no_employee/);
  });

  it('neither hiring nor firing while the shop is open', () => {
    const open = openShop(shop()).state;
    expect(() => hireEmployee(open, employeeCandidates(open)[0].employeeId)).toThrow(/shop_open/);
    const s = withEmployees(open, [{ skills: { cook: 1 } }]);
    expect(() => fireEmployee(s, 'emp_t_1')).toThrow(/shop_open/);
  });

  it('the hires survive Save / Load', () => {
    const s = hire(hire(shop()), 1);
    expect(JSON.parse(JSON.stringify(s)).branch.employees).toEqual(employeesOf(s));
  });
});

describe('employees as operators (crew placed automatically)', () => {
  function boxedWithTwoStoves(): GameState {
    // Two stoves need a 20 m² kitchen (a 10 m² shop has one stove point, AUM2-CHG-168).
    let s: GameState = sized({ ...createNewGameState(5, { businessTypeId: 'made_to_order', marketArea: AREA, allowedHours: { open: 8, close: 12 } }), cashThb: 1_000_000 }, 20);
    s = buyAndInstallAtPoint(s, 'boxed_stove_high_pressure', 'stove_1').state; // 15 an hour
    s = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_2').state; // 25 an hour
    return s;
  }

  it('one operator runs one stove; with the employee both stoves work', () => {
    let s = boxedWithTwoStoves();
    expect(operatorCountOf(s)).toBe(1);
    expect(hourlyProductionCapacity(s.branch, 'stove', operatorCountOf(s))).toBe(15);
    s = hire(s);
    expect(workingEmployees(s)).toHaveLength(1);
    expect(operatorCountOf(s)).toBe(2);
    expect(hourlyProductionCapacity(s.branch, 'stove', operatorCountOf(s))).toBe(40);
  });

  it('stays at one operator while unpaid bills are carried (the morning check)', () => {
    const s = { ...hire(boxedWithTwoStoves()), unpaidExpensesThb: 100 };
    expect(workingEmployees(s)).toHaveLength(0);
    expect(operatorCountOf(s)).toBe(1);
  });
});

describe('duties: who runs which machine', () => {
  function twoStoves(): GameState {
    // Two stoves need a 20 m² kitchen (a 10 m² shop has one stove point, AUM2-CHG-168).
    let s: GameState = sized({ ...createNewGameState(5, { businessTypeId: 'made_to_order', marketArea: AREA, allowedHours: { open: 8, close: 12 } }), cashThb: 1_000_000 }, 20);
    s = buyAndInstallAtPoint(s, 'boxed_stove_high_pressure', 'stove_1').state; // 15 an hour
    s = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_2').state; // 25 an hour
    return s;
  }
  const ids = (s: GameState) => stationUnits(s.branch).map((u) => u.instanceId);

  it('machines that need people are the stoves, grills and drink machines', () => {
    expect(ids(twoStoves())).toHaveLength(2);
    expect(stationUnits(shop().branch)).toHaveLength(1); // the blender only: no fridge or cabinet
  });

  it('assigning a machine to the employee frees the player; the crew map drives what works', () => {
    let s = hire(twoStoves());
    const [a, b] = ids(s);
    const emp = employeesOf(s)[0].employeeId;
    s = setStations(s, PLAYER_PERSON_ID, [a]).state;
    s = setStations(s, emp, [b]).state;
    expect(stationsOfPerson(s, PLAYER_PERSON_ID).map((u) => u.instanceId)).toEqual([a]);
    expect(stationsOfPerson(s, emp).map((u) => u.instanceId)).toEqual([b]);
    expect(hourlyProductionCapacity(s.branch, 'stove', operatorCountOf(s))).toBe(40);
  });

  it('a machine nobody runs stays idle, and the shop knows', () => {
    let s = hire(twoStoves());
    const [a, b] = ids(s);
    s = setStations(s, PLAYER_PERSON_ID, [a]).state;
    s = setStations(s, employeesOf(s)[0].employeeId, []).state;
    expect(unstaffedStations(s).map((u) => u.instanceId)).toEqual([b]);
    expect(hourlyProductionCapacity(s.branch, 'stove', operatorCountOf(s))).toBe(15);
    expect(idleProductionUnits(s.branch, 'stove', operatorCountOf(s))).toEqual([b]);
  });

  it('one person runs only as many stoves as the group allows (one pan each)', () => {
    let s = twoStoves();
    const [a, b] = ids(s);
    s = setStations(s, PLAYER_PERSON_ID, [a, b]).state;
    expect(hourlyProductionCapacity(s.branch, 'stove', operatorCountOf(s))).toBe(15);
  });

  it('an absent employee leaves their machine idle; taking it back is allowed before opening', () => {
    let s = hire(twoStoves());
    const [a, b] = ids(s);
    const emp = employeesOf(s)[0].employeeId;
    s = setStations(s, PLAYER_PERSON_ID, [a]).state;
    s = setStations(s, emp, [b]).state;
    const away = { ...s, unpaidExpensesThb: 10 };
    expect(hourlyProductionCapacity(away.branch, 'stove', operatorCountOf(away))).toBe(15);
    // Move the second stove to the player instead: the player still runs only one pan.
    const moved = setStations(s, PLAYER_PERSON_ID, [b]).state;
    expect(stationsOfPerson(moved, emp)).toEqual([]);
  });

  it('refuses unknown machines, unknown people and a change while the shop is open', () => {
    const s = hire(twoStoves());
    expect(() => setStations(s, PLAYER_PERSON_ID, ['nope'])).toThrow(/unknown_machine/);
    expect(() => setStations(s, 'emp_nobody', [])).toThrow(/no_employee/);
    const open = openShop(hire(shop())).state;
    expect(() => setStations(open, PLAYER_PERSON_ID, [])).toThrow(/shop_open/);
  });

  it('a fired employee no longer holds machines', () => {
    let s = hire(twoStoves());
    const [a, b] = ids(s);
    const emp = employeesOf(s)[0].employeeId;
    s = setStations(s, PLAYER_PERSON_ID, [a]).state;
    s = setStations(s, emp, [b]).state;
    s = fireEmployee(s, emp).state;
    expect(unstaffedStations(s).map((u) => u.instanceId)).toEqual([b]);
  });
});

describe('skills', () => {
  const traits = { FOOD: 2, SER: 1, OPS: 0 };
  const base = () => ({ ...shop(), traits: { ...shop().traits, ...traits } });

  it('averages the player and a working employee for each skill the employee has', () => {
    const t = effectiveTraits(withEmployees(base(), [{ skills: { cook: 3, service: 2 } }]));
    expect(t.FOOD).toBe(2.5);
    expect(t.SER).toBe(1.5);
    expect(t.OPS).toBe(0);
  });

  it('several employees share the average with the player, one share each', () => {
    const t = effectiveTraits(withEmployees(base(), [{ skills: { cook: 3 } }, { skills: { cook: 1 } }]));
    expect(t.FOOD).toBe((2 + 3 + 1) / 3);
  });

  it('below morale 50 the skill counts in proportion; above 50 adds nothing', () => {
    expect(effectiveTraits(withEmployees(base(), [{ skills: { cook: 3 }, morale: 25 }])).FOOD).toBeCloseTo((2 + 3 * 0.5) / 2, 9);
    expect(effectiveTraits(withEmployees(base(), [{ skills: { cook: 3 }, morale: 100 }])).FOOD).toBe(2.5);
  });

  it('counts only working employees', () => {
    const s = withEmployees(base(), [{ skills: { cook: 3 } }]);
    expect(effectiveTraits({ ...s, unpaidExpensesThb: 1 }).FOOD).toBe(2);
    expect(effectiveTraits(base()).FOOD).toBe(2);
  });
});

describe('a working day', () => {
  it('opening with an employee: they come, the wage is charged at closing, morale rises', () => {
    const s = hire(shop());
    const emp = employeesOf(s)[0];
    const open = openShop(s).state;
    expect(open.today!.employeesCame).toEqual({ [emp.employeeId]: true });
    const { state, result: r } = finishDay(open);
    expect(r.staffWageThb).toBe(wageOf(s, emp));
    const line = r.staff![0];
    expect(line.wagePaidThb).toBe(wageOf(s, emp));
    expect(line.noShow).toBe(false);
    const noStaff = finishDay(openShop(shop()).state).result;
    expect(r.operatingCostThb).toBeGreaterThan(wageOf(s, emp));
    expect(noStaff.staffWageThb).toBeUndefined();
    expect(line.moraleChange).toBe(1 + (r.operatingProfitThb > 0 ? 1 : 0));
    expect(line.profit).toBe(r.operatingProfitThb > 0);
    expect(employeeById(state, emp.employeeId)!.morale).toBe(50 + line.moraleChange);
  });

  it('every employee is paid by their own skills', () => {
    const s = withEmployees(shop(), [{ skills: { cook: 2, manage: 1 } }, { skills: { cook: 1 } }]);
    const r = finishDay(openShop(s).state).result;
    // The test shop is open 4 hours today: 55 and 45 baht an hour (AUM2-CHG-224).
    expect(r.staffWageThb).toBe(220 + 180);
    expect(r.staff!.map((l) => l.wageThb)).toEqual([220, 180]);
  });

  it('a manager who is an employee costs the allowance on top', () => {
    let s = withEmployees(shop(), [{ skills: { cook: 2, manage: 1 } }]);
    s = appointManager(s, 'emp_t_1').state;
    expect(finishDay(openShop(s).state).result.staffWageThb).toBe(220 + 500);
  });

  it('no wage and a rest bonus when the shop does not open', () => {
    const s = hire(shop());
    const { state, result: r } = finishDay(s);
    expect(r.opened).toBe(false);
    expect(r.staffWageThb).toBe(0);
    expect(r.staff![0].rested).toBe(true);
    expect(r.staff![0].moraleChange).toBe(2);
    expect(employeesOf(state)[0].morale).toBe(52);
  });

  it('LEAD: every point adds 1 morale a day and takes 5% off the training fee, from the first point (AUM2-CHG-130)', () => {
    const lead = (points: number) => hire(shop({ traits: { FOOD: 0, OPS: 0, PROC: 0, SER: 0, LEAD: points } }));
    const rest = (s: GameState) => finishDay(s).state.branch.employees![0].morale;
    expect(rest(lead(0))).toBe(52);
    expect(rest(lead(1))).toBe(53);
    expect(rest(lead(3))).toBe(55);
    expect(trainingCostThb(lead(0))).toBe(TRAINING_COST_THB);
    expect(trainingCostThb(lead(1))).toBe(TRAINING_COST_THB * 0.95);
    expect(trainingCostThb(lead(4))).toBe(TRAINING_COST_THB * 0.8);
    // An employee manager lends their บริหารงาน level instead of the player's LEAD.
    let m = withEmployees(shop(), [{ skills: { manage: 2 } }]);
    m = appointManager(m, 'emp_t_1').state;
    expect(leadPointsOf(m)).toBe(2);
    expect(leadPointsOf({ ...m, branch: { ...m.branch, manager: null } })).toBe(0);
  });

  it('nothing about staff in the report for a branch without employees', () => {
    const r = finishDay(openShop(shop()).state).result;
    expect(r.staffWageThb).toBeUndefined();
    expect(r.staff).toBeUndefined();
  });

  it('unpaid bills keep employees home: morale −15, no wage, the shop still opens', () => {
    const s = { ...hire(shop()), unpaidExpensesThb: 300 };
    const open = openShop(s).state;
    const id = employeesOf(s)[0].employeeId;
    expect(open.today!.employeesCame).toEqual({ [id]: false });
    expect(employeeById(open, id)!.morale).toBe(35);
    const r = finishDay(open).result;
    expect(r.staff![0].noShow).toBe(true);
    expect(r.staffWageThb).toBe(0);
  });

  it('a no-show that takes morale to 0 makes the employee quit', () => {
    const s0 = { ...hire(shop()), unpaidExpensesThb: 300 };
    const id = employeesOf(s0)[0].employeeId;
    let s: GameState = s0;
    for (const expected of [35, 20, 5]) {
      s = openShop({ ...s, today: null }).state;
      expect(employeeById(s, id)!.morale).toBe(expected);
      s = { ...s, today: null };
    }
    const open = openShop(s).state;
    expect(employeesOf(open)).toHaveLength(0);
    expect(open.today!.employeesLeft).toHaveLength(1);
    const r = finishDay(open).result;
    expect(r.staff!.some((l) => l.quit)).toBe(true);
    expect(r.staffWageThb).toBe(0);
  });

  it('a manager who quits leaves the post empty', () => {
    let s: GameState = { ...hire(shop()), unpaidExpensesThb: 300 };
    const id = employeesOf(s)[0].employeeId;
    s = appointManager(s, id).state;
    s = { ...s, branch: { ...s.branch, employees: [{ ...employeesOf(s)[0], morale: 5 }] } };
    const open = openShop(s).state;
    expect(employeesOf(open)).toHaveLength(0);
    expect(open.branch.manager).toBeNull();
  });

  it('cash short at closing: the unpaid wage is carried, no +1 for a full wage, and next morning they stay home', () => {
    const s0 = hire(shop());
    const emp = employeesOf(s0)[0];
    let s: GameState = openShop(s0).state;
    s = { ...s, cashThb: 0, today: { ...s.today!, shopClosed: true } };
    const { state, result: r } = finishDay(s);
    expect(r.staffWageThb).toBe(wageOf(s0, emp));
    expect(r.staff![0].wagePaidThb).toBe(0);
    expect(state.unpaidExpensesThb).toBeGreaterThanOrEqual(wageOf(s0, emp));
    expect(r.staff![0].moraleChange).toBe(0);
    expect(workingEmployees(state)).toHaveLength(0);
  });

  it('a stock-out that turns away more than 1/5 of the orders costs 1 morale', () => {
    let s = shop();
    s.branch.ingredientLots.find((l) => l.optionId === 'mango_fresh')!.quantity = 1_000;
    s = hire(s);
    const r = finishDay(openShop(s).state).result;
    expect(r.stockOutUnits * 5).toBeGreaterThan(r.unitsSold + r.unfulfilledUnits);
    expect(r.operatingProfitThb).toBeLessThan(0);
    expect(r.staff![0].moraleChange).toBe(0);
  });

  it('a branch caps selling at 12 hours per day without stamina penalty', () => {
    const s = hire(shop());
    const s2 = { ...s, branch: { ...s.branch, schedule: { open: 7, close: 22 } } };
    const done = runRestOfDay(openShop(s2).state);
    expect(done.today!.hours).toHaveLength(12);
    const r = finishDay(done).result;
    expect(r.staff![0].moraleChange).toBe(1 + (r.operatingProfitThb > 0 ? 1 : 0) - (r.stockOutUnits * 5 > r.unitsSold + r.unfulfilledUnits ? 1 : 0));
  });
});

describe('training (Aum, 2026-12-02)', () => {
  const trained = () => withEmployees(shop(), [{ skills: { cook: 1 } }]);

  it('costs 2,000 THB now; the employee is away for 3 days but still paid every day', () => {
    let s = trained();
    const cash = s.cashThb;
    s = trainEmployee(s, 'emp_t_1', 'service').state;
    expect(s.cashThb).toBe(cash - 2000);
    const e = employeeById(s, 'emp_t_1')!;
    expect(e.trainingDaysLeft).toBe(3);
    expect(employeeWorks(s, e)).toBe(false);
    expect(workingEmployees(s)).toHaveLength(0);
    // Day 1 (shop open): not at work, wage paid, the fee is in the day's cost.
    const day1 = openShop(s).state;
    expect(day1.today!.employeesCame).toEqual({ emp_t_1: false });
    expect(employeeById(day1, 'emp_t_1')!.morale).toBe(50); // no no-show penalty for training
    const r1 = finishDay(day1);
    expect(r1.result.staffTrainingThb).toBe(2000);
    expect(r1.result.staffWageThb).toBe(360); // a training day pays 8 hours at 45
    expect(r1.result.staff![0].inTraining).toBe(true);
    expect(r1.result.staff![0].moraleChange).toBe(0);
    expect(employeeById(r1.state, 'emp_t_1')!.trainingDaysLeft).toBe(2);
    // Day 2 and 3 are the same; at the end of day 3 the skill rises by 1.
    const r2 = finishDay(openShop(r1.state).state);
    expect(r2.result.staffWageThb).toBe(360);
    expect(r2.result.staffTrainingThb).toBe(0);
    const r3 = finishDay(openShop(r2.state).state);
    expect(r3.result.staffWageThb).toBe(360);
    expect(r3.result.staff![0].trained).toBe('service');
    const after = employeeById(r3.state, 'emp_t_1')!;
    expect(after.skills).toEqual({ cook: 1, service: 1 });
    expect(after.trainingDaysLeft).toBeUndefined();
    // Back at work on day 4, and the wage has risen with the skill.
    expect(employeeWorks({ ...r3.state, today: null }, after)).toBe(true);
    expect(wageOf(r3.state, after, 8)).toBe(400); // 50 an hour for 8 hours
  });

  it('raises an existing skill by 1 up to 3 and refuses a maxed one', () => {
    let s = withEmployees(shop(), [{ skills: { cook: 2 } }]);
    s = trainEmployee(s, 'emp_t_1', 'cook').state;
    for (let i = 0; i < 3; i++) s = finishDay(s).state;
    expect(employeeById(s, 'emp_t_1')!.skills.cook).toBe(3);
    expect(() => trainEmployee(s, 'emp_t_1', 'cook')).toThrow(/skill_maxed/);
  });

  it('is refused while the shop is open, while already in training, or without 2,000 THB', () => {
    const s = trained();
    expect(() => trainEmployee({ ...s, cashThb: 1999 }, 'emp_t_1', 'cook')).toThrow(/insufficient_cash/);
    const training = trainEmployee(s, 'emp_t_1', 'service').state;
    expect(() => trainEmployee(training, 'emp_t_1', 'manage')).toThrow(/in_training/);
    expect(() => trainEmployee(openShop(s).state, 'emp_t_1', 'service')).toThrow(/shop_open/);
    expect(() => trainEmployee(s, 'emp_nobody', 'cook')).toThrow(/no_employee/);
  });

  it('the training state survives Save / Load', () => {
    const s = trainEmployee(trained(), 'emp_t_1', 'manage').state;
    expect(JSON.parse(JSON.stringify(s)).branch.employees[0]).toMatchObject({ trainingDaysLeft: 3, trainingSkill: 'manage' });
  });
});

describe('bonus', () => {
  it('200 THB once a day to each employee gives +1 morale and shows in the day', () => {
    let s = hire(shop());
    const id = employeesOf(s)[0].employeeId;
    const cash = s.cashThb;
    expect(() => giveEmployeeBonus(shop(), 'emp_nobody')).toThrow(/no_employee/);
    s = giveEmployeeBonus(s, id).state;
    expect(s.cashThb).toBe(cash - 200);
    expect(employeeById(s, id)!.morale).toBe(51);
    expect(() => giveEmployeeBonus(s, id)).toThrow(/bonus_given/);
    const r = finishDay(s).result;
    expect(r.staffBonusThb).toBe(200);
    expect(r.staff![0].moraleChange).toBe(2);
    const next = finishDay(s).state;
    expect(giveEmployeeBonus(next, id).state.cashThb).toBe(next.cashThb - 200);
  });

  it('is per employee: two can each get one on the same day', () => {
    let s = withEmployees(shop(), [{ skills: { cook: 1 } }, { skills: { cook: 1 } }]);
    s = giveEmployeeBonus(s, 'emp_t_1').state;
    s = giveEmployeeBonus(s, 'emp_t_2').state;
    expect(s.branch.staffBonusTodayThb).toBe(400);
  });

  it('refused without 200 THB', () => {
    const s = { ...hire(shop()), cashThb: 199 };
    expect(() => giveEmployeeBonus(s, employeesOf(s)[0].employeeId)).toThrow(/insufficient_cash/);
  });

  it('morale never goes above 100', () => {
    let s = hire(shop());
    const e = employeesOf(s)[0];
    s = { ...s, branch: { ...s.branch, employees: [{ ...e, morale: 100 }] } };
    expect(employeeById(giveEmployeeBonus(s, e.employeeId).state, e.employeeId)!.morale).toBe(100);
  });
});

describe('duties follow the real machines (bugfix A6)', () => {
  function twoStoves(): GameState {
    let s: GameState = sized({ ...createNewGameState(5, { businessTypeId: 'made_to_order', marketArea: AREA, allowedHours: { open: 8, close: 12 } }), cashThb: 1_000_000 }, 20);
    s = buyAndInstallAtPoint(s, 'boxed_stove_high_pressure', 'stove_1').state;
    s = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_2').state;
    return s;
  }
  const ids = (s: GameState) => stationUnits(s.branch).map((u) => u.instanceId);
  /** Player on stove 1, the hired employee on stove 2. */
  function manned(): { s: GameState; a: string; b: string; emp: string } {
    let s = hire(twoStoves());
    const [a, b] = ids(s);
    const emp = employeesOf(s)[0].employeeId;
    s = setStations(s, PLAYER_PERSON_ID, [a]).state;
    s = setStations(s, emp, [b]).state;
    return { s, a, b, emp };
  }

  it('replacing a stove drops the old key and moves its cook to the new stove, which produces', () => {
    const { s, a, b, emp } = manned();
    const step = buyAndInstallAtPoint(s, 'boxed_stove_3in1', 'stove_1');
    const n = step.result.installed.instanceId;
    expect(step.state.branch.stations![a]).toBeUndefined();
    expect(step.state.branch.stations![n]).toEqual([PLAYER_PERSON_ID]);
    expect(step.state.branch.stations![b]).toEqual([emp]);
    expect(unstaffedStations(step.state)).toEqual([]);
    expect(hourlyProductionCapacity(step.state.branch, 'stove', operatorCountOf(step.state))).toBeGreaterThan(25);
  });

  it('a new stove that takes fewer people keeps only as many as it takes', () => {
    let { s, emp } = manned();
    const big = buyAndInstallAtPoint(s, 'boxed_stove_commercial_6burner', 'stove_1');
    s = setStations(big.state, emp, [big.result.installed.instanceId]).state;
    expect(s.branch.stations![big.result.installed.instanceId]).toEqual([PLAYER_PERSON_ID, emp]);
    const small = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_1');
    expect(small.state.branch.stations![small.result.installed.instanceId]).toEqual([PLAYER_PERSON_ID]);
    expect(small.state.branch.stations![big.result.installed.instanceId]).toBeUndefined();
  });

  it('a cook already at the limit of the group does not move to the new stove', () => {
    let { s, a, b } = manned();
    // The player moves to stove 2 too (stove limit is one each): stove 1 loses its cook first.
    s = { ...s, branch: { ...s.branch, stations: { [a]: [PLAYER_PERSON_ID], [b]: [PLAYER_PERSON_ID] } } };
    const step = buyAndInstallAtPoint(s, 'boxed_stove_3in1', 'stove_1');
    expect(step.state.branch.stations![step.result.installed.instanceId]).toEqual([]);
  });

  it('selling a stove removes only its key', () => {
    const { s, a, b } = manned();
    const sold = sellEquipment(s, b).state;
    expect(Object.keys(sold.branch.stations!)).toEqual([a]);
  });

  it('a branch placed automatically stays automatic after a replacement', () => {
    const s = twoStoves();
    expect(s.branch.stations).toBeUndefined();
    expect(buyAndInstallAtPoint(s, 'boxed_stove_3in1', 'stove_1').state.branch.stations).toBeUndefined();
  });

  it('a seizure at another branch removes the key there and leaves the branch in view alone', () => {
    const { s, a, b } = manned();
    const other = { ...structuredClone(s.branch), branchId: 'branch_2' };
    const home = { ...structuredClone(s.branch), installedEquipment: [], stations: { keep: ['x'] } };
    const two: GameState = { ...s, branch: home, otherBranches: [other] };
    const loan = { ...two.loan!, overdueDays: 31, pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: 0 };
    const seized = seizeEquipment(two, loan)!;
    expect(seized.branchId).toBe('branch_2');
    expect(two.branch.branchId).toBe('branch_1');
    expect(two.branch.stations).toEqual({ keep: ['x'] });
    const left = two.otherBranches![0].stations!;
    expect(Object.keys(left).sort()).toEqual([a, b].filter((id) => id !== seized.instanceId));
  });
});

describe('the player takes the manager post only when the manager has a slot to go back to (bugfix B1)', () => {
  function staffed(ordinary: number, managerEmployee = true): GameState {
    const s = shop();
    const people = Array.from({ length: ordinary + (managerEmployee ? 1 : 0) }, (_, i) => ({
      employeeId: `emp_b1_${i}`, name: `คน ${i}`, gender: 'male' as const, portraitId: 'Male-01', skills: { cook: 1 }, morale: 50, hiredDay: 1,
    }));
    return { ...s, branch: { ...s.branch, employees: people, manager: managerEmployee ? people[0].employeeId : null } };
  }

  it('all slots full with an employee manager: refused, nothing changes', () => {
    const open = employeeSlotsOpen(shop());
    expect(open).toBeGreaterThan(0);
    const s = staffed(open);
    expect(employeeSlotsUsed(s)).toBe(open);
    expect(checkAssignPlayerManager(s)).toBe('no_slot');
    expect(() => assignPlayerManager(s)).toThrow(/no_slot/);
    expect(s.branch.manager).toBe('emp_b1_0');
  });

  it('one slot free: the old manager takes it and the slots become full', () => {
    const open = employeeSlotsOpen(shop());
    const s = staffed(open - 1);
    expect(checkAssignPlayerManager(s)).toBeNull();
    const after = assignPlayerManager(s).state;
    expect(after.branch.manager).toBe(PLAYER_PERSON_ID);
    expect(employeeSlotsUsed(after)).toBe(open);
  });

  it('an empty manager post can be taken even with every slot full', () => {
    const open = employeeSlotsOpen(shop());
    const s = staffed(open, false);
    expect(checkAssignPlayerManager(s)).toBeNull();
    expect(assignPlayerManager(s).state.branch.manager).toBe(PLAYER_PERSON_ID);
  });
});

describe('branch candidate hiding and paid reroll (AUM2-CHG-182)', () => {
  it('hides hired candidates immediately and supports 500 THB reroll up to 3 times per day', () => {
    let s = { ...shop(), cashThb: 5_000 };
    const initial = availableEmployeeCandidates(s);
    expect(initial).toHaveLength(3);
    expect(branchRerollsLeft(s)).toBe(3);

    // Hiring hides the candidate from availableEmployeeCandidates immediately.
    s = hireEmployee(s, initial[0].employeeId).state;
    expect(availableEmployeeCandidates(s)).toHaveLength(2);
    expect(availableEmployeeCandidates(s).some((c) => c.employeeId === initial[0].employeeId)).toBe(false);

    // Reroll costs 500 THB and yields 3 fresh candidates with _r1 suffix.
    const cashBefore = s.cashThb;
    const r1 = rerollBranchCandidates(s);
    s = r1.state;
    expect(s.cashThb).toBe(cashBefore - 500);
    expect(branchRerollsLeft(s)).toBe(2);
    expect(r1.result).toHaveLength(3);
    expect(r1.result[0].employeeId).toContain('_r1');

    // Reroll 2 and 3 exhaust the daily limit.
    s = rerollBranchCandidates(s).state;
    s = rerollBranchCandidates(s).state;
    expect(branchRerollsLeft(s)).toBe(0);
    expect(checkRerollBranchCandidates(s)).toBe('reroll_limit');

    // Insufficient cash refusal.
    const broke = { ...shop(), cashThb: 300 };
    expect(checkRerollBranchCandidates(broke)).toBe('insufficient_cash');
  });
});

