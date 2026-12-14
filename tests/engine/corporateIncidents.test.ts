// Phase 4 (Aum 2026-12-14, AUM2-CHG-251): company cards, gates, new factors, follow-up cards and the 50-entry history.
import { describe, expect, it } from 'vitest';
import { INCIDENT_DATA, INCIDENT_DEFS } from '../../src/config';
import { factorValue, foundCompany, incidentPreview, pendingIncidentsOf, resolveIncident, stepIncidentsDay } from '../../src/engine';
import { createBranch, createNewGameState, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10/commercial/0001', marketCategoryId: 'commercial' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 3 };

function world(branches = 1): GameState {
  const base = createNewGameState(41, { shopName: 'ทดสอบ', businessTypeId: 'isan_food', marketArea: AREA, player: { name: 'ท', gender: 'female', portraitId: 'Female-01-01' } } as Parameters<typeof createNewGameState>[1]);
  base.otherBranches = Array.from({ length: 4 }, (_, i) => createBranch(`branch_${i + 2}`, { provinceId: 'TH-10', businessTypeId: 'isan_food', shopName: `ร้าน ${i + 2}`, marketArea: { ...AREA, marketAreaId: `TH-10/commercial/000${i + 2}` } } as Parameters<typeof createBranch>[1]));
  base.progress = { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: 5 } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const s = foundCompany(base, { name: 'บริษัท', capitalThb: 10_000_000, seats: 20 }).state;
  s.cashThb = 100_000_000;
  // A company needs 5 branches to be founded; the test then keeps as many as it wants.
  s.otherBranches = s.otherBranches!.slice(0, branches - 1);
  return s;
}

const rolled = (s: GameState, days = 600): Set<string> => {
  const seen = new Set<string>();
  for (let d = 1; d <= days; d++) {
    const t = structuredClone(s);
    t.day = d;
    t.company!.incidents = undefined;
    stepIncidentsDay(t);
    for (const p of pendingIncidentsOf(t)) seen.add(p.incidentId);
  }
  return seen;
};

describe('company cards', () => {
  it('rolls 30% a day with a 3-day gap, a 45-day repeat wait, 5 effects and 2 waiting cards', () => {
    expect(INCIDENT_DATA.frequency).toMatchObject({ dailyChancePct: 30, minGapDays: 3, sameIncidentGapDays: 45, maxActiveEffects: 5, maxPending: 2 });
    const company = INCIDENT_DEFS.filter((d) => d.target !== 'shop' && d.target !== 'shop_with_staff');
    expect(company.filter((d) => !d.followUpOnly)).toHaveLength(21);
    expect(company.filter((d) => d.followUpOnly).map((d) => d.id).sort()).toEqual(['stock_selloff_chain', 'tax_backpay_chain']);
  });

  it('every gate holds: no listing, acquired branch, overseas market or 3 branches means no such card', () => {
    const seen = rolled(world(1));
    for (const id of ['analyst_earnings_pressure', 'short_seller_rumor', 'institutional_esg_mandate', 'acquired_branch_culture_clash', 'central_kitchen_bottleneck', 'overseas_labor_regulation', 'overseas_local_taste_mismatch', 'overseas_franchise_inquiry', 'cofounder_expansion_dispute']) {
      expect(seen.has(id)).toBe(false);
    }
    expect(seen.has('hq_tax_audit_notice')).toBe(true);
    const many = world(3);
    many.company!.stockMarket = { status: 'listed', board: 'mai' } as never;
    many.company!.investors = [{ investorId: 'i1', name: 'ก', gender: 'male', portraitId: 'x', archetype: 'supply_chain', shares: 10, investedThb: 1, joinedDay: 0, trust: 80 } as never];
    const seen2 = rolled(many);
    for (const id of ['central_kitchen_bottleneck', 'analyst_earnings_pressure', 'cofounder_expansion_dispute']) expect(seen2.has(id)).toBe(true);
  });

  it('the 4 new factors stay between 0 and 1', () => {
    const s = world(3);
    const f = (id: Parameters<typeof factorValue>[1]) => factorValue(s, id, { kind: 'company' });
    expect(f('board_trust')).toBe(0.6);
    s.company!.investors = [{ trust: 90 }, { trust: 70 }] as never;
    expect(f('board_trust')).toBeCloseTo(0.8);
    expect(f('public_listed')).toBe(0);
    s.company!.stockMarket = { status: 'listed', board: 'mai' } as never;
    expect(f('public_listed')).toBe(0.75);
    s.company!.stockMarket = { status: 'listed', board: 'set' } as never;
    expect(f('public_listed')).toBe(1);
    expect(f('overseas_count')).toBe(0);
    s.cashThb = 100_000_000;
    expect(f('cash_buffer')).toBe(1);
    s.cashThb = 0;
    expect(f('cash_buffer')).toBe(0.3);
  });

  it('a follow-up card (tax, selloff) arrives on its day and waits for an answer; the shortage chain applies by itself', () => {
    const s = world(3);
    s.company!.incidents = { pending: null, effects: [], hedges: [], chains: [{ chainId: 'tax_backpay_chain', dueDay: s.day, scope: { kind: 'company' } }, { chainId: 'supplier_shortage_chain', dueDay: s.day, scope: { kind: 'company' } }], lastIncidentDay: s.day };
    const sum = stepIncidentsDay(s);
    expect(sum?.appearedId).toBe('tax_backpay_chain');
    expect(sum?.chainDueId).toBe('supplier_shortage_chain');
    const kinds = s.company!.incidents!.effects.map((e) => e.kind).sort();
    expect(kinds).toEqual(['cost_pct', 'sales_pct']);
    expect(incidentPreview(s, pendingIncidentsOf(s)[0]).map((v) => v.costThb)).toEqual([180_000, 55_000]);
  });

  it('keeps the last 50 answered cards, newest first, through the founding of the company', () => {
    const s = world(1);
    s.company!.incidents = { pending: null, effects: [], hedges: [], chains: [], history: [{ incidentId: 'health_inspection', optionId: 'open_inspect', outcome: 'plan', day: 3, scope: { kind: 'company' } }] };
    let cur = s;
    for (let i = 0; i < 55; i++) {
      cur = structuredClone(cur);
      cur.day = 10 + i;
      cur.company!.incidents!.pending = { incidentId: 'hq_tax_audit_notice', scope: { kind: 'company' }, appearedDay: cur.day };
      cur = resolveIncident(cur, 'delay_submission').state;
    }
    const h = cur.company!.incidents!.history!;
    expect(h).toHaveLength(50);
    expect(h[0].day).toBe(64);
    expect(h[0].incidentId).toBe('hq_tax_audit_notice');
  });

  it('the cards of the shop go on into the company', () => {
    const base = createNewGameState(9, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
    base.preIncidents = { pending: null, effects: [{ kind: 'dine_pct', value: 10, untilDay: 999, scope: { kind: 'company' }, source: 'x' }], hedges: [], chains: [], history: [{ incidentId: 'health_inspection', optionId: 'open_inspect', outcome: 'great', day: 9, scope: { kind: 'company' } }] };
    base.progress = { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: 5 } as unknown as GameState['progress'];
    base.cashThb = 50_000_000;
    base.otherBranches = world(5).otherBranches;
    const s = foundCompany(base, { name: 'บริษัท', capitalThb: 10_000_000, seats: 20 }).state;
    stepIncidentsDay(s);
    expect(s.preIncidents).toBeUndefined();
    expect(s.company!.incidents!.effects.some((e) => e.kind === 'dine_pct')).toBe(true);
    expect(s.company!.incidents!.history).toHaveLength(1);
  });
});
