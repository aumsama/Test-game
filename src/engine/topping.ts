// Global Topping System V1 (AUM2-CHG-124; file 02 "Global Topping System V1", file 06 §20, file 03 topping accounting).
// A topping is an order modifier drawn separately for every cup. The draw is seeded from the game seed, the day,
// the hour and the cup's place in the hour, so the same save replays the same toppings.
import {
  getEquipment,
  isToppingProduct,
  TOPPING_COUNT_PROBABILITY_PCT,
  TOPPINGS,
  type ToppingKind,
} from '../config';
import type { Branch, GameState } from '../state';
import { mixSeed } from './demand';
import { createRng, type Rng } from './rng';
import { applyCompanyMenu } from './companyMenu';
import { cloneState, type Step } from './step';

/** Toppings the player switched on for this branch (Menu / Recipe screen); older saves have none. */
export function activeToppingIds(branch: Pick<Branch, 'activeToppings'>): readonly string[] {
  return branch.activeToppings ?? [];
}

/** Switch one topping kind on or off for the branch (saved in the career save). */
export function setToppingActive(input: GameState, toppingId: string, active: boolean): Step<null> {
  if (!TOPPINGS.some((t) => t.toppingId === toppingId)) throw new Error(`Unknown topping: ${toppingId}`);
  const state = cloneState(input);
  const set = new Set(state.branch.activeToppings ?? []);
  if (active) set.add(toppingId);
  else set.delete(toppingId);
  // Keep catalog order so the save does not depend on the order of the taps.
  state.branch.activeToppings = TOPPINGS.map((t) => t.toppingId).filter((id) => set.has(id));
  // After registration the toppings are the company's, the same at every branch (AUM2-CHG-145).
  if (state.company) {
    state.company.menu = { ...state.company.menu, activeToppings: [...state.branch.activeToppings] };
    applyCompanyMenu(state);
  }
  return { state, result: null };
}

/** An installed item of this family that is still in use (Book Value above 0). */
function hasWorkingEquipment(branch: Branch, family: string): boolean {
  return branch.installedEquipment.some((e) => e.installed && e.bookValueThb > 0 && getEquipment(e.equipmentId).family === family);
}

/** Why a topping cannot be a candidate even though it is on: its equipment is missing (cream cheese needs SP02). */
export function toppingNeedsEquipment(branch: Branch, topping: ToppingKind): boolean {
  return topping.requiresEquipmentFamily != null && !hasWorkingEquipment(branch, topping.requiresEquipmentFamily);
}

/** Toppings a cup of this product can draw from: on for the branch, equipment ready, product takes toppings. */
export function toppingCandidates(branch: Branch, productId: string): ToppingKind[] {
  if (!isToppingProduct(productId)) return [];
  const on = new Set(activeToppingIds(branch));
  return TOPPINGS.filter((t) => on.has(t.toppingId) && !toppingNeedsEquipment(branch, t));
}

/**
 * Draw the toppings of one cup: first how many kinds (1–5 by the count table, capped at the number of candidates,
 * so larger counts pile up at the cap), then that many distinct kinds by weight, removing each chosen kind.
 */
export function drawToppings(candidates: readonly ToppingKind[], rng: Rng): ToppingKind[] {
  if (candidates.length === 0) return [];
  const roll = rng.next() * 100;
  let acc = 0;
  let count = TOPPING_COUNT_PROBABILITY_PCT[TOPPING_COUNT_PROBABILITY_PCT.length - 1][0];
  for (const [n, pct] of TOPPING_COUNT_PROBABILITY_PCT) {
    acc += pct;
    if (roll < acc) {
      count = n;
      break;
    }
  }
  count = Math.min(count, candidates.length);
  const left = [...candidates];
  const chosen: ToppingKind[] = [];
  while (chosen.length < count) {
    const total = left.reduce((s, t) => s + t.weight, 0);
    let pick = rng.next() * total;
    let index = left.length - 1;
    for (let i = 0; i < left.length; i++) {
      pick -= left[i].weight;
      if (pick < 0) {
        index = i;
        break;
      }
    }
    chosen.push(left.splice(index, 1)[0]);
  }
  return chosen;
}

/** The seeded stream of one cup: game seed, day, hour, order number in the hour and cup number in the order. */
export function cupToppingRng(gameSeed: number, day: number, hour: number, orderIndex: number, unitIndex: number): Rng {
  return createRng(mixSeed(gameSeed, day, hour, orderIndex, unitIndex, 0x70b5));
}
