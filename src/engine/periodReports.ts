// Monthly, quarterly, and yearly financial report accumulator & query engine (AUM2-CHG-212).
// Runs from Day 1 regardless of whether a Company has been incorporated, preserving full continuity across company founding.
import { START_YEAR_SHORT } from '../config';
import {
  PERIOD_MONTH_KEEP,
  PERIOD_QUARTER_KEEP,
  PERIOD_YEAR_KEEP,
  type DayReport,
  type GameState,
  type PeriodKind,
  type PeriodReportsState,
  type PeriodSummaryRecord,
} from '../state';
import { allBranches } from './branches';
import { calendarDate, companyMonthKey, yearIndexOf } from './calendar';
import { isMonthEnd } from './company';

export interface PeriodEntry {
  record: PeriodSummaryRecord;
  inProgress: boolean;
}

export interface DecodedPeriodKey {
  yearShort: number;
  /** 0..11 when kind === 'month'. */
  monthIndex?: number;
  /** 1..4 when kind === 'quarter'. */
  quarterNum?: number;
}

export interface ClosedPeriodsSnapshot {
  month?: PeriodSummaryRecord;
  prevMonth?: PeriodSummaryRecord;
  quarter?: PeriodSummaryRecord;
  prevQuarter?: PeriodSummaryRecord;
  year?: PeriodSummaryRecord;
  prevYear?: PeriodSummaryRecord;
}

export function periodMonthKeyOf(day: number): number {
  return companyMonthKey(day);
}

export function periodQuarterKeyOf(day: number): number {
  const { month } = calendarDate(day);
  return yearIndexOf(day) * 4 + Math.floor(month / 3);
}

export function periodYearKeyOf(day: number): number {
  return yearIndexOf(day);
}

/** True on the last day of Q1 (Mar 31), Q2 (Jun 30), Q3 (Sep 30), or Q4 (Dec 31). */
export function isQuarterEnd(day: number): boolean {
  return isMonthEnd(day) && calendarDate(day).month % 3 === 2;
}

/** True on the last day of a calendar year (Dec 31). */
export function isYearEnd(day: number): boolean {
  return isMonthEnd(day) && calendarDate(day).month === 11;
}

/** Decode a compact numeric period key into display-ready calendar numbers (no Thai strings stored in saves). */
export function decodePeriodKey(kind: PeriodKind, key: number): DecodedPeriodKey {
  if (kind === 'month') {
    const yearIdx = Math.floor(key / 12);
    const monthIndex = ((key % 12) + 12) % 12;
    return { yearShort: START_YEAR_SHORT + yearIdx, monthIndex };
  }
  if (kind === 'quarter') {
    const yearIdx = Math.floor(key / 4);
    const quarterNum = (((key % 4) + 4) % 4) + 1;
    return { yearShort: START_YEAR_SHORT + yearIdx, quarterNum };
  }
  return { yearShort: START_YEAR_SHORT + key };
}

function emptyRecord(key: number, day: number): PeriodSummaryRecord {
  return {
    key,
    lastDay: day,
    daysRecorded: 0,
    daysOpen: 0,
    unitsSold: 0,
    revenueThb: 0,
    deliveryRevenueThb: 0,
    cogsThb: 0,
    wasteThb: 0,
    operatingExpenseThb: 0,
    financeCostThb: 0,
    debtPaidThb: 0,
    netProfitThb: 0,
    endCashThb: 0,
    endOwnedBranches: 1,
  };
}

function emptyStore(): PeriodReportsState {
  return { months: [], quarters: [], years: [] };
}

function accumulateDay(
  prev: PeriodSummaryRecord | undefined,
  key: number,
  report: DayReport,
  ownedBranches: number,
): PeriodSummaryRecord {
  const base = prev && prev.key === key ? { ...prev } : emptyRecord(key, report.day);
  const managedRev = report.managedUnits?.revenueThb ?? 0;
  const managedProf = report.managedUnits?.profitThb ?? 0;
  const managedBranches = report.managedUnits?.totalBranches ?? 0;
  const opEx = Math.max(0, report.operatingCostThb - report.cogsThb - report.wasteThb);
  const finCost = report.interestChargedThb + report.lateFeeChargedThb;

  base.lastDay = report.day;
  base.daysRecorded += 1;
  if (report.opened) base.daysOpen += 1;
  base.unitsSold += report.unitsSold;
  base.revenueThb += report.revenueThb + managedRev;
  base.deliveryRevenueThb += report.deliveryRevenueThb ?? 0;
  if (managedRev > 0 || (base.managedRevenueThb ?? 0) > 0) {
    base.managedRevenueThb = (base.managedRevenueThb ?? 0) + managedRev;
  }
  if (managedProf !== 0 || (base.managedProfitThb ?? 0) !== 0) {
    base.managedProfitThb = (base.managedProfitThb ?? 0) + managedProf;
  }
  base.cogsThb += report.cogsThb;
  base.wasteThb += report.wasteThb;
  base.operatingExpenseThb += opEx;
  base.financeCostThb += finCost;
  const incomeTax = (report.incomeTaxThb ?? 0) + (report.taxSurchargeThb ?? 0);
  base.incomeTaxThb = (base.incomeTaxThb ?? 0) + incomeTax;
  base.debtPaidThb += report.debtPaidThb;
  base.netProfitThb += report.netProfitThb;
  base.endCashThb = report.cashEndThb;
  base.endOwnedBranches = ownedBranches;
  if (managedBranches > 0) {
    base.endManagedBranches = managedBranches;
  } else {
    delete base.endManagedBranches;
  }
  return base;
}

function pushBounded(list: PeriodSummaryRecord[], record: PeriodSummaryRecord, keep: number): PeriodSummaryRecord[] {
  const next = list.filter((r) => r.key !== record.key);
  next.push(record);
  next.sort((a, b) => a.key - b.key);
  return next.length > keep ? next.slice(next.length - keep) : next;
}

/**
 * Fold one closed DayReport into `state.periodReports` (mutates `state` in place inside `finishDay`'s cloned copy).
 * Automatically seals completed months, quarters, and years on their calendar boundary days.
 */
export function recordPeriodDay(state: GameState, report: DayReport): void {
  const store: PeriodReportsState = state.periodReports
    ? {
        ...(state.periodReports.currentMonth ? { currentMonth: { ...state.periodReports.currentMonth } } : {}),
        months: [...state.periodReports.months],
        ...(state.periodReports.currentQuarter ? { currentQuarter: { ...state.periodReports.currentQuarter } } : {}),
        quarters: [...state.periodReports.quarters],
        ...(state.periodReports.currentYear ? { currentYear: { ...state.periodReports.currentYear } } : {}),
        years: [...state.periodReports.years],
      }
    : emptyStore();

  const ownedBranches = allBranches(state).length;
  const mKey = periodMonthKeyOf(report.day);
  const qKey = periodQuarterKeyOf(report.day);
  const yKey = periodYearKeyOf(report.day);

  // If a previous in-progress bucket belonged to an older period key, seal it first so no days are lost.
  if (store.currentMonth && store.currentMonth.key !== mKey) {
    store.months = pushBounded(store.months, store.currentMonth, PERIOD_MONTH_KEEP);
    delete store.currentMonth;
  }
  if (store.currentQuarter && store.currentQuarter.key !== qKey) {
    store.quarters = pushBounded(store.quarters, store.currentQuarter, PERIOD_QUARTER_KEEP);
    delete store.currentQuarter;
  }
  if (store.currentYear && store.currentYear.key !== yKey) {
    store.years = pushBounded(store.years, store.currentYear, PERIOD_YEAR_KEEP);
    delete store.currentYear;
  }

  const nextMonth = accumulateDay(store.currentMonth, mKey, report, ownedBranches);
  if (isMonthEnd(report.day)) {
    store.months = pushBounded(store.months, nextMonth, PERIOD_MONTH_KEEP);
    delete store.currentMonth;
  } else {
    store.currentMonth = nextMonth;
  }

  const nextQuarter = accumulateDay(store.currentQuarter, qKey, report, ownedBranches);
  if (isQuarterEnd(report.day)) {
    store.quarters = pushBounded(store.quarters, nextQuarter, PERIOD_QUARTER_KEEP);
    delete store.currentQuarter;
  } else {
    store.currentQuarter = nextQuarter;
  }

  const nextYear = accumulateDay(store.currentYear, yKey, report, ownedBranches);
  if (isYearEnd(report.day)) {
    store.years = pushBounded(store.years, nextYear, PERIOD_YEAR_KEEP);
    delete store.currentYear;
  } else {
    store.currentYear = nextYear;
  }

  state.periodReports = store;
}

/** Ordered timeline (oldest -> newest) of completed periods plus the in-progress period, if any. */
export function periodSeries(state: GameState, kind: PeriodKind): PeriodEntry[] {
  const store = state.periodReports;
  if (!store) return [];
  const completed =
    kind === 'month' ? store.months : kind === 'quarter' ? store.quarters : store.years;
  const current =
    kind === 'month' ? store.currentMonth : kind === 'quarter' ? store.currentQuarter : store.currentYear;

  const out: PeriodEntry[] = completed.map((record) => ({ record, inProgress: false }));
  if (current && !completed.some((r) => r.key === current.key)) {
    out.push({ record: current, inProgress: true });
  }
  return out;
}

/** Net profit margin (%) rounded to 1 decimal, or 0 when revenue is 0. */
export function periodMarginPct(record: PeriodSummaryRecord): number {
  if (record.revenueThb <= 0) return 0;
  return Math.round((record.netProfitThb / record.revenueThb) * 1000) / 10;
}

/**
 * Percentage change from `prevVal` to `curVal` (rounded to 1 decimal).
 * Uses `|prevVal|` as denominator so recovery from a negative value reads positively; returns `null` if prior is 0.
 */
export function periodChangePct(curVal: number, prevVal: number | null | undefined): number | null {
  if (prevVal == null || prevVal === 0) return null;
  return Math.round(((curVal - prevVal) / Math.abs(prevVal)) * 1000) / 10;
}

/** Returns any completed month/quarter/year records that sealed on `day`, alongside their immediately preceding records. */
export function closedPeriodsOnDay(state: GameState, day: number): ClosedPeriodsSnapshot | null {
  const store = state.periodReports;
  if (!store || !isMonthEnd(day)) return null;

  const mKey = periodMonthKeyOf(day);
  const mIdx = store.months.findIndex((r) => r.key === mKey);
  if (mIdx < 0) return null;

  const snap: ClosedPeriodsSnapshot = {
    month: store.months[mIdx],
    prevMonth: mIdx > 0 ? store.months[mIdx - 1] : undefined,
  };

  if (isQuarterEnd(day)) {
    const qKey = periodQuarterKeyOf(day);
    const qIdx = store.quarters.findIndex((r) => r.key === qKey);
    if (qIdx >= 0) {
      snap.quarter = store.quarters[qIdx];
      snap.prevQuarter = qIdx > 0 ? store.quarters[qIdx - 1] : undefined;
    }
  }

  if (isYearEnd(day)) {
    const yKey = periodYearKeyOf(day);
    const yIdx = store.years.findIndex((r) => r.key === yKey);
    if (yIdx >= 0) {
      snap.year = store.years[yIdx];
      snap.prevYear = yIdx > 0 ? store.years[yIdx - 1] : undefined;
    }
  }

  return snap;
}
