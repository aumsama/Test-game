import { useEffect, useMemo, useState } from 'react';
import { content } from '../../content';
import {
  decodePeriodKey,
  periodChangePct,
  periodMarginPct,
  periodSeries,
  type PeriodEntry,
} from '../../engine';
import type { GameState, PeriodKind } from '../../state';
import { GameHeader } from '../components/GameHeader';

interface PeriodReportScreenProps {
  state: GameState;
  initialKind?: PeriodKind;
  initialKey?: number;
  onBack: () => void;
}

const CHART_WINDOW: Record<PeriodKind, number> = {
  month: 6,
  quarter: 4,
  year: 5,
};

/**
 * Monthly, quarterly, and yearly financial performance report screen (AUM2-CHG-212).
 * Accessible from Day 1 (even before incorporating a company) via FinanceScreen, CompanyReportScreen,
 * and month-end closing cards in DaySummaryScreen.
 */
export function PeriodReportScreen({
  state,
  initialKind = 'month',
  initialKey,
  onBack,
}: PeriodReportScreenProps) {
  const tp = content.periodReports;
  const [kind, setKind] = useState<PeriodKind>(initialKind);
  const series = useMemo(() => periodSeries(state, kind), [state, kind]);

  const [selectedKey, setSelectedKey] = useState<number | null>(() => {
    if (initialKey != null) return initialKey;
    return null;
  });

  // Keep selectedKey valid whenever the user switches tabs (month / quarter / year).
  useEffect(() => {
    if (series.length === 0) {
      setSelectedKey(null);
      return;
    }
    if (selectedKey != null && series.some((e) => e.record.key === selectedKey)) return;
    setSelectedKey(series[series.length - 1].record.key);
  }, [series, selectedKey]);

  const activeIdx = useMemo(() => {
    if (series.length === 0) return -1;
    const found = selectedKey != null ? series.findIndex((e) => e.record.key === selectedKey) : -1;
    return found >= 0 ? found : series.length - 1;
  }, [series, selectedKey]);

  const active: PeriodEntry | null = activeIdx >= 0 ? series[activeIdx] : null;
  const prev: PeriodEntry | null = activeIdx > 0 ? series[activeIdx - 1] : null;

  const chartSlice = useMemo(() => {
    const win = CHART_WINDOW[kind];
    if (series.length <= win) return series;
    const end = Math.min(series.length, Math.max(win, activeIdx + 1));
    return series.slice(end - win, end);
  }, [series, kind, activeIdx]);

  const chartMax = useMemo(() => {
    let hi = 1;
    for (const item of chartSlice) {
      hi = Math.max(hi, item.record.revenueThb, Math.abs(item.record.netProfitThb));
    }
    return hi;
  }, [chartSlice]);

  const handleSelectKind = (next: PeriodKind) => {
    setKind(next);
    setSelectedKey(null);
  };

  const renderOverview = (entry: PeriodEntry) => {
    const r = entry.record;
    const profitPct = periodChangePct(r.netProfitThb, prev?.record.netProfitThb);
    const revPct = periodChangePct(r.revenueThb, prev?.record.revenueThb);
    const margin = periodMarginPct(r);
    const profitTone = r.netProfitThb > 0 ? 'prep-kpi-box--good' : r.netProfitThb < 0 ? 'prep-kpi-box--bad' : '';

    const deltaText = (pct: number | null) =>
      pct == null ? tp.compareFirst : pct > 0 ? tp.compareUp(pct) : pct < 0 ? tp.compareDown(pct) : tp.compareFlat;
    const deltaClass = (pct: number | null) =>
      pct == null || pct === 0 ? 'prep-delta--flat' : pct > 0 ? 'prep-delta--up' : 'prep-delta--down';

    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tp.overviewTitle}</h2>

        <div className="prep-kpi-grid">
          <div className="prep-kpi-box">
            <span className="prep-kpi-label">{tp.revenueLabel}</span>
            <b className="prep-kpi-val">{tp.baht(r.revenueThb)}</b>
            <span className={`prep-delta ${deltaClass(revPct)}`}>{deltaText(revPct)}</span>
          </div>
          <div className={`prep-kpi-box ${profitTone}`}>
            <span className="prep-kpi-label">{tp.netProfitLabel}</span>
            <b className="prep-kpi-val">{tp.signedBaht(r.netProfitThb)}</b>
            <span className={`prep-delta ${deltaClass(profitPct)}`}>{deltaText(profitPct)}</span>
          </div>
        </div>

        <ul className="sum-list">
          <li className="sum-row">
            <span>{tp.marginLabel}</span>
            <b className={r.netProfitThb < 0 ? 'fin-warn' : 'fin-good'}>{tp.marginValue(margin)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.daysOpenLabel}</span>
            <b>{tp.daysOpenValue(r.daysOpen, r.daysRecorded)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.unitsSoldLabel}</span>
            <b>{tp.unitsSoldValue(r.unitsSold)}</b>
          </li>
        </ul>
      </section>
    );
  };

  const renderChart = () => {
    if (chartSlice.length === 0) return null;
    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tp.chartTitle[kind]}</h2>

        <div className="prep-chart" role="list" aria-label={tp.chartTitle[kind]}>
          {chartSlice.map((item) => {
            const r = item.record;
            const revH = Math.max(4, Math.round((r.revenueThb / chartMax) * 82));
            const profH = Math.max(4, Math.round((Math.abs(r.netProfitThb) / chartMax) * 82));
            const selected = active?.record.key === r.key;
            const decoded = decodePeriodKey(kind, r.key);
            return (
              <button
                key={r.key}
                type="button"
                className={`prep-bar-col ${selected ? 'prep-bar-col--on' : ''}`}
                aria-pressed={selected}
                onClick={() => setSelectedKey(r.key)}
              >
                <span className="prep-bar-val">{tp.shortBaht(r.netProfitThb)}</span>
                <span className="prep-bar-pair" aria-hidden="true">
                  <span className="prep-bar prep-bar--rev" style={{ height: `${revH}px` }} />
                  <span
                    className={`prep-bar ${r.netProfitThb < 0 ? 'prep-bar--loss' : 'prep-bar--profit'}`}
                    style={{ height: `${profH}px` }}
                  />
                </span>
                <span className="prep-bar-lbl">{tp.periodShortLabel(kind, decoded)}</span>
              </button>
            );
          })}
        </div>

        <div className="prep-legend">
          <span className="prep-legend-item">
            <span className="prep-legend-dot prep-legend-dot--rev" />
            {tp.chartLegendRev}
          </span>
          <span className="prep-legend-item">
            <span className="prep-legend-dot prep-legend-dot--profit" />
            {tp.chartLegendProfit}
          </span>
          <span className="prep-legend-item">
            <span className="prep-legend-dot prep-legend-dot--loss" />
            {tp.chartLegendLoss}
          </span>
        </div>
        {chartSlice.length > 1 ? <span className="prep-chart-hint">{tp.chartHint}</span> : null}
      </section>
    );
  };

  const renderBreakdown = (entry: PeriodEntry) => {
    const r = entry.record;
    const managedRev = r.managedRevenueThb ?? 0;
    const managedProfit = r.managedProfitThb ?? 0;
    const ownedRev = Math.max(0, r.revenueThb - managedRev);
    const shopRev = Math.max(0, ownedRev - r.deliveryRevenueThb);
    // Periods recorded before the tax was kept: what the rows above do not explain is the tax taken from net profit.
    const taxThb =
      r.incomeTaxThb ??
      Math.max(0, ownedRev + managedProfit - r.cogsThb - r.wasteThb - r.operatingExpenseThb - r.financeCostThb - r.netProfitThb);

    return (
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tp.breakdownTitle}</h2>
        <ul className="sum-list">
          <li className="sum-row">
            <span>{tp.shopRevenueRow}</span>
            <b>{tp.baht(shopRev)}</b>
          </li>
          {r.deliveryRevenueThb > 0 ? (
            <li className="sum-row">
              <span>{tp.deliveryRevenueRow}</span>
              <b>{tp.baht(r.deliveryRevenueThb)}</b>
            </li>
          ) : null}
          {managedRev > 0 ? (
            <>
              <li className="sum-row">
                <span>{tp.managedRevenueRow}</span>
                <b>{tp.baht(managedRev)}</b>
              </li>
              <li className="sum-row">
                <span>{tp.managedProfitRow}</span>
                <b className={managedProfit < 0 ? 'fin-warn' : 'fin-good'}>{tp.signedBaht(managedProfit)}</b>
              </li>
            </>
          ) : null}
          <li className="sum-row">
            <span>{tp.cogsRow}</span>
            <b>−{tp.baht(r.cogsThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.wasteRow}</span>
            <b>−{tp.baht(r.wasteThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.opExRow}</span>
            <b>−{tp.baht(r.operatingExpenseThb)}</b>
          </li>
          {r.financeCostThb > 0 ? (
            <li className="sum-row">
              <span>{tp.financeCostRow}</span>
              <b>−{tp.baht(r.financeCostThb)}</b>
            </li>
          ) : null}
          {taxThb !== 0 ? (
            <li className="sum-row">
              <span>{tp.incomeTaxRow}</span>
              <b>{taxThb > 0 ? '−' : '+'}{tp.baht(Math.abs(taxThb))}</b>
            </li>
          ) : null}
          <li className={`sum-row sum-row--strong ${r.netProfitThb < 0 ? 'sum-row--bad' : 'sum-row--good'}`}>
            <span>{tp.netProfitLabel}</span>
            <b>{tp.signedBaht(r.netProfitThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.debtPaidRow}</span>
            <b>{tp.baht(r.debtPaidThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.endCashRow}</span>
            <b className="fin-hl">{tp.baht(r.endCashThb)}</b>
          </li>
          <li className="sum-row">
            <span>{tp.endBranchesRow}</span>
            <b>{tp.endBranchesValue(r.endOwnedBranches, r.endManagedBranches ?? 0)}</b>
          </li>
        </ul>
      </section>
    );
  };

  return (
    <div className="shell">
      <GameHeader title={tp.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tp.back}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="prep-tabs" role="tablist" aria-label={tp.heading}>
          {(['month', 'quarter', 'year'] as const).map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={kind === id}
              className={`prep-tab ${kind === id ? 'prep-tab--on' : ''}`}
              onClick={() => handleSelectKind(id)}
            >
              {tp.tabs[id]}
            </button>
          ))}
        </div>

        <div className="scroll-frame fin-frame">
          {!active ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{tp.emptyTitle}</h2>
              <p className="text-label fin-p">{tp.emptyBody}</p>
            </section>
          ) : (
            <>
              <div className="prep-nav-card">
                <button
                  type="button"
                  className="prep-nav-btn"
                  aria-label={tp.prevPeriod}
                  disabled={activeIdx <= 0}
                  onClick={() => setSelectedKey(series[activeIdx - 1].record.key)}
                >
                  ‹
                </button>
                <div className="prep-nav-mid">
                  <span className="prep-nav-title">{tp.periodLabel(kind, decodePeriodKey(kind, active.record.key))}</span>
                  <span className={`prep-status-pill ${active.inProgress ? 'prep-status-pill--live' : 'prep-status-pill--closed'}`}>
                    {active.inProgress ? tp.statusInProgress : tp.statusClosed}
                  </span>
                </div>
                <button
                  type="button"
                  className="prep-nav-btn"
                  aria-label={tp.nextPeriod}
                  disabled={activeIdx >= series.length - 1}
                  onClick={() => setSelectedKey(series[activeIdx + 1].record.key)}
                >
                  ›
                </button>
              </div>

              {renderOverview(active)}
              {renderChart()}
              {renderBreakdown(active)}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
