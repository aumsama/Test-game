import equipmentData from '../../data/equipment.json';

export type EquipmentFamily =
  | 'grill'
  // Boxed-meal stoves S01–S05 (file 06 §19.1, EQ-05)
  | 'stove'
  // Smoothie blenders BL01–BL05 (file 06 §19.1, EQ-06)
  | 'blender'
  // Bingsu ice shaver SP01 and cold-press juicer SP03 (file 06 §19.1, EQ-06)
  | 'shaver'
  | 'juicer'
  // Cream-cheese foam mixer SP02, an accessory with no capacity (file 06 §19.1)
  | 'foam_mixer'
  | 'fridge'
  | 'dry_cabinet'
  // Rear counter, points 3–5 (AUM2-CHG-094)
  | 'scale'
  | 'queue_caller'
  | 'order_tablet'
  | 'desk_fan'
  // Shelves, points 8–11 (AUM2-CHG-094)
  | 'open_sign'
  | 'credibility'
  | 'lucky_cat'
  | 'potted_plant'
  // Coffee shop espresso machines E01–E05 and the Isan mortar M01 (AUM2-CHG-156)
  | 'espresso_machine'
  | 'mortar'
  // Toaster T01: no capacity, a menu that needs toast checks it is there (AUM2-CHG-156)
  | 'toaster'
  // Dine-in table TB01, four seats, only on table points (AUM2-CHG-156)
  | 'table'
  // Dish set DS01 (wall) and dishwasher DW01: no effect, both needed to sell dine-in (Aum, 2026-12-06, AUM2-CHG-156)
  | 'dish_set'
  | 'dishwasher';

export const REAR_COUNTER_FAMILIES: readonly EquipmentFamily[] = ['scale', 'queue_caller', 'order_tablet', 'desk_fan'];
export const SHELF_FAMILIES: readonly EquipmentFamily[] = ['open_sign', 'credibility', 'lucky_cat', 'potted_plant'];

/**
 * What a rear-counter or shelf model does while installed (Aum, 2026-11-30, AUM2-CHG-094). The amount is the
 * item's own change; models of the same family do not stack (the best installed one counts).
 * - prep_waste_pct: Preparation Waste −N percentage points
 * - service_min: service time −N minutes per order
 * - delivery_audience_pct: Delivery Audience +N % of Market Area Traffic (only while Delivery is on)
 * - morale_per_day: employee morale +N per working day
 * - attraction: walk-in Advertising Attraction A +N
 * - reputation: Effective Reputation +N
 */
export type EquipmentEffectKind =
  | 'prep_waste_pct'
  | 'service_min'
  | 'delivery_audience_pct'
  | 'morale_per_day'
  | 'attraction'
  | 'reputation';
export interface EquipmentEffect {
  kind: EquipmentEffectKind;
  amount: number;
}

export interface EquipmentModel {
  equipmentId: string;
  code: string;
  family: EquipmentFamily;
  purchasePriceThb: number;
  capacitySetsPerHour?: number;
  capacityKgEq?: number;
  dailyDepreciationRate: number;
  fuelCostThbPerHour: number;
  electricityUnitsPerHour: number;
  waterUnitsPerHour: number;
  freshStorageDurationDays?: number;
  /** Operators one unit needs while it works (stoves: S01–S04 one, S05 two; file 02). Missing means one. */
  operatorsPerUnit?: number;
  /** Food quality points the machine adds to the products it makes (SP03 +5 for cold press, file 08 §23). */
  foodBonus?: number;
  effect?: EquipmentEffect;
  /** Seats of a dine-in table (TB01: 4). */
  seats?: number;
  /** Optional DLC pack ID gating this equipment model (missing = free base game, AUM2-CHG-194). */
  dlcId?: string;
}
/**
 * Equipment catalog — file 06 §5.1 / §5.1a (pork shop, rear counter, shelves) and §19.1 (boxed-meal stoves),
 * values in data/equipment.json.
 * No Equipment Condition / wear / failure. Book Value = 0 stops use.
 */
type EquipmentRow = EquipmentModel & { prototypeId: string };
const MODELS = equipmentData.models as EquipmentRow[];

export const MAX_GRILLS_PER_OPERATOR: number = equipmentData.maxGrillsPerOperator;

/** Production stations one operator runs at once: 2 grills, 1 pan (file 06 §2). */
export const MAX_STATIONS_PER_OPERATOR: Readonly<Record<string, number>> = equipmentData.maxStationsPerOperator;

/** Machines that share one operator's limit: blenders, the ice shaver and the juicer count together (file 06 §19.1). */
export const OPERATOR_GROUPS: Readonly<Record<string, string>> = equipmentData.operatorGroups;
export function operatorGroupOf(family: string): string {
  return OPERATOR_GROUPS[family] ?? family;
}

/**
 * Every item lasts this many times longer than its listed rate says (Aum 2026-12-06, AUM2-CHG-156): the game's daily
 * depreciation rate is the listed dailyDepreciationRate divided by it.
 */
export const DEPRECIATION_LIFE_MULTIPLIER: number = equipmentData.depreciationLifeMultiplier;

export const EQUIPMENT_CATALOG: Readonly<Record<string, EquipmentModel>> = Object.fromEntries(
  MODELS.map(({ prototypeId: _prototypeId, ...model }) => [
    model.equipmentId,
    { ...model, dailyDepreciationRate: model.dailyDepreciationRate / DEPRECIATION_LIFE_MULTIPLIER },
  ]),
);

export function getEquipment(equipmentId: string): EquipmentModel {
  const item = EQUIPMENT_CATALOG[equipmentId];
  if (!item) {
    throw new Error(`Unknown equipment: ${equipmentId}`);
  }
  return item;
}

/** Prototype ID per Stable Equipment ID (file 02 EQ-02/03/04 table); names image files under assets/catalog/items/. */
export const EQUIPMENT_PROTOTYPE_ID: Readonly<Record<string, string>> = Object.fromEntries(
  MODELS.map((model) => [model.equipmentId, model.prototypeId]),
);
