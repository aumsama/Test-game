// Co-founders (AUM2-CHG-227, Aum 2026-12-13).
import cofoundersData from '../../data/cofounders.json';

export interface CofounderRules {
  sharePctMin: number;
  sharePctMax: number;
  sharePctStep: number;
  totalSharePctMax: number;
  startLevel: number;
  salaryMultiplier: number;
  startTrust: number;
  removeFromRoleTrustPenalty: number;
  titles: Readonly<Record<string, string>>;
}

export const COFOUNDER_RULES: CofounderRules = cofoundersData;
