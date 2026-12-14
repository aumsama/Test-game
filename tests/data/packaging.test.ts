// Data check for data/packaging.json (runs with every npm test).
import { describe, expect, it } from 'vitest';
import packagingData from '../../data/packaging.json';
import approvedCsv from '../../data/CHG062/AUM2_Global_Packaging_Catalog_V1_CHG062.csv?raw';
import * as packaging from '../../src/config/packaging';

const options = packagingData.options;

/** Approved catalog rows (CHG-062 CSV), keyed by Resource ID. The CSV has no quoted fields. */
function csvRows(): Map<string, Record<string, string>> {
  const [header, ...lines] = approvedCsv.trim().split(/\r?\n/);
  const cols = header.split(',');
  const rows = new Map<string, Record<string, string>>();
  for (const line of lines) {
    const cells = line.split(',');
    const row = Object.fromEntries(cols.map((c, i) => [c, cells[i]]));
    rows.set(row['Resource ID'], row);
  }
  return rows;
}

describe('data/packaging.json', () => {
  it('has schemaVersion 1 and the pack constants', () => {
    expect(packagingData.schemaVersion).toBe(1);
    expect(packagingData.piecesPerPack).toBe(100);
    expect(packagingData.packWeightG).toBe(packagingData.piecesPerPack * packagingData.pieceWeightG);
    expect(Number.isInteger(packagingData.piecesPerKgEq) && packagingData.piecesPerKgEq > 0).toBe(true);
  });

  it('every option has the right fields and value types', () => {
    const keys = ['resourceId', 'category', 'tier', 'displayNameTh', 'packPriceThb', 'costPerPieceThb', 'preferenceBonus'];
    for (const o of options) {
      expect(Object.keys(o).sort()).toEqual([...keys].sort());
      expect(o.resourceId).toMatch(/^packaging_(box|cup|bag)_[a-z_]+_t[1-4]$/);
      expect(['box', 'cup', 'bag']).toContain(o.category);
      expect(o.resourceId.startsWith(`packaging_${o.category}_`)).toBe(true);
      expect(Number.isInteger(o.tier) && o.tier >= 1 && o.tier <= 4).toBe(true);
      expect(o.resourceId.endsWith(`_t${o.tier}`)).toBe(true);
      expect(o.displayNameTh.trim().length).toBeGreaterThan(0);
      expect(o.packPriceThb).toBeGreaterThan(0);
      expect(o.costPerPieceThb).toBeCloseTo(o.packPriceThb / packagingData.piecesPerPack, 10);
      expect(Number.isInteger(o.preferenceBonus) && o.preferenceBonus >= 0).toBe(true);
    }
  });

  it('IDs are unique and each category has one option per tier', () => {
    const ids = options.map((o) => o.resourceId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const category of ['box', 'cup', 'bag']) {
      const tiers = options.filter((o) => o.category === category).map((o) => o.tier).sort();
      expect(tiers).toEqual([1, 2, 3, 4]);
    }
  });

  it('every option matches the approved CHG-062 catalog row', () => {
    const rows = csvRows();
    for (const o of options) {
      const row = rows.get(o.resourceId);
      expect(row, o.resourceId).toBeDefined();
      expect(row!['Category'].toLowerCase()).toBe(o.category);
      expect(row!['Tier']).toBe(`Tier ${o.tier}`);
      expect(row!['Display Name']).toBe(o.displayNameTh);
      expect(Number(row!['Pieces per Pack'])).toBe(packagingData.piecesPerPack);
      expect(Number(row!['Pack Weight (g)'])).toBe(packagingData.packWeightG);
      expect(Number(row!['Pack Price (THB)'])).toBe(o.packPriceThb);
      expect(Number(row!['Cost per Piece (THB)'])).toBe(o.costPerPieceThb);
      expect(Number(row!['ProductPreference Bonus'])).toBe(o.preferenceBonus);
    }
    // All 12 catalog rows (4 boxes, 4 cups for the smoothie shop, 4 bags) are in the game.
    expect(options.map((o) => o.resourceId).sort()).toEqual([...rows.keys()].sort());
  });

  it('config exports exactly what the game used before the move to JSON', () => {
    // Fingerprint of JSON.stringify(src/config/packaging.ts exports) captured before the move.
    const text = JSON.stringify(packaging);
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([2478, '41b93b80', '313ebe4e']);
  });
});
