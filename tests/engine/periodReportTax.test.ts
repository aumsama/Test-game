import { describe, expect, it } from 'vitest';
import { periodSeries, recordPeriodDay } from '../../src/engine';
import { createNewGameState, type DayReport } from '../../src/state';

function fakeReport(day: number, tax: number, surcharge: number): DayReport {
  return {
    day, opened: true, unitsSold: 1, revenueThb: 1000, deliveryRevenueThb: 0, cogsThb: 100, wasteThb: 0,
    operatingCostThb: 300, interestChargedThb: 0, lateFeeChargedThb: 0, debtPaidThb: 0, netProfitThb: 700 - tax - surcharge,
    cashEndThb: 5000, incomeTaxThb: tax, taxSurchargeThb: surcharge,
  } as unknown as DayReport;
}

describe('period reports keep the income tax', () => {
  it('sums tax and surcharge so the rows add up to net profit', () => {
    const s = createNewGameState(1);
    recordPeriodDay(s, fakeReport(1, 50, 0));
    recordPeriodDay(s, fakeReport(2, 30, 5));
    const m = periodSeries(s, 'month')[0].record;
    expect(m.incomeTaxThb).toBe(85);
    expect(m.revenueThb - m.cogsThb - m.wasteThb - m.operatingExpenseThb - m.financeCostThb - (m.incomeTaxThb ?? 0)).toBe(m.netProfitThb);
  });
});
