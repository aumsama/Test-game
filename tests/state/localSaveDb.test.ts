import { afterEach, describe, expect, it, vi } from 'vitest';
import { LOCAL_SAVE_STORE, LOCAL_STORAGE_MAX_BYTES, SAVE_STORAGE_KEY } from '../../src/state';

/** Minimal in-memory IDBFactory faithful to browser open/upgrade/transaction/objectStore lifecycle. */
function fakeIndexedDb(options?: { failWrite?: () => boolean; failOpen?: () => boolean }) {
  const stores = new Map<string, Map<string, unknown>>();
  const factory = {
    open: (_name: string, _version?: number) => {
      const req: Record<string, unknown> = {
        result: null,
        error: null,
        onupgradeneeded: null as null | (() => void),
        onsuccess: null as null | (() => void),
        onerror: null as null | (() => void),
        onblocked: null as null | (() => void),
      };
      queueMicrotask(() => {
        if (options?.failOpen?.()) {
          req.error = new Error('idb_open_failed');
          (req.onerror as null | (() => void))?.();
          return;
        }
        const db = {
          objectStoreNames: {
            contains: (name: string) => stores.has(name),
          },
          createObjectStore: (name: string) => {
            if (!stores.has(name)) stores.set(name, new Map());
          },
          close: () => undefined,
          onversionchange: null as null | (() => void),
          transaction: (storeName: string, _mode: 'readonly' | 'readwrite') => {
            const map = stores.get(storeName);
            if (!map) throw new Error(`missing store ${storeName}`);
            const tx: Record<string, unknown> = {
              oncomplete: null as null | (() => void),
              onerror: null as null | (() => void),
              onabort: null as null | (() => void),
              objectStore: () => ({
                get: (key: string) => {
                  const getReq: Record<string, unknown> = {
                    result: undefined,
                    onsuccess: null as null | (() => void),
                    onerror: null as null | (() => void),
                  };
                  queueMicrotask(() => {
                    getReq.result = map.get(key);
                    (getReq.onsuccess as null | (() => void))?.();
                    (tx.oncomplete as null | (() => void))?.();
                  });
                  return getReq;
                },
                put: (val: unknown, key: string) => {
                  queueMicrotask(() => {
                    if (options?.failWrite?.()) {
                      (tx.onerror as null | (() => void))?.();
                      return;
                    }
                    map.set(key, val);
                    (tx.oncomplete as null | (() => void))?.();
                  });
                },
                delete: (key: string) => {
                  queueMicrotask(() => {
                    map.delete(key);
                    (tx.oncomplete as null | (() => void))?.();
                  });
                },
              }),
            };
            return tx;
          },
        };
        req.result = db;
        if (!stores.has(LOCAL_SAVE_STORE)) {
          (req.onupgradeneeded as null | (() => void))?.();
        }
        (req.onsuccess as null | (() => void))?.();
      });
      return req;
    },
  };
  return { stores, factory: factory as unknown as IDBFactory };
}

async function freshModule() {
  vi.resetModules();
  return import('../../src/state/localSaveDb');
}

afterEach(() => {
  vi.useRealTimers();
  delete (globalThis as { indexedDB?: unknown }).indexedDB;
});

describe('IndexedDB primary local save store (AUM2-CHG-187)', () => {
  it('returns no_storage / null quietly when IndexedDB is unavailable', async () => {
    const m = await freshModule();
    expect(m.hasIndexedDb()).toBe(false);
    expect(await m.loadLocalSaveDb()).toBeNull();
    expect(await m.writeLocalSaveDb('hello')).toBe('no_storage');
    expect(await m.saveLocalNow('manual')).toBe('no_storage');
    await expect(m.clearLocalSaveDb()).resolves.toBeUndefined();
  });

  it('confirms the manual save only after its queued IndexedDB write completes', async () => {
    let shouldFail = false;
    const { factory } = fakeIndexedDb({ failWrite: () => shouldFail });
    (globalThis as { indexedDB?: unknown }).indexedDB = factory;
    const m = await freshModule();

    m.queueLocalSaveDb('autosave');
    m.flushLocalSaveDb();
    expect(await m.saveLocalNow('manual-save')).toBe('saved');
    expect(await m.loadLocalSaveDb()).toBe('manual-save');

    shouldFail = true;
    expect(await m.saveLocalNow('failed-save')).toBe('failed');
    expect(await m.loadLocalSaveDb()).toBe('manual-save');
  });

  it('compresses large saves (> 1 KB) and handles multi-megabyte 1,000+ branch saves above LOCAL_STORAGE_MAX_BYTES', async () => {
    const { stores, factory } = fakeIndexedDb();
    (globalThis as { indexedDB?: unknown }).indexedDB = factory;
    const m = await freshModule();
    expect(m.hasIndexedDb()).toBe(true);

    // Build a realistic > 2.3 MB JSON payload (~2,500 branches) that exceeds LOCAL_STORAGE_MAX_BYTES.
    const bigSave = JSON.stringify({
      schemaVersion: 1,
      branches: Array.from({ length: 2_500 }, (_, i) => ({
        branchId: `branch_${i + 1}`,
        provinceId: `p_${(i % 77) + 1}`,
        areaId: `area_${i + 1}`,
        shopName: `หมูปิ้งสยาม สาขา ${i + 1}`,
        cashReserveThb: 50_000,
        policy: { staffTarget: 3, autoReplaceEquipment: true, closedMenus: [], stockTargets: { pork_shoulder: 10, sticky_rice: 8 } },
        recentUnits: Array.from({ length: 30 }, (_, d) => ({ day: d + 1, units: 120 + (i % 40) })),
      })),
    });
    expect(bigSave.length).toBeGreaterThan(LOCAL_STORAGE_MAX_BYTES);

    expect(await m.writeLocalSaveDb(bigSave)).toBe('saved');
    const rawStored = stores.get(LOCAL_SAVE_STORE)?.get(SAVE_STORAGE_KEY) as string;
    expect(rawStored.startsWith('gz:')).toBe(true);
    expect(rawStored.length).toBeLessThan(bigSave.length * 0.15);
    expect(await m.loadLocalSaveDb()).toBe(bigSave);

    // Legacy uncompressed string stored directly in IndexedDB still loads cleanly.
    stores.get(LOCAL_SAVE_STORE)?.set(SAVE_STORAGE_KEY, '{"legacy":true}');
    expect(await m.loadLocalSaveDb()).toBe('{"legacy":true}');
  });

  it('queues bursts to the latest save, flushes immediately, clears, and reports write failures to listener', async () => {
    let shouldFail = false;
    const { stores, factory } = fakeIndexedDb({ failWrite: () => shouldFail });
    (globalThis as { indexedDB?: unknown }).indexedDB = factory;
    const m = await freshModule();

    const events: string[] = [];
    m.setLocalSaveDbListener((s) => events.push(s));

    // Rapid bursts collapse to latest save when flushed.
    m.queueLocalSaveDb('save-1');
    m.queueLocalSaveDb('save-2');
    m.flushLocalSaveDb();
    await new Promise((r) => setTimeout(r, 25));
    expect(events).toEqual(['saved']);
    expect(await m.loadLocalSaveDb()).toBe('save-2');

    // Write failure notifies listener without throwing and preserves prior saved entry.
    shouldFail = true;
    m.queueLocalSaveDb('save-3');
    m.flushLocalSaveDb();
    await new Promise((r) => setTimeout(r, 25));
    expect(events).toEqual(['saved', 'failed']);
    expect(await m.loadLocalSaveDb()).toBe('save-2');

    // Queued delete removes the stored save.
    shouldFail = false;
    m.clearLocalSaveDbQueued();
    await new Promise((r) => setTimeout(r, 25));
    expect(stores.get(LOCAL_SAVE_STORE)?.has(SAVE_STORAGE_KEY)).toBe(false);
    expect(await m.loadLocalSaveDb()).toBeNull();
    m.setLocalSaveDbListener(null);
  });
});
