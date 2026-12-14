import { useState } from 'react';
import { MAI_IPO_RULES, MAI_TRADING_RULES } from '../../config';
import { content } from '../../content';
import {
  checkCompanyBuyback,
  executeCompanyBuyback,
  hasCautionWarning,
  maxCompanyBuybackPct,
  previewCompanyBuyback,
  publicShareRatio,
} from '../../engine';
import type { GameState } from '../../state';
import { DragSlider } from './DragSlider';

interface CompanyBuybackCardProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
}

/** Company-funded Share Buyback (retiring public float shares using company cash) mounted in StockMarketScreen trade tab (AUM2-CHG-210). */
export function CompanyBuybackCard({ state, onStateChange }: CompanyBuybackCardProps) {
  const ts = content.setExit;
  const tc = content.company;
  const co = state.company;
  const [pctPick, setPctPick] = useState(1.5);
  const [notice, setNotice] = useState<string | null>(null);

  if (!co || co.stockMarket?.status !== 'listed') return null;

  const hasC = hasCautionWarning(state);
  const minPct = MAI_TRADING_RULES.minTradePct;
  const maxPct = maxCompanyBuybackPct(state);
  const clampedPct = maxPct >= minPct ? Math.max(minPct, Math.min(maxPct, pctPick)) : 0;
  const quote = previewCompanyBuyback(state, clampedPct);
  const refusal = clampedPct >= minPct ? checkCompanyBuyback(state, clampedPct) : 'invalid_buyback_pct';

  const blockedMsg = hasC
    ? ts.buybackBlockedCaution
    : maxPct < minPct
      ? publicShareRatio(co) * 100 <= MAI_IPO_RULES.minPublicFloatPct + 0.01
        ? ts.buybackBlockedFloat
        : ts.buybackBlockedCash
      : null;

  const handleConfirm = () => {
    if (refusal != null) return;
    const res = executeCompanyBuyback(state, clampedPct);
    onStateChange(res.state);
    setNotice(ts.buybackSuccess(res.result.shares, res.result.ownerShareAfterPct));
  };

  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">{ts.buybackTitle}</h2>
      {notice ? <div className="rma-ok-box">{notice}</div> : null}

      <ul className="sum-list stk-meta-list">
        <li className="sum-row">
          <span>{ts.buybackCompanyCash}</span>
          <b>{ts.baht(state.cashThb)}</b>
        </li>
      </ul>

      {blockedMsg ? (
        <div className="rma-warn-box">{blockedMsg}</div>
      ) : (
        <>
          <div className="stk-slider-box">
            <div className="stk-slider-head">
              <span className="stk-field__label">{ts.buybackPickPct}</span>
              <b className="stk-slider-val">{ts.pct2(clampedPct)}</b>
            </div>
            <DragSlider
              min={minPct}
              max={maxPct}
              step={0.01}
              value={clampedPct}
              onChange={setPctPick}
              ariaLabel={ts.buybackPickPct}
              minLabel={ts.pct2(minPct)}
              maxLabel={ts.pct2(maxPct)}
              tone="green"
              valueText={ts.pct2(clampedPct)}
            />
            <span className="stk-drag-hint">{tc.stockDragHint}</span>
          </div>

          <ul className="sum-list stk-meta-list">
            <li className="sum-row">
              <span>{ts.buybackSharesRow}</span>
              <b>{ts.shares(quote.shares)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.buybackGrossRow}</span>
              <b>{ts.baht(quote.grossThb)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.buybackFeeRow}</span>
              <b>{ts.baht(quote.feeThb)}</b>
            </li>
            <li className="sum-row sum-row--strong">
              <span>{ts.buybackTotalRow}</span>
              <b>−{ts.baht(quote.totalCostThb)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.buybackOwnerAfterRow}</span>
              <b className="fin-good">{ts.pct2(quote.ownerShareAfterPct)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.buybackPublicAfterRow}</span>
              <b>{ts.pct2(quote.publicShareAfterPct)}</b>
            </li>
          </ul>

          <button type="button" className="rma-btn-green" disabled={refusal != null} onClick={handleConfirm}>
            {ts.buybackConfirmBtn(quote.shares)}
          </button>
        </>
      )}
    </section>
  );
}
