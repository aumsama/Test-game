// Shop Takeover & Brand Inheritance (AUM2-CHG-186, Aum 2026-12-09).
// - Shop Takeover: deterministic weekly offers (70% chance/week) on Market Area tiers when opening a new branch.
//   Three packages (budget 25–45%, ready 50–75%, upgraded 60–85% book value), auto-placed collision-free on the
//   40 cm angled shop grid (AUM2-CHG-176–180) without the 24 hidden support items.
// - Brand Inheritance: when opening a new branch of a business type the career already operates, the player may
//   inherit the brand from an existing branch (defaulting to the highest 7-day sales branch) for a locked 14-day
//   launch reputation bonus (+1 per 20 units of signature menu sold in the last 7 days, floored, max +10).
import {
  branchPointsOf,
  businessOf,
  EQUIPMENT_CATALOG,
  sellsDineIn,
  shopSizeOf,
  SUPPORT_FAMILIES,
  type EquipmentFamily,
  type EquipmentModel,
} from '../config';
import {
  createBranch,
  type Branch,
  type BranchBrandLaunch,
  type BranchMarketArea,
  type EquipmentInstance,
  type GameState,
  type Shop40Counter,
  type Shop40EquipmentPlacement,
  type TablePlacement,
} from '../state';
import { allBranches, branchNumber } from './branches';
import { mixSeed } from './demand';
import { roundHalfUp } from './math';
import { createRng, type Rng } from './rng';
import {
  canPlaceOnShopFloor,
  canPlaceTable,
  canSetShopEquipment,
  COUNTER_DAILY_DEPRECIATION_RATE,
  counterLimitOf,
  counterPriceThb,
  counterSize,
  equipmentFootprint,
  SHOP_GRID,
  shopEquipmentSlot,
  shopGrid,
  tableSize,
} from './tablePlacement';

/** Percentage chance each Market Area tier has a shop takeover offer in a given 7-day week. */
export const TAKEOVER_CHANCE_PCT = 70;
/** Days per deterministic takeover offer refresh cycle. */
export const TAKEOVER_WEEK_DAYS = 7;

export type TakeoverPackageTier = 'budget' | 'ready' | 'upgraded';

const PACKAGE_RANGES: Readonly<Record<TakeoverPackageTier, readonly [number, number]>> = {
  budget: [25, 45],
  ready: [50, 75],
  upgraded: [60, 85],
};

export interface TakeoverCounterItem {
  /** Temporary counter id referenced by counter equipment placements; remapped to real id on install. */
  tempId: string;
  x: number;
  y: number;
  quarterTurn?: boolean;
  compact?: boolean;
  originalPurchasePriceThb: number;
  bookValueThb: number;
  accumulatedDepreciationThb: number;
  estimatedDaysLeft: number;
}

export interface TakeoverEquipmentItem {
  equipmentId: string;
  pointId: string;
  originalPurchasePriceThb: number;
  bookValueThb: number;
  accumulatedDepreciationThb: number;
  estimatedDaysLeft: number;
  shop40Placement?: Shop40EquipmentPlacement;
  tablePlacement?: TablePlacement;
}

export interface ShopTakeoverOffer {
  marketAreaId: string;
  businessTypeId: string;
  shopSizeSqm: number;
  weekKey: number;
  packageTier: TakeoverPackageTier;
  counters: TakeoverCounterItem[];
  equipment: TakeoverEquipmentItem[];
  /** Exact sum of bookValueThb across all counters and equipment. */
  takeoverPriceThb: number;
  /** Exact sum of originalPurchasePriceThb across all counters and equipment. */
  originalTotalThb: number;
}

export const BRAND_LAUNCH_DAYS = 14;
export const BRAND_UNITS_PER_REP = 20;
export const BRAND_MAX_REP_BONUS = 10;
export const BRAND_LOOKBACK_DAYS = 7;

export interface BrandCandidate {
  branchId: string;
  shopName: string;
  brandName: string;
  totalUnits7d: number;
  signatureProductId: string | null;
  signatureUnits7d: number;
  reputationBonus: number;
}

function hashStr(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Deterministic 7-day cycle index for takeover listings (Day 1–7 -> 0, Day 8–14 -> 1, ...). */
export function takeoverWeekKey(day: number): number {
  return Math.floor((Math.max(1, day) - 1) / TAKEOVER_WEEK_DAYS);
}

const MODELS_BY_FAMILY: Readonly<Partial<Record<EquipmentFamily, readonly EquipmentModel[]>>> = (() => {
  const map: Partial<Record<EquipmentFamily, EquipmentModel[]>> = {};
  for (const model of Object.values(EQUIPMENT_CATALOG)) {
    if (SUPPORT_FAMILIES.includes(model.family)) continue;
    (map[model.family] ??= []).push(model);
  }
  for (const list of Object.values(map)) {
    list?.sort((a, b) => a.purchasePriceThb - b.purchasePriceThb || a.equipmentId.localeCompare(b.equipmentId));
  }
  return map;
})();

function pickModelForTier(family: EquipmentFamily, tier: TakeoverPackageTier, rng: Rng): EquipmentModel | null {
  const list = MODELS_BY_FAMILY[family];
  if (!list || list.length === 0) return null;
  if (list.length === 1) return list[0];
  if (family === 'table') {
    const filtered =
      tier === 'budget'
        ? list.filter((m) => m.purchasePriceThb <= 5_000)
        : tier === 'ready'
          ? list.filter((m) => m.purchasePriceThb >= 5_000 && m.purchasePriceThb <= 7_000)
          : list.filter((m) => m.purchasePriceThb >= 6_000);
    const pool = filtered.length > 0 ? filtered : list;
    return pool[rng.int(0, pool.length - 1)];
  }
  if (tier === 'budget') return list[0];
  if (tier === 'ready') return list[Math.min(list.length - 1, Math.floor(list.length / 2))];
  const hiMin = Math.max(0, list.length - 2);
  return list[rng.int(hiMin, list.length - 1)];
}

function rollUsedAccounting(originalPrice: number, dailyRate: number, tier: TakeoverPackageTier, rng: Rng) {
  const [minPct, maxPct] = PACKAGE_RANGES[tier];
  const pct = rng.int(minPct, maxPct);
  const bookValueThb = Math.min(originalPrice, Math.max(100, roundHalfUp((originalPrice * pct) / 100)));
  const accumulatedDepreciationThb = Math.max(0, originalPrice - bookValueThb);
  const dailyDep = roundHalfUp(originalPrice * dailyRate);
  const estimatedDaysLeft = dailyDep > 0 ? Math.max(1, Math.ceil(bookValueThb / dailyDep)) : 999;
  return { originalPurchasePriceThb: originalPrice, bookValueThb, accumulatedDepreciationThb, estimatedDaysLeft };
}

function snapM(cells: number): number {
  return Math.round(cells * SHOP_GRID * 1000) / 1000;
}

/** Find a valid counter position on the 40 cm grid, preferring back kitchen wall first. */
function findCounterSpot(branch: Branch, compact: boolean): { x: number; y: number; quarterTurn?: boolean } | null {
  const grid = shopGrid(branch);
  const orientations: readonly boolean[] = compact ? [false] : [false, true];
  // Prefer back wall (y=0) stepping cleanly by counter width, then kitchen island rows, then full scan.
  const preferredRows = [0, 2, 3, 4];
  for (const qt of orientations) {
    const size = counterSize(qt, compact);
    const stepX = Math.max(1, Math.round(size.width / SHOP_GRID));
    for (const r of preferredRows) {
      if (r >= grid.rows) continue;
      for (let c = 0; c < grid.columns; c += stepX) {
        const pos = { x: snapM(c), y: snapM(r), ...(qt ? { quarterTurn: true } : {}) };
        if (canPlaceOnShopFloor(branch, { ...pos, ...size })) return pos;
      }
    }
  }
  for (const qt of orientations) {
    const size = counterSize(qt, compact);
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.columns; c++) {
        const pos = { x: snapM(c), y: snapM(r), ...(qt ? { quarterTurn: true } : {}) };
        if (canPlaceOnShopFloor(branch, { ...pos, ...size })) return pos;
      }
    }
  }
  return null;
}

/** Find a valid floor equipment position, preferring back wall & left wall first. */
function findFloorSpot(branch: Branch, equipmentId: string): Extract<Shop40EquipmentPlacement, { surface: 'floor' }> | null {
  const grid = shopGrid(branch);
  const candidates: Array<{ c: number; r: number; qt: boolean }> = [];
  // 1) Back wall (y=0), left-to-right
  for (let c = 0; c < grid.columns; c++) candidates.push({ c, r: 0, qt: false });
  // 2) Left wall (x=0), back-to-front
  for (let r = 1; r < grid.rows; r++) candidates.push({ c: 0, r, qt: false });
  // 3) Full scan normal then rotated
  for (const qt of [false, true]) {
    for (let r = 0; r < grid.rows; r++) {
      for (let c = 0; c < grid.columns; c++) candidates.push({ c, r, qt });
    }
  }
  for (const { c, r, qt } of candidates) {
    const pos: Extract<Shop40EquipmentPlacement, { surface: 'floor' }> = {
      surface: 'floor',
      x: snapM(c),
      y: snapM(r),
      ...(qt ? { quarterTurn: true } : {}),
    };
    if (canSetShopEquipment(branch, pos, undefined, equipmentId)) return pos;
  }
  return null;
}

/** Find a valid wall equipment position (back wall first, then left wall). */
function findWallSpot(branch: Branch, equipmentId: string): Extract<Shop40EquipmentPlacement, { surface: 'wall' }> | null {
  const grid = shopGrid(branch);
  for (const qt of [false, true]) {
    const maxCells = qt ? grid.rows : grid.columns;
    for (let c = 1; c < maxCells; c++) {
      const pos: Extract<Shop40EquipmentPlacement, { surface: 'wall' }> = {
        surface: 'wall',
        slot: snapM(c),
        ...(qt ? { quarterTurn: true } : {}),
      };
      if (canSetShopEquipment(branch, pos, undefined, equipmentId)) return pos;
    }
    const zeroPos: Extract<Shop40EquipmentPlacement, { surface: 'wall' }> = {
      surface: 'wall',
      slot: 0,
      ...(qt ? { quarterTurn: true } : {}),
    };
    if (canSetShopEquipment(branch, zeroPos, undefined, equipmentId)) return zeroPos;
  }
  return null;
}

/** Find a valid dine-in table position, preferring neat walkway spacing in the dining area first. */
function findTableSpot(branch: Branch): TablePlacement | null {
  const grid = shopGrid(branch);
  const { width, depth } = tableSize(false);
  const wCells = Math.round(width / SHOP_GRID);
  const dCells = Math.round(depth / SHOP_GRID);
  // First pass: dining zone (y >= 4 cells or x >= 8 cells) with 1-cell walkway spacing
  for (let r = 4; r <= grid.rows - dCells; r += dCells + 1) {
    for (let c = 0; c <= grid.columns - wCells; c += wCells + 1) {
      const pos: TablePlacement = { x: snapM(c), y: snapM(r) };
      if (canPlaceTable(branch, pos)) return pos;
    }
  }
  // Second pass: right side of room (back to front) with 1-cell spacing
  for (let r = 0; r <= grid.rows - dCells; r += dCells + 1) {
    for (let c = Math.max(0, grid.columns - wCells * 3); c <= grid.columns - wCells; c += wCells + 1) {
      const pos: TablePlacement = { x: snapM(c), y: snapM(r) };
      if (canPlaceTable(branch, pos)) return pos;
    }
  }
  // Fallback: full grid scan both orientations
  for (const qt of [false, true]) {
    const sz = tableSize(qt);
    const maxC = grid.columns - Math.round(sz.width / SHOP_GRID);
    const maxR = grid.rows - Math.round(sz.depth / SHOP_GRID);
    for (let r = Math.min(4, Math.max(0, maxR)); r <= maxR; r++) {
      for (let c = 0; c <= maxC; c++) {
        const pos: TablePlacement = { x: snapM(c), y: snapM(r), ...(qt ? { quarterTurn: true } : {}) };
        if (canPlaceTable(branch, pos)) return pos;
      }
    }
    for (let r = 0; r < Math.min(4, maxR + 1); r++) {
      for (let c = 0; c <= maxC; c++) {
        const pos: TablePlacement = { x: snapM(c), y: snapM(r), ...(qt ? { quarterTurn: true } : {}) };
        if (canPlaceTable(branch, pos)) return pos;
      }
    }
  }
  return null;
}

function targetTableCount(sqm: number, tier: TakeoverPackageTier): number {
  if (sqm >= 80) return tier === 'budget' ? 3 : tier === 'ready' ? 5 : 8;
  if (sqm >= 48) return tier === 'budget' ? 2 : tier === 'ready' ? 4 : 5;
  if (sqm >= 24) return tier === 'budget' ? 1 : tier === 'ready' ? 2 : 3;
  return 0;
}

/**
 * Deterministic weekly shop takeover offer for an open Market Area tier when opening a new branch.
 * Returns null if this Market Area tier has no takeover listing this week (30% chance).
 */
export function generateTakeoverOffer(
  gameSeed: number,
  day: number,
  area: Pick<BranchMarketArea, 'marketAreaId' | 'marketCategoryId' | 'dailyTraffic' | 'competitorCount' | 'rentPerDay' | 'shopSizeSqm'>,
  businessTypeId: string,
): ShopTakeoverOffer | null {
  const weekKey = takeoverWeekKey(day);
  const sqm = shopSizeOf(area.shopSizeSqm).sqm;
  const seed = mixSeed(gameSeed, weekKey, hashStr(area.marketAreaId), hashStr(businessTypeId), sqm, 0x7a4e0f);
  const rng = createRng(seed);

  if (rng.int(1, 100) > TAKEOVER_CHANCE_PCT) return null;

  const tierRoll = rng.int(1, 100);
  const packageTier: TakeoverPackageTier = tierRoll <= 35 ? 'budget' : tierRoll <= 75 ? 'ready' : 'upgraded';

  const def = businessOf(businessTypeId);
  const tempBranch: Branch = createBranch('takeover_preview', {
    provinceId: 'preview',
    businessTypeId,
    shopName: '',
    allowedHours: { open: 6, close: 22 },
    marketArea: {
      marketAreaId: area.marketAreaId,
      marketCategoryId: area.marketCategoryId,
      dailyTraffic: area.dailyTraffic,
      competitorCount: area.competitorCount,
      rentPerDay: area.rentPerDay,
      shopSizeSqm: sqm,
    },
    manager: null,
  });
  tempBranch.shop40Counters = [];
  tempBranch.installedEquipment = [];

  const dineIn = sellsDineIn(tempBranch);

  // 1) Decide which production & extra families to include per package tier.
  const prodCounterFamilies: EquipmentFamily[] = [];
  const prodFloorFamilies: EquipmentFamily[] = [];
  for (const fam of def.productionFamilies) {
    if (fam === 'stove') prodFloorFamilies.push(fam);
    else prodCounterFamilies.push(fam);
  }
  const wantedCounterFamilies: EquipmentFamily[] = [];
  const wantedFloorFamilies: EquipmentFamily[] = [];

  if (packageTier === 'budget') {
    if (prodCounterFamilies.length > 0) wantedCounterFamilies.push(prodCounterFamilies[0]);
    if (prodCounterFamilies.length > 1 && def.businessTypeId === 'isan_food') wantedCounterFamilies.push(prodCounterFamilies[1]);
    if (prodFloorFamilies.length > 0) wantedFloorFamilies.push(prodFloorFamilies[0]);
  } else {
    wantedCounterFamilies.push(...prodCounterFamilies);
    wantedFloorFamilies.push(...prodFloorFamilies);
    // Upgraded package adds an extra primary production machine when space & points allow.
    if (packageTier === 'upgraded' && def.productionFamilies.length > 0) {
      const primary = def.productionFamilies[0];
      if (primary === 'stove') wantedFloorFamilies.push(primary);
      else wantedCounterFamilies.push(primary);
    }
    const extras = def.shop.counterExtraFamilies.filter((f) => !wantedCounterFamilies.includes(f));
    if (packageTier === 'ready' && extras.length > 0) wantedCounterFamilies.push(extras[0]);
    if (packageTier === 'upgraded') wantedCounterFamilies.push(...extras);
  }

  // Storage (fridge + dry cabinet) always included so the shop is operable.
  wantedFloorFamilies.push('fridge', 'dry_cabinet');
  if (dineIn) wantedFloorFamilies.push('dishwasher');

  // 2) Place counters (at least 1 standard 4×2 counter; enough slots for countertop machines, within counterLimit).
  const maxCounters = counterLimitOf(tempBranch);
  const neededSlots = Math.max(2, wantedCounterFamilies.length);
  const targetCounters = Math.min(maxCounters, Math.max(1, Math.ceil(neededSlots / 2)));
  const counters: TakeoverCounterItem[] = [];
  for (let i = 0; i < targetCounters; i++) {
    let compact = false;
    let spot = findCounterSpot(tempBranch, false);
    if (!spot) {
      compact = true;
      spot = findCounterSpot(tempBranch, true);
    }
    if (!spot) break;
    const tempId = `takeover_counter_${i + 1}`;
    const orig = counterPriceThb(compact);
    const acc = rollUsedAccounting(orig, COUNTER_DAILY_DEPRECIATION_RATE, packageTier, rng);
    const counter: Shop40Counter = {
      id: tempId,
      x: spot.x,
      y: spot.y,
      ...(spot.quarterTurn ? { quarterTurn: true } : {}),
      ...(compact ? { compact: true } : {}),
      originalPurchasePriceThb: acc.originalPurchasePriceThb,
      bookValueThb: acc.bookValueThb,
      accumulatedDepreciationThb: acc.accumulatedDepreciationThb,
    };
    tempBranch.shop40Counters.push(counter);
    counters.push({
      tempId,
      x: spot.x,
      y: spot.y,
      ...(spot.quarterTurn ? { quarterTurn: true } : {}),
      ...(compact ? { compact: true } : {}),
      ...acc,
    });
  }

  const equipment: TakeoverEquipmentItem[] = [];
  let seq = 0;
  const pushEquipment = (
    model: EquipmentModel,
    pointId: string,
    shop40Placement?: Shop40EquipmentPlacement,
    tablePlacement?: TablePlacement,
  ) => {
    const acc = rollUsedAccounting(model.purchasePriceThb, model.dailyDepreciationRate, packageTier, rng);
    seq += 1;
    const inst: EquipmentInstance = {
      instanceId: `takeover_eq_${seq}`,
      equipmentId: model.equipmentId,
      originalPurchasePriceThb: acc.originalPurchasePriceThb,
      bookValueThb: acc.bookValueThb,
      accumulatedDepreciationThb: acc.accumulatedDepreciationThb,
      installed: true,
      pointId,
      ...(shop40Placement ? { shop40Placement } : {}),
      ...(tablePlacement ? { tablePlacement } : {}),
    };
    tempBranch.installedEquipment.push(inst);
    equipment.push({
      equipmentId: model.equipmentId,
      pointId,
      ...acc,
      ...(shop40Placement ? { shop40Placement } : {}),
      ...(tablePlacement ? { tablePlacement } : {}),
    });
  };

  // 3) Place countertop machines onto placed counters (2×2 slots).
  for (const fam of wantedCounterFamilies) {
    const model = pickModelForTier(fam, packageTier, rng);
    if (!model) continue;
    const point = shopEquipmentSlot(tempBranch, model.equipmentId, 'counter');
    if (!point) continue;
    let placed: Extract<Shop40EquipmentPlacement, { surface: 'counter' }> | null = null;
    outer: for (const c of tempBranch.shop40Counters) {
      const slotCount = c.compact ? 1 : 2;
      for (let slot = 0; slot < slotCount; slot++) {
        const candidate: Extract<Shop40EquipmentPlacement, { surface: 'counter' }> = {
          surface: 'counter',
          counterId: c.id,
          slot,
        };
        if (canSetShopEquipment(tempBranch, candidate, undefined, model.equipmentId)) {
          placed = candidate;
          break outer;
        }
      }
    }
    if (placed) pushEquipment(model, point.pointId, placed);
  }

  // 4) Place wall dish set for dine-in shops.
  if (dineIn) {
    const model = pickModelForTier('dish_set', packageTier, rng);
    if (model) {
      const point = shopEquipmentSlot(tempBranch, model.equipmentId, 'wall');
      const spot = point ? findWallSpot(tempBranch, model.equipmentId) : null;
      if (point && spot) pushEquipment(model, point.pointId, spot);
    }
  }

  // 5) Place floor equipment (stoves, fridge, dry cabinet, dishwasher).
  for (const fam of wantedFloorFamilies) {
    const model = pickModelForTier(fam, packageTier, rng);
    if (!model) continue;
    const point = shopEquipmentSlot(tempBranch, model.equipmentId, 'floor');
    if (!point) continue;
    // Verify footprint fits somewhere on the 40 cm floor grid.
    void equipmentFootprint(model.equipmentId);
    const spot = findFloorSpot(tempBranch, model.equipmentId);
    if (spot) pushEquipment(model, point.pointId, spot);
  }

  // 6) Place dine-in tables (consistent table style per shop).
  if (dineIn) {
    const tableModel = pickModelForTier('table', packageTier, rng);
    const wantedTables = targetTableCount(sqm, packageTier);
    if (tableModel && wantedTables > 0) {
      const tablePoints = branchPointsOf(tempBranch).filter((p) => p.kind === 'table');
      let placedCount = 0;
      for (const point of tablePoints) {
        if (placedCount >= wantedTables) break;
        const spot = findTableSpot(tempBranch);
        if (!spot) break;
        pushEquipment(tableModel, point.pointId, undefined, spot);
        placedCount += 1;
      }
    }
  }

  const takeoverPriceThb =
    counters.reduce((s, c) => s + c.bookValueThb, 0) + equipment.reduce((s, e) => s + e.bookValueThb, 0);
  const originalTotalThb =
    counters.reduce((s, c) => s + c.originalPurchasePriceThb, 0) +
    equipment.reduce((s, e) => s + e.originalPurchasePriceThb, 0);

  return {
    marketAreaId: area.marketAreaId,
    businessTypeId,
    shopSizeSqm: sqm,
    weekKey,
    packageTier,
    counters,
    equipment,
    takeoverPriceThb,
    originalTotalThb,
  };
}

// ---------- Brand Inheritance ----------

/**
 * Existing open branches of the same business type eligible to pass on their brand when opening a new branch.
 * Sorted with the highest 7-day sales branch first (index 0 = default recommendation).
 */
export function brandCandidatesForBusiness(state: GameState, businessTypeId: string): BrandCandidate[] {
  const candidates: BrandCandidate[] = [];
  for (const branch of allBranches(state)) {
    if (branch.businessTypeId !== businessTypeId) continue;
    const unitTotals: Record<string, number> = {};
    let totalUnits7d = 0;
    for (const dayEntry of branch.recentUnits ?? []) {
      if (dayEntry.day <= state.day - BRAND_LOOKBACK_DAYS || dayEntry.day > state.day) continue;
      for (const [productId, units] of Object.entries(dayEntry.units)) {
        if (units <= 0) continue;
        unitTotals[productId] = (unitTotals[productId] ?? 0) + units;
        totalUnits7d += units;
      }
    }

    let signatureProductId: string | null = null;
    let signatureUnits7d = 0;
    for (const [productId, units] of Object.entries(unitTotals)) {
      if (units > signatureUnits7d || (units === signatureUnits7d && signatureProductId != null && productId < signatureProductId)) {
        signatureProductId = productId;
        signatureUnits7d = units;
      }
    }
    if (!signatureProductId) {
      const recipeIds = Object.keys(branch.recipes);
      signatureProductId = recipeIds.find((id) => (branch.setPrices[id] ?? 0) > 0) ?? recipeIds[0] ?? null;
    }

    const reputationBonus = Math.min(BRAND_MAX_REP_BONUS, Math.floor(signatureUnits7d / BRAND_UNITS_PER_REP));
    const brandName = (branch.brandLaunch?.brandName || branch.shopName || '').trim();
    candidates.push({
      branchId: branch.branchId,
      shopName: branch.shopName ?? '',
      brandName,
      totalUnits7d,
      signatureProductId,
      signatureUnits7d,
      reputationBonus,
    });
  }

  candidates.sort(
    (a, b) =>
      b.totalUnits7d - a.totalUnits7d ||
      b.signatureUnits7d - a.signatureUnits7d ||
      branchNumber(a.branchId) - branchNumber(b.branchId),
  );
  return candidates;
}

/** Snapshot the chosen source branch's brand launch bonus so later changes to the source branch never revoke it. */
export function createBrandLaunch(candidate: BrandCandidate): BranchBrandLaunch {
  return {
    brandName: candidate.brandName,
    sourceBranchId: candidate.branchId,
    signatureProductId: candidate.signatureProductId,
    reputationBonus: candidate.reputationBonus,
    daysLeft: BRAND_LAUNCH_DAYS,
    startedDay: null,
  };
}

/** Whether the focused branch currently has its inherited signature menu configured, priced and open for sale. */
export function isBrandLaunchMenuServing(state: GameState): boolean {
  const launch = state.branch.brandLaunch;
  if (!launch || !launch.signatureProductId) return false;
  const sig = launch.signatureProductId;
  if (!state.branch.recipes[sig]) return false;
  if ((state.branch.setPrices[sig] ?? 0) <= 0) return false;
  if ((state.branch.policy?.closedMenus ?? []).includes(sig)) return false;
  return true;
}

/** Active launch reputation bonus (+0..+10) for the focused branch from inheriting an existing brand. */
export function brandLaunchReputationBonus(state: GameState): number {
  const launch = state.branch.brandLaunch;
  if (!launch || launch.daysLeft <= 0 || launch.reputationBonus <= 0) return 0;
  return isBrandLaunchMenuServing(state) ? launch.reputationBonus : 0;
}
