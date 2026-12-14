// Data check for data/products/*.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import { PRODUCT_LIST } from '../../src/config/products';
import { INGREDIENT_OPTION_LIST } from '../../src/config/ingredients';
import equipmentData from '../../data/equipment.json';
import productRegister from '../../data/CHG062/AUM2_Approved_Product_Register_CHG062.md?raw';
import recipeDoc from '../../docs/08_GLOBAL_INGREDIENT_RECIPE_FOOD_QUALITY_SYSTEM.md?raw';
import * as products from '../../src/config/products';

const productData = { schemaVersion: 1, products: PRODUCT_LIST };
const ingredientData = { options: INGREDIENT_OPTION_LIST };
const everyItem = productData.products;
/**
 * The 24 menus of the CHG-062 Product Register are checked against it here; the menus AUM2-CHG-156 added from
 * AUM2_45_Menus.xlsx are checked by tests/data/integrity.test.ts.
 */
const REGISTERED = new Set([...productRegister.matchAll(/^\| `(\w+)` \|/gm)].map((m) => m[1]));
const allItems = everyItem.filter((p) => REGISTERED.has(p.productId));
const items = allItems.filter((p) => p.businessTypeId === 'pork_skewer');
const boxed = allItems.filter((p) => p.businessTypeId === 'boxed_meal');
const smoothies = allItems.filter((p) => p.businessTypeId === 'smoothie' && p.equipmentFamily === 'blender');
const bingsu = allItems.filter((p) => p.equipmentFamily === 'shaver');
const coldPress = allItems.filter((p) => p.equipmentFamily === 'juicer');

/** Thai ingredient names in the CHG-062 register → parent ingredient IDs (file 02 pork menu text). */
const THAI_PARENT: Record<string, string> = {
  หมู: 'pork_meat',
  ข้าวเหนียว: 'sticky_rice',
  เครื่องหมัก: 'pork_marinade',
  นมสด: 'milk_base',
  พริกไทยดำ: 'black_pepper',
};

/** Rows of the first Markdown table after `marker`, keyed by header cell. */
function tableAfter(doc: string, marker: string): Array<Record<string, string>> {
  const start = doc.indexOf(marker);
  expect(start, `"${marker}"`).toBeGreaterThan(-1);
  const lines = doc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('|'));
  const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
  const head = cells(lines[first]);
  const rows: Array<Record<string, string>> = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(Object.fromEntries(cells(line).map((c, i) => [head[i], c])));
  }
  return rows;
}
const id = (s: string) => s.replace(/`/g, '');

describe('data/products.json', () => {
  it('has schemaVersion 1 and unique product IDs and names', () => {
    expect(productData.schemaVersion).toBe(1);
    for (const key of ['productId', 'displayNameTh'] as const) {
      const values = items.map((p) => p[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
  });

  it('every recipe option exists in data/ingredients.json under the slot ingredient, with the same unit', () => {
    for (const p of items) {
      const parents = p.recipeSlots.map((s) => s.parentIngredientId);
      expect(new Set(parents).size, p.productId).toBe(parents.length);
      for (const slot of p.recipeSlots) {
        expect(slot.quantity, `${p.productId} ${slot.parentIngredientId}`).toBeGreaterThan(0);
        expect(slot.allowedOptions.length).toBeGreaterThan(0);
        for (const optionId of slot.allowedOptions) {
          const option = ingredientData.options.find((o) => o.optionId === optionId);
          expect(option, optionId).toBeDefined();
          expect(option!.parentIngredientId, optionId).toBe(slot.parentIngredientId);
          expect(option!.recipeUnit, optionId).toBe(slot.unit);
        }
      }
    }
  });

  it('every product matches the CHG-062 Product Register', () => {
    const rows = tableAfter(productRegister, '| Product ID | Menu |');
    const grillCodes = equipmentData.models.filter((m) => m.family === 'grill').map((m) => m.code).sort();
    for (const p of items) {
      const row = rows.find((r) => id(r['Product ID']) === p.productId);
      expect(row, p.productId).toBeDefined();
      expect(row!.Menu).toBe(p.displayNameTh);
      const recipe = row!['Recipe ingredients/quantity'].split(';').map((part) => {
        const m = /^(\S+) ([\d.]+) (g|ml)$/.exec(part.trim());
        expect(m, part).not.toBeNull();
        return { parentIngredientId: THAI_PARENT[m![1]], quantity: Number(m![2]), unit: m![3] };
      });
      expect(p.recipeSlots.map(({ parentIngredientId, quantity, unit }) => ({ parentIngredientId, quantity, unit })))
        .toEqual(recipe);
      expect(row!.Primary === 'Box ×1', p.productId).toBe(p.requiresBox);
      expect(row!.Primary === 'Cup ×1', p.productId).toBe(p.requiresCup);
      expect(row!.Bag === 'Bag ×1', p.productId).toBe(p.requiresBag);
      expect(row!.Equipment).toBe(`${grillCodes[0]}–${grillCodes[grillCodes.length - 1]}`);
      expect(p.equipmentFamily).toBe('grill');
      expect(p.sellUnit).toBe('set');
    }
  });

  it('boxed-meal products match the CHG-062 Product Register and file 08 §28', () => {
    const THAI: Record<string, string> = {
      หมู: 'pork_meat', ไก่: 'chicken_meat', ข้าวสารหอมมะลิ: 'jasmine_rice', กระเทียม: 'garlic', ใบกะเพรา: 'holy_basil',
      พริก: 'chili', เครื่องปรุงรวม: 'cooking_seasoning', น้ำมันปรุงอาหาร: 'cooking_oil', ไข่ไก่: 'egg',
    };
    const register = tableAfter(productRegister, '| Product ID | Menu |');
    const compat = tableAfter(recipeDoc, '## ข้าวกล่อง — 5 Products');
    expect(boxed).toHaveLength(5);
    expect(compat).toHaveLength(5);
    const stoveCodes = equipmentData.models.filter((m) => m.family === 'stove').map((m) => m.code);
    for (const p of boxed) {
      const row = register.find((r) => id(r['Product ID']) === p.productId)!;
      expect(row, p.productId).toBeDefined();
      expect(row.Menu).toBe(p.displayNameTh);
      // Recipe amounts: 2 eggs are kept as 120 g-eq (60 g per egg, file 06 §19).
      const recipe = row['Recipe ingredients/quantity'].split(';').map((part) => {
        const m = /^(\S+) ([\d.]+) (g|ml|ฟอง)$/.exec(part.trim());
        expect(m, part).not.toBeNull();
        const q = Number(m![2]);
        return m![3] === 'ฟอง' ? { parentIngredientId: THAI[m![1]], quantity: q * 60, unit: 'g' } : { parentIngredientId: THAI[m![1]], quantity: q, unit: m![3] };
      });
      expect(p.recipeSlots.map(({ parentIngredientId, quantity, unit }) => ({ parentIngredientId, quantity, unit }))).toEqual(recipe);
      expect([row.Primary, row.Bag]).toEqual(['Box ×1', 'Bag ×1']);
      expect(row.Equipment).toBe('S01–S05 + pan');
      expect(stoveCodes).toEqual(['S01', 'S02', 'S03', 'S04', 'S05']);
      expect([p.equipmentFamily, p.sellUnit, p.requiresBox, p.requiresBag, p.requiresCup]).toEqual(['stove', 'box', true, true, false]);
      const c = compat.find((r) => id(r['Product ID']) === p.productId)!;
      const text = `${c['วัตถุดิบหลักที่เลือกได้']}; ${c['วัตถุดิบประกอบที่เลือกได้']}`;
      const slots = [...text.matchAll(/`(\w+)` \(([^)]*)\)/g)].map((m) => ({
        parentIngredientId: m[1],
        allowedOptions: m[2].split('/').map((o) => id(o.trim())),
      }));
      // §28 lists chili and oil in a different order than the Register for some menus: compare by ingredient.
      const byParent = (list: { parentIngredientId: string }[]) => [...list].sort((x, y) => x.parentIngredientId.localeCompare(y.parentIngredientId));
      expect(byParent(p.recipeSlots.map(({ parentIngredientId, allowedOptions }) => ({ parentIngredientId, allowedOptions })))).toEqual(byParent(slots));
    }
  });

  it('smoothie products match the CHG-062 Product Register and file 08 §28', () => {
    const THAI: Record<string, string> = {
      กล้วย: 'banana', มะม่วง: 'mango', แตงโม: 'watermelon', สับปะรด: 'pineapple', สตรอว์เบอร์รี: 'strawberry', ส้ม: 'orange',
      แก้วมังกร: 'dragonfruit', อะโวคาโด: 'avocado', มะพร้าว: 'coconut', กีวี: 'kiwi', น้ำเชื่อม: 'sweetener_base', น้ำแข็ง: 'ice', นมสด: 'milk_base',
    };
    const register = tableAfter(productRegister, '| Product ID | Menu |');
    const compat = tableAfter(recipeDoc, '## Smoothie — 10 Products');
    expect(smoothies).toHaveLength(10);
    expect(compat).toHaveLength(10);
    for (const p of smoothies) {
      const row = register.find((r) => id(r['Product ID']) === p.productId)!;
      expect(row, p.productId).toBeDefined();
      expect(row.Menu).toBe(p.displayNameTh);
      const recipe = row['Recipe ingredients/quantity'].split(';').map((part) => {
        const m = /^(\S+) ([\d.]+) (g|ml)$/.exec(part.trim());
        expect(m, part).not.toBeNull();
        return { parentIngredientId: THAI[m![1]], quantity: Number(m![2]), unit: m![3] };
      });
      expect(p.recipeSlots.map(({ parentIngredientId, quantity, unit }) => ({ parentIngredientId, quantity, unit }))).toEqual(recipe);
      expect([row.Primary, row.Bag, row.Equipment]).toEqual(['Cup ×1', 'Bag ×1', 'BL01–BL05']);
      expect([p.equipmentFamily, p.sellUnit, p.requiresBox, p.requiresBag, p.requiresCup]).toEqual(['blender', 'cup', false, true, true]);
      const c = compat.find((r) => id(r['Product ID']) === p.productId)!;
      const text = `${c['วัตถุดิบหลักที่เลือกได้']}; ${c['วัตถุดิบประกอบที่เลือกได้']}`;
      const slots = [...text.matchAll(/`(\w+)` \(([^)]*)\)/g)].map((m) => ({
        parentIngredientId: m[1],
        allowedOptions: m[2].split('/').map((o) => id(o.trim())),
      }));
      expect(p.recipeSlots.map(({ parentIngredientId, allowedOptions }) => ({ parentIngredientId, allowedOptions }))).toEqual(slots);
    }
  });

  it('bingsu and cold press products match the CHG-062 Product Register and file 08 §28', () => {
    const THAI: Record<string, string> = {
      มะม่วง: 'mango', สตรอว์เบอร์รี: 'strawberry', แตงโม: 'watermelon', ส้ม: 'orange', สับปะรด: 'pineapple',
      น้ำเชื่อม: 'sweetener_base', น้ำแข็ง: 'ice', นมสด: 'milk_base',
    };
    const register = tableAfter(productRegister, '| Product ID | Menu |');
    const check = (list: typeof allItems, section: string, machine: string) => {
      const compat = tableAfter(recipeDoc, section);
      expect(compat).toHaveLength(list.length);
      for (const p of list) {
        const row = register.find((r) => id(r['Product ID']) === p.productId)!;
        expect(row, p.productId).toBeDefined();
        expect(row.Menu).toBe(p.displayNameTh);
        const recipe = row['Recipe ingredients/quantity'].split(';').map((part) => {
          const m = /^(\S+) ([\d.]+) (g|ml)$/.exec(part.trim());
          expect(m, part).not.toBeNull();
          return { parentIngredientId: THAI[m![1]], quantity: Number(m![2]), unit: m![3] };
        });
        expect(p.recipeSlots.map(({ parentIngredientId, quantity, unit }) => ({ parentIngredientId, quantity, unit }))).toEqual(recipe);
        expect([row.Primary, row.Bag, row.Equipment]).toEqual(['Cup ×1', 'Bag ×1', machine]);
        expect([p.sellUnit, p.requiresBox, p.requiresBag, p.requiresCup]).toEqual(['cup', false, true, true]);
        const c = compat.find((r) => id(r['Product ID']) === p.productId)!;
        const text = `${c['วัตถุดิบหลักที่เลือกได้']}; ${c['วัตถุดิบประกอบที่เลือกได้']}`;
        const slots = [...text.matchAll(/`(\w+)` \(([^)]*)\)/g)].map((m) => ({
          parentIngredientId: m[1],
          allowedOptions: m[2].split('/').map((o) => id(o.trim())),
        }));
        expect(p.recipeSlots.map(({ parentIngredientId, allowedOptions }) => ({ parentIngredientId, allowedOptions }))).toEqual(slots);
      }
    };
    check(bingsu, '## Bingsu — 3 Products', 'SP01');
    check(coldPress, '## Cold Press — 3 Products', 'SP03');
  });

  it('allowed options match file 08 §28 Global Recipe Option Compatibility', () => {
    const rows = tableAfter(recipeDoc, '## หมูปิ้ง — 3 Products');
    expect(rows).toHaveLength(items.length);
    for (const p of items) {
      const row = rows.find((r) => id(r['Product ID']) === p.productId);
      expect(row, p.productId).toBeDefined();
      const text = `${row!['วัตถุดิบหลักที่เลือกได้']}; ${row!['วัตถุดิบประกอบที่เลือกได้']}`;
      const slots = [...text.matchAll(/`(\w+)` \(([^)]*)\)/g)].map((m) => ({
        parentIngredientId: m[1],
        allowedOptions: m[2].split('/').map((o) => id(o.trim())),
      }));
      expect(p.recipeSlots.map(({ parentIngredientId, allowedOptions }) => ({ parentIngredientId, allowedOptions })))
        .toEqual(slots);
    }
  });

  it('config exports exactly what the game used before the move to JSON', () => {
    // Fingerprint of JSON.stringify(src/config/products.ts exports); recaptured when ground pork left ข้าวกะเพราหมูชิ้น (AUM2-CHG-133)
    // and for AUM2-CHG-156 (products split by business, 90 new menus; the 24 old menus are unchanged, checked against
    // the old data/products.json at the move); recaptured for AUM2-CHG-157 (Aum 2026-12-06: shared sticky rice / milk /
    // palm sugar / tomato option sets, whole shrimp / mackerel / corn quantities, fruit instead of juice) and for AUM2-CHG-160
    // (Aum 2026-12-06: smaller fruit / orange / coffee / beef amounts in 6 menus so the plain version costs 30–60% of its price), for AUM2-CHG-161 (the 8 bingsu moved to the
    // dessert cafe: only their businessTypeId changed, +4 characters in each of their 16 appearances, and their place in the list), and for AUM2-CHG-192 (auto-linked recipe slots
    // resolving higher-star options from parentIngredientId/optionGroups with documented excludeOptions/restrictOptions).
    const text = JSON.stringify(products);
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([243567, 'f8663ee7', '051958e9']);
  });
});
