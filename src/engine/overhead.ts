// Labor and overhead costs paid at month end (AUM2-CHG-224, Aum 2026-12-13): the employer's social security from the
// first employee, equipment maintenance, and for a company the shop POS system and the yearly audit fee.
import { OVERHEAD } from '../config';
import type { GameState } from '../state';
import { allBranches } from './branches';
import { hqSalaryDueThb } from './headOffice';
import { hqStaffOf } from './hqDept';
import { driverSalaryThb, isTruckWorking } from './logistics';
import { inflatedThb } from './inflation';
import { roundHalfUp } from './math';

export interface OverheadClosing {
  socialSecurityThb: number;
  maintenanceThb: number;
  posSystemThb: number;
  auditFeeThb: number;
}

/** Adds a shop employee's wage of today to the month's total for social security. */
export function recordMonthWage(state: GameState, employeeId: string, wageThb: number): void {
  if (wageThb <= 0) return;
  const m = (state.monthWagesThb ??= {});
  m[employeeId] = (m[employeeId] ?? 0) + wageThb;
}

/** The employer's social security for one person's monthly pay: 5%, at most 875 baht. */
export function socialSecurityOfThb(monthlyPayThb: number): number {
  const ss = OVERHEAD.socialSecurity;
  return Math.min(ss.capPerPersonPerMonthThb, roundHalfUp((Math.max(0, monthlyPayThb) * ss.ratePct) / 100));
}

/** Monthly maintenance of one piece of equipment: 1.5% of its price while it has value left, 4% once fully depreciated. */
export function maintenanceOfThb(originalPriceThb: number, bookValueThb: number): number {
  const m = OVERHEAD.maintenance;
  const pct = bookValueThb > 0 ? m.activePctPerMonth : m.fullyDepreciatedPctPerMonth;
  return roundHalfUp((Math.max(0, originalPriceThb) * pct) / 100);
}

/** Maintenance this month for the equipment installed in every branch. */
export function monthlyMaintenanceThb(state: GameState): number {
  let sum = 0;
  for (const b of allBranches(state)) {
    for (const e of b.installedEquipment ?? []) sum += maintenanceOfThb(e.originalPurchasePriceThb, e.bookValueThb);
  }
  return sum;
}

/** Yearly audit fee of a company by where its shares trade: private, mai or SET. */
export function auditFeePerYearThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const sm = co.stockMarket;
  if (sm?.status === 'listed') return sm.board === 'set' ? OVERHEAD.auditFeePerYearThb.set : OVERHEAD.auditFeePerYearThb.mai;
  return OVERHEAD.auditFeePerYearThb.company;
}

/** Share of today's dine-in service charge paid to the employees who worked (70%), 0 when nobody worked. */
export function serviceChargePayoutThb(serviceChargeThb: number, workers: number): number {
  if (workers <= 0 || serviceChargeThb <= 0) return 0;
  return roundHalfUp((serviceChargeThb * OVERHEAD.serviceCharge.staffSharePct) / 100);
}

/**
 * Month-end overhead (on the month's last closing only): social security for every shop employee by the wages of the
 * month, every head office employee by the month's salary and every working truck's driver; maintenance of installed
 * equipment; for a company, 2,000 baht per branch for the POS system; on the year's last day, the audit fee. Paid
 * from cash; what cash cannot cover joins the bills not yet paid. The month's wage totals start again.
 */
export function closeMonthOverhead(state: GameState, monthEnd: boolean, yearEnd: boolean): OverheadClosing {
  const out: OverheadClosing = { socialSecurityThb: 0, maintenanceThb: 0, posSystemThb: 0, auditFeeThb: 0 };
  if (!monthEnd) return out;
  for (const wage of Object.values(state.monthWagesThb ?? {})) out.socialSecurityThb += socialSecurityOfThb(wage);
  delete state.monthWagesThb;
  const co = state.company;
  if (co) {
    for (const s of hqStaffOf(state)) out.socialSecurityThb += socialSecurityOfThb(hqSalaryDueThb(s, state.day));
    for (const r of Object.values(co.logistics?.regions ?? {})) {
      for (const t of r.trucks) if (isTruckWorking(t)) out.socialSecurityThb += socialSecurityOfThb(driverSalaryThb(t, state.day));
    }
    out.posSystemThb = allBranches(state).length * inflatedThb(OVERHEAD.posSystemPerBranchPerMonthThb, state.day);
    if (yearEnd) out.auditFeeThb = inflatedThb(auditFeePerYearThb(state), state.day);
  }
  out.maintenanceThb = monthlyMaintenanceThb(state);
  const due = out.socialSecurityThb + out.maintenanceThb + out.posSystemThb + out.auditFeeThb;
  const paid = Math.min(state.cashThb, due);
  state.cashThb -= paid;
  if (due > paid) state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (due - paid);
  return out;
}
