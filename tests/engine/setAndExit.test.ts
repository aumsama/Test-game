// Tests for Stage 3B SET Main-Board Uplift, Company Share Buyback & Exit Victory (AUM2-CHG-210).
import { describe, expect, it } from 'vitest';
import {
  PROVINCES,
  checkCompanyBuyback,
  checkExecuteExitSale,
  checkExecuteSetUplift,
  checkSetEligibility,
  effectiveCreditRatePct,
  boardMembers,
  boardVoteWaitDaysLeft,
  previewCorporateBoardVote,
  executeCompanyBuyback,
  executeExitSale,
  executeSetUplift,
  exitSaleQuote,
  fairMarketValuationThb,
  foundCompany,
  isSetListed,
  listingTierOf,
  logisticsRegionOf,
  maxCompanyBuybackPct,
  maxSetSecondaryOfferPct,
  ownerShare,
  previewCompanyBuyback,
  publicLoanRateDiscountPct,
  publicShareRatio,
  totalSharesOf,
} from '../../src/engine';
import {
  createBranch,
  createNewGameState,
  readHallOfFame,
  recordHallOfFame,
  type GameState,
  type Investor,
} from '../../src/state';

const TEST_AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 2,
};

/** Pick distinct provinces covering at least `regionCount` logistics regions. */
function provincesForRegions(regionCount: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of PROVINCES) {
    const r = logisticsRegionOf(p.provinceId);
    if (!seen.has(r)) {
      seen.add(r);
      out.push(p.provinceId);
      if (out.length >= regionCount) break;
    }
  }
  return out;
}

function makeSetReadyMaiState(opts?: {
  ownedBranches?: number;
  regions?: number;
  daysOnMai?: number;
  capitalThb?: number;
  cashThb?: number;
  annualProfitThb?: number;
  publicSharePct?: number;
  neg?: number;
  investors?: Investor[];
  founderShares?: number;
  caution?: boolean;
  listed?: boolean;
}): GameState {
  const ownedCount = opts?.ownedBranches ?? 100;
  const regProvinces = provincesForRegions(opts?.regions ?? 5);
  const base = createNewGameState(210, {
    shopName: 'สยามกริลล์',
    businessTypeId: 'pork_skewer',
    provinceId: regProvinces[0],
    marketArea: TEST_AREA,
    traits: { FOOD: 3, OPS: 3, PROC: 2, SER: 2, NEG: opts?.neg ?? 0 },
  });
  base.branch.brandKey = 'สยามกริลล์';
  base.branch.reputationScore = 410;
  base.brandReputations = { 'สยามกริลล์': 410 };

  const others = [];
  for (let i = 2; i <= ownedCount; i++) {
    const pid = regProvinces[(i - 1) % regProvinces.length];
    const b = createBranch(`branch_${i}`, {
      provinceId: pid,
      businessTypeId: 'pork_skewer',
      shopName: `สยามกริลล์ สาขา ${i}`,
      marketArea: { ...TEST_AREA, marketAreaId: `${pid}/commercial/${String(i).padStart(4, '0')}` },
    });
    b.brandKey = 'สยามกริลล์';
    b.reputationScore = 400;
    others.push(b);
  }
  base.otherBranches = others;
  base.progress = { level: 30, exp: 0, points: 0, milestones: [], branchesRewarded: ownedCount };
  base.cashThb = 400_000_000;

  const { state } = foundCompany(base, { name: 'สยามฟู้ด', capitalThb: 300_000_000, seats: 30 });
  const co = state.company!;
  co.capitalThb = opts?.capitalThb ?? 350_000_000;
  state.cashThb = opts?.cashThb ?? 600_000_000;
  state.dayStartCashThb = state.cashThb;
  const qProfit = Math.round((opts?.annualProfitThb ?? 120_000_000) / 4);
  co.quarterProfits = [
    { quarterKey: 1, profitThb: Math.round(qProfit * 0.85) },
    { quarterKey: 2, profitThb: Math.round(qProfit * 0.95) },
    { quarterKey: 3, profitThb: Math.round(qProfit * 1.05) },
    { quarterKey: 4, profitThb: Math.round(qProfit * 1.15) },
  ];
  co.profitMonthsStreak = 6;
  co.valuation = {
    day: 1,
    netAssetsThb: 600_000_000,
    avgDailyProfitThb: Math.round((opts?.annualProfitThb ?? 120_000_000) / 365),
    valueThb: 1_200_000_000,
  };

  const listed = opts?.listed ?? true;
  const daysOnMai = opts?.daysOnMai ?? 100;
  state.day = 400 + daysOnMai;

  const totalShares = 35_000_000;
  const invs = opts?.investors ?? [];
  const invShares = invs.reduce((s, i) => s + i.shares, 0);
  const pubPct = listed ? (opts?.publicSharePct ?? 25) : 0;
  const pubShares = Math.round((totalShares * pubPct) / 100);
  const founderShares = opts?.founderShares ?? Math.max(1, totalShares - pubShares - invShares);
  co.investors = invs;
  co.shareholders = [
    { holderId: 'player', shares: founderShares },
    ...(pubShares > 0 ? [{ holderId: 'public', shares: pubShares }] : []),
    ...invs.map((i) => ({ holderId: i.investorId, shares: i.shares })),
  ];

  if (listed) {
    co.stockMarket = {
      status: 'listed',
      ticker: 'SIAM',
      boardApproved: true,
      ipoFloatPct: pubPct,
      listedDay: state.day - daysOnMai,
      ipoPriceThb: 35,
      sharePriceThb: 40,
      prevSharePriceThb: 39,
      priceHistory: [35, 38, 39, 40],
      ...(opts?.caution ? { cautionReasons: ['loss_streak'] } : {}),
    };
  }

  return state;
}

const member = (id: string, archetype: Investor['archetype'], trust: number, shares = 1_000_000): Investor => ({
  investorId: id,
  name: `กรรมการ ${id}`,
  gender: 'male',
  portraitId: 'm02',
  archetype,
  shares,
  investedThb: 1_000_000,
  joinedDay: 1,
  trust,
});

describe('Stage 3B SET Main-Board Uplift (AUM2-CHG-210)', () => {
  it('requires mai listing >= 90 days, >= 100 owned branches (excluding Managed Units), >= 5 regions, and financial thresholds', () => {
    const privateState = makeSetReadyMaiState({ listed: false });
    expect(checkExecuteSetUplift(privateState)).toBe('not_on_mai');

    // Only 50 owned branches + 200 Managed Units MUST NOT satisfy SET 100-branch requirement.
    const shortBranches = makeSetReadyMaiState({ ownedBranches: 50, regions: 5 });
    shortBranches.company!.managedUnits = [
      {
        groupId: 'mu_1',
        brandKey: 'acquired_chain',
        businessTypeId: 'coffee',
        provinceId: 'TH-10',
        region: 'bangkok',
        branchCount: 200,
        baseDailyRevenuePerBranchThb: 5000,
        netMarginPct: 14,
        acquiredDay: 100,
        integrationDaysLeft: 0,
      },
    ];
    const eligShort = checkSetEligibility(shortBranches);
    expect(eligShort.ownedBranches).toBe(50);
    expect(eligShort.managedBranches).toBe(200);
    expect(eligShort.items.find((i) => i.id === 'scale')!.passed).toBe(false);
    expect(checkExecuteSetUplift(shortBranches)).toBe('not_eligible');

    // Fewer than 90 days on mai -> fails tenure check.
    const earlyMai = makeSetReadyMaiState({ daysOnMai: 60 });
    expect(checkSetEligibility(earlyMai).items.find((i) => i.id === 'mai_tenure')!.passed).toBe(false);

    // Active C warning blocks SET uplift.
    const cautionMai = makeSetReadyMaiState({ caution: true });
    expect(checkExecuteSetUplift(cautionMai)).toBe('caution_active');
  });

  it('uplifts to SET, upgrades bank loan discount (-1% -> -2%), raises fair valuation P/E, and caps optional Secondary Offering at 50% float', () => {
    const state = makeSetReadyMaiState({ publicSharePct: 25, cashThb: 600_000_000 });
    expect(listingTierOf(state)).toBe('mai');
    expect(publicLoanRateDiscountPct(state)).toBe(1.0);
    const maiRate = effectiveCreditRatePct(state);
    const maiFairVal = fairMarketValuationThb(state);

    // Max secondary offering from 25% float up to 50% float is 50% of existing shares (0.25 + 0.50)/(1 + 0.50) = 0.50.
    expect(maxSetSecondaryOfferPct(state)).toBeCloseTo(50, 1);
    expect(checkExecuteSetUplift(state, { secondaryOfferPct: 60 })).toBe('public_float_cap');

    const res = executeSetUplift(state, { secondaryOfferPct: 10 });
    expect(isSetListed(res.state)).toBe(true);
    expect(listingTierOf(res.state)).toBe('set');
    expect(publicLoanRateDiscountPct(res.state)).toBe(2.0);
    expect(effectiveCreditRatePct(res.state)).toBeLessThan(maiRate);
    expect(fairMarketValuationThb(res.state)).toBeGreaterThan(maiFairVal);
    expect(res.result.quote.netProceedsThb).toBeGreaterThan(0);
    expect(res.state.cashThb).toBe(state.cashThb + res.result.quote.netProceedsThb);
    expect(publicShareRatio(res.state.company!) * 100).toBeLessThanOrEqual(50.01);
  });

  it('board vote by headcount (AUM2-CHG-226): chance = trust + archetype view, more than half passes, no-voters lose 5 trust', () => {
    // SET uplift with a 25% secondary offering: vc 100 -> 100%; conservative 15 - 20 (dilution) -> 0%.
    const state = makeSetReadyMaiState({
      publicSharePct: 20,
      // The no-voter holds the most shares: shares no longer weigh the vote.
      investors: [member('inv_a', 'vc', 100), member('inv_b', 'vc', 100), member('inv_c', 'conservative', 15, 9_000_000)],
      founderShares: 24_000_000,
    });
    const preview = previewCorporateBoardVote(state, 'set_uplift', { secondaryOfferPct: 25 });
    expect(preview.members.map((m) => m.chancePct)).toEqual([0, 100, 100]);
    expect(preview.passChancePct).toBe(100);
    const res = executeSetUplift(state, { secondaryOfferPct: 25 });
    expect(res.result.boardVote).toMatchObject({ passed: true, yesCount: 2, memberCount: 3, dissentingIds: ['inv_c'] });
    expect(isSetListed(res.state)).toBe(true);
    expect(res.state.company!.investors!.find((i) => i.investorId === 'inv_c')!.trust).toBe(10);
  });

  it('a tie fails; a failed vote changes nothing else and the same proposal waits 30 days', () => {
    const state = makeSetReadyMaiState({
      publicSharePct: 20,
      investors: [member('inv_a', 'vc', 100), member('inv_c', 'conservative', 15)],
      founderShares: 24_000_000,
    });
    const res = executeSetUplift(state, { secondaryOfferPct: 25 });
    expect(res.result.boardVote).toMatchObject({ passed: false, yesCount: 1, memberCount: 2 });
    expect(isSetListed(res.state)).toBe(false);
    expect(res.state.cashThb).toBe(state.cashThb);
    expect(boardVoteWaitDaysLeft(res.state, 'set_uplift')).toBe(30);
    expect(checkExecuteSetUplift(res.state, { secondaryOfferPct: 25 })).toBe('board_wait');
    expect(res.state.company!.boardVotes!.last).toMatchObject({ kind: 'set_uplift', passed: false, yesCount: 1, memberCount: 2 });
    const later = { ...res.state, day: res.state.day + 30 };
    expect(boardVoteWaitDaysLeft(later, 'set_uplift')).toBe(0);
    expect(checkExecuteSetUplift(later, { secondaryOfferPct: 25 })).toBeNull();
  });

  it('pass chance counts heads; the board is the 10 largest holders with no minimum share', () => {
    const two = makeSetReadyMaiState({ investors: [member('a', 'people', 50), member('b', 'people', 50)] });
    // people investor at trust 50 on a SET uplift: 50 + 10 = 60% each; both must say yes -> 36%.
    expect(previewCorporateBoardVote(two, 'set_uplift').passChancePct).toBe(36);
    const many = makeSetReadyMaiState({
      investors: Array.from({ length: 12 }, (_, i) => member(`s${i}`, 'people', 50, 1_000 + i)),
    });
    const board = boardMembers(many.company!);
    expect(board).toHaveLength(10);
    expect(board.map((b) => b.investorId)).not.toContain('s0');
    expect(board.map((b) => b.investorId)).not.toContain('s1');
    expect(previewCorporateBoardVote(makeSetReadyMaiState(), 'set_uplift').autoPass).toBe(true);
  });
});

describe('Company Share Buyback (AUM2-CHG-210)', () => {
  it('retires public shares using company cash, increases founder share %, respects 15% Free Float floor, and blocks on C warning', () => {
    const state = makeSetReadyMaiState({ publicSharePct: 25, cashThb: 600_000_000 });
    const sharesBefore = totalSharesOf(state.company!);
    const ownerPctBefore = ownerShare(state.company!) * 100;

    // Max buyback from 25% float down to 15% floor: (0.25 - 0.15) / 0.85 ≈ 11.76%
    const maxPct = maxCompanyBuybackPct(state);
    expect(maxPct).toBeGreaterThan(11);
    expect(maxPct).toBeLessThan(12);
    expect(checkCompanyBuyback(state, 15)).toBe('free_float_floor');

    const quote = previewCompanyBuyback(state, 5);
    const after = executeCompanyBuyback(state, 5);
    expect(totalSharesOf(after.state.company!)).toBe(sharesBefore - quote.shares);
    expect(after.state.cashThb).toBe(state.cashThb - quote.totalCostThb);
    expect(ownerShare(after.state.company!) * 100).toBeGreaterThan(ownerPctBefore);
    expect(publicShareRatio(after.state.company!) * 100).toBeGreaterThanOrEqual(15);

    const cautionState = makeSetReadyMaiState({ caution: true });
    expect(checkCompanyBuyback(cautionState, 1)).toBe('caution_active');
  });
});

describe('Exit Victory 100% Company Sale & Hall of Fame (AUM2-CHG-210)', () => {
  it('unlocks from private company with tier multiples (1.10-1.25 / 1.15-1.30 / 1.20-1.35), NEG +1%/pt bonus capped at +15%, debt deduction, and owner share split', () => {
    const privState = makeSetReadyMaiState({ listed: false, neg: 0, ownedBranches: 10, regions: 2 });
    const privNeg4 = makeSetReadyMaiState({ listed: false, neg: 4, ownedBranches: 10, regions: 2 });
    const maiState = makeSetReadyMaiState({ listed: true, neg: 0, publicSharePct: 25 });
    const setState = executeSetUplift(makeSetReadyMaiState({ listed: true, neg: 0, publicSharePct: 25 })).state;

    const qPriv = exitSaleQuote(privState);
    const qPrivNeg = exitSaleQuote(privNeg4);
    const qMai = exitSaleQuote(maiState);
    const qSet = exitSaleQuote(setState);

    expect(qPriv.exitMultiple).toBeGreaterThanOrEqual(1.1);
    expect(qPriv.exitMultiple).toBeLessThanOrEqual(1.25);
    expect(qMai.exitMultiple).toBeGreaterThanOrEqual(1.15);
    expect(qMai.exitMultiple).toBeLessThanOrEqual(1.3);
    expect(qSet.exitMultiple).toBeGreaterThanOrEqual(1.2);
    expect(qSet.exitMultiple).toBeLessThanOrEqual(1.35);

    // NEG 4 -> +4% bonus multiplicatively; NEG 20 caps at +15%.
    expect(qPrivNeg.negBonusPct).toBe(4);
    expect(qPrivNeg.grossSalePriceThb).toBeCloseTo(qPriv.grossSalePriceThb * 1.04, -2);
    const privNeg20 = makeSetReadyMaiState({ listed: false, neg: 20, ownedBranches: 10, regions: 2 });
    expect(exitSaleQuote(privNeg20).negBonusPct).toBe(15);

    // Add company debt and verify debt is deducted before ownerShare split.
    maiState.bankCredits = [
      {
        id: 'cr_1',
        kind: 'credit',
        amountThb: 100_000_000,
        principalLeftThb: 100_000_000,
        annualRatePct: 14,
        termDays: 365,
        dailyPaymentThb: 350_000,
        balanceThb: 100_000_000,
        pastDueThb: 0,
        startDay: 10,
      },
    ];
    const qWithDebt = exitSaleQuote(maiState);
    expect(qWithDebt.debtSettledThb).toBe(100_000_000);
    expect(qWithDebt.netProceedsThb).toBe(qWithDebt.grossSalePriceThb - 100_000_000);
    expect(qWithDebt.founderSharePct).toBeCloseTo(75, 1);

    const ownerCashBefore = maiState.company!.ownerCashThb;
    const sold = executeExitSale(maiState);
    const record = sold.result.record!;
    expect(sold.state.exitVictory).toBeDefined();
    expect(sold.state.company!.ownerCashThb).toBe(ownerCashBefore + record.founderPayoutThb);

    // Hall of Fame persistence round-trip.
    const mem = new Map<string, string>();
    const store = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => void mem.set(k, v),
    };
    recordHallOfFame(record, store, new Date('2026-12-10T12:00:00Z'));
    const hall = readHallOfFame(store);
    expect(hall).toHaveLength(1);
    expect(hall[0].founderPayoutThb).toBe(record.founderPayoutThb);
  });

  it('a board that votes no stops the Exit Sale and the sale waits 30 days (AUM2-CHG-226)', () => {
    const growthBlocker: Investor = {
      investorId: 'inv_g',
      name: 'คุณโตไว',
      gender: 'male',
      portraitId: 'm03',
      archetype: 'growth',
      shares: 600_000,
      investedThb: 5_000_000,
      joinedDay: 1,
      trust: 5, // private multiple < 2.8 -> 5 - 10 -> 0% chance of yes
    };
    const state = makeSetReadyMaiState({
      listed: false,
      ownedBranches: 6,
      regions: 1,
      investors: [growthBlocker],
      founderShares: 400_000,
    });
    expect(checkExecuteExitSale(state)).toBeNull();
    const res = executeExitSale(state);
    expect(res.result.record).toBeNull();
    expect(res.state.exitVictory).toBeUndefined();
    expect(checkExecuteExitSale(res.state)).toBe('board_wait');
  });
});
