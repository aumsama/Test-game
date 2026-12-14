import { shopSizeOf } from '../config/marketAreas';
import {
  DEFAULT_SHOP_SIZE_SQM,
  DEFAULT_SHOP_THEME_ID,
  isShopThemeId,
  SHOP_THEME_CHANGE_COST_PER_SQM_THB,
  SHOP_THEME_IDS,
  type ShopThemeId,
} from '../config';
import type { GameState } from '../state';
import { assertCashNonNegative, cloneState, postLedger, type Step } from './step';

/** Why a theme switch was refused; the UI maps each code to a Thai message. */
export type ThemeRefusal = 'unknown_theme' | 'same_theme' | 'insufficient_cash';

export class ThemeError extends Error {
  constructor(public readonly code: ThemeRefusal) {
    super(`Shop theme change refused: ${code}`);
  }
}

/** The theme the scene shows; saves made before themes or referencing removed themes fall back to the Original theme. */
export function currentShopThemeId(state: GameState, allowedIds: readonly string[] = SHOP_THEME_IDS): ShopThemeId {
  return isShopThemeId(state.branch.shopThemeId, allowedIds) ? state.branch.shopThemeId : DEFAULT_SHOP_THEME_ID;
}

/** Cost of one theme switch: 200 baht per m² of the shop (AUM2-CHG-176: 2,400 / 4,800 / 9,600 / 16,000 for 12 / 24 / 48 / 80 m²). */
export function themeChangeCostThb(state: GameState): number {
  return SHOP_THEME_CHANGE_COST_PER_SQM_THB * shopSizeOf(state.branch.marketArea?.shopSizeSqm ?? DEFAULT_SHOP_SIZE_SQM).sqm;
}

/** Check a theme switch without changing state; null means it would succeed. */
export function checkShopThemeChange(
  state: GameState,
  themeId: string,
  allowedIds: readonly string[] = SHOP_THEME_IDS,
): ThemeRefusal | null {
  if (!isShopThemeId(themeId, allowedIds)) return 'unknown_theme';
  if (themeId === currentShopThemeId(state, allowedIds)) return 'same_theme';
  if (state.cashThb < themeChangeCostThb(state)) return 'insufficient_cash';
  return null;
}

/** Switch the shop theme in Decoration Mode for a fee by shop size (file 04 "Shop themes"). Refusals leave state unchanged. */
export function changeShopTheme(
  input: GameState,
  themeId: string,
  allowedIds: readonly string[] = SHOP_THEME_IDS,
): Step<{ themeId: ShopThemeId; costThb: number }> {
  const refusal = checkShopThemeChange(input, themeId, allowedIds);
  if (refusal) throw new ThemeError(refusal);
  const state = cloneState(input);
  const from = currentShopThemeId(state, allowedIds);
  const costThb = themeChangeCostThb(state);
  state.branch.shopThemeId = themeId as ShopThemeId;
  state.cashThb -= costThb;
  assertCashNonNegative(state);
  // Shown as ค่าตกแต่งร้าน in today's Daily Summary (Aum, 2026-11-29, AUM2-CHG-092).
  state.branch.decorationSpentTodayThb = (state.branch.decorationSpentTodayThb ?? 0) + costThb;
  postLedger(state, { type: 'shop_theme_change', fromThemeId: from, themeId, cashOutThb: costThb });
  return { state, result: { themeId: themeId as ShopThemeId, costThb } };
}
