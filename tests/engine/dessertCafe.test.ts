// AUM2-CHG-161 (Aum 2026-12-06): every bingsu moved out of the smoothie shop into the new dessert cafe (คาเฟ่ของหวาน),
// a Dine-in business of 20 / 40 / 80 m² with two ice-shaver points and the toaster and foam mixer at the rear counter.
import { describe, expect, it } from 'vitest';
import { branchPointsOf, businessOf, productIdsOf, sellsDineIn, shopPointsOf } from '../../src/config';
import {
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  checkOpenShop,
  finishDay,
  hourlyProductionCapacity,
  missingTools,
  openMenu,
  openShop,
  produce,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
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

function blank(sqm = 20): GameState {
  return { ...createNewGameState(5, { businessTypeId: 'dessert_cafe', marketArea: area(sqm), allowedHours: { open: 7, close: 21 } }), cashThb: 1_000_000 };
}

const BINGSU = { mango: 'mango_fresh', sweetener_base: 'syrup_basic', ice: 'ice_basic', milk_base: 'fresh_milk' };
const PACK = { cupResourceId: 'packaging_cup_thin_plastic_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };

function cafe(machines: [string, string][]): GameState {
  let s = blank();
  s = buyAndInstallAtPoint(s, 'dish_set_basic', 'dish_rack').state;
  s = buyAndInstallAtPoint(s, 'dishwasher_compact', 'dishwasher').state;
  for (const [id, point] of machines) s = buyAndInstallAtPoint(s, id, point).state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  s = buyAndInstallAtPoint(s, 'table_tb02', 'table_1').state;
  for (const [id, kg] of [['mango_fresh', 30], ['syrup_basic', 5], ['ice_basic', 40], ['fresh_milk', 10]] as const) s = buyIngredient(s, id, kg).state;
  s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(s, 'mango_bingsu', BINGSU, PACK).state;
  s = setProductPrice(s, 'mango_bingsu', 80).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('dessert cafe', () => {
  it('is a Dine-in business named คาเฟ่ของหวาน that sells by ที่, with the 8 bingsu and nothing else', () => {
    const b = businessOf('dessert_cafe');
    expect(b.text.name).toBe('คาเฟ่ของหวาน');
    expect(b.text.sellUnit).toBe('ที่');
    expect(b.serviceStyle).toBe('dine_in');
    expect(b.service).toEqual({ fixedMin: 0.5, controllableMin: 1.0 });
    expect(productIdsOf('dessert_cafe')).toEqual([
      'mango_bingsu',
      'strawberry_bingsu',
      'watermelon_bingsu',
      'bua_loy_salted_egg_bingsu',
      'black_sticky_rice_bingsu',
      'lod_chong_bingsu',
      'candied_banana_bingsu',
      'coconut_ice_cream_toast_bingsu',
    ]);
  });

  it('rents 20 / 40 / 80 m² only, and every size sells dine-in', () => {
    expect(shopSizesForBusiness('dessert_cafe').map((s) => s.sqm)).toEqual([24, 48, 80]);
    for (const sqm of [20, 40, 80]) expect(sellsDineIn(blank(sqm).branch)).toBe(true);
  });

  it('every kitchen-counter point takes the ice shaver, the toaster and the foam mixer (AUM2-CHG-168)', () => {
    const points = shopPointsOf('dessert_cafe', 20);
    expect(points.filter((p) => p.families.includes('shaver'))).toHaveLength(9);
    expect(points.find((p) => p.pointId === 'support_1')?.families.includes('shaver')).toBe(false);
    expect(points.some((p) => p.families.includes('toaster'))).toBe(true);
    expect(points.some((p) => p.families.includes('foam_mixer'))).toBe(true);
    expect(checkInstallAtPoint(blank(), 'ice_shaver_machine', 'counter_1')).toBeNull();
    expect(checkInstallAtPoint(blank(), 'blender_home_300w', 'counter_1')).toBe('incompatible');
  });

  it('one ice shaver makes 30 bingsu an hour, and a bingsu is only offered while one works', () => {
    expect(openMenu(cafe([])).map((m) => m.productId)).toEqual([]);
    const s = cafe([['ice_shaver_machine', 'counter_1']]);
    expect(hourlyProductionCapacity(s.branch, 'shaver')).toBe(30);
    expect(() => produce(s, 'mango_bingsu', 31)).toThrow(/capacity/);
    expect(openMenu(s).map((m) => m.productId)).toEqual(['mango_bingsu']);
  });

  it('coconut ice cream toast still needs the toaster', () => {
    let s = blank();
    expect(missingTools(s.branch, 'coconut_ice_cream_toast_bingsu')).toEqual(['toaster']);
    const toasterPoint = branchPointsOf(s.branch).find((p) => p.families.includes('toaster'))!;
    s = buyAndInstallAtPoint(s, 'toaster_two_slot', toasterPoint.pointId).state;
    expect(missingTools(s.branch, 'coconut_ice_cream_toast_bingsu')).toEqual([]);
  });

  it('plays a day and sells bingsu', () => {
    const s = cafe([['ice_shaver_machine', 'counter_1']]);
    expect(checkOpenShop(s)).toBeNull();
    const ran = runRestOfDay(openShop(s).state);
    const report = finishDay(ran).result;
    const sold = report.products.filter((p) => p.units > 0).map((p) => p.productId);
    expect(sold).toEqual(['mango_bingsu']);
  });

  it('uses its own dedicated market profile instead of copying smoothie (AUM2-CHG-189)', () => {
    const dc = businessOf('dessert_cafe').market;
    const sm = businessOf('smoothie').market;
    expect(dc.purchasePropensityPct.university_student).toBe(26);
    expect(dc.purchasePropensityPct.food_enthusiast).toBe(24);
    expect(dc.purchasePropensityPct.tourist).toBe(23);
    expect(dc.purchasePropensityPct.health_conscious).toBe(7);
    expect(dc.purchasePropensityPct.health_conscious).toBeLessThan(sm.purchasePropensityPct.health_conscious);
    for (const pairs of Object.values(dc.basketPct)) {
      const total = pairs.reduce((sum, [, pct]) => sum + pct, 0);
      expect(total).toBe(100);
    }
    expect(dc.weatherDeltaHundredths.hot).toBe(30);
    expect(dc.weatherDeltaHundredths.cold).toBe(-25);
    expect(dc.weatherDeltaHundredths.drizzle).toBe(-8);
    expect(dc.weatherDeltaHundredths.typhoon).toBe(-80);
  });
});
