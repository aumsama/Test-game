// Overseas market numbers used by valuation and net assets (AUM2-CHG-220). Reads only the save and config, so the
// company and stock market code can use it without an import cycle.
import { INTL_DATA } from '../config';
import type { GameState } from '../state';

/** Global Brand Bonus: +3% company value per country with a profit over the last 30 days, at most +30%. */
export function globalBrandBonusPct(state: GameState): number {
  const ops = state.company?.international?.operations ?? [];
  const profitByCountry = new Map<string, number>();
  for (const op of ops) {
    const p = (op.profitDays ?? []).reduce((s, v) => s + v, 0);
    profitByCountry.set(op.countryId, (profitByCountry.get(op.countryId) ?? 0) + p);
  }
  const winners = [...profitByCountry.values()].filter((p) => p > 0).length;
  const g = INTL_DATA.globalBrandBonus;
  return Math.min(g.maxPct, winners * g.perCountryPct);
}

/** What the company has put into overseas markets, at cost (part of its gross assets). */
export function intlInvestedThb(state: GameState): number {
  return (state.company?.international?.operations ?? []).reduce((s, op) => s + Math.max(0, op.investedThb ?? 0), 0);
}
