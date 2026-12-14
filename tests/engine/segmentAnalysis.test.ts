// AUM2-CHG-198: Customer Segment details, weighted area hourly analysis, and yesterday's segment sales breakdown.
import { describe, expect, it } from 'vitest';
import {
  CATEGORY_IDS,
  DEFAULT_PRODUCT_PREFERENCE,
  MAX_OPEN_HOURS,
  SEGMENT_IDS,
} from '../../src/config';
import {
  areaCustomerAnalysis,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  finishDay,
  openShop,
  runRestOfDay,
  scheduleCoveragePct,
  segmentProfile,
  setBranchRecipe,
  setProductPrice,
  visibleProductIdsOf,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function readyShop(): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
  s = buyIngredient(s, 'sticky_rice_plain', 5).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 2).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 2).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('segmentProfile (AUM2-CHG-198)', () => {
  it('derives accurate real-engine metrics for contrasting segments and businesses', () => {
    const wealthy = segmentProfile('wealthy_family', 'dessert_cafe');
    expect(wealthy.businessSupportsDineIn).toBe(true);
    expect(wealthy.premiumCeilingPct).toBe(600);
    expect(wealthy.spendingTier).toBe('luxury');
    expect(wealthy.priceSensitivity).toBe('low');
    expect(wealthy.isDeliveryFamily).toBe(true);
    expect(wealthy.peakHours.length).toBeGreaterThan(0);
    expect(wealthy.avgDineInPct).toBeGreaterThan(0);

    const student = segmentProfile('school_student', 'pork_skewer');
    expect(student.businessSupportsDineIn).toBe(false);
    expect(student.premiumCeilingPct).toBe(130);
    expect(student.spendingTier).toBe('budget');
    expect(student.priceSensitivity).toBe('high');
    expect(student.isDeliveryFamily).toBe(false);
    expect(student.propensityPct).toBeGreaterThanOrEqual(22);
    expect(student.interestLevel).toBe('high');
    expect(student.avgBasketUnits).toBeGreaterThanOrEqual(student.minBasketUnits);
    expect(student.avgBasketUnits).toBeLessThanOrEqual(student.maxBasketUnits);
  });

  it('returns only visible menus above DEFAULT_PRODUCT_PREFERENCE in descending order', () => {
    const visibleCoffee = new Set(visibleProductIdsOf(null, 'coffee'));
    for (const seg of SEGMENT_IDS) {
      const p = segmentProfile(seg, 'coffee');
      expect(p.hourlyWeights).toHaveLength(24);
      expect(p.peakHours.length).toBeGreaterThan(0);
      expect(p.favoriteMenus.length).toBeLessThanOrEqual(4);
      for (let i = 0; i < p.favoriteMenus.length; i++) {
        expect(visibleCoffee.has(p.favoriteMenus[i].productId)).toBe(true);
        expect(p.favoriteMenus[i].preference).toBeGreaterThan(DEFAULT_PRODUCT_PREFERENCE);
        if (i > 0) expect(p.favoriteMenus[i - 1].preference).toBeGreaterThanOrEqual(p.favoriteMenus[i].preference);
      }
    }
  });
});

describe('areaCustomerAnalysis & scheduleCoveragePct (AUM2-CHG-198)', () => {
  it('computes hourly intensity, top 3 target segments, and optimal <= 12h window for every market category', () => {
    for (const categoryId of CATEGORY_IDS) {
      const a = areaCustomerAnalysis(categoryId, 'coffee');
      expect(a.businessSupportsDineIn).toBe(true);
      expect(a.hourly.length).toBe(a.allowedCloseHour - a.allowedOpenHour);
      expect(Math.max(...a.hourly.map((h) => h.pctOfPeak))).toBe(100);
      expect(a.topSegments).toHaveLength(3);
      expect(a.topSegments[0].demandSharePct).toBeGreaterThanOrEqual(a.topSegments[1].demandSharePct);
      expect(a.topSegments[1].demandSharePct).toBeGreaterThanOrEqual(a.topSegments[2].demandSharePct);

      const bestSpan = a.bestWindow.closeHour - a.bestWindow.openHour;
      expect(bestSpan).toBeLessThanOrEqual(MAX_OPEN_HOURS);
      expect(a.bestWindow.openHour).toBeGreaterThanOrEqual(a.allowedOpenHour);
      expect(a.bestWindow.closeHour).toBeLessThanOrEqual(a.allowedCloseHour);
      expect(a.bestWindow.coveragePct).toBeGreaterThan(0);
      expect(a.bestWindow.coveragePct).toBeLessThanOrEqual(100);

      const bestSched = {
        open: a.bestWindow.openHour,
        close: a.bestWindow.closeHour,
      };
      expect(scheduleCoveragePct(a, bestSched)).toBe(a.bestWindow.coveragePct);

      // Any other 12h schedule inside allowedHours cannot beat bestWindow coverage.
      const altSched = {
        open: a.allowedOpenHour,
        close: Math.min(a.allowedCloseHour, a.allowedOpenHour + MAX_OPEN_HOURS),
      };
      expect(scheduleCoveragePct(a, altSched)).toBeLessThanOrEqual(a.bestWindow.coveragePct);
      expect(scheduleCoveragePct(a, null)).toBe(0);
    }
  });
});

describe('yesterday segmentSales tracking in finishDay (AUM2-CHG-198)', () => {
  it('records per-segment sales matching total customers/units without polluting ledger or branch', () => {
    const step = finishDay(runRestOfDay(openShop(readyShop()).state));
    const report = step.result;
    expect(report.customers).toBeGreaterThan(0);
    expect(report.segmentSales).toBeDefined();
    expect(report.segmentSales!.length).toBeGreaterThan(0);

    // Sorted by revenue desc, then customers desc.
    for (let i = 1; i < report.segmentSales!.length; i++) {
      const prev = report.segmentSales![i - 1];
      const cur = report.segmentSales![i];
      expect(prev.revenueThb >= cur.revenueThb).toBe(true);
    }

    const totalCustomers = report.segmentSales!.reduce((s, r) => s + r.customers, 0);
    const totalUnits = report.segmentSales!.reduce((s, r) => s + r.units, 0);
    expect(totalCustomers).toBe(report.customers);
    expect(totalUnits).toBe(report.unitsSold);

    // Save-size rule: segmentSales must NEVER be stored in ledger entries or on Branch.
    const closingEntry = [...step.state.ledger].reverse().find((e) => e.type === 'daily_closing');
    expect(closingEntry).toBeDefined();
    expect('segmentSales' in closingEntry!).toBe(false);
    expect('segmentSales' in (step.state.branch as unknown as Record<string, unknown>)).toBe(false);
    expect(step.state.today).toBeNull();
  });

  it('omits segmentSales when the shop did not open', () => {
    const step = finishDay(readyShop());
    expect(step.result.opened).toBe(false);
    expect(step.result.segmentSales).toBeUndefined();
  });
});
