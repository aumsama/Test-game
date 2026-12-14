// State types & account-level Hall of Fame persistence for Stage 3B SET uplift and Exit Victory (AUM2-CHG-210).

export type ListingBoard = 'mai' | 'set';
export type ExitListingTier = 'private' | 'mai' | 'set';
export type ExitRankId = 'founder' | 'chain_builder' | 'regional_tycoon' | 'national_mogul' | 'legend';

/** Completed 100% company exit record stored cleanly with codes (no Thai strings in save). */
export interface ExitVictoryRecord {
  day: number;
  listingTier: ExitListingTier;
  companyName: string;
  ticker?: string;
  valuationThb: number;
  exitMultiple: number;
  negPoints: number;
  negBonusPct: number;
  grossSalePriceThb: number;
  debtSettledThb: number;
  netProceedsThb: number;
  founderSharePct: number;
  founderPayoutThb: number;
  ownedBranches: number;
  managedBranches: number;
  subBrandCount: number;
  rankId: ExitRankId;
}

export interface HallOfFameEntry extends ExitVictoryRecord {
  recordedAt: string;
}

export const HALL_OF_FAME_STORAGE_KEY = 'aum2.hall_of_fame';
const HALL_OF_FAME_MAX_ENTRIES = 20;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/** Read saved Hall of Fame exit victories (newest/highest payout preserved, capped at 20). */
export function readHallOfFame(storage: StorageLike | null = defaultStorage()): HallOfFameEntry[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(HALL_OF_FAME_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HallOfFameEntry[]) : [];
  } catch {
    return [];
  }
}

/** Append a completed Exit Victory record into the account-level Hall of Fame. */
export function recordHallOfFame(
  record: ExitVictoryRecord,
  storage: StorageLike | null = defaultStorage(),
  now: Date = new Date(),
): HallOfFameEntry[] {
  const existing = readHallOfFame(storage);
  const entry: HallOfFameEntry = { ...record, recordedAt: now.toISOString() };
  const next = [entry, ...existing]
    .sort((a, b) => b.founderPayoutThb - a.founderPayoutThb || b.day - a.day)
    .slice(0, HALL_OF_FAME_MAX_ENTRIES);
  if (storage) {
    try {
      storage.setItem(HALL_OF_FAME_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors on Hall of Fame cache.
    }
  }
  return next;
}
