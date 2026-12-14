// AUM2-CHG-089: Central Inventory Bag ↔ Branch Warehouse transfers, kg-eq capacity, Fresh days and warehouse-only selling.
import { describe, expect, it } from 'vitest';
import {
  bagStacks,
  buyAndInstallAtPoint,
  changeShopTheme,
  checkInstallAtPoint,
  checkMoveToBag,
  checkMoveToWarehouse,
  checkOpenShop,
  checkSellEquipment,
  checkoutCart,
  finishDay,
  freshSpoilingTonight,
  menuStockFromWarehouse,
  moveAllToWarehouse,
  moveToBag,
  moveToWarehouse,
  openShop,
  runHour,
  sellEquipment,
  setBranchRecipe,
  setProductPrice,
  storageUsedKgEq,
  warehouseStacks,
} from '../../src/engine';
import { seizeEquipment } from '../../src/engine/debt';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

/** A shop with grill + chosen storage, a priced pork menu and a market cart sitting in the bag. */
function shopWithBag(opts: { fridge?: string | null; cabinet?: string | null; meatKg?: number; packs?: number } = {}): GameState {
  const { fridge = 'fridge_minibar', cabinet = 'cabinet_wood', meatKg = 3, packs = 1 } = opts;
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallAtPoint(s, 'grill_iron', 'counter_1').state;
  if (fridge) s = buyAndInstallAtPoint(s, fridge, 'fridge').state;
  if (cabinet) s = buyAndInstallAtPoint(s, cabinet, 'dry').state;
  s = checkoutCart(s, [
    { kind: 'ingredient', id: 'pork_belly', quantity: meatKg },
    { kind: 'ingredient', id: 'sticky_rice_plain', quantity: 5 },
    { kind: 'ingredient', id: 'marinade_basic', quantity: 1 },
    { kind: 'packaging', id: 'packaging_box_foam_t1', quantity: packs },
    { kind: 'packaging', id: 'packaging_bag_thin_plastic_t1', quantity: packs },
  ]).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('stock transfers', () => {
  it('market goods wait in the bag; the shop cannot open until they are in the warehouse', () => {
    const s = shopWithBag();
    expect(bagStacks(s)).toHaveLength(5);
    expect(warehouseStacks(s)).toHaveLength(0);
    expect(checkOpenShop(s)).toBe('no_stock');
    const moved = moveAllToWarehouse(s);
    expect(moved.result).toEqual({ movedStacks: 5, leftStacks: 0 });
    expect(checkOpenShop(moved.state)).toBeNull();
  });

  it('Fresh goes into the fridge with its storage days; Dry and Packaging into the cabinet (100 pieces = 1 kg-eq)', () => {
    const s = moveAllToWarehouse(shopWithBag({ fridge: 'fridge_single_door', packs: 2 })).state;
    const pork = warehouseStacks(s).find((r) => r.id === 'pork_belly')!;
    expect(pork.daysLeft).toBe(5);
    expect(storageUsedKgEq(s, 'fresh')).toBe(3); // 3 kg pork
    expect(storageUsedKgEq(s, 'dry')).toBe(5 + 1 + 4); // rice 5 kg + marinade 1 kg + 400 pieces
  });

  it('a full fridge takes what fits and the rest stays in the bag', () => {
    const s = shopWithBag({ meatKg: 35 });
    const step = moveToWarehouse(s, 'ing:pork_belly');
    expect(step.result).toEqual({ moved: 30_000, left: 5_000 });
    expect(storageUsedKgEq(step.state, 'fresh')).toBe(30);
    expect(checkMoveToWarehouse(step.state, 'ing:pork_belly')).toBe('storage_full');
    const all = moveAllToWarehouse(s).state;
    expect(bagStacks(all).map((r) => r.id)).toEqual(['pork_belly']);
  });

  it('refuses without a fridge or cabinet', () => {
    const s = shopWithBag({ fridge: null, cabinet: null });
    expect(checkMoveToWarehouse(s, 'ing:pork_belly')).toBe('no_storage');
    expect(checkMoveToWarehouse(s, 'pkg:packaging_box_foam_t1')).toBe('no_storage');
    expect(moveAllToWarehouse(s).result).toEqual({ movedStacks: 0, leftStacks: 5 });
  });

  it('moving out keeps the days left; moving back in uses the smaller of current and target', () => {
    let s = moveAllToWarehouse(shopWithBag()).state;
    s = finishDay(s).state; // day 2: pork 3 → 2 days
    expect(warehouseStacks(s).find((r) => r.id === 'pork_belly')!.daysLeft).toBe(2);
    s = moveToBag(s, 'ing:pork_belly').state;
    expect(s.branch.ingredientLots.find((l) => l.optionId === 'pork_belly')!.daysLeft).toBe(2);
    s = moveToWarehouse(s, 'ing:pork_belly').state;
    expect(warehouseStacks(s).find((r) => r.id === 'pork_belly')!.daysLeft).toBe(2);
  });

  it('moving out needs a bag slot unless that stack is already in the bag', () => {
    const s = moveAllToWarehouse(shopWithBag()).state;
    const full = { ...s, centralBag: { ...s.centralBag, slotCapacity: 0 } };
    expect(checkMoveToBag(full, 'ing:pork_belly')).toBe('bag_full');
    expect(checkMoveToBag(s, 'ing:pork_belly')).toBeNull();
  });

  it('counts Fresh that spoils tonight: in the bag, or 1 day left in the fridge', () => {
    const s = shopWithBag();
    expect(freshSpoilingTonight(s)).toBe(1);
    expect(freshSpoilingTonight(moveAllToWarehouse(s).state)).toBe(0);
  });
});

describe('selling from the warehouse', () => {
  it('stock today counts whole sets from warehouse stock and names what runs out first', () => {
    const s = moveAllToWarehouse(shopWithBag()).state;
    // 3,000 g pork / (80 g × 1.10) = 34; marinade 1,000 / (15 × 1.10) = 60; rice 5,000 / 110 = 45; 100 boxes.
    expect(menuStockFromWarehouse(s)).toEqual([
      { productId: 'pork_skewer_set', sets: 34, limit: { kind: 'ingredient', id: 'pork_belly' } },
    ]);
    expect(menuStockFromWarehouse(shopWithBag())[0].sets).toBe(0);
  });

  it('production takes only warehouse stock; the bag is left alone', () => {
    let s = shopWithBag();
    s = moveToWarehouse(s, 'ing:sticky_rice_plain').state;
    s = moveToWarehouse(s, 'ing:marinade_basic').state;
    s = moveToWarehouse(s, 'pkg:packaging_box_foam_t1').state;
    s = moveToWarehouse(s, 'pkg:packaging_bag_thin_plastic_t1').state;
    expect(checkOpenShop(s)).toBe('no_stock'); // pork is still in the bag
    s = moveToWarehouse(s, 'ing:pork_belly').state;
    s = checkoutCart(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }]).state; // 2 kg more, left in the bag
    s = runHour(openShop(s).state).state;
    const bagPork = bagStacks(s).find((r) => r.id === 'pork_belly')!;
    expect(bagPork.quantity).toBe(2_000);
    expect(s.today!.hours[0].unitsSold).toBeGreaterThan(0);
  });
});

describe('replacing storage and the theme fee (AUM2-CHG-092)', () => {
  it('a smaller fridge keeps what fits, moves the rest to the bag and caps Fresh days', () => {
    let s = moveAllToWarehouse(shopWithBag({ fridge: 'fridge_two_door', meatKg: 40 })).state;
    expect(storageUsedKgEq(s, 'fresh')).toBe(40);
    s = { ...s, cashThb: 100_000 };
    const r = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge');
    expect(r.result.movedStacks).toEqual(['ing:pork_belly']);
    expect(storageUsedKgEq(r.state, 'fresh')).toBe(30);
    expect(bagStacks(r.state).find((x) => x.id === 'pork_belly')!.quantity).toBe(10_000);
    const fridgeLots = r.state.branch.ingredientLots.filter((l) => l.location === 'fridge');
    expect(fridgeLots.every((l) => l.daysLeft! <= 3)).toBe(true);
    expect(r.state.centralBag.equipment.map((e) => e.equipmentId)).toEqual(['fridge_two_door']);
  });

  it('the replacement is refused when the bag has no slot for the stock that no longer fits', () => {
    let s = moveAllToWarehouse(shopWithBag({ fridge: 'fridge_two_door', meatKg: 40 })).state;
    s = { ...s, cashThb: 100_000, centralBag: { ...s.centralBag, slotCapacity: 1 } };
    expect(checkInstallAtPoint(s, 'fridge_minibar', 'fridge')).toBe('bag_full');
    // A bigger fridge needs only the slot for the old one.
    expect(checkInstallAtPoint(s, 'fridge_commercial_kitchen', 'fridge')).toBeNull();
  });

  it('the theme fee shows as decoration cost in that day\'s report', () => {
    const s = changeShopTheme({ ...shopWithBag(), cashThb: 50_000 }, 'pack_alpha', ['original', 'pack_alpha']).state;
    const r = finishDay(s).result;
    expect(r.decorationThb).toBe(2_400);
    expect(r.operatingCostThb).toBe(r.cogsThb + r.wasteThb + r.rentThb + r.electricityThb + r.waterThb + r.fuelThb + r.depreciationThb + 2_400);
    expect(finishDay(finishDay(s).state).result.decorationThb).toBe(0);
  });
});

describe('selling or losing a fridge or dry cabinet (bugfix A2)', () => {
  const stocked = () => moveAllToWarehouse(shopWithBag()).state;
  const idOf = (s: GameState, family: string) => s.branch.installedEquipment.find((e) => e.equipmentId.startsWith(family))!.instanceId;
  const fullBag = (s: GameState, free = 0): GameState => {
    const used = s.centralBag.equipment.length + bagStacks(s).length;
    const filler = Array.from({ length: s.centralBag.slotCapacity - used - free }, (_, i) => ({
      instanceId: `stored_${i}`, equipmentId: 'cabinet_wood', originalPurchasePriceThb: 1, bookValueThb: 1, accumulatedDepreciationThb: 0, installed: false, pointId: null,
    }));
    return { ...s, centralBag: { ...s.centralBag, equipment: [...s.centralBag.equipment, ...filler] } };
  };

  it('selling the last fridge moves its meat to the bag: no longer chilled and no longer ready to sell', () => {
    const s = stocked();
    expect(s.branch.ingredientLots.some((l) => l.location === 'fridge')).toBe(true);
    const sold = sellEquipment(s, idOf(s, 'fridge')).state;
    expect(sold.branch.ingredientLots.some((l) => l.location === 'fridge')).toBe(false);
    expect(storageUsedKgEq(sold, 'fresh')).toBe(0);
    expect(sold.branch.ingredientLots.filter((l) => l.optionId === 'pork_belly').every((l) => l.location === 'central_bag')).toBe(true);
    expect(menuStockFromWarehouse(sold).find((m) => m.productId === 'pork_skewer_set')?.sets ?? 0).toBe(0);
  });

  it('a second fridge keeps what fits and the rest of the lot goes to the bag', () => {
    let s = moveAllToWarehouse(shopWithBag({ meatKg: 40 })).state;
    const extra = { instanceId: 'eq_extra', equipmentId: 'fridge_minibar', originalPurchasePriceThb: 1, bookValueThb: 1, accumulatedDepreciationThb: 0, installed: true, pointId: 'fridge_x' };
    s = { ...s, branch: { ...s.branch, installedEquipment: [...s.branch.installedEquipment, extra] } };
    s = moveAllToWarehouse(s).state;
    expect(storageUsedKgEq(s, 'fresh')).toBeGreaterThan(30);
    const sold = sellEquipment(s, s.branch.installedEquipment.find((e) => e.equipmentId === 'fridge_minibar' && e.instanceId !== 'eq_extra')!.instanceId).state;
    expect(storageUsedKgEq(sold, 'fresh')).toBeCloseTo(30, 6);
    const pork = (where: string) => sold.branch.ingredientLots.filter((l) => l.optionId === 'pork_belly' && l.location === where).reduce((t, l) => t + l.quantity, 0);
    expect(pork('fridge') + pork('central_bag')).toBeCloseTo(40_000, 6);
  });

  it('a dry cabinet with packaging: packaging and dry goods go to the bag', () => {
    const s = stocked();
    const sold = sellEquipment(s, idOf(s, 'cabinet')).state;
    expect(storageUsedKgEq(sold, 'dry')).toBe(0);
    expect(sold.branch.packagingLots.every((l) => l.location === 'central_bag')).toBe(true);
  });

  it('a full bag refuses the sale with a reason, and nothing changes', () => {
    const s = fullBag(stocked());
    const fridge = idOf(s, 'fridge');
    expect(checkSellEquipment(s, fridge)).toBe('bag_full');
    expect(() => sellEquipment(s, fridge)).toThrow(/bag_full/);
    // A grill holds no stock, so it still sells.
    expect(checkSellEquipment(s, idOf(s, 'grill'))).toBeNull();
  });

  it('a full bag that already holds the same kind takes the meat without a new slot', () => {
    let s = stocked();
    s = { ...s, branch: { ...s.branch, ingredientLots: [...s.branch.ingredientLots, { ...s.branch.ingredientLots.find((l) => l.optionId === 'pork_belly')!, lotId: 'bag_pork', quantity: 100, location: 'central_bag' as const }] } };
    s = fullBag(s);
    // Only pork is in the fridge, and pork is already in the bag.
    expect(checkSellEquipment(s, idOf(s, 'fridge'))).toBeNull();
    const sold = sellEquipment(s, idOf(s, 'fridge')).state;
    expect(sold.cashThb).toBeGreaterThan(s.cashThb);
  });

  it('a seizure goes ahead with a full bag: what cannot fit is thrown away and booked once as the branch waste', () => {
    let s = fullBag(stocked());
    // Leave the fridge as the dearest item so the bank takes it.
    s = { ...s, centralBag: { ...s.centralBag, equipment: s.centralBag.equipment.map((e) => ({ ...e, bookValueThb: 0 })) } };
    s = { ...s, branch: { ...s.branch, installedEquipment: s.branch.installedEquipment.map((e) => ({ ...e, bookValueThb: e.equipmentId === 'fridge_minibar' ? 99_999 : 1 })) } };
    const porkValue = s.branch.ingredientLots.filter((l) => l.optionId === 'pork_belly').reduce((t, l) => t + l.quantity * l.unitCostThb, 0);
    const loan = { ...s.loan!, overdueDays: 31, pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: 0 };
    const seized = seizeEquipment(s, loan)!;
    expect(seized.equipmentId).toBe('fridge_minibar');
    expect(seized.stockDiscardedThb).toBeCloseTo(Math.round(porkValue * 100) / 100, 2);
    expect(s.branch.ingredientLots.some((l) => l.optionId === 'pork_belly')).toBe(false);
    expect(s.ledger.filter((e) => e.type === 'seized_stock_discarded')).toHaveLength(1);
  });

  it('the Daily Summary counts the thrown-away stock in that branch waste once', () => {
    let s = fullBag(stocked());
    s = { ...s, centralBag: { ...s.centralBag, equipment: s.centralBag.equipment.map((e) => ({ ...e, bookValueThb: 0 })) } };
    s = { ...s, branch: { ...s.branch, installedEquipment: s.branch.installedEquipment.map((e) => ({ ...e, bookValueThb: e.equipmentId === 'fridge_minibar' ? 99_999 : 1 })) } };
    const base = { ...s, loan: { ...s.loan!, overdueDays: 30, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 }, cashThb: 0 };
    const withSeizure = finishDay(base).result;
    expect(withSeizure.seizedEquipmentId).toBe('fridge_minibar');
    const noSeizure = finishDay({ ...base, loan: { ...base.loan, overdueDays: 0, pastDueInterestThb: 0 } }).result;
    const discarded = finishDay(base).state.ledger.filter((e) => e.type === 'seized_stock_discarded').reduce((t, e) => t + (e.assetOutThb as number), 0);
    expect(discarded).toBeGreaterThan(0);
    expect(withSeizure.wasteThb).toBeCloseTo(noSeizure.wasteThb + discarded, 2);
  });
});
