import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SHOP_THEME_ID,
  SHOP_THEME_CHANGE_COST_PER_SQM_THB,
  SHOP_THEME_IDS,
  SHOP_THEMES,
  shopThemeOf,
  STARTING_CASH_THB,
} from '../../src/config';
import { changeShopTheme, checkShopThemeChange, currentShopThemeId, ThemeError, themeChangeCostThb } from '../../src/engine';
import { shopGridBySize } from '../../src/engine/tablePlacement';
import { createNewGameState } from '../../src/state';
import { windowSpans } from '../../src/ui/shopLayout/scene';

const TEST_THEMES = ['original', 'pack_alpha', 'pack_beta'] as const;

describe('shop theme', () => {
  it('starts every career on the Original theme and retires the 6 legacy painted themes (AUM2-CHG-178)', () => {
    expect(SHOP_THEME_IDS).toEqual(['original']);
    expect(DEFAULT_SHOP_THEME_ID).toBe('original');
    expect(currentShopThemeId(createNewGameState(1))).toBe('original');
    expect(SHOP_THEMES.original.unlockMode).toBe('starter');
    expect(SHOP_THEMES.original.includedAssetIds).toEqual([]);
    for (const removed of ['warm_thai', 'minimal_cafe', 'loft', 'retro', 'tropical', 'coastal']) {
      expect(checkShopThemeChange(createNewGameState(1), removed)).toBe('unknown_theme');
      expect(shopThemeOf(removed).id).toBe('original');
    }
  });

  it('treats a save made before themes or referencing a removed legacy theme as the Original theme', () => {
    const s = createNewGameState(1);
    delete s.branch.shopThemeId;
    expect(currentShopThemeId(s)).toBe('original');
    const legacy = { ...s, branch: { ...s.branch, shopThemeId: 'warm_thai' as never } };
    expect(currentShopThemeId(legacy)).toBe('original');
  });

  it('charges 2,400 THB per switch in a 12 m² shop and records it when switching to another registered theme', () => {
    const s0 = createNewGameState(1);
    const { state, result } = changeShopTheme(s0, 'pack_alpha', TEST_THEMES);
    expect(SHOP_THEME_CHANGE_COST_PER_SQM_THB).toBe(200);
    expect(result).toEqual({ themeId: 'pack_alpha', costThb: 2_400 });
    expect(state.branch.shopThemeId).toBe('pack_alpha');
    expect(state.cashThb).toBe(STARTING_CASH_THB - 2_400);
    expect(state.ledger.at(-1)).toMatchObject({ type: 'shop_theme_change', fromThemeId: 'original', themeId: 'pack_alpha', cashOutThb: 2_400 });
    expect(s0.branch.shopThemeId).toBe('original');
    expect(s0.cashThb).toBe(STARTING_CASH_THB);
    expect(changeShopTheme(state, 'pack_beta', TEST_THEMES).state.cashThb).toBe(STARTING_CASH_THB - 4_800);
  });

  it('costs 200 THB per m²: 2,400 / 4,800 / 9,600 / 16,000 for 12 / 24 / 48 / 80 m² (AUM2-CHG-176)', () => {
    const s = createNewGameState(1);
    expect(themeChangeCostThb(s)).toBe(2_400);
    for (const [sqm, cost] of [[12, 2_400], [24, 4_800], [48, 9_600], [80, 16_000], [10, 2_400], [20, 4_800], [40, 9_600]]) {
      const x = { ...s, branch: { ...s.branch, marketArea: { marketAreaId: 'a', marketCategoryId: 'education' as const, dailyTraffic: 1, rentPerDay: 1, competitorCount: 0, shopSizeSqm: sqm } } };
      expect(themeChangeCostThb(x)).toBe(cost);
    }
  });

  it('refuses the same theme, unknown themes and short cash without changing state', () => {
    const s = createNewGameState(1);
    expect(checkShopThemeChange(s, 'original')).toBe('same_theme');
    expect(checkShopThemeChange(s, 'space')).toBe('unknown_theme');
    s.cashThb = 2_399;
    expect(checkShopThemeChange(s, 'pack_alpha', TEST_THEMES)).toBe('insufficient_cash');
    expect(() => changeShopTheme(s, 'pack_alpha', TEST_THEMES)).toThrow(ThemeError);
    expect(s.branch.shopThemeId).toBe('original');
    expect(s.cashThb).toBe(2_399);
    s.cashThb = 2_400;
    expect(changeShopTheme(s, 'pack_alpha', TEST_THEMES).state.cashThb).toBe(0);
  });

  it('places back-wall windows cleanly inside bounds for all 4 shop sizes (12 / 24 / 48 / 80 m²)', () => {
    for (const [sqm, expectedCount] of [[12, 1], [24, 1], [48, 1], [80, 2]] as const) {
      const grid = shopGridBySize(sqm);
      const spans = windowSpans(grid.width);
      expect(spans).toHaveLength(expectedCount);
      for (const span of spans) {
        expect(span.start).toBeGreaterThan(0.4);
        expect(span.end).toBeLessThan(grid.width - 0.8);
        expect(span.end - span.start).toBeGreaterThan(1.8);
      }
    }
  });
});
