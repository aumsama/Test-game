// Thai tax (AUM2-CHG-225, Aum 2026-12-13): the numbers live in data/tax.json.
import data from '../../data/tax.json';

export interface TaxBracket {
  /** Top of the bracket in baht of taxable income; null = no top. */
  upToThb: number | null;
  ratePct: number;
}

export interface TaxRules {
  vat: { num: number; den: number; soleThresholdThb: number };
  pit: { allowanceThb: number; brackets: TaxBracket[] };
  cit: { standardRatePct: number; sme: { maxCapitalThb: number; maxYearRevenueThb: number; brackets: TaxBracket[] } };
  lossCarryYears: number;
  unpaidSurchargePctPerMonth: number;
  dividendWithholdingPct: number;
  ceoSalaryCap: { baseThb: number; perBranchThb: number; maxThb: number };
}

export const TAX: TaxRules = data as TaxRules;
