// Bugfix C1 (2026-12-08): keep the save small on a long career. The ledger and the calendar's event history keep the
// last 180 days in full; at each Daily Closing older ledger entries are folded into GameState.ledgerArchive (what the
// game still reads from them) and then dropped, and older ended events leave the calendar history.
import type { GameState, LedgerArchive, LedgerEntry } from '../state';
import { branchNumber, FIRST_BRANCH_ID } from './branches';
import { foldCareerEvents, type CareerEvent } from './debt';

/** Days of ledger entries and ended events kept in full (shortened from 180 to 14 to keep web/cloud saves small). */
export const LEDGER_KEEP_DAYS = 14;

/** Fields read from a `daily_closing` ledger entry after the day ends (state.lastReport holds the full report). */
const DAILY_CLOSING_LEDGER_KEYS = [
  'day',
  'type',
  'opened',
  'openHours',
  'revenueThb',
  'operatingProfitThb',
  'netProfitThb',
  'overdueDays',
] as const;

function compactLedgerEntry(entry: LedgerEntry): LedgerEntry {
  if (entry.type !== 'daily_closing') return entry;
  const slim: LedgerEntry = { day: entry.day, type: entry.type };
  for (const key of DAILY_CLOSING_LEDGER_KEYS) {
    if (key === 'day' || key === 'type') continue;
    if (key in entry && entry[key] !== undefined) slim[key] = entry[key];
  }
  return slim;
}

function emptyArchive(): LedgerArchive {
  return {
    throughDay: 0,
    salesThb: 0,
    netProfitThb: 0,
    careerEvents: [],
    lastOverdueDays: 0,
    firstOpened: false,
    maxBranchNumber: 0,
    areaDeposits: {},
    lastPhoneOrders: {},
    eventsDropped: 0,
  };
}

/** Fold entries (oldest first) into an archive; returns a new archive. */
export function foldIntoArchive(archive: LedgerArchive | undefined, entries: readonly LedgerEntry[]): LedgerArchive {
  const a: LedgerArchive = structuredClone(archive ?? emptyArchive());
  const run = foldCareerEvents(entries, { events: a.careerEvents as CareerEvent[], lastOverdue: a.lastOverdueDays, opened: a.firstOpened });
  a.careerEvents = run.events;
  a.lastOverdueDays = run.lastOverdue;
  a.firstOpened = run.opened;
  for (const e of entries) {
    a.throughDay = Math.max(a.throughDay, e.day);
    if (e.type === 'daily_closing' && e.netProfitThb != null) {
      a.salesThb += Number(e.revenueThb ?? 0);
      a.netProfitThb += Number(e.netProfitThb ?? 0);
    } else if (e.type === 'branch_opened' && typeof e.branchId === 'string') {
      a.maxBranchNumber = Math.max(a.maxBranchNumber, branchNumber(e.branchId));
    } else if (e.type === 'area_deposit') {
      const id = typeof e.branchId === 'string' ? e.branchId : FIRST_BRANCH_ID;
      a.areaDeposits[id] = typeof e.cashOutThb === 'number' ? e.cashOutThb : 0;
    } else if (e.type === 'wholesale_purchase' && Array.isArray(e.lines)) {
      a.lastWholesale = e;
    } else if (e.type === 'phone_order' && typeof e.branchId === 'string') {
      a.lastPhoneOrders[e.branchId] = e;
    }
  }
  return a;
}

/**
 * Drop ledger entries and ended events older than the kept window, folding the ledger part into the archive first,
 * and compact kept `daily_closing` entries so saves stay small on both localStorage and cloud storage.
 * Changes `state` in place (finishDay calls it on its own copy).
 */
export function trimOldHistory(state: GameState, keepDays = LEDGER_KEEP_DAYS): void {
  const cutoff = state.day - keepDays;
  if (state.ledger.length > 0 && state.ledger[0].day <= cutoff) {
    let n = 0;
    while (n < state.ledger.length && state.ledger[n].day <= cutoff) n++;
    state.ledgerArchive = foldIntoArchive(state.ledgerArchive, state.ledger.slice(0, n));
    state.ledger = state.ledger.slice(n);
  }
  if (state.ledger.length > 0) {
    state.ledger = state.ledger.map(compactLedgerEntry);
  }
  const ev = state.events;
  if (ev?.history && ev.history.some((e) => e.endDay <= cutoff)) {
    const kept = ev.history.filter((e) => e.endDay > cutoff);
    const dropped = ev.history.length - kept.length;
    ev.history = kept;
    state.ledgerArchive = { ...(state.ledgerArchive ?? emptyArchive()), eventsDropped: (state.ledgerArchive?.eventsDropped ?? 0) + dropped };
  }
}
