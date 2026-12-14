import layoutFile from '../../data/shop_layouts.json';
import pictureFile from '../../data/equipment_pictures.json';
import { businessOf } from './businesses';
import { REAR_COUNTER_FAMILIES, SHELF_FAMILIES, type EquipmentFamily } from './equipment';
import { shopSizeOf } from './marketAreas';

/**
 * Install points per shop size (AUM2-CHG-168, Aum 2026-12-07): the positions Aum locked on the redrawn scenes are in
 * data/shop_layouts.json, one list per size (10 / 20 / 40 / 80 m²), the same for every business. What a point takes
 * depends on its kind and the business:
 * - counter: the business's counter machines and extras (grill, espresso machine, blender, juicer, shaver, foam mixer,
 *   toaster, mortar); the number of machines is not capped, every machine still needs an operator to work
 * - support (kitchen-counter slots kept for small items, 20 / 40 / 80 m²: 1 / 2 / 2) and cash (3 on the cash counter):
 *   the small items that make the shop work better (scale, queue caller, order tablet, fan, open sign, award,
 *   lucky cat, plant)
 * - stove: gas stoves, only in businesses that cook on one (the point is not shown otherwise); likewise a business
 *   whose only machine is the stove (boxed meal, made-to-order) has no kitchen-counter points
 * - fridge / dry: one fridge and one storage cabinet in every size
 * - dish_rack, dishwasher, table: only where the branch sells dine-in
 * Every point is open from the start (the Shop Upgrade was removed, AUM2-CHG-155).
 */
export type SurfaceType = 'counter' | 'shelf' | 'floor' | 'wall';
export type PointKind = 'counter' | 'support' | 'cash' | 'stove' | 'fridge' | 'dry' | 'dish_rack' | 'dishwasher' | 'table';
/** Which side of the item faces the camera: front = its control side, left / right = its front turned that way. */
export type ItemFace = 'front' | 'back' | 'left' | 'right';

export interface InstallPoint {
  pointId: string;
  /** Order of the point in its shop size. */
  number: number;
  kind: PointKind;
  surface: SurfaceType;
  families: readonly EquipmentFamily[];
  /** Slot footprint on its surface: [x0, x1, y0, y1] in % of scene width / height. */
  box: readonly [number, number, number, number];
  face: ItemFace;
  /** Where the item stands in its box from back to front (front / back faces): centre, against the back, the front edge, or hung (top). */
  anchor: 'center' | 'back' | 'front' | 'wall' | 'top';
  /** Across the box: centred, or against the wall (side faces of floor items). */
  align: 'center' | 'wall';
}

interface LayoutPoint {
  id: string;
  kind: PointKind;
  box: [number, number, number, number];
  face: ItemFace;
  anchor: InstallPoint['anchor'];
  align: InstallPoint['align'];
}
interface ShopLayout {
  shopSizeSqm: number;
  /** Scene pixels (of 2400) per metre across. */
  pxPerMetre: number;
  /** Scene height % per metre of floor depth (measured from the 30 cm tiles). */
  floorDepthPctPerMetre: number;
  points: LayoutPoint[];
}

const LAYOUTS = (layoutFile as unknown as { sizes: ShopLayout[] }).sizes;

export function shopLayoutOf(shopSizeSqm: number | undefined): ShopLayout {
  return LAYOUTS.find((l) => l.shopSizeSqm === shopSizeOf(shopSizeSqm).legacySqm) ?? LAYOUTS[0];
}

/** Small items that make the shop work better: the support slots and the cash counter take them. */
export const SUPPORT_FAMILIES: readonly EquipmentFamily[] = [...REAR_COUNTER_FAMILIES, ...SHELF_FAMILIES];
export const DINE_IN_POINT_KINDS: readonly PointKind[] = ['dish_rack', 'dishwasher', 'table'];

/** Families the kitchen-counter points of a business take: its production machines except the stove, and its extras. */
export function counterFamiliesOf(businessTypeId: string | undefined): readonly EquipmentFamily[] {
  const def = businessOf(businessTypeId);
  const families = [...def.productionFamilies.filter((f) => f !== 'stove'), ...def.shop.counterExtraFamilies] as EquipmentFamily[];
  return [...new Set(families)];
}

function familiesOf(kind: PointKind, businessTypeId: string | undefined): readonly EquipmentFamily[] {
  switch (kind) {
    case 'counter':
      return counterFamiliesOf(businessTypeId);
    case 'support':
    case 'cash':
      return SUPPORT_FAMILIES;
    case 'stove':
      return ['stove'];
    case 'fridge':
      return ['fridge'];
    case 'dry':
      return ['dry_cabinet'];
    case 'dish_rack':
      return ['dish_set'];
    case 'dishwasher':
      return ['dishwasher'];
    case 'table':
      return ['table'];
  }
}

const SURFACE: Record<PointKind, SurfaceType> = {
  counter: 'counter',
  support: 'counter',
  cash: 'counter',
  stove: 'floor',
  fridge: 'floor',
  dry: 'floor',
  dish_rack: 'wall',
  dishwasher: 'floor',
  table: 'floor',
};

const POINTS_CACHE = new Map<string, readonly InstallPoint[]>();

/** Every point of a shop size for a business, dine-in ones included; stove points only when the business cooks on a stove. */
function allPointsOf(businessTypeId: string | undefined, shopSizeSqm: number | undefined): readonly InstallPoint[] {
  const def = businessOf(businessTypeId);
  const layout = shopLayoutOf(shopSizeSqm);
  const key = `${def.businessTypeId}:${layout.shopSizeSqm}`;
  let points = POINTS_CACHE.get(key);
  if (!points) {
    const usesStove = def.productionFamilies.includes('stove');
    // A kitchen counter takes nothing in a business that only cooks on stoves (boxed meal, made-to-order): not shown.
    const counterFamilies = counterFamiliesOf(def.businessTypeId);
    points = layout.points
      .filter((p) => (p.kind !== 'stove' || usesStove) && (p.kind !== 'counter' || counterFamilies.length > 0))
      .map((p, i) => ({
        pointId: p.id,
        number: i + 1,
        kind: p.kind,
        surface: SURFACE[p.kind],
        families: familiesOf(p.kind, def.businessTypeId),
        box: p.box,
        face: p.face,
        anchor: p.anchor,
        align: p.align,
      }));
    POINTS_CACHE.set(key, points);
  }
  return points;
}

/** The shop points of a business in a shop size: kitchen, cash counter, fridge and cabinet (no dine-in points). */
export function shopPointsOf(businessTypeId: string | undefined, shopSizeSqm?: number): readonly InstallPoint[] {
  return allPointsOf(businessTypeId, shopSizeSqm).filter((p) => !DINE_IN_POINT_KINDS.includes(p.kind));
}

/** The table points of a shop size: 0 / 3 / 6 / 12 for 10 / 20 / 40 / 80 m². */
export function tablePointsOf(shopSizeSqm: number | undefined): readonly InstallPoint[] {
  return allPointsOf(undefined, shopSizeSqm).filter((p) => p.kind === 'table');
}

/** The dish rack and dishwasher points of a shop size (20 / 40 / 80 m²); both are needed to seat anyone. */
export function dineInWarePointsOf(shopSizeSqm: number | undefined): readonly InstallPoint[] {
  return allPointsOf(undefined, shopSizeSqm).filter((p) => p.kind === 'dish_rack' || p.kind === 'dishwasher');
}

/** Families a branch must have working (installed, Book Value above 0) before it can seat anyone. */
export const DINE_IN_WARE_FAMILIES: readonly EquipmentFamily[] = ['dish_set', 'dishwasher'];

type BranchLike = { businessTypeId?: string; marketArea?: { shopSizeSqm?: number } | null };

/** Whether a branch sells dine-in: a Dine-in business in a shop size that has seating (20 / 40 / 80 m², Aum 2026-12-06). */
export function sellsDineIn(branch: BranchLike): boolean {
  return businessOf(branch.businessTypeId).serviceStyle === 'dine_in' && shopSizeOf(branch.marketArea?.shopSizeSqm).serviceStyle === 'dine_in';
}

/**
 * Every installation point of a branch: the shop points of its business and size, plus the dish rack, dishwasher and
 * table points when the branch sells dine-in.
 */
export function branchPointsOf(branch: BranchLike): readonly InstallPoint[] {
  const all = allPointsOf(branch.businessTypeId, branch.marketArea?.shopSizeSqm);
  return sellsDineIn(branch) ? all : all.filter((p) => !DINE_IN_POINT_KINDS.includes(p.kind));
}

/** 2D shop scene size: 20:9, one scene per shop size, 2400 × 1080 px WebP so Decoration Mode stays sharp at full screen height (AUM2-CHG-153). */
export const SHOP_SCENE_WIDTH_PX = 2400;
export const SHOP_SCENE_HEIGHT_PX = 1080;

/** Central Inventory Bag starting capacity (file 02 "Central Inventory Bag"). */
export const CENTRAL_BAG_START_SLOTS = 50;

interface PictureMetrics {
  metresPerPx: number;
  /** Width and height in pixels of each side the game has. */
  sides: Partial<Record<ItemFace, [number, number]>>;
  depthFrontM: number;
  depthSideM: number;
}
const PICTURES = (pictureFile as unknown as { models: Record<string, PictureMetrics> }).models;

/** Picture file of a model seen from one side (tables have one picture); undefined when Aum has not drawn it yet. */
export function equipmentPicture(prototypeId: string, face: ItemFace = 'front'): string | undefined {
  const m = PICTURES[prototypeId];
  if (!m) return undefined;
  const side = m.sides[face] ? face : 'front';
  return m.sides[side] ? `catalog/equipment/${prototypeId}-${side}.webp` : undefined;
}

/** Physical dimensions of the reference art, before applying the display camera. */
export function equipmentSceneDimensions(prototypeId: string, face: ItemFace = 'front') {
  const metrics = PICTURES[prototypeId];
  if (!metrics) return undefined;
  const front = metrics.sides.front ?? metrics.sides.back ?? metrics.sides.left ?? metrics.sides.right;
  if (!front) return undefined;
  const side = metrics.sides[face] ?? front;
  return {
    width: front[0] * metrics.metresPerPx,
    depth: metrics.depthFrontM,
    height: side[1] * metrics.metresPerPx,
    imageWidth: side[0] * metrics.metresPerPx,
    hasRequestedFace: Boolean(metrics.sides[face]),
  };
}

/** Where an item's picture goes in the scene, in % of scene width / height; `feet` (its front edge) orders drawing. */
export interface ItemPlacement {
  picture: string;
  left: number;
  top: number;
  width: number;
  height: number;
  feet: number;
}

/**
 * Place a model's picture at a point at real size (AUM2-CHG-168): metres per picture pixel × scene pixels per metre of
 * the shop size; it stands on its surface by its floor depth and sits in the middle of its slot (Aum 2026-12-07),
 * floor items against the wall.
 */
export function itemPlacement(point: InstallPoint, prototypeId: string, shopSizeSqm: number | undefined): ItemPlacement | null {
  const m = PICTURES[prototypeId];
  const picture = equipmentPicture(prototypeId, point.face);
  if (!m || !picture) return null;
  const size = m.sides[point.face] ?? m.sides.front!;
  const layout = shopLayoutOf(shopSizeSqm);
  const k = layout.floorDepthPctPerMetre;
  const width = (size[0] * m.metresPerPx * layout.pxPerMetre * 100) / SHOP_SCENE_WIDTH_PX;
  const height = (size[1] * m.metresPerPx * layout.pxPerMetre * 100) / SHOP_SCENE_HEIGHT_PX;
  const [x0, x1, y0, y1] = point.box;
  const cx = (x0 + x1) / 2;
  let feet: number;
  let left = cx - width / 2;
  if (point.face === 'front' || point.face === 'back') {
    const d = m.depthFrontM * k;
    if (point.anchor === 'top') feet = y0 + height;
    else if (point.anchor === 'wall' || point.anchor === 'front') feet = y1;
    else if (point.anchor === 'back') feet = y0 + d;
    else feet = (y0 + y1) / 2 + d / 2;
  } else {
    feet = (y0 + y1) / 2 + (m.depthSideM * k) / 2;
    if (point.align === 'wall') left = point.face === 'right' ? x0 : x1 - width;
  }
  return { picture, left, top: feet - height, width, height, feet };
}
