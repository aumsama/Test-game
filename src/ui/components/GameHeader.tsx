import { useMemo, useState, type ReactNode } from 'react';
import { content } from '../../content';
import { calendarDate, currentHour, netWorthThb, todayWeather } from '../../engine';
import type { GameState } from '../../state';
import { HeaderIcon, type HeaderIconName } from './HeaderIcon';
import { NetWorthCard } from './NetWorthCard';
import { EventCalendarCard, WeatherStoryCard, eventCount } from './EventNews';

interface GameHeaderProps {
  title: string;
  cashThb: number;
  onBack?: () => void;
  backLabel?: string;
  /** When given, the status row (date, time, weather, debt) shows under the title row. */
  state?: GameState;
  /** Small shop logo in front of the title (AUM2-CHG-162: shop screens). */
  logo?: ReactNode;
}

/**
 * The single app Header (file 04 App shell, AUM2-CHG-096): one full-width bar like the Bottom Navigation.
 * Top row: back + screen title bar and the cash pill. Status row: one cream card of four cells, an icon label tag over
 * a value box (AUM2-CHG-097, AUM2-CHG-113, AUM2-CHG-195).
 */
export function GameHeader({ title, cashThb, onBack, backLabel, state, logo }: GameHeaderProps) {
  const t = content.equipment;
  return (
    <header className="game-header">
      <div className="game-header__row">
        {onBack ? (
          <button type="button" className="game-header__back" onClick={onBack}>
            {backLabel ?? t.back}
          </button>
        ) : null}
        <span className="game-header__title">
          {logo}
          <span className="game-header__title-text">{title}</span>
        </span>
        <span className="game-header__cash">
          <HeaderIcon name="wallet" emoji="💰" className="game-header__wallet" />
          <span className="game-header__cash-line" aria-hidden="true" />
          <span className="text-number">{t.baht(cashThb)}</span>
        </span>
      </div>
      {state ? <StatusRow state={state} /> : null}
    </header>
  );
}

function StatusRow({ state }: { state: GameState }) {
  const t = content.day;
  const weather = todayWeather(state);
  const [storyOpen, setStoryOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [worthOpen, setWorthOpen] = useState(false);
  const worth = useMemo(() => netWorthThb(state), [state]);
  const events = eventCount(state);
  return (
    <div className="status-row">
      {/* Tapping the date opens the event calendar; the red number counts events in effect and announced (AUM2-CHG-131). */}
      <button type="button" className="status-cell status-cell--tap status-cell--date" onClick={() => setCalendarOpen(true)}>
        <Label name="date" icon={t.statusIcons.date} text={t.dateLabel} />
        <span className="status-cell__value">{t.date(calendarDate(state.day))}</span>
        {events > 0 ? <span className="cal-count">{events}</span> : null}
      </button>
      <div className="status-cell">
        <Label name="time" icon={t.statusIcons.time} text={t.timeLabel} />
        <span className="status-cell__value status-cell__value--num">{t.hour(currentHour(state))}</span>
      </div>
      {/* Tapping the weather tells today's weather story (AUM2-CHG-131). */}
      <button type="button" className={`status-cell status-cell--tap status-cell--${weather}`} onClick={() => setStoryOpen(true)}>
        <Label name={`weather_${weather}` as HeaderIconName} icon={t.weatherIcon[weather]} text={t.weatherLabel} />
        <span className="status-cell__value">{t.weather[weather]}</span>
      </button>
      {/* Tapping the net worth opens what the player has and owes (AUM2-CHG-218). */}
      <button type="button" className="status-cell status-cell--tap" onClick={() => setWorthOpen(true)}>
        <Label name="assets" icon="🏪" text={t.netWorth} />
        <span className={`status-cell__value status-cell__value--num${worth < 0 ? ' status-cell__value--debt' : ''}`}>{t.netWorthValue(worth)}</span>
      </button>
      {worthOpen ? <NetWorthCard state={state} onClose={() => setWorthOpen(false)} /> : null}
      {calendarOpen ? <EventCalendarCard state={state} onClose={() => setCalendarOpen(false)} /> : null}
      {storyOpen ? <WeatherStoryCard state={state} onClose={() => setStoryOpen(false)} /> : null}
    </div>
  );
}

function Label({ name, icon, text }: { name: HeaderIconName; icon: string; text: string }) {
  return (
    <span className="status-cell__label">
      <HeaderIcon name={name} emoji={icon} className="status-cell__icon" />
      {text}
    </span>
  );
}
