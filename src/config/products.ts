import { businessOf, DEFAULT_BUSINESS_TYPE_ID } from './businesses';
import { ingredientOptionsOf } from './ingredients';

/**
 * Recipe slot as stored in data/products/*.json (AUM2-CHG-192).
 * By default, `allowedOptions` is omitted and resolved automatically from every ingredient option sharing
 * `parentIngredientId` (or matching `optionGroups`), so adding higher-star ingredients links to existing menus automatically.
 */
export interface RawRecipeSlot {
  parentIngredientId: string;
  /** Stock units per product unit: g or ml (eggs are kept in g-eq, 60 g per egg). */
  quantity: number;
  unit: 'g' | 'ml';
  /** Optional sub-groups within parentIngredientId (e.g. ['cut'] or ['ground']). Omit to allow every option under parentIngredientId. */
  optionGroups?: readonly string[];
  /** Explicit options excluded from this menu (must include restrictionReason). */
  excludeOptions?: readonly string[];
  /** Narrow explicit whitelist ONLY for menus requiring specific named varieties (must include restrictionReason). */
  restrictOptions?: readonly string[];
  /** Short explanation for why excludeOptions or restrictOptions narrows this slot. */
  restrictionReason?: string;
  /** Shown instead of `quantity unit` when set, e.g. 2 eggs (ฟอง) for 120 g-eq. */
  displayQuantity?: number;
  displayUnit?: 'egg';
}

export interface RecipeSlot extends RawRecipeSlot {
  /** Resolved list of allowed ingredient option IDs (sorted 1★ → 3★), computed from data/ingredients/*.json. */
  allowedOptions: readonly string[];
}

/** Resolve the allowed option IDs for one recipe slot from the global ingredient catalog (AUM2-CHG-192). */
export function resolveRecipeSlotOptions(slot: RawRecipeSlot): readonly string[] {
  const pool = ingredientOptionsOf(slot.parentIngredientId, slot.optionGroups);
  if (slot.restrictOptions && slot.restrictOptions.length > 0) {
    const allowed = new Set(slot.restrictOptions);
    const matched = pool.filter((o) => allowed.has(o.optionId)).map((o) => o.optionId);
    for (const id of slot.restrictOptions) {
      if (!matched.includes(id)) {
        throw new Error(`Invalid restrictOptions entry "${id}" for parent "${slot.parentIngredientId}"`);
      }
    }
    return matched;
  }
  if (slot.excludeOptions && slot.excludeOptions.length > 0) {
    const excluded = new Set(slot.excludeOptions);
    return pool.filter((o) => !excluded.has(o.optionId)).map((o) => o.optionId);
  }
  return pool.map((o) => o.optionId);
}

/** Business type ID: one file in data/businesses/ (AUM2-CHG-156). */
export type BusinessTypeId = string;

/**
 * Equipment family that makes a product: grills for pork, stoves for boxed meals (file 06 §2, §19.1); the espresso
 * machine and the mortar of the coffee and Isan shops (AUM2-CHG-156).
 */
export type ProductionFamily = 'grill' | 'stove' | 'blender' | 'shaver' | 'juicer' | 'espresso_machine' | 'mortar';

/** How a menu product becomes available: free base game, company R&D research, or paid DLC pack (AUM2-CHG-194). */
export type ProductUnlockSource = 'base' | 'research' | 'dlc';

export interface Product {
  productId: string;
  displayNameTh: string;
  sellUnit: string;
  equipmentFamily: ProductionFamily;
  businessTypeId: BusinessTypeId;
  recipeSlots: readonly RecipeSlot[];
  requiresBox: boolean;
  requiresBag: boolean;
  requiresCup: boolean;
  /** Price to unlock the menu (AUM2-CHG-149, design v4 5.5); missing means open from the start. */
  unlockPriceThb?: number;
  /** Optional unlock channel ('base' | 'research' | 'dlc'); missing defaults to 'dlc' when dlcId is set, else 'base'. */
  unlockSource?: ProductUnlockSource;
  /** Optional DLC pack ID gating this menu (may also be inherited from ProductFile.dlcId or BusinessDefinition.dlcId, AUM2-CHG-194). */
  dlcId?: string;
  /**
   * Machines the menu also needs installed and working, with no capacity of their own (AUM2-CHG-156: the toaster of
   * the coconut ice cream toast bingsu). Without one the menu cannot be made.
   */
  requiresEquipmentFamilies?: readonly string[];
}

interface RawProduct extends Omit<Product, 'businessTypeId' | 'recipeSlots'> {
  recipeSlots: readonly RawRecipeSlot[];
}

interface ProductFile {
  businessTypeId: string;
  /** Optional sort order when a business splits expansion/DLC menus into data/products/<biz>.<pack>.json (base file defaults to 0). */
  packOrder?: number;
  /** Optional file-level DLC pack ID inherited by every product in this file unless overridden per product (AUM2-CHG-194). */
  dlcId?: string;
  products: RawProduct[];
}
const PRODUCT_FILES = import.meta.glob<{ default: ProductFile }>('../../data/products/*.json', { eager: true });

function isBaseProductFile(path: string, businessTypeId: string): boolean {
  return path.endsWith(`/${businessTypeId}.json`);
}

function resolveProduct(raw: RawProduct, businessTypeId: string, fileDlcId?: string): Product {
  const dlcId = raw.dlcId ?? fileDlcId;
  return {
    ...raw,
    businessTypeId,
    ...(dlcId ? { dlcId } : {}),
    recipeSlots: raw.recipeSlots.map((slot) => ({
      ...slot,
      allowedOptions: resolveRecipeSlotOptions(slot),
    })),
  };
}

/** Every product row in business order, then base file before pack files, then file order (the menu order on every screen). */
export const PRODUCT_LIST: readonly Product[] = Object.entries(PRODUCT_FILES)
  .map(([path, mod]) => ({ path, file: mod.default }))
  .sort(
    (a, b) =>
      businessOf(a.file.businessTypeId).order - businessOf(b.file.businessTypeId).order ||
      (isBaseProductFile(a.path, a.file.businessTypeId) ? 0 : 1) - (isBaseProductFile(b.path, b.file.businessTypeId) ? 0 : 1) ||
      (a.file.packOrder ?? 0) - (b.file.packOrder ?? 0) ||
      a.path.localeCompare(b.path),
  )
  .flatMap(({ file }) => file.products.map((p) => resolveProduct(p, file.businessTypeId, file.dlcId)));

/**
 * Products of every playable business — CHG-062 Product Register + file 08 §28 compatibility, values in
 * data/products/<businessTypeId>.json (and optional <businessTypeId>.<pack>.json). SetPrice is player-entered; no pre-filled starting price.
 */
export const PRODUCTS: Readonly<Record<string, Product>> = Object.fromEntries(PRODUCT_LIST.map((product) => [product.productId, product]));

/** The three pork menus (kept for older code and tests). */
export const PORK_PRODUCTS: Readonly<Record<string, Product>> = Object.fromEntries(
  Object.entries(PRODUCTS).filter(([, p]) => p.businessTypeId === DEFAULT_BUSINESS_TYPE_ID),
);

/** Product IDs of one business in data/products.json order (the menu order on every screen). */
export function productIdsOf(businessTypeId: string): string[] {
  return Object.values(PRODUCTS)
    .filter((p) => p.businessTypeId === businessTypeId)
    .map((p) => p.productId);
}

export function getProduct(productId: string): Product {
  const product = PRODUCTS[productId];
  if (!product) {
    throw new Error(`Unknown product: ${productId}`);
  }
  return product;
}

/** Older name of getProduct (every product, not only pork). */
export const getPorkProduct = getProduct;

/** Every equipment family a business's menus use (smoothie shop: blender, ice shaver, cold-press juicer; Isan: mortar, grill, stove). */
export function productionFamiliesOf(businessTypeId: string | undefined): ProductionFamily[] {
  return [...businessOf(businessTypeId).productionFamilies];
}

/** The business's first (main) production family. */
export function productionFamilyOf(businessTypeId: string | undefined): ProductionFamily {
  return businessOf(businessTypeId).productionFamilies[0];
}
