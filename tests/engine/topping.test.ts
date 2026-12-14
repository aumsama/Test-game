// AUM2-CHG-124: Global Topping System V1 — catalog data, the per-cup draw, branch activation, SP02, stock and accounting.
import { describe, expect, it } from 'vitest';
import toppingData from '../../data/toppings.json';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import { INGREDIENT_OPTIONS, TOPPINGS, TOPPING_COUNT_PROBABILITY_PCT, TOPPING_GRAMS_PER_CUP, isToppingProduct, productIdsOf, shopPointsOf } from '../../src/config';
import {
  activeToppingIds,
  buyAndInstallAtPoint,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  createRng,
  drawToppings,
  openShop,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
  setToppingActive,
  toppingCandidates,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

function shop(): GameState {
  let s: GameState = { ...createNewGameState(5, { businessTypeId: 'smoothie', marketArea: AREA, allowedHours: { open: 7, close: 21 } }), cashThb: 1_000_000 };
  s = buyAndInstallAtPoint(s, 'blender_home_300w', 'counter_1').state;
  s = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge').state;
  s = buyAndInstallAtPoint(s, 'cabinet_wood', 'dry').state;
  for (const [id, kg] of [['mango_fresh', 40], ['syrup_basic', 5], ['ice_basic', 40]] as const) s = buyIngredient(s, id, kg).state;
  s = buyPackaging(s, 'packaging_cup_thin_plastic_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(s, 'mango_smoothie', { mango: 'mango_fresh', sweetener_base: 'syrup_basic', ice: 'ice_basic' }, {
    cupResourceId: 'packaging_cup_thin_plastic_t1',
    bagResourceId: 'packaging_bag_thin_plastic_t1',
  }).state;
  s = setProductPrice(s, 'mango_smoothie', 40).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

const stockG = (s: GameState, optionId: string) => s.branch.ingredientLots.filter((l) => l.optionId === optionId).reduce((t, l) => t + l.quantity, 0);

function playDay(s: GameState) {
  const day = runRestOfDay(openShop(s).state);
  return day;
}

describe('topping catalog (file 06 §20)', () => {
  it('matches the catalog table: option, weight, surcharge, 30 g per cup', () => {
    const start = balanceDoc.indexOf('## Topping catalog and reference arithmetic');
    const rows = balanceDoc
      .slice(start)
      .split('\n')
      .filter((l) => l.startsWith('| `topping_'))
      .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
    expect(rows).toHaveLength(6);
    expect(TOPPING_GRAMS_PER_CUP).toBe(30);
    for (const [id, , option, grams, weight, surcharge] of rows) {
      const t = TOPPINGS.find((x) => `\`${x.toppingId}\`` === id)!;
      expect(t, id).toBeDefined();
      expect(`\`${t.optionId}\``).toBe(option);
      expect(`${TOPPING_GRAMS_PER_CUP} g`).toBe(grams);
      expect(t.weight).toBe(Number(weight));
      expect(t.surchargeThb).toBe(Number(surcharge));
      expect(INGREDIENT_OPTIONS[t.optionId]).toBeDefined();
    }
    expect(TOPPINGS.reduce((s, t) => s + t.weight, 0)).toBe(11);
  });

  it('count probabilities are 50 / 20 / 15 / 10 / 5 and total 100', () => {
    expect(TOPPING_COUNT_PROBABILITY_PCT).toEqual([[1, 50], [2, 20], [3, 15], [4, 10], [5, 5]]);
    expect(TOPPING_COUNT_PROBABILITY_PCT.reduce((s, [, p]) => s + p, 0)).toBe(100);
  });

  it('smoothies (10) and bingsu (3) take toppings; cold press does not', () => {
    expect(toppingData.eligibleProductIds).toHaveLength(13);
    const smoothieShop = productIdsOf('smoothie');
    // AUM2-CHG-161: the three fruit bingsu moved to the dessert cafe with their toppings.
    const withToppings = [...smoothieShop, ...productIdsOf('dessert_cafe')].filter(isToppingProduct);
    expect(withToppings.sort()).toEqual([...toppingData.eligibleProductIds].sort());
    expect(productIdsOf('dessert_cafe').filter(isToppingProduct).sort()).toEqual(['mango_bingsu', 'strawberry_bingsu', 'watermelon_bingsu']);
    for (const id of smoothieShop.filter((x) => x.endsWith('_cold_press_juice'))) expect(isToppingProduct(id)).toBe(false);
    expect(isToppingProduct('pork_skewer_set')).toBe(false);
  });
});

describe('drawing the toppings of a cup', () => {
  const draws = (cands: typeof TOPPINGS, n: number) => {
    const rng = createRng(123);
    return Array.from({ length: n }, () => drawToppings(cands, rng));
  };

  it('no candidates gives the plain drink', () => {
    expect(drawToppings([], createRng(1))).toEqual([]);
  });

  it('never repeats a kind in a cup and always picks at least one', () => {
    for (const d of draws(TOPPINGS, 5000)) {
      expect(d.length).toBeGreaterThanOrEqual(1);
      expect(new Set(d.map((t) => t.toppingId)).size).toBe(d.length);
    }
  });

  it('with all six candidates the mean count is 2 and the first pick follows the weights 1/2/1/1/3/3 of 11', () => {
    const all = draws(TOPPINGS, 40_000);
    const mean = all.reduce((s, d) => s + d.length, 0) / all.length;
    expect(mean).toBeGreaterThan(1.95);
    expect(mean).toBeLessThan(2.05);
    const first = new Map<string, number>();
    for (const d of all) first.set(d[0].toppingId, (first.get(d[0].toppingId) ?? 0) + 1);
    for (const t of TOPPINGS) expect((first.get(t.toppingId) ?? 0) / all.length).toBeCloseTo(t.weight / 11, 1);
  });

  it('caps the count at the number of candidates: two candidates give 50% one kind, 50% two kinds', () => {
    const two = TOPPINGS.slice(1, 3);
    const out = draws(two, 20_000);
    const ones = out.filter((d) => d.length === 1).length / out.length;
    expect(ones).toBeGreaterThan(0.48);
    expect(ones).toBeLessThan(0.52);
    expect(out.every((d) => d.length <= 2)).toBe(true);
    // One candidate: every cup gets it.
    expect(draws(two.slice(0, 1), 100).every((d) => d.length === 1)).toBe(true);
  });

  it('is repeatable for the same seed', () => {
    expect(draws(TOPPINGS, 50)).toEqual(draws(TOPPINGS, 50));
  });
});

describe('branch activation and the cream-cheese machine', () => {
  it('starts with nothing on; switching on and off is saved in catalog order', () => {
    let s = shop();
    expect(activeToppingIds(s.branch)).toEqual([]);
    expect(toppingCandidates(s.branch, 'mango_smoothie')).toEqual([]);
    s = setToppingActive(s, 'topping_jelly', true).state;
    s = setToppingActive(s, 'topping_cocoa', true).state;
    expect(activeToppingIds(s.branch)).toEqual(['topping_cocoa', 'topping_jelly']);
    s = setToppingActive(s, 'topping_cocoa', false).state;
    expect(activeToppingIds(s.branch)).toEqual(['topping_jelly']);
    // The choice survives Save / Load (plain JSON).
    expect(activeToppingIds(JSON.parse(JSON.stringify(s)).branch)).toEqual(['topping_jelly']);
    expect(() => setToppingActive(s, 'topping_unknown', true)).toThrow(/Unknown topping/);
  });

  it('a menu without toppings (cold press) has no candidates even when toppings are on', () => {
    let s = shop();
    for (const t of TOPPINGS) s = setToppingActive(s, t.toppingId, true).state;
    expect(toppingCandidates(s.branch, 'orange_cold_press_juice')).toEqual([]);
    expect(toppingCandidates(s.branch, 'mango_bingsu').map((t) => t.toppingId)).not.toContain('topping_cream_cheese');
  });

  it('cream cheese is a candidate only while SP02 is installed', () => {
    let s = shop();
    s = setToppingActive(s, 'topping_cream_cheese', true).state;
    expect(toppingCandidates(s.branch, 'mango_smoothie')).toEqual([]);
    expect(checkInstallAtPoint(s, 'cream_cheese_foam_mixer', 'counter_3')).toBeNull();
    expect(checkInstallAtPoint(s, 'cream_cheese_foam_mixer', 'cash_1')).toBe('incompatible');
    s = buyAndInstallAtPoint(s, 'cream_cheese_foam_mixer', 'counter_3').state;
    expect(toppingCandidates(s.branch, 'mango_smoothie').map((t) => t.toppingId)).toEqual(['topping_cream_cheese']);
  });

  it('the pork shop cannot place SP02, only the smoothie shop can', () => {
    expect(shopPointsOf('pork_skewer').some((p) => p.families.includes('foam_mixer'))).toBe(false);
    expect(shopPointsOf('smoothie').filter((p) => p.families.includes('foam_mixer')).map((p) => p.pointId)).toEqual(['counter_1', 'counter_2', 'counter_3', 'counter_4']);
  });
});

describe('selling with toppings', () => {
  it('whipped cream only: every cup gets +10 THB and 30 g from stock, cost at lot price', () => {
    const base = playDay(shop());
    const baseUnits = base.today!.products.mango_smoothie.units;
    expect(baseUnits).toBeGreaterThan(10);

    let s = shop();
    s = buyIngredient(s, 'whipping_cream_basic', 20).state;
    s = setToppingActive(s, 'topping_whipped_cream', true).state;
    const cash0 = s.cashThb;
    const day = playDay(s);
    const t = day.today!.products.mango_smoothie;
    expect(t.units).toBe(baseUnits);
    expect(t.revenueThb).toBe(base.today!.products.mango_smoothie.revenueThb + 10 * t.units);
    expect(stockG(day, 'whipping_cream_basic')).toBeCloseTo(20_000 - 30 * t.units, 6);
    // Cost of the toppings: 30 g × 180 THB/kg = 5.40 THB a cup, kept in the recipe cost by item.
    expect(t.cogsByItemExact!.whipping_cream_basic).toBeCloseTo(5.4 * t.units, 6);
    expect(t.cogsExactThb).toBeCloseTo(base.today!.products.mango_smoothie.cogsExactThb + 5.4 * t.units, 6);
    expect(day.cashThb - cash0).toBe(base.cashThb - shop().cashThb + 10 * t.units);
  });

  it('short stock drops only the topping: the cup is still sold, the surcharge only for what was given', () => {
    let s = shop();
    // 100 g = three whole 30 g portions.
    s = { ...s, cashThb: s.cashThb };
    s = buyIngredient(s, 'whipping_cream_basic', 1).state;
    s.branch.ingredientLots.find((l) => l.optionId === 'whipping_cream_basic')!.quantity = 100;
    s = setToppingActive(s, 'topping_whipped_cream', true).state;
    const base = playDay(shop()).today!.products.mango_smoothie;
    const t = playDay(s).today!.products.mango_smoothie;
    expect(t.units).toBe(base.units);
    expect(t.revenueThb).toBe(base.revenueThb + 30);
    expect(stockG(playDay(s), 'whipping_cream_basic')).toBeCloseTo(10, 6);
  });

  it('toppings that are on but not in stock change nothing', () => {
    let s = shop();
    for (const id of ['topping_wafer', 'topping_pearl']) s = setToppingActive(s, id, true).state;
    const base = playDay(shop()).today!.products.mango_smoothie;
    expect(playDay(s).today!.products.mango_smoothie).toEqual(base);
  });

  it('several toppings: surcharges add up, each costs its own lot, and a replay gives the same day', () => {
    let s = shop();
    for (const [id, kg] of [['cocoa_powder_basic', 10], ['wafer_basic', 10], ['pearl_ready_to_use_basic', 10], ['fruit_jelly_basic', 10], ['whipping_cream_basic', 10]] as const) {
      s = buyIngredient(s, id, kg).state;
    }
    for (const t of TOPPINGS.filter((x) => x.toppingId !== 'topping_cream_cheese')) s = setToppingActive(s, t.toppingId, true).state;
    const a = playDay(s);
    const b = playDay(s);
    expect(a).toEqual(b);
    const t = a.today!.products.mango_smoothie;
    const used = TOPPINGS.map((x) => (x.toppingId === 'topping_cream_cheese' ? 0 : (10_000 - stockG(a, x.optionId)) / TOPPING_GRAMS_PER_CUP));
    // Surcharges delivered = portions used × each surcharge.
    const extra = TOPPINGS.reduce((sum, x, i) => sum + used[i] * x.surchargeThb, 0);
    expect(t.revenueThb).toBe(40 * t.units + extra);
    expect(extra).toBeGreaterThan(0);
    // 5 candidates: mean about 1.9 kinds per cup (counts above 5 do not exist, so the cap only bites below 5).
    const kinds = used.reduce((x, y) => x + y, 0) / t.units;
    expect(kinds).toBeGreaterThan(1.5);
    expect(kinds).toBeLessThan(2.3);
  });
});
