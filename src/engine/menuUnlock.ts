// Menu unlocks and the research department (AUM2-CHG-149 / AUM2-CHG-181).
// A menu with an unlock price in data/products.json is locked until paid for.
// Research capacity scales by level (25/40/55/70/85 branches/person, morale-scaled, on-the-job trainees work 100%).
// When onboarded research staff cover every branch, menu unlocks get 0/5/10/15/20% discount and central SOP adds +0/+0/+1/+2/+3 food quality.
import { getProduct } from '../config';
import type { Branch, GameState } from '../state';
import {
  researchBranchesAtLevel,
  researchCapacity,
  researchCoversAll,
  researchOnboardedCoversAll,
  researchPersonCapacity,
  researchSopFoodBonus,
  researchUnlockDiscountPct,
} from './hqDept';
import { roundHalfUp } from './math';
import { cloneState, postLedger, type Step } from './step';

export {
  researchBranchesAtLevel,
  researchCapacity,
  researchCoversAll,
  researchOnboardedCoversAll,
  researchPersonCapacity,
  researchSopFoodBonus,
  researchUnlockDiscountPct,
};

/** Base price to unlock a menu, or null when it is open from the start. */
export function menuUnlockPriceThb(productId: string): number | null {
  const price = getProduct(productId).unlockPriceThb;
  return price != null && price > 0 ? price : null;
}

/** Effective unlock cost after onboarded research department discount (0/5/10/15/20%), or null when open from start. */
export function menuUnlockCostThb(state: GameState, productId: string): number | null {
  const base = menuUnlockPriceThb(productId);
  if (base == null) return null;
  const discountPct = researchUnlockDiscountPct(state);
  return discountPct > 0 ? roundHalfUp(base * (1 - discountPct / 100)) : base;
}

/** A menu a branch may set up and sell: open from the start, unlocked there, or unlocked by the company's research. */
export function isMenuUnlocked(state: GameState, branch: Branch, productId: string): boolean {
  if (menuUnlockPriceThb(productId) == null) return true;
  if (branch.unlockedMenus?.includes(productId)) return true;
  return state.company?.unlockedMenus?.includes(productId) ?? false;
}

export type UnlockRefusal = 'not_locked' | 'unlocked' | 'other_business' | 'cash';

export class UnlockError extends Error {
  constructor(public readonly code: UnlockRefusal) {
    super(`Menu unlock refused: ${code}`);
  }
}

export function checkUnlockMenu(state: GameState, productId: string): UnlockRefusal | null {
  const price = menuUnlockCostThb(state, productId);
  if (price == null) return 'not_locked';
  if (getProduct(productId).businessTypeId !== (state.branch.businessTypeId ?? 'pork_skewer')) return 'other_business';
  if (isMenuUnlocked(state, state.branch, productId)) return 'unlocked';
  if (state.cashThb < price) return 'cash';
  return null;
}

/**
 * Pay to unlock a menu: for the whole company when research supports every branch, otherwise for the branch on screen.
 * The cost joins the day's costs on the Daily Summary.
 */
export function unlockMenu(input: GameState, productId: string): Step<{ scope: 'company' | 'branch'; costThb: number }> {
  const refusal = checkUnlockMenu(input, productId);
  if (refusal) throw new UnlockError(refusal);
  const state = cloneState(input);
  const costThb = menuUnlockCostThb(state, productId)!;
  const scope = researchCoversAll(state) ? 'company' : 'branch';
  state.cashThb -= costThb;
  state.menuUnlockTodayThb = (state.menuUnlockTodayThb ?? 0) + costThb;
  if (scope === 'company') state.company!.unlockedMenus = [...(state.company!.unlockedMenus ?? []), productId];
  else state.branch.unlockedMenus = [...(state.branch.unlockedMenus ?? []), productId];
  postLedger(state, { type: 'menu_unlocked', productId, scope, branchId: state.branch.branchId, cashOutThb: costThb });
  return { state, result: { scope, costThb } };
}
