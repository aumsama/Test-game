// Company report (AUM2-CHG-150, Aum 2026-12-03 20:30–20:36 BKK; design company-phase-design-v4 part 6): the branches
// with a problem at the latest closing. Aum approved five problems: a loss, not opened, ran out of stock while selling,
// no manager, and purchasing could not buy everything this morning.
import type { BranchDayResult, DayReport, GameState } from '../state';
import { branchIdsInOrder, findBranch } from './branches';

export type BranchProblem = 'loss' | 'closed' | 'stock_out' | 'no_manager' | 'purchase_short';

export interface ProblemBranch {
  branchId: string;
  shopName: string;
  /** The branch's profit at the latest closing; null before the first closing. */
  profitThb: number | null;
  problems: BranchProblem[];
}

/**
 * Resolve the DayReport view for a selected branch without leaking omitted per-branch optional fields
 * (dine-in, service charge, no-seat, add-on short, segment sales, event deltas, reputation) or company-wide
 * HQ/logistics cost lines from the all-branches summary (AUM2-CHG-204).
 */
export function resolveBranchReportView(report: DayReport, picked: BranchDayResult | null): DayReport {
  if (!picked) return report;
  return {
    ...report,
    ...picked,
    dineInCustomers: picked.dineInCustomers,
    dineInRevenueThb: picked.dineInRevenueThb,
    serviceChargeThb: picked.serviceChargeThb,
    noSeatCustomers: picked.noSeatCustomers,
    noSeatUnits: picked.noSeatUnits,
    addOnShortUnits: picked.addOnShortUnits,
    segmentSales: picked.segmentSales,
    eventCustomerDelta: picked.eventCustomerDelta,
    closedByEvent: picked.closedByEvent,
    reputation: picked.reputation,
    serviceChargeStaffThb: picked.serviceChargeStaffThb,
    socialSecurityThb: undefined,
    vatThb: undefined,
    vatPaidThb: undefined,
    incomeTaxThb: undefined,
    taxSurchargeThb: undefined,
    taxPaidThb: undefined,
    maintenanceThb: undefined,
    posSystemThb: undefined,
    auditFeeThb: undefined,
    officeRentThb: undefined,
    ceoSalaryThb: undefined,
    hqSalaryThb: undefined,
    hqBonusThb: undefined,
    hqTrainingThb: undefined,
    accountingFineThb: undefined,
    menuUnlockThb: undefined,
    truckRentThb: undefined,
    truckFuelThb: undefined,
    truckDepreciationThb: undefined,
    warehouseRentThb: undefined,
    driverSalaryThb: undefined,
  };
}

/** Every branch with at least one problem, in branch order. */
export function problemBranches(state: GameState): ProblemBranch[] {
  const report = state.lastReport ?? null;
  const results = new Map((report?.branches ?? []).map((b) => [b.branchId, b]));
  const today = state.company?.deptToday?.day === state.day ? state.company.deptToday : null;
  const short = new Set((today?.purchaseShort ?? []).map((x) => x.branchId));
  const out: ProblemBranch[] = [];
  for (const id of branchIdsInOrder(state)) {
    const b = findBranch(state, id)!;
    const r = results.get(id);
    const problems: BranchProblem[] = [];
    if (r && r.operatingProfitThb < 0) problems.push('loss');
    if (r && !r.opened) problems.push('closed');
    if (r && r.stockOutUnits > 0) problems.push('stock_out');
    if (!b.manager) problems.push('no_manager');
    if (short.has(id)) problems.push('purchase_short');
    if (problems.length > 0) out.push({ branchId: id, shopName: b.shopName ?? id, profitThb: r ? r.operatingProfitThb : null, problems });
  }
  return out;
}
