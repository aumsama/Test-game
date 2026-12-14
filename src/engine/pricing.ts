import { DELIVERY_MARKUP_STEP_PCT, DELIVERY_MAX_MARKUP_PCT, getProduct, MAX_OPEN_HOURS, recipePackagingIds } from '../config';
import type { GameState, HourRange, IngredientLot, PackagingLot } from '../state';
import { equipmentFoodBonus } from './production';
import { researchSopFoodBonus } from './hqDept';
import { effectiveTraits, operatorCountOf } from './staff';
import { marketReferencePriceForComponents } from './quality';
import { cloneState, type Step } from './step';

export interface PricingSummary {
  /** Recipe ingredient cost per unit from current stock (FIFO); null when stock does not cover one unit. */
  ingredientCostThb: number | null;
  /** Box + bag cost per unit from current stock; null when either is missing. */
  packagingCostThb: number | null;
  /** Ingredient + packaging; null when either is null. */
  unitCostThb: number | null;
  finalFoodQualityScore: number;
  marketReferencePriceThb: number;
}

function peekIngredientCost(lots: readonly IngredientLot[], optionId: string, amount: number): number | null {
  let remaining = amount;
  let cost = 0;
  for (const lot of lots) {
    if (lot.optionId !== optionId || lot.quantity <= 0) continue;
    const take = Math.min(lot.quantity, remaining);
    cost += take * lot.unitCostThb;
    remaining -= take;
    if (remaining <= 1e-9) return cost;
  }
  return null;
}

function peekPackagingCost(lots: readonly PackagingLot[], resourceId: string): number | null {
  const lot = lots.find((l) => l.resourceId === resourceId && l.pieces > 0);
  return lot ? lot.unitCostThb : null;
}

/**
 * Sell Price screen figures (file 04): estimated unit cost from real stock, FinalFoodQualityScore
 * (recipe ingredients + Primary Production Actor FOOD + equipment/SOP bonus) and MarketReferencePrice (file 08 band).
 */
export function productPricingSummary(state: GameState, productId: string): PricingSummary {
  const product = getProduct(productId);
  const recipe = state.branch.recipes[productId];
  if (!recipe) throw new Error(`Recipe not set for ${productId}`);

  let ingredientCostThb: number | null = 0;
  const components = product.recipeSlots.map((slot) => {
    const optionId = recipe.selectedOptions[slot.parentIngredientId];
    const cost = peekIngredientCost(state.branch.ingredientLots, optionId, slot.quantity);
    ingredientCostThb = ingredientCostThb == null || cost == null ? null : ingredientCostThb + cost;
    return { optionId, quantity: slot.quantity };
  });

  let packagingCostThb: number | null = 0;
  for (const id of recipePackagingIds(recipe)) {
    if (!id) continue;
    const cost = peekPackagingCost(state.branch.packagingLots, id);
    packagingCostThb = packagingCostThb == null || cost == null ? null : packagingCostThb + cost;
  }

  const { finalFoodQualityScore, marketReferencePriceThb } = marketReferencePriceForComponents(
    components,
    effectiveTraits(state).FOOD,
    equipmentFoodBonus(state.branch, productId, operatorCountOf(state)) + researchSopFoodBonus(state),
    state.day,
  );
  return {
    ingredientCostThb,
    packagingCostThb,
    unitCostThb: ingredientCostThb == null || packagingCostThb == null ? null : ingredientCostThb + packagingCostThb,
    finalFoodQualityScore,
    marketReferencePriceThb,
  };
}

/** "07:00" → 7, "24:00" → 24. */
export function parseHour(text: string): number {
  const h = Number(text.split(':')[0]);
  if (!Number.isInteger(h) || h < 0 || h > 24) throw new Error(`Bad hour ${text}`);
  return h;
}

export type HoursRefusal = 'close_not_after_open' | 'outside_allowed' | 'exceeds_max_hours';

/** Default schedule for a Market Area: up to MAX_OPEN_HOURS (12h) starting from the area's opening hour. */
export function defaultScheduleFor(allowed: HourRange): HourRange {
  return { open: allowed.open, close: Math.min(allowed.close, allowed.open + MAX_OPEN_HOURS) };
}

export function checkBranchHours(allowed: HourRange, open: number, close: number): HoursRefusal | null {
  if (open < allowed.open || close > allowed.close) return 'outside_allowed';
  if (close <= open) return 'close_not_after_open';
  if (close - open > MAX_OPEN_HOURS) return 'exceeds_max_hours';
  return null;
}

/** Save the branch opening schedule inside the Market Area's allowed hours and MAX_OPEN_HOURS (AUM2-CHG-195). */
export function setBranchHours(input: GameState, open: number, close: number, allowedFallback?: HourRange | null): Step<null> {
  const allowed = input.branch.allowedHours ?? allowedFallback ?? null;
  if (!allowed) throw new Error('Market Area allowed hours unknown');
  const refusal = checkBranchHours(allowed, open, close);
  if (refusal) throw new Error(refusal);
  const state = cloneState(input);
  state.branch.allowedHours = allowed;
  state.branch.schedule = { open, close };
  return { state, result: null };
}

/** Save the branch's delivery menu markup (AUM2-CHG-229): a whole number from 0 to 35 in steps of 5. */
export function setDeliveryMarkup(input: GameState, pct: number): Step<null> {
  if (!Number.isInteger(pct) || pct < 0 || pct > DELIVERY_MAX_MARKUP_PCT || pct % DELIVERY_MARKUP_STEP_PCT !== 0) {
    throw new Error(`Delivery markup must be 0 to ${DELIVERY_MAX_MARKUP_PCT} in steps of ${DELIVERY_MARKUP_STEP_PCT}`);
  }
  const state = cloneState(input);
  state.branch.deliveryMarkupPct = pct;
  return { state, result: null };
}
