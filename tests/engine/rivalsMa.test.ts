// Tests for Sub-Brands, National Rival Chains (77 provinces / ~7,000 slots), M&A & Managed Units (AUM2-CHG-209).
import { describe, expect, it } from 'vitest';
import {
  MA_DISSENT_TRUST_PENALTY,
  MA_INTEGRATION_DAYS,
  MANAGED_UNITS_PER_HQ_QUOTA,
  REBRAND_COST_PER_BRANCH_THB,
} from '../../src/config';
import {
  PROVINCES,
  checkExecuteAcquisition,
  checkMaiEligibility,
  companyBranchFootprint,
  companyNetAssetsThb,
  evaluateMaBoardVote,
  executeAcquisition,
  finishDay,
  foundCompany,
  generateRivalChains,
  managedUnitsHqStatus,
  provinceSlotCap,
  rationalizeManagedUnits,
  rivalAcquisitionQuote,
  rivalChainsOf,
  rivalCompetitorDelta,
  settleManagedUnitsDay,
  stepRivalChainsMonthly,
  subBrandsOf,
  totalManagedBranchesOf,
} from '../../src/engine';
import { createBranch, createNewGameState, type GameState, type Investor, type RivalChain } from '../../src/state';

const TEST_AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

function makeCompanyState(opts?: {
  seed?: number;
  cashThb?: number;
  neg?: number;
  ownedBranches?: number;
  investors?: Investor[];
  founderShares?: number;
  hqOpsLevel?: number;
  hqAccLevel?: number;
}): GameState {
  const seed = opts?.seed ?? 77;
  const base = createNewGameState(seed, {
    shopName: 'หมูปิ้งอั้ม',
    businessTypeId: 'pork_skewer',
    marketArea: TEST_AREA,
    traits: { FOOD: 2, OPS: 2, PROC: 2, SER: 2, NEG: opts?.neg ?? 0 },
  });
  const count = opts?.ownedBranches ?? 5;
  const others = [];
  for (let i = 2; i <= count; i++) {
    const b = createBranch(`branch_${i}`, {
      provinceId: 'TH-10',
      businessTypeId: 'pork_skewer',
      shopName: `หมูปิ้งอั้ม สาขา ${i}`,
      marketArea: { ...TEST_AREA, marketAreaId: `TH-10/commercial/000${i}` },
    });
    b.brandKey = 'หมูปิ้งอั้ม';
    others.push(b);
  }
  base.branch.brandKey = 'หมูปิ้งอั้ม';
  base.otherBranches = others;
  base.progress = { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: count };
  base.cashThb = 50_000_000;

  const { state } = foundCompany(base, { name: 'สยามฟู้ด', capitalThb: 10_000_000, seats: 20 });
  state.cashThb = opts?.cashThb ?? 500_000_000;
  state.dayStartCashThb = state.cashThb;

  if (opts?.founderShares != null || opts?.investors) {
    const co = state.company!;
    const fShares = opts.founderShares ?? 1_000_000;
    const invs = opts.investors ?? [];
    co.investors = invs;
    co.shareholders = [
      { holderId: 'player', shares: fShares },
      ...invs.map((inv) => ({ holderId: inv.investorId, shares: inv.shares })),
    ];
  }

  const hqStaff = [];
  if (opts?.hqOpsLevel) {
    hqStaff.push({
      staffId: 'hq_ops_1',
      name: 'สมชาย ปฏิบัติการ',
      gender: 'male' as const,
      portraitId: 'm01',
      department: 'operations' as const,
      level: opts.hqOpsLevel,
      morale: 80,
      hiredDay: 1,
    });
  }
  if (opts?.hqAccLevel) {
    hqStaff.push({
      staffId: 'hq_acc_1',
      name: 'สมหญิง บัญชี',
      gender: 'female' as const,
      portraitId: 'f01',
      department: 'accounting' as const,
      level: opts.hqAccLevel,
      morale: 80,
      hiredDay: 1,
    });
  }
  if (hqStaff.length > 0) state.company!.staff = hqStaff;
  return state;
}

function makeRival(overrides: Partial<RivalChain> = {}): RivalChain {
  return {
    rivalId: 'rival_test',
    nameTh: 'หมูปิ้งทองคำ',
    tier: 'provincial',
    businessTypeId: 'pork_skewer',
    homeProvinceId: 'TH-10',
    regions: ['bangkok'],
    branchCountByProvince: { 'TH-10': 12 },
    totalBranches: 12,
    reputationScore: 360,
    baseDailyRevenuePerBranchThb: 4000,
    netMarginPct: 12,
    valuationThb: 10_000_000,
    health: 'stable',
    status: 'active',
    ...overrides,
  };
}

describe('National Rival Chains generation & evolution (AUM2-CHG-209)', () => {
  it('deterministically generates 25–35 chains across 4 tiers without overflowing any province Market Area slots', () => {
    const a = generateRivalChains(2026);
    const b = generateRivalChains(2026);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThanOrEqual(25);
    expect(a.length).toBeLessThanOrEqual(35);

    const tiers = new Set(a.map((r) => r.tier));
    expect(tiers).toEqual(new Set(['provincial', 'regional', 'national', 'giant']));

    const usedByProvince = new Map<string, number>();
    let totalBranches = 0;
    for (const r of a) {
      expect(r.totalBranches).toBeGreaterThan(0);
      expect(r.reputationScore).toBeGreaterThanOrEqual(200);
      expect(r.reputationScore).toBeLessThanOrEqual(480);
      expect(r.valuationThb).toBeGreaterThan(0);
      let sum = 0;
      for (const [pid, cnt] of Object.entries(r.branchCountByProvince)) {
        expect(cnt).toBeGreaterThan(0);
        sum += cnt;
        usedByProvince.set(pid, (usedByProvince.get(pid) ?? 0) + cnt);
      }
      expect(sum).toBe(r.totalBranches);
      totalBranches += sum;
    }
    expect(totalBranches).toBeGreaterThan(1000);
    for (const p of PROVINCES) {
      const used = usedByProvince.get(p.provinceId) ?? 0;
      expect(used).toBeLessThanOrEqual(provinceSlotCap(p.provinceId));
    }
  });

  it('evolves strong chains upward, shrinks distressed chains, and marks 0-branch chains defunct', () => {
    const state = makeCompanyState();
    const smallProv = PROVINCES[PROVINCES.length - 1].provinceId;
    state.rivals = [
      makeRival({
        rivalId: 'r_strong',
        health: 'strong',
        branchCountByProvince: { 'TH-10': 50 },
        totalBranches: 50,
        reputationScore: 320,
      }),
      makeRival({
        rivalId: 'r_distressed',
        health: 'distressed',
        branchCountByProvince: { [smallProv]: 1 },
        totalBranches: 1,
        reputationScore: 240,
      }),
    ];

    stepRivalChainsMonthly(state);
    const strongAfter = state.rivals.find((r) => r.rivalId === 'r_strong')!;
    const distressedAfter = state.rivals.find((r) => r.rivalId === 'r_distressed')!;
    expect(strongAfter.totalBranches).toBeGreaterThan(50);
    expect(strongAfter.reputationScore).toBeGreaterThanOrEqual(321);
    expect(distressedAfter.totalBranches).toBe(0);
    expect(distressedAfter.status).toBe('defunct');
    expect(distressedAfter.valuationThb).toBe(0);
  });

  it('adds local competitor pressure for dense stronger rivals and relieves -1 after acquisition', () => {
    const state = makeCompanyState();
    const targetProv = PROVINCES[10].provinceId;
    const cap = provinceSlotCap(targetProv);
    const denseBranches = Math.max(1, Math.ceil(cap * 0.25));

    state.rivals = [
      makeRival({
        rivalId: 'r_dom',
        businessTypeId: 'pork_skewer',
        branchCountByProvince: { [targetProv]: denseBranches },
        totalBranches: denseBranches,
        reputationScore: 420,
        status: 'active',
      }),
    ];
    expect(rivalCompetitorDelta(state, targetProv, 'pork_skewer', 250)).toBe(2);
    // Different business type has no extra pressure.
    expect(rivalCompetitorDelta(state, targetProv, 'coffee', 250)).toBe(0);

    // After acquiring the rival, pressure drops and gives -1 relief.
    state.rivals[0].status = 'acquired';
    expect(rivalCompetitorDelta(state, targetProv, 'pork_skewer', 250)).toBe(-1);
  });
});

describe('M&A Pricing, Share-Weighted Board Vote & Execution (AUM2-CHG-209)', () => {
  it('applies health pricing multipliers and NEG discount (2%/pt, capped at 20%)', () => {
    const baseState = makeCompanyState({ neg: 0 });
    const negState = makeCompanyState({ neg: 12 }); // capped at 20%
    const distressed = makeRival({ health: 'distressed', valuationThb: 10_000_000, totalBranches: 10 });
    const strong = makeRival({ health: 'strong', valuationThb: 10_000_000, totalBranches: 10 });

    const qDist = rivalAcquisitionQuote(baseState, distressed);
    const qStrong = rivalAcquisitionQuote(baseState, strong);
    const qNeg = rivalAcquisitionQuote(negState, distressed);

    expect(qDist.healthMultiplier).toBeGreaterThanOrEqual(0.7);
    expect(qDist.healthMultiplier).toBeLessThanOrEqual(0.9);
    expect(qStrong.healthMultiplier).toBeGreaterThanOrEqual(1.5);
    expect(qStrong.healthMultiplier).toBeLessThanOrEqual(2.0);
    expect(qDist.rebrandCostThb).toBe(10 * REBRAND_COST_PER_BRANCH_THB);
    expect(qNeg.negDiscountPct).toBe(20);
    expect(qNeg.priceThb).toBeLessThan(qDist.priceThb);
  });

  it('requires share-weighted Board vote > 50% and penalizes dissenting board members by -5 trust on override', () => {
    const conservative: Investor = {
      investorId: 'inv_1',
      name: 'คุณอนุรักษ์',
      gender: 'male',
      portraitId: 'm02',
      archetype: 'conservative',
      shares: 300_000,
      investedThb: 5_000_000,
      joinedDay: 1,
      trust: 60, // 60 - 25 (cash drain > 70% or strong) = 35 < 50 -> NO
    };
    const vc: Investor = {
      investorId: 'inv_2',
      name: 'คุณกล้าลุย',
      gender: 'female',
      portraitId: 'f02',
      archetype: 'vc',
      shares: 200_000,
      investedThb: 5_000_000,
      joinedDay: 1,
      trust: 45, // 45 + 25 = 70 >= 50 -> YES
    };

    // Case 1: CEO holds 500k + VC 200k = 700k > 500k (passes with 1 dissenter).
    const passState = makeCompanyState({
      founderShares: 500_000,
      investors: [conservative, vc],
      cashThb: 20_000_000,
    });
    passState.rivals = [makeRival({ rivalId: 'r_vote', health: 'strong', valuationThb: 10_000_000, totalBranches: 8 })];

    const votePass = evaluateMaBoardVote(passState, 'r_vote');
    expect(votePass.passed).toBe(true);
    expect(votePass.dissentingIds).toEqual(['inv_1']);

    const afterAcq = executeAcquisition(passState, 'r_vote', { mode: 'keep_sub_brand' }).state;
    const consAfter = afterAcq.company!.investors!.find((i) => i.investorId === 'inv_1')!;
    const vcAfter = afterAcq.company!.investors!.find((i) => i.investorId === 'inv_2')!;
    expect(consAfter.trust).toBe(60 - MA_DISSENT_TRUST_PENALTY);
    expect(vcAfter.trust).toBe(45);

    // Case 2: Dissenting conservative holds 60% (> 50%) -> Board rejects deal.
    const failState = makeCompanyState({
      founderShares: 400_000,
      investors: [{ ...conservative, shares: 600_000 }],
      cashThb: 20_000_000,
    });
    failState.rivals = [makeRival({ rivalId: 'r_block', health: 'strong', valuationThb: 10_000_000, totalBranches: 8 })];
    const voteFail = evaluateMaBoardVote(failState, 'r_block');
    expect(voteFail.passed).toBe(false);
    expect(checkExecuteAcquisition(failState, 'r_block', { mode: 'keep_sub_brand' })).toBe('board_rejected');
  });

  it('supports keep_sub_brand vs rebrand_merge and refuses cross-business rebrand', () => {
    const state = makeCompanyState({ cashThb: 200_000_000 });
    state.rivals = [
      makeRival({ rivalId: 'r_same', nameTh: 'ปิ้งทองสยาม', businessTypeId: 'pork_skewer', totalBranches: 6, branchCountByProvince: { 'TH-10': 6 } }),
      makeRival({ rivalId: 'r_coffee', nameTh: 'กาแฟดอยหลวง', businessTypeId: 'coffee', totalBranches: 5, branchCountByProvince: { 'TH-10': 5 } }),
    ];

    expect(checkExecuteAcquisition(state, 'r_coffee', { mode: 'rebrand_merge' })).toBe('business_mismatch');

    const kept = executeAcquisition(state, 'r_coffee', { mode: 'keep_sub_brand' });
    expect(subBrandsOf(kept.state).some((b) => b.nameTh === 'กาแฟดอยหลวง' && b.origin === 'acquired')).toBe(true);
    expect(kept.state.brandReputations?.[kept.result.brandKey]).toBe(360);

    const quoteSame = rivalAcquisitionQuote(kept.state, kept.state.rivals!.find((r) => r.rivalId === 'r_same')!);
    const cashBefore = kept.state.cashThb;
    const merged = executeAcquisition(kept.state, 'r_same', { mode: 'rebrand_merge' });
    expect(merged.result.totalCostThb).toBe(quoteSame.priceThb + 6 * REBRAND_COST_PER_BRANCH_THB);
    expect(merged.state.cashThb).toBe(cashBefore - merged.result.totalCostThb);
    expect(merged.result.brandKey).toBe('หมูปิ้งอั้ม');
    expect(totalManagedBranchesOf(merged.state)).toBe(11);
  });
});

describe('Managed Units HQ 1:3 Quota, 30-Day Integration, Rationalization & IPO Footprint (AUM2-CHG-209)', () => {
  it('enforces MANAGED_UNITS_PER_HQ_QUOTA = 3 (Lv.1 covers 30, Lv.5 covers 90) and lowers QC, sales and later stars when understaffed', () => {
    expect(MANAGED_UNITS_PER_HQ_QUOTA).toBe(3);

    // Lv.1 HQ staff has 10 branch quota (= 30 Managed Units at 1:3). With 5 owned + 15 managed -> 5 + 5 = 10 quota = 100%.
    const lv1State = makeCompanyState({ ownedBranches: 5, hqOpsLevel: 1, hqAccLevel: 1 });
    lv1State.rivals = [makeRival({ rivalId: 'r_15', totalBranches: 15, branchCountByProvince: { 'TH-10': 15 } })];
    const s1 = executeAcquisition(lv1State, 'r_15', { mode: 'keep_sub_brand' }).state;
    expect(managedUnitsHqStatus(s1).opsCapacity * MANAGED_UNITS_PER_HQ_QUOTA).toBe(30);
    expect(managedUnitsHqStatus(s1).hqCoveragePct).toBe(100);

    // Lv.5 HQ staff has 30 branch quota (= 90 Managed Units at 1:3). With 5 owned + 75 managed -> 5 + 25 = 30 quota = 100%.
    const lv5State = makeCompanyState({ ownedBranches: 5, hqOpsLevel: 5, hqAccLevel: 5 });
    lv5State.rivals = [makeRival({ rivalId: 'r_75', totalBranches: 75, branchCountByProvince: { 'TH-10': 75 } })];
    const s5 = executeAcquisition(lv5State, 'r_75', { mode: 'keep_sub_brand' }).state;
    expect(managedUnitsHqStatus(s5).opsCapacity * MANAGED_UNITS_PER_HQ_QUOTA).toBe(90);
    expect(managedUnitsHqStatus(s5).hqCoveragePct).toBe(100);

    // No HQ staff at all -> 0% coverage -> profit halved (0.5x) and brand rep drops.
    const unstaffed = makeCompanyState({ ownedBranches: 5 });
    unstaffed.rivals = [makeRival({ rivalId: 'r_un', totalBranches: 15, branchCountByProvince: { 'TH-10': 15 }, reputationScore: 360 })];
    const acquiredUnstaffed = executeAcquisition(unstaffed, 'r_un', { mode: 'keep_sub_brand' });
    const brandKey = acquiredUnstaffed.result.brandKey;
    expect(managedUnitsHqStatus(acquiredUnstaffed.state).hqCoveragePct).toBe(0);

    const staffed = makeCompanyState({ ownedBranches: 5, hqOpsLevel: 5, hqAccLevel: 5 });
    staffed.rivals = [makeRival({ rivalId: 'r_un', totalBranches: 15, branchCountByProvince: { 'TH-10': 15 }, reputationScore: 360 })];
    const acquiredStaffed = executeAcquisition(staffed, 'r_un', { mode: 'keep_sub_brand' });

    const repBefore = acquiredUnstaffed.state.brandReputations![brandKey];
    const sumUnstaffed = settleManagedUnitsDay(acquiredUnstaffed.state)!;
    const sumStaffed = settleManagedUnitsDay(acquiredStaffed.state)!;
    expect(sumUnstaffed.profitThb).toBeLessThan(sumStaffed.profitThb);
    // AUM2-CHG-214: a short head office lowers QC every day (80 -> 77 with no staff) instead of an instant star drop;
    // stars only fall once a group's QC is below 70.
    expect(sumUnstaffed.avgQcScore).toBe(77);
    expect(sumStaffed.avgQcScore).toBe(81);
    expect(acquiredUnstaffed.state.brandReputations![brandKey]).toBe(repBefore);
    for (let i = 0; i < 3; i++) settleManagedUnitsDay(acquiredUnstaffed.state);
    expect(acquiredUnstaffed.state.company!.managedUnits![0].qcScore).toBe(68);
    expect(acquiredUnstaffed.state.brandReputations![brandKey]).toBeLessThan(repBefore);
  });

  it('applies 70% integration profit for 30 days, restores 100% afterwards, and integrates with finishDay & net assets', () => {
    const state = makeCompanyState({ ownedBranches: 5, hqOpsLevel: 5, hqAccLevel: 5, cashThb: 100_000_000 });
    state.rivals = [makeRival({ rivalId: 'r_int', totalBranches: 15, branchCountByProvince: { 'TH-10': 15 } })];
    const netBefore = companyNetAssetsThb(state);
    const acq = executeAcquisition(state, 'r_int', { mode: 'keep_sub_brand' });
    const s = acq.state;
    expect(s.company!.managedUnits![0].integrationDaysLeft).toBe(MA_INTEGRATION_DAYS);
    // Net assets includes Managed Units estimated asset value.
    expect(companyNetAssetsThb(s)).toBeGreaterThan(netBefore - acq.result.totalCostThb);

    // Day 1 of integration: 70% profit factor via finishDay.
    const day1 = finishDay(s);
    expect(day1.result.managedUnits).toBeDefined();
    expect(day1.result.managedUnits!.totalBranches).toBe(15);
    expect(day1.result.managedUnits!.profitThb).toBeGreaterThan(0);
    expect(day1.state.company!.managedUnits![0].integrationDaysLeft).toBe(MA_INTEGRATION_DAYS - 1);

    // Compare integration day vs post-integration day on identical day/weather.
    const postIntState = structuredClone(s);
    postIntState.company!.managedUnits![0].integrationDaysLeft = 0;
    const duringInt = settleManagedUnitsDay(structuredClone(s))!;
    const afterInt = settleManagedUnitsDay(postIntState)!;
    expect(duringInt.profitThb).toBeLessThan(afterInt.profitThb);
    expect(duringInt.profitThb / afterInt.profitThb).toBeCloseTo(0.7, 1);

    // Rationalize reduces and removes groups cleanly.
    const gid = s.company!.managedUnits![0].groupId;
    const cut = rationalizeManagedUnits(s, gid, 5);
    expect(cut.result.remainingInGroup).toBe(10);
    const closedAll = rationalizeManagedUnits(cut.state, gid, 10);
    expect(closedAll.result.remainingInGroup).toBe(0);
    expect(closedAll.state.company!.managedUnits).toBeUndefined();
  });

  it('excludes Managed Units from IPO branch-count thresholds (mai >= 30, SET >= 100) while counting them in total footprint', () => {
    const state = makeCompanyState({ ownedBranches: 5, hqOpsLevel: 5, hqAccLevel: 5, cashThb: 500_000_000 });
    state.rivals = [
      makeRival({
        rivalId: 'r_big',
        totalBranches: 200,
        branchCountByProvince: { 'TH-10': 100, [PROVINCES[1].provinceId]: 100 },
        valuationThb: 50_000_000,
      }),
    ];
    const acquired = executeAcquisition(state, 'r_big', { mode: 'keep_sub_brand' }).state;

    const fp = companyBranchFootprint(acquired);
    expect(fp.ownedBranches).toBe(5);
    expect(fp.managedBranches).toBe(200);
    expect(fp.totalBranches).toBe(205);
    expect(fp.meetsMaiOwnedBranches).toBe(false);
    expect(fp.meetsSetOwnedBranches).toBe(false);

    // Existing mai IPO eligibility also counts owned branches only (5 < 30).
    const mai = checkMaiEligibility(acquired);
    expect(mai.branchCount).toBe(5);
    expect(mai.items.find((i) => i.id === 'scale')!.passed).toBe(false);
  });

  it('stays backward-compatible with old saves missing state.rivals and company.subBrands', () => {
    const state = makeCompanyState();
    delete state.rivals;
    delete state.company!.subBrands;
    expect(rivalChainsOf(state).length).toBeGreaterThanOrEqual(25);
    const brands = subBrandsOf(state);
    expect(brands.length).toBe(1);
    expect(brands[0].origin).toBe('owned');
  });
});
