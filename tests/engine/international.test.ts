// Overseas markets (AUM2-CHG-220): unlock, entry models, certificates, daily income, QC, month end and exit.
import { describe, expect, it } from 'vitest';
import { COUNTRIES, INTL_DATA, countryOf } from '../../src/config';
import {
  IntlError,
  checkExpand,
  enterCountryMarket,
  entryCostThb,
  expandIntlBranches,
  finishDay,
  foundCompany,
  globalBrandBonusPct,
  globalHqQuotaStatus,
  entryIncomeRangeThb,
  intlEntryBlocks,
  marketStrength01,
  opIncomeRangeThb,
  intlInvestedThb,
  masterNewBranches,
  opDailySalesThb,
  opIncomeThb,
  reduceIntlBranches,
  settleInternationalDay,
  startLocalization,
  stepInternationalMonth,
  tasteFitOf,
} from '../../src/engine';
import { createBranch, createNewGameState, type GameState, type IntlCountryOp } from '../../src/state';

const BRAND = 'ครัวอีสานทดสอบ';
const AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};
const OPTION = { brandKey: BRAND.toLowerCase(), nameTh: BRAND, businessTypeId: 'isan_food' };

/** A SET-listed holding company with a 4-star brand and plenty of cash. */
function holdingState(opts: { holding?: boolean; rep?: number } = {}): GameState {
  const base = createNewGameState(41, {
    shopName: BRAND,
    businessTypeId: 'isan_food',
    marketArea: AREA,
    player: { name: 'ทดสอบ', gender: 'female', portraitId: 'Female-01-01' },
  } as Parameters<typeof createNewGameState>[1]);
  base.branch.brandKey = BRAND;
  base.otherBranches = [2, 3, 4, 5].map((i) => {
    const b = createBranch(`branch_${i}`, {
      provinceId: 'TH-10',
      businessTypeId: 'isan_food',
      shopName: `${BRAND} ${i}`,
      marketArea: { ...AREA, marketAreaId: `TH-10/commercial/000${i}` },
    } as Parameters<typeof createBranch>[1]);
    b.brandKey = BRAND;
    return b;
  });
  base.progress = { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: 5 } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const state = foundCompany(base, { name: 'บริษัททดสอบ', capitalThb: 10_000_000, seats: 20 }).state;
  state.cashThb = 100_000_000;
  state.brandReputations = { ...(state.brandReputations ?? {}), [BRAND.toLowerCase()]: opts.rep ?? 400 };
  state.company!.stockMarket = { status: 'listed', board: 'set' } as never;
  if (opts.holding !== false) {
    state.company!.holding = { status: 'active', appliedDay: 1, feeThb: 5_000_000, readyDay: 31, establishedDay: 40 };
  }
  return state;
}

function enter(state: GameState, countryId: string, model: IntlCountryOp['model'] = 'direct_subsidiary') {
  return enterCountryMarket(state, { countryId, brand: OPTION, model });
}

function openOp(state: GameState): IntlCountryOp {
  const op = state.company!.international!.operations[0];
  op.setupDaysLeft = 0;
  return op;
}

describe('overseas market data', () => {
  it('has 12 countries in 3 tiers of 4 with the spec caps and certificates', () => {
    expect(COUNTRIES).toHaveLength(12);
    for (const t of [1, 2, 3]) expect(COUNTRIES.filter((c) => c.tier === t)).toHaveLength(4);
    expect(countryOf('US').maxBranches).toBe(800);
    expect(countryOf('MY').requiredCerts).toEqual(['halal']);
    expect(countryOf('AE').requiredCerts).toEqual(['halal']);
    expect(countryOf('LA').requiredCerts).toEqual([]);
    expect(countryOf('JP').requiredCerts).toEqual(['gmp']);
  });
});

describe('entering a country', () => {
  it('needs a holding company and a brand above 3.5 stars', () => {
    expect(intlEntryBlocks(holdingState({ holding: false }), 'LA', OPTION, 'direct_subsidiary')).toContain('no_holding');
    expect(intlEntryBlocks(holdingState({ rep: 350 }), 'LA', OPTION, 'direct_subsidiary')).toContain('brand_stars');
    expect(intlEntryBlocks(holdingState(), 'LA', OPTION, 'direct_subsidiary')).toEqual([]);
  });

  it('asks for halal in Malaysia and GMP in Japan', () => {
    const s = holdingState();
    expect(intlEntryBlocks(s, 'MY', OPTION, 'direct_subsidiary')).toContain('cert_halal');
    expect(intlEntryBlocks(s, 'JP', OPTION, 'direct_subsidiary')).toContain('cert_gmp');
    s.company!.certifications = [{ certId: 'gmp', status: 'active', appliedDay: 1, expiresDay: 400 } as never];
    expect(intlEntryBlocks(s, 'JP', OPTION, 'direct_subsidiary')).not.toContain('cert_gmp');
  });

  it('charges 35% / 50% / 100% of the entry cost and opens 5 branches after the setup days', () => {
    const c = countryOf('LA');
    expect(entryCostThb(c, 'master_franchise')).toBe(700_000);
    expect(entryCostThb(c, 'joint_venture')).toBe(1_000_000);
    expect(entryCostThb(c, 'direct_subsidiary')).toBe(2_000_000);
    const s = holdingState();
    const { state, result } = enter(s, 'LA', 'joint_venture');
    expect(state.cashThb).toBe(s.cashThb - 1_000_000);
    expect(result.branchCount).toBe(INTL_DATA.initialBranches);
    expect(result.setupDaysLeft).toBe(15);
    expect(result.qcScore).toBe(90);
    expect(intlInvestedThb(state)).toBe(1_000_000);
    expect(() => enter(state, 'LA', 'direct_subsidiary')).toThrow(IntlError);
  });
});

describe('daily income', () => {
  it('earns nothing while setting up, then the share of net profit after setup', () => {
    const { state } = enter(holdingState(), 'LA');
    const cash = state.cashThb;
    const sum = settleInternationalDay(state)!;
    expect(sum.incomeThb).toBe(0);
    expect(state.cashThb).toBe(cash);
    openOp(state);
    const sum2 = settleInternationalDay(state)!;
    expect(sum2.salesThb).toBeGreaterThan(0);
    expect(sum2.incomeThb).toBeGreaterThan(0);
    expect(state.cashThb).toBe(cash + sum2.incomeThb);
  });

  it('master franchise takes 6% of sales; a joint venture takes half the net profit', () => {
    const op: IntlCountryOp = {
      opId: 'x', countryId: 'LA', brandKey: OPTION.brandKey, businessTypeId: 'isan_food', model: 'master_franchise',
      enteredDay: 1, setupDaysLeft: 0, branchCount: 5, qcScore: 90, localized: false, investedThb: 0,
    };
    expect(opIncomeThb(op, 100_000)).toBe(6_000);
    expect(opIncomeThb({ ...op, model: 'joint_venture' }, 100_000)).toBe(7_500);
    expect(opIncomeThb({ ...op, model: 'direct_subsidiary' }, 100_000)).toBe(15_000);
    // QC 50: margin 15 - 30 x 0.5 = 0
    expect(opIncomeThb({ ...op, model: 'direct_subsidiary', qcScore: 50 }, 100_000)).toBe(0);
  });

  it('stops selling while a required certificate is not usable', () => {
    const s = holdingState();
    s.company!.certifications = [{ certId: 'gmp', status: 'active', appliedDay: 1, expiresDay: 400 } as never];
    const { state } = enter(s, 'JP');
    openOp(state);
    state.company!.certifications = [{ certId: 'gmp', status: 'suspended', appliedDay: 1 } as never];
    const sum = settleInternationalDay(state)!;
    expect(sum.incomeThb).toBe(0);
    expect(sum.pausedByCert).toHaveLength(1);
  });

  it('localization raises taste fit after 15 days', () => {
    const { state: s1 } = enter(holdingState(), 'VN');
    const op0 = openOp(s1);
    expect(tasteFitOf(op0)).toBe(85);
    const s2 = startLocalization(s1, op0.opId).state;
    for (let i = 0; i < INTL_DATA.localizationDays; i += 1) settleInternationalDay(s2);
    const op = s2.company!.international!.operations[0];
    expect(op.localized).toBe(true);
    expect(tasteFitOf(op)).toBe(110);
  });

  it('Japan sells 20% more at QC 95', () => {
    const s = holdingState();
    s.company!.certifications = [{ certId: 'gmp', status: 'active', appliedDay: 1, expiresDay: 400 } as never];
    const { state } = enter(s, 'JP');
    const op = openOp(state);
    op.qcScore = 94;
    const low = opDailySalesThb(state, op);
    op.qcScore = 95;
    expect(opDailySalesThb(state, op) / low).toBeCloseTo((95 / 94) * 1.2, 2);
  });
});

describe('branches, quota and month end', () => {
  it('expands in packs for joint venture and own company but not master franchise, within the cap', () => {
    const { state } = enter(holdingState(), 'LA');
    const op = state.company!.international!.operations[0];
    const after = expandIntlBranches(state, op.opId, 20).state;
    expect(after.company!.international!.operations[0].branchCount).toBe(25);
    expect(checkExpand(after, op.opId, 10)).toBe('cap');
    const { state: m } = enter(holdingState(), 'KH', 'master_franchise');
    expect(checkExpand(m, m.company!.international!.operations[0].opId, 5)).toBe('master');
  });

  it('counts overseas branches in the head office quota: own /3, joint venture /5, master /8', () => {
    const before = globalHqQuotaStatus(holdingState()).requiredQuota;
    const { state } = enter(holdingState(), 'LA');
    expect(globalHqQuotaStatus(state).requiredQuota).toBe(before + Math.ceil(5 / 3));
  });

  it('reducing gives no money back; leaving removes the market', () => {
    const { state } = enter(holdingState(), 'LA');
    const op = state.company!.international!.operations[0];
    const cash = state.cashThb;
    const half = reduceIntlBranches(state, op.opId, 2).state;
    expect(half.cashThb).toBe(cash);
    expect(half.company!.international!.operations[0].branchCount).toBe(3);
    const gone = reduceIntlBranches(half, op.opId, 3).state;
    expect(gone.company!.international!.operations).toHaveLength(0);
  });

  it('moves exchange rates within ±10% and lets a master partner open 1 to 5 branches with fees', () => {
    const { state } = enter(holdingState({ rep: 500 }), 'LA', 'master_franchise');
    const op = openOp(state);
    expect(masterNewBranches(state, op)).toBeGreaterThanOrEqual(1);
    expect(masterNewBranches(state, op)).toBeLessThanOrEqual(5);
    const cash = state.cashThb;
    const res = stepInternationalMonth(state);
    expect(res.newBranchFeesThb).toBeGreaterThan(0);
    expect(state.cashThb).toBe(cash + res.newBranchFeesThb);
    for (const c of COUNTRIES) {
      const r = state.company!.international!.fxRates[c.currencyCode].rateToThb;
      expect(r).toBeGreaterThanOrEqual(c.baseFxToThb * 0.9 - 1e-6);
      expect(r).toBeLessThanOrEqual(c.baseFxToThb * 1.1 + 1e-6);
    }
  });

  it('adds 3% company value per profitable country', () => {
    const { state } = enter(holdingState(), 'LA');
    expect(globalBrandBonusPct(state)).toBe(0);
    openOp(state);
    settleInternationalDay(state);
    expect(globalBrandBonusPct(state)).toBe(3);
  });
});

describe('sales range', () => {
  it('rolls a market strength inside the 0.6–1.5 range at entry, the same for the same save', () => {
    const a = enter(holdingState(), 'VN').result;
    const b = enter(holdingState(), 'VN').result;
    expect(a.marketMult).toBeGreaterThanOrEqual(INTL_DATA.sales.lowMult);
    expect(a.marketMult).toBeLessThanOrEqual(INTL_DATA.sales.highMult);
    expect(a.marketMult).toBe(b.marketMult);
    expect(marketStrength01(a)).toBeGreaterThanOrEqual(0);
    expect(marketStrength01(a)).toBeLessThanOrEqual(1);
  });

  it('drifts by at most 10% a month and stays inside the range', () => {
    const { state } = enter(holdingState(), 'LA');
    const op = openOp(state);
    op.marketMult = 1.45;
    for (let i = 0; i < 12; i += 1) {
      const before = op.marketMult!;
      state.day += 30;
      stepInternationalMonth(state);
      expect(op.marketMult! / before).toBeGreaterThanOrEqual(0.9 - 1e-3);
      expect(op.marketMult!).toBeLessThanOrEqual(INTL_DATA.sales.highMult);
      expect(op.marketMult!).toBeGreaterThanOrEqual(INTL_DATA.sales.lowMult);
    }
  });

  it('shows an income range wider for a new market than for a rolled one', () => {
    const { state, result } = enter(holdingState(), 'VN');
    openOp(state);
    const entry = entryIncomeRangeThb(state, result);
    const now = opIncomeRangeThb(state, result);
    expect(entry.high / entry.low).toBeCloseTo(INTL_DATA.sales.highMult / INTL_DATA.sales.lowMult, 1);
    expect(now.low).toBeLessThan(now.high);
    expect(now.low).toBeGreaterThanOrEqual(entry.low);
    expect(now.high).toBeLessThanOrEqual(entry.high * 1.12);
  });

  it('prices the master franchise new-branch fee at 10% of the branch cost', () => {
    expect(INTL_DATA.models.master_franchise.newBranchFeePctOfExpandCost).toBe(10);
  });
});

describe('daily closing with overseas markets', () => {
  it('puts overseas income in the day report and keeps it out of the closing ledger row', () => {
    const { state } = enter(holdingState(), 'LA');
    openOp(state);
    const after = finishDay(state).state;
    const intl = after.lastReport?.international;
    expect(intl?.totalBranches).toBe(5);
    expect(intl!.incomeThb).toBeGreaterThan(0);
    const closing = after.ledger.filter((e) => e.type === 'daily_closing').at(-1) as Record<string, unknown>;
    expect(closing.international).toBeUndefined();
    expect(after.ledger.some((e) => e.type === 'intl_operations_income')).toBe(true);
  });
});
