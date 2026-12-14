// AUM2-CHG-223: caps on skill, head office and resale bonuses (economy rebalance PR1).
import { describe, expect, it } from 'vitest';
import { BALANCE_CAPS, OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL } from '../../src/config';
import {
  admRentFactor,
  ageFreshLot,
  foundCompany,
  hqTrainingCostThb,
  marketingBoost,
  preparationWasteRate,
  resalePriceThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { discountedMarketingThb } from '../../src/engine/marketing';
import { ownSameProvinceCompetitors } from '../../src/engine/day';
import { createNewGameState, type GameState, type IngredientLot } from '../../src/state';

const withTraits = (traits: Partial<GameState['traits']>): GameState => {
  const s = createNewGameState(3);
  return { ...s, traits: { ...s.traits, ...traits } };
};

describe('skill caps (AUM2-CHG-223)', () => {
  it('ADM lowers rent 5% a point, at most 25%', () => {
    expect(admRentFactor(withTraits({ ADM: 0 }))).toBe(1);
    expect(admRentFactor(withTraits({ ADM: 3 }))).toBeCloseTo(0.85);
    expect(admRentFactor(withTraits({ ADM: 5 }))).toBeCloseTo(0.75);
    expect(admRentFactor(withTraits({ ADM: 12 }))).toBeCloseTo(0.75);
  });

  it('OPS saves at most 60% of spoiling fresh stock', () => {
    const lot = (): IngredientLot => ({ ingredientId: 'pork_belly', quantity: 1000, unitCostThb: 0.2, location: 'fridge', daysLeft: 1 }) as unknown as IngredientLot;
    expect(ageFreshLot(lot(), 4).keep?.quantity).toBeCloseTo(200);
    expect(ageFreshLot(lot(), 12).keep?.quantity).toBeCloseTo(600);
    expect(ageFreshLot(lot(), 20).keep?.quantity).toBeCloseTo(600);
  });

  it('preparation waste never goes under 2.5%', () => {
    expect(preparationWasteRate(withTraits({ FOOD: 20 }))).toBe(BALANCE_CAPS.preparationWasteFloorPct / 100);
    expect(preparationWasteRate(withTraits({ FOOD: 0 }))).toBeGreaterThan(0.025);
  });

  it('MKT makes marketing at most 40% cheaper and the boost stops at 1.6 times', () => {
    expect(discountedMarketingThb(withTraits({ MKT: 4 }), 1000)).toBe(800);
    expect(discountedMarketingThb(withTraits({ MKT: 8 }), 1000)).toBe(600);
    expect(discountedMarketingThb(withTraits({ MKT: 20 }), 1000)).toBe(600);
    expect(marketingBoost(withTraits({ MKT: 4 }))).toBeCloseTo(1.2);
    expect(marketingBoost(withTraits({ MKT: 20 }))).toBe(1.6);
  });

  it('resale: Book Value + 5% per NEG point, never above 85% of the price new', () => {
    expect(resalePriceThb(withTraits({ NEG: 0 }), 1500, 1500)).toBe(1275);
    expect(resalePriceThb(withTraits({ NEG: 4 }), 500, 1500)).toBe(600);
    expect(resalePriceThb(withTraits({ NEG: 4 }), 1100, 1500)).toBe(1275);
    expect(resalePriceThb(withTraits({ NEG: 4 }), 1000)).toBe(1200);
  });
});

describe('head office caps (AUM2-CHG-223)', () => {
  function company(lead: number): GameState {
    const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0, LEAD: lead } });
    const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
    s.branch.manager = 'player';
    s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
    const ready = { ...s, day: dayOfDate(0, 3, 10), cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
    return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
  }

  it('training is at most 50% cheaper and never under 900 baht', () => {
    expect(hqTrainingCostThb(company(0))).toBe(2000);
    expect(hqTrainingCostThb(company(4))).toBe(1600);
    expect(hqTrainingCostThb(company(15))).toBe(1000);
  });

  it('operations lowers depreciation 3/6/9/12/15% by level', () => {
    expect(OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL).toEqual([3, 6, 9, 12, 15]);
  });

  it("the player's other branches of the same business in the same province count half a competitor each", () => {
    const s = company(0);
    // The test company's four extra branches copy branch 1: same province, same business.
    expect(ownSameProvinceCompetitors(s)).toBe(2);
    s.otherBranches = s.otherBranches!.map((b, i) => (i < 2 ? { ...b, provinceId: 'TH-50' } : b));
    expect(ownSameProvinceCompetitors(s)).toBe(1);
  });
});
