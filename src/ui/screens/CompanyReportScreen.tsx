import { useMemo, useState } from 'react';
import { content } from '../../content';
import { branchCount, calendarDate, companyMonthKey, problemBranches, type BranchProblem } from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { WeekButton } from '../components/WeekButton';

interface CompanyReportScreenProps {
  state: GameState;
  onBack: () => void;
  /** AUM2-CHG-151: play 7 days at once. */
  onSkipWeek: () => void;
  /** AUM2-CHG-212: open monthly/quarterly/yearly financial summary history. */
  onPeriodReport?: () => void;
}

const PAGE = 30;

/**
 * รายงานบริษัท (AUM2-CHG-150, design v4 part 6): sales, costs and profit of the latest closing and of the month so
 * far, the company's value, and only the branches with a problem, searchable by name.
 */
export function CompanyReportScreen({ state, onBack, onSkipWeek, onPeriodReport }: CompanyReportScreenProps) {
  const tc = content.company;
  const tp = content.periodReports;
  const co = state.company!;
  const report = state.lastReport ?? null;
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const problems = useMemo(() => problemBranches(state), [state]);
  const visible = useMemo(() => {
    const q = query.trim();
    return problems.filter((p) => !q || p.shopName.includes(q));
  }, [problems, query]);
  const date = (day: number) => content.day.date(calendarDate(day));
  const dayProfit = report?.companyNetProfitThb ?? null;
  const month = report && co.month && co.month.key === companyMonthKey(report.day) ? co.month : null;

  return (
    <div className="shell">
      <GameHeader title={tc.reportHeading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tc.policyBack}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          <section className="info-card fin-card">
            <WeekButton state={state} onRun={onSkipWeek} />
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.reportDay} {report ? <span className="fin-meta">{date(report.day)}</span> : null}
            </h2>
            {report && dayProfit != null ? (
              <Figures revenue={report.revenueThb} profit={dayProfit} />
            ) : (
              <p className="info-card__empty">{tc.reportNoDay}</p>
            )}
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.reportMonth} {report && month ? <span className="fin-meta">{tc.reportMonthTo(date(report.day))}</span> : null}
            </h2>
            {month ? <Figures revenue={month.revenueThb} profit={month.profitThb} /> : <p className="info-card__empty">{tc.reportNoDay}</p>}
            {onPeriodReport ? (
              <button type="button" className="prep-entry-btn" onClick={onPeriodReport}>
                {tp.entryBtn}
              </button>
            ) : null}
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.reportValue} <span className="fin-meta">{tc.valuedOn(date(co.valuation.day))}</span>
            </h2>
            <ul className="sum-list">
              <li className="sum-row sum-row--strong">
                <span>{tc.reportValue}</span>
                <b>{tc.baht(co.valuation.valueThb)}</b>
              </li>
            </ul>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.reportProblems} <span className="fin-meta">{tc.reportProblemCount(problems.length, branchCount(state))}</span>
            </h2>
            {problems.length > 3 ? (
              <input className="bl-search" value={query} placeholder={tc.policySearch} onChange={(e) => setQuery(e.target.value)} />
            ) : null}
            {problems.length === 0 ? <p className="text-label fin-p fin-hl">{tc.reportNoProblems}</p> : null}
            {problems.length > 0 && visible.length === 0 ? <p className="info-card__empty">{tc.policyNoMatch}</p> : null}
            <div className="pol-list">
              {visible.slice(0, shown).map((p) => (
                <div key={p.branchId} className="rep-row">
                  <span className="rep-row__main">
                    <span className="rep-row__name">{p.shopName}</span>
                    <span className="rep-row__tags">
                      {p.problems.map((x) => (
                        <span key={x} className="st-tag st-tag--bad">
                          {tc.problem[x as BranchProblem]}
                        </span>
                      ))}
                    </span>
                  </span>
                  {p.profitThb != null ? (
                    <b className={`rep-row__profit ${p.profitThb < 0 ? 'rep-row__profit--bad' : ''}`}>{tc.signedBaht(p.profitThb)}</b>
                  ) : null}
                </div>
              ))}
            </div>
            {visible.length > shown ? (
              <button type="button" className="btn btn-secondary bl-more" onClick={() => setShown((n) => n + PAGE)}>
                {tc.policyShowMore(Math.min(PAGE, visible.length - shown))}
              </button>
            ) : null}
          </section>
        </div>
      </main>
    </div>
  );
}

function Figures({ revenue, profit }: { revenue: number; profit: number }) {
  const tc = content.company;
  return (
    <ul className="sum-list">
      <li className="sum-row">
        <span>{tc.reportSales}</span>
        <b>{tc.baht(revenue)}</b>
      </li>
      <li className="sum-row">
        <span>{tc.reportCosts}</span>
        <b>{tc.baht(revenue - profit)}</b>
      </li>
      <li className={`sum-row sum-row--strong ${profit < 0 ? 'sum-row--bad' : 'sum-row--good'}`}>
        <span>{tc.reportProfit}</span>
        <b>{tc.signedBaht(profit)}</b>
      </li>
    </ul>
  );
}
