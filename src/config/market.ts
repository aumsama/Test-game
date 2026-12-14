// Customer / market data for the selling day (AUM2-CHG-087).
// Values from file 06 §1 (service), §10 (weather), §17 (Bangkok trial profile, shared nationwide by §18)
// and file 03 (stamina, loan). Service, clock, stamina, loan and credit values are in data/economy.json;
// customer / market tables are in data/market.json.
import economyData from '../../data/economy.json';
import marketData from '../../data/market.json';
import { BUSINESS_LIST, DEFAULT_BUSINESS_TYPE_ID, businessOf } from './businesses';

const E = economyData;
const MK = marketData;

/** The 12 approved Customer Segment IDs in CHG-018 order (file 02 §A). */
export const SEGMENT_IDS = [
  'school_student',
  'white_collar',
  'blue_collar',
  'lower_income_family',
  'middle_income_family',
  'food_enthusiast',
  'health_conscious',
  'tourist',
  'homemaker',
  'university_student',
  'wealthy_family',
  'senior_citizen',
] as const;
export type SegmentId = (typeof SEGMENT_IDS)[number];

export type MarketCategoryId = 'education' | 'commercial' | 'community' | 'industrial' | 'tourism';

/** Segment composition % by Market Category, rows in SEGMENT_IDS order (file 06 §17, shared by §18). */
export const SEGMENT_COMPOSITION_PCT: Record<MarketCategoryId, readonly number[]> = MK.segmentCompositionPct;

/** SegmentHourlyDistribution: 24 integer weights for hours 00–23 (file 06 §17). */
export const SEGMENT_HOURLY_WEIGHTS: Record<SegmentId, readonly number[]> = MK.segmentHourlyWeights;

/**
 * Pork-shop Base Purchase Propensity, whole percent: the "อัตราสนใจทดลอง" set of file 06 §17
 * (Aum, 2026-11-29: use the trial set). Kept in data/businesses/pork_skewer.json (AUM2-CHG-156).
 */
export const PORK_PURCHASE_PROPENSITY_PCT: Record<SegmentId, number> = businessOf(DEFAULT_BUSINESS_TYPE_ID).market.purchasePropensityPct;

/** Price Elasticity E in percentage points per +10% of MarketReferencePrice (file 06 §17). */
export const PRICE_ELASTICITY_E: Record<SegmentId, number> = MK.priceElasticityE;

/** Pork-shop Integer Basket: [units, percent] per order (file 06 §17). */
export const PORK_BASKET_PCT = businessOf(DEFAULT_BUSINESS_TYPE_ID).market.basketPct as unknown as Record<SegmentId, readonly (readonly [number, number])[]>;

/** Missing Bangkok-trial Product Preference entries use 10 (file 02 Product Preference). */
export const DEFAULT_PRODUCT_PREFERENCE: number = MK.defaultProductPreference;

/**
 * Premium ceiling (AUM2-CHG-160): a Segment pays up to `ceilingMultiplierPct` % of a menu's plain price; above it the
 * buyers per 100 follow `steps` ([over the ceiling by up to N %, buyers per 100]), then `beyondBuyersPer100`.
 */
export const PREMIUM_CEILING_MULTIPLIER_PCT: Record<SegmentId, number> = MK.premiumCeiling.ceilingMultiplierPct;
export const PREMIUM_CEILING_STEPS = MK.premiumCeiling.steps as unknown as readonly (readonly [number, number])[];
export const PREMIUM_CEILING_BEYOND_PER_100: number = MK.premiumCeiling.beyondBuyersPer100;

/** D01 (file 02 §B): neutral Advertising Attraction and the store share cap with competitors. */
export const NEUTRAL_ATTRACTION_A: number = MK.neutralAttractionA;
export const SHARE_CAP_WITH_COMPETITORS: Readonly<{ num: number; den: number }> = MK.shareCapWithCompetitors;
/** AUM2-CHG-223: even with no competitor the shop wins at most 85% of the people who want the menu. */
export const SHARE_CAP_WITHOUT_COMPETITORS: Readonly<{ num: number; den: number }> = MK.shareCapWithoutCompetitors;
/** The share cap for this many competitors (whole or half: the player's own branches count half). */
export function shareCapFor(competitors: number): Readonly<{ num: number; den: number }> {
  return competitors > 0 ? SHARE_CAP_WITH_COMPETITORS : SHARE_CAP_WITHOUT_COMPETITORS;
}

/**
 * Thirteen weather types (file 06 §10, AUM2-CHG-131 + AUM2-CHG-141); the chance of each depends on the month and the
 * province's weather region (data/events.json).
 */
export type WeatherType =
  | 'sunny'
  | 'normal'
  | 'drizzle'
  | 'thunderstorm'
  | 'heavy_rain'
  | 'storm'
  | 'typhoon'
  | 'hail'
  | 'hot'
  | 'cold'
  | 'fog'
  | 'dust'
  | 'smog';
export const WEATHER_TYPES: readonly WeatherType[] = [
  'sunny',
  'normal',
  'drizzle',
  'thunderstorm',
  'heavy_rain',
  'storm',
  'typhoon',
  'hail',
  'hot',
  'cold',
  'fog',
  'dust',
  'smog',
];

/** BusinessWeatherDemandDelta for pork_skewer, in hundredths (file 06 §10). */
export const PORK_WEATHER_DELTA_HUNDREDTHS: Record<WeatherType, number> = businessOf(DEFAULT_BUSINESS_TYPE_ID).market.weatherDeltaHundredths;


/** Area operating profile by Market Category (file 06 §17, shared by §18); exposure in hundredths. */
export const AREA_PROFILE: Record<
  MarketCategoryId,
  { weatherExposureHundredths: number; baseElectricityPerOpenHour: number; baseWaterPerOpenHour: number }
> = MK.areaProfile;

/**
 * Dine-in (Aum 2026-12-05/06, AUM2-CHG-156): in each hour a share of every Segment's customers wants to sit and eat,
 * by the period of the day; the rest take away. Seats serve SEAT_TURNS_PER_HOUR people an hour, a dine-in order takes
 * DINE_IN_SERVICE_TIME_MULTIPLIER × the service time, a seated customer the shop cannot serve in time waits
 * DINE_IN_WAIT_HOURS more hour, and dine-in food carries a SERVICE_CHARGE_PCT service charge.
 */
export const DINE_IN_PERIODS: readonly { id: string; fromHour: number; toHour: number }[] = MK.dineIn.periods;
export const DINE_IN_SHARE_PCT: Record<SegmentId, readonly number[]> = MK.dineIn.sharePctBySegment;
export const SEAT_TURNS_PER_HOUR: number = MK.dineIn.seatTurnsPerHour;
export const DINE_IN_SERVICE_TIME_MULTIPLIER: number = MK.dineIn.serviceTimeMultiplier;
export const DINE_IN_WAIT_HOURS: number = MK.dineIn.waitHours;
export const SERVICE_CHARGE_PCT: number = MK.dineIn.serviceChargePct;
/** Share (%) of dine-in-intent walk-in customers who switch to takeaway at a 12 m² takeaway-only shop (AUM2-CHG-188). */
export const DINE_IN_TAKEAWAY_CONVERT_PCT: number = MK.dineIn.takeawayConvertPct;

/** Period of the day an hour falls in (late night runs over midnight: 21:00–04:59). */
export function dineInPeriodIndex(hour: number): number {
  const h = ((hour % 24) + 24) % 24;
  const i = DINE_IN_PERIODS.findIndex((p) => (p.fromHour <= p.toHour ? h >= p.fromHour && h <= p.toHour : h >= p.fromHour || h <= p.toHour));
  return i < 0 ? DINE_IN_PERIODS.length - 1 : i;
}

/** Share of a Segment's customers in an hour who want to sit and eat, in %. */
export function dineInSharePct(segment: SegmentId, hour: number): number {
  return DINE_IN_SHARE_PCT[segment][dineInPeriodIndex(hour)];
}

/** Pork-shop service times in minutes per order (file 06 §1), in data/businesses/pork_skewer.json. */
export const PORK_FIXED_SERVICE_MIN: number = businessOf(DEFAULT_BUSINESS_TYPE_ID).service.fixedMin;
export const PORK_CONTROLLABLE_SERVICE_MIN: number = businessOf(DEFAULT_BUSINESS_TYPE_ID).service.controllableMin;
export const SER_POWER_PER_POINT: number = E.service.serPowerPerPoint;

/** Global Clock and daily routine (file 03 CHG-011/014/031, AUM2-CHG-197 max 12 open hours per branch). */
export const DAY_START_HOUR: number = E.clock.dayStartHour;
export const DAY_END_HOUR: number = E.clock.dayEndHour;
export const MAX_OPEN_HOURS: number = E.clock.maxOpenHours;
export const MARKET_VISIT_HOURS: number = E.clock.marketVisitHours;
export const DAYS_PER_YEAR: number = E.clock.daysPerYear;
/** Calendar (Aum, 2026-11-29): every career starts on 1 January of year 69 (พ.ศ. 2569). */
export const START_YEAR_SHORT: number = E.clock.startYearShort;

/** Loan (file 03): 15% a year on outstanding principal, equal daily principal, late fee 100 once a day. */
export const LOAN_ANNUAL_INTEREST_PCT: number = E.loan.annualInterestPct;
export const LOAN_LATE_FEE_THB: number = E.loan.lateFeeThb;
export const DEFAULT_LOAN_TERM_YEARS: number = E.loan.defaultTermYears;

/**
 * Debt status by consecutive days a loan obligation stays unpaid at Daily Closing (file 03 "สถานะผิดนัดและเครดิต",
 * AUM2-CHG-093; shortened for play by Aum 2026-11-30, AUM2-CHG-098): 0 normal, 1–7 starting to fall behind,
 * 8–20 past due, 21–30 serious default (the bank offers restructuring), 31+ bad debt (forced sale).
 */
export type DebtStatus = 'normal' | 'falling_behind' | 'past_due' | 'serious_default' | 'bad_debt';
export const DEBT_STATUS_MIN_DAYS = E.debtStatusMinDays as unknown as readonly (readonly [DebtStatus, number])[];
export function debtStatusOf(overdueDays: number): DebtStatus {
  return DEBT_STATUS_MIN_DAYS.find(([, min]) => overdueDays >= min)![0];
}

/**
 * Credit score, bank credit and emergency money (AUM2-CHG-095; numbers approved by Aum 2026-11-30 "ลองดูตามนี้",
 * term 1 year and emergency choices / 60 days from the finance mockup review).
 * Credit 0–100 starts at 30 (AUM2-CHG-122): +1 after every 5 consecutive closings with nothing past due; while overdue −1 a day
 * (days 1–20) and −2 a day from day 21 (AUM2-CHG-098).
 */
export const CREDIT_SCORE_START: number = E.credit.scoreStart;
export const CREDIT_SCORE_MAX: number = E.credit.scoreMax;
export const CREDIT_PAID_STREAK_DAYS: number = E.credit.paidStreakDays;
export const CREDIT_PENALTY_SERIOUS_FROM_DAY: number = E.credit.penaltySeriousFromDay;
/**
 * Bank credit (สินเชื่อ): borrowing spends credit points, 1 point per 10,000 (AUM2-CHG-118, Aum 2026-12-01), and every
 * 10,000 of principal repaid returns 1 point. Limit = score × 10,000; rate 15% + 0.1% per point below 100 at the score
 * before borrowing; repaid daily over 1 year; a new loan waits 30 days after the last one.
 */
export const CREDIT_LIMIT_PER_POINT_THB: number = E.credit.limitPerPointThb;
export const CREDIT_BASE_RATE_PCT: number = E.credit.baseRatePct;
export const CREDIT_RATE_PCT_PER_MISSING_POINT: number = E.credit.ratePctPerMissingPoint;
export const CREDIT_TERM_DAYS: number = E.credit.termDays;
export const CREDIT_MIN_THB: number = E.credit.minThb;
export const CREDIT_STEP_THB: number = E.credit.stepThb;
export const CREDIT_REPEAT_WAIT_DAYS: number = E.credit.repeatWaitDays;
/** Share of the credit limit by debt status: full, full, half, a quarter, none. */
export const CREDIT_LIMIT_SHARE: Readonly<Record<DebtStatus, number>> = E.credit.limitShare;
/** Emergency money (เงินฉุกเฉิน): one at a time, 24% a year, repaid daily within 60 days; none at bad debt. */
export const EMERGENCY_AMOUNTS_THB: readonly number[] = E.emergency.amountsThb;
export const EMERGENCY_ANNUAL_RATE_PCT: number = E.emergency.annualRatePct;
export const EMERGENCY_TERM_DAYS: number = E.emergency.termDays;

/**
 * Debt restructuring, forced sale and Game Over (AUM2-CHG-098; numbers approved by Aum 2026-11-30).
 * Restructuring is offered while the debt is a serious default: every past-due amount moves into the guarantee
 * debt principal and its remaining term grows by 5 years; 50% of late fees owed + 5% per NEG point are waived;
 * overdue days go back to 0; credit −10; no new bank credit for 60 days; the next restructuring waits 60 days.
 */
export const RESTRUCTURE_EXTEND_YEARS: number = E.restructure.extendYears;
export const RESTRUCTURE_FEE_WAIVER_BASE_PCT: number = E.restructure.feeWaiverBasePct;
export const RESTRUCTURE_FEE_WAIVER_PCT_PER_NEG: number = E.restructure.feeWaiverPctPerNeg;
export const RESTRUCTURE_CREDIT_PENALTY: number = E.restructure.creditPenalty;
export const RESTRUCTURE_CREDIT_BAN_DAYS: number = E.restructure.creditBanDays;
export const RESTRUCTURE_COOLDOWN_DAYS: number = E.restructure.cooldownDays;
/** At bad debt the bank seizes the most valuable equipment for 70% of its Book Value, then again every 7 days. */
export const FORCED_SALE_EVERY_DAYS: number = E.forcedSale.everyDays;
export const FORCED_SALE_SHARE_PCT: number = E.forcedSale.sharePct;
/** Game Over needs cash short of the ingredients and packaging for 10 sets of the cheapest menu. */
export const GAME_OVER_CHEAPEST_MENU_SETS: number = E.gameOver.cheapestMenuSets;

/**
 * Customer data of one business (file 06 §1, §10, §17): purchase propensity, Integer Basket, weather effect,
 * service times and base Product Preference per Segment. Pork uses the trial propensity set (Aum, 2026-11-29)
 * and preference 10 for every menu; boxed meal uses the §17 control column and its Product Preference table.
 */
export interface BusinessMarketProfile {
  purchasePropensityPct: Record<SegmentId, number>;
  basketPct: Record<SegmentId, readonly (readonly [number, number])[]>;
  weatherDeltaHundredths: Record<WeatherType, number>;
  fixedServiceMin: number;
  controllableServiceMin: number;
  /** Base Product Preference by Segment and Product ID; a missing entry uses DEFAULT_PRODUCT_PREFERENCE. */
  productPreference: Partial<Record<SegmentId, Record<string, number>>>;
}

/** Every business's profile, from data/businesses/<id>.json (AUM2-CHG-156). */
const PROFILES: Record<string, BusinessMarketProfile> = Object.fromEntries(
  BUSINESS_LIST.map((b) => [
    b.businessTypeId,
    {
      purchasePropensityPct: b.market.purchasePropensityPct,
      basketPct: b.market.basketPct as unknown as Record<SegmentId, readonly (readonly [number, number])[]>,
      weatherDeltaHundredths: b.market.weatherDeltaHundredths,
      fixedServiceMin: b.service.fixedMin,
      controllableServiceMin: b.service.controllableMin,
      productPreference: Object.fromEntries(
        SEGMENT_IDS.map((seg, i) => [seg, Object.fromEntries(Object.entries(b.market.productPreference).map(([p, row]) => [p, row[i]]))]),
      ),
    } satisfies BusinessMarketProfile,
  ]),
);

/** Market profile of a business; anything not set up yet falls back to the pork shop. */
export function businessMarketProfile(businessTypeId: string | undefined): BusinessMarketProfile {
  return PROFILES[businessTypeId ?? DEFAULT_BUSINESS_TYPE_ID] ?? PROFILES[DEFAULT_BUSINESS_TYPE_ID];
}
