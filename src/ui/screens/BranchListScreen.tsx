import { useMemo, useState } from 'react';
import { NEW_BRANCH_MIN_CASH_THB, NEW_BRANCH_MIN_DAY, type MarketCategoryId, type WeatherType } from '../../config';
import { content } from '../../content';
import {
  activeEvents,
  allBranches,
  branchView,
  checkNewBranch,
  checkOpenDay,
  checkOpenShop,
  effectiveStarsScore,
  findProvince,
  formatStars,
  placeOf,
  playerBranchIdOf,
  PLAYER_PERSON_ID,
  provinceWeather,
  readyBranchIds,
  waitingStaffOf,
} from '../../engine';
import type { Branch, GameState } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { iconPath, toneOf } from '../components/EventNews';
import { GameImage } from '../components/GameImage';
import { HeaderIcon, type HeaderIconName } from '../components/HeaderIcon';
import { WeekButton } from '../components/WeekButton';
import { GameHeader } from '../components/GameHeader';
import { ShopLogo } from '../components/ShopLogo';

interface BranchListScreenProps {
  state: GameState;
  /** Tap a card: look at that branch on its shop page. */
  onPickBranch: (branchId: string) => void;
  onNewBranch: () => void;
  /** เปิดร้าน: every ready branch opens together. */
  onOpenShop: () => void;
  /** Past closing time: go straight to the Daily Summary. */
  onEndDay: () => void;
  onBack: () => void;
  onMarket: () => void;
  onStorage: () => void;
  onFinance: () => void;
  /** AUM2-CHG-151: play 7 days at once (after registration). */
  onSkipWeek?: () => void;
  /** พนักงานรอจัดสาขา page (AUM2-CHG-136). */
  onWaiting: () => void;
}

type SortId = 'name' | 'profit' | 'sales';

interface Row {
  branch: Branch;
  name: string;
  province: string;
  area: string;
  category: MarketCategoryId | null;
  manager: { text: string; bad: boolean };
  refusal: string | null;
  profit: number | null;
  sales: number | null;
  /** Today's weather of the branch's province and the province and branch events on it (AUM2-CHG-138). */
  weather: WeatherType;
  events: { id: string; icon: string; tone: string }[];
}

/** Cards shown at a time; more come with ดูเพิ่ม, so thousands of branches stay smooth. */
const PAGE = 20;

/** สาขาทั้งหมด (AUM2-CHG-135, design §3): every branch as a card, the new-branch button and the one เปิดร้าน button. */
export function BranchListScreen({
  state,
  onPickBranch,
  onNewBranch,
  onOpenShop,
  onEndDay,
  onBack,
  onMarket,
  onStorage,
  onFinance,
  onWaiting,
  onSkipWeek,
}: BranchListScreenProps) {
  const t = content.branches;
  const loc = content.location;
  const [query, setQuery] = useState('');
  const [province, setProvince] = useState('');
  const [business, setBusiness] = useState('');
  const [onlyBlocked, setOnlyBlocked] = useState(false);
  const [onlyEvents, setOnlyEvents] = useState(false);
  const [sort, setSort] = useState<SortId>('name');
  const [shown, setShown] = useState(PAGE);
  const [dialog, setDialog] = useState<'filters' | 'newBranch' | null>(null);

  const rows = useMemo<Row[]>(() => {
    const report = state.lastReport ?? null;
    const playerId = playerBranchIdOf(state);
    return allBranches(state).map((b) => {
      const view = branchView(state, b.branchId);
      // A report from before the second branch opened belongs to the branches that existed then (they have no
      // opening day, or opened before that day).
      const yesterday = report
        ? report.branches
          ? report.branches.find((r) => r.branchId === b.branchId) ?? null
          : b.openedDay == null || b.openedDay <= report.day
            ? report
            : null
        : null;
      const employee = b.manager && b.manager !== PLAYER_PERSON_ID ? b.employees?.find((e) => e.employeeId === b.manager) : null;
      let provinceName = '';
      try {
        provinceName = findProvince(b.provinceId).name;
      } catch {
        provinceName = '';
      }
      return {
        branch: b,
        name: b.shopName ?? content.equipment.overviewHeading,
        province: provinceName,
        area: b.marketArea ? loc.categoryNames[b.marketArea.marketCategoryId] : '',
        category: b.marketArea?.marketCategoryId ?? null,
        manager:
          b.manager === PLAYER_PERSON_ID && b.branchId === playerId
            ? { text: t.you, bad: false }
            : employee
              ? { text: t.manager(employee.name), bad: false }
              : { text: t.noManager, bad: true },
        refusal: checkOpenShop(view),
        profit: yesterday ? yesterday.operatingProfitThb : null,
        sales: yesterday ? yesterday.revenueThb : null,
        weather: provinceWeather(state, b.provinceId),
        // Country events touch every branch alike, so the card shows only its province's and its own.
        events: activeEvents(state, state.day, placeOf(b))
          .filter((e) => e.kind === 'random' && 'scope' in e.def && e.def.scope !== 'country')
          .map((e) => ({ id: e.id, icon: e.def.icon, tone: toneOf(view, e.id, e.params) })),
      };
    });
  }, [state, t, loc]);

  const provinces = useMemo(() => [...new Set(rows.map((r) => r.province).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'th')), [rows]);
  const businesses = useMemo(() => [...new Set(rows.map((r) => r.branch.businessTypeId))], [rows]);
  const readyCount = rows.filter((r) => r.refusal === null).length;

  const visible = useMemo(() => {
    const q = query.trim();
    const list = rows.filter(
      (r) =>
        (!q || r.name.includes(q)) &&
        (!province || r.province === province) &&
        (!business || r.branch.businessTypeId === business) &&
        (!onlyBlocked || r.refusal !== null) &&
        (!onlyEvents || r.events.length > 0),
    );
    const by = (v: number | null) => (v == null ? Number.NEGATIVE_INFINITY : v);
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'th'));
    else if (sort === 'profit') list.sort((a, b) => by(b.profit) - by(a.profit));
    else list.sort((a, b) => by(b.sales) - by(a.sales));
    return list;
  }, [rows, query, province, business, onlyBlocked, onlyEvents, sort]);

  const newRefusal = checkNewBranch(state);
  const dayRefusal = checkOpenDay(state);
  const openCount = dayRefusal === null ? readyBranchIds(state).length : 0;
  const footNote = dayRefusal === 'past_closing' ? t.pastClosing : openCount === 0 ? t.noneReady : '';
  // Played days: career day 31 is the first day after 30 played days.
  const played = state.day - 1;
  const needDays = NEW_BRANCH_MIN_DAY - 1;
  const waiting = waitingStaffOf(state).length;
  const quitNote = state.lastReport?.waitingQuit?.length ? t.waitingQuit(state.lastReport.waitingQuit) : '';
  const hasFilters = Boolean(province || business || sort !== 'name' || onlyEvents || onlyBlocked);
  const weekAction = state.company && onSkipWeek && !state.gameOver ? onSkipWeek : undefined;

  return (
    <div className="shell">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={t.back} />
      <main className="shell__body shell__body--fixed shell__body--compact corp-ui corp-branches">
        <section className="info-card bl-panel">
          <div className="bl-summary">
            <span>{t.tileCount} <b>{rows.length.toLocaleString('th-TH')}</b></span>
            <span>{t.tileReady} <b className="bl-good">{readyCount.toLocaleString('th-TH')}</b></span>
            <span>{t.tileBlocked} <b className={readyCount < rows.length ? 'bl-loss' : undefined}>{(rows.length - readyCount).toLocaleString('th-TH')}</b></span>
          </div>

          {rows.length > 1 ? (
            <div className="bl-tools">
              <input className="bl-search" type="search" aria-label={t.searchPlaceholder} value={query} placeholder={t.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} />
              <button type="button" className={`bl-filter-button${hasFilters ? ' bl-filter-button--active' : ''}`}
                aria-label={t.filter} title={t.filter} aria-haspopup="dialog" aria-expanded={dialog === 'filters'} onClick={() => setDialog('filters')}>
                <span className="bl-filter-icon" aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <div className="bl-list-tools">
            {waiting > 0 ? (
              <button type="button" className="btn bl-waiting" onClick={onWaiting}>{t.waitingButton(waiting)}</button>
            ) : null}
            <button type="button" className="btn bl-new" aria-haspopup={newRefusal ? 'dialog' : undefined}
              onClick={() => newRefusal ? setDialog('newBranch') : onNewBranch()}>
              {t.addBranch}
            </button>
          </div>

          <div className="bl-list">
            {quitNote ? <p className="bl-quit-note">{quitNote}</p> : null}
            {visible.length === 0 ? <p className="info-card__empty bl-empty">{t.noMatch}</p> : null}
            {visible.slice(0, shown).map((r) => (
              <button key={r.branch.branchId} type="button" className="bl-card" onClick={() => onPickBranch(r.branch.branchId)}>
                <ShopLogo businessTypeId={r.branch.businessTypeId} tier={r.branch.marketArea?.trafficTier} className="bl-card__icon" />
                <span className="bl-card__main">
                  <span className="bl-card__name-row">
                    <span className="bl-card__name">{r.name}</span>
                    <span className="bl-card__stars">{content.marketing.overview.repStarBadge(formatStars(effectiveStarsScore(state, r.branch)))}</span>
                  </span>
                  <span className="bl-card__place">
                    {r.province}
                    {r.area ? ` · ${r.area}` : ''}
                  </span>
                  <span className={`bl-card__manager ${r.manager.bad ? 'mg-bad' : ''}`}>{r.manager.text}</span>
                  <span className="bl-card__today">
                    <HeaderIcon name={`weather_${r.weather}` as HeaderIconName} emoji={content.day.weatherIcon[r.weather]} className="bl-card__weather" />
                    <span className="bl-card__weather-name">{content.day.weather[r.weather]}</span>
                    {r.events.map((e) => (
                      <GameImage key={e.id} className={`bl-card__event cal-i cal-i--${e.tone}`} path={iconPath(e.icon)} imageCode={e.icon} />
                    ))}
                  </span>
                </span>
                <span className="bl-card__side">
                  <span className="bl-card__yesterday">{t.yesterday}</span>
                  {r.profit == null ? (
                    <span className="bl-card__profit">{t.notYet}</span>
                  ) : (
                    <span className={`bl-card__profit ${r.profit >= 0 ? 'bl-good' : 'bl-loss'}`}>{t.profit(r.profit)}</span>
                  )}
                  <span className={`bl-tag ${r.refusal === null ? 'bl-tag--ok' : 'bl-tag--bad'}`}>{r.refusal === null ? t.ready : t.status[r.refusal]}</span>
                </span>
              </button>
            ))}
            {visible.length > shown ? (
              <button type="button" className="btn btn-secondary bl-more" onClick={() => setShown((n) => n + PAGE)}>
                {t.showMore(Math.min(PAGE, visible.length - shown))}
              </button>
            ) : null}
          </div>

          <footer className="bl-footer">
            {footNote ? <p className="ov-note">{footNote}</p> : null}
            <div className={`bl-footer-actions${weekAction ? ' bl-footer-actions--week' : ''}`}>
              {weekAction ? <WeekButton state={state} onRun={weekAction} compact /> : null}
              {dayRefusal === 'past_closing' ? (
                <button type="button" className="btn btn-primary" onClick={onEndDay}>
                  {content.day.goSummary}
                </button>
              ) : (
                <button type="button" className="btn btn-primary" disabled={dayRefusal !== null} onClick={onOpenShop}>
                  {openCount > 1 ? t.openAllCount(openCount) : t.openAll}
                </button>
              )}
            </div>
          </footer>
        </section>
      </main>
      <BottomNav active="shop" onShop={onBack} onMarket={onMarket} onStorage={onStorage} onFinance={onFinance} state={state} />
      {dialog ? (
        <div className="modal-backdrop bl-backdrop" role="dialog" aria-modal="true" aria-labelledby="branch-list-dialog-title"
          onClick={(event) => { if (event.target === event.currentTarget) setDialog(null); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setDialog(null); }}>
          <div className="modal-card sheet-card sheet-card--compact bl-dialog">
            <h2 id="branch-list-dialog-title" className="sheet-card__title">{dialog === 'filters' ? t.filter : t.needHeading}</h2>
            {dialog === 'filters' ? (
              <div className="bl-filter-fields">
                <label>{t.filterProvince}
                  <select className="bl-select" value={province} onChange={(event) => setProvince(event.target.value)}>
                    <option value="">{t.allProvinces}</option>
                    {provinces.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </label>
                <label>{t.filterBusiness}
                  <select className="bl-select" value={business} onChange={(event) => setBusiness(event.target.value)}>
                    <option value="">{t.allBusinesses}</option>
                    {businesses.map((id) => <option key={id} value={id}>{content.business.cards[id]?.title ?? id}</option>)}
                  </select>
                </label>
                <label>{t.sortLabel}
                  <select className="bl-select" value={sort} onChange={(event) => setSort(event.target.value as SortId)}>
                    <option value="name">{t.sortName}</option>
                    <option value="profit">{t.sortProfit}</option>
                    <option value="sales">{t.sortSales}</option>
                  </select>
                </label>
                <label className="bl-check"><input type="checkbox" checked={onlyEvents} onChange={(event) => setOnlyEvents(event.target.checked)} />{t.onlyEvents}</label>
                <label className="bl-check"><input type="checkbox" checked={onlyBlocked} onChange={(event) => setOnlyBlocked(event.target.checked)} />{t.onlyBlocked}</label>
              </div>
            ) : (
              <ul className="bl-requirements">
                {newRefusal === 'day_running' ? <li className="bl-loss">{t.newBranchDayRunning}</li> : null}
                <li className={played >= needDays ? 'bl-good' : 'bl-loss'}>{t.needDays(Math.min(played, needDays), needDays)}</li>
                <li className={state.cashThb >= NEW_BRANCH_MIN_CASH_THB ? 'bl-good' : 'bl-loss'}>{t.needCash(state.cashThb, NEW_BRANCH_MIN_CASH_THB)}</li>
              </ul>
            )}
            <button type="button" className="btn btn-primary btn--compact" autoFocus onClick={() => setDialog(null)}>
              {dialog === 'filters' ? t.filterDone : t.closeDialog}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
