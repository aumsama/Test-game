// Store standard score (QC) and the one head office quota for every kind of branch (AUM2-CHG-214).
import raw from '../../data/qc.json';

export interface QcBrandDragStep {
  /** The drag applies while a group's QC is below this score. */
  below: number;
  /** Brand reputation points lost per day at full weight (100..500 scale). */
  dropPerDay: number;
}

export interface QcConfigData {
  schemaVersion: number;
  source: string;
  minScore: number;
  maxScore: number;
  startScore: { managedUnits: number; thaiFranchise: number; international: number };
  dailyGainWhenCovered: number;
  dailyLossPerShortfall: number;
  strictCountryLossMultiplier: number;
  /** Ordered from the lowest `below` first; the first matching step wins. */
  brandDrag: readonly QcBrandDragStep[];
  ownBranches: { lookbackDays: number; offStandardMultiplier: number };
  hqQuotaBranchesPerUnit: {
    owned: number;
    managedUnits: number;
    thaiFranchise: number;
    intlDirect: number;
    intlJointVenture: number;
    intlMasterFranchise: number;
  };
  display: { goodFrom: number; warnBelow: number };
}

export const QC_DATA: QcConfigData = raw as unknown as QcConfigData;
export const QC_MIN = QC_DATA.minScore;
export const QC_MAX = QC_DATA.maxScore;
export const QC_START_MANAGED_UNITS = QC_DATA.startScore.managedUnits;
export const QC_HQ_QUOTA = QC_DATA.hqQuotaBranchesPerUnit;
