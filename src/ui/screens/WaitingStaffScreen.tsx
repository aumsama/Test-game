import { useState } from 'react';
import { EMPLOYEE_SKILLS, MORALE } from '../../config';
import { content } from '../../content';
import { dayStarted, daysWaiting, isTraining, letWaitingGo, sendWaitingToBranch, waitingStaffOf } from '../../engine';
import type { GameState, WaitingEmployee } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { BranchPickModal } from '../components/BranchPickModal';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { Portrait } from '../components/Portrait';
import { PersonName } from '../components/PersonName';

interface WaitingStaffScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  onShop: () => void;
  onMarket: () => void;
  onStorage: () => void;
  onFinance: () => void;
  /** เพิ่มเติม in the Bottom Navigation: the character screen (AUM2-CHG-142). */
}

/** พนักงานรอจัดสาขา (AUM2-CHG-136, design §6): one list for the whole career, with ส่งเข้าสาขา and ให้ออก. */
export function WaitingStaffScreen({ state, onStateChange, onBack, onShop, onMarket, onStorage, onFinance }: WaitingStaffScreenProps) {
  const t = content.branches;
  const m = content.management;
  const [sending, setSending] = useState<WaitingEmployee | null>(null);
  const [letting, setLetting] = useState<WaitingEmployee | null>(null);
  const list = waitingStaffOf(state);
  const locked = dayStarted(state);

  return (
    <div className="shell">
      <GameHeader title={t.waitingHeading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={t.back} />
      <main className="shell__body">
        <section className="market-group mg-panel">
          {list.length === 0 ? <p className="info-card info-card__empty">{t.waitingEmpty}</p> : null}
          {list.map((e) => (
            <div key={e.employeeId} className="info-card mg-person">
              <div className="mg-person__top">
                <Portrait portraitId={e.portraitId} size={76} />
                <div className="mg-person__text">
                  <span className="mg-role mg-role--staff">
                    <GameImage path="ui/icons/icon_hiring.webp" imageCode="icon_hiring" className="mg-role__icon" />
                    {m.employeeHeading}
                  </span>
                  <span className="mg-person__name"><PersonName name={e.name} /></span>
                </div>
                <span className="mg-tag mg-person__side mg-tag--bad">{t.waitingDays(daysWaiting(state, e))}</span>
              </div>
              <div className="mg-inset">
                <div className="mg-tiles">
                  {EMPLOYEE_SKILLS.filter((sk) => e.skills[sk.skillId] != null).map((sk) => (
                    <span key={sk.skillId} className="mg-tile">
                      <b className="mg-tile__value">{e.skills[sk.skillId]}</b>
                      <span className="mg-tile__label">{m.skillNames[sk.skillId]}</span>
                    </span>
                  ))}
                </div>
                <div className="mg-morale" aria-label={m.morale}>
                  <span className="mg-morale__head">
                    <GameImage
                      path={e.morale < MORALE.fullSkillAt ? 'ui/icons/icon_staff_tired.webp' : 'ui/icons/icon_high_morale.webp'}
                      imageCode="icon_morale"
                      className="mg-morale__icon"
                    />
                    <span className="mg-morale__label">{m.morale}</span>
                    <b className="mg-morale__value">{m.moraleValue(e.morale)}</b>
                  </span>
                  <span className="mg-morale__bar">
                    <span className="mg-morale__fill" style={{ width: `${e.morale}%` }} />
                    <span className="mg-morale__mark" style={{ left: `${MORALE.fullSkillAt}%` }} />
                  </span>
                </div>
                {isTraining(e) ? <p className="mg-alert">{m.statusTraining(e.trainingDaysLeft ?? 0)}</p> : null}
              </div>
              <div className="mg-actions">
                <button type="button" className="btn mg-btn mg-btn--go st-btn" disabled={locked} onClick={() => setSending(e)}>
                  {t.waitingSend}
                </button>
                <button type="button" className="btn mg-btn mg-btn--stop st-btn" onClick={() => setLetting(e)}>
                  {t.waitingLetGo}
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>
      <BottomNav active="shop" onShop={onShop} onMarket={onMarket} onStorage={onStorage} onFinance={onFinance} state={state} />

      {sending ? (
        <BranchPickModal
          state={state}
          title={t.waitingSendTitle(sending.name)}
          onCancel={() => setSending(null)}
          onPick={(branchId) => {
            onStateChange(sendWaitingToBranch(state, sending.employeeId, branchId).state);
            setSending(null);
          }}
        />
      ) : null}

      {letting ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.waitingLetGoTitle}</h2>
            <p className="text-body">{t.waitingLetGoBody(letting.name)}</p>
            <div className="mg-actions">
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setLetting(null)}>
                {m.cancel}
              </button>
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(letWaitingGo(state, letting.employeeId).state);
                  setLetting(null);
                }}
              >
                {t.waitingLetGoYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
