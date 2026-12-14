import { describe, expect, it } from 'vitest';
import { CATEGORY_IDS, RENT_DIVISOR } from '../../src/config';
import {
  PROVINCES,
  categorySummaries,
  drawCompetitorCount,
  generateMarketAreas,
  provinceAreaCount,
  shopRentPerDay,
  shopSizesForBusiness,
} from '../../src/engine';
import { roundHalfUp } from '../../src/engine/math';

const chonburi = PROVINCES.find((p) => p.name === 'ชลบุรี')!;

describe('Market Area generation (file 02 §1, file 06 §18)', () => {
  it('maps all 77 provinces to a group', () => {
    expect(PROVINCES).toHaveLength(77);
  });

  it('Chonburi: 230 areas split 23/46/58/80/23 and industrial traffic 805,000 (file 06 §18 acceptance)', () => {
    const s = categorySummaries(chonburi);
    expect(s.map((c) => c.areaCount)).toEqual([23, 46, 58, 80, 23]);
    expect(s.reduce((a, c) => a + c.areaCount, 0)).toBe(230);
    expect(s.find((c) => c.marketCategoryId === 'industrial')!.dailyTraffic).toBe(805_000);
  });

  it('Chonburi industrial: tiers 16/28/36, traffic 17,250/11,500/5,750, medium base rent 1,438; 10 m² shop 1,150 and deposit 69,000', () => {
    const areas = generateMarketAreas(1, chonburi, 'industrial');
    const count = (t: string) => areas.filter((a) => a.trafficTier === t).length;
    expect([count('high'), count('medium'), count('low')]).toEqual([16, 28, 36]);
    expect(areas.find((a) => a.trafficTier === 'high')!.dailyTraffic).toBe(17_250);
    const medium = areas.find((a) => a.trafficTier === 'medium')!;
    expect(medium.dailyTraffic).toBe(11_500);
    expect(roundHalfUp(medium.dailyTraffic / RENT_DIVISOR.medium)).toBe(1_438);
    expect(medium.shopSizeSqm).toBe(12);
    expect(medium.rentPerDay).toBe(1_150);
    expect(medium.deposit).toBe(69_000);
    expect(areas.find((a) => a.trafficTier === 'low')!.dailyTraffic).toBe(5_750);
  });

  it('reconciles category traffic for every province and category', () => {
    for (const province of PROVINCES) {
      const summaries = categorySummaries(province);
      expect(summaries.reduce((a, c) => a + c.dailyTraffic, 0)).toBe(province.dailyTraffic);
      for (const id of CATEGORY_IDS) {
        const areas = generateMarketAreas(7, province, id);
        const summary = summaries.find((c) => c.marketCategoryId === id)!;
        expect(areas.length).toBe(summary.areaCount);
        expect(areas.reduce((a, x) => a + x.dailyTraffic, 0)).toBe(summary.dailyTraffic);
      }
    }
  });

  it('competitor count is pinned by seed and stays in the tier range', () => {
    const a = generateMarketAreas(42, chonburi, 'commercial');
    const b = generateMarketAreas(42, chonburi, 'commercial');
    expect(a.map((x) => x.competitorCount)).toEqual(b.map((x) => x.competitorCount));
    for (const area of a) {
      const [min, max] = area.trafficTier === 'high' ? [4, 7] : area.trafficTier === 'medium' ? [3, 5] : [2, 4];
      expect(area.competitorCount).toBeGreaterThanOrEqual(min);
      expect(area.competitorCount).toBeLessThanOrEqual(max);
    }
  });
  it('competitor counts follow the odds Aum set per tier (AUM2-CHG-110)', () => {
    const odds = {
      low: { 2: 20, 3: 60, 4: 20 },
      medium: { 3: 20, 4: 60, 5: 20 },
      high: { 4: 20, 5: 30, 6: 30, 7: 20 },
    } as const;
    const draws = 20_000;
    for (const [tier, want] of Object.entries(odds) as [keyof typeof odds, Record<number, number>][]) {
      const seen: Record<number, number> = {};
      for (let i = 0; i < draws; i++) {
        const n = drawCompetitorCount(0x9e3779b9 ^ Math.imul(i + 1, 0x85ebca6b), tier);
        seen[n] = (seen[n] ?? 0) + 1;
      }
      expect(Object.keys(seen).map(Number).sort(), tier).toEqual(Object.keys(want).map(Number).sort());
      for (const [count, pct] of Object.entries(want)) {
        expect(Math.abs((seen[Number(count)] * 100) / draws - pct), `${tier} ${count}`).toBeLessThan(1.5);
      }
    }
  });

  it('every province, category and seed gives exactly the areas the old UI stub gave', () => {
    // Fingerprint of the full output captured from src/ui/stubs/marketAreas.ts before it moved to engine + config.
    const out: unknown[] = [];
    for (const p of PROVINCES) {
      // weatherRegion (AUM2-CHG-141) and region (AUM2-CHG-148) are new and left out; every other field must stay as before.
      const { weatherRegion: _w, region: _r, ...old } = p;
      out.push({ p: old, count: provinceAreaCount(p), s: categorySummaries(p) });
      // competitorCount is left out: AUM2-CHG-110 changed its draw; every other field must stay as before.
      // AUM2-CHG-152 sizes the rent and deposit; the old base rent (traffic ÷ divisor) and 10-day deposit are put back here
      // so the fingerprint still proves every other field is unchanged.
      for (const c of CATEGORY_IDS)
        for (const seed of [1, 987654321])
          out.push(
            generateMarketAreas(seed, p, c).map((a) => {
              const base = roundHalfUp(a.dailyTraffic / RENT_DIVISOR[a.trafficTier]);
              const { marketAreaId, provinceId, marketCategoryId, ordinal, trafficTier, dailyTraffic, allowedHours } = a;
              return { marketAreaId, provinceId, marketCategoryId, ordinal, trafficTier, dailyTraffic, rentPerDay: base, deposit: 10 * base, allowedHours };
            }),
          );
    }
    const text = JSON.stringify(out);
    const fnv = (seed: number) => {
      let h = seed;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return (h >>> 0).toString(16).padStart(8, '0');
    };
    expect([text.length, fnv(0x811c9dc5), fnv(0x01234567)]).toEqual([3455739, '031d1f73', '10ad1f29']);
  });

  it('shop sizes (AUM2-CHG-152): rent × 0.8 / 1.2 / 1.8 / 2.4, deposit 60 days of that rent, takeaway only 10 m²', () => {
    const base = generateMarketAreas(1, chonburi, 'industrial');
    for (const [sqm, mult] of [[12, 0.8], [24, 1.2], [48, 1.8], [80, 2.4]] as const) {
      const sized = generateMarketAreas(1, chonburi, 'industrial', sqm);
      sized.forEach((a, i) => {
        const baseRent = roundHalfUp(a.dailyTraffic / RENT_DIVISOR[a.trafficTier]);
        expect(a.shopSizeSqm).toBe(sqm);
        expect(a.rentPerDay).toBe(roundHalfUp(baseRent * mult));
        expect(a.deposit).toBe(60 * a.rentPerDay);
        expect({ ...a, rentPerDay: 0, deposit: 0, shopSizeSqm: 0 }).toEqual({ ...base[i], rentPerDay: 0, deposit: 0, shopSizeSqm: 0 });
      });
    }
    expect(shopRentPerDay(1_111, 10)).toBe(889);
    expect(shopRentPerDay(3_472, 80)).toBe(8_333);
    for (const id of ['pork_skewer', 'boxed_meal', 'smoothie']) expect(shopSizesForBusiness(id).map((s) => s.sqm)).toEqual([12]);
  });
});
