import type { Branch, DayProgress, GameState } from '../state';
import { cloneState, type Step } from './step';

/**
 * Many-branch helpers (AUM2-CHG-134, AUM2-CHG-135). GameState keeps the branch the player is looking at in `branch`
 * (with its selling progress in `today`) and the rest in `otherBranches` (each with its own `heldToday`). Engine steps
 * work on `branch`; a step that covers every branch brings each one forward in turn with focusBranch.
 */

/** Branch 1 is where the player works until they take the manager's post of another branch. */
export const FIRST_BRANCH_ID = 'branch_1';

/** Every branch of the career: the one being looked at first, then the others in their stored order. */
export function allBranches(state: GameState): Branch[] {
  return [state.branch, ...(state.otherBranches ?? [])];
}

export function branchCount(state: GameState): number {
  return 1 + (state.otherBranches?.length ?? 0);
}

export function findBranch(state: GameState, branchId: string): Branch | null {
  if (state.branch.branchId === branchId) return state.branch;
  const others = state.otherBranches ?? [];
  const i = slotOf(others, branchId);
  return i >= 0 ? others[i] : null;
}

/**
 * Where a branch sits in `otherBranches`, or −1. A position map is kept per list (AUM2-CHG-151: speed, many branches);
 * every answer is checked against the list itself, and a wrong or missing one rebuilds the map, so it never misleads.
 */
const slotMaps = new WeakMap<readonly Branch[], Map<string, number>>();
function slotOf(others: readonly Branch[], branchId: string): number {
  let map = slotMaps.get(others);
  const hit = map?.get(branchId);
  if (hit != null && others[hit]?.branchId === branchId) return hit;
  if (others.length < 8) return others.findIndex((b) => b.branchId === branchId);
  map = new Map();
  others.forEach((b, i) => {
    if (!map!.has(b.branchId)) map!.set(b.branchId, i);
  });
  slotMaps.set(others, map);
  return map.get(branchId) ?? -1;
}

/** Branch ids in a fixed order that does not change when the player switches branches (by branch number). */
export function branchIdsInOrder(state: GameState): string[] {
  return allBranches(state)
    .map((b) => b.branchId)
    .sort((a, b) => branchNumber(a) - branchNumber(b) || (a < b ? -1 : a > b ? 1 : 0));
}

/** The number in a branch id ('branch_3' → 3); 0 for an id without one. */
export function branchNumber(branchId: string): number {
  let n = branchNumbers.get(branchId);
  if (n == null) {
    const m = /(\d+)$/.exec(branchId);
    n = m ? Number(m[1]) : 0;
    if (branchNumbers.size > 50_000) branchNumbers.clear();
    branchNumbers.set(branchId, n);
  }
  return n;
}
const branchNumbers = new Map<string, number>();

/** Selling progress of any branch: GameState.today for the branch being looked at, heldToday for the others. */
export function branchToday(state: GameState, branchId: string): DayProgress | null {
  if (state.branch.branchId === branchId) return state.today ?? null;
  return findBranch(state, branchId)?.heldToday ?? null;
}

/** True from the moment the shops open until Daily Closing, whichever branch is being looked at. */
export function dayStarted(state: GameState): boolean {
  return state.today != null || (state.otherBranches ?? []).some((b) => b.heldToday != null);
}

/** True while at least one branch is still selling today. */
export function dayRunning(state: GameState): boolean {
  if (state.today != null && !state.today.shopClosed) return true;
  return (state.otherBranches ?? []).some((b) => b.heldToday != null && !b.heldToday.shopClosed);
}

/**
 * Where the player works (AUM2-CHG-135); a missing or unknown id falls back to branch 1, then the branch shown. Null
 * when the player works at no branch because theirs closed (AUM2-CHG-137).
 */
export function playerBranchIdOf(state: GameState): string | null {
  if (state.playerBranchId === null) return null;
  const id = state.playerBranchId ?? FIRST_BRANCH_ID;
  return findBranch(state, id) ? id : state.branch.branchId;
}

/** Whether the player works at the branch being looked at; always true with one branch. */
export function playerWorksHere(state: GameState): boolean {
  return playerBranchIdOf(state) === state.branch.branchId;
}

/**
 * Brings another branch forward in place (the state must be a copy the caller owns). Its selling progress moves into
 * GameState.today, the branch it replaces keeps its own in heldToday, and the Central Inventory Bag's ingredients and
 * packaging travel with the branch being looked at, since the bag goes wherever the player looks (one shared bag).
 */
export function focusBranch(state: GameState, branchId: string): void {
  if (state.branch.branchId === branchId) return;
  const others = state.otherBranches ?? [];
  const index = slotOf(others, branchId);
  if (index < 0) throw new Error(`Unknown branch: ${branchId}`);
  const current = state.branch;
  const chosen = others[index];
  if (state.today) current.heldToday = state.today;
  else delete current.heldToday;
  state.today = chosen.heldToday ?? null;
  delete chosen.heldToday;
  const bagIngredients = current.ingredientLots.filter((l) => l.location === 'central_bag');
  const bagPackaging = current.packagingLots.filter((l) => l.location === 'central_bag');
  if (bagIngredients.length > 0) {
    current.ingredientLots = current.ingredientLots.filter((l) => l.location !== 'central_bag');
    chosen.ingredientLots = [...chosen.ingredientLots, ...bagIngredients];
  }
  if (bagPackaging.length > 0) {
    current.packagingLots = current.packagingLots.filter((l) => l.location !== 'central_bag');
    chosen.packagingLots = [...chosen.packagingLots, ...bagPackaging];
  }
  others[index] = current;
  slotMaps.get(others)?.set(current.branchId, index);
  slotMaps.get(others)?.delete(chosen.branchId);
  state.branch = chosen;
  state.otherBranches = others;
}

/**
 * Makes another branch the one being looked at. The current branch goes to the place the chosen one held, so the
 * order of the other branches never shuffles. Switching to the branch already shown changes nothing. Branches cannot
 * be switched while the shops are open (AUM2-CHG-135): the selling day shows every branch together.
 */
export function switchBranch(input: GameState, branchId: string): Step<{ switched: boolean }> {
  if (input.branch.branchId === branchId) return { state: input, result: { switched: false } };
  if (!findBranch(input, branchId)) throw new Error(`Unknown branch: ${branchId}`);
  if (dayStarted(input)) throw new Error('day_running');
  const state = cloneState(input);
  focusBranch(state, branchId);
  return { state, result: { switched: true } };
}

/**
 * Runs `fn` once for each branch, brought forward in branch-number order, on a state the caller owns; the branch that
 * was being looked at is brought back at the end. With one branch it simply runs `fn` once.
 */
export function forEachBranch(state: GameState, fn: (branch: Branch) => void): void {
  const home = state.branch.branchId;
  for (const id of branchIdsInOrder(state)) {
    focusBranch(state, id);
    fn(state.branch);
  }
  focusBranch(state, home);
}

/**
 * A read-only look at the career as if another branch were the one being looked at, without copying anything
 * (AUM2-CHG-135). Only for checks that read the branch and never change the state. The Central Inventory Bag's
 * stock stays with the branch really being looked at, so checks that read warehouse stock only are safe.
 */
export function branchView(state: GameState, branchId: string): GameState {
  if (state.branch.branchId === branchId) return state;
  const others = state.otherBranches ?? [];
  const index = others.findIndex((b) => b.branchId === branchId);
  if (index < 0) throw new Error(`Unknown branch: ${branchId}`);
  const rest = others.slice();
  rest[index] = state.branch;
  return { ...state, branch: others[index], otherBranches: rest, today: others[index].heldToday ?? null };
}
