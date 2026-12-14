import { useState } from 'react';
import { content } from '../../content';
import { calendarDate } from '../../engine';
import type { DayReport, GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { analysisHistory, analysisMargin, analysisMissed } from './businessAnalysisData';

interface Props {
  report: DayReport;
  state: GameState;
  menuNames: Record<string, string>;
  initialPick: string;
  onBack: () => void;
}

/** Read-only analysis of the completed day. No changes to the simulation or save. */
export function BusinessAnalysisScreen({ report, state, menuNames, initialPick, onBack }: Props) {
  const t = content.day;
  const a = t.analysis;
  const [pick, setPick] = useState(initialPick);
  const branch = report.branches?.find((b) => b.branchId === pick);
  const r = branch ?? report;
  const profit = branch ? branch.operatingProfitThb : report.netProfitThb;
  // Company net profit may include other income from managed units and subsidiaries; do not divide by own-shop sales.
  const useOperatingMargin = Boolean(branch || report.owner || report.companyNetProfitThb != null);
  const margin = analysisMargin(useOperatingMargin ? r.operatingProfitThb : profit, r.revenueThb);
  const history = analysisHistory(state.ledger, report);
  const prev = history.find((h) => h.day === report.day - 1);
  const missed = analysisMissed(r);
  const reasons = [
    [a.stockOut, missed.stock], [a.noSeat, missed.seats], [a.capacity, missed.capacity], [a.failed, missed.failed],
  ] as const;
  const hasMissed = reasons.some(([, count]) => count > 0);
  const products = [...r.products].filter((p) => p.units > 0).sort((x, y) => y.revenueThb - x.revenueThb);
  const branches = [...(report.branches ?? [])].sort((x, y) => y.operatingProfitThb - x.operatingProfitThb);
  const signed = (value: number) => <b className={value > 0 ? 'fin-good' : value < 0 ? 'fin-warn' : undefined}>{t.signedBaht(value)}</b>;
  const percent = (value: number) => `${value.toFixed(1)}%`;
  const unitBranch = branch ? [state.branch, ...(state.otherBranches ?? [])].find((b) => b.branchId === branch.branchId) : !report.branches ? state.branch : undefined;
  const unit = unitBranch ? content.business.unit[unitBranch.businessTypeId] ?? 'ชุด' : a.mixedUnit;
  return (
    <main className="screen screen--fixed screen--head screen--compact day-summary business-analysis">
      <GameHeader title={a.heading} cashThb={state.cashThb} state={state} onBack={onBack} />
      <div className="scroll-frame sum-frame">
        {branches.length > 1 ? (
          <label className="sum-pick">
            <span className="sum-pick__label">{content.branches.pickBranch}</span>
            <select className="sum-pick__select" value={branch?.branchId ?? 'all'} onChange={(e) => setPick(e.target.value)}>
              <option value="all">{content.branches.allTogether}</option>
              {branches.map((b) => <option key={b.branchId} value={b.branchId}>{b.shopName ?? b.branchId}</option>)}
            </select>
          </label>
        ) : null}
        <section className="info-card">
          <h2 className="info-card__title">{t.date(calendarDate(report.day))}</h2>
          <ul className="sum-list">
            <li className="sum-row"><span>{t.revenue}</span><b>{t.baht(r.revenueThb)}</b></li>
            {!branch && prev?.revenueThb != null ? <li className="sum-row"><span>{a.revenueChange}</span>{signed(r.revenueThb - prev.revenueThb)}</li> : null}
            <li className="sum-row"><span>{t.cogs}</span><b>{t.baht(r.cogsThb)}</b></li>
            <li className="sum-row"><span>{a.otherOperatingCosts}</span><b>{t.baht(r.operatingCostThb - r.cogsThb)}</b></li>
            {!branch && useOperatingMargin ? <li className="sum-row"><span>{t.operatingProfit}</span>{signed(r.operatingProfitThb)}</li> : null}
            <li className="sum-row sum-row--strong"><span>{branch ? t.operatingProfit : t.netProfit}</span>{signed(profit)}</li>
            {!branch && prev?.netProfitThb != null ? <li className="sum-row"><span>{a.profitChange}</span>{signed(profit - prev.netProfitThb)}</li> : null}
            {margin != null ? <li className="sum-row"><span>{useOperatingMargin ? a.operatingMargin : a.netMargin}</span><b>{percent(margin)}</b></li> : null}
          </ul>
        </section>
        {hasMissed ? (
          <section className="info-card">
            <h2 className="info-card__title">{a.missedTitle}</h2>
            <ul className="sum-list">{reasons.filter(([, count]) => count > 0).map(([label, count]) => (
              <li key={label} className="sum-row"><span>{label}</span><b className="fin-warn">{t.units(count, unit)}</b></li>
            ))}</ul>
          </section>
        ) : null}
        {products.length > 0 ? (
          <section className="info-card">
            <h2 className="info-card__title">{a.topMenus}</h2>
            <ul className="sum-list">{products.slice(0, 3).map((p) => (
              <li key={p.productId} className="sum-row"><span>{menuNames[p.productId] ?? p.productId}</span><b>{t.baht(p.revenueThb)}</b></li>
            ))}</ul>
          </section>
        ) : null}
        {!branch && history.length > 1 ? (
          <section className="info-card">
            <h2 className="info-card__title">{a.historyTitle}</h2>
            <table className="analysis-table">
              <thead><tr><th scope="col">{t.dateLabel}</th><th scope="col">{t.revenue}</th><th scope="col">{a.netProfitShort}</th></tr></thead>
              <tbody>{history.map((h) => <tr key={h.day}>
                <th scope="row">{t.date(calendarDate(h.day))}</th>
                <td>{h.revenueThb == null ? '—' : t.num(h.revenueThb)}</td>
                <td className={h.netProfitThb == null ? undefined : h.netProfitThb < 0 ? 'fin-warn' : h.netProfitThb > 0 ? 'fin-good' : undefined}>{h.netProfitThb == null ? '—' : t.signed(h.netProfitThb)}</td>
              </tr>)}</tbody>
            </table>
          </section>
        ) : null}
        {!branch && branches.length > 1 ? (
          <section className="info-card">
            <h2 className="info-card__title">{a.branchProfit}</h2>
            <ul className="sum-list">{branches.map((b) => (
              <li className="sum-row" key={b.branchId}>
                <button className="sum-rank__btn" type="button" onClick={() => setPick(b.branchId)}><span>{b.shopName ?? b.branchId}</span>{signed(b.operatingProfitThb)}</button>
              </li>
            ))}</ul>
          </section>
        ) : null}
      </div>
    </main>
  );
}
