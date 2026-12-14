// Rival Chains, Sub-Brands, M&A & Managed Units config (AUM2-CHG-209).
import raw from '../../data/rivals.json';
import { QC_HQ_QUOTA } from './qc';

export type RivalTier = 'provincial' | 'regional' | 'national' | 'giant';
export type RivalHealth = 'strong' | 'stable' | 'distressed';

export const RIVAL_TIER_IDS: readonly RivalTier[] = ['provincial', 'regional', 'national', 'giant'] as const;
export const RIVAL_HEALTH_IDS: readonly RivalHealth[] = ['strong', 'stable', 'distressed'] as const;

export interface RivalTierConfig {
  chainCountRange: readonly [number, number];
  branchCountRange: readonly [number, number];
  provinceCountRange: readonly [number, number];
  regionCountRange: readonly [number, number];
  reputationRange: readonly [number, number];
  dailyRevenuePerBranchRange: readonly [number, number];
  netMarginPctRange: readonly [number, number];
  assetPerBranchThb: number;
  peMultiple: number;
}

export interface RivalHealthRule {
  branchChangePctRange: readonly [number, number];
  repDeltaRange: readonly [number, number];
  marginDeltaRange: readonly [number, number];
  priceMultiplierRange: readonly [number, number];
}

export interface RivalsConfigData {
  schemaVersion: number;
  source: string;
  totalChainsRange: readonly [number, number];
  tiers: Record<RivalTier, RivalTierConfig>;
  health: {
    initialWeights: Record<RivalHealth, number>;
    reputationBounds: readonly [number, number];
    marginBounds: readonly [number, number];
    rules: Record<RivalHealth, RivalHealthRule>;
    transitionsPct: {
      strongToStable: number;
      stableToStrong: number;
      stableToDistressed: number;
      distressedToStable: number;
    };
  };
  ma: {
    negDiscountPerPointPct: number;
    negDiscountMaxPct: number;
    rebrandCostPerBranchThb: number;
    integrationDays: number;
    integrationProfitFactor: number;
    dissentTrustPenalty: number;
    ipoMinOwnedBranchesMai: number;
    ipoMinOwnedBranchesSet: number;
    competitorPressureDensityPct: number;
    competitorPressureHighDensityPct: number;
    acquiredReliefDelta: number;
  };
  namePools: {
    byBusiness: Record<string, { prefixes: readonly string[]; cores: readonly string[] }>;
    tierSuffixes: Record<RivalTier, readonly string[]>;
  };
}

export const RIVALS_DATA: RivalsConfigData = raw as unknown as RivalsConfigData;
export const RIVAL_TIERS = RIVALS_DATA.tiers;
export const RIVAL_HEALTH_CONFIG = RIVALS_DATA.health;
export const MA_RULES = RIVALS_DATA.ma;
export const RIVAL_NAME_POOLS = RIVALS_DATA.namePools;

/** Managed Units per head office quota; single source since AUM2-CHG-214 is data/qc.json. */
export const MANAGED_UNITS_PER_HQ_QUOTA = QC_HQ_QUOTA.managedUnits;
export const MA_INTEGRATION_DAYS = MA_RULES.integrationDays;
export const MA_INTEGRATION_PROFIT_FACTOR = MA_RULES.integrationProfitFactor;
export const REBRAND_COST_PER_BRANCH_THB = MA_RULES.rebrandCostPerBranchThb;
export const MA_DISSENT_TRUST_PENALTY = MA_RULES.dissentTrustPenalty;
export const IPO_MIN_OWNED_BRANCHES_MAI = MA_RULES.ipoMinOwnedBranchesMai;
export const IPO_MIN_OWNED_BRANCHES_SET = MA_RULES.ipoMinOwnedBranchesSet;
