import { shopSizeOf } from './marketAreas';

/**
 * Shop theme registry (AUM2-CHG-178).
 * Replaces the 6 legacy painted themes with the angled-scene Original theme (`original`)
 * while providing a typed registry ready for the upcoming 14 themes and their bundled asset packs.
 */
export const SHOP_THEME_IDS = ['original'] as const;
export type ShopThemeId = (typeof SHOP_THEME_IDS)[number];

/** Every new career starts with the Original theme; legacy saves without a valid theme also fall back to it. */
export const DEFAULT_SHOP_THEME_ID: ShopThemeId = 'original';

/** Cash cost of each theme switch per m² of the shop, in THB: 2,400 / 4,800 / 9,600 / 16,000 for 12 / 24 / 48 / 80 m² (AUM2-CHG-176). */
export const SHOP_THEME_CHANGE_COST_PER_SQM_THB = 200;

export type ShopThemeUnlockMode = 'starter' | 'in_game_fee' | 'iap_pack';

export interface ShopThemePalette {
  readonly backdropBg: string;
  readonly backdropGlow: string;
  readonly backdropVignette: string;
  readonly backdropDot: string;
  readonly wallBackTop: string;
  readonly wallBackLightStart: string;
  readonly wallBackLightEnd: string;
  readonly wallBackSide: string;
  readonly wallLeftTop: string;
  readonly wallLeftFront: string;
  readonly wallLeftSide: string;
  readonly wainscotRight: string;
  readonly wainscotLeft: string;
  readonly wainscotGrooveRight: string;
  readonly wainscotGrooveLeft: string;
  readonly chairRailRight: readonly [string, string, string];
  readonly chairRailLeft: readonly [string, string, string];
  readonly baseboardRight: string;
  readonly baseboardLeft: string;
  readonly windowFrame: string;
  readonly windowFrameEdge: string;
  readonly windowGlassStart: string;
  readonly windowGlassEnd: string;
  readonly windowViewBand: string;
  readonly windowMullion: string;
  readonly windowMullionEdge: string;
  readonly windowSill: readonly [string, string, string];
  readonly floorTileA: string;
  readonly floorTileB: string;
  readonly floorTileStroke: string;
  readonly floorTileHighlight: string;
  readonly floorTileSpeck: string;
  readonly floorWallShadowStart: string;
  readonly floorWallShadowEnd: string;
  readonly sunlightStart: string;
  readonly sunlightEnd: string;
  readonly trim: readonly [string, string, string];
  readonly threshold: readonly [string, string, string];
  readonly counterBodyTop: string;
  readonly counterBodyFront: string;
  readonly counterBodySide: string;
  readonly counterWorktop: readonly [string, string, string];
  readonly counterGroove: string;
}

export interface ShopThemeDefinition {
  readonly id: ShopThemeId;
  readonly unlockMode: ShopThemeUnlockMode;
  /** Optional DLC pack ID when unlockMode is 'iap_pack' (missing = free base game, AUM2-CHG-194). */
  readonly dlcId?: string;
  /** Decoration/prop asset IDs bundled with this theme (populated when upcoming theme packs arrive). */
  readonly includedAssetIds: readonly string[];
  readonly palette: ShopThemePalette;
}

const ORIGINAL_PALETTE: ShopThemePalette = {
  backdropBg: '#23332b',
  backdropGlow: '#a28c5c57',
  backdropVignette: '#16271e99',
  backdropDot: '#f3e3a136',
  wallBackTop: '#f4d5a2',
  wallBackLightStart: '#fff0c9',
  wallBackLightEnd: '#d8ab82',
  wallBackSide: '#aa8261',
  wallLeftTop: '#ebc69c',
  wallLeftFront: '#9d7259',
  wallLeftSide: '#d9b694',
  wainscotRight: '#6c8b77',
  wainscotLeft: '#527461',
  wainscotGrooveRight: '#3555475c',
  wainscotGrooveLeft: '#304f4a6a',
  chairRailRight: ['#e9bd88', '#a7744e', '#855e44'],
  chairRailLeft: ['#deb181', '#956343', '#9c7351'],
  baseboardRight: '#3e6353',
  baseboardLeft: '#3d6051',
  windowFrame: '#996845',
  windowFrameEdge: '#775135',
  windowGlassStart: '#f8edbf',
  windowGlassEnd: '#a6c9bd',
  windowViewBand: '#7eaa91',
  windowMullion: '#f7ddb1',
  windowMullionEdge: '#b89063',
  windowSill: ['#fbd5a0', '#a7734b', '#815941'],
  floorTileA: '#edcea6',
  floorTileB: '#e1bd93',
  floorTileStroke: '#a7815e80',
  floorTileHighlight: '#ffedc580',
  floorTileSpeck: '#a781533e',
  floorWallShadowStart: '#44322a60',
  floorWallShadowEnd: '#77502a00',
  sunlightStart: '#fff2b78c',
  sunlightEnd: '#fff2b700',
  trim: ['#d7ad78', '#99734f', '#735742'],
  threshold: ['#bb9068', '#654027', '#4b3021'],
  counterBodyTop: '#d2a16e',
  counterBodyFront: '#78917a',
  counterBodySide: '#4d6b58',
  counterWorktop: ['#edbc82', '#a67649', '#8f5f3e'],
  counterGroove: '#39574664',
};

export const SHOP_THEMES: Record<ShopThemeId, ShopThemeDefinition> = {
  original: {
    id: 'original',
    unlockMode: 'starter',
    includedAssetIds: [],
    palette: ORIGINAL_PALETTE,
  },
};

export function isShopThemeId(id: unknown, allowedIds: readonly string[] = SHOP_THEME_IDS): id is ShopThemeId {
  return typeof id === 'string' && allowedIds.includes(id);
}

/** Return the registered theme definition, falling back safely to the Original theme for legacy/unknown IDs. */
export function shopThemeOf(id: unknown): ShopThemeDefinition {
  return isShopThemeId(id) ? SHOP_THEMES[id] : SHOP_THEMES[DEFAULT_SHOP_THEME_ID];
}

/** Legacy 2D scene file lookup retained for compatibility. */
export function shopSceneFileFor(_themeId: ShopThemeId, shopSizeSqm: number): string {
  return `scenes/shop_t00_${shopSizeOf(shopSizeSqm).legacySqm}sqm.webp`;
}
