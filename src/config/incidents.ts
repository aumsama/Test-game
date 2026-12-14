// Company and overseas incidents config (AUM2-CHG-221).
import raw from '../../data/incidents.json';

export type IncidentOutcome = 'great' | 'plan' | 'side' | 'bad';
export const INCIDENT_OUTCOMES: readonly IncidentOutcome[] = ['great', 'plan', 'side', 'bad'];

export type IncidentTarget = 'shop' | 'shop_with_staff' | 'partner_op' | 'any_op' | 'company_or_op' | 'company' | 'local_op' | 'star_op';

export type IncidentFactorId =
  | 'ops_lv'
  | 'acct_lv'
  | 'purchasing_lv'
  | 'mkt_lv'
  | 'rnd_lv'
  | 'hq_morale'
  | 'iso'
  | 'gmp'
  | 'holding'
  | 'neg'
  | 'brand_stars'
  | 'taste'
  | 'qc'
  | 'localized'
  // AUM2-CHG-250: the player's own skills (cook=FOOD, speed=END, service=SER, mgmt=OPS, mkt=MKT, acct_skill=ADM,
  // rd_skill=PROC, lead=LEAD) and the state of the shop.
  | 'cook'
  | 'speed'
  | 'service'
  | 'mgmt'
  | 'mkt'
  | 'acct_skill'
  | 'rd_skill'
  | 'lead'
  | 'shop_morale'
  | 'clean_stock'
  | 'stock_ready'
  // AUM2-CHG-251: company stage.
  | 'board_trust'
  | 'cash_buffer'
  | 'public_listed'
  | 'overseas_count';

export type IncidentEffect =
  | { op: 'sales_pct'; value: number; days: number }
  | { op: 'margin_pts'; value: number; days: number | null }
  | { op: 'take_pts'; value: number; days: number }
  | { op: 'taste_pts'; value: number; days: number }
  | { op: 'no_new_branches'; days: number }
  | { op: 'qc'; value: number }
  | { op: 'cash'; value: number }
  | { op: 'brand_rep'; value: number }
  | { op: 'hq_morale'; value: number; dept: string }
  | { op: 'trust'; value: number; archetype: string }
  | { op: 'cert_warn' }
  | { op: 'fx_lock'; mode: 'pre' | 'half' | 'shocked' }
  | { op: 'fx_shock' }
  | { op: 'chain'; chainId: string; delay?: [number, number] }
  // AUM2-CHG-250: shop effects before the company. Percent on the walk-in or Delivery demand, ingredient price, cooking speed or rent.
  | { op: 'dine_pct' | 'delivery_pct' | 'cost_pct' | 'cook_pct' | 'rent_pct'; value: number; days: number; after?: number }
  | { op: 'morale'; value: number; who: 'all' | 'best' }
  | { op: 'wage_up'; value: number }
  | { op: 'resign' };

export interface IncidentOptionDef {
  id: string;
  costThb?: number;
  costKind?: 'hedge_fee';
  /** Part of costThb that becomes the branch's Area deposit (an asset), not an expense. */
  depositThb?: number;
  factors: IncidentFactorId[];
  outcomes: Record<IncidentOutcome, IncidentEffect[]>;
}

export interface IncidentDef {
  id: string;
  target: IncidentTarget;
  /** Only arrives as the follow-up of a chain, never from the daily roll. */
  followUpOnly?: boolean;
  /** AUM2-CHG-251: the card only comes when the company has this: a shareholder, 3 branches, an acquired branch or a listing. */
  gate?: 'board' | 'branches3' | 'acquired' | 'listed';
  options: IncidentOptionDef[];
}

export interface IncidentFrequency {
  dailyChancePct: number;
  minGapDays: number;
  sameIncidentGapDays: number;
  autoPickAfterDays: number;
  /** Timed effects at once (a new one beyond this replaces the one with the fewest days left). */
  maxActiveEffects: number;
  /** Cards waiting for the player at once. */
  maxPending: number;
}

export interface IncidentsConfig {
  schemaVersion: number;
  source: string;
  frequency: IncidentFrequency & { preCompany: IncidentFrequency & { minDay: number } };
  outcomeWeights: Record<IncidentOutcome, { base: number; perS: number }>;
  tendency: { lowBelow: number; highFrom: number };
  chainDays: [number, number];
  domesticContributionPct: number;
  hedge: { feePctOfIncome30: number; minFeeThb: number; days: number };
  fxShockPct: number;
  incidents: IncidentDef[];
  chains: Record<string, { effects?: IncidentEffect[]; followUpIncidentId?: string }>;
}

export const INCIDENT_DATA = raw as unknown as IncidentsConfig;
export const INCIDENT_DEFS: readonly IncidentDef[] = INCIDENT_DATA.incidents;

export function incidentDefOf(id: string): IncidentDef {
  const d = INCIDENT_DEFS.find((x) => x.id === id);
  if (!d) throw new Error(`Unknown incident: ${id}`);
  return d;
}
