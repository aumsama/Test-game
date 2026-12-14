import { useState } from 'react';
import { content } from '../../content';
import {
  checkExecuteExitSale,
  executeExitSale,
  exitSaleQuote,
  previewCorporateBoardVote,
} from '../../engine';
import type { ExitVictoryRecord, GameState } from '../../state';
import { BoardVoteBox } from './BoardVoteBox';

interface ExitSaleCardProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onExitVictory: (preSaleState: GameState, soldState: GameState, record: ExitVictoryRecord) => void;
}

/** 100% Company Exit Sale card & confirmation modal with share-weighted Board vote (AUM2-CHG-210). */
export function ExitSaleCard({ state, onStateChange, onExitVictory }: ExitSaleCardProps) {
  const ts = content.setExit;
  const [open, setOpen] = useState(false);

  if (!state.company) return null;

  const quote = exitSaleQuote(state);
  const vote = previewCorporateBoardVote(state, 'exit_sale');
  const refusal = checkExecuteExitSale(state);

  const handleConfirm = () => {
    if (refusal != null) return;
    const res = executeExitSale(state);
    if (res.result.record) {
      setOpen(false);
      onExitVictory(state, res.state, res.result.record);
    } else {
      onStateChange(res.state);
    }
  };

  return (
    <>
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          <span>{ts.exitCardTitle}</span>
          <span className="fin-meta rma-meta-nowrap">{ts.exitTierName[quote.listingTier]}</span>
        </h2>

        <div className="sexit-payout-box">
          <span className="sexit-payout-box__label">{ts.exitFounderShareRow(quote.founderSharePct)}</span>
          <b className="sexit-payout-box__val">{ts.baht(quote.founderPayoutThb)}</b>
        </div>

        <ul className="sum-list">
          <li className="sum-row">
            <span>{ts.exitValuationRow}</span>
            <b>{ts.baht(quote.valuationThb)}</b>
          </li>
          <li className="sum-row">
            <span>{ts.exitMultipleRow}</span>
            <b>{ts.exitMultipleVal(quote.exitMultiple, quote.avgBrandStars)}</b>
          </li>
          {quote.negBonusPct > 0 ? (
            <li className="sum-row">
              <span>{ts.exitNegBonusRow(quote.negPoints, quote.negBonusPct)}</span>
              <b className="fin-good">+{quote.negBonusPct}%</b>
            </li>
          ) : null}
          <li className="sum-row">
            <span>{ts.exitGrossRow}</span>
            <b className="fin-hl">{ts.baht(quote.grossSalePriceThb)}</b>
          </li>
          {quote.debtSettledThb > 0 ? (
            <li className="sum-row">
              <span>{ts.exitDebtRow}</span>
              <b className="fin-warn">−{ts.baht(quote.debtSettledThb)}</b>
            </li>
          ) : null}
        </ul>

        <button type="button" className="sexit-btn-gold" onClick={() => setOpen(true)}>
          {ts.exitInspectBtn}
        </button>
      </section>

      {open ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={ts.exitModalTitle}>
          <div className="modal-card">
            <h2 className="text-heading">{ts.exitModalTitle}</h2>
            <div className="rma-modal-scroll">
              <div className="sexit-payout-box">
                <span className="sexit-payout-box__label">{ts.victoryPayoutLabel}</span>
                <b className="sexit-payout-box__val">{ts.baht(quote.founderPayoutThb)}</b>
              </div>

              <ul className="sum-list">
                <li className="sum-row">
                  <span>{ts.exitValuationRow}</span>
                  <b>{ts.baht(quote.valuationThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{ts.exitMultipleRow}</span>
                  <b>{ts.exitMultipleVal(quote.exitMultiple, quote.avgBrandStars)}</b>
                </li>
                {quote.negBonusPct > 0 ? (
                  <li className="sum-row">
                    <span>{ts.exitNegBonusRow(quote.negPoints, quote.negBonusPct)}</span>
                    <b className="fin-good">+{quote.negBonusPct}%</b>
                  </li>
                ) : null}
                <li className="sum-row">
                  <span>{ts.exitGrossRow}</span>
                  <b className="fin-hl">{ts.baht(quote.grossSalePriceThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{ts.exitDebtRow}</span>
                  <b>−{ts.baht(quote.debtSettledThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{ts.exitNetProceedsRow}</span>
                  <b>{ts.baht(quote.netProceedsThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{ts.exitFounderShareRow(quote.founderSharePct)}</span>
                  <b className="fin-good">{ts.baht(quote.founderPayoutThb)}</b>
                </li>
              </ul>

              <BoardVoteBox state={state} kind="exit_sale" preview={vote} />

              {refusal ? <div className="rma-err-box">{ts.refusal[refusal]}</div> : null}
            </div>

            <div className="rma-modal-actions">
              <button type="button" className="rma-btn-green" disabled={refusal != null} onClick={handleConfirm}>
                {ts.exitConfirmBtn(quote.founderPayoutThb)}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setOpen(false)}>
                {ts.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
