import { useState } from 'react';
import { SET_UPLIFT_RULES } from '../../config';
import { content } from '../../content';
import {
  calendarDate,
  checkExecuteSetUplift,
  checkSetEligibility,
  executeSetUplift,
  isSetListed,
  maxSetSecondaryOfferPct,
  previewSetUplift,
} from '../../engine';
import type { GameState } from '../../state';
import { BoardVoteBox } from './BoardVoteBox';
import { DragSlider } from './DragSlider';

interface SetUpliftCardProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
}

/** Stage 3B SET main-board uplift card mounted in StockMarketScreen overview tab (AUM2-CHG-210). */
export function SetUpliftCard({ state, onStateChange }: SetUpliftCardProps) {
  const ts = content.setExit;
  const tc = content.company;
  const co = state.company;
  const sm = co?.stockMarket;

  const [withSecondary, setWithSecondary] = useState(false);
  const [secondaryPct, setSecondaryPct] = useState(5);
  const [notice, setNotice] = useState<string | null>(null);

  if (!co || sm?.status !== 'listed') return null;

  if (isSetListed(state)) {
    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title sexit-hero-band">
          <span>{ts.setActiveTitle}</span>
          <span className="sexit-set-badge">{ts.setBadgeListed}</span>
        </h2>
        {notice ? <div className="rma-ok-box">{notice}</div> : null}
        <ul className="sum-list">
          {sm.setListedDay != null ? (
            <li className="sum-row">
              <span>{ts.setActiveDateLabel}</span>
              <b>{content.day.date(calendarDate(sm.setListedDay))}</b>
            </li>
          ) : null}
        </ul>
        <p className="text-label fin-p">{ts.setActivePerks}</p>
      </section>
    );
  }

  const maxSec = maxSetSecondaryOfferPct(state);
  const effectiveSecPct = withSecondary && maxSec >= 0.01 ? Math.max(0.01, Math.min(maxSec, secondaryPct)) : 0;
  const elig = checkSetEligibility(state, effectiveSecPct);
  const quote = previewSetUplift(state, effectiveSecPct);
  const refusal = checkExecuteSetUplift(state, { secondaryOfferPct: effectiveSecPct });

  const rows: { id: string; label: string; value: string; passed: boolean }[] = [
    {
      id: 'mai_tenure',
      label: ts.setReqTenure,
      value: ts.setReqTenureVal(elig.daysOnMai, SET_UPLIFT_RULES.minDaysOnMai, elig.hasCaution),
      passed: elig.items[0].passed,
    },
    {
      id: 'scale',
      label: ts.setReqScale,
      value: ts.setReqScaleVal(
        elig.ownedBranches,
        SET_UPLIFT_RULES.minOwnedBranches,
        elig.ownedRegions,
        SET_UPLIFT_RULES.minOwnedRegions,
      ),
      passed: elig.items[1].passed,
    },
    {
      id: 'capital',
      label: ts.setReqCapital,
      value: ts.setReqCapitalVal(elig.capitalThb, SET_UPLIFT_RULES.minCapitalThb),
      passed: elig.items[2].passed,
    },
    {
      id: 'net_assets',
      label: ts.setReqNetAssets,
      value: ts.setReqNetAssetsVal(elig.netAssetsThb, SET_UPLIFT_RULES.minNetAssetsThb),
      passed: elig.items[3].passed,
    },
    {
      id: 'profit',
      label: ts.setReqProfit,
      value: ts.setReqProfitVal(elig.completedQuarters, elig.annualProfitThb, SET_UPLIFT_RULES.minAnnualProfitThb),
      passed: elig.items[4].passed,
    },
    {
      id: 'valuation',
      label: ts.setReqValuation,
      value: ts.setReqValuationVal(elig.valuationThb, SET_UPLIFT_RULES.minValuationThb),
      passed: elig.items[5].passed,
    },
    {
      id: 'board',
      label: ts.setReqBoard,
      value: ts.setReqBoardVal(elig.boardVote.passChancePct, elig.boardVote.autoPass, elig.boardVote.waitDaysLeft),
      passed: elig.items[6].passed,
    },
  ];

  const handleUplift = () => {
    if (refusal != null) return;
    const res = executeSetUplift(state, { secondaryOfferPct: effectiveSecPct });
    onStateChange(res.state);
    setNotice(res.result.boardVote.passed ? ts.setSuccess(sm.ticker ?? 'SET', res.result.quote.netProceedsThb) : null);
  };

  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">
        <span>{ts.setUpliftTitle}</span>
        <span className="fin-meta rma-meta-nowrap">{ts.setProgressBadge(elig.passedCount, elig.totalCount)}</span>
      </h2>

      {notice ? <div className="rma-ok-box">{notice}</div> : null}

      <ul className="sexit-check-list">
        {rows.map((r) => (
          <li key={r.id} className={`sexit-check-row ${r.passed ? 'sexit-check-row--ok' : ''}`}>
            <span className="sexit-check-left">
              <span className={`sexit-check-mark ${r.passed ? 'sexit-check-mark--ok' : 'sexit-check-mark--no'}`}>
                {r.passed ? '✓' : '✕'}
              </span>
              <span>{r.label}</span>
            </span>
            <span className="sexit-check-val">{r.value}</span>
          </li>
        ))}
      </ul>

      <div className="rma-filter-group">
        <span className="rma-filter-label">{ts.setModeTitle}</span>
        <button
          type="button"
          className={`rma-choice-card ${!withSecondary ? 'rma-choice-card--on' : ''}`}
          onClick={() => setWithSecondary(false)}
        >
          <span className="rma-choice-card__title">{ts.setModeUpliftOnly}</span>
          <span className="rma-choice-card__desc">{ts.setModeUpliftOnlyDesc}</span>
        </button>
        <button
          type="button"
          className={`rma-choice-card ${withSecondary ? 'rma-choice-card--on' : ''}`}
          disabled={maxSec < 0.01}
          onClick={() => setWithSecondary(true)}
        >
          <span className="rma-choice-card__title">{ts.setModeSecondary}</span>
          <span className="rma-choice-card__desc">
            {maxSec >= 0.01 ? ts.setModeSecondaryDesc : ts.setModeSecondaryCapped}
          </span>
        </button>
      </div>

      {withSecondary && maxSec >= 0.01 ? (
        <>
          <div className="stk-slider-box">
            <div className="stk-slider-head">
              <span className="stk-field__label">{ts.setSecondaryPickPct}</span>
              <b className="stk-slider-val">{ts.pct2(effectiveSecPct)}</b>
            </div>
            <DragSlider
              min={0.01}
              max={maxSec}
              step={0.01}
              value={effectiveSecPct}
              onChange={setSecondaryPct}
              ariaLabel={ts.setSecondaryPickPct}
              minLabel={ts.pct2(0.01)}
              maxLabel={ts.pct2(maxSec)}
              tone="blue"
              valueText={ts.pct2(effectiveSecPct)}
            />
            <span className="stk-drag-hint">{tc.stockDragHint}</span>
          </div>
          <ul className="sum-list stk-meta-list">
            <li className="sum-row">
              <span>{ts.setSecondaryNewShares}</span>
              <b>{ts.shares(quote.newShares)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.setSecondaryGross}</span>
              <b>{ts.baht(quote.grossProceedsThb)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.setSecondaryFee}</span>
              <b>−{ts.baht(quote.feeThb)}</b>
            </li>
            <li className="sum-row sum-row--strong sum-row--good">
              <span>{ts.setSecondaryNet}</span>
              <b>+{ts.baht(quote.netProceedsThb)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.setSecondaryOwnerAfter}</span>
              <b>{ts.pct2(quote.ownerShareAfterPct)}</b>
            </li>
            <li className="sum-row">
              <span>{ts.setSecondaryPublicAfter}</span>
              <b>{ts.pct2(quote.publicShareAfterPct)}</b>
            </li>
          </ul>
        </>
      ) : null}

      <BoardVoteBox state={state} kind="set_uplift" preview={elig.boardVote} />

      <button type="button" className="sexit-btn-gold" disabled={refusal != null} onClick={handleUplift}>
        {refusal == null ? ts.setSubmitBtn : ts.setSubmitBlocked}
      </button>
    </section>
  );
}
