import { describe, expect, it } from 'vitest';
import {
  ceoSalaryCapThb,
  checkDividendPct,
  closeTaxDay,
  companyIncomeTaxThb,
  companyNetAssetsThb,
  dividendForProfitThb,
  dividendWithholdingThb,
  emptyTaxState,
  foundCompany,
  isVatRegistered,
  personalIncomeTaxThb,
  setCeoSalary,
  setDividendPct,
  vatOfDayThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState } from '../../src/state';

const none = { salesThb: 0, vatThb: 0, companyRevenueThb: 0, companyProfitThb: 0, personalIncomeThb: 0 };

function sole(day: number, cashThb = 1_000_000): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  return { ...s, day, cashThb, tax: emptyTaxState(day) };
}

/** A founded company with five branches and 1,000,000 capital. */
function company(day = dayOfDate(0, 3, 10)): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day, cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
}

describe('tax rates (AUM2-CHG-225)', () => {
  it('personal income tax: 60,000 allowance then the brackets', () => {
    expect(personalIncomeTaxThb(60_000)).toBe(0);
    expect(personalIncomeTaxThb(210_000)).toBe(0);
    // 440,000 after the allowance: 150,000 at 0% + 150,000 at 5% + 140,000 at 10%.
    expect(personalIncomeTaxThb(500_000)).toBe(21_500);
  });

  it('company income tax: SME brackets for a small company, 20% when revenue passes 30 million', () => {
    const s = company();
    expect(companyIncomeTaxThb(s, 1_000_000, 5_000_000)).toBe(105_000);
    expect(companyIncomeTaxThb(s, 1_000_000, 40_000_000)).toBe(200_000);
    expect(companyIncomeTaxThb(s, -50_000, 5_000_000)).toBe(0);
  });

  it('VAT is 7/107 of sales less ingredients and packaging; withholding is 10%', () => {
    expect(vatOfDayThb(107_000, 40_000)).toBe(4_383);
    expect(vatOfDayThb(10_000, 12_000)).toBeLessThan(0);
    expect(dividendWithholdingThb(30_000)).toBe(3_000);
  });

  it('the CEO salary cap is 50,000 plus 10,000 per branch', () => {
    const s = company();
    expect(ceoSalaryCapThb(s)).toBe(100_000);
    expect(() => setCeoSalary(s, 110_000)).toThrow('ceo_salary_cap');
    expect(setCeoSalary(s, 100_000).state.company!.ceoSalaryThb).toBe(100_000);
  });
});

describe('closing tax days (AUM2-CHG-225)', () => {
  it('a sole shop registers for VAT once the calendar-year sales pass 1.8 million, and stays registered', () => {
    const s = sole(dayOfDate(0, 3, 10));
    closeTaxDay(s, { ...none, salesThb: 1_800_000 });
    expect(isVatRegistered(s)).toBe(false);
    closeTaxDay(s, { ...none, salesThb: 1 });
    expect(isVatRegistered(s)).toBe(true);
    expect(isVatRegistered(company())).toBe(true);
  });

  it('pays the month VAT on the last day; what cash cannot cover waits with 1.5% and is paid on the next closing', () => {
    const s = sole(dayOfDate(0, 3, 31), 1_000);
    const end = closeTaxDay(s, { ...none, vatThb: 5_000 });
    expect(end.vatPaidThb).toBe(1_000);
    expect(s.tax!.unpaidOwnerThb).toBe(4_060);
    expect(s.cashThb).toBe(0);
    const next = { ...s, day: s.day + 1, cashThb: 10_000 };
    const r = closeTaxDay(next, none);
    expect(r.unpaidPaidThb).toBe(4_060);
    expect(next.cashThb).toBe(10_000 - 4_060);
    expect(next.tax!.unpaidOwnerThb).toBe(0);
  });

  it('a VAT credit is not paid out; it waits for the next month', () => {
    const s = sole(dayOfDate(0, 3, 31));
    closeTaxDay(s, { ...none, vatThb: -2_000 });
    expect(s.cashThb).toBe(1_000_000);
    expect(s.tax!.vatDueThb).toBe(-2_000);
  });

  it('personal income tax: the first half at the end of June, the rest at the end of December, overpaid tax comes back', () => {
    const s = sole(dayOfDate(0, 6, 30));
    const june = closeTaxDay(s, { ...none, personalIncomeThb: 500_000 });
    expect(june.businessTaxThb).toBe(21_500);
    expect(s.cashThb).toBe(1_000_000 - 21_500);
    const dec = { ...s, day: dayOfDate(0, 12, 31) };
    const r = closeTaxDay(dec, { ...none, personalIncomeThb: 300_000 });
    // 800,000 for the year: 740,000 after the allowance = 63,500; 21,500 already paid.
    expect(r.businessTaxThb).toBe(42_000);
    // Books start again for the next year.
    expect(dec.tax!.personalYtdIncomeThb).toBe(0);

    const refund = sole(dayOfDate(0, 12, 31));
    refund.tax!.personalYtdPaidThb = 30_000;
    const back = closeTaxDay(refund, { ...none, personalIncomeThb: 500_000 });
    expect(back.businessTaxThb).toBe(-8_500);
    expect(refund.cashThb).toBe(1_000_000 + 8_500);
  });

  it('a year loss is kept 5 years and used oldest first', () => {
    const y0 = sole(dayOfDate(0, 12, 31));
    closeTaxDay(y0, { ...none, personalIncomeThb: -100_000 });
    expect(y0.tax!.personalLosses).toEqual([{ year: 0, lossThb: 100_000 }]);
    const y1 = { ...y0, day: dayOfDate(1, 12, 31) };
    const r = closeTaxDay(y1, { ...none, personalIncomeThb: 500_000 });
    // 500,000 - 100,000 loss = 400,000; 340,000 after the allowance = 11,500.
    expect(r.businessTaxThb).toBe(11_500);
    expect(y1.tax!.personalLosses).toEqual([]);

    const kept = sole(dayOfDate(4, 12, 31));
    kept.tax!.personalLosses = [{ year: 0, lossThb: 50_000 }];
    closeTaxDay(kept, none);
    expect(kept.tax!.personalLosses).toHaveLength(1);
    const gone = { ...kept, day: dayOfDate(5, 12, 31) };
    closeTaxDay(gone, none);
    expect(gone.tax!.personalLosses).toEqual([]);
  });

  it('company income tax is paid from company cash at year end; tax owed comes off net assets', () => {
    const s = company(dayOfDate(0, 12, 31));
    const before = companyNetAssetsThb(s);
    const cash = s.cashThb;
    const r = closeTaxDay(s, { ...none, companyRevenueThb: 5_000_000, companyProfitThb: 1_000_000 });
    expect(r.businessTaxThb).toBe(105_000);
    expect(s.cashThb).toBe(cash - 105_000);

    const owed = company();
    const base = companyNetAssetsThb(owed);
    owed.tax = { ...emptyTaxState(owed.day), vatRegistered: true, unpaidCompanyThb: 50_000, vatDueThb: 7_000 };
    expect(companyNetAssetsThb(owed)).toBe(base - 57_000);
    expect(before).toBeGreaterThan(0);
  });
});

describe('dividend as a % of the month profit (AUM2-CHG-225)', () => {
  it('0-100% in 0.5% steps, changed at most once a calendar quarter', () => {
    let s = company(dayOfDate(0, 1, 10));
    expect(checkDividendPct(s, 0.25)).toBe('invalid_amount');
    expect(checkDividendPct(s, 101)).toBe('invalid_amount');
    s = setDividendPct(s, 12.5).state;
    expect(s.company!.dividendPct).toBe(12.5);
    expect(checkDividendPct(s, 20)).toBe('dividend_quarter');
    const q2 = { ...s, day: dayOfDate(0, 4, 1) };
    expect(checkDividendPct(q2, 20)).toBeNull();
  });

  it('the amount is the % of a positive month profit', () => {
    expect(dividendForProfitThb(200_000, 12.5)).toBe(25_000);
    expect(dividendForProfitThb(-100_000, 50)).toBe(0);
  });
});
