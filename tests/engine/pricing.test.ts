import { describe, expect, it } from 'vitest';
import { INGREDIENT_OPTIONS, PACKAGING_OPTIONS, PACKAGING_PIECES_PER_PACK } from '../../src/config';
import {
  checkBranchHours,
  checkoutCart,
  ingredientComponentScore,
  parseHour,
  productPricingSummary,
  setBranchHours,
  setBranchRecipe,
} from '../../src/engine';
import { createNewGameState } from '../../src/state';

const BOX = 'packaging_box_foam_t1';
const BAG = 'packaging_bag_thin_plastic_t1';
const options = { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' };

function withRecipe() {
  return setBranchRecipe(createNewGameState(1, { traits: { FOOD: 3 } }), 'pork_skewer_set', options, {
    boxResourceId: BOX,
    bagResourceId: BAG,
  }).state;
}

describe('sell price summary', () => {
  it('cannot cost a menu before its stock is bought, but still shows quality and reference price', () => {
    const s = productPricingSummary(withRecipe(), 'pork_skewer_set');
    expect(s.ingredientCostThb).toBeNull();
    expect(s.packagingCostThb).toBeNull();
    expect(s.unitCostThb).toBeNull();
    const ing = ingredientComponentScore('pork_belly', 80) + ingredientComponentScore('sticky_rice_plain', 100) + ingredientComponentScore('marinade_basic', 15);
    expect(s.finalFoodQualityScore).toBe(ing + 3);
    expect(s.marketReferencePriceThb).toBeGreaterThan(0);
  });

  it('costs one unit from bought stock: recipe grams × lot cost plus one box and one bag', () => {
    const bought = checkoutCart(withRecipe(), [
      { kind: 'ingredient', id: 'pork_belly', quantity: 1 },
      { kind: 'ingredient', id: 'sticky_rice_plain', quantity: 1 },
      { kind: 'ingredient', id: 'marinade_basic', quantity: 1 },
      { kind: 'packaging', id: BOX, quantity: 1 },
      { kind: 'packaging', id: BAG, quantity: 1 },
    ]).state;
    const s = productPricingSummary(bought, 'pork_skewer_set');
    const ing =
      (INGREDIENT_OPTIONS.pork_belly.basePriceThb * 80) / 1000 +
      (INGREDIENT_OPTIONS.sticky_rice_plain.basePriceThb * 100) / 1000 +
      (INGREDIENT_OPTIONS.marinade_basic.basePriceThb * 15) / 1000;
    const pkg = (PACKAGING_OPTIONS[BOX].packPriceThb + PACKAGING_OPTIONS[BAG].packPriceThb) / PACKAGING_PIECES_PER_PACK;
    expect(s.ingredientCostThb).toBeCloseTo(ing, 6);
    expect(s.packagingCostThb).toBeCloseTo(pkg, 6);
    expect(s.unitCostThb).toBeCloseTo(ing + pkg, 6);
  });
});

describe('branch hours', () => {
  const allowed = { open: parseHour('07:00'), close: parseHour('21:00') };

  it('keeps the schedule inside the area hours, with close after open, and at most 12 hours', () => {
    expect(checkBranchHours(allowed, 7, 19)).toBeNull();
    expect(checkBranchHours(allowed, 9, 21)).toBeNull();
    expect(checkBranchHours(allowed, 7, 21)).toBe('exceeds_max_hours');
    expect(checkBranchHours(allowed, 10, 10)).toBe('close_not_after_open');
    expect(checkBranchHours(allowed, 6, 12)).toBe('outside_allowed');
    expect(checkBranchHours(allowed, 8, 22)).toBe('outside_allowed');
  });

  it('saves the schedule on the branch and rejects > 12 hours', () => {
    const s = createNewGameState(1, { allowedHours: allowed });
    expect(s.branch.schedule).toEqual({ open: 7, close: 19 });
    expect(setBranchHours(s, 9, 21).state.branch.schedule).toEqual({ open: 9, close: 21 });
    expect(() => setBranchHours(s, 7, 20)).toThrow('exceeds_max_hours');
    expect(() => setBranchHours(s, 18, 9)).toThrow();
    expect(parseHour('24:00')).toBe(24);
  });
});
