// Phase 2 (Aum 2026-12-14): 40 random events, packaging and cooking speed effects, price categories.
import { describe, expect, it } from 'vitest';
import { EVENT_RULES, RANDOM_EVENTS } from '../../src/config';
import { eventChannelMods, eventCookSpeedPct, eventPackagingPricePct, eventPricePct, marketPriceThb } from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState, type ScheduledEvent } from '../../src/state';

const DAY = dayOfDate(0, 6, 1);
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const base = (): GameState => ({ ...createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 }), day: DAY });
const withEvents = (s: GameState, list: ScheduledEvent[]): GameState => ({ ...s, events: { list, lastEnded: {} } });
const on = (id: string, params?: ScheduledEvent['params']): ScheduledEvent => ({ id, announcedDay: DAY, startDay: DAY, endDay: DAY + 3, storyIndex: 0, ...(params ? { params } : {}) });

describe('daily random events', () => {
  it('has 47 events (40 and the 7 extra), 5 at once, repeat waits of 7 and 21 days and the wage request below morale 45', () => {
    expect(RANDOM_EVENTS).toHaveLength(47);
    expect(EVENT_RULES.maxActiveRandom).toBe(5);
    expect(EVENT_RULES.repeatCooldownDays).toBe(7);
    expect(EVENT_RULES.majorRepeatCooldownDays).toBe(21);
    expect(EVENT_RULES.wageRequest.moraleBelow).toBe(45);
    expect(RANDOM_EVENTS.find((e) => e.id === 'staff_sick')!.lowMoraleChancePct).toBe(6);
    expect(RANDOM_EVENTS.filter((e) => e.majorCooldown).map((e) => e.id).sort()).toEqual(
      ['damaged_goods', 'earthquake', 'economic_crisis', 'epidemic', 'flood', 'power_outage', 'theft', 'water_outage'],
    );
  });

  it('packaging, meat and farm surplus change only their own prices', () => {
    const s = withEvents(base(), [on('packaging_shortage'), on('meat_price_surge'), on('seasonal_farm_surplus', { category: 'vegetable' })]);
    expect(eventPackagingPricePct(s)).toBe(30);
    expect(eventPricePct(s, DAY, 'pork_belly')).toBe(20);
    expect(eventPricePct(s, DAY, 'north_cabbage')).toBe(-25);
    expect(eventPricePct(s, DAY, 'banana_fresh')).toBe(0);
    expect(marketPriceThb(s, 'packaging', 'packaging_box_foam_t1')).toBeGreaterThan(marketPriceThb(base(), 'packaging', 'packaging_box_foam_t1'));
  });

  it('team sync raises cooking speed 15% and a delivery promo only lifts Delivery', () => {
    const s = withEvents(base(), [on('team_sync_boost'), on('delivery_app_promo')]);
    expect(eventCookSpeedPct(s)).toBe(15);
    const m = eventChannelMods(s)!;
    expect(m.storePct).toBe(100);
    expect(m.deliveryPct).toBe(145);
  });

  it('a rival price cut lowers walk-in customers 20% and what they accept', () => {
    const m = eventChannelMods(withEvents(base(), [on('rival_price_cut')]))!;
    expect(m.storePct).toBe(80);
    expect(m.tolerancePct).toBe(-5);
  });
});
