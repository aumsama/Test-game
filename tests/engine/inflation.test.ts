// AUM2-CHG-229: yearly inflation of Thai baht prices and the per-branch delivery markup.
import { describe, expect, it } from 'vitest';
import { INGREDIENT_OPTIONS } from '../../src/config';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  finishDay,
  findProvince,
  generateMarketAreas,
  hourlyWageOf,
  hqStaffSalaryThb,
  inflatedThb,
  inflationMultiplier,
  openShop,
  productPricingSummary,
  runRestOfDay,
  setBranchRecipe,
  setDeliveryMarkup,
  setMarketing,
  setProductPrice,
  wholesalePriceThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { storeShare } from '../../src/engine/demand';
import { createNewGameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};
const BOX = { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };
const BASE = { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' };

describe('inflation multiplier', () => {
  it('is 1.025 to the power of (career year - 1), changing on 1 January', () => {
    expect(inflationMultiplier(1)).toBe(1);
    expect(inflationMultiplier(365)).toBe(1);
    expect(inflationMultiplier(366)).toBeCloseTo(1.025, 10);
    expect(inflationMultiplier(dayOfDate(4, 6, 1))).toBeCloseTo(1.1038, 4);
    expect(inflationMultiplier(dayOfDate(9, 6, 1))).toBeCloseTo(1.2489, 4);
    expect(inflationMultiplier(dayOfDate(19, 6, 1))).toBeCloseTo(1.5987, 4);
    expect(inflatedThb(1000, dayOfDate(9, 6, 1))).toBe(1249);
  });

  it('raises wholesale prices, the reference price, wages and HQ salaries, but not the quality score', () => {
    const day10 = dayOfDate(9, 6, 1);
    const base = INGREDIENT_OPTIONS.pork_belly.basePriceThb;
    expect(wholesalePriceThb('ingredient', 'pork_belly', 1)).toBe(base);
    expect(wholesalePriceThb('ingredient', 'pork_belly', day10)).toBe(Math.round(base * inflationMultiplier(day10)));

    const make = (day: number) => {
      const s = setBranchRecipe(createNewGameState(1, { traits: { FOOD: 3 } }), 'pork_skewer_set', BASE, BOX).state;
      return productPricingSummary({ ...s, day }, 'pork_skewer_set');
    };
    const y1 = make(1);
    const y10 = make(day10);
    expect(y10.finalFoodQualityScore).toBe(y1.finalFoodQualityScore);
    expect(y10.marketReferencePriceThb).toBe(inflatedThb(y1.marketReferencePriceThb, day10));

    const emp = { employeeId: 'e1', skills: { FOOD: 2 } } as unknown as Parameters<typeof hourlyWageOf>[0];
    expect(hourlyWageOf(emp)).toBe(50);
    expect(hourlyWageOf(emp, day10)).toBe(Math.round(50 * inflationMultiplier(day10)));

    expect(hqStaffSalaryThb({ level: 3 })).toBe(45_000);
    expect(hqStaffSalaryThb({ level: 3 }, day10)).toBe(Math.round(45_000 * inflationMultiplier(day10)));
    expect(hqStaffSalaryThb({ level: 3, cofounderId: 'x' }, day10)).toBe(Math.round(90_000 * inflationMultiplier(day10)));
  });

  it('prices a new lease with inflation on the day it is signed', () => {
    const province = findProvince('TH-10');
    const y1 = generateMarketAreas(1, province, 'education');
    const y10 = generateMarketAreas(1, province, 'education', undefined, dayOfDate(9, 6, 1));
    expect(y10[0].rentPerDay).toBe(inflatedThb(y1[0].rentPerDay, dayOfDate(9, 6, 1)));
    expect(y10[0].deposit).toBe(60 * y10[0].rentPerDay);
    expect(y10[0].dailyTraffic).toBe(y1[0].dailyTraffic);
  });
});

describe('delivery markup', () => {
  function dayWith(markupPct: number) {
    let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
    s = buyAndInstallEquipment(s, 'grill_iron').state;
    s = buyAndInstallEquipment(s, 'fridge_minibar').state;
    for (const [id, q] of [['pork_belly', 25], ['sticky_rice_plain', 15], ['marinade_basic', 3]] as const) {
      s = buyIngredient(s, id, q).state;
    }
    s = buyPackaging(s, 'packaging_box_foam_t1', 8).state;
    s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 8).state;
    s = setBranchRecipe(s, 'pork_skewer_set', BASE, BOX).state;
    s = setProductPrice(s, 'pork_skewer_set', 40).state;
    s = { ...s, cashThb: 100_000, dayStartCashThb: 100_000 };
    s = setMarketing(s, { delivery: true }).state;
    s = setDeliveryMarkup(s, markupPct).state;
    return finishDay(runRestOfDay(openShop(s).state)).result;
  }

  it('accepts 0 to 35 in steps of 5 only', () => {
    const s = createNewGameState(1);
    expect(setDeliveryMarkup(s, 35).state.branch.deliveryMarkupPct).toBe(35);
    expect(() => setDeliveryMarkup(s, 36)).toThrow();
    expect(() => setDeliveryMarkup(s, 12)).toThrow();
    expect(() => setDeliveryMarkup(s, -5)).toThrow();
  });

  it('sells the delivery menu at the marked-up price', () => {
    const plain = dayWith(0);
    const marked = dayWith(25);
    expect(plain.deliveryRevenueThb).toBeGreaterThan(0);
    const perUnit = (r: ReturnType<typeof dayWith>) => {
      const rows = r.deliveryProducts ?? [];
      return rows.reduce((t, x) => t + x.revenueThb, 0) / rows.reduce((t, x) => t + x.units, 0);
    };
    expect(perUnit(plain)).toBeCloseTo(40, 1);
    expect(perUnit(marked)).toBeCloseTo(50, 1);
  });

  it('lets delivery customers accept 115% of the reference price', () => {
    const item = { productId: 'x', setPriceThb: 100, referencePriceThb: 100, plainReferencePriceThb: 100, preference: 10 };
    const store = storeShare('white_collar', item, 4, 0, 10_000, 100);
    const delivery = storeShare('white_collar', item, 4, 0, 10_000, 100, 115);
    expect(delivery[0] / delivery[1]).toBeGreaterThan(store[0] / store[1]);
    const dear = storeShare('white_collar', item, 4, 0, 10_000, 135, 115);
    const dearStore = storeShare('white_collar', item, 4, 0, 10_000, 135);
    expect(dear[0] / dear[1]).toBeGreaterThan(dearStore[0] / dearStore[1]);
  });
});

describe('tenure raise (AUM2-CHG-231)', () => {
  it('raises pay 10% for each full year of service, at most 2x', async () => {
    const { tenureMultiplier, payWithTenureThb } = await import('../../src/engine/inflation');
    expect(tenureMultiplier(0)).toBe(1);
    expect(tenureMultiplier(364)).toBe(1);
    expect(tenureMultiplier(365)).toBeCloseTo(1.1, 6);
    expect(tenureMultiplier(365 * 5)).toBeCloseTo(1.61051, 5);
    expect(tenureMultiplier(365 * 8)).toBe(2);
    expect(tenureMultiplier(365 * 30)).toBe(2);
    expect(payWithTenureThb(50, 1, 1)).toBe(50);
    expect(payWithTenureThb(50, 1 + 365, 1)).toBe(55);
  });

  it('freezes inflation on the hire day instead of following it every year', async () => {
    const { payWithTenureThb, inflationMultiplier } = await import('../../src/engine/inflation');
    const hired = dayOfDate(1, 3, 1);
    const later = dayOfDate(2, 3, 1);
    expect(inflationMultiplier(later)).toBeGreaterThan(inflationMultiplier(hired));
    expect(payWithTenureThb(100, later, hired)).toBe(Math.round(100 * inflationMultiplier(hired) * 1.1));
  });
});
