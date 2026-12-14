import { describe, expect, it } from 'vitest';
import { analysisHistory, analysisMargin, analysisMissed } from '../../src/ui/screens/businessAnalysisData';

const report = { day: 10, revenueThb: 800, netProfitThb: -20 };

describe('business analysis (read-only)', () => {
  it('uses the report for today and only real closing entries in the last seven days', () => {
    expect(analysisHistory([
      { type: 'daily_closing', day: 3, revenueThb: 123, netProfitThb: 10 },
      { type: 'daily_closing', day: 4, revenueThb: 0, netProfitThb: -8 },
      { type: 'purchase', day: 8, revenueThb: 20 },
      { type: 'daily_closing', day: 9, revenueThb: 500, netProfitThb: 12 },
      { type: 'daily_closing', day: 10, revenueThb: 123, netProfitThb: 99 },
      { type: 'daily_closing', day: 11, revenueThb: 999, netProfitThb: 99 },
    ], report)).toEqual([report, { day: 9, revenueThb: 500, netProfitThb: 12 }, { day: 4, revenueThb: 0, netProfitThb: -8 }]);
  });
  it('does not invent missing days or unknown fields in old saves', () => {
    expect(analysisHistory([{ type: 'daily_closing', day: 8, revenueThb: 0 }, { type: 'daily_closing', day: 9 }], report)).toEqual([report, { day: 8, revenueThb: 0, netProfitThb: null }]);
    expect(analysisHistory([], report)).toEqual([report]);
  });
  it('returns the real percentage, including losses, and avoids division by zero', () => {
    expect(analysisMargin(250, 1000)).toBe(25);
    expect(analysisMargin(-50, 200)).toBe(-25);
    expect(analysisMargin(0, 100)).toBe(0);
    expect(analysisMargin(-100, 0)).toBeNull();
  });
  it('matches the existing report breakdown, including older saves', () => {
    expect(analysisMissed({ unfulfilledUnits: 29, stockOutUnits: 18, noSeatUnits: 4, failedUnits: 2 })).toEqual({ stock: 18, seats: 4, capacity: 5, failed: 2 });
    expect(analysisMissed({ unfulfilledUnits: 5, stockOutUnits: 2 })).toEqual({ stock: 2, seats: 0, capacity: 3, failed: 0 });
    expect(analysisMissed({ unfulfilledUnits: 0, stockOutUnits: 0 })).toEqual({ stock: 0, seats: 0, capacity: 0, failed: 0 });
    expect(analysisMissed({ unfulfilledUnits: 2, stockOutUnits: 3 })).toEqual({ stock: 3, seats: 0, capacity: 0, failed: 0 });
  });
});
