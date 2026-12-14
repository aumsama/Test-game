// Ported from Cursor PR #83 (tests/first-slice-loop.test.mjs), plus purity and determinism checks.
import { describe, expect, it } from 'vitest';
import {
  BASE_PREPARATION_WASTE_RATE,
  EQUIPMENT_CATALOG,
  INGREDIENT_OPTIONS,
  LOAN_PRINCIPAL_THB,
  marketReferencePriceFromScore,
  PACKAGING_OPTIONS,
  STARTING_CASH_THB,
  TRAIT_POWER_PER_POINT,
} from '../../src/config';
import {
  actorReducedRate,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  closeDay,
  finalFoodQualityScore,
  marketReferencePriceForComponents,
  produce,
  sellFinishedGoods,
  setBranchRecipe,
  setProductPrice,
  totalAssetsThb,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

interface DayOptions {
  produceSets?: number;
  sellUnits?: number;
  operatingHours?: number;
  meatKg?: number;
  riceKg?: number;
  marinadeKg?: number;
}

/** One deterministic Bangkok pork-shop day: start → buy → recipe + price → produce → sell → close. */
function runFirstSliceDay(opts: DayOptions = {}) {
  const { produceSets = 15, sellUnits = 15, operatingHours = 1, meatKg = 2, riceKg = 2, marinadeKg = 0.5 } = opts;
  let s: GameState = createNewGameState(42, { traits: { FOOD: 5, OPS: 5 } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyAndInstallEquipment(s, 'cabinet_wood').state;
  s = buyIngredient(s, 'pork_belly', meatKg).state;
  s = buyIngredient(s, 'sticky_rice_plain', riceKg).state;
  s = buyIngredient(s, 'marinade_basic', marinadeKg).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 1).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 1).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  const quality = marketReferencePriceForComponents(
    [
      { optionId: 'pork_belly', quantity: 80 },
      { optionId: 'sticky_rice_plain', quantity: 100 },
      { optionId: 'marinade_basic', quantity: 15 },
    ],
    5,
  );
  s = setProductPrice(s, 'pork_skewer_set', quality.marketReferencePriceThb).state;
  const production = produce(s, 'pork_skewer_set', produceSets, operatingHours);
  s = production.state;
  const sales = sellFinishedGoods(s, 'pork_skewer_set', sellUnits);
  s = sales.state;
  const closing = closeDay(s);
  return { state: closing.state, production: production.result, sales: sales.result, closing: closing.result };
}

describe('config centralization', () => {
  it('exposes approved starting sheet numbers', () => {
    expect(STARTING_CASH_THB).toBe(50_000);
    expect(LOAN_PRINCIPAL_THB).toBe(5_000_000);
  });

  it('keeps G01 / pork belly / foam box prices in config', () => {
    expect(EQUIPMENT_CATALOG.grill_iron.purchasePriceThb).toBe(1500);
    expect(EQUIPMENT_CATALOG.grill_iron.capacitySetsPerHour).toBe(15);
    expect(INGREDIENT_OPTIONS.pork_belly.basePriceThb).toBe(155);
    expect(PACKAGING_OPTIONS.packaging_box_foam_t1.packPriceThb).toBe(50);
  });
});

describe('quality and price band (file 06 CHG-047/048)', () => {
  it('scores pork_skewer_set at 13 with FOOD 5 → reference price 38', () => {
    const score = finalFoodQualityScore(
      [
        { optionId: 'pork_belly', quantity: 80 },
        { optionId: 'sticky_rice_plain', quantity: 100 },
        { optionId: 'marinade_basic', quantity: 15 },
      ],
      5,
    );
    expect(score).toBe(13);
    expect(marketReferencePriceFromScore(13)).toBe(38);
  });

  it('matches the band examples in file 06 §15', () => {
    expect(marketReferencePriceFromScore(1)).toBe(20);
    expect(marketReferencePriceFromScore(50)).toBe(92);
    expect(marketReferencePriceFromScore(51)).toBe(97);
    expect(marketReferencePriceFromScore(100)).toBe(217);
    expect(marketReferencePriceFromScore(101)).toBe(227);
    expect(marketReferencePriceFromScore(200)).toBe(717);
    expect(marketReferencePriceFromScore(201)).toBe(732);
  });
});

describe('one-branch First Slice loop', () => {
  it('runs start → buy → produce → sell → close and keeps cash/inventory invariants', () => {
    const r = runFirstSliceDay();
    expect(r.production.setsProduced).toBe(15);
    expect(r.production.capacity).toBe(15);
    expect(r.sales.unitsSold).toBe(15);
    expect(r.sales.revenueThb).toBeGreaterThan(0);
    expect(r.state.cashThb).toBeGreaterThanOrEqual(0);
    expect(r.state.day).toBe(2);
    expect(r.state.loanPrincipalThb).toBe(LOAN_PRINCIPAL_THB);
    expect(r.closing.depreciationExpenseThb).toBeGreaterThan(0);
    expect(totalAssetsThb(r.state)).toBeGreaterThan(0);
    // G01 day-1 depreciation: roundHalfUp(1500 × 1% / 1.5) = 10 (every model lasts 1.5 × longer, AUM2-CHG-156)
    const grill = r.state.branch.installedEquipment.find((e) => e.equipmentId === 'grill_iron')!;
    expect(grill.bookValueThb).toBe(1500 - 10);
  });

  it('applies the FOOD-reduced preparation waste rate', () => {
    expect(actorReducedRate(BASE_PREPARATION_WASTE_RATE, 5, TRAIT_POWER_PER_POINT)).toBeCloseTo(0.1 * (1 - 5 * 0.05));
  });

  it('wastes unrefrigerated Fresh at Closing', () => {
    const bought = buyIngredient(createNewGameState(1), 'pork_belly', 1).state;
    expect(bought.branch.ingredientLots[0].location).toBe('unrefrigerated');
    const closed = closeDay(bought).state;
    expect(closed.branch.ingredientLots.filter((l) => l.optionId === 'pork_belly')).toHaveLength(0);
    expect(totalAssetsThb(closed)).toBeLessThan(totalAssetsThb(bought));
    expect(closed.cashThb).toBe(bought.cashThb);
  });

  it('refuses more sets than G01 hourly capacity', () => {
    expect(() => runFirstSliceDay({ produceSets: 16, sellUnits: 1, meatKg: 3, riceKg: 3, marinadeKg: 1 })).toThrow(
      /capacity exceeded/i,
    );
  });
});

describe('engine purity and determinism (file 04)', () => {
  it('never changes the input state', () => {
    const start = createNewGameState(7);
    const snapshot = structuredClone(start);
    buyAndInstallEquipment(start, 'grill_iron');
    buyIngredient(start, 'pork_belly', 1);
    closeDay(start);
    expect(start).toEqual(snapshot);
  });

  it('gives identical results for identical runs, including IDs', () => {
    expect(runFirstSliceDay().state).toEqual(runFirstSliceDay().state);
  });
});
