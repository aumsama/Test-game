import { useState } from 'react';
import {
  FRANCHISE_ENTRY_FEE_THB,
  FRANCHISE_MAX_MONTHLY_CAP,
  FRANCHISE_ROYALTY_PCT,
  FRANCHISE_UNLOCK,
} from '../../config';
import { content } from '../../content';
import {
  cancelFranchiseGroup,
  findProvince,
  formatStars,
  franchiseBranchSalesThb,
  franchiseEligibility,
  franchiseGroupQc,
  franchiseGroupsOf,
  franchiseNextMonthBranches,
  franchiseProgramOf,
  franchiseRoyaltyPerDayThb,
  openFranchiseProgram,
  qcTone,
  roundHalfUp,
  setFranchiseMonthlyCap,
} from '../../engine';
import type { FranchiseGroup, GameState } from '../../state';

interface FranchiseBrandSectionProps {
  state: GameState;
  brandKey: string;
  brandName: string;
  onStateChange: (state: GameState) => void;
  onNotice: (text: string) => void;
}

function provinceName(provinceId: string): string {
  try {
    return findProvince(provinceId).name;
  } catch {
    return provinceId;
  }
}

function qcClass(qc: number | null): string {
  if (qc == null) return '';
  const tone = qcTone(qc);
  return tone === 'good' ? 'fin-good' : tone === 'bad' ? 'fin-warn' : '';
}

/** Thai franchise block inside one brand card on the Brands tab (AUM2-CHG-215). */
export function FranchiseBrandSection({
  state,
  brandKey,
  brandName,
  onStateChange,
  onNotice,
}: FranchiseBrandSectionProps) {
  const tr = content.franchise;
  const [open, setOpen] = useState(false);
  const [cancelling, setCancelling] = useState<FranchiseGroup | null>(null);

  const program = franchiseProgramOf(state, brandKey);
  const groups = franchiseGroupsOf(state, brandKey);
  const elig = franchiseEligibility(state, brandKey);
  const branches = groups.reduce((s, g) => s + g.branchCount, 0);
  const dayRunning = state.today != null;

  // Before the program opens: show the three rules and the open button only.
  if (!program) {
    return (
      <div className="rma-fr">
        <h3 className="rma-fr__title">
          <span>{tr.sectionTitle}</span>
          <span className="rma-badge rma-badge--tier">{tr.statusClosed}</span>
        </h3>
        <ul className="sum-list">
          <RuleRow ok={elig.meetsStars} label={tr.needStars(formatStars(elig.brandReputation))} />
          <RuleRow ok={elig.meetsBranches} label={tr.needBranches(elig.ownBranches, FRANCHISE_UNLOCK.minOwnBranches)} />
          <RuleRow
            ok={elig.meetsOperations}
            label={tr.needOperations(elig.operationsLevel, FRANCHISE_UNLOCK.minOperationsLevel)}
          />
        </ul>
        <button
          type="button"
          className="rma-btn-green"
          disabled={!elig.ok || dayRunning}
          onClick={() => {
            onStateChange(openFranchiseProgram(state, brandKey).state);
            onNotice(tr.openedNotice(brandName));
          }}
        >
          {tr.openBtn}
        </button>
      </div>
    );
  }

  const next = franchiseNextMonthBranches(state, brandKey);
  const qc = branches > 0 ? groups.reduce((s, g) => s + franchiseGroupQc(g) * g.branchCount, 0) / branches : null;
  const royalty = franchiseRoyaltyPerDayThb(state, brandKey);
  const salesPerBranch =
    branches > 0
      ? roundHalfUp(groups.reduce((s, g) => s + franchiseBranchSalesThb(state, g, false) * g.branchCount, 0) / branches)
      : 0;
  const missing = [
    elig.meetsStars ? null : tr.needStars(formatStars(elig.brandReputation)),
    elig.meetsBranches ? null : tr.needBranches(elig.ownBranches, FRANCHISE_UNLOCK.minOwnBranches),
    elig.meetsOperations ? null : tr.needOperations(elig.operationsLevel, FRANCHISE_UNLOCK.minOperationsLevel),
  ].filter((x): x is string => x != null);

  return (
    <div className="rma-fr">
      <h3 className="rma-fr__title">
        <span>{tr.sectionTitle}</span>
        <span className={`rma-badge ${program.monthlyCap > 0 ? 'rma-badge--strong' : 'rma-badge--integration'}`}>
          {program.monthlyCap > 0 ? tr.statusOpen : tr.statusPaused}
        </span>
      </h3>
      <div className="rma-fr__cap">
        <span className="rma-filter-label">{tr.capLabel}</span>
        <div className="rma-pills">
          {Array.from({ length: FRANCHISE_MAX_MONTHLY_CAP + 1 }, (_, n) => (
            <button
              key={n}
              type="button"
              className={`rma-pill ${program.monthlyCap === n ? 'rma-pill--on' : ''}`}
              onClick={() => onStateChange(setFranchiseMonthlyCap(state, brandKey, n).state)}
            >
              {tr.capVal(n)}
            </button>
          ))}
        </div>
      </div>
      <ul className="sum-list">
        <li className="sum-row">
          <span>{tr.franchiseBranchesLabel}</span>
          <b>{content.rivalsMa.provinceRowBranches(branches)}</b>
        </li>
        <li className="sum-row">
          <span>{tr.nextMonthLabel}</span>
          <b className={next > 0 ? 'fin-good' : ''}>
            {missing.length > 0 && program.monthlyCap > 0
              ? tr.nextMonthBlocked
              : tr.nextMonthVal(next, next * FRANCHISE_ENTRY_FEE_THB)}
          </b>
        </li>
        {qc != null ? (
          <li className="sum-row">
            <span>{tr.qcLabel}</span>
            <b className={qcClass(qc)}>{content.rivalsMa.qcVal(qc)}</b>
          </li>
        ) : null}
        {branches > 0 ? (
          <li className="sum-row">
            <span>{tr.salesPerBranchLabel}</span>
            <b>{content.rivalsMa.bahtPerDay(salesPerBranch)}</b>
          </li>
        ) : null}
        {branches > 0 ? (
          <li className="sum-row">
            <span>{tr.royaltyLabel}</span>
            <b className="fin-good">{content.rivalsMa.bahtPerDay(royalty)}</b>
          </li>
        ) : null}
      </ul>
      {missing.length > 0 && program.monthlyCap > 0 ? <div className="rma-warn-box">{missing.join(' ')}</div> : null}
      {groups.length > 0 ? (
        <>
          <button type="button" className="rma-accordion-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span>{tr.provinceListHeader(groups.length, branches)}</span>
            <span>{open ? '▲' : '▼'}</span>
          </button>
          {open ? (
            <div className="rma-prov-list">
              {groups.map((g) => (
                <div key={g.groupId} className="rma-prov-row">
                  <div className="rma-prov-row__info">
                    <span className="rma-prov-row__name">{provinceName(g.provinceId)}</span>
                    <span className="rma-prov-row__sub">
                      {content.rivalsMa.provinceRowBranches(g.branchCount)}
                      {' · '}
                      <span className={qcClass(franchiseGroupQc(g))}>
                        {content.rivalsMa.provinceRowQc(franchiseGroupQc(g))}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    className="rma-btn-danger"
                    disabled={dayRunning}
                    onClick={() => setCancelling(g)}
                  >
                    {tr.cancelBtn}
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </>
      ) : null}

      {cancelling ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={tr.cancelTitle}>
          <div className="modal-card">
            <h2 className="text-heading">{tr.cancelTitle}</h2>
            <p className="text-body">
              {tr.cancelTarget(brandName, provinceName(cancelling.provinceId), cancelling.branchCount)}
            </p>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{tr.cancelLoseLabel}</span>
                <b className="fin-warn">
                  {content.rivalsMa.bahtPerDay(
                    roundHalfUp(
                      cancelling.branchCount *
                        franchiseBranchSalesThb(state, cancelling, false) *
                        (FRANCHISE_ROYALTY_PCT / 100),
                    ),
                  )}
                </b>
              </li>
            </ul>
            <div className="rma-modal-actions">
              <button
                type="button"
                className="rma-btn-danger"
                onClick={() => {
                  const res = cancelFranchiseGroup(state, cancelling.groupId);
                  onStateChange(res.state);
                  onNotice(tr.cancelledNotice(res.result.branches, provinceName(cancelling.provinceId)));
                  setCancelling(null);
                }}
              >
                {tr.cancelConfirm(cancelling.branchCount)}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setCancelling(null)}>
                {tr.cancelBack}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RuleRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li className="sum-row">
      <span>{label}</span>
      <b className={ok ? 'fin-good' : 'fin-warn'}>{ok ? content.franchise.ruleOk : content.franchise.ruleMissing}</b>
    </li>
  );
}
