import {
  getIngredientOption, getProduct, isToppingProduct, orderAddOnOf, PACKAGING_PIECES_PER_KG_EQ,
  PACKAGING_PIECES_PER_PACK, productIdsOf, recipePackagingIds, sellsDineIn, stockPerPurchaseUnit,
  TOPPING_GRAMS_PER_CUP, TOPPINGS,
} from '../config';
import type { GameState, PhoneAddOnPlan, PhoneOrderMorning, PhonePlan } from '../state';
import { branchIdsInOrder, dayStarted, findBranch, focusBranch } from './branches';
import { addOnOptionOf } from './day';
import { isIngredientUnavailable } from './events';
import { marketPriceThb } from './market';
import { isMenuUnlocked } from './menuUnlock';
import { cloneState, postLedger, takeId } from './step';
import { fridgeStorageDays, preparationWasteRate, storageFreeKgEq, warehouseStacks } from './storage';
import { activeToppingIds, toppingNeedsEquipment } from './topping';

export const PHONE_ORDER_FEE_THB = 500;
const EPS = 1e-8;
export type { PhoneAddOnPlan, PhonePlan } from '../state';

export interface PhoneOrderAddOnDef {
  id: string;
  kind: 'order_add_on' | 'topping';
  optionId: string;
  nameTh: string;
  unitTh: string;
  gramsPerUnit: number;
}

type Portion = { productId: string; labelTh?: string; sets: number; perSet: number; quantity: number; preparation: boolean };
type Material = { id: string; kind: 'ingredient' | 'packaging'; portions: Portion[] };
export type PhoneOrderItem = Material & {
  base: number; waste: number; need: number; held: number; short: number;
  wanted: number; quantity: number; unitCostThb: number; costThb: number;
  issue: 'unavailable' | 'storage' | null;
};

export function phoneOrderMenus(state: GameState): string[] {
  return Object.keys(state.branch.recipes).filter(id => isMenuUnlocked(state, state.branch, id));
}

/** Optional add-ons (e.g. sticky rice) and enabled, usable toppings that the player can order by phone (AUM2-CHG-213). */
export function phoneOrderAddOns(state: GameState): PhoneOrderAddOnDef[] {
  const out: PhoneOrderAddOnDef[] = [];
  const addOn = orderAddOnOf(state.branch.businessTypeId);
  const addOnOption = addOn ? addOnOptionOf(state.branch) : null;
  if (addOn && addOnOption) {
    out.push({
      id: addOn.addOnId,
      kind: 'order_add_on',
      optionId: addOnOption.optionId,
      nameTh: addOnOption.displayNameTh,
      unitTh: addOn.unitTh,
      gramsPerUnit: addOn.gramsPerUnit,
    });
  }
  if (productIdsOf(state.branch.businessTypeId ?? 'pork_skewer').some(isToppingProduct)) {
    const active = new Set(activeToppingIds(state.branch));
    for (const topping of TOPPINGS) {
      if (!active.has(topping.toppingId) || toppingNeedsEquipment(state.branch, topping)) continue;
      const option = getIngredientOption(topping.optionId);
      out.push({
        id: topping.toppingId,
        kind: 'topping',
        optionId: topping.optionId,
        nameTh: option.displayNameTh,
        unitTh: 'ที่',
        gramsPerUnit: TOPPING_GRAMS_PER_CUP,
      });
    }
  }
  return out;
}

function sanitizeAddOns(state: GameState, addOns: PhoneAddOnPlan | undefined): PhoneAddOnPlan {
  const clean: PhoneAddOnPlan = {};
  if (!addOns) return clean;
  for (const def of phoneOrderAddOns(state)) {
    const qty = addOns[def.id];
    if (Number.isSafeInteger(qty) && qty > 0) clean[def.id] = qty;
  }
  return clean;
}

export function lastPhoneOrder(state: GameState) {
  for (let i = state.ledger.length - 1; i >= 0; i--) {
    const entry = state.ledger[i];
    if (entry.type === 'phone_order' && entry.branchId === state.branch.branchId) return entry;
  }
  // An order before the kept ledger window (bugfix C1).
  return state.ledgerArchive?.lastPhoneOrders[state.branch.branchId];
}

export function canPhoneOrder(state: GameState): boolean {
  return !state.company && !dayStarted(state) && lastPhoneOrder(state)?.day !== state.day;
}

export function quotePhoneOrder(
  state: GameState,
  plan: PhonePlan,
  excluded: readonly string[] = [],
  addOns: PhoneAddOnPlan = {},
) {
  const materials = new Map<string, Material>();
  function add(
    kind: Material['kind'],
    id: string,
    productId: string,
    sets: number,
    perSet: number,
    preparation: boolean,
    labelTh?: string,
  ) {
    if (!id || sets <= 0) return;
    const key = (kind === 'ingredient' ? 'ing:' : 'pkg:') + id;
    const material = materials.get(key) ?? { id, kind, portions: [] };
    material.portions.push({ productId, ...(labelTh ? { labelTh } : {}), sets, perSet, quantity: sets * perSet, preparation });
    materials.set(key, material);
  }

  const dineIn = sellsDineIn(state.branch);
  for (const id of phoneOrderMenus(state)) {
    const target = plan[id];
    if (!target || !Number.isSafeInteger(target.sets) || target.sets <= 0) continue;
    const recipe = state.branch.recipes[id];
    for (const slot of getProduct(id).recipeSlots) {
      add('ingredient', recipe.selectedOptions[slot.parentIngredientId], id, target.sets, slot.quantity, true);
    }
    const rawTakeaway = Number.isSafeInteger(target.takeaway) ? target.takeaway : target.sets;
    const packed = dineIn ? Math.min(target.sets, Math.max(0, rawTakeaway)) : target.sets;
    for (const resource of recipePackagingIds(recipe)) add('packaging', resource, id, packed, 1, false);
  }
  // Player-selected add-ons (sticky rice) and active toppings (smoothie/bingsu) (AUM2-CHG-213).
  for (const def of phoneOrderAddOns(state)) {
    const qty = addOns[def.id];
    if (!Number.isSafeInteger(qty) || qty <= 0) continue;
    add('ingredient', def.optionId, def.id, qty, def.gramsPerUnit, false, def.nameTh);
  }

  const stock = new Map(warehouseStacks(state).map(row => [row.key, row.quantity]));
  const wasteRate = preparationWasteRate(state);
  const free = { fresh: storageFreeKgEq(state, 'fresh') * 1000, dry: storageFreeKgEq(state, 'dry') * 1000 };
  const items: PhoneOrderItem[] = [];
  for (const [key, material] of materials) {
    const option = material.kind === 'ingredient' ? getIngredientOption(material.id) : null;
    const storageClass = option?.storageClass ?? 'dry';
    const perUnit = option ? stockPerPurchaseUnit(option) : PACKAGING_PIECES_PER_PACK;
    const milli = option ? perUnit : perUnit * 1000 / PACKAGING_PIECES_PER_KG_EQ;
    const base = material.portions.reduce((sum, portion) => sum + portion.quantity, 0);
    const waste = material.portions.reduce((sum, portion) => sum + (portion.preparation ? portion.quantity * wasteRate : 0), 0);
    const need = base + waste;
    const held = stock.get(key) ?? 0;
    const short = Math.max(0, need - held);
    const wanted = Math.max(0, Math.ceil(short / perUnit - EPS));
    const unavailable = !!option && isIngredientUnavailable(state, material.id);
    const fit = Math.max(0, Math.floor((free[storageClass] + EPS) / milli));
    const issue = wanted === 0 ? null : unavailable ? 'unavailable' : fit < wanted ? 'storage' : null;
    const quantity = excluded.includes(key) || unavailable ? 0 : Math.min(wanted, fit);
    free[storageClass] -= quantity * milli;
    const unitCostThb = marketPriceThb(state, material.kind, material.id);
    items.push({ ...material, base, waste, need, held, short, wanted, quantity, unitCostThb, costThb: quantity * unitCostThb, issue });
  }
  const goodsThb = items.reduce((sum, item) => sum + item.costThb, 0);
  const feeThb = items.some(item => item.quantity > 0) ? PHONE_ORDER_FEE_THB : 0;
  return { items, goodsThb, feeThb, totalThb: goodsThb + feeThb, wasteRate };
}

type PhoneQuote = ReturnType<typeof quotePhoneOrder>;

function receivePhoneOrder(
  state: GameState,
  plan: PhonePlan,
  receipt: PhoneQuote,
  scheduled: boolean,
  addOns: PhoneAddOnPlan = {},
): void {
  const fridgeDays = fridgeStorageDays(state);
  for (const item of receipt.items) {
    if (item.quantity === 0) continue;
    if (item.kind === 'packaging') {
      state.branch.packagingLots.push({
        lotId: takeId(state, 'pkg'), resourceId: item.id, pieces: item.quantity * PACKAGING_PIECES_PER_PACK,
        unitCostThb: item.unitCostThb / PACKAGING_PIECES_PER_PACK, location: 'branch',
      });
      continue;
    }
    const option = getIngredientOption(item.id);
    const perUnit = stockPerPurchaseUnit(option);
    state.branch.ingredientLots.push({
      lotId: takeId(state, 'ing'), optionId: item.id, quantity: item.quantity * perUnit, unit: option.recipeUnit,
      unitCostThb: item.unitCostThb / perUnit, storageClass: option.storageClass,
      location: option.storageClass === 'fresh' ? 'fridge' : 'dry',
      daysLeft: option.storageClass === 'fresh' ? fridgeDays : null,
    });
  }
  state.cashThb -= receipt.totalThb;
  const cleanAddOns = sanitizeAddOns(state, addOns);
  postLedger(state, {
    type: 'phone_order', branchId: state.branch.branchId, plan,
    ...(Object.keys(cleanAddOns).length > 0 ? { addOns: cleanAddOns } : {}),
    scheduled, cashOutThb: receipt.totalThb,
    goodsThb: receipt.goodsThb, deliveryFeeThb: receipt.feeThb,
  });
}

export function confirmPhoneOrder(
  input: GameState,
  plan: PhonePlan,
  excluded: readonly string[] = [],
  addOns: PhoneAddOnPlan = {},
) {
  const receipt = quotePhoneOrder(input, plan, excluded, addOns);
  if (!canPhoneOrder(input) || receipt.feeThb === 0 || receipt.totalThb > input.cashThb) return null;
  const state = cloneState(input);
  receivePhoneOrder(state, plan, receipt, false, addOns);
  return { state, receipt };
}

export function savePhoneOrderSchedule(
  input: GameState,
  plan: PhonePlan | null,
  excluded: readonly string[] = [],
  addOns: PhoneAddOnPlan = {},
): GameState | null {
  if (input.company || input.gameOver) return null;
  const targets: PhonePlan = {};
  const cleanAddOns = plan ? sanitizeAddOns(input, addOns) : {};
  if (plan) {
    for (const id of phoneOrderMenus(input)) {
      const target = plan[id];
      if (!target || !Number.isSafeInteger(target.sets) || target.sets <= 0) continue;
      const takeaway = Number.isSafeInteger(target.takeaway) ? target.takeaway : target.sets;
      targets[id] = { sets: target.sets, takeaway: Math.max(0, Math.min(takeaway, target.sets)) };
    }
    if (Object.keys(targets).length === 0 && Object.keys(cleanAddOns).length === 0) return null;
  }
  const state = cloneState(input);
  if (plan) {
    state.branch.scheduledPhoneOrder = {
      plan: targets,
      ...(Object.keys(cleanAddOns).length > 0 ? { addOns: cleanAddOns } : {}),
      excluded: [...new Set(excluded)],
      startsOnDay: input.day + 1,
    };
  } else delete state.branch.scheduledPhoneOrder;
  return state;
}

/** Before opening, fill each subscribed branch from its own stock at this morning's wholesale prices. */
export function runScheduledPhoneOrders(state: GameState): void {
  if (state.company || state.gameOver || dayStarted(state)) return;
  const shownBranch = state.branch.branchId;
  const ids = branchIdsInOrder(state);
  for (const id of ids) {
    const branch = findBranch(state, id);
    const schedule = branch?.scheduledPhoneOrder;
    if (!branch || !schedule || schedule.startsOnDay > state.day || branch.phoneOrderMorning?.day === state.day) continue;
    focusBranch(state, id);
    if (!canPhoneOrder(state)) continue;
    const addOns = schedule.addOns ?? {};
    const quote = quotePhoneOrder(state, schedule.plan, schedule.excluded, addOns);
    const short = quote.items.some(item => {
      const key = (item.kind === 'ingredient' ? 'ing:' : 'pkg:') + item.id;
      return item.wanted > item.quantity && !schedule.excluded.includes(key);
    });
    let status: PhoneOrderMorning['status'];
    let totalThb = 0;
    if (!quote.feeThb) status = short ? 'unavailable' : 'enough';
    else if (quote.totalThb > state.cashThb) status = 'cash';
    else {
      receivePhoneOrder(state, schedule.plan, quote, true, addOns);
      status = short ? 'partial' : 'sent';
      totalThb = quote.totalThb;
    }
    state.branch.phoneOrderMorning = { day: state.day, status, totalThb };
  }
  focusBranch(state, shownBranch);
}
