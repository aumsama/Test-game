// Readers for timed incident effects and FX hedges (AUM2-CHG-221). Light on purpose: international.ts imports this file,
// so it may only import config and state.
import type { ActiveIncidentEffect, GameState, IncidentScope } from '../state';

export function incidentsOf(state: GameState) {
  return state.company ? (state.company.incidents ?? state.preIncidents) : state.preIncidents;
}

type ShopKind = 'dine_pct' | 'delivery_pct' | 'cost_pct' | 'cook_pct' | 'rent_pct';

/** Sum in % of one kind of shop effect (AUM2-CHG-250) that is running on a day; it covers every branch of the player. */
export function incidentShopPct(state: GameState, kind: ShopKind, day = state.day): number {
  const list = incidentsOf(state)?.effects;
  if (!list) return 0;
  let sum = 0;
  for (const e of list) {
    if (e.kind === kind && e.untilDay >= day && (e.fromDay ?? 0) <= day) sum += e.value;
  }
  return sum;
}

function scopeMatches(effectScope: IncidentScope, countryId: string | null, brandKey: string | null): boolean {
  if (effectScope.kind === 'company') return countryId == null;
  return effectScope.countryId === countryId && effectScope.brandKey === brandKey;
}

/** Sum of the values of one kind of timed effect that lands on a market (or on the Thai business when countryId is null). */
export function incidentEffectSum(
  state: GameState,
  kind: ActiveIncidentEffect['kind'],
  countryId: string | null,
  brandKey: string | null,
): number {
  const list = incidentsOf(state)?.effects;
  if (!list) return 0;
  let sum = 0;
  for (const e of list) {
    if (e.kind === kind && e.untilDay >= state.day && (e.fromDay ?? 0) <= state.day && scopeMatches(e.scope, countryId, brandKey)) sum += e.value;
  }
  return sum;
}

export function hasIncidentEffect(
  state: GameState,
  kind: ActiveIncidentEffect['kind'],
  countryId: string | null,
  brandKey: string | null,
): boolean {
  return (incidentsOf(state)?.effects ?? []).some(
    (e) => e.kind === kind && e.untilDay >= state.day && scopeMatches(e.scope, countryId, brandKey),
  );
}

/** Locked exchange rate for a currency while a hedge is running, else null. */
export function hedgeRateOf(state: GameState, currencyCode: string): number | null {
  const h = incidentsOf(state)?.hedges?.find((x) => x.currencyCode === currencyCode && x.untilDay >= state.day);
  return h ? h.rateToThb : null;
}
