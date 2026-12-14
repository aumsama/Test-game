// Data check for data/ingredients/*.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import { INGREDIENT_CATEGORIES, INGREDIENT_OPTION_LIST } from '../../src/config/ingredients';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import * as ingredients from '../../src/config/ingredients';

const options = INGREDIENT_OPTION_LIST;
const ingredientData = { schemaVersion: Math.min(...INGREDIENT_CATEGORIES.map((c) => (c as unknown as { schemaVersion: number }).schemaVersion)) };

/** Rows of the file 06 table "Balance ร้านหมูปิ้งที่เลือกใช้ — AUM2-CHG-048", keyed by Thai option name. */
function chg048Rows(): Map<string, string[]> {
  const start = balanceDoc.indexOf('### Balance ร้านหมูปิ้งที่เลือกใช้ — AUM2-CHG-048');
  expect(start, 'CHG-048 section in file 06').toBeGreaterThan(-1);
  const lines = balanceDoc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('| วัตถุดิบ | BasePrice'));
  const rows = new Map<string, string[]>();
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    rows.set(cells[0], cells);
  }
  return rows;
}

describe('data/ingredients.json', () => {
  it('has schemaVersion 1', () => {
    expect(ingredientData.schemaVersion).toBe(1);
  });

  it('every option has the right fields and value types', () => {
    const keys = ['optionId', 'parentIngredientId', 'displayNameTh', 'storageClass', 'purchaseUnit', 'recipeUnit',
      'basePriceThb', 'stars', 'starMultiplier', 'impactMultiplier'];
    // Eggs are bought by the tray and stocked in g-eq (file 06 §19).
    const eggKeys = [...keys, 'stockPerPurchaseUnit', 'displayUnit', 'gramsPerDisplayUnit'];
    for (const o of options) {
      const expected = [...(o.purchaseUnit === 'tray' ? eggKeys : keys), ...(o.optionGroup !== undefined ? ['optionGroup'] : [])];
      expect(Object.keys(o).sort()).toEqual(expected.sort());
      expect(o.optionId).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(o.parentIngredientId).toMatch(/^[a-z][a-z0-9_]*$/);
      if (o.optionGroup !== undefined) expect(o.optionGroup).toMatch(/^[a-z][a-z0-9_]*$/);
      expect(o.displayNameTh.trim().length).toBeGreaterThan(0);
      expect(['fresh', 'dry']).toContain(o.storageClass);
      // Solids buy kg and use g; liquids buy L and use ml (file 06 CHG-048).
      expect([['kg', 'g'], ['L', 'ml'], ['tray', 'g']]).toContainEqual([o.purchaseUnit, o.recipeUnit]);
      expect(o.basePriceThb).toBeGreaterThan(0);
      expect(Number.isInteger(o.stars) && o.stars >= 1 && o.stars <= 5).toBe(true);
      expect(o.starMultiplier).toBeGreaterThan(0);
      expect(o.impactMultiplier).toBeGreaterThan(0);
    }
  });

  it('IDs and Thai names are unique', () => {
    const ids = options.map((o) => o.optionId);
    expect(new Set(ids).size).toBe(ids.length);
    const names = options.map((o) => o.displayNameTh);
    expect(new Set(names).size).toBe(names.length);
  });

  it('every option matches its row in the file 06 CHG-048 Balance table', () => {
    const rows = chg048Rows();
    // Only the pork-shop options (CHG-048); boxed-meal options are checked against §14 and §19 below.
    for (const o of options.filter((x) => rows.has(x.displayNameTh))) {
      const row = rows.get(o.displayNameTh);
      expect(row, o.displayNameTh).toBeDefined();
      const [, price, unit, stars, starMultiplier, impact] = row!;
      expect(Number(price), o.optionId).toBe(o.basePriceThb);
      expect(unit, o.optionId).toBe(`บาท/${o.purchaseUnit}`);
      expect(stars, o.optionId).toBe('★'.repeat(o.stars));
      expect(Number(starMultiplier), o.optionId).toBe(o.starMultiplier);
      expect(impact, o.optionId).toBe(`${o.impactMultiplier}×`);
    }
  });

  it('boxed-meal options match file 06 §19 (CHG-062) and the §14 meat catalog', () => {
    const find = (id: string) => options.find((o) => o.optionId === id)!;
    const cells = (line: string) => line.split('|').slice(1, -1).map((c) => c.trim());
    const section = balanceDoc.slice(balanceDoc.indexOf('# 19. CHG-062'), balanceDoc.indexOf('## 19.1'));
    let checked = 0;
    for (const line of section.split('\n').filter((l) => l.startsWith('| ') && l.includes('`'))) {
      const [parent, optionId, name, unit, quantity, , price, stars, mult, impact, cls] = cells(line);
      const o = options.find((x) => x.optionId === optionId.replace(/`/g, ''));
      if (!o) continue; // topping options come with their business
      checked += 1;
      expect(o.parentIngredientId).toBe(parent);
      expect(o.displayNameTh).toBe(name);
      expect(o.basePriceThb).toBe(Number(price));
      expect(o.stars).toBe(Number(stars));
      expect(o.starMultiplier).toBe(Number(mult));
      expect(`${o.impactMultiplier}×`).toBe(impact);
      expect(o.storageClass).toBe(cls.toLowerCase());
      expect(o.purchaseUnit).toBe(unit === 'ถาด' ? 'tray' : unit);
      if (unit === 'ถาด') expect(o.stockPerPurchaseUnit).toBe(Number(quantity) * 60); // 30 eggs × 60 g-eq
    }
    // 9 boxed-meal rows + 10 smoothie fruits + syrup + ice + cream cheese + whipped cream, plus duck egg
    // (in the 45-menu file, AUM2-CHG-156).
    expect(checked).toBe(24);
    // §14 meat catalog: name, price, stars (★ = 0.40, ★★ = 0.50).
    for (const [optionId, name, price, stars] of [
      ['pork_ground', 'หมูบด', 115, 1], ['pork_shoulder', 'หัวไหล่หมู', 135, 1],
      ['chicken_ground', 'ไก่บด', 85, 1], ['turkey_ground', 'ไก่งวงบด', 445, 2],
      ['chicken_breast', 'อกไก่', 95, 1], ['chicken_tenderloin', 'สันในไก่', 105, 1],
    ] as const) {
      const o = find(optionId);
      expect([o.displayNameTh, o.basePriceThb, o.stars, o.impactMultiplier]).toEqual([name, price, stars, 1]);
      expect(o.starMultiplier).toBe(stars === 1 ? 0.4 : 0.5);
      expect(balanceDoc).toContain(`\`${optionId}\` | ${name}`);
    }
  });

  it('the four topping options match file 06 §20', () => {
    const find = (id: string) => options.find((o) => o.optionId === id)!;
    for (const [optionId, parent, price, cls] of [
      ['cocoa_powder_basic', 'cocoa_powder', 220, 'dry'], ['wafer_basic', 'wafer', 120, 'dry'],
      ['pearl_ready_to_use_basic', 'tapioca_pearl', 60, 'fresh'], ['fruit_jelly_basic', 'fruit_jelly', 100, 'fresh'],
    ] as const) {
      const o = find(optionId);
      expect([o.parentIngredientId, o.basePriceThb, o.storageClass, o.stars, o.starMultiplier, o.impactMultiplier, o.purchaseUnit])
        .toEqual([parent, price, cls, 1, 0.4, 1, 'kg']);
      expect(balanceDoc).toContain(`\`${optionId}\``);
    }
  });

  it('config exports exactly what the game used before the move to JSON', () => {
    // Fingerprint of JSON.stringify(src/config/ingredients.ts exports); recaptured when the smoothie options were added (AUM2-CHG-121)
    // and for AUM2-CHG-156 (options split into category files, 188 new options; of the 42 old options only the
    // name of cooking_seasoning_basic changed, checked against the old data/ingredients.json at the move); recaptured for
    // AUM2-CHG-157 (Aum 2026-12-06: plain market names, shared sticky rice / palm sugar / milk sets, juices replaced by fruit) and
    // for AUM2-CHG-192 (optionGroup tags added on pork_meat, chicken_meat, and bamboo_shoot options).
    const text = JSON.stringify(ingredients);
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([173615, 'e52c9821', '21ee21f3']);
  });
});
