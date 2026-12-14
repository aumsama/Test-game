// Rear-counter / shelf equipment effects (AUM2-CHG-094; file 02 installation points, file 04). The Shop Upgrade that
// used to live here was removed (Aum, 2026-12-05, AUM2-CHG-155): every installation point is open from the start.
import { getEquipment, type EquipmentEffectKind } from '../config';
import type { GameState } from '../state';

export type EquipmentEffects = Record<EquipmentEffectKind, number>;

/**
 * Effects of installed rear-counter / shelf equipment still in use (Book Value > 0). Models of the same family do
 * not stack: each family adds only its best installed model; different families add up.
 */
export function equipmentEffects(state: GameState): EquipmentEffects {
  const best = new Map<string, { kind: EquipmentEffectKind; amount: number }>();
  for (const eq of state.branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb <= 0) continue;
    const model = getEquipment(eq.equipmentId);
    if (!model.effect) continue;
    const cur = best.get(model.family);
    if (!cur || model.effect.amount > cur.amount) best.set(model.family, model.effect);
  }
  const out: EquipmentEffects = {
    prep_waste_pct: 0,
    service_min: 0,
    delivery_audience_pct: 0,
    morale_per_day: 0,
    attraction: 0,
    reputation: 0,
  };
  for (const e of best.values()) out[e.kind] += e.amount;
  return out;
}

/** Installed items that add Effective Reputation: the best item per family, as equipmentEffects counts them (AUM2-CHG-111). */
export function reputationItems(state: GameState): { equipmentId: string; amount: number }[] {
  const best = new Map<string, { equipmentId: string; amount: number }>();
  for (const eq of state.branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb <= 0) continue;
    const model = getEquipment(eq.equipmentId);
    if (model.effect?.kind !== 'reputation') continue;
    const cur = best.get(model.family);
    if (!cur || model.effect.amount > cur.amount) best.set(model.family, { equipmentId: eq.equipmentId, amount: model.effect.amount });
  }
  return [...best.values()];
}
