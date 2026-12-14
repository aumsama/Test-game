// IndexedDB primary storage for Career Saves (AUM2-CHG-187).
// Replaces localStorage's ~5 MB cap so careers scaling to 1,000–7,000 branches and future mobile app
// builds persist reliably without hitting browser quota errors. Payloads >= 1 KB are gzip-compressed
// before storing; legacy uncompressed strings and missing-IndexedDB environments are handled cleanly.

import { compressSaveText, decompressSaveText } from './cloudSave';
import { SAVE_STORAGE_KEY } from './save';

export const LOCAL_SAVE_DB_NAME = 'aum2';
export const LOCAL_SAVE_STORE = 'saves';
/** Max UTF-16 length mirrored synchronously to localStorage; larger saves live in IndexedDB only. */
export const LOCAL_STORAGE_MAX_BYTES = 2_000_000;

const MIN_COMPRESS_BYTES = 1_024;
const LOAD_TIMEOUT_MS = 5_000;

export type LocalSaveStatus = 'saved' | 'failed';
export type LocalSaveWriteResult = 'saved' | 'no_storage' | 'failed';

function idbFactory(): IDBFactory | null {
  try {
    return typeof globalThis !== 'undefined' && 'indexedDB' in globalThis && globalThis.indexedDB ? globalThis.indexedDB : null;
  } catch {
    return null;
  }
}

/** True when the runtime exposes IndexedDB (browsers, iOS Safari, Android/iOS WebViews). */
export function hasIndexedDb(factory: IDBFactory | null = idbFactory()): boolean {
  return factory != null;
}

function withTimeout<T>(p: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    p.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      },
    );
  });
}

let cachedFactory: IDBFactory | null = null;
let cachedDbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(factory: IDBFactory | null): Promise<IDBDatabase | null> {
  if (!factory) return Promise.resolve(null);
  if (cachedFactory === factory && cachedDbPromise) return cachedDbPromise;
  cachedFactory = factory;
  const p = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const req = factory.open(LOCAL_SAVE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(LOCAL_SAVE_STORE)) {
          db.createObjectStore(LOCAL_SAVE_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          try {
            db.close();
          } catch {
            /* ignore */
          }
          if (cachedDbPromise === p) cachedDbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        if (cachedDbPromise === p) cachedDbPromise = null;
        resolve(null);
      };
      req.onblocked = () => {
        if (cachedDbPromise === p) cachedDbPromise = null;
        resolve(null);
      };
    } catch {
      if (cachedDbPromise === p) cachedDbPromise = null;
      resolve(null);
    }
  });
  cachedDbPromise = p;
  return p;
}

/** Loads the saved envelope text from IndexedDB, or null when missing / unavailable / timed out. */
export function loadLocalSaveDb(factory: IDBFactory | null = idbFactory()): Promise<string | null> {
  if (!factory) return Promise.resolve(null);
  return withTimeout(
    (async () => {
      const db = await openDb(factory);
      if (!db) return null;
      const stored = await new Promise<unknown>((resolve) => {
        try {
          const tx = db.transaction(LOCAL_SAVE_STORE, 'readonly');
          const req = tx.objectStore(LOCAL_SAVE_STORE).get(SAVE_STORAGE_KEY);
          req.onsuccess = () => resolve(req.result ?? null);
          req.onerror = () => resolve(null);
          tx.onerror = () => resolve(null);
          tx.onabort = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      return typeof stored === 'string' ? decompressSaveText(stored) : null;
    })(),
    LOAD_TIMEOUT_MS,
    null,
  );
}

/** Compresses (when >= 1 KB and smaller) and writes the save envelope to IndexedDB. */
export async function writeLocalSaveDb(text: string, factory: IDBFactory | null = idbFactory()): Promise<LocalSaveWriteResult> {
  if (!factory) return 'no_storage';
  const db = await openDb(factory);
  if (!db) return 'failed';
  let payload = text;
  if (text.length >= MIN_COMPRESS_BYTES) {
    const compressed = await compressSaveText(text);
    if (compressed.length < text.length) payload = compressed;
  }
  return new Promise<LocalSaveWriteResult>((resolve) => {
    try {
      const tx = db.transaction(LOCAL_SAVE_STORE, 'readwrite');
      tx.objectStore(LOCAL_SAVE_STORE).put(payload, SAVE_STORAGE_KEY);
      tx.oncomplete = () => resolve('saved');
      tx.onerror = () => resolve('failed');
      tx.onabort = () => resolve('failed');
    } catch {
      resolve('failed');
    }
  });
}

/** Removes the Career Save entry from IndexedDB (quiet no-op when unavailable). */
export async function clearLocalSaveDb(factory: IDBFactory | null = idbFactory()): Promise<void> {
  if (!factory) return;
  const db = await openDb(factory);
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(LOCAL_SAVE_STORE, 'readwrite');
      tx.objectStore(LOCAL_SAVE_STORE).delete(SAVE_STORAGE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

// One write at a time; bursts collapse to the latest save.
type LocalOp = { kind: 'set'; text: string; complete?: (status: LocalSaveWriteResult) => void } | { kind: 'delete' };
let pending: LocalOp | null = null;
let running = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let listener: ((status: LocalSaveStatus) => void) | null = null;

/** Subscribe to IndexedDB write outcomes so the UI can warn the player if local persistence fails. */
export function setLocalSaveDbListener(fn: ((status: LocalSaveStatus) => void) | null): void {
  listener = fn;
}

async function drain(): Promise<void> {
  if (running) return;
  running = true;
  try {
    while (pending) {
      const op = pending;
      pending = null;
      if (op.kind === 'set') {
        const res = await writeLocalSaveDb(op.text).catch(() => 'failed' as const);
        op.complete?.(res);
        if (res === 'saved') listener?.('saved');
        else if (res === 'failed') listener?.('failed');
      } else {
        await clearLocalSaveDb();
      }
    }
  } finally {
    running = false;
  }
}

function schedule(op: LocalOp, delayMs: number): void {
  if (pending?.kind === 'set') pending.complete?.('failed');
  pending = op;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void drain();
  }, delayMs);
}

/** Queues a debounced IndexedDB write; rapid state changes collapse to the latest save. */
export function queueLocalSaveDb(text: string): void {
  schedule({ kind: 'set', text }, 150);
}

/** Saves through the same queue and waits for the specific write to finish. */
export function saveLocalNow(text: string): Promise<LocalSaveWriteResult> {
  return new Promise((complete) => {
    schedule({ kind: 'set', text, complete }, 0);
    flushLocalSaveDb();
  });
}

/** Flushes any pending IndexedDB write right away (e.g. on visibilitychange / pagehide). */
export function flushLocalSaveDb(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (pending) void drain();
}

/** Cancels any pending write and deletes the IndexedDB save immediately. */
export function clearLocalSaveDbQueued(): void {
  schedule({ kind: 'delete' }, 0);
}
