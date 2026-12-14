import { useState, type ReactNode } from 'react';
import { COFOUNDER_RULES } from '../../config';
import {
  DEPT_CASH_RESERVE_OPTIONS_THB,
  DEPT_HR_MIN_SKILL_OPTIONS,
  HQ_BONUS_THB,
  HQ_HIRING_DEPARTMENTS,
  HQ_MAX_LEVEL,
  HQ_MORALE,
  HQ_ONBOARDING_DAYS,
  HQ_TRAINING_DAYS,
  HR_HIRE_START_MORALE_BY_LEVEL,
  INGREDIENT_OPTIONS,
  INVESTOR_RULES,
  LOGISTICS_REGIONS,
  MARKETING_BOOST_PCT_BY_LEVEL,
  OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL,
  OPERATIONS_PREP_WASTE_REDUCTION_PCT_BY_LEVEL,
  PACKAGING_OPTIONS,
  PRODUCTS,
  OFFICE_ADD_SEAT_STEP,
  TRUCK_PRICE_THB,
  TRUCK_RENT_PER_DAY_THB,
  investorArchetypeOf,
  type HqDepartmentId,
} from '../../config';
import { content } from '../../content';
import {
  HQ_REROLL_COST_THB,
  HQ_REROLL_MAX_PER_DAY,
  HQ_REROLL_TARGET_COST_THB,
  acceptInvestorOffer,
  accountingCapacity,
  accountingFineThb,
  accountingLoanRateDiscountPct,
  accountingOnboardedCoversAll,
  activeInvestorArchetypes,
  activeRegions,
  addOfficeSeats,
  addSeatsCost,
  addTruck,
  availableHqCandidates,
  boardMembers,
  branchCount,
  branchesPerAccountant,
  branchesPerTruckInRegion,
  branchIdsInRegion,
  buybackInvestor,
  buybackInvestorQuote,
  calendarDate,
  cancelHqTraining,
  checkAcceptInvestorOffer,
  checkAddSeats,
  checkAddTruck,
  checkBuybackInvestor,
  checkCancelHqTraining,
  checkHireHq,
  checkHqBonus,
  checkRentWarehouse,
  checkRerollHqCandidates,
  checkTrainHq,
  coveredBranchIds,
  deliveryBranchIds,
  deptEffectiveLevel,
  deptPoliciesOf,
  dismissInvestorOffers,
  equipmentSalePriceThb,
  findBranch,
  fireHqStaff,
  giveHqBonus,
  hasActiveInvestorOffers,
  hireHqStaff,
  hqMoraleFactor,
  hqRerollsLeft,
  hqSalaryThb,
  driverSalaryThb,
  inflatedThb,
  hqStaffSalaryThb,
  cofounderTitle,
  removeCofounderFromRole,
  hqTerminationQuote,
  hqTrainingCostThb,
  investorShareRatio,
  investorsOf,
  isHqOnboarded,
  isHqTraining,
  isMonthEnd,
  isTruckWorking,
  logisticsMaxRegions,
  logisticsOf,
  logisticsRegionsOf,
  logisticsStaffOf,
  ownerShare,
  holdingPurchasingDiscountPct,
  intlOps,
  purchasingDiscountPct,
  regionFuelDiscountPct,
  regionGap,
  regionNameTh,
  removeTruck,
  rentWarehouse,
  rerollHqCandidates,
  researchBranchesAtLevel,
  researchCapacity,
  researchOnboardedCoversAll,
  researchPersonCapacity,
  researchSopFoodBonus,
  researchUnlockDiscountPct,
  returnWarehouse,
  seatsUsed,
  setDeptPolicies,
  setLogisticsRegion,
  setLogisticsRegions,
  shareWeightedAvgTrust,
  subBrandsOf,
  takeoverDaysLeft,
  totalManagedBranchesOf,
  trainHqStaff,
  warehouseDepositThb,
  warehouseRentPerMonthThb,
} from '../../engine';
import type { DepartmentPolicies, DeptMorning, GameState, HqStaff, Investor } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { Portrait } from '../components/Portrait';
import { PersonName } from '../components/PersonName';

interface HeadOfficeScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  /** นโยบายสาขา (AUM2-CHG-147). */
  onPolicy: () => void;
  /** รายงานบริษัท (AUM2-CHG-150). */
  onReport: () => void;
  /** ประชุมคณะกรรมการบริษัทประจำไตรมาส (AUM2-CHG-184). */
  onBoardMeeting: () => void;
  /** ตลาดหุ้น mai (AUM2-CHG-191). */
  onStockMarket: () => void;
  /** แบรนด์ในเครือ คู่แข่ง และการซื้อกิจการ (AUM2-CHG-209). */
  onRivalsMa: () => void;
  onCertifications: () => void;
  onHolding: () => void;
  onInternational: () => void;
  onIncident: () => void;
}

/** Department icons from Aum's set (AUM2-CHG-147 / CHG-181). */
const DEPT_ICON: Partial<Record<HqDepartmentId, string>> = {
  accounting: 'ui/icons/icon_accounting.webp',
  hr: 'ui/icons/icon_hiring.webp',
  marketing: 'ui/icons/icon_viral_trend.webp',
  purchasing: 'ui/icons/icon_shopping_basket.webp',
  logistics: 'ui/icons/icon_on_time_delivery.webp',
  operations: 'ui/icons/icon_retail_shop.webp',
  research: 'ui/icons/icon_research_development.webp',
};
const deptIcon = (d: HqDepartmentId) => DEPT_ICON[d] ?? 'ui/icons/icon_org_chart.webp';
const MAX_LINES = 4;

const num = (v: number) => v.toLocaleString('th-TH');

/** สำนักงานใหญ่ (AUM2-CHG-146 / CHG-181 / CHG-184 / CHG-191 / CHG-209): takeover banner, investors/board, seats, 7 departments, staff and candidates. */
export function HeadOfficeScreen({
  state,
  onStateChange,
  onBack,
  onPolicy,
  onReport,
  onBoardMeeting,
  onStockMarket,
  onRivalsMa,
  onCertifications,
  onHolding,
  onInternational,
  onIncident,
}: HeadOfficeScreenProps) {
  const tc = content.company;
  const co = state.company!;
  const [firing, setFiring] = useState<HqStaff | null>(null);
  const [buyingBack, setBuyingBack] = useState<Investor | null>(null);
  const [targetDept, setTargetDept] = useState<HqDepartmentId>('accounting');
  const used = seatsUsed(state);
  const seatCost = addSeatsCost(state, OFFICE_ADD_SEAT_STEP);
  const seatRefusal = checkAddSeats(state, OFFICE_ADD_SEAT_STEP);
  const branches = branchCount(state);
  const capacity = accountingCapacity(state);
  const fine = accountingFineThb(state);
  const accDiscount = accountingLoanRateDiscountPct(state);
  const accOnboardedAll = accountingOnboardedCoversAll(state);
  const purchLv = deptEffectiveLevel(state, 'purchasing');
  const hrLv = deptEffectiveLevel(state, 'hr');
  const mktLv = deptEffectiveLevel(state, 'marketing');
  const opsLv = deptEffectiveLevel(state, 'operations');
  let monthEnd = state.day;
  while (!isMonthEnd(monthEnd)) monthEnd += 1;
  const addedPending = co.office.seatsAddedDay != null && calendarDate(co.office.seatsAddedDay).month === calendarDate(state.day).month ? co.office.seatsAdded ?? 0 : 0;
  const candidates = availableHqCandidates(state);
  const rerollsLeft = hqRerollsLeft(state);
  const generalRerollRefusal = checkRerollHqCandidates(state);
  const targetRerollRefusal = checkRerollHqCandidates(state, targetDept);
  const today = co.deptToday?.day === state.day ? co.deptToday : null;
  const regions = activeRegions(state);
  const delivered = new Set(deliveryBranchIds(state));
  const noDelivery = coveredBranchIds(state, 'purchasing').filter((id) => !delivered.has(id)).length;
  const policies = deptPoliciesOf(state);
  const policyLocked = state.today != null;
  const updatePolicy = (patch: Partial<DepartmentPolicies>) => onStateChange(setDeptPolicies(state, patch).state);
  const fireQuote = firing && !firing.cofounderId ? hqTerminationQuote(state, firing.staffId) : null;
  const buybackQuote = buyingBack ? buybackInvestorQuote(state, buyingBack.investorId) : null;
  const investors = investorsOf(state);
  const board = boardMembers(co);
  const boardIds = new Set(board.map((b) => b.investorId));
  const avgTrust = shareWeightedAvgTrust(co);
  const ownerPctStr = (Math.round(ownerShare(co) * 1000) / 10).toLocaleString('th-TH');
  const activePerks = activeInvestorArchetypes(state);
  const todayOffers = co.investorOffers?.day === state.day ? co.investorOffers.offers : [];
  const showOfferDismiss = hasActiveInvestorOffers(state);
  const takeover = co.takeoverNotice ?? null;

  const staffCard = (s: HqStaff) => {
    const training = isHqTraining(s);
    const trainRefusal = checkTrainHq(state, s.staffId);
    const cancelTrainRefusal = checkCancelHqTraining(state, s.staffId);
    const bonusRefusal = checkHqBonus(state, s.staffId);
    const onboarded = isHqOnboarded(s, state.day);
    const onboardLeft = Math.max(0, HQ_ONBOARDING_DAYS - (state.day - s.hiredDay));
    const maxRegions = s.department === 'logistics' ? logisticsMaxRegions(s.level) : 0;
    const staffRegions = s.department === 'logistics' ? logisticsRegionsOf(s) : [];
    const toggleRegion = (regionId: string) => {
      const next = staffRegions.includes(regionId)
        ? staffRegions.filter((r) => r !== regionId)
        : staffRegions.length < maxRegions
          ? [...staffRegions, regionId]
          : staffRegions;
      if (next !== staffRegions) onStateChange(setLogisticsRegions(state, s.staffId, next).state);
    };
    const coveredCount =
      s.department === 'research'
        ? researchPersonCapacity(s.level, s.morale)
        : s.department === 'logistics'
          ? staffRegions.reduce((sum, r) => sum + branchIdsInRegion(state, r).length, 0)
          : Math.floor(branchesPerAccountant(s.level) * hqMoraleFactor(s.morale));
    return (
      <div key={s.staffId} className="info-card mg-person">
        <div className="mg-person__top">
          <Portrait portraitId={s.portraitId ?? null} size={76} />
          <div className="mg-person__text">
            <span className="mg-role mg-role--staff">
              <GameImage path={deptIcon(s.department)} imageCode={s.department} className="mg-role__icon" />
              {tc.departments[s.department]}
            </span>
            {s.cofounderId ? <span className="mg-role mg-role--manager">{cofounderTitle(s.department)}</span> : null}
            <span className="mg-person__name"><PersonName name={s.name} /></span>
            {!onboarded && (s.department === 'accounting' || s.department === 'research') ? (
              <span className="hq-onboard">{tc.onboardingDaysLeft(onboardLeft)}</span>
            ) : null}
          </div>
          <span className={`mg-tag mg-person__side ${training ? 'hq-tag--train' : 'mg-tag--ok'}`}>
            {training ? tc.training(s.trainingDaysLeft ?? 0) : tc.working}
          </span>
        </div>
        <div className="mg-inset">
          <div className="mg-tiles">
            <span className="mg-tile">
              <b className="mg-tile__value">{s.level}</b>
              <span className="mg-tile__label">{tc.levelLabel}</span>
            </span>
            <span className="mg-tile">
              <b className="mg-tile__value">{coveredCount}</b>
              <span className="mg-tile__label">{tc.covers}</span>
            </span>
            <span className="mg-tile mg-tile--wage">
              <b className="mg-tile__value">
                <GameImage path="ui/icons/icon_cash_and_coins.webp" imageCode="icon_cash_and_coins" className="mg-tile__icon" />
                {num(hqStaffSalaryThb(s, state.day))}
              </b>
              <span className="mg-tile__label">{tc.salaryMonth}</span>
            </span>
          </div>
          {s.department === 'logistics' ? (
            maxRegions === 1 ? (
              <label className="hq-region">
                <span className="hq-region__label">{tc.lgRegionPick}</span>
                <select
                  className="bl-select hq-region__select"
                  value={staffRegions[0] ?? ''}
                  disabled={state.today != null}
                  onChange={(e) => onStateChange(setLogisticsRegion(state, s.staffId, e.target.value).state)}
                >
                  {LOGISTICS_REGIONS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nameTh}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="hq-regions">
                <span className="hq-region__label">{tc.lgRegionPickCount(staffRegions.length, maxRegions)}</span>
                <div className="hq-regions__chips">
                  {LOGISTICS_REGIONS.map((r) => {
                    const picked = staffRegions.includes(r.id);
                    const disabled = state.today != null || (!picked && staffRegions.length >= maxRegions);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        className={`mk-chip ${picked ? 'mk-chip--on' : ''}`}
                        disabled={disabled}
                        onClick={() => toggleRegion(r.id)}
                      >
                        {r.nameTh}
                      </button>
                    );
                  })}
                </div>
              </div>
            )
          ) : null}
          <Morale morale={s.morale} />
          {s.morale < HQ_MORALE.fullAt ? <p className="mg-alert mg-alert--bad">{tc.moraleLow}</p> : null}
        </div>
        <div className="mg-actions">
          <button
            type="button"
            className="btn btn-primary st-btn"
            disabled={bonusRefusal != null}
            onClick={() => onStateChange(giveHqBonus(state, s.staffId).state)}
          >
            {tc.hqBonus(HQ_BONUS_THB)}
          </button>
          {training ? (
            <button
              type="button"
              className="btn mg-btn mg-btn--stop st-btn"
              disabled={cancelTrainRefusal != null}
              onClick={() => onStateChange(cancelHqTraining(state, s.staffId).state)}
            >
              {tc.hqCancelTrain}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary st-btn"
              disabled={trainRefusal != null}
              onClick={() => onStateChange(trainHqStaff(state, s.staffId).state)}
            >
              {s.level >= HQ_MAX_LEVEL ? tc.hqTrainMax : tc.hqTrain(hqTrainingCostThb(state), HQ_TRAINING_DAYS)}
            </button>
          )}
          <button type="button" className="btn mg-btn mg-btn--stop st-btn mg-actions__wide" disabled={state.today != null} onClick={() => setFiring(s)}>
            {s.cofounderId ? tc.cofRemoveRole : tc.hqFire}
          </button>
        </div>
      </div>
    );
  };

  const candidateCard = (c: HqStaff) => {
    const refusal = checkHireHq(state, c.staffId);
    const coverVal =
      c.department === 'logistics'
        ? tc.lgRegionsCount(logisticsMaxRegions(c.level))
        : c.department === 'research'
          ? researchBranchesAtLevel(c.level)
          : branchesPerAccountant(c.level);
    return (
      <div key={c.staffId} className="info-card mg-person">
        <div className="mg-person__top">
          <Portrait portraitId={c.portraitId ?? null} size={64} />
          <div className="mg-person__text">
            <span className="mg-role mg-role--staff">
              <GameImage path={deptIcon(c.department)} imageCode={c.department} className="mg-role__icon" />
              {tc.departments[c.department]}
            </span>
            <span className="mg-person__name"><PersonName name={c.name} /></span>
          </div>
        </div>
        <div className="mg-tiles">
          <span className="mg-tile">
            <b className="mg-tile__value">{c.level}</b>
            <span className="mg-tile__label">{tc.levelLabel}</span>
          </span>
          <span className="mg-tile">
            <b className="mg-tile__value">{coverVal}</b>
            <span className="mg-tile__label">{c.department === 'logistics' ? tc.coversRegions : tc.covers}</span>
          </span>
          <span className="mg-tile mg-tile--wage">
            <b className="mg-tile__value">
              <GameImage path="ui/icons/icon_cash_and_coins.webp" imageCode="icon_cash_and_coins" className="mg-tile__icon" />
              {num(hqSalaryThb(c.level, state.day))}
            </b>
            <span className="mg-tile__label">{tc.salaryMonth}</span>
          </span>
        </div>
        <button
          type="button"
          className="btn mg-btn mg-btn--go"
          disabled={refusal != null}
          onClick={() => onStateChange(hireHqStaff(state, c.staffId).state)}
        >
          {refusal === 'salary_due' ? tc.hqSalaryDueLock : refusal === 'already_hired' ? tc.hqHired : refusal === 'no_seat' ? tc.noSeat : tc.hqHire}
        </button>
      </div>
    );
  };

  return (
    <div className="shell">
      <GameHeader title={tc.hqHeading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${tc.hqBack}`} />
      <main className="shell__body shell__body--fixed shell__body--compact corp-ui corp-hq">
        <div className="scroll-frame fin-frame">
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onPolicy}>
            <GameImage path="ui/icons/icon_org_chart.webp" imageCode="icon_org_chart" className="hq-policy__icon" />
            {tc.policyButton} ›
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onReport}>
            <GameImage path="ui/icons/icon_business_plan.webp" imageCode="icon_business_plan" className="hq-policy__icon" />
            {tc.reportButton} ›
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onStockMarket}>
            <GameImage path="ui/icons/icon_cash_and_coins.webp" imageCode="icon_cash_and_coins" className="hq-policy__icon" />
            {co.stockMarket?.status === 'listed' && co.stockMarket.ticker && co.stockMarket.sharePriceThb != null
              ? `${tc.stockButton} ${co.stockMarket.ticker} ${tc.stockPriceUnit(co.stockMarket.sharePriceThb)} ›`
              : co.stockMarket?.status === 'roadshow'
                ? `${tc.stockButton} ${tc.stockBadgeRoadshow} ›`
                : `${tc.stockButton} ›`}
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onRivalsMa}>
            <GameImage path="ui/icons/icon_retail_shop.webp" imageCode="icon_retail_shop" className="hq-policy__icon" />
            {content.rivalsMa.hqButtonSub(subBrandsOf(state).length, totalManagedBranchesOf(state))} ›
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onCertifications}>
            <GameImage path="ui/icons/icon_tax_law.webp" imageCode="icon_tax_law" className="hq-policy__icon" />
            {content.certifications.hqButton} ›
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onHolding}>
            <GameImage path="ui/icons/icon_business_plan.webp" imageCode="icon_business_plan" className="hq-policy__icon" />
            {content.holding.hqButton} ›
          </button>
          <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onInternational}>
            <GameImage path="ui/icons/icon_exchange_rate.webp" imageCode="icon_exchange_rate" className="hq-policy__icon" />
            {content.international.hqButtonSub(new Set(intlOps(state).map((o) => o.countryId)).size, intlOps(state).reduce((s, o) => s + o.branchCount, 0))} ›
          </button>

          {co.incidents?.pending ? (
            <section className="info-card fin-card inv-board-cta" role="alert">
              <h2 className="info-card__title fin-title">{content.incidents.hqButtonPending}</h2>
              <button type="button" className="btn mg-btn mg-btn--go fin-btn" onClick={onIncident}>
                {content.incidents.titleOf(co.incidents.pending.incidentId)} ›
              </button>
            </section>
          ) : (
            <button type="button" className="btn btn-primary fin-btn hq-policy" onClick={onIncident}>
              <GameImage path="ui/icons/icon_breaking_news.webp" imageCode="icon_breaking_news" className="hq-policy__icon" />
              {content.incidents.hqButton} ›
            </button>
          )}

          {takeover ? (
            <section className="info-card fin-card inv-takeover" role="alert">
              <h2 className="info-card__title fin-title inv-takeover__title">{tc.takeoverBannerTitle(takeoverDaysLeft(state))}</h2>
              <p className="text-label fin-p inv-takeover__body">
                {tc.takeoverBannerBody(content.day.date(calendarDate(takeover.deadlineDay)))}
              </p>
            </section>
          ) : null}

          {co.pendingBoardMeeting ? (
            <section className="info-card fin-card inv-board-cta">
              <h2 className="info-card__title fin-title">{tc.boardPendingTitle}</h2>
              <button type="button" className="btn mg-btn mg-btn--go fin-btn" onClick={onBoardMeeting}>
                {tc.boardPendingBtn} ›
              </button>
            </section>
          ) : null}

          {todayOffers.length > 0 ? (
            <section className="market-group mg-panel">
              <h2 className="info-card__title fin-title hq-band">
                {tc.offersTitle} <span className="fin-meta">{tc.offersCount(todayOffers.length)}</span>
              </h2>
              {todayOffers.map((offer) => {
                const def = investorArchetypeOf(offer.archetype);
                const acceptRefusal = checkAcceptInvestorOffer(state, offer.offerId);
                return (
                  <div key={offer.offerId} className="info-card mg-person inv-card">
                    <div className="mg-person__top">
                      <Portrait portraitId={offer.portraitId} size={64} />
                      <div className="mg-person__text">
                        <span className="mg-role inv-arch-badge">{def.nameTh}</span>
                        <span className="mg-person__name">
                          <PersonName name={offer.name} />
                        </span>
                      </div>
                      {offer.accepted ? <span className="mg-tag mg-person__side mg-tag--ok">{tc.offerAcceptedTag}</span> : null}
                    </div>
                    <p className="inv-pitch">“{offer.pitchThb}”</p>
                    {def.perkLabelTh ? <div className="inv-perk-pill">{def.perkLabelTh}</div> : null}
                    <ul className="sum-list inv-facts">
                      <li className="sum-row">
                        <span>{tc.offerSharePct}</span>
                        <b>{num(offer.sharePct)}%</b>
                      </li>
                      <li className="sum-row sum-row--good">
                        <span>{tc.offerPrice}</span>
                        <b>{tc.baht(offer.offerPriceThb)}</b>
                      </li>
                    </ul>
                    {!offer.accepted ? (
                      <button
                        type="button"
                        className="btn mg-btn mg-btn--go"
                        disabled={acceptRefusal != null}
                        onClick={() => onStateChange(acceptInvestorOffer(state, offer.offerId).state)}
                      >
                        {tc.offerAcceptBtn(offer.offerPriceThb, offer.sharePct)}
                      </button>
                    ) : null}
                  </div>
                );
              })}
              {showOfferDismiss ? (
                <button
                  type="button"
                  className="btn mg-btn mg-btn--neutral fin-btn"
                  onClick={() => onStateChange(dismissInvestorOffers(state).state)}
                >
                  {tc.offerDismissBtn}
                </button>
              ) : null}
            </section>
          ) : null}

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.investorsTitle}
              {co.nextBoardDay && investors.length > 0 ? (
                <span className="fin-meta">{tc.nextBoardDate(content.day.date(calendarDate(co.nextBoardDay)))}</span>
              ) : null}
            </h2>
            <ul className="sum-list">
              <li className={`sum-row ${ownerShare(co) < 0.5 ? 'sum-row--bad' : ''}`}>
                <span>{tc.ownerShareRow}</span>
                <b>{ownerPctStr}%</b>
              </li>
              {investors.length > 0 ? (
                <>
                  <li className={`sum-row ${avgTrust < 30 ? 'sum-row--bad' : avgTrust < 50 ? 'sum-row--warn' : ''}`}>
                    <span>{tc.avgTrustRow}</span>
                    <b>{tc.avgTrustValue(avgTrust)}</b>
                  </li>
                  <li className="sum-row">
                    <span>{tc.boardSeatsRow}</span>
                    <b>{tc.boardSeatsValue(board.length, INVESTOR_RULES.boardMaxSeats)}</b>
                  </li>
                </>
              ) : null}
            </ul>
            {investors.length === 0 ? <p className="text-label fin-p">{tc.investorsEmpty}</p> : null}
            {activePerks.length > 0 ? (
              <div className="inv-perks-box">
                <span className="hq-pol__label">{tc.activePerksTitle}</span>
                <div className="inv-perks-list">
                  {activePerks.map((arch) => (
                    <span key={arch} className="inv-perk-pill inv-perk-pill--sm">
                      {investorArchetypeOf(arch).perkLabelTh}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
            {(co.activeMissions?.length ?? 0) > 0 ? (
              <div className="inv-missions-box">
                <span className="hq-pol__label">{tc.activeMissionsTitle}</span>
                <div className="bm-list">
                  {co.activeMissions!.map((m) => (
                    <div key={m.missionId} className="bm-card bm-card--compact">
                      <div className="bm-card__top">
                        <span className="bm-card__who">
                          {m.investorName} · {investorArchetypeOf(m.archetype).nameTh}
                        </span>
                        <span className="fin-meta">{tc.activeMissionsDue(content.day.date(calendarDate(m.dueDay)))}</span>
                      </div>
                      <p className="bm-card__title">{m.titleTh}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {investors.length > 0 ? (
              <div className="inv-list">
                {investors.map((inv) => {
                  const def = investorArchetypeOf(inv.archetype);
                  const isBoard = boardIds.has(inv.investorId);
                  const pctStr = (Math.round(investorShareRatio(co, inv.shares) * 1000) / 10).toLocaleString('th-TH');
                  const quote = buybackInvestorQuote(state, inv.investorId);
                  const bbRefusal = checkBuybackInvestor(state, inv.investorId);
                  return (
                    <div key={inv.investorId} className="info-card mg-person inv-card">
                      <div className="mg-person__top">
                        <Portrait portraitId={inv.portraitId} size={64} />
                        <div className="mg-person__text">
                          <span className="mg-role inv-arch-badge">
                            {inv.cofounder ? `${def.nameTh} ${cofounderTitle(inv.cofounder.department)}` : def.nameTh}
                          </span>
                          <span className="mg-person__name">
                            <PersonName name={inv.name} />
                          </span>
                        </div>
                        <span className={`mg-tag mg-person__side ${isBoard ? 'hq-tag--train' : 'mg-tag--ok'}`}>
                          {isBoard ? tc.boardRoleBadge : tc.minorityRoleBadge}
                        </span>
                      </div>
                      <div className="mg-inset">
                        <div className="mg-tiles">
                          <span className="mg-tile">
                            <b className="mg-tile__value">{pctStr}%</b>
                            <span className="mg-tile__label">{tc.investorShareLabel}</span>
                          </span>
                          <span className="mg-tile">
                            <b className="mg-tile__value">{inv.trust}/100</b>
                            <span className="mg-tile__label">{tc.investorTrustLabel}</span>
                          </span>
                          <span className="mg-tile mg-tile--wage">
                            <b className="mg-tile__value">{num(inv.investedThb)}</b>
                            <span className="mg-tile__label">{tc.investorInvestedLabel}</span>
                          </span>
                        </div>
                        <div className="inv-trust-bar">
                          <div
                            className={`inv-trust-bar__fill ${inv.trust < 30 ? 'inv-trust-bar__fill--bad' : inv.trust < 50 ? 'inv-trust-bar__fill--warn' : ''}`}
                            style={{ width: `${Math.min(100, Math.max(0, inv.trust))}%` }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary st-btn"
                        disabled={bbRefusal === 'selling'}
                        onClick={() => setBuyingBack(inv)}
                      >
                        {tc.buybackBtn(quote.buybackPriceThb)}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {tc.seatsTitle} <span className="fin-meta">{tc.seatsUsed(used, co.office.seats)}</span>
            </h2>
            <div className="fin-bar">
              <div className={`fin-bar__fill ${used >= co.office.seats ? 'fin-bar__fill--warn' : ''}`} style={{ width: `${Math.min(100, (used / co.office.seats) * 100)}%` }} />
            </div>
            {addedPending > 0 ? <p className="text-label fin-p">{tc.rentFromNextMonth(addedPending)}</p> : null}
            <button
              type="button"
              className="btn btn-primary fin-btn"
              disabled={seatRefusal != null}
              onClick={() => onStateChange(addOfficeSeats(state, OFFICE_ADD_SEAT_STEP).state)}
            >
              {seatRefusal === 'company_cash' ? tc.addSeatsShort : tc.addSeats(OFFICE_ADD_SEAT_STEP, seatCost.totalThb)}
            </button>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              <span className="hq-dept">
                <GameImage path={deptIcon('accounting')} imageCode="accounting" className="hq-dept__icon" />
                {tc.accountingTitle}
              </span>
            </h2>
            <ul className="sum-list">
              <li className={`sum-row ${fine > 0 ? 'sum-row--bad' : ''}`}>
                <span>{tc.accountingCovers}</span>
                <b>{tc.accountingCoversValue(capacity, branches)}</b>
              </li>
              {accDiscount > 0 ? (
                <li className="sum-row">
                  <span>{tc.accountingLoanDiscount}</span>
                  <b>{tc.accountingLoanDiscountValue(accDiscount)}</b>
                </li>
              ) : fine === 0 && !accOnboardedAll ? (
                <li className="sum-row">
                  <span>{tc.accountingLoanDiscount}</span>
                  <b>{tc.onboardingWait}</b>
                </li>
              ) : null}
            </ul>
            {fine > 0 ? (
              <p className="text-label fin-p fin-warn">{tc.accountingFineNext(fine, content.day.date(calendarDate(monthEnd)))}</p>
            ) : (
              <p className="text-label fin-p fin-hl">{tc.accountingOk}</p>
            )}
            {co.salaryDueThb > 0 ? <p className="text-label fin-p fin-warn">{tc.salaryOwed(co.salaryDueThb)}</p> : null}
            <div className="hq-pol">
              <div className="hq-pol__row">
                <span className="hq-pol__label">{tc.policyCashReserveLabel}</span>
                <div className="hq-pol__chips">
                  {DEPT_CASH_RESERVE_OPTIONS_THB.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className={`mk-chip ${policies.cashReserveThb === amt ? 'mk-chip--on' : ''}`}
                      disabled={policyLocked}
                      onClick={() => updatePolicy({ cashReserveThb: amt })}
                    >
                      {tc.policyCashReserveOption(amt)}
                    </button>
                  ))}
                </div>
                <p className="hq-pol__hint">{tc.policyCashReserveHint}</p>
              </div>
            </div>
          </section>

          <DeptCard
            state={state}
            department="purchasing"
            title={tc.purchasingTitle}
            uncovered={tc.purchasingUncovered}
            lines={purchasingLines(state, today)}
            extra={noDelivery > 0 ? tc.purchasingNoDelivery(noDelivery) : null}
            stats={purchLv > 0 ? [{ label: tc.purchasingDiscountLabel, value: tc.purchasingDiscountValue(purchasingDiscountPct(state) + holdingPurchasingDiscountPct(state)) }] : []}
          >
            <div className="hq-pol">
              <div className="hq-pol__row">
                <span className="hq-pol__label">{tc.policyPurchasingModeLabel}</span>
                <div className="hq-pol__chips">
                  {(['manual', 'auto_20', 'auto_30'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      className={`mk-chip ${policies.purchasingStockMode === mode ? 'mk-chip--on' : ''}`}
                      disabled={policyLocked}
                      onClick={() => updatePolicy({ purchasingStockMode: mode })}
                    >
                      {tc.policyPurchasingModes[mode]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </DeptCard>
          <ResearchCard state={state} />
          <DeptCard
            state={state}
            department="hr"
            title={tc.hrTitle}
            uncovered={tc.hrUncovered}
            lines={hrLines(state, today)}
            stats={hrLv > 0 ? [{ label: tc.hrStartMorale, value: tc.hrStartMoraleValue(HR_HIRE_START_MORALE_BY_LEVEL[hrLv - 1]) }] : []}
          >
            <div className="hq-pol">
              <div className="hq-pol__row">
                <span className="hq-pol__label">{tc.policyHrMinSkillLabel}</span>
                <div className="hq-pol__chips">
                  {DEPT_HR_MIN_SKILL_OPTIONS.map((pts) => (
                    <button
                      key={pts}
                      type="button"
                      className={`mk-chip ${policies.hrMinSkillPoints === pts ? 'mk-chip--on' : ''}`}
                      disabled={policyLocked}
                      onClick={() => updatePolicy({ hrMinSkillPoints: pts })}
                    >
                      {tc.policyHrMinSkillOption(pts)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="hq-pol__row hq-pol__toggle">
                <span className="hq-pol__label">{tc.policyHrAutoTrainLabel}</span>
                <button
                  type="button"
                  className={`btn st-btn hq-pol__switch ${policies.hrAutoTrainStaff ? 'mg-btn mg-btn--go' : 'mg-btn mg-btn--neutral'}`}
                  disabled={policyLocked}
                  onClick={() => updatePolicy({ hrAutoTrainStaff: !policies.hrAutoTrainStaff })}
                >
                  {policies.hrAutoTrainStaff ? tc.policyOn : tc.policyOff}
                </button>
              </div>
            </div>
          </DeptCard>
          <DeptCard
            state={state}
            department="marketing"
            title={tc.marketingDeptTitle}
            uncovered={tc.marketingUncovered}
            lines={marketingLines(state, today)}
            stats={mktLv > 0 && MARKETING_BOOST_PCT_BY_LEVEL[mktLv - 1] > 0 ? [{ label: tc.marketingBoostLabel, value: tc.marketingBoostValue(MARKETING_BOOST_PCT_BY_LEVEL[mktLv - 1]) }] : []}
          >
            <div className="hq-pol">
              <div className="hq-pol__row hq-pol__toggle">
                <span className="hq-pol__label">{tc.policyMktProfitableLabel}</span>
                <button
                  type="button"
                  className={`btn st-btn hq-pol__switch ${policies.marketingInfluencerOnlyProfitable ? 'mg-btn mg-btn--go' : 'mg-btn mg-btn--neutral'}`}
                  disabled={policyLocked}
                  onClick={() => updatePolicy({ marketingInfluencerOnlyProfitable: !policies.marketingInfluencerOnlyProfitable })}
                >
                  {policies.marketingInfluencerOnlyProfitable ? tc.policyOn : tc.policyOff}
                </button>
              </div>
            </div>
          </DeptCard>
          <DeptCard
            state={state}
            department="operations"
            title={tc.operationsTitle}
            uncovered={tc.operationsUncovered}
            lines={operationsLines(state, today)}
            stats={
              opsLv > 0
                ? [
                    { label: tc.operationsWasteLabel, value: tc.pctMinus(OPERATIONS_PREP_WASTE_REDUCTION_PCT_BY_LEVEL[opsLv - 1]) },
                    { label: tc.operationsDepLabel, value: tc.pctMinus(OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL[opsLv - 1]) },
                  ]
                : []
            }
          />

          <section className="market-group mg-panel">
            <h2 className="info-card__title fin-title hq-band">
              <span className="hq-dept">
                <GameImage path={deptIcon('logistics')} imageCode="logistics" className="hq-dept__icon" />
                {tc.logisticsTitle}
              </span>
            </h2>
            {regions.length === 0 ? <p className="info-card info-card__empty hq-empty">{tc.logisticsNone}</p> : null}
            {regions.map((r) => (
              <RegionCard key={r} state={state} regionId={r} delivered={delivered} onStateChange={onStateChange} />
            ))}
          </section>

          <section className="market-group mg-panel">
            <h2 className="info-card__title fin-title hq-band">{tc.staffTitle}</h2>
            {co.staff.length === 0 ? <p className="info-card info-card__empty hq-empty">{tc.staffNone}</p> : co.staff.map(staffCard)}
          </section>

          <section className="market-group mg-panel">
            <h2 className="info-card__title fin-title hq-band">{tc.candidatesTitle}</h2>
            <div className="info-card fin-card hq-reroll">
              <p className="text-label fin-p">
                {rerollsLeft > 0 ? tc.hqRerollLeft(rerollsLeft, HQ_REROLL_MAX_PER_DAY) : tc.hqRerollLimit}
              </p>
              <button
                type="button"
                className="btn btn-primary fin-btn"
                disabled={generalRerollRefusal != null}
                onClick={() => onStateChange(rerollHqCandidates(state).state)}
              >
                {generalRerollRefusal === 'company_cash' ? tc.hqRerollCashShort : tc.hqRerollGeneral(HQ_REROLL_COST_THB)}
              </button>
              <div className="hq-reroll__target">
                <select
                  className="bl-select hq-reroll__select"
                  aria-label={tc.hqRerollTargetLabel}
                  value={targetDept}
                  disabled={state.today != null || rerollsLeft <= 0}
                  onChange={(e) => setTargetDept(e.target.value as HqDepartmentId)}
                >
                  {HQ_HIRING_DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {tc.departments[dept]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn mg-btn mg-btn--go st-btn hq-reroll__btn"
                  disabled={targetRerollRefusal != null}
                  onClick={() => onStateChange(rerollHqCandidates(state, targetDept).state)}
                >
                  {targetRerollRefusal === 'company_cash' ? tc.hqRerollCashShort : tc.hqRerollTargetBtn(HQ_REROLL_TARGET_COST_THB)}
                </button>
              </div>
            </div>
            {candidates.length === 0 ? (
              <p className="info-card info-card__empty hq-empty">{tc.candidatesAllHired}</p>
            ) : (
              candidates.map(candidateCard)
            )}
          </section>
        </div>
      </main>

      {firing && fireQuote ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{tc.fireTitle(firing.name)}</h2>
            <p className="hq-fire-tenure">
              {tc.departments[firing.department]} · {tc.fireTenure(fireQuote.tenureDays)}
            </p>
            <div className="hq-fire-box">
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{tc.fireAccruedSalary}</span>
                  <b>{tc.baht(fireQuote.accruedSalaryThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.fireNoticePay(fireQuote.noticeDays)}</span>
                  <b>{tc.baht(fireQuote.noticePayThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.fireSeverancePay(fireQuote.severanceDays)}</span>
                  <b>{tc.baht(fireQuote.severancePayThb)}</b>
                </li>
                <li className="sum-row">
                  <span><b>{tc.fireTotalLegal}</b></span>
                  <b>{tc.baht(fireQuote.totalPayWithCompensationThb)}</b>
                </li>
              </ul>
            </div>
            {state.cashThb < fireQuote.totalPayWithCompensationThb ? (
              <p className="text-label fin-p fin-warn">{tc.fireCashShortNote(fireQuote.totalPayWithCompensationThb - state.cashThb)}</p>
            ) : null}
            <p className="hq-fire-risk">{tc.fireSkipRisk(fireQuote.potentialFineThb)}</p>
            <div className="hq-fire-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onStateChange(fireHqStaff(state, firing.staffId, true).state);
                  setFiring(null);
                }}
              >
                {tc.firePayLegalBtn(fireQuote.totalPayWithCompensationThb)}
              </button>
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(fireHqStaff(state, firing.staffId, false).state);
                  setFiring(null);
                }}
              >
                {tc.fireSkipCompBtn(fireQuote.accruedSalaryThb)}
              </button>
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setFiring(null)}>
                {tc.fireNo}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {firing?.cofounderId ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{tc.cofRemoveTitle(firing.name)}</h2>
            <p className="text-body">{tc.cofRemoveBody(COFOUNDER_RULES.removeFromRoleTrustPenalty)}</p>
            <div className="hq-fire-actions">
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(removeCofounderFromRole(state, firing.staffId).state);
                  setFiring(null);
                }}
              >
                {tc.cofRemoveRole}
              </button>
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setFiring(null)}>
                {tc.fireNo}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {buyingBack && buybackQuote ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{tc.buybackTitle(buyingBack.name)}</h2>
            <p className="hq-fire-tenure">{investorArchetypeOf(buyingBack.archetype).nameTh}</p>
            <div className="hq-fire-box">
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{tc.buybackShareRow}</span>
                  <b>{tc.buybackShareValue(buybackQuote.shares, buybackQuote.sharePct.toLocaleString('th-TH'))}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.buybackBaseRow}</span>
                  <b>{tc.baht(buybackQuote.baseValueThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.buybackPremiumRow}</span>
                  <b>{tc.buybackPremiumValue(buybackQuote.premiumPct)}</b>
                </li>
                <li className="sum-row">
                  <span><b>{tc.buybackTotalRow}</b></span>
                  <b>{tc.baht(buybackQuote.buybackPriceThb)}</b>
                </li>
                <li className={`sum-row ${co.ownerCashThb < buybackQuote.buybackPriceThb ? 'sum-row--bad' : 'sum-row--good'}`}>
                  <span>{tc.buybackOwnerCashRow}</span>
                  <b>{tc.baht(co.ownerCashThb)}</b>
                </li>
              </ul>
            </div>
            <div className="hq-fire-actions">
              <button
                type="button"
                className="btn mg-btn mg-btn--go"
                disabled={checkBuybackInvestor(state, buyingBack.investorId) != null}
                onClick={() => {
                  onStateChange(buybackInvestor(state, buyingBack.investorId).state);
                  setBuyingBack(null);
                }}
              >
                {co.ownerCashThb < buybackQuote.buybackPriceThb
                  ? tc.buybackCashShort
                  : tc.buybackConfirm(buybackQuote.buybackPriceThb)}
              </button>
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setBuyingBack(null)}>
                {tc.buybackCancel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const shopOf = (state: GameState, branchId: string) => findBranch(state, branchId)?.shopName ?? branchId;
/** Name of a stock target key ('ing:<option>' / 'pkg:<packaging>'). */
export const stockItemName = (key: string) => {
  const id = key.slice(4);
  return (key.startsWith('pkg:') ? PACKAGING_OPTIONS[id]?.displayNameTh : INGREDIENT_OPTIONS[id]?.displayNameTh) ?? id;
};

function hrLines(state: GameState, today: DeptMorning | null): string[] {
  const tc = content.company;
  if (!today) return [];
  return [
    ...today.hired.map((x) => tc.hrHired(x.name, shopOf(state, x.branchId))),
    ...today.managers.map((x) => tc.hrManager(x.name, shopOf(state, x.branchId))),
    ...today.wage.map((x) => tc.hrWage(x.name, shopOf(state, x.branchId), x.accepted)),
    ...(today.trained ?? []).map((x) => tc.hrTrained(x.name, shopOf(state, x.branchId), content.management.skillNames[x.skill] ?? x.skill, x.costThb)),
  ];
}

function marketingLines(state: GameState, today: DeptMorning | null): string[] {
  const tc = content.company;
  if (!today) return [];
  return [...today.influencers.map((id) => tc.mkInfluencer(shopOf(state, id))), ...today.influencerShort.map((id) => tc.mkShort(shopOf(state, id)))];
}

/** Department card (AUM2-CHG-147 / CHG-181 / CHG-183): coverage, level quality bonuses, policy controls and morning log. */
function DeptCard(props: {
  state: GameState;
  department: HqDepartmentId;
  title: string;
  uncovered: (n: number) => string;
  lines: string[];
  stats?: { label: string; value: string }[];
  /** A further warning under the coverage (purchasing: branches it looks after that cannot be delivered to). */
  extra?: string | null;
  children?: ReactNode;
}) {
  const tc = content.company;
  const branches = branchCount(props.state);
  const covered = coveredBranchIds(props.state, props.department).length;
  const capacity = accountingCapacity(props.state, props.department);
  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">
        <span className="hq-dept">
          <GameImage path={deptIcon(props.department)} imageCode={props.department} className="hq-dept__icon" />
          {props.title}
        </span>
      </h2>
      <ul className="sum-list">
        <li className={`sum-row ${covered < branches ? 'sum-row--warn' : ''}`}>
          <span>{tc.accountingCovers}</span>
          <b>{tc.accountingCoversValue(capacity, branches)}</b>
        </li>
        {(props.stats ?? []).map((st) => (
          <li key={st.label} className="sum-row">
            <span>{st.label}</span>
            <b>{st.value}</b>
          </li>
        ))}
      </ul>
      {covered < branches ? (
        <p className="text-label fin-p fin-warn">{props.uncovered(branches - covered)}</p>
      ) : (
        <p className="text-label fin-p fin-hl">{tc.deptAllCovered}</p>
      )}
      {props.extra ? <p className="text-label fin-p fin-warn">{props.extra}</p> : null}
      {props.children}
      {props.lines.length > 0 ? (
        <div className="hq-today">
          <span className="hq-today__title">{tc.todayTitle}</span>
          <ul className="hq-today__list">
            {props.lines.slice(0, MAX_LINES).map((l, i) => (
              <li key={i}>{l}</li>
            ))}
            {props.lines.length > MAX_LINES ? <li>{tc.moreLines(props.lines.length - MAX_LINES)}</li> : null}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function equipmentLabel(equipmentId: string): string {
  const tc = content.company;
  if (equipmentId === 'counter_standard') return tc.counterStandard;
  if (equipmentId === 'counter_compact') return tc.counterCompact;
  return (content.equipment.names as Record<string, string>)[equipmentId] ?? equipmentId;
}

function operationsLines(state: GameState, today: DeptMorning | null): string[] {
  const tc = content.company;
  if (!today) return [];
  return [
    ...(today.replaced ?? []).map((x) => tc.opsReplaced(shopOf(state, x.branchId), equipmentLabel(x.equipmentId), x.costThb)),
    ...(today.replaceShort ?? []).map((x) => tc.opsReplaceShort(shopOf(state, x.branchId), equipmentLabel(x.equipmentId))),
  ];
}

function purchasingLines(state: GameState, today: DeptMorning | null): string[] {
  const tc = content.company;
  if (!today) return [];
  return [
    ...(today.purchases ?? []).map((x) => tc.purchasingBought(shopOf(state, x.branchId), x.thb)),
    ...(today.purchaseShort ?? []).map((x) => tc.purchasingShort(shopOf(state, x.branchId), stockItemName(x.itemKey), x.reason)),
  ];
}

/**
 * One region's logistics (AUM2-CHG-148 / CHG-181 / CHG-182): who looks after it, the warehouse, working vs expired
 * trucks (15–30 branches/truck) and fuel discount (0–20%) by region logistics level.
 */
function RegionCard(props: { state: GameState; regionId: string; delivered: ReadonlySet<string>; onStateChange: (s: GameState) => void }) {
  const tc = content.company;
  const { state, regionId, onStateChange } = props;
  const region = logisticsOf(state).regions[regionId];
  const trucks = region?.trucks ?? [];
  const workingTrucks = trucks.filter(isTruckWorking);
  const rented = trucks.filter((t) => !t.owned);
  const owned = trucks.filter((t) => t.owned).sort((a, b) => (a.bookValueThb ?? 0) - (b.bookValueThb ?? 0));
  const expiredOwned = owned.filter((t) => !isTruckWorking(t));
  const workingOwned = owned.filter(isTruckWorking);
  const branches = branchIdsInRegion(state, regionId);
  const delivered = branches.filter((id) => props.delivered.has(id)).length;
  const perTruck = branchesPerTruckInRegion(state, regionId);
  const fuelDiscount = regionFuelDiscountPct(state, regionId);
  const need = Math.ceil(branches.length / perTruck);
  const staff = logisticsStaffOf(state, regionId);
  const gap = branches.length > 0 ? regionGap(state, regionId) : null;
  const covered = new Set(coveredBranchIds(state, 'purchasing'));
  const coveredHere = branches.filter((id) => covered.has(id)).length;
  const selling = state.today != null;
  const retireFirst = expiredOwned[0];
  const sellFirst = workingOwned[0];
  return (
    <section className="info-card fin-card hq-region-card">
      <h2 className="info-card__title fin-title">
        {regionNameTh(regionId)} <span className="fin-meta">{tc.policyCount(branches.length)}</span>
      </h2>
      <ul className="sum-list">
        <li className={`sum-row ${staff.length === 0 ? 'sum-row--warn' : ''}`}>
          <span>{tc.lgStaff}</span>
          <b>{staff.length > 0 ? staff.map((x) => x.name).join(', ') : tc.lgStaffNone}</b>
        </li>
        <li className={`sum-row ${region?.warehouse ? '' : 'sum-row--warn'}`}>
          <span>{tc.lgWarehouse}</span>
          <b>{region?.warehouse ? tc.lgWarehouseYes(warehouseRentPerMonthThb(state)) : tc.lgWarehouseNo}</b>
        </li>
        <li className={`sum-row ${workingTrucks.length < need ? 'sum-row--warn' : ''}`}>
          <span>{tc.lgTrucks}</span>
          <b>{tc.lgTrucksValue(workingTrucks.length, need)}</b>
        </li>
        {staff.length > 0 ? (
          <li className="sum-row">
            <span>{tc.lgTruckCap}</span>
            <b>{tc.lgTruckCapValue(perTruck)}</b>
          </li>
        ) : null}
        {fuelDiscount > 0 ? (
          <li className="sum-row">
            <span>{tc.lgFuelDiscount}</span>
            <b>{tc.pctMinus(fuelDiscount)}</b>
          </li>
        ) : null}
        {trucks.length > 0 ? (
          <li className="sum-row">
            <span>{tc.lgTruckKinds}</span>
            <b>{tc.lgTruckKindsValue(rented.length, owned.length)}</b>
          </li>
        ) : null}
        {workingTrucks.length > 0 ? (
          <li className="sum-row">
            <span>{tc.lgDrivers}</span>
            <b>{tc.lgDriversValue(workingTrucks.length, Math.round(workingTrucks.reduce((s, t) => s + driverSalaryThb(t, state.day), 0) / workingTrucks.length))}</b>
          </li>
        ) : null}
        <li className={`sum-row ${delivered < branches.length ? 'sum-row--warn' : ''}`}>
          <span>{tc.lgBranches}</span>
          <b>{tc.lgBranchesValue(delivered, branches.length)}</b>
        </li>
      </ul>
      {expiredOwned.length > 0 ? <p className="text-label fin-p fin-warn">{tc.lgTrucksExpired(expiredOwned.length)}</p> : null}
      {gap ? (
        <p className="text-label fin-p fin-warn">{tc.lgGap[gap]}</p>
      ) : branches.length > 0 && workingTrucks.length * perTruck < coveredHere ? (
        <p className="text-label fin-p fin-warn">{tc.lgTrucksShort(coveredHere - workingTrucks.length * perTruck)}</p>
      ) : branches.length > 0 && delivered === coveredHere && coveredHere > 0 ? (
        <p className="text-label fin-p fin-hl">{tc.lgAllDelivered}</p>
      ) : null}
      <div className="mg-actions">
        {region?.warehouse ? (
          <button
            type="button"
            className="btn mg-btn mg-btn--stop st-btn mg-actions__wide"
            disabled={selling}
            onClick={() => onStateChange(returnWarehouse(state, regionId).state)}
          >
            {tc.lgReturnWarehouse(region.warehouse.depositThb)}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary st-btn mg-actions__wide"
            disabled={checkRentWarehouse(state, regionId) != null}
            onClick={() => onStateChange(rentWarehouse(state, regionId).state)}
          >
            {tc.lgRentWarehouse(warehouseDepositThb(state))}
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary st-btn"
          disabled={checkAddTruck(state, regionId, false) != null}
          onClick={() => onStateChange(addTruck(state, regionId, false).state)}
        >
          {tc.lgRentTruck(inflatedThb(TRUCK_RENT_PER_DAY_THB, state.day))}
        </button>
        <button
          type="button"
          className="btn btn-primary st-btn"
          disabled={checkAddTruck(state, regionId, true) != null}
          onClick={() => onStateChange(addTruck(state, regionId, true).state)}
        >
          {tc.lgBuyTruck(TRUCK_PRICE_THB)}
        </button>
        {rented.length > 0 ? (
          <button
            type="button"
            className="btn mg-btn mg-btn--stop st-btn"
            disabled={selling}
            onClick={() => onStateChange(removeTruck(state, regionId, rented[rented.length - 1].truckId).state)}
          >
            {tc.lgReturnTruck}
          </button>
        ) : null}
        {retireFirst ? (
          <button
            type="button"
            className="btn mg-btn mg-btn--stop st-btn"
            disabled={selling}
            onClick={() => onStateChange(removeTruck(state, regionId, retireFirst.truckId).state)}
          >
            {tc.lgRetireTruck}
          </button>
        ) : null}
        {sellFirst ? (
          <button
            type="button"
            className="btn mg-btn mg-btn--stop st-btn"
            disabled={selling}
            onClick={() => onStateChange(removeTruck(state, regionId, sellFirst.truckId).state)}
          >
            {tc.lgSellTruck(equipmentSalePriceThb(state, sellFirst.bookValueThb ?? 0, sellFirst.priceThb))}
          </button>
        ) : null}
      </div>
    </section>
  );
}

/** Research card (AUM2-CHG-149 / CHG-181): branches supported, unlock discount and central SOP food bonus. */
function ResearchCard({ state }: { state: GameState }) {
  const tc = content.company;
  const branches = branchCount(state);
  const capacity = researchCapacity(state);
  const unlocked = state.company?.unlockedMenus ?? [];
  const unlockDisc = researchUnlockDiscountPct(state);
  const sopBonus = researchSopFoodBonus(state);
  const onboardedAll = researchOnboardedCoversAll(state);
  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">
        <span className="hq-dept">
          <GameImage path={deptIcon('research')} imageCode="research" className="hq-dept__icon" />
          {tc.researchTitle}
        </span>
      </h2>
      <ul className="sum-list">
        <li className={`sum-row ${capacity < branches ? 'sum-row--warn' : ''}`}>
          <span>{tc.researchCovers}</span>
          <b>{tc.accountingCoversValue(capacity, branches)}</b>
        </li>
        {unlockDisc > 0 ? (
          <li className="sum-row">
            <span>{tc.researchUnlockDiscount}</span>
            <b>{tc.pctMinus(unlockDisc)}</b>
          </li>
        ) : null}
        {sopBonus > 0 ? (
          <li className="sum-row">
            <span>{tc.researchSopBonus}</span>
            <b>{tc.researchSopBonusValue(sopBonus)}</b>
          </li>
        ) : null}
        {capacity >= branches && !onboardedAll ? (
          <li className="sum-row">
            <span>{tc.researchUnlockDiscount}</span>
            <b>{tc.onboardingWait}</b>
          </li>
        ) : null}
        <li className="sum-row">
          <span>{tc.researchUnlocked}</span>
          <b>{unlocked.length > 0 ? unlocked.map((id) => PRODUCTS[id]?.displayNameTh ?? id).join(', ') : tc.researchUnlockedNone}</b>
        </li>
      </ul>
      {capacity >= branches ? (
        <p className="text-label fin-p fin-hl">{tc.researchAll}</p>
      ) : (
        <p className="text-label fin-p fin-warn">{capacity === 0 ? tc.researchNone : tc.researchShort(branches - capacity)}</p>
      )}
    </section>
  );
}

/** Morale bar like the shop staff's (start 50, full work from 50). */
function Morale({ morale }: { morale: number }) {
  const t = content.management;
  return (
    <div className="mg-morale" aria-label={t.morale}>
      <span className="mg-morale__head">
        <GameImage
          path={morale < HQ_MORALE.fullAt ? 'ui/icons/icon_staff_tired.webp' : 'ui/icons/icon_high_morale.webp'}
          imageCode="icon_morale"
          className="mg-morale__icon"
        />
        <span className="mg-morale__label">{t.morale}</span>
        <b className="mg-morale__value">{t.moraleValue(morale)}</b>
      </span>
      <span className="mg-morale__bar">
        <span className="mg-morale__fill" style={{ width: `${morale}%` }} />
        <span className="mg-morale__mark" style={{ left: `${HQ_MORALE.fullAt}%` }} />
      </span>
    </div>
  );
}
