// Store standard score (QC) and the one head office quota for every kind of branch (AUM2-CHG-214).
// QC is 0..100 for branches the player does not run by hand (Managed Units, Thai franchise; overseas markets later).
// The player's own branches keep no stored QC: it is read from their last 7 days of cooked or served wrong units.
import { CERT_RULES, INTL_DATA, countryOf, QC_DATA, QC_HQ_QUOTA, QC_MAX, QC_MIN, QC_START_MANAGED_UNITS } from '../config';
import type { BranchDayResult, FranchiseGroup, GameState, ManagedUnitGroup } from '../state';
import { allBranches } from './branches';
import { accountingCapacity } from './hqDept';
import { roundHalfUp } from './math';
import { REP_MIN, branchBrandKey, brandReputationOf, normalizeBrandKey } from './reputation';

function clampQc(value: number): number {
  return Math.max(QC_MIN, Math.min(QC_MAX, value));
}

/** QC kept to one decimal so daily changes like 1.2 are not lost and saves stay short. */
function roundQc(value: number): number {
  return Math.round(clampQc(value) * 10) / 10;
}

// ---------------------------------------------------------------------------
// One head office quota for every kind of branch (proposal part 5)
// ---------------------------------------------------------------------------

export interface GlobalHqQuotaStatus {
  ownedBranches: number;
  managedBranches: number;
  franchiseBranches: number;
  /** Quota each kind of branch needs (rounded up per kind). Overseas kinds come in later work. */
  ownedQuota: number;
  managedQuota: number;
  franchiseQuota: number;
  /** AUM2-CHG-220: overseas branches by entry model and their quota (own company 1:3, joint venture 1:5, master 1:8). */
  intlBranches: number;
  intlQuota: number;
  requiredQuota: number;
  opsCapacity: number;
  accCapacity: number;
  opsCoverage: number;
  accCoverage: number;
  /** The lower of operations and accounting coverage, 0..1. */
  coverageRatio: number;
  coveragePct: number;
}

function quotaFor(branches: number, perUnit: number): number {
  return branches > 0 ? Math.ceil(branches / perUnit) : 0;
}

/** Managed Unit branches without importing ma.ts (ma.ts depends on this module). */
function managedBranchCount(state: GameState): number {
  return (state.company?.managedUnits ?? []).reduce((s, g) => s + Math.max(0, g.branchCount), 0);
}

/** Overseas branches per entry model (AUM2-CHG-220), read straight from the save. */
export function intlBranchesByModel(state: GameState): Record<'master_franchise' | 'joint_venture' | 'direct_subsidiary', number> {
  const out = { master_franchise: 0, joint_venture: 0, direct_subsidiary: 0 };
  for (const op of state.company?.international?.operations ?? []) out[op.model] += Math.max(0, op.branchCount);
  return out;
}

/** Thai franchise branches (AUM2-CHG-215). */
export function franchiseBranchCount(state: GameState): number {
  return (state.company?.franchise?.groups ?? []).reduce((s, g) => s + Math.max(0, g.branchCount), 0);
}

/**
 * Head office quota the whole company needs: own branches 1:1, Managed Units 1:3 (later Thai franchise 1:5,
 * overseas own company 1:3, joint venture 1:5, master franchise 1:8), checked against operations and accounting.
 */
export function globalHqQuotaStatus(
  state: GameState,
  extraManagedBranches = 0,
  extraFranchiseBranches = 0,
): GlobalHqQuotaStatus {
  const ownedBranches = allBranches(state).length;
  const managedBranches = managedBranchCount(state) + Math.max(0, extraManagedBranches);
  const franchiseBranches = franchiseBranchCount(state) + Math.max(0, extraFranchiseBranches);
  const ownedQuota = quotaFor(ownedBranches, QC_HQ_QUOTA.owned);
  const managedQuota = quotaFor(managedBranches, QC_HQ_QUOTA.managedUnits);
  const franchiseQuota = quotaFor(franchiseBranches, QC_HQ_QUOTA.thaiFranchise);
  const intl = intlBranchesByModel(state);
  const intlQuota =
    quotaFor(intl.direct_subsidiary, QC_HQ_QUOTA.intlDirect) +
    quotaFor(intl.joint_venture, QC_HQ_QUOTA.intlJointVenture) +
    quotaFor(intl.master_franchise, QC_HQ_QUOTA.intlMasterFranchise);
  const intlBranches = intl.direct_subsidiary + intl.joint_venture + intl.master_franchise;
  const requiredQuota = ownedQuota + managedQuota + franchiseQuota + intlQuota;
  const opsCapacity = accountingCapacity(state, 'operations');
  const accCapacity = accountingCapacity(state, 'accounting');
  const opsCoverage = requiredQuota > 0 ? Math.min(1, opsCapacity / requiredQuota) : 1;
  const accCoverage = requiredQuota > 0 ? Math.min(1, accCapacity / requiredQuota) : 1;
  const coverageRatio = Math.max(0, Math.min(opsCoverage, accCoverage));
  return {
    ownedBranches,
    managedBranches,
    franchiseBranches,
    ownedQuota,
    managedQuota,
    franchiseQuota,
    intlBranches,
    intlQuota,
    requiredQuota,
    opsCapacity,
    accCapacity,
    opsCoverage,
    accCoverage,
    coverageRatio,
    coveragePct: Math.round(coverageRatio * 100),
  };
}

// ---------------------------------------------------------------------------
// Stored QC for groups (Managed Units now)
// ---------------------------------------------------------------------------

/** A Managed Unit group's QC; groups from before AUM2-CHG-214 start at the Managed Units starting score. */
export function managedGroupQc(group: ManagedUnitGroup): number {
  if (group.qcScore == null || !Number.isFinite(group.qcScore)) return QC_START_MANAGED_UNITS;
  return roundQc(group.qcScore);
}

/** Today's QC change for one group: +1 when head office covers every quota, else -3 x the missing share (x1.5 strict). */
export function dailyQcDelta(coverageRatio: number, strict = false, iso: IsoQcModifiers = NO_ISO): number {
  if (coverageRatio >= 1) return QC_DATA.dailyGainWhenCovered + iso.extraGain;
  const loss = QC_DATA.dailyLossPerShortfall * (1 - Math.max(0, coverageRatio)) * iso.lossFactor;
  return -(strict ? loss * QC_DATA.strictCountryLossMultiplier : loss);
}

/** ISO 9001 (AUM2-CHG-216): +1 QC per covered day and 25% slower loss for stored-QC groups. */
export interface IsoQcModifiers {
  extraGain: number;
  lossFactor: number;
}
const NO_ISO: IsoQcModifiers = { extraGain: 0, lossFactor: 1 };

/** ISO 9001 modifiers when the company holds it active or under warning (read straight from the save, no cycle). */
export function isoQcModifiersOf(state: GameState): IsoQcModifiers {
  const r = state.company?.certifications?.find((c) => c.certId === 'iso_9001');
  if (!r || (r.status !== 'active' && r.status !== 'probation')) return NO_ISO;
  const rule = CERT_RULES.iso_9001;
  return { extraGain: rule.extraQcGainPerDay, lossFactor: 1 - rule.qcLossReductionPct / 100 };
}

/** Next QC after today's change. */
export function nextQc(current: number, coverageRatio: number, strict = false, iso: IsoQcModifiers = NO_ISO): number {
  return roundQc(current + dailyQcDelta(coverageRatio, strict, iso));
}

/** Brand reputation points a group's QC takes away per day at full weight (0 when QC is 70 or more). */
export function qcBrandDragPerDay(qc: number): number {
  for (const step of QC_DATA.brandDrag) {
    if (qc < step.below) return step.dropPerDay;
  }
  return 0;
}

/** A Thai franchise group's QC; groups without a stored score start at the franchise starting score (AUM2-CHG-215). */
export function franchiseGroupQc(group: FranchiseGroup): number {
  if (group.qcScore == null || !Number.isFinite(group.qcScore)) return QC_DATA.startScore.thaiFranchise;
  return roundQc(group.qcScore);
}

/** Every branch of each brand: own + Managed Units + Thai franchise (weights a group's brand drag). */
export function brandBranchTotals(state: GameState): Map<string, number> {
  const map = new Map<string, number>();
  const add = (key: string, n: number) => map.set(key, (map.get(key) ?? 0) + n);
  for (const b of allBranches(state)) add(branchBrandKey(b), 1);
  for (const g of state.company?.managedUnits ?? []) if (g.branchCount > 0) add(normalizeBrandKey(g.brandKey), g.branchCount);
  for (const g of state.company?.franchise?.groups ?? []) {
    if (g.branchCount > 0) add(normalizeBrandKey(g.brandKey), g.branchCount);
  }
  for (const op of state.company?.international?.operations ?? []) {
    if (op.branchCount > 0) add(normalizeBrandKey(op.brandKey), op.branchCount);
  }
  return map;
}

interface QcGroupLike {
  brandKey: string;
  branchCount: number;
  qcScore?: number;
}

/**
 * Move each group's QC by today's coverage, then lower each brand's reputation by its low-QC groups weighted by their
 * share of all the brand's branches. Returns the branch-weighted average QC after the change, or null with no groups.
 */
function stepGroupsQc<G extends QcGroupLike>(
  state: GameState,
  groups: readonly G[],
  currentQc: (g: G) => number,
  coverage: number,
  totals: Map<string, number>,
  strictOf: (g: G) => boolean = () => false,
  dragOf: (g: G, qc: number) => number = (_g, qc) => qcBrandDragPerDay(qc),
): number | null {
  const dragByBrand = new Map<string, number>();
  const iso = isoQcModifiersOf(state);
  let qcBranchSum = 0;
  let branchSum = 0;
  for (const g of groups) {
    if (g.branchCount <= 0) continue;
    g.qcScore = nextQc(currentQc(g), coverage, strictOf(g), iso);
    qcBranchSum += g.qcScore * g.branchCount;
    branchSum += g.branchCount;
    const drag = dragOf(g, g.qcScore);
    if (drag > 0) {
      const key = normalizeBrandKey(g.brandKey);
      const brandTotal = totals.get(key) ?? 0;
      if (brandTotal > 0) dragByBrand.set(key, (dragByBrand.get(key) ?? 0) + (drag * g.branchCount) / brandTotal);
    }
  }
  for (const [key, drag] of dragByBrand) {
    const drop = roundHalfUp(drag);
    if (drop <= 0) continue;
    const map = (state.brandReputations ??= {});
    map[key] = Math.max(REP_MIN, brandReputationOf(state, key) - drop);
  }
  return branchSum > 0 ? roundQc(qcBranchSum / branchSum) : null;
}

/**
 * Daily closing step for Managed Unit QC (mutates the cloned state): moves every group's QC by today's head office
 * coverage, then lowers each brand's reputation by its low-QC groups, weighted by their share of the brand's branches.
 * Returns the branch-weighted average QC of all groups after the change, or null when there are none.
 */
export function stepManagedUnitsQc(state: GameState): number | null {
  const groups = state.company?.managedUnits;
  if (!groups || groups.length === 0) return null;
  const coverage = globalHqQuotaStatus(state).coverageRatio;
  return stepGroupsQc(state, groups, managedGroupQc, coverage, brandBranchTotals(state));
}

/** Daily closing step for Thai franchise QC (AUM2-CHG-215); same rule as Managed Units. */
export function stepFranchiseQc(state: GameState): number | null {
  const groups = state.company?.franchise?.groups;
  if (!groups || groups.length === 0) return null;
  const coverage = globalHqQuotaStatus(state).coverageRatio;
  return stepGroupsQc(state, groups, franchiseGroupQc, coverage, brandBranchTotals(state));
}

/**
 * Daily closing step for overseas market QC (AUM2-CHG-220): only markets that are selling move. Strict countries lose
 * 1.5x faster; Japan treats QC below 80 like below 70 and doubles the brand drag.
 */
export function stepIntlQc(state: GameState): number | null {
  const ops = (state.company?.international?.operations ?? []).filter((op) => op.setupDaysLeft <= 0);
  if (ops.length === 0) return null;
  const coverage = globalHqQuotaStatus(state).coverageRatio;
  const jp = INTL_DATA.japan;
  return stepGroupsQc(
    state,
    ops,
    (op) => op.qcScore,
    coverage,
    brandBranchTotals(state),
    (op) => countryOf(op.countryId).strictQc,
    (op, qc) => {
      if (countryOf(op.countryId).trait !== 'japan_qc_extremes' || qc >= jp.dragQcBelow) return qcBrandDragPerDay(qc);
      return Math.max(qcBrandDragPerDay(qc), QC_DATA.brandDrag[QC_DATA.brandDrag.length - 1].dropPerDay) * jp.dragMultiplier;
    },
  );
}

// ---------------------------------------------------------------------------
// Own branches: QC read from cooked or served wrong units of the last 7 days
// ---------------------------------------------------------------------------

/** QC from an off-standard share: 100 - 2 x (cooked or served wrong %). */
export function ownQcFromCounts(madeUnits: number, wrongUnits: number): number | null {
  if (madeUnits <= 0) return null;
  const offStandardPct = (wrongUnits / madeUnits) * 100;
  return roundQc(QC_MAX - QC_DATA.ownBranches.offStandardMultiplier * offStandardPct);
}

/**
 * Record today's own-branch counts per brand (daily closing). A branch that did not open adds nothing; a brand with
 * no open branch today keeps its earlier rows. Brands with no own branch any more are dropped, so the map stays small.
 */
export function recordOwnBranchQcDay(
  state: GameState,
  rows: readonly Pick<BranchDayResult, 'branchId' | 'opened' | 'unitsSold' | 'failedUnits'>[],
): void {
  const keep = QC_DATA.ownBranches.lookbackDays;
  const brandOf = new Map<string, string>();
  for (const b of allBranches(state)) brandOf.set(b.branchId, branchBrandKey(b));
  const today = new Map<string, [number, number]>();
  for (const r of rows) {
    if (!r.opened) continue;
    const key = brandOf.get(r.branchId);
    if (!key) continue;
    const wrong = Math.max(0, r.failedUnits ?? 0);
    const made = Math.max(0, r.unitsSold) + wrong;
    const cur = today.get(key) ?? [0, 0];
    today.set(key, [cur[0] + made, cur[1] + wrong]);
  }
  const live = new Set(brandOf.values());
  const map: Record<string, [number, number][]> = {};
  for (const [key, days] of Object.entries(state.ownQcDays ?? {})) {
    if (live.has(key)) map[key] = days;
  }
  for (const [key, counts] of today) {
    map[key] = [...(map[key] ?? []), counts].slice(-keep);
  }
  state.ownQcDays = Object.keys(map).length > 0 ? map : undefined;
}

/** The player's own branches' QC for one brand over the last 7 recorded days, or null before the first sale. */
export function ownBranchesQc(state: GameState, brandKey: string): number | null {
  const days = state.ownQcDays?.[normalizeBrandKey(brandKey)];
  if (!days || days.length === 0) return null;
  const made = days.reduce((s, d) => s + d[0], 0);
  const wrong = days.reduce((s, d) => s + d[1], 0);
  return ownQcFromCounts(made, wrong);
}

/**
 * A brand's QC: branch-weighted average of its own branches (read from the last 7 days) and its stored-QC groups.
 * Null when the brand has no number yet (no own sales recorded and no groups).
 */
export function brandQc(state: GameState, brandKey: string): number | null {
  const key = normalizeBrandKey(brandKey);
  let sum = 0;
  let weight = 0;
  const own = ownBranchesQc(state, key);
  if (own != null) {
    const ownCount = allBranches(state).filter((b) => branchBrandKey(b) === key).length;
    if (ownCount > 0) {
      sum += own * ownCount;
      weight += ownCount;
    }
  }
  for (const g of state.company?.managedUnits ?? []) {
    if (g.branchCount <= 0 || normalizeBrandKey(g.brandKey) !== key) continue;
    sum += managedGroupQc(g) * g.branchCount;
    weight += g.branchCount;
  }
  for (const g of state.company?.franchise?.groups ?? []) {
    if (g.branchCount <= 0 || normalizeBrandKey(g.brandKey) !== key) continue;
    sum += franchiseGroupQc(g) * g.branchCount;
    weight += g.branchCount;
  }
  for (const op of state.company?.international?.operations ?? []) {
    if (op.branchCount <= 0 || normalizeBrandKey(op.brandKey) !== key) continue;
    sum += op.qcScore * op.branchCount;
    weight += op.branchCount;
  }
  return weight > 0 ? roundQc(sum / weight) : null;
}

/** Display tone for a QC number. */
export function qcTone(qc: number): 'good' | 'normal' | 'bad' {
  if (qc >= QC_DATA.display.goodFrom) return 'good';
  if (qc < QC_DATA.display.warnBelow) return 'bad';
  return 'normal';
}
