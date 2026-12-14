// Overseas markets config (AUM2-CHG-220): 12 countries, 3 entry models.
import raw from '../../data/countries.json';

export const INTL_MODELS = ['master_franchise', 'joint_venture', 'direct_subsidiary'] as const;
export type IntlEntryModel = (typeof INTL_MODELS)[number];
export type IntlCertGate = 'halal' | 'gmp';

export interface CountryDef {
  countryId: string;
  nameTh: string;
  tier: 1 | 2 | 3;
  currencyCode: string;
  baseFxToThb: number;
  maxBranches: number;
  entryCostThb: number;
  branchExpandCostThb: number;
  baseDailySalesThb: number;
  localNetMarginPct: number;
  tasteFit: { food: number; drink: number };
  localizedTasteFit: number;
  localizationCostThb: number;
  strictQc: boolean;
  requiredCerts: IntlCertGate[];
  trait?: 'japan_qc_extremes';
  esgSalesBonus?: boolean;
}

interface ModelDef {
  costMultiplier: number;
  setupDays: number;
  localizationCostMultiplier: number;
  profitSharePct: number;
  hqPerUnit: number;
  royaltyPct?: number;
  newBranchFeePctOfExpandCost?: number;
  monthlyNewBranches?: [number, number];
}

export interface InternationalConfig {
  schemaVersion: number;
  source: string;
  unlock: { needsHolding: boolean; minBrandReputationExclusive: number };
  initialBranches: number;
  drinkBusinessTypeIds: string[];
  models: Record<IntlEntryModel, ModelDef>;
  expandPacks: number[];
  localizationDays: number;
  dailyNoisePct: number;
  /** Each market gets a strength between lowMult and highMult of the country's base sales, drifting monthly. */
  sales: { lowMult: number; highMult: number; monthlyDriftPct: number };
  fxMonthlySwingPct: number;
  marginLossPerQcPointBelow: { qc: number; points: number };
  japan: { bonusQcFrom: number; bonusSalesPct: number; dragQcBelow: number; dragMultiplier: number };
  esgSalesBonusPct: number;
  globalBrandBonus: { perCountryPct: number; maxPct: number; lookbackDays: number };
  countries: CountryDef[];
}

export const INTL_DATA = raw as unknown as InternationalConfig;
export const COUNTRIES: readonly CountryDef[] = INTL_DATA.countries;

export function countryOf(countryId: string): CountryDef {
  const c = COUNTRIES.find((x) => x.countryId === countryId);
  if (!c) throw new Error(`Unknown country: ${countryId}`);
  return c;
}
