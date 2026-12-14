// State types for overseas markets (AUM2-CHG-220). One record per country x brand; nothing per branch.
import type { IntlEntryModel } from '../config';

export interface IntlCountryOp {
  opId: string;
  countryId: string;
  brandKey: string;
  businessTypeId: string;
  model: IntlEntryModel;
  enteredDay: number;
  /** Days left before the market opens (30, or 15 for a joint venture); 0 = selling. */
  setupDaysLeft: number;
  branchCount: number;
  /** Store standard score 0..100 (one decimal). */
  qcScore: number;
  localized: boolean;
  /** Market strength: today's multiple of the country's base sales, rolled at entry within the country's range and drifting at month end. Missing = 1. */
  marketMult?: number;
  /** Days left of a running localization; 0 or missing = none running. */
  localizationDaysLeft?: number;
  /** What the player has paid for this market (entry and expansions); counted at cost as a company asset. */
  investedThb: number;
  /** Last 30 days of the player's THB income from this market (newest last). */
  profitDays?: number[];
}

export interface InternationalState {
  /** This month's exchange rate per currency (THB per 1 unit) and last month's. */
  fxRates: Record<string, { rateToThb: number; prevRateToThb: number }>;
  operations: IntlCountryOp[];
}

/** Today's overseas markets summary for the Daily Summary (kept out of the ledger row). */
export interface IntlDaySummary {
  totalBranches: number;
  activeCountries: number;
  /** Local sales of all selling markets in THB. */
  salesThb: number;
  /** The player's income: royalties plus the player's share of profit or loss, plus new-branch fees. */
  incomeThb: number;
  newBranchFeesThb: number;
  /** Markets that started selling today, finished localization, or were paused by a missing certificate. */
  opened?: string[];
  localized?: string[];
  pausedByCert?: string[];
}
