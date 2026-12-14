import { useState, type ReactNode } from 'react';
import { countryOf, DELIVERY_PLATFORM_FEE_PCT, INGREDIENT_OPTIONS, ORDER_ADD_ONS, PACKAGING_OPTIONS, SERVICE_CHARGE_PCT, debtStatusOf, eventDefById, sellsDineIn } from '../../config';
import { content } from '../../content';
import {
  subBrandsOf,
  calendarDate,
  closedPeriodsOnDay,
  decodePeriodKey,
  expToNextLevel,
  formatStars,
  missingDineInWare,
  periodChangePct,
  progressOf,
  qcTone,
  resolveBranchReportView,
} from '../../engine';
import type { CertNotice, DayReport, GameState, HoldingDaySummary, IncidentDaySummary, IntlDaySummary, PeriodKind } from '../../state';

import { ShopLogo } from '../components/ShopLogo';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { BusinessAnalysisScreen } from './BusinessAnalysisScreen';

interface DaySummaryScreenProps {
  report: DayReport;
  /** Current game state for the header (Aum, 2026-11-30: the header shows today's real values). */
  state: GameState;
  menuNames: Record<string, string>;
  onNextDay: () => void;
  /** Opens the character screen to use new skill points (AUM2-CHG-142). */
  onCharacter?: () => void;
  /** AUM2-CHG-212: open the full Monthly/Quarterly/Yearly report from a month-end closing card. */
  onPeriodReport?: (kind: PeriodKind, key: number) => void;
}

/** Unit word of an order add-on row (sticky rice), or null for a menu. */
function addOnUnit(productId: string): string | null {
  return ORDER_ADD_ONS.find((a) => a.addOnId === productId)?.unitTh ?? null;
}

/** สรุปวัน (AUM2-CHG-087): ผลประกอบการ and การเงิน tabs for the day that just closed. */
export function DaySummaryScreen({ report, state, menuNames, onNextDay, onCharacter, onPeriodReport }: DaySummaryScreenProps) {
  const t = content.day;
  const tp = content.periodReports;
  const [tab, setTab] = useState<'results' | 'finance'>('results');
  const [analysisOpen, setAnalysisOpen] = useState(false);
  // With many branches page 1 shows all branches together or one branch (AUM2-CHG-135); page 2 is always the career.
  const [pick, setPick] = useState<string>('all');
  const picked = tab === 'results' && pick !== 'all' ? report.branches?.find((b) => b.branchId === pick) ?? null : null;
  const r: DayReport = resolveBranchReportView(report, picked);
  // In the combined multi-branch summary, collapse the 4 long detail cards by default so the screen stays compact (AUM2-CHG-204).
  const collapseAllSummary = Boolean(report.branches && report.branches.length > 1 && pick === 'all');
  const pickedBusiness = picked ? (state.otherBranches ?? []).concat(state.branch).find((b) => b.branchId === picked.branchId)?.businessTypeId : null;
  const unit = content.business.unit[pickedBusiness ?? state.branch.businessTypeId] ?? 'ชุด';
  const failedUnits = r.failedUnits ?? 0;
  const noSeatUnits = r.noSeatUnits ?? 0;
  const capacityMissed = Math.max(0, r.unfulfilledUnits - r.stockOutUnits - failedUnits - noSeatUnits);
  const deliveryRevenue = r.deliveryRevenueThb ?? 0;
  // Dine-in shops split the day's sales into dine-in food, take-away food and the service charge (AUM2-CHG-156).
  const hasDineIn = r.dineInCustomers != null;
  // The branch shown (one branch picked, or the only branch): name the dish set / dishwasher it still lacks (AUM2-CHG-156).
  const shownBranch = picked
    ? (state.otherBranches ?? []).concat(state.branch).find((b) => b.branchId === picked.branchId)
    : (state.otherBranches ?? []).length === 0
      ? state.branch
      : undefined;
  const wareMissing =
    shownBranch && sellsDineIn(shownBranch)
      ? missingDineInWare(shownBranch).map((family) => (family === 'dish_set' ? content.equipment.pointLabels.dish_rack : content.equipment.pointLabels.dishwasher))
      : [];
  const dineInRevenue = r.dineInRevenueThb ?? 0;
  const serviceCharge = r.serviceChargeThb ?? 0;
  const takeawayRevenue = r.revenueThb - dineInRevenue - serviceCharge;
  // Isan and Northern add-ons are both sticky rice.
  const addOnName = ORDER_ADD_ONS[0]?.nameTh ?? '';
  // Same menu order as the table above (AUM2-CHG-104).
  const menuOrder = r.products.map((p) => p.productId);
  const deliveryMenus = [...(r.deliveryProducts ?? [])].sort(
    (a, b) => menuOrder.indexOf(a.productId) - menuOrder.indexOf(b.productId),
  );
  const marketingDue = r.marketingDueThb ?? 0;
  const unpaidExpenses = r.unpaidExpensesThb + marketingDue;
  const overdueDays = r.overdueDays ?? 0;
  // With a company the finance page is the company's; the owner's own money has its own card (AUM2-CHG-144).
  const owner = report.owner ?? null;
  const tc = content.company;
  const principalLeft =
    (owner ? (r.restructureBalanceThb ?? 0) : r.loanPrincipalThb) + (r.creditBalanceThb ?? 0) + (r.emergencyBalanceThb ?? 0);
  const closedPeriods = pick === 'all' ? closedPeriodsOnDay(state, report.day) : null;
  const closedMonth = closedPeriods?.month ?? null;
  const closedMonthDelta = closedMonth ? periodChangePct(closedMonth.netProfitThb, closedPeriods?.prevMonth?.netProfitThb) : null;
  const closedQuarterDec = closedPeriods?.quarter ? decodePeriodKey('quarter', closedPeriods.quarter.key) : null;
  const closedYearDec = closedPeriods?.year ? decodePeriodKey('year', closedPeriods.year.key) : null;
  const closedTargetKind: PeriodKind = closedPeriods?.year ? 'year' : closedPeriods?.quarter ? 'quarter' : 'month';
  const closedTargetKey = closedPeriods?.year?.key ?? closedPeriods?.quarter?.key ?? closedMonth?.key ?? 0;

  return (
    <>
    <main className="screen screen--fixed screen--head screen--compact day-summary" style={analysisOpen ? { display: 'none' } : undefined}>
      <GameHeader title={t.summaryHeading} cashThb={state.cashThb} state={state} />
      <div className="segmented" role="tablist">
        {(['results', 'finance'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`segmented__btn ${tab === id ? 'segmented__btn--on' : ''}`}
            onClick={() => setTab(id)}
          >
            {id === 'results' ? t.tabResults : t.tabFinance}
          </button>
        ))}
      </div>

      <div className="scroll-frame sum-frame" key={tab}>
        {tab === 'results' ? (
          <>
            {report.branches ? <BranchPicker report={report} pick={pick} onPick={setPick} /> : null}
            {closedMonth ? (
              <section className="info-card fin-card prep-close-card">
                <h2 className="info-card__title fin-title prep-close-head">
                  <span>{tp.dayCloseMonthTitle(tp.periodShortLabel('month', decodePeriodKey('month', closedMonth.key)))}</span>
                  {closedQuarterDec || closedYearDec ? (
                    <span className="prep-close-tags">
                      {closedQuarterDec ? (
                        <span className="prep-close-tag">
                          {tp.dayCloseQuarterTag(closedQuarterDec.quarterNum ?? 1, closedQuarterDec.yearShort)}
                        </span>
                      ) : null}
                      {closedYearDec ? (
                        <span className="prep-close-tag">{tp.dayCloseYearTag(closedYearDec.yearShort)}</span>
                      ) : null}
                    </span>
                  ) : null}
                </h2>
                <ul className="sum-list">
                  <li className="sum-row">
                    <span>{tp.revenueLabel}</span>
                    <b>{tp.baht(closedMonth.revenueThb)}</b>
                  </li>
                  <li className={`sum-row sum-row--strong ${closedMonth.netProfitThb < 0 ? 'sum-row--bad' : 'sum-row--good'}`}>
                    <span>{tp.netProfitLabel}</span>
                    <b>{tp.signedBaht(closedMonth.netProfitThb)}</b>
                  </li>
                  {closedMonthDelta != null ? (
                    <li className="sum-row st-sub">
                      <span>
                        {closedMonthDelta > 0
                          ? tp.compareUp(closedMonthDelta)
                          : closedMonthDelta < 0
                            ? tp.compareDown(closedMonthDelta)
                            : tp.compareFlat}
                      </span>
                    </li>
                  ) : null}
                  {closedPeriods?.quarter && closedQuarterDec ? (
                    <li className="sum-row">
                      <span>{tp.dayCloseQuarterRow(closedQuarterDec.quarterNum ?? 1, closedQuarterDec.yearShort)}</span>
                      <b className={closedPeriods.quarter.netProfitThb < 0 ? 'fin-warn' : 'fin-good'}>
                        {tp.signedBaht(closedPeriods.quarter.netProfitThb)}
                      </b>
                    </li>
                  ) : null}
                  {closedPeriods?.year && closedYearDec ? (
                    <li className="sum-row">
                      <span>{tp.dayCloseYearRow(closedYearDec.yearShort)}</span>
                      <b className={closedPeriods.year.netProfitThb < 0 ? 'fin-warn' : 'fin-good'}>
                        {tp.signedBaht(closedPeriods.year.netProfitThb)}
                      </b>
                    </li>
                  ) : null}
                </ul>
                {onPeriodReport ? (
                  <button
                    type="button"
                    className="prep-entry-btn"
                    onClick={() => onPeriodReport(closedTargetKind, closedTargetKey)}
                  >
                    {tp.dayCloseOpenBtn}
                  </button>
                ) : null}
              </section>
            ) : null}
            {r.seizedEquipmentId ? (
              <section className="info-card sum-big sum-alert sum-alert--bad">
                <p className="text-label sum-alert__p">
                  <b>{t.seizedTitle}</b>{' '}
                  {t.seizedText(content.equipment.names[r.seizedEquipmentId] ?? r.seizedEquipmentId, r.seizedThb ?? 0)}
                </p>
              </section>
            ) : null}
            {report.hqQuit && pick === 'all' ? (
              <section className="info-card sum-big sum-alert sum-alert--bad">
                <p className="text-label sum-alert__p">{content.company.hqQuit(report.hqQuit.join(', '))}</p>
              </section>
            ) : null}
            {report.cofounderLeft && pick === 'all' ? (
              <section className="info-card sum-big sum-alert sum-alert--bad">
                <p className="text-label sum-alert__p">{content.company.cofLeft(report.cofounderLeft.join(', '))}</p>
              </section>
            ) : null}
            {report.ceoSalaryLowered && pick === 'all' ? (
              <section className="info-card sum-big sum-alert sum-alert--warn">
                <p className="text-label sum-alert__p">
                  {content.company.ceoSalaryLowered(t.num(report.ceoSalaryLowered.fromThb), t.num(report.ceoSalaryLowered.toThb))}
                </p>
              </section>
            ) : null}
            {r.restructureOffered ? (
              <section className="info-card sum-big sum-alert sum-alert--warn">
                <p className="text-label sum-alert__p">
                  <b>{t.restructureTitle}</b> {t.restructureText}
                </p>
              </section>
            ) : null}
            <section className="info-card sum-big">
              <ul className="sum-list">
                {/* The summarised day sits in the card (Aum, 2026-11-30, AUM2-CHG-097); the header shows today. */}
                <Row label={t.dateLabel} value={t.date(calendarDate(r.day))} />
                <Row label={t.revenue} value={t.baht(r.revenueThb)} />
                {hasDineIn ? (
                  <li className="sum-row st-sub">
                    <span>{t.revenueSplitDineIn(dineInRevenue, takeawayRevenue, serviceCharge)}</span>
                  </li>
                ) : null}
                {deliveryRevenue > 0 ? (
                  <li className="sum-row st-sub">
                    <span>{t.revenueSplit(r.revenueThb - deliveryRevenue, deliveryRevenue)}</span>
                  </li>
                ) : null}
                <Row label={t.costs} value={t.baht(r.operatingCostThb)} />
                <Row label={t.operatingProfit} value={t.signedBaht(r.operatingProfitThb)} tone={tone(r.operatingProfitThb)} />
                {(!report.branches || picked != null) && r.reputation && r.reputation.delta !== 0 ? (
                  <>
                    <Row
                      label={t.reputationLabel}
                      value={t.reputationChange(formatStars(r.reputation.before), formatStars(r.reputation.after), r.reputation.delta)}
                      tone={r.reputation.delta > 0 ? 'good' : 'bad'}
                    />
                    {r.reputation.reasons.length > 0 ? (
                      <li className="sum-row st-sub sum-rep-reasons">
                        <span>{r.reputation.reasons.map((tag) => content.marketing.overview.repReasons[tag] ?? tag).join(' · ')}</span>
                      </li>
                    ) : null}
                  </>
                ) : null}
              </ul>
            </section>
            {report.managedUnits && pick === 'all' ? (
              <section className="info-card sum-big">
                <h2 className="info-card__title">{content.rivalsMa.daySummaryTitle}</h2>
                <ul className="sum-list">
                  <Row label={content.rivalsMa.daySummaryBranches} value={content.rivalsMa.provinceRowBranches(report.managedUnits.totalBranches)} />
                  <Row label={content.rivalsMa.daySummaryRevenue} value={t.baht(report.managedUnits.revenueThb)} />
                  <Row label={content.rivalsMa.daySummaryProfit} value={t.signedBaht(report.managedUnits.profitThb)} tone={tone(report.managedUnits.profitThb)} />
                  <Row
                    label={content.rivalsMa.daySummaryHqCoverage}
                    value={`${report.managedUnits.hqCoveragePct}%`}
                    tone={report.managedUnits.hqCoveragePct < 100 ? 'bad' : 'good'}
                  />
                  {report.managedUnits.avgQcScore != null ? (
                    <Row
                      label={content.rivalsMa.daySummaryQc}
                      value={content.rivalsMa.qcVal(report.managedUnits.avgQcScore)}
                      tone={qcTone(report.managedUnits.avgQcScore) === 'bad' ? 'bad' : qcTone(report.managedUnits.avgQcScore) === 'good' ? 'good' : undefined}
                    />
                  ) : null}
                </ul>
              </section>
            ) : null}
            {report.holding && pick === 'all' ? <HoldingDayCard summary={report.holding} /> : null}
            {report.incident && pick === 'all' ? <IncidentDayCard summary={report.incident} /> : null}
            {report.international && pick === 'all' ? <IntlDayCard summary={report.international} state={state} /> : null}
            {report.certNotices && pick === 'all' ? <CertNoticesCard notices={report.certNotices} state={state} /> : null}
            {report.franchise && pick === 'all' ? (
              <section className="info-card sum-big">
                <h2 className="info-card__title">{content.franchise.daySummaryTitle}</h2>
                <ul className="sum-list">
                  <Row label={content.franchise.daySummaryBranches} value={content.rivalsMa.provinceRowBranches(report.franchise.totalBranches)} />
                  <Row label={content.franchise.daySummarySales} value={t.baht(report.franchise.salesThb)} />
                  <Row label={content.franchise.daySummaryRoyalty} value={t.signedBaht(report.franchise.royaltyThb)} tone={tone(report.franchise.royaltyThb)} />
                  {report.franchise.newBranches > 0 ? (
                    <Row
                      label={content.franchise.daySummaryNew(report.franchise.newBranches)}
                      value={t.signedBaht(report.franchise.entryFeesThb)}
                      tone="good"
                    />
                  ) : null}
                  {report.franchise.avgQcScore != null ? (
                    <Row
                      label={content.franchise.daySummaryQc}
                      value={content.rivalsMa.qcVal(report.franchise.avgQcScore)}
                      tone={qcTone(report.franchise.avgQcScore) === 'bad' ? 'bad' : qcTone(report.franchise.avgQcScore) === 'good' ? 'good' : undefined}
                    />
                  ) : null}
                </ul>
              </section>
            ) : null}
            {report.exp && pick === 'all' ? <ExpCard report={report} state={state} unit={unit} onCharacter={onCharacter} /> : null}
            {report.branches && pick === 'all' ? <BranchRanking report={report} state={state} onPick={setPick} /> : null}
            <EventLine report={r} />
            <Section key={`${pick}-menu`} title={t.byMenu} closed={collapseAllSummary}>
              {r.products.length === 0 ? (
                <p className="info-card__empty">{t.noSales}</p>
              ) : (
                <ul className="sum-list">
                  <li className="sum-row sum-row--head">
                    <span>{t.colMenu}</span>
                    <span>{t.colSold}</span>
                    <span>{t.colRevenue}</span>
                    <span>{t.colCost}</span>
                  </li>
                  {r.products.map((p) => (
                    <li key={p.productId} className="sum-row sum-row--4">
                      <span>{menuNames[p.productId] ?? p.productId}</span>
                      <span>{addOnUnit(p.productId) ? t.addOnUnits(p.units, addOnUnit(p.productId)!) : t.units(p.units, unit)}</span>
                      <span>{t.num(p.revenueThb)}</span>
                      <span>{t.num(p.cogsThb)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {t.missedNote(r.stockOutUnits, capacityMissed, unit, failedUnits, noSeatUnits) ? <p className="sum-note">{t.missedNote(r.stockOutUnits, capacityMissed, unit, failedUnits, noSeatUnits)}</p> : null}
              {(r.addOnShortUnits ?? 0) > 0 ? (
                <p className="sum-note">{t.addOnShort(addOnName, r.addOnShortUnits ?? 0, ORDER_ADD_ONS[0]?.unitTh ?? '')}</p>
              ) : null}
            </Section>
            {hasDineIn ? (
              <Section key={`${pick}-dinein`} title={t.dineIn} closed={collapseAllSummary}>
                <ul className="sum-list">
                  <Row label={t.dineInCustomers} value={t.people(r.dineInCustomers ?? 0)} />
                  <Row label={t.dineInSales} value={t.baht(dineInRevenue)} />
                  <Row label={t.serviceCharge(SERVICE_CHARGE_PCT)} value={t.baht(serviceCharge)} />
                  <Row label={t.takeawaySales} value={t.baht(takeawayRevenue)} />
                  {(r.noSeatCustomers ?? 0) > 0 ? <Row label={t.noSeatCustomers} value={t.people(r.noSeatCustomers ?? 0)} tone="bad" /> : null}
                </ul>
                {wareMissing.length > 0 ? <p className="sum-note">{t.dineInWareMissing(wareMissing.join('และ'))}</p> : null}
              </Section>
            ) : null}
            {(r.deliveryOrders ?? 0) > 0 ? (
              <Section key={`${pick}-delivery`} title={t.delivery} closed={collapseAllSummary}>
                <ul className="sum-list">
                  <Row label={t.deliveryOrders} value={t.orders(r.deliveryOrders ?? 0)} />
                  <Row label={t.deliverySales} value={t.baht(deliveryRevenue)} />
                  {deliveryMenus.map((p) => (
                    <li key={p.productId} className="sum-row sum-row--item">
                      <span>{`${menuNames[p.productId] ?? p.productId} ${t.units(p.units, unit)}`}</span>
                      <span>{t.baht(p.revenueThb)}</span>
                    </li>
                  ))}
                  <Row label={t.platformFeePct(DELIVERY_PLATFORM_FEE_PCT)} value={t.baht(r.deliveryPlatformFeeThb ?? 0)} />
                </ul>
                {deliveryMenus.length > 0 ? <p className="sum-note">{t.deliveryByMenuNote}</p> : null}
              </Section>
            ) : null}
            <Section key={`${pick}-costs`} title={t.costs} closed={collapseAllSummary}>
              <ul className="sum-list">
                <Row label={t.cogs} value={t.baht(r.cogsThb)} />
                {(r.cogsItems ?? []).map((i) => (
                  <li key={i.itemId} className="sum-row sum-row--item">
                    <span>{itemName(i.itemId)}</span>
                    <span>{t.baht(i.thb)}</span>
                  </li>
                ))}
                <Row label={t.waste} value={t.baht(r.wasteThb)} />
                <Row label={t.rent} value={t.baht(r.rentThb)} />
                {(r.officeRentThb ?? 0) > 0 ? <Row label={content.company.officeRent} value={t.baht(r.officeRentThb ?? 0)} /> : null}
                {(r.ceoSalaryThb ?? 0) > 0 ? <Row label={content.company.ceoSalary} value={t.baht(r.ceoSalaryThb ?? 0)} /> : null}
                {(r.hqSalaryThb ?? 0) > 0 ? <Row label={content.company.hqSalary} value={t.baht(r.hqSalaryThb ?? 0)} /> : null}
                {(r.hqBonusThb ?? 0) > 0 ? <Row label={content.company.hqBonusCost} value={t.baht(r.hqBonusThb ?? 0)} /> : null}
                {(r.hqTrainingThb ?? 0) > 0 ? <Row label={content.company.hqTrainingCost} value={t.baht(r.hqTrainingThb ?? 0)} /> : null}
                {(r.accountingFineThb ?? 0) > 0 ? <Row label={content.company.accountingFine} value={t.baht(r.accountingFineThb ?? 0)} tone="bad" /> : null}
                {(r.menuUnlockThb ?? 0) > 0 ? <Row label={content.company.menuUnlockCost} value={t.baht(r.menuUnlockThb ?? 0)} /> : null}
                {(r.truckRentThb ?? 0) > 0 ? <Row label={content.company.truckRent} value={t.baht(r.truckRentThb ?? 0)} /> : null}
                {(r.truckFuelThb ?? 0) > 0 ? <Row label={content.company.truckFuel} value={t.baht(r.truckFuelThb ?? 0)} /> : null}
                {(r.truckDepreciationThb ?? 0) > 0 ? <Row label={content.company.truckDepreciation} value={t.baht(r.truckDepreciationThb ?? 0)} /> : null}
                {(r.warehouseRentThb ?? 0) > 0 ? <Row label={content.company.warehouseRent} value={t.baht(r.warehouseRentThb ?? 0)} /> : null}
                {(r.driverSalaryThb ?? 0) > 0 ? <Row label={content.company.driverSalary} value={t.baht(r.driverSalaryThb ?? 0)} /> : null}
                <Row label={t.electricity} value={t.baht(r.electricityThb)} />
                <Row label={t.water} value={t.baht(r.waterThb)} />
                <Row label={t.fuel} value={t.baht(r.fuelThb)} />
                <Row label={t.depreciation} value={t.baht(r.depreciationThb)} />
                {(r.marketingThb ?? 0) > 0 ? <Row label={t.marketing} value={t.baht(r.marketingThb ?? 0)} /> : null}
                {(r.decorationThb ?? 0) > 0 ? <Row label={t.decoration} value={t.baht(r.decorationThb ?? 0)} /> : null}
                {(r.staffWageThb ?? 0) > 0 ? <Row label={content.management.costWage} value={t.baht(r.staffWageThb ?? 0)} /> : null}
                {(r.staffBonusThb ?? 0) > 0 ? <Row label={content.management.costBonus} value={t.baht(r.staffBonusThb ?? 0)} /> : null}
                {(r.staffTrainingThb ?? 0) > 0 ? <Row label={content.management.costTraining} value={t.baht(r.staffTrainingThb ?? 0)} /> : null}
                {(r.vatThb ?? 0) !== 0 ? <Row label={t.vatRow} value={t.baht(r.vatThb ?? 0)} /> : null}
                {(r.incomeTaxThb ?? 0) !== 0 ? <Row label={state.company ? t.companyIncomeTaxRow : t.ownerIncomeTaxRow} value={t.baht(r.incomeTaxThb ?? 0)} /> : null}
                {(r.taxSurchargeThb ?? 0) > 0 ? <Row label={t.taxSurchargeRow} value={t.baht(r.taxSurchargeThb ?? 0)} tone="bad" /> : null}
                {(r.serviceChargeStaffThb ?? 0) > 0 ? <Row label={content.management.costServiceCharge} value={t.baht(r.serviceChargeStaffThb ?? 0)} /> : null}
                {(r.socialSecurityThb ?? 0) > 0 ? <Row label={content.management.costSocialSecurity} value={t.baht(r.socialSecurityThb ?? 0)} /> : null}
                {(r.maintenanceThb ?? 0) > 0 ? <Row label={t.maintenance} value={t.baht(r.maintenanceThb ?? 0)} /> : null}
                {(r.posSystemThb ?? 0) > 0 ? <Row label={content.company.posSystem} value={t.baht(r.posSystemThb ?? 0)} /> : null}
                {(r.auditFeeThb ?? 0) > 0 ? <Row label={content.company.auditFee} value={t.baht(r.auditFeeThb ?? 0)} /> : null}
                {(r.deliveryPlatformFeeThb ?? 0) > 0 ? (
                  <Row label={t.platformFee} value={t.baht(r.deliveryPlatformFeeThb ?? 0)} />
                ) : null}
              </ul>
            </Section>
          </>
        ) : (
          <>
            <section className="info-card sum-big">
              <ul className="sum-list">
                <Row label={t.dateLabel} value={t.date(calendarDate(r.day))} />
                <Row label={t.cashLeft} value={t.baht(r.cashEndThb)} />
                <Row label={t.debtPaidToday} value={t.baht(r.debtPaidThb)} />
                <Row label={t.principalLeft} value={t.baht(principalLeft)} />
              </ul>
            </section>
            <Section title={t.cashFlow}>
              <ul className="sum-list">
                <Row label={t.cashStart} value={t.num(r.startCashThb)} />
                <Row label={t.cashIn} value={t.signed(r.cashInThb)} />
                {(r.borrowedThb ?? 0) > 0 ? <Row label={t.borrowed} value={t.signed(r.borrowedThb ?? 0)} /> : null}
                {(r.equipmentSoldThb ?? 0) > 0 ? <Row label={t.equipmentSold} value={t.signed(r.equipmentSoldThb ?? 0)} /> : null}
                {(r.depositRefundThb ?? 0) > 0 ? <Row label={content.branches.depositRefundRow} value={t.signed(r.depositRefundThb ?? 0)} /> : null}
                {(r.capitalInThb ?? 0) > 0 ? <Row label={t.capitalIn} value={t.signed(r.capitalInThb ?? 0)} /> : null}
                {(r.ownerLoanRepaidThb ?? 0) > 0 ? <Row label={t.ownerLoanRepaid} value={t.signed(r.ownerLoanRepaidThb ?? 0)} /> : null}
                {(r.warehouseDepositBackThb ?? 0) > 0 ? <Row label={t.warehouseDepositBack} value={t.signed(r.warehouseDepositBackThb ?? 0)} /> : null}
                {(r.truckSoldThb ?? 0) > 0 ? <Row label={t.truckSold} value={t.signed(r.truckSoldThb ?? 0)} /> : null}
                {(r.depositPaidThb ?? 0) > 0 ? <Row label={content.branches.depositPaidRow} value={t.signed(-(r.depositPaidThb ?? 0))} /> : null}
                <Row label={t.cashOut} value={t.signed(-r.cashOutThb)} />
                <Row label={t.cashBeforeDebt} value={t.num(r.cashBeforeDebtThb)} />
                {(r.seizedThb ?? 0) > 0 ? <Row label={t.seizedRow} value={t.signed(r.seizedThb ?? 0)} /> : null}
                <Row label={t.debtPaid} value={t.signed(-r.debtPaidThb)} />
                {(r.marketingPaidThb ?? 0) > 0 ? (
                  <Row label={t.marketing} value={t.signed(-(r.marketingPaidThb ?? 0))} />
                ) : null}
                {(r.dividendThb ?? 0) > 0 ? <Row label={tc.dividendPaid} value={t.signed(-(r.dividendThb ?? 0))} /> : null}
                {(r.taxPaidThb ?? 0) !== 0 ? <Row label={t.taxPaidRow} value={t.signed(-(r.taxPaidThb ?? 0))} /> : null}
                {(r.ownerLoanInterestPaidThb ?? 0) > 0 ? <Row label={tc.ownerLoanInterestIncome} value={t.signed(r.ownerLoanInterestPaidThb ?? 0)} /> : null}
                <Row label={t.cashLeft} value={t.num(r.cashEndThb)} strong />
              </ul>
            </Section>
            <Section title={t.debtDetail}>
              <ul className="sum-list">
                {owner ? null : <Row label={t.principal} value={t.num(r.principalPaidThb)} />}
                {owner ? null : <Row label={t.interest} value={t.num(r.interestPaidThb)} />}
                {r.lateFeePaidThb > 0 ? <Row label={t.lateFee} value={t.num(r.lateFeePaidThb)} /> : null}
                {(r.creditPaidThb ?? 0) > 0 ? <Row label={t.creditPaid} value={t.num(r.creditPaidThb ?? 0)} /> : null}
                {(r.emergencyPaidThb ?? 0) > 0 ? <Row label={t.emergencyPaid} value={t.num(r.emergencyPaidThb ?? 0)} /> : null}
                <Row label={t.pastDue} value={t.num(r.pastDueThb)} tone={r.pastDueThb > 0 ? 'bad' : undefined} />
                <Row
                  label={owner ? tc.companyDebtStatus : t.debtStatus}
                  value={
                    overdueDays > 0
                      ? `${t.debtStatusName[debtStatusOf(overdueDays)]} · ${t.overdueDays(overdueDays)}`
                      : t.debtStatusName.normal
                  }
                  tone={overdueDays > 0 ? 'bad' : undefined}
                />
                {r.nextSeizureInDays != null ? (
                  <Row label={t.nextSeizure} value={t.inDays(r.nextSeizureInDays)} tone="bad" />
                ) : null}
                {unpaidExpenses > 0 ? <Row label={t.unpaidExpenses} value={t.num(unpaidExpenses)} tone="bad" /> : null}
              </ul>
            </Section>
            {owner ? (
              <Section title={tc.ownerSection}>
                <ul className="sum-list">
                  {(r.ceoSalaryThb ?? 0) > 0 ? <Row label={tc.salaryIn} value={t.signed(r.ceoSalaryThb ?? 0)} /> : null}
                  {(r.dividendThb ?? 0) > 0 ? <Row label={tc.dividendIn} value={t.signed(r.dividendThb ?? 0)} /> : null}
                  {(r.dividendWhtThb ?? 0) > 0 ? <Row label={tc.dividendTaxRow} value={t.signed(-(r.dividendWhtThb ?? 0))} /> : null}
                  {(r.ownerIncomeTaxThb ?? 0) !== 0 ? <Row label={t.ownerIncomeTaxRow} value={t.signed(-(r.ownerIncomeTaxThb ?? 0))} /> : null}
                  {(r.ownerTaxSurchargeThb ?? 0) > 0 ? <Row label={t.taxSurchargeRow} value={t.signed(-(r.ownerTaxSurchargeThb ?? 0))} tone="bad" /> : null}
                  {owner.takenByBankThb > 0 ? <Row label={tc.takenByBank} value={t.signed(-owner.takenByBankThb)} tone="bad" /> : null}
                  <Row label={tc.guaranteePaid} value={t.signed(-owner.debtPaidThb)} />
                  {(owner.ownerLoanInterestPaidThb ?? 0) > 0 ? (
                    <Row label={tc.ownerLoanInterestPaid} value={t.signed(-(owner.ownerLoanInterestPaidThb ?? 0))} />
                  ) : null}
                  {(owner.ownerLoanInterestCapitalizedThb ?? 0) > 0 ? (
                    <Row label={tc.ownerLoanInterestCapitalized} value={t.baht(owner.ownerLoanInterestCapitalizedThb ?? 0)} tone="bad" />
                  ) : null}
                  {owner.pastDueThb > 0 ? <Row label={t.pastDue} value={t.num(owner.pastDueThb)} tone="bad" /> : null}
                  <Row
                    label={tc.ownerDebtStatus}
                    value={
                      owner.overdueDays > 0
                        ? `${t.debtStatusName[debtStatusOf(owner.overdueDays)]} · ${t.overdueDays(owner.overdueDays)}`
                        : t.debtStatusName.normal
                    }
                    tone={owner.overdueDays > 0 ? 'bad' : undefined}
                  />
                  <Row label={tc.guaranteeDebt} value={t.num(owner.principalLeftThb)} />
                  <Row label={tc.ownerCashLeft} value={t.num(owner.cashEndThb)} strong />
                </ul>
              </Section>
            ) : null}
            <Section title={t.netProfit} closed>
              <ul className="sum-list">
                <Row label={t.operatingProfit} value={t.signed(r.operatingProfitThb)} />
                {(r.ownerLoanInterestThb ?? 0) > 0 ? (
                  <Row label={tc.ownerLoanInterestIncome} value={t.signed(r.ownerLoanInterestThb ?? 0)} tone="good" />
                ) : null}
                <Row label={t.interest} value={t.signed(-r.interestChargedThb)} />
                {r.lateFeeChargedThb > 0 ? <Row label={t.lateFee} value={t.signed(-r.lateFeeChargedThb)} /> : null}
                <Row label={t.netProfit} value={t.signed(r.netProfitThb)} tone={tone(r.netProfitThb)} strong />
              </ul>
            </Section>
            <Section title={t.balance} closed>
              <ul className="sum-list">
                <Row label={t.cashLeft} value={t.num(r.cashEndThb)} />
                <Row label={t.inventory} value={t.num(r.inventoryThb)} />
                <Row label={t.equipment} value={t.num(r.equipmentThb)} />
                <Row label={t.totalAssets} value={t.num(r.cashEndThb + r.inventoryThb + r.equipmentThb)} strong />
                <Row label={t.principalLeft} value={t.num(principalLeft)} />
                <Row label={t.pastDue} value={t.num(r.pastDueThb + unpaidExpenses)} />
                <Row
                  label={t.totalLiabilities}
                  value={t.num(principalLeft + r.pastDueThb + unpaidExpenses)}
                  strong
                />
              </ul>
            </Section>
          </>
        )}
      </div>

      <footer className="form-foot">
        <div className="footer-row summary-analysis-actions">
          <button type="button" className="btn btn-primary" onClick={() => setAnalysisOpen(true)}>{t.analysis.heading}</button>
          <button type="button" className="btn btn-primary" onClick={onNextDay}>
            {t.nextDay}
          </button>
        </div>
      </footer>
    </main>
    {analysisOpen ? <BusinessAnalysisScreen report={report} state={state} menuNames={menuNames} initialPick={tab === 'results' ? pick : 'all'} onBack={() => setAnalysisOpen(false)} /> : null}
    </>
  );
}

function tone(v: number): 'good' | 'bad' | undefined {
  return v > 0 ? 'good' : v < 0 ? 'bad' : undefined;
}

/** Ingredient option or packaging name for a ต้นทุนขาย row (AUM2-CHG-097). */
function itemName(id: string): string {
  if (id === 'other') return content.day.cogsOther;
  return INGREDIENT_OPTIONS[id]?.displayNameTh ?? PACKAGING_OPTIONS[id]?.displayNameTh ?? id;
}

function Row({ label, value, tone, strong }: { label: string; value: string; tone?: 'good' | 'bad'; strong?: boolean }) {
  return (
    <li className={`sum-row ${tone ? `sum-row--${tone}` : ''} ${strong ? 'sum-row--strong' : ''}`}>
      <span>{label}</span>
      <b>{value}</b>
    </li>
  );
}

/** EXP of the closing and the level it left (AUM2-CHG-142); a level-up gets a highlighted line and a way to the skills. */
function ExpCard({ report, state, unit, onCharacter }: { report: DayReport; state: GameState; unit: string; onCharacter?: () => void }) {
  const t = content.character;
  const x = report.exp!;
  const p = progressOf(state);
  const need = expToNextLevel(p.level);
  return (
    <section className="info-card sum-big sum-exp">
      <div className="sum-exp__bar">
        <span className="ch-lv">{t.level(p.level)}</span>
        <div className="ch-exp">
          <div className="ch-exp__fill" style={{ width: `${Math.min(100, (p.exp / need) * 100)}%` }} />
          <span className="ch-exp__text">{t.exp(p.exp, need)}</span>
        </div>
      </div>
      <ul className="sum-list">
        {x.openExp > 0 ? <Row label={x.profitExp != null ? t.expCompanyOpen : t.expOpen} value={t.expPlus(x.openExp)} /> : null}
        {(x.profitExp ?? 0) > 0 ? <Row label={t.expCompanyProfit(x.companyProfitThb ?? 0)} value={t.expPlus(x.profitExp ?? 0)} /> : null}
        {x.salesExp > 0 ? <Row label={t.expSales(x.units, unit)} value={t.expPlus(x.salesExp)} /> : null}
        {x.goals.map((g, i) => (
          <Row key={`${g.id}_${i}`} label={t.expGoal[g.id] ?? g.id} value={t.expPlus(g.exp)} />
        ))}
        <Row label={t.expTotal} value={t.expPlus(x.total)} strong tone={x.total > 0 ? 'good' : undefined} />
      </ul>
      {x.pointsGained > 0 ? (
        <div className="sum-exp__up">
          <span>{t.levelUp(x.levelAfter, x.pointsGained)}</span>
          {onCharacter ? (
            <button type="button" className="sum-exp__btn" onClick={onCharacter}>
              {t.goCharacter}
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/** A card whose body opens and closes from its title. */
function Section({ title, closed, children }: { title: string; closed?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!closed);
  return (
    <section className="info-card sum-sec">
      <button type="button" className="sum-sec__head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{title}</span>
        <span className="sum-sec__caret">{open ? '▾' : '▸'}</span>
      </button>
      {open ? children : null}
    </section>
  );
}

/** One line on what today's events did to customers (AUM2-CHG-131). */
function EventLine({ report: r }: { report: DayReport }) {
  const t = content.events;
  const ids = r.eventIds ?? [];
  let text: string | null = null;
  let good = false;
  if (r.closedByEvent) text = t.summaryClosed(eventDefById(r.closedByEvent)?.nameTh ?? '');
  else if (r.eventCustomerDelta != null && r.eventCustomerDelta !== 0) {
    good = r.eventCustomerDelta > 0;
    text = good ? t.summaryMore(r.eventCustomerDelta) : t.summaryLess(-r.eventCustomerDelta);
  }
  if (!text) return null;
  const customerId = ids.find((id) => {
    const fx = (eventDefById(id) as { effects?: Record<string, unknown> } | undefined)?.effects;
    return !!fx && !!(fx.trafficPct || fx.segmentPct || fx.segmentOverridePct || fx.competitorDelta);
  });
  const icon = eventDefById(r.closedByEvent ?? customerId ?? '')?.icon;
  return (
    <section className={`info-card ev-sum ${good ? 'ev-sum--good' : 'ev-sum--bad'}`}>
      {icon ? <GameImage className="ev-sum__icon" path={`ui/icons/icon_${icon}.webp`} imageCode={icon} /> : null}
      <p className="ev-sum__text">{text}</p>
    </section>
  );
}

/** ดูผลของ: all branches together, or one branch (AUM2-CHG-135). */
function BranchPicker({ report, pick, onPick }: { report: DayReport; pick: string; onPick: (id: string) => void }) {
  const b = content.branches;
  const rows = [...(report.branches ?? [])].sort((x, y) => y.operatingProfitThb - x.operatingProfitThb);
  return (
    <label className="sum-pick">
      <span className="sum-pick__label">{b.pickBranch}</span>
      <select className="sum-pick__select" value={pick} onChange={(e) => onPick(e.target.value)}>
        <option value="all">{b.allTogether}</option>
        {rows.map((x) => (
          <option key={x.branchId} value={x.branchId}>
            {x.shopName ?? x.branchId}
          </option>
        ))}
      </select>
    </label>
  );
}

/** The small shop logo of a branch in the ranking (AUM2-CHG-162). */
function BranchLogo({ state, branchId }: { state: GameState; branchId: string }) {
  const b = (state.otherBranches ?? []).concat(state.branch).find((x) => x.branchId === branchId);
  return b ? <ShopLogo businessTypeId={b.businessTypeId} tier={b.marketArea?.trafficTier} className="sum-rank__logo" /> : null;
}

/** Each branch's operating profit, best first; tap a row to see that branch. */
function BranchRanking({ report, state, onPick }: { report: DayReport; state: GameState; onPick: (id: string) => void }) {
  const t = content.day;
  const b = content.branches;
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(10);
  const q = query.trim();
  // Search by shop name (design §8), so one branch is easy to find among many.
  const rows = [...(report.branches ?? [])]
    .filter((x) => !q || (x.shopName ?? x.branchId).includes(q))
    .sort((x, y) => y.operatingProfitThb - x.operatingProfitThb);
  return (
    <Section title={b.rankByProfit}>
      {(report.branches?.length ?? 0) > 3 ? (
        <input
          className="sum-search"
          value={query}
          placeholder={b.searchPlaceholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setShown(10);
          }}
        />
      ) : null}
      {rows.length === 0 ? <p className="info-card__empty">{b.noMatch}</p> : null}
      <ul className="sum-list">
        {rows.slice(0, shown).map((x) => (
          <li key={x.branchId} className={`sum-row sum-rank ${tone(x.operatingProfitThb) ? `sum-row--${tone(x.operatingProfitThb)}` : ''}`}>
            <button type="button" className="sum-rank__btn" onClick={() => onPick(x.branchId)}>
              <span className="sum-rank__name">
                <BranchLogo state={state} branchId={x.branchId} />
                {x.shopName ?? x.branchId}
              </span>
              <b>{x.opened ? t.signedBaht(x.operatingProfitThb) : `${b.closedToday} · ${t.signedBaht(x.operatingProfitThb)}`}</b>
            </button>
          </li>
        ))}
      </ul>
      {rows.length > shown ? (
        <button type="button" className="btn btn-secondary sum-rank__more" onClick={() => setShown((n) => n + 10)}>
          {b.showMore(Math.min(10, rows.length - shown))}
        </button>
      ) : null}
    </Section>
  );
}

/** Certificates that passed, failed, got a warning or were suspended today (AUM2-CHG-216). */
function CertNoticesCard({ notices, state }: { notices: CertNotice[]; state: GameState }) {
  const c = content.certifications;
  const brandName = (key: string) => subBrandsOf(state).find((b) => b.brandKey === key)?.nameTh ?? key;
  return (
    <section className="info-card sum-big">
      <h2 className="info-card__title">{c.daySummaryTitle}</h2>
      <ul className="sum-list">
        {notices.map((n, i) => {
          const name = c.certName[n.certId] + (n.brandKey ? ` ${c.brandSuffix(brandName(n.brandKey))}` : '');
          const reasons = (n.criteria ?? []).map((k) => c.criterionText[k]).join(' และ');
          const good = n.kind === 'passed' || n.kind === 'restored';
          return (
            <li key={i} className={`sum-row ${good ? 'fin-good' : 'fin-warn'}`}>
              <span>{c.noticeLine(name, n.kind, reasons)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Overseas markets today (AUM2-CHG-220). */
function IntlDayCard({ summary, state }: { summary: IntlDaySummary; state: GameState }) {
  const c = content.international;
  const t = content.day;
  const ops = state.company?.international?.operations ?? [];
  const names = subBrandsOf(state);
  const label = (opId: string, fn: (brand: string, country: string) => string) => {
    const op = ops.find((o) => o.opId === opId);
    if (!op) return null;
    return fn(names.find((b) => b.brandKey === op.brandKey)?.nameTh ?? op.brandKey, countryOf(op.countryId).nameTh);
  };
  const lines: { text: string; good: boolean }[] = [];
  for (const id of summary.opened ?? []) {
    const text = label(id, c.dayOpened);
    if (text) lines.push({ text, good: true });
  }
  for (const id of summary.localized ?? []) {
    const text = label(id, c.dayLocalized);
    if (text) lines.push({ text, good: true });
  }
  for (const id of summary.pausedByCert ?? []) {
    const text = label(id, c.dayPaused);
    if (text) lines.push({ text, good: false });
  }
  return (
    <section className="info-card sum-big">
      <h2 className="info-card__title">{c.daySummaryTitle}</h2>
      <ul className="sum-list">
        {lines.map((l, i) => (
          <li key={i} className={`sum-row ${l.good ? 'fin-good' : 'fin-warn'}`}>
            <span>{l.text}</span>
          </li>
        ))}
        <li className="sum-row">
          <span>{c.dayBranches}</span>
          <b>{c.dayBranchesVal(summary.totalBranches, summary.activeCountries)}</b>
        </li>
        {summary.salesThb > 0 ? (
          <li className="sum-row">
            <span>{c.daySales}</span>
            <b>{t.baht(summary.salesThb)}</b>
          </li>
        ) : null}
        <li className="sum-row">
          <span>{c.dayIncome}</span>
          <b className={summary.incomeThb < 0 ? 'fin-warn' : 'fin-good'}>{t.baht(summary.incomeThb)}</b>
        </li>
        {summary.newBranchFeesThb > 0 ? (
          <li className="sum-row">
            <span>{c.dayFees}</span>
            <b className="fin-good">{t.baht(summary.newBranchFeesThb)}</b>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** Holding company fee and events of the day (AUM2-CHG-219). */
function HoldingDayCard({ summary }: { summary: HoldingDaySummary }) {
  const c = content.holding;
  const t = content.day;
  const lines: { text: string; good: boolean }[] = [];
  if (summary.event === 'ready') lines.push({ text: c.dayReady, good: true });
  if (summary.event === 'established') lines.push({ text: c.dayEstablished(summary.yesCount ?? 0, summary.memberCount ?? 0), good: true });
  if (summary.event === 'rejected') {
    lines.push({
      text:
        summary.rejectedReason === 'board'
          ? c.dayRejectedBoard(summary.yesCount ?? 0, summary.memberCount ?? 0, summary.refundThb ?? 0)
          : c.dayRejectedConditions(summary.refundThb ?? 0),
      good: false,
    });
  }
  return (
    <section className="info-card sum-big">
      <h2 className="info-card__title">{c.daySummaryTitle}</h2>
      <ul className="sum-list">
        {lines.map((l, i) => (
          <li key={i} className={`sum-row ${l.good ? 'fin-good' : 'fin-warn'}`}>
            <span>{l.text}</span>
          </li>
        ))}
        {summary.feeThb > 0 ? (
          <li className="sum-row">
            <span>{c.dayFee}</span>
            <b className="fin-warn">-{t.baht(summary.feeThb)}</b>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/** Incident news today (AUM2-CHG-221). */
function IncidentDayCard({ summary }: { summary: IncidentDaySummary }) {
  const c = content.incidents;
  const t = content.day;
  const lines: { text: string; good: boolean }[] = [];
  if (summary.appearedId) lines.push({ text: c.dayAppeared(c.titleOf(summary.appearedId)), good: false });
  if (summary.autoResolved) {
    const r = summary.autoResolved;
    lines.push({ text: c.dayAuto(c.titleOf(r.incidentId), c.outcomeName[r.outcome]), good: r.outcome === 'great' || r.outcome === 'plan' });
  }
  if (summary.chainDueId) lines.push({ text: c.dayChainOf(summary.chainDueId), good: summary.chainDueId === 'signature_hit_chain' });
  return (
    <section className="info-card sum-big">
      <h2 className="info-card__title">{c.dayTitle}</h2>
      <ul className="sum-list">
        {lines.map((l, i) => (
          <li key={i} className={`sum-row ${l.good ? 'fin-good' : 'fin-warn'}`}>
            <span>{l.text}</span>
          </li>
        ))}
        {summary.incomeThb !== 0 ? (
          <li className="sum-row">
            <span>{summary.incomeThb < 0 ? c.dayLoss : c.dayIncome}</span>
            <b className={summary.incomeThb < 0 ? 'fin-warn' : 'fin-good'}>{t.baht(summary.incomeThb)}</b>
          </li>
        ) : null}
        {summary.shortfallThb ? (
          <li className="sum-row fin-warn">
            <span>{c.dayShortfall(summary.shortfallThb)}</span>
          </li>
        ) : null}
      </ul>
    </section>
  );
}
