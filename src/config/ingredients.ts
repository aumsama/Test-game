// Ingredient options: the numbers live in data/ingredients/<category>.json, one file per shopping category
// (AUM2-CHG-156; pork-shop values CHG-048 / file 06 §14). This file only loads them and keeps the names the engine
// and UI already use. tests/data/ingredients.test.ts checks the JSON against the file 06 CHG-048 table on every test run.

export interface IngredientOption {
  optionId: string;
  parentIngredientId: string;
  /**
   * Optional culinary sub-group within a parentIngredientId when one parent holds non-interchangeable forms
   * (e.g. pork_meat: 'cut' vs 'ground'; chicken_meat: 'cut' vs 'ground'; bamboo_shoot: 'boiled' vs 'sour'), AUM2-CHG-192.
   */
  optionGroup?: string;
  displayNameTh: string;
  storageClass: 'fresh' | 'dry';
  purchaseUnit: 'kg' | 'L' | 'tray';
  recipeUnit: 'g' | 'ml';
  basePriceThb: number;
  stars: number;
  starMultiplier: number;
  impactMultiplier: number;
  /** Stock units in one purchase unit; missing means 1000 (1 kg = 1000 g, 1 L = 1000 ml). Eggs: 1 tray = 1800 g-eq. */
  stockPerPurchaseUnit?: number;
  /** Eggs are counted in ฟอง on screen: gramsPerDisplayUnit g-eq each (file 06 §19: 60 g per egg). */
  displayUnit?: 'egg';
  gramsPerDisplayUnit?: number;
}

/** Stock units (g, ml or g-eq) in one purchase unit of an option. */
export function stockPerPurchaseUnit(option: Pick<IngredientOption, 'stockPerPurchaseUnit'>): number {
  return option.stockPerPurchaseUnit ?? 1000;
}

/** One shopping category file (meat and seafood, vegetables and herbs, ...). */
export interface IngredientCategory {
  category: string;
  nameTh: string;
  options: IngredientOption[];
}
const CATEGORY_FILES = import.meta.glob<{ default: IngredientCategory }>('../../data/ingredients/*.json', { eager: true });

/** Category display order (the market screen groups options this way). */
const CATEGORY_ORDER = [
  'meat_seafood',
  'vegetables_herbs',
  'fruit',
  'dairy_coconut_milk',
  'rice_noodles_flour',
  'sauces_seasonings',
  'nuts_dried_pickled',
  'drinks_coffee',
  'ready_made',
];
export const INGREDIENT_CATEGORIES: readonly IngredientCategory[] = Object.values(CATEGORY_FILES)
  .map((m) => m.default)
  .sort((a, b) => (CATEGORY_ORDER.indexOf(a.category) + 1 || 99) - (CATEGORY_ORDER.indexOf(b.category) + 1 || 99));

/** Every option row in category order. */
export const INGREDIENT_OPTION_LIST: readonly IngredientOption[] = INGREDIENT_CATEGORIES.flatMap((c) => c.options);

/** Category of each option. */
export const INGREDIENT_CATEGORY_OF: Readonly<Record<string, string>> = Object.fromEntries(
  INGREDIENT_CATEGORIES.flatMap((c) => c.options.map((o) => [o.optionId, c.category])),
);

/** Units: solids purchase kg, recipe g; liquids purchase L, recipe ml; eggs purchase trays, stock in g-eq. */
export const INGREDIENT_OPTIONS: Readonly<Record<string, IngredientOption>> = Object.fromEntries(
  INGREDIENT_OPTION_LIST.map((option) => [option.optionId, option]),
);

const OPTIONS_BY_PARENT: Readonly<Record<string, readonly IngredientOption[]>> = (() => {
  const map: Record<string, IngredientOption[]> = {};
  for (const option of INGREDIENT_OPTION_LIST) {
    (map[option.parentIngredientId] ??= []).push(option);
  }
  for (const list of Object.values(map)) {
    // Keep 1★ → 3★ order consistently across recipe pickers while preserving catalog order on ties.
    list.sort((a, b) => a.stars - b.stars);
  }
  return map;
})();

/** Every option belonging to a parentIngredientId (optionally filtered to specific optionGroups), sorted 1★ → 3★ (AUM2-CHG-192). */
export function ingredientOptionsOf(parentIngredientId: string, optionGroups?: readonly string[]): readonly IngredientOption[] {
  const all = OPTIONS_BY_PARENT[parentIngredientId] ?? [];
  if (!optionGroups || optionGroups.length === 0) return all;
  return all.filter((o) => o.optionGroup != null && optionGroups.includes(o.optionGroup));
}

export function getIngredientOption(optionId: string): IngredientOption {
  const option = INGREDIENT_OPTIONS[optionId];
  if (!option) {
    throw new Error(`Unknown ingredient option: ${optionId}`);
  }
  return option;
}
