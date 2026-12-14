import { content } from '../../content';
import { calendarDate, careerEvents, careerTotals, totalDebtThb, type CareerEvent } from '../../engine';
import type { GameState } from '../../state';

interface GameOverScreenProps {
  state: GameState;
  onRestart: () => void;
}

/** Game Over Screen (AUM2-CHG-098; file 04 "Game Over Screen", mockup approved by Aum 2026-11-30). */
export function GameOverScreen({ state, onRestart }: GameOverScreenProps) {
  const t = content.gameOver;
  // With a company, the end of the game is the company's bankruptcy (AUM2-CHG-143).
  const co = state.company;
  const tc = content.company;
  const isTakeover = state.gameOver?.reason === 'takeover';
  const names = content.equipment.names;
  const r = state.lastReport;
  const daysPlayed = state.gameOver?.day ?? state.day - 1;
  const totals = careerTotals(state);
  const assets = r ? r.cashEndThb + r.inventoryThb + r.equipmentThb : state.cashThb;
  const debt = totalDebtThb(state);
  let fellBehind = 0;
  const label = (e: CareerEvent): string => {
    const name = e.equipmentId ? names[e.equipmentId] ?? e.equipmentId : '';
    switch (e.kind) {
      case 'credit':
        return t.event.credit(e.amountThb ?? 0);
      case 'emergency':
        return t.event.emergency(e.amountThb ?? 0);
      case 'equipment_sale':
        return t.event.equipment_sale(name);
      case 'seized':
        return t.event.seized(name);
      case 'fell_behind':
        return ++fellBehind > 1 ? t.event.fell_behind_again() : t.event.fell_behind();
      case 'game_over':
        return isTakeover ? tc.takeoverEvent : co ? tc.bankruptEvent : t.event.game_over();
      default:
        return t.event[e.kind]();
    }
  };

  return (
    <main className="screen screen--fixed screen--compact game-over">
      <header className="game-over__head">
        <div className="game-over__title">{t.title}</div>
        <div className="game-over__heading">{isTakeover ? tc.takeoverHeading : co ? tc.bankruptHeading : t.heading}</div>
        <div className="game-over__sub">{t.sub(co ? tc.fullName(co.name) : (state.branch.shopName ?? ''), daysPlayed)}</div>
      </header>
      <div className="scroll-frame fin-frame game-over__frame">
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{t.causeTitle}</h2>
          <p className="text-label fin-p">
            {isTakeover && co
              ? tc.takeoverCause(tc.fullName(co.name), daysPlayed)
              : (co ? tc.bankruptCause : t.cause)(state.gameOver?.overdueDays ?? state.loan?.overdueDays ?? 0)}
          </p>
        </section>
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{t.summaryTitle}</h2>
          <ul className="sum-list">
            <li className="sum-row">
              <span>{t.daysPlayed}</span>
              <b>{t.days(daysPlayed)}</b>
            </li>
            <li className="sum-row">
              <span>{t.finalCash}</span>
              <b>{t.baht(state.cashThb)}</b>
            </li>
            <li className="sum-row sum-row--bad">
              <span>{t.debtLeft}</span>
              <b>{t.baht(debt)}</b>
            </li>
            <li className="sum-row">
              <span>{t.assets}</span>
              <b>{t.baht(assets)}</b>
            </li>
            <li className="sum-row">
              <span>{t.lifetimeSales}</span>
              <b>{t.baht(totals.salesThb)}</b>
            </li>
            <li className={`sum-row ${totals.netProfitThb < 0 ? 'sum-row--bad' : ''}`}>
              <span>{t.lifetimeProfit}</span>
              <b>{t.baht(totals.netProfitThb)}</b>
            </li>
          </ul>
        </section>
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{t.eventsTitle}</h2>
          <ul className="sum-list">
            {careerEvents(state).map((e, i) => (
              <li key={i} className="sum-row">
                <span>{content.day.date(calendarDate(e.day))}</span>
                <b>{label(e)}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <footer className="form-foot">
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          {t.restart}
        </button>
      </footer>
    </main>
  );
}
