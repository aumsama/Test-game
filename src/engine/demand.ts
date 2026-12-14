// Customer demand for the selling day: file 02 "Approved Customer / D01 Design" + §C, file 06 §10 / §17.
// All counts are whole numbers; fractions are kept as integer numerator / denominator (file 02 §C.4).
import {
  AREA_PROFILE,
  DELIVERY_AUDIENCE_PCT,
  DELIVERY_FAMILY_PROPENSITY_BONUS_PCT,
  DELIVERY_FAMILY_SEGMENTS,
  DELIVERY_REFERENCE_TOLERANCE_PCT,
  MEMBERSHIP_DISCOUNT_PCT,
  MEMBERSHIP_EXTRA_PCT,
  SOCIAL_AUDIENCE_PCT,
  SOCIAL_INTENT,
  WEATHER_REGIONS,
  DEFAULT_WEATHER_REGION,
  EVENT_RULES,
  NEUTRAL_ATTRACTION_A,
  businessMarketProfile,
  PRICE_ELASTICITY_E,
  PREMIUM_CEILING_BEYOND_PER_100,
  PREMIUM_CEILING_MULTIPLIER_PCT,
  PREMIUM_CEILING_STEPS,
  SEGMENT_COMPOSITION_PCT,
  SEGMENT_HOURLY_WEIGHTS,
  SEGMENT_IDS,
  shareCapFor,
  WEATHER_TYPES,
  type MarketCategoryId,
  type SegmentId,
  type WeatherType,
} from '../config';
import { createRng, type Rng } from './rng';
import { monthOf } from './calendar';

/** RNG streams, so each draw has its own reproducible sequence (file 02 §B.7: split by Day/Hour/Segment/Product). */
const STREAM = { weather: 1, hourTraffic: 2, hourDemand: 3, share: 4, basket: 5, order: 6, membership: 7 } as const;
/** Extra seed part for the Social Media and Delivery audiences, so each draws its own sequence (AUM2-CHG-091). */
const SOURCE_TAG = { social: 11, delivery: 12 } as const;
/** Share denominator once the premium ceiling cuts buyers (AUM2-CHG-160). */
const PREMIUM_SHARE_DEN = 1_000_000_000;

/** Mix the game seed with other whole numbers into one 32-bit seed. */
export function mixSeed(...parts: number[]): number {
  let h = 0x811c9dc5;
  for (const p of parts) {
    h = Math.imul(h ^ (p >>> 0), 0x01000193) >>> 0;
    h ^= h >>> 15;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h ^= h >>> 12;
  }
  return h >>> 0;
}

/**
 * Today's weather: one of 13 types from the chances of the day's month in the province's weather region (file 06 §10,
 * AUM2-CHG-131, regions AUM2-CHG-141). Each province rolls its own (AUM2-CHG-138): `provinceSalt` mixes a province
 * into the roll; the career's home province passes none and keeps the original roll.
 */
export function dayWeather(gameSeed: number, day: number, provinceSalt?: number, regionId: string = DEFAULT_WEATHER_REGION): WeatherType {
  const rng = createRng(provinceSalt == null ? mixSeed(gameSeed, day, STREAM.weather) : mixSeed(gameSeed, day, STREAM.weather, provinceSalt));
  const table = weatherChances(regionId, monthOf(day));
  return WEATHER_TYPES[pickByPercent(rng, WEATHER_TYPES.map((w) => table[w] ?? 0))];
}

/** Chance in % of each weather type in a region and month (1–12); an unknown region uses the default one. */
export function weatherChances(regionId: string, month: number): Record<WeatherType, number> {
  const region = WEATHER_REGIONS.find((r) => r.id === regionId) ?? WEATHER_REGIONS.find((r) => r.id === DEFAULT_WEATHER_REGION)!;
  return region.months[month - 1];
}

function pickByPercent(rng: Rng, pct: readonly number[]): number {
  const total = pct.reduce((a, b) => a + b, 0);
  let roll = rng.int(0, total - 1);
  for (let i = 0; i < pct.length; i++) {
    if (roll < pct[i]) return i;
    roll -= pct[i];
  }
  return pct.length - 1;
}

/**
 * Largest Remainder Method: share `total` whole units over exact quotas num[i] / den.
 * Ties at the boundary go by `tie`: index order, or a seeded draw.
 */
export function largestRemainder(total: number, num: readonly number[], den: number, tie: 'order' | Rng): number[] {
  const base = num.map((n) => Math.floor(n / den));
  let leftover = total - base.reduce((a, b) => a + b, 0);
  if (leftover <= 0) return base;
  const keys = num.map((_, i) => (tie === 'order' ? i : tie.next()));
  const order = num
    .map((_, i) => i)
    .sort((a, b) => (num[b] % den) - (num[a] % den) || keys[a] - keys[b]);
  for (const i of order) {
    if (leftover <= 0) break;
    base[i] += 1;
    leftover -= 1;
  }
  return base;
}

/** Daily Market Area Traffic split over the 12 Segments (file 02 §C.2; ties in CHG-018 order). */
export function segmentTraffic(category: MarketCategoryId, dailyTraffic: number): number[] {
  const pct = SEGMENT_COMPOSITION_PCT[category];
  return largestRemainder(
    dailyTraffic,
    pct.map((p) => dailyTraffic * p),
    100,
    'order',
  );
}

/** One Segment's daily Traffic over the 24 hours (file 02 §C.3; ties by seeded draw). */
export function hourlySegmentTraffic(seg: SegmentId, traffic: number, rng: Rng): number[] {
  const w = SEGMENT_HOURLY_WEIGHTS[seg];
  const total = w.reduce((a, b) => a + b, 0);
  return largestRemainder(
    traffic,
    w.map((x) => traffic * x),
    total,
    rng,
  );
}

/**
 * EffectiveDemandRate as numerator over RATE_DEN: min(1, propensity × weather modifier) (file 02 §C.4), with the
 * business's own propensity and weather effect (file 06 §10, §17; pork when no business is given).
 */
const RATE_DEN = 1_000_000;
export function effectiveRateNum(
  seg: SegmentId,
  weather: WeatherType,
  category: MarketCategoryId,
  propensityBonusPct = 0,
  businessTypeId?: string,
  eventPct?: number,
  ceilingPct: number = EVENT_RULES.demandCeilingPct,
): number {
  const profile = businessMarketProfile(businessTypeId);
  let modifier = 10_000 + profile.weatherDeltaHundredths[weather] * AREA_PROFILE[category].weatherExposureHundredths;
  // Events multiply the weather effect; together they stay within 40%–180% of a normal day (AUM2-CHG-131).
  if (eventPct != null && eventPct !== 100) {
    modifier = Math.min(ceilingPct * 100, Math.max(EVENT_RULES.demandFloorPct * 100, Math.round((modifier * eventPct) / 100)));
  }
  return Math.min(RATE_DEN, (profile.purchasePropensityPct[seg] + propensityBonusPct) * modifier);
}

/** Potential Market Demand per hour for one Segment (file 02 §C.4: daily round half up, then largest remainder). */
export function hourlyPotentialDemand(hourlyTraffic: readonly number[], rateNum: number, rng: Rng): number[] {
  const expected = hourlyTraffic.map((t) => t * rateNum);
  const sum = expected.reduce((a, b) => a + b, 0);
  const target = Math.floor((sum + RATE_DEN / 2) / RATE_DEN);
  return largestRemainder(target, expected, RATE_DEN, rng);
}

export interface MenuEntry {
  productId: string;
  setPriceThb: number;
  /** MarketReferencePrice R from the recipe's FinalFoodQualityScore (file 08). */
  referencePriceThb: number;
  /** FinalProductPreference: base 10 + box and bag tier bonuses + Menu Promotion (file 02 Product Preference). */
  preference: number;
  /**
   * FinalProductPreference by Segment when the business has a per-Segment base (boxed meal, file 06 §17);
   * a Segment missing here uses `preference`.
   */
  segmentPreference?: Partial<Record<SegmentId, number>>;
  /**
   * Order add-on price per food unit at the stars the shop chose (sticky rice 10 / 15 / 20 THB, AUM2-CHG-158) and the
   * market's normal price for it (the ★1 price). The customer judges the dish price plus the add-on against the
   * reference plus the normal add-on price, so only the add-on's amount above normal raises the price gap.
   */
  addOnPriceThb?: number;
  addOnReferencePriceThb?: number;
  /**
   * The menu's plain price: its reference price with the cheapest option in every slot and the same FOOD and equipment
   * bonus (AUM2-CHG-160). Each Segment pays up to a multiple of it; missing means no premium ceiling.
   */
  plainReferencePriceThb?: number;
}

/**
 * Buyers per 100 of a Segment that still buy at this price (AUM2-CHG-160): 100 up to the Segment's ceiling (a multiple
 * of the plain price), then the step table by how far the price is over the ceiling; never 0. The price is the dish's
 * SetPrice × pricePct / 100 (discounts count); the order add-on is not part of it (CHG-158 counts it already).
 */
export function premiumBuyersPer100(seg: SegmentId, item: MenuEntry, pricePct = 100): number {
  const plain = item.plainReferencePriceThb;
  if (!(plain != null && plain > 0)) return 100;
  const priceX100 = item.setPriceThb * pricePct;
  const capX100 = plain * PREMIUM_CEILING_MULTIPLIER_PCT[seg];
  if (priceX100 <= capX100) return 100;
  // Over the ceiling by (price − cap) / cap; compare in whole numbers: (price − cap) × 100 ≤ bound × cap.
  const overX100 = (priceX100 - capX100) * 100;
  for (const [bound, per100] of PREMIUM_CEILING_STEPS) {
    if (overX100 <= bound * capX100) return per100;
  }
  return PREMIUM_CEILING_BEYOND_PER_100;
}

/** Product Preference weight of a menu item for one Segment. */
export function preferenceFor(item: MenuEntry, seg: SegmentId): number {
  return Math.max(0, item.segmentPreference?.[seg] ?? item.preference);
}

/** Advertising / Marketing effects active today (AUM2-CHG-091, file 02 §D); missing means none. */
export interface DemandMarketing {
  /** The store's Advertising Attraction A for walk-in customers (Flyer: 11,000). */
  attractionA: number;
  /** Store-wide Discount % for base customers; 0 when off. */
  storeDiscountPct: number;
  membership: boolean;
  socialAds: boolean;
  delivery: boolean;
  /** MKT boost of the effects: 1 + 5% per point (AUM2-CHG-129); 1 when missing. */
  boost?: number;
  /** Delivery Audience % of Market Area Traffic; 30 unless an order tablet adds more (AUM2-CHG-094). */
  deliveryAudiencePct?: number;
  /** Branch markup on the delivery menu price in % (AUM2-CHG-229); 0 when missing. */
  deliveryMarkupPct?: number;
}

export interface DemandContext {
  gameSeed: number;
  day: number;
  weather: WeatherType;
  category: MarketCategoryId;
  dailyTraffic: number;
  competitorCount: number;
  /** Effective Reputation; a new branch starts at 0 (file 02 §B.5); Influencer adds 20. */
  reputation: number;
  /** Open menu: Product IDs with a saved recipe and SetPrice. */
  menu: readonly MenuEntry[];
  marketing?: DemandMarketing;
  /** The player's business: propensity, weather effect and Basket come from it; missing means the pork shop. */
  businessTypeId?: string;
  /** Customer change of today's events in % by Segment (100 = none, AUM2-CHG-131); missing means no event. */
  eventPct?: Partial<Record<SegmentId, number>>;
  /** Walk-in and Delivery change of today's events in % and the price effect (Aum 2026-12-14); missing means none. */
  eventChannel?: { storePct: number; deliveryPct: number; tolerancePct: number; elasticityMult: number; ceilingPct: number };
}

export type OrderChannel = 'store' | 'delivery';

export interface Order {
  segment: SegmentId;
  /** One Product ID per unit; unit 1 is the product the customer came for. */
  units: string[];
  /** Delivery orders share the shop's service, grills and stock (Aum, 2026-11-29); missing means store. */
  channel?: OrderChannel;
  /** Share of SetPrice the customer pays, in %: 100, a Store-wide Discount, or 80 for Membership. */
  pricePct?: number;
  /** Came from the Social Media audience: such customers take away (AUM2-CHG-156). */
  social?: boolean;
}

function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}

/** SeededIntegerAllocation(N, n, d) (file 02 §B.7). */
export function seededIntegerAllocation(n: number, num: number, den: number, rng: Rng): number {
  if (n <= 0 || num <= 0) return 0;
  const g = gcd(num, den);
  const a = num / g;
  const d = den / g;
  const q = Math.floor((n * a) / d);
  const r = (n * a) % d;
  return r > 0 && rng.int(0, d - 1) < r ? q + 1 : q;
}

/**
 * D01 share ShareNum / ShareDen with the 4/5 cap when there are competitors (file 02 §B.6).
 * `attraction` is the store's A (Flyer 11,000); `pricePct` is the share of SetPrice paid (Store-wide Discount).
 */
export function storeShare(
  seg: SegmentId,
  item: MenuEntry,
  competitors: number,
  reputation: number,
  attraction: number = NEUTRAL_ATTRACTION_A,
  pricePct = 100,
  referenceTolerancePct = 100,
  elasticityMult = 1,
): [number, number] {
  // Delivery customers accept a price up to 115% of the reference price (AUM2-CHG-229).
  const R = referenceTolerancePct === 100 ? item.referencePriceThb : Math.round((item.referencePriceThb * referenceTolerancePct) / 100);
  const E = elasticityMult === 1 ? PRICE_ELASTICITY_E[seg] : Math.round(PRICE_ELASTICITY_E[seg] * elasticityMult);
  // 10R − E(P − R) with P = SetPrice × pricePct / 100, kept whole by scaling both sides by 100. With an order add-on
  // (sticky rice, AUM2-CHG-158) the gap also holds the add-on price (with the same price share) minus its normal price.
  const addOnGap = (item.addOnPriceThb ?? 0) * pricePct - 100 * (item.addOnReferencePriceThb ?? 0);
  const priceNum = Math.max(0, 1000 * R - E * (item.setPriceThb * pricePct - 100 * R + addOnGap));
  const priceDen = 1000 * R;
  const repNum = Math.max(0, 100 + reputation);
  // Premium ceiling (AUM2-CHG-160): only part of the Segment still buys a menu priced far above its plain price.
  const premium = premiumBuyersPer100(seg, item, pricePct);
  let num = attraction * priceNum * repNum;
  let den = (attraction + competitors * 10_000) * priceDen * 100;
  if (premium < 100) {
    // Over the ceiling: share × buyers per 100, put on a fixed denominator of 1,000,000,000 so the later whole-number
    // draws (n × num) stay within safe integers. Menus within the ceiling keep their exact fraction (unchanged).
    num = Math.round((num / den) * premium * PREMIUM_SHARE_DEN / 100);
    den = PREMIUM_SHARE_DEN;
  }
  const cap = shareCapFor(competitors);
  if (num * cap.den > cap.num * den) {
    num = cap.num;
    den = cap.den;
  }
  const g = gcd(num, den) || 1;
  return [num / g, den / g];
}

/** One customer source of the hour: walk-in traffic, the Social Media audience or the Delivery audience. */
interface Source {
  tag: number | null;
  traffic: number;
  rateNum: (seg: SegmentId) => number;
  attraction: number;
  pricePct: number;
  membership: boolean;
  /** Share of the reference price delivery customers accept (115), 100 for the store. */
  referenceTolerancePct?: number;
  /** Membership's extra customers in % of Base Store Demand (MKT raises it). */
  membershipPct?: number;
  channel: OrderChannel;
  /** Price effect multiplier of today's events (Delivery over a 15% markup on 11 November). */
  elasticityMult?: number;
}

function sources(ctx: DemandContext): Source[] {
  const m = ctx.marketing;
  const ch = ctx.eventChannel;
  const ceiling = ch?.ceilingPct;
  const base = (seg: SegmentId) => effectiveRateNum(seg, ctx.weather, ctx.category, 0, ctx.businessTypeId, ctx.eventPct?.[seg], ceiling);
  const walkIn = (n: number) => (ch ? Math.floor((n * ch.storePct + 50) / 100) : n);
  const out: Source[] = [
    {
      tag: null,
      traffic: walkIn(ctx.dailyTraffic),
      rateNum: base,
      attraction: m?.attractionA ?? NEUTRAL_ATTRACTION_A,
      pricePct: 100 - (m?.storeDiscountPct ?? 0),
      referenceTolerancePct: ch && ch.tolerancePct !== 0 ? 100 + ch.tolerancePct : undefined,
      membership: !!m?.membership,
      membershipPct: Math.round(MEMBERSHIP_EXTRA_PCT * (m?.boost ?? 1)),
      channel: 'store',
    },
  ];
  if (m?.socialAds) {
    // Digital Audience: its own source from 30% of Market Area Traffic; Purchase Intent ×1.20 before D01 (file 02 §D).
    out.push({
      tag: SOURCE_TAG.social,
      traffic: walkIn(Math.floor((ctx.dailyTraffic * Math.round(SOCIAL_AUDIENCE_PCT * (m.boost ?? 1)) + 50) / 100)),
      rateNum: (seg) =>
        Math.min(RATE_DEN, Math.floor((base(seg) * (SOCIAL_INTENT.den + (SOCIAL_INTENT.num - SOCIAL_INTENT.den) * (m.boost ?? 1))) / SOCIAL_INTENT.den)),
      attraction: NEUTRAL_ATTRACTION_A,
      pricePct: 100,
      membership: false,
      channel: 'store',
    });
  }
  if (m?.delivery) {
    // Delivery Audience: 30% of Market Area Traffic; the three family Segments +10 percentage points (file 02 §D).
    out.push({
      tag: SOURCE_TAG.delivery,
      traffic: Math.floor(((ctx.dailyTraffic * (m.deliveryAudiencePct ?? DELIVERY_AUDIENCE_PCT) + 50) / 100) * (ch ? ch.deliveryPct / 100 : 1)),
      rateNum: (seg) =>
        effectiveRateNum(
          seg,
          ctx.weather,
          ctx.category,
          (DELIVERY_FAMILY_SEGMENTS as readonly string[]).includes(seg) ? DELIVERY_FAMILY_PROPENSITY_BONUS_PCT : 0,
          ctx.businessTypeId,
          ctx.eventPct?.[seg],
          ceiling,
        ),
      attraction: NEUTRAL_ATTRACTION_A,
      pricePct: 100 + (m.deliveryMarkupPct ?? 0),
      referenceTolerancePct: DELIVERY_REFERENCE_TOLERANCE_PCT + (ch?.tolerancePct ?? 0),
      elasticityMult: ch?.elasticityMult,
      membership: false,
      channel: 'delivery',
    });
  }
  return out;
}

/** Seed parts for a source: walk-in traffic keeps the original streams, so results without marketing are unchanged. */
const seed = (tag: number | null, ...parts: number[]) => mixSeed(...(tag == null ? parts : [...parts, tag]));

/**
 * Store Demand for one hour as orders, before service and production capacity (file 02 §B, §C; file 03 orders).
 * Each Store Demand unit is one customer order; the basket size comes from the Segment's Integer Basket and
 * extra units pick a product from the open menu by preference weight. Marketing adds the Social Media and
 * Delivery audiences as separate sources and Membership's incremental customers (AUM2-CHG-091).
 */
export interface DemandTally {
  /** Potential Product Demand of the hour over every customer source: people in the area who wanted to buy. */
  wanted: number;
  /** Store Demand plus Membership's extra customers: people who chose the shop (before service and stock). */
  chose: number;
}

/**
 * A Segment's Potential Market Demand for each hour of the day. It depends only on the day, the source and the
 * Segment, so it is worked out once a day and kept (AUM2-CHG-151: speed; the numbers are the same as before).
 */
const potentialCache = new Map<string, number[]>();
let potentialCacheDay: string | null = null;
const POTENTIAL_CACHE_MAX = 200_000;

function dayPotential(src: Source, ctx: DemandContext, seg: SegmentId, s: number, segTraffic: number): number[] {
  const rate = src.rateNum(seg);
  const dayKey = `${ctx.gameSeed}:${ctx.day}`;
  if (potentialCacheDay !== dayKey || potentialCache.size > POTENTIAL_CACHE_MAX) {
    potentialCache.clear();
    potentialCacheDay = dayKey;
  }
  const key = `${src.tag}:${s}:${segTraffic}:${rate}`;
  let out = potentialCache.get(key);
  if (!out) {
    const hourly = hourlySegmentTraffic(seg, segTraffic, createRng(seed(src.tag, ctx.gameSeed, ctx.day, STREAM.hourTraffic, s)));
    out = hourlyPotentialDemand(hourly, rate, createRng(seed(src.tag, ctx.gameSeed, ctx.day, STREAM.hourDemand, s)));
    potentialCache.set(key, out);
  }
  return out;
}

export function hourOrders(ctx: DemandContext, hour: number, tally?: DemandTally): Order[] {
  const menu = [...ctx.menu].sort((a, b) => (a.productId < b.productId ? -1 : a.productId > b.productId ? 1 : 0));
  if (menu.length === 0) return [];
  const basketBySeg = businessMarketProfile(ctx.businessTypeId).basketPct;

  const orders: Order[] = [];
  for (const src of sources(ctx)) {
    const traffic = segmentTraffic(ctx.category, src.traffic);
    SEGMENT_IDS.forEach((seg, s) => {
      const weights = menu.map((m) => preferenceFor(m, seg));
      const weightTotal = weights.reduce((a, b) => a + b, 0);
      if (weightTotal === 0) return;
      const potential = dayPotential(src, ctx, seg, s, traffic[s])[hour];
      if (!potential) return;
      const byProduct = largestRemainder(
        potential,
        weights.map((w) => potential * w),
        weightTotal,
        'order',
      );
      menu.forEach((item, p) => {
        const n = byProduct[p];
        if (!n) return;
        if (tally) tally.wanted += n;
        const [num, den] = storeShare(seg, item, ctx.competitorCount, ctx.reputation, src.attraction, src.pricePct, src.referenceTolerancePct, src.elasticityMult);
        const store = seededIntegerAllocation(n, num, den, createRng(seed(src.tag, ctx.gameSeed, ctx.day, hour, STREAM.share, s, p)));
        // Membership: +20% of Base Store Demand, within the Potential Market Demand / share cap; no second D01 step.
        let extra = 0;
        if (src.membership && store > 0) {
          const cap = Math.floor((n * shareCapFor(ctx.competitorCount).num) / shareCapFor(ctx.competitorCount).den);
          const want = seededIntegerAllocation(store, src.membershipPct ?? MEMBERSHIP_EXTRA_PCT, 100, createRng(mixSeed(ctx.gameSeed, ctx.day, hour, STREAM.membership, s, p)));
          extra = Math.min(want, Math.max(0, cap - store));
        }
        if (tally) tally.chose += store + extra;
        if (!store && !extra) return;
        const rng = createRng(seed(src.tag, ctx.gameSeed, ctx.day, hour, STREAM.basket, s, p));
        const basket = basketBySeg[seg];
        for (let i = 0; i < store + extra; i++) {
          const size = basket[pickByPercent(rng, basket.map((b) => b[1]))][0];
          const units = [item.productId];
          for (let u = 1; u < size; u++) units.push(menu[pickByPercent(rng, weights)].productId);
          const pricePct = i < store ? src.pricePct : 100 - MEMBERSHIP_DISCOUNT_PCT;
          orders.push(src.tag === SOURCE_TAG.social ? { segment: seg, units, channel: src.channel, pricePct, social: true } : { segment: seg, units, channel: src.channel, pricePct });
        }
      });
    });
  }

  // Customers arrive in a seeded order, so service capacity does not favour any Segment.
  const rng = createRng(mixSeed(ctx.gameSeed, ctx.day, hour, STREAM.order));
  for (let i = orders.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [orders[i], orders[j]] = [orders[j], orders[i]];
  }
  return orders;
}

/**
 * Market share the shop can expect with what is set now (AUM2-CHG-111): the same D01 path as hourOrders, but with
 * expected (fractional) counts instead of seeded whole numbers, over the open hours [openHour, closeHour).
 * Returns the people expected to want to buy and to choose the shop; share = chose / wanted.
 */
export function expectedDemand(ctx: DemandContext, openHour: number, closeHour: number): DemandTally {
  const menu = [...ctx.menu].sort((a, b) => (a.productId < b.productId ? -1 : a.productId > b.productId ? 1 : 0));
  const out: DemandTally = { wanted: 0, chose: 0 };
  for (const src of sources(ctx)) {
    const traffic = segmentTraffic(ctx.category, src.traffic);
    SEGMENT_IDS.forEach((seg, s) => {
      const weights = menu.map((m) => preferenceFor(m, seg));
      const weightTotal = weights.reduce((a, b) => a + b, 0);
      const w = SEGMENT_HOURLY_WEIGHTS[seg];
      const all = w.reduce((a, b) => a + b, 0);
      let open = 0;
      for (let h = openHour; h < closeHour; h++) open += w[h] ?? 0;
      const potential = all > 0 ? (traffic[s] * open * src.rateNum(seg)) / all / RATE_DEN : 0;
      out.wanted += potential;
      if (weightTotal === 0) return;
      menu.forEach((item, p) => {
        const n = (potential * weights[p]) / weightTotal;
        const [num, den] = storeShare(seg, item, ctx.competitorCount, ctx.reputation, src.attraction, src.pricePct, src.referenceTolerancePct, src.elasticityMult);
        const store = (n * num) / den;
        let extra = 0;
        if (src.membership) {
          const cap = (n * shareCapFor(ctx.competitorCount).num) / shareCapFor(ctx.competitorCount).den;
          extra = Math.min((store * (src.membershipPct ?? MEMBERSHIP_EXTRA_PCT)) / 100, Math.max(0, cap - store));
        }
        out.chose += store + extra;
      });
    });
  }
  return out;
}
