// Phase 3 (Aum 2026-12-14, AUM2-CHG-250): shop cards before the company, queue of 2, 5 effects, follow-up cards.
import { describe, expect, it } from 'vitest';
import { INCIDENT_DATA, INCIDENT_DEFS, INCIDENT_OUTCOMES } from '../../src/config';
import {
  eventChannelMods,
  eventCookSpeedPct,
  eventPricePct,
  factorValue,
  incidentPreview,
  pendingIncidentsOf,
  resolveIncident,
  stepIncidentsDay,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState, type PendingIncident } from '../../src/state';
import type { IncidentFactorId } from '../../src/config';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const DAY = dayOfDate(0, 6, 1);
const shop = (seed = 7): GameState => ({ ...createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 }), day: DAY, cashThb: 200_000 });
const card = (incidentId: string, day = DAY): PendingIncident => ({ incidentId, scope: { kind: 'company' }, appearedDay: day, branchId: 'branch_1' });
const withCard = (s: GameState, ...cards: PendingIncident[]): GameState => ({
  ...s,
  preIncidents: { pending: cards[0] ?? null, queue: cards.slice(1), effects: [], hedges: [], chains: [] },
});
const staffed = (s: GameState): GameState => {
  const emp = (id: string, skill: number) => ({ employeeId: id, name: id, gender: 'female', portraitId: 'x', skills: { cook: skill }, morale: 60, hiredDay: 0 });
  return { ...s, branch: { ...s.branch, employees: [emp('a', 1), emp('b', 3)] as never } };
};

describe('shop cards before the company', () => {
  it('has the phase 3 settings and 15 cards, 12 of them rolled', () => {
    expect(INCIDENT_DATA.frequency.preCompany).toMatchObject({ minDay: 8, dailyChancePct: 25, minGapDays: 3, sameIncidentGapDays: 35, maxActiveEffects: 5, maxPending: 2, autoPickAfterDays: 3 });
    const shopDefs = INCIDENT_DEFS.filter((d) => d.target === 'shop' || d.target === 'shop_with_staff');
    expect(shopDefs).toHaveLength(14);
    expect(shopDefs.filter((d) => !d.followUpOnly)).toHaveLength(12);
    for (const d of shopDefs) for (const o of d.options) expect(Object.keys(o.outcomes).sort()).toEqual([...INCIDENT_OUTCOMES].sort());
  });

  it('nothing rolls before day 8, then a card appears on about a quarter of the days', () => {
    let early = shop();
    early = { ...early, day: 7 };
    expect(stepIncidentsDay(early)).toBeNull();
    let appeared = 0;
    for (let seed = 1; seed <= 400; seed++) {
      const s = { ...shop(seed), day: DAY + (seed % 60) };
      if (stepIncidentsDay(s)?.appearedId) appeared++;
    }
    expect(appeared).toBeGreaterThan(60);
    expect(appeared).toBeLessThan(140);
  });

  it('all 11 new factors stay between 0 and 1 and a card shows a tendency', () => {
    const ids: IncidentFactorId[] = ['cook', 'speed', 'service', 'mgmt', 'mkt', 'acct_skill', 'rd_skill', 'lead', 'shop_morale', 'clean_stock', 'stock_ready'];
    const s = staffed({ ...shop(), traits: { FOOD: 5, OPS: 20, PROC: 0, SER: 3, END: 10, MKT: 1, ADM: 2, LEAD: 7, NEG: 4 } });
    for (const id of ids) {
      const v = factorValue(s, id, { kind: 'company' }, undefined, 'branch_1');
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(factorValue(s, 'cook', { kind: 'company' })).toBe(0.5);
    expect(factorValue(s, 'mgmt', { kind: 'company' })).toBe(1);
    expect(factorValue(s, 'shop_morale', { kind: 'company' })).toBeCloseTo(0.6);
    const view = incidentPreview(withCard(s, card('influencer_free_meal')), card('influencer_free_meal'));
    expect(view).toHaveLength(3);
  });

  it('two cards wait together, and a card nobody answers gets its middle option after 3 days', () => {
    const s = withCard(shop(), card('influencer_free_meal'), card('health_inspection'));
    expect(pendingIncidentsOf(s)).toHaveLength(2);
    const later = { ...s, day: DAY + 3 };
    const sum = stepIncidentsDay(later);
    expect(sum?.autoResolved).toBeDefined();
    expect(later.preIncidents!.lastResult?.auto).toBe(true);
    const ids = pendingIncidentsOf(later).map((c) => c.incidentId);
    expect(ids).not.toContain('influencer_free_meal');
    expect(ids).not.toContain('health_inspection');
  });

  it('answering a named card leaves the other waiting and its effect reaches the customers', () => {
    const s = withCard(shop(), card('influencer_free_meal'), card('health_inspection'));
    let found = false;
    for (let seed = 1; seed <= 60 && !found; seed++) {
      const t = { ...s, gameSeed: seed };
      const { state, result } = resolveIncident(t, 'accept_full', 'influencer_free_meal');
      expect(pendingIncidentsOf(state).map((c) => c.incidentId)).toEqual(['health_inspection']);
      expect(state.cashThb).toBeLessThanOrEqual(t.cashThb - 1500 + 1000);
      if (result.outcome === 'great') {
        found = true;
        const mods = eventChannelMods(state)!;
        expect(mods.storePct).toBe(135);
        expect(mods.deliveryPct).toBe(130);
        expect(eventChannelMods({ ...state, day: DAY + 10 })).toBeUndefined();
      }
    }
    expect(found).toBe(true);
  });

  it('at most 5 effects run together and the one with the fewest days left leaves first', () => {
    let s = withCard(shop(), card('influencer_free_meal'));
    s.preIncidents!.effects = [3, 9, 8, 7, 6].map((d, i) => ({ kind: 'dine_pct' as const, value: 5 + i, untilDay: DAY + d, scope: { kind: 'company' as const }, source: 'x' }));
    for (let seed = 1; seed <= 40; seed++) {
      const out = resolveIncident({ ...s, gameSeed: seed }, 'accept_full').state;
      expect(out.preIncidents!.effects.length).toBeLessThanOrEqual(5);
    }
  });

  it('the equipment card can start a follow-up card that arrives on its day and waits for an answer', () => {
    const s = withCard(shop());
    s.preIncidents!.chains = [{ chainId: 'breakdown_peak_chain', dueDay: DAY, scope: { kind: 'company' }, branchId: 'branch_1' }];
    const sum = stepIncidentsDay(s);
    expect(sum?.appearedId).toBe('breakdown_peak_chain');
    expect(pendingIncidentsOf(s).map((c) => c.incidentId)).toContain('breakdown_peak_chain');
    const view = incidentPreview(s, pendingIncidentsOf(s)[0]);
    expect(view.map((v) => v.costThb)).toEqual([4000, 1500]);
  });

  it('the signature chain gives +20% walk-in customers for 7 days by itself', () => {
    const s = withCard(shop());
    s.preIncidents!.chains = [{ chainId: 'signature_hit_chain', dueDay: DAY, scope: { kind: 'company' }, branchId: 'branch_1' }];
    const sum = stepIncidentsDay(s);
    expect(sum?.chainDueId).toBe('signature_hit_chain');
    expect(eventChannelMods({ ...s, day: DAY + 1 })!.storePct).toBe(120);
    expect(eventChannelMods({ ...s, day: DAY + 7 })!.storePct).toBe(120);
    expect(eventChannelMods({ ...s, day: DAY + 8 })).toBeUndefined();
  });

  it('cost and cooking speed effects reach the wholesale price and the kitchen', () => {
    const s = withCard(shop());
    s.preIncidents!.effects = [
      { kind: 'cost_pct', value: -15, untilDay: DAY + 6, scope: { kind: 'company' }, source: 'bulk_discount_offer' },
      { kind: 'cook_pct', value: -10, untilDay: DAY + 2, scope: { kind: 'company' }, source: 'equipment_warning_sign' },
    ];
    expect(eventPricePct(s, DAY, 'pork_belly')).toBe(-15);
    expect(eventCookSpeedPct(s)).toBe(-10);
  });

  it('a staff card needs a branch with staff, and the best employee is the one who resigns', () => {
    let rolled = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const out = stepIncidentsDay({ ...shop(seed), day: DAY + (seed % 50) });
      if (out?.appearedId) rolled.add(out.appearedId);
    }
    expect(rolled.has('staff_poaching_attempt')).toBe(false);
    const base = staffed(shop());
    let left = false;
    for (let seed = 1; seed <= 80 && !left; seed++) {
      const { state } = resolveIncident({ ...withCard(base, card('staff_poaching_attempt')), gameSeed: seed }, 'let_decide');
      if (state.branch.employees!.length === 1) {
        left = true;
        expect(state.branch.employees![0].employeeId).toBe('a');
      }
    }
    expect(left).toBe(true);
  });
});
