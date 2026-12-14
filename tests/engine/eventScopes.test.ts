// AUM2-CHG-138: events at three levels (country / province / branch) and weather per province (Aum, 2026-12-02
// multi-branch design §8; 2026-12-03 00:23 BKK: a country or province event may start while at least one branch it
// touches has room).
import { describe, expect, it } from 'vitest';
import {
  activeEvents,
  blockedHours,
  closedByEvent,
  dayWeather,
  eventPricePct,
  finishDay,
  homeProvinceOf,
  marketEvents,
  provinceWeather,
  switchBranch,
  todayWeather,
} from '../../src/engine';
import { eventWasteTodayThb, rollMorningEvents } from '../../src/engine/events';
import { createNewGameState, type Branch, type GameState, type ScheduledEvent } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const AREA2 = { ...AREA, marketAreaId: 'TH-50-education-01' };

/** Branch 1 in Bangkok (the player's) and branch 2 in Chiang Mai, opened on day 10. */
function twoBranches(): GameState {
  const s = createNewGameState(11, { provinceId: 'TH-10', marketArea: AREA, allowedHours: { open: 7, close: 21 } });
  const two: Branch = { ...structuredClone(s.branch), branchId: 'branch_2', provinceId: 'TH-50', shopName: 'สาขาสอง', marketArea: AREA2, openedDay: 10 };
  return { ...s, day: 40, otherBranches: [two] };
}

function withEvents(s: GameState, list: ScheduledEvent[]): GameState {
  return { ...s, events: { list, lastEnded: {} } };
}

describe('weather per province (AUM2-CHG-138)', () => {
  it('the home province keeps the career roll; another province rolls its own', () => {
    const s = twoBranches();
    expect(homeProvinceOf(s)).toBe('TH-10');
    let differs = 0;
    for (let day = 1; day <= 60; day++) {
      expect(provinceWeather(s, 'TH-10', day)).toBe(dayWeather(s.gameSeed, day));
      if (provinceWeather(s, 'TH-50', day) !== dayWeather(s.gameSeed, day)) differs++;
    }
    expect(differs).toBeGreaterThan(0);
    expect(todayWeather(switchBranch(s, 'branch_2').state)).toBe(provinceWeather(s, 'TH-50'));
  });
});

describe('events by level (AUM2-CHG-138)', () => {
  const outage: ScheduledEvent = { id: 'power_outage', announcedDay: 40, startDay: 40, endDay: 40, storyIndex: 0, params: { fromHour: 10, toHour: 12 }, branchId: 'branch_2' };
  const flood: ScheduledEvent = { id: 'flood', announcedDay: 39, startDay: 40, endDay: 44, storyIndex: 0, provinceId: 'TH-50' };
  const inflation: ScheduledEvent = { id: 'inflation', announcedDay: 38, startDay: 40, endDay: 46, storyIndex: 0 };

  it('a branch event touches only its branch, a province event its province, a country event every branch', () => {
    const s = withEvents(twoBranches(), [outage, flood, inflation]);
    expect(activeEvents(s).filter((e) => e.kind === 'random').map((e) => e.id).sort()).toEqual(['inflation']);
    expect(blockedHours(s)).toEqual([]);
    expect(closedByEvent(s)).toBeNull();
    const two = switchBranch(s, 'branch_2').state;
    expect(activeEvents(two).filter((e) => e.kind === 'random').map((e) => e.id).sort()).toEqual(['flood', 'inflation', 'power_outage']);
    expect(blockedHours(two)).toEqual([{ id: 'power_outage', fromHour: 10, toHour: 12 }]);
    expect(closedByEvent(two)).toBe('flood');
  });

  it('the Wholesale Market is one market: only country events count, whichever branch is shown or run', () => {
    const s = withEvents(twoBranches(), [flood, outage, inflation]);
    expect(eventPricePct(s)).toBe(10);
    expect(eventPricePct(switchBranch(s, 'branch_2').state)).toBe(10);
    expect(marketEvents(switchBranch(s, 'branch_2').state).filter((e) => e.kind === 'random').map((e) => e.id)).toEqual(['inflation']);
    const moved = { ...s, playerBranchId: 'branch_2' };
    expect(eventPricePct(moved)).toBe(10);
    expect(marketEvents(moved).filter((e) => e.kind === 'random').map((e) => e.id)).toEqual(['inflation']);
  });

  it('every morning events start only at branches and provinces of the career, with the right tags', () => {
    let s = twoBranches();
    s = { ...s, day: 8 };
    const seen = new Set<string>();
    for (let i = 0; i < 400; i++) {
      s = finishDay(s).state;
      for (const e of s.events?.list ?? []) {
        const def = e.id;
        if (e.branchId) expect(['branch_1', 'branch_2']).toContain(e.branchId);
        if (e.provinceId) expect(['TH-10', 'TH-50']).toContain(e.provinceId);
        seen.add(`${def}:${e.branchId ? 'b' : e.provinceId ? 'p' : 'c'}`);
      }
      for (const n of s.events?.news?.items ?? []) {
        if (n.id === 'rent_raise') expect(n.branchId).toBeDefined();
      }
    }
    // Something happened at each level.
    expect([...seen].some((k) => k.endsWith(':c'))).toBe(true);
    expect([...seen].some((k) => k.endsWith(':p'))).toBe(true);
    expect([...seen].some((k) => k.endsWith(':b'))).toBe(true);
    // Scopes follow the catalog.
    for (const k of seen) {
      const [id, level] = k.split(':');
      if (['flood', 'earthquake', 'tourism_peak'].includes(id)) expect(level).toBe('p');
      if (['inflation', 'economic_crisis', 'energy_cost'].includes(id)) expect(level).toBe('c');
      if (['power_outage', 'long_queue', 'traffic_jam'].includes(id)) expect(level).toBe('b');
    }
  });

  it('a branch opened during the career has no bad branch event in its first 7 days', () => {
    for (let seed = 1; seed <= 30; seed++) {
      let s = twoBranches();
      s = { ...s, gameSeed: seed, day: 100, otherBranches: [{ ...s.otherBranches![0], openedDay: 100 }] };
      for (let d = 0; d < 7; d++) {
        rollMorningEvents(s);
        const bad = (s.events?.list ?? []).filter((e) => e.branchId === 'branch_2' && ['power_outage', 'theft', 'traffic_jam', 'high_competition', 'damaged_goods', 'staff_sick'].includes(e.id));
        expect(bad).toEqual([]);
        s = { ...s, day: s.day + 1 };
      }
    }
  });

  it("each branch's rent rises on its own opening anniversary", () => {
    const s = { ...twoBranches(), day: 10 + 365 };
    rollMorningEvents(s);
    const rent = (s.events?.news?.items ?? []).filter((n) => n.id === 'rent_raise');
    expect(rent).toEqual([expect.objectContaining({ status: 'start', branchId: 'branch_2' })]);
    const warn = { ...twoBranches(), day: 10 + 335 };
    rollMorningEvents(warn);
    expect((warn.events?.news?.items ?? []).filter((n) => n.id === 'rent_raise')).toEqual([expect.objectContaining({ status: 'upcoming', branchId: 'branch_2' })]);
  });

  it('spoiled stock counts at the branch it happened in', () => {
    const s = { ...twoBranches(), events: { list: [], lastEnded: {}, wasteToday: { day: 40, thb: 300, byBranch: { branch_2: 300 } } } };
    expect(eventWasteTodayThb(s)).toBe(0);
    expect(eventWasteTodayThb(switchBranch(s, 'branch_2').state)).toBe(300);
  });

  it('events of a closed branch end with it', () => {
    const s = withEvents({ ...twoBranches(), otherBranches: [] }, [{ ...outage, endDay: 45 }]);
    rollMorningEvents(s);
    expect(s.events!.list.some((e) => e.branchId === 'branch_2')).toBe(false);
  });

  it("high morale needs the branch's own 3-day profit streak when the career has many branches", () => {
    const emp = (id: string) => ({ employeeId: id, name: id, gender: 'male' as const, portraitId: 'Male-01', skills: { FOOD: 1 }, morale: 50, hiredDay: 1 });
    const base = twoBranches();
    const seen = new Set<string>();
    for (let d = 0; d < 1500; d++) {
      const s: GameState = {
        ...base,
        day: 40 + d,
        events: { list: [], lastEnded: {} },
        branch: { ...base.branch, employees: [emp('a')], profitStreakDays: 0 },
        otherBranches: [{ ...base.otherBranches![0], employees: [emp('b')], profitStreakDays: 3 }],
      } as GameState;
      rollMorningEvents(s);
      for (const e of s.events!.list) if (e.id === 'high_morale') seen.add(e.branchId ?? 'none');
    }
    expect([...seen]).toEqual(['branch_2']);
  });
});
