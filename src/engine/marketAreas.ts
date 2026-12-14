// Procedural Market Area generation for Location Selection (moved out of the UI stub, logic unchanged).
// File 02 "Integer Traffic and Potential Demand Allocation §1", "Procedural Market Area Generation";
// numbers come from config/marketAreas.ts.
import { inflatedThb } from './inflation';
import provinceData from '../../data/thailand_population_70m_77provinces.json';
import {
  ALLOWED_HOURS,
  CATEGORY_IDS,
  CATEGORY_SHARES,
  COMPETITOR_ODDS,
  COMPETITOR_RANGE,
  DEPOSIT_MULTIPLIER,
  DEFAULT_SHOP_SIZE_SQM,
  PROVINCE_GROUPS,
  SERVICE_STYLE_BY_BUSINESS,
  BUSINESSES,
  SHOP_SIZES,
  shopSizeOf,
  type ShopSize,
  RENT_DIVISOR,
  TIER_IDS,
  TIER_SHARES,
  TIER_WEIGHT,
  TRAFFIC_PER_AREA_SLOT,
  WEATHER_REGIONS,
  DEFAULT_WEATHER_REGION,
  type MarketCategoryId,
  type ProvinceGroupId,
  type TrafficTier,
} from '../config';
import { roundHalfUp } from './math';
import { createRng } from './rng';

export interface Province {
  /** TEMP-STUB: no approved provinceId list yet except TH-10 (Bangkok); uses dataset rank. */
  provinceId: string;
  name: string;
  groupId: ProvinceGroupId;
  dailyTraffic: number;
  /** Weather region (AUM2-CHG-141): from the dataset region, the Andaman coast split from the rest of the South. */
  weatherRegion: string;
  /** Region name as the province dataset gives it (AUM2-CHG-148: logistics by region). */
  region: string;
}

export interface MarketArea {
  marketAreaId: string;
  provinceId: string;
  marketCategoryId: MarketCategoryId;
  ordinal: number;
  trafficTier: TrafficTier;
  dailyTraffic: number;
  /** Rent of a shop of shopSizeSqm here: the Area's base rent × the size's multiplier (AUM2-CHG-152). */
  rentPerDay: number;
  deposit: number;
  /** Floor area of the shop this rent and deposit are for (AUM2-CHG-152). */
  shopSizeSqm: number;
  competitorCount: number;
  allowedHours: { open: string; close: string };
}

/** The shop sizes a business may rent, by its takeaway / dine-in tag (Aum, 2026-12-05, AUM2-CHG-152). */
export function shopSizesForBusiness(businessTypeId: string | undefined): readonly ShopSize[] {
  // Aum 2026-12-06 (AUM2-CHG-156): a Dine-in business picks any size (its 10 m² shop sells takeaway only); a Takeaway
  // business rents only the takeaway size.
  const style = SERVICE_STYLE_BY_BUSINESS[businessTypeId ?? ''] ?? 'takeaway';
  if (style !== 'dine_in') return SHOP_SIZES.filter((s) => s.serviceStyle === 'takeaway');
  // AUM2-CHG-161: a business file may list only some sizes (the dessert cafe rents 20 / 40 / 80 m² only).
  const only = BUSINESSES[businessTypeId ?? '']?.shopSizesSqm;
  return only ? SHOP_SIZES.filter((s) => only.includes(s.sqm)) : SHOP_SIZES;
}

/** Rent per day of a shop of this size in an Area of this base rent (base = traffic ÷ tier divisor, rounded). */
export function shopRentPerDay(baseRentPerDay: number, shopSizeSqm: number): number {
  return roundHalfUp((baseRentPerDay * Math.round(shopSizeOf(shopSizeSqm).rentMultiplier * 100)) / 100);
}

function groupOf(name: string): ProvinceGroupId {
  for (const [groupId, names] of Object.entries(PROVINCE_GROUPS) as [ProvinceGroupId, readonly string[]][]) {
    if (names.includes(name)) return groupId;
  }
  throw new Error(`province without group: ${name}`);
}

export const PROVINCES: readonly Province[] = provinceData.provinces.map((p) => ({
  provinceId: p.province === 'กรุงเทพมหานคร' ? 'TH-10' : `UNRESOLVED-P${String(p.rank).padStart(2, '0')}`,
  name: p.province,
  groupId: groupOf(p.province),
  dailyTraffic: p.population,
  weatherRegion: weatherRegionOf(p.province, p.region),
  region: p.region,
}));

function weatherRegionOf(name: string, datasetRegion: string): string {
  const byProvince = WEATHER_REGIONS.find((r) => r.provinces?.includes(name));
  if (byProvince) return byProvince.id;
  const byRegion = WEATHER_REGIONS.find((r) => r.datasetRegions?.includes(datasetRegion));
  if (!byRegion) throw new Error(`province without weather region: ${name}`);
  return byRegion.id;
}

/** Weather region of a province id; an unknown id uses the default region. */
export function weatherRegionOfProvince(provinceId: string): string {
  return PROVINCES.find((x) => x.provinceId === provinceId)?.weatherRegion ?? DEFAULT_WEATHER_REGION;
}

export function findProvince(provinceId: string): Province {
  const p = PROVINCES.find((x) => x.provinceId === provinceId);
  if (!p) throw new Error(`unknown province ${provinceId}`);
  return p;
}

/**
 * File 02 §1: exact quotas, max(1, floor), then add to greatest (quota − amount) while short,
 * remove from greatest (amount − quota) among amounts > 1 while over. Ties by Category order.
 * Quotas are compared as numerators over 100 so the arithmetic stays exact.
 */
export function allocateCategories(total: number, sharesPct: readonly number[]): number[] {
  const quotaNum = sharesPct.map((s) => total * s);
  const amounts = quotaNum.map((q) => Math.max(1, Math.floor(q / 100)));
  const sum = () => amounts.reduce((a, b) => a + b, 0);
  while (sum() < total) {
    let best = 0;
    for (let i = 1; i < amounts.length; i++) {
      if (quotaNum[i] - amounts[i] * 100 > quotaNum[best] - amounts[best] * 100) best = i;
    }
    amounts[best] += 1;
  }
  while (sum() > total) {
    let best = -1;
    for (let i = 0; i < amounts.length; i++) {
      if (amounts[i] <= 1) continue;
      if (best < 0 || amounts[i] * 100 - quotaNum[i] > amounts[best] * 100 - quotaNum[best]) best = i;
    }
    amounts[best] -= 1;
  }
  return amounts;
}

/** File 02 §1 Tier counts: floor quotas, largest remainder, ties High → Medium → Low. A Tier may be zero. */
export function allocateTiers(areaCount: number, tierSharesPct: readonly number[]): number[] {
  const quotaNum = tierSharesPct.map((s) => areaCount * s);
  const amounts = quotaNum.map((q) => Math.floor(q / 100));
  let remaining = areaCount - amounts.reduce((a, b) => a + b, 0);
  const order = quotaNum
    .map((q, i) => ({ i, rem: q - amounts[i] * 100 }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (const { i } of order) {
    if (remaining <= 0) break;
    amounts[i] += 1;
    remaining -= 1;
  }
  return amounts;
}

/** File 02 §1 Traffic per Area: weight / total weight, floor, largest remainder, ties by ascending ordinal. */
function allocateAreaTraffic(categoryTraffic: number, weights: readonly number[]): number[] {
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const quotaNum = weights.map((w) => categoryTraffic * w);
  const amounts = quotaNum.map((q) => Math.floor(q / totalWeight));
  let remaining = categoryTraffic - amounts.reduce((a, b) => a + b, 0);
  const order = quotaNum
    .map((q, i) => ({ i, rem: q - amounts[i] * totalWeight }))
    .sort((a, b) => b.rem - a.rem || a.i - b.i);
  for (const { i } of order) {
    if (remaining <= 0) break;
    amounts[i] += 1;
    remaining -= 1;
  }
  return amounts;
}

/** TEMP-STUB: property seed = FNV-1a(gameSeed | marketAreaId | property). Hash function not specified in docs. */
function propertySeed(gameSeed: number, marketAreaId: string, property: string): number {
  const text = `${gameSeed >>> 0}|${marketAreaId}|${property}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Competitor count for one area: one draw of 0–99 against the Tier's odds table (file 06 §18, AUM2-CHG-110). */
export function drawCompetitorCount(seed: number, tier: TrafficTier): number {
  const rows = COMPETITOR_ODDS[tier];
  let roll = createRng(seed).int(0, 99);
  for (const [count, pct] of rows) {
    if (roll < pct) return count;
    roll -= pct;
  }
  return rows[rows.length - 1][0];
}

export function provinceAreaCount(province: Province): number {
  return province.dailyTraffic / TRAFFIC_PER_AREA_SLOT;
}

export interface CategorySummary {
  marketCategoryId: MarketCategoryId;
  areaCount: number;
  dailyTraffic: number;
  tierCounts: Record<TrafficTier, number>;
}

export function categorySummaries(province: Province): CategorySummary[] {
  const shares = CATEGORY_SHARES[province.groupId];
  const traffic = allocateCategories(province.dailyTraffic, shares);
  const counts = allocateCategories(province.dailyTraffic / TRAFFIC_PER_AREA_SLOT, shares);
  return CATEGORY_IDS.map((id, i) => {
    const [high, medium, low] = allocateTiers(counts[i], TIER_SHARES[province.groupId]);
    return {
      marketCategoryId: id,
      areaCount: counts[i],
      dailyTraffic: traffic[i],
      tierCounts: { high, medium, low },
    };
  });
}

export function generateMarketAreas(
  gameSeed: number,
  province: Province,
  categoryId: MarketCategoryId,
  shopSizeSqm: number = DEFAULT_SHOP_SIZE_SQM,
  day = 1,
): MarketArea[] {
  const summary = categorySummaries(province).find((c) => c.marketCategoryId === categoryId);
  if (!summary) throw new Error(`unknown category ${categoryId}`);
  const tiers: TrafficTier[] = [];
  for (const tier of TIER_IDS) {
    for (let k = 0; k < summary.tierCounts[tier]; k++) tiers.push(tier);
  }
  const traffic = allocateAreaTraffic(
    summary.dailyTraffic,
    tiers.map((t) => TIER_WEIGHT[t]),
  );
  return tiers.map((tier, index) => {
    const ordinal = index + 1;
    const marketAreaId = `${province.provinceId}/${categoryId}/${String(ordinal).padStart(4, '0')}`;
    // A new lease is priced with inflation on the day it is signed (AUM2-CHG-229).
    const rentPerDay = inflatedThb(shopRentPerDay(roundHalfUp(traffic[index] / RENT_DIVISOR[tier]), shopSizeSqm), day);
    return {
      marketAreaId,
      provinceId: province.provinceId,
      marketCategoryId: categoryId,
      ordinal,
      trafficTier: tier,
      dailyTraffic: traffic[index],
      rentPerDay,
      deposit: DEPOSIT_MULTIPLIER * rentPerDay,
      shopSizeSqm: shopSizeOf(shopSizeSqm).sqm,
      competitorCount: drawCompetitorCount(propertySeed(gameSeed, marketAreaId, 'competitorCount'), tier),
      allowedHours: ALLOWED_HOURS[categoryId],
    };
  });
}

/** One Traffic Tier of a province and category on the Location Selection screen (AUM2-CHG-099). */
export interface TierOffer {
  tier: TrafficTier;
  /** Areas of this tier in the province and category. */
  total: number;
  /** How many of them the player already owns a branch in. */
  owned: number;
  /** The area a new branch gets: the first one the player does not own yet; null when none is left. */
  area: MarketArea | null;
}

export function tierOffers(areas: readonly MarketArea[], ownedAreaIds: readonly string[]): TierOffer[] {
  const owned = new Set(ownedAreaIds);
  return TIER_IDS.map((tier) => {
    const inTier = areas.filter((a) => a.trafficTier === tier);
    return {
      tier,
      total: inTier.length,
      owned: inTier.filter((a) => owned.has(a.marketAreaId)).length,
      area: inTier.find((a) => !owned.has(a.marketAreaId)) ?? null,
    };
  });
}

/** Market Area ids of every branch the player owns (AUM2-CHG-099; read from the branches since AUM2-CHG-134). */
export function branchAreaIdsOf(state: { branch: { marketArea?: { marketAreaId: string } | null }; otherBranches?: { marketArea?: { marketAreaId: string } | null }[] }): string[] {
  return [state.branch, ...(state.otherBranches ?? [])].flatMap((b) => (b.marketArea ? [b.marketArea.marketAreaId] : []));
}

/** Lowest and highest competitor count a tier can draw, shown on the tier card as "about x–y shops". */
export function competitorRangeOf(tier: TrafficTier): readonly [number, number] {
  return COMPETITOR_RANGE[tier];
}
