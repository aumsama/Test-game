import { useMemo, useState } from 'react';
import { CERT_DATA, CERT_IDS, CERT_RULES, type CertId } from '../../config';
import { content } from '../../content';
import {
  allBranches,
  applyCertification,
  brandPorkBranchCount,
  branchBrandKey,
  brandReputationOf,
  canRenewCertification,
  cancelCertification,
  certApplyBlocks,
  certAuditDays,
  certLastDayMetrics,
  certOf,
  closeBrandPorkMenus,
  companyOwnQc,
  deptEffectiveLevel,
  formatStars,
  globalHqQuotaStatus,
  renewCertification,
  storedQcAverage,
  subBrandsOf,
  type CertApplyBlock,
} from '../../engine';
import type { CertificationRecord, GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';

interface CertificationsScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

const tr = () => content.certifications;

/** Yesterday's numbers from the last Daily Summary (one branch or all branch rows). */
function statusTag(rec: CertificationRecord | undefined): { text: string; tone: 'ok' | 'warn' | 'bad' | 'none' } {
  const s = tr().status;
  if (!rec) return { text: s.none, tone: 'none' };
  if (rec.status === 'active') return { text: s.active, tone: 'ok' };
  if (rec.status === 'auditing') return { text: s.auditing, tone: 'warn' };
  if (rec.status === 'probation') return { text: s.probation, tone: 'warn' };
  return { text: s[rec.status], tone: 'bad' };
}

function StatusTag({ rec }: { rec: CertificationRecord | undefined }) {
  const t = statusTag(rec);
  return <span className={`cert-tag cert-tag--${t.tone}`}>{t.text}</span>;
}

function CritRow({ ok, label }: { ok: boolean | null; label: string }) {
  const c = tr();
  return (
    <li className="sum-row cert-crit">
      <span>{label}</span>
      <b className={ok == null ? '' : ok ? 'fin-good' : 'fin-warn'}>
        {ok == null ? c.critNoData : ok ? c.critOk : c.critMiss}
      </b>
    </li>
  );
}

/** One line about where a held or pending certificate stands (audit days left, days left, warning, failure). */
function StatusLine({ state, rec }: { state: GameState; rec: CertificationRecord | undefined }) {
  const c = tr();
  if (!rec) return null;
  let text: string | null = null;
  let tone = 'cert-line--info';
  if (rec.status === 'auditing') text = c.auditLeft(rec.auditDaysLeft ?? 0);
  else if (rec.status === 'failed') {
    text = c.failedWhy((rec.failedCriteria ?? []).map((k) => c.criterionText[k]).join(' และ'));
    tone = 'cert-line--bad';
  } else if (rec.status === 'suspended') {
    text = rec.suspendedReason === 'expired' ? c.suspendedExpired : c.suspendedCriteria;
    tone = 'cert-line--bad';
  } else if ((rec.offDays ?? 0) > 0) {
    text = c.offDaysWarn(rec.offDays ?? 0, CERT_DATA.suspendAfterOffDays);
    tone = 'cert-line--warn';
  } else if (rec.expiresDay != null) {
    text = c.expiresIn(Math.max(0, rec.expiresDay - state.day + 1));
    tone = 'cert-line--ok';
  }
  return text ? <div className={`cert-line ${tone}`}>{text}</div> : null;
}

function FeeRows({ certId }: { certId: CertId }) {
  const c = tr();
  const rule = CERT_RULES[certId];
  return (
    <>
      <ul className="sum-list">
        <li className="sum-row">
          <span>{c.feeLabel}</span>
          <b>{c.feeVal(rule.auditFeeThb, rule.auditDays)}</b>
        </li>
        <li className="sum-row">
          <span>{c.renewLabel}</span>
          <b>{c.renewVal(rule.renewalFeeThb)}</b>
        </li>
      </ul>
      <div className="cert-effect">
        <b>{c.effectLabel}</b> {c.effect[certId]}
      </div>
    </>
  );
}

/** Food and business certifications screen from the head office (AUM2-CHG-216). */
export function CertificationsScreen({ state, onStateChange, onBack }: CertificationsScreenProps) {
  const c = tr();
  const [notice, setNotice] = useState<string | null>(null);
  const [cancelBrand, setCancelBrand] = useState<{ key: string; name: string } | null>(null);
  const metrics = useMemo(() => certLastDayMetrics(state), [state]);
  const ownQc = useMemo(() => companyOwnQc(state), [state]);
  const storedQc = useMemo(() => storedQcAverage(state), [state]);
  const hqPct = useMemo(() => globalHqQuotaStatus(state).coveragePct, [state]);
  const opsLv = state.company ? deptEffectiveLevel(state, 'operations') : 0;
  const accLv = state.company ? deptEffectiveLevel(state, 'accounting') : 0;
  const brands = useMemo(() => {
    const keys = new Set(allBranches(state).map(branchBrandKey));
    return subBrandsOf(state).filter((b) => keys.has(b.brandKey));
  }, [state]);

  const apply = (certId: CertId, brandKey?: string) => {
    const days = certAuditDays(state, certId, brandKey);
    onStateChange(applyCertification(state, certId, brandKey).state);
    setNotice(c.appliedNotice(c.certName[certId], days));
  };
  const renew = (certId: CertId, brandKey?: string) => {
    onStateChange(renewCertification(state, certId, brandKey).state);
    setNotice(c.renewedNotice(c.certName[certId]));
  };

  const actionButtons = (certId: CertId, brandKey?: string, hideBlocks: CertApplyBlock[] = []) => {
    const rec = certOf(state, certId, brandKey);
    const blocks = certApplyBlocks(state, certId, brandKey);
    const canApply =
      !rec || rec.status === 'failed' || (rec.status === 'suspended' && rec.suspendedReason === 'criteria');
    const renewable = canRenewCertification(state, certId, brandKey);
    const shownBlocks = blocks.filter((b) => b !== 'already' && !hideBlocks.includes(b));
    return (
      <>
        {canApply && shownBlocks.length > 0 ? (
          <div className="cert-need">
            {shownBlocks.map((b) => (
              <span key={b} className="cert-need__item">
                {b === 'operations_level'
                  ? c.needOps(
                      certId === 'gmp' ? CERT_RULES.gmp.minOperationsLevel : CERT_RULES.iso_9001.minOperationsLevel,
                      opsLv,
                    )
                  : b === 'accounting_level'
                    ? c.needAcc(CERT_RULES.iso_9001.minAccountingLevel, accLv)
                    : c.block[b]}
              </span>
            ))}
          </div>
        ) : null}
        {canApply ? (
          <button
            type="button"
            className="rma-btn-green"
            disabled={blocks.length > 0}
            onClick={() => apply(certId, brandKey)}
          >
            {c.applyBtn(CERT_RULES[certId].auditFeeThb)}
          </button>
        ) : null}
        {renewable ? (
          <button
            type="button"
            className="btn btn-primary cert-renew"
            disabled={state.cashThb < CERT_RULES[certId].renewalFeeThb || state.today != null}
            onClick={() => renew(certId, brandKey)}
          >
            {c.renewBtn(CERT_RULES[certId].renewalFeeThb)}
          </button>
        ) : null}
      </>
    );
  };

  const esgPackPct = metrics && metrics.allPieces > 0 ? (metrics.ecoPieces * 100) / metrics.allPieces : null;
  const esgWastePct = metrics && metrics.cogsThb > 0 ? (metrics.wasteThb * 100) / metrics.cogsThb : null;

  const companyCard = (certId: Exclude<CertId, 'halal'>) => {
    const rec = certOf(state, certId);
    return (
      <section key={certId} className="info-card fin-card cert-card">
        <h2 className="info-card__title fin-title">
          <span>{c.certName[certId]}</span>
          <StatusTag rec={rec} />
        </h2>
        <span className="cert-scope">{c.certScope[certId]}</span>
        <FeeRows certId={certId} />
        <StatusLine state={state} rec={rec} />
        <h3 className="cert-sub">{c.criteriaTitle}</h3>
        <ul className="sum-list">
          {certId === 'gmp' ? (
            <CritRow ok={ownQc == null ? null : ownQc >= CERT_RULES.gmp.minOwnQc} label={c.crit.gmpQc(ownQc)} />
          ) : null}
          {certId === 'iso_9001' ? (
            <>
              <CritRow ok={hqPct >= 100} label={c.crit.isoHq(hqPct)} />
              {storedQc != null ? (
                <CritRow ok={storedQc >= CERT_RULES.iso_9001.minStoredQc} label={c.crit.isoQc(storedQc)} />
              ) : null}
            </>
          ) : null}
          {certId === 'green_esg' ? (
            <>
              <CritRow
                ok={esgPackPct == null ? null : esgPackPct >= CERT_RULES.green_esg.minEcoPackagingPct}
                label={c.crit.esgPack(esgPackPct)}
              />
              <CritRow
                ok={esgWastePct == null ? null : esgWastePct <= CERT_RULES.green_esg.maxWastePctOfCogs}
                label={c.crit.esgWaste(esgWastePct)}
              />
            </>
          ) : null}
        </ul>
        {actionButtons(certId)}
      </section>
    );
  };

  return (
    <div className="shell">
      <GameHeader
        title={c.heading}
        cashThb={state.cashThb}
        state={state}
        onBack={onBack}
        backLabel={`‹ ${c.backLabel}`}
      />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame fin-frame">
          {notice ? <div className="rma-ok-box">{notice}</div> : null}

          <section className="info-card fin-card cert-card">
            <h2 className="info-card__title fin-title">
              <span>{c.certName.halal}</span>
              <span className="cert-scope cert-scope--head">{c.certScope.halal}</span>
            </h2>
            <FeeRows certId="halal" />
            {brands.length === 0 ? <p className="hq-empty">{c.noBrands}</p> : null}
            {brands.map((b) => {
              const rec = certOf(state, 'halal', b.brandKey);
              const pork = brandPorkBranchCount(state, b.brandKey);
              const rep = brandReputationOf(state, b.brandKey);
              const blocks = certApplyBlocks(state, 'halal', b.brandKey);
              const showCriteria = !blocks.includes('pork_business');
              return (
                <div key={b.brandKey} className="cert-brand">
                  <div className="cert-brand__head">
                    <span className="cert-brand__name">{b.nameTh}</span>
                    <span className="cert-brand__stars">{c.brandRowStars(formatStars(rep))}</span>
                    <StatusTag rec={rec} />
                  </div>
                  <StatusLine state={state} rec={rec} />
                  {showCriteria ? (
                    <ul className="sum-list">
                      <CritRow ok={pork === 0} label={c.crit.halalNoPork(pork)} />
                      <CritRow
                        ok={rep >= CERT_RULES.halal.minBrandReputation}
                        label={c.crit.halalStars(formatStars(rep))}
                      />
                    </ul>
                  ) : null}
                  {pork > 0 && !blocks.includes('pork_business') ? (
                    <button
                      type="button"
                      className="btn btn-primary cert-renew"
                      disabled={state.today != null}
                      onClick={() => {
                        const res = closeBrandPorkMenus(state, b.brandKey);
                        onStateChange(res.state);
                        setNotice(c.porkClosedNotice(res.result.branches));
                      }}
                    >
                      {c.closePorkBtn(pork)}
                    </button>
                  ) : null}
                  {actionButtons('halal', b.brandKey, ['pork_menu'])}
                  {rec && rec.status !== 'failed' ? (
                    <button
                      type="button"
                      className="rma-btn-danger cert-cancel"
                      disabled={state.today != null}
                      onClick={() => setCancelBrand({ key: b.brandKey, name: b.nameTh })}
                    >
                      {c.cancelHalalBtn}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </section>

          {CERT_IDS.filter((id): id is Exclude<CertId, 'halal'> => id !== 'halal').map(companyCard)}
        </div>
      </main>

      {cancelBrand ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={c.cancelHalalTitle}>
          <div className="modal-card">
            <h2 className="text-heading">{c.cancelHalalTitle}</h2>
            <p className="text-body">{c.cancelHalalBody(cancelBrand.name)}</p>
            <div className="rma-modal-actions">
              <button
                type="button"
                className="rma-btn-danger"
                onClick={() => {
                  onStateChange(cancelCertification(state, 'halal', cancelBrand.key).state);
                  setNotice(c.cancelledNotice(cancelBrand.name));
                  setCancelBrand(null);
                }}
              >
                {c.cancelConfirm}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setCancelBrand(null)}>
                {c.cancelBack}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
