// AUM2-CHG-087: selling day — calendar, weather, D01 orders, hourly sales, Daily Closing and the loan.
import { describe, expect, it } from 'vitest';
import { SEGMENT_IDS, debtStatusOf } from '../../src/config';
import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  calendarDate,
  checkOpenShop,
  dayWeather,
  finishDay,
  hourOrders,
  openMenu,
  openShop,
  runHour,
  runRestOfDay,
  seededIntegerAllocation,
  serviceOrdersPerHour,
  setBranchRecipe,
  setProductPrice,
  storeShare,
  visitMarket,
  createRng,
} from '../../src/engine';
import { largestRemainder, segmentTraffic, hourlySegmentTraffic, hourlyPotentialDemand } from '../../src/engine/demand';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function readyShop(opts: { meatKg?: number; price?: number; seed?: number } = {}): GameState {
  const { meatKg = 3, price = 45, seed = 7 } = opts;
  let s = createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  // Selling uses warehouse stock only (AUM2-CHG-089): buyIngredient puts Fresh straight into the installed fridge.
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', meatKg).state;
  s = buyIngredient(s, 'sticky_rice_plain', 5).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 2).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 2).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', price).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('calendar and clock', () => {
  it('day 1 is 1 January year 69; day 366 starts year 70', () => {
    expect(calendarDate(1)).toEqual({ dayOfMonth: 1, month: 0, yearShort: 69 });
    expect(calendarDate(32)).toEqual({ dayOfMonth: 1, month: 1, yearShort: 69 });
    expect(calendarDate(365)).toEqual({ dayOfMonth: 31, month: 11, yearShort: 69 });
    expect(calendarDate(366)).toEqual({ dayOfMonth: 1, month: 0, yearShort: 70 });
  });

  it('a new game starts at 05:00; a market visit takes no time', () => {
    const s = createNewGameState(1);
    expect(s.hour).toBe(5);
    expect(visitMarket(s).state.hour).toBe(5);
    expect(visitMarket({ ...s, hour: 23 }).state.hour).toBe(23);
  });

  it('weather is fixed per day and replays from the seed', () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 365; d++) {
      expect(dayWeather(99, d)).toBe(dayWeather(99, d));
      seen.add(dayWeather(99, d));
    }
    // Over a year the common weather types of the default region turn up (AUM2-CHG-131, regions AUM2-CHG-141).
    for (const w of ['sunny', 'normal', 'drizzle', 'thunderstorm', 'heavy_rain', 'hot', 'cold', 'fog', 'dust', 'smog']) expect(seen.has(w), w).toBe(true);
  });
});

describe('D01 building blocks', () => {
  it('largest remainder keeps the total and breaks ties in order', () => {
    expect(largestRemainder(10, [10, 10, 10], 3, 'order')).toEqual([4, 3, 3]);
  });

  it('Segment and hourly Traffic sum back to the daily Traffic', () => {
    const seg = segmentTraffic('education', 20_000);
    expect(seg.reduce((a, b) => a + b, 0)).toBe(20_000);
    expect(seg[0]).toBe(4_600);
    const hourly = hourlySegmentTraffic('school_student', seg[0], createRng(1));
    expect(hourly).toHaveLength(24);
    expect(hourly.reduce((a, b) => a + b, 0)).toBe(seg[0]);
  });

  it('file 02 §C.7 synthetic example: 37.875 → 38 by largest remainder', () => {
    const traffic = Array(24).fill(0);
    [traffic[7], traffic[8], traffic[12], traffic[15], traffic[16]] = [31, 20, 25, 15, 10];
    const out = hourlyPotentialDemand(traffic, 375_000, createRng(3));
    expect(out.reduce((a, b) => a + b, 0)).toBe(38);
    expect([out[7], out[8], out[12], out[15], out[16]]).toEqual([12, 7, 9, 6, 4]);
  });

  it('price at R gives the neutral share; the 4/5 cap applies with competitors, 17/20 without (AUM2-CHG-223)', () => {
    const item = { productId: 'p', setPriceThb: 50, referencePriceThb: 50, preference: 10 };
    expect(storeShare('white_collar', item, 4, 0)).toEqual([1, 5]);
    expect(storeShare('white_collar', item, 0, 0)).toEqual([17, 20]);
    expect(storeShare('white_collar', { ...item, setPriceThb: 10 }, 0, 0)).toEqual([17, 20]);
    // Half a competitor (one of the player's own branches in the province): the neutral share is 2/3, under the 4/5 cap.
    expect(storeShare('white_collar', item, 0.5, 0)).toEqual([2, 3]);
    expect(storeShare('white_collar', { ...item, setPriceThb: 500 }, 4, 0)[0]).toBe(0);
  });

  it('SeededIntegerAllocation returns q or q+1', () => {
    for (let i = 0; i < 20; i++) {
      const v = seededIntegerAllocation(7, 1, 3, createRng(i));
      expect([2, 3]).toContain(v);
    }
    expect(seededIntegerAllocation(9, 1, 3, createRng(1))).toBe(3);
  });

  it('service capacity is 50 orders an hour at SER 0', () => {
    expect(serviceOrdersPerHour(0)).toBe(50);
    expect(serviceOrdersPerHour(4)).toBe(57);
  });

  it('hour orders replay from the seed and only use Segments and open products', () => {
    const s = readyShop();
    const ctx = {
      gameSeed: 7,
      day: 1,
      weather: 'normal' as const,
      category: 'education' as const,
      dailyTraffic: 20_000,
      competitorCount: 4,
      reputation: 0,
      menu: openMenu(s),
    };
    const a = hourOrders(ctx, 7);
    expect(a).toEqual(hourOrders(ctx, 7));
    expect(a.length).toBeGreaterThan(0);
    for (const o of a) {
      expect(SEGMENT_IDS).toContain(o.segment);
      expect(o.units.every((u) => u === 'pork_skewer_set')).toBe(true);
    }
    expect(hourOrders({ ...ctx, menu: [] }, 7)).toEqual([]);
  });
});

describe('selling day', () => {
  it('needs a grill, a priced menu and time before closing', () => {
    const blank = createNewGameState(1, { allowedHours: { open: 7, close: 21 } });
    expect(checkOpenShop(blank)).toBe('no_equipment');
    const s = readyShop();
    expect(checkOpenShop(s)).toBeNull();
    expect(checkOpenShop({ ...s, hour: 19 })).toBe('past_closing');
    expect(checkOpenShop({ ...s, branch: { ...s.branch, setPrices: {} } })).toBe('no_menu');
  });

  it('opening moves the clock to opening time; running an hour sells and advances the clock', () => {
    let s = openShop(readyShop()).state;
    expect(s.hour).toBe(7);
    const cash = s.cashThb;
    s = runHour(s).state;
    expect(s.hour).toBe(8);
    const h = s.today!.hours[0];
    expect(h.hour).toBe(7);
    expect(h.unitsSold).toBeLessThanOrEqual(15);
    expect(s.cashThb - cash).toBe(h.revenueThb);
    expect(h.revenueThb).toBe(h.unitsSold * 45);
  });

  it('a branch sells for up to 12 hours; running hour by hour equals running all at once', () => {
    const open = openShop(readyShop()).state;
    let step = open;
    while (step.today && !step.today.shopClosed) step = runHour(step).state;
    const all = runRestOfDay(open);
    expect(step).toEqual(all);
    expect(all.today!.shopClosed).toBe(true);
    expect(all.today!.hours).toHaveLength(12);
  });

  it('runs out of stock and records units it could not sell', () => {
    const s = runRestOfDay(openShop(readyShop({ meatKg: 1 })).state);
    const sold = s.today!.hours.reduce((a, h) => a + h.unitsSold, 0);
    expect(sold).toBeLessThanOrEqual(11);
    expect(s.today!.hours.reduce((a, h) => a + h.unfulfilledUnits, 0)).toBeGreaterThan(0);
    expect(s.today!.hours.reduce((a, h) => a + h.stockOutUnits, 0)).toBeGreaterThan(0);
  });

  it('ADM lowers the rent by 5% per point (AUM2-CHG-128)', () => {
    const start = openShop(readyShop()).state;
    const base = finishDay(start).result;
    const adm = finishDay({ ...start, traits: { ...start.traits, ADM: 4 } }).result;
    expect(base.rentThb).toBe(800);
    expect(adm.rentThb).toBe(640);
    expect(adm.electricityThb).toBe(base.electricityThb);
    expect(adm.waterThb).toBe(base.waterThb);
  });

  it('Daily Closing charges rent, utilities, fuel, depreciation and pays the loan in order', () => {
    const start = openShop(readyShop()).state;
    const { state, result: r } = finishDay(start);
    expect(r.rentThb).toBe(800);
    expect(r.interestChargedThb).toBe(2_055);
    expect(r.principalPaidThb).toBe(1_370);
    expect(r.interestPaidThb).toBe(2_055);
    expect(state.loanPrincipalThb).toBe(5_000_000 - 1_370);
    expect(r.cashBeforeDebtThb - r.debtPaidThb).toBe(r.cashEndThb);
    expect(r.startCashThb + r.cashInThb - r.cashOutThb).toBe(r.cashBeforeDebtThb);
    expect(r.operatingProfitThb).toBe(r.revenueThb - r.operatingCostThb);
    expect(state.day).toBe(2);
    expect(state.hour).toBe(5);
    expect(state.today).toBeNull();
    expect(state.lastReport).toEqual(r);
    expect(state.dayStartCashThb).toBe(state.cashThb);
  });

  it('short of cash: cash stops at 0, unpaid becomes past due and a 100 late fee is added once', () => {
    const poor = { ...readyShop(), cashThb: 1_000, dayStartCashThb: 1_000 };
    const { state, result: r } = finishDay(poor);
    expect(state.cashThb).toBe(0);
    expect(r.lateFeeChargedThb).toBe(100);
    expect(state.loan!.lateFeeDueThb).toBe(100);
    expect(state.loan!.pastDueInterestThb + state.loan!.pastDuePrincipalThb).toBeGreaterThan(0);
    expect(state.loanPrincipalThb).toBe(5_000_000);
    const next = finishDay(state).state;
    expect(next.loan!.lateFeeDueThb).toBe(200);
  });

  it('debt status counts consecutive overdue closings and returns to normal once paid (CHG-093)', () => {
    let s: GameState = { ...readyShop(), cashThb: 0, dayStartCashThb: 0 };
    let r;
    ({ state: s, result: r } = finishDay(s));
    expect(r.overdueDays).toBe(1);
    expect(debtStatusOf(r.overdueDays!)).toBe('falling_behind');
    for (let i = 0; i < 7; i++) s = finishDay({ ...s, cashThb: 0 }).state;
    expect(s.loan!.overdueDays).toBe(8);
    expect(debtStatusOf(8)).toBe('past_due');
    ({ state: s, result: r } = finishDay({ ...s, cashThb: 1_000_000 }));
    expect(r.pastDueThb).toBe(0);
    expect(r.overdueDays).toBe(0);
    expect(debtStatusOf(0)).toBe('normal');
    // Shortened for play (Aum 2026-11-30, CHG-098): 1–7 / 8–20 / 21–30 / 31+.
    expect([7, 20, 21, 30, 31].map(debtStatusOf)).toEqual([
      'falling_behind', 'past_due', 'serious_default', 'serious_default', 'bad_debt',
    ]);
  });

  it('a day the shop never opened still closes with rent and the loan', () => {
    const s = { ...readyShop(), hour: 22 };
    const { result: r } = finishDay(s);
    expect(r.opened).toBe(false);
    expect(r.unitsSold).toBe(0);
    expect(r.fuelThb).toBe(0);
    expect(r.rentThb).toBe(800);
  });
});
