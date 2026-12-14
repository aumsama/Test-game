import { useState } from 'react';
import { countryOf, eventDefById } from '../../config';
import { content } from '../../content';
import { calendarDate, findProvince, problemBranches, subBrandsOf } from '../../engine';
import type { GameState, WeekReport } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { iconPath } from '../components/EventNews';

interface WeekSummaryScreenProps {
  state: GameState;
  onGoOn: () => void;
  onFinance: () => void;
  /** Bring a branch forward and open its shop screen (the wage request or a branch that cannot open). */
  onBranch: (branchId: string) => void;
  onReport: () => void;
  onHeadOffice: () => void;
  onBoardMeeting: () => void;
  onIncident: () => void;
  onStockMarket: () => void;
  onGameOver: () => void;
}

const SHOWN_PROBLEMS = 3;
const SHOWN_STOP_ROWS = 5;

/** สรุป 7 วัน (AUM2-CHG-151, company design v1 5.4): totals, daily profit, best branches, events, EXP, and why it stopped. */
export function WeekSummaryScreen({ state, onGoOn, onFinance, onBranch, onReport, onHeadOffice, onBoardMeeting, onIncident, onStockMarket, onGameOver }: WeekSummaryScreenProps) {
  const tc = content.company;
  const w = state.lastWeek as WeekReport;
  const date = (day: number) => content.day.date(calendarDate(day));
  const first = w.days[0];
  const last = w.days[w.days.length - 1];
  const revenue = w.days.reduce((s, d) => s + d.revenueThb, 0);
  const profit = w.days.reduce((s, d) => s + d.profitThb, 0);
  const problems = problemBranches(state);
  const stop = w.stop;
  const newsLines = weekNewsLines(state, w);

  return (
    <main className="screen screen--fixed screen--head screen--compact day-summary">
      <GameHeader title={tc.weekHeading(w.days.length)} cashThb={state.cashThb} state={state} />
        <div className="scroll-frame fin-frame wk-frame">
          {stop ? (
            <section className="info-card fin-card wk-stop">
              <h2 className="info-card__title fin-title">
                {tc.weekStopped(w.days.length)}
              </h2>
              <p className="text-label fin-p wk-stop__why">{tc.weekStop[stop.reason]}</p>
              {stop.reason === 'branches' && stop.branches ? (
                <div className="pol-list">
                  {stop.branches.slice(0, SHOWN_STOP_ROWS).map((b) => (
                    <button key={b.branchId} type="button" className="rep-row wk-row--tap" onClick={() => onBranch(b.branchId)}>
                      <span className="rep-row__main">
                        <span className="rep-row__name">{b.shopName}</span>
                        <span className="rep-row__tags">
                          <span className="st-tag st-tag--bad">{content.branches.status[b.refusal] ?? b.refusal}</span>
                        </span>
                      </span>
                      <span className="wk-row__go">›</span>
                    </button>
                  ))}
                  {(stop.branchCount ?? 0) > SHOWN_STOP_ROWS ? (
                    <p className="text-label fin-p">{tc.weekBlockedMore((stop.branchCount ?? 0) - SHOWN_STOP_ROWS)}</p>
                  ) : null}
                </div>
              ) : null}
              <StopButton week={w} state={state} onFinance={onFinance} onBranch={onBranch} onHeadOffice={onHeadOffice} onBoardMeeting={onBoardMeeting} onIncident={onIncident} onStockMarket={onStockMarket} onGameOver={onGameOver} />
            </section>
          ) : null}

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.weekTotal} {first && last ? <span className="fin-meta">{tc.weekRange(date(first.day), date(last.day))}</span> : null}
            </h2>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{tc.reportSales}</span>
                <b>{tc.baht(revenue)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.reportCosts}</span>
                <b>{tc.baht(revenue - profit)}</b>
              </li>
              <li className={`sum-row sum-row--strong ${profit < 0 ? 'sum-row--bad' : 'sum-row--good'}`}>
                <span>{tc.reportProfit}</span>
                <b>{tc.signedBaht(profit)}</b>
              </li>
            </ul>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.weekChart} <span className="fin-meta">{tc.weekDays(w.days.length)}</span>
            </h2>
            <ProfitBars days={w.days} />
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{tc.weekTop}</h2>
            <ul className="sum-list">
              {w.topBranches.map((b, i) => (
                <li key={b.branchId} className="sum-row">
                  <span>
                    {i + 1}. {b.shopName}
                  </span>
                  <b className={b.profitThb < 0 ? 'wk-bad' : 'wk-good'}>{tc.signedBaht(b.profitThb)}</b>
                </li>
              ))}
            </ul>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.reportProblems} <span className="fin-meta">{tc.reportProblemCount(problems.length, (state.otherBranches?.length ?? 0) + 1)}</span>
            </h2>
            {problems.length === 0 ? <p className="text-label fin-p fin-hl">{tc.reportNoProblems}</p> : null}
            <div className="pol-list">
              {problems.slice(0, SHOWN_PROBLEMS).map((p) => (
                <div key={p.branchId} className="rep-row">
                  <span className="rep-row__main">
                    <span className="rep-row__name">{p.shopName}</span>
                    <span className="rep-row__tags">
                      {p.problems.map((x) => (
                        <span key={x} className="st-tag st-tag--bad">
                          {tc.problem[x]}
                        </span>
                      ))}
                    </span>
                  </span>
                  {p.profitThb != null ? (
                    <b className={`rep-row__profit ${p.profitThb < 0 ? 'rep-row__profit--bad' : ''}`}>{tc.signedBaht(p.profitThb)}</b>
                  ) : null}
                </div>
              ))}
            </div>
            {problems.length > 0 ? (
              <button type="button" className="btn btn-primary fin-btn" onClick={onReport}>
                {tc.weekReport}
              </button>
            ) : null}
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{tc.weekEvents}</h2>
            {w.events.length === 0 ? <p className="text-label fin-p">{tc.weekNoEvents}</p> : null}
            <ul className="wk-events">
              {w.events.map((e) => {
                const def = eventDefById(e.id);
                const where = e.branchId ? (state.branch.branchId === e.branchId ? state.branch.shopName : state.otherBranches?.find((b) => b.branchId === e.branchId)?.shopName) : e.provinceId ? provinceName(e.provinceId) : null;
                return (
                  <li key={`${e.id}-${e.startDay}-${e.provinceId ?? ''}-${e.branchId ?? ''}`} className="wk-event">
                    {def ? <GameImage className="wk-event__icon" path={iconPath(def.icon)} imageCode={def.icon} /> : null}
                    <span className="wk-event__main">
                      <span className="wk-event__name">{def?.nameTh ?? e.id}</span>
                      <span className="wk-event__meta">
                        {date(e.startDay)}
                        {where ? ` · ${where}` : ''}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
            {w.eventCount > w.events.length ? <p className="text-label fin-p">{tc.weekEventsMore(w.eventCount - w.events.length)}</p> : null}
          </section>

          {newsLines.length > 0 ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{tc.weekNews}</h2>
              <ul className="wk-events">
                {newsLines.map((l, i) => (
                  <li key={i} className="wk-event">
                    <span className="wk-event__main">
                      <span className={`wk-event__name ${l.good ? 'fin-good' : 'fin-warn'}`}>{l.text}</span>
                      <span className="wk-event__meta">{date(l.day)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{tc.weekExp}</h2>
            <ul className="sum-list">
              <li className="sum-row sum-row--strong sum-row--good">
                <span>{tc.weekExp}</span>
                <b>+{w.expTotal.toLocaleString('th-TH')}</b>
              </li>
              <li className="sum-row">
                <span>{tc.weekLevel}</span>
                <b>{w.levelAfter > w.levelBefore ? tc.weekLevelUp(w.levelBefore, w.levelAfter) : tc.weekLevelSame(w.levelAfter)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.weekPoints}</span>
                <b>{tc.weekPointsValue(state.progress?.points ?? 0)}</b>
              </li>
            </ul>
          </section>
        </div>
      <footer className="form-foot">
        <button type="button" className="btn btn-primary" onClick={stop?.reason === 'game_over' ? onGameOver : onGoOn}>
          {tc.weekGoOn}
        </button>
      </footer>
    </main>
  );
}

function provinceName(id: string): string {
  try {
    return findProvince(id).name;
  } catch {
    return id;
  }
}

function StopButton({
  week,
  state,
  onFinance,
  onBranch,
  onHeadOffice,
  onBoardMeeting,
  onIncident,
  onStockMarket,
  onGameOver,
}: {
  week: WeekReport;
  state: GameState;
  onFinance: () => void;
  onBranch: (id: string) => void;
  onHeadOffice: () => void;
  onBoardMeeting: () => void;
  onIncident: () => void;
  onStockMarket: () => void;
  onGameOver: () => void;
}) {
  const tc = content.company;
  const stop = week.stop!;
  if (stop.reason === 'money') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={onFinance}>{tc.weekGoFinance}</button>;
  if (stop.reason === 'wage_request') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={() => onBranch(stop.branchId!)}>{tc.weekGoWage}</button>;
  if (stop.reason === 'board_meeting') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={onBoardMeeting}>{tc.weekGoBoardMeeting}</button>;
  if (stop.reason === 'incident') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={onIncident}>{content.incidents.weekGo}</button>;
  if (stop.reason === 'ipo_listed') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={onStockMarket}>{tc.weekGoStockMarket}</button>;
  if (stop.reason === 'investor_offer') return <button type="button" className="btn mg-btn mg-btn--go wk-stop__btn" onClick={onHeadOffice}>{tc.weekGoHeadOffice}</button>;
  if (stop.reason === 'takeover_warning') return <button type="button" className="btn mg-btn mg-btn--stop wk-stop__btn" onClick={onHeadOffice}>{tc.weekGoHeadOffice}</button>;
  // A branch row opens that branch; the bottom button goes to the branch list.
  if (stop.reason === 'branches') return null;
  const goLabel = state.gameOver?.reason === 'takeover' ? tc.takeoverHeading : tc.bankruptHeading;
  return <button type="button" className="btn mg-btn mg-btn--stop wk-stop__btn" onClick={onGameOver}>{goLabel}</button>;
}

/** Daily profit as bars from one zero line: profit up in green, loss down in red; tap a bar to read its day. */
function ProfitBars({ days }: { days: WeekReport['days'] }) {
  const tc = content.company;
  const [picked, setPicked] = useState(days.length - 1);
  const maxUp = Math.max(0, ...days.map((d) => d.profitThb));
  const maxDown = Math.max(0, ...days.map((d) => -d.profitThb));
  const span = maxUp + maxDown || 1;
  const upPct = (maxUp / span) * 100;
  const sel = days[Math.min(picked, days.length - 1)];
  return (
    <div className="wk-chart">
      {sel ? (
        <p className="wk-chart__read">
          <span>{content.day.date(calendarDate(sel.day))}</span>
          <b className={sel.profitThb < 0 ? 'wk-bad' : 'wk-good'}>{tc.signedBaht(sel.profitThb)}</b>
        </p>
      ) : null}
      <div className="wk-chart__plot" role="img" aria-label={tc.weekChart}>
        <span className="wk-chart__zero" style={{ top: `${upPct}%` }} />
        {days.map((d, i) => {
          const h = (Math.abs(d.profitThb) / span) * 100;
          const style = d.profitThb >= 0 ? { bottom: `${100 - upPct}%`, height: `${h}%` } : { top: `${upPct}%`, height: `${h}%` };
          return (
            <button key={d.day} type="button" className={`wk-chart__col ${i === picked ? 'wk-chart__col--on' : ''}`} onClick={() => setPicked(i)} aria-label={content.day.date(calendarDate(d.day))}>
              <span className={`wk-chart__bar ${d.profitThb < 0 ? 'wk-chart__bar--down' : 'wk-chart__bar--up'}`} style={style} />
            </button>
          );
        })}
      </div>
      <div className="wk-chart__axis">
        {days.map((d) => (
          <span key={d.day}>{calendarDate(d.day).dayOfMonth}</span>
        ))}
      </div>
    </div>
  );
}

/** The important company news of the run, one line each, oldest first. */
function weekNewsLines(state: GameState, w: WeekReport): { day: number; text: string; good: boolean }[] {
  const out: { day: number; text: string; good: boolean }[] = [];
  const brandName = (key: string) => subBrandsOf(state).find((b) => b.brandKey === key)?.nameTh ?? key;
  const cc = content.certifications;
  const ch = content.holding;
  const ci = content.international;
  const cn = content.incidents;
  for (const n of w.news ?? []) {
    for (const x of n.certNotices ?? []) {
      const name = cc.certName[x.certId] + (x.brandKey ? ` ${cc.brandSuffix(brandName(x.brandKey))}` : '');
      const reasons = (x.criteria ?? []).map((k) => cc.criterionText[k]).join(' และ');
      out.push({ day: n.day, text: cc.noticeLine(name, x.kind, reasons), good: x.kind === 'passed' || x.kind === 'restored' });
    }
    const h = n.holding;
    if (h?.event === 'ready') out.push({ day: n.day, text: ch.dayReady, good: true });
    if (h?.event === 'established') out.push({ day: n.day, text: ch.dayEstablished(h.yesCount ?? 0, h.memberCount ?? 0), good: true });
    if (h?.event === 'rejected') {
      out.push({
        day: n.day,
        text: h.rejectedReason === 'board' ? ch.dayRejectedBoard(h.yesCount ?? 0, h.memberCount ?? 0, h.refundThb ?? 0) : ch.dayRejectedConditions(h.refundThb ?? 0),
        good: false,
      });
    }
    const ops = state.company?.international?.operations ?? [];
    const label = (opId: string, fn: (brand: string, country: string) => string) => {
      const op = ops.find((o) => o.opId === opId);
      return op ? fn(brandName(op.brandKey), countryOf(op.countryId).nameTh) : null;
    };
    const intl = n.international;
    for (const id of intl?.opened ?? []) {
      const text = label(id, ci.dayOpened);
      if (text) out.push({ day: n.day, text, good: true });
    }
    for (const id of intl?.localized ?? []) {
      const text = label(id, ci.dayLocalized);
      if (text) out.push({ day: n.day, text, good: true });
    }
    for (const id of intl?.pausedByCert ?? []) {
      const text = label(id, ci.dayPaused);
      if (text) out.push({ day: n.day, text, good: false });
    }
    const inc = n.incident;
    if (inc?.appearedId) out.push({ day: n.day, text: cn.dayAppeared(cn.titleOf(inc.appearedId)), good: false });
    if (inc?.autoResolved) {
      const r = inc.autoResolved;
      out.push({ day: n.day, text: cn.dayAuto(cn.titleOf(r.incidentId), cn.outcomeName[r.outcome]), good: r.outcome === 'great' || r.outcome === 'plan' });
    }
    if (inc?.chainDueId) out.push({ day: n.day, text: cn.dayChain, good: false });
    if (n.franchiseNewBranches) out.push({ day: n.day, text: content.franchise.daySummaryNew(n.franchiseNewBranches), good: true });
  }
  return out;
}
