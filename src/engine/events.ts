// Random events (AUM2-CHG-131, Aum 2026-12-02; file 02 "Random Events", file 06 §9).
// Every morning at 05:00 the career rolls new events from the game seed and the day, so a reload replays the same
// events. Rules: at most 3 random events at once, one event per group, one customer-changing event at a time (calendar
// events included), no bad event in the first 7 days, the same event waits 14 days after it ends, and an event warned
// N days ahead holds its group from the warning day to its last day. Calendar events come from the date alone.
// AUM2-CHG-138 (multi-branch design §8): every event happens at a level. Country events (calendar, economy, the
// wholesale market, electricity, interest) happen once for every branch; province events (weather, flood, earthquake,
// tourism) happen once per province with a branch, to every branch there; branch events (around and inside the shop,
// staff, rent) happen at one branch. The rules above count per branch, with country and province events counting at
// every branch they touch; a country or province event may start while at least one branch it touches has room for
// it. A branch opened during the career has 7 days without bad branch events, like the start of the career.
import {
  CALENDAR_EVENTS,
  EVENT_RULES,
  HARVEST_SEASONS,
  MARKET_VISIT_HOURS,
  MORALE,
  RANDOM_EVENTS,
  SEGMENT_IDS,
  SUPPLY_CATEGORIES,
  WEATHER_EFFECTS,
  getIngredientOption,
  type CalendarEventDef,
  type EventEffects,
  type EventScope,
  type RandomEventDef,
  type SegmentId,
  type WeatherType,
} from '../config';
import type { Branch, Employee, EventParams, EventsState, GameState, NewsItem, ScheduledEvent } from '../state';
import { FIRST_BRANCH_ID, branchIdsInOrder, findBranch, playerBranchIdOf } from './branches';
import { calendarDate, dayOfDate, monthOf, yearIndexOf } from './calendar';
import { dayWeather, mixSeed } from './demand';
import { incidentShopPct } from './incidentEffects';
import { weatherRegionOfProvince } from './marketAreas';
import { createRng } from './rng';
import { roundHalfUp } from './math';
import { cloneState, postLedger, type Step } from './step';

const STREAM_EVENT = 0xe7e7;

/** Event state of a career; older saves have none and start with no events. */
export function eventsOf(state: GameState): EventsState {
  return state.events ?? { list: [], lastEnded: {} };
}

function ensureEvents(state: GameState): EventsState {
  return (state.events ??= { list: [], lastEnded: {} });
}

/** An event that changes something on a day: a random one in effect, or a calendar one. */
export interface ActiveEvent {
  id: string;
  kind: 'random' | 'calendar';
  def: RandomEventDef | CalendarEventDef;
  startDay: number;
  endDay: number;
  storyIndex: number;
  params?: EventParams;
}

// ---------- Calendar ----------

export interface CalendarOccurrence {
  def: CalendarEventDef;
  startDay: number;
  endDay: number;
}

/** Election day of a career year: a seeded day in March, away from payday (25th–27th). */
function electionDayOfMonth(gameSeed: number, yearIndex: number): number {
  const days: number[] = [];
  for (let d = 1; d <= 31; d++) if (d < 25 || d > 27) days.push(d);
  return days[createRng(mixSeed(gameSeed, yearIndex, STREAM_EVENT, 0xe1ec)).int(0, days.length - 1)];
}

/** Calendar occurrences that start in a career year, worked out once per year and kept (AUM2-CHG-151: speed). */
const yearOccurrences = new Map<string, readonly CalendarOccurrence[]>();
function calendarOccurrencesOfYear(gameSeed: number, yearIndex: number): readonly CalendarOccurrence[] {
  const key = `${gameSeed}:${yearIndex}`;
  let out = yearOccurrences.get(key);
  if (!out) {
    if (yearOccurrences.size > 1000) yearOccurrences.clear();
    out = buildOccurrencesOfYear(gameSeed, yearIndex);
    yearOccurrences.set(key, out);
  }
  return out;
}

/** Calendar occurrences that start in a career year (year −1 covers New Year running into day 1). */
function buildOccurrencesOfYear(gameSeed: number, yearIndex: number): CalendarOccurrence[] {
  const out: CalendarOccurrence[] = [];
  for (const def of CALENDAR_EVENTS) {
    const starts: number[] = [];
    if (def.monthlyDay != null) {
      for (let m = 1; m <= 12; m++) starts.push(dayOfDate(yearIndex, m, def.monthlyDay));
    } else if (def.yearlyRandomInMonth != null) {
      starts.push(dayOfDate(yearIndex, def.yearlyRandomInMonth, electionDayOfMonth(gameSeed, yearIndex)));
    } else if (def.yearlyRandomRange != null) {
      const r = def.yearlyRandomRange;
      starts.push(dayOfDate(yearIndex, r.month, createRng(mixSeed(gameSeed, yearIndex, STREAM_EVENT, 0xc4e)).int(r.from, r.to)));
    } else if (def.startMonth != null && def.startDay != null) {
      starts.push(dayOfDate(yearIndex, def.startMonth, def.startDay));
    }
    for (const s of starts) out.push({ def, startDay: s, endDay: s + def.durationDays - 1 });
  }
  return out;
}

/** Calendar occurrences whose effect or warning touches [fromDay, toDay]. */
export function calendarOccurrences(gameSeed: number, fromDay: number, toDay: number): CalendarOccurrence[] {
  const out: CalendarOccurrence[] = [];
  for (let y = yearIndexOf(fromDay) - 1; y <= yearIndexOf(toDay) + 1; y++) {
    for (const o of calendarOccurrencesOfYear(gameSeed, y)) {
      if (o.endDay >= fromDay && o.startDay - o.def.warnDays <= toDay) out.push(o);
    }
  }
  return out.sort((a, b) => a.startDay - b.startDay);
}

/** Calendar events in effect on a day. */
export function calendarEventsOn(gameSeed: number, day: number): CalendarOccurrence[] {
  // Kept per day (AUM2-CHG-151: speed); a copy goes out so a caller cannot change the kept list.
  const key = `${gameSeed}:${day}`;
  let out = dayCalendar.get(key);
  if (!out) {
    if (dayCalendar.size > 2000) dayCalendar.clear();
    out = calendarOccurrences(gameSeed, day, day).filter((o) => o.startDay <= day && day <= o.endDay);
    dayCalendar.set(key, out);
  }
  return out.slice();
}
const dayCalendar = new Map<string, CalendarOccurrence[]>();

/** Story of a calendar occurrence, picked from its start day so every day of it tells the same story. */
function calendarStoryIndex(gameSeed: number, o: CalendarOccurrence): number {
  const key = `${gameSeed}:${o.def.id}:${o.startDay}`;
  let story = storyIndexes.get(key);
  if (story == null) {
    if (storyIndexes.size > 5000) storyIndexes.clear();
    story = pickCalendarStory(gameSeed, o);
    storyIndexes.set(key, story);
  }
  return story;
}
const storyIndexes = new Map<string, number>();

function pickCalendarStory(gameSeed: number, o: CalendarOccurrence): number {
  return createRng(mixSeed(gameSeed, o.startDay, STREAM_EVENT, 0xca1)).int(0, Math.max(0, o.def.stories.length - 1));
}

// ---------- Where events happen (AUM2-CHG-138) ----------

// Looked up by id from a map built once (AUM2-CHG-151: speed); the first entry of an id wins, as with find.
const RANDOM_BY_ID = new Map<string, RandomEventDef>();
for (const e of RANDOM_EVENTS) if (!RANDOM_BY_ID.has(e.id)) RANDOM_BY_ID.set(e.id, e);
const randomDef = (id: string) => RANDOM_BY_ID.get(id);

/** A branch as events see it: its own events, its province's and the country's. */
export interface EventPlace {
  branchId: string;
  provinceId: string;
}

export function placeOf(branch: Branch): EventPlace {
  return { branchId: branch.branchId, provinceId: branch.provinceId };
}

/** Level of an event or news id: random events from the catalog; interest and calendar country; rent and wages branch. */
export function eventScopeOf(id: string): EventScope {
  const def = randomDef(id);
  if (def) return def.scope;
  if (id === 'rent_raise' || id === 'wage_request') return 'branch';
  return 'country';
}

interface Placed {
  provinceId?: string;
  branchId?: string;
}

/** Whether an event or news item touches a branch: country ones always, province ones in its province, its own. */
export function appliesTo(e: Placed, place: EventPlace): boolean {
  if (e.branchId != null) return e.branchId === place.branchId;
  if (e.provinceId != null) return e.provinceId === place.provinceId;
  return true;
}

/** Only the place fields that are set, so country events carry none. */
function placeTags(e: Placed): Placed {
  const out: Placed = {};
  if (e.provinceId != null) out.provinceId = e.provinceId;
  if (e.branchId != null) out.branchId = e.branchId;
  return out;
}

/** Key of the 14-day repeat wait: the id for country events, `id@province` / `id@branch` for the others. */
function scopeKey(e: { id: string } & Placed): string {
  if (e.branchId != null) return `${e.id}@${e.branchId}`;
  if (e.provinceId != null) return `${e.id}@${e.provinceId}`;
  return e.id;
}

/** Province the career started in (its weather and events keep the original roll). */
export function homeProvinceOf(state: GameState): string {
  return state.homeProvinceId ?? findBranch(state, FIRST_BRANCH_ID)?.provinceId ?? state.branch.provinceId;
}

/** A province's weather on a day: every province rolls its own; the home province keeps the career's original roll. */
export function provinceWeather(state: GameState, provinceId: string, day = state.day): WeatherType {
  const region = weatherRegionOfProvince(provinceId);
  return provinceId === homeProvinceOf(state)
    ? dayWeather(state.gameSeed, day, undefined, region)
    : dayWeather(state.gameSeed, day, hashId(provinceId), region);
}

/**
 * The branch the trip to the Wholesale Market starts from: the player's, since the player goes to the market (its
 * traffic jam counts); the branch being looked at when the player runs none.
 */
export function marketPlace(state: GameState): EventPlace {
  const id = playerBranchIdOf(state);
  return placeOf((id ? findBranch(state, id) : null) ?? state.branch);
}

/**
 * The Wholesale Market is one market for every branch (Aum 2026-12-03): its prices and missing goods follow only
 * country-level events, so no province or branch event matches this place.
 */
const WHOLE_MARKET: EventPlace = { branchId: '', provinceId: '' };

// ---------- Events in effect ----------

/** Last day an event holds the customer group. */
function customerEndDay(e: ScheduledEvent, def: RandomEventDef): number {
  return e.startDay + (def.customerDays ?? def.durationDays) - 1;
}

/** Random and calendar events in effect on a day (default today) at a branch (default the one being looked at). */
export function activeEvents(state: GameState, day = state.day, place: EventPlace = placeOf(state.branch)): ActiveEvent[] {
  const out: ActiveEvent[] = [];
  for (const o of calendarEventsOn(state.gameSeed, day)) {
    out.push({ id: o.def.id, kind: 'calendar', def: o.def, startDay: o.startDay, endDay: o.endDay, storyIndex: calendarStoryIndex(state.gameSeed, o) });
  }
  for (const e of eventsAt(eventsOf(state).list, place)) {
    const def = randomDef(e.id);
    if (!def || e.startDay > day || e.endDay < day) continue;
    out.push({ id: e.id, kind: 'random', def, startDay: e.startDay, endDay: e.endDay, storyIndex: e.storyIndex, params: e.params });
  }
  return out;
}

/**
 * The scheduled events that touch a place, in list order (the same as filtering with appliesTo). The list is indexed
 * by place once and kept until it changes (AUM2-CHG-151: speed). A list only grows by push or is replaced by a new
 * filtered one, and events in it are never changed, so its length tells whether the index still holds.
 */
interface PlaceIndex {
  length: number;
  country: number[];
  byProvince: Map<string, number[]>;
  byBranch: Map<string, number[]>;
}
const placeIndexes = new WeakMap<readonly ScheduledEvent[], PlaceIndex>();

function eventsAt(list: readonly ScheduledEvent[], place: EventPlace): ScheduledEvent[] {
  let ix = placeIndexes.get(list);
  if (!ix || ix.length !== list.length) {
    ix = { length: list.length, country: [], byProvince: new Map(), byBranch: new Map() };
    list.forEach((e, i) => {
      if (e.branchId != null) {
        const a = ix!.byBranch.get(e.branchId);
        if (a) a.push(i);
        else ix!.byBranch.set(e.branchId, [i]);
      } else if (e.provinceId != null) {
        const a = ix!.byProvince.get(e.provinceId);
        if (a) a.push(i);
        else ix!.byProvince.set(e.provinceId, [i]);
      } else ix!.country.push(i);
    });
    placeIndexes.set(list, ix);
  }
  const at = [...ix.country, ...(ix.byProvince.get(place.provinceId) ?? []), ...(ix.byBranch.get(place.branchId) ?? [])];
  if (at.length === 0) return [];
  at.sort((a, b) => a - b);
  return at.map((i) => list[i]);
}

/**
 * Events the calendar shows on a day (Aum 2026-12-02): only events that have started by today, so nothing that is
 * still to come; calendar holidays the same way. Ended random events come from the history.
 */
export function calendarDayEvents(state: GameState, day: number, place: EventPlace = placeOf(state.branch)): ActiveEvent[] {
  const out: ActiveEvent[] = [];
  for (const o of calendarEventsOn(state.gameSeed, day)) {
    if (o.startDay > state.day) continue;
    out.push({ id: o.def.id, kind: 'calendar', def: o.def, startDay: o.startDay, endDay: o.endDay, storyIndex: calendarStoryIndex(state.gameSeed, o) });
  }
  const ev = eventsOf(state);
  for (const e of [...(ev.history ?? []), ...ev.list]) {
    const def = randomDef(e.id);
    if (!def || e.startDay > state.day || e.startDay > day || e.endDay < day || !appliesTo(e, place)) continue;
    out.push({ id: e.id, kind: 'random', def, startDay: e.startDay, endDay: e.endDay, storyIndex: e.storyIndex, params: e.params });
  }
  return out;
}

/** Events announced but not started yet (random, calendar in their warning days, permanent). */
export function upcomingEvents(state: GameState, place: EventPlace = placeOf(state.branch)): ScheduledEvent[] {
  const out: ScheduledEvent[] = eventsOf(state).list.filter((e) => e.startDay > state.day && appliesTo(e, place));
  for (const o of calendarOccurrences(state.gameSeed, state.day, state.day + 7)) {
    if (o.startDay > state.day && o.startDay - o.def.warnDays <= state.day) {
      out.push({ id: o.def.id, announcedDay: o.startDay - o.def.warnDays, startDay: o.startDay, endDay: o.endDay, storyIndex: calendarStoryIndex(state.gameSeed, o) });
    }
  }
  return out.sort((a, b) => a.startDay - b.startDay);
}

function effectsOn(state: GameState, day = state.day, place: EventPlace = placeOf(state.branch)): { e: ActiveEvent; fx: EventEffects }[] {
  return activeEvents(state, day, place).map((e) => ({ e, fx: e.def.effects }));
}

/** Events in effect today at the Wholesale Market (country level only: one market for everyone). */
export function marketEvents(state: GameState): ActiveEvent[] {
  return activeEvents(state, state.day, WHOLE_MARKET);
}

/**
 * Customer change of today's events in % by Segment (100 = no change); undefined when no event changes customers.
 * Traffic and purchase changes multiply; a Segment override replaces both (epidemic: health-conscious −10%).
 */
export function eventDemandPct(state: GameState, day = state.day): Partial<Record<SegmentId, number>> | undefined {
  const category = state.branch.marketArea?.marketCategoryId;
  let any = false;
  const pct: Partial<Record<SegmentId, number>> = {};
  for (const seg of SEGMENT_IDS) pct[seg] = 100;
  for (const { fx } of effectsOn(state, day)) {
    if (!fx.trafficPct && !fx.segmentPct && !fx.segmentOverridePct && !fx.businessPct) continue;
    const traffic = category ? (fx.trafficPct?.[category] ?? fx.trafficPct?.all ?? 0) : 0;
    const business = fx.businessPct?.[state.branch.businessTypeId] ?? 0;
    for (const seg of SEGMENT_IDS) {
      const override = fx.segmentOverridePct?.[seg];
      const segPct = fx.segmentPct?.[seg] ?? fx.segmentPct?.all ?? 0;
      const factor = override != null ? 100 + override : ((100 + traffic) * (100 + segPct + business)) / 100;
      if (factor !== 100) any = true;
      pct[seg] = Math.round(((pct[seg] ?? 100) * factor) / 100);
    }
  }
  return any ? pct : undefined;
}

/** Competitors added by today's events (high competition: +1). */
export function eventCompetitorDelta(state: GameState): number {
  return effectsOn(state).reduce((s, { fx }) => s + (fx.competitorDelta ?? 0), 0);
}

/** The viral menu of today and its Product Preference bonus. */
export function viralMenu(state: GameState): { productId: string; bonus: number } | null {
  for (const { e, fx } of effectsOn(state)) {
    if (fx.viralPreferenceBonus && e.params?.productId) return { productId: e.params.productId, bonus: fx.viralPreferenceBonus };
  }
  return null;
}

/** Hours a Wholesale Market visit takes: none now (Aum 2026-12-07); no event or weather changes it. */
export function marketVisitHours(_state?: GameState): number {
  return MARKET_VISIT_HOURS;
}

/** Event that keeps the shop closed today (flood's first days); null when the shop may open. */
export function closedByEvent(state: GameState, day = state.day, place: EventPlace = placeOf(state.branch)): string | null {
  for (const e of activeEvents(state, day, place)) {
    const closed = e.def.effects.closedDays ?? 0;
    if (closed > 0 && day < e.startDay + closed) return e.id;
  }
  return null;
}

/** Hours [from, to) the shop cannot sell today and the event behind it. */
export function blockedHours(state: GameState, day = state.day): { id: string; fromHour: number; toHour: number }[] {
  const out: { id: string; fromHour: number; toHour: number }[] = [];
  for (const e of activeEvents(state, day)) {
    if (e.def.effects.blockedHours && e.params?.fromHour != null && e.params.toHour != null) {
      out.push({ id: e.id, fromHour: e.params.fromHour, toHour: e.params.toHour });
    }
  }
  return out;
}

export function blockedBy(state: GameState, hour: number): string | null {
  return blockedHours(state).find((b) => hour >= b.fromHour && hour < b.toHour)?.id ?? null;
}

/** Electricity change of today in %: events (energy cost +15) plus the weather of the branch's province (hot +20, AUM2-CHG-141). */
export function eventElectricityPct(state: GameState): number {
  const byWeather = WEATHER_EFFECTS[provinceWeather(state, state.branch.provinceId)]?.electricityPct ?? 0;
  return effectsOn(state).reduce((s, { fx }) => s + (fx.electricityPct ?? 0), 0) + byWeather;
}

/** Wholesale ingredient price change of a day's events in % (shortage +20, oversupply −15 …); the same for everyone. */
export function eventPricePct(state: GameState, day = state.day, optionId?: string): number {
  const fxs = effectsOn(state, day, WHOLE_MARKET);
  let pct = fxs.reduce((s, { fx }) => s + (fx.priceChangePct ?? 0), 0) + incidentShopPct(state, 'cost_pct', day);
  if (optionId != null) {
    // A calendar or random event may change only some supply categories (Chinese New Year: meat and fruit +25%).
    const parent = getIngredientOption(optionId).parentIngredientId;
    const cats = SUPPLY_CATEGORIES.filter((c) => c.parents.includes(parent)).map((c) => c.id);
    for (const { e, fx } of fxs) {
      const by = fx.categoryPricePct;
      if (by) {
        pct += by.all ?? 0;
        for (const c of cats) pct += by[c] ?? 0;
      }
      if (fx.randomCategoryPricePct && e.params?.category && cats.includes(e.params.category)) pct += fx.randomCategoryPricePct;
    }
  }
  return pct;
}

/** Wholesale packaging price change of a day's events in % (packaging shortage +30). */
export function eventPackagingPricePct(state: GameState, day = state.day): number {
  return effectsOn(state, day, WHOLE_MARKET).reduce((s, { fx }) => s + (fx.packagingPricePct ?? 0), 0);
}

/** Cooking speed change of today's events at the branch being looked at, in %. */
export function eventCookSpeedPct(state: GameState): number {
  return effectsOn(state).reduce((s, { fx }) => s + (fx.cookSpeedPct ?? 0), 0) + incidentShopPct(state, 'cook_pct');
}

/** Demand change of today's events by channel (Aum 2026-12-14): walk-in and Delivery, price tolerance and ceiling. */
export interface ChannelMods {
  storePct: number;
  deliveryPct: number;
  tolerancePct: number;
  elasticityMult: number;
  ceilingPct: number;
}

/** Province of Bangkok in the market data. */
const BANGKOK_PROVINCE = 'TH-10';

export function eventChannelMods(state: GameState, day = state.day): ChannelMods | undefined {
  const branch = state.branch;
  const category = branch.marketArea?.marketCategoryId;
  let store = 100;
  let delivery = 100;
  let tolerance = 0;
  let elasticity = 1;
  let any = false;
  let festival = false;
  for (const { e, fx } of effectsOn(state, day)) {
    if (e.kind === 'calendar') festival = true;
    const mult = fx.businessMultipliers;
    const biz = (mult?.all ?? 0) + (mult?.[branch.businessTypeId] ?? 0);
    let area = 0;
    if (fx.areaModifier) {
      const office = category === 'commercial' || category === 'industrial';
      if (branch.provinceId === BANGKOK_PROVINCE) area = office ? fx.areaModifier.bangkokOfficePct : 0;
      else area = fx.areaModifier.provincialPct;
    }
    if (fx.dineInDemandPct != null || fx.deliveryDemandPct != null || biz !== 0 || area !== 0) {
      store = (store * (100 + (fx.dineInDemandPct ?? 0) + biz + area)) / 100;
      delivery = (delivery * (100 + (fx.deliveryDemandPct ?? 0) + biz + area)) / 100;
      any = true;
    }
    if (fx.priceToleranceBonusPct) {
      tolerance += fx.priceToleranceBonusPct;
      any = true;
    }
    if (fx.deliveryMarkupPenaltyMult && (branch.deliveryMarkupPct ?? 0) > 15) {
      elasticity = Math.max(elasticity, fx.deliveryMarkupPenaltyMult);
      any = true;
    }
  }
  // Shop cards before the company (AUM2-CHG-250): customers of the walk-in and Delivery channels.
  const incDine = incidentShopPct(state, 'dine_pct', day);
  const incDelivery = incidentShopPct(state, 'delivery_pct', day);
  if (incDine !== 0 || incDelivery !== 0) {
    store = (store * (100 + incDine)) / 100;
    delivery = (delivery * (100 + incDelivery)) / 100;
    any = true;
  }
  if (!any) return undefined;
  // Together they stay within 40%-180% of a normal day, and up to 220% on a calendar festival day.
  const ceilingPct = festival ? FESTIVAL_DEMAND_CEILING_PCT : EVENT_RULES.demandCeilingPct;
  const clamp = (v: number) => Math.round(Math.min(ceilingPct, Math.max(EVENT_RULES.demandFloorPct, v)));
  return { storePct: clamp(store), deliveryPct: clamp(delivery), tolerancePct: tolerance, elasticityMult: elasticity, ceilingPct };
}

/** Demand ceiling in % on a calendar festival day (normal days keep EVENT_RULES.demandCeilingPct). */
const FESTIVAL_DEMAND_CEILING_PCT = 220;

/** One calendar entry of a year with how it matters to the player's shops. */
export interface YearlyCalendarEntry {
  def: CalendarEventDef;
  startDay: number;
  endDay: number;
  relevance: 'boost' | 'warn' | 'neutral';
}

/**
 * Every calendar entry that starts in a career year in date order, from the same dates the morning roll uses (Chinese
 * New Year and election included), marked `warn` when it hurts or raises the cost of a business the player runs.
 */
export function getYearlyCalendarSchedule(state: GameState, year: number): YearlyCalendarEntry[] {
  const types = new Set(branchIdsInOrder(state).map((id) => findBranch(state, id)!.businessTypeId));
  return calendarOccurrencesOfYear(state.gameSeed, year)
    .map((o) => {
      const fx = o.def.effects;
      const mult = fx.businessMultipliers ?? {};
      const own = [...types].map((t) => (mult.all ?? 0) + (mult[t] ?? 0));
      const raisesPrice = Object.values(fx.categoryPricePct ?? {}).some((v) => v > 0);
      let relevance: YearlyCalendarEntry['relevance'] = 'neutral';
      if (own.some((v) => v < 0) || raisesPrice) relevance = 'warn';
      else if (own.some((v) => v > 0) || Math.max(fx.dineInDemandPct ?? 0, fx.deliveryDemandPct ?? 0) >= 30) relevance = 'boost';
      return { def: o.def, startDay: o.startDay, endDay: o.endDay, relevance };
    })
    .sort((a, b) => a.startDay - b.startDay);
}

/** Supply category that cannot be bought today (late delivery); null when none. */
export function unavailableCategory(state: GameState): string | null {
  for (const { e, fx } of effectsOn(state, state.day, WHOLE_MARKET)) if (fx.unavailableCategory && e.params?.category) return e.params.category;
  return null;
}

/** Whether a wholesale ingredient option cannot be bought today. */
export function isIngredientUnavailable(state: GameState, optionId: string): boolean {
  const cat = unavailableCategory(state);
  if (!cat) return false;
  const parents = SUPPLY_CATEGORIES.find((c) => c.id === cat)?.parents ?? [];
  return parents.includes(getIngredientOption(optionId).parentIngredientId);
}

/** Harvest season of an ingredient on a day: price is 70% during its 120 days (file 02 SeasonalFactor). */
export function seasonalFactorPct(parentIngredientId: string, day: number): number {
  const h = HARVEST_SEASONS.find((x) => x.parentIngredientId === parentIngredientId);
  if (!h) return 100;
  for (let y = yearIndexOf(day) - 1; y <= yearIndexOf(day); y++) {
    const start = dayOfDate(y, h.startMonth, h.startDay);
    if (day >= start && day < start + EVENT_RULES.harvestDays) return EVENT_RULES.harvestFactorPct;
  }
  return 100;
}

/** Employees off sick today. */
export function isSickToday(state: GameState, employeeId: string): boolean {
  const s = state.events?.sickToday;
  return !!s && s.day === state.day && s.employeeIds.includes(employeeId);
}

/**
 * Rent factor from the yearly raises: +5% each, compounding. A branch opened later (AUM2-CHG-135) counts its own full
 * years from its opening day; branch 1 keeps the career's count.
 */
export function rentRaiseFactor(state: GameState): number {
  const opened = state.branch.openedDay;
  const raises = opened == null ? (state.events?.rentRaises ?? 0) : Math.floor((state.day - opened) / EVENT_RULES.rentRaise.everyDays);
  // A shop card about the lease (AUM2-CHG-250) lowers or raises the rent for some days.
  return ((1 + EVENT_RULES.rentRaise.pct / 100) ** raises * (100 + incidentShopPct(state, 'rent_pct'))) / 100;
}

/** Change of the bank's yearly interest on new credit, in percentage points. */
export function interestAdjustPct(state: GameState): number {
  return state.events?.interestAdjustPct ?? 0;
}

/**
 * Waste from an event this morning (damaged goods) at one branch, for its closing (bugfix A1: every branch, not only
 * the player's). An older record with one total and no branch split belongs to a branch only when the career has one.
 */
export function eventWasteTodayThb(state: GameState, branchId = state.branch.branchId): number {
  const w = state.events?.wasteToday;
  if (!w || w.day !== state.day) return 0;
  if (w.byBranch) return w.byBranch[branchId] ?? 0;
  return branchIdsInOrder(state).length === 1 ? w.thb : 0;
}

/** Add event waste for one branch today; a second event at the same branch adds to it (bugfix A1). */
export function addEventWaste(ev: NonNullable<GameState['events']>, day: number, branchId: string, thb: number): void {
  const prev = ev.wasteToday && ev.wasteToday.day === day ? ev.wasteToday : null;
  ev.wasteToday = { day, thb: (prev?.thb ?? 0) + thb, byBranch: { ...prev?.byBranch, [branchId]: (prev?.byBranch?.[branchId] ?? 0) + thb } };
}

/** An older one-total event waste with no branch split and many branches: counted once for the whole career. */
export function eventWasteUnsplitThb(state: GameState): number {
  const w = state.events?.wasteToday;
  if (!w || w.day !== state.day || w.byBranch || branchIdsInOrder(state).length === 1) return 0;
  return w.thb;
}

// ---------- Morning roll ----------

function employeesOfState(state: GameState): Employee[] {
  return state.branch.employees ?? [];
}

/** Supply categories the branches' recipes use (late delivery picks one of them). */
function usedSupplyCategories(branches: readonly Branch[]): string[] {
  const parents = new Set<string>();
  for (const b of branches) for (const r of Object.values(b.recipes)) for (const p of Object.keys(r.selectedOptions)) parents.add(p);
  return SUPPLY_CATEGORIES.filter((c) => c.parents.some((p) => parents.has(p))).map((c) => c.id);
}

function menuIds(branch: Branch): string[] {
  return Object.keys(branch.recipes)
    .filter((id) => branch.setPrices[id] > 0)
    .sort();
}

function fridgeLots(branch: Branch) {
  return branch.ingredientLots.filter((l) => l.location === 'fridge' && l.storageClass === 'fresh' && l.quantity > 0);
}

/** Yesterday's waste of a branch in baht: its line of the report, or the whole report from a day with one branch. */
export function wasteYesterday(state: GameState, branch: Branch): number {
  const r = state.lastReport;
  if (!r) return 0;
  if (!r.branches) return r.wasteThb ?? 0;
  return r.branches.find((b) => b.branchId === branch.branchId)?.wasteThb ?? 0;
}

/** Yesterday's sales of a branch: its line of the report, or the whole report from a day with one branch. */
function revenueYesterday(state: GameState, branch: Branch): number {
  const r = state.lastReport;
  if (!r) return 0;
  if (!r.branches) return r.revenueThb ?? 0;
  return r.branches.find((b) => b.branchId === branch.branchId)?.revenueThb ?? 0;
}

const DEMAND_TAGS = ['demand_up', 'demand_down', 'demand_shift', 'delivery_up'];
/** Tag that may not overlap the key tag (Aum 2026-12-14): up against down, shop closures, morale up against down. */
const TAG_CLASH: Record<string, string> = { demand_up: 'demand_down', demand_down: 'demand_up', morale_up: 'morale_down', morale_down: 'morale_up', shop_closed: 'shop_closed' };
/** Demand events at one branch at a time (country, province and branch ones together). */
const MAX_DEMAND_EVENTS = 2;

/** Supply categories whose wholesale price an event changes (packaging counts as its own); empty when it changes no price. */
function priceScope(def: RandomEventDef, category?: string): string[] {
  const fx = def.effects;
  const out: string[] = [];
  if (fx.priceChangePct || fx.categoryPricePct?.all) out.push(...SUPPLY_CATEGORIES.map((c) => c.id));
  for (const c of Object.keys(fx.categoryPricePct ?? {})) if (c !== 'all') out.push(c);
  if (fx.randomCategoryPricePct && category) out.push(category);
  if (fx.packagingPricePct) out.push('packaging');
  return out;
}

/**
 * Whether a new random event may run next to the events a branch already has (announced ones count from their
 * warning day): clashing tags, a price going up and down in one category, and at most two demand events.
 */
function clashesWith(def: RandomEventDef, category: string | undefined, here: readonly ScheduledEvent[], from: number, to: number): boolean {
  const tags = def.exclusiveTags ?? [];
  const scope = priceScope(def, category);
  let demand = 0;
  for (const e of here) {
    const other = randomDef(e.id);
    if (!other) continue;
    const otherTags = other.exclusiveTags ?? [];
    const last = otherTags.some((t) => DEMAND_TAGS.includes(t)) ? customerEndDay(e, other) : e.endDay;
    if (!(e.announcedDay <= to && last >= from)) continue;
    if (tags.some((t) => otherTags.includes(TAG_CLASH[t] ?? ''))) return true;
    if (otherTags.some((t) => DEMAND_TAGS.includes(t))) demand++;
    if (scope.length > 0 && ((tags.includes('price_up') && otherTags.includes('price_down')) || (tags.includes('price_down') && otherTags.includes('price_up')))) {
      const otherScope = priceScope(other, e.params?.category);
      if (scope.some((c) => otherScope.includes(c))) return true;
    }
  }
  return tags.some((t) => DEMAND_TAGS.includes(t)) && demand >= MAX_DEMAND_EVENTS;
}

function holidayNear(state: GameState, start: number, end: number, away: number): boolean {
  return calendarOccurrences(state.gameSeed, start, end + away).some(
    (o) => (o.def.id === 'new_year' || o.def.id === 'songkran') && start <= o.endDay && end >= o.startDay - away,
  );
}

/**
 * Whether a branch made an operating profit on each of the last `days` days: its own streak while the career has many
 * branches (AUM2-CHG-138), the career's daily closings with one branch.
 */
function profitDaysInRow(state: GameState, days: number, branch: Branch): boolean {
  if (branchIdsInOrder(state).length > 1) return (branch.profitStreakDays ?? 0) >= days;
  const closings = state.ledger.filter((l) => l.type === 'daily_closing').slice(-days);
  if (closings.length < days) return false;
  return closings.every((l, i) => l.day === state.day - days + i && (l.operatingProfitThb as number) > 0);
}

function chanceOf(def: RandomEventDef, month: number, weather: WeatherType, provinceId: string): number {
  if (def.months && !def.months.includes(month)) return 0;
  // Flood follows each weather region's own rainy months (AUM2-CHG-141).
  if (def.regionChance) {
    const r = def.regionChance[weatherRegionOfProvince(provinceId)];
    return r && r.months.includes(month) ? r.pct : 0;
  }
  let pct = def.monthChance && def.monthChance.months.includes(month) ? def.monthChance.pct : def.chancePct;
  if (def.hotWeatherChancePct != null && weather === 'hot') pct = def.hotWeatherChancePct;
  return pct;
}

/** Seed of an event roll: the original one for the country, the home province and branch 1; mixed with the place otherwise. */
function rollSeed(state: GameState, day: number, index: number, target: Placed, home: string): number {
  if (target.branchId != null && target.branchId !== FIRST_BRANCH_ID) return mixSeed(state.gameSeed, day, STREAM_EVENT, index, hashId(target.branchId));
  if (target.provinceId != null && target.provinceId !== home) return mixSeed(state.gameSeed, day, STREAM_EVENT, index, hashId(target.provinceId));
  return mixSeed(state.gameSeed, day, STREAM_EVENT, index);
}

/**
 * Roll today's events (called at the start of each day, after the clock moved to 05:00). Changes state in place:
 * ends old events, starts warned ones, rolls new random and permanent events for the country, each province with a
 * branch and each branch, applies instant effects, rolls the wage request of the branch being looked at (the
 * player's) and writes the morning news.
 */
export function rollMorningEvents(state: GameState, playerAnswersWage = true): void {
  const ev = ensureEvents(state);
  const day = state.day;
  const month = monthOf(day);
  const news: NewsItem[] = [];
  const branches = branchIdsInOrder(state).map((id) => findBranch(state, id)!);
  const branchIds = new Set(branches.map((b) => b.branchId));
  const provinces = [...new Set(branches.map((b) => b.provinceId))];
  const home = homeProvinceOf(state);

  // End events whose last day has passed.
  for (const e of ev.list) {
    const key = scopeKey(e);
    if (e.endDay < day && !(key in ev.lastEnded && ev.lastEnded[key] >= e.endDay)) ev.lastEnded[key] = e.endDay;
  }
  // Ended random events move to the history the calendar shows; events of a closed branch end with it.
  const ended = ev.list.filter((e) => e.endDay < day && randomDef(e.id));
  if (ended.length > 0) ev.history = [...(ev.history ?? []), ...ended];
  ev.list = ev.list.filter((e) => e.endDay >= day && (e.branchId == null || branchIds.has(e.branchId)));
  if (ev.sickToday && ev.sickToday.day !== day) ev.sickToday = null;
  if (ev.wasteToday && ev.wasteToday.day !== day) ev.wasteToday = null;

  // Warned events that start today, and the interest change taking effect.
  for (const e of ev.list) {
    if (e.startDay !== day || e.announcedDay === day) continue;
    if (e.id === 'interest_change') {
      ev.interestAdjustPct = (ev.interestAdjustPct ?? 0) + (e.params?.direction ?? 1);
    }
    news.push({ id: e.id, status: 'start', startDay: e.startDay, endDay: e.endDay, storyIndex: e.storyIndex, params: e.params, ...placeTags(e) });
  }
  ev.list = ev.list.filter((e) => !(e.id === 'interest_change' && e.startDay <= day));

  // Calendar news: on the warning day and on the first day.
  for (const o of calendarOccurrences(state.gameSeed, day, day + 7)) {
    const storyIndex = calendarStoryIndex(state.gameSeed, o);
    if (o.def.warnDays > 0 && o.startDay - o.def.warnDays === day) {
      news.push({ id: o.def.id, status: 'upcoming', startDay: o.startDay, endDay: o.endDay, storyIndex });
    }
    if (o.startDay === day) news.push({ id: o.def.id, status: 'start', startDay: o.startDay, endDay: o.endDay, storyIndex });
  }

  // Rent rises 5% every full year a branch has been open (warned 30 days ahead): branch 1 counts the career's years,
  // a branch opened later its own from its opening day.
  const rr = EVENT_RULES.rentRaise;
  const rngP = createRng(mixSeed(state.gameSeed, day, STREAM_EVENT, 0x9e9));
  const careerRaise = day > 1 && (day - 1) % rr.everyDays === 0;
  const careerWarn = !careerRaise && day > 1 && (day - 1 + rr.warnDays) % rr.everyDays === 0;
  if (careerRaise) ev.rentRaises = (ev.rentRaises ?? 0) + 1;
  const careerStory = careerRaise || careerWarn ? rngP.int(0, 1) : 0;
  for (const b of branches) {
    let raise = false;
    let warn = false;
    let storyIndex = careerStory;
    if (b.openedDay == null) {
      raise = careerRaise;
      warn = careerWarn;
    } else {
      const since = day - b.openedDay;
      raise = since > 0 && since % rr.everyDays === 0;
      warn = !raise && since > 0 && (since + rr.warnDays) % rr.everyDays === 0;
      if (raise || warn) storyIndex = createRng(mixSeed(state.gameSeed, day, STREAM_EVENT, 0x9e9, hashId(b.branchId))).int(0, 1);
    }
    if (raise) news.push({ id: 'rent_raise', status: 'start', startDay: day, endDay: day, storyIndex, branchId: b.branchId });
    else if (warn) news.push({ id: 'rent_raise', status: 'upcoming', startDay: day + rr.warnDays, endDay: day + rr.warnDays, storyIndex, branchId: b.branchId });
  }

  // Bank interest change: 0.3% a morning, warned 7 days ahead; one at a time.
  const interest = { chancePct: 0.3, warnDays: 7 };
  if (day > EVENT_RULES.graceDays && !ev.list.some((e) => e.id === 'interest_change') && rngP.next() * 100 < interest.chancePct) {
    const direction: 1 | -1 = rngP.next() < 0.5 ? 1 : -1;
    const e: ScheduledEvent = { id: 'interest_change', announcedDay: day, startDay: day + interest.warnDays, endDay: day + interest.warnDays, storyIndex: rngP.int(0, 1), params: { direction } };
    ev.list.push(e);
    news.push({ id: e.id, status: 'upcoming', startDay: e.startDay, endDay: e.endDay, storyIndex: e.storyIndex, params: e.params });
  }

  // Events by place, kept up to date as new ones start, so each branch's count stays quick with many branches.
  const atCountry: ScheduledEvent[] = [];
  const atProvince = new Map<string, ScheduledEvent[]>();
  const atBranch = new Map<string, ScheduledEvent[]>();
  const index = (e: ScheduledEvent) => {
    if (!randomDef(e.id)) return;
    const [map, key] = e.branchId != null ? [atBranch, e.branchId] : e.provinceId != null ? [atProvince, e.provinceId] : [null, ''];
    if (!map) atCountry.push(e);
    else map.set(key, [...(map.get(key) ?? []), e]);
  };
  for (const e of ev.list) index(e);
  const eventsAt = (b: Branch) => [...atCountry, ...(atProvince.get(b.provinceId) ?? []), ...(atBranch.get(b.branchId) ?? [])];

  // Random events; each one rolls for the country, each province with a branch, or each branch. The catalog is read from a
  // different place each day, so the events at its end are not always left without a free slot (AUM2-CHG-252).
  Array.from({ length: RANDOM_EVENTS.length }, (_, i) => (i + day) % RANDOM_EVENTS.length).forEach((index_) => {
    const def = RANDOM_EVENTS[index_];
    if (def.tone === 'bad' && day <= EVENT_RULES.graceDays) return;
    const targets: Placed[] =
      def.scope === 'country' ? [{}] : def.scope === 'province' ? provinces.map((provinceId) => ({ provinceId })) : branches.map((b) => ({ branchId: b.branchId }));
    for (const target of targets) {
      const own = target.branchId != null ? findBranch(state, target.branchId)! : null;
      const touched = own ? [own] : target.provinceId != null ? branches.filter((b) => b.provinceId === target.provinceId) : branches;
      if (touched.length === 0) continue;
      const subject = own ?? touched[0];
      // A branch opened during the career: no bad branch event in its first 7 days.
      if (own && def.tone === 'bad' && own.openedDay != null && day - own.openedDay < EVENT_RULES.graceDays) continue;
      const key = scopeKey({ id: def.id, ...target });
      if (ev.list.some((e) => scopeKey(e) === key)) continue;
      const lastEnd = ev.lastEnded[key];
      if (lastEnd != null && day - lastEnd <= (def.majorCooldown ? EVENT_RULES.majorRepeatCooldownDays : EVENT_RULES.repeatCooldownDays)) continue;
      const rng = createRng(rollSeed(state, day, index_, target, home));
      const weatherProvince = target.provinceId ?? own?.provinceId ?? home;

      // Chance: staff sickness rolls once per employee (3% for one with morale below 30).
      let sickEmployee: Employee | null = null;
      if (def.effects.sick) {
        for (const emp of subject.employees ?? []) {
          const pct = emp.morale < EVENT_RULES.wageRequest.moraleBelow && def.lowMoraleChancePct != null ? def.lowMoraleChancePct : def.chancePct;
          if (rng.next() * 100 < pct) {
            sickEmployee = emp;
            break;
          }
        }
        if (!sickEmployee) continue;
      } else if (!(rng.next() * 100 < chanceOf(def, month, provinceWeather(state, weatherProvince, day), weatherProvince))) {
        continue;
      }

      const startDay = day + def.warnDays;
      const endDay = startDay + def.durationDays - 1;
      // Category of a price event that changes one random supply category, picked now so the clash check knows it.
      let pickedCategory: string | undefined;
      if (def.effects.randomCategoryPricePct) {
        const cats = usedSupplyCategories(touched);
        if (cats.length === 0) continue;
        pickedCategory = cats[rng.int(0, cats.length - 1)];
      }
      // Room: up to 5 random events at once at some branch it touches, none with a clashing tag (Aum 2026-12-14).
      const roomAt = (b: Branch) => {
        const here = eventsAt(b);
        if (here.length >= EVENT_RULES.maxActiveRandom) return false;
        return !clashesWith(def, pickedCategory, here, day, startDay + (def.customerDays ?? def.durationDays) - 1);
      };
      if (!touched.some(roomAt)) continue;

      // Conditions.
      const c = def.conditions ?? {};
      if (c.startWeatherIn && !c.startWeatherIn.includes(provinceWeather(state, weatherProvince, startDay))) continue;
      if (c.awayFromHolidaysDays != null && holidayNear(state, startDay, endDay, c.awayFromHolidaysDays)) continue;
      if (c.needsMenu && menuIds(subject).length === 0) continue;
      if (c.needsSupplyCategory && usedSupplyCategories(touched).length === 0) continue;
      if (c.businesses && !c.businesses.includes(subject.businessTypeId)) continue;
      if (c.shopCanOpen && (!(subject.schedule ?? subject.allowedHours) || closedByEvent(state, startDay, placeOf(subject)))) continue;
      if (c.needsFridgeStock && fridgeLots(subject).length === 0) continue;
      if (c.needsSalesYesterday && !(revenueYesterday(state, subject) > 0)) continue;
      if (c.needsCompetitor && (subject.marketArea?.competitorCount ?? 0) < 1) continue;
      if (c.marketCategories && !c.marketCategories.includes(subject.marketArea?.marketCategoryId as never)) continue;
      if (c.needsEmployees && (subject.employees ?? []).length === 0) continue;
      if (c.profitDays != null && !profitDaysInRow(state, c.profitDays, subject)) continue;
      if (c.avgMoraleAtLeast != null) {
        const staff = subject.employees ?? [];
        if (staff.length === 0 || staff.reduce((t, emp) => t + emp.morale, 0) / staff.length < c.avgMoraleAtLeast) continue;
      }
      if (c.noExpiredWaste && wasteYesterday(state, subject) > 0) continue;

      // Details of this occurrence.
      const params: EventParams = {};
      if (def.effects.viralPreferenceBonus) {
        const ids = menuIds(subject);
        params.productId = ids[rng.int(0, ids.length - 1)];
      }
      if (def.effects.unavailableCategory) {
        const cats = usedSupplyCategories(touched);
        params.category = cats[rng.int(0, cats.length - 1)];
      }
      if (pickedCategory) params.category = pickedCategory;
      if (def.effects.blockedHours) {
        const schedule = (subject.schedule ?? subject.allowedHours)!;
        const span = Math.min(def.effects.blockedHours, schedule.close - schedule.open);
        params.fromHour = rng.int(schedule.open, schedule.close - span);
        params.toHour = params.fromHour + span;
      }
      if (sickEmployee) {
        params.employeeId = sickEmployee.employeeId;
        params.employeeName = sickEmployee.name;
        ev.sickToday = { day, employeeIds: [...(ev.sickToday?.employeeIds ?? []), sickEmployee.employeeId] };
      }
      if (def.effects.fridgeWastePct) {
        let thb = 0;
        for (const lot of fridgeLots(subject)) {
          const lost = Math.floor((lot.quantity * def.effects.fridgeWastePct) / 100);
          lot.quantity -= lost;
          thb += lost * lot.unitCostThb;
        }
        subject.ingredientLots = subject.ingredientLots.filter((l) => l.quantity > 1e-9);
        params.amountThb = roundHalfUp(thb);
        addEventWaste(ev, day, subject.branchId, params.amountThb);
      }
      if (def.effects.cashLossPctOfYesterday) {
        const want = Math.min(def.effects.cashLossMaxThb ?? Infinity, roundHalfUp((revenueYesterday(state, subject) * def.effects.cashLossPctOfYesterday) / 100));
        params.amountThb = Math.min(state.cashThb, want);
        state.cashThb -= params.amountThb;
        postLedger(state, { type: 'event_theft', cashOutThb: params.amountThb, branchId: subject.branchId });
      }
      if (def.effects.moraleAll) {
        for (const emp of subject.employees ?? []) emp.morale = Math.max(0, Math.min(MORALE.max, emp.morale + def.effects.moraleAll));
      }

      const e: ScheduledEvent = { id: def.id, announcedDay: day, startDay, endDay, storyIndex: rng.int(0, Math.max(0, def.stories.length - 1)), ...placeTags(target) };
      if (Object.keys(params).length > 0) e.params = params;
      ev.list.push(e);
      index(e);
      const status: NewsItem['status'] = def.instant ? 'instant' : def.warnDays > 0 ? 'upcoming' : 'start';
      news.push({ id: e.id, status, startDay, endDay, storyIndex: e.storyIndex, params: e.params, ...placeTags(target) });
    }
  });

  // Wage request (the branch being looked at, which is the player's): each morning an employee with morale below 30
  // asks with a 50% chance; after asking, 15 days pass before the next roll for that employee. One request at a time.
  // Only where the player works (bugfix B3, 2026-12-08): a CEO or a player at no branch gets no card; the branch's
  // manager or HR answers instead, and a card left from before is withdrawn so it cannot hold up the week.
  const wr = EVENT_RULES.wageRequest;
  if (!playerAnswersWage && ev.wageRequest) {
    postLedger(state, { type: 'wage_request_cancelled', employeeId: ev.wageRequest.employeeId });
    ev.wageRequest = null;
  }
  if (playerAnswersWage && !ev.wageRequest) {
    for (const emp of employeesOfState(state)) {
      if (emp.morale >= wr.moraleBelow) continue;
      if (emp.lastWageRequestDay != null && day - emp.lastWageRequestDay < wr.cooldownDays) continue;
      const rng = createRng(mixSeed(state.gameSeed, day, STREAM_EVENT, 0x3a6e, emp.employeeId.length, hashId(emp.employeeId)));
      if (!(rng.next() * 100 < wr.chancePct)) continue;
      emp.lastWageRequestDay = day;
      ev.wageRequest = { day, employeeId: emp.employeeId, storyIndex: rng.int(0, 1) };
      break;
    }
  }
  if (ev.wageRequest) {
    const emp = employeesOfState(state).find((x) => x.employeeId === ev.wageRequest!.employeeId);
    if (emp) {
      news.unshift({ id: 'wage_request', status: 'choice', startDay: day, endDay: day, storyIndex: ev.wageRequest.storyIndex, params: { employeeId: emp.employeeId, employeeName: emp.name }, branchId: state.branch.branchId });
    } else {
      ev.wageRequest = null;
    }
  }

  ev.news = news.length > 0 ? { day, items: news } : null;
}

function hashId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Wage requests at a branch an employee manages for the player (AUM2-CHG-136, design §6), rolled on the branch being
 * looked at with the same chance as the player's own: the manager answers at once under the career's rule (agree:
 * +50 baht wage and morale +2; refuse: morale -5), so no card waits for the player. One request a branch a morning.
 */
export function rollManagedWageRequest(state: GameState, rule: boolean | ((emp: Employee) => boolean)): void {
  const ev = ensureEvents(state);
  const day = state.day;
  const wr = EVENT_RULES.wageRequest;
  for (const emp of employeesOfState(state)) {
    if (emp.morale >= wr.moraleBelow) continue;
    if (emp.lastWageRequestDay != null && day - emp.lastWageRequestDay < wr.cooldownDays) continue;
    const rng = createRng(mixSeed(state.gameSeed, day, STREAM_EVENT, 0x3a6e, emp.employeeId.length, hashId(emp.employeeId)));
    if (!(rng.next() * 100 < wr.chancePct)) continue;
    emp.lastWageRequestDay = day;
    // HR answers by the branch policy's highest wage (AUM2-CHG-147); otherwise the career's rule.
    const accept = typeof rule === 'function' ? rule(emp) : rule;
    if (accept) emp.wageRaiseThb = (emp.wageRaiseThb ?? 0) + wr.raiseThb;
    emp.morale = Math.max(0, Math.min(MORALE.max, emp.morale + (accept ? wr.acceptMorale : wr.refuseMorale)));
    const today = ev.managedWage?.day === day ? ev.managedWage : { day, raised: [], refused: [] };
    ev.managedWage = accept ? { ...today, raised: [...today.raised, emp.name] } : { ...today, refused: [...today.refused, emp.name] };
    postLedger(state, { type: 'wage_request', employeeId: emp.employeeId, accepted: accept, branchId: state.branch.branchId, byManager: true });
    return;
  }
}

// ---------- Player actions ----------

/** Today's morning news, while the card has not been closed. */
export function pendingNews(state: GameState): NewsItem[] {
  const n = state.events?.news;
  if (!n || n.day !== state.day) return [];
  if ((state.events?.newsSeenDay ?? 0) >= state.day && !state.events?.wageRequest) return [];
  return n.items;
}

/** Today's news items, even after the card was closed (the shop icons open it again). */
export function todayNews(state: GameState): NewsItem[] {
  const n = state.events?.news;
  return n && n.day === state.day ? n.items : [];
}

/** Close the morning news card. A wage request must be answered first. */
export function markNewsSeen(input: GameState): Step<null> {
  if (input.events?.wageRequest) throw new Error('wage_request_pending');
  const state = cloneState(input);
  ensureEvents(state).newsSeenDay = state.day;
  return { state, result: null };
}

/** Answer the wage request: accept raises that employee's wage for good (+morale 2), refuse costs morale 20. */
export function answerWageRequest(input: GameState, accept: boolean): Step<null> {
  if (!input.events?.wageRequest) throw new Error('no_wage_request');
  const state = cloneState(input);
  answerWageRequestIn(state, accept);
  return { state, result: null };
}

/** The answer on a state the caller owns (HR answers this way for a branch it looks after, AUM2-CHG-147). */
export function answerWageRequestIn(state: GameState, accept: boolean): void {
  const ev = ensureEvents(state);
  const req = ev.wageRequest;
  if (!req) return;
  const wr = EVENT_RULES.wageRequest;
  // The employee may have moved to another branch or to the waiting list since asking (AUM2-CHG-136, bugfix B3).
  const emp = [state.branch, ...(state.otherBranches ?? []), { employees: state.waitingStaff ?? [] }]
    .flatMap((b) => b.employees ?? [])
    .find((e) => e.employeeId === req.employeeId);
  ev.wageRequest = null;
  ev.newsSeenDay = state.day;
  if (ev.news) ev.news = { ...ev.news, items: ev.news.items.filter((n) => n.id !== 'wage_request') };
  // Someone who has left the career: the request is withdrawn, nothing is raised.
  if (!emp) {
    postLedger(state, { type: 'wage_request_cancelled', employeeId: req.employeeId });
    return;
  }
  if (accept) emp.wageRaiseThb = (emp.wageRaiseThb ?? 0) + wr.raiseThb;
  emp.morale = Math.max(0, Math.min(MORALE.max, emp.morale + (accept ? wr.acceptMorale : wr.refuseMorale)));
  postLedger(state, { type: 'wage_request', employeeId: req.employeeId, accepted: accept });
}

/** Short date label: "15 ม.ค." */
export function eventDateParts(day: number): { dayOfMonth: number; month: number } {
  const d = calendarDate(day);
  return { dayOfMonth: d.dayOfMonth, month: d.month };
}

/** Which of the 2 weather stories today tells (seeded, same every reload). */
export function weatherStoryIndex(gameSeed: number, day: number): number {
  return createRng(mixSeed(gameSeed, day, STREAM_EVENT, 0x3ea7)).int(0, 1);
}
