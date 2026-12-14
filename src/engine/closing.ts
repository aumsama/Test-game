import { ageFreshLot, opsPointsOf } from './storage';
import { ELECTRICITY_RATE_THB_PER_UNIT, getEquipment, WATER_RATE_THB_PER_UNIT } from '../config';
import { inflationMultiplier } from './inflation';
import type { GameState, IngredientLot } from '../state';
import { roundHalfUp } from './math';
import { assertCashNonNegative, cloneState, postLedger, type Step } from './step';
import { COUNTER_DAILY_DEPRECIATION_RATE, counterBookValueThb, counterOriginalPriceThb } from './tablePlacement';

export interface DailySummary {
  day: number;
  salesUnits: number;
  salesRevenueThb: number;
  cogsThb: number;
  wasteExpenseThb: number;
  fuelExpenseThb: number;
  utilityExpenseThb: number;
  depreciationExpenseThb: number;
  cashThb: number;
}

/**
 * Daily Closing at 24:00:
 * - Fresh outside a fridge (unrefrigerated / central bag) → Waste.
 * - Refrigerated Fresh: daysLeft − 1 once; at 0 → Waste.
 * - Depreciation for installed equipment (round half up, capped at Book Value).
 * - Fuel for grill operating hours; electricity / water for equipment operating hours.
 * - Advance the day and reset daily counters.
 */
export function closeDay(input: GameState): Step<DailySummary> {
  const state = cloneState(input);
  const branch = state.branch;

  let expiryWasteThb = 0;
  const remaining: IngredientLot[] = [];
  for (const lot of branch.ingredientLots) {
    if (lot.quantity <= 0) continue;
    if (lot.storageClass === 'fresh') {
      const aged = ageFreshLot(lot, opsPointsOf(state));
      expiryWasteThb += aged.wasteThb;
      if (aged.keep) remaining.push(aged.keep);
      continue;
    }
    remaining.push(lot);
  }
  branch.ingredientLots = remaining;
  const expiryWastePosted = roundHalfUp(expiryWasteThb);
  branch.dayWasteExpenseThb += expiryWastePosted;

  let depreciationTotal = 0;
  for (const eq of branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb <= 0) continue;
    const model = getEquipment(eq.equipmentId);
    const posted = Math.min(roundHalfUp(eq.originalPurchasePriceThb * model.dailyDepreciationRate), eq.bookValueThb);
    eq.bookValueThb -= posted;
    eq.accumulatedDepreciationThb += posted;
    depreciationTotal += posted;
  }
  for (const counter of branch.shop40Counters ?? []) {
    const bv = counterBookValueThb(counter);
    if (bv <= 0) continue;
    const orig = counterOriginalPriceThb(counter);
    const posted = Math.min(roundHalfUp(orig * COUNTER_DAILY_DEPRECIATION_RATE), bv);
    counter.originalPurchasePriceThb = orig;
    counter.bookValueThb = bv - posted;
    counter.accumulatedDepreciationThb = (counter.accumulatedDepreciationThb ?? 0) + posted;
    depreciationTotal += posted;
  }
  branch.dayDepreciationExpenseThb += depreciationTotal;

  // TEMPORARY: fridges use today's production hours as their operating hours (Cursor spec question 3).
  const hours = branch.operatingHoursToday;
  let fuel = 0;
  let electricityUnits = 0;
  let waterUnits = 0;
  for (const eq of branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb < 0) continue;
    const model = getEquipment(eq.equipmentId);
    if ((model.family === 'grill' || model.family === 'stove') && hours > 0) fuel += model.fuelCostThbPerHour * hours;
    if (hours > 0) {
      electricityUnits += model.electricityUnitsPerHour * hours;
      waterUnits += model.waterUnitsPerHour * hours;
    }
  }
  const inflation = inflationMultiplier(state.day);
  const fuelPosted = roundHalfUp(fuel * inflation);
  const utilityPosted = roundHalfUp(
    (electricityUnits * ELECTRICITY_RATE_THB_PER_UNIT + waterUnits * WATER_RATE_THB_PER_UNIT) * inflation,
  );
  if (state.cashThb < fuelPosted + utilityPosted) {
    throw new Error(`Insufficient cash for fuel/utilities: need ${fuelPosted + utilityPosted}, have ${state.cashThb}`);
  }
  state.cashThb -= fuelPosted + utilityPosted;
  assertCashNonNegative(state);
  branch.dayFuelExpenseThb += fuelPosted;
  branch.dayUtilityExpenseThb += utilityPosted;

  const summary: DailySummary = {
    day: state.day,
    salesUnits: branch.daySalesUnits,
    salesRevenueThb: branch.daySalesRevenueThb,
    cogsThb: branch.dayCogsThb,
    wasteExpenseThb: branch.dayWasteExpenseThb,
    fuelExpenseThb: branch.dayFuelExpenseThb,
    utilityExpenseThb: branch.dayUtilityExpenseThb,
    depreciationExpenseThb: branch.dayDepreciationExpenseThb,
    cashThb: state.cashThb,
  };
  postLedger(state, { type: 'daily_closing', ...summary, expiryWasteThb: expiryWastePosted });

  state.day += 1;
  branch.daySalesUnits = 0;
  branch.daySalesRevenueThb = 0;
  branch.dayCogsThb = 0;
  branch.dayWasteExpenseThb = 0;
  branch.dayFuelExpenseThb = 0;
  branch.dayUtilityExpenseThb = 0;
  branch.dayDepreciationExpenseThb = 0;
  branch.operatingHoursToday = 0;

  return { state, result: summary };
}
