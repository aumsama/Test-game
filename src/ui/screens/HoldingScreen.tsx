import { useMemo, useState } from 'react';
import { HOLDING_RULES } from '../../config';
import { content } from '../../content';
import {
  applyHolding,
  boardVoteWaitDaysLeft,
  previewCorporateBoardVote,
  calendarDate,
  holdingApplyBlocks,
  holdingBrandCount,
  holdingFeeQuoteThb,
  holdingMonthlyFeeThb,
  holdingOf,
  holdingPurchasingDiscountPct,
  holdingSubsidiaries,
  isSetListed,
  nextBoardMeetingDay,
} from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { HelpTip } from '../components/HelpTip';

interface HoldingScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

const tr = () => content.holding;
const baht = (v: number) => `${Math.round(v).toLocaleString('th-TH')} บาท`;

function RuleRow({ ok, label }: { ok: boolean; label: string }) {
  const c = tr();
  return (
    <li className="sum-row cert-crit">
      <span>{label}</span>
      <b className={ok ? 'fin-good' : 'fin-warn'}>{ok ? c.met : c.notMet}</b>
    </li>
  );
}

/** Holding company screen from the head office (AUM2-CHG-219). */
export function HoldingScreen({ state, onStateChange, onBack }: HoldingScreenProps) {
  const c = tr();
  const [notice, setNotice] = useState<string | null>(null);
  const h = holdingOf(state);
  const brands = holdingBrandCount(state);
  const fee = holdingFeeQuoteThb(state);
  const blocks = holdingApplyBlocks(state);
  const subs = useMemo(() => holdingSubsidiaries(state), [state]);
  const vote = previewCorporateBoardVote(state, 'holding_restructure');
  const hasYesterday = state.lastReport != null;
  const status = h?.status ?? 'none';
  const canApply = !h || h.status === 'rejected';
  const tone = status === 'active' ? 'ok' : status === 'none' ? 'none' : status === 'rejected' ? 'bad' : 'warn';

  const apply = () => {
    onStateChange(applyHolding(state).state);
    setNotice(c.appliedNotice(fee, HOLDING_RULES.restructure.days));
  };

  let line: { text: string; tone: string } | null = null;
  if (h?.status === 'restructuring') {
    line = { text: c.restructuringLine(Math.max(0, h.readyDay - state.day)), tone: 'cert-line--info' };
  } else if (h?.status === 'awaiting_vote') {
    line = { text: c.awaitingLine(content.day.date(calendarDate(nextBoardDayOf(state.day)))), tone: 'cert-line--info' };
  } else if (h?.status === 'active' && h.establishedDay != null) {
    line = { text: c.activeLine(content.day.date(calendarDate(h.establishedDay))), tone: 'cert-line--ok' };
  } else if (h?.status === 'rejected') {
    line = {
      text: h.rejectedReason === 'board' ? c.rejectedBoard(h.yesCount ?? 0, h.memberCount ?? 0, boardVoteWaitDaysLeft(state, 'holding_restructure')) : c.rejectedConditions,
      tone: 'cert-line--bad',
    };
  }

  return (
    <div className="shell">
      <GameHeader title={c.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${c.backLabel}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          {notice ? <div className="rma-ok-box">{notice}</div> : null}

          <section className="info-card fin-card cert-card">
            <h2 className="info-card__title fin-title">
              <span>{c.heading}</span>
              <span className={`cert-tag cert-tag--${tone}`}>{c.status[status]}</span>
            </h2>
            <p className="cert-note">{c.intro}</p>
            <ul className="sum-list">
              <li className="sum-row">
                <span className="fin-withhelp">
                  {c.feeLabel}
                  <HelpTip title={c.feeHelpTitle} lines={c.feeHelp} />
                </span>
                <b>{c.feeVal(fee, HOLDING_RULES.restructure.days)}</b>
              </li>
              <li className="sum-row">
                <span>{c.monthlyLabel}</span>
                <b>{c.monthlyVal(holdingMonthlyFeeThb(state), brands)}</b>
              </li>
            </ul>
            <div className="cert-effect">
              <b>{c.effectLabel}</b> {c.effectPurchase}
              {h?.status === 'active' ? ` (${holdingPurchasingDiscountPct(state)}%)` : ''}
            </div>
            {line ? <div className={`cert-line ${line.tone}`}>{line.text}</div> : null}
            {h?.status === 'restructuring' || h?.status === 'awaiting_vote' ? (
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{c.passChanceLabel}</span>
                  <b>{c.passChanceVal(vote.passChancePct, vote.members.length)}</b>
                </li>
              </ul>
            ) : null}
            {canApply ? (
              <>
                <h3 className="cert-sub">{c.rulesTitle}</h3>
                <ul className="sum-list">
                  <RuleRow ok={isSetListed(state)} label={c.ruleSet} />
                  <RuleRow ok={brands >= HOLDING_RULES.unlock.minBrands} label={c.ruleBrands(brands, HOLDING_RULES.unlock.minBrands)} />
                  <RuleRow ok={state.cashThb >= fee} label={c.ruleCash(fee)} />
                </ul>
                {blocks.includes('day_running') ? (
                  <div className="cert-need">
                    <span className="cert-need__item">{c.block.day_running}</span>
                  </div>
                ) : null}
                <button type="button" className="rma-btn-green" disabled={blocks.length > 0} onClick={apply}>
                  {c.applyBtn(fee)}
                </button>
              </>
            ) : null}
          </section>

          <section className="info-card fin-card cert-card">
            <h2 className="info-card__title fin-title">
              <span>{h?.status === 'active' ? c.subsTitle : c.subsPreview}</span>
              <HelpTip title={c.subsHelpTitle} lines={c.subsHelp} />
            </h2>
            {subs.length === 0 ? <p className="hq-empty">{c.subsEmpty}</p> : null}
            {subs.map((s) => (
              <div key={s.brandKey} className="cert-brand">
                <div className="cert-brand__head">
                  <span className="cert-brand__name">{s.nameTh}</span>
                  {s.origin === 'acquired' ? <span className="cert-tag cert-tag--none">{c.subsAcquired}</span> : null}
                </div>
                <div className="hold-counts">
                  <span>{c.subsOwn(s.ownBranches)}</span>
                  {s.managedBranches > 0 ? <span>{c.subsManaged(s.managedBranches)}</span> : null}
                  {s.franchiseBranches > 0 ? <span>{c.subsFranchise(s.franchiseBranches)}</span> : null}
                </div>
                {hasYesterday ? (
                  <ul className="sum-list">
                    <li className="sum-row">
                      <span>{c.subsSales}</span>
                      <b>{baht(s.revenueThb)}</b>
                    </li>
                    <li className="sum-row">
                      <span>{c.subsProfit}</span>
                      <b className={s.profitThb < 0 ? 'fin-warn' : 'fin-good'}>{baht(s.profitThb)}</b>
                    </li>
                  </ul>
                ) : (
                  <p className="cert-note">{c.subsNoData}</p>
                )}
              </div>
            ))}

          </section>
        </div>
      </main>
    </div>
  );
}


function nextBoardDayOf(day: number): number {
  return nextBoardMeetingDay(day - 1);
}
