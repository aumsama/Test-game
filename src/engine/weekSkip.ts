// Playing 7 days at once after registration (AUM2-CHG-151; company design v1 part 5 and v4 part 8, Aum 2026-12-03
// 21:11 BKK "โอเคตามนั้นเลย"). Every day is the normal day: the shops open, sell hour by hour and close with the usual
// Daily Closing, so the run gives the same money and EXP as playing day by day. It stops the next morning when the
// player has to decide something.
import type { DayReport, GameState, WeekReport, WeekStop } from '../state';
import { branchIdsInOrder, branchView, dayStarted, findBranch } from './branches';
import { checkOpenShop, finishDay, openShop, runRestOfDayOn, type OpenRefusal } from './day';
import { todayNews } from './events';
import { pendingIncidentOf } from './incidents';
import { hasActiveInvestorOffers } from './investors';

export const WEEK_DAYS = 7;
const STOP_BRANCH_ROWS = 50;
const EVENT_ROWS = 30;

/** A branch that cannot open now and why. */
export interface WeekBlocker {
  branchId: string;
  shopName: string;
  refusal: OpenRefusal;
}

export type WeekRefusal = 'no_company' | 'game_over' | 'day_started' | 'wage_request' | 'board_meeting' | 'incident' | 'branches';

/** Branches that cannot open this morning (no manager, no menu, not enough stock, closed by an event, ...). */
export function weekBlockers(state: GameState): WeekBlocker[] {
  const out: WeekBlocker[] = [];
  for (const id of branchIdsInOrder(state)) {
    const refusal = checkOpenShop(branchView(state, id));
    if (refusal !== null) out.push({ branchId: id, shopName: findBranch(state, id)?.shopName ?? id, refusal });
  }
  return out;
}

/** The wage request waiting for the player's answer this morning, with its branch; null when none. */
function waitingWageRequest(state: GameState): { branchId: string } | null {
  const req = state.events?.wageRequest;
  if (!req || req.day !== state.day) return null;
  const item = todayNews(state).find((n) => n.id === 'wage_request');
  return { branchId: item?.branchId ?? state.branch.branchId };
}

/**
 * Whether the 7-day button can be pressed: after registration, in the morning before the shops open, with no wage
 * request or quarterly board meeting waiting, and every branch ready to open.
 */
export function checkSkipWeek(state: GameState): WeekRefusal | null {
  if (!state.company) return 'no_company';
  if (state.gameOver) return 'game_over';
  if (dayStarted(state)) return 'day_started';
  if (state.company.pendingBoardMeeting) return 'board_meeting';
  if (pendingIncidentOf(state)) return 'incident';
  if (waitingWageRequest(state)) return 'wage_request';
  if (weekBlockers(state).length > 0) return 'branches';
  return null;
}

/** Why the run stops after a closing; null to go on. */
export function weekStopAfterDay(state: GameState): WeekStop | null {
  if (state.gameOver) return { reason: 'game_over' };
  const r = state.lastReport;
  const co = state.company;
  if (co?.takeoverNotice) return { reason: 'takeover_warning' };
  if (co?.pendingBoardMeeting) return { reason: 'board_meeting' };
  if (pendingIncidentOf(state)) return { reason: 'incident' };
  if (co?.stockMarket?.status === 'listed' && co.stockMarket.listedDay === state.day) return { reason: 'ipo_listed' };
  if (hasActiveInvestorOffers(state)) return { reason: 'investor_offer' };
  const owed =
    (r?.pastDueThb ?? 0) + (r?.unpaidExpensesThb ?? 0) + (r?.marketingDueThb ?? 0) + (co?.salaryDueThb ?? 0) + (co?.lateFeeDueThb ?? 0);
  if (owed > 0 || (co?.overdueDays ?? 0) > 0) return { reason: 'money' };
  const wage = waitingWageRequest(state);
  if (wage) return { reason: 'wage_request', branchId: wage.branchId };
  const blocked = weekBlockers(state);
  if (blocked.length > 0) return { reason: 'branches', branches: blocked.slice(0, STOP_BRANCH_ROWS), branchCount: blocked.length };
  return null;
}

/** What a run gathers day by day until it ends. */
export interface WeekRun {
  days: WeekReport['days'];
  profitByBranch: Map<string, { shopName: string; profitThb: number }>;
  events: WeekReport['events'];
  eventKeys: Set<string>;
  news: NonNullable<WeekReport['news']>;
  expTotal: number;
  levelBefore: number;
  pointsGained: number;
}

export function startWeek(state: GameState): WeekRun {
  return {
    days: [],
    profitByBranch: new Map(),
    events: [],
    news: [],
    eventKeys: new Set(),
    expTotal: 0,
    levelBefore: state.progress?.level ?? 1,
    pointsGained: 0,
  };
}

/** Play one whole day (open, every hour, Daily Closing) and add it to the run; `stop` says whether to end here. */
export function playWeekDay(input: GameState, run: WeekRun): { state: GameState; stop: WeekStop | null } {
  // openShop hands back a new copy that nothing else holds, so the hours can run on it without copying again.
  let state = openShop(input).state;
  state = runRestOfDayOn(state);
  state = finishDay(state).state;
  const report = state.lastReport as DayReport;
  run.days.push({ day: report.day, revenueThb: report.revenueThb, profitThb: report.companyNetProfitThb ?? report.netProfitThb });
  for (const b of report.branches ?? []) {
    const row = run.profitByBranch.get(b.branchId) ?? { shopName: b.shopName ?? b.branchId, profitThb: 0 };
    row.profitThb += b.operatingProfitThb;
    run.profitByBranch.set(b.branchId, row);
  }
  run.expTotal += report.exp?.total ?? 0;
  run.pointsGained += report.exp?.pointsGained ?? 0;
  const inc = report.incident;
  const item: NonNullable<WeekReport['news']>[number] = {
    day: report.day,
    ...(report.certNotices?.length ? { certNotices: report.certNotices } : {}),
    ...(report.holding?.event ? { holding: report.holding } : {}),
    ...(report.international && (report.international.opened?.length || report.international.localized?.length || report.international.pausedByCert?.length) ? { international: report.international } : {}),
    ...(inc && (inc.appearedId || inc.autoResolved || inc.chainDueId) ? { incident: inc } : {}),
    ...(report.franchise?.newBranches ? { franchiseNewBranches: report.franchise.newBranches } : {}),
  };
  if (Object.keys(item).length > 1) run.news.push(item);
  // The events that began, from the next morning's news (a wage request is a question, not an event).
  for (const n of todayNews(state)) {
    if ((n.status !== 'start' && n.status !== 'instant') || n.id === 'wage_request') continue;
    const key = `${n.id}:${n.startDay}:${n.provinceId ?? ''}:${n.branchId ?? ''}`;
    if (run.eventKeys.has(key)) continue;
    run.eventKeys.add(key);
    run.events.push({ id: n.id, startDay: n.startDay, ...(n.provinceId ? { provinceId: n.provinceId } : {}), ...(n.branchId ? { branchId: n.branchId } : {}) });
  }
  return { state, stop: weekStopAfterDay(state) };
}

/** Close the run: the summary goes on the state for the 7-day summary screen. */
export function finishWeek(state: GameState, run: WeekRun, stop: WeekStop | null): GameState {
  const topBranches = [...run.profitByBranch.entries()]
    .map(([branchId, r]) => ({ branchId, shopName: r.shopName, profitThb: r.profitThb }))
    .sort((a, b) => b.profitThb - a.profitThb)
    .slice(0, 3);
  // Country and province events first, then the branches' own.
  const events = [...run.events.filter((e) => !e.branchId), ...run.events.filter((e) => e.branchId)];
  const lastWeek: WeekReport = {
    days: run.days,
    topBranches,
    events: events.slice(0, EVENT_ROWS),
    eventCount: events.length,
    ...(run.news.length ? { news: run.news } : {}),
    expTotal: run.expTotal,
    levelBefore: run.levelBefore,
    levelAfter: state.progress?.level ?? run.levelBefore,
    pointsGained: run.pointsGained,
    stop,
  };
  return { ...state, lastWeek };
}

/** The whole run at once (tests and anything that does not show progress). */
export function skipWeek(input: GameState): GameState {
  const refusal = checkSkipWeek(input);
  if (refusal) throw new Error(refusal);
  const run = startWeek(input);
  let state = input;
  let stop: WeekStop | null = null;
  for (let i = 0; i < WEEK_DAYS && !stop; i++) {
    const r = playWeekDay(state, run);
    state = r.state;
    stop = r.stop;
  }
  return finishWeek(state, run, stop);
}
