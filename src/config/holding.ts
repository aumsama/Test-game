// Holding company config (AUM2-CHG-219).
import raw from '../../data/holding.json';

export interface HoldingConfig {
  schemaVersion: number;
  source: string;
  unlock: { listingBoard: 'set'; minBrands: number };
  restructure: { feePctOfCompanyValue: number; minFeeThb: number; days: number };
  monthly: { baseFeeThb: number; perBrandFeeThb: number };
  synergy: { purchasingDiscountPerExtraBrandPct: number; purchasingDiscountMaxPct: number };
}

export const HOLDING_RULES = raw as HoldingConfig;
