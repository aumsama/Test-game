// Random events on screen (AUM2-CHG-131), as in the mockups Aum approved on 2026-12-02: the morning news card, the
// event icons on the shop scene, the wholesale banner and the weather story.
import { useEffect, useRef, useState } from 'react';
import {
  CALENDAR_EVENTS,
  PERMANENT_EVENTS,
  RANDOM_EVENTS,
  SUPPLY_CATEGORIES,
  WAGE_REQUEST_EVENT,
  WEATHER_STORIES,
  eventDefById,
  getProduct,
} from '../../config';
import { content } from '../../content';
import {
  activeEvents,
  answerWageRequest,
  branchCount,
  branchView,
  findBranch,
  findProvince,
  calendarDate,
  calendarDayEvents,
  eventDateParts,
  getYearlyCalendarSchedule,
  markNewsSeen,
  marketEvents,
  pendingNews,
  playerBranchIdOf,
  todayWeather,
  upcomingEvents,
  weatherStoryIndex,
} from '../../engine';
import type { EventParams, GameState, NewsItem } from '../../state';
import { MONTH_DAYS, dayOfDate, yearIndexOf } from '../../engine/calendar';
import { GameImage } from './GameImage';
import { HeaderIcon, type HeaderIconName } from './HeaderIcon';

type Tone = 'bad' | 'good' | 'soon' | 'plain';

export const iconPath = (icon: string) => `ui/icons/icon_${icon}.webp`;

/** Every event picture, for the preload list. */
export const EVENT_ICON_IMAGES: readonly string[] = [
  ...new Set([
    'breaking_news',
    ...RANDOM_EVENTS.map((e) => e.icon),
    ...CALENDAR_EVENTS.map((e) => e.icon),
    ...PERMANENT_EVENTS.map((e) => e.icon),
    WAGE_REQUEST_EVENT.icon,
  ]),
].map(iconPath);

function fill(text: string, state: GameState, params: EventParams | undefined): string {
  const t = content.events;
  const deptLabel = params?.department ? (content.company.departments[params.department] ?? params.department) : '';
  return text
    .replace(/\{menu\}/g, params?.productId ? getProduct(params.productId).displayNameTh : '')
    .replace(/\{category\}/g, SUPPLY_CATEGORIES.find((c) => c.id === params?.category)?.nameTh ?? '')
    .replace(/\{from\}/g, params?.fromHour != null ? t.hour(params.fromHour) : '')
    .replace(/\{to\}/g, params?.toHour != null ? t.hour(params.toHour) : '')
    .replace(/\{amount\}/g, (params?.amountThb ?? 0).toLocaleString('th-TH'))
    .replace(/\{employee\}/g, params?.employeeName ?? '')
    .replace(/\{name\}/g, params?.employeeName ?? '')
    .replace(/\{department\}/g, deptLabel)
    .replace(/\{severanceThb\}/g, (params?.severanceThb ?? 0).toLocaleString('th-TH'))
    .replace(/\{fineThb\}/g, (params?.fineThb ?? 0).toLocaleString('th-TH'))
    .replace(/\{totalThb\}/g, (params?.totalThb ?? 0).toLocaleString('th-TH'))
    .replace(/\{shop\}/g, state.branch.shopName ?? '')
    .replace(/\{direction\}/g, params?.direction === -1 ? t.directionDown : t.directionUp);
}

/** Good or bad for this shop: a mixed event follows the change in the shop's own area, interest its direction. */
export function toneOf(state: GameState, id: string, params: EventParams | undefined): Tone {
  const def = eventDefById(id);
  if (!def) return 'plain';
  if (def.tone === 'good') return 'good';
  if (def.tone === 'bad' || def.tone === 'choice') return 'bad';
  if (id === 'interest_change') return params?.direction === -1 ? 'good' : 'bad';
  const traffic = 'effects' in def ? def.effects.trafficPct : undefined;
  const cat = state.branch.marketArea?.marketCategoryId;
  let v = cat ? (traffic?.[cat] ?? traffic?.all ?? 0) : 0;
  const fx = 'effects' in def ? def.effects : undefined;
  if (fx && (fx.dineInDemandPct != null || fx.businessMultipliers || fx.areaModifier)) {
    // Calendar entries (Aum 2026-12-14): the walk-in change for this shop's business and area.
    const biz = (fx.businessMultipliers?.all ?? 0) + (fx.businessMultipliers?.[state.branch.businessTypeId] ?? 0);
    const office = cat === 'commercial' || cat === 'industrial';
    const area = fx.areaModifier ? (state.branch.provinceId === 'TH-10' ? (office ? fx.areaModifier.bangkokOfficePct : 0) : fx.areaModifier.provincialPct) : 0;
    v = (fx.dineInDemandPct ?? 0) + biz + area;
  }
  return v > 0 ? 'good' : v < 0 ? 'bad' : 'plain';
}

interface Row {
  key: string;
  id: string;
  icon: string;
  name: string;
  story: string;
  effect: string;
  tone: Tone;
  pill: string;
  order: number;
  /** How an entry of the year calendar matters to the player's shops. */
  tag?: { text: string; up: boolean };
}

function rowOf(state: GameState, item: NewsItem): Row | null {
  const t = content.events;
  const def = eventDefById(item.id);
  if (!def) return null;
  const story = fill(def.stories[item.storyIndex] ?? def.stories[0] ?? '', state, item.params);
  const instant = 'instant' in def && def.instant;
  const length = item.endDay - item.startDay + 1;
  let effect = fill(def.effectTh, state, item.params);
  let tone = toneOf(state, item.id, item.params);
  let pill: string;
  if (item.status === 'choice') pill = t.mustChoose;
  else if (item.status === 'upcoming') {
    tone = 'soon';
    pill = t.startsOn(eventDateParts(item.startDay));
    if ('warnTh' in def && def.warnTh) effect = def.warnTh.replace(/\{days\}/g, String(item.startDay - state.day));
    else if (!instant && def.id !== 'rent_raise' && def.id !== 'interest_change') effect += t.lastsDays(length);
  } else if (item.status === 'instant' || instant || def.id === 'rent_raise' || def.id === 'interest_change') pill = t.happened;
  else if (item.endDay < state.day) pill = t.ended;
  else pill = t.daysLeft(item.endDay - state.day + 1);
  const order = item.status === 'choice' ? 0 : tone === 'bad' ? 1 : tone === 'good' ? 2 : tone === 'plain' ? 3 : 4;
  return {
    key: `${item.id}-${item.startDay}-${item.provinceId ?? item.branchId ?? ''}-${item.params?.employeeId ?? ''}`,
    id: item.id,
    icon: def.icon,
    name: def.nameTh,
    story,
    effect,
    tone,
    pill,
    order,
  };
}

function NewsRow({ row }: { row: Row }) {
  return (
    <div className={`ev-row ev-row--${row.tone}`}>
      <GameImage className="ev-row__icon" path={iconPath(row.icon)} imageCode={row.icon} />
      <div className="ev-row__text">
        <div className="ev-row__top">
          <b>{row.name}</b>
          {row.tag ? <span className={`ev-tag ${row.tag.up ? 'ev-tag--up' : 'ev-tag--down'}`}>{row.tag.text}</span> : null}
          <span className={`ev-pill ev-pill--${row.tone}`}>{row.pill}</span>
        </div>
        {row.story ? <p className="ev-row__story">{row.story}</p> : null}
        <p className={`ev-row__effect ev-row__effect--${row.tone}`}>{row.effect}</p>
      </div>
    </div>
  );
}

function provinceName(id: string): string {
  try {
    return findProvince(id).name;
  } catch {
    return id;
  }
}

/** Rows of other branches shown at a time once the bar is open; more come with ดูเพิ่ม. */
const BRANCH_NEWS_PAGE = 30;

/**
 * News of a career with more than one branch (AUM2-CHG-138, Aum 2026-12-03 01:06 BKK). Everything the player can act
 * on shows in full, as with one branch: country news (ข่าวทั่วไป), events of the province the player works in
 * (ข่าวสารจังหวัด) and of the player's own branch (เหตุการณ์ในร้าน). Events of other provinces and branches, run by
 * managers, fold into one สาขาอื่น bar that drops down one line each with the place and the effect.
 */
function ManyBranchNews({ state, items }: { state: GameState; items: NewsItem[] }) {
  const t = content.events;
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(BRANCH_NEWS_PAGE);
  const byOrder = (a: Row, b: Row) => a.order - b.order;
  const rowsOf = (list: NewsItem[]) =>
    list
      .map((i) => rowOf(state, i))
      .filter((r): r is Row => r != null)
      .sort(byOrder);
  const playerId = playerBranchIdOf(state);
  const playerBranch = playerId ? findBranch(state, playerId) : null;
  const mine = playerBranch ? branchView(state, playerBranch.branchId) : null;
  const choice = rowsOf(items.filter((i) => i.status === 'choice'));
  const rest = items.filter((i) => i.status !== 'choice');
  const country = rowsOf(rest.filter((i) => i.provinceId == null && i.branchId == null));
  const myProvince = playerBranch ? rest.filter((i) => i.provinceId === playerBranch.provinceId) : [];
  const myShop = playerBranch ? rest.filter((i) => i.branchId === playerBranch.branchId) : [];
  const provinceRows = mine ? myProvince.map((i) => rowOf(mine, i)).filter((r): r is Row => r != null).sort(byOrder) : [];
  const shopRows = mine ? myShop.map((i) => rowOf(mine, i)).filter((r): r is Row => r != null).sort(byOrder) : [];

  // Other places: one line per event (the same event starting the same day in several provinces shares a line).
  const all = [state.branch, ...(state.otherBranches ?? [])];
  const groups = new Map<string, NewsItem[]>();
  for (const i of rest.filter((x) => x.provinceId != null && x.provinceId !== playerBranch?.provinceId)) {
    const key = `${i.id}|${i.status}|${i.startDay}`;
    groups.set(key, [...(groups.get(key) ?? []), i]);
  }
  const others = [
    ...[...groups.values()].map((list) => {
      const ids = new Set(list.map((i) => i.provinceId!));
      const names = [...ids].map(provinceName);
      const first = all.find((b) => ids.has(b.provinceId));
      const row = rowOf(first ? branchView(state, first.branchId) : state, list[0]);
      const count = all.filter((b) => ids.has(b.provinceId)).length;
      return row ? { row, place: t.provinceLine(names.slice(0, 2).join(', '), names.length - 2, count) } : null;
    }),
    ...rest
      .filter((i) => i.branchId != null && i.branchId !== playerBranch?.branchId && findBranch(state, i.branchId))
      .map((i) => {
        const b = findBranch(state, i.branchId!)!;
        const row = rowOf(branchView(state, b.branchId), i);
        return row ? { row, place: b.shopName ?? '' } : null;
      }),
  ]
    .filter((x): x is { row: Row; place: string } => x != null)
    .sort((a, b) => byOrder(a.row, b.row));
  const otherBranchIds = new Set<string>();
  for (const i of rest) {
    if (i.branchId != null && i.branchId !== playerBranch?.branchId) otherBranchIds.add(i.branchId);
    if (i.provinceId != null && i.provinceId !== playerBranch?.provinceId) {
      for (const b of all) if (b.provinceId === i.provinceId) otherBranchIds.add(b.branchId);
    }
  }
  return (
    <>
      {choice.map((r) => (
        <NewsRow key={r.key} row={r} />
      ))}
      {country.length > 0 ? <h3 className="ev-section">{t.sectionAll}</h3> : null}
      {country.map((r) => (
        <NewsRow key={r.key} row={r} />
      ))}
      {provinceRows.length > 0 ? <h3 className="ev-section">{t.sectionProvince(provinceName(playerBranch!.provinceId))}</h3> : null}
      {provinceRows.map((r) => (
        <NewsRow key={r.key} row={r} />
      ))}
      {shopRows.length > 0 ? <h3 className="ev-section">{t.sectionShop(playerBranch!.shopName ?? '')}</h3> : null}
      {shopRows.map((r) => (
        <NewsRow key={r.key} row={r} />
      ))}
      {others.length > 0 ? (
        <div className={`ev-drop ${open ? 'ev-drop--open' : ''}`}>
          <button type="button" className="ev-drop__head" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
            <span className="ev-drop__text">
              <b>{t.sectionOthers}</b>
              <span>{t.branchSummary(others.length, otherBranchIds.size)}</span>
            </span>
            <span className={`ev-drop__arrow ${open ? 'ev-drop__arrow--up' : ''}`} aria-hidden="true">▼</span>
          </button>
          {open ? (
            <ul className="ev-drop__list">
              {others.slice(0, shown).map((x) => (
                <li key={x.row.key} className="ev-drop__row">
                  <GameImage className="ev-drop__icon" path={iconPath(x.row.icon)} imageCode={x.row.icon} />
                  <span className="ev-drop__name">
                    <b>{x.row.name}</b>
                    <span>{x.place}</span>
                    <span className={`ev-drop__effect ev-row__effect--${x.row.tone}`}>{x.row.effect}</span>
                  </span>
                  <span className={`ev-pill ev-pill--${x.row.tone}`}>{x.row.pill}</span>
                </li>
              ))}
              {others.length > shown ? (
                <li className="ev-drop__more">
                  <button type="button" className="mo-more" onClick={() => setShown((n) => n + BRANCH_NEWS_PAGE)}>
                    {t.showMore(Math.min(BRANCH_NEWS_PAGE, others.length - shown))}
                  </button>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      ) : null}
    </>
  );
}

/**
 * The morning news card: shows by itself at 05:00 on a day with news. A wage request must be answered with its green
 * or red button before the card closes. With one branch every item shows in full; with more, ManyBranchNews.
 */
export function EventNewsCard({ state, onStateChange }: { state: GameState; onStateChange: (s: GameState) => void }) {
  const t = content.events;
  const items = pendingNews(state);
  const rows = items
    .map((i) => rowOf(state, i))
    .filter((r): r is Row => r != null)
    .sort((a, b) => a.order - b.order);
  if (rows.length === 0) return null;
  const many = branchCount(state) > 1;
  const choice = state.events?.wageRequest ? WAGE_REQUEST_EVENT : null;
  const close = () => onStateChange(markNewsSeen(state).state);
  return (
    <div className="modal-backdrop ev-backdrop" role="dialog" aria-modal>
      <div className="ev-card">
        <div className="ev-card__head">
          <GameImage className="ev-card__head-icon" path={iconPath('breaking_news')} imageCode="breaking_news" />
          <b>{t.newsTitle}</b>
          <span>{content.day.date(calendarDate(state.day))}</span>
        </div>
        <div className="ev-card__list">
          {many ? <ManyBranchNews state={state} items={items} /> : rows.map((r) => <NewsRow key={r.key} row={r} />)}
        </div>
        {choice ? (
          <div className="ev-card__choice">
            <button type="button" className="btn ev-btn ev-btn--yes" onClick={() => onStateChange(answerWageRequest(state, true).state)}>
              {choice.acceptTh}
              <small>{choice.acceptNoteTh}</small>
            </button>
            <button type="button" className="btn ev-btn ev-btn--no" onClick={() => onStateChange(answerWageRequest(state, false).state)}>
              {choice.refuseTh}
              <small>{choice.refuseNoteTh}</small>
            </button>
          </div>
        ) : (
          <div className="ev-card__foot">
            <button type="button" className="btn btn-primary" onClick={close}>
              {t.ok}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Events in effect plus events announced: the red number on the date cell (Aum 2026-12-02). */
export function eventCount(state: GameState): number {
  return activeEvents(state).length + upcomingEvents(state).length;
}

const WEEKDAY_OF_DAY_1 = 4; // 1 January 69 (2026) is a Thursday.
const weekdayOf = (day: number) => (day - 1 + WEEKDAY_OF_DAY_1) % 7;

/** Calendar list items of a day: events that covered it, and on today or a later day the ones coming. */
function calendarItems(state: GameState, day: number): NewsItem[] {
  const out: NewsItem[] = calendarDayEvents(state, day).map((e) => ({
    id: e.id,
    status: 'instant' in e.def && e.def.instant ? 'instant' : 'start',
    startDay: e.startDay,
    endDay: e.endDay,
    storyIndex: e.storyIndex,
    params: e.params,
  }));
  if (day >= state.day) {
    for (const e of upcomingEvents(state)) {
      if (day === state.day || (e.startDay <= day && day <= e.endDay)) {
        out.push({ id: e.id, status: 'upcoming', startDay: e.startDay, endDay: e.endDay, storyIndex: e.storyIndex, params: e.params });
      }
    }
  }
  return out;
}

/** Calendar entries as rows with a countdown and a tag for how they matter to the player's shops. */
function festivalRow(o: ReturnType<typeof getYearlyCalendarSchedule>[number], pill: string): Row {
  const t = content.events;
  const tone: Tone = o.relevance === 'boost' ? 'good' : o.relevance === 'warn' ? 'bad' : 'plain';
  return {
    key: `${o.def.id}-${o.startDay}`,
    id: o.def.id,
    icon: o.def.icon,
    name: o.def.nameTh,
    story: o.def.stories[0] ?? '',
    effect: o.def.effectTh,
    tone,
    pill,
    order: o.startDay,
    tag: o.relevance === 'neutral' ? undefined : { text: o.relevance === 'boost' ? t.relevanceBoost : t.relevanceWarn, up: o.relevance === 'warn' },
  };
}

/** Festivals and paydays of the next 30 days with the days left. */
function SoonList({ state }: { state: GameState }) {
  const t = content.events;
  const y = yearIndexOf(state.day);
  const rows = [...getYearlyCalendarSchedule(state, y - 1), ...getYearlyCalendarSchedule(state, y), ...getYearlyCalendarSchedule(state, y + 1)]
    .filter((o) => o.endDay >= state.day && o.startDay <= state.day + 30)
    .sort((a, b) => a.startDay - b.startDay)
    .map((o) => festivalRow(o, o.startDay <= state.day ? (o.startDay === state.day ? t.today : t.daysLeft(o.endDay - state.day + 1)) : t.inDays(o.startDay - state.day)));
  return <div className="cal-body cal-list">{rows.length === 0 ? <p className="cal-empty">{t.noFestivalsSoon}</p> : rows.map((r) => <NewsRow key={r.key} row={r} />)}</div>;
}

/** All 12 months of the year of today, each with its festivals; the current month is marked and scrolled into view. */
function YearList({ state }: { state: GameState }) {
  const t = content.events;
  const today = calendarDate(state.day);
  const year = yearIndexOf(state.day);
  const schedule = getYearlyCalendarSchedule(state, year);
  const nowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    nowRef.current?.scrollIntoView?.({ block: 'start' });
  }, []);
  return (
    <div className="cal-body">
      {Array.from({ length: 12 }, (_, m) => {
        const items = schedule.filter((o) => calendarDate(o.startDay).month === m);
        return (
          <div key={m} ref={m === today.month ? nowRef : undefined} className={`info-card fin-card cal-month${m === today.month ? ' cal-month--now' : ''}`}>
            <div className="fin-title">{t.monthName(m)}</div>
            <div className="cal-list">
              {items.length === 0 ? (
                <p className="cal-empty">{t.noFestivalsMonth}</p>
              ) : (
                items.map((o) => {
                  const a = calendarDate(o.startDay);
                  const b = calendarDate(o.endDay);
                  const range = o.endDay === o.startDay ? `${a.dayOfMonth} ${t.monthShort(a.month)}` : `${a.dayOfMonth} ${t.monthShort(a.month)} ถึง ${b.dayOfMonth} ${t.monthShort(b.month)}`;
                  return <NewsRow key={o.def.id + o.startDay} row={festivalRow(o, range)} />;
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Event calendar, opened from the date cell (Aum 2026-12-02): a month grid where each day shows the icons of the
 * events that have started (red ring bad, green good; nothing still to come), today framed in blue, and under it the
 * list of the chosen day: its events and, from today on, the announced ones in purple.
 */
export function EventCalendarCard({ state, onClose }: { state: GameState; onClose: () => void }) {
  const t = content.events;
  const today = calendarDate(state.day);
  const startYear = yearIndexOf(state.day);
  const [view, setView] = useState({ y: startYear, m: today.month + 1 });
  const [selected, setSelected] = useState(state.day);
  const [tab, setTab] = useState<'month' | 'soon' | 'year'>('month');
  const first = dayOfDate(view.y, view.m, 1);
  const days = MONTH_DAYS[view.m - 1];
  const cells: (number | null)[] = [];
  for (let i = 0; i < weekdayOf(first); i++) cells.push(null);
  for (let d = 0; d < days; d++) cells.push(first + d);
  while (cells.length % 7) cells.push(null);
  const move = (step: number) => {
    let m = view.m + step;
    let y = view.y;
    if (m < 1) [m, y] = [12, y - 1];
    if (m > 12) [m, y] = [1, y + 1];
    setView({ y, m });
  };
  const canBack = dayOfDate(view.y, view.m, 1) > 1;
  const rows = calendarItems(state, selected)
    .map((i) => rowOf(state, i))
    .filter((r): r is Row => r != null)
    .sort((a, b) => a.order - b.order);
  const sel = calendarDate(selected);
  return (
    <div className="modal-backdrop ev-backdrop" role="dialog" aria-modal>
      <div className="ev-card cal-card">
        <div className="ev-card__head cal-head">
          <GameImage className="ev-card__head-icon" path={iconPath('festival_holiday')} imageCode="festival_holiday" />
          <b>{t.calendarTitle}</b>
          <div className="cal-nav">
            <button type="button" aria-label="‹" disabled={!canBack} onClick={() => move(-1)}>‹</button>
            <span>{t.monthYear(view.m - 1, 69 + view.y)}</span>
            <button type="button" aria-label="›" onClick={() => move(1)}>›</button>
          </div>
        </div>
        <div className="segmented fin-tabs cal-tabs">
          {(['month', 'soon', 'year'] as const).map((k) => (
            <button key={k} type="button" role="tab" className={`segmented__btn${tab === k ? ' segmented__btn--on' : ''}`} onClick={() => setTab(k)}>
              {t.calendarTabs[k]}
            </button>
          ))}
        </div>
        {tab === 'soon' ? <SoonList state={state} /> : null}
        {tab === 'year' ? <YearList state={state} /> : null}
        <div className="cal-body" hidden={tab !== 'month'}>
          <div className="cal-grid">
            {t.weekdays.map((w) => (
              <div key={w} className="cal-w">{w}</div>
            ))}
            {cells.map((d, i) => {
              if (d == null || d < 1) return <div key={`e${i}`} className="cal-d cal-d--empty" />;
              const list = calendarDayEvents(state, d);
              const cls = ['cal-d'];
              if (d < state.day) cls.push('cal-d--past');
              if (d === state.day) cls.push('cal-d--today');
              if (d === selected) cls.push('cal-d--sel');
              return (
                <button key={d} type="button" className={cls.join(' ')} onClick={() => setSelected(d)}>
                  <span className="cal-n">{calendarDate(d).dayOfMonth}</span>
                  <span className="cal-icons">
                    {list.slice(0, 3).map((e) => (
                      <GameImage key={e.id} className={`cal-i cal-i--${toneOf(state, e.id, e.params)}`} path={iconPath(e.def.icon)} imageCode={e.def.icon} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="cal-legend">
            <span><i className="cal-dot-bad" />{t.legendBad}</span>
            <span><i className="cal-dot-good" />{t.legendGood}</span>
            <span><i className="cal-dot-soon" />{t.legendSoon}</span>
          </div>
          <div className="cal-day-title">
            {t.dayTitle(sel)}
            {selected === state.day ? ` ${t.todayMark}` : ''}
          </div>
          <div className="cal-list">
            {rows.length === 0 ? <p className="cal-empty">{t.noEvents}</p> : rows.map((r) => <NewsRow key={r.key} row={r} />)}
          </div>
        </div>
        <div className="ev-card__foot">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Wholesale banner: today's price or supply events. */
export function EventMarketBanner({ state }: { state: GameState }) {
  const t = content.events;
  const rows = marketEvents(state).filter((e) => 'effects' in e.def && (e.def.effects.priceChangePct || e.def.effects.unavailableCategory || e.def.effects.categoryPricePct || e.def.effects.randomCategoryPricePct || e.def.effects.packagingPricePct));
  if (rows.length === 0) return null;
  return (
    <>
      {rows.map((e) => {
        const tone = toneOf(state, e.id, e.params);
        return (
          <div key={e.id} className={`ev-banner ev-banner--${tone}`}>
            <GameImage className="ev-banner__icon" path={iconPath(e.def.icon)} imageCode={e.def.icon} />
            <div className="ev-banner__text">
              <b>{e.def.nameTh}</b>
              <small>
                {fill(e.def.effectTh, state, e.params)} {t.daysLeft(e.endDay - state.day + 1)}
              </small>
            </div>
          </div>
        );
      })}
    </>
  );
}

/** Today's weather story, shown when the weather cell of the status row is tapped. */
export function WeatherStoryCard({ state, onClose }: { state: GameState; onClose: () => void }) {
  const t = content.events;
  const weather = todayWeather(state);
  const story = WEATHER_STORIES[weather]?.[weatherStoryIndex(state.gameSeed, state.day)] ?? '';
  return (
    <div className="modal-backdrop ev-backdrop" role="dialog" aria-modal onClick={onClose}>
      <div className="ev-card ev-card--small" onClick={(e) => e.stopPropagation()}>
        <div className="ev-card__head ev-card__head--sky">
          <HeaderIcon name={`weather_${weather}` as HeaderIconName} emoji={content.day.weatherIcon[weather]} className="ev-card__head-icon" />
          <b>{t.weatherTitle}</b>
          <span>{content.day.weather[weather]}</span>
        </div>
        <p className="ev-weather__story">{story}</p>
        <div className="ev-card__foot">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}
