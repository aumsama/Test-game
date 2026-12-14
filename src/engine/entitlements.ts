// Central DLC & Feature Gate engine (AUM2-CHG-194, Aum 2026-12-09).
// Every screen and engine module checks access through these functions so businesses, menus, equipment, themes,
// events, and major systems can be cleanly gated behind paid packs without scattering ad-hoc checks.
import {
  BUSINESSES,
  BUSINESS_IDS,
  DLC_PACKS,
  EQUIPMENT_CATALOG,
  PRODUCTS,
  RANDOM_EVENTS,
  SHOP_THEMES,
  dlcIdForFeature,
  productIdsOf,
  type DlcPackDef,
  type ShopThemeId,
} from '../config';
import type { EntitlementState, GameState } from '../state';
import { allBranches } from './branches';

/** Access status of any DLC-gated content or feature for the current account. */
export type ContentAccess = 'owned' | 'locked' | 'hidden';

/** Whether the account owns a given dlcId (missing/null dlcId means free base game → always true). */
export function hasDlc(entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined, dlcId: string | null | undefined): boolean {
  if (!dlcId) return true;
  return entitlements?.ownedDlcIds.includes(dlcId) ?? false;
}

/**
 * Resolve visibility/access for one dlcId:
 * - missing/null dlcId → 'owned' (base game)
 * - account owns dlcId → 'owned'
 * - pack exists in registry → pack.visibility ('hidden' or 'locked')
 * - unregistered dlcId → 'hidden' (fail closed)
 */
export function dlcAccessOf(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  dlcId: string | null | undefined,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): ContentAccess {
  if (!dlcId) return 'owned';
  if (hasDlc(entitlements, dlcId)) return 'owned';
  return packs[dlcId]?.visibility ?? 'hidden';
}

/** Access status of a named system/feature (returns 'owned' when no pack gates this featureId). */
export function featureAccessOf(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  featureId: string,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): ContentAccess {
  const dlcId = dlcIdForFeature(featureId, packs);
  return dlcAccessOf(entitlements, dlcId, packs);
}

/** Whether a named system/feature is enabled for the account (base features are always true). */
export function isFeatureEnabled(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  featureId: string,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): boolean {
  return featureAccessOf(entitlements, featureId, packs) === 'owned';
}

/** Access status of a business type on BusinessSelectScreen. */
export function businessAccessOf(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  businessTypeId: string,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): ContentAccess {
  const biz = BUSINESSES[businessTypeId];
  return dlcAccessOf(entitlements, biz?.dlcId, packs);
}

/** Business IDs visible on BusinessSelectScreen (omits unowned packs marked visibility: 'hidden'). */
export function visibleBusinessIds(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): string[] {
  return BUSINESS_IDS.filter((id) => businessAccessOf(entitlements, id, packs) !== 'hidden');
}

/** Effective dlcId gating a menu product (product's own dlcId, or inherited from its parent business). */
export function productDlcIdOf(productId: string): string | null {
  const product = PRODUCTS[productId];
  if (!product) return null;
  return product.dlcId ?? BUSINESSES[product.businessTypeId]?.dlcId ?? null;
}

/** Access status of a menu product for the current account. */
export function productAccessOf(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  productId: string,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): ContentAccess {
  return dlcAccessOf(entitlements, productDlcIdOf(productId), packs);
}

/** Product IDs of a business visible on MenuRecipeScreen (omits unowned DLC menus marked visibility: 'hidden'). */
export function visibleProductIdsOf(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  businessTypeId: string,
  packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS,
): string[] {
  return productIdsOf(businessTypeId).filter((id) => productAccessOf(entitlements, id, packs) !== 'hidden');
}

/** Whether an equipment model is available to buy under the account's entitlements. */
export function isEquipmentOwned(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  equipmentId: string,
): boolean {
  return hasDlc(entitlements, EQUIPMENT_CATALOG[equipmentId]?.dlcId);
}

/** Whether a shop decoration theme is available to select under the account's entitlements. */
export function isThemeOwned(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  themeId: ShopThemeId,
): boolean {
  return hasDlc(entitlements, SHOP_THEMES[themeId]?.dlcId);
}

/** Whether a random event can roll under the account's entitlements. */
export function isEventOwned(
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
  eventId: string,
): boolean {
  const def = RANDOM_EVENTS.find((e) => e.id === eventId);
  return hasDlc(entitlements, def?.dlcId);
}

/**
 * Inspect a loaded career save and return any dlcIds referenced by its branches, recipes, equipment, or shop themes
 * that the current device/account does not own yet (e.g. before Restore Purchases on a new device).
 */
export function missingDlcsInSave(
  state: GameState,
  entitlements: Pick<EntitlementState, 'ownedDlcIds'> | null | undefined,
): string[] {
  const missing = new Set<string>();
  const check = (dlcId: string | null | undefined) => {
    if (dlcId && !hasDlc(entitlements, dlcId)) missing.add(dlcId);
  };

  for (const branch of allBranches(state)) {
    check(BUSINESSES[branch.businessTypeId]?.dlcId);
    for (const productId of Object.keys(branch.recipes)) {
      check(productDlcIdOf(productId));
    }
    for (const eq of branch.installedEquipment) {
      check(EQUIPMENT_CATALOG[eq.equipmentId]?.dlcId);
    }
    if (branch.shopThemeId && branch.shopThemeId in SHOP_THEMES) {
      check(SHOP_THEMES[branch.shopThemeId as ShopThemeId]?.dlcId);
    }
  }
  for (const eq of state.centralBag.equipment) {
    check(EQUIPMENT_CATALOG[eq.equipmentId]?.dlcId);
  }
  return [...missing].sort();
}
