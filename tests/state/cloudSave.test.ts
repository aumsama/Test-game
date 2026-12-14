import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeSave, encodeSave, newerSave } from '../../src/state';

function fakeHost(userId: string | null) {
  const docs = new Map<string, Record<string, unknown>>();
  const db = {
    doc: (path: string) => ({
      get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
      set: async (d: Record<string, unknown>) => void docs.set(path, d),
      delete: async () => void docs.delete(path),
    }),
  };
  const user = { id: async () => userId };
  return { docs, host: { use: async (name: string) => (name === 'db' ? db : name === 'user' ? user : null) } };
}

async function freshModule() {
  vi.resetModules();
  return import('../../src/state/cloudSave');
}

afterEach(() => {
  vi.useRealTimers();
  delete (globalThis as { window?: unknown }).window;
});

describe('cloud save on the play link', () => {
  it('writes the latest save to the player’s private document and reads it back', async () => {
    vi.useFakeTimers();
    const { docs, host } = fakeHost('u_123');
    (globalThis as { window?: unknown }).window = { claude: host };
    const m = await freshModule();
    m.queueCloudSave('first');
    m.queueCloudSave('second');
    await vi.advanceTimersByTimeAsync(600);
    expect(docs.get('data/users/u_123/career')).toEqual({ text: 'second' });
    vi.useRealTimers();
    expect(await m.loadCloudSave()).toBe('second');
    m.clearCloudSave();
    await new Promise((r) => setTimeout(r, 20));
    expect(docs.has('data/users/u_123/career')).toBe(false);
  });

  it('does nothing outside claude.ai or when signed out', async () => {
    let m = await freshModule();
    expect(await m.loadCloudSave()).toBeNull();
    expect(await m.saveCloudNow('manual')).toBe('no_storage');
    (globalThis as { window?: unknown }).window = { claude: fakeHost(null).host };
    m = await freshModule();
    expect(await m.loadCloudSave()).toBeNull();
  });

  it('confirms the manual cloud save after an older autosave has drained', async () => {
    const { host, docs } = fakeHost('manual');
    (globalThis as { window?: unknown }).window = { claude: host };
    const m = await freshModule();

    m.queueCloudSave('autosave');
    m.flushCloudSave();
    expect(await m.saveCloudNow('manual-save')).toBe('saved');
    expect(docs.get('data/users/manual/career')).toEqual({ text: 'manual-save' });
  });

  it('prefers the newer valid save between browser and cloud copies', () => {
    const older = decodeSave(encodeSave({ screen: 'bank' }, new Date('2026-11-27T10:00:00Z')));
    const newer = decodeSave(encodeSave({ screen: 'sell_price' }, new Date('2026-11-27T11:00:00Z')));
    expect(newerSave(older, newer)).toBe(newer);
    expect(newerSave(newer, older)).toBe(newer);
    expect(newerSave({ status: 'none' }, older)).toBe(older);
    expect(newerSave({ status: 'corrupt' }, { status: 'none' }).status).toBe('corrupt');
  });

  it('notifies listener when cloud write fails or succeeds and flushes immediately on flushCloudSave', async () => {
    let shouldFail = true;
    const docs = new Map<string, Record<string, unknown>>();
    const db = {
      doc: (path: string) => ({
        get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
        set: async (d: Record<string, unknown>) => {
          if (shouldFail) throw new Error('document too large');
          docs.set(path, d);
        },
        delete: async () => void docs.delete(path),
      }),
    };
    const user = { id: async () => 'u_err' };
    (globalThis as { window?: unknown }).window = { claude: { use: async (name: string) => (name === 'db' ? db : name === 'user' ? user : null) } };

    const m = await freshModule();
    const events: string[] = [];
    m.setCloudSaveListener((s) => events.push(s));

    // Failure notifies listener without waiting 500ms when flushed immediately.
    m.queueCloudSave('oversized');
    m.flushCloudSave();
    await new Promise((r) => setTimeout(r, 20));
    expect(events).toEqual(['failed']);
    expect(docs.has('data/users/u_err/career')).toBe(false);

    // Subsequent working save notifies 'saved' and persists.
    shouldFail = false;
    m.queueCloudSave('compact');
    m.flushCloudSave();
    await new Promise((r) => setTimeout(r, 20));
    expect(events).toEqual(['failed', 'saved']);
    expect(docs.get('data/users/u_err/career')).toEqual({ text: 'compact' });
    m.setCloudSaveListener(null);
  });

  it('compresses large saves with gzip+base64 and reads both compressed and legacy plain-text cloud saves', async () => {
    const { docs, host } = fakeHost('u_gz');
    (globalThis as { window?: unknown }).window = { claude: host };
    const m = await freshModule();

    // Realistic repetitive Thai + JSON payload (> 15 KB).
    const big = JSON.stringify({
      shopName: 'ร้านหมูปิ้งสยาม',
      branches: Array.from({ length: 40 }, (_, i) => ({
        branchId: `branch_${i + 1}`,
        shopName: `หมูปิ้งสยาม สาขา ${i + 1}`,
        policy: { staffTarget: 2, autoReplaceEquipment: true, closedMenus: [] },
      })),
    });
    const gz = await m.compressSaveText(big);
    expect(gz.startsWith('gz:')).toBe(true);
    expect(gz.length).toBeLessThan(big.length * 0.25);
    expect(await m.decompressSaveText(gz)).toBe(big);
    expect(await m.decompressSaveText('gz:!!!not-valid-base64!!!')).toBeNull();

    // Cloud write stores compressed gz: payload and loadCloudSave transparently decompresses it.
    m.queueCloudSave(big);
    m.flushCloudSave();
    await new Promise((r) => setTimeout(r, 30));
    const stored = docs.get('data/users/u_gz/career')?.text as string;
    expect(stored.startsWith('gz:')).toBe(true);
    expect(stored.length).toBeLessThan(big.length * 0.25);
    expect(await m.loadCloudSave()).toBe(big);

    // Legacy uncompressed cloud saves still load cleanly.
    docs.set('data/users/u_gz/career', { text: big });
    expect(await m.loadCloudSave()).toBe(big);
  });

  it('splits oversized saves (> CLOUD_CHUNK_SIZE) across double-buffered chunk slots, keeps prior save readable on failure, verifies checksum, and cleans up chunks', async () => {
    let failChunkIndex: number | null = null;
    const docs = new Map<string, Record<string, unknown>>();
    const db = {
      doc: (path: string) => ({
        get: async () => ({ exists: docs.has(path), data: () => docs.get(path) }),
        set: async (d: Record<string, unknown>) => {
          if (failChunkIndex !== null && path.endsWith(`_c${failChunkIndex}`)) {
            throw new Error('simulated chunk write error');
          }
          docs.set(path, d);
        },
        delete: async () => void docs.delete(path),
      }),
    };
    const user = { id: async () => 'u_chunk' };
    (globalThis as { window?: unknown }).window = {
      claude: { use: async (name: string) => (name === 'db' ? db : name === 'user' ? user : null) },
    };

    const m = await freshModule();
    const events: string[] = [];
    m.setCloudSaveListener((s) => events.push(s));

    // Deterministic high-entropy payload (~360 KB) whose compressed base64 exceeds CLOUD_CHUNK_SIZE (200,000 chars) -> >= 2 chunks.
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    let seed = 0x12345678;
    const chars = new Array<string>(360_000);
    for (let i = 0; i < chars.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      chars[i] = alphabet[(seed >>> 16) & 63];
    }
    const huge = chars.join('');

    expect(await m.saveCloudNow(huge)).toBe('saved');

    expect(events).toEqual(['saved']);
    const manifest = docs.get('data/users/u_chunk/career');
    expect(manifest?.format).toBe('chunked');
    const slot0 = manifest?.slot as number;
    expect(slot0).toBe(0);
    const chunkCount = manifest?.chunks as number;
    expect(chunkCount).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < chunkCount; i++) {
      const cd = docs.get(`data/users/u_chunk/career_s${slot0}_c${i}`);
      expect(cd?.index).toBe(i);
      expect(typeof cd?.text).toBe('string');
      expect((cd?.text as string).length).toBeLessThanOrEqual(m.CLOUD_CHUNK_SIZE);
    }
    expect(await m.loadCloudSave()).toBe(huge);

    // An interrupted write (chunk 1 fails in inactive slot 1) must leave slot 0 and the manifest 100% readable!
    const oldGen = manifest?.gen;
    failChunkIndex = 1;
    expect(await m.saveCloudNow(huge + 'extra')).toBe('failed');
    expect(events).toEqual(['saved', 'failed']);
    expect(docs.get('data/users/u_chunk/career')?.gen).toBe(oldGen);
    expect(await m.loadCloudSave()).toBe(huge);

    // A succeeding write commits to slot 1 and deletes old slot 0 chunks.
    failChunkIndex = null;
    expect(await m.saveCloudNow(huge + 'v2')).toBe('saved');
    expect(docs.get('data/users/u_chunk/career')?.slot).toBe(1);
    expect(docs.has('data/users/u_chunk/career_s0_c0')).toBe(false);
    expect(await m.loadCloudSave()).toBe(huge + 'v2');

    // Corrupted chunk checksum returns null instead of broken JSON.
    const savedChunk0 = { ...(docs.get('data/users/u_chunk/career_s1_c0') as Record<string, unknown>) };
    docs.set('data/users/u_chunk/career_s1_c0', { ...savedChunk0, text: 'CORRUPTED' + (savedChunk0.text as string).slice(9) });
    expect(await m.loadCloudSave()).toBeNull();
    docs.set('data/users/u_chunk/career_s1_c0', savedChunk0);
    expect(await m.loadCloudSave()).toBe(huge + 'v2');

    // Shrinking back to a small single-doc save cleans up old chunk docs.
    expect(await m.saveCloudNow('small-again')).toBe('saved');
    expect(docs.get('data/users/u_chunk/career')).toEqual({ text: 'small-again' });
    for (let i = 0; i < chunkCount; i++) {
      expect(docs.has(`data/users/u_chunk/career_s1_c${i}`)).toBe(false);
    }

    // Re-write chunked save, then simulate a fresh page reload before clearCloudSave -> deletes manifest and all chunks.
    expect(await m.saveCloudNow(huge)).toBe('saved');
    expect(docs.has('data/users/u_chunk/career_s0_c0')).toBe(true);

    const m2 = await freshModule();
    m2.clearCloudSave();
    await vi.waitFor(() => expect(docs.size).toBe(0));
    m.setCloudSaveListener(null);
  });
});
