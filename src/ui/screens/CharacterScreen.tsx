import { useState } from 'react';
import { BALANCE_CAPS, TRAIT_CAP, TRAIT_POWER_PER_POINT } from '../../config';
import { HelpTip } from '../components/HelpTip';
import { content } from '../../content';
import {
  marketingBoost,
  SKILL_ORDER,
  addSkillPoint,
  calendarDate,
  checkAddSkillPoint,
  checkMoveSkillPoint,
  companyConditions,
  dayStarted,
  expToNextLevel,
  finishSkillMove,
  levelNeededFor,
  moveSkillPoint,
  netWorthThb,
  officeRentPerMonthThb,
  progressOf,
  type SkillTraitId,
} from '../../engine';
import type { GameState } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { GameHeader } from '../components/GameHeader';
import { Portrait, playerPortraitId } from '../components/Portrait';

interface CharacterScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onShop: () => void;
  onMarket: () => void;
  onStorage: () => void;
  onFinance: () => void;
  /** จดทะเบียนบริษัท (AUM2-CHG-143). */
  onRegister: () => void;
  /** สำนักงานใหญ่ (AUM2-CHG-146). */
  onHeadOffice?: () => void;
}

/**
 * ตัวละคร (AUM2-CHG-142): level, EXP, net worth and the nine skills with a + button for each skill point. AUM2-CHG-143:
 * the company card (the four conditions before registration, the company after it) and the one-time − buttons that
 * move FOOD, SER and END points after registration.
 */
const CEO_NO_EFFECT: readonly string[] = ['FOOD', 'SER', 'END', 'LEAD'];
/** Skills whose bonus stops at a cap: the tag shows once the bonus is at its cap. */
const SKILL_CAP_PCT: Record<string, number> = {
  OPS: BALANCE_CAPS.opsExpiredRecoveryMaxPct,
  MKT: BALANCE_CAPS.mktMarketingCostDiscountMaxPct,
  ADM: BALANCE_CAPS.admRentDiscountMaxPct,
};

export function CharacterScreen({ state, onStateChange, onShop, onMarket, onStorage, onFinance, onRegister, onHeadOffice }: CharacterScreenProps) {
  const t = content.character;
  const tc = content.company;
  const names = content.survey.traitNames;
  const p = progressOf(state);
  const need = expToNextLevel(p.level);
  const selling = dayStarted(state);
  const co = state.company;
  const moving = co?.skillMove === 'open';
  const [confirm, setConfirm] = useState<SkillTraitId | null>(null);
  const [confirmMove, setConfirmMove] = useState(false);

  return (
    <div className="shell">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame ch-frame">
          <section className="info-card ch-hero">
            <Portrait portraitId={playerPortraitId(state)} size={84} className="ch-hero__face" />
            <div className="ch-hero__info">
              <div className="ch-hero__top">
                <span className="ch-hero__name">{state.player?.name ?? ''}</span>
                <span className="ch-lv">{t.level(p.level)}</span>
              </div>
              <div className="ch-exp" aria-label={t.exp(p.exp, need)}>
                <div className="ch-exp__fill" style={{ width: `${Math.min(100, (p.exp / need) * 100)}%` }} />
                <span className="ch-exp__text">{t.exp(p.exp, need)}</span>
              </div>
              <div className="ch-worth">
                <span>{t.netWorth}</span>
                <b className={netWorthThb(state) < 0 ? 'ch-worth--bad' : ''}>{content.finance.baht(netWorthThb(state))}</b>
              </div>
              {co ? (
                <div className="ch-worth">
                  <span>{tc.ownerCash}</span>
                  <b>{content.finance.baht(co.ownerCashThb)}</b>
                </div>
              ) : null}
            </div>
          </section>

          {co ? (
            <section className="info-card ch-co">
              <h2 className="ch-co__title">
                <span>{tc.fullName(co.name)}</span>
                <span className="ch-co__role">{tc.ceo}</span>
              </h2>
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{tc.capital}</span>
                  <b>{tc.baht(co.capitalThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.sharesHeld}</span>
                  <b>{tc.sharesValue(co.shareholders.reduce((s2, h) => s2 + h.shares, 0))}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.office}</span>
                  <b>{tc.seats(co.office.seats)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.rentPerMonth}</span>
                  <b>{tc.baht(officeRentPerMonthThb(state, co.office.seats))}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.founded}</span>
                  <b>{content.day.date(calendarDate(co.foundedDay))}</b>
                </li>
                <li className="sum-row ch-co__value">
                  <span>
                    {tc.companyValue}
                    <small className="ch-co__date">{tc.valuedOn(content.day.date(calendarDate(co.valuation.day)))}</small>
                  </span>
                  <b className="fin-amount fin-amount--green">{tc.baht(co.valuation.valueThb)}</b>
                </li>
              </ul>
              {onHeadOffice ? (
                <button type="button" className="btn btn-primary ch-co__btn" onClick={onHeadOffice}>
                  {tc.hqButton}
                </button>
              ) : null}
            </section>
          ) : null}

          {moving ? (
            <section className="ch-move">
              <b className="ch-move__title">{tc.moveTitle}</b>
              <span className="ch-move__hint">{tc.moveHint}</span>
              <button type="button" className="btn btn-primary ch-move__btn" disabled={selling} onClick={() => setConfirmMove(true)}>
                {tc.moveDone}
              </button>
            </section>
          ) : null}

          {p.points > 0 ? (
            <section className="ch-points">
              <span className="ch-points__badge">{p.points}</span>
              <span>{t.pointsLeft(p.points)}</span>
            </section>
          ) : null}
          {p.points > 0 && selling ? <p className="ch-note">{t.sellingNote}</p> : null}

          <section className="info-card ch-skills">
            <h2 className="info-card__title ch-title">
              {t.skillsTitle}
              <HelpTip
                title={t.capHelpTitle}
                lines={t.capHelp}
              />
            </h2>
            <ul className="ch-list">
              {SKILL_ORDER.map((id) => {
                const value = state.traits[id] ?? 0;
                const refusal = checkAddSkillPoint(state, id);
                const movable = moving && checkMoveSkillPoint(state, id) !== 'not_movable';
                // As CEO these skills do nothing, so they are hidden (shown only while moving their points out).
                if (co && CEO_NO_EFFECT.includes(id) && !movable) return null;
                const effect = co && tc.ceoEffects[id] ? tc.ceoEffects[id] : t.effects[id];
                const capPct = SKILL_CAP_PCT[id];
                // OPS, ADM and the MKT cost discount come from skill points only; the MKT campaign boost also adds the
                // marketing department and investors, so MKT is full only when both of its caps are reached.
                const capHit =
                  capPct != null &&
                  value * TRAIT_POWER_PER_POINT * 100 >= capPct &&
                  (id !== 'MKT' || marketingBoost(state) >= BALANCE_CAPS.marketingBoostMaxMultiplier);
                const tag =
                  refusal === 'max'
                    ? t.maxed
                    : capHit
                      ? t.capReached
                    : refusal === 'needs_level' && p.points > 0
                      ? t.needsLevel(levelNeededFor(value + 1))
                      : null;
                return (
                  <li key={id} className="ch-skill">
                    <div className="ch-skill__main">
                      <span className="ch-skill__name">{names[id]}</span>
                      <div className="ch-skill__meter">
                        <span className="ch-dots" aria-hidden>
                          {Array.from({ length: TRAIT_CAP }, (_, i) => (
                            <span key={i} className={`ch-dot ${i < value ? 'ch-dot--on' : ''}`} />
                          ))}
                        </span>
                        <span className="ch-skill__value">{value}</span>
                      </div>
                    </div>
                    {p.points > 0 || movable ? (
                      <div className="ch-btns">
                        {movable ? (
                          <button
                            type="button"
                            className="ch-add ch-add--take"
                            aria-label={tc.moveLabel(names[id])}
                            disabled={checkMoveSkillPoint(state, id) != null}
                            onClick={() => onStateChange(moveSkillPoint(state, id).state)}
                          >
                            −
                          </button>
                        ) : null}
                        {p.points > 0 ? (
                          <button
                            type="button"
                            className="ch-add"
                            aria-label={t.addLabel(names[id])}
                            disabled={refusal != null}
                            onClick={() => setConfirm(id)}
                          >
                            +
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                    <p className="ch-skill__fx">
                      <b>{t.perLevel}</b> {effect}
                    </p>
                    {tag ? <span className="ch-tag">{tag}</span> : null}
                  </li>
                );
              })}
            </ul>
          </section>

          {co ? null : <CompanySetupCard state={state} onRegister={onRegister} />}
        </div>
      </main>
      <BottomNav active="more" onShop={onShop} onMarket={onMarket} onStorage={onStorage} onFinance={onFinance} state={state} />

      {confirm ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.confirmTitle(names[confirm], (state.traits[confirm] ?? 0) + 1)}</h2>
            <p className="text-body">{t.confirmBody}</p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirm(null)}>
                {t.confirmNo}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onStateChange(addSkillPoint(state, confirm).state);
                  setConfirm(null);
                }}
              >
                {t.confirmYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirmMove ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{tc.moveConfirmTitle}</h2>
            <p className="text-body">{tc.moveConfirmBody}</p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmMove(false)}>
                {tc.moveConfirmNo}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onStateChange(finishSkillMove(state).state);
                  setConfirmMove(false);
                }}
              >
                {tc.moveConfirmYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** ตั้งบริษัท: the four conditions of registration, each passed or not, and the button once all pass. */
function CompanySetupCard({ state, onRegister }: { state: GameState; onRegister: () => void }) {
  const tc = content.company;
  const c = companyConditions(state);
  const rows: { ok: boolean; text: string }[] = [
    { ok: c.level.ok, text: tc.condLevel(c.level.need, c.level.have) },
    { ok: c.branches.ok, text: tc.condBranches(c.branches.need, c.branches.have) },
    { ok: c.cash.ok, text: tc.condCash(c.cash.need) },
    { ok: c.noOverdue.ok, text: tc.condNoOverdue },
  ];
  return (
    <section className="info-card ch-skills ch-setup">
      <h2 className="info-card__title ch-title">{tc.setupTitle}</h2>
      <ul className="ch-conds">
        {rows.map((r) => (
          <li key={r.text} className={`ch-cond ${r.ok ? 'ch-cond--ok' : 'ch-cond--no'}`}>
            <span className="ch-cond__mark" aria-hidden>
              {r.ok ? '✓' : '✕'}
            </span>
            <span>{r.text}</span>
          </li>
        ))}
      </ul>
      <button type="button" className="btn btn-primary ch-setup__btn" disabled={!c.allMet || dayStarted(state)} onClick={onRegister}>
        {tc.setupButton}
      </button>
    </section>
  );
}
