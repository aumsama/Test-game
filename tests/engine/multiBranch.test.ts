// AUM2-CHG-135: many branches — opening a new branch, every branch selling on the same day, one Daily Closing, and the
// player working at one branch only (Aum, 2026-12-02 multi-branch design).
import { describe, expect, it } from 'vitest';
import { getProduct, NEW_BRANCH_MIN_CASH_THB, NEW_BRANCH_MIN_DAY, PACKAGING_OPTIONS, productIdsOf } from '../../src/config';
import {
  assignPlayerManager,
  branchToday,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkNewBranch,
  checkOpenDay,
  dayRunning,
  effectiveTraits,
  employeeCandidates,
  finishDay,
  menuCopyCandidatesForBusiness,
  openNewBranch,
  openShop,
  operatorCountOf,
  playerBranchIdOf,
  readyBranchIds,
  runHour,
  runRestOfDay,
  setBranchRecipe,
  setOrderAddOnOption,
  setProductPrice,
  setToppingActive,
  switchBranch,
  branchView,
} from '../../src/engine';
import { seizeEquipment } from '../../src/engine/debt';
import { addEventWaste, rentRaiseFactor } from '../../src/engine/events';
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

function worker(id: string, skills: Employee['skills']): Employee {
  return { employeeId: id, name: id, gender: 'female', portraitId: 'Female-01', skills, morale: 50, hiredDay: 1 };
}

/** Branch 1 is the ready shop the player runs; branch 2 is a copy in another Area run by an employee manager. */
function twoBranches(seed = 7, second: Partial<Branch> = {}): GameState {
  const s = readyShop(seed);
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

describe('opening a new branch (AUM2-CHG-135)', () => {
  const input = { businessTypeId: 'boxed_meal', provinceId: 'TH-50', shopName: 'ครัวเหนือ', marketArea: AREA2, allowedHours: { open: 6, close: 20 }, depositThb: 6000 };

  it('needs 30 played days and 100,000 baht in cash, and no open shop', () => {
    const s = createNewGameState(1, { marketArea: AREA });
    expect(NEW_BRANCH_MIN_DAY).toBe(31);
    expect(NEW_BRANCH_MIN_CASH_THB).toBe(100_000);
    expect(checkNewBranch({ ...s, day: 30, cashThb: 500_000 })).toBe('too_early');
    expect(checkNewBranch({ ...s, day: 31, cashThb: 99_999 })).toBe('not_enough_cash');
    expect(checkNewBranch({ ...s, day: 31, cashThb: 100_000 })).toBeNull();
    const open = { ...readyShop(), day: 31, cashThb: 200_000 };
    expect(checkNewBranch(openShop(open).state)).toBe('day_running');
  });

  it('opens an empty branch with no manager, pays only the deposit and shows the new branch', () => {
    const s = { ...createNewGameState(1, { marketArea: AREA }), day: 40, cashThb: 150_000 };
    const { state, result } = openNewBranch(s, input);
    expect(result).toEqual({ branchId: 'branch_2', depositThb: 6000 });
    expect(state.cashThb).toBe(144_000);
    expect(state.branch).toMatchObject({ branchId: 'branch_2', businessTypeId: 'boxed_meal', provinceId: 'TH-50', shopName: 'ครัวเหนือ', manager: null, openedDay: 40, marketArea: AREA2 });
    expect(state.branch.installedEquipment).toEqual([]);
    expect(state.branch.schedule).toEqual({ open: 6, close: 18 });
    expect(state.otherBranches?.map((b) => b.branchId)).toEqual(['branch_1']);
    expect(state.ledger.at(-2)).toMatchObject({ type: 'area_deposit', branchId: 'branch_2', cashOutThb: 6000 });
    // The player keeps working at branch 1.
    expect(playerBranchIdOf(state)).toBe('branch_1');
  });

  it('lowers the deposit with NEG, refuses an Area the career already has and a deposit cash cannot cover', () => {
    const s = { ...createNewGameState(1, { marketArea: AREA, traits: { NEG: 2 } }), day: 40, cashThb: 150_000 };
    expect(openNewBranch(s, input).result.depositThb).toBe(5400);
    expect(() => openNewBranch(s, { ...input, marketArea: AREA })).toThrow('area_taken');
    expect(() => openNewBranch(s, { ...input, depositThb: 200_000 })).toThrow('deposit_short');
    const three = openNewBranch(openNewBranch(s, input).state, { ...input, marketArea: { ...AREA, marketAreaId: 'x3' } });
    expect(three.result.branchId).toBe('branch_3');
  });
});

describe('every branch sells on the same day (AUM2-CHG-135)', () => {
  it('opens every ready branch with one button and closes them in one Daily Closing', () => {
    const single = readyShop();
    const one = finishDay(runRestOfDay(openShop(single).state));
    // Branch 2 in another province, so it is not half a competitor of branch 1 (AUM2-CHG-223).
    const s = twoBranches(7, { provinceId: 'TH-50' });
    expect(readyBranchIds(s)).toEqual(['branch_1', 'branch_2']);
    const opened = openShop(s).state;
    expect(opened.today?.openHour).toBe(7);
    expect(branchToday(opened, 'branch_2')?.openHour).toBe(7);
    const { state, result } = finishDay(opened);
    expect(result.branches?.map((b) => b.branchId)).toEqual(['branch_1', 'branch_2']);
    const [b1, b2] = result.branches!;
    // The player's branch sells exactly as it did alone.
    expect(b1.revenueThb).toBe(one.result.revenueThb);
    expect(b1.unitsSold).toBe(one.result.unitsSold);
    expect(b2.opened).toBe(true);
    expect(b2.revenueThb).toBeGreaterThan(0);
    // All branches together.
    expect(result.revenueThb).toBe(b1.revenueThb + b2.revenueThb);
    expect(result.rentThb).toBe(800 + 600);
    expect(result.operatingCostThb).toBe(b1.operatingCostThb + b2.operatingCostThb);
    expect(result.operatingProfitThb).toBe(b1.operatingProfitThb + b2.operatingProfitThb);
    expect(result.unitsSold).toBe(b1.unitsSold + b2.unitsSold);
    expect(result.products[0].units).toBe(b1.unitsSold + b2.unitsSold);
    expect(result.staff?.map((l) => l.employeeId)).toEqual(['boss']);
    expect(result.cashEndThb).toBe(state.cashThb);
    // Both branches are ready for the next day and the branch being looked at did not change.
    expect(state.today).toBeNull();
    expect(state.otherBranches?.[0].heldToday).toBeUndefined();
    expect(state.branch.branchId).toBe('branch_1');
    expect(state.otherBranches?.[0].operatingHoursToday).toBe(0);
  });

  it('a branch that is not ready stays closed today but still pays its rent', () => {
    const s = twoBranches(7, { recipes: {}, setPrices: {} });
    expect(readyBranchIds(s)).toEqual(['branch_1']);
    const { result } = finishDay(openShop(s).state);
    const b2 = result.branches![1];
    expect(b2.opened).toBe(false);
    expect(b2.revenueThb).toBe(0);
    expect(b2.rentThb).toBe(600);
    expect(result.rentThb).toBe(1400);
  });

  it('opens the other branches when the one being looked at is not ready, and looks at an open one', () => {
    const s = switchBranch(twoBranches(7, { recipes: {}, setPrices: {} }), 'branch_2').state;
    expect(checkOpenDay(s)).toBeNull();
    const opened = openShop(s).state;
    expect(opened.branch.branchId).toBe('branch_1');
    expect(opened.today).not.toBeNull();
    expect(branchToday(opened, 'branch_2')).toBeNull();
  });

  it('keeps the clock running until the last branch closes, each at its own closing hour (max 12h each)', () => {
    const s = twoBranches(7, { schedule: { open: 12, close: 23 } });
    let st = openShop(s).state;
    expect(st.hour).toBe(7);
    expect(branchToday(st, 'branch_2')?.openHour).toBe(12);
    st = runHour(st).state;
    st = runHour(st).state;
    expect(branchToday(st, 'branch_2')?.hours).toEqual([]);
    while (st.hour! < 19) st = runHour(st).state;
    expect(st.today?.shopClosed).toBe(true);
    expect(dayRunning(st)).toBe(true);
    st = runRestOfDay(st);
    expect(st.hour).toBe(23);
    expect(branchToday(st, 'branch_2')?.hours.at(-1)?.hour).toBe(22);
  });

  it('cannot switch branches while the shops are open; the bag goes with the branch being looked at', () => {
    const s = twoBranches();
    expect(() => switchBranch(openShop(s).state, 'branch_2')).toThrow('day_running');
    const bag = { ...s, branch: { ...s.branch, ingredientLots: [...s.branch.ingredientLots, { ...s.branch.ingredientLots[0], lotId: 'bag1', location: 'central_bag' as const }] } };
    const moved = switchBranch(bag, 'branch_2').state;
    expect(moved.branch.ingredientLots.some((l) => l.lotId === 'bag1')).toBe(true);
    expect(moved.otherBranches?.[0].ingredientLots.some((l) => l.lotId === 'bag1')).toBe(false);
  });
});

describe('the player works at one branch (AUM2-CHG-135)', () => {
  it("counts the player's FOOD, SER and work only at the player's branch", () => {
    const s = { ...twoBranches(), traits: { FOOD: 4, OPS: 2, PROC: 0, SER: 4, NEG: 0 } };
    expect(effectiveTraits(s)).toMatchObject({ FOOD: 4, SER: 4, OPS: 2 });
    const there = branchView(s, 'branch_2');
    // Branch 2's only employee manages (บริหารงาน 2): no cook or service skill there, and the player's are not there.
    expect(effectiveTraits(there)).toMatchObject({ FOOD: 0, SER: 0, OPS: (2 + 2) / 2 });
    expect(operatorCountOf(there)).toBe(1);
    expect(operatorCountOf(s)).toBe(1);
    const cook = branchView({ ...s, otherBranches: [{ ...s.otherBranches![0], employees: [worker('boss', { manage: 2 }), worker('c', { cook: 3 })] }] }, 'branch_2');
    expect(effectiveTraits(cook).FOOD).toBe(3);
  });

  it('each branch sells for its own scheduled hours up to the 12-hour daily cap', () => {
    const s = twoBranches(7, { schedule: { open: 10, close: 22 } });
    const st = runRestOfDay(openShop(s).state);
    expect(st.today?.hours).toHaveLength(12);
    expect(branchToday(st, 'branch_2')?.hours).toHaveLength(12);
    expect(branchToday(st, 'branch_2')?.hours.at(-1)?.hour).toBe(21);
  });

  it("taking another branch's manager post moves the player there and leaves the old post empty", () => {
    const s = switchBranch(twoBranches(7, { manager: null, employees: [] }), 'branch_2').state;
    const moved = assignPlayerManager(s).state;
    expect(moved.branch.manager).toBe('player');
    expect(playerBranchIdOf(moved)).toBe('branch_2');
    expect(moved.otherBranches?.[0].manager).toBeNull();
    // A single-branch career never stores where the player works.
    const one = assignPlayerManager({ ...createNewGameState(1), branch: { ...createNewGameState(1).branch, manager: null } }).state;
    expect('playerBranchId' in one).toBe(false);
  });

  it('every branch has its own three job candidates each day; branch 1 keeps its faces', () => {
    const s = twoBranches();
    const first = employeeCandidates(s);
    expect(first.map((e) => e.employeeId)).toEqual(['emp_1_1', 'emp_1_2', 'emp_1_3']);
    expect(first).toEqual(employeeCandidates(readyShop()));
    const second = employeeCandidates(branchView(s, 'branch_2'));
    expect(second.map((e) => e.employeeId)).toEqual(['emp_b2_1_1', 'emp_b2_1_2', 'emp_b2_1_3']);
    expect(second.map((e) => e.name + e.portraitId)).not.toEqual(first.map((e) => e.name + e.portraitId));
  });
});

describe('rent raise of a later branch (AUM2-CHG-135)', () => {
  it('counts full years from the branch’s own opening day', () => {
    const s = { ...twoBranches(), day: 400, events: { list: [], lastEnded: {}, rentRaises: 1 } };
    expect(rentRaiseFactor(s)).toBeCloseTo(1.05);
    const late = { ...s, otherBranches: [{ ...s.otherBranches![0], openedDay: 100 }] };
    expect(rentRaiseFactor(branchView(late, 'branch_2'))).toBe(1);
    expect(rentRaiseFactor(branchView({ ...late, day: 465 }, 'branch_2'))).toBeCloseTo(1.05);
  });
});

describe('bad debt with many branches (AUM2-CHG-135)', () => {
  it('the bank seizes the most valuable equipment from any branch', () => {
    const s = structuredClone(twoBranches());
    const two = s.otherBranches![0];
    two.installedEquipment[0].bookValueThb = 999_999;
    const id = two.installedEquipment[0].instanceId + '_b2';
    two.installedEquipment[0].instanceId = id;
    const loan = { termYears: 10, originalPrincipalThb: 5_000_000, pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: 0 };
    const seized = seizeEquipment(s, loan);
    expect(seized?.priceThb).toBe(700_000 - 1);
    expect(s.otherBranches![0].installedEquipment.some((e) => e.instanceId === id)).toBe(false);
    expect(s.branch.installedEquipment.length).toBe(2);
  });
});

describe('event waste is booked at the branch it happened (bugfix A1)', () => {
  const withWaste = (s: GameState, waste: NonNullable<NonNullable<GameState['events']>['wasteToday']>): GameState => ({
    ...s,
    events: { ...(s.events ?? { list: [], lastEnded: {} }), wasteToday: waste } as GameState['events'],
  });
  const branchWaste = (r: ReturnType<typeof finishDay>['result'], id: string) => r.branches!.find((b) => b.branchId === id)!.wasteThb;

  it('123 baht at branch 1 and 50 at branch 2: each branch books its own, 173 in all, profit 173 lower', () => {
    const s = twoBranches();
    const base = finishDay(s).result;
    const r = finishDay(withWaste(s, { day: s.day, thb: 173, byBranch: { branch_1: 123, branch_2: 50 } })).result;
    expect(branchWaste(r, 'branch_1') - branchWaste(base, 'branch_1')).toBe(123);
    expect(branchWaste(r, 'branch_2') - branchWaste(base, 'branch_2')).toBe(50);
    expect(r.wasteThb - base.wasteThb).toBe(173);
    expect(base.operatingProfitThb - r.operatingProfitThb).toBe(173);
  });

  it('a CEO with no shop of their own still sees every branch waste', () => {
    const s = { ...twoBranches(), playerBranchId: null };
    const base = finishDay(s).result;
    const r = finishDay(withWaste(s, { day: s.day, thb: 50, byBranch: { branch_2: 50 } })).result;
    expect(r.wasteThb - base.wasteThb).toBe(50);
    expect(branchWaste(r, 'branch_2') - branchWaste(base, 'branch_2')).toBe(50);
  });

  it('an older total with no branch split counts once for the career, and only at a branch when there is one', () => {
    const two = twoBranches();
    const base2 = finishDay(two).result;
    const r2 = finishDay(withWaste(two, { day: two.day, thb: 80 })).result;
    expect(r2.wasteThb - base2.wasteThb).toBe(80);
    expect(branchWaste(r2, 'branch_1')).toBe(branchWaste(base2, 'branch_1'));
    expect(branchWaste(r2, 'branch_2')).toBe(branchWaste(base2, 'branch_2'));
    const one = readyShop();
    expect(finishDay(withWaste(one, { day: one.day, thb: 80 })).result.wasteThb - finishDay(one).result.wasteThb).toBe(80);
  });

  it('waste of an earlier day is not counted again', () => {
    const s = twoBranches();
    const r = finishDay(withWaste(s, { day: s.day - 1, thb: 99, byBranch: { branch_1: 99 } })).result;
    expect(r.wasteThb).toBe(finishDay(s).result.wasteThb);
  });
});

describe('damaged goods twice in one day add up at the same branch (bugfix A1)', () => {
  it('adds to the branch amount instead of replacing it', () => {
    const ev = { list: [], lastEnded: {} } as unknown as NonNullable<GameState['events']>;
    addEventWaste(ev, 5, 'branch_1', 100);
    addEventWaste(ev, 5, 'branch_2', 50);
    addEventWaste(ev, 5, 'branch_1', 23);
    expect(ev.wasteToday).toEqual({ day: 5, thb: 173, byBranch: { branch_1: 123, branch_2: 50 } });
    // A new day starts from zero.
    addEventWaste(ev, 6, 'branch_1', 10);
    expect(ev.wasteToday).toEqual({ day: 6, thb: 10, byBranch: { branch_1: 10 } });
  });
});

describe('copying menus and prices when opening a new branch before company registration (AUM2-CHG-190)', () => {
  it('lists same-business branches with recipes sorted by 7-day sales and returns empty after company registration', () => {
    const base = { ...readyShop(), day: 40, cashThb: 200_000 };
    base.branch.shopName = 'หมูปิ้งป้าแดง';
    base.branch.recentUnits = [{ day: 39, units: { pork_skewer_set: 40 } }];

    const b2: Branch = {
      ...structuredClone(base.branch),
      branchId: 'branch_2',
      shopName: 'หมูปิ้งป้าแดง สาขา 2',
      marketArea: AREA2,
      recentUnits: [{ day: 39, units: { pork_skewer_set: 120 } }],
    };
    const b3Other: Branch = {
      ...structuredClone(base.branch),
      branchId: 'branch_3',
      businessTypeId: 'coffee',
      shopName: 'ร้านกาแฟ',
      recipes: {},
      setPrices: {},
      marketArea: { ...AREA2, marketAreaId: 'TH-10-education-03' },
    };
    const state: GameState = { ...base, otherBranches: [b2, b3Other] };

    const candidates = menuCopyCandidatesForBusiness(state, 'pork_skewer');
    expect(candidates.map((c) => c.branchId)).toEqual(['branch_2', 'branch_1']);
    expect(candidates[0]).toMatchObject({
      branchId: 'branch_2',
      shopName: 'หมูปิ้งป้าแดง สาขา 2',
      recipeCount: 1,
      pricedCount: 1,
      toppingCount: 0,
      addOnNameTh: null,
      totalUnits7d: 120,
    });
    expect(menuCopyCandidatesForBusiness(state, 'coffee')).toEqual([]);

    // After company registration, central company menu applies automatically so no manual copy candidates are returned.
    const withCompany: GameState = {
      ...state,
      company: {
        name: 'บริษัท ป้าแดง จำกัด',
        registeredDay: 40,
        registeredCapitalThb: 1_000_000,
        totalShares: 100_000,
        ownerShares: 100_000,
        menu: { recipes: {}, setPrices: {}, activeToppings: [] },
        staff: [],
        office: { seats: 10, rentPerMonthThb: 30_000, depositThb: 90_000 },
        ownerSalaryThb: 30_000,
        cashThb: 1_000_000,
      } as unknown as NonNullable<GameState['company']>,
    };
    expect(menuCopyCandidatesForBusiness(withCompany, 'pork_skewer')).toEqual([]);
  });

  it('copies recipes and prices independently so branch 2 can edit or add menus without changing branch 1', () => {
    const s = { ...readyShop(), day: 40, cashThb: 200_000 };
    s.branch.shopName = 'หมูปิ้งสาขาแรก';
    const { state: opened } = openNewBranch(s, {
      businessTypeId: 'pork_skewer',
      provinceId: 'TH-10',
      shopName: 'หมูปิ้งสาขาสอง',
      marketArea: AREA2,
      allowedHours: { open: 7, close: 21 },
      depositThb: 6000,
      copyMenuFromBranchId: 'branch_1',
    });

    expect(opened.branch.branchId).toBe('branch_2');
    expect(opened.branch.recipes.pork_skewer_set).toEqual(s.branch.recipes.pork_skewer_set);
    expect(opened.branch.setPrices.pork_skewer_set).toBe(45);

    // Changing price on branch 2 does not affect branch 1.
    const repriced = setProductPrice(opened, 'pork_skewer_set', 55).state;
    expect(repriced.branch.setPrices.pork_skewer_set).toBe(55);
    expect(repriced.otherBranches?.[0].setPrices.pork_skewer_set).toBe(45);

    // Changing recipe option on branch 2 does not mutate branch 1's recipe object.
    const changed = setBranchRecipe(
      repriced,
      'pork_skewer_set',
      { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_black', pork_marinade: 'marinade_basic' },
      { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
    ).state;
    expect(changed.branch.recipes.pork_skewer_set.selectedOptions.sticky_rice).toBe('sticky_rice_black');
    expect(changed.otherBranches?.[0].recipes.pork_skewer_set.selectedOptions.sticky_rice).toBe('sticky_rice_plain');
  });

  it('starts with empty menus when copyMenuFromBranchId is omitted or from a different business type', () => {
    const s = { ...readyShop(), day: 40, cashThb: 200_000 };
    const fresh = openNewBranch(s, {
      businessTypeId: 'pork_skewer',
      provinceId: 'TH-10',
      shopName: 'เริ่มใหม่เอง',
      marketArea: AREA2,
      allowedHours: { open: 7, close: 21 },
      depositThb: 6000,
      copyMenuFromBranchId: null,
    }).state;
    expect(fresh.branch.recipes).toEqual({});
    expect(fresh.branch.setPrices).toEqual({});

    const otherBiz = openNewBranch(s, {
      businessTypeId: 'boxed_meal',
      provinceId: 'TH-10',
      shopName: 'ข้าวกล่องสาขาใหม่',
      marketArea: AREA2,
      allowedHours: { open: 7, close: 21 },
      depositThb: 6000,
      copyMenuFromBranchId: 'branch_1',
    }).state;
    expect(otherBiz.branch.recipes).toEqual({});
    expect(otherBiz.branch.setPrices).toEqual({});
  });

  it('copies active toppings for topping businesses and order add-on rice for Isan/Northern businesses', () => {
    const defaultOptionsFor = (productId: string) =>
      Object.fromEntries(getProduct(productId).recipeSlots.map((slot) => [slot.parentIngredientId, slot.allowedOptions[0]]));
    const firstPkg = (category: 'box' | 'cup' | 'bag') =>
      Object.values(PACKAGING_OPTIONS).find((p) => p.category === category)!.resourceId;

    // Smoothie with active toppings
    let smoothie = createNewGameState(3, { businessTypeId: 'smoothie', marketArea: AREA, allowedHours: { open: 7, close: 21 } });
    smoothie = setBranchRecipe(
      smoothie,
      'banana_smoothie',
      defaultOptionsFor('banana_smoothie'),
      { cupResourceId: firstPkg('cup'), bagResourceId: firstPkg('bag') },
    ).state;
    smoothie = setProductPrice(smoothie, 'banana_smoothie', 45).state;
    smoothie = setToppingActive(smoothie, 'topping_pearl', true).state;
    smoothie = setToppingActive(smoothie, 'topping_jelly', true).state;
    smoothie = { ...smoothie, day: 40, cashThb: 200_000 };

    const smoothieCandidates = menuCopyCandidatesForBusiness(smoothie, 'smoothie');
    expect(smoothieCandidates[0].toppingCount).toBe(2);

    const smoothie2 = openNewBranch(smoothie, {
      businessTypeId: 'smoothie',
      provinceId: 'TH-10',
      shopName: 'สมูทตี้ สาขา 2',
      marketArea: AREA2,
      allowedHours: { open: 7, close: 21 },
      depositThb: 6000,
      copyMenuFromBranchId: 'branch_1',
    }).state;
    expect(smoothie2.branch.activeToppings).toEqual(['topping_pearl', 'topping_jelly']);
    expect(smoothie2.branch.setPrices.banana_smoothie).toBe(45);

    // Isan food with sticky rice add-on
    let isan = createNewGameState(4, { businessTypeId: 'isan_food', marketArea: AREA, allowedHours: { open: 10, close: 22 } });
    const isanProductId = productIdsOf('isan_food')[0];
    const isanProduct = getProduct(isanProductId);
    isan = setBranchRecipe(isan, isanProductId, defaultOptionsFor(isanProductId), {
      boxResourceId: isanProduct.requiresBox ? firstPkg('box') : null,
      cupResourceId: isanProduct.requiresCup ? firstPkg('cup') : null,
      bagResourceId: isanProduct.requiresBag ? firstPkg('bag') : null,
    }).state;
    isan = setProductPrice(isan, isanProductId, 60).state;
    isan = setOrderAddOnOption(isan, 'sticky_rice_black').state;
    isan = { ...isan, day: 40, cashThb: 200_000 };

    const isanCandidates = menuCopyCandidatesForBusiness(isan, 'isan_food');
    expect(isanCandidates[0].addOnNameTh).toBeTruthy();

    const isan2 = openNewBranch(isan, {
      businessTypeId: 'isan_food',
      provinceId: 'TH-10',
      shopName: 'ส้มตำ สาขา 2',
      marketArea: AREA2,
      allowedHours: { open: 10, close: 22 },
      depositThb: 6000,
      copyMenuFromBranchId: 'branch_1',
    }).state;
    expect(isan2.branch.orderAddOnOptionId).toBe('sticky_rice_black');
    expect(isan2.branch.setPrices[isanProductId]).toBe(60);
  });
});
