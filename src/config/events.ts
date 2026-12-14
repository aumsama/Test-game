// Random events (AUM2-CHG-131, Aum 2026-12-02): catalog, rules, seasonal weather and harvest dates live in data/events.json.
import eventsData from '../../data/events.json';
import type { MarketCategoryId, SegmentId, WeatherType } from './market';

export type EventGroup = 'customer' | 'wholesale' | 'shop' | 'staff';
/**
 * Where an event happens (AUM2-CHG-138, multi-branch design §8): once for the whole country, once per province (every
 * branch there), or at one branch.
 */
export type EventScope = 'country' | 'province' | 'branch';
export type EventTone = 'good' | 'bad' | 'mixed' | 'choice';

export interface EventEffects {
  /** Market Area traffic change in % by category; `all` for every category. */
  trafficPct?: Partial<Record<MarketCategoryId | 'all', number>>;
  /** Purchase change in % by Segment; a named Segment replaces `all` for that Segment. */
  segmentPct?: Partial<Record<SegmentId | 'all', number>>;
  /** Final change in % for a Segment, replacing traffic and Segment changes. */
  segmentOverridePct?: Partial<Record<SegmentId, number>>;
  /** Extra change in % for one business type, every Segment. */
  businessPct?: Record<string, number>;
  competitorDelta?: number;
  closedDays?: number;
  priceChangePct?: number;
  unavailableCategory?: boolean;
  blockedHours?: number;
  fridgeWastePct?: number;
  cashLossPctOfYesterday?: number;
  cashLossMaxThb?: number;
  electricityPct?: number;
  moraleAll?: number;
  sick?: boolean;
  viralPreferenceBonus?: number;
  /** Phase 1 (Aum 2026-12-14): walk-in and Delivery customers change in %; business and area changes add to them. */
  dineInDemandPct?: number;
  deliveryDemandPct?: number;
  /** Extra % for one business type, or `all`, on both channels. */
  businessMultipliers?: Record<string, number>;
  /** Songkran: Bangkok office and business areas against provinces and tourism areas, in % on both channels. */
  areaModifier?: { bangkokOfficePct: number; provincialPct: number };
  /** Customers accept a price this many % above the reference price. */
  priceToleranceBonusPct?: number;
  /** Delivery markup over 15% makes the price effect this many times stronger. */
  deliveryMarkupPenaltyMult?: number;
  /** Wholesale ingredient price change in % by supply category, or `all`. */
  categoryPricePct?: Record<string, number>;
  /** Wholesale price change in % of one supply category picked when the event starts (params.category). */
  randomCategoryPricePct?: number;
  /** Wholesale packaging price change in %. */
  packagingPricePct?: number;
  /** Cooking speed change in % while it lasts. */
  cookSpeedPct?: number;
}

export interface WeatherRegionDef {
  id: string;
  nameTh: string;
  /** Regions of data/thailand_population_70m_77provinces.json that use this weather. */
  datasetRegions?: string[];
  /** Provinces that use this weather whatever their dataset region (the Andaman coast). */
  provinces?: string[];
  months: Record<WeatherType, number>[];
}

export interface EventConditions {
  startWeatherIn?: WeatherType[];
  awayFromHolidaysDays?: number;
  needsMenu?: boolean;
  needsSupplyCategory?: boolean;
  shopCanOpen?: boolean;
  businesses?: string[];
  needsFridgeStock?: boolean;
  needsSalesYesterday?: boolean;
  needsEmployees?: boolean;
  profitDays?: number;
  /** Average morale of the branch's employees is at least this. */
  avgMoraleAtLeast?: number;
  /** The branch threw away nothing in yesterday's report. */
  noExpiredWaste?: boolean;
  /** The branch's area has at least one competitor (AUM2-CHG-252). */
  needsCompetitor?: boolean;
  /** The branch's area is one of these categories (AUM2-CHG-252). */
  marketCategories?: MarketCategoryId[];
}

export interface RandomEventDef {
  id: string;
  group: EventGroup;
  scope: EventScope;
  icon: string;
  nameTh: string;
  tone: EventTone;
  durationDays: number;
  /** Days the customer group is held (flood: shop closed 2 of its 5 days); missing means durationDays. */
  customerDays?: number;
  warnDays: number;
  chancePct: number;
  monthChance?: { months: number[]; pct: number };
  hotWeatherChancePct?: number;
  /** Months and daily chance per weather region (flood, AUM2-CHG-141); a region not listed never rolls it. */
  regionChance?: Record<string, { months: number[]; pct: number }>;
  lowMoraleChancePct?: number;
  /** Events with a clashing tag never overlap (demand_up/demand_down, price_up/price_down per category, shop_closed, morale_up/morale_down). */
  exclusiveTags?: string[];
  /** Disasters and major crises wait EVENT_RULES.majorRepeatCooldownDays before they come again. */
  majorCooldown?: boolean;
  months?: number[];
  instant?: boolean;
  conditions?: EventConditions;
  effects: EventEffects;
  effectTh: string;
  stories: string[];
  /** Optional DLC pack ID gating this random event (missing = free base game, AUM2-CHG-194). */
  dlcId?: string;
}

export interface CalendarEventDef {
  id: string;
  icon: string;
  nameTh: string;
  tone: EventTone;
  startMonth?: number;
  startDay?: number;
  monthlyDay?: number;
  yearlyRandomInMonth?: number;
  /** A start day picked once a year from the seed inside a month range (Chinese New Year: 1 to 10 February). */
  yearlyRandomRange?: { month: number; from: number; to: number };
  durationDays: number;
  warnDays: number;
  effects: EventEffects;
  effectTh: string;
  /** Warning line of the morning news; `{days}` is the days left. */
  warnTh?: string;
  stories: string[];
}

export interface PermanentEventDef {
  id: string;
  icon: string;
  nameTh: string;
  tone: EventTone;
  chancePct?: number;
  warnDays?: number;
  effectTh: string;
  stories: string[];
}

export interface WageRequestDef {
  id: string;
  icon: string;
  nameTh: string;
  tone: EventTone;
  effectTh: string;
  acceptTh: string;
  acceptNoteTh: string;
  refuseTh: string;
  refuseNoteTh: string;
  stories: string[];
}

const EV = eventsData as unknown as {
  rules: {
    maxActiveRandom: number;
    repeatCooldownDays: number;
    majorRepeatCooldownDays: number;
    graceDays: number;
    demandFloorPct: number;
    demandCeilingPct: number;
    wageRequest: { moraleBelow: number; chancePct: number; cooldownDays: number; raiseThb: number; acceptMorale: number; refuseMorale: number };
    rentRaise: { everyDays: number; pct: number; warnDays: number };
    harvestFactorPct: number;
    harvestDays: number;
  };
  weather: {
    types: WeatherType[];
    defaultRegion: string;
    regions: WeatherRegionDef[];
    effects: Partial<Record<WeatherType, { electricityPct?: number }>>;
    stories: Record<WeatherType, string[]>;
  };
  harvest: { parentIngredientId: string; startMonth: number; startDay: number }[];
  supplyCategories: { id: string; nameTh: string; parents: string[] }[];
  calendar: CalendarEventDef[];
  permanent: PermanentEventDef[];
  random: RandomEventDef[];
  wageRequest: WageRequestDef;
};

export const EVENT_RULES = EV.rules;
/** Weather regions (AUM2-CHG-141): each has the chance of every weather type for each month (index 0 = January). */
export const WEATHER_REGIONS: readonly WeatherRegionDef[] = EV.weather.regions;
export const DEFAULT_WEATHER_REGION: string = EV.weather.defaultRegion;
/** Side effects of a weather type on the shop (hot: electricity +20%; heavy rain, storm, typhoon: market trip +1 hour). */
export const WEATHER_EFFECTS = EV.weather.effects;
export const WEATHER_STORIES = EV.weather.stories;
export const HARVEST_SEASONS = EV.harvest;
export const SUPPLY_CATEGORIES = EV.supplyCategories;
export const CALENDAR_EVENTS: readonly CalendarEventDef[] = EV.calendar;
export const PERMANENT_EVENTS: readonly PermanentEventDef[] = EV.permanent;
export const RANDOM_EVENTS: readonly RandomEventDef[] = EV.random;
export const WAGE_REQUEST_EVENT: WageRequestDef = EV.wageRequest;

/** Any event definition by id (random, calendar, permanent or the wage request). */
export function eventDefById(id: string): RandomEventDef | CalendarEventDef | PermanentEventDef | WageRequestDef | undefined {
  return (
    RANDOM_EVENTS.find((e) => e.id === id) ??
    CALENDAR_EVENTS.find((e) => e.id === id) ??
    PERMANENT_EVENTS.find((e) => e.id === id) ??
    (WAGE_REQUEST_EVENT.id === id ? WAGE_REQUEST_EVENT : undefined)
  );
}
