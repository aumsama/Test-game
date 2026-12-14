// Multi-outcome incidents (AUM2-CHG-221): odds, rolling, choosing, effects, auto-pick, chains, hedge and the daily closing.
import { describe, expect, it } from 'vitest';
import { INCIDENT_DATA, INCIDENT_DEFS, countryOf } from '../../src/config';
import {
  IncidentError,
  bandOf,
  enterCountryMarket,
  fxRateOf,
  foundCompany,
  hedgeRateOf,
  incidentEffectSum,
  incidentPreview,
  opDailySalesThb,
  outcomeOdds,
  pendingIncidentOf,
  resolveIncident,
  stepIncidentsDay,
} from '../../src/engine';
import { createBranch, createNewGameState, type GameState, type IntlCountryOp } from '../../src/state';

const BRAND = 'ครัวอีสานทดสอบ';
const AREA = { marketAreaId: 'TH-10/commercial/0001', marketCategoryId: 'commercial' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 3 };
const OPTION = { brandKey: BRAND.toLowerCase(), nameTh: BRAND, businessTypeId: 'isan_food' };

function world(): GameState {
  const base = createNewGameState(41, {
    shopName: BRAND, businessTypeId: 'isan_food', marketArea: AREA,
    player: { name: 'ทดสอบ', gender: 'female', portraitId: 'Female-01-01' },
  } as Parameters<typeof createNewGameState>[1]);
  base.branch.brandKey = BRAND;
  base.otherBranches = [2, 3, 4, 5].map((i) => {
    const b = createBranch(`branch_${i}`, { provinceId: 'TH-10', businessTypeId: 'isan_food', shopName: `${BRAND} ${i}`, marketArea: { ...AREA, marketAreaId: `TH-10/commercial/000${i}` } } as Parameters<typeof createBranch>[1]);
    b.brandKey = BRAND;
    return b;
  });
  base.progress = { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: 5 } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const state = foundCompany(base, { name: 'บริษัททดสอบ', capitalThb: 10_000_000, seats: 20 }).state;
  state.cashThb = 100_000_000;
  state.brandReputations = { [BRAND.toLowerCase()]: 450 };
  state.company!.stockMarket = { status: 'listed', board: 'set' } as never;
  state.company!.holding = { status: 'active', appliedDay: 1, feeThb: 5_000_000, readyDay: 31, establishedDay: 40 };
  return state;
}

function withOp(model: IntlCountryOp['model'] = 'direct_subsidiary', country = 'VN'): { state: GameState; op: IntlCountryOp } {
  const state = world();
  const r = enterCountryMarket(state, { countryId: country, brand: OPTION, model });
  const next = r.state;
  const op = next.company!.international!.operations[0];
  op.setupDaysLeft = 0;
  return { state: next, op };
}

function force(state: GameState, incidentId: string, scope: { kind: 'company' } | { kind: 'op'; countryId: string; brandKey: string }) {
  state.company!.incidents = { pending: { incidentId, scope, brandKey: BRAND.toLowerCase(), appearedDay: state.day }, effects: [], hedges: [], chains: [] };
}

// Cards that can come to this company: no overseas market, no acquired branch; it is listed and has 5 branches (AUM2-CHG-251).
const COMPANY_ONLY = [
  'audit_pr', 'staff_exodus', 'supplier_hike', 'media_interview', 'pos_outage',
  'hq_tax_audit_notice', 'central_kitchen_bottleneck', 'exclusive_mall_anchor_deal', 'rival_price_war',
  'analyst_earnings_pressure', 'short_seller_rumor', 'institutional_esg_mandate',
];

describe('incident odds', () => {
  it('always sum to 100 and move toward good results as the score rises', () => {
    for (const s of [0, 0.2, 0.5, 0.8, 1]) {
      const o = outcomeOdds(s);
      expect(o.great + o.plan + o.side + o.bad).toBe(100);
    }
    expect(outcomeOdds(1).great).toBeGreaterThan(outcomeOdds(0).great);
    expect(outcomeOdds(1).bad).toBeLessThan(outcomeOdds(0).bad);
    expect(bandOf(0.1)).toBe('low');
    expect(bandOf(0.5)).toBe('mid');
    expect(bandOf(0.9)).toBe('high');
  });
  it('every company incident has its options with four outcomes', () => {
    const company = INCIDENT_DEFS.filter((d) => d.target !== 'shop' && d.target !== 'shop_with_staff');
    expect(company).toHaveLength(23);
    for (const d of company) {
      expect(d.options.length).toBeGreaterThanOrEqual(2);
      for (const o of d.options) expect(Object.keys(o.outcomes).sort()).toEqual(['bad', 'great', 'plan', 'side']);
    }
  });
});

describe('rolling and closing', () => {
  it('no incident without overseas markets for overseas types, and none inside the gap', () => {
    const state = world();
    let seen = 0;
    for (let d = 1; d <= 400; d++) {
      state.day = d;
      state.company!.incidents = undefined;
      stepIncidentsDay(state);
      const p = pendingIncidentOf(state);
      if (p) { seen++; expect(COMPANY_ONLY).toContain(p.incidentId); expect(p.scope.kind).toBe('company'); }
    }
    expect(seen).toBeGreaterThan(5);
    const s2 = world();
    s2.day = 50;
    s2.company!.incidents = { pending: null, effects: [], hedges: [], chains: [], lastIncidentDay: 48 };
    for (let d = 50; d < 55; d++) { s2.day = d; stepIncidentsDay(s2); }
    expect(pendingIncidentOf(s2)).toBeNull();
  });
  it('the same incident comes back only 45 days after it last appeared (AUM2-CHG-223, 251)', () => {
    const state = world();
    const roll = (from: number, to: number) => {
      let seen = 0;
      for (let d = from; d <= to; d++) {
        state.day = d;
        const last = state.company!.incidents?.lastDayById ?? Object.fromEntries(COMPANY_ONLY.map((id) => [id, 100]));
        state.company!.incidents = { pending: null, effects: [], hedges: [], chains: [], lastDayById: last };
        stepIncidentsDay(state);
        if (pendingIncidentOf(state)) seen++;
      }
      return seen;
    };
    // Only the company-only news can happen here (no overseas market); each last appeared on day 100.
    expect(roll(101, 144)).toBe(0);
    expect(roll(145, 600)).toBeGreaterThan(0);
    const days = Object.values(state.company!.incidents!.lastDayById!);
    expect(Math.max(...days)).toBeGreaterThanOrEqual(145);
  });
  it('a waiting card is decided with option 2 after three days', () => {
    const { state, op } = withOp('joint_venture');
    force(state, 'partner_qc', { kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
    state.day = 10;
    state.company!.incidents!.pending!.appearedDay = 10;
    state.day = 12;
    stepIncidentsDay(state);
    expect(pendingIncidentOf(state)).not.toBeNull();
    state.day = 13;
    const s = stepIncidentsDay(state);
    expect(pendingIncidentOf(state)).toBeNull();
    expect(s?.autoResolved?.optionId).toBe('negotiate');
    expect(s?.autoResolved?.auto).toBe(true);
  });
});

describe('choosing', () => {
  it('refuses without cash, bad option and no card', () => {
    const { state, op } = withOp('joint_venture');
    expect(() => resolveIncident(state, 'x')).toThrow(IncidentError);
    force(state, 'partner_qc', { kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
    expect(() => resolveIncident(state, 'zzz')).toThrow(IncidentError);
    state.cashThb = 1000;
    expect(() => resolveIncident(state, 'send_team')).toThrow(IncidentError);
  });
  it('charges the cost, clears the card and does not touch the input state', () => {
    const { state, op } = withOp('joint_venture');
    force(state, 'partner_qc', { kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
    const before = state.cashThb;
    const { state: after, result } = resolveIncident(state, 'send_team');
    expect(state.cashThb).toBe(before);
    expect(pendingIncidentOf(state)).not.toBeNull();
    expect(pendingIncidentOf(after)).toBeNull();
    expect(after.company!.incidents!.lastResult).toEqual(result);
    expect(after.cashThb).toBeLessThanOrEqual(before - 300_000);
  });
  it('preview shows a tendency and affordability per option', () => {
    const { state, op } = withOp('joint_venture');
    force(state, 'partner_qc', { kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
    const v = incidentPreview(state, pendingIncidentOf(state)!);
    expect(v).toHaveLength(2);
    expect(v[0].costThb).toBe(300_000);
    expect(v.every((x) => ['low', 'mid', 'high'].includes(x.band))).toBe(true);
  });
  it('different seeds reach different outcomes for the same choice', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 80; seed++) {
      const { state, op } = withOp('joint_venture');
      state.gameSeed = seed;
      state.day = seed;
      force(state, 'audit_pr', { kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
      state.company!.incidents!.pending!.appearedDay = seed;
      seen.add(resolveIncident(state, 'open_kitchen').result.outcome);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});

describe('effects', () => {
  it('a timed sales effect changes the market sales and expires', () => {
    const { state, op } = withOp('joint_venture');
    const scope = { kind: 'op' as const, countryId: op.countryId, brandKey: op.brandKey };
    const base = opDailySalesThb(state, op);
    state.company!.incidents = { pending: null, effects: [{ kind: 'sales_pct', value: 20, untilDay: state.day + 5, scope, source: 'audit_pr' }], hedges: [], chains: [] };
    expect(incidentEffectSum(state, 'sales_pct', op.countryId, op.brandKey)).toBe(20);
    expect(opDailySalesThb(state, op)).toBeGreaterThan(base);
    state.day += 6;
    stepIncidentsDay(state);
    expect(incidentEffectSum(state, 'sales_pct', op.countryId, op.brandKey)).toBe(0);
    expect(opDailySalesThb(state, op)).toBe(base);
  });
  it('a company sales effect pays half its percentage of yesterday revenue as cash', () => {
    const state = world();
    state.lastReport = { revenueThb: 100_000 } as GameState['lastReport'];
    state.company!.incidents = { pending: null, effects: [{ kind: 'sales_pct', value: 20, untilDay: state.day + 5, scope: { kind: 'company' }, source: 'audit_pr' }], hedges: [], chains: [], lastIncidentDay: state.day };
    const cash = state.cashThb;
    const s = stepIncidentsDay(state);
    expect(s?.incomeThb).toBe(100_000 * 20 / 100 * INCIDENT_DATA.domesticContributionPct / 100);
    expect(state.cashThb).toBe(cash + s!.incomeThb);
  });
  it('an exchange hedge overrides the rate while it lasts', () => {
    const { state, op } = withOp('direct_subsidiary');
    const c = countryOf(op.countryId);
    const code = c.currencyCode;
    const live = fxRateOf(state, c).rateToThb;
    state.company!.incidents = { pending: null, effects: [], hedges: [{ currencyCode: code, rateToThb: live * 2, untilDay: state.day + 30 }], chains: [] };
    expect(hedgeRateOf(state, code)).toBeCloseTo(live * 2);
    expect(fxRateOf(state, c).rateToThb).toBeCloseTo(live * 2);
    state.day += 31;
    stepIncidentsDay(state);
    expect(hedgeRateOf(state, code)).toBeNull();
    expect(op).toBeTruthy();
  });
  it('a scheduled follow-up arrives and applies its effects', () => {
    const { state, op } = withOp('joint_venture');
    const scope = { kind: 'op' as const, countryId: op.countryId, brandKey: op.brandKey };
    state.company!.incidents = { pending: null, effects: [], hedges: [], chains: [{ chainId: 'contract_dispute', dueDay: state.day + 3, scope, brandKey: op.brandKey }], lastIncidentDay: state.day };
    state.day += 3;
    const cash = state.cashThb;
    const s = stepIncidentsDay(state);
    expect(s?.chainDueId).toBe('contract_dispute');
    expect(state.company!.incidents!.chains).toHaveLength(0);
    expect(state.cashThb).toBeLessThan(cash);
    expect(incidentEffectSum(state, 'sales_pct', op.countryId, op.brandKey)).toBe(-20);
  });
  it('no effect lasts longer than 30 days', () => {
    const { state, op } = withOp('joint_venture');
    for (let seed = 1; seed < 60; seed++) {
      state.gameSeed = seed;
      for (const def of INCIDENT_DEFS) {
        const s = JSON.parse(JSON.stringify(state)) as GameState;
        const scope = def.target === 'company_or_op' ? { kind: 'company' as const } : { kind: 'op' as const, countryId: op.countryId, brandKey: op.brandKey };
        force(s, def.id, scope);
        s.brandReputations = { [BRAND.toLowerCase()]: 450 };
        const r = resolveIncident(s, def.options[0].id).state;
        for (const e of r.company!.incidents!.effects) if (e.untilDay < 30000) expect(e.untilDay - s.day).toBeLessThanOrEqual(30);
      }
    }
  });
});
