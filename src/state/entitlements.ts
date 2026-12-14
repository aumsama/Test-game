// Account-level DLC entitlements (AUM2-CHG-194, Aum 2026-12-09).
// Stored separately from per-career GameState saves so paid packs apply permanently across all careers and new games,
// never bloat 1,000–7,000 branch saves, and plug cleanly into Play Store / App Store billing adapters later.

export const ENTITLEMENTS_STORAGE_KEY = 'aum2.entitlements';
export const ENTITLEMENTS_SCHEMA_VERSION = 1;

export interface EntitlementState {
  readonly schemaVersion: 1;
  readonly ownedDlcIds: readonly string[];
  readonly updatedAt: string | null;
}

/** Minimal storage contract (matches window.localStorage and easy in-memory test doubles). */
export interface EntitlementStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Storefront adapter interface for Google Play Billing / Apple StoreKit when packaged as a mobile app.
 * Calling `restorePurchases()` queries the platform store and returns all permanently owned dlcIds.
 */
export interface EntitlementProvider {
  getOwnedDlcIds(): Promise<readonly string[]>;
  restorePurchases(): Promise<readonly string[]>;
}

function defaultStorage(): EntitlementStorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function normalizeIds(ids: Iterable<string>): string[] {
  const unique = new Set<string>();
  for (const id of ids) {
    const trimmed = typeof id === 'string' ? id.trim() : '';
    if (trimmed) unique.add(trimmed);
  }
  return [...unique].sort();
}

export function emptyEntitlements(): EntitlementState {
  return { schemaVersion: ENTITLEMENTS_SCHEMA_VERSION, ownedDlcIds: [], updatedAt: null };
}

export function createEntitlements(ownedDlcIds: Iterable<string>, now: Date | null = null): EntitlementState {
  return {
    schemaVersion: ENTITLEMENTS_SCHEMA_VERSION,
    ownedDlcIds: normalizeIds(ownedDlcIds),
    updatedAt: now ? now.toISOString() : null,
  };
}

/** Read account-level owned DLC IDs from local storage (safe fallback to empty if missing or corrupt). */
export function readEntitlements(storage: EntitlementStorageLike | null = defaultStorage()): EntitlementState {
  if (!storage) return emptyEntitlements();
  try {
    const raw = storage.getItem(ENTITLEMENTS_STORAGE_KEY);
    if (!raw) return emptyEntitlements();
    const parsed = JSON.parse(raw) as Partial<EntitlementState> | null;
    if (!parsed || !Array.isArray(parsed.ownedDlcIds)) return emptyEntitlements();
    return {
      schemaVersion: ENTITLEMENTS_SCHEMA_VERSION,
      ownedDlcIds: normalizeIds(parsed.ownedDlcIds),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return emptyEntitlements();
  }
}

/** Persist account-level owned DLC IDs; returns false if storage cannot be written. */
export function writeEntitlements(
  state: EntitlementState,
  storage: EntitlementStorageLike | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    const clean: EntitlementState = {
      schemaVersion: ENTITLEMENTS_SCHEMA_VERSION,
      ownedDlcIds: normalizeIds(state.ownedDlcIds),
      updatedAt: state.updatedAt,
    };
    storage.setItem(ENTITLEMENTS_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

/** Grant one DLC pack on an account entitlement snapshot (pure). */
export function grantDlc(state: EntitlementState, dlcId: string, now: Date = new Date()): EntitlementState {
  return createEntitlements([...state.ownedDlcIds, dlcId], now);
}

/** Revoke one DLC pack on an account entitlement snapshot (pure; useful for testing). */
export function revokeDlc(state: EntitlementState, dlcId: string, now: Date = new Date()): EntitlementState {
  return createEntitlements(
    state.ownedDlcIds.filter((id) => id !== dlcId),
    now,
  );
}

/** Union two entitlement snapshots (e.g. local cache + restored storefront receipts). */
export function mergeEntitlements(
  local: EntitlementState,
  remoteDlcIds: Iterable<string>,
  now: Date = new Date(),
): EntitlementState {
  return createEntitlements([...local.ownedDlcIds, ...remoteDlcIds], now);
}

/** Restore purchases through a storefront provider, merge with existing entitlements, and persist locally. */
export async function restoreEntitlements(
  provider: EntitlementProvider,
  storage: EntitlementStorageLike | null = defaultStorage(),
  now: Date = new Date(),
): Promise<EntitlementState> {
  const restoredIds = await provider.restorePurchases();
  const merged = mergeEntitlements(readEntitlements(storage), restoredIds, now);
  writeEntitlements(merged, storage);
  return merged;
}
