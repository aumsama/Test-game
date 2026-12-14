// Unit & save-size tests for Monthly, Quarterly, and Yearly financial summaries (AUM2-CHG-212).
import { describe, expect, it } from 'vitest';
import {
  closedPeriodsOnDay,
  decodePeriodKey,
  finishDay,
  isQuarterEnd,
  isYearEnd,
  periodChangePct,
  periodMarginPct,
  periodMonthKeyOf,
  periodQuarterKeyOf,
  periodSeries,
  periodYearKeyOf,
  recordPeriodDay,
} from '../../src/engine';
import {
  PERIOD_MONTH_KEEP,
  PERIOD_QUARTER_KEEP,
  PERIOD_YEAR_KEEP,
  createNewGameState,
  type DayReport,
} from '../../src/state';

function makeSyntheticDayReport(day: number, overrides: Partial<DayReport> = {}): DayReport {
  const revenueThb = overrides.revenueThb ?? 10_000;
  const cogsThb = overrides.cogsThb ?? 3_500;
  const wasteThb = overrides.wasteThb ?? 400;
  const opExExtra = 2_100;
  const operatingCostThb = overrides.operatingCostThb ?? cogsThb + wasteThb + opExExtra;
  const operatingProfitThb = revenueThb - operatingCostThb;
  const interestChargedThb = overrides.interestChargedThb ?? 300;
  const lateFeeChargedThb = overrides.lateFeeChargedThb ?? 0;
  const netProfitThb = overrides.netProfitThb ?? operatingProfitThb - interestChargedThb - lateFeeChargedThb;
  return {
    day,
    weather: 'sunny',
    opened: true,
    openHour: 6,
    lastSellHour: 20,
    customers: 80,
    unitsSold: 120,
    unfulfilledUnits: 0,
    stockOutUnits: 0,
    products: [],
    revenueThb,
    cogsThb,
    wasteThb,
    rentThb: 800,
    electricityThb: 200,
    waterThb: 100,
    fuelThb: 100,
    depreciationThb: 100,
    operatingCostThb,
    operatingProfitThb,
    startCashThb: 100_000,
    cashInThb: revenueThb,
    cashOutThb: operatingCostThb,
    cashBeforeDebtThb: 100_000 + operatingProfitThb,
    debtPaidThb: 1_500,
    cashEndThb: 100_000 + netProfitThb,
    principalPaidThb: 1_200,
    interestPaidThb: 300,
    lateFeePaidThb: 0,
    interestChargedThb,
    lateFeeChargedThb,
    pastDueThb: 0,
    unpaidExpensesThb: 0,
    netProfitThb,
    loanPrincipalThb: 4_900_000,
    inventoryThb: 5_000,
    equipmentThb: 20_000,
    deliveryRevenueThb: 2_000,
    ...overrides,
  };
}

describe('Monthly, Quarterly, and Yearly financial reports (AUM2-CHG-212)', () => {
  it('accumulates pre-company days through finishDay and stays omitted before the first closing', () => {
    const start = createNewGameState(212, { shopName: 'หมูปิ้งอั้ม', businessTypeId: 'pork_skewer' });
    expect(start.company).toBeUndefined();
    expect(start.periodReports).toBeUndefined();
    expect(periodSeries(start, 'month')).toEqual([]);

    // Run 3 real pre-company closings via finishDay.
    let s = start;
    for (let i = 0; i < 3; i++) {
      s = finishDay(s).state;
    }

    expect(s.company).toBeUndefined();
    const months = periodSeries(s, 'month');
    const quarters = periodSeries(s, 'quarter');
    const years = periodSeries(s, 'year');
    expect(months).toHaveLength(1);
    expect(months[0].inProgress).toBe(true);
    expect(months[0].record.daysRecorded).toBe(3);
    expect(months[0].record.key).toBe(periodMonthKeyOf(1));
    expect(quarters[0].inProgress).toBe(true);
    expect(quarters[0].record.daysRecorded).toBe(3);
    expect(years[0].inProgress).toBe(true);
    expect(years[0].record.daysRecorded).toBe(3);
    expect(closedPeriodsOnDay(s, 3)).toBeNull();
  });

  it('seals months, quarters, and years accurately on calendar boundaries without double-counting COGS or waste', () => {
    const state = createNewGameState(2122, { shopName: 'หมูปิ้งอั้ม', businessTypeId: 'pork_skewer' });

    // Simulate a full calendar year (365 days) with Managed Units added in Q4 to verify seamless continuity.
    for (let day = 1; day <= 365; day++) {
      const managed =
        day >= 274
          ? {
              totalBranches: 10,
              revenueThb: 5_000,
              profitThb: 1_000,
              hqCoveragePct: 100,
              integratingGroups: 0,
            }
          : undefined;
      const rep = makeSyntheticDayReport(day, {
        revenueThb: 10_000,
        cogsThb: 3_500,
        wasteThb: 400,
        operatingCostThb: 6_000, // cogs 3500 + waste 400 + opEx 2100
        interestChargedThb: 300,
        netProfitThb: managed ? 4_700 : 3_700,
        managedUnits: managed,
      });
      recordPeriodDay(state, rep);

      if (day === 15) {
        expect(closedPeriodsOnDay(state, day)).toBeNull();
      }
      if (day === 31) {
        // Jan 31: month 0 closes, quarter & year still in progress.
        const snap = closedPeriodsOnDay(state, day);
        expect(snap?.month?.key).toBe(0);
        expect(snap?.month?.daysRecorded).toBe(31);
        expect(snap?.month?.revenueThb).toBe(310_000);
        expect(snap?.month?.cogsThb).toBe(108_500);
        expect(snap?.month?.wasteThb).toBe(12_400);
        expect(snap?.month?.operatingExpenseThb).toBe(65_100); // 2,100 * 31 (no double-counting!)
        expect(snap?.month?.netProfitThb).toBe(114_700);
        expect(snap?.quarter).toBeUndefined();
        expect(snap?.year).toBeUndefined();
      }
      if (day === 90) {
        // Mar 31: month 2 & Q1 close!
        expect(isQuarterEnd(day)).toBe(true);
        const snap = closedPeriodsOnDay(state, day);
        expect(snap?.month?.key).toBe(2);
        expect(snap?.prevMonth?.key).toBe(1);
        expect(snap?.quarter?.key).toBe(0);
        expect(snap?.quarter?.daysRecorded).toBe(90);
        expect(snap?.year).toBeUndefined();
      }
    }

    // Dec 31 (day 365): month 11, Q4, and Year 0 (พ.ศ. 2569) all sealed.
    expect(isYearEnd(365)).toBe(true);
    const yearEnd = closedPeriodsOnDay(state, 365);
    expect(yearEnd?.month?.key).toBe(11);
    expect(yearEnd?.quarter?.key).toBe(3);
    expect(yearEnd?.year?.key).toBe(0);
    expect(yearEnd?.year?.daysRecorded).toBe(365);
    expect(yearEnd?.year?.endManagedBranches).toBe(10);
    expect(yearEnd?.year?.managedRevenueThb).toBe(92 * 5_000);
    expect(yearEnd?.year?.managedProfitThb).toBe(92 * 1_000);
    expect(state.periodReports?.months).toHaveLength(12);
    expect(state.periodReports?.quarters).toHaveLength(4);
    expect(state.periodReports?.years).toHaveLength(1);
    expect(state.periodReports?.currentMonth).toBeUndefined();
    expect(state.periodReports?.currentQuarter).toBeUndefined();
    expect(state.periodReports?.currentYear).toBeUndefined();
  });

  it('decodes period keys cleanly and computes margin & comparison percentages including recovery from loss', () => {
    expect(decodePeriodKey('month', periodMonthKeyOf(1))).toEqual({ yearShort: 69, monthIndex: 0 });
    expect(decodePeriodKey('month', periodMonthKeyOf(366))).toEqual({ yearShort: 70, monthIndex: 0 });
    expect(decodePeriodKey('quarter', periodQuarterKeyOf(90))).toEqual({ yearShort: 69, quarterNum: 1 });
    expect(decodePeriodKey('quarter', periodQuarterKeyOf(365))).toEqual({ yearShort: 69, quarterNum: 4 });
    expect(decodePeriodKey('year', periodYearKeyOf(366))).toEqual({ yearShort: 70 });

    expect(periodChangePct(120_000, 100_000)).toBe(20);
    expect(periodChangePct(80_000, 100_000)).toBe(-20);
    expect(periodChangePct(50_000, -100_000)).toBe(150);
    expect(periodChangePct(50_000, 0)).toBeNull();
    expect(periodChangePct(50_000, undefined)).toBeNull();

    const sample = {
      key: 0,
      lastDay: 31,
      daysRecorded: 31,
      daysOpen: 30,
      unitsSold: 3000,
      revenueThb: 300_000,
      deliveryRevenueThb: 50_000,
      cogsThb: 100_000,
      wasteThb: 10_000,
      operatingExpenseThb: 90_000,
      financeCostThb: 10_000,
      debtPaidThb: 40_000,
      netProfitThb: 90_000,
      endCashThb: 250_000,
      endOwnedBranches: 1,
    };
    expect(periodMarginPct(sample)).toBe(30);
    expect(periodMarginPct({ ...sample, revenueThb: 0 })).toBe(0);
  });

  it('enforces rolling retention caps (24 months / 12 quarters / 20 years) and keeps save footprint small over 25 years', () => {
    const state = createNewGameState(2123, { shopName: 'หมูปิ้งอั้ม', businessTypeId: 'pork_skewer' });

    // Simulate 25 full calendar years (9,125 days).
    for (let day = 1; day <= 365 * 25; day++) {
      recordPeriodDay(state, makeSyntheticDayReport(day));
    }

    expect(state.periodReports?.months).toHaveLength(PERIOD_MONTH_KEEP);
    expect(state.periodReports?.quarters).toHaveLength(PERIOD_QUARTER_KEEP);
    expect(state.periodReports?.years).toHaveLength(PERIOD_YEAR_KEEP);

    // Total serialized JSON size of all 24 months + 12 quarters + 20 years must stay well under 20 KB.
    const bytes = new TextEncoder().encode(JSON.stringify(state.periodReports)).length;
    expect(bytes).toBeLessThan(20_000);
  });
});
