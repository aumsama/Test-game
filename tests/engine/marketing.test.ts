// AUM2-CHG-091: Advertising / Marketing — effects (file 02 §D, file 06 §11) and Subscription settlement (file 03).
import { describe, expect, it } from 'vitest';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkHireInfluencer,
  demandMarketing,
  finishDay,
  hireInfluencer,
  hourOrders,
  isFeeItemWorking,
  marketingDailyFeeThb,
  marketingOf,
  marketingReputationBonus,
  openMenu,
  openShop,
  runRestOfDay,
  setBranchRecipe,
  setMarketing,
  setProductPrice,
  settleMarketing,
  storeShare,
  type DemandContext,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function readyShop(meatKg = 20): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', meatKg).state;
  s = buyIngredient(s, 'sticky_rice_plain', 10).state;
  s = buyIngredient(s, 'marinade_basic', 2).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 5).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 5).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, cashThb: 100_000, dayStartCashThb: 100_000 };
}

function ctx(s: GameState): DemandContext {
  return {
    gameSeed: s.gameSeed,
    day: s.day,
    weather: 'normal',
    category: 'education',
    dailyTraffic: 20_000,
    competitorCount: 4,
    reputation: marketingReputationBonus(s),
    menu: openMenu(s),
    marketing: demandMarketing(s),
  };
}

const ordersOfDay = (c: DemandContext) => Array.from({ length: 24 }, (_, h) => hourOrders(c, h)).flat();

describe('marketing effects on demand', () => {
  it('with everything off, orders are the same as before marketing existed', () => {
    const s = readyShop();
    const c = ctx(s);
    expect(ordersOfDay(c).map((o) => o.units)).toEqual(ordersOfDay({ ...c, marketing: undefined }).map((o) => o.units));
  });

  it('Flyer raises A to 11,000 and a Store-wide Discount lowers the price in D01', () => {
    const item = { productId: 'p', setPriceThb: 50, referencePriceThb: 50, preference: 10 };
    const [n0, d0] = storeShare('white_collar', item, 4, 0);
    const [n1, d1] = storeShare('white_collar', item, 4, 0, 11_000);
    const [n2, d2] = storeShare('white_collar', item, 4, 0, 10_000, 90);
    expect(n0 / d0).toBeCloseTo(1 / 5);
    expect(n1 / d1).toBeCloseTo(11 / 51);
    expect(n2 / d2).toBeGreaterThan(n0 / d0);
    // Same share as before when nothing is on.
    expect(storeShare('white_collar', item, 4, 0, 10_000, 100)).toEqual([n0, d0]);
  });

  it('Social Ads, Membership and Delivery add orders; Membership pays 80%, Delivery is marked', () => {
    let s = readyShop();
    const base = ordersOfDay(ctx(s)).length;
    s = setMarketing(s, { socialAds: true }).state;
    const social = ordersOfDay(ctx(s));
    expect(social.length).toBeGreaterThan(base);
    s = setMarketing(readyShop(), { membership: true }).state;
    const member = ordersOfDay(ctx(s));
    expect(member.length).toBeGreaterThan(base);
    expect(member.filter((o) => o.pricePct === 80).length).toBe(member.length - base);
    s = setMarketing(readyShop(), { delivery: true }).state;
    const delivery = ordersOfDay(ctx(s));
    expect(delivery.some((o) => o.channel === 'delivery')).toBe(true);
    expect(delivery.filter((o) => o.channel !== 'delivery').length).toBe(base);
  });

  it('Store-wide Discount: base customers pay the discounted share of SetPrice', () => {
    const s = setMarketing(readyShop(), { storeDiscountPct: 10 }).state;
    const orders = ordersOfDay(ctx(s));
    expect(orders.length).toBeGreaterThan(0);
    expect(orders.every((o) => o.pricePct === 90)).toBe(true);
  });

  it('Menu Promotion adds +2 preference to the chosen menu', () => {
    const s = readyShop();
    const before = openMenu(s)[0].preference;
    const after = openMenu(setMarketing(s, { menuPromotion: 'pork_skewer_set' }).state)[0].preference;
    expect(after).toBe(before + 2);
  });
});

describe('settings and the Influencer', () => {
  it('settings are locked while the shop is open', () => {
    const s = openShop(readyShop()).state;
    expect(() => setMarketing(s, { flyer: true })).toThrow(/shop_open/);
    expect(checkHireInfluencer(s)).toBe('shop_open');
  });

  it('hiring pays 30,000 now, gives Reputation +20 for 30 days and cannot be repeated while running', () => {
    const s = hireInfluencer(readyShop()).state;
    expect(s.cashThb).toBe(70_000);
    expect(marketingReputationBonus(s)).toBe(20);
    expect(checkHireInfluencer(s)).toBe('already_running');
    expect(checkHireInfluencer({ ...readyShop(), cashThb: 29_999 })).toBe('not_enough_cash');
    const next = finishDay(s);
    expect(marketingOf(next.state).influencerDaysLeft).toBe(29);
    expect(next.result.marketingThb).toBe(30_000);
  });
});

describe('Subscription settlement (file 03 fixture)', () => {
  it('pays oldest first, carries the shortfall and suspends only the underpaid item', () => {
    let s = readyShop();
    s = setMarketing(s, { flyer: true }).state;
    s = setMarketing(s, { menuPromotion: 'pork_skewer_set' }).state;
    // Older ad due 100 from yesterday; menu promotion accrues 50 today; 120 cash after loan settlement.
    s = {
      ...s,
      day: 2,
      cashThb: 120,
      branch: {
        ...s.branch,
        marketing: { ...marketingOf(s), flyer: false, dues: [{ id: 'flyer_distribution', day: 1, amountThb: 100 }] },
      },
    };
    const r = settleMarketing(s);
    expect(r).toEqual({ expenseThb: 50, paidThb: 120, dueThb: 30 });
    expect(s.cashThb).toBe(0);
    const m = marketingOf(s);
    expect(isFeeItemWorking(m, 'menu_promotion')).toBe(false);
    expect(m.dues).toEqual([{ id: 'menu_promotion', day: 2, amountThb: 30 }]);
    // Suspended: no new fee next day; once paid it works again.
    s.cashThb = 1_000;
    s.day = 3;
    expect(settleMarketing(s)).toEqual({ expenseThb: 0, paidThb: 30, dueThb: 0 });
    expect(isFeeItemWorking(marketingOf(s), 'menu_promotion')).toBe(true);
    expect(marketingDailyFeeThb(s)).toBe(50);
  });
});

describe('Daily Closing with marketing', () => {
  it('records fees, delivery sales and the 30% platform fee, and cash reconciles', () => {
    let s = readyShop(60);
    s = setMarketing(s, { flyer: true, delivery: true }).state;
    s = openShop(s).state;
    s = runRestOfDay(s);
    const { state, result: r } = finishDay(s);
    expect(r.deliveryOrders).toBeGreaterThan(0);
    expect(r.deliveryRevenueThb).toBeGreaterThan(0);
    expect(r.deliveryPlatformFeeThb).toBe(Math.floor((r.deliveryRevenueThb! * 30 + 50) / 100));
    expect(r.marketingThb).toBe(500);
    expect(r.marketingPaidThb).toBe(500);
    expect(r.operatingCostThb).toBe(
      r.cogsThb + r.wasteThb + r.rentThb + r.electricityThb + r.waterThb + r.fuelThb + r.depreciationThb +
        r.deliveryPlatformFeeThb! + r.marketingThb!,
    );
    expect(r.cashEndThb).toBe(r.cashBeforeDebtThb - r.debtPaidThb - r.marketingPaidThb!);
    expect(state.cashThb).toBe(r.cashEndThb);
  });
});
