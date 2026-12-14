// Thai franchise config (AUM2-CHG-215).
import raw from '../../data/franchise.json';

export interface FranchiseConfigData {
  schemaVersion: number;
  source: string;
  unlock: { minBrandReputation: number; minOwnBranches: number; minOperationsLevel: number };
  entryFeeThb: number;
  royaltyPct: number;
  monthlyNewMin: number;
  monthlyNewMax: number;
  maxMonthlyCap: number;
  defaultMonthlyCap: number;
  growthWeights: {
    reputationFrom: number;
    reputationTo: number;
    reputationWeight: number;
    qcFrom: number;
    qcTo: number;
    qcWeight: number;
  };
  /**
   * Franchise branch sales per day = average daily sales of one own branch of the brand over the last `lookbackDays`
   * open days × `shareOfOwnBranchPct` % × weather/event factor × QC ÷ 100. Brand stars are not multiplied again (own
   * sales already include them). Before the brand has own sales, `fallbackDailySalesPerBranchThb` stands in.
   */
  sales: { shareOfOwnBranchPct: number; lookbackDays: number; fallbackDailySalesPerBranchThb: number };
}

export const FRANCHISE_DATA: FranchiseConfigData = raw as unknown as FranchiseConfigData;
export const FRANCHISE_UNLOCK = FRANCHISE_DATA.unlock;
export const FRANCHISE_ENTRY_FEE_THB = FRANCHISE_DATA.entryFeeThb;
export const FRANCHISE_ROYALTY_PCT = FRANCHISE_DATA.royaltyPct;
export const FRANCHISE_MAX_MONTHLY_CAP = FRANCHISE_DATA.maxMonthlyCap;
