// Phase 1 (Aum 2026-12-14): the 12-month festival calendar, channel changes and category prices.
import { describe, expect, it } from 'vitest';
import { CALENDAR_EVENTS } from '../../src/config';
import { calendarEventsOn, eventPricePct, getYearlyCalendarSchedule, marketPriceThb } from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { eventChannelMods } from '../../src/engine/events';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const shop = (seed = 7): GameState => createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
const onDay = (s: GameState, day: number): GameState => ({ ...s, day });

describe('festival calendar', () => {
  it('has 20 entries and the yearly schedule lists each once, on the days the morning roll uses', () => {
    expect(CALENDAR_EVENTS).toHaveLength(20);
    const s = shop();
    for (const year of [0, 1, 2]) {
      const list = getYearlyCalendarSchedule(s, year);
      expect(list.filter((o) => o.def.id !== 'payday')).toHaveLength(19);
      for (const o of list) {
        expect(calendarEventsOn(s.gameSeed, o.startDay).map((x) => x.def.id)).toContain(o.def.id);
        expect(calendarEventsOn(s.gameSeed, o.endDay).map((x) => x.def.id)).toContain(o.def.id);
      }
    }
  });

  it('Chinese New Year starts on a seeded day from 1 to 10 February', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const o = getYearlyCalendarSchedule(shop(seed), 1).find((x) => x.def.id === 'chinese_new_year')!;
      expect(o.startDay).toBeGreaterThanOrEqual(dayOfDate(1, 2, 1));
      expect(o.startDay).toBeLessThanOrEqual(dayOfDate(1, 2, 10));
      expect(o.endDay - o.startDay).toBe(2);
    }
  });

  it('category prices rise only while the festival lasts', () => {
    const s = shop();
    const cny = getYearlyCalendarSchedule(s, 1).find((x) => x.def.id === 'chinese_new_year')!;
    expect(eventPricePct(onDay(s, cny.startDay), cny.startDay, 'pork_belly')).toBe(25);
    expect(eventPricePct(onDay(s, cny.startDay), cny.startDay, 'north_cabbage')).toBe(0);
    expect(eventPricePct(onDay(s, cny.endDay + 1), cny.endDay + 1, 'pork_belly')).toBe(0);
    const veg = getYearlyCalendarSchedule(s, 1).find((x) => x.def.id === 'vegetarian_fest')!;
    expect(eventPricePct(onDay(s, veg.startDay), veg.startDay, 'north_cabbage')).toBe(20);
    expect(eventPricePct(onDay(s, veg.startDay), veg.startDay, 'pork_belly')).toBe(0);
    expect(marketPriceThb(onDay(s, veg.startDay), 'ingredient', 'pork_belly')).toBeGreaterThan(0);
  });

  it('new year lifts walk-in customers 40% and cuts Delivery 15%; the ceiling is 220% on a festival day', () => {
    const s = shop();
    const m = eventChannelMods(onDay(s, dayOfDate(0, 12, 31)))!;
    expect(m.storePct).toBe(140);
    expect(m.deliveryPct).toBe(85);
    expect(m.ceilingPct).toBe(220);
    expect(eventChannelMods(onDay(s, dayOfDate(0, 6, 1)))).toBeUndefined();
  });

  it('11 November: Delivery +60% and a markup over 15% makes the price effect 1.5 times stronger', () => {
    const s = shop();
    const d = dayOfDate(0, 11, 11);
    expect(eventChannelMods(onDay(s, d))!.deliveryPct).toBe(160);
    expect(eventChannelMods(onDay(s, d))!.elasticityMult).toBe(1);
    const high = { ...onDay(s, d), branch: { ...s.branch, deliveryMarkupPct: 20 } };
    expect(eventChannelMods(high)!.elasticityMult).toBe(1.5);
  });

  it('Songkran: provinces +50%, Bangkok offices -30%, Bangkok elsewhere unchanged', () => {
    const s = shop();
    const d = dayOfDate(0, 4, 13);
    const withArea = (provinceId: string, marketCategoryId: 'commercial' | 'tourism'): GameState => ({
      ...onDay(s, d),
      branch: { ...s.branch, provinceId, marketArea: { ...s.branch.marketArea!, marketCategoryId } },
    });
    expect(eventChannelMods(withArea('TH-50', 'commercial'))!.storePct).toBe(150);
    expect(eventChannelMods(withArea('TH-10', 'commercial'))!.storePct).toBe(70);
    expect(eventChannelMods(withArea('TH-10', 'tourism'))?.storePct ?? 100).toBe(100);
  });
});
