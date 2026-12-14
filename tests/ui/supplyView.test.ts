import { describe, expect, it } from 'vitest';
import { expiryFirst, matchesSupply, sortSupply } from '../../src/ui/supplyView';

describe('supply view filters and ordering', () => {
  it('searches Thai names and trims the query', () => {
    expect(matchesSupply('เนื้อหมู', ' หมู ', 'all', 1, false)).toBe(true);
    expect(matchesSupply('เนื้อไก่', 'หมู', 'all', 1, false)).toBe(false);
    expect(matchesSupply('Rice', 'rice', 'all', 0, false)).toBe(true);
  });
  it('uses the engine limiting item and exact stock balance, not arbitrary thresholds', () => {
    expect(matchesSupply('หมู', '', 'limiting', 1000, true)).toBe(true);
    expect(matchesSupply('หมู', '', 'limiting', 1, false)).toBe(false);
    expect(matchesSupply('หมู', '', 'empty', 0, false)).toBe(true);
    expect(matchesSupply('หมู', '', 'empty', 0.001, true)).toBe(false);
    expect(matchesSupply('หมู', 'ไก่', 'empty', 0, true)).toBe(false);
  });
  it('sorts only comparable purchase units without mutating original order', () => {
    const items = [{ unit: 'kg', p: 80 }, { unit: 'L', p: 3 }, { unit: 'kg', p: 20 }, { unit: 'L', p: 10 }, { unit: 'tray', p: 4 }];
    expect(sortSupply(items, 'asc', (i) => i.p).map((i) => i.p)).toEqual([20, 3, 80, 10, 4]);
    expect(sortSupply(items, 'desc', (i) => i.p).map((i) => i.p)).toEqual([80, 10, 20, 3, 4]);
    expect(sortSupply(items, 'default', (i) => i.p)).toEqual(items);
    expect(items.map((i) => i.p)).toEqual([80, 3, 20, 10, 4]);
  });
  it('prioritizes fresh stock by days left and preserves unknown expiry', () => {
    const items = [{ daysLeft: 4 }, { daysLeft: null }, { daysLeft: 1 }, { daysLeft: 0 }];
    expect(expiryFirst(items).map((i) => i.daysLeft)).toEqual([0, 1, 4, null]);
    expect(items[0].daysLeft).toBe(4);
  });
});
