// AUM2-CHG-224: labor and overhead — social security from the first employee, equipment maintenance, dine-in service
// charge share, POS system, audit fee, and truck fuel per branch.
import { describe, expect, it } from 'vitest';
import overheadData from '../../data/overhead.json';
import {
  addTruck,
  auditFeePerYearThb,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  closeMonthOverhead,
  finishDay,
  foundCompany,
  maintenanceOfThb,
  monthlyMaintenanceThb,
  recordMonthWage,
  regionFuelThb,
  rentWarehouse,
  serviceChargePayoutThb,
  setBranchRecipe,
  setProductPrice,
  socialSecurityOfThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type GameState, type HqStaff } from '../../src/state';

const PORK = 'pork_skewer_set';
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

/** A sole pork shop with an iron grill and a minibar fridge. */
function shop(): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 1).state;
  s = buyIngredient(s, 'sticky_rice_plain', 1).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 1).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 1).state;
  s = setBranchRecipe(s, PORK, { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' }, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
  return setProductPrice(s, PORK, 45).state;
}

/** A registered company with five branches. */
function company(): GameState {
  const s = shop();
  const extra = (n: number): Branch => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, employees: [], manager: null });
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day: dayOfDate(0, 6, 10), cashThb: 3_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 2_000_000, seats: 10 }).state;
}

const hq = (department: HqStaff['department'], over: Partial<HqStaff> = {}): HqStaff => ({
  staffId: `hq_${department}`, name: 'ก', gender: 'female', department, level: 1, morale: 50, hiredDay: 0, ...over,
});

describe('data/overhead.json', () => {
  it('has the approved numbers', () => {
    expect(overheadData).toMatchObject({
      socialSecurity: { ratePct: 5, capPerPersonPerMonthThb: 875 },
      serviceCharge: { staffSharePct: 70, staffMorale: 1 },
      maintenance: { activePctPerMonth: 1.5, fullyDepreciatedPctPerMonth: 4 },
      posSystemPerBranchPerMonthThb: 2000,
      auditFeePerYearThb: { company: 60000, mai: 400000, set: 1000000 },
    });
  });
});

describe('unit rules', () => {
  it('social security is 5% of the month pay, at most 875', () => {
    expect(socialSecurityOfThb(13_200)).toBe(660);
    expect(socialSecurityOfThb(17_500)).toBe(875);
    expect(socialSecurityOfThb(25_000)).toBe(875);
    expect(socialSecurityOfThb(0)).toBe(0);
  });

  it('maintenance is 1.5% of the price while it has value, 4% once fully depreciated', () => {
    expect(maintenanceOfThb(100_000, 50_000)).toBe(1_500);
    expect(maintenanceOfThb(100_000, 0)).toBe(4_000);
  });

  it('employees get 70% of the service charge, nothing when nobody worked', () => {
    expect(serviceChargePayoutThb(1_000, 2)).toBe(700);
    expect(serviceChargePayoutThb(1_000, 0)).toBe(0);
  });

  it('truck fuel is 300 per truck used plus 25 per branch served, less the region discount', () => {
    const s = company();
    s.company!.staff = [hq('purchasing'), hq('logistics', { region: 'bangkok' })];
    // Level 1: 15 branches a truck, so 16 branches need 2 trucks: 600 + 400.
    expect(regionFuelThb(s, 'bangkok', 16)).toBe(1_000);
    expect(regionFuelThb(s, 'bangkok', 0)).toBe(0);
  });
});

describe('month-end overhead', () => {
  it('a sole shop pays social security for its employee from the first one, and maintenance; no POS or audit', () => {
    const s = shop();
    recordMonthWage(s, 'emp_1', 6_600);
    recordMonthWage(s, 'emp_1', 6_600);
    const cash = s.cashThb;
    expect(closeMonthOverhead(s, false, false)).toEqual({ socialSecurityThb: 0, maintenanceThb: 0, posSystemThb: 0, auditFeeThb: 0 });
    expect(s.monthWagesThb).toEqual({ emp_1: 13_200 });
    const out = closeMonthOverhead(s, true, true);
    expect(out.socialSecurityThb).toBe(660);
    expect(out.maintenanceThb).toBe(monthlyMaintenanceThb(s));
    expect(out.maintenanceThb).toBeGreaterThan(0);
    expect(out.posSystemThb).toBe(0);
    expect(out.auditFeeThb).toBe(0);
    expect(cash - s.cashThb).toBe(out.socialSecurityThb + out.maintenanceThb);
    expect(s.monthWagesThb).toBeUndefined();
  });

  it('a company also pays head office staff and drivers, 2,000 per branch for POS, and the audit fee on the last day of the year', () => {
    let s = company();
    s.company!.staff = [hq('purchasing'), hq('logistics', { staffId: 'hq_lg', region: 'bangkok' })];
    s = rentWarehouse(s, 'bangkok').state;
    s = addTruck(s, 'bangkok', false).state;
    s.day = dayOfDate(0, 12, 31);
    const out = closeMonthOverhead(s, true, true);
    // Two head office staff and one driver, each at the 875 cap.
    expect(out.socialSecurityThb).toBe(3 * 875);
    expect(out.posSystemThb).toBe(5 * 2_000);
    expect(out.auditFeeThb).toBe(60_000);
    expect(auditFeePerYearThb({ ...s, company: { ...s.company!, stockMarket: { status: 'listed' } } })).toBe(400_000);
    expect(auditFeePerYearThb({ ...s, company: { ...s.company!, stockMarket: { status: 'listed', board: 'set' } } })).toBe(1_000_000);
    expect(auditFeePerYearThb(shop())).toBe(0);
  });

  it('shows on the month-end Daily Summary and counts in the costs', () => {
    const s = { ...shop(), day: dayOfDate(0, 6, 30) };
    s.dayStartCashThb = s.cashThb;
    s.monthWagesThb = { emp_1: 13_200 };
    const { result } = finishDay(s);
    expect(result.socialSecurityThb).toBe(660);
    expect(result.maintenanceThb).toBe(monthlyMaintenanceThb(s));
    expect(result.operatingCostThb).toBeGreaterThanOrEqual(660 + (result.maintenanceThb ?? 0));
  });
});
