// Labor and overhead costs (AUM2-CHG-224, Aum 2026-12-13): the numbers live in data/overhead.json.
import data from '../../data/overhead.json';

export interface OverheadRules {
  socialSecurity: { ratePct: number; capPerPersonPerMonthThb: number };
  serviceCharge: { staffSharePct: number; staffMorale: number };
  maintenance: { activePctPerMonth: number; fullyDepreciatedPctPerMonth: number };
  posSystemPerBranchPerMonthThb: number;
  auditFeePerYearThb: { company: number; mai: number; set: number };
}

export const OVERHEAD: OverheadRules = data as OverheadRules;
