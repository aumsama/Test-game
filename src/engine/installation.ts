import { branchPointsOf, getEquipment, TRAIT_POWER_PER_POINT } from '../config';
import { resalePriceThb } from './balanceCaps';
import { roundHalfUp } from './math';
import type { EquipmentInstance, GameState, Shop40Counter, Shop40EquipmentPlacement, StoredShopCounter, TablePlacement } from '../state';
import { assertCashNonNegative, cloneState, postLedger, takeId, type Step } from './step';
import { moveStationDuty } from './staff';
import { fitStorageToCapacity } from './storage';
import {
  canPlaceOnShopFloor,
  canPlaceTable,
  canSetShopEquipment,
  counterBookValueThb,
  counterHasEquipment,
  counterLimitOf,
  counterOriginalPriceThb,
  counterPriceThb,
  counterSize,
  placementSurface,
  shopCounters,
} from './tablePlacement';

/** Why a purchase at a point was refused; the UI maps each code to a Thai message. */
export type InstallRefusal = 'incompatible' | 'insufficient_cash' | 'bag_full' | 'table_blocked';

export class InstallError extends Error {
  constructor(public readonly code: InstallRefusal) {
    super(`Equipment install refused: ${code}`);
  }
}

/** Stack keys held in the bag: one per ingredient option and one per packaging resource (file 02). */
export function centralBagStackKeys(state: GameState): Set<string> {
  const keys = new Set<string>();
  for (const l of state.branch.ingredientLots) if (l.location === 'central_bag' && l.quantity > 0) keys.add(`ing:${l.optionId}`);
  for (const l of state.branch.packagingLots) if (l.location === 'central_bag' && l.pieces > 0) keys.add(`pkg:${l.resourceId}`);
  return keys;
}

/** Slots in use: one per stored equipment item, one per stored counter, plus one per ingredient or packaging stack held in the bag. */
export function centralBagUsedSlots(state: GameState): number {
  return state.centralBag.equipment.length + (state.centralBag.counters?.length ?? 0) + centralBagStackKeys(state).size;
}

export function equipmentAtPoint(state: GameState, pointId: string): EquipmentInstance | null {
  return state.branch.installedEquipment.find((e) => e.installed && e.pointId === pointId) ?? null;
}

/** Check a purchase without changing state; null means it would succeed. */
export function checkInstallAtPoint(state: GameState, equipmentId: string, pointId: string): InstallRefusal | null {
  // Table points exist only where the branch sells dine-in, and only as many as its shop size has (AUM2-CHG-156).
  const point = branchPointsOf(state.branch).find((p) => p.pointId === pointId);
  if (!point) throw new Error(`Unknown install point ${pointId}`);
  const model = getEquipment(equipmentId);
  if (!point.families.includes(model.family)) return 'incompatible';
  if (state.cashThb < model.purchasePriceThb) return 'insufficient_cash';
  if (equipmentAtPoint(state, pointId) && centralBagUsedSlots(state) >= state.centralBag.slotCapacity) return 'bag_full';
  // Replacing a fridge / dry cabinet: stock that no longer fits must find bag slots too (AUM2-CHG-092).
  if (equipmentAtPoint(state, pointId) && (model.family === 'fridge' || model.family === 'dry_cabinet')) {
    const trial = cloneState(state);
    replaceAtPoint(trial, equipmentId, pointId);
    if (centralBagUsedSlots(trial) > trial.centralBag.slotCapacity) return 'bag_full';
  }
  return null;
}

/** Swap the item at a point for a new instance (no cash), then fit storage to the new capacity. */
function replaceAtPoint(state: GameState, equipmentId: string, pointId: string, placement?: TablePlacement) {
  const model = getEquipment(equipmentId);
  let movedToBag: EquipmentInstance | null = null;
  const old = equipmentAtPoint(state, pointId);
  if (old) {
    state.branch.installedEquipment = state.branch.installedEquipment.filter((e) => e !== old);
    movedToBag = { ...old, installed: false, pointId: null };
    delete movedToBag.tablePlacement;
    delete movedToBag.shop40Placement;
    state.centralBag.equipment.push(movedToBag);
  }
  const installed: EquipmentInstance = {
    instanceId: takeId(state, 'eq'),
    equipmentId,
    originalPurchasePriceThb: model.purchasePriceThb,
    bookValueThb: model.purchasePriceThb,
    accumulatedDepreciationThb: 0,
    installed: true,
    pointId,
  };
  if (model.family === 'table') {
    const position = placement ?? old?.tablePlacement;
    if (position) installed.tablePlacement = { ...position };
  }
  if (old?.shop40Placement) installed.shop40Placement = { ...old.shop40Placement };
  state.branch.installedEquipment.push(installed);
  // The people who ran the old machine move to the new one when they can (bugfix A6).
  if (old) moveStationDuty(state.branch, old.instanceId, installed);
  const movedStacks = old && (model.family === 'fridge' || model.family === 'dry_cabinet') ? fitStorageToCapacity(state) : [];
  return { installed, movedToBag, movedStacks };
}

/**
 * Buy a model at a compatible point and install it at once (file 02 "Equipment Templates and installation",
 * file 04 Decoration Mode). If the point is occupied, the previous item moves to the Central Inventory Bag
 * in the same step, keeping its identity and accounting values. Refused purchases leave state unchanged.
 */
export function buyAndInstallAtPoint(
  input: GameState,
  equipmentId: string,
  pointId: string,
  placement?: TablePlacement,
  equipmentPlacement?: Shop40EquipmentPlacement,
): Step<{ installed: EquipmentInstance; movedToBag: EquipmentInstance | null; movedStacks: string[] }> {
  const refusal = checkInstallAtPoint(input, equipmentId, pointId);
  if (refusal) throw new InstallError(refusal);
  const model = getEquipment(equipmentId);

  const old = equipmentAtPoint(input, pointId);
  if (placement && (model.family !== 'table' || old || !canPlaceTable(input.branch, placement))) {
    throw new InstallError('table_blocked');
  }
  if (equipmentPlacement) {
    const point = branchPointsOf(input.branch).find(point => point.pointId === pointId);
    if (model.family === 'table' || old || !point || placementSurface(point) !== equipmentPlacement.surface ||
      !canSetShopEquipment(input.branch, equipmentPlacement, undefined, equipmentId)) throw new InstallError('table_blocked');
  }
  const state = cloneState(input);
  if (equipmentPlacement) state.branch.shop40Counters = [...shopCounters(state.branch)];
  const { installed, movedToBag, movedStacks } = replaceAtPoint(state, equipmentId, pointId, placement);
  if (equipmentPlacement) installed.shop40Placement = { ...equipmentPlacement };
  state.cashThb -= model.purchasePriceThb;
  assertCashNonNegative(state);
  postLedger(state, {
    type: 'equipment_purchase',
    equipmentId,
    pointId,
    cashOutThb: model.purchasePriceThb,
    assetInThb: model.purchasePriceThb,
    movedToBagInstanceId: movedToBag?.instanceId ?? null,
    stockMovedToBag: movedStacks,
  });

  return { state, result: { installed, movedToBag, movedStacks } };
}

// ---------- ถอดอุปกรณ์เก็บเข้ากระเป๋ากลาง & หยิบกลับมาวาง (AUM2-CHG-176) ----------

export type StoreEquipmentRefusal = 'not_found' | 'shop_open' | 'bag_full';

export class StoreEquipmentError extends Error {
  constructor(public readonly code: StoreEquipmentRefusal) {
    super(`Store equipment refused: ${code}`);
  }
}

function isStorageFamily(equipmentId: string): boolean {
  const family = getEquipment(equipmentId).family;
  return family === 'fridge' || family === 'dry_cabinet';
}

function detachInstalledToBag(state: GameState, instanceId: string): { stored: EquipmentInstance; movedStacks: string[] } {
  const eq = state.branch.installedEquipment.find((e) => e.installed && e.instanceId === instanceId)!;
  state.branch.installedEquipment = state.branch.installedEquipment.filter((e) => e !== eq);
  moveStationDuty(state.branch, instanceId, null);
  const stored: EquipmentInstance = { ...eq, installed: false, pointId: null };
  delete stored.tablePlacement;
  delete stored.shop40Placement;
  state.centralBag.equipment.push(stored);
  const movedStacks = isStorageFamily(eq.equipmentId) ? fitStorageToCapacity(state) : [];
  return { stored, movedStacks };
}

/** Check whether an installed equipment item can be unmounted and stored in the Central Inventory Bag. */
export function checkStoreEquipment(state: GameState, instanceId: string): StoreEquipmentRefusal | null {
  const eq = state.branch.installedEquipment.find((e) => e.installed && e.instanceId === instanceId);
  if (!eq) return 'not_found';
  if (state.today && !state.today.shopClosed) return 'shop_open';
  const trial = cloneState(state);
  detachInstalledToBag(trial, instanceId);
  if (centralBagUsedSlots(trial) > trial.centralBag.slotCapacity) return 'bag_full';
  return null;
}

/** Unmount an installed equipment item and store it in the Central Inventory Bag (no cash change). */
export function storeInstalledEquipment(
  input: GameState,
  instanceId: string,
): Step<{ stored: EquipmentInstance; movedStacks: string[] }> {
  const refusal = checkStoreEquipment(input, instanceId);
  if (refusal) throw new StoreEquipmentError(refusal);
  const state = cloneState(input);
  const result = detachInstalledToBag(state, instanceId);
  return { state, result };
}

export type InstallFromBagRefusal = 'not_found' | 'incompatible' | 'occupied' | 'table_blocked';

export class InstallFromBagError extends Error {
  constructor(public readonly code: InstallFromBagRefusal) {
    super(`Install from bag refused: ${code}`);
  }
}

/** Check whether a stored equipment item from the Central Inventory Bag can be placed at a free point. */
export function checkInstallFromBag(
  state: GameState,
  instanceId: string,
  pointId: string,
  placement?: TablePlacement,
  equipmentPlacement?: Shop40EquipmentPlacement,
): InstallFromBagRefusal | null {
  const stored = state.centralBag.equipment.find((e) => e.instanceId === instanceId);
  if (!stored) return 'not_found';
  const point = branchPointsOf(state.branch).find((p) => p.pointId === pointId);
  if (!point) return 'incompatible';
  const model = getEquipment(stored.equipmentId);
  if (!point.families.includes(model.family)) return 'incompatible';
  if (equipmentAtPoint(state, pointId)) return 'occupied';
  if (placement && (model.family !== 'table' || !canPlaceTable(state.branch, placement))) return 'table_blocked';
  if (equipmentPlacement) {
    if (
      model.family === 'table' ||
      placementSurface(point) !== equipmentPlacement.surface ||
      !canSetShopEquipment(state.branch, equipmentPlacement, undefined, stored.equipmentId)
    ) {
      return 'table_blocked';
    }
  }
  return null;
}

/** Place an equipment item from the Central Inventory Bag back into the shop for free, keeping its accounting values. */
export function installFromBagAtPoint(
  input: GameState,
  instanceId: string,
  pointId: string,
  placement?: TablePlacement,
  equipmentPlacement?: Shop40EquipmentPlacement,
): Step<{ installed: EquipmentInstance }> {
  const refusal = checkInstallFromBag(input, instanceId, pointId, placement, equipmentPlacement);
  if (refusal) throw new InstallFromBagError(refusal);
  const state = cloneState(input);
  const stored = state.centralBag.equipment.find((e) => e.instanceId === instanceId)!;
  state.centralBag.equipment = state.centralBag.equipment.filter((e) => e.instanceId !== instanceId);
  if (equipmentPlacement) state.branch.shop40Counters = [...shopCounters(state.branch)];
  const installed: EquipmentInstance = {
    ...stored,
    installed: true,
    pointId,
    ...(placement ? { tablePlacement: { ...placement } } : {}),
    ...(equipmentPlacement ? { shop40Placement: { ...equipmentPlacement } } : {}),
  };
  state.branch.installedEquipment.push(installed);
  return { state, result: { installed } };
}

// ---------- เคาน์เตอร์: ซื้อ / เก็บเข้ากระเป๋า / หยิบกลับมาวาง / ขาย (AUM2-CHG-176) ----------

export type CounterRefusal =
  | 'counter_limit'
  | 'blocked'
  | 'insufficient_cash'
  | 'shop_open'
  | 'has_equipment'
  | 'bag_full'
  | 'not_found';

export class CounterError extends Error {
  constructor(public readonly code: CounterRefusal) {
    super(`Counter action refused: ${code}`);
  }
}

/** Sale price of a counter (same rule as equipmentSalePriceThb: Book Value + 5% per NEG point, at most 85% of its price new). */
export function counterSalePriceThb(state: GameState, bookValueThb: number, purchasePriceThb?: number): number {
  return resalePriceThb(state, bookValueThb, purchasePriceThb);
}

export function checkBuyShopCounter(
  state: GameState,
  position: Omit<Shop40Counter, 'id'>,
): CounterRefusal | null {
  if (shopCounters(state.branch).length >= counterLimitOf(state.branch)) return 'counter_limit';
  if (!canPlaceOnShopFloor(state.branch, { ...position, ...counterSize(position.quarterTurn, position.compact) })) return 'blocked';
  const price = counterPriceThb(position.compact);
  if (state.cashThb < price) return 'insufficient_cash';
  return null;
}

/** Buy a new counter and place it on the shop floor, charging cash and posting the purchase to the ledger. */
export function buyShopCounter(
  input: GameState,
  position: Omit<Shop40Counter, 'id'>,
): Step<Shop40Counter> {
  const refusal = checkBuyShopCounter(input, position);
  if (refusal) throw new CounterError(refusal);
  const state = cloneState(input);
  const price = counterPriceThb(position.compact);
  const counter: Shop40Counter = {
    id: takeId(state, 'counter'),
    x: position.x,
    y: position.y,
    ...(position.quarterTurn ? { quarterTurn: true } : {}),
    ...(position.compact ? { compact: true } : {}),
    originalPurchasePriceThb: price,
    bookValueThb: price,
    accumulatedDepreciationThb: 0,
  };
  state.branch.shop40Counters = [...shopCounters(state.branch), counter];
  state.cashThb -= price;
  assertCashNonNegative(state);
  postLedger(state, {
    type: 'equipment_purchase',
    equipmentId: position.compact ? 'counter_compact' : 'counter_wood',
    instanceId: counter.id,
    cashOutThb: price,
    assetInThb: price,
  });
  return { state, result: counter };
}

export function checkStoreShopCounter(state: GameState, counterId: string): CounterRefusal | null {
  const counter = shopCounters(state.branch).find((c) => c.id === counterId);
  if (!counter) return 'not_found';
  if (state.today && !state.today.shopClosed) return 'shop_open';
  if (counterHasEquipment(state.branch, counterId)) return 'has_equipment';
  if (centralBagUsedSlots(state) >= state.centralBag.slotCapacity) return 'bag_full';
  return null;
}

/** Unmount an empty counter and store it in the Central Inventory Bag (keeps its book value). */
export function storeShopCounter(input: GameState, counterId: string): Step<StoredShopCounter> {
  const refusal = checkStoreShopCounter(input, counterId);
  if (refusal) throw new CounterError(refusal);
  const state = cloneState(input);
  const counters = shopCounters(state.branch);
  const target = counters.find((c) => c.id === counterId)!;
  state.branch.shop40Counters = counters.filter((c) => c.id !== counterId);
  const stored: StoredShopCounter = {
    id: target.id,
    ...(target.compact ? { compact: true } : {}),
    originalPurchasePriceThb: counterOriginalPriceThb(target),
    bookValueThb: counterBookValueThb(target),
    accumulatedDepreciationThb: target.accumulatedDepreciationThb ?? 0,
  };
  state.centralBag.counters = [...(state.centralBag.counters ?? []), stored];
  return { state, result: stored };
}

export function checkPlaceStoredCounter(
  state: GameState,
  counterId: string,
  position: TablePlacement,
): CounterRefusal | null {
  const stored = state.centralBag.counters?.find((c) => c.id === counterId);
  if (!stored) return 'not_found';
  if (shopCounters(state.branch).length >= counterLimitOf(state.branch)) return 'counter_limit';
  if (!canPlaceOnShopFloor(state.branch, { ...position, ...counterSize(position.quarterTurn, stored.compact) })) return 'blocked';
  return null;
}

/** Place a counter from the Central Inventory Bag back onto the floor for free, keeping its book value. */
export function placeStoredCounter(
  input: GameState,
  counterId: string,
  position: TablePlacement,
): Step<Shop40Counter> {
  const refusal = checkPlaceStoredCounter(input, counterId, position);
  if (refusal) throw new CounterError(refusal);
  const state = cloneState(input);
  const stored = state.centralBag.counters!.find((c) => c.id === counterId)!;
  const remaining = state.centralBag.counters!.filter((c) => c.id !== counterId);
  if (remaining.length > 0) state.centralBag.counters = remaining;
  else delete state.centralBag.counters;
  const placed: Shop40Counter = {
    id: stored.id,
    x: position.x,
    y: position.y,
    ...(position.quarterTurn ? { quarterTurn: true } : {}),
    ...(stored.compact ? { compact: true } : {}),
    originalPurchasePriceThb: stored.originalPurchasePriceThb,
    bookValueThb: stored.bookValueThb,
    accumulatedDepreciationThb: stored.accumulatedDepreciationThb,
  };
  state.branch.shop40Counters = [...shopCounters(state.branch), placed];
  return { state, result: placed };
}

export function checkSellShopCounter(state: GameState, counterId: string): CounterRefusal | null {
  const onFloor = shopCounters(state.branch).find((c) => c.id === counterId);
  const inBag = state.centralBag.counters?.find((c) => c.id === counterId);
  if (!onFloor && !inBag) return 'not_found';
  if (onFloor) {
    if (state.today && !state.today.shopClosed) return 'shop_open';
    if (counterHasEquipment(state.branch, counterId)) return 'has_equipment';
  }
  return null;
}

/** Sell a counter from the shop floor (must be empty & shop closed) or from the Central Inventory Bag. */
export function sellShopCounter(input: GameState, counterId: string): Step<{ priceThb: number }> {
  const refusal = checkSellShopCounter(input, counterId);
  if (refusal) throw new CounterError(refusal);
  const state = cloneState(input);
  const onFloor = shopCounters(state.branch).find((c) => c.id === counterId);
  const inBag = state.centralBag.counters?.find((c) => c.id === counterId);
  const target = (onFloor ?? inBag)!;
  if (onFloor) {
    state.branch.shop40Counters = shopCounters(state.branch).filter((c) => c.id !== counterId);
  } else {
    const remaining = (state.centralBag.counters ?? []).filter((c) => c.id !== counterId);
    if (remaining.length > 0) state.centralBag.counters = remaining;
    else delete state.centralBag.counters;
  }
  const bookValueThb = counterBookValueThb(target);
  const priceThb = counterSalePriceThb(state, bookValueThb, counterOriginalPriceThb(target));
  state.cashThb += priceThb;
  state.equipmentSoldTodayThb = (state.equipmentSoldTodayThb ?? 0) + priceThb;
  postLedger(state, {
    type: 'equipment_sale',
    equipmentId: target.compact ? 'counter_compact' : 'counter_wood',
    instanceId: target.id,
    cashInThb: priceThb,
    assetOutThb: bookValueThb,
  });
  return { state, result: { priceThb } };
}

/**
 * Post the Area deposit chosen at Branch Setup (file 04 Location Selection). The deposit is held as an asset,
 * not an expense. When cash is short the deposit is not taken (owner decision pending; kept from the prototype).
 */
/** NEG (การต่อรอง) lowers the area deposit: 5% per point, in whole baht (AUM2-CHG-129). */
export function depositAfterNeg(depositThb: number, neg: number): number {
  return neg > 0 ? roundHalfUp(depositThb * Math.max(0, 1 - neg * TRAIT_POWER_PER_POINT)) : depositThb;
}

export function payAreaDeposit(input: GameState, depositThb: number): Step<{ paid: boolean }> {
  if (input.cashThb < depositThb) return { state: input, result: { paid: false } };
  const state = cloneState(input);
  state.cashThb -= depositThb;
  postLedger(state, { type: 'area_deposit', cashOutThb: depositThb, assetInThb: depositThb });
  return { state, result: { paid: true } };
}
