// Multi-Brand (Sub-Brand), M&A Board Voting, Acquisition Execution & Managed Units engine (AUM2-CHG-209).
import {
  IPO_MIN_OWNED_BRANCHES_MAI,
  IPO_MIN_OWNED_BRANCHES_SET,
  MA_DISSENT_TRUST_PENALTY,
  MA_INTEGRATION_DAYS,
  MA_INTEGRATION_PROFIT_FACTOR,
  QC_START_MANAGED_UNITS,
  businessOf,
} from '../config';
import type {
  GameState,
  ManagedUnitGroup,
  ManagedUnitsDaySummary,
  RivalChain,
  SubBrand,
} from '../state';
import { allBranches, dayStarted } from './branches';
import { PLAYER_HOLDER_ID } from './company';
import { activeEvents, provinceWeather } from './events';
import { adjustInvestorTrust } from './hqDept';
import { boardMembers } from './investors';
import { logisticsRegionOf } from './logistics';
import { globalHqQuotaStatus, managedGroupQc, stepManagedUnitsQc } from './qc';
import { roundHalfUp } from './math';
import {
  branchBrandKey,
  brandReputationOf,
  normalizeBrandKey,
} from './reputation';
import {
  ensureRivalChains,
  managedUnitsAssetValueThb,
  rivalAcquisitionQuote,
  rivalChainsOf,
  rivalStarRevenueMultiplier,
  type AcquisitionQuote,
} from './rivals';
export { managedUnitsAssetValueThb };
import { cloneState, postLedger, takeId, type Step } from './step';

export type MaMode = 'keep_sub_brand' | 'rebrand_merge';

export type MaRefusal =
  | 'no_company'
  | 'selling'
  | 'rival_not_found'
  | 'rival_not_active'
  | 'board_rejected'
  | 'insufficient_cash'
  | 'business_mismatch'
  | 'group_not_found'
  | 'invalid_close_count';

export class MaError extends Error {
  constructor(public readonly reason: MaRefusal) {
    super(`M&A action refused: ${reason}`);
  }
}

export type MaVoteReasonCode =
  | 'growth_support'
  | 'brand_high_stars'
  | 'brand_low_stars'
  | 'cash_drain'
  | 'price_expensive'
  | 'bargain_deal'
  | 'hq_ready'
  | 'hq_short'
  | 'trust_support'
  | 'trust_caution';

export interface MaBoardMemberVote {
  investorId: string;
  investorName: string;
  archetype: string;
  shares: number;
  vote: 'yes' | 'no';
  score: number;
  reasonCode: MaVoteReasonCode;
}

export interface MaBoardVoteSummary {
  passed: boolean;
  yesShares: number;
  noShares: number;
  totalVotingShares: number;
  yesPct: number;
  dissentingIds: string[];
  votes: MaBoardMemberVote[];
}

export interface ManagedUnitsHqStatus {
  ownedBranches: number;
  managedBranches: number;
  managedQuota: number;
  franchiseBranches: number;
  franchiseQuota: number;
  requiredQuota: number;
  opsCapacity: number;
  accCapacity: number;
  opsCoverage: number;
  accCoverage: number;
  hqCoverageRatio: number;
  hqCoveragePct: number;
}

export interface CompanyBranchFootprint {
  ownedBranches: number;
  managedBranches: number;
  totalBranches: number;
  ownedRegions: number;
  totalRegions: number;
  meetsMaiOwnedBranches: boolean;
  meetsSetOwnedBranches: boolean;
}

export interface AcquisitionResult {
  rivalId: string;
  rivalNameTh: string;
  mode: MaMode;
  brandKey: string;
  branchesAcquired: number;
  totalCostThb: number;
  dissentingCount: number;
  quote: AcquisitionQuote;
}

function founderSharesOf(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  return co.shareholders
    .filter((h) => h.holderId === PLAYER_HOLDER_ID)
    .reduce((sum, h) => sum + h.shares, 0);
}

/** Read-only list of Managed Unit groups on the company. */
export function managedUnitsOf(state: GameState): readonly ManagedUnitGroup[] {
  return state.company?.managedUnits ?? [];
}

/** Total Managed Unit branch count across all sub-brands and provinces. */
export function totalManagedBranchesOf(state: GameState): number {
  return managedUnitsOf(state).reduce((s, g) => s + g.branchCount, 0);
}

/**
 * Synced list of Sub-Brands owned by the company:
 * - Includes existing `company.subBrands` (owned + acquired).
 * - Automatically seeds any owned brand from open branches' `brandKey` for backward compatibility and new branches.
 */
export function subBrandsOf(state: GameState): SubBrand[] {
  const co = state.company;
  if (!co) return [];
  const list: SubBrand[] = [...(co.subBrands ?? [])];
  const seen = new Set(list.map((b) => b.brandKey));
  for (const branch of allBranches(state)) {
    const key = branchBrandKey(branch);
    if (seen.has(key)) continue;
    seen.add(key);
    const nameTh = branch.brandLaunch?.brandName || branch.shopName || businessOf(branch.businessTypeId).text.name;
    list.push({
      brandKey: key,
      nameTh,
      businessTypeId: branch.businessTypeId,
      origin: 'owned',
      createdDay: co.foundedDay,
    });
  }
  return list;
}

/** Materialize and return `company.subBrands` in place on a cloned state. */
export function ensureSubBrands(state: GameState): SubBrand[] {
  const co = state.company;
  if (!co) return [];
  co.subBrands = subBrandsOf(state);
  return co.subBrands;
}

/** Owned primary sub-brands that match a given businessTypeId (eligible targets for `rebrand_merge`). */
export function rebrandTargetsForBusiness(state: GameState, businessTypeId: string): SubBrand[] {
  return subBrandsOf(state).filter((b) => b.businessTypeId === businessTypeId);
}

/**
 * HQ Operations & Accounting capacity check for owned branches + Managed Units (1 HQ quota = 3 Managed Units).
 * Pass `extraManagedBranches > 0` to preview post-M&A coverage.
 */
export function managedUnitsHqStatus(state: GameState, extraManagedBranches = 0): ManagedUnitsHqStatus {
  // AUM2-CHG-214: one head office quota for every kind of branch lives in qc.ts; this keeps the Managed Units view.
  const q = globalHqQuotaStatus(state, extraManagedBranches);
  const base = {
    ownedBranches: q.ownedBranches,
    managedBranches: q.managedBranches,
    managedQuota: q.managedQuota,
    franchiseBranches: q.franchiseBranches,
    franchiseQuota: q.franchiseQuota,
    requiredQuota: q.requiredQuota,
    opsCapacity: q.opsCapacity,
    accCapacity: q.accCapacity,
  };
  if (q.managedBranches === 0 && q.franchiseBranches === 0) {
    return { ...base, opsCoverage: 1, accCoverage: 1, hqCoverageRatio: 1, hqCoveragePct: 100 };
  }
  return {
    ...base,
    opsCoverage: q.opsCoverage,
    accCoverage: q.accCoverage,
    hqCoverageRatio: q.coverageRatio,
    hqCoveragePct: q.coveragePct,
  };
}

/** Convenience ratio `[0, 1]` for HQ coverage of Managed Units (1 when no Managed Units exist). */
export function managedUnitsHqCoverageRatio(state: GameState, extraManagedBranches = 0): number {
  return managedUnitsHqStatus(state, extraManagedBranches).hqCoverageRatio;
}

/**
 * Portfolio & IPO branch footprint helper:
 * - `ownedBranches` and `ownedRegions` count player-operated branches ONLY.
 * - Managed Units NEVER count toward IPO branch-count thresholds (`mai >= 30`, `SET >= 100`).
 */
export function companyBranchFootprint(state: GameState): CompanyBranchFootprint {
  const owned = allBranches(state);
  const ownedBranches = owned.length;
  const managedBranches = totalManagedBranchesOf(state);

  const ownedRegionSet = new Set<string>();
  for (const b of owned) ownedRegionSet.add(logisticsRegionOf(b.provinceId));

  const totalRegionSet = new Set<string>(ownedRegionSet);
  for (const g of managedUnitsOf(state)) totalRegionSet.add(g.region || logisticsRegionOf(g.provinceId));

  return {
    ownedBranches,
    managedBranches,
    totalBranches: ownedBranches + managedBranches,
    ownedRegions: ownedRegionSet.size,
    totalRegions: totalRegionSet.size,
    meetsMaiOwnedBranches: ownedBranches >= IPO_MIN_OWNED_BRANCHES_MAI,
    meetsSetOwnedBranches: ownedBranches >= IPO_MIN_OWNED_BRANCHES_SET,
  };
}

/**
 * Evaluate the mandatory share-weighted Board of Directors vote for acquiring `rivalId`.
 * - Passes strictly when `yesShares > totalVotingShares / 2`.
 * - Auto-passes when the company has 0 board members (100% founder-controlled).
 */
export function evaluateMaBoardVote(state: GameState, rivalId: string): MaBoardVoteSummary {
  const co = state.company;
  const rival = rivalChainsOf(state).find((r) => r.rivalId === rivalId);
  if (!co || !rival) {
    return {
      passed: false,
      yesShares: 0,
      noShares: 0,
      totalVotingShares: 0,
      yesPct: 0,
      dissentingIds: [],
      votes: [],
    };
  }

  const founderShares = founderSharesOf(state);
  const board = boardMembers(co);
  if (board.length === 0) {
    return {
      passed: true,
      yesShares: founderShares,
      noShares: 0,
      totalVotingShares: founderShares,
      yesPct: 100,
      dissentingIds: [],
      votes: [],
    };
  }

  const quote = rivalAcquisitionQuote(state, rival);
  const postHqCoverage = managedUnitsHqCoverageRatio(state, rival.totalBranches);
  let yesShares = founderShares;
  let noShares = 0;
  const votes: MaBoardMemberVote[] = [];
  const dissentingIds: string[] = [];

  for (const inv of board) {
    let score = inv.trust;
    let reasonCode: MaVoteReasonCode = inv.trust >= 50 ? 'trust_support' : 'trust_caution';

    if (inv.archetype === 'growth' || inv.archetype === 'vc') {
      score += 25;
      reasonCode = 'growth_support';
    } else if (inv.archetype === 'brand') {
      if (rival.reputationScore >= 350) {
        score += 20;
        reasonCode = 'brand_high_stars';
      } else if (rival.reputationScore < 250) {
        score -= 15;
        reasonCode = 'brand_low_stars';
      }
    } else if (inv.archetype === 'conservative' || inv.archetype === 'dividend') {
      if (quote.priceThb > state.cashThb * 0.7) {
        score -= 25;
        reasonCode = 'cash_drain';
      } else if (rival.health === 'strong') {
        score -= 25;
        reasonCode = 'price_expensive';
      } else if (rival.health === 'distressed') {
        score += 15;
        reasonCode = 'bargain_deal';
      }
    } else if (inv.archetype === 'supply_chain' || inv.archetype === 'digital' || inv.archetype === 'people') {
      if (postHqCoverage >= 0.8) {
        score += 10;
        reasonCode = 'hq_ready';
      } else if (postHqCoverage < 0.5) {
        score -= 15;
        reasonCode = 'hq_short';
      }
    }

    const vote: 'yes' | 'no' = score >= 50 ? 'yes' : 'no';
    if (vote === 'yes') {
      yesShares += inv.shares;
    } else {
      noShares += inv.shares;
      dissentingIds.push(inv.investorId);
    }

    votes.push({
      investorId: inv.investorId,
      investorName: inv.name,
      archetype: inv.archetype,
      shares: inv.shares,
      vote,
      score,
      reasonCode,
    });
  }

  const totalVotingShares = founderShares + board.reduce((s, inv) => s + inv.shares, 0);
  const passed = totalVotingShares > 0 && yesShares > totalVotingShares / 2;
  const yesPct = totalVotingShares > 0 ? Math.round((yesShares / totalVotingShares) * 1000) / 10 : 0;

  return {
    passed,
    yesShares,
    noShares,
    totalVotingShares,
    yesPct,
    dissentingIds,
    votes,
  };
}

/** Validate whether the company can execute an M&A acquisition right now. */
export function checkExecuteAcquisition(
  state: GameState,
  rivalId: string,
  opts: { mode: MaMode; targetBrandKey?: string },
): MaRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';

  const rival = rivalChainsOf(state).find((r) => r.rivalId === rivalId);
  if (!rival) return 'rival_not_found';
  if (rival.status !== 'active' || rival.totalBranches <= 0) return 'rival_not_active';

  if (opts.mode === 'rebrand_merge') {
    const candidates = rebrandTargetsForBusiness(state, rival.businessTypeId);
    const chosen = opts.targetBrandKey
      ? candidates.find((b) => b.brandKey === normalizeBrandKey(opts.targetBrandKey!))
      : candidates[0];
    if (!chosen || chosen.businessTypeId !== rival.businessTypeId) return 'business_mismatch';
  }

  const quote = rivalAcquisitionQuote(state, rival);
  const totalCost = opts.mode === 'rebrand_merge' ? quote.totalWithRebrandThb : quote.priceThb;
  if (state.cashThb < totalCost) return 'insufficient_cash';

  const vote = evaluateMaBoardVote(state, rivalId);
  if (!vote.passed) return 'board_rejected';

  return null;
}

function uniqueAcquiredBrandKey(existing: readonly SubBrand[], rival: RivalChain): string {
  const base = normalizeBrandKey(rival.nameTh);
  const used = new Set(existing.map((b) => b.brandKey));
  if (!used.has(base)) return base;
  return normalizeBrandKey(`${base}_${rival.rivalId}`);
}

/**
 * Execute an M&A acquisition of a rival chain:
 * - Deducts acquisition cash (+ rebrand fee if merging into an existing same-business brand).
 * - Applies `-5 trust` to every dissenting board member.
 * - Marks rival `acquired` (reducing local competitor pressure by -1 in its provinces).
 * - Creates/updates `SubBrand` and adds `ManagedUnitGroup` rows per province with 30-day integration.
 */
export function executeAcquisition(
  input: GameState,
  rivalId: string,
  opts: { mode: MaMode; targetBrandKey?: string },
): Step<AcquisitionResult> {
  const refusal = checkExecuteAcquisition(input, rivalId, opts);
  if (refusal) throw new MaError(refusal);

  const vote = evaluateMaBoardVote(input, rivalId);
  const state = cloneState(input);
  const co = state.company!;
  const rivals = ensureRivalChains(state);
  const rival = rivals.find((r) => r.rivalId === rivalId)!;
  const quote = rivalAcquisitionQuote(state, rival);
  const totalCostThb = opts.mode === 'rebrand_merge' ? quote.totalWithRebrandThb : quote.priceThb;

  state.cashThb -= totalCostThb;
  rival.status = 'acquired';
  rival.acquiredDay = state.day;

  if (vote.dissentingIds.length > 0) {
    const dissentSet = new Set(vote.dissentingIds);
    adjustInvestorTrust(co, (inv) => (dissentSet.has(inv.investorId) ? -MA_DISSENT_TRUST_PENALTY : 0));
  }

  const subBrands = ensureSubBrands(state);
  let brandKey: string;
  if (opts.mode === 'keep_sub_brand') {
    brandKey = uniqueAcquiredBrandKey(subBrands, rival);
    subBrands.push({
      brandKey,
      nameTh: rival.nameTh,
      businessTypeId: rival.businessTypeId,
      origin: 'acquired',
      createdDay: state.day,
      sourceRivalId: rival.rivalId,
    });
    (state.brandReputations ??= {})[brandKey] = rival.reputationScore;
  } else {
    const candidates = subBrands.filter((b) => b.businessTypeId === rival.businessTypeId);
    const target = opts.targetBrandKey
      ? candidates.find((b) => b.brandKey === normalizeBrandKey(opts.targetBrandKey!)) ?? candidates[0]
      : candidates[0];
    brandKey = target.brandKey;
  }

  const groups: ManagedUnitGroup[] = [...(co.managedUnits ?? [])];
  for (const [provinceId, count] of Object.entries(rival.branchCountByProvince)) {
    if (count <= 0) continue;
    groups.push({
      groupId: takeId(state, 'mu'),
      brandKey,
      businessTypeId: rival.businessTypeId,
      provinceId,
      region: logisticsRegionOf(provinceId),
      branchCount: count,
      baseDailyRevenuePerBranchThb: rival.baseDailyRevenuePerBranchThb,
      netMarginPct: rival.netMarginPct,
      acquiredDay: state.day,
      integrationDaysLeft: MA_INTEGRATION_DAYS,
      sourceRivalId: rival.rivalId,
      qcScore: QC_START_MANAGED_UNITS,
    });
  }
  co.managedUnits = groups.length > 0 ? groups : undefined;

  postLedger(state, {
    type: 'ma_acquisition',
    rivalId: rival.rivalId,
    mode: opts.mode,
    brandKey,
    branches: rival.totalBranches,
    totalCostThb,
    dissentingCount: vote.dissentingIds.length,
  });

  return {
    state,
    result: {
      rivalId: rival.rivalId,
      rivalNameTh: rival.nameTh,
      mode: opts.mode,
      brandKey,
      branchesAcquired: rival.totalBranches,
      totalCostThb,
      dissentingCount: vote.dissentingIds.length,
      quote,
    },
  };
}

/** Validate closing `closeCount` branches in a ManagedUnitGroup. */
export function checkRationalizeManagedUnits(state: GameState, groupId: string, closeCount: number): MaRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const group = (state.company.managedUnits ?? []).find((g) => g.groupId === groupId);
  if (!group) return 'group_not_found';
  if (!Number.isInteger(closeCount) || closeCount < 1 || closeCount > group.branchCount) return 'invalid_close_count';
  return null;
}

/** Close `closeCount` branches in a ManagedUnitGroup to reduce HQ load or cut underperforming provinces. */
export function rationalizeManagedUnits(
  input: GameState,
  groupId: string,
  closeCount: number,
): Step<{ closedCount: number; remainingInGroup: number }> {
  const refusal = checkRationalizeManagedUnits(input, groupId, closeCount);
  if (refusal) throw new MaError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const groups = [...(co.managedUnits ?? [])];
  const idx = groups.findIndex((g) => g.groupId === groupId);
  const target = groups[idx];
  const remaining = target.branchCount - closeCount;

  if (remaining <= 0) {
    groups.splice(idx, 1);
  } else {
    groups[idx] = { ...target, branchCount: remaining };
  }
  co.managedUnits = groups.length > 0 ? groups : undefined;

  postLedger(state, {
    type: 'managed_units_closed',
    groupId,
    brandKey: target.brandKey,
    provinceId: target.provinceId,
    closedCount: closeCount,
  });

  return { state, result: { closedCount: closeCount, remainingInGroup: Math.max(0, remaining) } };
}

/** Weather + active regional/country event factor for a province's Managed Units (`0.80..1.20`). */
export function provinceWeatherEventFactor(state: GameState, provinceId: string): number {
  let factor = 1.0;
  const weather = provinceWeather(state, provinceId);
  if (weather === 'heavy_rain' || weather === 'thunderstorm' || weather === 'storm' || weather === 'typhoon') {
    factor -= 0.1;
  } else if (weather === 'drizzle') {
    factor -= 0.04;
  } else if (weather === 'sunny' || weather === 'hot') {
    factor += 0.03;
  }

  for (const ev of activeEvents(state, state.day, { provinceId, branchId: '' })) {
    if (ev.id === 'economy_boom' || ev.id === 'tourism_boom' || ev.id === 'festival_week' || ev.id === 'food_festival') {
      factor += 0.08;
    } else if (ev.id === 'economy_downturn' || ev.id === 'recession' || ev.id === 'flood') {
      factor -= 0.1;
    }
  }

  return Math.max(0.8, Math.min(1.2, factor));
}

/**
 * Daily closing settlement for all `ManagedUnitGroup` rows (mutates cloned `state` in place):
 * - AUM2-CHG-214: first moves every group's store standard score (QC) by head office coverage and lets low-QC groups
 *   pull their brand's stars down (qc.ts), replacing the old instant profit cut and star drop for a short head office.
 * - Revenue per `Sub-Brand × Province` group is scaled by its QC (QC 80 sells 80% of normal).
 * - Applies 30-day `70%` integration factor and decrements `integrationDaysLeft`.
 * - Credits net profit directly to `state.cashThb` and posts one compact `managed_units_income` ledger entry.
 */
export function settleManagedUnitsDay(state: GameState): ManagedUnitsDaySummary | null {
  const co = state.company;
  const groups = co?.managedUnits;
  if (!co || !groups || groups.length === 0) return null;

  const hqStatus = managedUnitsHqStatus(state);
  const avgQcScore = stepManagedUnitsQc(state);

  let totalBranches = 0;
  let totalRevenueThb = 0;
  let totalProfitThb = 0;
  const byBrand: Record<string, [number, number]> = {};

  for (const g of groups) {
    if (g.branchCount <= 0) continue;
    const rep = brandReputationOf(state, g.brandKey);
    const starMult = rivalStarRevenueMultiplier(rep);
    const envFactor = provinceWeatherEventFactor(state, g.provinceId);
    const rev = roundHalfUp(g.branchCount * g.baseDailyRevenuePerBranchThb * starMult * envFactor * (managedGroupQc(g) / 100));
    const integrationFactor = g.integrationDaysLeft > 0 ? MA_INTEGRATION_PROFIT_FACTOR : 1.0;
    const profit = roundHalfUp(rev * (g.netMarginPct / 100) * integrationFactor);

    totalBranches += g.branchCount;
    totalRevenueThb += rev;
    totalProfitThb += profit;
    const cur = byBrand[g.brandKey] ?? [0, 0];
    byBrand[g.brandKey] = [cur[0] + rev, cur[1] + profit];
    if (g.integrationDaysLeft > 0) g.integrationDaysLeft = Math.max(0, g.integrationDaysLeft - 1);
  }

  if (totalBranches <= 0) return null;

  state.cashThb += totalProfitThb;

  const summary: ManagedUnitsDaySummary = {
    totalBranches,
    revenueThb: totalRevenueThb,
    profitThb: totalProfitThb,
    hqCoveragePct: hqStatus.hqCoveragePct,
    ...(avgQcScore != null ? { avgQcScore } : {}),
    byBrand,
  };

  postLedger(state, {
    type: 'managed_units_income',
    totalBranches,
    revenueThb: totalRevenueThb,
    profitThb: totalProfitThb,
    hqCoveragePct: hqStatus.hqCoveragePct,
  });

  return summary;
}
