// AUM2-CHG-104: Delivery sales per menu in the Daily Summary report.
import { describe, expect, it } from 'vitest';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  finishDay,
  openShop,
  runRestOfDay,
  setBranchRecipe,
  setMarketing,
  setProductPrice,
} from '../../src/engine';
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

function dayWith(delivery: boolean) {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  for (const [id, q] of [['pork_belly', 25], ['sticky_rice_plain', 15], ['marinade_basic', 3], ['fresh_milk', 3]] as const) {
    s = buyIngredient(s, id, q).state;
  }
  s = buyPackaging(s, 'packaging_box_foam_t1', 8).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 8).state;
  s = setBranchRecipe(s, 'pork_skewer_set', BASE, BOX).state;
  s = setBranchRecipe(s, 'pork_skewer_milk_set', { ...BASE, milk_base: 'fresh_milk' }, BOX).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  s = setProductPrice(s, 'pork_skewer_milk_set', 45).state;
  s = { ...s, cashThb: 100_000, dayStartCashThb: 100_000 };
  s = setMarketing(s, { delivery }).state;
  return finishDay(runRestOfDay(openShop(s).state)).result;
}

describe('Delivery sales by menu', () => {
  it('adds up exactly to the Delivery sales and units of the day', () => {
    const r = dayWith(true);
    expect(r.deliveryRevenueThb).toBeGreaterThan(0);
    const rows = r.deliveryProducts ?? [];
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.reduce((t, x) => t + x.revenueThb, 0)).toBe(r.deliveryRevenueThb);
    for (const x of rows) {
      const menu = r.products.find((p) => p.productId === x.productId)!;
      expect(x.units).toBeLessThanOrEqual(menu.units);
      expect(x.revenueThb).toBeLessThanOrEqual(menu.revenueThb);
    }
  });

  it('is empty when Delivery is off', () => {
    expect(dayWith(false).deliveryProducts ?? []).toEqual([]);
  });
});
