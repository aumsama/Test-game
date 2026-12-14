import { getProduct } from '../config';
import type { GameState } from '../state';
import { roundHalfUp } from './math';
import { assertCashNonNegative, cloneState, postLedger, type Step } from './step';

/**
 * Sell finished goods at the player's SetPrice.
 * TEMPORARY: the caller passes unitsToSell. D01 Traffic / Preference / competitor demand is not built yet.
 */
export function sellFinishedGoods(
  input: GameState,
  productId: string,
  unitsToSell: number,
): Step<{ unitsSold: number; revenueThb: number; cogsThb: number }> {
  if (!(unitsToSell > 0) || !Number.isInteger(unitsToSell)) throw new Error('unitsToSell must be a positive integer');
  getProduct(productId);
  const setPrice = input.branch.setPrices[productId];
  if (!(setPrice > 0)) throw new Error(`SetPrice not set for ${productId}`);
  const have = input.branch.finishedGoods.find((g) => g.productId === productId)?.units ?? 0;
  if (have < unitsToSell) {
    throw new Error(`Insufficient finished goods for ${productId}: have ${have}, need ${unitsToSell}`);
  }

  const state = cloneState(input);
  const branch = state.branch;
  const fg = branch.finishedGoods.find((g) => g.productId === productId)!;
  const revenueThb = roundHalfUp(setPrice * unitsToSell);
  const cogsThb = roundHalfUp(fg.unitCogsThb * unitsToSell);

  fg.units -= unitsToSell;
  if (fg.units === 0) branch.finishedGoods = branch.finishedGoods.filter((g) => g.productId !== productId);

  state.cashThb += revenueThb;
  assertCashNonNegative(state);
  branch.daySalesUnits += unitsToSell;
  branch.daySalesRevenueThb += revenueThb;
  branch.dayCogsThb += cogsThb;
  postLedger(state, { type: 'sale', productId, units: unitsToSell, setPriceThb: setPrice, revenueThb, cogsThb });

  return { state, result: { unitsSold: unitsToSell, revenueThb, cogsThb } };
}
