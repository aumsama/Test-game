import economyData from '../../data/economy.json';
import type { SegmentId } from './market';

// Advertising / Marketing offers (AUM2-CHG-091): file 02 §D and file 06 §11 (owner-approved Balance Trial values),
// values in data/economy.json "marketing".
const M = economyData.marketing;

export type MarketingFeeId = 'flyer_distribution' | 'social_media_ads' | 'menu_promotion' | 'membership_program';
/** Offers that charge a daily service fee while active (file 06 §11). */
export const MARKETING_DAILY_FEE_THB: Readonly<Record<MarketingFeeId, number>> = M.dailyFeeThb;
/** Activation / payment tie order by item ID (file 03 "Subscription settlement"). */
export const MARKETING_FEE_IDS = M.feeIdOrder as readonly MarketingFeeId[];

/** Flyer Distribution: the store's Advertising Attraction A rises 10%, 10,000 → 11,000 (file 02 §D). */
export const FLYER_ATTRACTION_A: number = M.flyerAttractionA;

/** Social Media Ads: Digital Audience = 30% of Market Area Traffic; its Purchase Intent ×1.20 (file 06 §11). */
export const SOCIAL_AUDIENCE_PCT: number = M.socialAudiencePct;
export const SOCIAL_INTENT: Readonly<{ num: number; den: number }> = M.socialIntent;

/** Influencer review: 30,000 THB once, Effective Reputation +20 for 30 days (file 06 §11). */
export const INFLUENCER_COST_THB: number = M.influencer.costThb;
export const INFLUENCER_REPUTATION: number = M.influencer.reputation;
export const INFLUENCER_DAYS: number = M.influencer.days;

/** Menu Promotion: ProductPreference +2 for the selected menu (file 02 Product Preference). */
export const MENU_PROMOTION_PREFERENCE_BONUS: number = M.menuPromotionPreferenceBonus;

/** Store-wide Discount rates for base customers; no service fee (file 06 §11). */
export type StoreDiscountPct = 5 | 10 | 15 | 20;
export const STORE_DISCOUNT_RATES_PCT = M.storeDiscountRatesPct as readonly StoreDiscountPct[];

/** Membership: incremental customers = 20% of Base Store Demand; they get 20% off only (file 02 §D). */
export const MEMBERSHIP_EXTRA_PCT: number = M.membership.extraPct;
export const MEMBERSHIP_DISCOUNT_PCT: number = M.membership.discountPct;

/** Delivery: Delivery Audience = 30% of Market Area Traffic; the three family Segments +10 points; 30% platform fee. */
export const DELIVERY_AUDIENCE_PCT: number = M.delivery.audiencePct;
export const DELIVERY_FAMILY_PROPENSITY_BONUS_PCT: number = M.delivery.familyPropensityBonusPct;
export const DELIVERY_FAMILY_SEGMENTS = M.delivery.familySegments as readonly SegmentId[];
export const DELIVERY_PLATFORM_FEE_PCT: number = M.delivery.platformFeePct;
/** Delivery price markup a branch may add (AUM2-CHG-229): 0–35% in steps of 5; customers accept up to 115% of the reference price. */
export const DELIVERY_MAX_MARKUP_PCT: number = M.delivery.maxMarkupPct;
export const DELIVERY_MARKUP_STEP_PCT: number = M.delivery.markupStepPct;
export const DELIVERY_REFERENCE_TOLERANCE_PCT: number = M.delivery.referenceTolerancePct;
