// Periodic financial summary records (monthly, quarterly, yearly) tracked from Day 1 — pre- and post-company (AUM2-CHG-212).
// Strictly bounded rolling windows (24 months / 12 quarters / 20 years) keep total save footprint under ~6 KB.

export type PeriodKind = 'month' | 'quarter' | 'year';

export const PERIOD_MONTH_KEEP = 24;
export const PERIOD_QUARTER_KEEP = 12;
export const PERIOD_YEAR_KEEP = 20;

export interface PeriodSummaryRecord {
  /** Period identifier: month => yearIndex*12 + month(0..11); quarter => yearIndex*4 + q(0..3); year => yearIndex (0 = พ.ศ. 69). */
  key: number;
  /** Latest career day included in this period. */
  lastDay: number;
  /** Number of calendar days closed inside this period. */
  daysRecorded: number;
  /** Number of days at least one branch opened for sales. */
  daysOpen: number;
  /** Total units sold across owned branches. */
  unitsSold: number;
  /** Total revenue across owned branches (shop + delivery) plus acquired Managed Units (if any). */
  revenueThb: number;
  /** Delivery revenue portion across owned branches. */
  deliveryRevenueThb: number;
  /** Revenue from acquired Managed Units (omitted when 0). */
  managedRevenueThb?: number;
  /** Net profit from acquired Managed Units (omitted when 0). */
  managedProfitThb?: number;
  /** Cost of goods sold (ingredients + packaging). */
  cogsThb: number;
  /** Waste cost (prep waste, expired stock, event spoilage). */
  wasteThb: number;
  /** Operating expenses excluding COGS & waste (rent, utilities, wages, marketing, depreciation, HQ, logistics). */
  operatingExpenseThb: number;
  /** Interest and late fees charged during the period. */
  financeCostThb: number;
  /** Income tax and its late surcharge charged during the period (omitted when 0). */
  incomeTaxThb?: number;
  /** Total bank debt cash paid during the period. */
  debtPaidThb: number;
  /** Net profit across the period (exact sum of daily netProfitThb). */
  netProfitThb: number;
  /** Cash balance at the close of `lastDay`. */
  endCashThb: number;
  /** Owned branch count at the close of `lastDay`. */
  endOwnedBranches: number;
  /** Managed Units branch count at the close of `lastDay` (omitted when 0). */
  endManagedBranches?: number;
}

export interface PeriodReportsState {
  /** Accumulator for the calendar month currently in progress (cleared into `months` at month-end). */
  currentMonth?: PeriodSummaryRecord;
  /** Completed calendar months, oldest first (max PERIOD_MONTH_KEEP). */
  months: PeriodSummaryRecord[];
  /** Accumulator for the calendar quarter currently in progress (cleared into `quarters` at quarter-end). */
  currentQuarter?: PeriodSummaryRecord;
  /** Completed calendar quarters, oldest first (max PERIOD_QUARTER_KEEP). */
  quarters: PeriodSummaryRecord[];
  /** Accumulator for the calendar year currently in progress (cleared into `years` at year-end). */
  currentYear?: PeriodSummaryRecord;
  /** Completed calendar years, oldest first (max PERIOD_YEAR_KEEP). */
  years: PeriodSummaryRecord[];
}
