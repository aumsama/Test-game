import { useState } from 'react';
import { content } from '../../content';
import { checkSkipWeek, weekBlockers } from '../../engine';
import type { GameState } from '../../state';

const SHOWN = 3;

/**
 * เล่นผ่าน 7 วัน (AUM2-CHG-151): shown after registration on the branch list and the company report. When it cannot be
 * pressed it says why, naming the branches that cannot open and what each lacks.
 */
export function WeekButton({ state, onRun, compact = false }: { state: GameState; onRun: () => void; compact?: boolean }) {
  const tc = content.company;
  const [reasonOpen, setReasonOpen] = useState(false);
  const refusal = checkSkipWeek(state);
  if (refusal === 'no_company' || refusal === 'game_over') return null;
  const blocked = refusal === 'branches' ? weekBlockers(state) : [];
  const reason = (
    <>
      {refusal === 'day_started' ? <p className="wk-btn-box__why">{tc.weekNotMorning}</p> : null}
      {refusal === 'board_meeting' ? <p className="wk-btn-box__why">{tc.weekBoardMeeting}</p> : null}
      {refusal === 'incident' ? <p className="wk-btn-box__why">{content.incidents.weekRefusal}</p> : null}
      {refusal === 'wage_request' ? <p className="wk-btn-box__why">{tc.weekWage}</p> : null}
      {refusal === 'branches' ? (
        <div className="wk-btn-box__why">
          <p>{tc.weekBlocked(blocked.length)}</p>
          <ul>
            {blocked.slice(0, SHOWN).map((b) => (
              <li key={b.branchId}>
                {b.shopName}: {content.branches.status[b.refusal] ?? b.refusal}
              </li>
            ))}
          </ul>
          {blocked.length > SHOWN ? <p>{tc.weekBlockedMore(blocked.length - SHOWN)}</p> : null}
        </div>
      ) : null}
    </>
  );
  const showReasonDialog = compact && refusal !== null;
  return (
    <div className="wk-btn-box">
      <button type="button" className={`btn wk-btn ${compact ? 'btn-secondary' : 'mg-btn mg-btn--go'}`}
        disabled={!compact && refusal !== null} aria-haspopup={showReasonDialog ? 'dialog' : undefined}
        onClick={showReasonDialog ? () => setReasonOpen(true) : onRun}>
        {tc.weekButton}
      </button>
      {compact ? (
        showReasonDialog && reasonOpen ? (
          <div className="modal-backdrop bl-backdrop" role="dialog" aria-modal="true" aria-labelledby="week-blockers-title"
            onClick={(event) => { if (event.target === event.currentTarget) setReasonOpen(false); }}
            onKeyDown={(event) => { if (event.key === 'Escape') setReasonOpen(false); }}>
            <div className="modal-card sheet-card sheet-card--compact bl-dialog">
              <h2 className="sheet-card__title" id="week-blockers-title">{tc.weekButton}</h2>
              {reason}
              <button type="button" className="btn btn-primary btn--compact" autoFocus onClick={() => setReasonOpen(false)}>
                {content.branches.closeDialog}
              </button>
            </div>
          </div>
        ) : null
      ) : reason}
    </div>
  );
}

/** The progress card while the 7 days are played. */
export function WeekProgress({ done, total }: { done: number; total: number }) {
  const tc = content.company;
  return (
    <div className="wk-progress" role="status">
      <div className="wk-progress__card">
        <b className="wk-progress__title">{tc.weekPlaying}</b>
        <div className="wk-progress__track">
          <span className="wk-progress__fill" style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <span className="wk-progress__text">{tc.weekPlayingDay(done, total)}</span>
      </div>
    </div>
  );
}
