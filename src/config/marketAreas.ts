// Market Area numbers for Location Selection (moved out of the UI stub, values unchanged).
// Sources: file 02 "Integer Traffic and Potential Demand Allocation §1", "Procedural Market Area Generation";
// file 06 §17 (Area operating profile) and §18 (Category / Tier Shares, rent, deposit, competitors).
// Values in data/market_areas.json; the ID lists and types stay here.
import areaData from '../../data/market_areas.json';
import type { MarketCategoryId } from './market';

/** Market Categories in file 06 §18 order. Share rows below follow this order. */
export const CATEGORY_IDS = [
  'education',
  'commercial',
  'community',
  'industrial',
  'tourism',
] as const satisfies readonly MarketCategoryId[];

export const TIER_IDS = ['high', 'medium', 'low'] as const;
export type TrafficTier = (typeof TIER_IDS)[number];

export type ProvinceGroupId =
  | 'bangkok_metro'
  | 'industrial_city'
  | 'regional_hub'
  | 'tourism_city'
  | 'border_trade'
  | 'agri_community';

/** Category Share % in CATEGORY_IDS order (file 06 §18). */
export const CATEGORY_SHARES: Record<ProvinceGroupId, readonly number[]> = areaData.categoryShares;

/** Tier Share % in TIER_IDS order (file 06 §18 CHG-035). */
export const TIER_SHARES: Record<ProvinceGroupId, readonly number[]> = areaData.tierShares;

/** Province Group membership by Thai province name (file 06 §18). */
export const PROVINCE_GROUPS: Record<ProvinceGroupId, readonly string[]> = areaData.provinceGroups;

/** Traffic weight per Tier when splitting Category traffic across Areas (file 02 §1). */
export const TIER_WEIGHT: Record<TrafficTier, number> = areaData.tierWeight;
/** Rent per day = Area traffic ÷ divisor, rounded half up (file 06 §18). */
export const RENT_DIVISOR: Record<TrafficTier, number> = areaData.rentDivisor;
/** Competitor count odds per Tier as [count, percent] rows in ascending count; percents add to 100 (file 06 §18, AUM2-CHG-110). */
export const COMPETITOR_ODDS = areaData.competitorOdds as unknown as Record<TrafficTier, readonly (readonly [number, number])[]>;
/** Lowest and highest competitor count a Tier can draw, shown on the tier card as an estimate. */
export const COMPETITOR_RANGE = Object.fromEntries(
  Object.entries(COMPETITOR_ODDS).map(([tier, rows]) => [tier, [rows[0][0], rows[rows.length - 1][0]] as const]),
) as Record<TrafficTier, readonly [number, number]>;
/** Deposit = multiplier × the shop's rent per day (file 06 §18; 30 days since AUM2-CHG-152). */
export const DEPOSIT_MULTIPLIER: number = areaData.depositMultiplier;

/**
 * How a business sells (Aum, 2026-12-05, AUM2-CHG-152; 2026-12-06, AUM2-CHG-156): takeaway only, or dine-in with
 * takeaway. A Takeaway business rents only the 10 m² shop; a Dine-in business picks any size, and its 10 m² shop
 * sells takeaway only. On a shop size the tag says what that size sells.
 */
export type ServiceStyle = 'takeaway' | 'dine_in';

/**
 * One shop size: floor area, rent multiplier on the Area's base rent, the service style it is for, and how many
 * employees (not counting the manager) it holds (Aum, 2026-12-05, AUM2-CHG-155).
 */
export interface ShopSize {
  sqm: number;
  /** Stable identifier for inherited point and balance data. */
  legacySqm: number;
  gridColumns: number;
  gridRows: number;
  /** Maximum counters allowed on the floor (AUM2-CHG-176): 2 / 3 / 5 / 8. */
  counterLimit: number;
  rentMultiplier: number;
  serviceStyle: ServiceStyle;
  employeeSlots: number;
  /** Dine-in table points (AUM2-CHG-156 / AUM2-CHG-176): 0 / 3 / 6 / 12, six seats per table. */
  tablePoints: number;
  /** Electricity for lights, fans and air in the seating area, units per open hour (AUM2-CHG-156): 0 / 3 / 6 / 12. */
  seatingElectricityUnitsPerOpenHour: number;
}

/** Shop tiers and their 40 cm grid dimensions. */
export const SHOP_SIZES: readonly ShopSize[] = areaData.shopSizes as ShopSize[];
/** The size a branch has when nothing else is stored (every branch before AUM2-CHG-152 was a 10 m² takeaway shop). */
export const DEFAULT_SHOP_SIZE_SQM: number = SHOP_SIZES[0].sqm;

export function shopSizeOf(sqm: number | undefined): ShopSize {
  return SHOP_SIZES.find(s => s.sqm === sqm || s.legacySqm === sqm) ?? SHOP_SIZES[0];
}
/** One Market Area per this many daily traffic (file 02 "Procedural Market Area Generation"). */
export const TRAFFIC_PER_AREA_SLOT: number = areaData.trafficPerAreaSlot;

/** Permitted operating window by Category (file 06 §17 Area operating profile, shared nationwide by §18). */
export const ALLOWED_HOURS: Record<MarketCategoryId, { open: string; close: string }> = areaData.allowedHours;
