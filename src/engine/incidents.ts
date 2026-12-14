// Company and overseas incidents (AUM2-CHG-221): a morning card with 2 options; each option rolls one of 4 outcomes whose
// odds follow how ready the company really is. Effects last at most 30 days; a bad outcome can start a follow-up event.
import {
  CERT_DATA,
  HQ_MAX_LEVEL,
  INCIDENT_DATA,
  INCIDENT_OUTCOMES,
  countryOf,
  incidentDefOf,
  INCIDENT_DEFS,
  type IncidentDef,
  type IncidentEffect,
  type IncidentFactorId,
  type IncidentOptionDef,
  type IncidentOutcome,
} from '../config';
import type {
  ActiveIncidentEffect,
  GameState,
  IncidentDaySummary,
  IncidentScope,
  IncidentsState,
  IntlCountryOp,
  PendingIncident,
  ResolvedIncident,
} from '../state';
import { allBranches, branchCount, findBranch } from './branches';
import { hqStaffSalaryThb } from './cofounder';
import { officeRentPerMonthThb } from './company';
import { managedUnitsOf } from './ma';
import { branchDepositThb } from './branchMove';
import { wasteYesterday } from './events';
import { ownBranchesQc } from './qc';
import { isCertEffective } from './certifications';
import { mixSeed } from './demand';
import { adjustInvestorTrust, deptEffectiveLevel, hqStaffOf } from './hqDept';
import { isHoldingActive } from './holdingEffects';
import { intlIncome30Thb, intlOps, tasteFitOf } from './international';
import { roundHalfUp } from './math';
import { REP_MAX, REP_MIN, branchReputationOf, brandReputationOf, normalizeBrandKey } from './reputation';
import { createRng, type Rng } from './rng';
import { cloneState, postLedger, type Step } from './step';
import { subBrandsOf } from './ma';

const INCIDENT_SEED = 221;

export class IncidentError extends Error {
  constructor(public readonly reason: 'no_pending' | 'bad_option' | 'cash') {
    super(`Incident action refused: ${reason}`);
  }
}

/** The incident store in use: the company's, or the shop's before the company exists (AUM2-CHG-250). */
export function incidentsStateOf(state: GameState): IncidentsState | undefined {
  return state.company ? (state.company.incidents ?? state.preIncidents) : state.preIncidents;
}

/** Every card waiting for the player, oldest first. */
export function pendingIncidentsOf(state: GameState): PendingIncident[] {
  const inc = incidentsStateOf(state);
  if (!inc) return [];
  return [...(inc.pending ? [inc.pending] : []), ...(inc.queue ?? [])];
}

export function pendingIncidentOf(state: GameState): PendingIncident | null {
  return pendingIncidentsOf(state)[0] ?? null;
}

function ensureIncidents(state: GameState): IncidentsState {
  if (state.company) {
    const co = state.company;
    if (!co.incidents) {
      // The shop's cards, running effects and history go on into the company (AUM2-CHG-251).
      co.incidents = state.preIncidents ?? { pending: null, effects: [], hedges: [], chains: [] };
      delete state.preIncidents;
    }
    return co.incidents;
  }
  if (!state.preIncidents) state.preIncidents = { pending: null, effects: [], hedges: [], chains: [] };
  return state.preIncidents;
}

/** Put a card in the waiting place: the first slot, then the queue. */
function addPending(inc: IncidentsState, p: PendingIncident) {
  if (!inc.pending) inc.pending = p;
  else inc.queue = [...(inc.queue ?? []), p];
}

function removePending(inc: IncidentsState, p: PendingIncident) {
  const all = [...(inc.pending ? [inc.pending] : []), ...(inc.queue ?? [])].filter((x) => x !== p);
  inc.pending = all[0] ?? null;
  inc.queue = all.slice(1);
}

function frequencyOf(state: GameState) {
  return state.company ? INCIDENT_DATA.frequency : INCIDENT_DATA.frequency.preCompany;
}

/** The player's own skills (cook=FOOD, speed=END, service=SER, mgmt=OPS, mkt=MKT, acct_skill=ADM, rd_skill=PROC, lead=LEAD). */
const SKILL_TRAIT: Partial<Record<IncidentFactorId, 'FOOD' | 'END' | 'SER' | 'OPS' | 'MKT' | 'ADM' | 'PROC' | 'LEAD'>> = {
  cook: 'FOOD',
  speed: 'END',
  service: 'SER',
  mgmt: 'OPS',
  mkt: 'MKT',
  acct_skill: 'ADM',
  rd_skill: 'PROC',
  lead: 'LEAD',
};

/** What the head office costs a day: salaries and the office rent over 30 days. */
function hqBurnPerDay(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const salaries = co.staff.reduce((a, s) => a + hqStaffSalaryThb(s, state.day), 0);
  return (salaries + officeRentPerMonthThb(state, co.office.seats)) / 30;
}

/** Ingredients on hand (baht) that count as ready for a big order. */
const STOCK_READY_THB = 2000;

function liveOps(state: GameState): IntlCountryOp[] {
  return intlOps(state).filter((op) => op.setupDaysLeft <= 0) as IntlCountryOp[];
}

export function opOfScope(state: GameState, scope: IncidentScope): IntlCountryOp | undefined {
  if (scope.kind !== 'op') return undefined;
  return intlOps(state).find((o) => o.countryId === scope.countryId && o.brandKey === scope.brandKey) as IntlCountryOp | undefined;
}

// ---------------------------------------------------------------------------
// Readiness (factors 0..1) and outcome odds
// ---------------------------------------------------------------------------

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

function avgBrandRep(state: GameState, brandKey?: string): number {
  if (brandKey) return brandReputationOf(state, brandKey);
  const brands = subBrandsOf(state);
  if (brands.length === 0) return REP_MIN;
  return Math.max(...brands.map((b) => brandReputationOf(state, b.brandKey)));
}

export function factorValue(state: GameState, id: IncidentFactorId, scope: IncidentScope, brandKey?: string, branchId?: string): number {
  const op = opOfScope(state, scope);
  const branch = (branchId ? findBranch(state, branchId) : null) ?? state.branch;
  switch (id) {
    case 'cook':
    case 'speed':
    case 'service':
    case 'mgmt':
    case 'mkt':
    case 'acct_skill':
    case 'rd_skill':
    case 'lead': return clamp01((state.traits[SKILL_TRAIT[id]!] ?? 0) / 10);
    case 'board_trust': {
      const list = state.company?.investors ?? [];
      return list.length === 0 ? 0.6 : clamp01(list.reduce((a, i) => a + i.trust, 0) / list.length / 100);
    }
    case 'cash_buffer': {
      const days = hqBurnPerDay(state) > 0 ? state.cashThb / hqBurnPerDay(state) : 99;
      return days >= 60 ? 1 : days >= 30 ? 0.6 : 0.3;
    }
    case 'public_listed': {
      const m = state.company?.stockMarket;
      return m?.status !== 'listed' ? 0 : m.board === 'set' ? 1 : 0.75;
    }
    case 'overseas_count': return clamp01(liveOps(state).length / 3);
    case 'shop_morale': {
      const staff = branch.employees ?? [];
      return staff.length === 0 ? 0.5 : clamp01(staff.reduce((a, e) => a + e.morale, 0) / staff.length / 100);
    }
    case 'clean_stock': return wasteYesterday(state, branch) > 0 ? 0.3 : 1;
    case 'stock_ready': {
      const onHand = branch.ingredientLots.reduce((a, l) => a + l.quantity * l.unitCostThb, 0);
      return onHand >= STOCK_READY_THB ? 1 : 0.35;
    }
    case 'ops_lv': return clamp01(deptEffectiveLevel(state, 'operations') / HQ_MAX_LEVEL);
    case 'acct_lv': return clamp01(deptEffectiveLevel(state, 'accounting') / HQ_MAX_LEVEL);
    case 'purchasing_lv': return clamp01(deptEffectiveLevel(state, 'purchasing') / HQ_MAX_LEVEL);
    case 'mkt_lv': return clamp01(deptEffectiveLevel(state, 'marketing') / HQ_MAX_LEVEL);
    case 'rnd_lv': return clamp01(deptEffectiveLevel(state, 'research') / HQ_MAX_LEVEL);
    case 'hq_morale': {
      const staff = hqStaffOf(state);
      return staff.length === 0 ? 0 : clamp01(staff.reduce((s, x) => s + x.morale, 0) / staff.length / 100);
    }
    case 'iso': return isCertEffective(state, 'iso_9001') ? 1 : 0;
    case 'gmp': return isCertEffective(state, 'gmp') ? 1 : 0;
    case 'holding': return isHoldingActive(state) ? 1 : 0;
    case 'neg': return clamp01((state.traits.NEG ?? 0) / 10);
    case 'brand_stars': {
      const rep = state.company ? avgBrandRep(state, op?.brandKey ?? brandKey) : branchReputationOf(branch);
      return clamp01((rep - REP_MIN) / (REP_MAX - REP_MIN));
    }
    case 'taste': return op ? clamp01((tasteFitOf(op) - 70) / 50) : 0.5;
    case 'qc': {
      if (op) return clamp01(op.qcScore / 100);
      const own = brandKey ? ownBranchesQc(state, brandKey) : null;
      return clamp01((own ?? 80) / 100);
    }
    case 'localized': return op?.localized ? 1 : 0;
  }
}

export interface IncidentFactorView {
  id: IncidentFactorId;
  value: number;
  tone: 'good' | 'bad' | 'mid';
}

export interface IncidentOptionView {
  optionId: string;
  costThb: number;
  affordable: boolean;
  s: number;
  band: 'low' | 'mid' | 'high';
  factors: IncidentFactorView[];
}

export function hedgeFeeThb(state: GameState): number {
  const h = INCIDENT_DATA.hedge;
  return Math.max(h.minFeeThb, roundHalfUp((intlIncome30Thb(state) * h.feePctOfIncome30) / 100));
}

export function optionCostThb(state: GameState, opt: IncidentOptionDef): number {
  return opt.costKind === 'hedge_fee' ? hedgeFeeThb(state) : (opt.costThb ?? 0);
}

export function optionScore(state: GameState, opt: IncidentOptionDef, p: PendingIncident): { s: number; factors: IncidentFactorView[] } {
  const factors = opt.factors.map((id) => {
    const value = factorValue(state, id, p.scope, p.brandKey, p.branchId);
    return { id, value, tone: value >= 0.6 ? ('good' as const) : value < 0.4 ? ('bad' as const) : ('mid' as const) };
  });
  const s = factors.length === 0 ? 0.5 : factors.reduce((a, f) => a + f.value, 0) / factors.length;
  return { s, factors };
}

export function bandOf(s: number): 'low' | 'mid' | 'high' {
  const t = INCIDENT_DATA.tendency;
  return s < t.lowBelow ? 'low' : s >= t.highFrom ? 'high' : 'mid';
}

/** Odds in percent (sum 100) of the 4 outcomes at readiness s. */
export function outcomeOdds(s: number): Record<IncidentOutcome, number> {
  const w = INCIDENT_DATA.outcomeWeights;
  const out = {} as Record<IncidentOutcome, number>;
  let total = 0;
  for (const k of INCIDENT_OUTCOMES) {
    out[k] = Math.max(0, Math.round(w[k].base + w[k].perS * s));
    total += out[k];
  }
  out.plan += 100 - total;
  return out;
}

export function incidentPreview(state: GameState, p: PendingIncident): IncidentOptionView[] {
  const def = incidentDefOf(p.incidentId);
  return def.options.map((opt) => {
    const { s, factors } = optionScore(state, opt, p);
    const costThb = optionCostThb(state, opt);
    return { optionId: opt.id, costThb, affordable: state.cashThb >= costThb, s, band: bandOf(s), factors };
  });
}

// ---------------------------------------------------------------------------
// Rolling a new incident
// ---------------------------------------------------------------------------

/** Whether the company has what a card needs before it can come (AUM2-CHG-251). */
function gateOk(state: GameState, def: IncidentDef): boolean {
  switch (def.gate) {
    case 'board': return (state.company?.investors ?? []).length > 0;
    case 'branches3': return branchCount(state) >= 3;
    case 'acquired': return managedUnitsOf(state).some((g) => g.branchCount > 0);
    case 'listed': return state.company?.stockMarket?.status === 'listed';
    default: return true;
  }
}

function candidatesOf(state: GameState, def: IncidentDef): IncidentScope[] {
  if (!gateOk(state, def)) return [];
  const ops = liveOps(state);
  const scopeOf = (op: IntlCountryOp): IncidentScope => ({ kind: 'op', countryId: op.countryId, brandKey: op.brandKey });
  switch (def.target) {
    case 'shop':
    case 'shop_with_staff': return [{ kind: 'company' }];
    case 'partner_op': return ops.filter((o) => o.model !== 'direct_subsidiary').map(scopeOf);
    case 'any_op': return ops.map(scopeOf);
    case 'company': return [{ kind: 'company' }];
    case 'company_or_op': return [{ kind: 'company' }, ...ops.map(scopeOf)];
    case 'local_op': return ops.filter((o) => o.model !== 'master_franchise').map(scopeOf);
    case 'star_op': return ops.filter((o) => brandReputationOf(state, o.brandKey) >= 400).map(scopeOf);
  }
}

function brandForScope(state: GameState, scope: IncidentScope, rng: Rng): string | undefined {
  if (scope.kind === 'op') return scope.brandKey;
  const brands = subBrandsOf(state);
  return brands.length === 0 ? undefined : normalizeBrandKey(brands[rng.int(0, brands.length - 1)].brandKey);
}

const isShopTarget = (def: IncidentDef) => def.target === 'shop' || def.target === 'shop_with_staff';

/** The branch a shop card is about: one with staff for a staff card, else the branch the player is looking at. */
function shopBranchFor(state: GameState, def: IncidentDef, rng: Rng): string | null {
  if (def.target === 'shop') return state.branch.branchId;
  const staffed = allBranches(state).filter((b) => (b.employees ?? []).length > 0);
  return staffed.length === 0 ? null : staffed[rng.int(0, staffed.length - 1)].branchId;
}

function rollNewIncident(state: GameState, rng: Rng): PendingIncident | null {
  // The same incident comes back only after sameIncidentGapDays from when it last appeared (AUM2-CHG-223).
  const inc = incidentsStateOf(state);
  const last = inc?.lastDayById ?? {};
  const gap = frequencyOf(state).sameIncidentGapDays;
  const waiting = new Set(pendingIncidentsOf(state).map((x) => x.incidentId));
  // Shop cards belong to the time before the company; the company has its own list.
  const options = INCIDENT_DEFS.filter((def) => !def.followUpOnly && isShopTarget(def) === !state.company)
    .filter((def) => !waiting.has(def.id) && (last[def.id] == null || state.day - last[def.id] >= gap))
    .map((def) => ({ def, scopes: candidatesOf(state, def) }))
    .filter((x) => x.scopes.length > 0 && (!isShopTarget(x.def) || shopBranchFor(state, x.def, rng) != null));
  if (options.length === 0) return null;
  const pick = options[rng.int(0, options.length - 1)];
  const scope = pick.scopes[rng.int(0, pick.scopes.length - 1)];
  if (isShopTarget(pick.def)) {
    return { incidentId: pick.def.id, scope, appearedDay: state.day, branchId: shopBranchFor(state, pick.def, rng)! };
  }
  return { incidentId: pick.def.id, scope, brandKey: brandForScope(state, scope, rng), appearedDay: state.day };
}

// ---------------------------------------------------------------------------
// Applying effects
// ---------------------------------------------------------------------------

function addTimedEffect(
  inc: IncidentsState,
  state: GameState,
  kind: ActiveIncidentEffect['kind'],
  value: number,
  days: number | null,
  scope: IncidentScope,
  source: string,
  /** Shop effects: first day (the day itself for a card answered in the morning, tomorrow for one closed at night). */
  fromDay?: number,
) {
  const untilDay = days == null ? state.day + 36_500 : fromDay != null ? fromDay + days - 1 : state.day + days;
  inc.effects.push({ kind, value, untilDay, scope, source, ...(fromDay != null ? { fromDay } : {}) });
  // At most maxActiveEffects run together: the one with the fewest days left makes room (AUM2-CHG-250).
  const max = frequencyOf(state).maxActiveEffects;
  while (inc.effects.length > max) {
    let weakest = 0;
    inc.effects.forEach((e, i) => {
      if (e.untilDay < inc.effects[weakest].untilDay) weakest = i;
    });
    inc.effects.splice(weakest, 1);
  }
}

/** The best employee of a branch: most skill points, then the first hired; the manager only when nobody else is there. */
function bestEmployeeOf(state: GameState, branchId: string | undefined) {
  const branch = (branchId ? findBranch(state, branchId) : null) ?? state.branch;
  const list = branch.employees ?? [];
  const pool = list.filter((e) => e.employeeId !== branch.manager);
  const from = pool.length > 0 ? pool : list;
  let best = from[0];
  for (const e of from) {
    const sum = (x: typeof e) => Object.values(x.skills).reduce<number>((a, v) => a + (v ?? 0), 0);
    if (sum(e) > sum(best)) best = e;
  }
  return { branch, best };
}

function setBrandRep(state: GameState, brandKey: string | undefined, delta: number) {
  if (!brandKey) return;
  const key = normalizeBrandKey(brandKey);
  const next = Math.max(REP_MIN, Math.min(REP_MAX, brandReputationOf(state, key) + delta));
  state.brandReputations = { ...(state.brandReputations ?? {}), [key]: next };
}

function applyEffect(
  state: GameState,
  inc: IncidentsState,
  eff: IncidentEffect,
  scope: IncidentScope,
  brandKey: string | undefined,
  source: string,
  rng: Rng,
  shop: { branchId?: string; fromDay: number } = { fromDay: state.day },
) {
  const op = opOfScope(state, scope);
  switch (eff.op) {
    case 'dine_pct':
    case 'delivery_pct':
    case 'cost_pct':
    case 'cook_pct':
    case 'rent_pct':
      addTimedEffect(inc, state, eff.op, eff.value, eff.days, scope, source, shop.fromDay + (('after' in eff && eff.after) || 0));
      break;
    case 'morale': {
      const branch = (shop.branchId ? findBranch(state, shop.branchId) : null) ?? state.branch;
      const target = eff.who === 'best' ? bestEmployeeOf(state, shop.branchId).best : null;
      for (const e of branch.employees ?? []) {
        if (eff.who === 'all' || e === target) e.morale = Math.max(0, Math.min(100, e.morale + eff.value));
      }
      break;
    }
    case 'wage_up': {
      const { best } = bestEmployeeOf(state, shop.branchId);
      if (best) best.wageRaiseThb = (best.wageRaiseThb ?? 0) + eff.value;
      break;
    }
    case 'resign': {
      const { branch, best } = bestEmployeeOf(state, shop.branchId);
      if (!best) break;
      branch.employees = (branch.employees ?? []).filter((e) => e.employeeId !== best.employeeId);
      if (branch.manager === best.employeeId) branch.manager = 'player';
      break;
    }
    case 'sales_pct':
      addTimedEffect(inc, state, 'sales_pct', eff.value, eff.days, scope, source);
      break;
    case 'margin_pts':
    case 'take_pts':
    case 'taste_pts':
      if (scope.kind === 'op') addTimedEffect(inc, state, eff.op, eff.value, eff.days, scope, source);
      break;
    case 'no_new_branches':
      if (scope.kind === 'op') addTimedEffect(inc, state, 'no_new_branches', 1, eff.days, scope, source);
      break;
    case 'qc':
      if (op) op.qcScore = Math.max(0, Math.min(100, Math.round((op.qcScore + eff.value) * 10) / 10));
      else setBrandRep(state, brandKey, eff.value / 2);
      break;
    case 'cash': {
      const delta = eff.value < 0 ? -Math.min(state.cashThb, -eff.value) : eff.value;
      state.cashThb += delta;
      break;
    }
    case 'brand_rep':
      setBrandRep(state, brandKey, eff.value);
      break;
    case 'hq_morale':
      state.company!.staff = hqStaffOf(state).map((s) =>
        eff.dept === 'all' || s.department === eff.dept ? { ...s, morale: Math.max(0, Math.min(100, s.morale + eff.value)) } : s,
      );
      break;
    case 'trust':
      adjustInvestorTrust(state.company!, (investor) => (eff.archetype === 'all' || investor.archetype === eff.archetype ? eff.value : 0));
      break;
    case 'cert_warn': {
      const rec = state.company?.certifications?.find((r) => r.certId === 'gmp' && r.status === 'active');
      if (rec) {
        rec.status = 'probation';
        rec.offDays = Math.max(rec.offDays ?? 0, CERT_DATA.probationAfterOffDays);
      }
      break;
    }
    case 'fx_shock':
    case 'fx_lock': {
      if (!op) break;
      const c = countryOf(op.countryId);
      const intl = state.company!.international!;
      const rate = intl.fxRates[c.currencyCode] ?? { rateToThb: c.baseFxToThb, prevRateToThb: c.baseFxToThb };
      const shockPct = INCIDENT_DATA.fxShockPct / 100;
      const shocked = Math.round(rate.rateToThb * (1 - shockPct) * 1e6) / 1e6;
      const half = Math.round(rate.rateToThb * (1 - shockPct / 2) * 1e6) / 1e6;
      if (eff.op === 'fx_shock') {
        intl.fxRates[c.currencyCode] = { rateToThb: shocked, prevRateToThb: rate.rateToThb };
      } else {
        const locked = eff.mode === 'pre' ? rate.rateToThb : eff.mode === 'half' ? half : shocked;
        if (eff.mode !== 'pre') intl.fxRates[c.currencyCode] = { rateToThb: locked, prevRateToThb: rate.rateToThb };
        inc.hedges = inc.hedges.filter((h) => h.currencyCode !== c.currencyCode);
        inc.hedges.push({ currencyCode: c.currencyCode, rateToThb: locked, untilDay: state.day + INCIDENT_DATA.hedge.days });
      }
      break;
    }
    case 'chain': {
      const [lo, hi] = INCIDENT_DATA.chainDays;
      const [from, to] = eff.delay ?? [lo, hi];
      inc.chains.push({ chainId: eff.chainId, dueDay: state.day + rng.int(from, to), scope, brandKey, ...(shop.branchId ? { branchId: shop.branchId } : {}) });
      break;
    }
  }
}

function rollOutcome(s: number, rng: Rng): IncidentOutcome {
  const odds = outcomeOdds(s);
  let r = rng.next() * 100;
  for (const k of INCIDENT_OUTCOMES) {
    r -= odds[k];
    if (r < 0) return k;
  }
  return 'plan';
}

function resolveInPlace(state: GameState, p: PendingIncident, optionIndex: number, auto: boolean): ResolvedIncident {
  const inc = ensureIncidents(state);
  const def = incidentDefOf(p.incidentId);
  const opt = def.options[optionIndex];
  const slot = Math.max(0, pendingIncidentsOf(state).indexOf(p));
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, INCIDENT_SEED + 7, optionIndex + 16 * slot));
  const cost = Math.min(state.cashThb, optionCostThb(state, opt));
  state.cashThb -= cost;
  // Part of the cost can be the branch's Area deposit: an asset that comes back when the branch moves or closes.
  const depositThb = Math.min(cost, opt.depositThb ?? 0);
  if (depositThb > 0) {
    const branch = (p.branchId ? findBranch(state, p.branchId) : null) ?? state.branch;
    branch.depositThb = branchDepositThb(state, branch.branchId) + depositThb;
    postLedger(state, { type: 'area_deposit', branchId: branch.branchId, cashOutThb: depositThb, assetInThb: depositThb });
  }
  const { s } = optionScore(state, opt, p);
  const outcome = rollOutcome(s, rng);
  // A card answered in the morning counts from today; one closed at night counts from tomorrow.
  const shop = { branchId: p.branchId, fromDay: auto ? state.day + 1 : state.day };
  for (const eff of opt.outcomes[outcome]) applyEffect(state, inc, eff, p.scope, p.brandKey, p.incidentId, rng, shop);
  const result: ResolvedIncident = {
    incidentId: p.incidentId,
    optionId: opt.id,
    outcome,
    day: state.day,
    scope: p.scope,
    ...(p.branchId ? { branchId: p.branchId } : {}),
    ...(auto ? { auto: true } : {}),
  };
  removePending(inc, p);
  inc.lastIncidentDay = state.day;
  inc.lastResult = result;
  inc.history = [result, ...(inc.history ?? [])].slice(0, 50);
  postLedger(state, { type: 'incident_resolved', incidentId: p.incidentId, optionId: opt.id, outcome, costThb: cost - depositThb, auto });
  return result;
}

/** The player picks an option on the morning card (the first waiting card, or the one named). */
export function resolveIncident(input: GameState, optionId: string, incidentId?: string): Step<ResolvedIncident> {
  const waiting = pendingIncidentsOf(input);
  const p = incidentId ? waiting.find((x) => x.incidentId === incidentId) : waiting[0];
  if (!p) throw new IncidentError('no_pending');
  const def = incidentDefOf(p.incidentId);
  const idx = def.options.findIndex((o) => o.id === optionId);
  if (idx < 0) throw new IncidentError('bad_option');
  if (input.cashThb < optionCostThb(input, def.options[idx])) throw new IncidentError('cash');
  const state = cloneState(input);
  const target = pendingIncidentsOf(state)[waiting.indexOf(p)];
  return { state, result: resolveInPlace(state, target, idx, false) };
}

// ---------------------------------------------------------------------------
// Daily closing
// ---------------------------------------------------------------------------

/** Daily closing: effects expire, Thai-business effects pay, follow-ups arrive, waiting cards are decided, a new one may appear. */
export function stepIncidentsDay(state: GameState): IncidentDaySummary | null {
  const f = frequencyOf(state);
  // Before the company the shop cards start on day 8 (AUM2-CHG-250).
  const minDay = state.company ? 0 : INCIDENT_DATA.frequency.preCompany.minDay;
  const inc = incidentsStateOf(state);
  if (!state.company && state.day < minDay && !inc) return null;
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, INCIDENT_SEED));
  const summary: IncidentDaySummary = { incomeThb: 0 };
  let touched = false;

  if (inc) {
    inc.effects = inc.effects.filter((e) => e.untilDay >= state.day);
    inc.hedges = inc.hedges.filter((h) => h.untilDay >= state.day);
    // Effects on the Thai business: a share of yesterday's sales, at the contribution margin of a sale.
    const yesterday = state.lastReport?.revenueThb ?? 0;
    for (const e of inc.effects) {
      if (e.kind === 'sales_pct' && e.scope.kind === 'company') {
        summary.incomeThb += roundHalfUp((yesterday * e.value * INCIDENT_DATA.domesticContributionPct) / 10000);
      }
    }
    if (summary.incomeThb !== 0) {
      const after = state.cashThb + summary.incomeThb;
      if (after < 0) summary.shortfallThb = -after;
      state.cashThb = Math.max(0, after);
      postLedger(state, { type: 'incident_effect_income', amountThb: summary.incomeThb });
      touched = true;
    }
    // Follow-up events whose day has come: an automatic result, or a new card (when there is room for it).
    const due = inc.chains.filter((c) => c.dueDay <= state.day);
    if (due.length > 0) {
      for (const c of due) {
        const chain = INCIDENT_DATA.chains[c.chainId];
        if (chain?.followUpIncidentId) {
          if (pendingIncidentsOf(state).length >= f.maxPending) {
            c.dueDay = state.day + 1;
            continue;
          }
          addPending(inc, { incidentId: chain.followUpIncidentId, scope: c.scope, brandKey: c.brandKey, appearedDay: state.day, ...(c.branchId ? { branchId: c.branchId } : {}) });
          summary.appearedId = chain.followUpIncidentId;
        } else {
          for (const eff of chain?.effects ?? []) {
            applyEffect(state, inc, eff, c.scope, c.brandKey, c.chainId, rng, { branchId: c.branchId, fromDay: state.day + 1 });
          }
          summary.chainDueId = c.chainId;
        }
        c.dueDay = Number.NEGATIVE_INFINITY;
        postLedger(state, { type: 'incident_chain', chainId: c.chainId });
      }
      inc.chains = inc.chains.filter((c) => c.dueDay !== Number.NEGATIVE_INFINITY);
      touched = true;
    }
    // A card nobody decided: the middle option after the waiting days.
    for (const p of pendingIncidentsOf(state)) {
      if (state.day - p.appearedDay >= f.autoPickAfterDays) {
        const def = incidentDefOf(p.incidentId);
        summary.autoResolved = resolveInPlace(state, p, Math.min(1, def.options.length - 1), true);
        touched = true;
      }
    }
  }

  const live = ensureIncidents(state);
  if (
    state.day >= minDay &&
    !summary.appearedId &&
    pendingIncidentsOf(state).length < f.maxPending &&
    state.day - (live.lastIncidentDay ?? -999) >= f.minGapDays &&
    rng.next() * 100 < f.dailyChancePct
  ) {
    const next = rollNewIncident(state, rng);
    if (next) {
      addPending(live, next);
      live.lastDayById = { ...(live.lastDayById ?? {}), [next.incidentId]: state.day };
      summary.appearedId = next.incidentId;
      postLedger(state, { type: 'incident_appeared', incidentId: next.incidentId });
      touched = true;
    }
  }
  return touched ? summary : null;
}
