import { isMenuUnlocked } from './menuUnlock';
import {
  getEquipment,
  getIngredientOption,
  stockPerPurchaseUnit,
  getPackagingOption,
  getProduct,
  PACKAGING_PIECES_PER_PACK,
  orderAddOnOf,
} from '../config';
import type { EquipmentInstance, GameState, LotLocation } from '../state';
import { inflationMultiplier } from './inflation';
import { applyCompanyMenu } from './companyMenu';
import { assertCashNonNegative, cloneState, postLedger, takeId, type Step } from './step';

function firstWorkingFridgeDays(state: GameState): number | null {
  for (const eq of state.branch.installedEquipment) {
    const model = getEquipment(eq.equipmentId);
    if (model.family === 'fridge' && eq.installed && eq.bookValueThb > 0) {
      return model.freshStorageDurationDays ?? null;
    }
  }
  return null;
}

/**
 * Buy an ingredient by purchase unit (kg or L). Fresh goes into a working fridge when one is installed,
 * otherwise it stays unrefrigerated and is wasted at Closing. Dry goes to dry storage.
 */
export function buyIngredient(
  input: GameState,
  optionId: string,
  purchaseQuantity: number,
): Step<{ costThb: number; stockQuantity: number; location: LotLocation; daysLeft: number | null }> {
  if (!(purchaseQuantity > 0)) throw new Error('purchaseQuantity must be > 0');
  const option = getIngredientOption(optionId);
  const inflation = inflationMultiplier(input.day);
  const cost = option.basePriceThb * inflation * purchaseQuantity;
  if (input.cashThb < cost) {
    throw new Error(`Insufficient cash for ${optionId}: need ${cost}, have ${input.cashThb}`);
  }

  const state = cloneState(input);
  state.cashThb -= cost;
  assertCashNonNegative(state);

  let location: LotLocation = 'dry';
  let daysLeft: number | null = null;
  if (option.storageClass === 'fresh') {
    const fridgeDays = firstWorkingFridgeDays(state);
    if (fridgeDays !== null) {
      location = 'fridge';
      daysLeft = fridgeDays;
    } else {
      location = 'unrefrigerated';
    }
  }

  // 1 kg = 1000 g, 1 L = 1000 ml, 1 tray of eggs = 1800 g-eq; stock is kept in recipe units.
  const perUnit = stockPerPurchaseUnit(option);
  const stockQuantity = purchaseQuantity * perUnit;
  state.branch.ingredientLots.push({
    lotId: takeId(state, 'ing'),
    optionId,
    quantity: stockQuantity,
    unit: option.recipeUnit,
    unitCostThb: (option.basePriceThb * inflation) / perUnit,
    storageClass: option.storageClass,
    location,
    daysLeft,
  });
  postLedger(state, { type: 'ingredient_purchase', optionId, purchaseQuantity, cashOutThb: cost });

  return { state, result: { costThb: cost, stockQuantity, location, daysLeft } };
}

export function buyPackaging(input: GameState, resourceId: string, packCount: number): Step<{ costThb: number; pieces: number }> {
  if (!(packCount > 0) || !Number.isInteger(packCount)) throw new Error('packCount must be a positive integer');
  const option = getPackagingOption(resourceId);
  const inflation = inflationMultiplier(input.day);
  const cost = option.packPriceThb * inflation * packCount;
  if (input.cashThb < cost) throw new Error(`Insufficient cash for packaging ${resourceId}`);

  const state = cloneState(input);
  state.cashThb -= cost;
  assertCashNonNegative(state);
  const pieces = packCount * PACKAGING_PIECES_PER_PACK;
  state.branch.packagingLots.push({
    lotId: takeId(state, 'pkg'),
    resourceId,
    pieces,
    unitCostThb: option.costPerPieceThb * inflation,
  });
  postLedger(state, { type: 'packaging_purchase', resourceId, packCount, cashOutThb: cost });

  return { state, result: { costThb: cost, pieces } };
}

export function buyAndInstallEquipment(input: GameState, equipmentId: string): Step<EquipmentInstance> {
  const model = getEquipment(equipmentId);
  if (input.cashThb < model.purchasePriceThb) throw new Error(`Insufficient cash for equipment ${equipmentId}`);

  const state = cloneState(input);
  state.cashThb -= model.purchasePriceThb;
  assertCashNonNegative(state);
  const instance: EquipmentInstance = {
    instanceId: takeId(state, 'eq'),
    equipmentId,
    originalPurchasePriceThb: model.purchasePriceThb,
    bookValueThb: model.purchasePriceThb,
    accumulatedDepreciationThb: 0,
    installed: true,
  };
  state.branch.installedEquipment.push(instance);
  postLedger(state, {
    type: 'equipment_purchase',
    equipmentId,
    cashOutThb: model.purchasePriceThb,
    assetInThb: model.purchasePriceThb,
  });

  return { state, result: instance };
}

/** Bind the selected Ingredient Options and packaging for a product at this branch. Does not set price. */
export function setBranchRecipe(
  input: GameState,
  productId: string,
  selectedOptions: Record<string, string>,
  packaging: { boxResourceId?: string | null; cupResourceId?: string | null; bagResourceId?: string | null },
): Step<null> {
  const product = getProduct(productId);
  if (product.businessTypeId !== (input.branch.businessTypeId ?? 'pork_skewer')) {
    throw new Error(`${productId} is not a menu of ${input.branch.businessTypeId}`);
  }
  if (!isMenuUnlocked(input, input.branch, productId)) throw new Error(`${productId} is locked at this branch`);
  const bound: Record<string, string> = {};
  for (const slot of product.recipeSlots) {
    const optionId = selectedOptions[slot.parentIngredientId];
    if (!optionId) throw new Error(`Missing option for slot ${slot.parentIngredientId}`);
    if (!slot.allowedOptions.includes(optionId)) {
      throw new Error(`Option ${optionId} not allowed for ${productId} / ${slot.parentIngredientId}`);
    }
    bound[slot.parentIngredientId] = optionId;
  }
  if (product.requiresBox && !packaging.boxResourceId) throw new Error('Box packaging required');
  if (product.requiresCup && !packaging.cupResourceId) throw new Error('Cup packaging required');
  if (packaging.cupResourceId && getPackagingOption(packaging.cupResourceId).category !== 'cup') {
    throw new Error(`${packaging.cupResourceId} is not a cup`);
  }
  if (product.requiresBag && !packaging.bagResourceId) throw new Error('Bag packaging required');
  if (packaging.boxResourceId && getPackagingOption(packaging.boxResourceId).category !== 'box') {
    throw new Error(`${packaging.boxResourceId} is not a box`);
  }
  if (packaging.bagResourceId && getPackagingOption(packaging.bagResourceId).category !== 'bag') {
    throw new Error(`${packaging.bagResourceId} is not a bag`);
  }

  const state = cloneState(input);
  const prevOptions = input.company?.menu.recipes[productId]?.selectedOptions ?? input.branch.recipes[productId]?.selectedOptions ?? null;
  state.branch.recipes[productId] = {
    selectedOptions: bound,
    boxResourceId: packaging.boxResourceId ?? null,
    cupResourceId: packaging.cupResourceId ?? null,
    bagResourceId: packaging.bagResourceId ?? null,
  };
  // After registration the recipe is the company's: every branch of this business type uses it (AUM2-CHG-145).
  if (state.company) {
    state.company.menu = { ...state.company.menu, recipes: { ...state.company.menu.recipes, [productId]: state.branch.recipes[productId] } };
    applyCompanyMenu(state);
    // AUM2-CHG-182: migrate stockTargets from replaced ingredient option to the new option across same-business branches
    // when the old option is no longer used by any other recipe at that branch and the new option has no target yet.
    if (prevOptions) {
      const swaps: [string, string][] = [];
      for (const slot of product.recipeSlots) {
        const oldId = prevOptions[slot.parentIngredientId];
        const newId = bound[slot.parentIngredientId];
        if (oldId && newId && oldId !== newId) swaps.push([oldId, newId]);
      }
      if (swaps.length > 0) {
        const branches = [state.branch, ...(state.otherBranches ?? [])];
        for (const b of branches) {
          if (b.businessTypeId !== product.businessTypeId || !b.policy?.stockTargets) continue;
          const used = new Set<string>();
          for (const r of Object.values(b.recipes)) {
            for (const opt of Object.values(r.selectedOptions)) if (opt) used.add(opt);
          }
          const targets = { ...b.policy.stockTargets };
          let changed = false;
          for (const [oldId, newId] of swaps) {
            const oldKey = `ing:${oldId}`;
            const newKey = `ing:${newId}`;
            const oldVal = targets[oldKey];
            if (oldVal != null && oldVal > 0 && !used.has(oldId) && !(targets[newKey] > 0)) {
              targets[newKey] = oldVal;
              delete targets[oldKey];
              changed = true;
            }
          }
          if (changed) b.policy = { ...b.policy, stockTargets: targets };
        }
      }
    }
  }
  return { state, result: null };
}

/**
 * Choose the rice a branch serves with its order add-on (Isan / Northern sticky rice, AUM2-CHG-156): the price per
 * portion follows the rice's stars. With a company the choice is the company's, like the recipes (AUM2-CHG-145).
 */
export function setOrderAddOnOption(input: GameState, optionId: string): Step<null> {
  const addOn = orderAddOnOf(input.branch.businessTypeId);
  if (!addOn) throw new Error(`${input.branch.businessTypeId} has no order add-on`);
  if (!addOn.allowedOptions.includes(optionId)) throw new Error(`Option ${optionId} not allowed for ${addOn.addOnId}`);
  const state = cloneState(input);
  state.branch.orderAddOnOptionId = optionId;
  if (state.company) {
    for (const b of state.otherBranches ?? []) if (b.businessTypeId === state.branch.businessTypeId) b.orderAddOnOptionId = optionId;
    // The company keeps the choice for branches of this type opened later (bugfix B5).
    state.company.menu.addOnOptions = { ...state.company.menu.addOnOptions, [state.branch.businessTypeId]: optionId };
  }
  return { state, result: null };
}

/**
 * A save's recipe may hold an option a menu no longer allows (AUM2-CHG-133: ground pork left ข้าวกะเพราหมูชิ้น).
 * Each such slot takes the menu's first allowed option, so the recipe keeps working. Returns the input when nothing changed.
 */
export function fixRemovedRecipeOptions(input: GameState): GameState {
  let state: GameState | null = null;
  for (const [productId, recipe] of Object.entries(input.branch.recipes)) {
    const product = getProduct(productId);
    for (const slot of product.recipeSlots) {
      const chosen = recipe.selectedOptions[slot.parentIngredientId];
      if (chosen && !slot.allowedOptions.includes(chosen)) {
        state ??= cloneState(input);
        state.branch.recipes[productId].selectedOptions[slot.parentIngredientId] = slot.allowedOptions[0];
      }
    }
  }
  return state ?? input;
}

/** Player-entered SetPrice; no pre-filled price. */
export function setProductPrice(input: GameState, productId: string, setPriceThb: number): Step<null> {
  getProduct(productId);
  if (!isMenuUnlocked(input, input.branch, productId)) throw new Error(`${productId} is locked at this branch`);
  if (!(setPriceThb > 0) || !Number.isFinite(setPriceThb)) throw new Error('SetPrice must be a positive number');
  const state = cloneState(input);
  state.branch.setPrices[productId] = setPriceThb;
  // After registration one sell price for every branch, set at the company (AUM2-CHG-145).
  if (state.company) {
    state.company.menu = { ...state.company.menu, setPrices: { ...state.company.menu.setPrices, [productId]: setPriceThb } };
    applyCompanyMenu(state);
  }
  return { state, result: null };
}
