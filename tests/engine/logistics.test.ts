// AUM2-CHG-148: the purchasing department, logistics by region and the branch policy's stock targets
// (Aum 2026-12-03 18:00–18:18 BKK; company-phase-design-v4 5.2 / 5.3 as changed by Aum).
import { describe, expect, it } from 'vitest';
import {
  addTruck,
  branchesPerTruckInRegion,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  closeLogistics,
  copyBranchPolicy,
  checkPolicyChange,
  deliveryBranchIds,
  effectiveBranchStockTargets,
  foundCompany,
  defaultLogisticsRegion,
  isTruckWorking,
  logisticsMaxRegions,
  logisticsRegionOf,
  marketPriceThb,
  policyStockKeys,
  purchasingDiscountPct,
  purchasingUnitPriceThb,
  regionFuelDiscountPct,
  regionFuelPerTruckThb,
  regionGap,
  regionHasLogistics,
  removeTruck,
  rentWarehouse,
  returnWarehouse,
  runDepartmentsMorning,
  setBranchOrder,
  setBranchPolicy,
  setBranchRecipe,
  setDeptPolicies,
  setLogisticsRegion,
  setLogisticsRegions,
  setProductPrice,
  shopStockUnits,
  truckCapacity,
  truckDailyDepreciationThb,
  warehouseDepositThb,
  warehouseRentPerMonthThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { PROVINCES } from '../../src/engine/marketAreas';
import { createNewGameState, type Branch, type GameState, type HqStaff } from '../../src/state';

const PORK = 'pork_skewer_set';
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const NORTH = PROVINCES.find((p) => p.region === 'ภาคเหนือ')!.provinceId;

/** A registered company with five pork branches in Bangkok and a fridge at each. */
function company(traits: Partial<GameState['traits']> = {}): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0, ...traits } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 1).state;
  s = buyIngredient(s, 'sticky_rice_plain', 1).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 1).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 1).state;
  s = setBranchRecipe(s, PORK, { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' }, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
  s = setProductPrice(s, PORK, 45).state;
  s.branch.ingredientLots = [];
  s.branch.packagingLots = [];
  const extra = (n: number): Branch => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, employees: [], manager: null });
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day: dayOfDate(0, 6, 10), cashThb: 3_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 2_000_000, seats: 10 }).state;
}

const hq = (department: HqStaff['department'], over: Partial<HqStaff> = {}): HqStaff => ({
  staffId: `hq_${department}`, name: 'ก', gender: 'female', department, level: 1, morale: 50, hiredDay: 0, ...over,
});
const branch = (s: GameState, id: string) => (s.branch.branchId === id ? s.branch : s.otherBranches!.find((b) => b.branchId === id)!);

/** Purchasing and logistics staff, a warehouse and one rented truck in Bangkok. */
function delivering(): GameState {
  let s = company();
  s.company!.staff = [hq('purchasing'), hq('logistics', { region: 'bangkok' })];
  s = rentWarehouse(s, 'bangkok').state;
  s = addTruck(s, 'bangkok', false).state;
  return s;
}

describe('regions', () => {
  it('puts a branch in the region of its province', () => {
    expect(logisticsRegionOf('TH-10')).toBe('bangkok');
    expect(logisticsRegionOf(NORTH)).toBe('north');
    expect(logisticsRegionOf('nowhere')).toBe('bangkok');
  });

  it('a new logistics person starts on the first region with branches and nobody yet', () => {
    const s = company();
    branch(s, 'branch_5').provinceId = NORTH;
    expect(defaultLogisticsRegion(s)).toBe('bangkok');
    s.company!.staff = [hq('logistics', { region: 'bangkok' })];
    expect(defaultLogisticsRegion(s)).toBe('north');
  });
});

describe('delivery needs a logistics person, a warehouse and trucks in the region', () => {
  it('delivers only when all three are there and purchasing looks after the branch', () => {
    let s = company();
    s.company!.staff = [hq('purchasing')];
    expect(regionGap(s, 'bangkok')).toBe('no_staff');
    s.company!.staff.push(hq('logistics', { region: 'bangkok' }));
    expect(regionGap(s, 'bangkok')).toBe('no_warehouse');
    s = rentWarehouse(s, 'bangkok').state;
    expect(regionGap(s, 'bangkok')).toBe('no_truck');
    expect(deliveryBranchIds(s)).toEqual([]);
    s = addTruck(s, 'bangkok', false).state;
    expect(regionGap(s, 'bangkok')).toBeNull();
    expect(deliveryBranchIds(s)).toEqual(['branch_1', 'branch_2', 'branch_3', 'branch_4', 'branch_5']);
    // A logistics person moved to another region leaves Bangkok without delivery.
    s = setLogisticsRegion(s, 'hq_logistics', 'north').state;
    expect(deliveryBranchIds(s)).toEqual([]);
  });

  it('a branch in another region needs that region\'s own logistics', () => {
    const s = delivering();
    branch(s, 'branch_5').provinceId = NORTH;
    expect(deliveryBranchIds(s)).toEqual(['branch_1', 'branch_2', 'branch_3', 'branch_4']);
  });
});

describe('warehouses and trucks', () => {
  it('a warehouse costs a 3-month deposit, which comes back when it is returned', () => {
    const s = company({ ADM: 2, NEG: 0 });
    expect(warehouseRentPerMonthThb(s)).toBe(27_000);
    expect(warehouseDepositThb(s)).toBe(90_000);
    const rented = rentWarehouse(s, 'bangkok').state;
    expect(rented.cashThb).toBe(s.cashThb - 90_000);
    expect(() => rentWarehouse(rented, 'bangkok')).toThrow();
    const back = returnWarehouse(rented, 'bangkok').state;
    expect(back.cashThb).toBe(s.cashThb);
  });

  it('a bought truck costs 600,000 and sells at its book value, at most 85% of the price (AUM2-CHG-223)', () => {
    const s = company();
    const r = addTruck(s, 'bangkok', true);
    expect(r.state.cashThb).toBe(s.cashThb - 600_000);
    const sold = removeTruck(r.state, 'bangkok', r.result.truckId);
    expect(sold.result.cashInThb).toBe(510_000);
  });
});

describe('purchasing each morning', () => {
  it('stock targets list only what the branch\'s menus use, in purchase units', () => {
    const s = company();
    const keys = policyStockKeys(s, s.branch);
    expect(keys).toEqual(expect.arrayContaining(['ing:pork_belly', 'ing:sticky_rice_plain', 'ing:marinade_basic', 'pkg:packaging_box_foam_t1', 'pkg:packaging_bag_thin_plastic_t1']));
    expect(checkPolicyChange(s, 'branch_1', { stockTargets: { 'ing:beef': 2 } })).toBe('bad_stock');
    expect(checkPolicyChange(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 1.5 } })).toBe('bad_stock');
    const set = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 3 } }).state;
    expect(set.branch.policy!.stockTargets).toEqual({ 'ing:pork_belly': 3 });
    const copied = copyBranchPolicy(set, 'branch_1', ['branch_2']).state;
    expect(branch(copied, 'branch_2').policy!.stockTargets).toEqual({ 'ing:pork_belly': 3 });
  });

  it('buys up to the targets at the day\'s price less 5%, into the fridge', () => {
    let s = delivering();
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 3 } }).state;
    const price = marketPriceThb(s, 'ingredient', 'pork_belly');
    const cash = s.cashThb;
    runDepartmentsMorning(s, null);
    expect(shopStockUnits(s.branch, 'ing:pork_belly')).toBeCloseTo(3);
    expect(s.branch.ingredientLots.every((l) => l.location === 'fridge' && l.daysLeft != null)).toBe(true);
    expect(cash - s.cashThb).toBe(Math.round(price * 3 * 0.95));
    expect(s.company!.deptToday!.purchases).toEqual([{ branchId: 'branch_1', thb: cash - s.cashThb }]);
    expect(s.company!.logistics!.fuelTodayThb).toBe(325); // 300 per truck + 25 for one branch (AUM2-CHG-224)
    // Next morning the stock is still there: nothing more is bought.
    s.company!.deptToday = undefined;
    s.company!.logistics!.fuelTodayThb = undefined;
    const before = s.cashThb;
    runDepartmentsMorning(s, null);
    expect(s.cashThb).toBe(before);
  });

  it('buys what fits in storage or cash and says what was short', () => {
    let s = delivering();
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 100_000 } }).state;
    s = setBranchPolicy(s, 'branch_2', { stockTargets: { 'ing:pork_belly': 1 } }).state;
    s.cashThb = 1_000;
    runDepartmentsMorning(s, null);
    const short = s.company!.deptToday!.purchaseShort!;
    expect(short.some((x) => x.branchId === 'branch_1' && x.reason === 'storage')).toBe(true);
    expect(short.some((x) => x.reason === 'cash')).toBe(true);
    expect(s.cashThb).toBeGreaterThanOrEqual(0);
  });
});

describe('logistics costs at closing', () => {
  it('pays truck rent and fuel daily, depreciates bought trucks and pays warehouse rent and drivers at month end', () => {
    let s = delivering();
    s = addTruck(s, 'bangkok', true).state;
    s.company!.logistics!.fuelTodayThb = 400;
    const cash = s.cashThb;
    const day = closeLogistics(s, false);
    expect(day).toMatchObject({ truckRentThb: 1_500, fuelThb: 400, depreciationThb: truckDailyDepreciationThb(), warehouseRentThb: 0, driverSalaryThb: 0 });
    expect(cash - s.cashThb).toBe(1_900);
    // June has 30 days: after the last day, a whole month of rent and two drivers.
    for (let i = 0; i < 29; i++) closeLogistics(s, i === 28);
    const owned = s.company!.logistics!;
    expect(owned.warehouseRentAccruedThb).toBe(0);
    expect(owned.driverSalaryAccruedThb).toBe(0);
  });

  it('month end pays 30,000 rent and 18,000 per driver for a full month', () => {
    const s = delivering();
    s.day = dayOfDate(0, 6, 1);
    let paid = { warehouseRentThb: 0, driverSalaryThb: 0 };
    for (let d = 1; d <= 30; d++) {
      const r = closeLogistics(s, d === 30);
      paid = { warehouseRentThb: paid.warehouseRentThb + r.warehouseRentThb, driverSalaryThb: paid.driverSalaryThb + r.driverSalaryThb };
    }
    expect(paid).toEqual({ warehouseRentThb: 30_000, driverSalaryThb: 18_000 });
  });
});

describe('purchasing stocks the add-on sticky rice (bugfix A3)', () => {
  const SOM_TAM = 'isan_som_tam_thai';
  /** Branch 1 turned into an Isan shop selling som tam (no sticky rice in the recipe), black rice as its add-on. */
  function isan(s: GameState, rice?: string): GameState {
    const slots = { green_papaya: 'papaya_green', tomato: 'tomato_sida', yardlong_bean: 'yardlong_bean_fresh', garlic: 'garlic_fresh', chili: 'chili_fresh', lime: 'lime_fresh', fish_sauce: 'fish_sauce_basic', palm_sugar: 'palm_sugar_basic', peanut: 'peanut_basic', dried_shrimp: 'dried_shrimp_basic' };
    s.branch.businessTypeId = 'isan_food';
    s.branch.recipes = { [SOM_TAM]: { selectedOptions: slots, boxResourceId: 'packaging_box_foam_t1', cupResourceId: null, bagResourceId: 'packaging_bag_thin_plastic_t1' } };
    s.branch.setPrices = { [SOM_TAM]: 50 };
    s.branch.orderAddOnOptionId = rice;
    return s;
  }

  it('the add-on rice is a stock target even though no recipe uses it, listed once', () => {
    const s = isan(company(), 'sticky_rice_black');
    const keys = policyStockKeys(s, s.branch);
    expect(keys.filter((k) => k === 'ing:sticky_rice_black')).toHaveLength(1);
    expect(checkPolicyChange(s, 'branch_1', { stockTargets: { 'ing:sticky_rice_black': 2 } })).toBeNull();
  });

  it('without a choice the default rice is the target', () => {
    const s = isan(company());
    expect(policyStockKeys(s, s.branch)).toContain('ing:sticky_rice_plain');
  });

  it('the same rice in a recipe and as the add-on shows once', () => {
    const s = company();
    s.branch.businessTypeId = 'isan_food';
    s.branch.orderAddOnOptionId = 'sticky_rice_plain';
    // The pork recipe already uses plain sticky rice.
    expect(policyStockKeys(s, s.branch).filter((k) => k === 'ing:sticky_rice_plain')).toHaveLength(1);
  });

  it('a shop with no add-on gets no extra rice, and a shop with no menu on sale gets nothing', () => {
    const pork = company();
    pork.branch.recipes[PORK].selectedOptions.sticky_rice = 'sticky_rice_plain';
    expect(policyStockKeys(pork, pork.branch).some((k) => k === 'ing:sticky_rice_black')).toBe(false);
    const closed = isan(company(), 'sticky_rice_black');
    closed.branch.setPrices = {};
    expect(policyStockKeys(closed, closed.branch)).toEqual([]);
  });

  it('purchasing buys the target into storage, and buys nothing once it is there', () => {
    let s = delivering();
    s = buyAndInstallEquipment(s, 'cabinet_wood').state;
    s = isan(s, 'sticky_rice_black');
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:sticky_rice_black': 2 } }).state;
    runDepartmentsMorning(s, null);
    expect(shopStockUnits(s.branch, 'ing:sticky_rice_black')).toBeCloseTo(2);
    s.company!.deptToday = undefined;
    const before = s.cashThb;
    runDepartmentsMorning(s, null);
    expect(s.cashThb).toBe(before);
  });
});

describe('purchasing and logistics Lv.1-5 scaling (AUM2-CHG-181)', () => {
  it('purchasing bulk discount scales 5/6/7/8% by effective level, capped at 8% (AUM2-CHG-223)', () => {
    const s = delivering();
    const base = marketPriceThb(s, 'ingredient', 'pork_belly');
    for (const [lv, pct] of [[1, 5], [2, 6], [3, 7], [4, 8], [5, 8]] as const) {
      s.company!.staff = [hq('purchasing', { level: lv }), hq('logistics', { region: 'bangkok' })];
      expect(purchasingDiscountPct(s)).toBe(pct);
      expect(purchasingUnitPriceThb(s, 'ing:pork_belly')).toBeCloseTo(base * (1 - pct / 100));
    }
  });

  it('logistics supports 1/1/2/2/3 regions, 15-30 branches/truck, 0-20% fuel discount and works 100% while training', () => {
    expect([1, 2, 3, 4, 5].map(logisticsMaxRegions)).toEqual([1, 1, 2, 2, 3]);
    let s = delivering();
    // Lv.3 logistics can manage 2 regions (bangkok + north), fails on 3 regions.
    s.company!.staff = [hq('purchasing'), hq('logistics', { level: 3, region: 'bangkok', trainingDaysLeft: 10 })];
    expect(regionHasLogistics(s, 'bangkok')).toBe(true);
    expect(() => setLogisticsRegions(s, 'hq_logistics', ['bangkok', 'north', 'south'])).toThrow('too_many_regions');
    s = setLogisticsRegions(s, 'hq_logistics', ['bangkok', 'north']).state;
    expect(regionHasLogistics(s, 'bangkok')).toBe(true);
    expect(regionHasLogistics(s, 'north')).toBe(true);

    // Truck capacity (50/60/70/80/90) and fuel discount (0/5/10/15/20%) use highest level in the region.
    for (const [lv, perTruck, disc, fuel] of [
      [1, 15, 0, 300],
      [2, 18, 5, 285],
      [3, 22, 10, 270],
      [4, 26, 15, 255],
      [5, 30, 20, 240],
    ] as const) {
      s.company!.staff = [
        hq('purchasing'),
        hq('logistics', { staffId: 'lg_low', level: 1, regions: ['bangkok'] }),
        hq('logistics', { staffId: 'lg_hi', level: lv, regions: ['bangkok'] }),
      ];
      expect(branchesPerTruckInRegion(s, 'bangkok')).toBe(perTruck);
      expect(truckCapacity(s, 'bangkok')).toBe(perTruck);
      expect(regionFuelDiscountPct(s, 'bangkok')).toBe(disc);
      expect(regionFuelPerTruckThb(s, 'bangkok')).toBe(fuel);
    }

    // Morning delivery books discounted fuel: (300 + 25) less 20% = 260 at Lv.5.
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 1 } }).state;
    s.company!.logistics!.fuelTodayThb = undefined;
    runDepartmentsMorning(s, null);
    expect(s.company!.logistics!.fuelTodayThb).toBe(260);
  });

  it('expired owned trucks (bookValueThb === 0) stop providing capacity and stop accruing driver salary (AUM2-CHG-182)', () => {
    let s = company();
    s.company!.staff = [hq('purchasing'), hq('logistics', { region: 'bangkok' })];
    s = rentWarehouse(s, 'bangkok').state;
    s = addTruck(s, 'bangkok', true).state;
    const truck = s.company!.logistics!.regions.bangkok.trucks[0];
    expect(isTruckWorking(truck)).toBe(true);
    expect(truckCapacity(s, 'bangkok')).toBe(15);

    // Expire the owned truck.
    truck.bookValueThb = 0;
    expect(isTruckWorking(truck)).toBe(false);
    expect(truckCapacity(s, 'bangkok')).toBe(0);
    expect(deliveryBranchIds(s)).toEqual([]);

    // Closing logistics accrues 0 driver salary for an expired owned truck.
    const res = closeLogistics(s, false);
    expect(res.depreciationThb).toBe(0);
    expect(s.company!.logistics!.driverSalaryAccruedThb ?? 0).toBe(0);
  });

  it('deliveryBranchIds respects company branchOrder priority (AUM2-CHG-182)', () => {
    let s = delivering();
    s = setBranchOrder(s, ['branch_5', 'branch_3', 'branch_1']).state;
    expect(deliveryBranchIds(s)).toEqual(['branch_5', 'branch_3', 'branch_1', 'branch_2', 'branch_4']);
  });
});

describe('Company Phase 3: purchasingStockMode auto_20 / auto_30 & cashReserve exemption (AUM2-CHG-183)', () => {
  it('computes auto_20 / auto_30 targets from 7-day average recentUnits and falls back to manual when no sales history exists', () => {
    let s = delivering();
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 4 } }).state;
    s = setDeptPolicies(s, { purchasingStockMode: 'auto_20' }).state;

    // No recentUnits -> falls back to manual stockTargets.
    expect(effectiveBranchStockTargets(s, s.branch)).toEqual({ 'ing:pork_belly': 4 });

    // Record 2 days of recent sales: 100 and 100 sets/day (avg 100 sets/day).
    // pork_skewer_set uses 80 g pork_belly/set -> 100 * 80 = 8,000 g = 8 kg/day.
    // auto_20 -> 8 * 1.2 = 9.6 kg -> ceil = 10 kg; auto_30 -> 8 * 1.3 = 10.4 kg -> ceil = 11 kg.
    s.branch.recentUnits = [
      { day: s.day - 2, units: { pork_skewer_set: 100 } },
      { day: s.day - 1, units: { pork_skewer_set: 100 } },
    ];
    const auto20 = effectiveBranchStockTargets(s, s.branch);
    expect(auto20['ing:pork_belly']).toBe(10);

    s = setDeptPolicies(s, { purchasingStockMode: 'auto_30' }).state;
    const auto30 = effectiveBranchStockTargets(s, s.branch);
    expect(auto30['ing:pork_belly']).toBe(11);
  });

  it('purchasing still buys essential branch stock even when cash is below cashReserveThb', () => {
    let s = delivering();
    s = setBranchPolicy(s, 'branch_1', { stockTargets: { 'ing:pork_belly': 2 } }).state;
    s = setDeptPolicies(s, { cashReserveThb: 1_000_000 }).state;
    s.cashThb = 50_000;
    runDepartmentsMorning(s, null);
    expect(shopStockUnits(s.branch, 'ing:pork_belly')).toBeCloseTo(2);
    expect(s.cashThb).toBeLessThan(50_000);
  });
});


