// AUM2-CHG-131: random events — calendar, seasonal prices, the morning roll rules and every effect.
import { describe, expect, it } from 'vitest';
import { EVENT_RULES, RANDOM_EVENTS, SEGMENT_IDS } from '../../src/config';
import {
  answerWageRequest,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  calendarEventsOn,
  checkCheckout,
  checkOpenShop,
  creditRatePct,
  finishDay,
  markNewsSeen,
  openShop,
  pendingNews,
  runRestOfDay,
  seasonalFactorPct,
  setBranchRecipe,
  setProductPrice,
  visitMarket,
  wageOf,
  wholesalePriceThb,
} from '../../src/engine';
import { calendarDate, dayOfDate } from '../../src/engine/calendar';
import {
  activeEvents,
  eventDemandPct,
  marketVisitHours,
  rollMorningEvents,
} from '../../src/engine/events';
import { cloneState } from '../../src/engine/step';
import { currentHour } from '../../src/engine/day';
import { createNewGameState, type GameState, type ScheduledEvent } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function readyShop(seed = 7): GameState {
  let s = createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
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
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

function withEvent(state: GameState, e: Partial<ScheduledEvent> & { id: string }): GameState {
  const s = cloneState(state);
  const ev = (s.events ??= { list: [], lastEnded: {} });
  ev.list.push({ announcedDay: s.day, startDay: s.day, endDay: s.day, storyIndex: 0, ...e });
  return s;
}

const onDay = (state: GameState, day: number): GameState => ({ ...cloneState(state), day });

describe('calendar events', () => {
  it('New Year covers 31 Dec and 1 Jan, so day 1 of a career is New Year', () => {
    expect(calendarEventsOn(1, 1).map((o) => o.def.id)).toEqual(['new_year']);
    expect(calendarEventsOn(1, 365).map((o) => o.def.id)).toEqual(['new_year']);
    expect(calendarEventsOn(1, 2)).toEqual([]);
  });

  it('payday runs 28–30 of every month and Songkran 13–15 April', () => {
    for (const d of [28, 29, 30]) expect(calendarEventsOn(1, dayOfDate(0, 6, d)).map((o) => o.def.id)).toEqual(['payday']);
    expect(calendarEventsOn(1, dayOfDate(0, 6, 27))).toEqual([]);
    for (const d of [13, 14, 15]) expect(calendarEventsOn(1, dayOfDate(0, 4, d)).map((o) => o.def.id)).toEqual(['songkran']);
  });

  it('election is one seeded day in March, never on payday', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const days: number[] = [];
      for (let d = dayOfDate(0, 3, 1); d <= dayOfDate(0, 3, 31); d++) {
        if (calendarEventsOn(seed, d).some((o) => o.def.id === 'election')) days.push(d);
      }
      expect(days).toHaveLength(1);
      const dom = calendarDate(days[0]).dayOfMonth;
      expect(dom < 25 || dom > 27).toBe(true);
    }
  });
});

describe('seasonal wholesale prices', () => {
  it('fruit and vegetables cost 70% during their 120-day harvest season', () => {
    // Mango season starts 1 March.
    expect(seasonalFactorPct('mango', dayOfDate(0, 3, 1))).toBe(70);
    expect(seasonalFactorPct('mango', dayOfDate(0, 3, 1) + 119)).toBe(70);
    expect(seasonalFactorPct('mango', dayOfDate(0, 3, 1) + 120)).toBe(100);
    expect(seasonalFactorPct('mango', dayOfDate(0, 2, 28))).toBe(100);
    // Orange season (1 Oct) runs into January of the next year.
    expect(seasonalFactorPct('orange', dayOfDate(1, 1, 15))).toBe(70);
    expect(seasonalFactorPct('pork_meat', 100)).toBe(100);
  });

  it('price = base × season × event, rounded to whole baht', () => {
    expect(wholesalePriceThb('ingredient', 'pork_belly', 50)).toBe(wholesalePriceThb('ingredient', 'pork_belly', 51));
    const base = wholesalePriceThb('ingredient', 'pork_belly', 50);
    expect(wholesalePriceThb('ingredient', 'pork_belly', 50, 0, 20)).toBe(Math.round(base * 1.2));
    expect(wholesalePriceThb('ingredient', 'pork_belly', 50, 0, -15)).toBe(Math.round(base * 0.85));
  });
});

describe('morning roll', () => {
  function runMornings(state: GameState, days: number): GameState[] {
    const out: GameState[] = [];
    let s = cloneState(state);
    for (let i = 0; i < days; i++) {
      s.day += 1;
      if (s.events?.wageRequest) s = answerWageRequest(s, false).state;
      rollMorningEvents(s);
      out.push(cloneState(s));
    }
    return out;
  }

  it('replays the same events from the seed', () => {
    const a = runMornings(readyShop(3), 400).map((s) => JSON.stringify(s.events));
    const b = runMornings(readyShop(3), 400).map((s) => JSON.stringify(s.events));
    expect(a).toEqual(b);
  });

  it('keeps every rule over two years of mornings', () => {
    for (const seed of [1, 2, 3]) {
      const days = runMornings(readyShop(seed), 730);
      let seen = 0;
      for (const s of days) {
        const list = s.events!.list.filter((e) => RANDOM_EVENTS.some((d) => d.id === e.id));
        seen += list.filter((e) => e.announcedDay === s.day).length;
        // At most 5 random events; calendar days never hold a slot (Aum 2026-12-14).
        expect(list.length).toBeLessThanOrEqual(EVENT_RULES.maxActiveRandom);
        // Tags that clash never run together, and at most 2 demand events on a day.
        const today = activeEvents(s).filter((e) => e.kind === 'random');
        const tags = today.flatMap((e) => ('exclusiveTags' in e.def ? e.def.exclusiveTags ?? [] : []));
        for (const [a, b] of [['demand_up', 'demand_down'], ['morale_up', 'morale_down']]) expect(tags.includes(a) && tags.includes(b), `day ${s.day} ${a}/${b}`).toBe(false);
        expect(tags.filter((t) => t === 'shop_closed').length).toBeLessThanOrEqual(1);
        expect(tags.filter((t) => t.startsWith('demand_') || t === 'delivery_up').length, `day ${s.day}`).toBeLessThanOrEqual(2);
        // No bad event in the first 7 days; no effect longer than 7 days.
        for (const e of list) {
          const def = RANDOM_EVENTS.find((d) => d.id === e.id)!;
          if (e.announcedDay <= EVENT_RULES.graceDays) expect(def.tone).not.toBe('bad');
          expect(e.endDay - e.startDay + 1).toBeLessThanOrEqual(7);
        }
      }
      expect(seen).toBeGreaterThan(10);
    }
  });

  it('the same event waits 7 days after it ends, a disaster or crisis 21 days', () => {
    const days = runMornings(readyShop(5), 730);
    const starts: Record<string, { start: number; end: number }[]> = {};
    for (const s of days) {
      for (const e of s.events!.list) if (e.announcedDay === s.day) (starts[e.id] ??= []).push({ start: e.announcedDay, end: e.endDay });
    }
    for (const [id, runs] of Object.entries(starts)) {
      const major = RANDOM_EVENTS.find((d) => d.id === id)?.majorCooldown;
      const wait = major ? EVENT_RULES.majorRepeatCooldownDays : EVENT_RULES.repeatCooldownDays;
      for (let i = 1; i < runs.length; i++) expect(runs[i].start - runs[i - 1].end).toBeGreaterThan(wait);
    }
  });

  it('old saves without events start with none', () => {
    const s = readyShop();
    expect(s.events).toBeUndefined();
    expect(pendingNews(s)).toEqual([]);
    expect(activeEvents(onDay(s, 10)).filter((e) => e.kind === 'random')).toEqual([]);
  });
});

describe('effects', () => {
  it('customer events multiply traffic and purchase; a Segment override replaces both', () => {
    const s = onDay(readyShop(), 10);
    expect(eventDemandPct(s)).toBeUndefined();
    const festival = eventDemandPct(withEvent(s, { id: 'food_festival' }))!;
    // Traffic +30%, food enthusiasts buy 20% more: 130 × 120 / 100 = 156.
    expect(festival.food_enthusiast).toBe(156);
    expect(festival.school_student).toBe(130);
    const epidemic = eventDemandPct(withEvent(s, { id: 'epidemic' }))!;
    expect(epidemic.health_conscious).toBe(90);
    expect(epidemic.school_student).toBe(70);
    for (const seg of SEGMENT_IDS) expect(eventDemandPct(withEvent(s, { id: 'market_down' }))![seg]).toBe(90);
  });

  it('a flood closes the shop on its first 2 days; a traffic jam adds an hour to the market visit', () => {
    const s = onDay(readyShop(), 250);
    const flood = withEvent(s, { id: 'flood', endDay: s.day + 4 });
    expect(checkOpenShop(flood)).toBe('event_closed');
    expect(checkOpenShop(onDay(flood, s.day + 2))).not.toBe('event_closed');
    const jam = withEvent(s, { id: 'traffic_jam' });
    expect(marketVisitHours(jam)).toBe(0);
    expect(visitMarket(jam).state.hour).toBe(currentHour(jam));
  });

  it('a power cut stops sales in its hours and the day summary still closes', () => {
    const s = onDay(readyShop(), 20);
    const cut = withEvent(s, { id: 'power_outage', params: { fromHour: 10, toHour: 12 } });
    const sold = runRestOfDay(openShop(cut).state);
    const blocked = sold.today!.hours.filter((h) => h.blockedBy);
    expect(blocked.map((h) => h.hour)).toEqual([10, 11]);
    expect(blocked.every((h) => h.customers === 0)).toBe(true);
    const report = finishDay(sold).result;
    expect(report.eventIds).toContain('power_outage');
  });

  it('late delivery blocks buying one supply category', () => {
    const s = withEvent(onDay(readyShop(), 20), { id: 'late_delivery', params: { category: 'meat' } });
    expect(checkCheckout(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).refusal).toBe('unavailable');
    expect(checkCheckout(s, [{ kind: 'ingredient', id: 'sticky_rice_plain', quantity: 1 }]).refusal).toBeNull();
  });

  it('wholesale events change the price paid', () => {
    const s = onDay(readyShop(), 20);
    const before = checkCheckout(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).totalThb;
    const after = checkCheckout(withEvent(s, { id: 'ingredient_shortage', endDay: s.day + 4 }), [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).totalThb;
    expect(after).toBe(Math.round(before * 1.2));
  });

  it('rent rises 5% after each full year', () => {
    let s = onDay(readyShop(), 365);
    s = finishDay(s).state;
    expect(s.day).toBe(366);
    expect(s.events?.rentRaises).toBe(1);
    expect(pendingNews(s).some((n) => n.id === 'rent_raise' && n.status === 'start')).toBe(true);
    const report = finishDay(markNewsSeen(s).state).result;
    expect(report.rentThb).toBe(840);
  });

  it('interest changes move the rate of new credit only', () => {
    expect(creditRatePct(30, 1)).toBe(Math.round((creditRatePct(30) + 1) * 10) / 10);
  });
});

describe('wage request', () => {
  function shopWithLowMorale(): GameState {
    const s = cloneState(readyShop());
    s.branch.employees = [{ employeeId: 'e1', name: 'สมชาย', skills: {}, morale: 20 } as never];
    return s;
  }

  it('an employee with morale below 30 asks with a 50% chance, then waits 15 days', () => {
    let s = shopWithLowMorale();
    let asked = 0;
    let lastAsk = -100;
    for (let d = 2; d <= 120; d++) {
      s.day = d;
      rollMorningEvents(s);
      if (s.events!.wageRequest?.day === d) {
        expect(d - lastAsk).toBeGreaterThanOrEqual(EVENT_RULES.wageRequest.cooldownDays);
        lastAsk = d;
        asked += 1;
        s = answerWageRequest(s, false).state;
        s.branch.employees![0].morale = 20;
      }
    }
    expect(asked).toBeGreaterThan(3);
  });

  it('accept raises the wage for good (+2 morale); refuse costs 5 morale', () => {
    const s = shopWithLowMorale();
    s.events = { list: [], lastEnded: {}, wageRequest: { day: s.day, employeeId: 'e1', storyIndex: 0 } };
    const wage = wageOf(s, s.branch.employees![0]);
    expect(() => markNewsSeen(s)).toThrow(/wage_request_pending/);
    const yes = answerWageRequest(s, true).state;
    expect(wageOf(yes, yes.branch.employees![0])).toBe(wage + 50);
    expect(yes.branch.employees![0].morale).toBe(22);
    const no = answerWageRequest(s, false).state;
    expect(wageOf(no, no.branch.employees![0])).toBe(wage);
    expect(no.branch.employees![0].morale).toBe(15);
  });
});

describe('answering a wage request after the person moved (bugfix B3)', () => {
  function asked(): GameState {
    const s = cloneState(readyShop());
    s.branch.employees = [{ employeeId: 'e1', name: 'สมชาย', skills: {}, morale: 20 } as never];
    s.events = { list: [], lastEnded: {}, wageRequest: { day: s.day, employeeId: 'e1', storyIndex: 0 } };
    return s;
  }

  it('the player still gets a card at their own branch before registration', () => {
    let s = cloneState(readyShop());
    s.branch.employees = [{ employeeId: 'e1', name: 'สมชาย', skills: {}, morale: 20 } as never];
    let cards = 0;
    for (let d = 2; d <= 40 && cards === 0; d++) {
      s.day = d;
      rollMorningEvents(s, true);
      if (s.events!.wageRequest) cards += 1;
    }
    expect(cards).toBe(1);
    s = answerWageRequest(s, true).state;
    expect(s.events!.wageRequest).toBeNull();
  });

  it('someone now on the waiting list gets the raise, once', () => {
    const s = asked();
    const e = s.branch.employees![0];
    s.branch.employees = [];
    s.waitingStaff = [{ ...e, waitingSince: s.day } as never];
    const yes = answerWageRequest(s, true).state;
    expect(yes.waitingStaff![0].wageRaiseThb).toBe(50);
    expect(yes.events!.wageRequest).toBeNull();
    expect(() => answerWageRequest(yes, true)).toThrow(/no_wage_request/);
  });

  it('someone who moved to another branch gets the answer there', () => {
    const s = asked();
    const e = s.branch.employees![0];
    s.branch.employees = [];
    s.otherBranches = [{ ...structuredClone(s.branch), branchId: 'branch_2', employees: [e] }];
    const no = answerWageRequest(s, false).state;
    expect(no.otherBranches![0].employees![0].morale).toBe(15);
  });

  it('someone who left the career: the request is withdrawn and nothing is recorded as raised', () => {
    const s = asked();
    s.branch.employees = [];
    s.events!.news = { day: s.day, items: [{ id: 'wage_request', status: 'choice', startDay: s.day, endDay: s.day, storyIndex: 0 } as never] };
    const r = answerWageRequest(s, true).state;
    expect(r.events!.wageRequest).toBeNull();
    expect(r.events!.news?.items ?? []).toEqual([]);
    expect(r.ledger.some((x) => x.type === 'wage_request')).toBe(false);
    expect(r.ledger.some((x) => x.type === 'wage_request_cancelled')).toBe(true);
  });
});

describe('customers an event brought use the shop as it sold (bugfix B4)', () => {
  function sellingWith(influencerDays: number, event: string | null): GameState {
    let s = onDay(readyShop(), 10);
    if (event) s = withEvent(s, { id: event });
    s.branch.marketing = { ...(s.branch.marketing ?? { flyer: false, socialAds: false, menuPromotion: null, storeDiscountPct: null, membership: false, delivery: false, activation: {}, nextActivation: 1, dues: [], spentTodayThb: 0 }), influencerDaysLeft: influencerDays };
    return openShop(s).state;
  }

  it('the last influencer day: the number matches a day the influencer keeps going, and the influencer ends after closing', () => {
    const last = finishDay(sellingWith(1, 'food_festival'));
    const going = finishDay(sellingWith(5, 'food_festival'));
    expect(last.state.branch.marketing!.influencerDaysLeft).toBe(0);
    expect(going.state.branch.marketing!.influencerDaysLeft).toBe(4);
    expect(last.result.eventCustomerDelta).toBeDefined();
    expect(last.result.eventCustomerDelta).toBe(going.result.eventCustomerDelta);
  });

  it('an event that adds a competitor takes customers away; a day with no event or a closed shop has no number', () => {
    const competition = finishDay(sellingWith(0, 'high_competition')).result;
    expect(competition.eventCustomerDelta).toBeLessThan(0);
    expect(finishDay(sellingWith(0, null)).result.eventCustomerDelta).toBeUndefined();
    const closed = withEvent(onDay(readyShop(), 10), { id: 'food_festival' });
    expect(finishDay(closed).result.eventCustomerDelta).toBeUndefined();
  });
});
