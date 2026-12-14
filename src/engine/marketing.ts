// Advertising / Marketing (AUM2-CHG-091): settings, today's effects and Subscription settlement.
// File 02 §D, file 06 §11 (offers and effects), file 03 "Subscription settlement", file 04 "Advertising and Marketing Screen".
import {
  FLYER_ATTRACTION_A,
  INFLUENCER_COST_THB,
  INFLUENCER_DAYS,
  INFLUENCER_REPUTATION,
  MARKETING_DAILY_FEE_THB,
  MARKETING_FEE_IDS,
  MEMBERSHIP_EXTRA_PCT,
  NEUTRAL_ATTRACTION_A as NEUTRAL_A,
  TRAIT_POWER_PER_POINT,
  NEUTRAL_ATTRACTION_A,
  type MarketingFeeId,
  type StoreDiscountPct,
  BALANCE_CAPS,
} from '../config';
import type { GameState, MarketingState } from '../state';
import { roundHalfUp } from './math';
import type { DemandMarketing } from './demand';
import { hasInvestorArchetype, marketingDeptBoostPct } from './hqDept';
import { brandLaunchReputationBonus } from './shopTakeover';
import { cloneState, postLedger, type Step } from './step';

export function defaultMarketing(): MarketingState {
  return {
    flyer: false,
    socialAds: false,
    menuPromotion: null,
    storeDiscountPct: null,
    membership: false,
    delivery: false,
    influencerDaysLeft: 0,
    activation: {},
    nextActivation: 1,
    dues: [],
    spentTodayThb: 0,
  };
}

/** MKT (ความเข้าใจตลาด) makes marketing cheaper (5% per point) and its effects 5% per point stronger (AUM2-CHG-129). */
export function mktPoints(state: GameState): number {
  return Math.max(0, state.traits.MKT ?? 0);
}

/** Total campaign effect multiplier: MKT (+5%/pt), marketing dept (+0/+3/+6/+9/+12%), plus digital investor perk (+5%, AUM2-CHG-184). */
export function marketingBoost(state: GameState): number {
  const boost =
    1 +
    mktPoints(state) * TRAIT_POWER_PER_POINT +
    marketingDeptBoostPct(state) / 100 +
    (hasInvestorArchetype(state, 'digital') ? 0.05 : 0);
  return Math.min(BALANCE_CAPS.marketingBoostMaxMultiplier, boost);
}

/** A fee after the MKT discount, in whole baht. */
export function discountedMarketingThb(state: GameState, baseThb: number): number {
  return roundHalfUp(baseThb * (1 - Math.min(BALANCE_CAPS.mktMarketingCostDiscountMaxPct / 100, mktPoints(state) * TRAIT_POWER_PER_POINT)));
}

export function marketingFeeThb(state: GameState, id: MarketingFeeId): number {
  return discountedMarketingThb(state, MARKETING_DAILY_FEE_THB[id]);
}

export function influencerCostThb(state: GameState): number {
  return discountedMarketingThb(state, INFLUENCER_COST_THB);
}

export function influencerReputation(state: GameState): number {
  return roundHalfUp(INFLUENCER_REPUTATION * marketingBoost(state));
}

export function membershipExtraPct(state: GameState): number {
  return roundHalfUp(MEMBERSHIP_EXTRA_PCT * marketingBoost(state));
}

/** The branch's marketing settings; saves made before AUM2-CHG-091 have none (everything off). */
export function marketingOf(state: GameState): MarketingState {
  return state.branch.marketing ?? defaultMarketing();
}

/** Whether a fee item is switched on (its effect may still be suspended). */
export function isFeeItemOn(m: MarketingState, id: MarketingFeeId): boolean {
  switch (id) {
    case 'flyer_distribution':
      return m.flyer;
    case 'social_media_ads':
      return m.socialAds;
    case 'menu_promotion':
      return m.menuPromotion != null;
    case 'membership_program':
      return m.membership;
  }
}

/** Unpaid fees of an item; an item with dues is suspended: no effect and no new fee (file 03). */
export function marketingDueOf(m: MarketingState, id: MarketingFeeId): number {
  return m.dues.reduce((s, d) => (d.id === id ? s + d.amountThb : s), 0);
}

export function isFeeItemWorking(m: MarketingState, id: MarketingFeeId): boolean {
  return isFeeItemOn(m, id) && marketingDueOf(m, id) === 0;
}

/** Daily fees of the items that are on and working (the overview's "รวมต่อวัน"). */
export function marketingDailyFeeThb(state: GameState): number {
  const m = marketingOf(state);
  return MARKETING_FEE_IDS.reduce((s, id) => (isFeeItemWorking(m, id) ? s + marketingFeeThb(state, id) : s), 0);
}

export function marketingDueThb(state: GameState): number {
  return marketingOf(state).dues.reduce((s, d) => s + d.amountThb, 0);
}

/** Today's demand effects (file 02 §D). */
export function demandMarketing(state: GameState): DemandMarketing {
  const m = marketingOf(state);
  return {
    // Flyer: the +10% over the neutral A grows with MKT (AUM2-CHG-129).
    attractionA: isFeeItemWorking(m, 'flyer_distribution') ? NEUTRAL_A + (FLYER_ATTRACTION_A - NEUTRAL_A) * marketingBoost(state) : NEUTRAL_ATTRACTION_A,
    storeDiscountPct: m.storeDiscountPct ?? 0,
    membership: isFeeItemWorking(m, 'membership_program'),
    socialAds: isFeeItemWorking(m, 'social_media_ads'),
    delivery: m.delivery,
    deliveryMarkupPct: state.branch.deliveryMarkupPct ?? 0,
    boost: marketingBoost(state),
  };
}

/** Effective Reputation bonus: Influencer (+20 × boost), brand investor perk (+5, AUM2-CHG-184), and inherited brand launch (+0..+10 for 14 days, AUM2-CHG-186). */
export function marketingReputationBonus(state: GameState): number {
  const inf = marketingOf(state).influencerDaysLeft > 0 ? influencerReputation(state) : 0;
  return inf + (hasInvestorArchetype(state, 'brand') ? 5 : 0) + brandLaunchReputationBonus(state);
}

/** Menu Promotion's product while it is on and working. */
export function promotedProductId(state: GameState): string | null {
  const m = marketingOf(state);
  return isFeeItemWorking(m, 'menu_promotion') ? m.menuPromotion : null;
}

export type MarketingRefusal = 'shop_open' | 'not_enough_cash' | 'already_running';

/** Settings are made before the shop opens and stay until changed (file 04). */
export function checkMarketingChange(state: GameState): MarketingRefusal | null {
  return state.today ? 'shop_open' : null;
}

export interface MarketingSettings {
  flyer?: boolean;
  socialAds?: boolean;
  menuPromotion?: string | null;
  storeDiscountPct?: StoreDiscountPct | null;
  membership?: boolean;
  delivery?: boolean;
}

const FEE_FIELD: Record<MarketingFeeId, keyof MarketingSettings> = {
  flyer_distribution: 'flyer',
  social_media_ads: 'socialAds',
  menu_promotion: 'menuPromotion',
  membership_program: 'membership',
};

/** Change one or more settings; an item turned on gets the next activation number. */
export function setMarketing(input: GameState, change: MarketingSettings): Step<null> {
  const refusal = checkMarketingChange(input);
  if (refusal) throw new Error(refusal);
  const state = cloneState(input);
  applyMarketingSettings(state, change);
  // After registration a change made on the branch's own screen is also its policy (AUM2-CHG-147).
  if (state.company && state.branch.policy) {
    const m = marketingOf(state);
    state.branch.policy = {
      ...state.branch.policy,
      marketing: { ...state.branch.policy.marketing, flyer: m.flyer, socialAds: m.socialAds, menuPromotion: m.menuPromotion, storeDiscountPct: m.storeDiscountPct, membership: m.membership, delivery: m.delivery },
    };
  }
  return { state, result: null };
}

/** The settings change on a state the caller owns (the marketing department uses it every morning, AUM2-CHG-147). */
export function applyMarketingSettings(state: GameState, change: MarketingSettings): void {
  const m = { ...marketingOf(state), activation: { ...marketingOf(state).activation } };
  for (const id of MARKETING_FEE_IDS) {
    const field = FEE_FIELD[id];
    if (!(field in change)) continue;
    const wasOn = isFeeItemOn(m, id);
    Object.assign(m, { [field]: change[field] });
    if (!wasOn && isFeeItemOn(m, id)) m.activation[id] = m.nextActivation++;
  }
  if ('storeDiscountPct' in change) m.storeDiscountPct = change.storeDiscountPct ?? null;
  if ('delivery' in change) m.delivery = !!change.delivery;
  state.branch.marketing = m;
}

export function checkHireInfluencer(state: GameState): MarketingRefusal | null {
  if (state.today) return 'shop_open';
  if (marketingOf(state).influencerDaysLeft > 0) return 'already_running';
  if (state.cashThb < influencerCostThb(state)) return 'not_enough_cash';
  return null;
}

/** Hire the Influencer: 30,000 from cash now; Effective Reputation +20 from today for 30 days (Aum, 2026-11-29). */
export function hireInfluencer(input: GameState): Step<null> {
  const refusal = checkHireInfluencer(input);
  if (refusal) throw new Error(refusal);
  const state = cloneState(input);
  startInfluencer(state);
  // After registration hiring one on the branch's screen also keeps it in the policy (AUM2-CHG-147).
  if (state.company && state.branch.policy) state.branch.policy = { ...state.branch.policy, marketing: { ...state.branch.policy.marketing, influencer: true } };
  return { state, result: null };
}

/** The influencer hire on a state the caller owns; the caller has checked the cash. */
export function startInfluencer(state: GameState): void {
  const m = { ...marketingOf(state) };
  m.influencerDaysLeft = INFLUENCER_DAYS;
  m.spentTodayThb += influencerCostThb(state);
  state.branch.marketing = m;
  state.cashThb -= influencerCostThb(state);
  postLedger(state, { type: 'marketing_influencer', amountThb: influencerCostThb(state) });
}

export interface MarketingClosing {
  /** Today's marketing expense: daily fees accrued + Influencer paid today. */
  expenseThb: number;
  /** Subscription cash paid now (today's fees and older dues). */
  paidThb: number;
  /** Subscription fees still unpaid. */
  dueThb: number;
}

/**
 * Daily Closing step 9 (file 03 "Subscription settlement"), after loan settlement: accrue today's fee for each
 * working item, pay dues by oldest day, activation order, then item ID up to the cash available, carry the rest.
 * An item with unpaid dues is suspended from the next day until they are paid. The Influencer day count drops by 1.
 */
export function settleMarketing(state: GameState): MarketingClosing {
  if (!state.branch.marketing) return { expenseThb: 0, paidThb: 0, dueThb: 0 };
  const m = { ...marketingOf(state), dues: marketingOf(state).dues.map((d) => ({ ...d })) };
  let accrued = 0;
  for (const id of MARKETING_FEE_IDS) {
    if (!isFeeItemWorking(m, id)) continue;
    const fee = marketingFeeThb(state, id);
    accrued += fee;
    m.dues.push({ id, day: state.day, amountThb: fee });
  }
  const order = (id: MarketingFeeId) => m.activation[id] ?? Number.MAX_SAFE_INTEGER;
  m.dues.sort((a, b) => a.day - b.day || order(a.id) - order(b.id) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  let paid = 0;
  for (const due of m.dues) {
    const pay = Math.min(state.cashThb, due.amountThb);
    due.amountThb -= pay;
    state.cashThb -= pay;
    paid += pay;
  }
  m.dues = m.dues.filter((d) => d.amountThb > 0);
  const expenseThb = accrued + m.spentTodayThb;
  m.spentTodayThb = 0;
  if (m.influencerDaysLeft > 0) m.influencerDaysLeft -= 1;
  state.branch.marketing = m;
  return { expenseThb, paidThb: paid, dueThb: m.dues.reduce((s, d) => s + d.amountThb, 0) };
}
