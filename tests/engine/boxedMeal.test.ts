// AUM2-CHG-120: the boxed-meal shop plays end to end — stoves S01–S05, eggs in trays, per-business customers.
import { describe, expect, it } from 'vitest';
import { PRODUCTS, productIdsOf, shopPointsOf, SEGMENT_IDS } from '../../src/config';
import {
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  checkOpenShop,
  finishDay,
  hourlyProductionCapacity,
  idleProductionUnits,
  openMenu,
  openShop,
  produce,
  runRestOfDay,
  serviceOrdersPerHour,
  setBranchRecipe,
  fixRemovedRecipeOptions,
  setProductPrice,
} from '../../src/engine';
import { hourOrders, effectiveRateNum } from '../../src/engine/demand';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

function blank(cash = 1_000_000): GameState {
  return { ...createNewGameState(5, { businessTypeId: 'boxed_meal', marketArea: AREA, allowedHours: { open: 7, close: 21 } }), cashThb: cash };
}

/** A stove kitchen with two stove points: made-to-order in a 20 m² shop (a 10 m² shop has one, AUM2-CHG-168). */
function twoStoveKitchen(cash = 1_000_000): GameState {
  const s = createNewGameState(5, { businessTypeId: 'made_to_order', marketArea: { ...AREA, shopSizeSqm: 20 }, allowedHours: { open: 7, close: 21 } });
  return { ...s, cashThb: cash };
}

function readyBoxedShop(stove = 'boxed_stove_high_pressure'): GameState {
  let s = blank();
  s = buyAndInstallAtPoint(s, stove, 'stove_1').state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  for (const [id, kg] of [['pork_belly', 20], ['jasmine_rice_plain', 30], ['garlic_fresh', 5], ['cooking_oil_basic', 5], ['cooking_seasoning_basic', 5], ['holy_basil_fresh', 5], ['chili_fresh', 5]] as const) {
    s = buyIngredient(s, id, kg).state;
  }
  s = buyPackaging(s, 'packaging_box_foam_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(
    s,
    'basil_pork_rice',
    { pork_meat: 'pork_belly', jasmine_rice: 'jasmine_rice_plain', garlic: 'garlic_fresh', holy_basil: 'holy_basil_fresh', chili: 'chili_fresh', cooking_seasoning: 'cooking_seasoning_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'basil_pork_rice', 50).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('boxed-meal shop template', () => {
  it('a 10 m² shop has one stove point on the floor; the kitchen counter takes no grill (AUM2-CHG-168)', () => {
    const pts = shopPointsOf('boxed_meal', 10);
    expect(pts.filter((p) => p.families.includes('stove')).map((p) => p.pointId)).toEqual(['stove_1']);
    expect(pts.some((p) => p.families.includes('grill'))).toBe(false);
    expect(pts.find((p) => p.pointId === 'dry')?.families).toEqual(['dry_cabinet']);
    // Stove, fridge, cabinet and the cash counter: the kitchen counter takes nothing a boxed-meal shop has.
    expect(pts.map((p) => p.pointId)).toEqual(['fridge', 'dry', 'stove_1', 'cash_1', 'cash_2', 'cash_3']);
  });

  it('stoves fit stove points only, grills do not fit', () => {
    expect(checkInstallAtPoint(blank(), 'boxed_stove_gas_shelf', 'stove_1')).toBeNull();
    expect(() => checkInstallAtPoint(blank(), 'boxed_stove_gas_shelf', 'stove_2')).toThrow(/Unknown install point/);
    expect(checkInstallAtPoint(blank(), 'grill_iron', 'stove_1')).toBe('incompatible');
    expect(checkInstallAtPoint(blank(), 'boxed_stove_gas_shelf', 'fridge')).toBe('incompatible');
  });
});

describe('boxed-meal production and service', () => {
  it('a solo owner runs one stove (the first); S05 runs at half with one person, full with two', () => {
    let s = twoStoveKitchen();
    s = buyAndInstallAtPoint(s, 'boxed_stove_high_pressure', 'stove_1').state;
    s = buyAndInstallAtPoint(s, 'boxed_stove_gas_shelf', 'stove_2').state;
    expect(hourlyProductionCapacity(s.branch, 'stove')).toBe(15);
    expect(idleProductionUnits(s.branch, 'stove')).toHaveLength(1);
    expect(hourlyProductionCapacity(s.branch, 'stove', 2)).toBe(40);

    let big = twoStoveKitchen();
    big = buyAndInstallAtPoint(big, 'boxed_stove_commercial_6burner', 'stove_1').state;
    // Aum 2026-12-02: one person runs S05 at half capacity, so it never blocks opening.
    expect(hourlyProductionCapacity(big.branch, 'stove')).toBe(30);
    expect(idleProductionUnits(big.branch, 'stove')).toHaveLength(0);
    expect(checkOpenShop(big)).not.toBe('no_equipment');
    expect(hourlyProductionCapacity(big.branch, 'stove', 2)).toBe(60);
    // With assigned duties: one person at S05 makes 30 an hour, two make 60.
    const s05 = big.branch.installedEquipment[0].instanceId;
    expect(hourlyProductionCapacity(big.branch, 'stove', new Map([[s05, ['player']]]))).toBe(30);
    expect(hourlyProductionCapacity(big.branch, 'stove', new Map([[s05, ['player', 'emp_1']]]))).toBe(60);
    // A second S05 waits until the first has its full crew of two.
    big = buyAndInstallAtPoint(big, 'boxed_stove_commercial_6burner', 'stove_2').state;
    expect(hourlyProductionCapacity(big.branch, 'stove', 2)).toBe(60);
    expect(hourlyProductionCapacity(big.branch, 'stove', 3)).toBe(90);
  });

  it('uses the boxed-meal service times: 60 / (0.5 + 1.0) = 40 orders an hour', () => {
    expect(serviceOrdersPerHour(0, 0, 'boxed_meal')).toBe(40);
    expect(serviceOrdersPerHour(0)).toBe(50);
  });

  it('produce() keeps within stove capacity and eggs cost per tray', () => {
    const s = readyBoxedShop();
    expect(() => produce(s, 'basil_pork_rice', 16)).toThrow(/capacity/);
    const made = produce(s, 'basil_pork_rice', 10).state;
    expect(made.branch.finishedGoods[0].units).toBe(10);
  });

  it('eggs: one tray is 30 eggs of 60 g-eq; a menu with 2 eggs uses 120 g-eq', () => {
    let s = buyAndInstallAtPoint(blank(), 'fridge_minibar', 'fridge').state;
    s = buyIngredient(s, 'chicken_egg', 1).state;
    expect(s.branch.ingredientLots[0].quantity).toBe(1800);
    expect(s.branch.ingredientLots[0].unitCostThb * 120).toBeCloseTo(8, 6); // 120 THB / 30 eggs × 2
    const slot = PRODUCTS.pork_omelet_rice.recipeSlots.find((x) => x.parentIngredientId === 'egg')!;
    expect([slot.quantity, slot.displayQuantity, slot.displayUnit]).toEqual([120, 2, 'egg']);
  });

  it('a recipe of another business is refused', () => {
    expect(() => setBranchRecipe(blank(), 'pork_skewer_set', {}, {})).toThrow(/not a menu/);
    expect(() => setBranchRecipe(createNewGameState(1), 'basil_pork_rice', {}, {})).toThrow(/not a menu/);
  });
});

describe('boxed-meal customers', () => {
  it('use the boxed-meal propensity, weather effect and Basket', () => {
    // Office worker: 26% (boxed meal) against 29% (pork, trial set); heavy rain is only −0.10 for boxed meal.
    expect(effectiveRateNum('white_collar', 'normal', 'commercial', 0, 'boxed_meal')).toBe(26 * 10_000);
    expect(effectiveRateNum('white_collar', 'normal', 'commercial', 0)).toBe(29 * 10_000);
    expect(effectiveRateNum('white_collar', 'heavy_rain', 'commercial', 0, 'boxed_meal')).toBeLessThan(26 * 10_000);
    expect(effectiveRateNum('white_collar', 'sunny', 'commercial', 0, 'boxed_meal')).toBe(26 * 10_000);
  });

  it('Product Preference follows the file 06 table per Segment, plus packaging bonus', () => {
    const menu = openMenu(readyBoxedShop());
    expect(menu).toHaveLength(1);
    // Foam box (+0) and thin bag (+0): no bonus, base from the table (basil_pork_rice, first column).
    expect(menu[0].segmentPreference?.school_student).toBe(10);
    expect(menu[0].segmentPreference?.white_collar).toBe(14);
    expect(menu[0].segmentPreference?.blue_collar).toBe(14);
    expect(SEGMENT_IDS.every((seg) => menu[0].segmentPreference?.[seg] != null)).toBe(true);
  });

  it('orders only contain boxed-meal products', () => {
    const s = readyBoxedShop();
    const orders = hourOrders({
      gameSeed: s.gameSeed, day: 1, weather: 'normal', category: 'commercial', dailyTraffic: 20_000, competitorCount: 3,
      reputation: 0, menu: openMenu(s), businessTypeId: 'boxed_meal',
    }, 12);
    expect(orders.length).toBeGreaterThan(0);
    for (const o of orders) expect(o.units.every((u) => productIdsOf('boxed_meal').includes(u))).toBe(true);
  });
});

describe('a boxed-meal day', () => {
  it('opens, sells boxes, burns stove fuel and closes with a summary', () => {
    let s = readyBoxedShop();
    expect(checkOpenShop(s)).toBeNull();
    s = openShop(s).state;
    s = runRestOfDay(s);
    const sold = s.branch.daySalesUnits;
    const hours = s.today!.hours.length;
    expect(sold).toBeGreaterThan(0);
    const report = finishDay(s).result;
    expect(report.products.every((p) => PRODUCTS[p.productId].businessTypeId === 'boxed_meal')).toBe(true);
    // S01 burns 20 THB per open hour (file 06 §19.1).
    expect(report.fuelThb).toBe(20 * hours);
  });
});

describe('ข้าวกะเพราหมูชิ้น (AUM2-CHG-133)', () => {
  it('no longer takes ground pork, and an old save recipe with ground pork switches to pork belly', () => {
    expect(() =>
      setBranchRecipe(
        blank(),
        'basil_pork_rice',
        { pork_meat: 'pork_ground', jasmine_rice: 'jasmine_rice_plain', garlic: 'garlic_fresh', holy_basil: 'holy_basil_fresh', chili: 'chili_fresh', cooking_seasoning: 'cooking_seasoning_basic' },
        { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
      ),
    ).toThrow(/not allowed/);
    const old = readyBoxedShop();
    old.branch.recipes.basil_pork_rice.selectedOptions.pork_meat = 'pork_ground';
    const fixed = fixRemovedRecipeOptions(old);
    expect(fixed.branch.recipes.basil_pork_rice.selectedOptions.pork_meat).toBe('pork_belly');
    expect(old.branch.recipes.basil_pork_rice.selectedOptions.pork_meat).toBe('pork_ground');
    expect(fixRemovedRecipeOptions(fixed)).toBe(fixed);
  });
});

