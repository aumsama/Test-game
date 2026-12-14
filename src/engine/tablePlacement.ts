import { branchPointsOf, EQUIPMENT_PROTOTYPE_ID, getEquipment, shopSizeOf, SUPPORT_FAMILIES, type EquipmentFamily, type InstallPoint } from '../config';
import { DEPRECIATION_LIFE_MULTIPLIER } from '../config/equipment';
import { equipmentSceneDimensions } from '../config/shopTemplate';
import type { Branch, EquipmentInstance, GameState, Shop40Counter, Shop40EquipmentPlacement, StoredShopCounter, TablePlacement } from '../state/gameState';
import { cloneState, takeId } from './step';

export const SHOP_GRID = .4; // The scene uses metres, with one 40 × 40 cm cell.
const TABLE_WIDTH = 4 * SHOP_GRID;
const TABLE_DEPTH = 6 * SHOP_GRID;
export const COUNTER_WIDTH = 4 * SHOP_GRID;
export const COUNTER_DEPTH = 2 * SHOP_GRID;
export const COUNTER_SLOT_SIZE = 2 * SHOP_GRID;
export const COUNTER_HEIGHT = .89;
/** Counter purchase prices (AUM2-CHG-176, CHG-180): standard 4×2 counter (2 slots) = 2,500 THB, compact 2×2 counter (1 slot) = 1,200 THB. */
export const COUNTER_PRICE_THB = 2_500;
export const COMPACT_COUNTER_PRICE_THB = 1_200;
/** Counters use the same 0.50%/day listed depreciation rate as tables, divided by the 1.5× life multiplier. */
export const COUNTER_DAILY_DEPRECIATION_RATE = 0.005 / DEPRECIATION_LIFE_MULTIPLIER;
const COUNTER_SLOT_OFFSETS = [0, COUNTER_SLOT_SIZE] as const;
export const WALL_HEIGHT = 1.12;
const EPSILON = 1e-6;

export function counterSlotCount(compact?: boolean): number {
  return compact ? 1 : 2;
}

export function counterPriceThb(compact?: boolean): number {
  return compact ? COMPACT_COUNTER_PRICE_THB : COUNTER_PRICE_THB;
}

export function counterOriginalPriceThb(counter: Pick<Shop40Counter | StoredShopCounter, 'compact' | 'originalPurchasePriceThb'>): number {
  return counter.originalPurchasePriceThb ?? counterPriceThb(counter.compact);
}

export function counterBookValueThb(counter: Pick<Shop40Counter | StoredShopCounter, 'compact' | 'bookValueThb'>): number {
  return counter.bookValueThb ?? counterPriceThb(counter.compact);
}

export function counterLimitOf(branch: Pick<Branch, 'marketArea'>): number {
  return shopSizeOf(branch.marketArea?.shopSizeSqm).counterLimit;
}

/** Small rear-counter/shelf items (24 models) are hidden from the new angled decoration mode until angled art arrives (AUM2-CHG-176). */
export function isDecorationHiddenFamily(family: EquipmentFamily): boolean {
  return SUPPORT_FAMILIES.includes(family);
}

/** Installation points shown in the new angled decoration mode (excludes the 24 small support/cash items for now). */
export function decorationPointsOf(branch: Pick<Branch, 'businessTypeId' | 'marketArea'>): readonly InstallPoint[] {
  return branchPointsOf(branch).filter(point => point.kind !== 'support' && point.kind !== 'cash');
}

export function shopGridBySize(shopSizeSqm?: number) {
  const size = shopSizeOf(shopSizeSqm);
  return {
    sqm: size.sqm, columns: size.gridColumns, rows: size.gridRows,
    width: size.gridColumns * SHOP_GRID, depth: size.gridRows * SHOP_GRID,
  };
}

export function shopGrid(branch: Pick<Branch, 'marketArea'>) {
  return shopGridBySize(branch.marketArea?.shopSizeSqm);
}

export function shopEntrance(grid: ReturnType<typeof shopGrid>): Footprint {
  const side = 3 * SHOP_GRID;
  return { x: grid.width - side, y: grid.depth - side, width: side, depth: side };
}

/** The saved position is the back-left corner of the occupied cells. */
export function gridSnap(value: number): number {
  return Math.round(value / SHOP_GRID) * SHOP_GRID;
}

function gridValue(value: number): boolean {
  return Number.isFinite(value) && Math.abs(value - gridSnap(value)) < EPSILON;
}

export function rotateSize(width: number, depth: number, quarterTurn?: boolean) {
  return quarterTurn ? { width: depth, depth: width } : { width, depth };
}

export function tableSize(quarterTurn?: boolean) {
  return rotateSize(TABLE_WIDTH, TABLE_DEPTH, quarterTurn);
}

export function counterSize(quarterTurn?: boolean, compact?: boolean) {
  return compact ? rotateSize(2 * SHOP_GRID, 2 * SHOP_GRID, quarterTurn)
    : rotateSize(COUNTER_WIDTH, COUNTER_DEPTH, quarterTurn);
}

export function equipmentFootprint(model?: string, quarterTurn?: boolean) {
  const equipment = model ? getEquipment(model) : undefined;
  const metrics = model ? equipmentSceneDimensions(EQUIPMENT_PROTOTYPE_ID[model]) : undefined;
  // The existing espresso sprites use a reduced scale. Reserve a realistic working
  // footprint for both compact and commercial machines on the counter.
  const scale = equipment?.family === 'espresso_machine' ? 1.65 : 1;
  const cells = (metres: number) => Math.max(SHOP_GRID, Math.ceil(metres / SHOP_GRID) * SHOP_GRID);
  return rotateSize(cells((metrics?.width ?? .38) * scale), cells((metrics?.depth ?? .30) * scale), quarterTurn);
}

export function equipmentDisplayScale(model: string): number {
  return getEquipment(model).family === 'espresso_machine' ? 1.65 : 1;
}


// Older saves refer to table slots. Lay those slots out in the new grid so the
// saved instance IDs, model values and seat counts carry forward.
const savedTableCells: Record<number, readonly (readonly [number, number])[]> = {
  24: [[0,5],[5,5],[10,5]],
  48: [[10,0],[15,0],[10,6],[15,6],[0,9],[5,9]],
  80: [[10,0],[15,0],[20,0],[10,6],[15,6],[20,6],[0,12],[5,12],[10,12],[15,12],[20,12],[5,6]],
};

function boundPosition(position: TablePlacement, grid: ReturnType<typeof shopGrid>, width: number, depth: number): TablePlacement {
  return {
    ...position,
    x: gridSnap(Math.max(0, Math.min(position.x, grid.width - width))),
    y: gridSnap(Math.max(0, Math.min(position.y, grid.depth - depth))),
  };
}

export function tablePosition(branch: Pick<Branch, 'marketArea'>, item: Pick<EquipmentInstance, 'pointId' | 'installed' | 'tablePlacement'>): TablePlacement | undefined {
  const index = Number(item.pointId?.match(/^table_(\d+)$/)?.[1]) - 1;
  if (!item.installed || !Number.isInteger(index)) return undefined;
  const grid = shopGrid(branch);
  const cell = savedTableCells[grid.sqm]?.[index];
  if (!cell) return undefined;
  const position = item.tablePlacement ?? { x: cell[0] * SHOP_GRID, y: cell[1] * SHOP_GRID };
  const { width, depth } = tableSize(position.quarterTurn);
  return boundPosition(position, grid, width, depth);
}

type Surface = Shop40EquipmentPlacement['surface'];

export function placementSurface(point: InstallPoint): Surface {
  return point.surface === 'wall' ? 'wall' : point.surface === 'floor' ? 'floor' : 'counter';
}

function legacyEquipmentPlacement(point: InstallPoint, branch: Branch): Shop40EquipmentPlacement {
  const surface = placementSurface(point);
  const points = branchPointsOf(branch).filter(other => other.kind !== 'table' && placementSurface(other) === surface);
  const index = points.findIndex(other => other.pointId === point.pointId);
  if (surface === 'counter') return { surface, counterId: `legacy-${Math.floor(index / 2)}`, slot: index % 2 };
  if (surface === 'wall') return { surface, slot: gridSnap(index * .8) };
  const grid = shopGrid(branch);
  const width = grid.sqm === 12 ? 13 : 8;
  const back = grid.sqm === 12 ? 2 : grid.sqm === 24 ? 3 : 5;
  return { surface, x: (index % width) * SHOP_GRID, y: Math.min(grid.rows - 2, back + Math.floor(index / width)) * SHOP_GRID };
}

export function equipmentPosition(branch: Branch, item: EquipmentInstance): Shop40EquipmentPlacement | undefined {
  if (!item.installed || tablePosition(branch, item)) return undefined;
  const point = branchPointsOf(branch).find(point => point.pointId === item.pointId);
  const position = item.shop40Placement;
  if (!position) return point && legacyEquipmentPlacement(point, branch);
  if (position.surface === 'wall') return { ...position, slot: gridSnap(position.slot) };
  if (position.x !== undefined && position.y !== undefined) return { ...position, x: gridSnap(position.x), y: gridSnap(position.y) };
  return position;
}

export function shopCounters(branch: Branch): readonly Shop40Counter[] {
  if (branch.shop40Counters) {
    const grid = shopGrid(branch);
    return branch.shop40Counters.map(counter => {
      const { width, depth } = counterSize(counter.quarterTurn, counter.compact);
      return { ...boundPosition(counter, grid, width, depth), id: counter.id };
    });
  }
  const used = new Set(branch.installedEquipment.flatMap(item => {
    const position = equipmentPosition(branch, item);
    return position?.surface === 'counter' ? [position.counterId] : [];
  }));
  const across = shopGrid(branch).sqm <= 24 ? 3 : 2;
  return [...used].map(id => {
    const index = Number(id.slice('legacy-'.length));
    return { id, x: index % across * COUNTER_WIDTH, y: Math.floor(index / across) * COUNTER_DEPTH };
  });
}

export interface Footprint extends TablePlacement {
  width: number;
  depth: number;
}

export function canPlaceOnShopFloor(branch: Branch, footprint: Footprint, ignored?: string): boolean {
  const { x, y, width, depth } = footprint;
  const grid = shopGrid(branch);
  if (!gridValue(x) || !gridValue(y) ||
    x < 0 || y < 0 || x + width > grid.width + EPSILON || y + depth > grid.depth + EPSILON) return false;
  const overlaps = (other: Footprint) => x < other.x + other.width - EPSILON && x + width > other.x + EPSILON &&
    y < other.y + other.depth - EPSILON && y + depth > other.y + EPSILON;
  if (overlaps(shopEntrance(grid))) return false;
  if (shopCounters(branch).some(counter => counter.id !== ignored &&
    overlaps({ ...counter, ...counterSize(counter.quarterTurn, counter.compact) }))) return false;
  return !branch.installedEquipment.some(item => {
    if (item.instanceId === ignored) return false;
    const table = tablePosition(branch, item);
    if (table) return overlaps({ ...table, ...tableSize(table.quarterTurn) });
    const position = equipmentPosition(branch, item);
    return position?.surface === 'floor' &&
      overlaps({ ...position, ...equipmentFootprint(item.equipmentId, position.quarterTurn) });
  });
}

export function canPlaceTable(branch: Branch, position: TablePlacement, ignoreInstanceId?: string): boolean {
  return canPlaceOnShopFloor(branch, { ...position, ...tableSize(position.quarterTurn) }, ignoreInstanceId);
}

type CounterPlacement = Extract<Shop40EquipmentPlacement, { surface: 'counter' }>;

function localCounterFootprint(position: CounterPlacement): Footprint | undefined {
  if (position.x !== undefined && position.y !== undefined) {
    return { x: position.x, y: position.y, width: COUNTER_SLOT_SIZE, depth: COUNTER_SLOT_SIZE };
  }
  const slotX = COUNTER_SLOT_OFFSETS[position.slot ?? -1];
  if (slotX === undefined) return undefined;
  return { x: slotX, y: 0, width: COUNTER_SLOT_SIZE, depth: COUNTER_SLOT_SIZE };
}

function isCounterSlotAligned(x: number, y: number): boolean {
  return (
    Number.isFinite(x) &&
    Number.isFinite(y) &&
    Math.abs(y) < EPSILON &&
    Math.abs(x - Math.round(x / COUNTER_SLOT_SIZE) * COUNTER_SLOT_SIZE) < EPSILON
  );
}

export function counterLocalPoint(counter: Shop40Counter, point: TablePlacement): TablePlacement {
  return counter.quarterTurn ? { x: point.y - counter.y, y: counterSize(false, counter.compact).depth - (point.x - counter.x) }
    : { x: point.x - counter.x, y: point.y - counter.y };
}

export function counterWorldFootprint(counter: Shop40Counter, placement: Footprint): Footprint {
  if (counter.quarterTurn) return {
    x: counter.x + counterSize(false, counter.compact).depth - placement.y - placement.depth, y: counter.y + placement.x,
    width: placement.depth, depth: placement.width,
  };
  return { ...placement, x: counter.x + placement.x, y: counter.y + placement.y };
}

export function shopEquipmentFootprint(branch: Branch, placement: Shop40EquipmentPlacement, model?: string) {
  if (placement.surface === 'floor') return { ...placement, ...equipmentFootprint(model, placement.quarterTurn), z: 0 };
  if (placement.surface === 'wall') {
    const { width } = equipmentFootprint(model);
    return {
      x: placement.quarterTurn ? 0 : placement.slot, y: placement.quarterTurn ? placement.slot : 0,
      width: placement.quarterTurn ? SHOP_GRID : width, depth: placement.quarterTurn ? width : SHOP_GRID, z: WALL_HEIGHT,
    };
  }
  const counter = shopCounters(branch).find(counter => counter.id === placement.counterId);
  const local = localCounterFootprint(placement);
  return counter && local ? { ...counterWorldFootprint(counter, local), z: COUNTER_HEIGHT + .01 } : undefined;
}

export function canSetShopEquipment(
  branch: Branch, position: Shop40EquipmentPlacement, ignoreInstanceId?: string, model?: string,
): boolean {
  const equipmentId = model ?? branch.installedEquipment.find(item => item.instanceId === ignoreInstanceId)?.equipmentId;
  if (position.surface === 'floor') {
    return canPlaceOnShopFloor(branch, { ...position, ...equipmentFootprint(equipmentId, position.quarterTurn) }, ignoreInstanceId);
  }
  if (position.surface === 'counter') {
    const counter = shopCounters(branch).find(counter => counter.id === position.counterId);
    if (!counter) return false;
    const top = counterSize(false, counter.compact);
    const footprint = localCounterFootprint(position);
    if (!footprint || !isCounterSlotAligned(footprint.x, footprint.y) ||
      footprint.x < 0 || footprint.y < 0 || footprint.x + footprint.width > top.width + EPSILON ||
      footprint.y + footprint.depth > top.depth + EPSILON) return false;
    return !branch.installedEquipment.some(item => {
      if (item.instanceId === ignoreInstanceId) return false;
      const other = equipmentPosition(branch, item);
      if (other?.surface !== 'counter' || other.counterId !== position.counterId) return false;
      const cell = localCounterFootprint(other);
      return cell && footprint.x < cell.x + cell.width - EPSILON && footprint.x + footprint.width > cell.x + EPSILON &&
        footprint.y < cell.y + cell.depth - EPSILON && footprint.y + footprint.depth > cell.y + EPSILON;
    });
  }
  const { width } = equipmentFootprint(equipmentId);
  const grid = shopGrid(branch);
  const length = position.quarterTurn ? grid.depth : grid.width;
  if (!gridValue(position.slot) || position.slot < 0 || position.slot + width > length + EPSILON) return false;
  return !branch.installedEquipment.some(item => {
    if (item.instanceId === ignoreInstanceId) return false;
    const other = equipmentPosition(branch, item);
    return other?.surface === 'wall' && Boolean(other.quarterTurn) === Boolean(position.quarterTurn) &&
      position.slot < other.slot + equipmentFootprint(item.equipmentId).width - EPSILON && position.slot + width > other.slot + EPSILON;
  });
}

export function equipmentOnCounter(branch: Branch, counterId: string): EquipmentInstance[] {
  return branch.installedEquipment.filter(item => {
    if (!item.installed) return false;
    const pos = equipmentPosition(branch, item);
    return pos?.surface === 'counter' && pos.counterId === counterId;
  });
}

export function counterHasEquipment(branch: Branch, counterId: string): boolean {
  return equipmentOnCounter(branch, counterId).length > 0;
}

export type ShopLayoutCategory = 'structure' | 'table' | Surface;

export function shopCategoryQuota(branch: Branch, category: ShopLayoutCategory): { used: number; limit: number } {
  if (category === 'structure') {
    return { used: shopCounters(branch).length, limit: counterLimitOf(branch) };
  }
  const points = decorationPointsOf(branch).filter(point =>
    category === 'table' ? point.kind === 'table' : point.kind !== 'table' && placementSurface(point) === category,
  );
  const pointIds = new Set(points.map(point => point.pointId));
  const used = branch.installedEquipment.filter(item => item.installed && item.pointId != null && pointIds.has(item.pointId)).length;
  return { used, limit: points.length };
}

export function shopEquipmentSlot(branch: Branch, equipmentId: string, surface: Surface): InstallPoint | undefined {
  const family = getEquipment(equipmentId).family;
  const used = new Set(branch.installedEquipment.filter(item => item.installed).map(item => item.pointId));
  return branchPointsOf(branch).find(point => placementSurface(point) === surface &&
    point.families.includes(family) && !used.has(point.pointId));
}

export function moveShopTable(input: GameState, instanceId: string, position: TablePlacement): GameState {
  const item = input.branch.installedEquipment.find(item => item.instanceId === instanceId);
  if (!item?.pointId || !tablePosition(input.branch, item) ||
    !branchPointsOf(input.branch).some(point => point.kind === 'table' && point.pointId === item.pointId) ||
    !canPlaceTable(input.branch, position, instanceId)) return input;
  const state = cloneState(input);
  state.branch.installedEquipment.find(item => item.instanceId === instanceId)!.tablePlacement = { ...position };
  return state;
}

export function setShopCounter(input: GameState, position: Omit<Shop40Counter, 'id'>, id?: string): GameState {
  const allCounters = shopCounters(input.branch);
  const existing = id ? allCounters.find(counter => counter.id === id) : undefined;
  if (id && !existing) return input;
  if (!id && allCounters.length >= counterLimitOf(input.branch)) return input;
  const compact = existing ? existing.compact : position.compact;
  if (!canPlaceOnShopFloor(input.branch, { ...position, ...counterSize(position.quarterTurn, compact) }, id)) return input;
  const state = cloneState(input);
  const counters = shopCounters(state.branch).filter(counter => counter.id !== id);
  const { x, y, quarterTurn } = position;
  const accounting = existing
    ? {
        ...(existing.originalPurchasePriceThb != null ? { originalPurchasePriceThb: existing.originalPurchasePriceThb } : {}),
        ...(existing.bookValueThb != null ? { bookValueThb: existing.bookValueThb } : {}),
        ...(existing.accumulatedDepreciationThb != null ? { accumulatedDepreciationThb: existing.accumulatedDepreciationThb } : {}),
      }
    : {
        originalPurchasePriceThb: position.originalPurchasePriceThb ?? counterPriceThb(compact),
        bookValueThb: position.bookValueThb ?? counterPriceThb(compact),
        accumulatedDepreciationThb: position.accumulatedDepreciationThb ?? 0,
      };
  state.branch.shop40Counters = [...counters, {
    x, y, ...(quarterTurn ? { quarterTurn } : {}), ...(compact ? { compact } : {}), ...accounting, id: id ?? takeId(state, 'counter'),
  }];
  return state;
}

export function moveShopEquipment(input: GameState, instanceId: string, position: Shop40EquipmentPlacement): GameState {
  const item = input.branch.installedEquipment.find(item => item.instanceId === instanceId);
  const point = branchPointsOf(input.branch).find(point => point.pointId === item?.pointId);
  if (!item?.installed || !point || point.kind === 'table' || placementSurface(point) !== position.surface ||
    !canSetShopEquipment(input.branch, position, instanceId)) return input;
  const state = cloneState(input);
  state.branch.shop40Counters = [...shopCounters(state.branch)];
  state.branch.installedEquipment.find(item => item.instanceId === instanceId)!.shop40Placement = { ...position };
  return state;
}

export function equipmentAnchor(branch: Branch, position: Shop40EquipmentPlacement, model?: string): [number, number, number] | undefined {
  const footprint = shopEquipmentFootprint(branch, position, model);
  if (!footprint) return undefined;
  const { x, y, width, depth, z } = footprint;
  if (position.surface === 'wall') return position.quarterTurn ? [.04, y + depth / 2, z] : [x + width / 2, .04, z];
  return [x + width / 2, y + depth / 2, z];
}
