// Seven extra events (Aum 2026-12-14 "อนุญาตและเพิ่มเลย", AUM2-CHG-252): no copies of the 40 random events or the calendar.
import { describe, expect, it } from 'vitest';
import { CALENDAR_EVENTS, INGREDIENT_OPTIONS, RANDOM_EVENTS } from '../../src/config';
import { eventPricePct } from '../../src/engine';
import { rollMorningEvents } from '../../src/engine/events';
import { cloneState } from '../../src/engine/step';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState } from '../../src/state';

const IDS = ['competitor_closed', 'construction_site_lunch', 'big_concert_province', 'dairy_shortage', 'rocket_festival', 'north_cool_season_trip', 'coffee_chain_opens'];
const area = (category: 'commercial' | 'education', competitors: number) => ({ marketAreaId: `TH-10-${category}-01`, marketCategoryId: category, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: competitors });
const shop = (category: 'commercial' | 'education', competitors: number, seed = 5): GameState =>
  ({ ...createNewGameState(seed, { marketArea: area(category, competitors), allowedHours: { open: 7, close: 21 }, loanTermYears: 10 }), day: dayOfDate(0, 6, 1) });

/** Every event id that starts in a year of mornings at a shop. */
function started(s: GameState, days = 360): Set<string> {
  const seen = new Set<string>();
  const cur = cloneState(s);
  for (let d = 0; d < days; d++) {
    cur.day = s.day + d;
    rollMorningEvents(cur, false);
    for (const e of cur.events?.list ?? []) seen.add(e.id);
  }
  return seen;
}

describe('extra events', () => {
  it('are in the catalog once, with ids that no other event uses', () => {
    const all = [...RANDOM_EVENTS.map((e) => e.id), ...CALENDAR_EVENTS.map((e) => e.id)];
    for (const id of IDS) expect(all.filter((x) => x === id)).toHaveLength(1);
  });

  it('dairy shortage lifts only dairy prices, 20%', () => {
    const s = { ...shop('commercial', 1), events: { list: [{ id: 'dairy_shortage', announcedDay: 100, startDay: 100, endDay: 102, storyIndex: 0 }], lastEnded: {} } } as GameState;
    const milk = Object.keys(INGREDIENT_OPTIONS).find((k) => INGREDIENT_OPTIONS[k].parentIngredientId === 'milk_base')!;
    expect(eventPricePct({ ...s, day: 100 }, 100, milk)).toBe(20);
    expect(eventPricePct({ ...s, day: 100 }, 100, 'pork_belly')).toBe(0);
  });

  it('a competitor closes only where there is one, and the construction site only in business and factory areas', () => {
    expect(started(shop('commercial', 0)).has('competitor_closed')).toBe(false);
    expect(started(shop('education', 3)).has('construction_site_lunch')).toBe(false);
    const found = new Set<string>();
    for (let seed = 1; seed <= 6; seed++) for (const id of started(shop('commercial', 3, seed))) found.add(id);
    expect(found.has('competitor_closed')).toBe(true);
    expect(found.has('construction_site_lunch')).toBe(true);
    const def = (id: string) => RANDOM_EVENTS.find((e) => e.id === id)!;
    expect(def('competitor_closed').effects.competitorDelta).toBe(-1);
    expect(def('construction_site_lunch').conditions?.marketCategories).toEqual(['commercial', 'industrial']);
    expect(def('coffee_chain_opens').conditions?.businesses).toEqual(['coffee']);
  });
});
