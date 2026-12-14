// Data check for data/equipment.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import equipmentData from '../../data/equipment.json';
import balanceDoc from '../../docs/06_BALANCE_CONFIG_V1.md?raw';
import * as equipment from '../../src/config/equipment';
import type { EquipmentEffectKind } from '../../src/config/equipment';

type Row = Record<string, string>;
const models = equipmentData.models as Array<Record<string, unknown> & { equipmentId: string; family: string }>;

/** Rows of the first Markdown table after `marker` in file 06, keyed by header cell. */
function tableAfter(marker: string): Row[] {
  const start = balanceDoc.indexOf(marker);
  expect(start, `"${marker}" in file 06`).toBeGreaterThan(-1);
  const lines = balanceDoc.slice(start).split('\n');
  const first = lines.findIndex((l) => l.startsWith('|'));
  const cells = (l: string) => l.split('|').slice(1, -1).map((c) => c.trim());
  const head = cells(lines[first]);
  const rows: Row[] = [];
  for (const line of lines.slice(first + 2)) {
    if (!line.startsWith('|')) break;
    rows.push(Object.fromEntries(cells(line).map((c, i) => [head[i], c])));
  }
  return rows;
}

const num = (s: string) => Number(s.replace(/,/g, ''));
const pct = (s: string) => Math.round(num(s.replace('%', '')) * 100) / 10000;
const id = (s: string) => s.replace(/`/g, '');
const model = (equipmentId: string) => {
  const m = models.find((x) => x.equipmentId === equipmentId);
  expect(m, equipmentId).toBeDefined();
  return m!;
};

/** File 06 §5.1a effect text → effect kind and amount. */
const EFFECT_TEXT: Array<[RegExp, EquipmentEffectKind]> = [
  [/^Preparation Waste −([\d.]+) pp$/, 'prep_waste_pct'],
  [/^service time −([\d.]+) min\/order$/, 'service_min'],
  [/^Delivery Audience \+([\d.]+)%/, 'delivery_audience_pct'],
  [/^employee morale \+([\d.]+) per working day$/, 'morale_per_day'],
  [/^walk-in Attraction A \+([\d.]+)$/, 'attraction'],
  [/^Reputation \+([\d.]+)$/, 'reputation'],
];
function effectOf(text: string) {
  for (const [re, kind] of EFFECT_TEXT) {
    const m = re.exec(text);
    if (m) return { kind, amount: Number(m[1]) };
  }
  throw new Error(`Unknown effect text: ${text}`);
}

describe('data/equipment.json', () => {
  it('has schemaVersion 1 and one operator runs up to two grills (file 06 §5)', () => {
    expect(equipmentData.schemaVersion).toBe(1);
    expect(balanceDoc).toContain('One operator may control up to two grills');
    expect(equipmentData.maxGrillsPerOperator).toBe(2);
  });

  it('IDs, codes and prototype IDs are unique', () => {
    for (const key of ['equipmentId', 'code', 'prototypeId']) {
      const values = models.map((m) => m[key]);
      expect(new Set(values).size, key).toBe(values.length);
    }
  });

  it('every model has the fields its family needs', () => {
    const base = ['equipmentId', 'code', 'prototypeId', 'family', 'purchasePriceThb', 'dailyDepreciationRate',
      'fuelCostThbPerHour', 'electricityUnitsPerHour', 'waterUnitsPerHour'];
    const extra: Record<string, string[]> = {
      grill: ['capacitySetsPerHour'],
      stove: ['capacitySetsPerHour', 'operatorsPerUnit'],
      blender: ['capacitySetsPerHour', 'operatorsPerUnit'],
      shaver: ['capacitySetsPerHour', 'operatorsPerUnit'],
      juicer: ['capacitySetsPerHour', 'operatorsPerUnit', 'foodBonus'],
      fridge: ['capacityKgEq', 'freshStorageDurationDays'],
      dry_cabinet: ['capacityKgEq'],
      foam_mixer: [], // SP02 accessory: no capacity, no operator
      // AUM2-CHG-156: espresso machines and the mortar make menus; the toaster is presence only; the table has seats.
      espresso_machine: ['capacitySetsPerHour', 'operatorsPerUnit'],
      mortar: ['capacitySetsPerHour', 'operatorsPerUnit'],
      toaster: [],
      table: ['seats'],
      // Dish set and dishwasher: presence only, needed to seat dine-in customers (Aum, 2026-12-06).
      dish_set: [],
      dishwasher: [],
    };
    for (const m of models) {
      expect(Object.keys(m).sort(), m.equipmentId).toEqual([...base, ...(extra[m.family] ?? ['effect'])].sort());
      for (const [k, v] of Object.entries(m)) {
        if (typeof v === 'number') expect(v >= 0 && Number.isFinite(v), `${m.equipmentId}.${k}`).toBe(true);
      }
    }
  });

  it('grills match file 06 §5.1 Grill models', () => {
    const rows = tableAfter('**Grill models**');
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const m = model(id(r['Stable Equipment ID']));
      expect(m, r.Code).toMatchObject({
        code: r.Code, family: 'grill', purchasePriceThb: num(r['Purchase Price (THB)']),
        capacitySetsPerHour: num(r['Capacity (sets/hour/grill)']), dailyDepreciationRate: pct(r['Daily Depreciation Rate']),
        fuelCostThbPerHour: num(r['Fuel Cost (THB/hour)']), electricityUnitsPerHour: num(r['Electricity unit/hour']),
        waterUnitsPerHour: num(r['Water unit/hour']),
      });
    }
  });

  it('refrigerators match file 06 §5.1 Refrigerator models', () => {
    const rows = tableAfter('**Refrigerator models');
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const m = model(id(r['Stable Equipment ID']));
      expect(m, r.Code).toMatchObject({
        code: r.Code, family: 'fridge', purchasePriceThb: num(r['Purchase Price (THB)']),
        capacityKgEq: num(r['Capacity (kg-eq)']), dailyDepreciationRate: pct(r['Daily Depreciation Rate']),
        fuelCostThbPerHour: 0, electricityUnitsPerHour: num(r['Electricity unit/hour']),
        waterUnitsPerHour: num(r['Water unit/hour']), freshStorageDurationDays: num(r['Storage Duration'].replace(' days', '')),
      });
    }
  });

  it('dry cabinets match file 06 §5.1 Dry Storage Cabinet models', () => {
    const rows = tableAfter('**Dry Storage Cabinet models');
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const m = model(id(r['Stable Equipment ID']));
      expect(m, r.Code).toMatchObject({
        code: r.Code, family: 'dry_cabinet', purchasePriceThb: num(r['Purchase Price (THB)']),
        capacityKgEq: num(r['Capacity (kg-eq)']), dailyDepreciationRate: pct(r['Daily Depreciation Rate']),
        fuelCostThbPerHour: 0, electricityUnitsPerHour: num(r['Electricity unit/hour']),
        waterUnitsPerHour: num(r['Water unit/hour']),
      });
    }
  });

  it('grill, fridge and cabinet prototype IDs match file 06 §5.2', () => {
    const rows = tableAfter('## 5.2 Stable ID / Prototype Asset Mapping');
    expect(rows).toHaveLength(15);
    for (const r of rows) expect(model(id(r['Stable Equipment ID'])).prototypeId).toBe(id(r['Prototype ID']));
  });

  it('rear-counter and shelf models match file 06 §5.1a (AUM2-CHG-094)', () => {
    const rows = tableAfter('## 5.1a Rear-counter and shelf equipment');
    expect(rows).toHaveLength(24);
    for (const r of rows) {
      const m = model(id(r['Stable ID']));
      expect(m, r.Code).toEqual({
        equipmentId: id(r['Stable ID']), code: r.Code, prototypeId: id(r['Prototype ID']), family: id(r.Family),
        purchasePriceThb: num(r['Price THB']), dailyDepreciationRate: 0.005, fuelCostThbPerHour: 0,
        electricityUnitsPerHour: num(r['Electricity units/open hour']), waterUnitsPerHour: 0,
        effect: effectOf(r['Effect while installed']),
      });
    }
  });

  it('every model is in one of the file 06 tables', () => {
    // 39 pork-shop models (file 06 §5.1, §5.1a) + 5 boxed-meal stoves + 5 smoothie blenders + SP01 + SP02 + SP03 (§19.1)
    // + E01–E05, M01, T01, DS01, DW01 (§21, AUM2-CHG-156) + tables TB02–TB21 in place of TB01 (AUM2-CHG-168).
    expect(models).toHaveLength(81);
  });

  it('boxed-meal stoves match file 06 §19.1 (EQ-05, CHG-072)', () => {
    const rows = tableAfter('## 19.1 Equipment source data (EQ-05 and EQ-06)').filter((r) => /^S0\d$/.test(r.Code));
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const m = model(id(r['Stable ID']));
      expect(m.code).toBe(r.Code);
      expect(m.family).toBe('stove');
      expect(m.purchasePriceThb, r.Code).toBe(num(r['Purchase THB']));
      expect(m.capacitySetsPerHour, r.Code).toBe(num(r['Capacity/hour'].replace(/ boxes$/, '')));
      expect(m.dailyDepreciationRate, r.Code).toBe(pct(r['Depreciation/day']));
      expect(m.fuelCostThbPerHour, r.Code).toBe(num(r['Fuel THB/h']));
      expect(m.electricityUnitsPerHour, r.Code).toBe(num(r['Electricity units/h']));
      expect(m.waterUnitsPerHour, r.Code).toBe(m.family === 'dishwasher' ? 0.015 : 0);
      expect(m.waterUnitsPerHour, r.Code).toBe(num(r['Water units/h']));
      expect(m.operatorsPerUnit, r.Code).toBe(num(r.Staffing));
    }
  });

  it('smoothie blenders match file 06 §19.1 (EQ-06)', () => {
    const rows = tableAfter('## 19.1 Equipment source data (EQ-05 and EQ-06)').filter((r) => /^BL0\d$/.test(r.Code));
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      const m = model(id(r['Stable ID']));
      expect(m.code).toBe(r.Code);
      expect(m.family).toBe('blender');
      expect(m.purchasePriceThb, r.Code).toBe(num(r['Purchase THB']));
      expect(m.capacitySetsPerHour, r.Code).toBe(num(r['Capacity/hour'].replace(/ cups$/, '')));
      expect(m.dailyDepreciationRate, r.Code).toBe(pct(r['Depreciation/day']));
      expect(m.fuelCostThbPerHour, r.Code).toBe(num(r['Fuel THB/h']));
      expect(m.electricityUnitsPerHour, r.Code).toBe(num(r['Electricity units/h']));
      expect(m.waterUnitsPerHour, r.Code).toBe(m.family === 'dishwasher' ? 0.015 : 0);
      expect(m.waterUnitsPerHour, r.Code).toBe(num(r['Water units/h']));
      expect(m.operatorsPerUnit, r.Code).toBe(1);
    }
  });

  it('bingsu ice shaver SP01 and cold-press juicer SP03 match file 06 §19.1 (EQ-06)', () => {
    const rows = tableAfter('## 19.1 Equipment source data (EQ-05 and EQ-06)').filter((r) => ['SP01', 'SP03'].includes(r.Code));
    expect(rows).toHaveLength(2);
    for (const r of rows) {
      const m = model(id(r['Stable ID']));
      expect(m.code).toBe(r.Code);
      expect(m.family).toBe(r.Code === 'SP01' ? 'shaver' : 'juicer');
      expect(m.purchasePriceThb, r.Code).toBe(num(r['Purchase THB']));
      expect(m.capacitySetsPerHour, r.Code).toBe(num(r['Capacity/hour'].replace(/ (bingsu units|cold press cups)$/, '')));
      expect(m.dailyDepreciationRate, r.Code).toBe(pct(r['Depreciation/day']));
      expect(m.fuelCostThbPerHour, r.Code).toBe(num(r['Fuel THB/h']));
      expect(m.electricityUnitsPerHour, r.Code).toBe(num(r['Electricity units/h']));
      expect(m.waterUnitsPerHour, r.Code).toBe(m.family === 'dishwasher' ? 0.015 : 0);
      expect(m.waterUnitsPerHour, r.Code).toBe(num(r['Water units/h']));
    }
    // Only SP03 adds food quality (+5, file 08 §23).
    expect(models.filter((m) => 'foodBonus' in m).map((m) => [m.equipmentId, m.foodBonus])).toEqual([['cold_press_juicer', 5]]);
  });

  it('cream-cheese foam mixer SP02 matches file 06 §19.1 and has no capacity', () => {
    const r = tableAfter('## 19.1 Equipment source data (EQ-05 and EQ-06)').find((x) => x.Code === 'SP02')!;
    const m = model(id(r['Stable ID']));
    expect(m.family).toBe('foam_mixer');
    expect(m.purchasePriceThb).toBe(num(r['Purchase THB']));
    expect(m.dailyDepreciationRate).toBe(pct(r['Depreciation/day']));
    expect(m.fuelCostThbPerHour).toBe(num(r['Fuel THB/h']));
    expect(m.electricityUnitsPerHour).toBe(num(r['Electricity units/h']));
    expect(m.waterUnitsPerHour).toBe(num(r['Water units/h']));
    expect('capacitySetsPerHour' in m).toBe(false);
  });

  it('coffee and Isan equipment, toaster and table match file 06 §21 (AUM2-CHG-156)', () => {
    const rows = tableAfter('# 21. Coffee and Isan equipment, toaster and dine-in table');
    expect(rows).toHaveLength(29);
    for (const r of rows) {
      const m = model(id(r['Stable ID']));
      expect([m.code, m.family, m.purchasePriceThb], r.Code).toEqual([r.Code, id(r.Family), num(r['Purchase THB'])]);
      expect(m.dailyDepreciationRate, r.Code).toBe(pct(r['Depreciation/day']));
      expect(m.electricityUnitsPerHour, r.Code).toBe(num(r['Electricity units/h']));
      expect(m.waterUnitsPerHour, r.Code).toBe(m.family === 'dishwasher' ? 0.015 : 0);
      if (r['Capacity/hour'].endsWith('seats')) expect(m.seats).toBe(num(r['Capacity/hour'].replace(' seats', '')));
      else if (r['Capacity/hour'] === '—') expect(m.capacitySetsPerHour).toBeUndefined();
      else expect([m.capacitySetsPerHour, m.operatorsPerUnit], r.Code).toEqual([num(r['Capacity/hour']), num(r.Operators)]);
    }
  });

  it('every item lasts 1.5 times longer: the game divides the listed rate by 1.5 (AUM2-CHG-156)', () => {
    expect(equipmentData.depreciationLifeMultiplier).toBe(1.5);
    expect(equipment.getEquipment('grill_iron').dailyDepreciationRate * 1500).toBeCloseTo(10, 9);
    expect(balanceDoc).toContain('every item lasts 1.5 times longer than its listed rate says');
  });

  it('one operator runs 2 grills, 1 stove or 2 drink machines that share the limit (file 06 §2, §19.1)', () => {
    expect(equipmentData.maxStationsPerOperator).toEqual({ grill: 2, stove: 1, drink: 2, espresso_machine: 1, mortar: 1 });
    expect(equipmentData.operatorGroups).toEqual({ blender: 'drink', shaver: 'drink', juicer: 'drink' });
  });

  it('config exports exactly what the game used before the move to JSON', () => {
    // Fingerprint of JSON.stringify(src/config/equipment.ts exports); recaptured when the smoothie blenders were added (AUM2-CHG-121)
    // and for AUM2-CHG-156 (espresso machines, mortar, toaster, table, dish set, dishwasher; every model lasts 1.5 × longer)
    // and AUM2-CHG-168 (tables TB02–TB21 in place of TB01) and AUM2-CHG-176 (tables TB02–TB21 seat 6)
    // and AUM2-CHG-195 (desk fans RC10–RC12 changed from stamina_per_hour to morale_per_day).
    const text = JSON.stringify(equipment);
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([24002, '621f7320', '0eb3c642']);
  });
});
