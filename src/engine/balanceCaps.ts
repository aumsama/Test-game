// Capped skill effects shared by several systems (AUM2-CHG-223, economy rebalance PR1).
import { BALANCE_CAPS, TRAIT_POWER_PER_POINT } from '../config';
import type { GameState } from '../state';
import { roundHalfUp } from './math';

/** Rent multiplier after ADM: 5% less per point, at most admRentDiscountMaxPct less (shop, head office, warehouse). */
export function admRentFactor(state: GameState): number {
  const discount = Math.min(BALANCE_CAPS.admRentDiscountMaxPct / 100, Math.max(0, state.traits.ADM ?? 0) * TRAIT_POWER_PER_POINT);
  return 1 - discount;
}

/** Most a sold item can fetch: resaleMaxPctOfPurchasePrice of its price new (no limit when the price is unknown). */
export function resaleCapThb(purchasePriceThb: number | undefined): number {
  return purchasePriceThb == null ? Infinity : Math.floor((purchasePriceThb * BALANCE_CAPS.resaleMaxPctOfPurchasePrice) / 100);
}

/** Book Value plus 5% per NEG point, never above the resale cap, in whole baht. */
export function resalePriceThb(state: GameState, bookValueThb: number, purchasePriceThb?: number): number {
  const neg = state.traits.NEG ?? 0;
  const withNeg = neg > 0 ? roundHalfUp(bookValueThb * (1 + neg * TRAIT_POWER_PER_POINT)) : bookValueThb;
  return Math.max(0, Math.min(withNeg, resaleCapThb(purchasePriceThb)));
}
