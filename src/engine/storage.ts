// Branch Warehouse and Central Inventory Bag transfers (AUM2-CHG-089).
// File 02 "Central Inventory Bag and Branch Warehouse" and "Fresh Ingredient Storage Lifecycle":
// Fresh goes into a compatible fridge, Dry Ingredients and Packaging into a compatible dry cabinet; capacity is kg-eq only.
import {
  BASE_PREPARATION_WASTE_RATE,
  getEquipment,
  getIngredientOption,
  getProduct,
  PACKAGING_PIECES_PER_KG_EQ,
  recipePackagingIds,
  TRAIT_POWER_PER_POINT,
  type EquipmentFamily,
  BALANCE_CAPS,
} from '../config';
import { equipmentEffects } from './upgrade';
import type { GameState, IngredientLot, PackagingLot } from '../state';
import { operationsPrepWasteReductionPct } from './hqDept';
import { gmpPrepWasteFactor } from './certifications';
import { centralBagStackKeys, centralBagUsedSlots } from './installation';
import { actorReducedRate } from './math';
import { effectiveTraits } from './staff';
import { cloneState, takeId, type Step } from './step';

export type StorageClass = 'fresh' | 'dry';
/** One stack: `ing:<optionId>` or `pkg:<resourceId>` (the same keys as Central Inventory Bag slots). */
export type StackKey = string;

const EPS = 1e-6;
/** kg-eq is counted in thousandths: 1 g = 1 ml = 1; one packaging piece = 1000 / 100 = 10. */
const MILLI_PER_PIECE = 1000 / PACKAGING_PIECES_PER_KG_EQ;

/** Stock the shop can use while selling: ingredients in a fridge or dry cabinet, packaging outside the bag. */
export function isWarehouseLot(lot: IngredientLot): boolean {
  return lot.location === 'fridge' || lot.location === 'dry';
}

export function isWarehousePackaging(lot: PackagingLot): boolean {
  return lot.location !== 'central_bag';
}

function workingStorage(state: GameState, family: EquipmentFamily) {
  return state.branch.installedEquipment.filter(
    (e) => e.installed && e.bookValueThb > 0 && getEquipment(e.equipmentId).family === family,
  );
}

const familyOf = (cls: StorageClass): EquipmentFamily => (cls === 'fresh' ? 'fridge' : 'dry_cabinet');

/** Installed storage of a class (0 when none is installed). */
export function storageCapacityKgEq(state: GameState, cls: StorageClass): number {
  return workingStorage(state, familyOf(cls)).reduce((sum, e) => sum + (getEquipment(e.equipmentId).capacityKgEq ?? 0), 0);
}

/** Target Storage Duration of the installed fridge; null without one. */
export function fridgeStorageDays(state: GameState): number | null {
  const fridge = workingStorage(state, 'fridge')[0];
  const base = fridge ? (getEquipment(fridge.equipmentId).freshStorageDurationDays ?? null) : null;
  // OPS keeps fresh food longer: +1 day per point. It belongs to the player, so it holds in every shop (Aum 2026-12-02).
  return base == null ? null : base + opsPointsOf(state);
}

/** The player's OPS points (the character's own skill, not the employees'). */
export function opsPointsOf(state: GameState): number {
  return Math.max(0, state.traits.OPS ?? 0);
}

/**
 * One night at Closing for a fresh lot: a lot outside the fridge, or with its last day used up, spoils.
 * OPS saves 5% of the spoiling quantity per point; the saved part stays in stock (in the fridge with 1 day left).
 */
export function ageFreshLot(lot: IngredientLot, opsPoints: number): { keep: IngredientLot | null; wasteThb: number } {
  const spoils = lot.location !== 'fridge' || lot.daysLeft == null || lot.daysLeft - 1 <= 0;
  if (!spoils) {
    lot.daysLeft = (lot.daysLeft as number) - 1;
    return { keep: lot, wasteThb: 0 };
  }
  const saved = Math.min(BALANCE_CAPS.opsExpiredRecoveryMaxPct / 100, Math.max(0, opsPoints) * TRAIT_POWER_PER_POINT);
  const lostQuantity = lot.quantity * (1 - saved);
  const wasteThb = lostQuantity * lot.unitCostThb;
  if (saved <= 0) return { keep: null, wasteThb };
  lot.quantity -= lostQuantity;
  if (lot.location === 'fridge') lot.daysLeft = 1;
  return { keep: lot, wasteThb };
}

function usedMilli(state: GameState, cls: StorageClass): number {
  let used = 0;
  for (const l of state.branch.ingredientLots) {
    if (l.quantity <= 0) continue;
    if (cls === 'fresh' ? l.location === 'fridge' : l.location === 'dry') used += l.quantity;
  }
  if (cls === 'dry') {
    for (const l of state.branch.packagingLots) if (isWarehousePackaging(l) && l.pieces > 0) used += l.pieces * MILLI_PER_PIECE;
  }
  return used;
}

export function storageUsedKgEq(state: GameState, cls: StorageClass): number {
  return usedMilli(state, cls) / 1000;
}

export function storageFreeKgEq(state: GameState, cls: StorageClass): number {
  return Math.max(0, storageCapacityKgEq(state, cls) - storageUsedKgEq(state, cls));
}

/** One stack as the stock screen shows it. */
export interface StockRow {
  key: StackKey;
  kind: 'ingredient' | 'packaging';
  id: string;
  storageClass: StorageClass;
  /** g or ml for ingredients, pieces for packaging. */
  quantity: number;
  unit: 'g' | 'ml' | 'piece';
  kgEq: number;
  /** Warehouse Fresh: the fewest days left among its lots; otherwise null. */
  daysLeft: number | null;
}

function rows(state: GameState, inWarehouse: boolean): StockRow[] {
  const out = new Map<StackKey, StockRow>();
  for (const l of state.branch.ingredientLots) {
    if (l.quantity <= EPS) continue;
    if (inWarehouse ? !isWarehouseLot(l) : l.location !== 'central_bag') continue;
    const key = `ing:${l.optionId}`;
    const row = out.get(key) ?? {
      key,
      kind: 'ingredient' as const,
      id: l.optionId,
      storageClass: l.storageClass,
      quantity: 0,
      unit: l.unit,
      kgEq: 0,
      daysLeft: null,
    };
    row.quantity += l.quantity;
    row.kgEq += l.quantity / 1000;
    if (inWarehouse && l.location === 'fridge' && l.daysLeft != null) {
      row.daysLeft = row.daysLeft == null ? l.daysLeft : Math.min(row.daysLeft, l.daysLeft);
    }
    out.set(key, row);
  }
  for (const l of state.branch.packagingLots) {
    if (l.pieces <= 0) continue;
    if (inWarehouse !== isWarehousePackaging(l)) continue;
    const key = `pkg:${l.resourceId}`;
    const row = out.get(key) ?? {
      key,
      kind: 'packaging' as const,
      id: l.resourceId,
      storageClass: 'dry' as const,
      quantity: 0,
      unit: 'piece' as const,
      kgEq: 0,
      daysLeft: null,
    };
    row.quantity += l.pieces;
    row.kgEq += l.pieces / PACKAGING_PIECES_PER_KG_EQ;
    out.set(key, row);
  }
  return [...out.values()];
}

/** Stacks in the Central Inventory Bag, ingredients first, in purchase order. */
export function bagStacks(state: GameState): StockRow[] {
  return rows(state, false);
}

/** Stacks in the Branch Warehouse (fridge and dry cabinet). */
export function warehouseStacks(state: GameState): StockRow[] {
  return rows(state, true);
}

/** Fresh items that become Waste at tonight's 24:00 Closing: in the bag, or in the fridge with 1 day left. */
export function freshSpoilingTonight(state: GameState): number {
  const ids = new Set<string>();
  for (const l of state.branch.ingredientLots) {
    if (l.quantity <= EPS || l.storageClass !== 'fresh') continue;
    if (l.location !== 'fridge' || l.daysLeft == null || l.daysLeft <= 1) ids.add(l.optionId);
  }
  return ids.size;
}

export type TransferRefusal = 'empty' | 'no_storage' | 'storage_full' | 'bag_full';

export class TransferError extends Error {
  constructor(public readonly code: TransferRefusal) {
    super(`Stock transfer refused: ${code}`);
  }
}

function classOfKey(key: StackKey): StorageClass {
  return key.startsWith('pkg:') ? 'dry' : getIngredientOption(key.slice(4)).storageClass;
}

/** Check a bag → warehouse move without changing state; null means at least part of the stack fits. */
export function checkMoveToWarehouse(state: GameState, key: StackKey): TransferRefusal | null {
  if (!bagStacks(state).some((r) => r.key === key)) return 'empty';
  const cls = classOfKey(key);
  if (storageCapacityKgEq(state, cls) <= 0) return 'no_storage';
  const freeMilli = storageCapacityKgEq(state, cls) * 1000 - usedMilli(state, cls);
  const smallest = key.startsWith('pkg:') ? MILLI_PER_PIECE : 1;
  if (freeMilli + EPS < smallest) return 'storage_full';
  return null;
}

/** Move one stack in FIFO order; a full fridge or cabinet takes what fits and the rest stays in the bag. */
function moveStackIn(state: GameState, key: StackKey): number {
  const cls = classOfKey(key);
  let free = storageCapacityKgEq(state, cls) * 1000 - usedMilli(state, cls);
  let moved = 0;
  if (key.startsWith('pkg:')) {
    const id = key.slice(4);
    for (const lot of [...state.branch.packagingLots]) {
      if (lot.resourceId !== id || lot.location !== 'central_bag' || lot.pieces <= 0) continue;
      const pieces = Math.min(lot.pieces, Math.floor((free + EPS) / MILLI_PER_PIECE));
      if (pieces <= 0) break;
      if (pieces === lot.pieces) lot.location = 'branch';
      else {
        lot.pieces -= pieces;
        state.branch.packagingLots.push({ ...lot, lotId: takeId(state, 'pkg'), pieces, location: 'branch' });
      }
      free -= pieces * MILLI_PER_PIECE;
      moved += pieces;
    }
    return moved;
  }
  const id = key.slice(4);
  const days = fridgeStorageDays(state);
  const place = (lot: IngredientLot) => {
    if (cls === 'fresh') {
      lot.location = 'fridge';
      // File 02 lifecycle: first time in = Target Storage Duration; again = min(current, target).
      lot.daysLeft = lot.daysLeft == null ? days : Math.min(lot.daysLeft, days ?? lot.daysLeft);
    } else {
      lot.location = 'dry';
      lot.daysLeft = null;
    }
  };
  for (const lot of [...state.branch.ingredientLots]) {
    if (lot.optionId !== id || lot.location !== 'central_bag' || lot.quantity <= EPS) continue;
    if (lot.quantity <= free + EPS) {
      free -= lot.quantity;
      moved += lot.quantity;
      place(lot);
      continue;
    }
    const part = Math.floor(free + EPS);
    if (part <= 0) break;
    lot.quantity -= part;
    const split: IngredientLot = { ...lot, lotId: takeId(state, 'ing'), quantity: part };
    place(split);
    state.branch.ingredientLots.push(split);
    free -= part;
    moved += part;
    break;
  }
  return moved;
}

/**
 * After a fridge or dry cabinet is replaced (AUM2-CHG-092, Aum 2026-11-29): Fresh left in the fridge keeps
 * min(days left, the new fridge's Target Storage Duration), and whatever no longer fits goes to the bag,
 * newest lots first, splitting the last lot to whole grams / pieces. Mutates `state`; returns the stacks moved.
 */
export function fitStorageToCapacity(state: GameState): StackKey[] {
  const moved = new Set<StackKey>();
  const days = fridgeStorageDays(state);
  for (const lot of state.branch.ingredientLots) {
    if (lot.location === 'fridge' && lot.daysLeft != null && days != null) lot.daysLeft = Math.min(lot.daysLeft, days);
  }
  for (const cls of ['fresh', 'dry'] as const) {
    let over = usedMilli(state, cls) - storageCapacityKgEq(state, cls) * 1000;
    if (over <= EPS) continue;
    const where = cls === 'fresh' ? 'fridge' : 'dry';
    const ingredients = state.branch.ingredientLots.filter((l) => l.location === where && l.quantity > EPS);
    for (let i = ingredients.length - 1; i >= 0 && over > EPS; i--) {
      const lot = ingredients[i];
      const key = `ing:${lot.optionId}`;
      if (lot.quantity <= over + EPS) {
        over -= lot.quantity;
        lot.location = 'central_bag';
      } else {
        const part = Math.ceil(over - EPS);
        lot.quantity -= part;
        state.branch.ingredientLots.push({ ...lot, lotId: takeId(state, 'ing'), quantity: part, location: 'central_bag' });
        over -= part;
      }
      moved.add(key);
    }
    if (cls !== 'dry') continue;
    const packaging = state.branch.packagingLots.filter((l) => isWarehousePackaging(l) && l.pieces > 0);
    for (let i = packaging.length - 1; i >= 0 && over > EPS; i--) {
      const lot = packaging[i];
      const pieces = Math.min(lot.pieces, Math.ceil((over - EPS) / MILLI_PER_PIECE));
      if (pieces === lot.pieces) lot.location = 'central_bag';
      else {
        lot.pieces -= pieces;
        state.branch.packagingLots.push({ ...lot, lotId: takeId(state, 'pkg'), pieces, location: 'central_bag' });
      }
      over -= pieces * MILLI_PER_PIECE;
      moved.add(`pkg:${lot.resourceId}`);
    }
  }
  return [...moved];
}

/** One stack that could not go anywhere and was thrown away, with its book value. */
export interface DiscardedStack {
  key: StackKey;
  valueThb: number;
}

/**
 * After a fridge or dry cabinet leaves the branch being looked at (sold or seized, bugfix A2 2026-12-08): stock that no
 * longer fits goes to the bag by fitStorageToCapacity. With `discardOverflow` (a seizure, Aum 2026-12-09) a kind the
 * bag has no slot for is thrown away instead, and its value is returned so the owner branch books it once as waste.
 * Mutates `state`.
 */
export function fitStorageAfterRemoval(state: GameState, discardOverflow: boolean): { movedStacks: StackKey[]; discarded: DiscardedStack[] } {
  const heldBefore = centralBagStackKeys(state);
  let free = state.centralBag.slotCapacity - state.centralBag.equipment.length - (state.centralBag.counters?.length ?? 0) - heldBefore.size;
  const movedStacks = fitStorageToCapacity(state);
  const discarded: DiscardedStack[] = [];
  if (!discardOverflow) return { movedStacks, discarded };
  for (const key of movedStacks) {
    if (heldBefore.has(key)) continue;
    if (free > 0) {
      free -= 1;
      continue;
    }
    const id = key.slice(4);
    let value = 0;
    if (key.startsWith('pkg:')) {
      for (const l of state.branch.packagingLots) if (l.resourceId === id && l.location === 'central_bag') value += l.pieces * l.unitCostThb;
      state.branch.packagingLots = state.branch.packagingLots.filter((l) => !(l.resourceId === id && l.location === 'central_bag'));
    } else {
      for (const l of state.branch.ingredientLots) if (l.optionId === id && l.location === 'central_bag') value += l.quantity * l.unitCostThb;
      state.branch.ingredientLots = state.branch.ingredientLots.filter((l) => !(l.optionId === id && l.location === 'central_bag'));
    }
    discarded.push({ key, valueThb: Math.round(value * 100) / 100 });
  }
  return { movedStacks: movedStacks.filter((k) => !discarded.some((d) => d.key === k)), discarded };
}

/** ย้ายเข้าคลัง: move one bag stack into the warehouse (as much as fits). */
export function moveToWarehouse(input: GameState, key: StackKey): Step<{ moved: number; left: number }> {
  const refusal = checkMoveToWarehouse(input, key);
  if (refusal) throw new TransferError(refusal);
  const state = cloneState(input);
  const moved = moveStackIn(state, key);
  const left = bagStacks(state).find((r) => r.key === key)?.quantity ?? 0;
  return { state, result: { moved, left } };
}

/** ย้ายทั้งหมดเข้าคลัง: every bag stack that has room; what does not fit stays in the bag. */
export function moveAllToWarehouse(input: GameState): Step<{ movedStacks: number; leftStacks: number }> {
  const state = cloneState(input);
  let movedStacks = 0;
  for (const row of bagStacks(input)) {
    if (checkMoveToWarehouse(state, row.key)) continue;
    if (moveStackIn(state, row.key) > 0) movedStacks += 1;
  }
  return { state, result: { movedStacks, leftStacks: bagStacks(state).length } };
}

/** Check a warehouse → bag move; the stack needs a free bag slot unless the bag already holds that stack. */
export function checkMoveToBag(state: GameState, key: StackKey): TransferRefusal | null {
  if (!warehouseStacks(state).some((r) => r.key === key)) return 'empty';
  if (!centralBagStackKeys(state).has(key) && centralBagUsedSlots(state) >= state.centralBag.slotCapacity) return 'bag_full';
  return null;
}

/** ย้ายออก: the whole warehouse stack goes back to the bag; Fresh keeps its days left (file 02 lifecycle). */
export function moveToBag(input: GameState, key: StackKey): Step<null> {
  const refusal = checkMoveToBag(input, key);
  if (refusal) throw new TransferError(refusal);
  const state = cloneState(input);
  const id = key.slice(4);
  if (key.startsWith('pkg:')) {
    for (const l of state.branch.packagingLots) if (l.resourceId === id && isWarehousePackaging(l)) l.location = 'central_bag';
  } else {
    for (const l of state.branch.ingredientLots) if (l.optionId === id && isWarehouseLot(l)) l.location = 'central_bag';
  }
  return { state, result: null };
}

/** Preparation waste rate while selling (file 06; FOOD lowers it, then operations lowers what remains in covered branches). */
export function preparationWasteRate(state: GameState): number {
  // A scale lowers the base rate by its percentage points (AUM2-CHG-094); FOOD then reduces what is left.
  const base = Math.max(0, Math.round(BASE_PREPARATION_WASTE_RATE * 100) - equipmentEffects(state).prep_waste_pct) / 100;
  const afterFood = actorReducedRate(base, effectiveTraits(state).FOOD, TRAIT_POWER_PER_POINT);
  const opsPct = operationsPrepWasteReductionPct(state);
  const afterOps = opsPct > 0 ? afterFood * (1 - opsPct / 100) : afterFood;
  // GMP certificate: 30% less preparation waste in every branch (AUM2-CHG-216).
  // Never below the floor after every reduction (AUM2-CHG-223); a base already under it stays as it is.
  return Math.max(Math.min(base, BALANCE_CAPS.preparationWasteFloorPct / 100), afterOps * gmpPrepWasteFactor(state));
}

/** What runs out first for a menu: an ingredient option or a packaging resource. */
export interface MenuStock {
  productId: string;
  sets: number;
  limit: { kind: 'ingredient' | 'packaging'; id: string } | null;
}

/** พอขายได้วันนี้: whole sets each saved menu can make from warehouse stock alone (menus counted separately). */
export function menuStockFromWarehouse(state: GameState): MenuStock[] {
  const wasteRate = preparationWasteRate(state);
  const stock = warehouseStacks(state);
  const have = (key: string) => stock.find((r) => r.key === key)?.quantity ?? 0;
  const out: MenuStock[] = [];
  for (const [productId, recipe] of Object.entries(state.branch.recipes)) {
    const product = getProduct(productId);
    let sets = Infinity;
    let limit: MenuStock['limit'] = null;
    const consider = (kind: 'ingredient' | 'packaging', id: string, n: number) => {
      if (n < sets) {
        sets = n;
        limit = { kind, id };
      }
    };
    for (const slot of product.recipeSlots) {
      const id = recipe.selectedOptions[slot.parentIngredientId];
      consider('ingredient', id, Math.floor(have(`ing:${id}`) / (slot.quantity * (1 + wasteRate)) + 1e-9));
    }
    for (const id of recipePackagingIds(recipe)) consider('packaging', id, have(`pkg:${id}`));
    out.push({ productId, sets: Number.isFinite(sets) ? sets : 0, limit });
  }
  return out;
}
