// AUM2-CHG-121: the smoothie shop plays end to end — blenders BL01–BL05, cups, fruit trays, per-business customers.
import { describe, expect, it } from 'vitest';
import { PRODUCTS, productIdsOf, shopPointsOf, SEGMENT_IDS, recipePackagingIds } from '../../src/config';
import {
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  checkOpenShop,
  finishDay,
  equipmentFoodBonus,
  hourlyProductionCapacity,
  idleProductionUnits,
  openMenu,
  openShop,
  produce,
  runRestOfDay,
  serviceOrdersPerHour,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
import { finalFoodQualityScore } from '../../src/engine/quality';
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
  return { ...createNewGameState(5, { businessTypeId: 'smoothie', marketArea: AREA, allowedHours: { open: 7, close: 21 } }), cashThb: cash };
}

const MANGO = { mango: 'mango_fresh', sweetener_base: 'syrup_basic', ice: 'ice_basic' };
const PACK = { cupResourceId: 'packaging_cup_thin_plastic_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };

function readySmoothieShop(blender = 'blender_home_300w'): GameState {
  let s = blank();
  s = buyAndInstallAtPoint(s, blender, 'counter_1').state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  for (const [id, kg] of [['mango_fresh', 30], ['syrup_basic', 5], ['ice_basic', 30]] as const) s = buyIngredient(s, id, kg).state;
  s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(s, 'mango_smoothie', MANGO, PACK).state;
  s = setProductPrice(s, 'mango_smoothie', 40).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('smoothie shop template', () => {
  it('every kitchen-counter point of a 10 m² shop takes blenders, juicers and the foam mixer (AUM2-CHG-168)', () => {
    const pts = shopPointsOf('smoothie', 10);
    expect(pts.filter((p) => p.families.includes('blender')).map((p) => p.pointId)).toEqual(['counter_1', 'counter_2', 'counter_3', 'counter_4']);
    expect(pts.find((p) => p.pointId === 'counter_1')?.families).toEqual(['blender', 'juicer', 'foam_mixer']);
    expect(pts.some((p) => p.families.includes('grill') || p.families.includes('stove'))).toBe(false);
    // No stove point: the smoothie shop does not cook on a stove.
    expect(pts).toHaveLength(9);
  });

  it('blenders fit blender points only', () => {
    expect(checkInstallAtPoint(blank(), 'blender_commercial_1000w', 'counter_2')).toBeNull();
    expect(checkInstallAtPoint(blank(), 'grill_iron', 'counter_1')).toBe('incompatible');
    expect(checkInstallAtPoint(blank(), 'boxed_stove_gas_shelf', 'counter_1')).toBe('incompatible');
    expect(checkInstallAtPoint(blank(), 'blender_home_300w', 'fridge')).toBe('incompatible');
  });
});

describe('smoothie production and service', () => {
  it('one operator runs two blenders, so a solo owner gets both', () => {
    let s = blank();
    s = buyAndInstallAtPoint(s, 'blender_home_300w', 'counter_1').state;
    s = buyAndInstallAtPoint(s, 'blender_commercial_1000w', 'counter_2').state;
    expect(hourlyProductionCapacity(s.branch, 'blender')).toBe(45);
    expect(idleProductionUnits(s.branch, 'blender')).toHaveLength(0);
  });

  it('uses the smoothie service times: 60 / (0.5 + 1.0) = 40 orders an hour', () => {
    expect(serviceOrdersPerHour(0, 0, 'smoothie')).toBe(40);
  });

  it('a smoothie needs a cup and a bag; a box is refused', () => {
    const s = buyAndInstallAtPoint(blank(), 'blender_home_300w', 'counter_1').state;
    expect(() => setBranchRecipe(s, 'mango_smoothie', MANGO, { bagResourceId: 'packaging_bag_thin_plastic_t1' })).toThrow(/Cup/);
    expect(() => setBranchRecipe(s, 'mango_smoothie', MANGO, { ...PACK, cupResourceId: 'packaging_box_foam_t1' })).toThrow(/not a cup/);
    const ok = setBranchRecipe(s, 'mango_smoothie', MANGO, PACK).state.branch.recipes.mango_smoothie;
    expect(recipePackagingIds(ok)).toEqual(['packaging_cup_thin_plastic_t1', 'packaging_bag_thin_plastic_t1']);
  });

  it('produce() keeps within blender capacity and costs the fruit, syrup, ice, cup and bag', () => {
    const s = readySmoothieShop();
    expect(() => produce(s, 'mango_smoothie', 21)).toThrow(/capacity/);
    const made = produce(s, 'mango_smoothie', 10).state;
    const fg = made.branch.finishedGoods[0];
    expect(fg.units).toBe(10);
    // mango 200 g × 70/kg + syrup 20 ml × 45/L + ice 200 g × 9/kg + cup 0.5 + bag 0.3
    expect(fg.unitCogsThb).toBeCloseTo(14 + 0.9 + 1.8 + 0.5 + 0.3, 6);
  });

  it('milk smoothies (150 g fruit + 50 ml milk) take the milk slot, others do not', () => {
    expect(PRODUCTS.banana_smoothie.recipeSlots.map((x) => [x.parentIngredientId, x.quantity])).toEqual([
      ['banana', 150], ['sweetener_base', 20], ['ice', 200], ['milk_base', 50],
    ]);
    expect(PRODUCTS.kiwi_smoothie.recipeSlots.map((x) => x.parentIngredientId)).toEqual(['kiwi', 'sweetener_base', 'ice']);
  });

  it('a recipe of another business is refused', () => {
    expect(() => setBranchRecipe(blank(), 'pork_skewer_set', {}, {})).toThrow(/not a menu/);
    expect(() => setBranchRecipe(blank(), 'basil_pork_rice', {}, {})).toThrow(/not a menu/);
  });
});

describe('smoothie customers', () => {
  it('use the smoothie propensity and weather effect (hot days sell more, rain far less)', () => {
    // Office worker: 16% for smoothies (control column), sunny +0.20, heavy rain −0.35.
    const normal = effectiveRateNum('white_collar', 'normal', 'commercial', 0, 'smoothie');
    expect(normal).toBe(16 * 10_000);
    expect(effectiveRateNum('white_collar', 'sunny', 'commercial', 0, 'smoothie')).toBeGreaterThan(normal);
    expect(effectiveRateNum('white_collar', 'heavy_rain', 'commercial', 0, 'smoothie')).toBeLessThan(normal);
    expect(effectiveRateNum('health_conscious', 'normal', 'commercial', 0, 'smoothie')).toBe(26 * 10_000);
  });

  it('Product Preference follows the file 06 table per Segment, plus the cup and bag bonus', () => {
    const menu = openMenu(readySmoothieShop());
    expect(menu).toHaveLength(1);
    // mango_smoothie is the 2nd column: students 14, office workers 12.
    expect(menu[0].segmentPreference?.school_student).toBe(14);
    expect(menu[0].segmentPreference?.white_collar).toBe(12);
    expect(SEGMENT_IDS.every((seg) => menu[0].segmentPreference?.[seg] != null)).toBe(true);
  });

  it('a better cup raises preference', () => {
    let s = readySmoothieShop();
    s = setBranchRecipe(s, 'mango_smoothie', MANGO, { ...PACK, cupResourceId: 'packaging_cup_pla_t4' }).state;
    const base = openMenu(readySmoothieShop())[0].segmentPreference!.school_student ?? 0;
    expect(openMenu(s)[0].segmentPreference!.school_student).toBeGreaterThan(base);
  });

  it('orders only contain smoothies', () => {
    const s = readySmoothieShop();
    const orders = hourOrders({
      gameSeed: s.gameSeed, day: 1, weather: 'normal', category: 'commercial', dailyTraffic: 20_000, competitorCount: 3,
      reputation: 0, menu: openMenu(s), businessTypeId: 'smoothie',
    }, 12);
    expect(orders.length).toBeGreaterThan(0);
    for (const o of orders) expect(o.units.every((u) => productIdsOf('smoothie').includes(u))).toBe(true);
  });
});

describe('a smoothie day', () => {
  it('opens, sells cups, uses blender electricity and closes with a summary', () => {
    let s = readySmoothieShop();
    expect(checkOpenShop(s)).toBeNull();
    s = openShop(s).state;
    s = runRestOfDay(s);
    expect(s.branch.daySalesUnits).toBeGreaterThan(0);
    const hours = s.today!.hours.length;
    const report = finishDay(s).result;
    expect(report.products.every((p) => PRODUCTS[p.productId].businessTypeId === 'smoothie')).toBe(true);
    expect(report.fuelThb).toBe(0); // blenders use electricity, no fuel
    expect(hours).toBeGreaterThan(0);
  });

  it('a stronger blender costs more electricity: BL05 uses 2.5 units an hour, BL01 0.3', () => {
    const run = (blender: string) => {
      let s = openShop(readySmoothieShop(blender)).state;
      s = runRestOfDay(s);
      return finishDay(s).result.electricityThb ?? 0;
    };
    expect(run('blender_vacuum_highend_2500w')).toBeGreaterThan(run('blender_home_300w'));
  });

  it('a shop without a blender cannot open', () => {
    expect(checkOpenShop(blank())).toBe('no_equipment');
  });
});

// AUM2-CHG-123: bingsu (SP01) and cold press (SP03) share the smoothie shop's two-machine limit.
describe('cold press (bingsu moved to the dessert cafe, AUM2-CHG-161)', () => {
  const COLD = { orange: 'orange_fresh' };

  function drinkShop(machines: [string, string][]): GameState {
    let s = blank();
    for (const [id, point] of machines) s = buyAndInstallAtPoint(s, id, point).state;
    s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
    s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
    for (const [id, kg] of [['mango_fresh', 30], ['orange_fresh', 30], ['syrup_basic', 5], ['ice_basic', 40]] as const) s = buyIngredient(s, id, kg).state;
    s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 5).state;
    s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
    s = setBranchRecipe(s, 'mango_smoothie', MANGO, PACK).state;
    s = setBranchRecipe(s, 'orange_cold_press_juice', COLD, PACK).state;
    for (const [id, price] of [['mango_smoothie', 40], ['orange_cold_press_juice', 60]] as const) s = setProductPrice(s, id, price).state;
    return { ...s, dayStartCashThb: s.cashThb };
  }

  it('the juicer fits the two machine points like blenders; the ice shaver no longer does', () => {
    expect(checkInstallAtPoint(blank(), 'cold_press_juicer', 'counter_2')).toBeNull();
    expect(checkInstallAtPoint(blank(), 'ice_shaver_machine', 'counter_1')).toBe('incompatible');
    expect(productIdsOf('smoothie').some((id) => id.endsWith('_bingsu'))).toBe(false);
    expect(productIdsOf('smoothie')).toHaveLength(25);
  });

  it('each machine makes only its own menus: 30 cold press cups from SP03', () => {
    const s = drinkShop([['cold_press_juicer', 'counter_2']]);
    expect(hourlyProductionCapacity(s.branch, 'juicer')).toBe(30);
    expect(hourlyProductionCapacity(s.branch, 'blender')).toBe(0);
    expect(() => produce(s, 'mango_smoothie', 1)).toThrow(/capacity/);
    expect(produce(s, 'orange_cold_press_juice', 30).state.branch.finishedGoods[0].units).toBe(30);
  });

  it('a menu with no working machine is not offered to customers', () => {
    const s = drinkShop([['blender_home_300w', 'counter_1']]);
    expect(openMenu(s).map((m) => m.productId)).toEqual(['mango_smoothie']);
    const both = drinkShop([['blender_home_300w', 'counter_1'], ['cold_press_juicer', 'counter_2']]);
    expect(openMenu(both).map((m) => m.productId).sort()).toEqual(['mango_smoothie', 'orange_cold_press_juice']);
  });

  it('two machines of any kind use up one operator', () => {
    const s = drinkShop([['blender_home_300w', 'counter_1'], ['cold_press_juicer', 'counter_2']]);
    expect(idleProductionUnits(s.branch, 'blender')).toHaveLength(0);
    expect(idleProductionUnits(s.branch, 'blender', 0)).toHaveLength(2);
    expect(hourlyProductionCapacity(s.branch, 'juicer', 0)).toBe(0);
  });

  it('SP03 adds +5 food quality to the cold press menus only while a working SP03 is installed', () => {
    const withJuicer = drinkShop([['cold_press_juicer', 'counter_1'], ['blender_home_300w', 'counter_2']]);
    expect(equipmentFoodBonus(withJuicer.branch, 'orange_cold_press_juice')).toBe(5);
    expect(equipmentFoodBonus(withJuicer.branch, 'mango_smoothie')).toBe(0);
    expect(equipmentFoodBonus(withJuicer.branch, 'orange_cold_press_juice', 0)).toBe(0);
    const made = produce(withJuicer, 'orange_cold_press_juice', 1).state.branch.finishedGoods[0].finalFoodQualityScore;
    const components = [{ optionId: 'orange_fresh', quantity: 300 }];
    expect(made).toBe(finalFoodQualityScore(components, withJuicer.traits.FOOD, 5));
    expect(made).toBeGreaterThan(finalFoodQualityScore(components, withJuicer.traits.FOOD, 0));
    const juiceMenu = openMenu(withJuicer).find((m) => m.productId === 'orange_cold_press_juice')!;
    expect(juiceMenu.referencePriceThb).toBeGreaterThan(0);
  });

  it('a day with a blender and a juicer sells cups of both groups', () => {
    let s = drinkShop([['blender_home_300w', 'counter_1'], ['cold_press_juicer', 'counter_2']]);
    s = runRestOfDay(openShop(s).state);
    const report = finishDay(s).result;
    const sold = report.products.filter((p) => p.units > 0).map((p) => p.productId);
    expect(sold.every((id) => ['mango_smoothie', 'orange_cold_press_juice'].includes(id))).toBe(true);
    expect(sold.length).toBeGreaterThan(0);
  });
});
