import { SCHEMA_VERSION } from './gameState';

// Career Save envelope (file 04 Save System): schemaVersion, gameVersion, checksum, savedAt, state.
export const SAVE_STORAGE_KEY = 'aum2.career';
export const GAME_VERSION = '0.1.0';

export interface SaveEnvelope<T> {
  schemaVersion: number;
  gameVersion: string;
  savedAt: string;
  checksum: string;
  state: T;
}

export type LoadResult<T> =
  | { status: 'none' }
  | { status: 'ok'; envelope: SaveEnvelope<T> }
  | { status: 'corrupt' };

/** FNV-1a 32-bit over the serialized state; detects damaged or hand-edited saves. */
export function saveChecksum(serializedState: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < serializedState.length; i++) {
    h ^= serializedState.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function encodeSave<T>(state: T, savedAt: Date): string {
  const body = JSON.stringify(state);
  const envelope: SaveEnvelope<T> = {
    schemaVersion: SCHEMA_VERSION,
    gameVersion: GAME_VERSION,
    savedAt: savedAt.toISOString(),
    checksum: saveChecksum(body),
    state,
  };
  return JSON.stringify(envelope);
}

/** Rejects bad JSON, a wrong schema version or a checksum mismatch (no migration exists before release). */
export function decodeSave<T>(text: string | null): LoadResult<T> {
  if (text == null || text === '') return { status: 'none' };
  try {
    const env = JSON.parse(text) as SaveEnvelope<T>;
    if (!env || typeof env !== 'object' || env.schemaVersion !== SCHEMA_VERSION || env.state == null) {
      return { status: 'corrupt' };
    }
    if (saveChecksum(JSON.stringify(env.state)) !== env.checksum) return { status: 'corrupt' };
    return { status: 'ok', envelope: env };
  } catch {
    return { status: 'corrupt' };
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function storage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readSave<T>(store: StorageLike | null = storage()): LoadResult<T> {
  try {
    return decodeSave<T>(store ? store.getItem(SAVE_STORAGE_KEY) : null);
  } catch {
    return { status: 'none' };
  }
}

/** Never overwrites a valid save with a failed write; returns false when storage is unavailable. */
export function writeSave<T>(state: T, store: StorageLike | null = storage(), now = new Date()): boolean {
  try {
    if (!store) return false;
    store.setItem(SAVE_STORAGE_KEY, encodeSave(state, now));
    return true;
  } catch {
    return false;
  }
}

/** Writes an already encoded envelope to browser storage; false when storage is unavailable. */
export function writeSaveText(text: string, store: StorageLike | null = storage()): boolean {
  return writeSaveTextResult(text, store) === 'saved';
}

/**
 * The same write, telling apart a browser with no storage (nothing to warn about) from a write that failed, such as a
 * full storage quota (bugfix C1: the player is told). A failed write leaves the earlier save as it was.
 */
export function writeSaveTextResult(text: string, store: StorageLike | null = storage()): 'saved' | 'no_storage' | 'failed' {
  if (!store) return 'no_storage';
  try {
    store.setItem(SAVE_STORAGE_KEY, text);
    return 'saved';
  } catch {
    return 'failed';
  }
}

/** Picks the newer of two loaded saves; a valid save always beats none or a damaged one. */
export function newerSave<T>(a: LoadResult<T>, b: LoadResult<T>): LoadResult<T> {
  if (a.status === 'ok' && b.status === 'ok') return b.envelope.savedAt > a.envelope.savedAt ? b : a;
  if (a.status === 'ok') return a;
  if (b.status === 'ok') return b;
  return a.status === 'corrupt' ? a : b;
}

export function clearSave(store: StorageLike | null = storage()): void {
  try {
    store?.removeItem(SAVE_STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}
