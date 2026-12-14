// What an active holding company changes outside the holding screen (AUM2-CHG-219). Kept free of heavy imports so the
// purchasing price code can use it without an import cycle.
import { HOLDING_RULES } from '../config';
import type { GameState, HoldingState } from '../state';
import { allBranches } from './branches';
import { branchBrandKey } from './reputation';

export function holdingOf(state: GameState): HoldingState | undefined {
  return state.company?.holding;
}

/** True once the board approved the restructure. */
export function isHoldingActive(state: GameState): boolean {
  return holdingOf(state)?.status === 'active';
}

/** Brands of the company: the registered sub-brands plus the brand of every own branch. */
export function holdingBrandCount(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const keys = new Set((co.subBrands ?? []).map((b) => b.brandKey));
  for (const b of allBranches(state)) keys.add(branchBrandKey(b));
  return keys.size;
}

/** Cheaper ingredient purchasing for the head office: 1% per brand beyond the first, at most 5%. */
export function holdingPurchasingDiscountPct(state: GameState): number {
  if (!isHoldingActive(state)) return 0;
  const s = HOLDING_RULES.synergy;
  return Math.min(s.purchasingDiscountMaxPct, Math.max(0, holdingBrandCount(state) - 1) * s.purchasingDiscountPerExtraBrandPct);
}
