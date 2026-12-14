import economyData from '../../data/economy.json';
import marketData from '../../data/market.json';

/**
 * Economy / utilities / starting sheet — file 06 §7–§8, values in data/economy.json.
 * Do not hardcode these elsewhere; import from config.
 */

export const STARTING_CASH_THB: number = economyData.startingSheet.cashThb;
export const LOAN_PRINCIPAL_THB: number = economyData.startingSheet.loanPrincipalThb;

/** Yearly inflation of Thai baht prices, compounded from the 2nd career year (AUM2-CHG-229). */
export const INFLATION_ANNUAL_RATE_PCT: number = economyData.inflation.annualRatePct;

/** Yearly pay raise by length of service for every employee: +10% a year, at most double (AUM2-CHG-231). */
export const TENURE_RAISE_ANNUAL_PCT: number = economyData.tenureRaise.annualPct;
export const TENURE_RAISE_MAX_MULTIPLIER: number = economyData.tenureRaise.maxMultiplier;
export const TENURE_RAISE_EVERY_DAYS: number = economyData.tenureRaise.everyDays;

export const ELECTRICITY_RATE_THB_PER_UNIT: number = economyData.utilities.electricityRateThbPerUnit;
export const WATER_RATE_THB_PER_UNIT: number = economyData.utilities.waterRateThbPerUnit;

/** First Slice FOOD/OPS shared base rates — 01 First Slice execution rules / OPEN-05. */
export const BASE_PREPARATION_WASTE_RATE: number = economyData.baseRates.preparationWaste;
export const BASE_FOOD_EXECUTION_ERROR_RATE: number = economyData.baseRates.foodExecutionError;
export const BASE_OPERATIONAL_ERROR_RATE: number = economyData.baseRates.operationalError;
/** Share of customers served wrongly before SER lowers it (AUM2-CHG-129, proposed by the developer; file 01 gives no base). */
export const BASE_SERVICE_ERROR_RATE: number = economyData.baseRates.serviceError;

/** Trait Power: 1 point = 5% reduction on the applicable base rate (file 01). */
export const TRAIT_POWER_PER_POINT: number = economyData.baseRates.traitPowerPerPoint;

/** Bangkok trial profile (file 06 §17), in data/market.json. */
export const PROVINCE_ID_BANGKOK: string = marketData.bangkok.provinceId;
export const BANGKOK_DAILY_TRAFFIC: number = marketData.bangkok.dailyTraffic;

/**
 * Opening another branch (Aum, 2026-12-02; file 03 multi-branch design, AUM2-CHG-135): after 30 played days (from career
 * day 31) and with at least 100,000 baht in cash. The cash is a condition, not a fee: only the Area deposit is paid.
 */
export const NEW_BRANCH_MIN_DAY: number = economyData.newBranch.minDay;
export const NEW_BRANCH_MIN_CASH_THB: number = economyData.newBranch.minCashThb;

export const BUSINESS_TYPE_PORK_SKEWER = "pork_skewer";
