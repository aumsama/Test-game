// DLC & Feature Gate foundation tests (AUM2-CHG-194, Aum 2026-12-09).
import { describe, expect, it } from 'vitest';
import {
  BUSINESSES,
  BUSINESS_IDS,
  EQUIPMENT_CATALOG,
  PRODUCT_LIST,
  PRODUCTS,
  RANDOM_EVENTS,
  SHOP_THEMES,
  SHOP_THEME_IDS,
  type DlcPackDef,
} from '../../src/config';
import {
  businessAccessOf,
  dlcAccessOf,
  featureAccessOf,
  hasDlc,
  isEquipmentOwned,
  isEventOwned,
  isFeatureEnabled,
  isThemeOwned,
  missingDlcsInSave,
  productAccessOf,
  visibleBusinessIds,
  visibleProductIdsOf,
} from '../../src/engine';
import {
  ENTITLEMENTS_STORAGE_KEY,
  createBranch,
  createEntitlements,
  createNewGameState,
  emptyEntitlements,
  grantDlc,
  mergeEntitlements,
  readEntitlements,
  restoreEntitlements,
  revokeDlc,
  writeEntitlements,
  type EntitlementProvider,
  type EntitlementStorageLike,
} from '../../src/state';

function memoryStorage(): EntitlementStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

const MOCK_PACKS: Readonly<Record<string, DlcPackDef>> = {
  dlc_bakery: {
    dlcId: 'dlc_bakery',
    nameTh: 'แพ็กเบเกอรี่และขนมอบ',
    descriptionTh: 'เพิ่มธุรกิจร้านเบเกอรี่พร้อมเมนูขนมอบพิเศษ',
    visibility: 'locked',
    storeProductIds: { android: 'com.siamfoodventure.dlc_bakery', ios: 'dlc_bakery' },
    features: ['bakery_business'],
    assetGroup: 'dlc_bakery',
  },
  dlc_franchise_dev: {
    dlcId: 'dlc_franchise_dev',
    nameTh: 'ระบบแฟรนไชส์',
    descriptionTh: 'กำลังพัฒนา ยังไม่เปิดขาย',
    visibility: 'hidden',
    features: ['franchise_mode'],
  },
};

describe('account-level DLC entitlements storage (AUM2-CHG-194)', () => {
  it('stores, grants, revokes, merges, and survives corrupt JSON separately from GameState', () => {
    const store = memoryStorage();
    expect(readEntitlements(store)).toEqual(emptyEntitlements());

    const now = new Date('2026-12-10T00:00:00Z');
    const s1 = grantDlc(emptyEntitlements(), 'dlc_bakery', now);
    expect(s1.ownedDlcIds).toEqual(['dlc_bakery']);
    expect(writeEntitlements(s1, store)).toBe(true);
    expect(store.map.has(ENTITLEMENTS_STORAGE_KEY)).toBe(true);
    expect(readEntitlements(store)).toEqual(s1);

    // Granting duplicate normalizes cleanly; revoking removes only target ID.
    const s2 = grantDlc(grantDlc(s1, 'dlc_bakery', now), 'dlc_seasonal', now);
    expect(s2.ownedDlcIds).toEqual(['dlc_bakery', 'dlc_seasonal']);
    const s3 = revokeDlc(s2, 'dlc_bakery', now);
    expect(s3.ownedDlcIds).toEqual(['dlc_seasonal']);

    // Merging combines local and remote entitlements without duplicates.
    const merged = mergeEntitlements(s3, ['dlc_bakery', 'dlc_seasonal'], now);
    expect(merged.ownedDlcIds).toEqual(['dlc_bakery', 'dlc_seasonal']);

    // Corrupt JSON falls back safely to empty entitlements instead of crashing.
    store.setItem(ENTITLEMENTS_STORAGE_KEY, '{bad-json');
    expect(readEntitlements(store)).toEqual(emptyEntitlements());
  });

  it('restores purchases via an EntitlementProvider and persists merged IDs', async () => {
    const store = memoryStorage();
    writeEntitlements(createEntitlements(['dlc_local']), store);
    const provider: EntitlementProvider = {
      getOwnedDlcIds: async () => ['dlc_bakery'],
      restorePurchases: async () => ['dlc_bakery', 'dlc_seasonal'],
    };
    const restored = await restoreEntitlements(provider, store, new Date('2026-12-10T01:00:00Z'));
    expect(restored.ownedDlcIds).toEqual(['dlc_bakery', 'dlc_local', 'dlc_seasonal']);
    expect(readEntitlements(store).ownedDlcIds).toEqual(['dlc_bakery', 'dlc_local', 'dlc_seasonal']);
  });
});

describe('DLC & Feature Gate access checks (AUM2-CHG-194)', () => {
  it('keeps all 8 current base businesses, 114 menus, equipment, themes, and events accessible with empty entitlements', () => {
    const none = emptyEntitlements();
    expect(visibleBusinessIds(none)).toEqual([...BUSINESS_IDS]);
    for (const bizId of BUSINESS_IDS) {
      expect(businessAccessOf(none, bizId)).toBe('owned');
      expect(visibleProductIdsOf(none, bizId).length).toBeGreaterThan(0);
    }
    for (const p of PRODUCT_LIST) {
      expect(productAccessOf(none, p.productId)).toBe('owned');
    }
    for (const eqId of Object.keys(EQUIPMENT_CATALOG)) {
      expect(isEquipmentOwned(none, eqId)).toBe(true);
    }
    for (const themeId of SHOP_THEME_IDS) {
      expect(isThemeOwned(none, themeId)).toBe(true);
    }
    for (const ev of RANDOM_EVENTS) {
      expect(isEventOwned(none, ev.id)).toBe(true);
    }
    expect(isFeatureEnabled(none, 'base_game_feature')).toBe(true);
  });

  it('respects per-pack hidden vs locked visibility and unlocks when owned', () => {
    const none = emptyEntitlements();
    expect(hasDlc(none, null)).toBe(true);
    expect(hasDlc(none, undefined)).toBe(true);
    expect(hasDlc(none, 'dlc_bakery')).toBe(false);

    // Locked pack previews as 'locked'; hidden pack stays 'hidden'; unknown pack fails closed as 'hidden'.
    expect(dlcAccessOf(none, 'dlc_bakery', MOCK_PACKS)).toBe('locked');
    expect(dlcAccessOf(none, 'dlc_franchise_dev', MOCK_PACKS)).toBe('hidden');
    expect(dlcAccessOf(none, 'dlc_unknown', MOCK_PACKS)).toBe('hidden');

    // Feature gate follows its owning pack.
    expect(featureAccessOf(none, 'bakery_business', MOCK_PACKS)).toBe('locked');
    expect(isFeatureEnabled(none, 'bakery_business', MOCK_PACKS)).toBe(false);
    expect(featureAccessOf(none, 'franchise_mode', MOCK_PACKS)).toBe('hidden');
    expect(isFeatureEnabled(none, 'franchise_mode', MOCK_PACKS)).toBe(false);
    expect(featureAccessOf(none, 'ungated_feature', MOCK_PACKS)).toBe('owned');
    expect(isFeatureEnabled(none, 'ungated_feature', MOCK_PACKS)).toBe(true);

    // Granting dlc_bakery unlocks both the pack and its feature while keeping dlc_franchise_dev hidden.
    const ownedBakery = createEntitlements(['dlc_bakery']);
    expect(dlcAccessOf(ownedBakery, 'dlc_bakery', MOCK_PACKS)).toBe('owned');
    expect(isFeatureEnabled(ownedBakery, 'bakery_business', MOCK_PACKS)).toBe(true);
    expect(dlcAccessOf(ownedBakery, 'dlc_franchise_dev', MOCK_PACKS)).toBe('hidden');
  });

  it('gates businesses, menus (including inherited business dlcId), equipment, themes, and detects missingDlcsInSave', () => {
    const biz = BUSINESSES.dessert_cafe as { dlcId?: string };
    const prod = PRODUCTS.pork_skewer_set as { dlcId?: string };
    const eq = EQUIPMENT_CATALOG.grill_iron as { dlcId?: string };
    const theme = SHOP_THEMES.original as { dlcId?: string };
    const origBiz = biz.dlcId;
    const origProd = prod.dlcId;
    const origEq = eq.dlcId;
    const origTheme = theme.dlcId;

    try {
      biz.dlcId = 'dlc_franchise_dev'; // hidden when unowned
      prod.dlcId = 'dlc_bakery'; // locked when unowned
      eq.dlcId = 'dlc_bakery';
      theme.dlcId = 'dlc_bakery';

      const none = emptyEntitlements();
      expect(businessAccessOf(none, 'dessert_cafe', MOCK_PACKS)).toBe('hidden');
      expect(visibleBusinessIds(none, MOCK_PACKS)).not.toContain('dessert_cafe');
      // Menus under a hidden DLC business inherit the business's dlcId automatically.
      expect(productAccessOf(none, 'mango_bingsu', MOCK_PACKS)).toBe('hidden');
      expect(visibleProductIdsOf(none, 'dessert_cafe', MOCK_PACKS)).toEqual([]);

      // Locked product stays visible (so picker can show a lock badge) with status 'locked'.
      expect(productAccessOf(none, 'pork_skewer_set', MOCK_PACKS)).toBe('locked');
      expect(visibleProductIdsOf(none, 'pork_skewer', MOCK_PACKS)).toContain('pork_skewer_set');
      expect(isEquipmentOwned(none, 'grill_iron')).toBe(false);
      expect(isThemeOwned(none, 'original')).toBe(false);

      // Cross-device save referencing DLC business, menu, equipment, and theme reports missing DLCs cleanly.
      const save = createNewGameState(1, { businessTypeId: 'pork_skewer' });
      save.branch.recipes.pork_skewer_set = {
        selectedOptions: { pork_meat: 'pork_belly' },
        boxResourceId: null,
        cupResourceId: null,
        bagResourceId: null,
      };
      save.centralBag.equipment.push({
        instanceId: 'eq_1',
        equipmentId: 'grill_iron',
        originalPurchasePriceThb: 5000,
        bookValueThb: 5000,
        accumulatedDepreciationThb: 0,
        installed: false,
      });
      save.otherBranches = [createBranch('branch_2', { businessTypeId: 'dessert_cafe' })];

      expect(missingDlcsInSave(save, none)).toEqual(['dlc_bakery', 'dlc_franchise_dev']);
      expect(missingDlcsInSave(save, createEntitlements(['dlc_bakery']))).toEqual(['dlc_franchise_dev']);
      expect(missingDlcsInSave(save, createEntitlements(['dlc_bakery', 'dlc_franchise_dev']))).toEqual([]);
    } finally {
      if (origBiz === undefined) delete biz.dlcId;
      else biz.dlcId = origBiz;
      if (origProd === undefined) delete prod.dlcId;
      else prod.dlcId = origProd;
      if (origEq === undefined) delete eq.dlcId;
      else eq.dlcId = origEq;
      if (origTheme === undefined) delete theme.dlcId;
      else theme.dlcId = origTheme;
    }
  });
});
