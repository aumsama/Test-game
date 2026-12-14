import type { ReactNode } from 'react';

export interface SharePieSlice {
  key: string;
  label: string;
  pct: number;
  color: string;
}

interface SharePieProps {
  slices: readonly SharePieSlice[];
  /** Big number in the middle of the ring, e.g. the player's share. */
  centerValue: string;
  centerLabel: string;
  ariaLabel: string;
  /** Controls drawn under the ring, in the left column (the share stepper and the money tiles). */
  children?: ReactNode;
  /** Short list that scrolls inside its frame, for places with no controls under the ring. */
  compact?: boolean;
}

/** Ring chart of who holds the shares (AUM2-CHG-233), drawn like the market share ring, with a colour legend beside it. */
export function SharePie({ slices, centerValue, centerLabel, ariaLabel, children, compact }: SharePieProps) {
  let at = 0;
  const stops = slices
    .filter((s) => s.pct > 0)
    .map((s) => {
      const from = at;
      at += s.pct;
      return `${s.color} ${from}% ${at}%`;
    });
  return (
    <div className="spie">
      <div className="spie__side">
        <div className="spie__ring" role="img" aria-label={ariaLabel} style={{ background: `conic-gradient(${stops.join(', ')})` }}>
          <div className="spie__hole">
            <b>{centerValue}</b>
            <span>{centerLabel}</span>
          </div>
        </div>
        {children}
      </div>
      <ul className={`spie__legend ${compact ? 'spie__legend--compact' : ''}`}>
        {slices.map((s) => (
          <li key={s.key} className="spie__row">
            <i style={{ background: s.color }} aria-hidden="true" />
            <span className="spie__name">{s.label}</span>
            <b>{`${s.pct.toLocaleString('th-TH', { maximumFractionDigits: 2 })}%`}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Colours for the player and up to 7 co-founders, easy to tell apart on cream. */
export const SHARE_COLORS = ['#2f6fe0', '#e8537f', '#2f9e55', '#f39c12', '#8e5bd6', '#14a3a3', '#c0392b', '#7a5640'];
