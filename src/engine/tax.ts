// Thai tax (AUM2-CHG-225, Aum 2026-12-13): net VAT, personal income tax for the owner (sole shop profit, later the
// CEO salary), company income tax (SME or 20%), 5-year loss carry, payments at the end of June and December, unpaid
// tax with 1.5% a month, dividend withholding 10% and the CEO salary cap.
import { TAX, type TaxBracket } from '../config';
import type { GameState, TaxLoss, TaxState } from '../state';
import { allBranches } from './branches';
import { calendarDate, MONTH_DAYS, yearIndexOf } from './calendar';
import { roundHalfUp } from './math';

/** Tax on an income by brackets (each bracket's rate on the part of the income inside it), in whole baht. */
export function progressiveTaxThb(incomeThb: number, brackets: readonly TaxBracket[]): number {
  let left = Math.max(0, incomeThb);
  let lower = 0;
  let tax = 0;
  for (const b of brackets) {
    const top = b.upToThb ?? Infinity;
    const part = Math.min(left, top - lower);
    if (part <= 0) break;
    tax += (part * b.ratePct) / 100;
    left -= part;
    lower = top;
  }
  return roundHalfUp(tax);
}

/** Personal income tax on a year's income after the 60,000 allowance (8 brackets, 0-35%). */
export function personalIncomeTaxThb(incomeThb: number): number {
  return progressiveTaxThb(Math.max(0, incomeThb - TAX.pit.allowanceThb), TAX.pit.brackets);
}

/** Whether the company gets the SME rates: capital at most 5 million, year revenue at most 30 million, not listed. */
export function isSmeCompany(state: GameState, yearRevenueThb: number): boolean {
  const co = state.company;
  if (!co) return false;
  const sme = TAX.cit.sme;
  return co.capitalThb <= sme.maxCapitalThb && yearRevenueThb <= sme.maxYearRevenueThb && co.stockMarket?.status !== 'listed';
}

/** The tax rate (%) the company pays on its next baht of profit this year: SME bracket or the flat 20%. */
export function companyMarginalRatePct(state: GameState, profitThb: number, yearRevenueThb: number): number {
  if (!isSmeCompany(state, yearRevenueThb)) return TAX.cit.standardRatePct;
  const b = TAX.cit.sme.brackets.find((x) => x.upToThb == null || Math.max(0, profitThb) < x.upToThb);
  return (b ?? TAX.cit.sme.brackets[TAX.cit.sme.brackets.length - 1]).ratePct;
}

/** Surcharge that joins the unpaid tax at the end of this month (1.5% of what is unpaid now). */
export function unpaidSurchargeThisMonthThb(state: GameState): number {
  const t = taxOf(state);
  const pct = TAX.unpaidSurchargePctPerMonth;
  return roundHalfUp(((state.company ? t.unpaidCompanyThb : 0) * pct) / 100) + roundHalfUp((t.unpaidOwnerThb * pct) / 100);
}

/** Company income tax on a profit: SME brackets (0 / 15 / 20%) or 20% from the first baht. */
export function companyIncomeTaxThb(state: GameState, profitThb: number, yearRevenueThb: number): number {
  if (profitThb <= 0) return 0;
  return isSmeCompany(state, yearRevenueThb)
    ? progressiveTaxThb(profitThb, TAX.cit.sme.brackets)
    : roundHalfUp((profitThb * TAX.cit.standardRatePct) / 100);
}

/** VAT of a day: 7/107 of sales less the ingredients and packaging used or wasted (negative = credit). */
export function vatOfDayThb(salesThb: number, inputCostThb: number): number {
  return roundHalfUp(((salesThb - inputCostThb) * TAX.vat.num) / TAX.vat.den);
}

/** 10% withheld from a dividend. */
export function dividendWithholdingThb(grossThb: number): number {
  return roundHalfUp((Math.max(0, grossThb) * TAX.dividendWithholdingPct) / 100);
}

/** Highest CEO salary a month: 50,000 plus 10,000 per branch, at most 500,000. */
export function ceoSalaryCapThb(state: GameState): number {
  const c = TAX.ceoSalaryCap;
  return Math.min(c.maxThb, c.baseThb + c.perBranchThb * allBranches(state).length);
}

export function emptyTaxState(day: number): TaxState {
  return {
    vatRegistered: false,
    year: yearIndexOf(day),
    ytdSalesThb: 0,
    vatDueThb: 0,
    personalYtdIncomeThb: 0,
    personalYtdPaidThb: 0,
    companyYtdProfitThb: 0,
    companyYtdRevenueThb: 0,
    companyYtdPaidThb: 0,
    personalLosses: [],
    companyLosses: [],
    unpaidCompanyThb: 0,
    unpaidOwnerThb: 0,
  };
}

export function taxOf(state: GameState): TaxState {
  return state.tax ?? emptyTaxState(state.day);
}

/** Whether VAT applies today: a company always, a sole shop once its sales of a calendar year passed 1.8 million. */
export function isVatRegistered(state: GameState): boolean {
  return state.company != null || state.tax?.vatRegistered === true;
}

/** Tax owed by the company or sole shop now (unpaid tax plus VAT built up this month), for net assets. */
export function businessTaxOwedThb(state: GameState): number {
  const t = state.tax;
  if (!t) return 0;
  return t.unpaidCompanyThb + (state.company ? Math.max(0, t.vatDueThb) : 0);
}

/** Tax the owner owes personally now (with a sole shop this also holds the shop's VAT built up this month). */
export function ownerTaxOwedThb(state: GameState): number {
  const t = state.tax;
  if (!t) return 0;
  return t.unpaidOwnerThb + (state.company ? 0 : Math.max(0, t.vatDueThb));
}

/** A year's taxable profit after the losses kept from the last 5 years (oldest first); `consume` uses them up. */
function afterLosses(losses: TaxLoss[], profitThb: number, consume: boolean): number {
  let left = profitThb;
  for (const l of losses) {
    if (left <= 0) break;
    const use = Math.min(l.lossThb, left);
    left -= use;
    if (consume) l.lossThb -= use;
  }
  return Math.max(0, left);
}

function keepLosses(losses: TaxLoss[], year: number): TaxLoss[] {
  return losses.filter((l) => l.lossThb > 0 && year - l.year <= TAX.lossCarryYears);
}

export interface TaxDayInput {
  /** Shop sales and the ingredients/packaging used or wasted today (for VAT). */
  salesThb: number;
  vatThb: number;
  /** Company revenue and profit before income tax today (overseas income left out); 0 without a company. */
  companyRevenueThb: number;
  companyProfitThb: number;
  /** The owner's personal income today: the sole shop's profit before tax, or the CEO salary with a company. */
  personalIncomeThb: number;
}

export interface TaxClosing {
  vatPaidThb: number;
  /** Company income tax charged today (negative = refund), or the sole shop's personal income tax. */
  businessTaxThb: number;
  /** The owner's personal income tax with a company (paid from personal cash). */
  ownerTaxThb: number;
  /** 1.5% a month on unpaid tax: the business's and the owner's. */
  businessSurchargeThb: number;
  ownerSurchargeThb: number;
  /** Unpaid tax paid off today from earlier closings. */
  unpaidPaidThb: number;
  /** Tax money that left the shop's / company's cash today (refunds take it back), and the owner's personal cash with a company. */
  cashPaidThb: number;
  ownerCashPaidThb: number;
}

/**
 * Tax part of a Daily Closing. Earlier unpaid tax is paid first from whatever cash there is; then today's VAT and
 * income join the year's books; on the month's last day the month's VAT is paid and unpaid tax grows by 1.5%; on the
 * last day of June the first half's income tax is paid, and on the last day of December the rest of the year's
 * (overpaid tax comes back), the losses are kept or used, and the year's books start again.
 */
export function closeTaxDay(state: GameState, input: TaxDayInput): TaxClosing {
  const out: TaxClosing = { vatPaidThb: 0, businessTaxThb: 0, ownerTaxThb: 0, businessSurchargeThb: 0, ownerSurchargeThb: 0, unpaidPaidThb: 0, cashPaidThb: 0, ownerCashPaidThb: 0 };
  const t = (state.tax = taxOf(state));
  const co = state.company;
  const ownerCash = () => (co ? co.ownerCashThb : state.cashThb);
  const takeOwner = (thb: number) => {
    const paid = Math.min(Math.max(0, ownerCash()), thb);
    if (co) {
      co.ownerCashThb -= paid;
      out.ownerCashPaidThb += paid;
    } else {
      state.cashThb -= paid;
      out.cashPaidThb += paid;
    }
    return paid;
  };
  const takeCompany = (thb: number) => {
    const paid = Math.min(Math.max(0, state.cashThb), thb);
    state.cashThb -= paid;
    out.cashPaidThb += paid;
    return paid;
  };
  // Pay what earlier closings could not.
  if (t.unpaidCompanyThb > 0) {
    const p = co ? takeCompany(t.unpaidCompanyThb) : takeOwner(t.unpaidCompanyThb);
    t.unpaidCompanyThb -= p;
    out.unpaidPaidThb += p;
  }
  if (t.unpaidOwnerThb > 0) {
    const p = takeOwner(t.unpaidOwnerThb);
    t.unpaidOwnerThb -= p;
    out.unpaidPaidThb += p;
  }

  // Today's VAT and the year's books.
  t.vatDueThb += input.vatThb;
  t.ytdSalesThb += input.salesThb;
  if (!co && !t.vatRegistered && t.ytdSalesThb > TAX.vat.soleThresholdThb) t.vatRegistered = true;
  if (co) {
    t.vatRegistered = true;
    t.companyYtdRevenueThb += input.companyRevenueThb;
    t.companyYtdProfitThb += input.companyProfitThb;
  }
  t.personalYtdIncomeThb += input.personalIncomeThb;

  const date = calendarDate(state.day);
  if (date.dayOfMonth !== MONTH_DAYS[date.month]) return out;
  const month = date.month;
  // The month's VAT: a company from its cash, a sole shop from the shop's cash; a credit waits for next month.
  if (t.vatDueThb > 0) {
    const paid = co ? takeCompany(t.vatDueThb) : takeOwner(t.vatDueThb);
    out.vatPaidThb = paid;
    if (co) t.unpaidCompanyThb += t.vatDueThb - paid;
    else t.unpaidOwnerThb += t.vatDueThb - paid;
    t.vatDueThb = 0;
  }
  // 1.5% a month on tax still unpaid.
  const pct = TAX.unpaidSurchargePctPerMonth;
  out.businessSurchargeThb = roundHalfUp(((co ? t.unpaidCompanyThb : 0) * pct) / 100);
  const ownerSur = roundHalfUp((t.unpaidOwnerThb * pct) / 100);
  if (co) {
    t.unpaidCompanyThb += out.businessSurchargeThb;
    t.unpaidOwnerThb += ownerSur;
    out.ownerSurchargeThb = ownerSur;
  } else {
    t.unpaidOwnerThb += ownerSur;
    out.businessSurchargeThb = ownerSur;
  }

  const year = yearIndexOf(state.day);
  const midYear = month === 5;
  const yearEnd = month === 11;
  if (!midYear && !yearEnd) return out;

  // Personal income tax (the owner): first half on the half's income, year end the rest of the year's tax.
  const personalTaxable = afterLosses(t.personalLosses, t.personalYtdIncomeThb, yearEnd);
  const personalDue = personalIncomeTaxThb(personalTaxable) - t.personalYtdPaidThb;
  if (personalDue > 0) {
    const paid = takeOwner(personalDue);
    t.unpaidOwnerThb += personalDue - paid;
    t.personalYtdPaidThb += personalDue;
  } else if (personalDue < 0 && yearEnd) {
    if (co) {
      co.ownerCashThb -= personalDue;
      out.ownerCashPaidThb += personalDue;
    } else {
      state.cashThb -= personalDue;
      out.cashPaidThb += personalDue;
    }
  }
  const personalCharged = midYear ? Math.max(0, personalDue) : personalDue;
  if (co) out.ownerTaxThb = personalCharged;
  else out.businessTaxThb = personalCharged;

  // Company income tax.
  if (co) {
    const taxable = afterLosses(t.companyLosses, t.companyYtdProfitThb, yearEnd);
    const yearRevenue = midYear ? t.companyYtdRevenueThb * 2 : t.companyYtdRevenueThb;
    const due = companyIncomeTaxThb(state, taxable, yearRevenue) - t.companyYtdPaidThb;
    if (due > 0) {
      const paid = takeCompany(due);
      t.unpaidCompanyThb += due - paid;
      t.companyYtdPaidThb += due;
    } else if (due < 0 && yearEnd) {
      state.cashThb -= due;
      out.cashPaidThb += due;
    }
    out.businessTaxThb = midYear ? Math.max(0, due) : due;
  }

  if (yearEnd) {
    if (t.personalYtdIncomeThb < 0) t.personalLosses.push({ year, lossThb: -t.personalYtdIncomeThb });
    if (co && t.companyYtdProfitThb < 0) t.companyLosses.push({ year, lossThb: -t.companyYtdProfitThb });
    t.personalLosses = keepLosses(t.personalLosses, year + 1);
    t.companyLosses = keepLosses(t.companyLosses, year + 1);
    t.year = year + 1;
    t.ytdSalesThb = 0;
    t.personalYtdIncomeThb = 0;
    t.personalYtdPaidThb = 0;
    t.companyYtdProfitThb = 0;
    t.companyYtdRevenueThb = 0;
    t.companyYtdPaidThb = 0;
  }
  return out;
}
