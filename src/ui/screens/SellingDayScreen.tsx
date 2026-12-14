import { useEffect, useState } from 'react';
import { content } from '../../content';
import { phoneOrder } from '../../content/phoneOrder';
import {
  activeEvents,
  allBranches,
  branchCount,
  branchToday,
  calendarDate,
  currentHour,
  dayRunning,
  playerBranchIdOf,
  runHour,
  todayWeather,
} from '../../engine';
import type { GameState } from '../../state';
import { DAY_END_HOUR } from '../../config';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { PhoneOrderSheet } from '../components/PhoneOrderSheet';

/** One game hour passes every this many milliseconds while the screen is open. */
const MS_PER_GAME_HOUR = 500;

interface SellingDayScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  /** ไปสรุปวัน: run the rest of the day, close at 24:00 and show the Daily Summary. */
  onFinishDay: () => void;
}

/** ขายของวันนี้ (AUM2-CHG-087): the clock runs hour by hour while the shop is open. */
export function SellingDayScreen({ state, onStateChange, onFinishDay }: SellingDayScreenProps) {
  const t = content.day;
  const unit = content.business.unit[state.branch.businessTypeId] ?? 'ชุด';
  // With the player at no branch (AUM2-CHG-137/138) the page shows every branch instead of one shop, and the clock
  // follows any branch that opened.
  const noBranch = playerBranchIdOf(state) === null;
  const today =
    state.today ??
    (noBranch
      ? (allBranches(state)
          .map((b) => branchToday(state, b.branchId))
          .find((x) => x != null) ?? null)
      : null);
  // The clock runs while any branch is still selling (AUM2-CHG-135).
  const running = dayRunning(state);
  const shopOpen = !!today && !today.shopClosed;
  const [listOpen, setListOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const canEditPhone = !state.company && !!state.branch.scheduledPhoneOrder;

  useEffect(() => {
    if (!running || phoneOpen) return;
    const id = window.setTimeout(() => onStateChange(runHour(state).state), MS_PER_GAME_HOUR);
    return () => window.clearTimeout(id);
  }, [running, phoneOpen, state, onStateChange]);

  if (!today) return null;
  const hour = currentHour(state);
  const weather = todayWeather(state);
  const events = activeEvents(state);
  const hours = today.hours;
  const revenue = hours.reduce((s, h) => s + h.revenueThb, 0);
  const sold = hours.reduce((s, h) => s + h.unitsSold, 0);
  const customers = hours.reduce((s, h) => s + h.customers, 0);
  const missed = hours.reduce((s, h) => s + h.unfulfilledUnits, 0);
  const shownHour = today.shopClosed ? Math.max(hour, today.closeHour) : hour;
  const progress = Math.min(1, Math.max(0, (shownHour - today.openHour) / (DAY_END_HOUR - today.openHour)));

  return (
    <div className="shell">
      <GameHeader title={t.sellingHeading} cashThb={state.cashThb} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <section className="info-card day-clock">
          <div className="day-clock__top">
            <span className="day-clock__date">{t.date(calendarDate(state.day))}</span>
            <span className="day-clock__right">
              {/* Today's events beside the weather (AUM2-CHG-131). */}
              {events.map((e) => (
                <GameImage
                  key={e.id}
                  className="ev-mini"
                  path={`ui/icons/icon_${e.def.icon}.webp`}
                  imageCode={e.def.icon}
                  alt={e.def.nameTh}
                />
              ))}
              <span className={`weather-pill weather-pill--${weather}`}>
                {t.weatherIcon[weather]} {t.weather[weather]}
              </span>
            </span>
          </div>
          <div className="day-clock__time">{t.hour(shownHour)}</div>
          <div className="day-progress" aria-hidden>
            <i style={{ width: `${progress * 100}%` }} />
          </div>
          <div className="day-progress__labels">
            <span>{t.hour(today.openHour)}</span>
            <span>{t.hour(DAY_END_HOUR)}</span>
          </div>
        </section>

        {noBranch ? <AllBranchesPanel state={state} /> : null}
        {!noBranch && branchCount(state) > 1 ? <AllBranchesBar state={state} onOpen={() => setListOpen(true)} /> : null}

        {noBranch ? null : (
          <section className="info-card day-shop">
            <h2 className="info-card__title">
              {state.branch.shopName}
              <span className={`open-pill ${shopOpen ? '' : 'open-pill--closed'}`}>
                {shopOpen ? t.openNow : t.closedNow}
              </span>
            </h2>
            <p className="day-shop__hours">
              {`${t.hoursLabel} ${t.hour(today.openHour)}–${t.hour(today.closeHour)}`}
            </p>
            <div className="day-stats">
              <div>
                <small>{t.statRevenue}</small>
                <b>{t.baht(revenue)}</b>
              </div>
              <div>
                <small>{t.statSold}</small>
                <b>{t.units(sold, unit)}</b>
              </div>
              <div>
                <small>{t.statCustomers}</small>
                <b>{t.people(customers)}</b>
              </div>
              <div>
                <small>{t.statMissed}</small>
                <b>{t.units(missed, unit)}</b>
              </div>
            </div>
          </section>
        )}

        {noBranch ? null : (
          <section className="info-card day-log">
            <h2 className="info-card__title">{t.hourlyHeading}</h2>
            {hours.length === 0 ? (
              <p className="info-card__empty">{t.logEmpty}</p>
            ) : (
              <ul className="day-log__list">
                {[...hours].reverse().map((h) => (
                  <li key={h.hour} className={`day-log__row ${h.blockedBy ? 'day-log__row--blocked' : ''}`}>
                    <span className="day-log__h">{t.hour(h.hour)}</span>
                    {h.blockedBy ? (
                      <span className="day-log__blocked">{content.events.blockedHour[h.blockedBy] ?? ''}</span>
                    ) : (
                      <>
                        <span>{t.logCustomers(h.customers)}</span>
                        <span>{t.logSold(h.unitsSold, unit)}</span>
                        <b>{t.baht(h.revenueThb)}</b>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <footer className="form-foot">
          {canEditPhone && <button type="button" className="btn btn-secondary" onClick={() => setPhoneOpen(true)}>{phoneOrder.editRepeat}</button>}
          <button type="button" className="btn btn-primary" onClick={onFinishDay}>
            {t.goSummary}
          </button>
        </footer>
      </main>
      {listOpen ? <AllBranchesList state={state} onClose={() => setListOpen(false)} /> : null}
      {phoneOpen && <PhoneOrderSheet state={state} onChange={onStateChange} onClose={() => setPhoneOpen(false)} />}
    </div>
  );
}

interface BranchNow {
  branchId: string;
  name: string;
  revenue: number;
  status: string;
  open: boolean;
}

/** Every branch's sales so far today and whether it is selling now (AUM2-CHG-135). */
function branchesNow(state: GameState): BranchNow[] {
  const t = content.day;
  const b = content.branches;
  return allBranches(state).map((br) => {
    const today = branchToday(state, br.branchId);
    const revenue = (today?.hours ?? []).reduce((s, h) => s + h.revenueThb, 0);
    const open = !!today && !today.shopClosed;
    const status = !today
      ? b.closedToday
      : today.shopClosed
        ? t.closedNow
        : currentHour(state) < today.openHour
          ? b.waitingOpen(t.hour(today.openHour))
          : t.openNow;
    return {
      branchId: br.branchId,
      name: br.shopName ?? content.equipment.overviewHeading,
      revenue,
      status,
      open,
    };
  });
}

/** The bar above the shop card: sales of all branches so far and how many are open; tap for the list. */
function AllBranchesBar({ state, onOpen }: { state: GameState; onOpen: () => void }) {
  const b = content.branches;
  const rows = branchesNow(state);
  const total = rows.reduce((s, r) => s + r.revenue, 0);
  return (
    <button type="button" className="info-card day-all" onClick={onOpen}>
      <span className="day-all__text">
        <span className="day-all__label">{b.salesAll}</span>
        <span className="day-all__count">{b.allOpen(rows.filter((r) => r.open).length, rows.length)}</span>
      </span>
      <b className="day-all__sum">{content.day.baht(total)}</b>
      <span className="info-card__link">{content.storage.view}</span>
    </button>
  );
}

/**
 * The page body when the player runs no branch (design §8): the sales of all branches and the list of branches, best
 * sales first, in place of the shop scene.
 */
function AllBranchesPanel({ state }: { state: GameState }) {
  const b = content.branches;
  const rows = [...branchesNow(state)].sort((x, y) => y.revenue - x.revenue);
  const total = rows.reduce((s, r) => s + r.revenue, 0);
  return (
    <section className="info-card day-all-panel">
      <div className="day-all day-all--flat">
        <span className="day-all__text">
          <span className="day-all__label">{b.salesAll}</span>
          <span className="day-all__count">{b.allOpen(rows.filter((r) => r.open).length, rows.length)}</span>
        </span>
        <b className="day-all__sum">{content.day.baht(total)}</b>
      </div>
      <p className="day-all-panel__note">{b.noBranchSelling}</p>
      <ul className="sum-list day-all-list__rows day-all-panel__rows">
        {rows.map((r) => (
          <li key={r.branchId} className="sum-row">
            <span className="day-all-list__name">
              {r.name}
              <small className={r.open ? 'day-all-list__open' : 'day-all-list__closed'}>{r.status}</small>
            </span>
            <b>{content.day.baht(r.revenue)}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every branch, best sales first. */
function AllBranchesList({ state, onClose }: { state: GameState; onClose: () => void }) {
  const b = content.branches;
  const rows = [...branchesNow(state)].sort((x, y) => y.revenue - x.revenue);
  return (
    <div className="modal-backdrop up-backdrop" role="dialog" aria-modal onClick={onClose}>
      <div className="modal-card sheet-card day-all-list" onClick={(e) => e.stopPropagation()}>
        <h2 className="sheet-card__title">{b.salesAll}</h2>
        <ul className="sum-list day-all-list__rows">
          {rows.map((r) => (
            <li key={r.branchId} className="sum-row">
              <span className="day-all-list__name">
                {r.name}
                <small className={r.open ? 'day-all-list__open' : 'day-all-list__closed'}>{r.status}</small>
              </span>
              <b>{content.day.baht(r.revenue)}</b>
            </li>
          ))}
        </ul>
        <div className="footer-row">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {content.market.blockedClose}
          </button>
        </div>
      </div>
    </div>
  );
}
