// AUM2-CHG-204: ensure per-branch DaySummaryScreen views never leak omitted optional fields (dine-in, add-on, segment sales, reputation)
// or company-wide HQ/logistics costs from the all-branches summary.
import { describe, expect, it } from 'vitest';
import { resolveBranchReportView } from '../../src/engine';
import type { BranchDayResult, DayReport } from '../../src/state';

function makeMixedMultiBranchReport(): { report: DayReport; dineInBranch: BranchDayResult; takeawayBranch: BranchDayResult } {
  const rep = { before: 250, after: 255, delta: 5, brandAfter: 255, effectiveAfter: 255, reasons: ['high_fulfillment' as const] };
  const dineInBranch: BranchDayResult = {
    branchId: 'branch_1',
    shopName: 'บิงกาลาบา',
    opened: true,
    openHour: 7,
    lastSellHour: 18,
    customers: 100,
    unitsSold: 120,
    unfulfilledUnits: 6,
    stockOutUnits: 0,
    failedUnits: 0,
    wantedCustomers: 400,
    choseCustomers: 104,
    products: [{ productId: 'coffee_espresso', units: 120, revenueThb: 7850, cogsThb: 2400 }],
    segmentSales: [{ segmentId: 'white_collar', customers: 100, units: 120, revenueThb: 8435 }],
    revenueThb: 8435,
    cogsThb: 2400,
    cogsItems: [],
    wasteThb: 0,
    rentThb: 900,
    electricityThb: 200,
    waterThb: 50,
    fuelThb: 0,
    depreciationThb: 150,
    operatingCostThb: 3700,
    operatingProfitThb: 4735,
    inventoryThb: 5000,
    equipmentThb: 20000,
    deliveryOrders: 0,
    deliveryRevenueThb: 0,
    deliveryPlatformFeeThb: 0,
    deliveryProducts: [],
    dineInCustomers: 75,
    dineInRevenueThb: 5850,
    serviceChargeThb: 585,
    noSeatCustomers: 4,
    noSeatUnits: 6,
    addOnShortUnits: 3,
    marketingThb: 0,
    marketingPaidThb: 0,
    marketingDueThb: 0,
    decorationThb: 0,
    staffWageThb: 0,
    staffBonusThb: 0,
    staffTrainingThb: 0,
    staff: [],
    eventCustomerDelta: 12,
    reputation: rep,
  };

  const takeawayBranch: BranchDayResult = {
    branchId: 'branch_2',
    shopName: 'หมูม้าลา สาขา 2',
    opened: false,
    openHour: null,
    lastSellHour: null,
    customers: 0,
    unitsSold: 0,
    unfulfilledUnits: 0,
    stockOutUnits: 0,
    failedUnits: 0,
    wantedCustomers: 0,
    choseCustomers: 0,
    products: [],
    revenueThb: 0,
    cogsThb: 0,
    cogsItems: [],
    wasteThb: 0,
    rentThb: 1100,
    electricityThb: 0,
    waterThb: 0,
    fuelThb: 0,
    depreciationThb: 212,
    operatingCostThb: 1312,
    operatingProfitThb: -1312,
    inventoryThb: 1200,
    equipmentThb: 8000,
    deliveryOrders: 0,
    deliveryRevenueThb: 0,
    deliveryPlatformFeeThb: 0,
    deliveryProducts: [],
    marketingThb: 0,
    marketingPaidThb: 0,
    marketingDueThb: 0,
    decorationThb: 0,
    staffWageThb: 0,
    staffBonusThb: 0,
    staffTrainingThb: 0,
    staff: [],
  };

  const report: DayReport = {
    day: 89,
    weather: 'sunny',
    opened: true,
    openHour: 7,
    lastSellHour: 18,
    customers: 100,
    unitsSold: 120,
    unfulfilledUnits: 6,
    stockOutUnits: 0,
    failedUnits: 0,
    wantedCustomers: 400,
    choseCustomers: 104,
    products: dineInBranch.products,
    segmentSales: dineInBranch.segmentSales,
    revenueThb: 8435,
    cogsThb: 2400,
    cogsItems: [],
    wasteThb: 0,
    rentThb: 2000,
    officeRentThb: 15000,
    ceoSalaryThb: 30000,
    hqSalaryThb: 12000,
    hqBonusThb: 2000,
    hqTrainingThb: 1000,
    accountingFineThb: 500,
    menuUnlockThb: 3000,
    truckRentThb: 800,
    truckFuelThb: 400,
    truckDepreciationThb: 100,
    warehouseRentThb: 6000,
    driverSalaryThb: 9000,
    electricityThb: 200,
    waterThb: 50,
    fuelThb: 0,
    depreciationThb: 362,
    operatingCostThb: 5012,
    operatingProfitThb: 3423,
    startCashThb: 600000,
    cashInThb: 8435,
    cashOutThb: 4000,
    cashBeforeDebtThb: 604435,
    debtPaidThb: 0,
    cashEndThb: 604435,
    principalPaidThb: 0,
    interestPaidThb: 0,
    lateFeePaidThb: 0,
    interestChargedThb: 0,
    lateFeeChargedThb: 0,
    pastDueThb: 0,
    unpaidExpensesThb: 0,
    netProfitThb: 3423,
    loanPrincipalThb: 4940000,
    inventoryThb: 6200,
    equipmentThb: 28000,
    deliveryOrders: 0,
    deliveryRevenueThb: 0,
    deliveryPlatformFeeThb: 0,
    deliveryProducts: [],
    dineInCustomers: 75,
    dineInRevenueThb: 5850,
    serviceChargeThb: 585,
    noSeatCustomers: 4,
    noSeatUnits: 6,
    addOnShortUnits: 3,
    eventCustomerDelta: 12,
    reputation: rep,
    branches: [dineInBranch, takeawayBranch],
  };

  return { report, dineInBranch, takeawayBranch };
}

describe('resolveBranchReportView (AUM2-CHG-204)', () => {
  it('does not leak dine-in, add-on, segmentSales, reputation, or company HQ/logistics costs into a takeaway branch view', () => {
    const { report, takeawayBranch } = makeMixedMultiBranchReport();
    const view = resolveBranchReportView(report, takeawayBranch);

    expect(view.revenueThb).toBe(0);
    expect(view.operatingCostThb).toBe(1312);
    expect(view.operatingProfitThb).toBe(-1312);
    expect(view.dineInCustomers).toBeUndefined();
    expect(view.dineInRevenueThb).toBeUndefined();
    expect(view.serviceChargeThb).toBeUndefined();
    expect(view.noSeatCustomers).toBeUndefined();
    expect(view.noSeatUnits).toBeUndefined();
    expect(view.addOnShortUnits).toBeUndefined();
    expect(view.segmentSales).toBeUndefined();
    expect(view.eventCustomerDelta).toBeUndefined();
    expect(view.reputation).toBeUndefined();

    // Takeaway revenue computation must never go negative.
    const takeawayRevenue = view.revenueThb - (view.dineInRevenueThb ?? 0) - (view.serviceChargeThb ?? 0);
    expect(takeawayRevenue).toBe(0);

    // Company-wide cost rows must not appear on a single branch.
    expect(view.officeRentThb).toBeUndefined();
    expect(view.ceoSalaryThb).toBeUndefined();
    expect(view.hqSalaryThb).toBeUndefined();
    expect(view.hqBonusThb).toBeUndefined();
    expect(view.hqTrainingThb).toBeUndefined();
    expect(view.accountingFineThb).toBeUndefined();
    expect(view.menuUnlockThb).toBeUndefined();
    expect(view.truckRentThb).toBeUndefined();
    expect(view.truckFuelThb).toBeUndefined();
    expect(view.truckDepreciationThb).toBeUndefined();
    expect(view.warehouseRentThb).toBeUndefined();
    expect(view.driverSalaryThb).toBeUndefined();
  });

  it('preserves a dine-in branch own dine-in & reputation metrics while still excluding company HQ/logistics costs', () => {
    const { report, dineInBranch } = makeMixedMultiBranchReport();
    const view = resolveBranchReportView(report, dineInBranch);

    expect(view.dineInCustomers).toBe(75);
    expect(view.dineInRevenueThb).toBe(5850);
    expect(view.serviceChargeThb).toBe(585);
    expect(view.noSeatCustomers).toBe(4);
    expect(view.noSeatUnits).toBe(6);
    expect(view.addOnShortUnits).toBe(3);
    expect(view.reputation?.delta).toBe(5);
    expect(view.revenueThb - (view.dineInRevenueThb ?? 0) - (view.serviceChargeThb ?? 0)).toBe(2000);
    expect(view.officeRentThb).toBeUndefined();
    expect(view.truckRentThb).toBeUndefined();
  });

  it('returns the full combined report unchanged when viewing all branches together', () => {
    const { report } = makeMixedMultiBranchReport();
    const view = resolveBranchReportView(report, null);

    expect(view).toBe(report);
    expect(view.dineInCustomers).toBe(75);
    expect(view.officeRentThb).toBe(15000);
    expect(view.truckRentThb).toBe(800);
  });
});
