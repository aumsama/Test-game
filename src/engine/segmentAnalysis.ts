// Customer Segment & Market Area Analytics (AUM2-CHG-198).
// Pure read-only helpers deriving actionable insights from real engine data in data/market.json and data/businesses/*.json.
import {
  ALLOWED_HOURS,
  DEFAULT_PRODUCT_PREFERENCE,
  DELIVERY_FAMILY_SEGMENTS,
  MAX_OPEN_HOURS,
  PREMIUM_CEILING_MULTIPLIER_PCT,
  PRICE_ELASTICITY_E,
  SEGMENT_COMPOSITION_PCT,
  SEGMENT_HOURLY_WEIGHTS,
  SEGMENT_IDS,
  businessMarketProfile,
  businessOf,
  dineInSharePct,
  type MarketCategoryId,
  type SegmentId,
} from '../config';
import type { DayReport, EntitlementState, HourRange, SegmentSalesRow } from '../state';
import { visibleProductIdsOf } from './entitlements';
import { parseHour } from './pricing';

export type InterestLevel = 'high' | 'medium' | 'low';
export type SpendingTier = 'budget' | 'moderate' | 'premium' | 'luxury';
export type PriceSensitivity = 'high' | 'medium' | 'low';

export interface PeakHourRange {
  /** Inclusive start hour (0–23). */
  from: number;
  /** Exclusive end hour (1–24). */
  to: number;
}

export interface SegmentFavoriteMenu {
  productId: string;
  preference: number;
}

export interface SegmentProfile {
  segmentId: SegmentId;
  businessTypeId: string;
  businessSupportsDineIn: boolean;
  /** Base purchase propensity (%) for this business type. */
  propensityPct: number;
  interestLevel: InterestLevel;
  /** Price elasticity E (percentage points lost per +10% above reference price). */
  priceElasticityE: number;
  priceSensitivity: PriceSensitivity;
  /** Maximum plain-price multiplier (%) before buyers drop off sharply (130–600). */
  premiumCeilingPct: number;
  spendingTier: SpendingTier;
  /** Expected units ordered per customer (weighted mean of basketPct). */
  avgBasketUnits: number;
  minBasketUnits: number;
  maxBasketUnits: number;
  /** 24 hourly activity weights (hours 00–23). */
  hourlyWeights: readonly number[];
  /** Contiguous peak hours where weight >= 70% of this segment's peak hour. */
  peakHours: PeakHourRange[];
  /** Activity-weighted average % of this segment wanting dine-in. */
  avgDineInPct: number;
  /** Whether this segment receives the +10% delivery propensity bonus. */
  isDeliveryFamily: boolean;
  /** Top visible menus this segment prefers above DEFAULT_PRODUCT_PREFERENCE (max 4). */
  favoriteMenus: SegmentFavoriteMenu[];
}

export interface AreaHourlyPoint {
  hour: number;
  /** Relative demand weight (composition × propensity × hourly weight). */
  weight: number;
  /** Percentage of the peak hour inside allowedHours (0–100). */
  pctOfPeak: number;
}

export interface AreaTopSegment {
  segmentId: SegmentId;
  /** Share of foot traffic in this market category (%). */
  compositionPct: number;
  /** Purchase propensity for this business (%). */
  propensityPct: number;
  /** Share of weighted buyer demand in this area (%, rounded to 1 decimal). */
  demandSharePct: number;
}

export interface BestOpenWindow {
  openHour: number;
  closeHour: number;
  /** Share of total allowed-hours area demand captured by this window (0–100, whole %). */
  coveragePct: number;
}

export interface AreaCustomerAnalysis {
  categoryId: MarketCategoryId;
  businessTypeId: string;
  businessSupportsDineIn: boolean;
  allowedOpenHour: number;
  allowedCloseHour: number;
  /** Hourly relative demand for every hour in [allowedOpenHour, allowedCloseHour). */
  hourly: AreaHourlyPoint[];
  /** Top 3 target customer segments ranked by weighted buyer demand (composition × propensity). */
  topSegments: AreaTopSegment[];
  /** Demand-weighted average premium ceiling (%). */
  avgPremiumCeilingPct: number;
  spendingTier: SpendingTier;
  /** Demand-weighted average dine-in intent (%) during allowedHours. */
  avgDineInPct: number;
  /** Optimal contiguous opening window (up to MAX_OPEN_HOURS) within allowedHours. */
  bestWindow: BestOpenWindow;
}

export function interestLevelOf(propensityPct: number): InterestLevel {
  if (propensityPct >= 22) return 'high';
  if (propensityPct >= 15) return 'medium';
  return 'low';
}

export function spendingTierOf(premiumCeilingPct: number): SpendingTier {
  if (premiumCeilingPct >= 500) return 'luxury';
  if (premiumCeilingPct >= 300) return 'premium';
  if (premiumCeilingPct >= 180) return 'moderate';
  return 'budget';
}

export function priceSensitivityOf(elasticityE: number): PriceSensitivity {
  if (elasticityE >= 16) return 'high';
  if (elasticityE >= 12) return 'medium';
  return 'low';
}

/** Group contiguous hours where weight >= 70% of max weight into [from, to) ranges. */
export function peakHourRangesOf(weights: readonly number[]): PeakHourRange[] {
  const max = Math.max(0, ...weights);
  if (max <= 0) return [];
  const threshold = max * 0.7;
  const ranges: PeakHourRange[] = [];
  for (let h = 0; h < weights.length; h++) {
    if (weights[h] < threshold) continue;
    const prev = ranges[ranges.length - 1];
    if (prev && prev.to === h) prev.to = h + 1;
    else ranges.push({ from: h, to: h + 1 });
  }
  return ranges;
}

/** Detailed profile of one Customer Segment for a specific business type. */
export function segmentProfile(
  segmentId: SegmentId,
  businessTypeId: string,
  entitlements?: Pick<EntitlementState, 'ownedDlcIds'> | null,
): SegmentProfile {
  const biz = businessOf(businessTypeId);
  const market = businessMarketProfile(businessTypeId);
  const propensityPct = market.purchasePropensityPct[segmentId];
  const priceElasticityE = PRICE_ELASTICITY_E[segmentId];
  const premiumCeilingPct = PREMIUM_CEILING_MULTIPLIER_PCT[segmentId];
  const hourlyWeights = SEGMENT_HOURLY_WEIGHTS[segmentId];

  const basket = market.basketPct[segmentId] ?? [[1, 100]];
  let basketSum = 0;
  let pctSum = 0;
  let minBasketUnits = Infinity;
  let maxBasketUnits = 0;
  for (const [units, pct] of basket) {
    if (pct <= 0) continue;
    basketSum += units * pct;
    pctSum += pct;
    if (units < minBasketUnits) minBasketUnits = units;
    if (units > maxBasketUnits) maxBasketUnits = units;
  }
  const avgBasketUnits = pctSum > 0 ? Math.round((basketSum / pctSum) * 10) / 10 : 1;
  if (!Number.isFinite(minBasketUnits)) minBasketUnits = 1;
  if (maxBasketUnits <= 0) maxBasketUnits = 1;

  let weightTotal = 0;
  let dineInWeighted = 0;
  for (let h = 0; h < 24; h++) {
    const w = hourlyWeights[h] ?? 0;
    weightTotal += w;
    dineInWeighted += w * dineInSharePct(segmentId, h);
  }
  const avgDineInPct = weightTotal > 0 ? Math.round(dineInWeighted / weightTotal) : 0;

  const visibleIds = new Set(visibleProductIdsOf(entitlements, biz.businessTypeId));
  const segPrefs = market.productPreference[segmentId] ?? {};
  const favoriteMenus: SegmentFavoriteMenu[] = Object.entries(segPrefs)
    .filter(([productId, pref]) => visibleIds.has(productId) && pref > DEFAULT_PRODUCT_PREFERENCE)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([productId, preference]) => ({ productId, preference }));

  return {
    segmentId,
    businessTypeId: biz.businessTypeId,
    businessSupportsDineIn: biz.serviceStyle === 'dine_in',
    propensityPct,
    interestLevel: interestLevelOf(propensityPct),
    priceElasticityE,
    priceSensitivity: priceSensitivityOf(priceElasticityE),
    premiumCeilingPct,
    spendingTier: spendingTierOf(premiumCeilingPct),
    avgBasketUnits,
    minBasketUnits,
    maxBasketUnits,
    hourlyWeights,
    peakHours: peakHourRangesOf(hourlyWeights),
    avgDineInPct,
    isDeliveryFamily: DELIVERY_FAMILY_SEGMENTS.includes(segmentId),
    favoriteMenus,
  };
}

/**
 * Weighted customer & hourly demand analysis of a Market Category for a specific business type.
 * Uses segment composition × business propensity × segment hourly weights across allowedHours.
 */
export function areaCustomerAnalysis(
  categoryId: MarketCategoryId,
  businessTypeId: string,
  allowedHours?: HourRange | null,
): AreaCustomerAnalysis {
  const biz = businessOf(businessTypeId);
  const market = businessMarketProfile(businessTypeId);
  const comp = SEGMENT_COMPOSITION_PCT[categoryId];
  const fallback = ALLOWED_HOURS[categoryId];
  const allowedOpenHour = allowedHours ? allowedHours.open : parseHour(fallback.open);
  const allowedCloseHour = allowedHours ? allowedHours.close : parseHour(fallback.close);

  // Per-segment weighted demand score (composition % × business propensity %).
  const segScores = SEGMENT_IDS.map((segmentId, i) => {
    const compositionPct = comp[i] ?? 0;
    const propensityPct = market.purchasePropensityPct[segmentId] ?? 0;
    return { segmentId, compositionPct, propensityPct, score: compositionPct * propensityPct };
  });
  const totalSegScore = segScores.reduce((s, r) => s + r.score, 0) || 1;

  const topSegments: AreaTopSegment[] = [...segScores]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => ({
      segmentId: r.segmentId,
      compositionPct: r.compositionPct,
      propensityPct: r.propensityPct,
      demandSharePct: Math.round((r.score / totalSegScore) * 1000) / 10,
    }));

  const avgPremiumCeilingPct = Math.round(
    segScores.reduce((s, r) => s + r.score * PREMIUM_CEILING_MULTIPLIER_PCT[r.segmentId], 0) / totalSegScore,
  );

  // Hourly weighted demand across allowedHours and demand-weighted dine-in %.
  const rawHourly: { hour: number; weight: number }[] = [];
  let dineInNum = 0;
  let dineInDen = 0;
  for (let h = allowedOpenHour; h < allowedCloseHour; h++) {
    let wHour = 0;
    for (const r of segScores) {
      const hw = SEGMENT_HOURLY_WEIGHTS[r.segmentId][h] ?? 0;
      const contrib = r.score * hw;
      wHour += contrib;
      dineInNum += contrib * dineInSharePct(r.segmentId, h);
      dineInDen += contrib;
    }
    rawHourly.push({ hour: h, weight: wHour });
  }
  const peakWeight = Math.max(1, ...rawHourly.map((p) => p.weight));
  const totalWeight = rawHourly.reduce((s, p) => s + p.weight, 0) || 1;
  const hourly: AreaHourlyPoint[] = rawHourly.map((p) => ({
    hour: p.hour,
    weight: p.weight,
    pctOfPeak: Math.round((p.weight / peakWeight) * 100),
  }));

  const avgDineInPct = dineInDen > 0 ? Math.round(dineInNum / dineInDen) : 0;

  // Optimal contiguous window up to MAX_OPEN_HOURS within allowedHours.
  const span = Math.min(MAX_OPEN_HOURS, rawHourly.length);
  let bestStartIdx = 0;
  let bestSum = -1;
  for (let i = 0; i <= rawHourly.length - span; i++) {
    let s = 0;
    for (let j = 0; j < span; j++) s += rawHourly[i + j].weight;
    if (s > bestSum) {
      bestSum = s;
      bestStartIdx = i;
    }
  }
  const bestOpen = rawHourly.length > 0 ? rawHourly[bestStartIdx].hour : allowedOpenHour;
  const bestClose = rawHourly.length > 0 ? bestOpen + span : allowedCloseHour;
  const bestWindow: BestOpenWindow = {
    openHour: bestOpen,
    closeHour: bestClose,
    coveragePct: Math.round((Math.max(0, bestSum) / totalWeight) * 100),
  };

  return {
    categoryId,
    businessTypeId: biz.businessTypeId,
    businessSupportsDineIn: biz.serviceStyle === 'dine_in',
    allowedOpenHour,
    allowedCloseHour,
    hourly,
    topSegments,
    avgPremiumCeilingPct,
    spendingTier: spendingTierOf(avgPremiumCeilingPct),
    avgDineInPct,
    bestWindow,
  };
}

/** Share (%) of allowed-hours area demand captured by a branch's current open schedule. */
export function scheduleCoveragePct(analysis: AreaCustomerAnalysis, schedule: HourRange | null | undefined): number {
  if (!schedule || analysis.hourly.length === 0) return 0;
  const { open, close } = schedule;
  const total = analysis.hourly.reduce((s, p) => s + p.weight, 0);
  if (total <= 0) return 0;
  const covered = analysis.hourly.filter((p) => p.hour >= open && p.hour < close).reduce((s, p) => s + p.weight, 0);
  return Math.round((covered / total) * 100);
}

export interface BranchYesterdaySales {
  day: number;
  wantedCustomers: number;
  choseCustomers: number;
  customers: number;
  missedCustomers: number;
  segmentSales: SegmentSalesRow[];
}

/**
 * Yesterday's customer summary and per-segment breakdown for one specific branch (AUM2-CHG-200).
 * When `report.branches` exists (multi-branch day), returns only that branch's `BranchDayResult`
 * so the Marketing overview never shows all-branch totals on a single branch's card.
 */
export function branchYesterdaySales(
  report: DayReport | null | undefined,
  branchId: string,
): BranchYesterdaySales | null {
  if (!report) return null;
  if (report.branches) {
    const br = report.branches.find((b) => b.branchId === branchId);
    if (!br || !br.opened || br.wantedCustomers == null) return null;
    const chose = Math.round(br.choseCustomers ?? 0);
    return {
      day: report.day,
      wantedCustomers: Math.round(br.wantedCustomers),
      choseCustomers: chose,
      customers: br.customers,
      missedCustomers: Math.max(0, chose - br.customers),
      segmentSales: br.segmentSales ?? [],
    };
  }
  if (!report.opened || report.wantedCustomers == null) return null;
  const chose = Math.round(report.choseCustomers ?? 0);
  return {
    day: report.day,
    wantedCustomers: Math.round(report.wantedCustomers),
    choseCustomers: chose,
    customers: report.customers,
    missedCustomers: Math.max(0, chose - report.customers),
    segmentSales: report.segmentSales ?? [],
  };
}

