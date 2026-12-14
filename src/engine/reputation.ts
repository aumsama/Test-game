// Two-Tier Reputation System (AUM2-CHG-203): Branch Reputation + Brand Reputation (1.0 ★ – 5.0 ★).
// Organic star rating (100..500, default 250 = 2.5 ★) maps linearly to demand.ts reputation (-30..+50),
// while keeping hype/decor bonuses (equipment, Influencer, Brand Investor +5, 14-day Brand Launch) separate.
import type {
  Branch,
  BranchReputationDaySummary,
  DayReport,
  GameState,
  ReputationReasonTag,
} from '../state';
import { allBranches } from './branches';
import { deptEffectiveLevel, isCovered } from './hqDept';
import { marketingReputationBonus } from './marketing';
import { roundHalfUp } from './math';
import { equipmentEffects } from './upgrade';

export const REP_MIN = 100; // 1.00 ★
export const REP_MAX = 500; // 5.00 ★
export const REP_DEFAULT = 250; // 2.50 ★
export const REP_DIMINISHING_THRESHOLD = 400; // 4.00 ★
export const REP_DAILY_MAX_GAIN = 8; // +0.08 ★
export const REP_DAILY_MAX_LOSS = 20; // -0.20 ★
export const BRAND_DAILY_MAX_STEP = 3; // ±0.03 ★
export const BRAND_WEIGHT_PCT = 30; // 70% Branch + 30% Brand when >= 2 open branches share brandKey
const BRAND_WEIGHT_LOOKBACK_DAYS = 7;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundSymmetric(value: number): number {
  if (value === 0) return 0;
  return value > 0 ? roundHalfUp(value) : -roundHalfUp(-value);
}

/** Canonical brand key: trim, lowercase, collapse internal whitespace; falls back to 'default'. */
export function normalizeBrandKey(raw: string): string {
  const cleaned = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  return cleaned || 'default';
}

/** Canonical brand key for a branch, supporting legacy saves without an explicit `brandKey`. */
export function branchBrandKey(branch: Branch): string {
  if (branch.brandKey && branch.brandKey.trim()) return normalizeBrandKey(branch.brandKey);
  return normalizeBrandKey(branch.brandLaunch?.brandName || branch.shopName || branch.businessTypeId);
}

/** Organic branch reputation score clamped to [100, 500], defaulting to 250 (2.5 ★). */
export function branchReputationOf(branch: Branch): number {
  if (branch.reputationScore == null || !Number.isFinite(branch.reputationScore)) return REP_DEFAULT;
  return clamp(Math.round(branch.reputationScore), REP_MIN, REP_MAX);
}

/** Organic brand reputation score clamped to [100, 500], defaulting to 250 (2.5 ★). */
export function brandReputationOf(state: GameState, brandKey: string): number {
  const key = normalizeBrandKey(brandKey);
  const raw = state.brandReputations?.[key];
  if (raw == null || !Number.isFinite(raw)) return REP_DEFAULT;
  return clamp(Math.round(raw), REP_MIN, REP_MAX);
}

/** Number of currently open branches in the career sharing `brandKey`. */
export function brandBranchCount(state: GameState, brandKey: string): number {
  const key = normalizeBrandKey(brandKey);
  let count = 0;
  for (const b of allBranches(state)) {
    if (branchBrandKey(b) === key) count += 1;
  }
  return count;
}

/**
 * Effective organic star score (100..500) for a branch:
 * - 1 open branch in the brand: 100% branch score.
 * - >= 2 open branches in the same brand: 70% branch score + 30% brand score.
 */
export function effectiveStarsScore(state: GameState, branch: Branch = state.branch): number {
  const branchScore = branchReputationOf(branch);
  const key = branchBrandKey(branch);
  if (brandBranchCount(state, key) <= 1) return branchScore;
  const brandScore = brandReputationOf(state, key);
  return clamp(
    roundHalfUp((branchScore * (100 - BRAND_WEIGHT_PCT) + brandScore * BRAND_WEIGHT_PCT) / 100),
    REP_MIN,
    REP_MAX,
  );
}

/**
 * Convert an organic star score (100..500) into the demand.ts reputation modifier (-30..+50):
 * 100 (1.0 ★) -> -30%, 250 (2.5 ★) -> 0%, 400 (4.0 ★) -> +30%, 500 (5.0 ★) -> +50%.
 */
export function starsToDemandReputation(score: number): number {
  const clamped = clamp(score, REP_MIN, REP_MAX);
  return roundSymmetric((clamped - REP_DEFAULT) / 5);
}

/**
 * Total effective reputation fed into demand.ts (`100 + reputation`):
 * organic two-tier star effect + separate hype/decor bonuses (Influencer, Brand Investor +5,
 * 14-day Brand Launch 0..+10, rear-counter/shelf reputation equipment).
 */
export function totalEffectiveReputation(state: GameState): number {
  return (
    starsToDemandReputation(effectiveStarsScore(state)) +
    marketingReputationBonus(state) +
    equipmentEffects(state).reputation
  );
}

/** Format a 100..500 reputation score as a 1-decimal star string (e.g. "2.5", "4.3"). */
export function formatStars(score: number): string {
  return (clamp(score, REP_MIN, REP_MAX) / 100).toFixed(1);
}

/** Yesterday's reputation summary for one specific branch (handles both single-branch and multi-branch reports). */
export function branchYesterdayReputation(
  report: DayReport | null | undefined,
  branchId: string,
): BranchReputationDaySummary | null {
  if (!report) return null;
  if (report.branches) {
    const br = report.branches.find((b) => b.branchId === branchId);
    return br?.reputation ?? null;
  }
  return report.reputation ?? null;
}

export interface DailyRepInput {
  opened: boolean;
  unitsSold: number;
  unfulfilledUnits: number;
  stockOutUnits: number;
  failedUnits: number;
  noSeatUnits: number;
  waitedCustomers: number;
  /** Average setPriceThb / referencePriceThb across today's open menu entries (null if none). */
  avgPriceRatio: number | null;
  /** Branch's organic reputation score before today's closing (100..500). */
  beforeScore: number;
  /** Effective onboarded HQ Operations level covering this branch (0 when uncovered, 1..5 otherwise). */
  opsShieldLevel: number;
}

export interface DailyRepResult {
  before: number;
  after: number;
  delta: number;
  reasons: ReputationReasonTag[];
}

/**
 * Compute one branch's daily organic reputation change from today's service performance.
 * Pure helper — no side effects on state.
 */
export function computeBranchDailyRepDelta(input: DailyRepInput): DailyRepResult {
  const before = clamp(Math.round(input.beforeScore), REP_MIN, REP_MAX);
  const totalUnits = input.unitsSold + input.unfulfilledUnits;
  if (!input.opened || totalUnits <= 0) {
    return { before, after: before, delta: 0, reasons: [] };
  }

  const contributors: { tag: ReputationReasonTag; impact: number }[] = [];

  // Positive side (AUM2-CHG-205 rebalanced against game's natural 5%–10% error rate & peak-hour rushes)
  const fulfillmentRate = input.unitsSold / totalUnits;
  let rawGain = 0;
  if (fulfillmentRate >= 0.85) {
    rawGain += 4;
    contributors.push({ tag: 'high_fulfillment', impact: 4 });
  } else if (fulfillmentRate >= 0.75) {
    rawGain += 2;
    contributors.push({ tag: 'high_fulfillment', impact: 2 });
  } else if (fulfillmentRate >= 0.65 && input.stockOutUnits === 0) {
    rawGain += 1;
    contributors.push({ tag: 'high_fulfillment', impact: 1 });
  }
  if (input.avgPriceRatio != null && input.avgPriceRatio <= 1.15) {
    rawGain += 1;
    contributors.push({ tag: 'fair_price', impact: 1 });
  }
  let gain = rawGain;
  if (before >= REP_DIMINISHING_THRESHOLD && rawGain > 0) {
    gain = Math.max(1, Math.floor(rawGain * 0.5));
  }
  gain = Math.min(REP_DAILY_MAX_GAIN, gain);

  // Negative side (AUM2-CHG-205 / CHG-207: 3% natural error tolerance matching 2.5%+2.5% base rates, 15% rush-hour cap-miss tolerance, -3 overpriced penalty)
  const failedRate = input.failedUnits / totalUnits;
  const stockOutRate = input.stockOutUnits / totalUnits;
  const noSeatRate = input.noSeatUnits / totalUnits;
  const capMissUnits = Math.max(0, input.unfulfilledUnits - input.stockOutUnits - input.failedUnits - input.noSeatUnits);
  const capMissRate = capMissUnits / totalUnits;

  const failedLoss = roundHalfUp(Math.max(0, failedRate - 0.03) * 28);
  const stockOutLoss = roundHalfUp(stockOutRate * 24);
  const capMissLoss = roundHalfUp(Math.max(0, capMissRate - 0.15) * 10);
  const noSeatLoss = roundHalfUp(noSeatRate * 8);
  const waitLoss = Math.min(4, Math.floor(Math.max(0, input.waitedCustomers) / 5));
  const overpricedLoss = input.avgPriceRatio != null && input.avgPriceRatio > 1.35 ? 3 : 0;

  if (failedLoss > 0) contributors.push({ tag: 'failed_order', impact: failedLoss });
  if (stockOutLoss > 0) contributors.push({ tag: 'stockout', impact: stockOutLoss });
  if (capMissLoss > 0) contributors.push({ tag: 'capacity_miss', impact: capMissLoss });
  if (noSeatLoss > 0) contributors.push({ tag: 'no_seat', impact: noSeatLoss });
  if (waitLoss > 0) contributors.push({ tag: 'long_wait', impact: waitLoss });
  if (overpricedLoss > 0) contributors.push({ tag: 'overpriced', impact: overpricedLoss });

  const rawLoss = failedLoss + stockOutLoss + capMissLoss + noSeatLoss + waitLoss + overpricedLoss;
  let loss = rawLoss;
  const opsLevel = clamp(Math.floor(input.opsShieldLevel), 0, 5);
  if (opsLevel > 0 && rawLoss > 0) {
    const shielded = roundHalfUp(rawLoss * (1 - 0.05 * opsLevel));
    const saved = rawLoss - shielded;
    if (saved > 0) contributors.push({ tag: 'hq_ops_shield', impact: saved });
    loss = shielded;
  }
  loss = Math.min(REP_DAILY_MAX_LOSS, loss);

  const delta = clamp(gain - loss, -REP_DAILY_MAX_LOSS, REP_DAILY_MAX_GAIN);
  const after = clamp(before + delta, REP_MIN, REP_MAX);

  contributors.sort((a, b) => b.impact - a.impact);
  const reasons = contributors.slice(0, 3).map((c) => c.tag);
  return { before, after, delta, reasons };
}

/** Onboarded HQ Operations shield level (0..5) covering a given branch. */
export function branchOpsShieldLevel(state: GameState, branchId: string): number {
  if (!state.company) return 0;
  if (!isCovered(state, 'operations', branchId)) return 0;
  return deptEffectiveLevel(state, 'operations', true);
}

/** Total units sold by a branch across the last 7 days (inclusive of `day`). */
function totalUnits7dOf(branch: Branch, day: number): number {
  let total = 0;
  for (const entry of branch.recentUnits ?? []) {
    if (entry.day <= day - BRAND_WEIGHT_LOOKBACK_DAYS || entry.day > day) continue;
    for (const u of Object.values(entry.units)) {
      if (u > 0) total += u;
    }
  }
  return total;
}

/**
 * Update `state.brandReputations` once at daily closing after every open branch has updated `reputationScore`.
 * - Single-branch brand: brand score syncs 1:1 with that branch's score.
 * - Multi-branch brand (>= 2 open branches): moves 10% toward the 7-day volume-weighted average (min ±1 when |diff| >= 5),
 *   capped at ±3 (±0.03 ★) per day.
 */
export function updateBrandReputations(state: GameState): void {
  const groups = new Map<string, Branch[]>();
  for (const branch of allBranches(state)) {
    const key = branchBrandKey(branch);
    const list = groups.get(key);
    if (list) list.push(branch);
    else groups.set(key, [branch]);
  }
  if (groups.size === 0) return;
  const map = (state.brandReputations ??= {});
  for (const [key, branches] of groups) {
    if (branches.length === 1) {
      map[key] = branchReputationOf(branches[0]);
      continue;
    }
    let weightedSum = 0;
    let totalWeight = 0;
    for (const b of branches) {
      const w = Math.max(1, totalUnits7dOf(b, state.day));
      weightedSum += branchReputationOf(b) * w;
      totalWeight += w;
    }
    const target = roundHalfUp(weightedSum / Math.max(1, totalWeight));
    const current = brandReputationOf(state, key);
    const diff = target - current;
    if (diff === 0) {
      map[key] = current;
      continue;
    }
    let step = clamp(roundSymmetric(diff * 0.1), -BRAND_DAILY_MAX_STEP, BRAND_DAILY_MAX_STEP);
    if (step === 0 && Math.abs(diff) >= 5) {
      step = Math.sign(diff);
    }
    map[key] = clamp(current + step, REP_MIN, REP_MAX);
  }
}

/** Pull a branch's organic reputation halfway back toward neutral 250 (2.5 ★) on relocation. */
export function relocatedBranchReputation(branch: Branch): number {
  return clamp(roundHalfUp((branchReputationOf(branch) + REP_DEFAULT) / 2), REP_MIN, REP_MAX);
}
