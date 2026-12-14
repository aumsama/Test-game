// Data integrity of the per-business data files (AUM2-CHG-156), run with every npm test. These checks hold for every
// business, so a new business only needs data/businesses/<id>.json and data/products/<id>.json to be checked too.
import { describe, expect, it } from 'vitest';
import eventsData from '../../data/events.json';
import {
  BUSINESS_LIST,
  DLC_LIST,
  DLC_PACKS,
  EQUIPMENT_CATALOG,
  INGREDIENT_CATEGORIES,
  INGREDIENT_OPTION_LIST,
  INGREDIENT_OPTIONS,
  PRODUCT_LIST,
  RANDOM_EVENTS,
  SEGMENT_IDS,
  SHOP_SIZES,
  SHOP_THEMES,
  TOPPINGS,
  shopPointsOf,
} from '../../src/config';
import { shopSizesForBusiness } from '../../src/engine/marketAreas';

const businessFiles = import.meta.glob('../../data/businesses/*.json', { eager: true, import: 'default' }) as Record<string, { businessTypeId: string }>;
const productFiles = import.meta.glob('../../data/products/*.json', { eager: true, import: 'default' }) as Record<
  string,
  {
    businessTypeId: string;
    products: Array<{
      productId: string;
      recipeSlots: Array<{
        parentIngredientId: string;
        allowedOptions?: string[];
        optionGroups?: string[];
        excludeOptions?: string[];
        restrictOptions?: string[];
        restrictionReason?: string;
      }>;
    }>;
  }
>;
import rawOrderAddOns from '../../data/order_add_ons.json';

const fileId = (path: string) => path.replace(/^.*\//, '').replace(/\.json$/, '');
const STAR_MULTIPLIER: Record<number, number> = { 1: 0.4, 2: 0.5, 3: 0.6 };
const PRODUCTION_FAMILIES = ['grill', 'stove', 'blender', 'shaver', 'juicer', 'espresso_machine', 'mortar'];

describe('data/businesses/*.json', () => {
  it('each file is named after its business, and IDs and orders are unique', () => {
    for (const [path, doc] of Object.entries(businessFiles)) expect(doc.businessTypeId, path).toBe(fileId(path));
    // Product files are either <businessTypeId>.json (base) or <businessTypeId>.<pack>.json (DLC/expansion pack, AUM2-CHG-192).
    const baseProductIds: string[] = [];
    for (const [path, doc] of Object.entries(productFiles)) {
      const stem = fileId(path);
      const isBase = stem === doc.businessTypeId;
      const isPack = stem.startsWith(`${doc.businessTypeId}.`) && stem.length > doc.businessTypeId.length + 1;
      expect(isBase || isPack, `${path} must match ${doc.businessTypeId}.json or ${doc.businessTypeId}.<pack>.json`).toBe(true);
      if (isBase) baseProductIds.push(doc.businessTypeId);
    }
    expect(new Set(BUSINESS_LIST.map((b) => b.order)).size).toBe(BUSINESS_LIST.length);
    expect(baseProductIds.sort()).toEqual(BUSINESS_LIST.map((b) => b.businessTypeId).sort());
  });

  it('every production family has machines to buy and a point to stand on', () => {
    for (const b of BUSINESS_LIST) {
      expect(b.productionFamilies.length, b.businessTypeId).toBeGreaterThan(0);
      // The smallest shop the business may rent (a 10 m² shop, or 20 m² for the dessert cafe) has a point for every machine.
      const pointFamilies = new Set(shopPointsOf(b.businessTypeId, b.shopSizesSqm?.[0] ?? 10).flatMap((p) => p.families));
      for (const f of b.productionFamilies) {
        expect(PRODUCTION_FAMILIES, `${b.businessTypeId} ${f}`).toContain(f);
        expect(Object.values(EQUIPMENT_CATALOG).some((m) => m.family === f && (m.capacitySetsPerHour ?? 0) > 0), f).toBe(true);
        expect(pointFamilies.has(f), `${b.businessTypeId} has a point for ${f}`).toBe(true);
      }
      // Point IDs are unique inside a shop.
      const ids = shopPointsOf(b.businessTypeId).map((p) => p.pointId);
      expect(new Set(ids).size, b.businessTypeId).toBe(ids.length);
    }
  });

  it('Takeaway businesses rent only the takeaway size; Dine-in businesses pick every size unless their file lists some (Aum 2026-12-06)', () => {
    for (const b of BUSINESS_LIST) {
      const sizes = shopSizesForBusiness(b.businessTypeId).map((size) => size.sqm);
      const dineIn = b.shopSizesSqm ?? SHOP_SIZES.map((s) => s.sqm);
      expect(sizes, b.businessTypeId).toEqual(b.serviceStyle === 'dine_in' ? dineIn : [12]);
    }
    // AUM2-CHG-161: the dessert cafe has no 10 m² shop (no seats, and bingsu does not suit takeaway).
    expect(shopSizesForBusiness('dessert_cafe').map((s) => s.sqm)).toEqual([24, 48, 80]);
  });

  it('service times are positive and the market profile has every segment and only the business own menus', () => {
    for (const b of BUSINESS_LIST) {
      expect(b.service.fixedMin).toBeGreaterThan(0);
      expect(b.service.controllableMin).toBeGreaterThan(0);
      const m = b.market;
      expect(Object.keys(m.purchasePropensityPct), b.businessTypeId).toEqual([...SEGMENT_IDS]);
      expect(Object.keys(m.basketPct), b.businessTypeId).toEqual([...SEGMENT_IDS]);
      for (const [seg, rows] of Object.entries(m.basketPct)) expect(rows.reduce((a, r) => a + r[1], 0), `${b.businessTypeId} ${seg}`).toBe(100);
      const own = new Set(PRODUCT_LIST.filter((p) => p.businessTypeId === b.businessTypeId).map((p) => p.productId));
      for (const [productId, row] of Object.entries(m.productPreference)) {
        expect(own.has(productId), `${b.businessTypeId} preference for ${productId}`).toBe(true);
        expect(row, productId).toHaveLength(SEGMENT_IDS.length);
        expect(row.every((x) => Number.isInteger(x) && x > 0), productId).toBe(true);
      }
    }
  });

  it('the order add-on uses options of its own ingredient and a price for every star, without hardcoded allowedOptions', () => {
    const withAddOn = BUSINESS_LIST.filter((b) => b.orderAddOn);
    expect(withAddOn.map((b) => b.businessTypeId)).toEqual(['isan_food', 'northern_food']);
    for (const raw of (rawOrderAddOns as { addOns: Array<{ addOnId: string; allowedOptions?: unknown }> }).addOns) {
      expect(raw.allowedOptions, `${raw.addOnId} must auto-resolve from parentIngredientId`).toBeUndefined();
    }
    for (const b of withAddOn) {
      const a = b.orderAddOn!;
      expect(a.gramsPerUnit).toBeGreaterThan(0);
      for (const id of a.allowedOptions) {
        expect(INGREDIENT_OPTIONS[id]?.parentIngredientId, id).toBe(a.parentIngredientId);
        expect(a.priceThbByStars[String(INGREDIENT_OPTIONS[id].stars)], id).toBeGreaterThan(0);
      }
      for (const seg of Object.keys(a.minUnitsBySegment)) expect(SEGMENT_IDS as readonly string[]).toContain(seg);
    }
  });
});

describe('data/products/*.json', () => {
  it('product IDs are unique across every business and names are unique inside a business', () => {
    const ids = PRODUCT_LIST.map((p) => p.productId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of BUSINESS_LIST) {
      const names = PRODUCT_LIST.filter((p) => p.businessTypeId === b.businessTypeId).map((p) => p.displayNameTh);
      expect(new Set(names).size, b.businessTypeId).toBe(names.length);
    }
  });

  it('every menu is made on a family of its business and any extra machine it needs can be installed there', () => {
    for (const p of PRODUCT_LIST) {
      const b = BUSINESS_LIST.find((x) => x.businessTypeId === p.businessTypeId)!;
      expect(b.productionFamilies, p.productId).toContain(p.equipmentFamily);
      const pointFamilies = new Set(shopPointsOf(p.businessTypeId).flatMap((pt) => pt.families));
      for (const f of p.requiresEquipmentFamilies ?? []) expect(pointFamilies.has(f as never), `${p.productId} needs ${f}`).toBe(true);
    }
  });

  it('every recipe slot is a different ingredient, and every option exists under that ingredient with the same unit', () => {
    for (const p of PRODUCT_LIST) {
      const parents = p.recipeSlots.map((s) => s.parentIngredientId);
      expect(new Set(parents).size, p.productId).toBe(parents.length);
      for (const s of p.recipeSlots) {
        expect(s.quantity, `${p.productId} ${s.parentIngredientId}`).toBeGreaterThan(0);
        expect(s.allowedOptions.length, `${p.productId} ${s.parentIngredientId}`).toBeGreaterThan(0);
        for (const id of s.allowedOptions) {
          const o = INGREDIENT_OPTIONS[id];
          expect(o, `${p.productId} ${id}`).toBeDefined();
          expect(o.parentIngredientId, id).toBe(s.parentIngredientId);
          expect(o.recipeUnit, id).toBe(s.unit);
        }
      }
    }
  });

  it('recipe slots auto-link via parentIngredientId/optionGroups with no hardcoded allowedOptions and documented exclusions (AUM2-CHG-192)', () => {
    const groupsByParent = new Map<string, Set<string>>();
    for (const o of INGREDIENT_OPTION_LIST) {
      if (o.optionGroup) {
        if (!groupsByParent.has(o.parentIngredientId)) groupsByParent.set(o.parentIngredientId, new Set());
        groupsByParent.get(o.parentIngredientId)!.add(o.optionGroup);
      }
    }

    for (const [path, doc] of Object.entries(productFiles)) {
      for (const p of doc.products) {
        for (const slot of p.recipeSlots) {
          const tag = `${path}:${p.productId}:${slot.parentIngredientId}`;
          expect(slot.allowedOptions, `${tag} must not hardcode allowedOptions`).toBeUndefined();
          expect(
            Boolean(slot.excludeOptions?.length) && Boolean(slot.restrictOptions?.length),
            `${tag} cannot set both excludeOptions and restrictOptions`,
          ).toBe(false);
          if (slot.excludeOptions?.length || slot.restrictOptions?.length) {
            expect(slot.restrictionReason?.trim().length ?? 0, `${tag} requires restrictionReason`).toBeGreaterThan(0);
          } else {
            expect(slot.restrictionReason, `${tag} has restrictionReason without exclusion/restriction`).toBeUndefined();
          }
          for (const id of slot.excludeOptions ?? []) {
            expect(INGREDIENT_OPTIONS[id]?.parentIngredientId, `${tag} exclude ${id}`).toBe(slot.parentIngredientId);
          }
          for (const grp of slot.optionGroups ?? []) {
            expect(groupsByParent.get(slot.parentIngredientId)?.has(grp), `${tag} unknown optionGroup "${grp}"`).toBe(true);
          }
        }
      }
    }
  });

  it('links newly added higher-star ingredients across older and newer businesses automatically (AUM2-CHG-192)', () => {
    const slotOf = (productId: string, parent: string) =>
      PRODUCT_LIST.find((p) => p.productId === productId)!.recipeSlots.find((s) => s.parentIngredientId === parent)!.allowedOptions;

    // Ground pork (3 grades) & egg (3 grades) on boxed-meal omelet rice
    expect(slotOf('pork_omelet_rice', 'pork_meat')).toEqual(['pork_ground', 'pork_ground_lean', 'pork_ground_selected']);
    expect(slotOf('pork_omelet_rice', 'egg')).toEqual(['chicken_egg', 'duck_egg', 'chicken_egg_organic']);
    // Cut pork (4 grades including kurobuta 3★) on pork skewer and basil pork rice
    expect(slotOf('pork_skewer_set', 'pork_meat')).toEqual(['pork_belly', 'pork_tenderloin', 'pork_shoulder', 'pork_neck_kurobuta']);
    expect(slotOf('basil_pork_rice', 'pork_meat')).toEqual(['pork_belly', 'pork_tenderloin', 'pork_shoulder', 'pork_neck_kurobuta']);
    // Both cut + ground on garlic pork rice
    expect(slotOf('garlic_pork_rice', 'pork_meat')).toHaveLength(7);
    // Coffee beans (including Geisha 3★) and mineral water on coffee, while soups exclude mineral water
    expect(slotOf('coffee_latte_hot', 'coffee_bean')).toContain('coffee_bean_geisha');
    expect(slotOf('coffee_latte_hot', 'drinking_water')).toEqual(['drinking_water_basic', 'drinking_water_mineral']);
    expect(slotOf('north_gaeng_hang_lay_pork', 'drinking_water')).toEqual(['drinking_water_basic']);
    // Fruits (2★–3★) on smoothie & bingsu, lobster on tom yum noodle, black sticky rice restriction on bingsu
    expect(slotOf('mango_bingsu', 'mango')).toEqual(['mango_fresh', 'mango_nam_dok_mai', 'mango_nam_dok_mai_selected']);
    expect(slotOf('made_to_order_tom_yum_shrimp_noodle', 'shrimp')).toContain('lobster');
    expect(slotOf('black_sticky_rice_bingsu', 'sticky_rice')).toEqual(['sticky_rice_black', 'sticky_rice_black_luem_phua']);
  });

  it('packaging follows the selling unit: cups take cup + bag, sets and boxes take box + bag', () => {
    for (const p of PRODUCT_LIST) {
      expect(['set', 'box', 'cup'], p.productId).toContain(p.sellUnit);
      expect([p.requiresBox, p.requiresBag, p.requiresCup], p.productId).toEqual(p.sellUnit === 'cup' ? [false, true, true] : [true, true, false]);
    }
  });
});

describe('data/ingredients/*.json', () => {
  it('option IDs are unique, one ingredient lives in one category file, and split parents tag optionGroup on every option', () => {
    const ids = INGREDIENT_OPTION_LIST.map((o) => o.optionId);
    expect(new Set(ids).size).toBe(ids.length);
    const catOf = new Map<string, string>();
    const unitOf = new Map<string, string>();
    const byParent = new Map<string, typeof INGREDIENT_OPTION_LIST[number][]>();
    for (const c of INGREDIENT_CATEGORIES) {
      expect(c.nameTh.length, c.category).toBeGreaterThan(0);
      for (const o of c.options) {
        expect(catOf.get(o.parentIngredientId) ?? c.category, o.optionId).toBe(c.category);
        catOf.set(o.parentIngredientId, c.category);
        expect(unitOf.get(o.parentIngredientId) ?? o.recipeUnit, o.optionId).toBe(o.recipeUnit);
        unitOf.set(o.parentIngredientId, o.recipeUnit);
        const list = byParent.get(o.parentIngredientId) ?? [];
        list.push(o);
        byParent.set(o.parentIngredientId, list);
      }
    }
    // Whenever a parentIngredientId defines optionGroup on one option, every option under it must define optionGroup (AUM2-CHG-192).
    for (const [parentId, list] of byParent.entries()) {
      const tagged = list.filter((o) => o.optionGroup != null).length;
      expect(tagged === 0 || tagged === list.length, `${parentId} mixes tagged and untagged optionGroup`).toBe(true);
    }
  });

  it('units, storage and stars follow the game rules', () => {
    for (const o of INGREDIENT_OPTION_LIST) {
      expect(['fresh', 'dry'], o.optionId).toContain(o.storageClass);
      const pair = `${o.purchaseUnit}/${o.recipeUnit}`;
      expect(['kg/g', 'L/ml', 'tray/g'], o.optionId).toContain(pair);
      if (o.purchaseUnit === 'tray') expect([o.stockPerPurchaseUnit, o.displayUnit, o.gramsPerDisplayUnit], o.optionId).toEqual([1800, 'egg', 60]);
      else expect(o.stockPerPurchaseUnit, o.optionId).toBeUndefined();
      expect(o.basePriceThb, o.optionId).toBeGreaterThan(0);
      expect(o.starMultiplier, o.optionId).toBe(STAR_MULTIPLIER[o.stars]);
      expect(o.impactMultiplier, o.optionId).toBeGreaterThan(0);
    }
  });

  it('every option is used by a recipe, a topping or an order add-on', () => {
    const used = new Set([
      ...PRODUCT_LIST.flatMap((p) => p.recipeSlots.flatMap((s) => s.allowedOptions)),
      ...TOPPINGS.map((t) => t.optionId),
      ...BUSINESS_LIST.flatMap((b) => b.orderAddOn?.allowedOptions ?? []),
    ]);
    expect(INGREDIENT_OPTION_LIST.filter((o) => !used.has(o.optionId)).map((o) => o.optionId)).toEqual([]);
  });

  it('supply-shortage categories name only ingredients the game has, each in one category', () => {
    const parents = new Set(INGREDIENT_OPTION_LIST.map((o) => o.parentIngredientId));
    const seen = new Set<string>();
    for (const c of eventsData.supplyCategories) {
      for (const p of c.parents) {
        expect(parents.has(p), `${c.id} ${p}`).toBe(true);
        expect(seen.has(p), p).toBe(false);
        seen.add(p);
      }
    }
  });
});

describe('data/dlcs.json (AUM2-CHG-194)', () => {
  it('has unique dlcIds, valid visibilities, unique featureIds, and every referenced dlcId is registered', () => {
    const ids = DLC_LIST.map((p) => p.dlcId);
    expect(new Set(ids).size).toBe(ids.length);
    const features = new Set<string>();
    for (const pack of DLC_LIST) {
      expect(pack.dlcId).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(pack.nameTh.trim().length, pack.dlcId).toBeGreaterThan(0);
      expect(pack.descriptionTh.trim().length, pack.dlcId).toBeGreaterThan(0);
      expect(['hidden', 'locked'], pack.dlcId).toContain(pack.visibility);
      for (const feat of pack.features ?? []) {
        expect(features.has(feat), `${pack.dlcId} duplicate feature ${feat}`).toBe(false);
        features.add(feat);
      }
    }
    for (const b of BUSINESS_LIST) {
      if (b.dlcId) expect(DLC_PACKS[b.dlcId], `business ${b.businessTypeId}`).toBeDefined();
    }
    for (const p of PRODUCT_LIST) {
      if (p.dlcId) expect(DLC_PACKS[p.dlcId], `product ${p.productId}`).toBeDefined();
    }
    for (const eq of Object.values(EQUIPMENT_CATALOG)) {
      if (eq.dlcId) expect(DLC_PACKS[eq.dlcId], `equipment ${eq.equipmentId}`).toBeDefined();
    }
    for (const theme of Object.values(SHOP_THEMES)) {
      if (theme.dlcId) expect(DLC_PACKS[theme.dlcId], `theme ${theme.id}`).toBeDefined();
    }
    for (const ev of RANDOM_EVENTS) {
      if (ev.dlcId) expect(DLC_PACKS[ev.dlcId], `event ${ev.id}`).toBeDefined();
    }
  });
});
