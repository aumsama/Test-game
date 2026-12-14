// National Rival Chains engine across 77 provinces / ~7,000 Market Area slots (AUM2-CHG-209).
import {
  BUSINESS_IDS,
  DAYS_PER_YEAR,
  INFLATION_ANNUAL_RATE_PCT,
  LOGISTICS_REGIONS,
  MA_RULES,
  RIVAL_HEALTH_CONFIG,
  RIVAL_NAME_POOLS,
  RIVAL_TIERS,
  RIVALS_DATA,
  type RivalHealth,
  type RivalTier,
} from '../config';
import type { GameState, RivalChain } from '../state';
import { calendarDate } from './calendar';
import { mixSeed } from './demand';
import { inflationMultiplier } from './inflation';
import { logisticsRegionOf } from './logistics';
import { PROVINCES, provinceAreaCount, type Province } from './marketAreas';
import { roundHalfUp } from './math';
import { effectiveStarsScore } from './reputation';
import { createRng, type Rng } from './rng';

const RIVAL_GEN_SEED = 0x5217a1;
const RIVAL_STEP_SEED = 0x5217a2;

const PROVINCE_BY_ID: ReadonlyMap<string, Province> = new Map(PROVINCES.map((p) => [p.provinceId, p]));

const PROVINCES_BY_REGION: ReadonlyMap<string, readonly Province[]> = (() => {
  const map = new Map<string, Province[]>();
  for (const r of LOGISTICS_REGIONS) map.set(r.id, []);
  for (const p of PROVINCES) {
    const rid = logisticsRegionOf(p.provinceId);
    const list = map.get(rid);
    if (list) list.push(p);
    else map.set(rid, [p]);
  }
  return map;
})();

const REGION_IDS: readonly string[] = LOGISTICS_REGIONS.map((r) => r.id);

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function hashText(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Real Market Area slot cap for a province (at least 1). */
export function provinceSlotCap(provinceId: string): number {
  const p = PROVINCE_BY_ID.get(provinceId);
  if (!p) return 1;
  return Math.max(1, Math.floor(provinceAreaCount(p)));
}

/** Revenue multiplier from an organic brand star rating (100..500 -> 0.70..1.30). */
export function rivalStarRevenueMultiplier(reputationScore: number): number {
  const clamped = clamp(reputationScore, 100, 500);
  return 0.7 + ((clamped - 100) / 400) * 0.6;
}

/** Estimated book asset value of company Managed Units (included in company net assets and valuation). */
export function managedUnitsAssetValueThb(state: GameState): number {
  const groups = state.company?.managedUnits;
  if (!groups || groups.length === 0) return 0;
  const baseAsset = RIVAL_TIERS.provincial.assetPerBranchThb;
  let total = 0;
  for (const g of groups) {
    const revScale = Math.max(1, g.baseDailyRevenuePerBranchThb / 4000);
    total += roundHalfUp(g.branchCount * baseAsset * Math.min(2.5, revScale));
  }
  return total;
}

/** Company-consistent valuation for a rival chain: branch assets + annualized net profit × tier P/E. */
export function computeRivalValuationThb(
  rival: Pick<RivalChain, 'tier' | 'totalBranches' | 'baseDailyRevenuePerBranchThb' | 'netMarginPct' | 'reputationScore'>,
  day = 1,
): number {
  if (rival.totalBranches <= 0) return 0;
  const tierCfg = RIVAL_TIERS[rival.tier];
  const assetValue = rival.totalBranches * tierCfg.assetPerBranchThb * inflationMultiplier(day);
  const starMult = rivalStarRevenueMultiplier(rival.reputationScore);
  const dailyProfit = rival.totalBranches * rival.baseDailyRevenuePerBranchThb * starMult * (rival.netMarginPct / 100);
  const annualProfit = Math.max(0, dailyProfit * DAYS_PER_YEAR);
  return Math.max(0, roundHalfUp(assetValue + annualProfit * tierCfg.peMultiple));
}

function pickInitialHealth(rng: Rng): RivalHealth {
  const w = RIVAL_HEALTH_CONFIG.initialWeights;
  const total = w.strong + w.stable + w.distressed;
  let roll = rng.int(0, Math.max(1, total) - 1);
  if (roll < w.strong) return 'strong';
  roll -= w.strong;
  if (roll < w.stable) return 'stable';
  return 'distressed';
}

function buildRivalName(rng: Rng, businessTypeId: string, tier: RivalTier, usedNames: Set<string>, seq: number): string {
  const pool = RIVAL_NAME_POOLS.byBusiness[businessTypeId] ?? RIVAL_NAME_POOLS.byBusiness.pork_skewer;
  const suffixes = RIVAL_NAME_POOLS.tierSuffixes[tier];
  for (let attempt = 0; attempt < 24; attempt++) {
    const prefix = pool.prefixes[rng.int(0, pool.prefixes.length - 1)];
    const core = pool.cores[rng.int(0, pool.cores.length - 1)];
    const suffix = suffixes[rng.int(0, suffixes.length - 1)];
    const name = tier === 'provincial' ? `${prefix}${core}` : `${prefix}${core} ${suffix}`;
    if (!usedNames.has(name)) {
      usedNames.add(name);
      return name;
    }
  }
  const fallback = `${pool.prefixes[seq % pool.prefixes.length]}${pool.cores[(seq * 3) % pool.cores.length]} ${suffixes[seq % suffixes.length]}`;
  usedNames.add(fallback);
  return fallback;
}

function shuffleWithRng<T>(items: readonly T[], rng: Rng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Allocate `targetBranches` across `provinces` proportionally to each province's real Market Area count,
 * strictly respecting each province's remaining available slot cap.
 */
function allocateBranchesByProvince(
  provinces: readonly Province[],
  targetBranches: number,
  remainingSlots: Map<string, number>,
): Record<string, number> {
  const eligible = provinces.filter((p) => (remainingSlots.get(p.provinceId) ?? 0) > 0);
  if (eligible.length === 0 || targetBranches <= 0) return {};

  const maxPossible = eligible.reduce((s, p) => s + (remainingSlots.get(p.provinceId) ?? 0), 0);
  const total = Math.min(targetBranches, maxPossible);
  if (total <= 0) return {};

  const weights = eligible.map((p) => Math.max(1, provinceSlotCap(p.provinceId)));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const alloc = eligible.map((p, i) => {
    const cap = remainingSlots.get(p.provinceId) ?? 0;
    const exact = (total * weights[i]) / totalWeight;
    const base = Math.min(cap, Math.floor(exact));
    return { p, cap, count: base, rem: exact - base };
  });

  let assigned = alloc.reduce((s, a) => s + a.count, 0);
  // Ensure each picked province gets at least 1 branch if total >= eligible.length and room exists.
  if (total >= eligible.length) {
    for (const a of alloc) {
      if (a.count === 0 && a.cap > 0 && assigned < total) {
        a.count = 1;
        assigned += 1;
      }
    }
  }

  // Distribute remainder by largest fractional part while respecting per-province slot caps.
  const byRem = [...alloc].sort((a, b) => b.rem - a.rem || b.cap - a.cap);
  let safety = total + alloc.length + 10;
  while (assigned < total && safety-- > 0) {
    let added = false;
    for (const a of byRem) {
      if (assigned >= total) break;
      if (a.count < a.cap) {
        a.count += 1;
        assigned += 1;
        added = true;
      }
    }
    if (!added) break;
  }

  const map: Record<string, number> = {};
  for (const a of alloc) {
    if (a.count > 0) {
      map[a.p.provinceId] = a.count;
      remainingSlots.set(a.p.provinceId, Math.max(0, (remainingSlots.get(a.p.provinceId) ?? 0) - a.count));
    }
  }
  return map;
}

/**
 * Deterministically generate 25–35 national rival chains across all 4 tiers and 77 provinces,
 * never exceeding any province's real Market Area slot count.
 */
export function generateRivalChains(gameSeed: number): RivalChain[] {
  const rng = createRng(mixSeed(gameSeed >>> 0, RIVAL_GEN_SEED));
  const [minTotal, maxTotal] = RIVALS_DATA.totalChainsRange;

  const giantCount = rng.int(RIVAL_TIERS.giant.chainCountRange[0], RIVAL_TIERS.giant.chainCountRange[1]);
  const nationalCount = rng.int(RIVAL_TIERS.national.chainCountRange[0], RIVAL_TIERS.national.chainCountRange[1]);
  const regionalCount = rng.int(RIVAL_TIERS.regional.chainCountRange[0], RIVAL_TIERS.regional.chainCountRange[1]);
  let provincialCount = rng.int(RIVAL_TIERS.provincial.chainCountRange[0], RIVAL_TIERS.provincial.chainCountRange[1]);

  const otherTotal = giantCount + nationalCount + regionalCount;
  const maxProv = Math.max(RIVAL_TIERS.provincial.chainCountRange[0], maxTotal - otherTotal);
  const minProv = Math.max(RIVAL_TIERS.provincial.chainCountRange[0], minTotal - otherTotal);
  provincialCount = clamp(provincialCount, minProv, Math.min(RIVAL_TIERS.provincial.chainCountRange[1], maxProv));

  // Allocate largest tiers first so nationwide chains spread across all 77 provinces without starving smaller tiers.
  const tierPlan: RivalTier[] = [
    ...Array<RivalTier>(giantCount).fill('giant'),
    ...Array<RivalTier>(nationalCount).fill('national'),
    ...Array<RivalTier>(regionalCount).fill('regional'),
    ...Array<RivalTier>(provincialCount).fill('provincial'),
  ];

  const remainingSlots = new Map<string, number>();
  for (const p of PROVINCES) {
    remainingSlots.set(p.provinceId, provinceSlotCap(p.provinceId));
  }

  const bizCycle = shuffleWithRng(BUSINESS_IDS, rng);
  const usedNames = new Set<string>();
  const chains: RivalChain[] = [];

  for (let i = 0; i < tierPlan.length; i++) {
    const tier = tierPlan[i];
    const cfg = RIVAL_TIERS[tier];
    const businessTypeId = bizCycle[i % bizCycle.length];

    const regionCount = rng.int(cfg.regionCountRange[0], cfg.regionCountRange[1]);
    const pickedRegions =
      regionCount >= REGION_IDS.length
        ? [...REGION_IDS]
        : shuffleWithRng(REGION_IDS, rng).slice(0, regionCount);

    const candidateProvinces: Province[] = [];
    for (const r of pickedRegions) {
      for (const p of PROVINCES_BY_REGION.get(r) ?? []) {
        if ((remainingSlots.get(p.provinceId) ?? 0) > 0) candidateProvinces.push(p);
      }
    }
    if (candidateProvinces.length === 0) continue;

    const wantProvinces = Math.min(
      candidateProvinces.length,
      rng.int(cfg.provinceCountRange[0], cfg.provinceCountRange[1]),
    );
    // Prefer higher-slot provinces slightly for multi-province chains so chains cluster realistically around hubs.
    const sortedCandidates =
      tier === 'giant'
        ? candidateProvinces
        : shuffleWithRng(candidateProvinces, rng).sort((a, b) => {
            if (tier === 'provincial') return 0;
            return (remainingSlots.get(b.provinceId) ?? 0) - (remainingSlots.get(a.provinceId) ?? 0);
          });
    const pickedProvinces = sortedCandidates.slice(0, wantProvinces);
    const targetBranches = rng.int(cfg.branchCountRange[0], cfg.branchCountRange[1]);
    const branchCountByProvince = allocateBranchesByProvince(pickedProvinces, targetBranches, remainingSlots);
    const entries = Object.entries(branchCountByProvince);
    if (entries.length === 0) continue;

    const totalBranches = entries.reduce((s, [, c]) => s + c, 0);
    entries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const homeProvinceId = entries[0][0];
    const regionSet = new Set(entries.map(([pid]) => logisticsRegionOf(pid)));
    const regions = REGION_IDS.filter((r) => regionSet.has(r));

    const health = pickInitialHealth(rng);
    const [repMin, repMax] = cfg.reputationRange;
    const [repBoundMin, repBoundMax] = RIVAL_HEALTH_CONFIG.reputationBounds;
    let reputationScore = rng.int(repMin, repMax);
    if (health === 'distressed') reputationScore = clamp(reputationScore - 35, repBoundMin, repBoundMax);
    else if (health === 'strong') reputationScore = clamp(reputationScore + 20, repBoundMin, repBoundMax);

    const baseDailyRevenuePerBranchThb =
      roundHalfUp(rng.int(cfg.dailyRevenuePerBranchRange[0], cfg.dailyRevenuePerBranchRange[1]) / 50) * 50;
    const rawMargin =
      cfg.netMarginPctRange[0] + rng.next() * (cfg.netMarginPctRange[1] - cfg.netMarginPctRange[0]);
    const netMarginPct = round1(
      clamp(
        health === 'distressed' ? rawMargin - 1.5 : health === 'strong' ? rawMargin + 1.0 : rawMargin,
        RIVAL_HEALTH_CONFIG.marginBounds[0],
        RIVAL_HEALTH_CONFIG.marginBounds[1],
      ),
    );

    const nameTh = buildRivalName(rng, businessTypeId, tier, usedNames, i + 1);
    const rivalId = `rival_${String(chains.length + 1).padStart(2, '0')}`;
    const valuationThb = computeRivalValuationThb({
      tier,
      totalBranches,
      baseDailyRevenuePerBranchThb,
      netMarginPct,
      reputationScore,
    });

    chains.push({
      rivalId,
      nameTh,
      tier,
      businessTypeId,
      homeProvinceId,
      regions,
      branchCountByProvince,
      totalBranches,
      reputationScore,
      baseDailyRevenuePerBranchThb,
      netMarginPct,
      valuationThb,
      health,
      status: 'active',
    });
  }

  return chains;
}

// Lightweight last-seed cache so read-only lookups on pre-company saves avoid regenerating every hour.
let cachedSeed: number | null = null;
let cachedChains: readonly RivalChain[] = [];

function baseRivalsForSeed(gameSeed: number): readonly RivalChain[] {
  const key = gameSeed >>> 0;
  if (cachedSeed === key) return cachedChains;
  cachedSeed = key;
  cachedChains = generateRivalChains(key);
  return cachedChains;
}

/** Read-only view of the career's rival chains (lazily derived from gameSeed when not yet materialized). */
export function rivalChainsOf(state: GameState): readonly RivalChain[] {
  return state.rivals ?? baseRivalsForSeed(state.gameSeed);
}

/** Ensure `state.rivals` is materialized as a mutable array on `state` and return it. */
export function ensureRivalChains(state: GameState): RivalChain[] {
  if (!state.rivals) {
    state.rivals = generateRivalChains(state.gameSeed);
  }
  return state.rivals;
}

/**
 * Monthly rival chain evolution (called at month-end closing, mutates `state.rivals` in place):
 * - `strong`: expands branches +1%..+3% (bounded by province Market Area slots), rep drifts up.
 * - `stable`: small branch/rep jitter (-1%..+1%).
 * - `distressed`: shrinks branches -2%..-5%, rep & margin fall; marks `defunct` when branches hit 0.
 */
export function stepRivalChainsMonthly(state: GameState): void {
  const rivals = ensureRivalChains(state);
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, RIVAL_STEP_SEED));

  // Track occupied slots per province across all active rivals so growth never overflows real province slots.
  const usedByProvince = new Map<string, number>();
  for (const r of rivals) {
    if (r.status !== 'active') continue;
    for (const [pid, count] of Object.entries(r.branchCountByProvince)) {
      usedByProvince.set(pid, (usedByProvince.get(pid) ?? 0) + count);
    }
  }

  // Inflation (AUM2-CHG-229): each January month end, rival sales per branch and the managed units' sales grow by the yearly rate.
  if (calendarDate(state.day).month === 0 && state.day > DAYS_PER_YEAR) {
    const growth = 1 + INFLATION_ANNUAL_RATE_PCT / 100;
    for (const r of rivals) r.baseDailyRevenuePerBranchThb = roundHalfUp(r.baseDailyRevenuePerBranchThb * growth);
    for (const g of state.company?.managedUnits ?? []) g.baseDailyRevenuePerBranchThb = roundHalfUp(g.baseDailyRevenuePerBranchThb * growth);
  }

  const [repLo, repHi] = RIVAL_HEALTH_CONFIG.reputationBounds;
  const [marLo, marHi] = RIVAL_HEALTH_CONFIG.marginBounds;
  const trans = RIVAL_HEALTH_CONFIG.transitionsPct;

  for (const r of rivals) {
    if (r.status !== 'active') continue;
    const rule = RIVAL_HEALTH_CONFIG.rules[r.health];
    const [pctMin, pctMax] = rule.branchChangePctRange;
    const pct = pctMin + rng.next() * (pctMax - pctMin);
    let delta = Math.round((r.totalBranches * pct) / 100);
    if (r.health === 'strong' && delta <= 0) delta = 1;
    if (r.health === 'distressed' && delta >= 0) delta = -1;

    const pids = Object.keys(r.branchCountByProvince);
    if (delta > 0 && pids.length > 0) {
      // Expand within the chain's footprint without exceeding any province's slot cap.
      let left = delta;
      const ordered = shuffleWithRng(pids, rng);
      for (const pid of ordered) {
        if (left <= 0) break;
        const free = Math.max(0, provinceSlotCap(pid) - (usedByProvince.get(pid) ?? 0));
        if (free <= 0) continue;
        const add = Math.min(left, free, Math.max(1, Math.ceil(left / 2)));
        r.branchCountByProvince[pid] = (r.branchCountByProvince[pid] ?? 0) + add;
        usedByProvince.set(pid, (usedByProvince.get(pid) ?? 0) + add);
        left -= add;
      }
    } else if (delta < 0 && pids.length > 0) {
      let toClose = -delta;
      // Close from smallest/shuffled provinces first.
      const ordered = shuffleWithRng(pids, rng).sort(
        (a, b) => (r.branchCountByProvince[a] ?? 0) - (r.branchCountByProvince[b] ?? 0),
      );
      for (const pid of ordered) {
        if (toClose <= 0) break;
        const cur = r.branchCountByProvince[pid] ?? 0;
        const cut = Math.min(cur, toClose);
        if (cut <= 0) continue;
        const next = cur - cut;
        if (next <= 0) delete r.branchCountByProvince[pid];
        else r.branchCountByProvince[pid] = next;
        usedByProvince.set(pid, Math.max(0, (usedByProvince.get(pid) ?? 0) - cut));
        toClose -= cut;
      }
    }

    const activeEntries = Object.entries(r.branchCountByProvince).filter(([, c]) => c > 0);
    const totalBranches = activeEntries.reduce((s, [, c]) => s + c, 0);
    if (totalBranches <= 0) {
      r.branchCountByProvince = {};
      r.totalBranches = 0;
      r.regions = [];
      r.status = 'defunct';
      r.valuationThb = 0;
      continue;
    }

    r.totalBranches = totalBranches;
    const regionSet = new Set(activeEntries.map(([pid]) => logisticsRegionOf(pid)));
    r.regions = REGION_IDS.filter((id) => regionSet.has(id));
    if (!r.branchCountByProvince[r.homeProvinceId]) {
      activeEntries.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      r.homeProvinceId = activeEntries[0][0];
    }

    const repDelta = rng.int(rule.repDeltaRange[0], rule.repDeltaRange[1]);
    r.reputationScore = clamp(r.reputationScore + repDelta, repLo, repHi);

    const marDelta = rule.marginDeltaRange[0] + rng.next() * (rule.marginDeltaRange[1] - rule.marginDeltaRange[0]);
    r.netMarginPct = round1(clamp(r.netMarginPct + marDelta, marLo, marHi));

    // Deterministic monthly health transition.
    const tRoll = rng.int(1, 100);
    if (r.health === 'strong' && tRoll <= trans.strongToStable) {
      r.health = 'stable';
    } else if (r.health === 'stable') {
      if (tRoll <= trans.stableToStrong) r.health = 'strong';
      else if (tRoll <= trans.stableToStrong + trans.stableToDistressed) r.health = 'distressed';
    } else if (r.health === 'distressed' && tRoll <= trans.distressedToStable) {
      r.health = 'stable';
    }

    r.valuationThb = computeRivalValuationThb(r, state.day);
  }
}

/**
 * Local competitor-count adjustment for a player branch in `(provinceId, businessTypeId)`:
 * - Active stronger same-business rivals with high province density add `+1` or `+2` virtual competitors.
 * - Any acquired same-business rival that held branches in this province reduces pressure by `-1`.
 */
export function rivalCompetitorDelta(
  state: GameState,
  provinceId: string,
  businessTypeId: string,
  playerEffectiveStars?: number,
): number {
  const rivals = rivalChainsOf(state);
  if (rivals.length === 0) return 0;
  const playerStars = playerEffectiveStars ?? effectiveStarsScore(state);
  const slotCap = provinceSlotCap(provinceId);

  let strongerBranches = 0;
  let acquiredRelief = false;
  for (const r of rivals) {
    if (r.businessTypeId !== businessTypeId) continue;
    const count = r.branchCountByProvince[provinceId] ?? 0;
    if (count <= 0) continue;
    if (r.status === 'active' && r.reputationScore > playerStars) {
      strongerBranches += count;
    } else if (r.status === 'acquired') {
      acquiredRelief = true;
    }
  }

  const densityPct = (strongerBranches / slotCap) * 100;
  const pressure =
    densityPct >= MA_RULES.competitorPressureHighDensityPct
      ? 2
      : densityPct >= MA_RULES.competitorPressureDensityPct
        ? 1
        : 0;
  const relief = acquiredRelief ? MA_RULES.acquiredReliefDelta : 0;
  return pressure + relief;
}

export interface AcquisitionQuote {
  rivalId: string;
  valuationThb: number;
  healthMultiplier: number;
  basePriceThb: number;
  negPoints: number;
  negDiscountPct: number;
  discountThb: number;
  priceThb: number;
  rebrandCostThb: number;
  totalWithRebrandThb: number;
}

/** Acquisition pricing quote for one rival chain: valuation × health multiple, discounted by player's NEG trait (2%/pt, max 20%). */
export function rivalAcquisitionQuote(state: GameState, rival: RivalChain): AcquisitionQuote {
  const [multLo, multHi] = RIVAL_HEALTH_CONFIG.rules[rival.health].priceMultiplierRange;
  const [repLo, repHi] = RIVAL_HEALTH_CONFIG.reputationBounds;
  // Position within health multiple range blends star quality (70%) + deterministic chain jitter (30%).
  const starPos = clamp((rival.reputationScore - repLo) / Math.max(1, repHi - repLo), 0, 1);
  const idJitter = (hashText(`${state.gameSeed}|${rival.rivalId}`) % 1000) / 1000;
  const pos = clamp(starPos * 0.7 + idJitter * 0.3, 0, 1);
  const healthMultiplier = round2(multLo + (multHi - multLo) * pos);

  const basePriceThb = Math.max(1, roundHalfUp(rival.valuationThb * healthMultiplier));
  const negPoints = Math.max(0, state.traits.NEG ?? 0);
  const negDiscountPct = Math.min(MA_RULES.negDiscountMaxPct, negPoints * MA_RULES.negDiscountPerPointPct);
  const discountThb = roundHalfUp((basePriceThb * negDiscountPct) / 100);
  const priceThb = Math.max(1, basePriceThb - discountThb);
  const rebrandCostThb = rival.totalBranches * MA_RULES.rebrandCostPerBranchThb;

  return {
    rivalId: rival.rivalId,
    valuationThb: rival.valuationThb,
    healthMultiplier,
    basePriceThb,
    negPoints,
    negDiscountPct,
    discountThb,
    priceThb,
    rebrandCostThb,
    totalWithRebrandThb: priceThb + rebrandCostThb,
  };
}
