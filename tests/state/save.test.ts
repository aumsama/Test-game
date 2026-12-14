import { describe, expect, it } from 'vitest';
import { careerEvents, careerTotals, finishDay, generateRivalChains, lastWholesaleCart } from '../../src/engine';
import { LEDGER_KEEP_DAYS, trimOldHistory } from '../../src/engine/archive';
import { branchDepositThb } from '../../src/engine/branchMove';
import { nextBranchId } from '../../src/engine/newBranch';
import { lastPhoneOrder } from '../../src/engine/phoneOrder';
import { clearSave, createNewGameState, decodeSave, encodeSave, readSave, SAVE_STORAGE_KEY, writeSave, writeSaveText, writeSaveTextResult, type LedgerEntry } from '../../src/state';

function memoryStore() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    raw: m,
  };
}

describe('career save', () => {
  const session = { screen: 'shop_overview', game: createNewGameState(42, { shopName: 'ร้านอาม' }) };

  it('round-trips the full game state', () => {
    const store = memoryStore();
    expect(writeSave(session, store, new Date('2026-11-27T00:00:00Z'))).toBe(true);
    const loaded = readSave<typeof session>(store);
    expect(loaded.status).toBe('ok');
    if (loaded.status === 'ok') {
      expect(loaded.envelope.state).toEqual(session);
      expect(loaded.envelope.schemaVersion).toBe(1);
      expect(loaded.envelope.savedAt).toBe('2026-11-27T00:00:00.000Z');
    }
  });

  it('reports no save when nothing is stored', () => {
    expect(readSave(memoryStore()).status).toBe('none');
  });

  it('rejects a save whose state was changed after saving', () => {
    const env = JSON.parse(encodeSave(session, new Date()));
    env.state.game.cashThb += 1_000_000;
    expect(decodeSave(JSON.stringify(env)).status).toBe('corrupt');
  });

  it('rejects broken JSON and other schema versions', () => {
    expect(decodeSave('{not json').status).toBe('corrupt');
    const env = JSON.parse(encodeSave(session, new Date()));
    env.schemaVersion = 2;
    expect(decodeSave(JSON.stringify(env)).status).toBe('corrupt');
  });

  it('clears the save and survives a storage that throws', () => {
    const store = memoryStore();
    writeSave(session, store);
    clearSave(store);
    expect(store.raw.has(SAVE_STORAGE_KEY)).toBe(false);
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); }, removeItem: () => {} };
    expect(readSave(broken).status).toBe('none');
    expect(writeSave(session, broken)).toBe(false);
  });
});

describe('a long career keeps the save small (bugfix C1)', () => {
  function longCareer(days: number): { state: ReturnType<typeof createNewGameState>; all: LedgerEntry[]; history: number } {
    let s = createNewGameState(9, { marketArea: { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education', dailyTraffic: 20_000, rentPerDay: 0, competitorCount: 4 } });
    s = { ...s, cashThb: 10_000_000 };
    // Entries the game reads back later, all in the first days.
    s.ledger.push(
      { day: 1, type: 'branch_opened', branchId: 'branch_7' },
      { day: 1, type: 'area_deposit', branchId: 'branch_5', cashOutThb: 1234 },
      { day: 1, type: 'wholesale_purchase', lines: [{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }] },
      { day: 1, type: 'phone_order', branchId: 'branch_1', lines: [] },
      { day: 2, type: 'bank_credit', cashInThb: 5000 },
      { day: 3, type: 'equipment_sale', equipmentId: 'grill_iron' },
    );
    s.events = { list: [], lastEnded: {}, history: [{ id: 'food_festival', announcedDay: 1, startDay: 1, endDay: 2, storyIndex: 0 }] };
    // Each closing day's entries, picked up as that day closes (the starting entries included).
    const all: LedgerEntry[] = [];
    for (let d = 0; d < days; d++) {
      const next = finishDay({ ...s, dayStartCashThb: s.cashThb }).state;
      // Everything this closing posted carries the closing day.
      all.push(...next.ledger.filter((e) => e.day === s.day));
      s = next;
    }
    return { state: s, all, history: 1 };
  }

  it('after 220 closings the ledger and event history hold only the last 180 days and every total is the same', () => {
    const { state, all } = longCareer(220);
    expect(state.ledger[0].day).toBeGreaterThan(state.day - LEDGER_KEEP_DAYS);
    expect((state.events?.history ?? []).every((e) => e.endDay > state.day - LEDGER_KEEP_DAYS)).toBe(true);
    expect((state.events?.history ?? []).some((e) => e.startDay === 1)).toBe(false);
    expect(state.ledgerArchive).toBeDefined();
    const full = { ...state, ledger: all, ledgerArchive: undefined };
    expect(all.length).toBeGreaterThan(state.ledger.length);
    expect(careerTotals(state)).toEqual(careerTotals(full));
    expect(careerEvents(state)).toEqual(careerEvents(full));
    expect(nextBranchId(state)).toBe('branch_8');
    expect(branchDepositThb(state, 'branch_5')).toBe(1234);
    expect(lastWholesaleCart(state)).toEqual([{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }]);
    expect(lastPhoneOrder(state)).toMatchObject({ type: 'phone_order', branchId: 'branch_1', day: 1 });
  });

  it('trimming is a no-op while everything is recent, and folding twice adds up', () => {
    const s = createNewGameState(9);
    s.day = 20;
    s.ledger = [{ day: 15, type: 'daily_closing', revenueThb: 10, netProfitThb: 3 }];
    trimOldHistory(s);
    expect(s.ledger).toHaveLength(1);
    expect(s.ledgerArchive).toBeUndefined();
    s.day = 50;
    s.ledger.push({ day: 45, type: 'daily_closing', revenueThb: 5, netProfitThb: -1 });
    trimOldHistory(s);
    expect(s.ledger.map((e) => e.day)).toEqual([45]);
    expect(careerTotals(s)).toEqual({ salesThb: 15, netProfitThb: 2 });
    s.day = 100;
    trimOldHistory(s);
    expect(s.ledger).toEqual([]);
    expect(careerTotals(s)).toEqual({ salesThb: 15, netProfitThb: 2 });
  });

  it('compacts daily_closing ledger entries (stripping heavy duplicated report arrays) while keeping lastReport intact', () => {
    expect(LEDGER_KEEP_DAYS).toBe(14);
    const { state } = longCareer(120);
    const closingEntries = state.ledger.filter((e) => e.type === 'daily_closing');
    expect(closingEntries.length).toBeLessThanOrEqual(LEDGER_KEEP_DAYS);
    for (const e of closingEntries) {
      expect(e.cogsItems).toBeUndefined();
      expect(e.staff).toBeUndefined();
      expect(e.deliveryProducts).toBeUndefined();
      expect(typeof e.revenueThb).toBe('number');
      expect(typeof e.netProfitThb).toBe('number');
    }
    expect(state.lastReport).not.toBeNull();
    // Full encoded save after 120 days stays compact (< 40 KB UTF-8).
    const encoded = encodeSave({ screen: 'shop_overview', game: state }, new Date());
    expect(new TextEncoder().encode(encoded).length).toBeLessThan(40_000);
  });

  it('a save from before has no archive and still reads the same', () => {
    const s = createNewGameState(9);
    s.ledger = [{ day: 1, type: 'daily_closing', revenueThb: 10, netProfitThb: 3, opened: true }];
    expect(careerTotals(s)).toEqual({ salesThb: 10, netProfitThb: 3 });
    expect(careerEvents(s).map((e) => e.kind)).toEqual(['first_open']);
  });

  it('a full storage leaves the old save in place and is reported as failed, not as missing storage', () => {
    const store = memoryStore();
    writeSaveText('old', store);
    const full = { ...store, setItem: () => { throw new DOMException('quota', 'QuotaExceededError'); } };
    expect(writeSaveTextResult('new', full)).toBe('failed');
    expect(store.raw.get(SAVE_STORAGE_KEY)).toBe('old');
    expect(writeSaveTextResult('new', null)).toBe('no_storage');
    expect(writeSaveTextResult('new', store)).toBe('saved');
  });

  it('materialized national rival chains and 77-province Managed Units stay compact in encoded saves (AUM2-CHG-209)', () => {
    const s = createNewGameState(101);
    s.rivals = generateRivalChains(101);
    const encoded = encodeSave({ screen: 'head_office', game: s }, new Date());
    // 25–35 national rival chains across 77 provinces stay well under 40 KB UTF-8.
    expect(new TextEncoder().encode(encoded).length).toBeLessThan(40_000);
  });
});
