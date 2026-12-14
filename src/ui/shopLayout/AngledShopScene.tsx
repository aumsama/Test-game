import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  branchPointsOf,
  EQUIPMENT_CATALOG,
  EQUIPMENT_PROTOTYPE_ID,
  getEquipment,
  itemPlacement,
  shopThemeOf,
  type EquipmentModel,
  type ShopThemeId,
} from '../../config';
import { content } from '../../content';
import { equipmentPicture, equipmentSceneDimensions } from '../../config/shopTemplate';
import {
  buyAndInstallAtPoint,
  buyShopCounter,
  CounterError,
  counterLimitOf,
  counterOriginalPriceThb,
  counterSalePriceThb,
  currentShopThemeId,
  equipmentSalePriceThb,
  InstallError,
  InstallFromBagError,
  installFromBagAtPoint,
  placeStoredCounter,
  SellError,
  sellEquipment,
  sellShopCounter,
  StoreEquipmentError,
  storeInstalledEquipment,
  storeShopCounter,
} from '../../engine';
import {
  canPlaceOnShopFloor,
  canPlaceTable,
  canSetShopEquipment,
  COUNTER_HEIGHT,
  COUNTER_SLOT_SIZE,
  counterBookValueThb,
  counterLocalPoint,
  counterPriceThb,
  counterSize,
  counterSlotCount,
  decorationPointsOf,
  equipmentAnchor,
  equipmentDisplayScale,
  equipmentFootprint,
  equipmentPosition,
  gridSnap,
  moveShopEquipment,
  moveShopTable,
  placementSurface,
  setShopCounter,
  shopCategoryQuota,
  shopCounters,
  shopEquipmentFootprint,
  shopEquipmentSlot,
  shopGridBySize,
  SHOP_GRID,
  tablePosition,
  tableSize,
  WALL_HEIGHT,
} from '../../engine/tablePlacement';
import type { GameState, Shop40EquipmentPlacement } from '../../state/gameState';
import type { ShopSceneProps } from '../components/ShopScene';
import { GameImage } from '../components/GameImage';
import { paintIcon, paintScene, projection, sceneBounds, type DrawTable, type FloorPreview } from './scene';

type Surface = Shop40EquipmentPlacement['surface'];
const COMPACT_COUNTER_ID = 'counter_compact';
type Category = 'structure' | 'table' | Surface | 'bag';
type Item = {
  kind: 'table' | 'counter' | 'equipment';
  model: string;
  id?: string;
  fromBagId?: string;
  surface?: Surface;
  quarterTurn?: boolean;
};
type Target = { image: FloorPreview; item: Item; equipment?: Shop40EquipmentPlacement };
type Point = { x: number; y: number };
type Camera = Point & { zoom: number };
type PointerGesture =
  | {
      kind: 'item' | 'pending' | 'pan';
      pointerId: number;
      start: Point;
      camera: Camera;
      started: boolean;
      item?: Item;
      offset?: Point;
    }
  | { kind: 'pinch'; distance: number; zoom: number; focus: Point };

interface CatalogCardEntry {
  key: string;
  name: string;
  priceThb: number | null;
  bookValueThb?: number;
  fromBag: boolean;
  primarySpec: string;
  secondarySpec?: string;
  sizeLabel: string;
  quotaFull: boolean;
  cantAfford: boolean;
  item: Item;
}

const START_ZOOM = 1.6;
const MAX_ZOOM = 3.5;
const dragThreshold = 6;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function TableIcon({ model, quarterTurn, themeId }: { model: string; quarterTurn?: boolean; themeId?: ShopThemeId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    ctx.resetTransform();
    ctx.clearRect(0, 0, 96, 96);
    paintIcon(ctx, model, quarterTurn, themeId);
  }, [model, quarterTurn, themeId]);
  return <canvas ref={canvas} width={96} height={96} aria-hidden="true" />;
}

function visibleTables(state: GameState): DrawTable[] {
  return state.branch.installedEquipment.flatMap((item) => {
    const position = tablePosition(state.branch, item);
    return position ? [{ ...position, id: item.instanceId, model: item.equipmentId }] : [];
  });
}

function modelSpecLines(model: EquipmentModel): { primary: string; secondary?: string } {
  const t = content.equipment;
  let primary = '';
  if (model.family === 'table') {
    primary = t.shopLayoutTableSpec(model.seats ?? 6);
  } else if (model.capacitySetsPerHour != null) {
    primary =
      model.family === 'stove'
        ? t.capacityBoxes(model.capacitySetsPerHour)
        : model.family === 'blender'
          ? t.capacityCups(model.capacitySetsPerHour)
          : model.family === 'espresso_machine'
            ? t.capacityEspresso(model.capacitySetsPerHour)
            : model.family === 'mortar'
              ? t.capacityMortar(model.capacitySetsPerHour)
              : model.family === 'shaver'
                ? t.capacityBingsu(model.capacitySetsPerHour)
                : model.family === 'juicer'
                  ? t.capacityColdPress(model.capacitySetsPerHour)
                  : t.capacitySets(model.capacitySetsPerHour);
  } else if (model.capacityKgEq != null) {
    primary = t.capacityKg(model.capacityKgEq);
  } else if (model.family === 'dish_set') {
    primary = t.shopLayoutDishSetSpec;
  } else if (model.family === 'toaster') {
    primary = t.shopLayoutToasterSpec;
  } else if (model.family === 'foam_mixer') {
    primary = t.shopLayoutFoamMixerSpec;
  }

  const secondaryParts: string[] = [];
  if (model.freshStorageDurationDays != null) secondaryParts.push(t.freshDays(model.freshStorageDurationDays));
  if ((model.operatorsPerUnit ?? 1) > 1) secondaryParts.push(t.needsOperators(model.operatorsPerUnit ?? 1));
  if (model.foodBonus) secondaryParts.push(t.foodBonus(model.foodBonus));
  if (model.fuelCostThbPerHour > 0) secondaryParts.push(t.fuelHour(model.fuelCostThbPerHour));
  if (model.electricityUnitsPerHour > 0) secondaryParts.push(t.electricHour(model.electricityUnitsPerHour));
  if (model.waterUnitsPerHour > 0) secondaryParts.push(t.waterHour(model.waterUnitsPerHour).trim());

  if (!primary && secondaryParts.length > 0) {
    primary = secondaryParts.shift()!;
  }
  return {
    primary,
    secondary: secondaryParts.length > 0 ? secondaryParts.join(' · ') : undefined,
  };
}

export function AngledShopScene({
  state,
  interactive,
  showItems = true,
  initialCategory,
  onRoomChange,
  onOpenTheme,
  themeOpen = false,
}: ShopSceneProps) {
  const t = content.equipment;
  const shopSizeSqm = state.branch.marketArea?.shopSizeSqm;
  const grid = useMemo(() => shopGridBySize(shopSizeSqm), [shopSizeSqm]);
  const bounds = useMemo(() => sceneBounds(grid), [grid]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const fittedViewport = useRef<{ width: number; visibleHeight: number; base: number } | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<PointerGesture | null>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [camera, setCamera] = useState<Camera>({ zoom: interactive ? START_ZOOM : 1, x: 0, y: 0 });
  const [dragTarget, setDragTarget] = useState<Target | null>(null);
  const [pending, setPending] = useState<Target | null>(null);
  const [selected, setSelected] = useState<Item | null>(null);
  const [moving, setMoving] = useState<string | undefined>();
  const [toast, setToast] = useState('');
  const [confirmSell, setConfirmSell] = useState<{ item: Item; name: string; priceThb: number } | null>(null);

  const tables = showItems ? visibleTables(state) : [];
  const counters = shopCounters(state.branch);
  const allPoints = branchPointsOf(state.branch);
  const points = decorationPointsOf(state.branch);
  const counterLimit = counterLimitOf(state.branch);
  const themeId = currentShopThemeId(state);
  const themePalette = shopThemeOf(themeId).palette;

  function itemSize(item: Item) {
    if (item.kind === 'counter') return counterSize(item.quarterTurn, item.model === COMPACT_COUNTER_ID);
    if (item.kind === 'table') return tableSize(item.quarterTurn);
    if (item.surface === 'counter') return { width: COUNTER_SLOT_SIZE, depth: COUNTER_SLOT_SIZE };
    return equipmentFootprint(item.model, item.quarterTurn);
  }

  function itemCellsShort(item: Item): string {
    const { width, depth } = itemSize(item);
    return t.shopLayoutCellsShort(Math.round(width / SHOP_GRID), Math.round(depth / SHOP_GRID));
  }

  function itemName(item: Item): string {
    if (item.kind === 'counter') {
      return item.model === COMPACT_COUNTER_ID ? t.shopLayoutCompactCounter : t.shopLayoutCounter;
    }
    return t.names[item.model];
  }

  function itemSpecs(item: Item): { primary: string; secondary?: string } {
    if (item.kind === 'counter') {
      return { primary: t.shopLayoutCounterSpec(counterSlotCount(item.model === COMPACT_COUNTER_ID)) };
    }
    return modelSpecLines(getEquipment(item.model));
  }

  const bagCards: CatalogCardEntry[] = [
    ...(state.centralBag.counters ?? []).map((counter) => {
      const item: Item = {
        kind: 'counter',
        model: counter.compact ? COMPACT_COUNTER_ID : 'counter',
        fromBagId: counter.id,
      };
      return {
        key: `bag-counter:${counter.id}`,
        name: counter.compact ? t.shopLayoutCompactCounter : t.shopLayoutCounter,
        priceThb: null,
        bookValueThb: counter.bookValueThb,
        fromBag: true,
        primarySpec: t.shopLayoutCounterSpec(counterSlotCount(counter.compact)),
        sizeLabel: itemCellsShort(item),
        quotaFull: counters.length >= counterLimit,
        cantAfford: false,
        item,
      };
    }),
    ...state.centralBag.equipment.flatMap((eq) => {
      const model = getEquipment(eq.equipmentId);
      const match = points.find((p) => p.families.includes(model.family));
      if (!match) return [];
      const surface = match.kind === 'table' ? undefined : placementSurface(match);
      const item: Item = {
        kind: match.kind === 'table' ? 'table' : 'equipment',
        model: eq.equipmentId,
        fromBagId: eq.instanceId,
        surface,
      };
      const specs = modelSpecLines(model);
      const slotFree = Boolean(shopEquipmentSlot(state.branch, eq.equipmentId, surface ?? 'floor'));
      return [
        {
          key: `bag-eq:${eq.instanceId}`,
          name: t.names[eq.equipmentId],
          priceThb: null,
          bookValueThb: eq.bookValueThb,
          fromBag: true,
          primarySpec: specs.primary,
          secondarySpec: specs.secondary,
          sizeLabel: itemCellsShort(item),
          quotaFull: !slotFree,
          cantAfford: false,
          item,
        },
      ];
    }),
  ];

  const categories: Category[] = [
    'structure',
    ...(points.some((point) => point.kind === 'table') ? (['table'] as const) : []),
    ...(['counter', 'floor', 'wall'] as const).filter((surface) =>
      points.some((point) => point.kind !== 'table' && placementSurface(point) === surface),
    ),
    ...(bagCards.length > 0 ? (['bag'] as const) : []),
  ];

  const [rawCategory, setCategory] = useState<Category>(() =>
    initialCategory ?? (points.some((point) => point.kind === 'table') ? 'table' : 'structure'),
  );
  const category: Category = categories.includes(rawCategory) ? rawCategory : categories[0];

  const categoryCards: CatalogCardEntry[] = useMemo(() => {
    if (category === 'bag') return bagCards;
    if (category === 'structure') {
      const full = counters.length >= counterLimit;
      const defs = [
        { model: 'counter', name: t.shopLayoutCounter, compact: false },
        { model: COMPACT_COUNTER_ID, name: t.shopLayoutCompactCounter, compact: true },
      ];
      return defs.map((def) => {
        const price = counterPriceThb(def.compact);
        const item: Item = { kind: 'counter', model: def.model };
        return {
          key: `counter:${def.model}`,
          name: def.name,
          priceThb: price,
          fromBag: false,
          primarySpec: t.shopLayoutCounterSpec(counterSlotCount(def.compact)),
          sizeLabel: itemCellsShort(item),
          quotaFull: full,
          cantAfford: state.cashThb < price,
          item,
        };
      });
    }
    const catPoints =
      category === 'table'
        ? points.filter((p) => p.kind === 'table')
        : points.filter((p) => p.kind !== 'table' && placementSurface(p) === category);
    const models = Object.values(EQUIPMENT_CATALOG).filter((m) =>
      catPoints.some((p) => p.families.includes(m.family)),
    );
    return models.map((m) => {
      const surface = category === 'table' ? undefined : category;
      const item: Item = {
        kind: category === 'table' ? 'table' : 'equipment',
        model: m.equipmentId,
        surface,
      };
      const specs = modelSpecLines(m);
      const slotFree = Boolean(shopEquipmentSlot(state.branch, m.equipmentId, surface ?? 'floor'));
      return {
        key: `model:${m.equipmentId}`,
        name: t.names[m.equipmentId],
        priceThb: m.purchasePriceThb,
        fromBag: false,
        primarySpec: specs.primary,
        secondarySpec: specs.secondary,
        sizeLabel: itemCellsShort(item),
        quotaFull: !slotFree,
        cantAfford: state.cashThb < m.purchasePriceThb,
        item,
      };
    });
  }, [category, bagCards, counters.length, counterLimit, points, state.branch, state.cashThb, t]);

  const activeTarget = dragTarget ?? pending;

  const installed = showItems
    ? state.branch.installedEquipment.flatMap((item) => {
        const placement = equipmentPosition(state.branch, item);
        const movingCounter =
          activeTarget?.item.kind === 'counter' && activeTarget.item.id && activeTarget.image.valid
            ? activeTarget.item.id
            : null;
        const displayed =
          movingCounter && activeTarget
            ? {
                ...state.branch,
                shop40Counters: counters.map((counter) =>
                  counter.id === movingCounter
                    ? {
                        ...counter,
                        x: activeTarget.image.x,
                        y: activeTarget.image.y,
                        quarterTurn: activeTarget.item.quarterTurn,
                      }
                    : counter,
                ),
              }
            : state.branch;
        const anchor = placement && equipmentAnchor(displayed, placement, item.equipmentId);
        const point = allPoints.find((point) => point.pointId === item.pointId);
        return placement && anchor && point ? [{ item, placement, anchor, point }] : [];
      })
    : [];

  // In Decoration Mode the bottom dock floats over a full-height viewport so mode/tab changes never resize
  // the viewport or shift the room. Reserve a fixed bottom band only for initial framing and bounds centering.
  const bottomReserve = interactive ? Math.min(240, Math.round(size.height * 0.33)) : 0;
  const visibleHeight = Math.max(120, size.height - bottomReserve);
  const centerY = visibleHeight / 2;

  const base =
    size.width && size.height
      ? Math.min(
          (size.width - 14) / (bounds.right - bounds.left),
          (visibleHeight - 12) / (bounds.bottom - bounds.top),
        )
      : 0;
  const scale = base * camera.zoom;

  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!base) return;
    const previous = fittedViewport.current;
    fittedViewport.current = { width: size.width, visibleHeight, base };
    setCamera((before) => {
      const zoom = before.zoom;
      const focus =
        zoom === 1
          ? [(bounds.left + bounds.right) / 2, (bounds.top + bounds.bottom) / 2]
          : previous
            ? [
                (previous.width / 2 - before.x) / (previous.base * zoom),
                (previous.visibleHeight / 2 - before.y) / (previous.base * zoom),
              ]
            : projection.project(grid.width * 0.56, grid.depth * 0.48);
      return { zoom, x: size.width / 2 - focus[0] * base * zoom, y: centerY - focus[1] * base * zoom };
    });
  }, [base, size.width, visibleHeight, centerY, bounds, grid]);

  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || !scale) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    const width = Math.round(size.width * ratio);
    const height = Math.round(size.height * ratio);
    if (el.width !== width || el.height !== height) {
      el.width = width;
      el.height = height;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);
    ctx.translate(camera.x, camera.y);
    ctx.scale(scale, scale);
    paintScene(ctx, grid, tables, {
      preview: activeTarget?.image ?? null,
      moving,
      counters,
      selected: selected ? selectedFootprint(selected) : null,
      themeId,
    });
  });

  function bounded(next: Camera): Camera {
    const zoomed = next.zoom * base;
    if (next.zoom === 1)
      return {
        zoom: 1,
        x: size.width / 2 - ((bounds.left + bounds.right) / 2) * base,
        y: centerY - ((bounds.top + bounds.bottom) / 2) * base,
      };
    return {
      zoom: next.zoom,
      x: clamp(next.x, size.width / 2 - bounds.right * zoomed, size.width / 2 - bounds.left * zoomed),
      y: clamp(next.y, centerY - bounds.bottom * zoomed, centerY - bounds.top * zoomed),
    };
  }

  function zoomBy(factor: number) {
    setCamera((before) => {
      const zoom = clamp(before.zoom * factor, 1, MAX_ZOOM);
      const ratio = zoom / before.zoom;
      return bounded({
        zoom,
        x: size.width / 2 + (before.x - size.width / 2) * ratio,
        y: centerY + (before.y - centerY) * ratio,
      });
    });
  }

  function local(event: ReactPointerEvent): Point {
    const rect = view.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function world(point: Point, height = 0): Point {
    return projection.inverse((point.x - camera.x) / scale, (point.y - camera.y) / scale + height);
  }

  function findTable(point: Point): DrawTable | undefined {
    const order = [...tables].sort((a, b) => projection.depth(b.x, b.y) - projection.depth(a.x, a.y));
    return order.find((table) => {
      const { width, depth } = tableSize(table.quarterTurn);
      return [0, 0.16, 0.32, 0.48, 0.66].some((height) => {
        const position = world(point, height);
        return (
          position.x >= table.x &&
          position.x < table.x + width &&
          position.y >= table.y &&
          position.y < table.y + depth
        );
      });
    });
  }

  function selectedFootprint(item: Item): FloorPreview | null {
    const position =
      item.kind === 'counter'
        ? counters.find((counter) => counter.id === item.id)
        : item.kind === 'table'
          ? tables.find((table) => table.id === item.id)
          : undefined;
    if (position) return { ...position, ...itemSize(item), kind: item.kind, valid: true };
    const existing = installed.find((entry) => entry.item.instanceId === item.id);
    const equipment = existing && shopEquipmentFootprint(state.branch, existing.placement, item.model);
    return equipment ? { ...equipment, kind: 'equipment', valid: true } : null;
  }

  function buildTargetForPose(item: Item, x: number, y: number, equipment?: Shop40EquipmentPlacement): Target {
    const { width, depth } = itemSize(item);
    const quarterTurn = item.quarterTurn;
    if (item.kind === 'table' || item.kind === 'counter') {
      const valid =
        item.kind === 'table'
          ? canPlaceTable(state.branch, { x, y, quarterTurn }, item.id)
          : canPlaceOnShopFloor(state.branch, { x, y, width, depth }, item.id);
      return {
        item,
        image: {
          x,
          y,
          quarterTurn,
          kind: item.kind,
          model: item.model,
          compact: item.model === COMPACT_COUNTER_ID,
          width,
          depth,
          valid,
        },
      };
    }
    const shape =
      (equipment && shopEquipmentFootprint(state.branch, equipment, item.model)) ?? { x, y, width, depth };
    const valid = Boolean(equipment && canSetShopEquipment(state.branch, equipment, item.id, item.model));
    return { item, equipment, image: { ...shape, kind: 'equipment', valid } };
  }

  function atTarget(point: Point, item: Item, offset?: Point): Target | null {
    if (point.x < 0 || point.y < 0 || point.x > size.width || point.y > size.height) return null;
    const { width, depth } = itemSize(item);
    const quarterTurn = item.quarterTurn;
    const position = world(point);
    const snapped = {
      x: gridSnap(position.x - (offset?.x ?? width / 2)),
      y: gridSnap(position.y - (offset?.y ?? depth / 2)),
    };
    if (item.kind === 'table' || item.kind === 'counter') {
      return buildTargetForPose(item, snapped.x, snapped.y);
    }
    let equipment: Shop40EquipmentPlacement | undefined;
    if (item.surface === 'counter') {
      const top = world(point, COUNTER_HEIGHT * 0.86);
      const counter = counters.find((c) => {
        const l = counterLocalPoint(c, top);
        const { width: cw, depth: cd } = counterSize(false, c.compact);
        return l.x >= 0 && l.x < cw && l.y >= 0 && l.y < cd;
      });
      if (counter) {
        const l = counterLocalPoint(counter, top);
        const slots = counterSlotCount(counter.compact);
        const slotIndex = clamp(Math.floor(l.x / COUNTER_SLOT_SIZE), 0, slots - 1);
        equipment = {
          surface: 'counter',
          counterId: counter.id,
          quarterTurn,
          x: slotIndex * COUNTER_SLOT_SIZE,
          y: 0,
        };
      }
    } else if (item.surface === 'wall') {
      const wall = world(point, WALL_HEIGHT * 0.86);
      const along = quarterTurn ? wall.y : wall.x;
      const across = quarterTurn ? wall.x : wall.y;
      const alongWidth = equipmentFootprint(item.model).width;
      if (along >= 0 && along < (quarterTurn ? grid.depth : grid.width) && Math.abs(across) < 0.64) {
        equipment = { surface: 'wall', slot: gridSnap(along - alongWidth / 2), quarterTurn };
      }
    } else {
      equipment = { surface: 'floor', ...snapped, quarterTurn };
    }
    return buildTargetForPose(item, snapped.x, snapped.y, equipment);
  }

  /** Find a clean initial spot near the viewport center so tapping a catalog card previews immediately on the floor. */
  function findInitialTarget(item: Item): Target | null {
    const focus = scale > 0 ? world({ x: size.width / 2, y: centerY }) : { x: grid.width / 2, y: grid.depth / 2 };

    if (item.kind === 'equipment' && item.surface === 'counter') {
      if (counters.length === 0) return null;
      const candidates: { target: Target; dist: number }[] = [];
      for (const counter of counters) {
        const slots = counterSlotCount(counter.compact);
        for (let slotIndex = 0; slotIndex < slots; slotIndex++) {
          const eq: Shop40EquipmentPlacement = {
            surface: 'counter',
            counterId: counter.id,
            quarterTurn: item.quarterTurn,
            x: slotIndex * COUNTER_SLOT_SIZE,
            y: 0,
          };
          const candidate = buildTargetForPose(item, counter.x, counter.y, eq);
          if (candidate.image.valid) {
            const d = Math.hypot(candidate.image.x - focus.x, candidate.image.y - focus.y);
            candidates.push({ target: candidate, dist: d });
          }
        }
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => a.dist - b.dist);
        return candidates[0].target;
      }
      const fallbackCounter = counters[0];
      return buildTargetForPose(item, fallbackCounter.x, fallbackCounter.y, {
        surface: 'counter',
        counterId: fallbackCounter.id,
        quarterTurn: item.quarterTurn,
        x: 0,
        y: 0,
      });
    }

    if (item.kind === 'equipment' && item.surface === 'wall') {
      const lengthCells = item.quarterTurn ? grid.rows : grid.columns;
      for (let i = 0; i < lengthCells; i++) {
        const eq: Shop40EquipmentPlacement = { surface: 'wall', slot: i * SHOP_GRID, quarterTurn: item.quarterTurn };
        const candidate = buildTargetForPose(item, i * SHOP_GRID, 0, eq);
        if (candidate.image.valid) return candidate;
      }
      return buildTargetForPose(item, 0, 0, { surface: 'wall', slot: 0, quarterTurn: item.quarterTurn });
    }

    const { width, depth } = itemSize(item);
    const maxCol = Math.max(0, grid.columns - Math.round(width / SHOP_GRID));
    const maxRow = Math.max(0, grid.rows - Math.round(depth / SHOP_GRID));
    const candidates: { x: number; y: number; dist: number }[] = [];
    for (let col = 0; col <= maxCol; col++) {
      for (let row = 0; row <= maxRow; row++) {
        const x = col * SHOP_GRID;
        const y = row * SHOP_GRID;
        const eq: Shop40EquipmentPlacement | undefined =
          item.kind === 'equipment' ? { surface: 'floor', x, y, quarterTurn: item.quarterTurn } : undefined;
        const candidate = buildTargetForPose(item, x, y, eq);
        if (candidate.image.valid) {
          candidates.push({ x, y, dist: Math.hypot(x + width / 2 - focus.x, y + depth / 2 - focus.y) });
        }
      }
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => a.dist - b.dist);
      const best = candidates[0];
      const eq: Shop40EquipmentPlacement | undefined =
        item.kind === 'equipment' ? { surface: 'floor', x: best.x, y: best.y, quarterTurn: item.quarterTurn } : undefined;
      return buildTargetForPose(item, best.x, best.y, eq);
    }
    const fx = gridSnap(clamp(focus.x - width / 2, 0, Math.max(0, grid.width - width)));
    const fy = gridSnap(clamp(focus.y - depth / 2, 0, Math.max(0, grid.depth - depth)));
    const eq: Shop40EquipmentPlacement | undefined =
      item.kind === 'equipment' ? { surface: 'floor', x: fx, y: fy, quarterTurn: item.quarterTurn } : undefined;
    return buildTargetForPose(item, fx, fy, eq);
  }

  function pickCatalogCard(card: CatalogCardEntry) {
    if (card.quotaFull) {
      setToast(card.item.kind === 'counter' ? t.refusal.counter_limit : t.shopLayoutNoSlot);
      return;
    }
    if (!card.fromBag && card.cantAfford) {
      setToast(t.refusal.insufficient_cash);
      return;
    }
    if (card.item.surface === 'counter' && counters.length === 0) {
      setToast(t.shopLayoutNeedCounter);
      return;
    }
    const initial = findInitialTarget(card.item);
    if (!initial) {
      setToast(t.shopLayoutNeedCounter);
      return;
    }
    setSelected(null);
    setPending(initial);
    setToast('');
  }

  function hitPendingFootprint(point: Point, draft: Target): boolean {
    const f = draft.image;
    const pad = 0.16;
    const heights =
      draft.item.surface === 'counter'
        ? [COUNTER_HEIGHT * 0.86, COUNTER_HEIGHT + 0.25]
        : draft.item.surface === 'wall'
          ? [WALL_HEIGHT * 0.86, WALL_HEIGHT + 0.25]
          : draft.item.kind === 'counter'
            ? [0, COUNTER_HEIGHT * 0.45, COUNTER_HEIGHT * 0.86]
            : draft.item.kind === 'table'
              ? [0, 0.3, 0.65]
              : [0, 0.25, 0.55];
    return heights.some((h) => {
      const p = world(point, h);
      return p.x >= f.x - pad && p.x <= f.x + f.width + pad && p.y >= f.y - pad && p.y <= f.y + f.depth + pad;
    });
  }

  function pinch() {
    const [a, b] = pointers.current.values();
    gesture.current = {
      kind: 'pinch',
      distance: Math.max(1, distance(a, b)),
      zoom: camera.zoom,
      focus: { x: ((a.x + b.x) / 2 - camera.x) / scale, y: ((a.y + b.y) / 2 - camera.y) / scale },
    };
    setMoving(undefined);
    setDragTarget(null);
  }

  function start(event: ReactPointerEvent<HTMLDivElement>) {
    if (!interactive || event.button !== 0 || !scale) return;
    if ((event.target as HTMLElement).closest('button')) return;
    const point = local(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, point);
    if (pointers.current.size === 2) {
      pinch();
      return;
    }
    if (pointers.current.size !== 1) return;

    // Mode B (AUM2-CHG-196 drag-only): press and hold the pending item to drag; dragging outside pans the view.
    if (pending) {
      const hitSprite = Boolean((event.target as HTMLElement).closest('[data-pending]'));
      const inside = hitSprite || hitPendingFootprint(point, pending);
      const pos = world(point);
      gesture.current = {
        kind: inside ? 'pending' : 'pan',
        pointerId: event.pointerId,
        start: point,
        started: false,
        camera,
        item: inside ? pending.item : undefined,
        offset:
          inside && pending.item.surface !== 'counter' && pending.item.surface !== 'wall'
            ? { x: pos.x - pending.image.x, y: pos.y - pending.image.y }
            : undefined,
      };
      return;
    }

    const id = (event.target as HTMLElement).closest<HTMLElement>('[data-equipment]')?.dataset.equipment;
    const existing = installed.find((entry) => entry.item.instanceId === id);
    const table = !existing ? findTable(point) : undefined;
    const counter =
      !existing && !table
        ? counters.find((value) =>
            [COUNTER_HEIGHT * 0.86, COUNTER_HEIGHT * 0.51, COUNTER_HEIGHT * 0.2].some((height) => {
              const top = counterLocalPoint(value, world(point, height));
              const { width, depth } = counterSize(false, value.compact);
              return top.x >= 0 && top.x < width && top.y >= 0 && top.y < depth;
            }),
          )
        : undefined;
    const item: Item | undefined = existing
      ? {
          kind: 'equipment',
          id,
          model: existing.item.equipmentId,
          surface: existing.placement.surface,
          quarterTurn: existing.placement.quarterTurn,
        }
      : table
        ? { kind: 'table', id: table.id, model: table.model, quarterTurn: table.quarterTurn }
        : counter
          ? {
              kind: 'counter',
              id: counter.id,
              model: counter.compact ? COMPACT_COUNTER_ID : 'counter',
              quarterTurn: counter.quarterTurn,
            }
          : undefined;
    const position = world(point);
    const baseObject =
      table ?? counter ?? (existing && existing.placement.surface === 'floor' ? existing.placement : undefined);
    gesture.current = {
      kind: item ? 'item' : 'pan',
      pointerId: event.pointerId,
      start: point,
      started: false,
      camera,
      item,
      offset: baseObject ? { x: position.x - baseObject.x, y: position.y - baseObject.y } : undefined,
    };
  }

  function move(event: ReactPointerEvent) {
    const current = gesture.current;
    if (!current) return;
    const point = local(event);
    if (pointers.current.has(event.pointerId)) pointers.current.set(event.pointerId, point);
    if (current.kind === 'pinch') {
      if (!pointers.current.has(event.pointerId)) return;
      const [a, b] = pointers.current.values();
      const zoom = clamp((current.zoom * distance(a, b)) / current.distance, 1, MAX_ZOOM);
      setCamera(
        bounded({
          zoom,
          x: (a.x + b.x) / 2 - current.focus.x * base * zoom,
          y: (a.y + b.y) / 2 - current.focus.y * base * zoom,
        }),
      );
      return;
    }
    if (event.pointerId !== current.pointerId || (!current.started && distance(point, current.start) < dragThreshold))
      return;
    current.started = true;
    if (current.kind === 'pan') {
      setCamera(
        bounded({
          zoom: current.camera.zoom,
          x: current.camera.x + point.x - current.start.x,
          y: current.camera.y + point.y - current.start.y,
        }),
      );
    } else if (current.kind === 'pending' && current.item) {
      const nextTarget = atTarget(point, current.item, current.offset);
      if (nextTarget) setPending(nextTarget);
    } else if (current.item) {
      setMoving(current.item.id);
      setDragTarget(atTarget(point, current.item, current.offset));
    }
  }

  function commitPlacement(destination: Target | null) {
    setDragTarget(null);
    if (!destination?.image.valid) {
      if (destination?.item.surface === 'counter' && counters.length === 0) {
        setToast(t.shopLayoutNeedCounter);
      } else {
        setToast(t.shopLayoutInvalid);
      }
      return;
    }
    const { item, equipment } = destination;
    const { x, y } = destination.image;
    let next = state;
    const pose = { x, y, ...(item.quarterTurn ? { quarterTurn: true } : {}) };
    if (item.kind === 'counter') {
      if (item.id) {
        next = setShopCounter(state, { ...pose, compact: item.model === COMPACT_COUNTER_ID }, item.id);
      } else if (item.fromBagId) {
        try {
          next = placeStoredCounter(state, item.fromBagId, pose).state;
        } catch (error) {
          if (!(error instanceof CounterError)) throw error;
          setToast(t.refusal[error.code]);
          return;
        }
      } else {
        try {
          next = buyShopCounter(state, { ...pose, compact: item.model === COMPACT_COUNTER_ID }).state;
        } catch (error) {
          if (!(error instanceof CounterError)) throw error;
          setToast(t.refusal[error.code]);
          return;
        }
      }
    } else if (item.id) {
      next =
        item.kind === 'table'
          ? moveShopTable(state, item.id, pose)
          : equipment
            ? moveShopEquipment(state, item.id, equipment)
            : state;
    } else {
      const point = shopEquipmentSlot(state.branch, item.model, equipment?.surface ?? 'floor');
      if (!point) {
        setToast(t.shopLayoutNoSlot);
        return;
      }
      if (item.fromBagId) {
        try {
          next = installFromBagAtPoint(
            state,
            item.fromBagId,
            point.pointId,
            item.kind === 'table' ? pose : undefined,
            equipment,
          ).state;
        } catch (error) {
          if (!(error instanceof InstallFromBagError)) throw error;
          setToast(t.refusal[error.code]);
          return;
        }
      } else {
        try {
          next = buyAndInstallAtPoint(
            state,
            item.model,
            point.pointId,
            item.kind === 'table' ? pose : undefined,
            equipment,
          ).state;
        } catch (error) {
          if (!(error instanceof InstallError)) throw error;
          setToast(t.refusal[error.code]);
          return;
        }
      }
    }
    if (next === state) setToast(t.shopLayoutInvalid);
    else {
      onRoomChange?.(next);
      setPending(null);
      setSelected(null);
      setToast(
        item.id
          ? t.shopLayoutMoved
          : item.fromBagId
            ? t.shopLayoutPlacedFromBag
            : item.kind === 'counter'
              ? t.shopLayoutCounterPlaced
              : t.shopLayoutPurchased,
      );
    }
  }

  function rotatePending() {
    if (!pending) return;
    const quarterTurn = !pending.item.quarterTurn;
    const rotatedItem: Item = { ...pending.item, quarterTurn };
    if (pending.equipment) {
      const nextEq: Shop40EquipmentPlacement = { ...pending.equipment, quarterTurn };
      setPending(buildTargetForPose(rotatedItem, pending.image.x, pending.image.y, nextEq));
    } else {
      setPending(buildTargetForPose(rotatedItem, pending.image.x, pending.image.y));
    }
    setToast('');
  }

  function rotateSelected() {
    if (!selected?.id) return;
    const quarterTurn = !selected.quarterTurn;
    const counter = counters.find((entry) => entry.id === selected.id);
    const table = tables.find((entry) => entry.id === selected.id);
    const equipment = installed.find((entry) => entry.item.instanceId === selected.id);
    let next = state;
    if (counter) next = setShopCounter(state, { ...counter, quarterTurn }, counter.id);
    else if (table) next = moveShopTable(state, table.id, { x: table.x, y: table.y, quarterTurn });
    else if (equipment)
      next = moveShopEquipment(state, equipment.item.instanceId, { ...equipment.placement, quarterTurn });
    if (next === state) setToast(t.shopLayoutRotateBlocked);
    else {
      onRoomChange?.(next);
      setSelected({ ...selected, quarterTurn });
      setToast(t.shopLayoutRotated);
    }
  }

  function selectedSaleInfo(item: Item | null): { name: string; priceThb: number } | null {
    if (!item?.id) return null;
    if (item.kind === 'counter') {
      const counter = counters.find((entry) => entry.id === item.id);
      if (!counter) return null;
      return {
        name: counter.compact ? t.shopLayoutCompactCounter : t.shopLayoutCounter,
        priceThb: counterSalePriceThb(state, counterBookValueThb(counter), counterOriginalPriceThb(counter)),
      };
    }
    const eq = state.branch.installedEquipment.find((entry) => entry.instanceId === item.id);
    if (!eq) return null;
    return {
      name: t.names[eq.equipmentId],
      priceThb: equipmentSalePriceThb(state, eq.bookValueThb, eq.originalPurchasePriceThb),
    };
  }

  function storeSelected() {
    if (!selected?.id) return;
    try {
      const next =
        selected.kind === 'counter'
          ? storeShopCounter(state, selected.id).state
          : storeInstalledEquipment(state, selected.id).state;
      onRoomChange?.(next);
      setSelected(null);
      setToast(t.shopLayoutStored);
    } catch (error) {
      if (error instanceof CounterError || error instanceof StoreEquipmentError) {
        setToast(t.refusal[error.code]);
        return;
      }
      throw error;
    }
  }

  function requestSellSelected() {
    if (!selected?.id) return;
    const info = selectedSaleInfo(selected);
    if (!info) return;
    setConfirmSell({ item: selected, ...info });
  }

  function executeSellSelected() {
    if (!confirmSell?.item.id) return;
    const targetItem = confirmSell.item;
    setConfirmSell(null);
    try {
      const step =
        targetItem.kind === 'counter'
          ? sellShopCounter(state, targetItem.id!)
          : sellEquipment(state, targetItem.id!);
      onRoomChange?.(step.state);
      setSelected(null);
      setToast(t.shopLayoutSold(t.baht(step.result.priceThb)));
    } catch (error) {
      if (error instanceof CounterError || error instanceof SellError) {
        setToast(t.refusal[error.code]);
        return;
      }
      throw error;
    }
  }

  function end(event: ReactPointerEvent) {
    const current = gesture.current;
    const wasOnScene = pointers.current.delete(event.pointerId);
    if (!current) return;
    if (current.kind === 'pinch') {
      if (!wasOnScene) return;
      if (pointers.current.size >= 2) pinch();
      else if (pointers.current.size === 1) {
        const [[pointerId, startPt]] = pointers.current.entries();
        gesture.current = { kind: 'pan', pointerId, start: startPt, started: true, camera };
      } else gesture.current = null;
      return;
    }
    if (current.pointerId !== event.pointerId) return;
    gesture.current = null;
    setMoving(undefined);
    setDragTarget(null);
    if (event.type !== 'pointerup') return;
    const point = local(event);

    if (pending) {
      // Drag-only placement (AUM2-CHG-196): never jump the pending preview to a tapped floor point.
      return;
    }

    if (current.item) {
      if (current.started) commitPlacement(atTarget(point, current.item, current.offset));
      else {
        setSelected(current.item);
        setToast('');
      }
    } else if (current.kind === 'pan' && !current.started && selected?.id) {
      // Drag-only placement (AUM2-CHG-196): tapping empty space clears selection rather than teleporting the item.
      setSelected(null);
      setToast('');
    }
  }

  function equipmentThumbPath(equipmentId: string): string {
    const prototype = EQUIPMENT_PROTOTYPE_ID[equipmentId];
    const point = points.find((p) => p.families.includes(getEquipment(equipmentId).family));
    const picture = point ? itemPlacement(point, prototype, grid.sqm)?.picture : null;
    return picture ?? `catalog/equipment/${prototype}-front.webp`;
  }

  function renderItemThumb(item: Item, className: string) {
    if (item.kind === 'equipment') {
      const proto = EQUIPMENT_PROTOTYPE_ID[item.model];
      return <GameImage className={className} path={equipmentThumbPath(item.model)} imageCode={proto} />;
    }
    return <TableIcon model={item.model} quarterTurn={item.quarterTurn} themeId={themeId} />;
  }

  // Pending equipment sprite preview over the angled floor/counter/wall
  const pendingSprite = useMemo(() => {
    if (!pending || pending.item.kind !== 'equipment' || !pending.equipment || scale <= 0) return null;
    const anchor = equipmentAnchor(state.branch, pending.equipment, pending.item.model);
    if (!anchor) return null;
    const [u, v] = projection.project(...anchor);
    const prototype = EQUIPMENT_PROTOTYPE_ID[pending.item.model];
    const counterObj =
      pending.equipment.surface === 'counter'
        ? counters.find((c) => c.id === (pending.equipment as Extract<Shop40EquipmentPlacement, { surface: 'counter' }>).counterId)
        : undefined;
    const turned = Boolean(pending.equipment.quarterTurn) !== Boolean(counterObj?.quarterTurn);
    const face = turned ? 'right' : 'front';
    const metrics = equipmentSceneDimensions(prototype, face);
    const picture = equipmentPicture(prototype, face);
    const displayScale = equipmentDisplayScale(pending.item.model);
    return {
      left: camera.x + u * scale,
      top: camera.y + v * scale,
      zIndex: Math.round(v * 10) + 90,
      width: metrics ? metrics.imageWidth * displayScale * scale : undefined,
      height: metrics ? metrics.height * displayScale * scale : undefined,
      picture,
      prototype,
      title: t.names[pending.item.model],
      valid: pending.image.valid,
    };
  }, [pending, scale, state.branch, counters, camera.x, camera.y, t.names]);

  const selectedSale = selectedSaleInfo(selected);
  const selectedSpecs = selected ? itemSpecs(selected) : null;
  const pendingPrice =
    pending && !pending.item.fromBagId
      ? pending.item.kind === 'counter'
        ? counterPriceThb(pending.item.model === COMPACT_COUNTER_ID)
        : getEquipment(pending.item.model).purchasePriceThb
      : null;
  const pendingCantAfford = pendingPrice != null && state.cashThb < pendingPrice;
  const pendingSpecs = pending ? itemSpecs(pending.item) : null;

  const activeCategoryQuota = category === 'bag' ? null : shopCategoryQuota(state.branch, category);
  const categoryCompletelyFull =
    activeCategoryQuota != null && activeCategoryQuota.limit > 0 && activeCategoryQuota.used >= activeCategoryQuota.limit;
  const showNeedCounterNotice = category === 'counter' && counters.length === 0;

  return (
    <div className={`angled-shop ${interactive ? 'angled-shop--edit' : ''}`}>
      <div
        ref={view}
        className="angled-shop__viewport"
        style={{
          backgroundColor: themePalette.backdropBg,
          backgroundImage: `radial-gradient(ellipse at 49% 49%, ${themePalette.backdropGlow}, ${themePalette.backdropBg}60 58%, ${themePalette.backdropVignette}), radial-gradient(${themePalette.backdropDot} .6px, transparent .9px)`,
        }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      >
        <canvas ref={canvas} className="angled-shop__canvas" role="img" aria-label={t.angledShopScene(grid.sqm)} />
        {scale > 0 &&
          installed.map(({ item, anchor, placement }) => {
            const [u, v] = projection.project(...anchor);
            const title = t.names[item.equipmentId];
            const prototype = EQUIPMENT_PROTOTYPE_ID[item.equipmentId];
            const baseCounter =
              placement.surface === 'counter' ? counters.find((counter) => counter.id === placement.counterId) : undefined;
            const turned = Boolean(placement.quarterTurn) !== Boolean(baseCounter?.quarterTurn);
            const face = turned ? 'right' : 'front';
            const metrics = equipmentSceneDimensions(prototype, face);
            const picture = equipmentPicture(prototype, face);
            const displayScale = equipmentDisplayScale(item.equipmentId);
            const width = metrics ? metrics.imageWidth * displayScale * scale : undefined;
            const height = metrics ? metrics.height * displayScale * scale : undefined;
            return (
              <span
                key={item.instanceId}
                data-equipment={item.instanceId}
                aria-label={title}
                className={`angled-shop__point ${moving === item.instanceId ? 'angled-shop__point--moving' : ''}`}
                style={{
                  left: camera.x + u * scale,
                  top: camera.y + v * scale,
                  zIndex: Math.round(v * 10) + 70,
                  width,
                  height,
                }}
              >
                {picture ? (
                  <GameImage className="angled-shop__item-img" path={picture} imageCode={prototype} />
                ) : (
                  <span className="angled-shop__tag">{title}</span>
                )}
              </span>
            );
          })}
        {pendingSprite ? (
          <span
            data-pending="true"
            aria-hidden="true"
            className={`angled-shop__point angled-shop__point--preview ${pendingSprite.valid ? '' : 'angled-shop__point--invalid'}`}
            style={{
              left: pendingSprite.left,
              top: pendingSprite.top,
              zIndex: pendingSprite.zIndex,
              width: pendingSprite.width,
              height: pendingSprite.height,
            }}
          >
            {pendingSprite.picture ? (
              <GameImage className="angled-shop__item-img" path={pendingSprite.picture} imageCode={pendingSprite.prototype} />
            ) : (
              <span className="angled-shop__tag">{pendingSprite.title}</span>
            )}
          </span>
        ) : null}

        {interactive && !themeOpen ? (
          <div className="deco-overlay-top">
            {toast ? (
              <div className="deco-toast" role="status">
                <span>{toast}</span>
              </div>
            ) : (
              <span className="deco-size-pill">
                {t.shopLayoutSizeTag(grid.sqm)} · {t.shopLayoutGridUnit}
              </span>
            )}
            {onOpenTheme ? (
              <button type="button" className="deco-theme-btn" onClick={onOpenTheme}>
                {t.changeTheme}
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {interactive ? (
        <div className="deco-bottom">
          {!themeOpen ? (
            <div className="deco-zoom-pill" aria-label={t.shopLayoutZoomControls}>
              <button
                type="button"
                onClick={() => zoomBy(1 / 1.25)}
                disabled={camera.zoom <= 1}
                aria-label={t.sceneZoomOut}
              >
                −
              </button>
              <button type="button" onClick={() => setCamera(bounded({ ...camera, zoom: 1 }))}>
                {t.fitAngledShop}
              </button>
              <button
                type="button"
                onClick={() => zoomBy(1.25)}
                disabled={camera.zoom >= MAX_ZOOM}
                aria-label={t.sceneZoomIn}
              >
                +
              </button>
            </div>
          ) : null}
          <section className="deco-dock" aria-label={t.decorationHeading}>
          {pending ? (
            /* Mode B: Pending placement confirmation bar */
            <div className="deco-panel deco-panel--pending">
              <div className="deco-panel__head">
                <div className="deco-panel__thumb">{renderItemThumb(pending.item, 'deco-panel__img')}</div>
                <div className="deco-panel__info">
                  <div className="deco-panel__title-row">
                    <strong className="deco-panel__name">{itemName(pending.item)}</strong>
                    <span className="deco-badge deco-badge--size">
                      {t.shopLayoutCells(
                        Math.round(pending.image.width / SHOP_GRID),
                        Math.round(pending.image.depth / SHOP_GRID),
                      )}
                    </span>
                  </div>
                  <p className="deco-panel__spec">
                    {pendingSpecs?.primary}
                    {pendingSpecs?.secondary ? ` · ${pendingSpecs.secondary}` : ''}
                  </p>
                  <p className={`deco-panel__hint ${pending.image.valid && !pendingCantAfford ? '' : 'deco-panel__hint--warn'}`}>
                    {pendingCantAfford
                      ? t.refusal.insufficient_cash
                      : pending.image.valid
                        ? t.shopLayoutPendingHint
                        : t.shopLayoutPendingBlocked}
                  </p>
                </div>
              </div>
              <div className="deco-panel__actions">
                <button type="button" className="deco-btn deco-btn--blue" onClick={rotatePending}>
                  {t.shopLayoutRotate}
                </button>
                <button
                  type="button"
                  className="deco-btn deco-btn--red"
                  onClick={() => {
                    setPending(null);
                    setToast('');
                  }}
                >
                  {t.cancel}
                </button>
                <button
                  type="button"
                  className="deco-btn deco-btn--green deco-btn--grow"
                  disabled={!pending.image.valid || pendingCantAfford}
                  onClick={() => commitPlacement(pending)}
                >
                  {pending.item.fromBagId
                    ? t.shopLayoutConfirmBagPlace
                    : t.shopLayoutConfirmBuyPlace(t.baht(pendingPrice ?? 0))}
                </button>
              </div>
            </div>
          ) : selected && selectedSale ? (
            /* Mode C: Selected placed item inspector bar */
            <div className="deco-panel deco-panel--selected">
              <div className="deco-panel__head">
                <div className="deco-panel__thumb">{renderItemThumb(selected, 'deco-panel__img')}</div>
                <div className="deco-panel__info">
                  <div className="deco-panel__title-row">
                    <strong className="deco-panel__name">{selectedSale.name}</strong>
                    <span className="deco-badge deco-badge--size">{itemCellsShort(selected)}</span>
                  </div>
                  <p className="deco-panel__spec">
                    {selectedSpecs?.primary}
                    {selectedSpecs?.secondary ? ` · ${selectedSpecs.secondary}` : ''}
                  </p>
                  <p className="deco-panel__hint">{t.shopLayoutSelectedHint}</p>
                </div>
                <button
                  type="button"
                  className="deco-close-btn"
                  aria-label={t.shopLayoutCloseSelection}
                  onClick={() => {
                    setSelected(null);
                    setToast('');
                  }}
                >
                  ×
                </button>
              </div>
              <div className="deco-panel__actions">
                <button type="button" className="deco-btn deco-btn--blue" onClick={rotateSelected}>
                  {t.shopLayoutRotate}
                </button>
                <button type="button" className="deco-btn deco-btn--teal deco-btn--grow" onClick={storeSelected}>
                  {t.shopLayoutStore}
                </button>
                <button type="button" className="deco-btn deco-btn--red deco-btn--grow" onClick={requestSellSelected}>
                  {t.shopLayoutSell(t.baht(selectedSale.priceThb))}
                </button>
              </div>
            </div>
          ) : (
            /* Mode A: Category tabs + horizontal item cards */
            <>
              <div className="deco-tabs" role="tablist" aria-label={t.shopLayoutCategory}>
                {categories.map((value) => {
                  const active = value === category;
                  const quota = value === 'bag' ? null : shopCategoryQuota(state.branch, value);
                  const full = quota != null && quota.limit > 0 && quota.used >= quota.limit;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`deco-tab ${active ? 'deco-tab--active' : ''} ${value === 'bag' ? 'deco-tab--bag' : ''}`}
                      onClick={() => {
                        setCategory(value);
                        setSelected(null);
                        setToast('');
                      }}
                    >
                      <span>{t.shopLayoutCategories[value]}</span>
                      <span className={`deco-tab__count ${full ? 'deco-tab__count--full' : ''}`}>
                        {value === 'bag' ? bagCards.length : `${quota!.used}/${quota!.limit}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              {showNeedCounterNotice ? (
                <p className="deco-notice deco-notice--warn">{t.shopLayoutNeedCounter}</p>
              ) : categoryCompletelyFull ? (
                <p className="deco-notice deco-notice--warn">{t.shopLayoutQuotaFullBanner}</p>
              ) : null}

              <div className="deco-cards" aria-label={t.shopLayoutModel}>
                {categoryCards.map((card) => (
                  <button
                    key={card.key}
                    type="button"
                    className={`deco-card ${card.quotaFull ? 'deco-card--full' : ''} ${card.cantAfford ? 'deco-card--short' : ''}`}
                    onClick={() => pickCatalogCard(card)}
                  >
                    <div className="deco-card__top">
                      <span className="deco-card__thumb">{renderItemThumb(card.item, 'deco-card__img')}</span>
                      <span className="deco-badge deco-badge--size">{card.sizeLabel}</span>
                    </div>
                    <strong className="deco-card__name">{card.name}</strong>
                    <span className="deco-card__spec">{card.primarySpec}</span>
                    {card.secondarySpec ? <span className="deco-card__spec deco-card__spec--sub">{card.secondarySpec}</span> : null}
                    <div className="deco-card__foot">
                      {card.quotaFull ? (
                        <span className="deco-card__tag deco-card__tag--full">{t.shopLayoutFullBadge}</span>
                      ) : card.fromBag ? (
                        <span className="deco-card__tag deco-card__tag--bag">{t.shopLayoutBagFreeBadge}</span>
                      ) : (
                        <span className={`deco-card__price ${card.cantAfford ? 'deco-card__price--short' : ''}`}>
                          {t.baht(card.priceThb ?? 0)}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
        </div>
      ) : null}

      {confirmSell ? (
        <div className="angled-shop__modal-backdrop" role="dialog" aria-modal="true" aria-label={t.shopLayoutConfirmSellTitle}>
          <div className="angled-shop__modal">
            <h3>{t.shopLayoutConfirmSellTitle}</h3>
            <p>{t.shopLayoutConfirmSellBody(confirmSell.name, t.baht(confirmSell.priceThb))}</p>
            <div className="angled-shop__modal-actions">
              <button type="button" className="deco-btn deco-btn--blue" onClick={() => setConfirmSell(null)}>
                {t.cancel}
              </button>
              <button type="button" className="deco-btn deco-btn--red" onClick={executeSellSelected}>
                {t.shopLayoutConfirmSellBtn}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
