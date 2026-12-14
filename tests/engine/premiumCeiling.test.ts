// AUM2-CHG-160: premium ceiling. Each customer group buys at full rate up to a multiple of the menu's plain price
// (cheapest option in every slot); above it, buyers per 100 fall by one shared 10%-step table and never reach 0.
import { describe, expect, it } from 'vitest';
import { getProduct, PREMIUM_CEILING_MULTIPLIER_PCT, PREMIUM_CEILING_STEPS, SEGMENT_IDS } from '../../src/config';
import { buyAndInstallEquipment, openMenu, setBranchRecipe, setProductPrice } from '../../src/engine';
import { premiumBuyersPer100, storeShare, type MenuEntry } from '../../src/engine/demand';
import { marketReferencePriceForComponents, plainOptionId } from '../../src/engine/quality';
import { equipmentFoodBonus } from '../../src/engine/production';
import { effectiveTraits, operatorCountOf } from '../../src/engine/staff';
import worldDoc from '../../docs/02_BUSINESS_MARKET_AND_WORLD.md?raw';
import { createNewGameState, type GameState } from '../../src/state';

const item = (setPriceThb: number, plainReferencePriceThb?: number, referencePriceThb = setPriceThb): MenuEntry => ({
  productId: 'pork_skewer_set',
  setPriceThb,
  referencePriceThb,
  plainReferencePriceThb,
  preference: 10,
});

function porkShop(options: Record<string, string>, price?: number): GameState {
  let s = createNewGameState(7, { traits: { FOOD: 3 }, allowedHours: { open: 7, close: 21 } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = setBranchRecipe(s, 'pork_skewer_set', options, {
    boxResourceId: 'packaging_box_foam_t1',
    bagResourceId: 'packaging_bag_thin_plastic_t1',
  }).state;
  return setProductPrice(s, 'pork_skewer_set', price ?? 45).state;
}

const PLAIN = { pork_meat: 'pork_tenderloin', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' };
const DEAR = { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_black_luem_phua', pork_marinade: 'marinade_special' };

describe('premium ceiling data (Aum 2026-12-06)', () => {
  it('holds the 12 group ceilings Aum chose', () => {
    expect(PREMIUM_CEILING_MULTIPLIER_PCT).toEqual({
      lower_income_family: 130, school_student: 130, blue_collar: 150, university_student: 150,
      homemaker: 180, senior_citizen: 180, middle_income_family: 200, white_collar: 200,
      tourist: 300, health_conscious: 300, food_enthusiast: 500, wealthy_family: 600,
    });
    for (const seg of SEGMENT_IDS) expect(PREMIUM_CEILING_MULTIPLIER_PCT[seg]).toBeGreaterThan(100);
  });

  it('the step table goes down and never reaches 0', () => {
    let lastBound = 0;
    let last = 100;
    for (const [bound, per100] of PREMIUM_CEILING_STEPS) {
      expect(bound).toBeGreaterThan(lastBound);
      expect(per100).toBeLessThanOrEqual(last);
      expect(per100).toBeGreaterThan(0);
      lastBound = bound;
      last = per100;
    }
    // Table B: round(100 × (1 / (1 + over))^1.5) at the middle of each step, plus 3 per 100 on every step (Aum 2026-12-06).
    expect(PREMIUM_CEILING_STEPS.slice(0, 3)).toEqual([[10, 96], [20, 84], [30, 75]]);
  });

  it('file 02 shows the same step table and ceilings as the data', () => {
    for (const [bound, per100] of PREMIUM_CEILING_STEPS) {
      if (bound >= 900) continue; // 900% and 1000% share one row: "900–1000% | 6"
      expect(worldDoc).toMatch(new RegExp(`\\| ${bound}% \\| ${per100} \\|`));
    }
    expect(worldDoc).toContain('| 900–1000% | 6 |');
    expect(worldDoc).toContain('นักชิม 5, ครอบครัวเศรษฐี 6');
  });
});

describe('buyers per 100 by price (white collar: ceiling 2 × plain)', () => {
  const at = (price: number, pricePct = 100) => premiumBuyersPer100('white_collar', item(price, 50), pricePct);

  it('everyone still buys up to the ceiling', () => {
    expect(at(50)).toBe(100);
    expect(at(100)).toBe(100);
  });

  it('follows the 10% steps above the ceiling', () => {
    expect(at(101)).toBe(96); // 1% over
    expect(at(110)).toBe(96); // 10% over, on the step edge
    expect(at(111)).toBe(84);
    expect(at(150)).toBe(60); // 50% over
    expect(at(200)).toBe(40); // 100% over
    expect(at(300)).toBe(23); // 200% over
  });

  it('never falls to 0, however far the price goes', () => {
    expect(at(1_100)).toBe(6); // 1,000% over: last step
    expect(at(100_000)).toBe(6); // beyond the table
  });

  it('the price after a store-wide discount counts', () => {
    expect(at(120)).toBe(84);
    expect(at(120, 80)).toBe(100); // 120 × 80% = 96, within the ceiling
  });

  it('each group has its own ceiling', () => {
    const price = 100; // 2 × plain 50
    expect(premiumBuyersPer100('school_student', item(price, 50))).toBeLessThan(100);
    expect(premiumBuyersPer100('white_collar', item(price, 50))).toBe(100);
    expect(premiumBuyersPer100('wealthy_family', item(300, 50))).toBe(100);
    expect(premiumBuyersPer100('wealthy_family', item(301, 50))).toBe(96);
  });

  it('a menu with no plain price has no ceiling', () => {
    expect(premiumBuyersPer100('school_student', item(10_000))).toBe(100);
  });
});

describe('share with the ceiling', () => {
  it('a menu within every ceiling keeps the same share as before', () => {
    for (const seg of SEGMENT_IDS) {
      expect(storeShare(seg, item(40, 40), 3, 10)).toEqual(storeShare(seg, item(40), 3, 10));
    }
  });

  it('over the ceiling the share is cut by the buyers per 100', () => {
    const before = storeShare('school_student', item(200, undefined, 200), 3, 0);
    const after = storeShare('school_student', item(200, 50, 200), 3, 0); // 200 / (1.3 × 50) = 3.08 × ceiling, 208% over
    const per100 = premiumBuyersPer100('school_student', item(200, 50));
    expect(per100).toBe(20);
    expect(after[0] / after[1]).toBeCloseTo(((before[0] / before[1]) * per100) / 100, 8);
    expect(after[1]).toBeLessThanOrEqual(1_000_000_000);
  });

  it('a menu at its premium reference price still sells to some of every group', () => {
    for (const seg of SEGMENT_IDS) {
      const [num] = storeShare(seg, item(557, 32, 557), 3, 0);
      expect(num).toBeGreaterThan(0);
    }
  });
});

describe('plain price of a menu', () => {
  it('the plain option is the one with the fewest stars, then the cheapest', () => {
    expect(plainOptionId(['sticky_rice_black', 'sticky_rice_plain', 'sticky_rice_butterfly_pea'])).toBe('sticky_rice_plain');
    // Same stars: the cheaper one (tenderloin 150 THB/kg, belly 155 THB/kg).
    expect(plainOptionId(['pork_belly', 'pork_tenderloin'])).toBe('pork_tenderloin');
  });

  it('openMenu gives the plain price with the same cook and grill, whatever options the shop chose', () => {
    const plainMenu = openMenu(porkShop(PLAIN)).find((m) => m.productId === 'pork_skewer_set')!;
    const dearMenu = openMenu(porkShop(DEAR)).find((m) => m.productId === 'pork_skewer_set')!;
    expect(plainMenu.plainReferencePriceThb).toBe(plainMenu.referencePriceThb);
    expect(dearMenu.plainReferencePriceThb).toBe(plainMenu.referencePriceThb);
    expect(dearMenu.referencePriceThb).toBeGreaterThan(plainMenu.referencePriceThb);
  });

  it('the plain price counts FOOD and the grill bonus like the menu price does', () => {
    for (const FOOD of [0, 3, 10]) {
      let s = createNewGameState(7, { traits: { FOOD }, allowedHours: { open: 7, close: 21 } });
      s = buyAndInstallEquipment(s, 'grill_iron').state;
      s = setBranchRecipe(s, 'pork_skewer_set', DEAR, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
      s = setProductPrice(s, 'pork_skewer_set', 45).state;
      const comps = getProduct('pork_skewer_set').recipeSlots.map((slot) => ({ optionId: plainOptionId(slot.allowedOptions), quantity: slot.quantity }));
      const expected = marketReferencePriceForComponents(comps, effectiveTraits(s).FOOD, equipmentFoodBonus(s.branch, 'pork_skewer_set', operatorCountOf(s)));
      expect(openMenu(s)[0].plainReferencePriceThb).toBe(expected.marketReferencePriceThb);
    }
  });
});
