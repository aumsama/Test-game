import { useState } from 'react';
import { INCIDENT_DATA, countryOf, incidentDefOf, type IncidentOutcome } from '../../config';
import { content } from '../../content';
import { IncidentError, findBranch, incidentPreview, incidentsStateOf, pendingIncidentsOf, resolveIncident, subBrandsOf } from '../../engine';
import type { GameState, IncidentScope, PendingIncident, ResolvedIncident } from '../../state';
import { GameHeader } from '../components/GameHeader';

interface IncidentScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

const tr = () => content.incidents;

const YES_NO = new Set(['iso', 'gmp', 'holding', 'localized', 'clean_stock', 'stock_ready']);
const factorText = (id: string, v: number) => (YES_NO.has(id) ? (v >= 1 ? tr().have : tr().haveNot) : `${Math.round(v * 100)}%`);

/** Brand and place names for the story and the result. */
function namesOf(state: GameState, scope: IncidentScope, brandKey?: string, shopBranchId?: string): { brand: string; place: string } {
  const key = scope.kind === 'op' ? scope.brandKey : brandKey;
  const brand = subBrandsOf(state).find((b) => b.brandKey === key)?.nameTh ?? state.branch.shopName ?? '';
  // A shop card before the company is about one shop: its name stands in for the place.
  if (shopBranchId) return { brand, place: findBranch(state, shopBranchId)?.shopName ?? state.branch.shopName ?? tr().scopeShop };
  const place = scope.kind === 'op' ? countryOf(scope.countryId).nameTh : tr().scopeCompany;
  return { brand, place };
}

function ResultCard({ state, result }: { state: GameState; result: ResolvedIncident }) {
  const c = tr();
  const def = incidentDefOf(result.incidentId);
  const opt = def.options.find((o) => o.id === result.optionId)!;
  const lines = c.effectLines(opt.outcomes[result.outcome as IncidentOutcome]);
  const { place } = namesOf(state, result.scope, undefined, result.branchId);
  return (
    <section className={`info-card fin-card inc-result inc-result--${result.outcome}`}>
      <h2 className="info-card__title fin-title">
        <span>{c.titleOf(result.incidentId)}</span>
        <span className="fin-meta">{place}</span>
      </h2>
      <p className="inc-pick">{c.optionOf(result.incidentId, result.optionId).label}</p>
      <p className="inc-outcome">{c.outcomeName[result.outcome]}</p>
      <p className="text-label fin-p">{c.resultOf(result.incidentId, result.optionId, result.outcome)}</p>
      {result.auto ? <p className="text-label fin-p">{c.resultAuto}</p> : null}
      {lines.length > 0 ? (
        <ul className="sum-list">
          {lines.map((l) => (
            <li key={l} className="sum-row">
              <span>{l}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** One waiting card: the story, the options with a tendency, and the buttons. */
function PendingCard({ state, pending, index, total, onChoose }: { state: GameState; pending: PendingIncident; index: number; total: number; onChoose: (incidentId: string, optionId: string) => void }) {
  const c = tr();
  const def = incidentDefOf(pending.incidentId);
  const preview = incidentPreview(state, pending);
  const names = namesOf(state, pending.scope, pending.brandKey, pending.branchId);
  const daysLeft = Math.max(1, 3 - (state.day - pending.appearedDay));
  return (
    <>
      <section className="info-card fin-card inc-story">
        <h2 className="info-card__title fin-title">
          <span>{c.titleOf(pending.incidentId)}</span>
          <span className="fin-meta">{names.place}</span>
        </h2>
        {total > 1 ? <p className="text-label fin-p">{c.cardNo(index + 1, total)}</p> : null}
        <p className="text-label fin-p">{c.storyOf(pending.incidentId, names.brand, names.place)}</p>
        <p className="text-label fin-p inc-wait">{c.waitNote(daysLeft)}</p>
      </section>
      {def.options.map((opt, i) => {
        const view = preview[i];
        const text = c.optionOf(pending.incidentId, opt.id);
        const helps = view.factors.filter((f) => f.tone === 'good');
        const hurts = view.factors.filter((f) => f.tone === 'bad');
        return (
          <section key={opt.id} className="info-card fin-card inc-option">
            <h2 className="info-card__title fin-title">
              <span>{`${i + 1}. ${text.label}`}</span>
            </h2>
            <p className="text-label fin-p">{text.detail}</p>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{c.tendencyTitle}</span>
                <b className={`inc-band inc-band--${view.band}`}>
                  {c.bandHint} {c.band[view.band]}
                </b>
              </li>
              <li className="sum-row">
                <span>{view.costThb > 0 ? c.cost(view.costThb) : c.costNone}</span>
                {!view.affordable ? <b className="fin-warn">{c.noCash}</b> : null}
              </li>
              {helps.map((f) => (
                <li key={f.id} className="sum-row fin-good">
                  <span>{c.helps}: {c.factorLabel[f.id]}</span>
                  <b>{factorText(f.id, f.value)}</b>
                </li>
              ))}
              {hurts.map((f) => (
                <li key={f.id} className="sum-row fin-warn">
                  <span>{c.hurts}: {c.factorLabel[f.id]}</span>
                  <b>{factorText(f.id, f.value)}</b>
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn-primary fin-btn" disabled={!view.affordable} onClick={() => onChoose(pending.incidentId, opt.id)}>
              {c.choose}
            </button>
          </section>
        );
      })}
    </>
  );
}

/** Running effects with the slot counter, then the last 50 answered cards (AUM2-CHG-251). */
function EffectsAndHistory({ state }: { state: GameState }) {
  const c = tr();
  const inc = incidentsStateOf(state);
  const max = INCIDENT_DATA.frequency.maxActiveEffects;
  const effects = (inc?.effects ?? []).filter((e) => e.untilDay >= state.day);
  const history = inc?.history ?? [];
  return (
    <>
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          <span>{c.activeTitle}</span>
          <span className="fin-meta">{c.slots(effects.length, max)}</span>
        </h2>
        {effects.length === 0 && !(inc?.hedges.length) ? <p className="text-label fin-p">{c.noEffects}</p> : null}
        <ul className="sum-list">
          {effects.map((e, i) => (
            <li key={i} className="sum-row">
              <span>{c.activeLine(`${c.titleOf(e.source)} · ${c.effectLabel(e.kind, e.value)}`, e.untilDay, Math.max(state.day, e.fromDay ?? 0))}</span>
            </li>
          ))}
          {(inc?.hedges ?? []).map((h) => (
            <li key={h.currencyCode} className="sum-row">
              <span>{c.hedgeLine(h.currencyCode, h.untilDay, state.day)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          <span>{c.historyTitle}</span>
        </h2>
        {history.length === 0 ? <p className="text-label fin-p">{c.noHistory}</p> : null}
        <ul className="sum-list">
          {history.map((h, i) => (
            <li key={i} className="sum-row">
              <span>
                <b>{c.historyDay(h.day)}</b> {c.titleOf(h.incidentId)}
                <br />
                {c.optionOf(h.incidentId, h.optionId).label}
                <br />
                {c.resultOf(h.incidentId, h.optionId, h.outcome)}
              </span>
              <b className={`inc-band inc-tier inc-tier--${h.outcome}`}>{c.tierName[h.outcome]}</b>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

/** The incident cards (AUM2-CHG-221, 250, 251): the waiting cards, and the running effects with the history. */
export function IncidentScreen({ state, onStateChange, onBack }: IncidentScreenProps) {
  const c = tr();
  const [notice, setNotice] = useState<string | null>(null);
  const [tab, setTab] = useState<'pending' | 'effects'>('pending');
  const waiting = pendingIncidentsOf(state);
  const inc = incidentsStateOf(state);

  const choose = (incidentId: string, optionId: string) => {
    try {
      const { state: next } = resolveIncident(state, optionId, incidentId);
      onStateChange(next);
      setNotice(null);
    } catch (err) {
      setNotice(err instanceof IncidentError && err.reason === 'cash' ? c.noCash : String(err));
    }
  };

  return (
    <div className="shell">
      <GameHeader title={c.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${c.backLabel}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          <div className="segmented fin-tabs" role="tablist">
            <button type="button" role="tab" className={`segmented__btn${tab === 'pending' ? ' segmented__btn--on' : ''}`} onClick={() => setTab('pending')}>
              {c.tabPending}{waiting.length > 0 ? ` (${waiting.length})` : ''}
            </button>
            <button type="button" role="tab" className={`segmented__btn${tab === 'effects' ? ' segmented__btn--on' : ''}`} onClick={() => setTab('effects')}>
              {c.tabEffects}
            </button>
          </div>
          {notice ? <div className="rma-ok-box">{notice}</div> : null}

          {tab === 'pending' ? (
            <>
              {waiting.length > 0 ? (
                waiting.map((p, i) => <PendingCard key={p.incidentId} state={state} pending={p} index={i} total={waiting.length} onChoose={choose} />)
              ) : (
                <section className="info-card fin-card">
                  <h2 className="info-card__title fin-title">
                    <span>{c.noneNow}</span>
                  </h2>
                </section>
              )}
              {inc?.lastResult ? (
                <>
                  <h2 className="inc-sub">{waiting.length > 0 ? c.lastTitle : c.resultTitle}</h2>
                  <ResultCard state={state} result={inc.lastResult} />
                </>
              ) : null}
            </>
          ) : (
            <EffectsAndHistory state={state} />
          )}

          <button type="button" className="btn fin-btn" onClick={onBack}>
            {c.backToHq}
          </button>
        </div>
      </main>
    </div>
  );
}
