// Company registration (AUM2-CHG-143, Aum 2026-12-03): the numbers live in data/company.json.
import companyData from '../../data/company.json';

/** A company needs this character level and this many branches (Aum). */
export const COMPANY_MIN_LEVEL: number = companyData.requirements.minLevel;
export const COMPANY_MIN_BRANCHES: number = companyData.requirements.minBranches;
/** Registered capital: at least minThb, in steps of stepThb. */
export const COMPANY_CAPITAL_MIN_THB: number = companyData.capital.minThb;
export const COMPANY_CAPITAL_STEP_THB: number = companyData.capital.stepThb;
/** Shares are issued at this par value: capital ÷ par = number of shares. */
export const COMPANY_SHARE_PAR_THB: number = companyData.shareParValueThb;
export interface RegistrationFeeRate {
  perStepThb: number;
  stepThb: number;
  minThb: number;
  maxThb: number;
}
/** Department of Business Development fees: memorandum of association and company registration. */
export const COMPANY_MEMORANDUM_FEE: RegistrationFeeRate = companyData.fees.memorandum;
export const COMPANY_REGISTRATION_FEE: RegistrationFeeRate = companyData.fees.registration;
/** Legal and accounting advisor who sets the company up, paid once. */
export const COMPANY_ADVISOR_FEE_THB: number = companyData.advisorFeeThb;
/** Head office: rent per seat per month, at least minSeats in steps of seatStep, a deposit of depositMonths of rent, setup per seat. */
export const OFFICE_SEAT_RENT_PER_MONTH_THB: number = companyData.office.seatRentPerMonthThb;
export const OFFICE_MIN_SEATS: number = companyData.office.minSeats;
export const OFFICE_SEAT_STEP: number = companyData.office.seatStep;
export const OFFICE_DEPOSIT_MONTHS: number = companyData.office.depositMonths;
export const OFFICE_SETUP_PER_SEAT_THB: number = companyData.office.setupPerSeatThb;
/** Skills that do nothing for a CEO, whose points can be moved once after registration (Aum). */
export const CEO_MOVABLE_SKILLS: readonly ('FOOD' | 'SER' | 'END')[] = companyData.ceoMovableSkills as ('FOOD' | 'SER' | 'END')[];
/** Fee for registering more capital: perStepThb for each stepThb added (design 3.4). */
export const CAPITAL_INCREASE_FEE_PER_STEP_THB: number = companyData.capitalIncreaseFee.perStepThb;
export const CAPITAL_INCREASE_FEE_STEP_THB: number = companyData.capitalIncreaseFee.stepThb;
/** Steps of the owner's money controls: CEO salary, monthly dividend, withdrawals and money put back. */
export const CEO_SALARY_STEP_THB: number = companyData.ownerMoney.salaryStepThb;
/** AUM2-CHG-225: the dividend share moves in 0.5% steps of the month's net profit. */
export const DIVIDEND_PCT_STEP: number = companyData.ownerMoney.dividendPctStep;
export const OWNER_TRANSFER_STEP_THB: number = companyData.ownerMoney.transferStepThb;
/** Owner loan cap (50% of registered capital) and annual interest rate (6%/year) (AUM2-CHG-183). */
export const OWNER_LOAN_CAP_CAPITAL_RATIO: number = companyData.ownerMoney.loanCapCapitalRatio;
export const OWNER_LOAN_ANNUAL_RATE_PCT: number = companyData.ownerMoney.loanAnnualRatePct;
/** At registration each menu's company recipe comes from the branch that sold it most in this many days (AUM2-CHG-145). */
export const COMPANY_MENU_LOOKBACK_DAYS: number = companyData.menu.salesLookbackDays;

/** Head office staff (AUM2-CHG-146, design v4 5.1): daily candidates, salary by level, training, bonus and morale. */
export type HqDepartmentId = 'accounting' | 'purchasing' | 'logistics' | 'hr' | 'marketing' | 'operations' | 'research';
const HQ = companyData.headOffice;
export const HQ_CANDIDATES_PER_DAY: number = HQ.candidatesPerDay;
export const HQ_CANDIDATE_LEVEL_RANGE: readonly [number, number] = HQ.candidateLevelRange as [number, number];
export const HQ_MAX_LEVEL: number = HQ.maxLevel;
export const HQ_SALARY_BASE_THB: number = HQ.salaryBaseThb;
export const HQ_SALARY_PER_LEVEL_THB: number = HQ.salaryPerLevelThb;
export const HQ_TRAINING_DAYS: number = HQ.trainingDays;
export const HQ_TRAINING_COST_THB: number = HQ.trainingCostThb;
export const HQ_ONBOARDING_DAYS: number = HQ.onboardingDays;
export const HQ_BONUS_THB: number = HQ.bonusThb;
export const HQ_DEPARTMENTS: readonly HqDepartmentId[] = HQ.departments as HqDepartmentId[];
/** Departments whose candidates come in now; all 7 departments since AUM2-CHG-181. */
export const HQ_HIRING_DEPARTMENTS: readonly HqDepartmentId[] = HQ.hiringDepartments as HqDepartmentId[];
export const OFFICE_ADD_SEAT_STEP: number = HQ.seatStep;
export const HQ_MORALE: { start: number; max: number; fullAt: number; profitDay: number; bonus: number; salaryOverdueDay: number } = HQ.morale;
/** HQ termination rules: notice pay, unpaid morale penalty, labor claim probability/fine/timing (AUM2-CHG-183). */
export const HQ_TERMINATION: {
  noticeDays: number;
  unpaidMoralePenalty: number;
  laborClaimChancePct: number;
  laborClaimFineMinThb: number;
  laborClaimFineRate: number;
  laborClaimDaysRange: readonly [number, number];
  laborClaimMoralePenalty: number;
} = {
  ...HQ.termination,
  laborClaimDaysRange: HQ.termination.laborClaimDaysRange as [number, number],
};
/** Allowed company-wide department policy options (AUM2-CHG-183). */
export const DEPT_CASH_RESERVE_OPTIONS_THB: readonly number[] = HQ.deptPolicies.cashReserveOptionsThb;
export const DEPT_HR_MIN_SKILL_OPTIONS: readonly (0 | 4 | 6)[] = HQ.deptPolicies.hrMinSkillOptions as (0 | 4 | 6)[];
/** One accountant looks after 10 branches at level 1 and 5 more per level; each branch beyond costs a fine a month. */
export const ACCOUNTING_BRANCHES_AT_LEVEL_1: number = HQ.accounting.branchesAtLevel1;
export const ACCOUNTING_BRANCHES_PER_LEVEL: number = HQ.accounting.branchesPerLevel;
export const ACCOUNTING_FINE_PER_BRANCH_THB: number = HQ.accounting.finePerBranchThb;
/** New company bank credit annual interest reduction by onboarded accounting effective level (AUM2-CHG-181). */
export const ACCOUNTING_LOAN_RATE_DISCOUNT_PCT_BY_LEVEL: readonly number[] = HQ.accounting.loanRateDiscountPctByLevel;
/** Company value (AUM2-CHG-228): the larger of net assets and the average daily profit of the last 90 days × 365 × P/E by branch count. */
export const VALUATION_PROFIT_DAYS: number = companyData.valuation.profitDays;
export const VALUATION_PRIVATE_PE: readonly { minBranches: number; pe: number }[] = companyData.valuation.privatePe;

/** P/E for an unlisted company by owned branch count. */
export function privatePeFor(branchCount: number): number {
  return (VALUATION_PRIVATE_PE.find((t) => branchCount >= t.minBranches) ?? VALUATION_PRIVATE_PE[VALUATION_PRIVATE_PE.length - 1]).pe;
}

/** Purchasing (AUM2-CHG-148 / AUM2-CHG-181): wholesale bulk discount 5/6/7/8/9% by effective level. */
export const PURCHASING_BULK_DISCOUNT_PCT: number = companyData.purchasing.bulkDiscountPct;
export const PURCHASING_BULK_DISCOUNT_PCT_BY_LEVEL: readonly number[] = companyData.purchasing.bulkDiscountPctByLevel;
/** HR (AUM2-CHG-181): newly hired shop staff start with 50/54/58/62/66 morale by effective level. */
export const HR_HIRE_START_MORALE_BY_LEVEL: readonly number[] = companyData.hr.hireStartMoraleByLevel;
/** Marketing (AUM2-CHG-181): campaign boost +0/+3/+6/+9/+12% in covered branches by effective level. */
export const MARKETING_BOOST_PCT_BY_LEVEL: readonly number[] = companyData.marketing.boostPctByLevel;
/** Operations (AUM2-CHG-181): prep waste and daily depreciation reduction in covered branches by effective level. */
export const OPERATIONS_PREP_WASTE_REDUCTION_PCT_BY_LEVEL: readonly number[] = companyData.operations.prepWasteReductionPctByLevel;
export const OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL: readonly number[] = companyData.operations.depreciationReductionPctByLevel;
/** Research (AUM2-CHG-149 / AUM2-CHG-181): 25/40/55/70/85 branches per person, unlock discount and SOP food bonus by level. */
export const RESEARCH_BRANCHES_PER_PERSON: number = companyData.research.branchesPerPerson;
export const RESEARCH_BRANCHES_BY_LEVEL: readonly number[] = companyData.research.branchesByLevel;
export const RESEARCH_UNLOCK_DISCOUNT_PCT_BY_LEVEL: readonly number[] = companyData.research.unlockDiscountPctByLevel;
export const RESEARCH_SOP_FOOD_BONUS_BY_LEVEL: readonly number[] = companyData.research.sopFoodBonusByLevel;
/** Logistics by region (AUM2-CHG-148 / AUM2-CHG-181): 1/1/2/2/3 regions per person, 50/60/70/80/90 branches/truck, 0-20% fuel discount. */
const LOG = companyData.logistics;
export const WAREHOUSE_RENT_PER_MONTH_THB: number = LOG.warehouseRentPerMonthThb;
export const WAREHOUSE_DEPOSIT_MONTHS: number = LOG.warehouseDepositMonths;
export const TRUCK_RENT_PER_DAY_THB: number = LOG.truckRentPerDayThb;
export const TRUCK_PRICE_THB: number = LOG.truckPriceThb;
export const TRUCK_LIFE_YEARS: number = LOG.truckLifeYears;
export const TRUCK_FUEL_PER_DAY_THB: number = LOG.truckFuelPerDayThb;
/** Fuel added per branch a truck serves that day (AUM2-CHG-224). */
export const FUEL_PER_BRANCH_PER_DAY_THB: number = LOG.fuelPerBranchPerDayThb;
export const BRANCHES_PER_TRUCK: number = LOG.branchesPerTruck;
export const LOGISTICS_REGIONS_BY_LEVEL: readonly number[] = LOG.regionsByLevel;
export const LOGISTICS_BRANCHES_PER_TRUCK_BY_LEVEL: readonly number[] = LOG.branchesPerTruckByLevel;
export const LOGISTICS_FUEL_DISCOUNT_PCT_BY_LEVEL: readonly number[] = LOG.fuelDiscountPctByLevel;
export const DRIVER_SALARY_PER_MONTH_THB: number = LOG.driverSalaryPerMonthThb;
export interface LogisticsRegion {
  id: string;
  nameTh: string;
  datasetRegion: string;
}
export const LOGISTICS_REGIONS: readonly LogisticsRegion[] = LOG.regions;
