// Thai franchise (AUM2-CHG-215): a brand with enough stars, own branches and an operations department can take
// franchise buyers. Buyers open 1–5 branches at each month end (up to the player's cap); the company earns an entry fee
// per new branch and a daily royalty on franchise sales. Branches are kept as `brand × province` groups with a QC score.
import {
  FRANCHISE_DATA,
  FRANCHISE_ENTRY_FEE_THB,
  FRANCHISE_MAX_MONTHLY_CAP,
  FRANCHISE_ROYALTY_PCT,
  FRANCHISE_UNLOCK,
} from '../config';
import type {
  BranchDayResult,
  FranchiseDaySummary,
  FranchiseGroup,
  FranchiseProgram,
  FranchiseState,
  GameState,
} from '../state';
import { allBranches } from './branches';
import { mixSeed } from './demand';
import { deptEffectiveLevel } from './hqDept';
import { PROVINCES } from './marketAreas';
import { roundHalfUp } from './math';
import { provinceWeatherEventFactor } from './ma';
import { brandQc, franchiseGroupQc, stepFranchiseQc } from './qc';
import { branchBrandKey, brandReputationOf, normalizeBrandKey } from './reputation';
import { createRng } from './rng';
import { provinceSlotCap } from './rivals';
import { cloneState, postLedger, takeId, type Step } from './step';

const FRANCHISE_SEED = 0x46524e43; // "FRNC"

export type FranchiseRefusal = 'no_company' | 'requirements' | 'already_open' | 'not_open' | 'no_group' | 'day_running';

export class FranchiseError extends Error {
  constructor(public readonly reason: FranchiseRefusal) {
    super(`Franchise action refused: ${reason}`);
  }
}

export function franchiseOf(state: GameState): FranchiseState | undefined {
  return state.company?.franchise;
}

export function franchiseProgramOf(state: GameState, brandKey: string): FranchiseProgram | undefined {
  const key = normalizeBrandKey(brandKey);
  return franchiseOf(state)?.programs.find((p) => normalizeBrandKey(p.brandKey) === key);
}

export function franchiseGroupsOf(state: GameState, brandKey?: string): FranchiseGroup[] {
  const groups = franchiseOf(state)?.groups ?? [];
  if (brandKey == null) return groups.filter((g) => g.branchCount > 0);
  const key = normalizeBrandKey(brandKey);
  return groups.filter((g) => g.branchCount > 0 && normalizeBrandKey(g.brandKey) === key);
}

/** Business type of a brand: from its own branches first, else from the company's Sub-Brand list. */
function brandBusinessTypeId(state: GameState, brandKey: string): string | null {
  const key = normalizeBrandKey(brandKey);
  const own = allBranches(state).find((b) => branchBrandKey(b) === key);
  if (own) return own.businessTypeId;
  const sub = state.company?.subBrands?.find((b) => normalizeBrandKey(b.brandKey) === key);
  return sub?.businessTypeId ?? null;
}

export interface FranchiseEligibility {
  brandReputation: number;
  ownBranches: number;
  operationsLevel: number;
  meetsStars: boolean;
  meetsBranches: boolean;
  meetsOperations: boolean;
  ok: boolean;
}

/** The three unlock rules for one brand: 3.5 stars or more, 10 own branches or more, operations level 2 or more. */
export function franchiseEligibility(state: GameState, brandKey: string): FranchiseEligibility {
  const key = normalizeBrandKey(brandKey);
  const brandReputation = brandReputationOf(state, key);
  const ownBranches = allBranches(state).filter((b) => branchBrandKey(b) === key).length;
  const operationsLevel = state.company ? deptEffectiveLevel(state, 'operations') : 0;
  const meetsStars = brandReputation >= FRANCHISE_UNLOCK.minBrandReputation;
  const meetsBranches = ownBranches >= FRANCHISE_UNLOCK.minOwnBranches;
  const meetsOperations = operationsLevel >= FRANCHISE_UNLOCK.minOperationsLevel;
  return {
    brandReputation,
    ownBranches,
    operationsLevel,
    meetsStars,
    meetsBranches,
    meetsOperations,
    ok: state.company != null && meetsStars && meetsBranches && meetsOperations,
  };
}

function ensureFranchise(state: GameState): FranchiseState {
  const co = state.company!;
  co.franchise ??= { programs: [], groups: [] };
  return co.franchise;
}

/** Open a brand to franchise buyers (needs the three unlock rules). New branches arrive at the next month end. */
export function openFranchiseProgram(input: GameState, brandKey: string): Step<FranchiseProgram> {
  if (!input.company) throw new FranchiseError('no_company');
  if (input.today != null) throw new FranchiseError('day_running');
  if (franchiseProgramOf(input, brandKey)) throw new FranchiseError('already_open');
  if (!franchiseEligibility(input, brandKey).ok) throw new FranchiseError('requirements');
  const state = cloneState(input);
  const program: FranchiseProgram = {
    brandKey: normalizeBrandKey(brandKey),
    openedDay: state.day,
    monthlyCap: FRANCHISE_DATA.defaultMonthlyCap,
  };
  ensureFranchise(state).programs.push(program);
  postLedger(state, { type: 'franchise_program_opened', brandKey: program.brandKey });
  return { state, result: program };
}

/** Most new franchise branches per month for a brand, 0..5 (0 stops new buyers; existing branches keep going). */
export function setFranchiseMonthlyCap(input: GameState, brandKey: string, cap: number): Step<FranchiseProgram> {
  if (!franchiseProgramOf(input, brandKey)) throw new FranchiseError('not_open');
  const state = cloneState(input);
  const program = franchiseProgramOf(state, brandKey)!;
  program.monthlyCap = Math.max(0, Math.min(FRANCHISE_MAX_MONTHLY_CAP, Math.round(cap)));
  return { state, result: program };
}

/** End the franchise contracts of one province group: its branches leave the brand and pay no more royalty. */
export function cancelFranchiseGroup(input: GameState, groupId: string): Step<{ branches: number }> {
  if (input.today != null) throw new FranchiseError('day_running');
  const group = franchiseOf(input)?.groups.find((g) => g.groupId === groupId);
  if (!group) throw new FranchiseError('no_group');
  const state = cloneState(input);
  const fr = ensureFranchise(state);
  fr.groups = fr.groups.filter((g) => g.groupId !== groupId);
  postLedger(state, { type: 'franchise_cancelled', groupId, brandKey: group.brandKey, branches: group.branchCount });
  return { state, result: { branches: group.branchCount } };
}

/** How many branches franchise buyers would open this month end for a brand before the player's cap (1..5). */
export function franchiseMonthlyDemand(state: GameState, brandKey: string): number {
  const w = FRANCHISE_DATA.growthWeights;
  const rep = brandReputationOf(state, brandKey);
  const qc = brandQc(state, brandKey) ?? w.qcFrom;
  const repPart = Math.max(0, Math.min(1, (rep - w.reputationFrom) / (w.reputationTo - w.reputationFrom)));
  const qcPart = Math.max(0, Math.min(1, (qc - w.qcFrom) / (w.qcTo - w.qcFrom)));
  const score = repPart * w.reputationWeight + qcPart * w.qcWeight;
  const span = FRANCHISE_DATA.monthlyNewMax - FRANCHISE_DATA.monthlyNewMin;
  return Math.min(FRANCHISE_DATA.monthlyNewMax, FRANCHISE_DATA.monthlyNewMin + Math.floor(span * score + 1e-9));
}

/** New branches a brand gets at the coming month end: demand capped by the player, 0 while the rules are not met. */
export function franchiseNextMonthBranches(state: GameState, brandKey: string): number {
  const program = franchiseProgramOf(state, brandKey);
  if (!program || program.monthlyCap <= 0) return 0;
  if (!franchiseEligibility(state, brandKey).ok) return 0;
  return Math.min(program.monthlyCap, franchiseMonthlyDemand(state, brandKey));
}

/**
 * Record today's own-branch sales per brand (daily closing): [revenue, open branches]. Branches that did not open add
 * nothing; brands with no own branch any more are dropped; at most `lookbackDays` rows per brand.
 */
export function recordOwnBranchSalesDay(
  state: GameState,
  rows: readonly Pick<BranchDayResult, 'branchId' | 'opened' | 'revenueThb'>[],
): void {
  const keep = FRANCHISE_DATA.sales.lookbackDays;
  const brandOf = new Map<string, string>();
  for (const b of allBranches(state)) brandOf.set(b.branchId, branchBrandKey(b));
  const today = new Map<string, [number, number]>();
  for (const r of rows) {
    if (!r.opened) continue;
    const key = brandOf.get(r.branchId);
    if (!key) continue;
    const cur = today.get(key) ?? [0, 0];
    today.set(key, [cur[0] + Math.max(0, r.revenueThb), cur[1] + 1]);
  }
  const live = new Set(brandOf.values());
  const map: Record<string, [number, number][]> = {};
  for (const [key, days] of Object.entries(state.ownSalesDays ?? {})) {
    if (live.has(key)) map[key] = days;
  }
  for (const [key, row] of today) map[key] = [...(map[key] ?? []), row].slice(-keep);
  state.ownSalesDays = Object.keys(map).length > 0 ? map : undefined;
}

/** Average daily sales of one own branch of the brand over the recorded days, or null before the first open day. */
export function ownBranchAvgDailySalesThb(state: GameState, brandKey: string): number | null {
  const days = state.ownSalesDays?.[normalizeBrandKey(brandKey)];
  if (!days || days.length === 0) return null;
  const revenue = days.reduce((s, d) => s + d[0], 0);
  const openings = days.reduce((s, d) => s + d[1], 0);
  return openings > 0 ? revenue / openings : null;
}

/** One franchise branch's sales per day before weather and QC: own-branch average × 70% (or the fallback). */
export function franchiseBaseSalesThb(state: GameState, brandKey: string): number {
  const cfg = FRANCHISE_DATA.sales;
  const own = ownBranchAvgDailySalesThb(state, brandKey);
  return own == null ? cfg.fallbackDailySalesPerBranchThb : (own * cfg.shareOfOwnBranchPct) / 100;
}

/** One franchise branch's sales per day: base × weather/event factor × QC ÷ 100. */
export function franchiseBranchSalesThb(state: GameState, group: FranchiseGroup, withEnvironment = true): number {
  const env = withEnvironment ? provinceWeatherEventFactor(state, group.provinceId) : 1;
  return franchiseBaseSalesThb(state, group.brandKey) * env * (franchiseGroupQc(group) / 100);
}

/** Estimated royalty per day for a brand's current franchise branches. */
export function franchiseRoyaltyPerDayThb(state: GameState, brandKey: string): number {
  return roundHalfUp(
    franchiseGroupsOf(state, brandKey).reduce(
      (s, g) => s + g.branchCount * franchiseBranchSalesThb(state, g, false) * (FRANCHISE_ROYALTY_PCT / 100),
      0,
    ),
  );
}

/** Pick a province for a new franchise branch, weighted by its number of Market Areas (bigger provinces more often). */
function pickProvince(rng: ReturnType<typeof createRng>): string {
  const total = PROVINCES.reduce((s, p) => s + provinceSlotCap(p.provinceId), 0);
  let roll = rng.next() * total;
  for (const p of PROVINCES) {
    roll -= provinceSlotCap(p.provinceId);
    if (roll < 0) return p.provinceId;
  }
  return PROVINCES[PROVINCES.length - 1].provinceId;
}

/** Month end: franchise buyers open new branches; returns how many opened and the entry fees earned. */
function openMonthlyFranchiseBranches(state: GameState): { newBranches: number; entryFeesThb: number } {
  const fr = franchiseOf(state);
  if (!fr || fr.programs.length === 0) return { newBranches: 0, entryFeesThb: 0 };
  let newBranches = 0;
  fr.programs.forEach((program, index) => {
    const count = franchiseNextMonthBranches(state, program.brandKey);
    if (count <= 0) return;
    const businessTypeId = brandBusinessTypeId(state, program.brandKey);
    if (!businessTypeId) return;
    const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, FRANCHISE_SEED, index));
    for (let i = 0; i < count; i++) {
      const provinceId = pickProvince(rng);
      const existing = fr.groups.find((g) => g.brandKey === program.brandKey && g.provinceId === provinceId);
      if (existing) {
        // New branches arrive at the starting score: the group's QC becomes the branch-weighted average.
        const qc = franchiseGroupQc(existing);
        const start = franchiseGroupQc({ ...existing, qcScore: undefined });
        existing.qcScore = Math.round(((qc * existing.branchCount + start) / (existing.branchCount + 1)) * 10) / 10;
        existing.branchCount += 1;
      } else {
        fr.groups.push({
          groupId: takeId(state, 'fr'),
          brandKey: program.brandKey,
          businessTypeId,
          provinceId,
          branchCount: 1,
          firstOpenedDay: state.day,
          qcScore: franchiseGroupQc({ qcScore: undefined } as FranchiseGroup),
        });
      }
    }
    newBranches += count;
    postLedger(state, { type: 'franchise_opened', brandKey: program.brandKey, branches: count });
  });
  return { newBranches, entryFeesThb: newBranches * FRANCHISE_ENTRY_FEE_THB };
}

/**
 * Daily closing for Thai franchise (mutates the cloned state): QC step, royalty on today's franchise sales, then at month
 * end the new branches and their entry fees. Credits the company's cash and returns the day's summary (null if none).
 */
export function settleFranchiseDay(state: GameState, monthEnd: boolean): FranchiseDaySummary | null {
  const fr = franchiseOf(state);
  if (!state.company || !fr || (fr.groups.length === 0 && fr.programs.length === 0)) return null;

  const avgQcScore = stepFranchiseQc(state);
  let totalBranches = 0;
  let salesThb = 0;
  for (const g of fr.groups) {
    if (g.branchCount <= 0) continue;
    totalBranches += g.branchCount;
    salesThb += g.branchCount * franchiseBranchSalesThb(state, g);
  }
  salesThb = roundHalfUp(salesThb);
  const royaltyThb = roundHalfUp((salesThb * FRANCHISE_ROYALTY_PCT) / 100);
  const opened = monthEnd ? openMonthlyFranchiseBranches(state) : { newBranches: 0, entryFeesThb: 0 };
  if (totalBranches === 0 && opened.newBranches === 0) return null;

  state.cashThb += royaltyThb + opened.entryFeesThb;
  postLedger(state, {
    type: 'franchise_income',
    totalBranches,
    salesThb,
    royaltyThb,
    entryFeesThb: opened.entryFeesThb,
    newBranches: opened.newBranches,
  });
  return {
    totalBranches: totalBranches + opened.newBranches,
    salesThb,
    royaltyThb,
    entryFeesThb: opened.entryFeesThb,
    newBranches: opened.newBranches,
    ...(avgQcScore != null ? { avgQcScore } : {}),
  };
}
