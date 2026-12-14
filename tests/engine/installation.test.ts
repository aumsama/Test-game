import { describe, expect, it } from 'vitest';
import { CENTRAL_BAG_START_SLOTS, EQUIPMENT_CATALOG, STARTING_CASH_THB } from '../../src/config';
import { buyAndInstallAtPoint, centralBagUsedSlots, checkInstallAtPoint, equipmentAtPoint, setBranchRecipe } from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const price = (id: string) => EQUIPMENT_CATALOG[id].purchasePriceThb;

describe('buyAndInstallAtPoint', () => {
  it('installs at an empty compatible point and charges the price', () => {
    const s0 = createNewGameState(1);
    const { state, result } = buyAndInstallAtPoint(s0, 'grill_iron', 'counter_1');
    expect(state.cashThb).toBe(STARTING_CASH_THB - price('grill_iron'));
    expect(equipmentAtPoint(state, 'counter_1')?.instanceId).toBe(result.installed.instanceId);
    expect(result.movedToBag).toBeNull();
    expect(s0.branch.installedEquipment).toHaveLength(0);
  });

  it('moves the previous item to the bag with its identity and values', () => {
    let s = buyAndInstallAtPoint(createNewGameState(1), 'grill_iron', 'counter_1').state;
    const oldId = equipmentAtPoint(s, 'counter_1')!.instanceId;
    const step = buyAndInstallAtPoint(s, 'grill_charcoal_stainless', 'counter_1');
    s = step.state;
    expect(step.result.movedToBag?.instanceId).toBe(oldId);
    expect(s.centralBag.equipment.map((e) => e.instanceId)).toEqual([oldId]);
    expect(s.centralBag.equipment[0].bookValueThb).toBe(price('grill_iron'));
    expect(s.centralBag.equipment[0].installed).toBe(false);
    expect(equipmentAtPoint(s, 'counter_1')?.equipmentId).toBe('grill_charcoal_stainless');
  });

  it('refuses wrong families and short cash (no point is locked since AUM2-CHG-155)', () => {
    const s = createNewGameState(1);
    expect(checkInstallAtPoint(s, 'grill_iron', 'cash_1')).toBe('incompatible');
    expect(checkInstallAtPoint(s, 'fridge_minibar', 'counter_1')).toBe('incompatible');
    expect(checkInstallAtPoint({ ...s, cashThb: 0 }, 'grill_iron', 'counter_1')).toBe('insufficient_cash');
    expect(() => buyAndInstallAtPoint(s, 'fridge_minibar', 'counter_1')).toThrow(/incompatible/);
  });

  it('keeps cash and both items when the bag is full', () => {
    let s: GameState = buyAndInstallAtPoint(createNewGameState(1), 'grill_iron', 'counter_1').state;
    s = {
      ...s,
      centralBag: {
        slotCapacity: CENTRAL_BAG_START_SLOTS,
        equipment: Array.from({ length: CENTRAL_BAG_START_SLOTS }, (_, i) => ({
          instanceId: `stored_${i}`,
          equipmentId: 'cabinet_wood',
          originalPurchasePriceThb: 1,
          bookValueThb: 1,
          accumulatedDepreciationThb: 0,
          installed: false,
          pointId: null,
        })),
      },
    };
    expect(centralBagUsedSlots(s)).toBe(CENTRAL_BAG_START_SLOTS);
    expect(checkInstallAtPoint(s, 'grill_charcoal_stainless', 'counter_1')).toBe('bag_full');
    // An empty point needs no bag slot.
    expect(checkInstallAtPoint(s, 'grill_iron', 'counter_2')).toBeNull();
  });
});

describe('setBranchRecipe (Menu and Recipe Setup)', () => {
  const pork = { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' };
  const pack = { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };

  it('saves one active recipe per menu and replaces it on the next save', () => {
    const s0 = createNewGameState(1);
    let s = setBranchRecipe(s0, 'pork_skewer_set', pork, pack).state;
    expect(s.branch.recipes.pork_skewer_set.selectedOptions.pork_meat).toBe('pork_belly');
    s = setBranchRecipe(s, 'pork_skewer_set', { ...pork, pork_meat: 'pork_tenderloin' }, pack).state;
    expect(Object.keys(s.branch.recipes)).toEqual(['pork_skewer_set']);
    expect(s.branch.recipes.pork_skewer_set.selectedOptions.pork_meat).toBe('pork_tenderloin');
    expect(s0.branch.recipes).toEqual({});
  });

  it('refuses missing slots, wrong options and wrong or missing packaging', () => {
    const s = createNewGameState(1);
    expect(() => setBranchRecipe(s, 'pork_skewer_milk_set', pork, pack)).toThrow(/milk_base/);
    expect(() => setBranchRecipe(s, 'pork_skewer_set', { ...pork, pork_meat: 'fresh_milk' }, pack)).toThrow(/not allowed/);
    expect(() => setBranchRecipe(s, 'pork_skewer_set', pork, { ...pack, bagResourceId: null })).toThrow(/Bag/);
    expect(() =>
      setBranchRecipe(s, 'pork_skewer_set', pork, { ...pack, boxResourceId: pack.bagResourceId }),
    ).toThrow(/not a box/);
  });
});
