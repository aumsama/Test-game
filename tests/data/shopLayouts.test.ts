// Install points per shop size (AUM2-CHG-168): the positions Aum locked on the redrawn scenes and what each point takes.
import { describe, expect, it } from 'vitest';
import {
  BUSINESS_LIST,
  branchPointsOf,
  EQUIPMENT_CATALOG,
  EQUIPMENT_PROTOTYPE_ID,
  equipmentPicture,
  itemPlacement,
  shopPointsOf,
  SUPPORT_FAMILIES,
  tablePointsOf,
  type InstallPoint,
} from '../../src/config';
import atlas from '../../src/ui/atlas.json';

const point = (business: string, sqm: number, id: string): InstallPoint => {
  const p = branchPointsOf({ businessTypeId: business, marketArea: { shopSizeSqm: sqm } }).find((x) => x.pointId === id);
  if (!p) throw new Error(`${business} ${sqm} ${id}`);
  return p;
};
const count = (points: readonly InstallPoint[], kind: InstallPoint['kind']) => points.filter((p) => p.kind === kind).length;

describe('install points per shop size', () => {
  it('kitchen counters 4 / 9 / 10 / 14, support slots 0 / 1 / 2 / 2, cash counter 3, stoves 1 / 2 / 4 / 4, one fridge and one cabinet', () => {
    const rows = [10, 20, 40, 80].map((sqm) => {
      const pts = shopPointsOf('isan_food', sqm);
      return [count(pts, 'counter'), count(pts, 'support'), count(pts, 'cash'), count(pts, 'stove'), count(pts, 'fridge'), count(pts, 'dry')];
    });
    expect(rows).toEqual([
      [4, 0, 3, 1, 1, 1],
      [9, 1, 3, 2, 1, 1],
      [10, 2, 3, 4, 1, 1],
      [14, 2, 3, 4, 1, 1],
    ]);
    expect([20, 40, 80].map((sqm) => tablePointsOf(sqm).length)).toEqual([3, 6, 12]);
  });

  it('a business that does not cook on a stove has no stove point; one that only cooks on stoves has no kitchen-counter point', () => {
    expect(count(shopPointsOf('coffee', 80), 'stove')).toBe(0);
    expect(count(shopPointsOf('isan_food', 80), 'stove')).toBe(4);
    expect(count(shopPointsOf('made_to_order', 80), 'counter')).toBe(0);
    expect(count(shopPointsOf('made_to_order', 80), 'support')).toBe(2);
  });

  it('kitchen counters take the business machines and extras; support slots and the cash counter take only the small items', () => {
    expect(point('isan_food', 20, 'counter_1').families).toEqual(['mortar', 'grill']);
    expect(point('dessert_cafe', 20, 'counter_1').families).toEqual(['shaver', 'foam_mixer', 'toaster']);
    expect(point('coffee', 40, 'support_2').families).toEqual(SUPPORT_FAMILIES);
    expect(point('pork_skewer', 10, 'cash_3').families).toEqual(SUPPORT_FAMILIES);
    expect(point('isan_food', 20, 'stove_2').families).toEqual(['stove']);
  });

  it('point IDs are unique in every size', () => {
    for (const b of BUSINESS_LIST) {
      for (const sqm of [10, 20, 40, 80]) {
        const ids = branchPointsOf({ businessTypeId: b.businessTypeId, marketArea: { shopSizeSqm: sqm } }).map((p) => p.pointId);
        expect(new Set(ids).size, `${b.businessTypeId} ${sqm}`).toBe(ids.length);
      }
    }
  });
});

describe('equipment pictures on the scene', () => {
  it('every model but the 24 small items has a picture for every side its points show, and it is in a picture sheet', () => {
    const sprites = atlas.sprites as Record<string, unknown>;
    for (const m of Object.values(EQUIPMENT_CATALOG)) {
      const proto = EQUIPMENT_PROTOTYPE_ID[m.equipmentId];
      if (SUPPORT_FAMILIES.includes(m.family)) {
        expect(equipmentPicture(proto), proto).toBeUndefined();
        continue;
      }
      for (const sqm of [10, 20, 40, 80]) {
        for (const b of BUSINESS_LIST) {
          for (const p of branchPointsOf({ businessTypeId: b.businessTypeId, marketArea: { shopSizeSqm: sqm } })) {
            if (!p.families.includes(m.family)) continue;
            const picture = equipmentPicture(proto, p.face)!;
            expect(picture, `${proto} ${p.pointId}`).toBe(m.family === 'table' ? `catalog/equipment/${proto}-front.webp` : `catalog/equipment/${proto}-${p.face}.webp`);
            expect(sprites[picture], picture).toBeDefined();
          }
        }
      }
    }
  });

  it('places items at real size in the middle of their slot, floor items against the wall (same numbers as the layout sheets Aum checked)', () => {
    const near = (a: number | undefined, b: number) => expect(a).toBeCloseTo(b, 1);
    const grill = itemPlacement(point('pork_skewer', 10, 'counter_1'), EQUIPMENT_PROTOTYPE_ID['grill_iron'], 10)!;
    near(grill.left, 11.84);
    near(grill.top, 58.22);
    near(grill.width, 6.17);
    near(grill.feet, 69.07);
    const fridge = itemPlacement(point('pork_skewer', 10, 'fridge'), EQUIPMENT_PROTOTYPE_ID['fridge_two_door'], 10)!;
    near(fridge.left, 9.9);
    near(fridge.top, 16.89);
    near(fridge.feet, 49.59);
    const rack = itemPlacement(point('coffee', 20, 'dish_rack'), EQUIPMENT_PROTOTYPE_ID['dish_set_basic'], 20)!;
    near(rack.left, 54.71);
    near(rack.top, 4.7);
    const espresso = itemPlacement(point('coffee', 80, 'counter_1'), EQUIPMENT_PROTOTYPE_ID['espresso_two_group_multiboiler'], 80)!;
    near(espresso.left, 4.28);
    near(espresso.feet, 20.51);
    const table = itemPlacement(point('coffee', 20, 'table_1'), EQUIPMENT_PROTOTYPE_ID['table_tb08'], 20)!;
    near(table.left, 9.76);
    near(table.top, 54.19);
    near(table.width, 12.46);
    expect(itemPlacement(point('pork_skewer', 10, 'cash_1'), EQUIPMENT_PROTOTYPE_ID['scale_spring'], 10)).toBeNull();
  });
});
