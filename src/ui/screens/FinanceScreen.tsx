import { useState } from 'react';
import { DragSlider } from '../components/DragSlider';
import {
  CEO_SALARY_STEP_THB,
  COMPANY_CAPITAL_STEP_THB,
  CREDIT_LIMIT_PER_POINT_THB,
  CREDIT_MIN_THB,
  CREDIT_STEP_THB,
  DIVIDEND_PCT_STEP,
  OWNER_TRANSFER_STEP_THB,
  CREDIT_TERM_DAYS,
  EMERGENCY_AMOUNTS_THB,
  RESTRUCTURE_COOLDOWN_DAYS,
  RESTRUCTURE_CREDIT_BAN_DAYS,
  TAX,
  type DebtStatus,
} from '../../config';
import { content } from '../../content';
import {
  addCapital,
  calendarDate,
  canRestructure,
  capitalIncreaseFeeThb,
  checkAddCapital,
  checkRepayOwnerLoan,
  checkWithdraw,
  companyPastDueThb,
  isMonthEnd,
  companyMarginalRatePct,
  unpaidSurchargeThisMonthThb,
  nextDividendChangeDay,
  maxOwnerLoanThb,
  overdueDaysNow,
  ownerDebtStatus,
  ownerPastDueThb,
  ownerShare,
  repayOwnerLoan,
  setCeoSalary,
  setDividendPct,
  canChangeDividendPct,
  ceoSalaryCapThb,
  dividendForProfitThb,
  dividendWithholdingThb,
  withdrawFromCompany,
  withdrawMaxThb,
  withdrawalSplit,
  creditBanDaysLeft,
  creditPointsFor,
  creditWaitDaysLeft,
  restructureDaysLeft,
  restructureDebt,
  restructurePlan,
  restructureWaitDaysLeft,
  bankBalanceThb,
  checkSellEquipment,
  checkTakeCredit,
  checkTakeEmergency,
  creditAvailableThb,
  creditDaysLeft,
  effectiveCreditRatePct,
  emergencyRatePct,
  creditScoreOf,
  dailyPaymentThb,
  debtStatusNow,
  decodePeriodKey,
  emergencyInUse,
  loanState,
  ownedEquipment,
  periodSeries,
  sellEquipment,
  equipmentSalePriceThb,
  takeCredit,
  takeEmergency,
  checkStockDividend,
  payStockDividend,
  previewStockDividend,
  stockDividendMaxThb,
  isVatRegistered,
  taxOf,
} from '../../engine';
import type { GameState } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { GameHeader } from '../components/GameHeader';
import { PrepayDebtCard } from '../components/PrepayDebtCard';
import { HelpTip } from '../components/HelpTip';

interface FinanceScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onShop: () => void;
  onStorage: () => void;
  onMarket: () => void;
  /** เพิ่มเติม in the Bottom Navigation: the character screen (AUM2-CHG-142). */
  /** AUM2-CHG-212: open Monthly/Quarterly/Yearly financial summary screen (works before & after company). */
  onPeriodReport?: () => void;
}

/** Colour of each debt status pill (Aum, 2026-11-30): green, yellow, orange, red, dark red. */
const STATUS_TONE: Record<DebtStatus, string> = {
  normal: 'fin-st--normal',
  falling_behind: 'fin-st--falling',
  past_due: 'fin-st--pastdue',
  serious_default: 'fin-st--serious',
  bad_debt: 'fin-st--bad',
};

/** การเงิน (AUM2-CHG-095): credit score, debts, bank credit, emergency money and selling equipment. */
export function FinanceScreen({ state, onStateChange, onShop, onStorage, onMarket, onPeriodReport }: FinanceScreenProps) {
  const t = content.finance;
  const names = content.equipment.names;
  const tc = content.company;
  const tp = content.periodReports;
  const co = state.company ?? null;
  const [tab, setTab] = useState<'company' | 'owner'>('company');
  const score = creditScoreOf(state);
  // With a company the credit card shows the company's debt status (AUM2-CHG-144).
  const status = debtStatusNow(state);
  const overdueDays = overdueDaysNow(state);
  const loan = loanState(state);
  const pastDue = co
    ? companyPastDueThb(state)
    : loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb +
      (state.bankCredits ?? []).reduce((s, c) => s + c.pastDueThb, 0);
  const emergency = emergencyInUse(state);
  const available = creditAvailableThb(state);
  // New credit follows the bank's interest changes and onboarded accounting discount (AUM2-CHG-131 / CHG-181).
  const rate = effectiveCreditRatePct(state);
  const [loanPick, setLoanPick] = useState<number | null>(null);
  const loanAmount =
    available >= CREDIT_MIN_THB
      ? Math.min(available, Math.max(CREDIT_MIN_THB, loanPick ?? Math.round(available / 2 / CREDIT_STEP_THB) * CREDIT_STEP_THB))
      : 0;
  const [emPick, setEmPick] = useState<number>(EMERGENCY_AMOUNTS_THB[1]);
  const equipment = ownedEquipment(state);
  const banDays = creditBanDaysLeft(state);
  const waitDays30 = creditWaitDaysLeft(state);
  const offer = canRestructure(state) ? restructurePlan(state) : null;
  const waitDays = restructureWaitDaysLeft(state);
  const lastRestructureDay = co ? co.lastRestructureDay : state.loan?.lastRestructureDay;
  // Credit points the loan uses; past the score the company's capital stands behind it (AUM2-CHG-144).
  const loanPoints = Math.min(creditPointsFor(loanAmount), score);
  const loanOnCapital = co ? Math.max(0, loanAmount - loanPoints * CREDIT_LIMIT_PER_POINT_THB) : 0;
  const monthEntries = periodSeries(state, 'month');
  const latestMonth = monthEntries.length > 0 ? monthEntries[monthEntries.length - 1] : null;

  return (
    <div className="shell">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} />
      <main className="shell__body shell__body--fixed shell__body--compact corp-ui corp-finance">
        {co ? (
          <div className="segmented fin-tabs" role="tablist">
            {(['company', 'owner'] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                className={`segmented__btn ${tab === id ? 'segmented__btn--on' : ''}`}
                onClick={() => setTab(id)}
              >
                {id === 'company' ? tc.tabCompany : tc.tabOwner}
              </button>
            ))}
          </div>
        ) : null}
        {co && tab === 'owner' ? (
          <OwnerTab state={state} onStateChange={onStateChange} />
        ) : (
        <div className="scroll-frame fin-frame" key="company">
          {onPeriodReport ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{tp.entryCardTitle}</h2>
              {latestMonth ? (
                <p className="text-label fin-p">
                  {tp.entryLatestMonth(
                    tp.periodShortLabel('month', decodePeriodKey('month', latestMonth.record.key)),
                    latestMonth.record.netProfitThb,
                  )}
                </p>
              ) : (
                <p className="text-label fin-p">{tp.entryCardSub}</p>
              )}
              <button type="button" className="prep-entry-btn" onClick={onPeriodReport}>
                {tp.entryBtn}
              </button>
            </section>
          ) : null}
          {co ? <CompanyMoneyCards state={state} onStateChange={onStateChange} /> : null}
          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">
              {t.creditTitle} <span className="fin-meta">{t.creditMeta(score)}</span>
            </h2>
            <div className="fin-bar">
              <div className={`fin-bar__fill ${overdueDays > 0 ? 'fin-bar__fill--warn' : ''}`} style={{ width: `${score}%` }} />
            </div>
            <p className="text-label fin-p">{t.creditText}</p>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{t.debtStatus}</span>
                <b>
                  <span className={`fin-st ${STATUS_TONE[status]}`}>{content.day.debtStatusName[status]}</span>
                  {overdueDays > 0 ? <span className="fin-overdue"> {t.overdueDays(overdueDays)}</span> : null}
                </b>
              </li>
            </ul>
          </section>

          <TaxCard state={state} />

          {co ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{tc.companyDebtsTitle}</h2>
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{t.creditDebt}</span>
                  <b>{t.num(bankBalanceThb(state, 'credit'))}</b>
                </li>
                {bankBalanceThb(state, 'restructure') > 0 ? (
                  <li className="sum-row">
                    <span>{tc.restructureDebt}</span>
                    <b>{t.num(bankBalanceThb(state, 'restructure'))}</b>
                  </li>
                ) : null}
                <li className="sum-row">
                  <span>{t.emergencyDebt}</span>
                  <b>{emergency ? t.emergencyDaysLeft(emergency.balanceThb, creditDaysLeft(state, emergency)) : t.num(0)}</b>
                </li>
                <li className={`sum-row ${pastDue > 0 ? 'sum-row--bad' : ''}`}>
                  <span>{t.pastDue}</span>
                  <b>{t.num(pastDue)}</b>
                </li>
              </ul>
            </section>
          ) : (
          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{t.debtsTitle}</h2>
            <p className="text-label fin-p">{t.debtsText}</p>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{t.guaranteeDebt}</span>
                <b>{t.num(state.loanPrincipalThb)}</b>
              </li>
              <li className="sum-row">
                <span>{t.creditDebt}</span>
                <b>{t.num(bankBalanceThb(state, 'credit'))}</b>
              </li>
              <li className="sum-row">
                <span>{t.emergencyDebt}</span>
                <b>{emergency ? t.emergencyDaysLeft(emergency.balanceThb, creditDaysLeft(state, emergency)) : t.num(0)}</b>
              </li>
              <li className={`sum-row ${pastDue > 0 ? 'sum-row--bad' : ''}`}>
                <span>{t.pastDue}</span>
                <b>{t.num(pastDue)}</b>
              </li>
            </ul>
          </section>
          )}

          {offer && co ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{t.restructureTitle}</h2>
              <p className="text-label fin-p">
                {tc.restructureText(RESTRUCTURE_CREDIT_BAN_DAYS, RESTRUCTURE_COOLDOWN_DAYS)}{' '}
                <span className="fin-warn">{t.restructureExpires(restructureDaysLeft(state))}</span>
              </p>
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{t.restructurePastDue}</span>
                  <b>{t.num(offer.pastDueThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructureWaived(offer.waiverPct)}</span>
                  <b>{offer.lateFeeWaivedThb > 0 ? `−${t.num(offer.lateFeeWaivedThb)}` : t.num(0)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.restructureMoved}</span>
                  <b>{t.num(offer.movedThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{tc.restructureDaily}</span>
                  <b className="fin-hl">{t.num(offer.dailyPrincipalAfterThb)}</b>
                </li>
              </ul>
              <button type="button" className="btn btn-primary fin-btn" onClick={() => onStateChange(restructureDebt(state).state)}>
                {t.restructureButton}
              </button>
            </section>
          ) : offer ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">{t.restructureTitle}</h2>
              <p className="text-label fin-p">
                {t.restructureText(RESTRUCTURE_CREDIT_BAN_DAYS, RESTRUCTURE_COOLDOWN_DAYS)}{' '}
                <span className="fin-warn">{t.restructureExpires(restructureDaysLeft(state))}</span>
              </p>
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{t.restructurePastDue}</span>
                  <b>{t.num(offer.pastDueThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructureWaived(offer.waiverPct)}</span>
                  <b>{offer.lateFeeWaivedThb > 0 ? `−${t.num(offer.lateFeeWaivedThb)}` : t.num(0)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructureMoved}</span>
                  <b>{t.num(offer.movedThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructurePrincipalAfter}</span>
                  <b>{t.num(offer.principalAfterThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructureDailyNow}</span>
                  <b>{t.num(offer.dailyPrincipalNowThb)}</b>
                </li>
                <li className="sum-row">
                  <span>{t.restructureDailyAfter}</span>
                  <b className="fin-hl">{t.num(offer.dailyPrincipalAfterThb)}</b>
                </li>
              </ul>
              <button type="button" className="btn btn-primary fin-btn" onClick={() => onStateChange(restructureDebt(state).state)}>
                {t.restructureButton}
              </button>
            </section>
          ) : waitDays > 0 && lastRestructureDay != null ? (
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">
                {t.restructureTitle} <span className="fin-meta">{t.restructureWaitMeta(waitDays)}</span>
              </h2>
              <p className="text-label fin-p">
                {t.restructureUsed(waitDays)}
              </p>
            </section>
          ) : null}

          <PrepayDebtCard state={state} scope="company" onStateChange={onStateChange} />

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{t.loanTitle}</h2>
            <p className="text-label fin-p">
              {t.loanText}{' '}
              {banDays > 0 ? (
                <span className="fin-warn">{t.loanBanned(banDays)}</span>
              ) : (
                <span className="fin-hl">{t.loanNow(available, rate)}</span>
              )}
            </p>
            {available >= CREDIT_MIN_THB ? (
              <>
                <div className="fin-rangeval">
                  <span>{t.loanAmount}</span>
                  <b>{t.baht(loanAmount)}</b>
                </div>
                <DragSlider
                  min={CREDIT_MIN_THB}
                  max={available}
                  step={CREDIT_STEP_THB}
                  value={loanAmount}
                  onChange={setLoanPick}
                  ariaLabel={t.loanAmount}
                  minLabel={t.num(CREDIT_MIN_THB)}
                  maxLabel={t.num(available)}
                  valueText={t.baht(loanAmount)}
                />
                <p className="text-label fin-p">{t.loanCreditUse(loanPoints)}</p>
                {loanOnCapital > 0 ? <p className="text-label fin-p">{tc.loanCapital(loanOnCapital)}</p> : null}
                <p className="text-label fin-p fin-warn">{t.loanDaily(dailyPaymentThb(loanAmount, rate, CREDIT_TERM_DAYS))}</p>
              </>
            ) : null}
            <button
              type="button"
              className="btn btn-primary fin-btn"
              disabled={loanAmount === 0 || checkTakeCredit(state, loanAmount) != null}
              onClick={() => {
                onStateChange(takeCredit(state, loanAmount).state);
                setLoanPick(null);
              }}
            >
              {banDays > 0
                ? t.loanBannedButton(banDays)
                : waitDays30 > 0
                  ? t.loanWaitButton(waitDays30)
                  : t.loanButton(loanAmount)}
            </button>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{t.emergencyTitle}</h2>
            <p className="text-label fin-p">{t.emergencyText(emergencyRatePct(state))}</p>
            <span className="mk-opts fin-opts">
              {EMERGENCY_AMOUNTS_THB.map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className={`mk-chip ${!emergency && emPick === amount ? 'mk-chip--on' : ''}`}
                  disabled={emergency != null}
                  onClick={() => setEmPick(amount)}
                >
                  {t.num(amount)}
                </button>
              ))}
            </span>
            <button
              type="button"
              className={`btn ${emergency ? 'btn-secondary' : 'btn-primary'} fin-btn`}
              disabled={checkTakeEmergency(state, emPick) != null}
              onClick={() => onStateChange(takeEmergency(state, emPick).state)}
            >
              {emergency ? t.emergencyInUse : t.emergencyButton(emPick)}
            </button>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{t.sellTitle}</h2>
            <p className="text-label fin-p">{t.sellText}</p>
            {equipment.length > 0 ? (
              <ul className="sum-list">
                {equipment.map((e) => (
                  <li key={e.instanceId} className="sum-row fin-sell">
                    <span>{names[e.equipmentId] ?? e.equipmentId}</span>
                    <b>
                      {t.baht(equipmentSalePriceThb(state, e.bookValueThb, e.originalPurchasePriceThb))}
                      <button
                        type="button"
                        className="btn btn-secondary st-btn fin-sell__btn"
                        disabled={checkSellEquipment(state, e.instanceId) != null}
                        onClick={() => onStateChange(sellEquipment(state, e.instanceId).state)}
                      >
                        {t.sellButton}
                      </button>
                    </b>
                    {checkSellEquipment(state, e.instanceId) === 'bag_full' ? <small className="fin-sell__why">{t.sellBagFull}</small> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>
        )}
      </main>
        <BottomNav active="finance" onShop={onShop} onMarket={onMarket} onStorage={onStorage} state={state} />
    </div>
  );
}

interface MoneyProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
}

/** Amounts from `step` up to `max` in steps, with `max` itself last when it falls between steps. */
function amountsUpTo(max: number, step: number): number[] {
  const out: number[] = [];
  for (let v = step; v <= max; v += step) out.push(v);
  if (max > 0 && out[out.length - 1] !== max) out.push(max);
  return out;
}

/** A slider over a list of amounts (AUM2-CHG-144). */
function AmountSlider({ label, values, index, onIndex }: { label: string; values: number[]; index: number; onIndex: (i: number) => void }) {
  const t = content.finance;
  return (
    <>
      <div className="fin-rangeval fin-rangeval--boxed">
        <span>{label}</span>
        <b className="fin-amount">{t.baht(values[index])}</b>
      </div>
      {values.length > 1 ? (
        <DragSlider
          min={0}
          max={values.length - 1}
          step={1}
          value={index}
          onChange={onIndex}
          ariaLabel={label}
          minLabel={t.num(values[0])}
          maxLabel={t.num(values[values.length - 1])}
          valueText={t.baht(values[index])}
        />
      ) : null}
    </>
  );
}

/** − amount + for a monthly amount (CEO salary, dividend). */
function Stepper({ label, value, step, max, onChange }: { label: string; value: number; step: number; max?: number; onChange: (v: number) => void }) {
  const t = content.finance;
  const tc = content.company;
  return (
    <li className="sum-row fin-steprow">
      <span>{label}</span>
      <span className="fin-step">
        <button type="button" className="fin-step__btn" aria-label={tc.less(label)} disabled={value <= 0} onClick={() => onChange(Math.max(0, value - step))}>
          −
        </button>
        <b className="fin-step__val">{t.num(value)}</b>
        <button type="button" className="fin-step__btn" aria-label={tc.more(label)} disabled={max != null && value + step > max} onClick={() => onChange(value + step)}>
          +
        </button>
      </span>
    </li>
  );
}

/** The tax card (AUM2-CHG-225): VAT status, this year's taxable income and tax paid, unpaid tax, losses carried. */
function TaxCard({ state }: { state: GameState }) {
  const t = content.finance;
  const tt = content.finance.tax;
  const tax = taxOf(state);
  const co = state.company;
  const vatOn = isVatRegistered(state);
  const unpaid = tax.unpaidCompanyThb + tax.unpaidOwnerThb;
  const personalLosses = tax.personalLosses.reduce((s, l) => s + l.lossThb, 0);
  const companyLosses = tax.companyLosses.reduce((s, l) => s + l.lossThb, 0);
  let payDay = state.day;
  while (!(isMonthEnd(payDay) && [5, 11].includes(calendarDate(payDay).month))) payDay += 1;
  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">{tt.title}</h2>
      <ul className="sum-list">
        <li className="sum-row">
          <span>{tt.vatStatus}</span>
          <b>{vatOn ? tt.vatOn : tt.vatOff}</b>
        </li>
        {!co && !vatOn ? (
          <>
            <li className="sum-row">
              <span>{tt.salesYear}</span>
              <b>{t.num(tax.ytdSalesThb)}</b>
            </li>
            <li className="sum-row">
              <span>{tt.vatRemaining(Math.max(0, TAX.vat.soleThresholdThb - tax.ytdSalesThb))}</span>
            </li>
          </>
        ) : null}
        {tax.vatDueThb !== 0 ? (
          <li className="sum-row">
            <span>{tax.vatDueThb > 0 ? tt.vatDue : tt.vatCredit}</span>
            <b>{t.num(Math.abs(tax.vatDueThb))}</b>
          </li>
        ) : null}
        <li className="sum-row">
          <span>{tt.personalIncome}</span>
          <b>{t.num(tax.personalYtdIncomeThb)}</b>
        </li>
        <li className="sum-row">
          <span>{tt.personalPaid}</span>
          <b>{t.num(tax.personalYtdPaidThb)}</b>
        </li>
        {co ? (
          <>
            <li className="sum-row">
              <span>{tt.companyProfit}</span>
              <b>{t.num(tax.companyYtdProfitThb)}</b>
            </li>
            <li className="sum-row">
              <span>{tt.companyPaid}</span>
              <b>{t.num(tax.companyYtdPaidThb)}</b>
            </li>
            <li className="sum-row">
              <span className="fin-withhelp">
                {tt.companyRate}
                <HelpTip title={tt.companyRateHelpTitle} lines={tt.companyRateHelp} />
              </span>
              <b>{tt.companyRateValue(companyMarginalRatePct(state, tax.companyYtdProfitThb, tax.companyYtdRevenueThb))}</b>
            </li>
          </>
        ) : null}
        {tax.unpaidCompanyThb > 0 ? (
          <li className="sum-row sum-row--bad">
            <span>{co ? tt.unpaidCompany : tt.unpaidShop}</span>
            <b>{t.num(tax.unpaidCompanyThb)}</b>
          </li>
        ) : null}
        {tax.unpaidOwnerThb > 0 ? (
          <li className="sum-row sum-row--bad">
            <span>{tt.unpaidOwner}</span>
            <b>{t.num(tax.unpaidOwnerThb)}</b>
          </li>
        ) : null}
        {unpaid > 0 ? (
          <li className="sum-row sum-row--bad">
            <span>{tt.surchargeMonth}</span>
            <b>{t.num(unpaidSurchargeThisMonthThb(state))}</b>
          </li>
        ) : null}
        {personalLosses > 0 ? (
          <li className="sum-row">
            <span>{tt.lossesPersonal}</span>
            <b>{t.num(personalLosses)}</b>
          </li>
        ) : null}
        {companyLosses > 0 ? (
          <li className="sum-row">
            <span>{tt.lossesCompany}</span>
            <b>{t.num(companyLosses)}</b>
          </li>
        ) : null}
        <li className="sum-row">
          <span>{tt.nextPay}</span>
          <b>{content.day.date(calendarDate(payDay))}</b>
        </li>
      </ul>
    </section>
  );
}

/**
 * Dividend share of each month's net profit (AUM2-CHG-225): a slider in 0.5% steps, the amount it pays on the latest
 * full month's profit, and a confirm button; changeable once each calendar quarter.
 */
function DividendPctPicker({ state, onStateChange }: MoneyProps) {
  const t = content.finance;
  const tc = content.company;
  const co = state.company!;
  const [draft, setDraft] = useState<number | null>(null);
  const pct = draft ?? co.dividendPct;
  const open = canChangeDividendPct(state);
  const lastMonthProfit = co.lastMonthProfitThb ?? 0;
  const estimate = dividendForProfitThb(lastMonthProfit, pct);
  const steps = Math.round(100 / DIVIDEND_PCT_STEP);
  return (
    <>
      <div className="fin-rangeval fin-rangeval--boxed">
        <span>{tc.dividendPctLabel}</span>
        <b className="fin-amount">{tc.dividendPctValue(pct)}</b>
      </div>
      {open ? (
        <DragSlider
          min={0}
          max={steps}
          step={1}
          value={Math.round(pct / DIVIDEND_PCT_STEP)}
          onChange={(i) => setDraft(Math.round(i * DIVIDEND_PCT_STEP * 10) / 10)}
          ariaLabel={tc.dividendPctLabel}
          minLabel={tc.dividendPctValue(0)}
          maxLabel={tc.dividendPctValue(100)}
          valueText={tc.dividendPctValue(pct)}
        />
      ) : null}
      <ul className="sum-list">
        <li className="sum-row">
          <span>{tc.dividendEstimateLabel(t.num(lastMonthProfit))}</span>
          <b>{t.num(estimate)}</b>
        </li>
      </ul>
      {open ? (
        <button
          type="button"
          className="btn btn-primary fin-btn"
          disabled={pct === co.dividendPct}
          onClick={() => {
            onStateChange(setDividendPct(state, pct).state);
            setDraft(null);
          }}
        >
          {tc.dividendPctConfirm(pct)}
        </button>
      ) : (
        <p className="text-label fin-p">
          {tc.dividendPctLocked(content.day.date(calendarDate(nextDividendChangeDay(state))))}
        </p>
      )}
    </>
  );
}

/** The day the next month-end payments happen (today when today is the last day of the month). */
function nextMonthEnd(day: number): number {
  let d = day;
  while (!isMonthEnd(d)) d += 1;
  return d;
}

/** Company tab: turn retained earnings into registered capital as new shares for every shareholder (AUM2-CHG-222). */
function StockDividendCard({ state, onStateChange }: MoneyProps) {
  const t = content.finance;
  const tc = content.company;
  const co = state.company!;
  const values = amountsUpTo(stockDividendMaxThb(state), COMPANY_CAPITAL_STEP_THB);
  const [pick, setPick] = useState(0);
  const index = Math.min(pick, Math.max(0, values.length - 1));
  const amount = values[index] ?? 0;
  const quote = previewStockDividend(state, amount);
  const refusal = amount > 0 ? checkStockDividend(state, amount) : null;
  const roadshow = co.stockMarket?.status === 'roadshow';
  const label = roadshow
    ? tc.stockDividendRoadshow
    : values.length === 0
      ? co.retainedEarningsThb >= COMPANY_CAPITAL_STEP_THB
        ? tc.stockDividendNoCash
        : tc.stockDividendNoRetained
      : refusal === 'owner_cash_tax'
        ? tc.stockDividendNoOwnerCash
        : tc.stockDividendButton(amount);
  return (
    <section className="info-card fin-card">
      <h2 className="info-card__title fin-title">
        {tc.stockDividendTitle}
        <HelpTip title={tc.stockDividendHelpTitle} lines={tc.stockDividendHelp} />
      </h2>
      {values.length > 0 ? (
        <>
          <AmountSlider label={tc.stockDividendAmount} values={values} index={index} onIndex={setPick} />
          <ul className="sum-list">
            <li className="sum-row">
              <span>{tc.stockDividendYourShares}</span>
              <b>{tc.capitalSharesValue(quote.playerShares)}</b>
            </li>
            {quote.playerShares !== quote.newShares ? (
              <li className="sum-row">
                <span>{tc.stockDividendAllShares}</span>
                <b>{tc.capitalSharesValue(quote.newShares)}</b>
              </li>
            ) : null}
            <li className="sum-row">
              <span>{tc.stockDividendFee}</span>
              <b>{t.num(quote.feeThb)}</b>
            </li>
            {quote.playerTaxThb > 0 ? (
              <li className={`sum-row ${refusal === 'owner_cash_tax' ? 'sum-row--warn' : ''}`}>
                <span>{tc.stockDividendTax}</span>
                <b>{t.num(quote.playerTaxThb)}</b>
              </li>
            ) : null}
            <li className="sum-row">
              <span>{tc.capitalAfter}</span>
              <b>{t.num(quote.capitalAfterThb)}</b>
            </li>
          </ul>
        </>
      ) : null}
      <button
        type="button"
        className="btn btn-primary fin-btn"
        disabled={values.length === 0 || refusal != null}
        onClick={() => {
          onStateChange(payStockDividend(state, amount).state);
          setPick(0);
        }}
      >
        {label}
      </button>
    </section>
  );
}

/** Company tab, top cards: the company's money, salary and dividend, and withdrawing (AUM2-CHG-144, design 3.3). */
function CompanyMoneyCards({ state, onStateChange }: MoneyProps) {
  const t = content.finance;
  const tc = content.company;
  const co = state.company!;
  const overdue = co.overdueDays > 0 || companyPastDueThb(state) > 0;
  const salaryDue = co.salaryDueThb > 0;
  const loanCap = maxOwnerLoanThb(co);
  const values = amountsUpTo(withdrawMaxThb(state), OWNER_TRANSFER_STEP_THB);
  const [pick, setPick] = useState(0);
  const index = Math.min(pick, Math.max(0, values.length - 1));
  const amount = values[index] ?? 0;
  const split = withdrawalSplit(state, amount);
  const refusal = amount > 0 ? checkWithdraw(state, amount) : checkWithdraw(state, OWNER_TRANSFER_STEP_THB) ?? 'company_cash';
  const shareRatio = ownerShare(co);
  const sharePctStr = (Math.round(shareRatio * 1000) / 10).toLocaleString('th-TH');
  const salaryCutActive = co.ceoSalaryCutUntilDay != null && state.day <= co.ceoSalaryCutUntilDay;
  const withdrawBtnLabel =
    refusal === 'salary_due'
        ? tc.withdrawSalaryDue
        : refusal === 'company_overdue'
          ? tc.withdrawOverdue
          : refusal === 'owner_loan_cap'
            ? tc.withdrawLoanCap
            : values.length === 0
              ? tc.withdrawEmpty
              : tc.withdrawButton(amount);
  return (
    <>
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.moneyTitle}</h2>
        <ul className="sum-list">
          <li className="sum-row fin-big">
            <span>{tc.companyCash}</span>
            <b className="fin-amount fin-amount--green">{t.baht(state.cashThb)}</b>
          </li>
          <li className="sum-row">
            <span>
              {tc.companyValue} <small className="fin-date">{tc.valuedOn(content.day.date(calendarDate(co.valuation.day)))}</small>
            </span>
            <b>{t.num(co.valuation.valueThb)}</b>
          </li>
          <li className={`sum-row ${co.retainedEarningsThb < 0 ? 'sum-row--bad' : ''}`}>
            <span>{tc.retained}</span>
            <b>{t.num(co.retainedEarningsThb)}</b>
          </li>
          {co.ownerLoanThb > 0 ? (
            <li className="sum-row">
              <span>{tc.ownerLoan}</span>
              <b>{t.num(co.ownerLoanThb)}</b>
            </li>
          ) : null}
        </ul>
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          {tc.payTitle} <span className="fin-meta">{tc.payDay(content.day.date(calendarDate(nextMonthEnd(state.day))))}</span>
        </h2>
        <ul className="sum-list">
          <Stepper
            label={tc.salary}
            value={co.ceoSalaryThb}
            step={CEO_SALARY_STEP_THB}
            max={ceoSalaryCapThb(state)}
            onChange={(v) => onStateChange(setCeoSalary(state, v).state)}
          />
          <li className="sum-row">
            <span>{tc.ceoSalaryCapLabel}</span>
            <b>{t.num(ceoSalaryCapThb(state))}</b>
          </li>
        </ul>
        <DividendPctPicker state={state} onStateChange={onStateChange} />
        {salaryCutActive ? (
          <p className="text-label fin-p fin-warn">{tc.ceoSalaryCutNote(content.day.date(calendarDate(co.ceoSalaryCutUntilDay!)))}</p>
        ) : null}
        {shareRatio < 1 ? <p className="text-label fin-p">{tc.dividendOwnerShareNote(sharePctStr)}</p> : null}
        {co.dividendPct > 0 && salaryDue ? (
          <p className="text-label fin-p fin-warn">{tc.dividendSalaryDue}</p>
        ) : co.dividendPct > 0 && overdue ? (
          <p className="text-label fin-p fin-warn">{tc.dividendStopped}</p>
        ) : null}
      </section>

      <StockDividendCard state={state} onStateChange={onStateChange} />

      {refusal === 'not_sole_owner' ? null : (
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.withdrawTitle}</h2>
          {values.length > 0 ? (
            <>
              <AmountSlider label={tc.withdrawAmount} values={values} index={index} onIndex={setPick} />
              <ul className="sum-list">
                <li className="sum-row">
                  <span>{tc.withdrawDividend}</span>
                  <b>{t.num(split.dividendThb)}</b>
                </li>
                {split.dividendThb > 0 ? (
                  <li className="sum-row">
                    <span>{tc.dividendTaxRow}</span>
                    <b>{t.num(dividendWithholdingThb(split.dividendThb))}</b>
                  </li>
                ) : null}
                <li className={`sum-row ${split.ownerLoanThb > 0 ? 'sum-row--warn' : ''}`}>
                  <span>{tc.withdrawLoan}</span>
                  <b>{t.num(split.ownerLoanThb)}</b>
                </li>
              </ul>
            </>
          ) : null}
          <ul className="sum-list">
            <li className={`sum-row ${co.ownerLoanThb >= loanCap ? 'sum-row--warn' : ''}`}>
              <span>{tc.withdrawLoanCapLabel}</span>
              <b>{tc.withdrawLoanCapValue(co.ownerLoanThb, loanCap)}</b>
            </li>
            <li className="sum-row">
              <span>{tc.withdrawLoanRateLabel}</span>
              <b>{tc.withdrawLoanRateValue}</b>
            </li>
          </ul>
          <button
            type="button"
            className="btn btn-primary fin-btn"
            disabled={refusal != null || values.length === 0}
            onClick={() => {
              onStateChange(withdrawFromCompany(state, amount).state);
              setPick(0);
            }}
          >
            {withdrawBtnLabel}
          </button>
        </section>
      )}
    </>
  );
}

/** Personal tab: the owner's cash and debts, paying back the company and adding capital (AUM2-CHG-144). */
function OwnerTab({ state, onStateChange }: MoneyProps) {
  const t = content.finance;
  const tc = content.company;
  const co = state.company!;
  const loan = state.loan;
  const ownerStatus = ownerDebtStatus(state);
  const ownerOverdue = loan?.overdueDays ?? 0;
  const ownerPastDue = ownerPastDueThb(state);

  const repayValues = amountsUpTo(Math.min(co.ownerLoanThb, co.ownerCashThb), OWNER_TRANSFER_STEP_THB);
  const [repayPick, setRepayPick] = useState(Number.MAX_SAFE_INTEGER);
  const repayIndex = Math.min(repayPick, Math.max(0, repayValues.length - 1));
  const repay = repayValues[repayIndex] ?? 0;

  const capitalValues: number[] = [];
  for (let v = COMPANY_CAPITAL_STEP_THB; v + capitalIncreaseFeeThb(v) <= co.ownerCashThb; v += COMPANY_CAPITAL_STEP_THB) capitalValues.push(v);
  const [capPick, setCapPick] = useState(0);
  const capIndex = Math.min(capPick, Math.max(0, capitalValues.length - 1));
  const capital = capitalValues[capIndex] ?? COMPANY_CAPITAL_STEP_THB;
  const shares = Math.floor(capital / co.shareParThb);

  return (
    <div className="scroll-frame fin-frame" key="owner">
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.ownerMoneyTitle}</h2>
        <ul className="sum-list">
          <li className="sum-row fin-big">
            <span>{tc.ownerCash}</span>
            <b className="fin-amount fin-amount--green">{t.baht(co.ownerCashThb)}</b>
          </li>
        </ul>
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.ownerDebtsTitle}</h2>
        <ul className="sum-list">
          <li className="sum-row">
            <span>{tc.guaranteeDebt}</span>
            <b>{t.num(state.loanPrincipalThb)}</b>
          </li>
          {co.ownerLoanThb > 0 ? (
            <li className="sum-row">
              <span>{tc.ownerLoan}</span>
              <b>{t.num(co.ownerLoanThb)}</b>
            </li>
          ) : null}
          <li className={`sum-row ${ownerPastDue > 0 ? 'sum-row--bad' : ''}`}>
            <span>{t.pastDue}</span>
            <b>{t.num(ownerPastDue)}</b>
          </li>
          <li className="sum-row">
            <span>{t.debtStatus}</span>
            <b>
              <span className={`fin-st ${STATUS_TONE[ownerStatus]}`}>{content.day.debtStatusName[ownerStatus]}</span>
              {ownerOverdue > 0 ? <span className="fin-overdue"> {t.overdueDays(ownerOverdue)}</span> : null}
            </b>
          </li>
        </ul>
        {ownerStatus === 'bad_debt' ? <p className="text-label fin-p fin-warn">{tc.ownerBadDebt}</p> : null}
      </section>

      <PrepayDebtCard state={state} scope="owner" onStateChange={onStateChange} />

      {co.ownerLoanThb > 0 ? (
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.repayTitle}</h2>
          {repayValues.length > 0 ? <AmountSlider label={tc.repayAmount} values={repayValues} index={repayIndex} onIndex={setRepayPick} /> : null}
          <button
            type="button"
            className="btn btn-primary fin-btn"
            disabled={repay === 0 || checkRepayOwnerLoan(state, repay) != null}
            onClick={() => {
              onStateChange(repayOwnerLoan(state, repay).state);
              setRepayPick(Number.MAX_SAFE_INTEGER);
            }}
          >
            {repay === 0 ? tc.repayShort : tc.repayButton(repay)}
          </button>
        </section>
      ) : null}

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.capitalAddTitle}</h2>
        {capitalValues.length > 0 ? <AmountSlider label={tc.capitalAddAmount} values={capitalValues} index={capIndex} onIndex={setCapPick} /> : null}
        <ul className="sum-list">
          <li className="sum-row">
            <span>{tc.capitalFee}</span>
            <b>{t.num(capitalIncreaseFeeThb(capital))}</b>
          </li>
          <li className="sum-row">
            <span>{tc.capitalShares}</span>
            <b>{tc.capitalSharesValue(shares)}</b>
          </li>
          <li className="sum-row">
            <span>{tc.capitalAfter}</span>
            <b>{t.num(co.capitalThb + capital)}</b>
          </li>
        </ul>
        <button
          type="button"
          className="btn btn-primary fin-btn"
          disabled={capitalValues.length === 0 || checkAddCapital(state, capital) != null}
          onClick={() => {
            onStateChange(addCapital(state, capital).state);
            setCapPick(0);
          }}
        >
          {capitalValues.length === 0 ? tc.capitalShort : tc.capitalButton(capital)}
        </button>
      </section>
    </div>
  );
}
