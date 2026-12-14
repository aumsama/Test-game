import { useState } from 'react';
import {
  MAI_BOND_RULES,
  MAI_IPO_RULES,
  MAI_PO_RULES,
  MAI_REQUIREMENTS,
  MAI_TRADING_RULES,
  type CorporateBondTermId,
} from '../../config';
import { content } from '../../content';
import {
  bondAmountForCapacityPct,
  calendarDate,
  checkIssueCorporateBond,
  checkMaiEligibility,
  checkOwnerMarketTrade,
  checkPublicOffering,
  checkRedeemCorporateBond,
  checkRequestBoardIpoApproval,
  checkSubmitMaiIpo,
  companyLegalName,
  executeOwnerMarketTrade,
  hasCautionWarning,
  isSetListed,
  isValidTicker,
  issueCorporateBond,
  issuePublicOffering,
  marketCapThb,
  maxOwnerBuyPct,
  maxOwnerSellPct,
  maxTotalBondsThb,
  normalizeTicker,
  ownerShare,
  ownerSharesOf,
  poCooldownDaysLeft,
  previewBondRedemption,
  previewCorporateBond,
  previewMaiIpo,
  previewOwnerMarketTrade,
  previewPublicOffering,
  publicShareRatio,
  publicSharesOf,
  redeemCorporateBondEarly,
  remainingBondCapacityThb,
  requestBoardIpoApproval,
  roadshowDaysLeft,
  silentPeriodDaysLeft,
  submitMaiIpo,
  totalOutstandingBondsThb,
  totalSharesOf,
} from '../../engine';
import type { ExitVictoryRecord, GameState } from '../../state';
import { CompanyBuybackCard } from '../components/CompanyBuybackCard';
import { DragSlider } from '../components/DragSlider';
import { ExitSaleCard } from '../components/ExitSaleCard';
import { GameHeader } from '../components/GameHeader';
import { HelpTip } from '../components/HelpTip';
import { SetUpliftCard } from '../components/SetUpliftCard';

interface StockMarketScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  onExitVictory?: (preSaleState: GameState, soldState: GameState, record: ExitVictoryRecord) => void;
}

type ListedTab = 'overview' | 'trade' | 'po' | 'bonds';

const pct2 = (ratio: number) =>
  (ratio * 100).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Stage 3A mai & Stage 3B SET stock market screen (AUM2-CHG-191 / CHG-193 / CHG-210). */
export function StockMarketScreen({ state, onStateChange, onBack, onExitVictory }: StockMarketScreenProps) {
  const tc = content.company;
  const co = state.company!;
  const sm = co.stockMarket;
  const status = sm?.status ?? 'pre_ipo';

  // Pre-IPO form state (2-decimal DragSlider from 20.00% to 35.00%)
  const [tickerInput, setTickerInput] = useState(() => sm?.ticker ?? '');
  const [floatPct, setFloatPct] = useState<number>(() => sm?.ipoFloatPct ?? 25);

  // Listed 4-tab state (Tab 1 = ภาพรวม per AGENTS.md §2 rule 7)
  const [tab, setTab] = useState<ListedTab>('overview');
  const [chartDays, setChartDays] = useState<30 | 90>(30);

  // Owner buy/sell state (DragSlider 0.01% .. max%)
  const [tradeSide, setTradeSide] = useState<'buy' | 'sell'>('buy');
  const [tradePctPick, setTradePctPick] = useState<number>(2);

  // PO capital raise state (DragSlider 0.01% .. 100.00%)
  const [poPct, setPoPct] = useState<number>(10);

  // Corporate bond state (3y / 5y + DragSlider 0.01% .. 100.00% of remaining capacity)
  const [bondTerm, setBondTerm] = useState<CorporateBondTermId>('3y');
  const [bondCapPct, setBondCapPct] = useState<number>(25);

  const elig = checkMaiEligibility(state);
  const normalizedTicker = normalizeTicker(tickerInput);
  const tickerOk = isValidTicker(normalizedTicker);
  const submitRefusal = checkSubmitMaiIpo(state, normalizedTicker, floatPct);
  const quickApproveRefusal = checkRequestBoardIpoApproval(state);
  const quote = previewMaiIpo(state, floatPct);

  const handleQuickApprove = () => {
    if (quickApproveRefusal != null) return;
    onStateChange(requestBoardIpoApproval(state).state);
  };

  const handleSubmitIpo = () => {
    if (submitRefusal != null) return;
    onStateChange(submitMaiIpo(state, { ticker: normalizedTicker, floatPct }).state);
  };

  const checklistRows: { id: string; label: string; value: string; passed: boolean }[] = [
    {
      id: 'age',
      label: tc.stockReqAge,
      value: tc.stockReqAgeVal(elig.companyDays, MAI_REQUIREMENTS.minCompanyDays),
      passed: elig.items[0].passed,
    },
    {
      id: 'scale',
      label: tc.stockReqScale,
      value: tc.stockReqScaleVal(elig.branchCount, MAI_REQUIREMENTS.minBranches, elig.regionCount, MAI_REQUIREMENTS.minRegions),
      passed: elig.items[1].passed,
    },
    {
      id: 'capital',
      label: tc.stockReqCapital,
      value: tc.stockReqCapitalVal(elig.capitalThb, MAI_REQUIREMENTS.minCapitalThb),
      passed: elig.items[2].passed,
    },
    {
      id: 'net_assets',
      label: tc.stockReqNetAssets,
      value: tc.stockReqNetAssetsVal(elig.netAssetsThb, MAI_REQUIREMENTS.minNetAssetsThb),
      passed: elig.items[3].passed,
    },
    {
      id: 'profit',
      label: tc.stockReqProfit,
      value: tc.stockReqProfitVal(elig.completedQuarters, elig.annualProfitThb, elig.hasLossQuarter),
      passed: elig.items[4].passed,
    },
    {
      id: 'governance',
      label: tc.stockReqGov,
      value: tc.stockReqGovVal(elig.accountingCovered, elig.branchCount, elig.debtClean, elig.laborClean),
      passed: elig.items[5].passed,
    },
    {
      id: 'board',
      label: tc.stockReqBoard,
      value: tc.stockReqBoardVal(elig.needsBoardVote, elig.boardApproved, elig.avgTrust),
      passed: elig.items[6].passed,
    },
  ];

  // --- Listed Tab 1: Overview ---
  const renderListedOverview = () => {
    const price = sm?.sharePriceThb ?? sm?.ipoPriceThb ?? 0;
    const prev = sm?.prevSharePriceThb ?? price;
    const changePct = prev > 0 ? ((price - prev) / prev) * 100 : 0;
    const up = changePct >= 0;
    const cap = marketCapThb(co);
    const totalShares = totalSharesOf(co);
    const ownerShares = ownerSharesOf(co);
    const pubShares = publicSharesOf(co);
    const privShares = Math.max(0, totalShares - ownerShares - pubShares);
    const privRatio = totalShares > 0 ? privShares / totalShares : 0;
    const fullHistory = sm?.priceHistory ?? [price];
    const series = fullHistory.slice(-chartDays);
    const driverText = tc.stockDrivers[sm?.lastPriceDriver ?? 'steady'] ?? tc.stockDrivers.steady;
    const caution = sm?.cautionReasons ?? [];
    const hasC = hasCautionWarning(state);
    const onSet = isSetListed(state);

    return (
      <>
        {hasC ? (
          <section className="info-card fin-card stk-caution" role="alert">
            <h2 className="info-card__title fin-title stk-caution__title">{tc.stockCautionTitle}</h2>
            <ul className="stk-caution__list">
              {caution.map((code) => (
                <li key={code}>{tc.stockCautionReason[code] ?? code}</li>
              ))}
            </ul>
            <p className="text-label fin-p stk-caution__note fin-withhelp">
              {tc.stockCautionEffect}
              <HelpTip title={tc.stockCautionHelpTitle} lines={tc.stockCautionHelp} />
            </p>
          </section>
        ) : null}

        <section className="info-card fin-card stk-hero">
          <div className="stk-hero__top">
            <div className="stk-hero__badges">
              <span className="stk-ticker">{sm?.ticker}</span>
              {hasC ? <span className="st-tag st-tag--bad">{tc.stockCautionBadge}</span> : null}
            </div>
            <span className={onSet ? 'sexit-set-badge' : 'st-tag pol-tag--ok'}>
              {onSet ? content.setExit.setBadgeListed : tc.stockBadgeListed}
            </span>
          </div>
          <p className="stk-legal">{companyLegalName(co)}</p>
          <div className="stk-price-row">
            <b className="stk-price">{tc.stockPriceUnit(price)}</b>
            <span className={`stk-chg ${up ? 'stk-chg--up' : 'stk-chg--down'}`}>{tc.stockChangePct(changePct)}</span>
          </div>
          <ul className="sum-list stk-meta-list">
            <li className="sum-row">
              <span>{tc.stockMarketCap}</span>
              <b>{tc.baht(cap)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockIpoRefPrice}</span>
              <b>{tc.stockPriceUnit(sm?.ipoPriceThb ?? price)}</b>
            </li>
            {sm?.listedDay ? (
              <li className="sum-row">
                <span>{tc.stockListedDate}</span>
                <b>{content.day.date(calendarDate(sm.listedDay))}</b>
              </li>
            ) : null}
            {sm?.ipoNetProceedsThb != null ? (
              <li className="sum-row">
                <span>{tc.stockIpoNetRaised}</span>
                <b>{tc.baht(sm.ipoNetProceedsThb)}</b>
              </li>
            ) : null}
          </ul>
          <p className={hasC ? 'stk-perk stk-perk--suspended' : 'stk-perk'}>
            {hasC ? tc.stockBankBenefitSuspended : onSet ? content.setExit.setBankBenefit : tc.stockBankBenefit}
          </p>
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockChartTitle}</h2>
          <div className="stk-chart-bar">
            <div className="stk-range-btns" role="group" aria-label={tc.stockChartTitle}>
              <button
                type="button"
                className={`btn st-btn stk-range-btn ${chartDays === 30 ? 'btn-primary' : 'mg-btn--neutral'}`}
                onClick={() => setChartDays(30)}
              >
                {tc.stockChart30d}
              </button>
              <button
                type="button"
                className={`btn st-btn stk-range-btn ${chartDays === 90 ? 'btn-primary' : 'mg-btn--neutral'}`}
                onClick={() => setChartDays(90)}
              >
                {tc.stockChart90d}
              </button>
            </div>
          </div>
          <StockPriceChart prices={series} />
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockDriverTitle}</h2>
          <p className="text-label fin-p stk-driver-text">{driverText}</p>
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockHoldersTitle}</h2>
          <ul className="sum-list">
            <li className="sum-row">
              <span>{tc.ownerShareRow}</span>
              <b>{tc.stockSharesCount(ownerShares, pct2(ownerShare(co)))}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockHolderPublic}</span>
              <b>{tc.stockSharesCount(pubShares, pct2(publicShareRatio(co)))}</b>
            </li>
            {privShares > 0 ? (
              <li className="sum-row">
                <span>{tc.stockHolderPrivate}</span>
                <b>{tc.stockSharesCount(privShares, pct2(privRatio))}</b>
              </li>
            ) : null}
          </ul>
        </section>

        <SetUpliftCard state={state} onStateChange={onStateChange} />
        {onExitVictory ? <ExitSaleCard state={state} onStateChange={onStateChange} onExitVictory={onExitVictory} /> : null}
      </>
    );
  };

  // --- Listed Tab 2: Owner Personal Buy / Sell ---
  const renderListedTrade = () => {
    const silentLeft = silentPeriodDaysLeft(state);
    const maxBuy = maxOwnerBuyPct(state);
    const maxSell = maxOwnerSellPct(state);
    const maxPct = tradeSide === 'buy' ? maxBuy : maxSell;
    const minPct = MAI_TRADING_RULES.minTradePct;
    const clampedPct = maxPct >= minPct ? Math.max(minPct, Math.min(maxPct, tradePctPick)) : 0;
    const tradeQuote = previewOwnerMarketTrade(state, tradeSide, clampedPct);
    const tradeRefusal = clampedPct >= minPct ? checkOwnerMarketTrade(state, tradeSide, clampedPct) : 'invalid_trade_pct';

    const blockedMsg =
      tradeSide === 'sell' && silentLeft > 0
        ? tc.stockTradeSilentLock(silentLeft)
        : tradeSide === 'sell' && maxSell < minPct
          ? tc.stockTradeSellBlockedEmpty
          : tradeSide === 'buy' && maxBuy < minPct
            ? publicShareRatio(co) * 100 <= MAI_IPO_RULES.minPublicFloatPct + 0.01
              ? tc.stockTradeBuyBlockedFloat
              : tc.stockTradeBuyBlockedCash
            : null;

    const handleTrade = () => {
      if (tradeRefusal != null) return;
      onStateChange(executeOwnerMarketTrade(state, tradeSide, clampedPct).state);
    };

    return (
      <>
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockTradeTitle}</h2>
        <div className="stk-side-row" role="group" aria-label={tc.stockTradeTitle}>
          <button
            type="button"
            className={`btn st-btn stk-side-btn ${tradeSide === 'buy' ? 'mg-btn--go' : 'mg-btn--neutral'}`}
            onClick={() => setTradeSide('buy')}
          >
            {tc.stockTradeBuy}
          </button>
          <button
            type="button"
            className={`btn st-btn stk-side-btn ${tradeSide === 'sell' ? 'mg-btn--stop' : 'mg-btn--neutral'}`}
            onClick={() => setTradeSide('sell')}
          >
            {tc.stockTradeSell}
          </button>
        </div>

        <ul className="sum-list stk-meta-list">
          <li className="sum-row">
            <span>{tc.stockTradeOwnerCash}</span>
            <b>{tc.baht(co.ownerCashThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockTradeOwnerHold}</span>
            <b>{tc.stockSharesCount(ownerSharesOf(co), pct2(ownerShare(co)))}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockTradePublicHold}</span>
            <b>{tc.stockSharesCount(publicSharesOf(co), pct2(publicShareRatio(co)))}</b>
          </li>
        </ul>

        {co.takeoverNotice && tradeSide === 'buy' ? (
          <p className="text-label fin-p stk-warn-box">{tc.stockTradeTakeoverTip}</p>
        ) : null}

        {blockedMsg ? (
          <p className="text-label fin-p stk-cancel-box">{blockedMsg}</p>
        ) : (
          <>
            <div className="stk-slider-box">
              <div className="stk-slider-head">
                <span className="stk-field__label">{tc.stockTradePickPct}</span>
                <b className="stk-slider-val">{tc.stockFloatPct(clampedPct)}</b>
              </div>
              <DragSlider
                min={minPct}
                max={maxPct}
                step={0.01}
                value={clampedPct}
                onChange={setTradePctPick}
                ariaLabel={tc.stockTradePickPct}
                minLabel={tc.stockFloatPct(minPct)}
                maxLabel={tc.stockFloatPct(maxPct)}
                tone={tradeSide === 'buy' ? 'green' : 'blue'}
                valueText={tc.stockFloatPct(clampedPct)}
              />
              <span className="stk-drag-hint">{tc.stockDragHint}</span>
            </div>

            <ul className="sum-list stk-meta-list">
              <li className="sum-row">
                <span>{tc.stockTradeSharesRow}</span>
                <b>{tc.stockSharesOnly(tradeQuote.shares)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.stockTradeGrossRow}</span>
                <b>{tc.baht(tradeQuote.grossThb)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.stockTradeFeeRow}</span>
                <b>−{tc.baht(tradeQuote.feeThb)}</b>
              </li>
              <li className={`sum-row sum-row--strong ${tradeSide === 'buy' ? '' : 'sum-row--good'}`}>
                <span>{tradeSide === 'buy' ? tc.stockTradePayTotalRow : tc.stockTradeReceiveTotalRow}</span>
                <b>
                  {tradeSide === 'buy'
                    ? `−${tc.baht(Math.abs(tradeQuote.netOwnerCashDeltaThb))}`
                    : `+${tc.baht(tradeQuote.netOwnerCashDeltaThb)}`}
                </b>
              </li>
              <li className="sum-row">
                <span>{tc.stockTradeOwnerAfterRow}</span>
                <b>{tc.stockFloatPct(tradeQuote.ownerShareAfterPct)}</b>
              </li>
              <li className="sum-row">
                <span>{tc.stockTradePublicAfterRow}</span>
                <b>{tc.stockFloatPct(tradeQuote.publicShareAfterPct)}</b>
              </li>
            </ul>

            <button
              type="button"
              className={`btn mg-btn fin-btn ${tradeSide === 'buy' ? 'mg-btn--go' : 'mg-btn--stop'}`}
              disabled={tradeRefusal != null}
              onClick={handleTrade}
            >
              {tradeSide === 'buy'
                ? tc.stockTradeConfirmBuy(tradeQuote.shares)
                : tc.stockTradeConfirmSell(tradeQuote.shares)}
            </button>
          </>
        )}
      </section>
      <CompanyBuybackCard state={state} onStateChange={onStateChange} />
      </>
    );
  };

  // --- Listed Tab 3: Public Offering (PO) ---
  const renderListedPo = () => {
    const cooldown = poCooldownDaysLeft(state);
    const hasC = hasCautionWarning(state);
    const poQuote = previewPublicOffering(state, poPct);
    const poRefusal = checkPublicOffering(state, poPct);

    const handlePo = () => {
      if (poRefusal != null) return;
      onStateChange(issuePublicOffering(state, poPct).state);
    };

    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.stockPoTitle}</h2>
        {hasC ? <p className="text-label fin-p stk-cancel-box">{tc.stockPoCautionBlocked}</p> : null}
        {!hasC && cooldown > 0 ? <p className="text-label fin-p stk-warn-box">{tc.stockPoCooldown(cooldown)}</p> : null}

        <div className="stk-slider-box">
          <div className="stk-slider-head">
            <span className="stk-field__label">{tc.stockPoPickPct}</span>
            <b className="stk-slider-val">{tc.stockFloatPct(poPct)}</b>
          </div>
          <DragSlider
            min={MAI_PO_RULES.minPct}
            max={MAI_PO_RULES.maxPct}
            step={0.01}
            value={poPct}
            onChange={setPoPct}
            ariaLabel={tc.stockPoPickPct}
            minLabel={tc.stockFloatPct(MAI_PO_RULES.minPct)}
            maxLabel={tc.stockFloatPct(MAI_PO_RULES.maxPct)}
            tone="blue"
            valueText={tc.stockFloatPct(poPct)}
          />
          <span className="stk-drag-hint">{tc.stockDragHint}</span>
        </div>

        <ul className="sum-list stk-meta-list">
          <li className="sum-row">
            <span>{tc.stockPoOfferPrice}</span>
            <b>{tc.stockPriceUnit(poQuote.offerPriceThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockPoNewShares}</span>
            <b>{tc.stockSharesOnly(poQuote.newShares)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockPoGross}</span>
            <b>{tc.baht(poQuote.grossProceedsThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockPoFee}</span>
            <b>−{tc.baht(poQuote.feeThb)}</b>
          </li>
          <li className="sum-row sum-row--strong sum-row--good">
            <span>{tc.stockPoNet}</span>
            <b>+{tc.baht(poQuote.netProceedsThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockPoOwnerAfter}</span>
            <b>{tc.stockFloatPct(poQuote.ownerShareAfterPct)}</b>
          </li>
        </ul>

        <button
          type="button"
          className="btn mg-btn mg-btn--go fin-btn stk-cta"
          disabled={poRefusal != null}
          onClick={handlePo}
        >
          {tc.stockPoSubmit(poQuote.netProceedsThb)}
        </button>
      </section>
    );
  };

  // --- Listed Tab 4: Corporate Bonds ---
  const renderListedBonds = () => {
    const bonds = sm?.bonds ?? [];
    const outstanding = totalOutstandingBondsThb(co);
    const maxCap = maxTotalBondsThb(state);
    const remaining = remainingBondCapacityThb(state);
    const hasC = hasCautionWarning(state);
    const debtBad = co.overdueDays > 0 || co.salaryDueThb > 0;
    const atMaxCount = bonds.length >= MAI_BOND_RULES.maxActiveBonds;

    const minPct = remaining > 0 ? Math.min(100, Math.max(0.01, Math.ceil((MAI_BOND_RULES.minIssueThb / remaining) * 10000) / 100)) : 0.01;
    const clampedCapPct = Math.max(minPct, Math.min(100, bondCapPct));
    const amountThb = remaining >= MAI_BOND_RULES.minIssueThb ? Math.max(MAI_BOND_RULES.minIssueThb, bondAmountForCapacityPct(state, clampedCapPct)) : 0;
    const bondQuote = previewCorporateBond(state, bondTerm, amountThb);
    const issueRefusal = checkIssueCorporateBond(state, bondTerm, amountThb);

    const bondBlockedMsg = hasC
      ? tc.stockBondBlockedCaution
      : debtBad
        ? tc.stockBondBlockedDebt
        : atMaxCount
          ? tc.stockBondBlockedMax
          : remaining < MAI_BOND_RULES.minIssueThb
            ? tc.stockBondBlockedCap
            : null;

    const handleIssueBond = () => {
      if (issueRefusal != null) return;
      onStateChange(issueCorporateBond(state, bondTerm, amountThb).state);
    };

    const handleRedeem = (bondId: string) => {
      if (checkRedeemCorporateBond(state, bondId) != null) return;
      onStateChange(redeemCorporateBondEarly(state, bondId).state);
    };

    return (
      <>
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockBondCapTitle}</h2>
          <ul className="sum-list">
            <li className="sum-row">
              <span>{tc.stockBondOutstanding}</span>
              <b>{tc.baht(outstanding)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockBondMaxCap}</span>
              <b>{tc.baht(maxCap)}</b>
            </li>
            <li className="sum-row sum-row--strong">
              <span>{tc.stockBondRemaining}</span>
              <b>{tc.baht(remaining)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockBondListTitle}</span>
              <b>{tc.stockBondSeriesCount(bonds.length, MAI_BOND_RULES.maxActiveBonds)}</b>
            </li>
          </ul>
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockBondIssueTitle}</h2>
          {bondBlockedMsg ? <p className="text-label fin-p stk-cancel-box">{bondBlockedMsg}</p> : null}

          <div className="stk-field">
            <span className="stk-field__label">{tc.stockBondTermLabel}</span>
            <div className="stk-side-row">
              <button
                type="button"
                className={`btn st-btn stk-side-btn ${bondTerm === '3y' ? 'btn-primary' : 'mg-btn--neutral'}`}
                onClick={() => setBondTerm('3y')}
              >
                {tc.stockBondTerm3y}
              </button>
              <button
                type="button"
                className={`btn st-btn stk-side-btn ${bondTerm === '5y' ? 'btn-primary' : 'mg-btn--neutral'}`}
                onClick={() => setBondTerm('5y')}
              >
                {tc.stockBondTerm5y}
              </button>
            </div>
          </div>

          {remaining >= MAI_BOND_RULES.minIssueThb ? (
            <>
              <div className="stk-slider-box">
                <div className="stk-slider-head">
                  <span className="stk-field__label">{tc.stockBondPickLabel}</span>
                  <b className="stk-slider-val">{tc.stockFloatPct(clampedCapPct)}</b>
                </div>
                <DragSlider
                  min={minPct}
                  max={100}
                  step={0.01}
                  value={clampedCapPct}
                  onChange={setBondCapPct}
                  ariaLabel={tc.stockBondPickLabel}
                  minLabel={tc.stockFloatPct(minPct)}
                  maxLabel={tc.stockFloatPct(100)}
                  tone="green"
                  valueText={`${tc.stockFloatPct(clampedCapPct)} ${tc.baht(amountThb)}`}
                />
                <span className="stk-drag-hint">{tc.stockDragHint}</span>
              </div>

              <ul className="sum-list stk-meta-list">
                <li className="sum-row sum-row--strong sum-row--good">
                  <span>{tc.stockBondPrincipalRow}</span>
                  <b>+{tc.baht(bondQuote.principalThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.stockBondCouponRow}</span>
                  <b>{tc.baht(bondQuote.quarterlyCouponThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.stockBondMaturityRow}</span>
                  <b>{content.day.date(calendarDate(bondQuote.maturityDay))}</b>
                </li>
              </ul>
            </>
          ) : null}

          <button
            type="button"
            className="btn mg-btn mg-btn--go fin-btn"
            disabled={issueRefusal != null}
            onClick={handleIssueBond}
          >
            {tc.stockBondIssueBtn(bondQuote.principalThb)}
          </button>
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockBondListTitle}</h2>
          {bonds.length === 0 ? (
            <p className="text-label fin-p">{tc.stockBondListEmpty}</p>
          ) : (
            <div className="stk-bond-list">
              {bonds.map((b) => {
                const red = previewBondRedemption(b);
                const redRefusal = checkRedeemCorporateBond(state, b.bondId);
                const years = b.termId === '5y' ? 5 : 3;
                return (
                  <div key={b.bondId} className={`stk-bond-card ${b.overdueThb > 0 ? 'stk-bond-card--overdue' : ''}`}>
                    <div className="stk-hero__top">
                      <b className="stk-bond-card__title">{tc.stockBondCardTitle(years, b.annualRatePct)}</b>
                      {b.overdueThb > 0 ? <span className="st-tag st-tag--bad">{tc.stockCautionBadge}</span> : null}
                    </div>
                    <ul className="sum-list stk-meta-list">
                      <li className="sum-row">
                        <span>{tc.stockBondCardPrincipal}</span>
                        <b>{tc.baht(b.principalThb)}</b>
                      </li>
                      {b.overdueThb > 0 ? (
                        <li className="sum-row sum-row--bad">
                          <span>{tc.stockBondCardOverdue}</span>
                          <b>{tc.baht(b.overdueThb)}</b>
                        </li>
                      ) : null}
                      {b.nextCouponDay < Number.MAX_SAFE_INTEGER ? (
                        <li className="sum-row">
                          <span>{tc.stockBondCardNextCoupon}</span>
                          <b>{content.day.date(calendarDate(b.nextCouponDay))}</b>
                        </li>
                      ) : null}
                      <li className="sum-row">
                        <span>{tc.stockBondCardMaturity}</span>
                        <b>{content.day.date(calendarDate(b.maturityDay))}</b>
                      </li>
                    </ul>
                    <p className="stk-bond-card__note">{tc.stockBondRedeemFeeNote(red.earlyFeeThb)}</p>
                    <button
                      type="button"
                      className="btn mg-btn mg-btn--stop fin-btn stk-cta"
                      disabled={redRefusal != null}
                      onClick={() => handleRedeem(b.bondId)}
                    >
                      {redRefusal === 'company_cash_short' ? tc.stockBondRedeemShortCash : tc.stockBondRedeemBtn(red.totalPayThb)}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </>
    );
  };

  const renderListedBody = () => {
    if (tab === 'trade') return renderListedTrade();
    if (tab === 'po') return renderListedPo();
    if (tab === 'bonds') return renderListedBonds();
    return renderListedOverview();
  };

  // --- Roadshow ---
  const renderRoadshow = () => {
    const left = roadshowDaysLeft(state);
    const done = Math.max(0, MAI_IPO_RULES.roadshowDays - left);
    const pct = Math.min(100, Math.round((done / MAI_IPO_RULES.roadshowDays) * 100));
    return (
      <section className="info-card fin-card stk-roadshow">
        <h2 className="info-card__title fin-title">{tc.stockRoadshowTitle(sm?.ticker ?? '')}</h2>
        <div className="stk-hero__top">
          <span className="stk-ticker">{sm?.ticker}</span>
          <span className="st-tag st-tag--warn">{tc.stockBadgeRoadshow}</span>
        </div>
        <p className="stk-roadshow__days">{tc.stockRoadshowDaysLeft(left)}</p>
        <div className="fin-bar">
          <div className="fin-bar__fill" style={{ width: `${pct}%` }} />
        </div>
        <ul className="sum-list stk-meta-list">
          {sm?.roadshowEndDay ? (
            <li className="sum-row">
              <span>{tc.stockRoadshowEndDate}</span>
              <b>{content.day.date(calendarDate(sm.roadshowEndDay))}</b>
            </li>
          ) : null}
          <li className="sum-row">
            <span>{tc.stockRoadshowIpoPrice}</span>
            <b>{tc.stockPriceUnit(sm?.ipoPriceThb ?? 0)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.stockRoadshowFloat}</span>
            <b>{tc.stockFloatPct(sm?.ipoFloatPct ?? MAI_IPO_RULES.floatPctMin)}</b>
          </li>
        </ul>
        <p className="text-label fin-p stk-warn-box">{tc.stockRoadshowWarning}</p>
      </section>
    );
  };

  // --- Pre-IPO ---
  const renderPreIpo = () => {
    const pct = Math.round((elig.passedCount / elig.totalCount) * 100);
    return (
      <>
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockChecklistTitle}</h2>
          <div className="stk-hero__top stk-subhead">
            <p className="stk-legal">{companyLegalName(co)}</p>
            <span className={`st-tag ${elig.allPassed ? 'pol-tag--ok' : 'st-tag--warn'}`}>
              {tc.stockChecklistCount(elig.passedCount, elig.totalCount)}
            </span>
          </div>
          <div className="fin-bar">
            <div className="fin-bar__fill" style={{ width: `${pct}%` }} />
          </div>
          {sm?.lastRoadshowCancelledDay ? (
            <p className="text-label fin-p stk-cancel-box">
              {tc.stockRoadshowCancelledNotice(content.day.date(calendarDate(sm.lastRoadshowCancelledDay)), sm.lastRoadshowCancelReason)}
            </p>
          ) : null}
          <div className="stk-req-list">
            {checklistRows.map((row) => (
              <div key={row.id} className="stk-req-row">
                <div className="stk-req-row__main">
                  <b className="stk-req-row__label">{row.label}</b>
                  <span className="stk-req-row__val">{row.value}</span>
                </div>
                <span className={`st-tag ${row.passed ? 'pol-tag--ok' : 'st-tag--bad'}`}>
                  {row.passed ? tc.stockPassTag : tc.stockPendingTag}
                </span>
              </div>
            ))}
          </div>
          {elig.needsBoardVote && !elig.boardApproved && elig.operationalPassed ? (
            <div className="stk-approve-box">
              <button
                type="button"
                className="btn mg-btn mg-btn--go fin-btn"
                disabled={quickApproveRefusal != null}
                onClick={handleQuickApprove}
              >
                {tc.stockQuickApproveBtn}
              </button>
              {quickApproveRefusal === 'low_board_trust' ? (
                <p className="text-label fin-p">{tc.stockQuickApproveNeedTrust(MAI_REQUIREMENTS.boardQuickApproveTrust)}</p>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.stockFilingTitle}</h2>
          <label className="stk-field">
            <span className="stk-field__label">{tc.stockTickerLabel}</span>
            <input
              type="text"
              className="stk-input"
              maxLength={MAI_IPO_RULES.tickerMaxLen}
              value={tickerInput}
              placeholder={tc.stockTickerPlaceholder}
              onChange={(e) => setTickerInput(e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase())}
            />
            {tickerInput.length > 0 && !tickerOk ? <span className="stk-field__err">{tc.stockTickerInvalid}</span> : null}
          </label>

          <div className="stk-slider-box">
            <div className="stk-slider-head">
              <span className="stk-field__label">{tc.stockFloatLabel}</span>
              <b className="stk-slider-val">{tc.stockFloatPct(floatPct)}</b>
            </div>
            <DragSlider
              min={MAI_IPO_RULES.floatPctMin}
              max={MAI_IPO_RULES.floatPctMax}
              step={MAI_IPO_RULES.floatPctStep}
              value={floatPct}
              onChange={setFloatPct}
              ariaLabel={tc.stockFloatLabel}
              minLabel={tc.stockFloatPct(MAI_IPO_RULES.floatPctMin)}
              maxLabel={tc.stockFloatPct(MAI_IPO_RULES.floatPctMax)}
              tone="blue"
              valueText={tc.stockFloatPct(floatPct)}
            />
            <span className="stk-drag-hint">{tc.stockDragHint}</span>
          </div>

          <ul className="sum-list stk-meta-list">
            <li className="sum-row">
              <span>{tc.stockQuotePrice}</span>
              <b>{tc.stockPriceUnit(quote.ipoPriceThb)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockQuoteShares}</span>
              <b>{tc.stockSharesOnly(quote.newShares)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockQuoteGross}</span>
              <b>{tc.baht(quote.grossProceedsThb)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockQuoteFee}</span>
              <b>−{tc.baht(quote.feeThb)}</b>
            </li>
            <li className="sum-row sum-row--strong sum-row--good">
              <span>{tc.stockQuoteNet}</span>
              <b>+{tc.baht(quote.netProceedsThb)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.stockQuoteOwnerAfter}</span>
              <b>{tc.stockFloatPct(quote.ownerShareAfterPct)}</b>
            </li>
          </ul>

          <button
            type="button"
            className="btn mg-btn mg-btn--go fin-btn"
            disabled={submitRefusal != null}
            onClick={handleSubmitIpo}
          >
            {elig.allPassed ? tc.stockSubmitBtn(normalizedTicker) : tc.stockSubmitBlocked}
          </button>
        </section>
        {onExitVictory ? <ExitSaleCard state={state} onStateChange={onStateChange} onExitVictory={onExitVictory} /> : null}
      </>
    );
  };

  const headingTitle = isSetListed(state) ? content.setExit.setHeading : tc.stockHeading;

  return (
    <div className="shell">
      <GameHeader title={headingTitle} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tc.hqBack}`} />
      <main className="shell__body shell__body--fixed shell__body--compact corp-ui corp-stock">
        {status === 'listed' ? (
          <div className="stk-tabs" role="tablist" aria-label={headingTitle}>
            {(
              [
                ['overview', tc.stockTabOverview],
                ['trade', tc.stockTabTrade],
                ['po', tc.stockTabPo],
                ['bonds', tc.stockTabBonds],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={`stk-tab ${tab === id ? 'stk-tab--on' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}
        <div className="scroll-frame fin-frame">
          {status === 'listed' ? renderListedBody() : status === 'roadshow' ? renderRoadshow() : renderPreIpo()}
        </div>
      </main>
    </div>
  );
}

/** Crisp SVG line chart for 30-day / 90-day share price history. */
function StockPriceChart({ prices }: { prices: number[] }) {
  const tc = content.company;
  const pts = prices.length > 0 ? prices : [0];
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || Math.max(1, max * 0.1);
  const up = pts[pts.length - 1] >= pts[0];
  const stroke = up ? '#1f7a3e' : '#c62828';
  const fill = up ? 'rgba(31, 122, 62, 0.14)' : 'rgba(198, 40, 40, 0.14)';

  const w = 320;
  const h = 128;
  const padX = 8;
  const padY = 12;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  const coords = pts.map((p, i) => {
    const x = pts.length === 1 ? padX + plotW / 2 : padX + (i / (pts.length - 1)) * plotW;
    const y = padY + (1 - (p - min) / span) * plotH;
    return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as const;
  });
  const line = coords.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `${coords[0][0]},${h - padY} ${line} ${coords[coords.length - 1][0]},${h - padY}`;

  return (
    <div className="stk-chart">
      <div className="stk-chart__bounds">
        <span>
          {tc.stockChartHigh}: <b>{tc.stockPriceUnit(max)}</b>
        </span>
        <span>
          {tc.stockChartLow}: <b>{tc.stockPriceUnit(min)}</b>
        </span>
      </div>
      <svg className="stk-chart__svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={tc.stockChartTitle}>
        <line x1={padX} y1={padY} x2={w - padX} y2={padY} stroke="#d9cdb8" strokeDasharray="3 3" />
        <line x1={padX} y1={h / 2} x2={w - padX} y2={h / 2} stroke="#d9cdb8" strokeDasharray="3 3" />
        <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="#d9cdb8" />
        <polygon points={area} fill={fill} />
        <polyline points={line} fill="none" stroke={stroke} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {coords.length > 0 ? (
          <circle cx={coords[coords.length - 1][0]} cy={coords[coords.length - 1][1]} r="3.5" fill={stroke} />
        ) : null}
      </svg>
    </div>
  );
}
