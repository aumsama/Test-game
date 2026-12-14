import { useMemo, useState } from 'react';
import { COUNTRIES, INTL_DATA, INTL_MODELS, countryOf, type CountryDef, type IntlEntryModel } from '../../config';
import { content } from '../../content';
import {
  brandReputationOf,
  checkExpand,
  checkLocalization,
  enterCountryMarket,
  entryCostThb,
  expandCostPerBranchThb,
  expandIntlBranches,
  formatStars,
  fxRateOf,
  globalBrandBonusPct,
  intlEntryBlocks,
  intlOps,
  intlProfitSplit30,
  isHoldingActive,
  localizationCostThb,
  masterNewBranchFeeThb,
  masterNewBranches,
  missingCerts,
  opIncomeRangeThb,
  entryIncomeRangeThb,
  marketStrength01,
  opPausedByCert,
  qcTone,
  reduceIntlBranches,
  startLocalization,
  subBrandsOf,
  tasteFitOf,
} from '../../engine';
import type { GameState, IntlCountryOp } from '../../state';
import { GameHeader } from '../components/GameHeader';

interface InternationalScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

const tr = () => content.international;
const num = (v: number) => Math.round(v).toLocaleString('th-TH');

function qcClass(qc: number): string {
  const tone = qcTone(qc);
  return tone === 'good' ? 'fin-good' : tone === 'bad' ? 'fin-warn' : '';
}

function fxText(rate: number): string {
  if (rate >= 1) return rate.toLocaleString('th-TH', { maximumFractionDigits: 2 });
  return rate.toLocaleString('th-TH', { maximumSignificantDigits: 3 });
}

/** Overseas markets screen from the head office (AUM2-CHG-220). */
export function InternationalScreen({ state, onStateChange, onBack }: InternationalScreenProps) {
  const c = tr();
  const [notice, setNotice] = useState<string | null>(null);
  const [entering, setEntering] = useState<CountryDef | null>(null);
  const [reducing, setReducing] = useState<IntlCountryOp | null>(null);
  const brands = useMemo(() => subBrandsOf(state), [state]);
  const brandName = (key: string) => brands.find((b) => b.brandKey === key)?.nameTh ?? key;
  const ops = intlOps(state);
  const holding = isHoldingActive(state);
  const starBrand = brands.some((b) => brandReputationOf(state, b.brandKey) > INTL_DATA.unlock.minBrandReputationExclusive);
  const split = intlProfitSplit30(state);
  const home = Math.max(0, split.homeThb);
  const abroad = Math.max(0, split.abroadThb);
  const abroadPct = home + abroad > 0 ? Math.round((abroad / (home + abroad)) * 100) : 0;
  const bonusPct = globalBrandBonusPct(state);
  const dayRunning = state.today != null;

  const run = (fn: () => GameState, text: string) => {
    onStateChange(fn());
    setNotice(text);
  };

  return (
    <div className="shell">
      <GameHeader title={c.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${c.backLabel}`} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          {notice ? <div className="rma-ok-box">{notice}</div> : null}

          {!holding || !starBrand ? (
            <section className="info-card fin-card cert-card">
              <h2 className="info-card__title fin-title">
                <span>{c.lockedTitle}</span>
              </h2>
              <ul className="sum-list">
                <li className="sum-row cert-crit">
                  <span>{c.ruleHolding}</span>
                  <b className={holding ? 'fin-good' : 'fin-warn'}>{holding ? c.met : c.notMet}</b>
                </li>
                <li className="sum-row cert-crit">
                  <span>{c.ruleStars}</span>
                  <b className={starBrand ? 'fin-good' : 'fin-warn'}>{starBrand ? c.met : c.notMet}</b>
                </li>
              </ul>
            </section>
          ) : null}

          <section className="info-card fin-card cert-card">
            <h2 className="info-card__title fin-title">
              <span>{c.shareTitle}</span>
            </h2>
            <div className="intl-bar" aria-hidden="true">
              <span className="intl-bar__home" style={{ width: `${100 - abroadPct}%` }} />
              <span className="intl-bar__abroad" style={{ width: `${abroadPct}%` }} />
            </div>
            <ul className="sum-list">
              <li className="sum-row">
                <span>
                  <i className="intl-dot intl-dot--home" /> {c.shareHome}
                </span>
                <b className={split.homeThb < 0 ? 'fin-warn' : ''}>{c.shareVal(split.homeThb)}</b>
              </li>
              <li className="sum-row">
                <span>
                  <i className="intl-dot intl-dot--abroad" /> {c.shareAbroad} ({abroadPct}%)
                </span>
                <b className={split.abroadThb < 0 ? 'fin-warn' : 'fin-good'}>{c.shareVal(split.abroadThb)}</b>
              </li>
              <li className="sum-row">
                <span>{c.bonusLabel}</span>
                <b className={bonusPct > 0 ? 'fin-good' : ''}>
                  {c.bonusVal(bonusPct, bonusPct / INTL_DATA.globalBrandBonus.perCountryPct)}
                </b>
              </li>
            </ul>
          </section>

          {[1, 2, 3].map((tier) => (
            <section key={tier} className="info-card fin-card cert-card">
              <h2 className="info-card__title fin-title">
                <span>{c.tierTitle[tier]}</span>
              </h2>
              {COUNTRIES.filter((x) => x.tier === tier).map((country) => {
                const fx = fxRateOf(state, country);
                const up = fx.rateToThb > fx.prevRateToThb;
                const down = fx.rateToThb < fx.prevRateToThb;
                const here = ops.filter((o) => o.countryId === country.countryId);
                const used = here.reduce((s, o) => s + o.branchCount, 0);
                return (
                  <div key={country.countryId} className="cert-brand intl-country">
                    <div className="cert-brand__head">
                      <span className="cert-brand__name">{country.nameTh}</span>
                      <span className={`intl-fx ${up ? 'intl-fx--up' : down ? 'intl-fx--down' : ''}`}>
                        {up ? '▲ ' : down ? '▼ ' : ''}
                        {c.fxLabel(country.currencyCode, fxText(fx.rateToThb))}
                      </span>
                    </div>
                    <div className="hold-counts">
                      <span>{c.capLabel(used, country.maxBranches)}</span>
                      {country.requiredCerts.map((cert) => (
                        <span key={cert} className="intl-chip intl-chip--cert">
                          {c.needCert[cert]}
                        </span>
                      ))}
                      {country.strictQc ? <span className="intl-chip">{c.strictTag}</span> : null}
                      {country.trait === 'japan_qc_extremes' ? <span className="intl-chip">{c.japanTag}</span> : null}
                      {country.esgSalesBonus ? <span className="intl-chip">{c.esgTag}</span> : null}
                    </div>
                    {here.map((op) => (
                      <OpBlock
                        key={op.opId}
                        state={state}
                        op={op}
                        brand={brandName(op.brandKey)}
                        onLocalize={() =>
                          run(() => startLocalization(state, op.opId).state, c.localizingLine(INTL_DATA.localizationDays))
                        }
                        onExpand={(n) =>
                          run(() => expandIntlBranches(state, op.opId, n).state, c.expandedNotice(n, country.nameTh))
                        }
                        onReduce={() => setReducing(op)}
                      />
                    ))}
                    {holding && starBrand ? (
                      <button
                        type="button"
                        className="rma-btn-green intl-enter"
                        disabled={dayRunning}
                        onClick={() => setEntering(country)}
                      >
                        {c.enterBtn}
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </main>

      {entering ? (
        <EntryModal
          state={state}
          country={entering}
          onClose={() => setEntering(null)}
          onEnter={(brandKey, model) => {
            const brand = brands.find((b) => b.brandKey === brandKey)!;
            const res = enterCountryMarket(state, { countryId: entering.countryId, brand, model });
            onStateChange(res.state);
            setNotice(c.enteredNotice(brand.nameTh, entering.nameTh, INTL_DATA.models[model].setupDays));
            setEntering(null);
          }}
        />
      ) : null}

      {reducing ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h2 className="text-heading">{c.reduceTitle(brandName(reducing.brandKey), countryOf(reducing.countryId).nameTh)}</h2>
            <p className="text-body">{c.reduceNote}</p>
            <div className="rma-modal-actions intl-reduce">
              {[5, 10].filter((n) => n < reducing.branchCount).map((n) => (
                <button
                  key={n}
                  type="button"
                  className="rma-btn-danger"
                  onClick={() => {
                    run(() => reduceIntlBranches(state, reducing.opId, n).state, c.reducedNotice(n, countryOf(reducing.countryId).nameTh));
                    setReducing(null);
                  }}
                >
                  {c.reduceBy(n)}
                </button>
              ))}
              <button
                type="button"
                className="rma-btn-danger"
                onClick={() => {
                  run(
                    () => reduceIntlBranches(state, reducing.opId, reducing.branchCount).state,
                    c.exitedNotice(countryOf(reducing.countryId).nameTh),
                  );
                  setReducing(null);
                }}
              >
                {c.reduceAll(reducing.branchCount)}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setReducing(null)}>
                {c.reduceBack}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function OpBlock({
  state,
  op,
  brand,
  onLocalize,
  onExpand,
  onReduce,
}: {
  state: GameState;
  op: IntlCountryOp;
  brand: string;
  onLocalize: () => void;
  onExpand: (n: number) => void;
  onReduce: () => void;
}) {
  const c = tr();
  const country = countryOf(op.countryId);
  const paused = op.setupDaysLeft <= 0 && opPausedByCert(state, op);
  const status = op.setupDaysLeft > 0 ? c.opStatusSetup(op.setupDaysLeft) : paused ? c.opStatusPaused : c.opStatusOpen;
  const tone = op.setupDaysLeft > 0 ? 'warn' : paused ? 'bad' : 'ok';
  const income = opIncomeRangeThb(state, op);
  const strength = marketStrength01(op);
  const locRefusal = checkLocalization(state, op.opId);
  const nextMaster = masterNewBranches(state, op);
  const dayRunning = state.today != null;
  return (
    <div className="intl-op">
      <div className="cert-brand__head">
        <span className="intl-op__name">
          {brand} <span className="cert-scope">{c.modelName[op.model]}</span>
        </span>
        <span className={`cert-tag cert-tag--${tone}`}>{status}</span>
      </div>
      <ul className="sum-list">
        <li className="sum-row">
          <span>{c.opBranches}</span>
          <b>{num(op.branchCount)}</b>
        </li>
        <li className="sum-row">
          <span>{c.opQc}</span>
          <b className={qcClass(op.qcScore)}>{content.rivalsMa.qcVal(op.qcScore)}</b>
        </li>
        <li className="sum-row">
          <span>{c.opTaste}</span>
          <b>
            {num(tasteFitOf(op))}
            {op.localized ? ` (${c.localizedTag})` : ''}
          </b>
        </li>
        {op.setupDaysLeft <= 0 ? (
          <li className="sum-row">
            <span>{c.opIncome}</span>
            <b className={income.high < 0 ? 'fin-warn' : 'fin-good'}>{c.opIncomeRange(income.low, income.high)}</b>
          </li>
        ) : null}
        <li className="sum-row">
          <span>{c.opStrength}</span>
          <b>{c.strengthVal(strength)}</b>
        </li>
        {op.model === 'master_franchise' && op.setupDaysLeft <= 0 ? (
          <li className="sum-row">
            <span>{c.opNextMonth}</span>
            <b>{c.opNextMonthVal(nextMaster, nextMaster * masterNewBranchFeeThb(op.countryId))}</b>
          </li>
        ) : null}
      </ul>
      {paused ? (
        <div className="cert-need">
          {missingCerts(state, op.countryId, op.brandKey).map((m) => (
            <span key={m} className="cert-need__item">
              {c.needCert[m]}
            </span>
          ))}
        </div>
      ) : null}
      {(op.localizationDaysLeft ?? 0) > 0 ? (
        <div className="cert-line cert-line--info">{c.localizingLine(op.localizationDaysLeft ?? 0)}</div>
      ) : !op.localized ? (
        <button type="button" className="btn btn-primary intl-small-btn" disabled={locRefusal != null} onClick={onLocalize}>
          {c.localizeBtn(localizationCostThb(country, op.model), INTL_DATA.localizationDays)}
        </button>
      ) : null}
      {op.model !== 'master_franchise' ? (
        <div className="intl-expand">
          <span className="rma-filter-label">{c.expandLabel}</span>
          <div className="intl-expand__btns">
            {INTL_DATA.expandPacks.map((n) => (
              <button
                key={n}
                type="button"
                className="rma-btn-green intl-expand__btn"
                disabled={checkExpand(state, op.opId, n) != null}
                onClick={() => onExpand(n)}
              >
                {c.expandBtn(n, n * expandCostPerBranchThb(country, op.model))}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <button type="button" className="rma-btn-danger" disabled={dayRunning} onClick={onReduce}>
        {c.reduceBtn}
      </button>
    </div>
  );
}

function EntryModal({
  state,
  country,
  onClose,
  onEnter,
}: {
  state: GameState;
  country: CountryDef;
  onClose: () => void;
  onEnter: (brandKey: string, model: IntlEntryModel) => void;
}) {
  const c = tr();
  const brands = subBrandsOf(state);
  const [brandKey, setBrandKey] = useState<string>(brands[0]?.brandKey ?? '');
  const [model, setModel] = useState<IntlEntryModel>('direct_subsidiary');
  const brand = brands.find((b) => b.brandKey === brandKey);
  const blocks = intlEntryBlocks(state, country.countryId, brand, model).filter((b) => b !== 'day_running');
  const cost = entryCostThb(country, model);
  const preview: IntlCountryOp | null = brand
    ? {
        opId: 'preview',
        countryId: country.countryId,
        brandKey: brand.brandKey,
        businessTypeId: brand.businessTypeId,
        model,
        enteredDay: state.day,
        setupDaysLeft: 0,
        branchCount: Math.min(INTL_DATA.initialBranches, country.maxBranches),
        qcScore: 90,
        localized: false,
        investedThb: cost,
      }
    : null;
  const estimate = preview ? entryIncomeRangeThb(state, preview) : { low: 0, high: 0 };
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card intl-entry">
        <h2 className="text-heading">{c.entryTitle(country.nameTh)}</h2>
        <span className="rma-filter-label">{c.entryBrand}</span>
        <div className="rma-pills">
          {brands.map((b) => (
            <button
              key={b.brandKey}
              type="button"
              className={`rma-pill ${b.brandKey === brandKey ? 'rma-pill--on' : ''}`}
              onClick={() => setBrandKey(b.brandKey)}
            >
              {b.nameTh} {formatStars(brandReputationOf(state, b.brandKey))}
            </button>
          ))}
        </div>
        <span className="rma-filter-label">{c.entryModel}</span>
        <div className="intl-models">
          {INTL_MODELS.map((m) => (
            <button
              key={m}
              type="button"
              className={`intl-model ${m === model ? 'intl-model--on' : ''}`}
              onClick={() => setModel(m)}
            >
              <b>{c.modelName[m]}</b>
              <span>{c.modelDesc[m]}</span>
            </button>
          ))}
        </div>
        <ul className="sum-list">
          <li className="sum-row">
            <span>{c.entryCost}</span>
            <b>{c.entryCostVal(cost, Math.min(INTL_DATA.initialBranches, country.maxBranches))}</b>
          </li>
          <li className="sum-row">
            <span>{c.entrySetup}</span>
            <b>{c.entrySetupVal(INTL_DATA.models[model].setupDays)}</b>
          </li>
          <li className="sum-row">
            <span>{c.entryEstimate}</span>
            <b className={estimate.high < 0 ? 'fin-warn' : 'fin-good'}>{c.opIncomeRange(estimate.low, estimate.high)}</b>
          </li>
        </ul>
        {blocks.length > 0 ? (
          <div className="cert-need">
            {blocks.map((b) => (
              <span key={b} className="cert-need__item">
                {c.block[b]}
              </span>
            ))}
          </div>
        ) : null}
        <div className="rma-modal-actions">
          <button type="button" className="rma-btn-green" disabled={blocks.length > 0} onClick={() => onEnter(brandKey, model)}>
            {c.entryConfirm(cost)}
          </button>
          <button type="button" className="rma-btn-cancel" onClick={onClose}>
            {c.entryBack}
          </button>
        </div>
      </div>
    </div>
  );
}
