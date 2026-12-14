import { useMemo, useState } from 'react';
import {
  BUSINESS_IDS,
  IPO_MIN_OWNED_BRANCHES_MAI,
  IPO_MIN_OWNED_BRANCHES_SET,
  MA_INTEGRATION_PROFIT_FACTOR,
  RIVAL_HEALTH_IDS,
  RIVAL_TIER_IDS,
  businessOf,
  type RivalHealth,
  type RivalTier,
} from '../../config';
import { content } from '../../content';
import {
  allBranches,
  branchBrandKey,
  brandReputationOf,
  checkExecuteAcquisition,
  checkRationalizeManagedUnits,
  companyBranchFootprint,
  evaluateMaBoardVote,
  executeAcquisition,
  findProvince,
  formatStars,
  managedGroupQc,
  managedUnitsHqStatus,
  ownBranchesQc,
  qcTone,
  managedUnitsOf,
  rationalizeManagedUnits,
  rebrandTargetsForBusiness,
  rivalAcquisitionQuote,
  rivalChainsOf,
  rivalStarRevenueMultiplier,
  roundHalfUp,
  subBrandsOf,
  type MaMode,
} from '../../engine';
import type { GameState, ManagedUnitGroup, RivalChain } from '../../state';
import { FranchiseBrandSection } from '../components/FranchiseBrandSection';
import { GameHeader } from '../components/GameHeader';

interface RivalsMaScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

type RmaTab = 'brands' | 'rivals';

function provinceNameSafe(provinceId: string): string {
  try {
    return findProvince(provinceId).name;
  } catch {
    return provinceId;
  }
}

/** Sub-Brands, National Rival Chains & M&A management screen (AUM2-CHG-209). */
export function RivalsMaScreen({ state, onStateChange, onBack }: RivalsMaScreenProps) {
  const tr = content.rivalsMa;
  const [tab, setTab] = useState<RmaTab>('brands');
  const [notice, setNotice] = useState<string | null>(null);

  // Collapsible province breakdown per sub-brand (AGENTS.md §2 rule 9)
  const [openBrandKey, setOpenBrandKey] = useState<string | null>(null);

  // Rival filters
  const [tierFilter, setTierFilter] = useState<RivalTier | 'all'>('all');
  const [bizFilter, setBizFilter] = useState<string>('all');
  const [healthFilter, setHealthFilter] = useState<RivalHealth | 'all'>('all');

  // Acquisition modal state
  const [selectedRivalId, setSelectedRivalId] = useState<string | null>(null);
  const [maMode, setMaMode] = useState<MaMode>('keep_sub_brand');
  const [targetBrandKey, setTargetBrandKey] = useState<string>('');

  // Rationalize modal state
  const [closingGroup, setClosingGroup] = useState<{ group: ManagedUnitGroup; brandName: string } | null>(null);
  const [closeCount, setCloseCount] = useState<number>(1);

  const subBrands = useMemo(() => subBrandsOf(state), [state]);
  const managedGroups = managedUnitsOf(state);
  const hqStatus = useMemo(() => managedUnitsHqStatus(state), [state]);
  const footprint = useMemo(() => companyBranchFootprint(state), [state]);
  const allRivals = useMemo(() => rivalChainsOf(state), [state]);

  const ownedBranchesByBrand = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of allBranches(state)) {
      const k = branchBrandKey(b);
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return map;
  }, [state]);

  const managedGroupsByBrand = useMemo(() => {
    const map = new Map<string, ManagedUnitGroup[]>();
    for (const g of managedGroups) {
      const list = map.get(g.brandKey);
      if (list) list.push(g);
      else map.set(g.brandKey, [g]);
    }
    return map;
  }, [managedGroups]);

  const nonDefunctRivals = useMemo(() => allRivals.filter((r) => r.status !== 'defunct'), [allRivals]);
  const activeRivals = useMemo(() => allRivals.filter((r) => r.status === 'active'), [allRivals]);
  const filteredRivals = useMemo(() => {
    return nonDefunctRivals
      .filter((r) => (tierFilter === 'all' ? true : r.tier === tierFilter))
      .filter((r) => (bizFilter === 'all' ? true : r.businessTypeId === bizFilter))
      .filter((r) => (healthFilter === 'all' ? true : r.health === healthFilter))
      .sort((a, b) => {
        if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
        return a.totalBranches - b.totalBranches;
      });
  }, [allRivals, tierFilter, bizFilter, healthFilter]);

  const selectedRival: RivalChain | null = useMemo(
    () => (selectedRivalId ? allRivals.find((r) => r.rivalId === selectedRivalId) ?? null : null),
    [allRivals, selectedRivalId],
  );

  const openDealModal = (rival: RivalChain) => {
    const targets = rebrandTargetsForBusiness(state, rival.businessTypeId);
    setSelectedRivalId(rival.rivalId);
    setMaMode('keep_sub_brand');
    setTargetBrandKey(targets[0]?.brandKey ?? '');
  };

  const handleConfirmAcquisition = () => {
    if (!selectedRival) return;
    const opts = maMode === 'rebrand_merge' ? { mode: maMode, targetBrandKey } : { mode: maMode };
    const refusal = checkExecuteAcquisition(state, selectedRival.rivalId, opts);
    if (refusal) return;
    const res = executeAcquisition(state, selectedRival.rivalId, opts);
    onStateChange(res.state);
    setNotice(tr.acquisitionSuccess(res.result.rivalNameTh, res.result.branchesAcquired));
    setSelectedRivalId(null);
    setTab('brands');
  };

  const openRationalizeModal = (group: ManagedUnitGroup, brandName: string) => {
    setClosingGroup({ group, brandName });
    setCloseCount(Math.min(group.branchCount, Math.max(1, Math.ceil(group.branchCount / 2))));
  };

  const handleConfirmRationalize = () => {
    if (!closingGroup) return;
    const refusal = checkRationalizeManagedUnits(state, closingGroup.group.groupId, closeCount);
    if (refusal) return;
    const res = rationalizeManagedUnits(state, closingGroup.group.groupId, closeCount);
    onStateChange(res.state);
    setNotice(tr.rationalizeSuccess(res.result.closedCount, provinceNameSafe(closingGroup.group.provinceId)));
    setClosingGroup(null);
  };

  const dealQuote = selectedRival ? rivalAcquisitionQuote(state, selectedRival) : null;
  const dealVote = selectedRival ? evaluateMaBoardVote(state, selectedRival.rivalId) : null;
  const dealTargets = selectedRival ? rebrandTargetsForBusiness(state, selectedRival.businessTypeId) : [];
  const dealRefusal = selectedRival
    ? checkExecuteAcquisition(
        state,
        selectedRival.rivalId,
        maMode === 'rebrand_merge' ? { mode: maMode, targetBrandKey } : { mode: maMode },
      )
    : null;
  const dealTotalPay = dealQuote ? (maMode === 'rebrand_merge' ? dealQuote.totalWithRebrandThb : dealQuote.priceThb) : 0;

  return (
    <div className="shell">
      <GameHeader title={tr.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tr.backLabel}`} />

      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="rma-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'brands'}
            className={`rma-tab ${tab === 'brands' ? 'rma-tab--on' : ''}`}
            onClick={() => setTab('brands')}
          >
            {tr.tabBrands} ({subBrands.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'rivals'}
            className={`rma-tab ${tab === 'rivals' ? 'rma-tab--on' : ''}`}
            onClick={() => setTab('rivals')}
          >
            {tr.tabRivals} ({activeRivals.length})
          </button>
        </div>

        <div className="scroll-frame fin-frame">
          {notice ? <div className="rma-ok-box">{notice}</div> : null}

          {tab === 'brands' ? (
            <>
              <section className="info-card fin-card">
                <h2 className="info-card__title fin-title">
                  <span>{tr.portfolioTitle}</span>
                  <span className="fin-meta rma-meta-nowrap">{tr.hqCoverageBadge(hqStatus.hqCoveragePct)}</span>
                </h2>
                <div className="rma-stat-grid">
                  <div className="rma-stat-box">
                    <span className="rma-stat-box__label">{tr.ownedBranchesLabel}</span>
                    <span className="rma-stat-box__val">{tr.provinceRowBranches(footprint.ownedBranches)}</span>
                  </div>
                  <div className="rma-stat-box">
                    <span className="rma-stat-box__label">{tr.managedBranchesLabel}</span>
                    <span className="rma-stat-box__val">{tr.provinceRowBranches(footprint.managedBranches)}</span>
                  </div>
                  {hqStatus.franchiseBranches > 0 ? (
                    <div className="rma-stat-box">
                      <span className="rma-stat-box__label">{content.franchise.franchiseBranchesLabel}</span>
                      <span className="rma-stat-box__val">{tr.provinceRowBranches(hqStatus.franchiseBranches)}</span>
                    </div>
                  ) : null}
                </div>
                <ul className="sum-list">
                  <li className="sum-row">
                    <span>{tr.ipoProgressLabel}</span>
                    <b>{tr.ipoProgressVal(footprint.ownedBranches, IPO_MIN_OWNED_BRANCHES_MAI, IPO_MIN_OWNED_BRANCHES_SET)}</b>
                  </li>
                  <li className="sum-row">
                    <span>{hqStatus.franchiseBranches > 0 ? content.franchise.hqQuotaLabel : tr.hqQuotaLabel}</span>
                    <b>
                      {tr.hqQuotaVal(hqStatus.requiredQuota, hqStatus.ownedBranches, hqStatus.managedQuota)}
                      {hqStatus.franchiseBranches > 0 ? content.franchise.hqQuotaFranchisePart(hqStatus.franchiseQuota) : ''}
                    </b>
                  </li>
                  <li className="sum-row">
                    <span>{tr.hqOpsLabel}</span>
                    <b className={hqStatus.opsCapacity < hqStatus.requiredQuota ? 'fin-warn' : 'fin-good'}>
                      {tr.hqCapVal(hqStatus.opsCapacity, hqStatus.requiredQuota)}
                    </b>
                  </li>
                  <li className="sum-row">
                    <span>{tr.hqAccLabel}</span>
                    <b className={hqStatus.accCapacity < hqStatus.requiredQuota ? 'fin-warn' : 'fin-good'}>
                      {tr.hqCapVal(hqStatus.accCapacity, hqStatus.requiredQuota)}
                    </b>
                  </li>
                </ul>
                <div className="fin-bar" aria-label={tr.hqCoverageBadge(hqStatus.hqCoveragePct)}>
                  <div
                    className={`fin-bar__fill ${hqStatus.hqCoveragePct < 100 ? 'fin-bar__fill--warn' : ''}`}
                    style={{ width: `${Math.min(100, hqStatus.hqCoveragePct)}%` }}
                  />
                </div>
                {hqStatus.managedBranches + hqStatus.franchiseBranches > 0 && hqStatus.hqCoveragePct < 100 ? (
                  <div className="rma-warn-box">{tr.hqShortWarn(hqStatus.hqCoveragePct)}</div>
                ) : null}
              </section>

              {subBrands.length === 0 ? (
                <p className="hq-empty">{tr.noBrands}</p>
              ) : (
                subBrands.map((brand) => {
                  const ownedCount = ownedBranchesByBrand.get(brand.brandKey) ?? 0;
                  const groups = managedGroupsByBrand.get(brand.brandKey) ?? [];
                  const managedCount = groups.reduce((s, g) => s + g.branchCount, 0);
                  const repScore = brandReputationOf(state, brand.brandKey);
                  const maxIntegrationLeft = groups.reduce((m, g) => Math.max(m, g.integrationDaysLeft), 0);
                  const starMult = rivalStarRevenueMultiplier(repScore);
                  const estDailyProfit = groups.reduce((s, g) => {
                    const rev = g.branchCount * g.baseDailyRevenuePerBranchThb * starMult * (managedGroupQc(g) / 100);
                    const intFactor = g.integrationDaysLeft > 0 ? MA_INTEGRATION_PROFIT_FACTOR : 1;
                    return s + roundHalfUp(rev * (g.netMarginPct / 100) * intFactor);
                  }, 0);
                  const ownQc = ownedCount > 0 ? ownBranchesQc(state, brand.brandKey) : null;
                  const managedQc =
                    managedCount > 0 ? groups.reduce((s, g) => s + managedGroupQc(g) * g.branchCount, 0) / managedCount : null;
                  const isOpen = openBrandKey === brand.brandKey;

                  return (
                    <section key={brand.brandKey} className="info-card fin-card">
                      <h2 className="info-card__title fin-title">
                        <span>{brand.nameTh}</span>
                        <span className="rma-badge rma-badge--star">{tr.starsBadge(formatStars(repScore))}</span>
                      </h2>
                      <div className="rma-badge-row">
                        <span className="rma-badge rma-badge--tier">{businessOf(brand.businessTypeId).text.name}</span>
                        <span className={`rma-badge ${brand.origin === 'acquired' ? 'rma-badge--acquired' : 'rma-badge--owned'}`}>
                          {brand.origin === 'acquired' ? tr.originAcquired : tr.originOwned}
                        </span>
                        {managedCount > 0 ? (
                          <span className={`rma-badge ${maxIntegrationLeft > 0 ? 'rma-badge--integration' : 'rma-badge--strong'}`}>
                            {maxIntegrationLeft > 0 ? tr.integrationBadge(maxIntegrationLeft) : tr.integrationDoneBadge}
                          </span>
                        ) : null}
                      </div>

                      <div className="rma-stat-grid">
                        <div className="rma-stat-box">
                          <span className="rma-stat-box__label">{tr.ownedBranchesLabel}</span>
                          <span className="rma-stat-box__val">{tr.brandOwnedCount(ownedCount)}</span>
                        </div>
                        <div className="rma-stat-box">
                          <span className="rma-stat-box__label">{tr.managedBranchesLabel}</span>
                          <span className="rma-stat-box__val">{tr.brandManagedCount(managedCount)}</span>
                        </div>
                      </div>

                      {ownedCount > 0 || managedQc != null ? (
                        <ul className="sum-list">
                          {ownedCount > 0 ? (
                            <li className="sum-row">
                              <span>{tr.ownQcLabel}</span>
                              <b className={qcClass(ownQc)}>{ownQc != null ? tr.qcVal(ownQc) : tr.qcNoData}</b>
                            </li>
                          ) : null}
                          {managedQc != null ? (
                            <li className="sum-row">
                              <span>{tr.managedQcLabel}</span>
                              <b className={qcClass(managedQc)}>{tr.qcVal(managedQc)}</b>
                            </li>
                          ) : null}
                        </ul>
                      ) : null}

                      {managedCount > 0 ? (
                        <>
                          <ul className="sum-list">
                            <li className="sum-row">
                              <span>{tr.estDailyProfitLabel}</span>
                              <b className="fin-good">{tr.bahtPerDay(estDailyProfit)}</b>
                            </li>
                          </ul>
                          <button
                            type="button"
                            className="rma-accordion-btn"
                            aria-expanded={isOpen}
                            onClick={() => setOpenBrandKey(isOpen ? null : brand.brandKey)}
                          >
                            <span>{tr.provinceListHeader(groups.length, managedCount)}</span>
                            <span>{isOpen ? '▲' : '▼'}</span>
                          </button>
                          {isOpen ? (
                            <div className="rma-prov-list">
                              {groups.map((g) => (
                                <div key={g.groupId} className="rma-prov-row">
                                  <div className="rma-prov-row__info">
                                    <span className="rma-prov-row__name">{provinceNameSafe(g.provinceId)}</span>
                                    <span className="rma-prov-row__sub">
                                      {tr.provinceRowBranches(g.branchCount)}
                                      {' · '}
                                      <span className={qcClass(managedGroupQc(g))}>{tr.provinceRowQc(managedGroupQc(g))}</span>
                                      {g.integrationDaysLeft > 0 ? ` · ${tr.provinceRowIntegration(g.integrationDaysLeft)}` : ''}
                                    </span>
                                  </div>
                                  <button
                                    type="button"
                                    className="rma-btn-danger"
                                    disabled={state.today != null}
                                    onClick={() => openRationalizeModal(g, brand.nameTh)}
                                  >
                                    {tr.rationalizeBtn}
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : null}
                        </>
                      ) : null}
                      <FranchiseBrandSection
                        state={state}
                        brandKey={brand.brandKey}
                        brandName={brand.nameTh}
                        onStateChange={onStateChange}
                        onNotice={setNotice}
                      />
                    </section>
                  );
                })
              )}
            </>
          ) : (
            <>
              <section className="info-card fin-card">
                <h2 className="info-card__title fin-title">
                  <span>{tr.tabRivals}</span>
                  <span className="fin-meta rma-meta-nowrap">{tr.rivalsCountBadge(filteredRivals.length, nonDefunctRivals.length)}</span>
                </h2>
                <div className="rma-filter-group">
                  <span className="rma-filter-label">{tr.filterTierLabel}</span>
                  <div className="rma-pills">
                    <button
                      type="button"
                      className={`rma-pill ${tierFilter === 'all' ? 'rma-pill--on' : ''}`}
                      onClick={() => setTierFilter('all')}
                    >
                      {tr.filterAll}
                    </button>
                    {RIVAL_TIER_IDS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`rma-pill ${tierFilter === t ? 'rma-pill--on' : ''}`}
                        onClick={() => setTierFilter(t)}
                      >
                        {tr.tierName[t]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rma-filter-group">
                  <span className="rma-filter-label">{tr.filterHealthLabel}</span>
                  <div className="rma-pills">
                    <button
                      type="button"
                      className={`rma-pill ${healthFilter === 'all' ? 'rma-pill--on' : ''}`}
                      onClick={() => setHealthFilter('all')}
                    >
                      {tr.filterAll}
                    </button>
                    {RIVAL_HEALTH_IDS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        className={`rma-pill ${healthFilter === h ? 'rma-pill--on' : ''}`}
                        onClick={() => setHealthFilter(h)}
                      >
                        {tr.healthName[h]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="rma-filter-group">
                  <span className="rma-filter-label">{tr.filterBizLabel}</span>
                  <div className="rma-pills">
                    <button
                      type="button"
                      className={`rma-pill ${bizFilter === 'all' ? 'rma-pill--on' : ''}`}
                      onClick={() => setBizFilter('all')}
                    >
                      {tr.filterAll}
                    </button>
                    {BUSINESS_IDS.map((id) => (
                      <button
                        key={id}
                        type="button"
                        className={`rma-pill ${bizFilter === id ? 'rma-pill--on' : ''}`}
                        onClick={() => setBizFilter(id)}
                      >
                        {businessOf(id).text.name}
                      </button>
                    ))}
                  </div>
                </div>
              </section>

              {filteredRivals.length === 0 ? (
                <p className="hq-empty">{tr.noRivalsMatch}</p>
              ) : (
                filteredRivals.map((rival) => {
                  const quote = rivalAcquisitionQuote(state, rival);
                  const provinceCount = Object.keys(rival.branchCountByProvince).length;
                  const healthClass =
                    rival.health === 'distressed'
                      ? 'rma-badge--distressed'
                      : rival.health === 'strong'
                        ? 'rma-badge--strong'
                        : 'rma-badge--stable';
                  return (
                    <section key={rival.rivalId} className="info-card fin-card">
                      <h2 className="info-card__title fin-title">
                        <span>{rival.nameTh}</span>
                        <span className="rma-badge rma-badge--star">{tr.starsBadge(formatStars(rival.reputationScore))}</span>
                      </h2>
                      <div className="rma-badge-row">
                        <span className="rma-badge rma-badge--tier">{tr.tierName[rival.tier]}</span>
                        <span className="rma-badge rma-badge--owned">{businessOf(rival.businessTypeId).text.name}</span>
                        <span className={`rma-badge ${healthClass}`}>{tr.healthName[rival.health]}</span>
                        {rival.status === 'acquired' ? (
                          <span className="rma-badge rma-badge--acquired">{tr.rivalAcquiredBadge}</span>
                        ) : null}
                      </div>
                      <ul className="sum-list">
                        <li className="sum-row">
                          <span>{tr.rivalBranchesVal(rival.totalBranches, provinceCount, rival.regions.length)}</span>
                          <b>{tr.rivalMarginVal(rival.netMarginPct)}</b>
                        </li>
                        <li className="sum-row">
                          <span>{tr.rivalValuationLabel}</span>
                          <b>{tr.baht(rival.valuationThb)}</b>
                        </li>
                        {rival.status === 'active' ? (
                          <li className="sum-row">
                            <span>
                              {tr.rivalQuoteLabel} ({tr.rivalMultipleBadge(quote.healthMultiplier)})
                            </span>
                            <b className="fin-hl">{tr.baht(quote.priceThb)}</b>
                          </li>
                        ) : null}
                      </ul>
                      {rival.status === 'active' && quote.negDiscountPct > 0 ? (
                        <div className="fin-date">{tr.rivalNegDiscount(quote.negDiscountPct, quote.discountThb)}</div>
                      ) : null}
                      {rival.status === 'active' ? (
                        <button type="button" className="rma-btn-green" onClick={() => openDealModal(rival)}>
                          {tr.rivalInspectBtn}
                        </button>
                      ) : null}
                    </section>
                  );
                })
              )}
            </>
          )}
        </div>
      </main>

      {selectedRival && dealQuote && dealVote ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={tr.dealTitle}>
          <div className="modal-card">
            <h2 className="text-heading">{selectedRival.nameTh}</h2>
            <div className="rma-modal-scroll">
              <div className="rma-badge-row">
                <span className="rma-badge rma-badge--tier">{tr.tierName[selectedRival.tier]}</span>
                <span className="rma-badge rma-badge--owned">{businessOf(selectedRival.businessTypeId).text.name}</span>
                <span className="rma-badge rma-badge--star">{tr.starsBadge(formatStars(selectedRival.reputationScore))}</span>
              </div>

              <ul className="sum-list">
                <li className="sum-row">
                  <span>{tr.dealValuationRow}</span>
                  <b>{tr.baht(dealQuote.valuationThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tr.dealMultipleRow}</span>
                  <b>
                    {tr.healthName[selectedRival.health]} ({tr.rivalMultipleBadge(dealQuote.healthMultiplier)})
                  </b>
                </li>
                {dealQuote.negDiscountPct > 0 ? (
                  <li className="sum-row">
                    <span>{tr.dealNegRow(dealQuote.negPoints, dealQuote.negDiscountPct)}</span>
                    <b className="fin-good">−{tr.baht(dealQuote.discountThb)}</b>
                  </li>
                ) : null}
                <li className="sum-row">
                  <span>{tr.dealFinalPriceRow}</span>
                  <b>{tr.baht(dealQuote.priceThb)}</b>
                </li>
                {maMode === 'rebrand_merge' ? (
                  <li className="sum-row">
                    <span>{tr.dealRebrandFeeRow(selectedRival.totalBranches)}</span>
                    <b>+{tr.baht(dealQuote.rebrandCostThb)}</b>
                  </li>
                ) : null}
                <li className="sum-row">
                  <span>{tr.dealTotalPayRow}</span>
                  <b className="fin-hl">{tr.baht(dealTotalPay)}</b>
                </li>
                <li className="sum-row">
                  <span>{tr.dealCompanyCashRow}</span>
                  <b className={state.cashThb < dealTotalPay ? 'fin-warn' : 'fin-good'}>{tr.baht(state.cashThb)}</b>
                </li>
              </ul>

              <div className="rma-filter-group">
                <span className="rma-filter-label">{tr.strategyTitle}</span>
                <button
                  type="button"
                  className={`rma-choice-card ${maMode === 'keep_sub_brand' ? 'rma-choice-card--on' : ''}`}
                  onClick={() => setMaMode('keep_sub_brand')}
                >
                  <span className="rma-choice-card__title">{tr.strategyKeepTitle}</span>
                  <span className="rma-choice-card__desc">
                    {tr.strategyKeepDesc(selectedRival.nameTh, formatStars(selectedRival.reputationScore))}
                  </span>
                </button>
                <button
                  type="button"
                  className={`rma-choice-card ${maMode === 'rebrand_merge' ? 'rma-choice-card--on' : ''}`}
                  disabled={dealTargets.length === 0}
                  onClick={() => setMaMode('rebrand_merge')}
                >
                  <span className="rma-choice-card__title">{tr.strategyMergeTitle}</span>
                  <span className="rma-choice-card__desc">
                    {dealTargets.length > 0
                      ? tr.strategyMergeDesc(
                          (dealTargets.find((b) => b.brandKey === targetBrandKey) ?? dealTargets[0]).nameTh,
                          dealQuote.rebrandCostThb,
                        )
                      : tr.strategyMergeBlocked}
                  </span>
                </button>
                {maMode === 'rebrand_merge' && dealTargets.length > 1 ? (
                  <div className="rma-pills">
                    {dealTargets.map((b) => (
                      <button
                        key={b.brandKey}
                        type="button"
                        className={`rma-pill ${targetBrandKey === b.brandKey ? 'rma-pill--on' : ''}`}
                        onClick={() => setTargetBrandKey(b.brandKey)}
                      >
                        {b.nameTh}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="rma-filter-group">
                <span className="rma-filter-label">{tr.boardTitle}</span>
                {dealVote.votes.length === 0 ? (
                  <div className="rma-ok-box">{tr.boardSoleOwner}</div>
                ) : (
                  <>
                    <div className={dealVote.passed ? 'rma-ok-box' : 'rma-err-box'}>
                      {dealVote.passed ? tr.boardResultPass(dealVote.yesPct) : tr.boardResultFail(dealVote.yesPct)}
                    </div>
                    {dealVote.passed && dealVote.dissentingIds.length > 0 ? (
                      <div className="rma-warn-box">{tr.boardDissentWarn(dealVote.dissentingIds.length)}</div>
                    ) : null}
                    {dealVote.votes.map((v) => (
                      <div key={v.investorId} className="rma-vote-row">
                        <div className="rma-vote-row__top">
                          <span className="rma-vote-row__name">{v.investorName}</span>
                          <span className={`rma-vote-tag ${v.vote === 'yes' ? 'rma-vote-tag--yes' : 'rma-vote-tag--no'}`}>
                            {v.vote === 'yes' ? tr.boardVoteYes : tr.boardVoteNo}
                          </span>
                        </div>
                        <span className="rma-vote-row__reason">{tr.voteReason[v.reasonCode]}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>

              {dealRefusal ? <div className="rma-err-box">{tr.refusal[dealRefusal]}</div> : null}
            </div>

            <div className="rma-modal-actions">
              <button type="button" className="rma-btn-green" disabled={dealRefusal != null} onClick={handleConfirmAcquisition}>
                {tr.confirmBuyBtn(dealTotalPay)}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setSelectedRivalId(null)}>
                {tr.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {closingGroup ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={tr.rationalizeTitle}>
          <div className="modal-card">
            <h2 className="text-heading">{tr.rationalizeTitle}</h2>
            <p className="text-body">
              {tr.rationalizeTarget(closingGroup.brandName, provinceNameSafe(closingGroup.group.provinceId), closingGroup.group.branchCount)}
            </p>
            <div className="sum-row fin-steprow">
              <span>{tr.rationalizeCountLabel}</span>
              <span className="fin-step">
                <button
                  type="button"
                  className="fin-step__btn"
                  disabled={closeCount <= 1}
                  onClick={() => setCloseCount((c) => Math.max(1, c - 1))}
                >
                  −
                </button>
                <span className="fin-step__val">{closeCount}</span>
                <button
                  type="button"
                  className="fin-step__btn"
                  disabled={closeCount >= closingGroup.group.branchCount}
                  onClick={() => setCloseCount((c) => Math.min(closingGroup.group.branchCount, c + 1))}
                >
                  +
                </button>
              </span>
            </div>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{tr.rationalizeRemainLabel}</span>
                <b>{tr.provinceRowBranches(closingGroup.group.branchCount - closeCount)}</b>
              </li>
            </ul>
            <div className="rma-modal-actions">
              <button type="button" className="rma-btn-danger" onClick={handleConfirmRationalize}>
                {tr.rationalizeConfirm(closeCount)}
              </button>
              <button type="button" className="rma-btn-cancel" onClick={() => setClosingGroup(null)}>
                {tr.cancelBtn}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Text colour class for a store standard score (AUM2-CHG-214): green from 80, red below 70. */
function qcClass(qc: number | null): string {
  if (qc == null) return '';
  const tone = qcTone(qc);
  return tone === 'good' ? 'fin-good' : tone === 'bad' ? 'fin-warn' : '';
}
