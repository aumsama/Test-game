import { useState } from 'react';
import { investorArchetypeOf } from '../../config';
import { content } from '../../content';
import { resolveBoardMeeting, shareWeightedAvgTrust } from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';

interface BoardMeetingScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onDone: () => void;
  onBack: () => void;
}

/** การประชุมคณะกรรมการบริษัทประจำไตรมาส (AUM2-CHG-184): 3 agendas (results, 2–3 missions, optional board event). */
export function BoardMeetingScreen({ state, onStateChange, onDone, onBack }: BoardMeetingScreenProps) {
  const tc = content.company;
  const co = state.company!;
  const meeting = co.pendingBoardMeeting!;
  const avgTrust = shareWeightedAvgTrust(co);
  const tense = meeting.avgTrustBefore < 50;

  // Default to accepting all proposed missions (forced ones cannot be unchecked).
  const [acceptedIds, setAcceptedIds] = useState<string[]>(() => meeting.proposedMissions.map((m) => m.missionId));
  const [acceptEvent, setAcceptEvent] = useState<boolean>(() =>
    Boolean(meeting.event?.forced || meeting.event?.type === 'follow_on_offer' || meeting.event?.type === 'ipo_vote'),
  );

  const toggleMission = (id: string, forced?: boolean) => {
    if (forced) return;
    setAcceptedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const confirm = () => {
    const next = resolveBoardMeeting(state, { acceptedMissionIds: acceptedIds, acceptEvent }).state;
    onStateChange(next);
    onDone();
  };

  const ev = meeting.event;

  return (
    <div className="shell">
      <GameHeader title={tc.boardHeading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tc.hqBack}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          <section className={`info-card fin-card ${tense ? 'bm-mood bm-mood--tense' : 'bm-mood bm-mood--ok'}`}>
            <div className="bm-mood__head">
              <span className="bm-mood__label">{tc.avgTrustRow}</span>
              <span className={`st-tag ${avgTrust >= 50 ? 'pol-tag--ok' : 'st-tag--bad'}`}>{tc.avgTrustValue(avgTrust)}</span>
            </div>
            <p className="text-label fin-p bm-mood__text">{tense ? tc.boardOpenTense : tc.boardOpenNormal}</p>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{tc.boardAgenda1Title}</h2>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{tc.boardQuarterRevenue}</span>
                <b>{tc.baht(meeting.quarterRevenueThb)}</b>
              </li>
              <li className={`sum-row ${meeting.quarterProfitThb < 0 ? 'sum-row--bad' : 'sum-row--good'}`}>
                <span>{tc.boardQuarterProfit}</span>
                <b>{tc.signedBaht(meeting.quarterProfitThb)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.boardQuarterDividends}</span>
                <b>{tc.baht(meeting.quarterDividendsThb)}</b>
              </li>
            </ul>
            {meeting.evaluatedMissions.length === 0 ? (
              <p className="text-label fin-p">{tc.boardNoPrevMissions}</p>
            ) : (
              <div className="bm-list">
                {meeting.evaluatedMissions.map((m) => (
                  <div key={m.missionId} className="bm-card">
                    <div className="bm-card__top">
                      <span className="bm-card__who">
                        {m.investorName} · {investorArchetypeOf(m.archetype).nameTh}
                      </span>
                      <span className={`st-tag ${m.passed ? 'pol-tag--ok' : 'st-tag--bad'}`}>
                        {m.passed ? tc.boardMissionPassed : tc.boardMissionFailed}
                      </span>
                    </div>
                    <p className="bm-card__title">{m.titleTh}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{tc.boardAgenda2Title}</h2>
            {meeting.proposedMissions.length === 0 ? (
              <p className="text-label fin-p">{tc.boardNoProposals}</p>
            ) : (
              <div className="bm-list">
                {meeting.proposedMissions.map((m) => {
                  const picked = acceptedIds.includes(m.missionId);
                  return (
                    <div key={m.missionId} className={`bm-card ${m.forcedByBoard ? 'bm-card--forced' : ''}`}>
                      <div className="bm-card__top">
                        <span className="bm-card__who">
                          {m.investorName} · {investorArchetypeOf(m.archetype).nameTh}
                        </span>
                        {m.forcedByBoard ? <span className="st-tag st-tag--bad">{tc.boardMissionForcedBadge}</span> : null}
                      </div>
                      <p className="bm-card__title">{m.titleTh}</p>
                      {m.forcedByBoard ? <p className="bm-card__note">{tc.boardForcedNote}</p> : null}
                      {m.forcedByBoard ? (
                        <p className="bm-card__forced-ok">{tc.boardMissionForcedAccepted}</p>
                      ) : (
                        <button
                          type="button"
                          className={`btn st-btn bm-card__btn ${picked ? 'mg-btn mg-btn--go' : 'mg-btn mg-btn--stop'}`}
                          onClick={() => toggleMission(m.missionId, m.forcedByBoard)}
                        >
                          {picked ? tc.boardMissionAccepted : tc.boardMissionDeclined}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {ev ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{tc.boardAgenda3Title}</h2>
              <div className="bm-card">
                <div className="bm-card__top">
                  <span className="bm-card__who">
                    {ev.investorName} · {investorArchetypeOf(ev.archetype).nameTh}
                  </span>
                </div>
                <p className="bm-card__title">
                  {ev.type === 'salary_objection'
                    ? tc.boardEventSalaryTitle
                    : ev.type === 'policy_push'
                      ? tc.boardEventPolicyTitle
                      : ev.type === 'ipo_vote'
                        ? tc.boardEventIpoTitle
                        : tc.boardEventFollowOnTitle}
                </p>
                <p className="bm-card__note">
                  {ev.type === 'salary_objection'
                    ? tc.boardEventSalaryDesc(ev.investorName, Boolean(ev.forced))
                    : ev.type === 'policy_push'
                      ? tc.boardEventPolicyDesc(ev.investorName, ev.policyLabelTh ?? '')
                      : ev.type === 'ipo_vote'
                        ? tc.boardEventIpoDesc(ev.investorName)
                        : tc.boardEventFollowOnDesc(ev.investorName, ev.sharePct ?? 0, ev.offerPriceThb ?? 0)}
                </p>
                {ev.forced ? (
                  <p className="bm-card__forced-ok">{tc.boardEventSalaryAccept}</p>
                ) : (
                  <div className="bm-event-actions">
                    <button
                      type="button"
                      className={`btn st-btn ${acceptEvent ? 'mg-btn mg-btn--go' : 'mg-btn mg-btn--neutral'}`}
                      onClick={() => setAcceptEvent(true)}
                    >
                      {ev.type === 'salary_objection'
                        ? tc.boardEventSalaryAccept
                        : ev.type === 'policy_push'
                          ? tc.boardEventPolicyAccept
                          : ev.type === 'ipo_vote'
                            ? tc.boardEventIpoAccept
                            : tc.boardEventFollowOnAccept(ev.offerPriceThb ?? 0)}
                    </button>
                    <button
                      type="button"
                      className={`btn st-btn ${!acceptEvent ? 'mg-btn mg-btn--stop' : 'mg-btn mg-btn--neutral'}`}
                      onClick={() => setAcceptEvent(false)}
                    >
                      {ev.type === 'salary_objection'
                        ? tc.boardEventSalaryRefuse
                        : ev.type === 'policy_push'
                          ? tc.boardEventPolicyRefuse
                          : ev.type === 'ipo_vote'
                            ? tc.boardEventIpoRefuse
                            : tc.boardEventFollowOnRefuse}
                    </button>
                  </div>
                )}
              </div>
            </section>
          ) : null}
        </div>
        <footer className="form-foot bm-foot">
          <button type="button" className="btn btn-primary" onClick={confirm}>
            {tc.boardConfirmBtn}
          </button>
        </footer>
      </main>
    </div>
  );
}
