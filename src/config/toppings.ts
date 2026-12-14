// Global Topping System V1 (AUM2-CHG-124): the numbers live in data/toppings.json (file 06 §20, file 02).
// A topping is an order modifier drawn per cup; this file only loads the catalog.
import toppingData from '../../data/toppings.json';

export interface ToppingKind {
  toppingId: string;
  /** Ingredient option that stocks it (30 g per cup, file 06 §20). */
  optionId: string;
  /** Selection weight for the weighted draw without replacement. */
  weight: number;
  /** Fixed price added to the drink when the topping is delivered. */
  surchargeThb: number;
  /** Equipment family that must be installed and working (cream cheese needs the foam mixer SP02). */
  requiresEquipmentFamily?: string;
}

export const TOPPING_GRAMS_PER_CUP: number = toppingData.gramsPerCup;

/** Catalog order: the order the draw and the screens use. */
export const TOPPINGS: readonly ToppingKind[] = toppingData.toppings as ToppingKind[];

/** Probability (%) of drawing 1–5 kinds for a cup, before capping at the number of candidates. */
export const TOPPING_COUNT_PROBABILITY_PCT: readonly (readonly [number, number])[] = toppingData.countProbabilityPct as [number, number][];

const ELIGIBLE = new Set(toppingData.eligibleProductIds);

/** Smoothies and bingsu take toppings; cold-press juices do not. */
export function isToppingProduct(productId: string): boolean {
  return ELIGIBLE.has(productId);
}

export function getTopping(toppingId: string): ToppingKind {
  const kind = TOPPINGS.find((t) => t.toppingId === toppingId);
  if (!kind) throw new Error(`Unknown topping: ${toppingId}`);
  return kind;
}
