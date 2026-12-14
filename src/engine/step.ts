import type { GameState } from '../state';

/** Every engine action returns a new state and leaves its input untouched (file 04 Engine layer). */
export interface Step<T> {
  state: GameState;
  result: T;
}

export function cloneState(state: GameState): GameState {
  return structuredClone(state);
}

/** Deterministic IDs: the counter lives in GameState, so Load + replay gives the same IDs. */
export function takeId(state: GameState, prefix: string): string {
  const id = `${prefix}_${state.nextId}`;
  state.nextId += 1;
  return id;
}

export function postLedger(state: GameState, entry: { type: string; [field: string]: unknown }): void {
  state.ledger.push({ day: state.day, ...entry });
}

export function assertCashNonNegative(state: GameState): void {
  if (state.cashThb < 0) {
    throw new Error(`Cash invariant violated: ${state.cashThb}`);
  }
}
