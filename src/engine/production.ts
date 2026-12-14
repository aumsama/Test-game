import {
  BASE_PREPARATION_WASTE_RATE,
  getEquipment,
  getProduct,
  MAX_STATIONS_PER_OPERATOR,
  operatorGroupOf,
  recipePackagingIds,
  TRAIT_POWER_PER_POINT,
  type ProductionFamily,
} from '../config';
import type { Branch, GameState, IngredientLot, PackagingLot } from '../state';
import { playerWorksHere } from './branches';
import { eventCookSpeedPct } from './events';
import { actorReducedRate, roundHalfUp } from './math';
import { researchSopFoodBonus } from './hqDept';
import { finalFoodQualityScore, type QualityComponent } from './quality';
import { effectiveTraits, operatorCountOf } from './staff';
import { cloneState, postLedger, type Step } from './step';

/**
 * Who is at work: a plain number of operators placed automatically (the old way, and what tests use), or, once the
 * player has assigned duties, the working people at each machine (equipment instance id → person ids).
 */
export type Crew = number | ReadonlyMap<string, readonly string[]>;

/**
 * Walk the machines that share an operator limit in installation order and say which can work (file 06 §2, §19.1;
 * file 02 CHG-036). One operator runs up to MAX_STATIONS_PER_OPERATOR units of the group (2 grills, 1 pan, 2 drink
 * machines: blenders, ice shaver and juicer together). A unit built for more operators (S05: two) runs with fewer too,
 * making its capacity × people / operators (Aum 2026-12-02: one person runs S05 at half capacity). A unit with
 * nobody stays idle. With assigned duties each unit uses the people assigned to it, and a person runs no more units
 * of a group than that limit.
 */
function staffedUnits(branch: Branch, group: string, crew: Crew) {
  const perOperator = MAX_STATIONS_PER_OPERATOR[group] ?? 1;
  let slotsLeft = typeof crew === 'number' ? crew * perOperator : 0;
  const load = new Map<string, number>();
  const units: { instanceId: string; family: string; capacity: number; foodBonus: number; idle: boolean }[] = [];
  for (const eq of branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb <= 0) continue;
    const model = getEquipment(eq.equipmentId);
    if (operatorGroupOf(model.family) !== group) continue;
    const operators = model.operatorsPerUnit ?? 1;
    let people: number;
    if (typeof crew === 'number') {
      // A one-operator unit takes one slot; a bigger unit takes every operator it can get, up to its full crew.
      people = operators === 1 ? (slotsLeft >= 1 ? 1 : 0) : Math.min(operators, Math.floor(slotsLeft / perOperator));
      slotsLeft -= operators === 1 ? people : people * perOperator;
    } else {
      const free = (crew.get(eq.instanceId) ?? []).filter((id) => (load.get(id) ?? 0) < perOperator);
      people = Math.min(operators, free.length);
      for (const id of free.slice(0, people)) load.set(id, (load.get(id) ?? 0) + 1);
    }
    const full = model.capacitySetsPerHour ?? 0;
    units.push({ instanceId: eq.instanceId, family: model.family, capacity: Math.floor((full * people) / operators), foodBonus: model.foodBonus ?? 0, idle: people === 0 });
  }
  return units;
}

/** Units per hour the staffed production equipment of one family can make. */
export function hourlyProductionCapacity(branch: Branch, family: ProductionFamily, operatorCount: Crew = 1): number {
  return staffedUnits(branch, operatorGroupOf(family), operatorCount)
    .filter((u) => u.family === family && !u.idle)
    .reduce((sum, u) => sum + u.capacity, 0);
}

/** Equipment units that cannot work because nobody runs them; the whole operator group. */
export function idleProductionUnits(branch: Branch, family: ProductionFamily, operatorCount: Crew = 1): string[] {
  return staffedUnits(branch, operatorGroupOf(family), operatorCount).filter((u) => u.idle).map((u) => u.instanceId);
}

/**
 * Food quality points the working machine adds to a product (file 08 §23: SP03 +5 for the cold press menus, once,
 * only while a working SP03 is installed). Other machines add none.
 */
export function equipmentFoodBonus(branch: Branch, productId: string, operatorCount: Crew = 1): number {
  const family = getProduct(productId).equipmentFamily;
  return staffedUnits(branch, operatorGroupOf(family), operatorCount)
    .filter((u) => u.family === family && !u.idle)
    .reduce((best, u) => Math.max(best, u.foodBonus), 0);
}

/**
 * Machines a menu also needs that the branch has no working one of (AUM2-CHG-156: the toaster of the coconut ice
 * cream toast bingsu). Such machines have no capacity; any installed one with Book Value left counts.
 */
export function missingTools(branch: Branch, productId: string): string[] {
  const needs = getProduct(productId).requiresEquipmentFamilies ?? [];
  return needs.filter(
    (family) => !branch.installedEquipment.some((eq) => eq.installed && eq.bookValueThb > 0 && getEquipment(eq.equipmentId).family === family),
  );
}

/**
 * Machine kinds a menu needs that the branch has none installed of (Aum 2026-12-07): its main machine kind and any
 * extra tool. The menu screen names them so the player knows why the menu cannot be made.
 */
export function missingEquipmentFamilies(branch: Branch, productId: string): string[] {
  const main = getProduct(productId).equipmentFamily;
  const hasMain = branch.installedEquipment.some((eq) => eq.installed && eq.bookValueThb > 0 && getEquipment(eq.equipmentId).family === main);
  return [...(hasMain ? [] : [main]), ...missingTools(branch, productId)];
}

/** Pork grills (kept for older code and tests). */
export function hourlyGrillCapacitySets(branch: Branch, operatorCount: Crew = 1): number {
  return hourlyProductionCapacity(branch, 'grill', operatorCount);
}

/**
 * Hourly production capacity of a branch including the player's END bonus (+5% per point, only at the branch where
 * the player works; AUM2-CHG-195).
 */
export function effectiveHourlyProductionCapacity(state: GameState, family: ProductionFamily): number {
  const base = hourlyProductionCapacity(state.branch, family, operatorCountOf(state));
  if (base <= 0) return 0;
  const end = playerWorksHere(state) ? Math.max(0, state.traits.END ?? 0) : 0;
  const withEnd = end > 0 ? Math.floor(base * (1 + end * TRAIT_POWER_PER_POINT) + 1e-9) : base;
  // Events that change cooking speed (team sync +15%, equipment trouble -10%).
  const speed = eventCookSpeedPct(state);
  return speed === 0 ? withEnd : Math.max(0, Math.floor((withEnd * (100 + speed)) / 100 + 1e-9));
}

function takeFromLots(lots: IngredientLot[], optionId: string, amount: number): number {
  let remaining = amount;
  let cost = 0;
  for (const lot of lots) {
    if (lot.optionId !== optionId || lot.quantity <= 0) continue;
    const take = Math.min(lot.quantity, remaining);
    lot.quantity -= take;
    cost += take * lot.unitCostThb;
    remaining -= take;
    if (remaining <= 0) break;
  }
  if (remaining > 1e-9) throw new Error(`Insufficient stock for ${optionId}: short ${remaining}`);
  return cost;
}

function takePackaging(lots: PackagingLot[], resourceId: string, pieces: number): number {
  let remaining = pieces;
  let cost = 0;
  for (const lot of lots) {
    if (lot.resourceId !== resourceId || lot.pieces <= 0) continue;
    const take = Math.min(lot.pieces, remaining);
    lot.pieces -= take;
    cost += take * lot.unitCostThb;
    remaining -= take;
    if (remaining <= 0) break;
  }
  if (remaining > 0) throw new Error(`Insufficient packaging ${resourceId}: short ${remaining}`);
  return cost;
}

/** Weighted average of per-item unit costs; items the old stock has no record of keep only the new share. */
function mergeUnitCosts(
  existing: { units: number; unitCogsByItem?: Record<string, number> },
  added: Record<string, number>,
  addedUnits: number,
  totalUnits: number,
): Record<string, number> {
  const out: Record<string, number> = {};
  const old = existing.unitCogsByItem ?? {};
  for (const id of new Set([...Object.keys(old), ...Object.keys(added)])) {
    out[id] = ((old[id] ?? 0) * existing.units + (added[id] ?? 0) * addedUnits) / totalUnits;
  }
  return out;
}

export interface ProductionResult {
  setsProduced: number;
  unitCogsThb: number;
  wasteExpenseThb: number;
  finalFoodQualityScore: number;
  wasteRate: number;
  capacity: number;
}

/**
 * Produce finished sets for one product over operatingHours.
 * Capacity gate: sets ≤ hourly capacity of the product's equipment family × hours.
 * Preparation Waste uses the Primary Production Actor's FOOD (exact fractional loss).
 * Waste cost is a non-cash P&L expense; recipe + packaging cost becomes finished-goods COGS.
 */
export function produce(input: GameState, productId: string, requestedSets: number, operatingHours = 1): Step<ProductionResult> {
  if (!(requestedSets > 0) || !Number.isInteger(requestedSets)) throw new Error('requestedSets must be a positive integer');
  if (!(operatingHours > 0)) throw new Error('operatingHours must be > 0');

  const product = getProduct(productId);
  const recipe = input.branch.recipes[productId];
  if (!recipe) throw new Error(`Recipe not set for ${productId}`);

  const capacity = missingTools(input.branch, productId).length > 0 ? 0 : effectiveHourlyProductionCapacity(input, product.equipmentFamily) * operatingHours;
  if (requestedSets > capacity) {
    throw new Error(`Production capacity exceeded: requested ${requestedSets}, capacity ${capacity}`);
  }

  const state = cloneState(input);
  const branch = state.branch;
  const food = effectiveTraits(state).FOOD;
  const wasteRate = actorReducedRate(BASE_PREPARATION_WASTE_RATE, food, TRAIT_POWER_PER_POINT);

  let recipeIngredientCogs = 0;
  let wasteIngredientCogs = 0;
  let packagingCogs = 0;
  const byItem: Record<string, number> = {};
  const components: QualityComponent[] = [];

  for (const slot of product.recipeSlots) {
    const optionId = recipe.selectedOptions[slot.parentIngredientId];
    const recipeQty = slot.quantity * requestedSets;
    const wasteQty = recipeQty * wasteRate;
    const slotCost = takeFromLots(branch.ingredientLots, optionId, recipeQty);
    recipeIngredientCogs += slotCost;
    byItem[optionId] = (byItem[optionId] ?? 0) + slotCost;
    if (wasteQty > 0) wasteIngredientCogs += takeFromLots(branch.ingredientLots, optionId, wasteQty);
    components.push({ optionId, quantity: slot.quantity });
  }
  for (const id of recipePackagingIds(recipe)) {
    if (!id) continue;
    const cost = takePackaging(branch.packagingLots, id, requestedSets);
    packagingCogs += cost;
    byItem[id] = (byItem[id] ?? 0) + cost;
  }
  const unitCogsByItem = Object.fromEntries(Object.entries(byItem).map(([id, c]) => [id, c / requestedSets]));

  const unitCogsThb = (recipeIngredientCogs + packagingCogs) / requestedSets;
  const wasteExpenseThb = roundHalfUp(wasteIngredientCogs);
  const score = finalFoodQualityScore(components, food, equipmentFoodBonus(input.branch, productId, operatorCountOf(input)) + researchSopFoodBonus(input));

  const existing = branch.finishedGoods.find((fg) => fg.productId === productId);
  if (existing) {
    const totalUnits = existing.units + requestedSets;
    existing.unitCogsThb = (existing.unitCogsThb * existing.units + unitCogsThb * requestedSets) / totalUnits;
    existing.unitCogsByItem = mergeUnitCosts(existing, unitCogsByItem, requestedSets, totalUnits);
    existing.units = totalUnits;
    existing.finalFoodQualityScore = score;
  } else {
    branch.finishedGoods.push({ productId, units: requestedSets, unitCogsThb, unitCogsByItem, finalFoodQualityScore: score });
  }

  branch.operatingHoursToday += operatingHours;
  branch.dayWasteExpenseThb += wasteExpenseThb;
  postLedger(state, {
    type: 'production',
    productId,
    sets: requestedSets,
    operatingHours,
    capacity,
    wasteRate,
    recipeIngredientCogsThb: recipeIngredientCogs,
    wasteExpenseThb,
    packagingCogsThb: packagingCogs,
    finalFoodQualityScore: score,
  });

  return {
    state,
    result: { setsProduced: requestedSets, unitCogsThb, wasteExpenseThb, finalFoodQualityScore: score, wasteRate, capacity },
  };
}
