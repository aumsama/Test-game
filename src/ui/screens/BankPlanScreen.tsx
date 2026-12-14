import { useMemo, useState } from 'react';
import { content } from '../../content';
import { AssetPlaceholder } from '../components/AssetPlaceholder';
import { DialogueBox } from '../components/DialogueBox';
import type { GenderId } from '../characters';
import {
  LOAN_PLAN_OPTIONS,
  type LoanPlanYears,
} from '../stubs/startingTraitsSurvey';
import { assetUrl } from '../assetUrl';

interface BankPlanScreenProps {
  playerName: string;
  gender: GenderId;
  onConfirmed: (years: LoanPlanYears) => void;
}

type Phase = 'tap1' | 'choose' | 'tap5' | 'tap6';

const PRINCIPAL = 5_000_000;
const ANNUAL_RATE = 0.15;

function formatThb(value: number): string {
  return value.toLocaleString('th-TH');
}

/** Interest on a declining balance with a fixed daily principal ≈ P × r × years / 2. */
function approxTotalInterest(years: number): number {
  return Math.round((PRINCIPAL * ANNUAL_RATE * years) / 2 / 10_000) * 10_000;
}

function PlanDocument({
  playerName,
  index,
  onPrev,
  onNext,
  onConfirm,
}: {
  playerName: string;
  index: number;
  onPrev: () => void;
  onNext: () => void;
  onConfirm: () => void;
}) {
  const t = content.bank;
  const d = t.planDoc;
  const plan = LOAN_PLAN_OPTIONS[index];
  const total = LOAN_PLAN_OPTIONS.length;
  const rows: [string, string][] = [
    [d.borrowerLabel, playerName],
    [d.principalLabel, d.principalValue],
    [d.rateLabel, d.rateValue],
    [d.termLabel, d.termValue(plan.years)],
    [d.dailyPrincipalLabel, d.baht(formatThb(plan.principalPerDayApprox))],
    [d.firstDayLabel, d.baht(formatThb(plan.firstDayBurdenApprox))],
    [d.totalInterestLabel, d.baht(formatThb(approxTotalInterest(plan.years)))],
  ];

  return (
    <section className="plan-doc-screen" aria-label={d.title}>
      <article className="plan-doc" key={plan.years}>
        <header className="plan-doc__head">
          <div className="plan-doc__office">{d.office}</div>
          <h2 className="plan-doc__title">{d.title}</h2>
          <div className="plan-doc__page">{d.pageOf(index + 1, total)}</div>
        </header>

        <div className="plan-doc__term">{d.termValue(plan.years)}</div>

        <dl className="plan-doc__table">
          {rows.map(([label, value]) => (
            <div key={label} className="plan-doc__row">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <h3 className="plan-doc__subhead">{d.explainHeading}</h3>
        <p className="plan-doc__text">{d.explainPlan[plan.years]}</p>
        <p className="plan-doc__text">{d.explainGeneral}</p>
        <p className="plan-doc__note">{d.lateFee}</p>
      </article>

      <div className="plan-doc__nav">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={index === 0}
          aria-label={d.prev}
          onClick={onPrev}
        >
          ‹
        </button>
        <button type="button" className="btn btn-primary plan-doc__confirm" onClick={onConfirm}>
          {t.confirmPlan}
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={index === total - 1}
          aria-label={d.next}
          onClick={onNext}
        >
          ›
        </button>
      </div>
    </section>
  );
}

export function BankPlanScreen({ playerName, onConfirmed }: BankPlanScreenProps) {
  const t = content.bank;
  const [phase, setPhase] = useState<Phase>('tap1');
  const [page, setPage] = useState(0);
  const [years, setYears] = useState<LoanPlanYears | null>(null);

  const dialogue = useMemo(() => {
    switch (phase) {
      case 'tap1':
        return { speaker: t.officerName, body: t.tap1(playerName), next: 'choose' as Phase };
      case 'tap5':
        return {
          speaker: t.officerName,
          body: t.tap5(playerName, years ?? 5),
          next: 'tap6' as Phase,
        };
      case 'tap6':
        return { speaker: playerName, body: t.tap6, next: null };
      default:
        return null;
    }
  }, [phase, playerName, t, years]);

  if (phase === 'choose') {
    return (
      <main className="screen screen--fixed screen--plan-doc">
        <PlanDocument
          playerName={playerName}
          index={page}
          onPrev={() => setPage((p) => Math.max(0, p - 1))}
          onNext={() => setPage((p) => Math.min(LOAN_PLAN_OPTIONS.length - 1, p + 1))}
          onConfirm={() => {
            setYears(LOAN_PLAN_OPTIONS[page].years);
            setPhase('tap5');
          }}
        />
      </main>
    );
  }

  return (
    <main className="screen screen--scene">
      <div className="scene-stage">
        <AssetPlaceholder
          className="scene-stage__bg"
          imageCode={t.imageCode}
          label={t.imageCode}
        />
        <img
          className="scene-stage__photo"
          src={assetUrl(`${t.imageCode}.webp`)}
          alt=""
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      </div>

      {dialogue ? (
        <DialogueBox
          speaker={dialogue.speaker}
          body={dialogue.body}
          onAdvance={
            dialogue.next
              ? () => setPhase(dialogue.next!)
              : years != null
                ? () => onConfirmed(years)
                : undefined
          }
        />
      ) : null}
    </main>
  );
}
