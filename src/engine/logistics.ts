// The purchasing department and logistics by region (AUM2-CHG-148, Aum 2026-12-03 18:00–18:18 BKK; design
// company-phase-design-v4 5.2 and 5.3 as changed by Aum: one logistics person and one warehouse per region, one truck
// per 50 branches in the region). Each morning purchasing buys up to every branch's stock targets at the day's wholesale
// price less 5%, for the branches it looks after whose region has a logistics person, a warehouse and trucks enough.
import { admRentFactor } from './balanceCaps';
import {
  BRANCHES_PER_TRUCK,
  DAYS_PER_YEAR,
  DRIVER_SALARY_PER_MONTH_THB,
  FUEL_PER_BRANCH_PER_DAY_THB,
  getIngredientOption,
  getProduct,
  getTopping,
  HQ_MAX_LEVEL,
  isToppingProduct,
  LOGISTICS_BRANCHES_PER_TRUCK_BY_LEVEL,
  LOGISTICS_FUEL_DISCOUNT_PCT_BY_LEVEL,
  LOGISTICS_REGIONS,
  LOGISTICS_REGIONS_BY_LEVEL,
  orderAddOnOf,
  PACKAGING_PIECES_PER_KG_EQ,
  PACKAGING_PIECES_PER_PACK,
  recipePackagingIds,
  stockPerPurchaseUnit,
  TOPPING_GRAMS_PER_CUP,
  TRUCK_FUEL_PER_DAY_THB,
  TRUCK_LIFE_YEARS,
  TRUCK_PRICE_THB,
  TRUCK_RENT_PER_DAY_THB,
  WAREHOUSE_DEPOSIT_MONTHS,
  WAREHOUSE_RENT_PER_MONTH_THB,
} from '../config';
import type { Branch, DeptMorning, GameState, HqStaff, LogisticsState, Truck } from '../state';
import { equipmentSalePriceThb } from './bank';
import { branchIdsInOrder, dayStarted, findBranch, focusBranch } from './branches';
import { isMenuClosed } from './branchPolicy';
import { calendarDate, MONTH_DAYS } from './calendar';
import { isIngredientUnavailable } from './events';
import { holdingPurchasingDiscountPct } from './holdingEffects';
import { coveredBranchIds, deptPoliciesOf, hasInvestorArchetype, hqMoraleFactor, orderedBranchIdsForCompany, purchasingDiscountPct } from './hqDept';
import { depositAfterNeg } from './installation';
import { marketPriceThb } from './market';
import { isMenuUnlocked } from './menuUnlock';
import { findProvince } from './marketAreas';
import { roundHalfUp } from './math';
import { inflatedThb, inflationMultiplier, payWithTenureThb } from './inflation';
import { fridgeStorageDays, isWarehouseLot, isWarehousePackaging, storageFreeKgEq } from './storage';
import { cloneState, postLedger, takeId, type Step } from './step';

const EPS = 1e-6;
const MILLI_PER_PIECE = 1000 / PACKAGING_PIECES_PER_KG_EQ;

/** How many regions one logistics person can manage by level: 1/1/2/2/3 (AUM2-CHG-181). */
export function logisticsMaxRegions(level: number): number {
  const idx = Math.max(0, Math.min(LOGISTICS_REGIONS_BY_LEVEL.length - 1, level - 1));
  return LOGISTICS_REGIONS_BY_LEVEL[idx] ?? 1;
}

/** Regions a logistics person looks after (supports both new `regions` array and legacy `region` field). */
export function logisticsRegionsOf(s: HqStaff): string[] {
  if (s.department !== 'logistics') return [];
  const cap = logisticsMaxRegions(s.level);
  if (s.regions !== undefined) return s.regions.slice(0, cap);
  return s.region ? [s.region] : [];
}

/** The logistics region of a province (the province dataset's region). */
export function logisticsRegionOf(provinceId: string): string {
  try {
    const name = findProvince(provinceId).region;
    return LOGISTICS_REGIONS.find((r) => r.datasetRegion === name)?.id ?? LOGISTICS_REGIONS[0].id;
  } catch {
    return LOGISTICS_REGIONS[0].id;
  }
}

export function regionNameTh(regionId: string): string {
  return LOGISTICS_REGIONS.find((r) => r.id === regionId)?.nameTh ?? regionId;
}

export function logisticsOf(state: GameState): LogisticsState {
  return state.company?.logistics ?? { regions: {}, warehouseRentAccruedThb: 0, driverSalaryAccruedThb: 0 };
}

function ensureLogistics(state: GameState): LogisticsState {
  const co = state.company!;
  if (!co.logistics) co.logistics = { regions: {}, warehouseRentAccruedThb: 0, driverSalaryAccruedThb: 0 };
  return co.logistics;
}

function regionOf(log: LogisticsState, regionId: string) {
  if (!log.regions[regionId]) log.regions[regionId] = { warehouse: null, trucks: [] };
  return log.regions[regionId];
}

/** Regions the company has branches, a warehouse, trucks or a logistics person in, in the regions' fixed order. */
export function activeRegions(state: GameState): string[] {
  const used = new Set(branchIdsInOrder(state).map((id) => logisticsRegionOf(findBranch(state, id)!.provinceId)));
  for (const [id, r] of Object.entries(logisticsOf(state).regions)) if (r.warehouse || r.trucks.length > 0) used.add(id);
  for (const st of state.company?.staff ?? []) {
    if (st.department !== 'logistics') continue;
    for (const rid of logisticsRegionsOf(st)) used.add(rid);
  }
  return LOGISTICS_REGIONS.map((r) => r.id).filter((id) => used.has(id));
}

export function branchIdsInRegion(state: GameState, regionId: string): string[] {
  return branchIdsInOrder(state).filter((id) => logisticsRegionOf(findBranch(state, id)!.provinceId) === regionId);
}

/** Warehouse rent a month after the CEO's ADM (5% less per point) and conservative investor perk (-5%, AUM2-CHG-184). */
export function warehouseRentPerMonthThb(state: GameState): number {
  const adm = WAREHOUSE_RENT_PER_MONTH_THB * admRentFactor(state) * inflationMultiplier(state.day);
  return roundHalfUp(hasInvestorArchetype(state, 'conservative') ? adm * 0.95 : adm);
}

/** Warehouse deposit: 3 months of the rent before ADM, lowered by NEG like an Area deposit. */
export function warehouseDepositThb(state: GameState): number {
  return depositAfterNeg(WAREHOUSE_RENT_PER_MONTH_THB * WAREHOUSE_DEPOSIT_MONTHS, state.traits.NEG ?? 0);
}

/** A bought truck loses its price over 5 years, the same amount every day. */
export function truckDailyDepreciationThb(): number {
  return roundHalfUp(TRUCK_PRICE_THB / (TRUCK_LIFE_YEARS * DAYS_PER_YEAR));
}

export function logisticsStaffOf(state: GameState, regionId: string): HqStaff[] {
  return (state.company?.staff ?? []).filter((s) => s.department === 'logistics' && logisticsRegionsOf(s).includes(regionId));
}

/** A region has logistics when someone looks after it (on-the-job trainees work at 100%, AUM2-CHG-181). */
export function regionHasLogistics(state: GameState, regionId: string): boolean {
  return logisticsStaffOf(state, regionId).length > 0;
}

/** Highest effective level (1–5) of logistics staff covering this region, or 0 when none. */
export function regionLogisticsLevel(state: GameState, regionId: string): number {
  const staff = logisticsStaffOf(state, regionId);
  if (staff.length === 0) return 0;
  return Math.max(...staff.map((s) => Math.max(1, Math.min(HQ_MAX_LEVEL, Math.floor(s.level * hqMoraleFactor(s.morale))))));
}

/** Branches one truck can serve in this region: 50/60/70/80/90 by highest logistics level in the region (AUM2-CHG-181). */
export function branchesPerTruckInRegion(state: GameState, regionId: string): number {
  const lv = regionLogisticsLevel(state, regionId);
  return lv > 0 ? (LOGISTICS_BRANCHES_PER_TRUCK_BY_LEVEL[lv - 1] ?? BRANCHES_PER_TRUCK) : BRANCHES_PER_TRUCK;
}

/** Fuel discount (%) in a region by highest logistics level (0/5/10/15/20%) plus supply_chain investor perk (+5%, AUM2-CHG-184). */
export function regionFuelDiscountPct(state: GameState, regionId: string): number {
  const lv = regionLogisticsLevel(state, regionId);
  const base = lv > 0 ? (LOGISTICS_FUEL_DISCOUNT_PCT_BY_LEVEL[lv - 1] ?? 0) : 0;
  return base + (hasInvestorArchetype(state, 'supply_chain') ? 5 : 0);
}

/** Daily base fuel per active truck in a region after logistics fuel discount (before the per-branch part). */
export function regionFuelPerTruckThb(state: GameState, regionId: string): number {
  return roundHalfUp(TRUCK_FUEL_PER_DAY_THB * inflationMultiplier(state.day) * (1 - regionFuelDiscountPct(state, regionId) / 100));
}

/**
 * Fuel for one day's deliveries in a region (AUM2-CHG-224): 300 baht per truck used plus 25 baht per branch served,
 * after the region's fuel discount.
 */
export function regionFuelThb(state: GameState, regionId: string, branchesServed: number): number {
  if (branchesServed <= 0) return 0;
  const trucksUsed = Math.ceil(branchesServed / branchesPerTruckInRegion(state, regionId));
  const raw = (trucksUsed * TRUCK_FUEL_PER_DAY_THB + branchesServed * FUEL_PER_BRANCH_PER_DAY_THB) * inflationMultiplier(state.day);
  return roundHalfUp(raw * (1 - regionFuelDiscountPct(state, regionId) / 100));
}

/** Monthly pay of one truck's driver on `day` (AUM2-CHG-231): hired with the truck, so inflation of that day and +10% a year of service. */
export function driverSalaryThb(t: Truck, day: number): number {
  return payWithTenureThb(DRIVER_SALARY_PER_MONTH_THB, day, t.since);
}

/** Monthly pay of the drivers of every working truck of the company on today's date. */
export function driversSalaryThb(state: GameState): number {
  let sum = 0;
  for (const r of Object.values(state.company?.logistics?.regions ?? {})) {
    for (const t of r.trucks) if (isTruckWorking(t)) sum += driverSalaryThb(t, state.day);
  }
  return sum;
}

/** Whether a truck can still operate: rented trucks always work; bought trucks stop when bookValueThb reaches 0 (AUM2-CHG-182). */
export function isTruckWorking(t: Truck): boolean {
  return !t.owned || (t.bookValueThb ?? 0) > 0;
}

/** Branches of a region the working trucks there can reach: 15–30 per working truck by region logistics level. */
export function truckCapacity(state: GameState, regionId: string): number {
  const working = (logisticsOf(state).regions[regionId]?.trucks ?? []).filter(isTruckWorking).length;
  return working * branchesPerTruckInRegion(state, regionId);
}

/** Why a region cannot deliver now, or null when it can (to the branches its trucks reach). */
export function regionGap(state: GameState, regionId: string): 'no_staff' | 'no_warehouse' | 'no_truck' | null {
  if (!regionHasLogistics(state, regionId)) return 'no_staff';
  if (!logisticsOf(state).regions[regionId]?.warehouse) return 'no_warehouse';
  if (truckCapacity(state, regionId) === 0) return 'no_truck';
  return null;
}

/** Branches that get the purchasing department's goods this morning: purchasing covers them and their region delivers. */
export function deliveryBranchIds(state: GameState): string[] {
  if (!state.company) return [];
  const byRegion = new Map<string, string[]>();
  for (const id of coveredBranchIds(state, 'purchasing')) {
    const region = logisticsRegionOf(findBranch(state, id)!.provinceId);
    byRegion.set(region, [...(byRegion.get(region) ?? []), id]);
  }
  const out = new Set<string>();
  for (const [region, ids] of byRegion) {
    if (regionGap(state, region)) continue;
    for (const id of ids.slice(0, truckCapacity(state, region))) out.add(id);
  }
  return orderedBranchIdsForCompany(state).filter((id) => out.has(id));
}

// ---------- Warehouses and trucks ----------

export type LogisticsRefusal =
  | 'no_company'
  | 'selling'
  | 'company_cash'
  | 'has_warehouse'
  | 'no_warehouse'
  | 'no_truck'
  | 'unknown_region'
  | 'no_staff'
  | 'too_many_regions';

export class LogisticsError extends Error {
  constructor(public readonly code: LogisticsRefusal) {
    super(`Logistics refused: ${code}`);
  }
}

const known = (regionId: string) => LOGISTICS_REGIONS.some((r) => r.id === regionId);

export function checkRentWarehouse(state: GameState, regionId: string): LogisticsRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (!known(regionId)) return 'unknown_region';
  if (logisticsOf(state).regions[regionId]?.warehouse) return 'has_warehouse';
  if (state.cashThb < warehouseDepositThb(state)) return 'company_cash';
  return null;
}

/** Rent the region's warehouse: the deposit now (an asset), the rent day by day, paid on the month's last day. */
export function rentWarehouse(input: GameState, regionId: string): Step<{ depositThb: number }> {
  const refusal = checkRentWarehouse(input, regionId);
  if (refusal) throw new LogisticsError(refusal);
  const state = cloneState(input);
  const depositThb = warehouseDepositThb(state);
  state.cashThb -= depositThb;
  regionOf(ensureLogistics(state), regionId).warehouse = { since: state.day, depositThb };
  postLedger(state, { type: 'warehouse_rented', region: regionId, cashOutThb: depositThb, assetInThb: depositThb });
  return { state, result: { depositThb } };
}

/** Give the warehouse back: the deposit comes back; rent built up this month is still paid at the month's end. */
export function returnWarehouse(input: GameState, regionId: string): Step<{ depositThb: number }> {
  if (!input.company) throw new LogisticsError('no_company');
  if (dayStarted(input)) throw new LogisticsError('selling');
  const w = logisticsOf(input).regions[regionId]?.warehouse;
  if (!w) throw new LogisticsError('no_warehouse');
  const state = cloneState(input);
  state.cashThb += w.depositThb;
  regionOf(ensureLogistics(state), regionId).warehouse = null;
  postLedger(state, { type: 'warehouse_returned', region: regionId, cashInThb: w.depositThb, assetOutThb: w.depositThb });
  return { state, result: { depositThb: w.depositThb } };
}

export function checkAddTruck(state: GameState, regionId: string, owned: boolean): LogisticsRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (!known(regionId)) return 'unknown_region';
  if (owned && state.cashThb < TRUCK_PRICE_THB) return 'company_cash';
  return null;
}

/** Rent a truck (paid every day) or buy one (an asset that depreciates over 5 years); a driver comes with it. */
export function addTruck(input: GameState, regionId: string, owned: boolean): Step<Truck> {
  const refusal = checkAddTruck(input, regionId, owned);
  if (refusal) throw new LogisticsError(refusal);
  const state = cloneState(input);
  const truck: Truck = owned
    ? { truckId: takeId(state, 'truck'), owned: true, since: state.day, priceThb: TRUCK_PRICE_THB, bookValueThb: TRUCK_PRICE_THB }
    : { truckId: takeId(state, 'truck'), owned: false, since: state.day };
  if (owned) state.cashThb -= TRUCK_PRICE_THB;
  const region = regionOf(ensureLogistics(state), regionId);
  region.trucks = [...region.trucks, truck];
  postLedger(state, { type: owned ? 'truck_bought' : 'truck_rented', region: regionId, ...(owned ? { cashOutThb: TRUCK_PRICE_THB, assetInThb: TRUCK_PRICE_THB } : {}) });
  return { state, result: truck };
}

/** Give back a rented truck, or sell a bought one at its book value (+5% per NEG point, like shop equipment). */
export function removeTruck(input: GameState, regionId: string, truckId: string): Step<{ cashInThb: number }> {
  if (!input.company) throw new LogisticsError('no_company');
  if (dayStarted(input)) throw new LogisticsError('selling');
  const truck = logisticsOf(input).regions[regionId]?.trucks.find((t) => t.truckId === truckId);
  if (!truck) throw new LogisticsError('no_truck');
  const state = cloneState(input);
  const region = regionOf(ensureLogistics(state), regionId);
  region.trucks = region.trucks.filter((t) => t.truckId !== truckId);
  const cashInThb = truck.owned ? equipmentSalePriceThb(state, truck.bookValueThb ?? 0, truck.priceThb ?? TRUCK_PRICE_THB) : 0;
  state.cashThb += cashInThb;
  postLedger(state, { type: truck.owned ? 'truck_sold' : 'truck_returned', region: regionId, cashInThb, ...(truck.owned ? { assetOutThb: truck.bookValueThb } : {}) });
  return { state, result: { cashInThb } };
}

/** The single region a logistics person looks after (kept for backwards compatibility; sets regions too). */
export function setLogisticsRegion(input: GameState, staffId: string, regionId: string): Step<null> {
  return setLogisticsRegions(input, staffId, [regionId]);
}

/** The regions (1/1/2/2/3 by level) a logistics person looks after (AUM2-CHG-181). */
export function setLogisticsRegions(input: GameState, staffId: string, regionIds: readonly string[]): Step<null> {
  if (!input.company) throw new LogisticsError('no_company');
  const staff = input.company.staff.find((s) => s.staffId === staffId && s.department === 'logistics');
  if (!staff) throw new LogisticsError('no_staff');
  const unique = [...new Set(regionIds)];
  for (const r of unique) if (!known(r)) throw new LogisticsError('unknown_region');
  if (unique.length > logisticsMaxRegions(staff.level)) throw new LogisticsError('too_many_regions');
  const state = cloneState(input);
  state.company!.staff = state.company!.staff.map((s) =>
    s.staffId === staffId ? { ...s, region: unique[0], regions: unique } : s,
  );
  return { state, result: null };
}

/** Where a newly hired logistics person starts: the first region with branches and nobody yet, else the first region. */
export function defaultLogisticsRegion(state: GameState): string {
  const regions = activeRegions(state);
  return regions.find((r) => logisticsStaffOf(state, r).length === 0) ?? regions[0] ?? LOGISTICS_REGIONS[0].id;
}

/** Warehouse deposits and bought trucks' book value, for the company's net assets. */
export function logisticsAssetsThb(state: GameState): number {
  let sum = 0;
  for (const r of Object.values(logisticsOf(state).regions)) {
    sum += r.warehouse?.depositThb ?? 0;
    for (const t of r.trucks) sum += t.owned ? t.bookValueThb ?? 0 : 0;
  }
  return sum;
}

// ---------- Purchasing ----------

/** What a branch's stock targets can name: the ingredients and packaging its open menus and toppings use. */
export function policyStockKeys(state: GameState, branch: Branch): string[] {
  const ing: string[] = [];
  const pkg: string[] = [];
  const add = (list: string[], key: string) => {
    if (!list.includes(key)) list.push(key);
  };
  let sellsMenu = false;
  for (const [productId, recipe] of Object.entries(branch.recipes)) {
    if (!(branch.setPrices[productId] > 0) || isMenuClosed(branch, productId) || !isMenuUnlocked(state, branch, productId)) continue;
    sellsMenu = true;
    for (const optionId of Object.values(recipe.selectedOptions)) if (optionId) add(ing, `ing:${optionId}`);
    for (const id of recipePackagingIds(recipe)) add(pkg, `pkg:${id}`);
  }
  for (const toppingId of branch.activeToppings ?? []) add(ing, `ing:${getTopping(toppingId).optionId}`);
  // The sticky rice the branch serves as its order add-on, even when no recipe uses it (bugfix A3).
  if (sellsMenu) {
    const addOn = orderAddOnOf(branch.businessTypeId);
    if (addOn) {
      const optionId = branch.orderAddOnOptionId && addOn.allowedOptions.includes(branch.orderAddOnOptionId) ? branch.orderAddOnOptionId : addOn.allowedOptions[0];
      add(ing, `ing:${optionId}`);
    }
  }
  return [...ing, ...pkg];
}

/** Stock the shop holds now of one stack, in market purchase units (kg / L / tray, or packs). */
export function shopStockUnits(branch: Branch, key: string): number {
  const id = key.slice(4);
  if (key.startsWith('pkg:')) {
    const pieces = branch.packagingLots.filter((l) => l.resourceId === id && isWarehousePackaging(l)).reduce((s, l) => s + l.pieces, 0);
    return pieces / PACKAGING_PIECES_PER_PACK;
  }
  const per = stockPerPurchaseUnit(getIngredientOption(id));
  return branch.ingredientLots.filter((l) => l.optionId === id && isWarehouseLot(l)).reduce((s, l) => s + l.quantity, 0) / per;
}

/** Unit price purchasing pays: the day's wholesale price (after the CEO's PROC) less 5–9% by purchasing level (AUM2-CHG-181). */
export function purchasingUnitPriceThb(state: GameState, key: string): number {
  const kind = key.startsWith('pkg:') ? 'packaging' : 'ingredient';
  return marketPriceThb(state, kind, key.slice(4)) * (1 - (purchasingDiscountPct(state) + holdingPurchasingDiscountPct(state)) / 100);
}

const AUTO_STOCK_LOOKBACK_DAYS = 7;

/**
 * Effective stock targets for a branch in market purchase units (AUM2-CHG-183):
 * - 'manual': uses branch.policy.stockTargets.
 * - 'auto_20' / 'auto_30': computes 7-day average daily units sold from branch.recentUnits, scales by +20% / +30%,
 *   and converts recipe/packaging/add-on/topping needs to purchase units (rounded up). Falls back to manual targets
 *   when the branch has no recent sales history yet.
 */
export function effectiveBranchStockTargets(state: GameState, branch: Branch): Record<string, number> {
  const mode = deptPoliciesOf(state).purchasingStockMode;
  if (mode === 'manual') return branch.policy?.stockTargets ?? {};
  const recent = (branch.recentUnits ?? [])
    .filter((d) => d.day > state.day - (AUTO_STOCK_LOOKBACK_DAYS + 1) && d.day <= state.day)
    .slice(-AUTO_STOCK_LOOKBACK_DAYS);
  if (recent.length === 0) return branch.policy?.stockTargets ?? {};

  const mult = mode === 'auto_30' ? 1.3 : 1.2;
  const rawNeed: Record<string, number> = {};
  const addNeed = (key: string, qty: number) => {
    if (qty > 0) rawNeed[key] = (rawNeed[key] ?? 0) + qty;
  };
  const addOn = orderAddOnOf(branch.businessTypeId);
  const addOnOptionId = addOn
    ? branch.orderAddOnOptionId && addOn.allowedOptions.includes(branch.orderAddOnOptionId)
      ? branch.orderAddOnOptionId
      : addOn.allowedOptions[0]
    : null;
  let totalAvgUnits = 0;
  let toppingAvgUnits = 0;

  for (const [productId, recipe] of Object.entries(branch.recipes)) {
    if (!(branch.setPrices[productId] > 0) || isMenuClosed(branch, productId) || !isMenuUnlocked(state, branch, productId)) continue;
    const sumUnits = recent.reduce((s, d) => s + (d.units[productId] ?? 0), 0);
    const avgUnits = sumUnits / recent.length;
    if (!(avgUnits > 0)) continue;
    totalAvgUnits += avgUnits;
    if (isToppingProduct(productId)) toppingAvgUnits += avgUnits;
    const targetUnits = avgUnits * mult;
    for (const slot of getProduct(productId).recipeSlots) {
      const optId = recipe.selectedOptions[slot.parentIngredientId];
      if (optId) addNeed(`ing:${optId}`, slot.quantity * targetUnits);
    }
    for (const pkgId of recipePackagingIds(recipe)) addNeed(`pkg:${pkgId}`, targetUnits);
    if (addOn && addOnOptionId) {
      const addOnFactor = (addOn.defaultOrderChancePct ?? 100) / 100;
      addNeed(`ing:${addOnOptionId}`, addOn.gramsPerUnit * targetUnits * addOnFactor);
    }
  }

  if (!(totalAvgUnits > 0)) return branch.policy?.stockTargets ?? {};

  const activeToppings = branch.activeToppings ?? [];
  if (activeToppings.length > 0 && toppingAvgUnits > 0) {
    const perToppingGrams = (toppingAvgUnits * mult * TOPPING_GRAMS_PER_CUP) / activeToppings.length;
    for (const toppingId of activeToppings) {
      addNeed(`ing:${getTopping(toppingId).optionId}`, perToppingGrams);
    }
  }

  const out: Record<string, number> = {};
  for (const key of policyStockKeys(state, branch)) {
    const raw = rawNeed[key] ?? 0;
    if (!(raw > 0)) continue;
    const id = key.slice(4);
    const perUnit = key.startsWith('pkg:') ? PACKAGING_PIECES_PER_PACK : stockPerPurchaseUnit(getIngredientOption(id));
    out[key] = Math.ceil(raw / perUnit - EPS);
  }
  return out;
}

function buyForBranch(state: GameState, log: DeptMorning): number {
  const targets = effectiveBranchStockTargets(state, state.branch);
  const free = { fresh: storageFreeKgEq(state, 'fresh') * 1000, dry: storageFreeKgEq(state, 'dry') * 1000 };
  const days = fridgeStorageDays(state);
  let spent = 0;
  for (const key of policyStockKeys(state, state.branch)) {
    const target = targets[key] ?? 0;
    if (!(target > 0)) continue;
    const need = Math.ceil(target - shopStockUnits(state.branch, key) - EPS);
    if (need <= 0) continue;
    const id = key.slice(4);
    const isPkg = key.startsWith('pkg:');
    if (!isPkg && isIngredientUnavailable(state, id)) {
      log.purchaseShort!.push({ branchId: state.branch.branchId, itemKey: key, reason: 'unavailable' });
      continue;
    }
    const cls = isPkg ? 'dry' : getIngredientOption(id).storageClass === 'fresh' ? 'fresh' : 'dry';
    const milliPerUnit = isPkg ? PACKAGING_PIECES_PER_PACK * MILLI_PER_PIECE : stockPerPurchaseUnit(getIngredientOption(id));
    let units = need;
    const fit = Math.floor((free[cls] + EPS) / milliPerUnit);
    if (fit < units) {
      units = fit;
      log.purchaseShort!.push({ branchId: state.branch.branchId, itemKey: key, reason: 'storage' });
    }
    const unitPrice = purchasingUnitPriceThb(state, key);
    const affordable = unitPrice > 0 ? Math.floor((state.cashThb + EPS) / unitPrice) : units;
    if (affordable < units) {
      units = affordable;
      log.purchaseShort!.push({ branchId: state.branch.branchId, itemKey: key, reason: 'cash' });
    }
    if (units <= 0) continue;
    const cost = Math.min(state.cashThb, roundHalfUp(unitPrice * units));
    state.cashThb -= cost;
    spent += cost;
    free[cls] -= units * milliPerUnit;
    if (isPkg) {
      const pieces = units * PACKAGING_PIECES_PER_PACK;
      state.branch.packagingLots.push({ lotId: takeId(state, 'pkg'), resourceId: id, pieces, unitCostThb: cost / pieces, location: 'branch' });
    } else {
      const option = getIngredientOption(id);
      const quantity = units * stockPerPurchaseUnit(option);
      state.branch.ingredientLots.push({
        lotId: takeId(state, 'ing'),
        optionId: id,
        quantity,
        unit: option.recipeUnit,
        unitCostThb: cost / quantity,
        storageClass: option.storageClass,
        location: cls === 'fresh' ? 'fridge' : 'dry',
        daysLeft: cls === 'fresh' ? days : null,
      });
    }
  }
  if (spent > 0) postLedger(state, { type: 'company_purchase', branchId: state.branch.branchId, cashOutThb: spent });
  return spent;
}

/**
 * Purchasing's morning on a state the caller owns: buys for every branch it can deliver to, in branch order, and books
 * the fuel of the trucks that drove (capacity 50–90 branches/truck and 0–20% fuel discount by region logistics level).
 */
export function runPurchasingMorning(state: GameState, log: DeptMorning): void {
  if (!state.company) return;
  log.purchases = log.purchases ?? [];
  log.purchaseShort = log.purchaseShort ?? [];
  const ids = deliveryBranchIds(state);
  if (ids.length === 0) return;
  const delivered = new Map<string, number>();
  const home = state.branch.branchId;
  for (const id of ids) {
    focusBranch(state, id);
    const thb = buyForBranch(state, log);
    if (thb <= 0) continue;
    log.purchases.push({ branchId: id, thb });
    const region = logisticsRegionOf(state.branch.provinceId);
    delivered.set(region, (delivered.get(region) ?? 0) + 1);
  }
  focusBranch(state, home);
  let fuelToday = 0;
  for (const [region, n] of delivered) {
    fuelToday += regionFuelThb(state, region, n);
  }
  const logistics = ensureLogistics(state);
  logistics.fuelTodayThb = (logistics.fuelTodayThb ?? 0) + fuelToday;
}

// ---------- Closing ----------

export interface LogisticsClosing {
  truckRentThb: number;
  fuelThb: number;
  depreciationThb: number;
  /** Paid on the month's last day only. */
  warehouseRentThb: number;
  driverSalaryThb: number;
}

/**
 * Logistics part of a Daily Closing (finishDay's own copy): rented trucks and today's fuel are paid now; bought trucks
 * depreciate; warehouse rent and drivers' pay build up by the day and are paid on the month's last day. Whatever the
 * company cannot pay joins the bills not yet paid.
 */
export function closeLogistics(state: GameState, monthEnd: boolean): LogisticsClosing {
  const out: LogisticsClosing = { truckRentThb: 0, fuelThb: 0, depreciationThb: 0, warehouseRentThb: 0, driverSalaryThb: 0 };
  const logistics = state.company?.logistics;
  if (!logistics) return out;
  const daysInMonth = MONTH_DAYS[calendarDate(state.day).month];
  const dep = truckDailyDepreciationThb();
  let trucks = 0;
  let warehouses = 0;
  for (const r of Object.values(logistics.regions)) {
    if (r.warehouse) warehouses += 1;
    for (const t of r.trucks) {
      if (!isTruckWorking(t)) continue;
      trucks += 1;
      if (!t.owned) out.truckRentThb += inflatedThb(TRUCK_RENT_PER_DAY_THB, state.day);
      else {
        const d = Math.min(dep, t.bookValueThb ?? 0);
        t.bookValueThb = (t.bookValueThb ?? 0) - d;
        out.depreciationThb += d;
      }
    }
  }
  out.fuelThb = logistics.fuelTodayThb ?? 0;
  delete logistics.fuelTodayThb;
  logistics.warehouseRentAccruedThb += (warehouses * warehouseRentPerMonthThb(state)) / daysInMonth;
  logistics.driverSalaryAccruedThb += driversSalaryThb(state) / daysInMonth;
  let due = out.truckRentThb + out.fuelThb;
  if (monthEnd) {
    out.warehouseRentThb = roundHalfUp(logistics.warehouseRentAccruedThb);
    out.driverSalaryThb = roundHalfUp(logistics.driverSalaryAccruedThb);
    logistics.warehouseRentAccruedThb = 0;
    logistics.driverSalaryAccruedThb = 0;
    due += out.warehouseRentThb + out.driverSalaryThb;
  }
  const paid = Math.min(state.cashThb, due);
  state.cashThb -= paid;
  if (due > paid) state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (due - paid);
  return out;
}
