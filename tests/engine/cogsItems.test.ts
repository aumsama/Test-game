// ต้นทุนขาย by item in the Daily Summary (AUM2-CHG-097).
import { describe, expect, it } from 'vitest';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  cogsItemsOf,
  finishDay,
  openShop,
  produce,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function readyShop(): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
  s = buyIngredient(s, 'sticky_rice_plain', 5).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 2).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 2).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('cost of goods by item', () => {
  it('lists every ingredient and packaging item, adding up exactly to ต้นทุนขาย', () => {
    const { result: r } = finishDay(openShop(readyShop()).state);
    expect(r.cogsThb).toBeGreaterThan(0);
    const ids = (r.cogsItems ?? []).map((i) => i.itemId).sort();
    expect(ids).toEqual(
      ['marinade_basic', 'packaging_bag_thin_plastic_t1', 'packaging_box_foam_t1', 'pork_belly', 'sticky_rice_plain'].sort(),
    );
    expect((r.cogsItems ?? []).reduce((s, i) => s + i.thb, 0)).toBe(r.cogsThb);
  });

  it('pre-made finished goods carry their item costs into the sale', () => {
    let s = readyShop();
    s = produce(s, 'pork_skewer_set', 5, 1).state;
    expect(s.branch.finishedGoods[0].unitCogsByItem?.pork_belly).toBeGreaterThan(0);
    const { result: r } = finishDay(openShop(s).state);
    expect(r.cogsItems?.some((i) => i.itemId === 'other')).toBe(false);
    expect((r.cogsItems ?? []).reduce((s2, i) => s2 + i.thb, 0)).toBe(r.cogsThb);
  });

  it('rounds with the largest remainder so the rows match the total; cost with no record is "other"', () => {
    const rows = cogsItemsOf(
      [
        { units: 35, revenueThb: 0, cogsExactThb: 553, unfulfilledUnits: 0, cogsByItemExact: { a: 434, b: 70, c: 21, d: 17.5, e: 10.5 } },
      ],
      553,
    );
    expect(rows.reduce((s, r) => s + r.thb, 0)).toBe(553);
    expect(rows.find((r) => r.itemId === 'a')?.thb).toBe(434);
    const old = cogsItemsOf([{ units: 2, revenueThb: 0, cogsExactThb: 30, unfulfilledUnits: 0 }], 30);
    expect(old).toEqual([{ itemId: 'other', thb: 30 }]);
  });
});
