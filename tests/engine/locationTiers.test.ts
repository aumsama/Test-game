import { describe, expect, it } from 'vitest';
import { COMPETITOR_RANGE, TIER_IDS } from '../../src/config';
import {
  branchAreaIdsOf,
  categorySummaries,
  competitorRangeOf,
  findProvince,
  generateMarketAreas,
  tierOffers,
} from '../../src/engine';
import { createNewGameState } from '../../src/state';

const bangkok = findProvince('TH-10')!;
const areas = generateMarketAreas(7, bangkok, 'education');

describe('Location Selection tier cards (AUM2-CHG-099)', () => {
  it('has one offer per tier whose totals match the category summary', () => {
    const offers = tierOffers(areas, []);
    const summary = categorySummaries(bangkok).find((c) => c.marketCategoryId === 'education')!;
    expect(offers.map((o) => o.tier)).toEqual([...TIER_IDS]);
    for (const o of offers) {
      expect(o.total).toBe(summary.tierCounts[o.tier]);
      expect(o.owned).toBe(0);
      expect(o.area?.trafficTier).toBe(o.tier);
    }
  });

  it('gives a new branch the first area the player does not own yet', () => {
    const first = tierOffers(areas, []).find((o) => o.tier === 'high')!;
    const second = tierOffers(areas, [first.area!.marketAreaId]).find((o) => o.tier === 'high')!;
    expect(second.owned).toBe(1);
    expect(second.area!.marketAreaId).not.toBe(first.area!.marketAreaId);
    expect(second.area!.ordinal).toBe(first.area!.ordinal + 1);
  });

  it('has no area to give once every area of a tier is owned', () => {
    const owned = areas.filter((a) => a.trafficTier === 'low').map((a) => a.marketAreaId);
    const low = tierOffers(areas, owned).find((o) => o.tier === 'low')!;
    expect(low.owned).toBe(low.total);
    expect(low.area).toBeNull();
  });

  it('draws the competitor count inside the range shown on the card', () => {
    for (const a of areas) {
      const [min, max] = competitorRangeOf(a.trafficTier);
      expect(a.competitorCount).toBeGreaterThanOrEqual(min);
      expect(a.competitorCount).toBeLessThanOrEqual(max);
    }
    expect(competitorRangeOf('high')).toEqual(COMPETITOR_RANGE.high);
  });

  it('lists the Market Area of every branch (AUM2-CHG-134 reads them from the branches)', () => {
    const area = { marketAreaId: 'TH-10/education/0001', marketCategoryId: 'education' as const, dailyTraffic: 1, rentPerDay: 1, competitorCount: 1 };
    const s = createNewGameState(1, { marketArea: area });
    expect(branchAreaIdsOf(s)).toEqual(['TH-10/education/0001']);
    expect(branchAreaIdsOf(createNewGameState(1))).toEqual([]);
    const second = { ...s.branch, branchId: 'branch_2', marketArea: { ...area, marketAreaId: 'TH-10/commercial/0003' } };
    const third = { ...s.branch, branchId: 'branch_3', marketArea: null };
    expect(branchAreaIdsOf({ ...s, otherBranches: [second, third] })).toEqual(['TH-10/education/0001', 'TH-10/commercial/0003']);
  });
});
