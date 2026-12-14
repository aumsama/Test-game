// Business definitions (AUM2-CHG-156): one file per business in data/businesses/<businessTypeId>.json holds everything
// that differs between businesses: name and card text, Takeaway / Dine-in tag, production machines and kitchen-counter extras,
// service times, which order add-on it sells (data/order_add_ons.json) and the customer market profile. A new business is one
// new file here plus its menus in data/products/<businessTypeId>.json; tests/data/integrity.test.ts checks them all.
import type { EquipmentFamily } from './equipment';
import { ingredientOptionsOf } from './ingredients';
import type { ProductionFamily } from './products';
import type { SegmentId, WeatherType } from './market';
import type { ServiceStyle } from './marketAreas';
import addOnFile from '../../data/order_add_ons.json';

/**
 * A line every order of the business must carry (sticky rice, Aum 2026-12-06). One definition in
 * data/order_add_ons.json is shared by every business that sells it (Aum 2026-12-06: sticky rice is the same everywhere): not a menu the
 * customer picks, it adds no customers and has no food quality score. Units per order = the food units in the order,
 * but at least the customer group's minimum; the price is fixed by the stars of the option the shop chose.
 */
export interface OrderAddOn {
  addOnId: string;
  nameTh: string;
  /** Unit word for a portion in reports. */
  unitTh: string;
  parentIngredientId: string;
  /** Stock grams per unit (sticky rice 75 g). */
  gramsPerUnit: number;
  allowedOptions: readonly string[];
  /** Price per unit by the stars of the chosen option, keys "1" / "2" / "3". */
  priceThbByStars: Readonly<Record<string, number>>;
  minUnitsBySegment: Partial<Record<SegmentId, number>>;
  defaultMinUnits: number;
  /** Probability (0..100%) that an order adds this add-on, per segment (AUM2-CHG-213: 50%–70% for sticky rice). */
  orderChancePctBySegment?: Partial<Record<SegmentId, number>>;
  /** Default order chance (0..100%) when a segment is not listed; omitted defaults to 100%. */
  defaultOrderChancePct?: number;
}

type RawOrderAddOn = Omit<OrderAddOn, 'allowedOptions'> & { allowedOptions?: readonly string[] };

export interface BusinessMarketBlock {
  source: string;
  purchasePropensityPct: Record<SegmentId, number>;
  basketPct: Record<SegmentId, number[][]>;
  weatherDeltaHundredths: Record<WeatherType, number>;
  /** Base Product Preference per product: 12 numbers in SEGMENT_IDS order; a menu not listed uses the default. */
  productPreference: Record<string, number[]>;
}

export interface BusinessDefinition {
  businessTypeId: string;
  /** Order on the business select screen and in every list of businesses. */
  order: number;
  text: { name: string; cardBody: string; sellUnit: string; noEquipment: string };
  serviceStyle: ServiceStyle;
  /** Every machine family the menus of the business are made on. */
  productionFamilies: readonly ProductionFamily[];
  shop: {
    /** Extra families the kitchen-counter points take besides the production machines (foam mixer, toaster; Isan mortar), AUM2-CHG-168. */
    counterExtraFamilies: readonly EquipmentFamily[];
  };
  service: { fixedMin: number; controllableMin: number };
  /**
   * Shop sizes (m²) a Dine-in business may rent, when not every size (Aum 2026-12-06, AUM2-CHG-161: the dessert cafe has
   * no 10 m² shop, because a 10 m² shop has no seats and bingsu does not suit takeaway). Missing = every size its tag allows.
   */
  shopSizesSqm?: readonly number[];
  /** The order add-on the business sells, resolved from `orderAddOnId` in its file. */
  orderAddOn?: OrderAddOn;
  /** Optional DLC pack ID gating this business and all its menus (missing = free base game, AUM2-CHG-194). */
  dlcId?: string;
  market: BusinessMarketBlock;
}

/** A business file as stored: it names its order add-on by ID. */
type BusinessFile = Omit<BusinessDefinition, 'orderAddOn'> & { orderAddOnId?: string };

const FILES = import.meta.glob<{ default: BusinessFile }>('../../data/businesses/*.json', { eager: true });

/** Every order add-on (data/order_add_ons.json), shared by the businesses that name it. */
export const ORDER_ADD_ONS: readonly OrderAddOn[] = (addOnFile as { addOns: RawOrderAddOn[] }).addOns.map((a) => ({
  ...a,
  allowedOptions: a.allowedOptions ?? ingredientOptionsOf(a.parentIngredientId).map((o) => o.optionId),
}));

const ADD_ON_BY_ID: Readonly<Record<string, OrderAddOn>> = Object.fromEntries(ORDER_ADD_ONS.map((a) => [a.addOnId, a]));

function resolveBusiness(file: BusinessFile): BusinessDefinition {
  const { orderAddOnId, ...rest } = file;
  if (!orderAddOnId) return rest;
  const orderAddOn = ADD_ON_BY_ID[orderAddOnId];
  if (!orderAddOn) throw new Error(`Business ${file.businessTypeId} names unknown order add-on ${orderAddOnId}`);
  return { ...rest, orderAddOn };
}

/** Every business, in select-screen order. */
export const BUSINESS_LIST: readonly BusinessDefinition[] = Object.values(FILES)
  .map((m) => resolveBusiness(m.default))
  .sort((a, b) => a.order - b.order);

export const BUSINESS_IDS: readonly string[] = BUSINESS_LIST.map((b) => b.businessTypeId);

export const BUSINESSES: Readonly<Record<string, BusinessDefinition>> = Object.fromEntries(BUSINESS_LIST.map((b) => [b.businessTypeId, b]));

export const DEFAULT_BUSINESS_TYPE_ID = 'pork_skewer';

/** The business's definition; an unknown or missing ID falls back to the pork shop (older saves and tests). */
export function businessOf(businessTypeId: string | undefined | null): BusinessDefinition {
  return BUSINESSES[businessTypeId ?? DEFAULT_BUSINESS_TYPE_ID] ?? BUSINESSES[DEFAULT_BUSINESS_TYPE_ID];
}

/** Takeaway or Dine-in tag of each business (AUM2-CHG-152). */
export const SERVICE_STYLE_BY_BUSINESS: Readonly<Record<string, ServiceStyle>> = Object.fromEntries(
  BUSINESS_LIST.map((b) => [b.businessTypeId, b.serviceStyle]),
);

/** The order add-on of a business, if it has one. */
export function orderAddOnOf(businessTypeId: string | undefined | null): OrderAddOn | undefined {
  return businessOf(businessTypeId).orderAddOn;
}

/** Probability (0..100%) that a customer in `segment` orders the business's order add-on (AUM2-CHG-213). */
export function orderAddOnChancePct(addOn: OrderAddOn, segment: SegmentId): number {
  return addOn.orderChancePctBySegment?.[segment] ?? addOn.defaultOrderChancePct ?? 100;
}
