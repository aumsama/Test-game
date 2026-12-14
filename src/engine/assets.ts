import type { Branch, GameState } from '../state';
import { counterBookValueThb } from './tablePlacement';

export function inventoryBookValueThb(branch: Branch): number {
  let total = 0;
  for (const lot of branch.ingredientLots) total += lot.quantity * lot.unitCostThb;
  for (const lot of branch.packagingLots) total += lot.pieces * lot.unitCostThb;
  for (const fg of branch.finishedGoods) total += fg.units * fg.unitCogsThb;
  return total;
}

export function equipmentBookValueThb(branch: Branch): number {
  const items = branch.installedEquipment.reduce((sum, eq) => sum + eq.bookValueThb, 0);
  const counters = (branch.shop40Counters ?? []).reduce((sum, c) => sum + counterBookValueThb(c), 0);
  return items + counters;
}

export function bagEquipmentBookValueThb(state: GameState): number {
  const items = state.centralBag.equipment.reduce((sum, e) => sum + e.bookValueThb, 0);
  const counters = (state.centralBag.counters ?? []).reduce((sum, c) => sum + counterBookValueThb(c), 0);
  return items + counters;
}

export function totalAssetsThb(state: GameState): number {
  return state.cashThb + inventoryBookValueThb(state.branch) + equipmentBookValueThb(state.branch);
}
