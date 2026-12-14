// AUM2-CHG-156: dine-in shops (tables, seated customers by period, 1.5 × service time, one extra hour of waiting,
// 10% service charge), the Isan / Northern sticky-rice add-on and menus that need a tool (toaster).
import { describe, expect, it } from 'vitest';
import {
  branchPointsOf,
  dineInWarePointsOf,
  orderAddOnChancePct,
  orderAddOnOf,
  SEGMENT_IDS,
  sellsDineIn,
  shopPointsOf,
  tablePointsOf,
} from '../../src/config';
import {
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  checkOpenShop,
  finishDay,
  missingTools,
  openMenu,
  openShop,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
import { missingDineInWare, seatTurnsThisHour } from '../../src/engine/day';
import { missingEquipmentFamilies } from '../../src/engine/production';
import { hourOrders, storeShare } from '../../src/engine/demand';
import { shopSizesForBusiness } from '../../src/engine/marketAreas';
import { createNewGameState, type GameState } from '../../src/state';

const area = (shopSizeSqm: number) => ({
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
  shopSizeSqm,
});

function blank(businessTypeId: string, sqm: number, cash = 1_000_000): GameState {
  return { ...createNewGameState(5, { businessTypeId, marketArea: area(sqm), allowedHours: { open: 7, close: 21 } }), cashThb: cash };
}

const CUP = { cupResourceId: 'packaging_cup_thin_plastic_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };
const ESPRESSO = { coffee_bean: 'coffee_bean_robusta', drinking_water: 'drinking_water_basic' };

/** A coffee shop; a shop that sells dine-in also gets the dish set and dishwasher unless `ware` is false. */
function coffeeShop(sqm: number, tables = 0, ware = sqm >= 20): GameState {
  let s = blank('coffee', sqm);
  if (ware) {
    s = buyAndInstallAtPoint(s, 'dish_set_basic', 'dish_rack').state;
    s = buyAndInstallAtPoint(s, 'dishwasher_compact', 'dishwasher').state;
  }
  s = buyAndInstallAtPoint(s, 'espresso_two_group_multiboiler', 'counter_1').state;
  s = buyAndInstallAtPoint(s, 'espresso_two_group_multiboiler', 'counter_2').state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  for (let i = 1; i <= tables; i++) s = buyAndInstallAtPoint(s, 'table_tb02', `table_${i}`).state;
  s = buyIngredient(s, 'coffee_bean_robusta', 20).state;
  s = buyIngredient(s, 'drinking_water_basic', 40).state;
  s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 10).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 10).state;
  s = setBranchRecipe(s, 'coffee_espresso', ESPRESSO, CUP).state;
  s = setProductPrice(s, 'coffee_espresso', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

function playDay(s: GameState) {
  expect(checkOpenShop(s)).toBeNull();
  const ran = runRestOfDay(openShop(s).state);
  return { state: ran, report: finishDay(ran).result };
}

describe('dine-in shop sizes and tables', () => {
  it('a Dine-in business picks 10 / 20 / 40 / 80 m²; only 20 m² and up sells dine-in', () => {
    expect(shopSizesForBusiness('coffee').map((x) => x.sqm)).toEqual([12, 24, 48, 80]);
    expect(shopSizesForBusiness('pork_skewer').map((x) => x.sqm)).toEqual([12]);
    expect(sellsDineIn(blank('coffee', 10).branch)).toBe(false);
    expect(sellsDineIn(blank('coffee', 20).branch)).toBe(true);
    expect(sellsDineIn(blank('smoothie', 10).branch)).toBe(false);
  });

  it('table points: 3 / 6 / 12 by size, only where the shop sells dine-in, tables only', () => {
    expect([20, 40, 80].map((sqm) => tablePointsOf(sqm).length)).toEqual([3, 6, 12]);
    expect(branchPointsOf(blank('coffee', 10).branch)).toHaveLength(shopPointsOf('coffee', 10).length);
    // 40 m²: the dish set and dishwasher points, then 6 table points.
    expect(branchPointsOf(blank('coffee', 40).branch)).toHaveLength(shopPointsOf('coffee', 40).length + 2 + 6);
    expect(checkInstallAtPoint(blank('coffee', 20), 'table_tb02', 'table_3')).toBeNull();
    expect(() => checkInstallAtPoint(blank('coffee', 20), 'table_tb02', 'table_4')).toThrow(/Unknown install point/);
    expect(() => checkInstallAtPoint(blank('coffee', 10), 'table_tb02', 'table_1')).toThrow(/Unknown install point/);
    expect(checkInstallAtPoint(blank('coffee', 20), 'fridge_minibar', 'table_1')).toBe('incompatible');
    expect(checkInstallAtPoint(blank('coffee', 20), 'table_tb02', 'fridge')).toBe('incompatible');
  });

  it('the dish set hangs on its own wall point and the dishwasher has its own point, only where the shop sells dine-in', () => {
    expect(dineInWarePointsOf(20).map((p) => [p.pointId, p.surface, p.families])).toEqual([
      ['dishwasher', 'floor', ['dishwasher']],
      ['dish_rack', 'wall', ['dish_set']],
    ]);
    expect(checkInstallAtPoint(blank('coffee', 20), 'dish_set_basic', 'dish_rack')).toBeNull();
    expect(checkInstallAtPoint(blank('coffee', 20), 'dishwasher_compact', 'dishwasher')).toBeNull();
    expect(checkInstallAtPoint(blank('coffee', 20), 'dish_set_basic', 'dishwasher')).toBe('incompatible');
    expect(checkInstallAtPoint(blank('coffee', 20), 'dishwasher_compact', 'counter_3')).toBe('incompatible');
    expect(() => checkInstallAtPoint(blank('coffee', 10), 'dish_set_basic', 'dish_rack')).toThrow(/Unknown install point/);
  });

  it('tables seat nobody without both the dish set and the dishwasher', () => {
    expect(seatTurnsThisHour(coffeeShop(20, 3, false).branch)).toBe(0);
    expect(missingDineInWare(coffeeShop(20, 3, false).branch)).toEqual(['dish_set', 'dishwasher']);
    let s = blank('coffee', 20);
    s = buyAndInstallAtPoint(s, 'table_tb02', 'table_1').state;
    s = buyAndInstallAtPoint(s, 'dish_set_basic', 'dish_rack').state;
    expect(missingDineInWare(s.branch)).toEqual(['dishwasher']);
    expect(seatTurnsThisHour(s.branch)).toBe(0);
    s = buyAndInstallAtPoint(s, 'dishwasher_compact', 'dishwasher').state;
    expect(seatTurnsThisHour(s.branch)).toBe(12);
  });

  it('each 6-seat table takes 12 seated customers an hour (2 turns)', () => {
    expect(seatTurnsThisHour(coffeeShop(20, 0).branch)).toBe(0);
    expect(seatTurnsThisHour(coffeeShop(20, 3).branch)).toBe(36);
  });
});

describe('a dine-in day', () => {
  it('without tables, customers who want to sit leave; take-away customers still buy', () => {
    const { report } = playDay(coffeeShop(20, 0));
    expect(report.noSeatCustomers).toBeGreaterThan(0);
    expect(report.dineInCustomers ?? 0).toBe(0);
    expect(report.unitsSold).toBeGreaterThan(0);
  });

  it('with tables but no dish set or dishwasher, customers who want to sit leave; take-away still sells', () => {
    const { report } = playDay(coffeeShop(20, 3, false));
    expect(report.noSeatCustomers).toBeGreaterThan(0);
    expect(report.dineInCustomers ?? 0).toBe(0);
    expect(report.unitsSold).toBeGreaterThan(0);
  });

  it('dine-in orders use the shop\'s cups: with no packaging at all, seated customers still buy and take-away sells nothing', () => {
    const shop = coffeeShop(20, 3);
    const { state, report } = playDay({ ...shop, branch: { ...shop.branch, packagingLots: [] } });
    const d = state.today!.dineIn!;
    expect(d.units).toBeGreaterThan(0);
    expect(report.unitsSold).toBe(d.units);
  });

  it('the dishwasher uses 1 electricity unit and 15 litres of water each open hour', () => {
    const withWare = playDay(coffeeShop(20, 0, true));
    const without = playDay(coffeeShop(20, 0, false));
    const hours = withWare.state.branch.operatingHoursToday;
    expect(hours).toBeGreaterThan(0);
    expect(withWare.report.electricityThb - without.report.electricityThb).toBe(Math.round(hours * 1 * 5));
    expect(withWare.report.waterThb - without.report.waterThb).toBe(Math.round(hours * 0.015 * 10));
  });

  it('with tables, seated customers buy, pay a 10% service charge, and never pass seats × 2 an hour', () => {
    const { state, report } = playDay(coffeeShop(20, 3));
    const d = state.today!.dineIn!;
    expect(d.customers).toBeGreaterThan(0);
    expect(report.dineInCustomers).toBe(d.customers);
    expect(report.serviceChargeThb).toBe(Math.round((d.revenueExactThb * 10) / 100));
    expect(d.serviceChargeExactThb).toBeCloseTo(d.revenueExactThb / 10, 6);
    const openHours = state.today!.hours.filter((h) => !h.blockedBy).length;
    expect(d.customers).toBeLessThanOrEqual(36 * openHours);
    // Day revenue = take-away food + dine-in food + service charge.
    const food = report.products.reduce((s, p) => s + p.revenueThb, 0);
    expect(Math.abs(report.revenueThb - food - (report.serviceChargeThb ?? 0))).toBeLessThanOrEqual(state.today!.hours.length);
  });

  it('a 12 m² coffee shop converts ~30% of dine-in-intent customers to takeaway and never counts the rest as no-seat or missed (AUM2-CHG-188)', () => {
    const small = playDay(coffeeShop(10, 0));
    const big = playDay(coffeeShop(20, 3));
    expect(small.report.dineInCustomers).toBeUndefined();
    expect(small.report.noSeatCustomers).toBeUndefined();
    expect(small.report.noSeatUnits).toBeUndefined();
    expect(small.report.unitsSold).toBeGreaterThan(0);
    // 12 m² gains ~30% of dine-in-intent customers as takeaway, so it serves more than pure takeaway alone,
    // while 24 m² with tables still serves more total customers by seating the remaining 70%.
    const pureTakeaway = big.report.customers - (big.report.dineInCustomers ?? 0);
    expect(small.report.customers).toBeGreaterThan(pureTakeaway);
    expect(small.report.customers).toBeLessThan(big.report.customers);
    // With high-capacity E05 machines and plenty of stock, no-seat walk-aways never inflate capacity-missed units.
    const smallCapacityMissed =
      small.report.unfulfilledUnits - small.report.stockOutUnits - (small.report.failedUnits ?? 0) - (small.report.noSeatUnits ?? 0);
    expect(smallCapacityMissed).toBe(0);
  });

  it('a 24 m² dine-in shop with no tables separates noSeatUnits from capacity-missed units (AUM2-CHG-188)', () => {
    const noTables = playDay(coffeeShop(20, 0));
    expect(noTables.report.noSeatCustomers).toBeGreaterThan(0);
    expect(noTables.report.noSeatUnits).toBeGreaterThanOrEqual(noTables.report.noSeatCustomers!);
    const capacityMissed =
      noTables.report.unfulfilledUnits -
      noTables.report.stockOutUnits -
      (noTables.report.failedUnits ?? 0) -
      (noTables.report.noSeatUnits ?? 0);
    expect(capacityMissed).toBe(0);
  });

  it('Delivery and Social Media customers never sit: their orders are marked', () => {
    const s = coffeeShop(20, 3);
    const orders = hourOrders({
      gameSeed: s.gameSeed, day: 1, weather: 'normal', category: 'commercial', dailyTraffic: 20_000, competitorCount: 0,
      reputation: 0, menu: openMenu(s), businessTypeId: 'coffee', marketing: { socialAds: true, attractionA: 1, boost: 1 } as never,
    }, 12);
    expect(orders.some((o) => o.social)).toBe(true);
    expect(orders.some((o) => !o.social)).toBe(true);
  });
});

describe('sticky rice add-on (Isan)', () => {
  const LARB = {
    pork_meat: 'pork_ground', shallot: 'shallot_fresh', mint_leaf: 'mint_leaf_fresh', roasted_rice_powder: 'roasted_rice_powder_basic',
    dried_chili_flakes: 'dried_chili_flakes_basic', lime: 'lime_fresh', fish_sauce: 'fish_sauce_basic', drinking_water: 'drinking_water_basic',
  };
  const BOX = { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };

  function isanShop(riceKg: number): GameState {
    let s = blank('isan_food', 10);
    s = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_1').state;
    s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
    s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
    for (const id of Object.values(LARB)) s = buyIngredient(s, id, id === 'pork_ground' ? 20 : 3).state;
    if (riceKg > 0) s = buyIngredient(s, 'sticky_rice_plain', riceKg).state;
    s = buyPackaging(s, 'packaging_box_foam_t1', 10).state;
    s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 10).state;
    s = setBranchRecipe(s, 'isan_larb_moo', LARB, BOX).state;
    s = setProductPrice(s, 'isan_larb_moo', 60).state;
    return { ...s, dayStartCashThb: s.cashThb };
  }

  it('50–70% of orders take sticky rice (75 g a portion) at the price of the rice stars: plain 1★ = 10 baht (AUM2-CHG-213)', () => {
    const { state } = playDay(isanShop(20));
    const rice = state.today!.products.sticky_rice_add_on;
    const foodUnits = state.today!.products.isan_larb_moo.units;
    expect(rice.units).toBeGreaterThan(0);
    expect(rice.units).toBeLessThan(foodUnits);
    expect(rice.revenueThb).toBeCloseTo(rice.units * 10, 6);
  });

  it('the menu screen names the machine kind a menu still needs (Aum 2026-12-07)', () => {
    const s = isanShop(1); // a stove only
    expect(missingEquipmentFamilies(s.branch, 'isan_larb_moo')).toEqual([]);
    expect(missingEquipmentFamilies(s.branch, 'isan_nam_tok_moo')).toEqual(['grill']);
    expect(missingEquipmentFamilies(s.branch, 'isan_som_tam_thai')).toEqual(['mortar']);
  });

  it('with no sticky rice in stock, the shop opens and still sells the food; the summary counts only the missing rice wanted by orders (AUM2-CHG-213)', () => {
    const withRice = playDay(isanShop(20));
    const { state, report } = playDay(isanShop(0));
    expect(report.unitsSold).toBeGreaterThan(0);
    expect(state.today!.products.sticky_rice_add_on?.units ?? 0).toBe(0);
    expect(state.today!.addOnShortUnits).toBe(withRice.state.today!.products.sticky_rice_add_on.units);
    expect(state.today!.addOnShortUnits).toBeGreaterThan(0);
    expect(state.today!.addOnShortUnits).toBeLessThan(report.unitsSold);
    expect(report.addOnShortUnits).toBe(state.today!.addOnShortUnits);
  });

  it('when the sticky rice runs out during the day, the food keeps selling and only the missing portions are lost', () => {
    const withRice = playDay(isanShop(20));
    const { state, report } = playDay(isanShop(1));
    // 1 kg is 13 portions of 75 g; no more rice is sold than that.
    expect(state.today!.products.sticky_rice_add_on.units).toBeLessThanOrEqual(Math.floor(1000 / 75));
    expect(state.today!.addOnShortUnits).toBeGreaterThan(0);
    expect(report.addOnShortUnits).toBe(state.today!.addOnShortUnits);
    // The food sells as on a day with plenty of rice (the price judgement is the same).
    expect(state.today!.products.isan_larb_moo.units).toBe(withRice.state.today!.products.isan_larb_moo.units);
  });

  it('the shop chooses the rice; a 2★ rice sells at 15 baht a portion', () => {
    let s = isanShop(0);
    s = buyIngredient(s, 'sticky_rice_black', 20).state;
    s = { ...s, branch: { ...s.branch, orderAddOnOptionId: 'sticky_rice_black' } };
    const rice = playDay(s).state.today!.products.sticky_rice_add_on;
    expect(rice.units).toBeGreaterThan(0);
    expect(rice.revenueThb).toBeCloseTo(rice.units * 15, 6);
  });

  it('the customer counts the rice price: rice above the 10-baht normal price widens the price gap (AUM2-CHG-158)', () => {
    const plain = isanShop(0);
    const menuPlain = openMenu(plain).find((m) => m.productId === 'isan_larb_moo')!;
    expect([menuPlain.addOnPriceThb, menuPlain.addOnReferencePriceThb]).toEqual([10, 10]);
    const pea = { ...plain, branch: { ...plain.branch, orderAddOnOptionId: 'sticky_rice_butterfly_pea' } };
    const menuPea = openMenu(pea).find((m) => m.productId === 'isan_larb_moo')!;
    expect([menuPea.addOnPriceThb, menuPea.addOnReferencePriceThb]).toEqual([20, 10]);
    // Plain rice leaves the share as without an add-on; 3★ rice (10 baht above normal) is like a dish priced 10 baht higher.
    const at = (m: typeof menuPlain) => storeShare('white_collar', m, 0, 0);
    const noAddOn = { ...menuPlain, addOnPriceThb: undefined, addOnReferencePriceThb: undefined };
    expect(at(menuPlain)).toEqual(at(noAddOn));
    expect(at(menuPea)).toEqual(at({ ...noAddOn, setPriceThb: noAddOn.setPriceThb + 10 }));
    const share = ([n, d]: [number, number]) => n / d;
    expect(share(at(menuPea))).toBeLessThan(share(at(menuPlain)));
  });

  it('sticky rice order chance stays within 50–70% for every customer segment (AUM2-CHG-213)', () => {
    const addOn = orderAddOnOf('isan_food')!;
    expect(addOn.defaultOrderChancePct).toBe(60);
    for (const seg of SEGMENT_IDS) {
      const pct = orderAddOnChancePct(addOn, seg);
      expect(pct).toBeGreaterThanOrEqual(50);
      expect(pct).toBeLessThanOrEqual(70);
    }
  });
});

describe('menus that need a tool', () => {
  it('coconut ice cream toast is not sold without a toaster', () => {
    let s = blank('dessert_cafe', 20);
    expect(missingTools(s.branch, 'coconut_ice_cream_toast_bingsu')).toEqual(['toaster']);
    const toasterPoint = branchPointsOf(s.branch).find((p) => p.families.includes('toaster'))!;
    s = buyAndInstallAtPoint(s, 'toaster_two_slot', toasterPoint.pointId).state;
    expect(missingTools(s.branch, 'coconut_ice_cream_toast_bingsu')).toEqual([]);
  });
});

describe('moving to a smaller shop', () => {
  it('tables without a point go to the bag; extra staff go to the waiting list, the player picks who stays', async () => {
    const { relocateBranch, downsizePlan } = await import('../../src/engine');
    let s = coffeeShop(40, 5);
    const staff = Array.from({ length: 5 }, (_, i) => ({ employeeId: `e${i + 1}`, name: `คนที่ ${i + 1}` }));
    s = { ...s, branch: { ...s.branch, employees: staff.map((e) => ({ ...(s.branch.employees?.[0] ?? {}), ...e })) as never } };
    const plan = downsizePlan(s, { shopSizeSqm: 20 });
    expect(plan.toBag.map((e) => e.pointId)).toEqual(['table_4', 'table_5']);
    expect(plan.staffSlots).toBe(4);
    expect(plan.staffOver).toBe(1);
    const moved = relocateBranch(s, {
      provinceId: s.branch.provinceId,
      marketArea: { ...s.branch.marketArea!, marketAreaId: 'TH-10-commercial-02', shopSizeSqm: 20 },
      allowedHours: { open: 7, close: 21 },
      depositThb: 0,
      keepEmployeeIds: ['e1', 'e2', 'e4', 'e5'],
    }).state;
    expect(moved.branch.installedEquipment.filter((e) => e.pointId?.startsWith('table_')).map((e) => e.pointId)).toEqual(['table_1', 'table_2', 'table_3']);
    expect(moved.centralBag.equipment.filter((e) => e.equipmentId === 'table_tb02')).toHaveLength(2);
    expect(moved.branch.employees!.map((e) => e.employeeId)).toEqual(['e1', 'e2', 'e4', 'e5']);
    expect((moved.waitingStaff ?? []).map((e) => e.employeeId)).toEqual(['e3']);
  });

  it('a 10 m² shop sells take-away only, so every table leaves', async () => {
    const { downsizePlan } = await import('../../src/engine');
    // 3 tables + the dish set + the dishwasher.
    expect(downsizePlan(coffeeShop(20, 3), { shopSizeSqm: 10 }).toBag).toHaveLength(5);
  });
});
