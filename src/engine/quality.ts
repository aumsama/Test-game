import { getIngredientOption, marketReferencePriceFromScore, stockPerPurchaseUnit } from '../config';
import { inflatedThb } from './inflation';

export interface QualityComponent {
  optionId: string;
  /** Recipe amount per unit in g or ml. */
  quantity: number;
}

/**
 * Ingredient score for one option × amount — file 06 CHG-048 / file 08.
 * ceil(BasePrice per kg or L × used g or ml / 1000 × starMultiplier × impactMultiplier); eggs use the price per
 * tray over its 1800 g-eq, which is the same as the price per egg × eggs used.
 */
export function ingredientComponentScore(optionId: string, usedAmount: number): number {
  const o = getIngredientOption(optionId);
  return Math.ceil(((o.basePriceThb * usedAmount) / stockPerPurchaseUnit(o)) * o.starMultiplier * o.impactMultiplier);
}

export function finalFoodQualityScore(
  components: readonly QualityComponent[],
  primaryActorFood: number,
  equipmentFoodBonus = 0,
): number {
  const ingredientScore = components.reduce((sum, c) => sum + ingredientComponentScore(c.optionId, c.quantity), 0);
  return ingredientScore + primaryActorFood + equipmentFoodBonus;
}

export function marketReferencePriceForComponents(
  components: readonly QualityComponent[],
  primaryActorFood: number,
  equipmentFoodBonus = 0,
  day = 1,
): { finalFoodQualityScore: number; marketReferencePriceThb: number } {
  const score = finalFoodQualityScore(components, primaryActorFood, equipmentFoodBonus);
  // Market reference price follows inflation (AUM2-CHG-229); the quality score keeps using the uninflated base prices.
  return { finalFoodQualityScore: score, marketReferencePriceThb: inflatedThb(marketReferencePriceFromScore(score), day) };
}

/**
 * The plain option of a recipe slot: fewest stars, then the lowest market price (Aum 2026-12-06, AUM2-CHG-160).
 * The menu's "plain price" is the reference price with this option in every slot.
 */
export function plainOptionId(allowedOptions: readonly string[]): string {
  let best = allowedOptions[0];
  for (const id of allowedOptions) {
    const a = getIngredientOption(id);
    const b = getIngredientOption(best);
    if (a.stars < b.stars || (a.stars === b.stars && a.basePriceThb < b.basePriceThb)) best = id;
  }
  return best;
}
