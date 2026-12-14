import { useState } from 'react';
import { createPortal } from 'react-dom';
import { content } from '../../content';
import {
  checkPrepayDebt,
  prepayableDebts,
  prepayAmountSteps,
  prepayDebt,
  previewPrepayDebt,
  type PrepayableDebt,
  type PrepayScope,
} from '../../engine';
import type { GameState } from '../../state';
import { DragSlider } from './DragSlider';

interface PrepayDebtCardProps {
  state: GameState;
  scope: PrepayScope;
  onStateChange: (state: GameState) => void;
}

function labelForDebt(debt: PrepayableDebt, debts: readonly PrepayableDebt[]): string {
  const p = content.finance.prepay;
  if (debt.debtKind === 'credit') {
    const credits = debts.filter((d) => d.debtKind === 'credit');
    if (credits.length > 1) return p.creditIndex(credits.findIndex((d) => d.key === debt.key) + 1);
  }
  if (debt.debtKind === 'restructure') {
    const rs = debts.filter((d) => d.debtKind === 'restructure');
    if (rs.length > 1) return p.restructureIndex(rs.findIndex((d) => d.key === debt.key) + 1);
  }
  return p.debtNames[debt.debtKind];
}

/**
 * Voluntary bank-debt prepayment card (AUM2-CHG-208): lists active debts in this tab (highest rate first),
 * lets the player choose an amount with DragSlider or one-tap full payoff, previews interest saved & credit
 * points returned, and asks confirmation in a game-native modal before deducting cash.
 */
export function PrepayDebtCard({ state, scope, onStateChange }: PrepayDebtCardProps) {
  const t = content.finance;
  const p = t.prepay;
  const debts = prepayableDebts(state, scope);
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [sliderIdx, setSliderIdx] = useState<number>(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [doneNotice, setDoneNotice] = useState<string | null>(null);

  if (debts.length === 0) {
    if (!doneNotice) return null;
    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          {scope === 'owner' ? p.ownerTitle : p.title}
          <span className="fin-meta">{p.noFeeMeta}</span>
        </h2>
        <p className="fin-notice">{doneNotice}</p>
      </section>
    );
  }

  const selected = debts.find((d) => d.key === pickedKey) ?? debts[0];
  const selectedLabel = labelForDebt(selected, debts);
  const cashAvailable = scope === 'owner' && state.company ? state.company.ownerCashThb : state.cashThb;
  const values = prepayAmountSteps(cashAvailable, selected.totalOwedThb);
  const index = Math.min(sliderIdx, Math.max(0, values.length - 1));
  const amount = values[index] ?? 0;
  const canPayFull = cashAvailable >= selected.totalOwedThb;
  const preview = amount > 0 ? previewPrepayDebt(state, selected.target, amount) : null;
  const refusal = amount > 0 ? checkPrepayDebt(state, selected.target, amount) : 'not_enough_cash';

  const selectDebt = (key: string) => {
    setPickedKey(key);
    setSliderIdx(0);
    setDoneNotice(null);
  };

  const confirmPay = () => {
    if (refusal != null || !preview) return;
    const { state: next, result } = prepayDebt(state, selected.target, amount);
    setConfirmOpen(false);
    setSliderIdx(0);
    setDoneNotice(p.doneNotice(selectedLabel, result.amountThb, result.closesDebt, result.creditPointsReturned));
    onStateChange(next);
  };

  return (
    <>
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          {scope === 'owner' ? p.ownerTitle : p.title}
          <span className="fin-meta">{p.noFeeMeta}</span>
        </h2>

        {doneNotice ? <p className="fin-notice">{doneNotice}</p> : null}

        <div className="fin-prepay-list" role={debts.length > 1 ? 'radiogroup' : undefined} aria-label={p.title}>
          {debts.map((debt) => {
            const active = debt.key === selected.key;
            const name = labelForDebt(debt, debts);
            const meta =
              debt.daysLeft != null
                ? p.owedMetaDays(debt.totalOwedThb, debt.dailyPaymentThb, debt.daysLeft)
                : p.owedMeta(debt.totalOwedThb, debt.dailyPaymentThb);
            const highRate = debt.annualRatePct >= 20;
            const body = (
              <>
                <span className="fin-debt-item__top">
                  <span className="fin-debt-item__name">{name}</span>
                  <span className={`fin-debt-item__rate ${highRate ? 'fin-debt-item__rate--high' : ''}`}>
                    {p.rateBadge(debt.annualRatePct)}
                  </span>
                </span>
                <span className="fin-debt-item__meta">{meta}</span>
                {debt.pastDueThb > 0 ? (
                  <span className="fin-debt-item__due">{p.pastDueBadge(debt.pastDueThb)}</span>
                ) : null}
              </>
            );
            return debts.length > 1 ? (
              <button
                key={debt.key}
                type="button"
                role="radio"
                aria-checked={active}
                className={`fin-debt-item ${active ? 'fin-debt-item--on' : ''}`}
                onClick={() => selectDebt(debt.key)}
              >
                {body}
              </button>
            ) : (
              <div key={debt.key} className="fin-debt-item fin-debt-item--static fin-debt-item--on">
                {body}
              </div>
            );
          })}
        </div>

        {values.length > 0 && preview ? (
          <>
            <div className="fin-rangeval fin-rangeval--boxed">
              <span>{p.amountLabel}</span>
              <b className="fin-amount">{t.baht(amount)}</b>
            </div>
            {values.length > 1 ? (
              <DragSlider
                min={0}
                max={values.length - 1}
                step={1}
                value={index}
                onChange={setSliderIdx}
                ariaLabel={p.amountLabel}
                minLabel={t.num(values[0])}
                maxLabel={t.num(values[values.length - 1])}
                valueText={t.baht(amount)}
              />
            ) : null}
            {values.length > 1 ? (
              <div className="fin-prepay-quick">
                <button
                  type="button"
                  className="fin-quick-btn"
                  disabled={index === values.length - 1}
                  onClick={() => setSliderIdx(values.length - 1)}
                >
                  {canPayFull ? p.payAllChip : p.useAllCashChip}
                </button>
              </div>
            ) : null}
            <ul className="sum-list">
              <li className="sum-row">
                <span>{p.remainingAfter}</span>
                <b className={preview.closesDebt ? 'fin-good' : ''}>
                  {preview.closesDebt ? p.closedLabel : t.baht(preview.remainingAfterThb)}
                </b>
              </li>
              <li className="sum-row">
                <span>{p.interestSaved}</span>
                <b className="fin-hl">{p.interestSavedVal(preview.dailyInterestSavedThb)}</b>
              </li>
              {preview.pastDuePaidThb > 0 ? (
                <li className="sum-row sum-row--warn">
                  <span>{p.pastDueCleared}</span>
                  <b>{t.baht(preview.pastDuePaidThb)}</b>
                </li>
              ) : null}
              {preview.creditPointsReturned > 0 ? (
                <li className="sum-row">
                  <span>{p.creditReturned}</span>
                  <b className="fin-good">{p.creditReturnedVal(preview.creditPointsReturned)}</b>
                </li>
              ) : null}
            </ul>
          </>
        ) : (
          <p className="text-label fin-p fin-warn">{p.noCash}</p>
        )}

        <button
          type="button"
          className="btn btn-primary fin-btn"
          disabled={refusal != null || !preview}
          onClick={() => setConfirmOpen(true)}
        >
          {preview ? (preview.closesDebt ? p.buttonClose(amount) : p.button(amount)) : p.noCash}
        </button>
      </section>

      {/* The dialog is drawn on the whole game frame, above the bottom menu, not inside the scrolling card list. */}
      {confirmOpen && preview ? createPortal(
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={p.confirmTitle}>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{p.confirmTitle}</h2>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{p.confirmDebt}</span>
                <b>{selectedLabel}</b>
              </li>
              <li className="sum-row">
                <span>{p.confirmPay}</span>
                <b className="fin-hl">{t.baht(preview.amountThb)}</b>
              </li>
              <li className="sum-row">
                <span>{p.remainingAfter}</span>
                <b className={preview.closesDebt ? 'fin-good' : ''}>
                  {preview.closesDebt ? p.closedLabel : t.baht(preview.remainingAfterThb)}
                </b>
              </li>
              <li className="sum-row">
                <span>{p.interestSaved}</span>
                <b>{p.interestSavedVal(preview.dailyInterestSavedThb)}</b>
              </li>
              {preview.pastDuePaidThb > 0 ? (
                <li className="sum-row sum-row--warn">
                  <span>{p.pastDueCleared}</span>
                  <b>{t.baht(preview.pastDuePaidThb)}</b>
                </li>
              ) : null}
              {preview.creditPointsReturned > 0 ? (
                <li className="sum-row">
                  <span>{p.creditReturned}</span>
                  <b className="fin-good">{p.creditReturnedVal(preview.creditPointsReturned)}</b>
                </li>
              ) : null}
              <li className="sum-row">
                <span>{scope === 'owner' ? p.confirmOwnerCashAfter : p.confirmCashAfter}</span>
                <b>{t.baht(preview.cashAfterThb)}</b>
              </li>
            </ul>
            <div className="footer-row">
              <button type="button" className="btn fin-modal-cancel" onClick={() => setConfirmOpen(false)}>
                {p.confirmCancel}
              </button>
              <button type="button" className="btn btn-primary" onClick={confirmPay}>
                {p.confirmSubmit}
              </button>
            </div>
          </div>
        </div>,
        document.querySelector('.app-frame') ?? document.body,
      ) : null}
    </>
  );
}
