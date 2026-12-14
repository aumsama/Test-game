import { useMemo } from 'react';
import { content } from '../../content';
import { netWorthBreakdown } from '../../engine';
import type { GameState } from '../../state';
import { HeaderIcon } from './HeaderIcon';

/**
 * The net worth card (AUM2-CHG-218), opened by tapping the net worth cell of the status row: what the player has, what
 * the player owes, and the total, which turns negative by itself when the debts are larger.
 */
export function NetWorthCard({ state, onClose }: { state: GameState; onClose: () => void }) {
  const t = content.events;
  const d = content.day;
  const lines = t.netWorthLine;
  const worth = useMemo(() => netWorthBreakdown(state), [state]);
  const label = (key: string, share?: number): string => {
    if (key === 'companyShare') return lines.companyShare(Math.round((share ?? 0) * 100));
    return (lines as Record<string, unknown>)[key] as string;
  };
  return (
    <div className="modal-backdrop ev-backdrop" role="dialog" aria-modal onClick={onClose}>
      <div className="ev-card ev-card--small nw-card" onClick={(e) => e.stopPropagation()}>
        <div className="ev-card__head ev-card__head--sky">
          <HeaderIcon name="assets" emoji="🏪" className="ev-card__head-icon" />
          <b>{t.netWorthTitle}</b>
        </div>
        <div className="nw-body">
          <div className="nw-group">{t.netWorthAssets}</div>
          {worth.assets.map((l) => (
            <div key={l.key} className="nw-row">
              <span>{label(l.key, l.share)}</span>
              <b>{d.baht(l.amountThb)}</b>
            </div>
          ))}
          <div className="nw-group nw-group--debt">{t.netWorthDebts}</div>
          {worth.debts.map((l) => (
            <div key={l.key} className="nw-row nw-row--debt">
              <span>{label(l.key)}</span>
              <b>{l.amountThb > 0 ? `-${d.baht(l.amountThb)}` : d.baht(0)}</b>
            </div>
          ))}
          <div className={`nw-total${worth.totalThb < 0 ? ' nw-total--bad' : ''}`}>
            <span>{t.netWorthTotal}</span>
            <b>{d.baht(worth.totalThb)}</b>
          </div>
          <p className="nw-note">{t.netWorthNote}</p>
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
