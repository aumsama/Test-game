import { useState } from 'react';
import { getIngredientOption, getPackagingOption } from '../../config';
import { content } from '../../content';
import { branchCount, checkCloseBranch, checkRelocate, closeBranch, closePlan, playerBranchIdOf } from '../../engine';
import type { GameState } from '../../state';

/** Name of a stock stack key (`ing:` / `pkg:`). */
function stackName(key: string): string {
  const id = key.slice(4);
  try {
    return key.startsWith('pkg:') ? getPackagingOption(id).displayNameTh : getIngredientOption(id).displayNameTh;
  } catch {
    return id;
  }
}

/**
 * ทำเลร้าน (AUM2-CHG-137): ย้ายร้าน and ปิดสาขา on the management page of each branch, before the shops open.
 * Closing asks first with everything it does listed.
 */
export function BranchPlacePanel({
  state,
  onStateChange,
  onRelocate,
  onClosed,
}: {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onRelocate: () => void;
  onClosed: () => void;
}) {
  const t = content.branches;
  const names = content.equipment.names as Record<string, string>;
  const [closing, setClosing] = useState(false);
  const moveRefusal = checkRelocate(state);
  const closeRefusal = checkCloseBranch(state);
  const plan = closing ? closePlan(state) : null;
  const playerHere = playerBranchIdOf(state) === state.branch.branchId && branchCount(state) > 1;

  return (
    <>
      <section className="info-card bp-card">
        <h3 className="bp-card__title">{t.placeHeading}</h3>
        <div className="bp-actions">
          <button type="button" className="btn mg-btn mg-btn--move" disabled={moveRefusal !== null} onClick={onRelocate}>
            {t.relocate}
          </button>
          <button type="button" className="btn mg-btn mg-btn--stop" disabled={closeRefusal !== null} onClick={() => setClosing(true)}>
            {t.closeBranch}
          </button>
        </div>
      </section>

      {plan ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card bp-modal">
            <h2 className="text-heading">{t.closeTitle(state.branch.shopName ?? '')}</h2>
            <div className="bp-modal__body">
              <ul className="sum-list bp-list">
                <li className="bp-row">
                  <span>{t.closeDeposit}</span>
                  <b className="bl-good">{`+${t.baht(plan.depositThb)}`}</b>
                </li>
                {plan.toBag.length + plan.stacksToBag.length > 0 ? (
                  <li className="bp-row bp-row--block">
                    <span>{`${t.closeToBag} ${t.closeItems(plan.toBag.length + plan.stacksToBag.length)}`}</span>
                    <span className="bp-names">{[...plan.toBag.map((e) => names[e.equipmentId] ?? e.equipmentId), ...plan.stacksToBag.map(stackName)].join(', ')}</span>
                  </li>
                ) : null}
                {plan.sold.length > 0 ? (
                  <li className="bp-row bp-row--block bp-row--warn">
                    <span>{t.closeSold}</span>
                    {plan.sold.map((x) => (
                      <span key={x.equipment.instanceId} className="bp-sub">
                        <span>{names[x.equipment.equipmentId] ?? x.equipment.equipmentId}</span>
                        <b>{`+${t.baht(x.priceThb)}`}</b>
                      </span>
                    ))}
                  </li>
                ) : null}
                {plan.stacksDiscarded.length > 0 ? (
                  <li className="bp-row bp-row--block bp-row--bad">
                    <span>{t.closeThrown}</span>
                    {plan.stacksDiscarded.map((x) => (
                      <span key={x.key} className="bp-sub">
                        <span>{stackName(x.key)}</span>
                        <b>{`−${t.baht(x.valueThb)}`}</b>
                      </span>
                    ))}
                  </li>
                ) : null}
                {plan.finishedUnits > 0 ? <li className="bp-row bp-row--bad">{t.closeGoods(plan.finishedUnits)}</li> : null}
                {plan.staffToWaiting > 0 ? <li className="bp-row">{t.closeStaff(plan.staffToWaiting)}</li> : null}
                <li className="bp-row">{t.closeLost}</li>
                {playerHere ? <li className="bp-row bp-row--warn">{t.closePlayer}</li> : null}
              </ul>
            </div>
            <div className="mg-actions">
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setClosing(false)}>
                {content.management.cancel}
              </button>
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(closeBranch(state).state);
                  setClosing(false);
                  onClosed();
                }}
              >
                {t.closeYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
