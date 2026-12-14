// Cloud copy of the Career Save for the claude.ai play link (file 04 Save System, First Slice).
// The play page keeps the save in its own per-account database (`data/users/<id>/career`, private to
// the signed-in player); browser storage stays as a backup. Outside claude.ai there is no
// `window.claude`, and every call here quietly does nothing.
// AUM2-CHG-187: saves whose compressed payload exceeds CLOUD_CHUNK_SIZE split safely across double-buffered
// chunk documents (`data/users/<id>/career_s<0|1>_c<i>`) written before switching the manifest doc.

import { saveChecksum } from './save';

export const CLOUD_CHUNK_SIZE = 200_000;
const CHUNK_FORMAT = 'chunked';

interface CloudDoc {
  get(): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>;
  set(data: Record<string, unknown>): Promise<void>;
  delete(): Promise<void>;
}

interface CloudDb {
  doc(path: string): CloudDoc;
}

interface CloudStore {
  db: CloudDb;
  userId: string;
}

interface ClaudeHost {
  use(name: string): Promise<unknown>;
}

let storePromise: Promise<CloudStore | null> | null = null;

function careerPath(userId: string): string {
  return `data/users/${userId}/career`;
}

function chunkPath(userId: string, slot: 0 | 1, index: number): string {
  return `data/users/${userId}/career_s${slot}_c${index}`;
}

function cloudStore(): Promise<CloudStore | null> {
  if (!storePromise) {
    storePromise = (async () => {
      const host = (typeof window !== 'undefined' ? (window as unknown as { claude?: ClaudeHost }).claude : undefined) ?? null;
      if (!host || typeof host.use !== 'function') return null;
      const [db, user] = (await Promise.all([host.use('db'), host.use('user')])) as [
        CloudDb | null,
        { id(): Promise<string | null> } | null,
      ];
      if (!db || !user) return null;
      const userId = await user.id();
      return userId ? { db, userId } : null;
    })().catch(() => null);
  }
  return storePromise;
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

const GZ_PREFIX = 'gz:';

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function readStreamBytes(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    total += value.byteLength;
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged;
}

/** Compress a save string using gzip + base64 when supported (typically 85–97% smaller); falls back to plain text. */
export async function compressSaveText(text: string): Promise<string> {
  if (typeof CompressionStream === 'undefined' || typeof btoa === 'undefined') return text;
  try {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    const writing = writer.write(new TextEncoder().encode(text)).then(() => writer.close());
    const [, compressed] = await Promise.all([writing, readStreamBytes(cs.readable)]);
    return GZ_PREFIX + bytesToBase64(compressed);
  } catch {
    return text;
  }
}

/** Decompress a `gz:` cloud save string; returns legacy plain-text saves untouched and null on corrupt gzip data. */
export async function decompressSaveText(stored: string): Promise<string | null> {
  if (!stored.startsWith(GZ_PREFIX)) return stored;
  if (typeof DecompressionStream === 'undefined' || typeof atob === 'undefined') return null;
  try {
    const ds = new DecompressionStream('gzip');
    const raw = base64ToBytes(stored.slice(GZ_PREFIX.length));
    const writer = ds.writable.getWriter();
    const writing = writer.write(raw as Uint8Array<ArrayBuffer>).then(() => writer.close());
    const [, bytes] = await Promise.all([writing, readStreamBytes(ds.readable)]);
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

interface ChunkMeta {
  slot: 0 | 1;
  chunks: number;
}

function readChunkMeta(data: Record<string, unknown> | undefined): ChunkMeta | null {
  if (
    data?.format === CHUNK_FORMAT &&
    (data.slot === 0 || data.slot === 1) &&
    typeof data.chunks === 'number' &&
    Number.isInteger(data.chunks) &&
    data.chunks > 0
  ) {
    return { slot: data.slot, chunks: data.chunks };
  }
  return null;
}

let activeMeta: ChunkMeta | null | undefined = undefined;
let writeSeq = 0;

/** The saved envelope text, or null when there is none, a chunk is missing/corrupt, or the store times out (15 s). */
export function loadCloudSave(): Promise<string | null> {
  return withTimeout(
    (async () => {
      const store = await cloudStore();
      if (!store) return null;
      const snap = await store.db.doc(careerPath(store.userId)).get();
      if (!snap.exists) {
        activeMeta = null;
        return null;
      }
      const data = snap.data();
      if (typeof data?.text === 'string') {
        activeMeta = null;
        return decompressSaveText(data.text);
      }
      const meta = readChunkMeta(data);
      if (meta && typeof data?.gen === 'string') {
        activeMeta = meta;
        const gen = data.gen;
        const snaps = await Promise.all(
          Array.from({ length: meta.chunks }, (_, i) => store.db.doc(chunkPath(store.userId, meta.slot, i)).get()),
        );
        const parts: string[] = [];
        for (let i = 0; i < meta.chunks; i++) {
          const s = snaps[i];
          const cd = s.exists ? s.data() : undefined;
          if (!cd || cd.gen !== gen || cd.index !== i || typeof cd.text !== 'string') return null;
          parts.push(cd.text);
        }
        const joined = parts.join('');
        if (typeof data.checksum === 'string' && saveChecksum(joined) !== data.checksum) return null;
        return decompressSaveText(joined);
      }
      return null;
    })(),
    15_000,
    null,
  );
}

export type CloudSaveStatus = 'saved' | 'failed';

// One write at a time; bursts collapse to the latest save.
type CloudSaveWriteResult = CloudSaveStatus | 'no_storage';
type Op = { kind: 'set'; text: string; complete?: (status: CloudSaveWriteResult) => void } | { kind: 'delete' };
let pending: Op | null = null;
let running = false;
let timer: ReturnType<typeof setTimeout> | null = null;
let listener: ((status: CloudSaveStatus) => void) | null = null;

/** Subscribe to cloud write outcomes so the UI can warn the player instead of failing silently. */
export function setCloudSaveListener(fn: ((status: CloudSaveStatus) => void) | null): void {
  listener = fn;
}

const MIN_COMPRESS_BYTES = 1_024;

async function deleteSlotChunksQuietly(store: CloudStore, slot: 0 | 1, count: number): Promise<void> {
  if (count <= 0) return;
  await Promise.all(
    Array.from({ length: count }, (_, i) =>
      store.db.doc(chunkPath(store.userId, slot, i)).delete().catch(() => undefined),
    ),
  );
}

async function writePayload(store: CloudStore, payload: string): Promise<void> {
  const prev = activeMeta ?? null;
  const mainDoc = store.db.doc(careerPath(store.userId));
  if (payload.length <= CLOUD_CHUNK_SIZE) {
    await mainDoc.set({ text: payload });
    activeMeta = null;
    if (prev) await deleteSlotChunksQuietly(store, prev.slot, prev.chunks);
    return;
  }
  const chunks = Math.ceil(payload.length / CLOUD_CHUNK_SIZE);
  const nextSlot: 0 | 1 = prev?.slot === 0 ? 1 : 0;
  const gen = `${Date.now().toString(36)}-${++writeSeq}`;
  const checksum = saveChecksum(payload);
  // Write all chunks into the inactive slot first so an interrupted write leaves the previous save 100% readable.
  await Promise.all(
    Array.from({ length: chunks }, (_, i) =>
      store.db.doc(chunkPath(store.userId, nextSlot, i)).set({
        gen,
        index: i,
        text: payload.slice(i * CLOUD_CHUNK_SIZE, (i + 1) * CLOUD_CHUNK_SIZE),
      }),
    ),
  );
  await mainDoc.set({ format: CHUNK_FORMAT, version: 1, slot: nextSlot, gen, chunks, checksum });
  activeMeta = { slot: nextSlot, chunks };
  if (prev) await deleteSlotChunksQuietly(store, prev.slot, prev.chunks);
}

async function deleteAllDocs(store: CloudStore): Promise<void> {
  const mainDoc = store.db.doc(careerPath(store.userId));
  let meta = activeMeta;
  if (meta === undefined) {
    try {
      const snap = await mainDoc.get();
      meta = snap.exists ? readChunkMeta(snap.data()) : null;
    } catch {
      meta = null;
    }
  }
  await mainDoc.delete();
  if (meta) await deleteSlotChunksQuietly(store, meta.slot, meta.chunks);
  activeMeta = null;
}

async function drain(): Promise<void> {
  if (running) return;
  running = true;
  try {
    while (pending) {
      const op = pending;
      pending = null;
      const store = await cloudStore();
      if (!store) {
        if (op.kind === 'set') op.complete?.('no_storage');
        continue;
      }
      try {
        if (op.kind === 'set') {
          let payload = op.text;
          if (op.text.length >= MIN_COMPRESS_BYTES) {
            const compressed = await compressSaveText(op.text);
            if (compressed.length < op.text.length) payload = compressed;
          }
          await writePayload(store, payload);
          op.complete?.('saved');
          listener?.('saved');
        } else {
          await deleteAllDocs(store);
        }
      } catch {
        if (op.kind === 'set') {
          op.complete?.('failed');
          listener?.('failed');
        }
      }
    }
  } finally {
    running = false;
  }
}

function schedule(op: Op, delayMs: number): void {
  if (pending?.kind === 'set') pending.complete?.('failed');
  pending = op;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void drain();
  }, delayMs);
}

export function queueCloudSave(text: string): void {
  schedule({ kind: 'set', text }, 500);
}

/** Saves through the same queue and waits for the specific write to finish. */
export function saveCloudNow(text: string): Promise<CloudSaveWriteResult> {
  return new Promise((complete) => {
    schedule({ kind: 'set', text, complete }, 0);
    flushCloudSave();
  });
}

/** Flush any debounced cloud save right away (for example when the player switches apps or closes the page). */
export function flushCloudSave(): void {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (pending) void drain();
}

export function clearCloudSave(): void {
  schedule({ kind: 'delete' }, 0);
}
