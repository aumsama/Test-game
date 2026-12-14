// State types for company and overseas incidents (AUM2-CHG-221). Only ids and numbers are stored.
import type { IncidentOutcome } from '../config';

/** Where an incident or effect lands: the whole Thai business, or one overseas market (country × brand). */
export type IncidentScope = { kind: 'company' } | { kind: 'op'; countryId: string; brandKey: string };

export interface PendingIncident {
  incidentId: string;
  scope: IncidentScope;
  /** Brand the incident is about (reputation changes and certificates). */
  brandKey?: string;
  appearedDay: number;
  /** Shop incidents before the company (AUM2-CHG-250): the branch whose staff and stock the card is about. */
  branchId?: string;
}

/** A timed effect on a market or on the company. untilDay is the last day it applies. */
export interface ActiveIncidentEffect {
  kind: 'sales_pct' | 'margin_pts' | 'take_pts' | 'taste_pts' | 'no_new_branches' | 'dine_pct' | 'delivery_pct' | 'cost_pct' | 'cook_pct' | 'rent_pct';
  value: number;
  untilDay: number;
  scope: IncidentScope;
  /** Incident id, for the screen label. */
  source: string;
  /** First day the effect applies (missing means at once). Shop effects of a card closed by the night start next morning. */
  fromDay?: number;
}

export interface FxHedge {
  currencyCode: string;
  rateToThb: number;
  untilDay: number;
}

export interface ScheduledChain {
  chainId: string;
  dueDay: number;
  scope: IncidentScope;
  brandKey?: string;
  branchId?: string;
}

export interface ResolvedIncident {
  incidentId: string;
  optionId: string;
  outcome: IncidentOutcome;
  day: number;
  scope: IncidentScope;
  auto?: boolean;
  branchId?: string;
}

export interface IncidentsState {
  pending?: PendingIncident | null;
  /** AUM2-CHG-250: a second card waiting (up to 2 cards at once before the company); saves without it have none. */
  queue?: PendingIncident[];
  effects: ActiveIncidentEffect[];
  hedges: FxHedge[];
  chains: ScheduledChain[];
  lastIncidentDay?: number;
  /** AUM2-CHG-223: the day each incident last appeared (one entry per incident kind), for the 90-day gap. */
  lastDayById?: Record<string, number>;
  /** Last result, shown until the next incident appears. */
  lastResult?: ResolvedIncident;
  /** AUM2-CHG-251: the last 50 answered cards, newest first (ids only; the screen writes the words). */
  history?: ResolvedIncident[];
}

/** Incident news for the Daily Summary. */
export interface IncidentDaySummary {
  appearedId?: string;
  autoResolved?: ResolvedIncident;
  chainDueId?: string;
  /** Company income today from incident effects on the Thai business (can be negative). */
  incomeThb: number;
  /** Part of a loss the company cash could not cover; the cash stops at 0 and the player is told how much was short. */
  shortfallThb?: number;
}
