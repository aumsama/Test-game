import { describe, expect, it } from 'vitest';
import {
  BUSINESS_IDS,
  getEquipment,
  PRODUCTS,
  sellsDineIn,
  SUPPORT_FAMILIES,
} from '../../src/config';
import {
  assignPlayerManager,
  BRAND_LAUNCH_DAYS,
  brandCandidatesForBusiness,
  brandLaunchReputationBonus,
  buyIngredient,
  buyPackaging,
  createBrandLaunch,
  defaultPolicy,
  finishDay,
  generateMarketAreas,
  generateTakeoverOffer,
  isBrandLaunchMenuServing,
  marketingReputationBonus,
  moveAllToWarehouse,
  NewBranchError,
  newBranchDepositThb,
  openNewBranch,
  openShop,
  PROVINCES,
  recordRecentUnits,
  setBranchRecipe,
  setProductPrice,
  shopSizesForBusiness,
  switchBranch,
  takeoverWeekKey,
  type ShopTakeoverOffer,
} from '../../src/engine';
import {
  canPlaceOnShopFloor,
  canPlaceTable,
  canSetShopEquipment,
  counterLimitOf,
  counterSize,
  equipmentOnCounter,
  shopCounters,
} from '../../src/engine/tablePlacement';
import { createBranch, createNewGameState, type Branch, type GameState } from '../../src/state';

function productsOfBusiness(biz: string) {
  return Object.values(PRODUCTS).filter((p) => p.businessTypeId === biz);
}

function makeArea(seed: number, biz: string, sqm?: number) {
  const province = PROVINCES[0];
  const sizes = shopSizesForBusiness(biz);
  const chosenSqm = sqm ?? sizes[0].sqm;
  const areas = generateMarketAreas(seed, province, 'commercial', chosenSqm);
  return { province, area: areas[0] };
}

function findOfferFor(biz: string, sqm: number): { seed: number; day: number; area: ReturnType<typeof makeArea>['area']; offer: ShopTakeoverOffer } {
  for (let seed = 100; seed < 400; seed++) {
    const { area } = makeArea(seed, biz, sqm);
    const offer = generateTakeoverOffer(seed, 35, area, biz);
    if (offer) return { seed, day: 35, area, offer };
  }
  throw new Error(`Could not find takeover offer for ${biz} ${sqm}m²`);
}

function makeReadyCareer(businessTypeId = 'pork_skewer'): GameState {
  const province = PROVINCES[0];
  const area = generateMarketAreas(42, province, 'commercial', 12)[0];
  const state = createNewGameState(42, {
    businessTypeId,
    provinceId: province.provinceId,
    shopName: 'หมูปิ้งลุงอ่ำ',
    traits: { NEG: 0, ADM: 0, MKT: 0, OPS: 0, LEAD: 0 },
    loanTermYears: 3,
    allowedHours: { open: 6, close: 22 },
    marketArea: {
      marketAreaId: area.marketAreaId,
      marketCategoryId: area.marketCategoryId,
      dailyTraffic: area.dailyTraffic,
      competitorCount: area.competitorCount,
      rentPerDay: area.rentPerDay,
      shopSizeSqm: area.shopSizeSqm,
      trafficTier: area.trafficTier,
    },
  });
  state.day = 35;
  state.cashThb = 500_000;
  return state;
}

describe('Shop Takeover (AUM2-CHG-186)', () => {
  it('generates deterministic weekly offers (~70% chance) with all 3 package tiers', () => {
    expect(takeoverWeekKey(1)).toBe(0);
    expect(takeoverWeekKey(7)).toBe(0);
    expect(takeoverWeekKey(8)).toBe(1);

    const { area } = makeArea(77, 'coffee', 24);
    const d1 = generateTakeoverOffer(77, 30, area, 'coffee');
    const d2 = generateTakeoverOffer(77, 32, area, 'coffee'); // same week (days 29–35 -> weekKey 4)
    expect(d1).toEqual(d2);

    let hits = 0;
    const tiers = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const offer = generateTakeoverOffer(1000 + i, 30 + (i % 4) * 7, area, 'coffee');
      if (offer) {
        hits += 1;
        tiers.add(offer.packageTier);
      }
    }
    expect(hits).toBeGreaterThan(175);
    expect(hits).toBeLessThan(245);
    expect(tiers.has('budget')).toBe(true);
    expect(tiers.has('ready')).toBe(true);
    expect(tiers.has('upgraded')).toBe(true);
  });

  it('produces 100% collision-free 40 cm grid layouts with valid accounting across all 8 businesses and all sizes', () => {
    for (const biz of BUSINESS_IDS) {
      for (const sizeDef of shopSizesForBusiness(biz)) {
        const { area, offer } = findOfferFor(biz, sizeDef.sqm);

        // Build a branch using the generated offer and validate every single placement with tablePlacement.ts
        const branch: Branch = createBranch('verify', {
          provinceId: PROVINCES[0].provinceId,
          businessTypeId: biz,
          shopName: 'Test',
          allowedHours: { open: 6, close: 22 },
          marketArea: {
            marketAreaId: area.marketAreaId,
            marketCategoryId: area.marketCategoryId,
            dailyTraffic: area.dailyTraffic,
            competitorCount: area.competitorCount,
            rentPerDay: area.rentPerDay,
            shopSizeSqm: area.shopSizeSqm,
          },
          manager: null,
        });
        branch.shop40Counters = offer.counters.map((c) => ({
          id: c.tempId,
          x: c.x,
          y: c.y,
          ...(c.quarterTurn ? { quarterTurn: true } : {}),
          ...(c.compact ? { compact: true } : {}),
          originalPurchasePriceThb: c.originalPurchasePriceThb,
          bookValueThb: c.bookValueThb,
          accumulatedDepreciationThb: c.accumulatedDepreciationThb,
        }));
        branch.installedEquipment = offer.equipment.map((eq, idx) => ({
          instanceId: `eq_${idx + 1}`,
          equipmentId: eq.equipmentId,
          originalPurchasePriceThb: eq.originalPurchasePriceThb,
          bookValueThb: eq.bookValueThb,
          accumulatedDepreciationThb: eq.accumulatedDepreciationThb,
          installed: true,
          pointId: eq.pointId,
          ...(eq.shop40Placement ? { shop40Placement: eq.shop40Placement } : {}),
          ...(eq.tablePlacement ? { tablePlacement: eq.tablePlacement } : {}),
        }));

        // Counter quota respected & zero overlaps
        expect(shopCounters(branch).length).toBeGreaterThanOrEqual(1);
        expect(shopCounters(branch).length).toBeLessThanOrEqual(counterLimitOf(branch));
        for (const c of branch.shop40Counters) {
          expect(canPlaceOnShopFloor(branch, { x: c.x, y: c.y, quarterTurn: c.quarterTurn, ...counterSize(c.quarterTurn, c.compact) }, c.id)).toBe(true);
        }

        // Equipment placements valid, zero overlaps, zero hidden SUPPORT_FAMILIES
        expect(branch.installedEquipment.length).toBeGreaterThanOrEqual(3);
        for (const eq of branch.installedEquipment) {
          const model = getEquipment(eq.equipmentId);
          expect(SUPPORT_FAMILIES.includes(model.family)).toBe(false);
          expect(eq.bookValueThb).toBeGreaterThan(0);
          expect(eq.bookValueThb + eq.accumulatedDepreciationThb).toBe(eq.originalPurchasePriceThb);
          if (model.family === 'table') {
            expect(eq.tablePlacement).toBeDefined();
            expect(canPlaceTable(branch, eq.tablePlacement!, eq.instanceId)).toBe(true);
          } else {
            expect(eq.shop40Placement).toBeDefined();
            expect(canSetShopEquipment(branch, eq.shop40Placement!, eq.instanceId, eq.equipmentId)).toBe(true);
          }
        }

        // Dine-in shops >= 24 m² get dish_set, dishwasher and at least 1 table
        if (sellsDineIn(branch)) {
          const fams = new Set(branch.installedEquipment.map((e) => getEquipment(e.equipmentId).family));
          expect(fams.has('dish_set')).toBe(true);
          expect(fams.has('dishwasher')).toBe(true);
          expect(fams.has('table')).toBe(true);
        }

        // Exact price sum
        const sumBv =
          offer.counters.reduce((s, c) => s + c.bookValueThb, 0) +
          offer.equipment.reduce((s, e) => s + e.bookValueThb, 0);
        const sumOrig =
          offer.counters.reduce((s, c) => s + c.originalPurchasePriceThb, 0) +
          offer.equipment.reduce((s, e) => s + e.originalPurchasePriceThb, 0);
        expect(offer.takeoverPriceThb).toBe(sumBv);
        expect(offer.originalTotalThb).toBe(sumOrig);
      }
    }
  });

  it('installs takeover counters and equipment with remapped counterIds and deducts deposit + takeover price in openNewBranch', () => {
    const career = makeReadyCareer('coffee');
    const province = PROVINCES[1];
    const areas = generateMarketAreas(career.gameSeed, province, 'commercial', 24);
    let pickedArea = areas[0];
    let offer: ShopTakeoverOffer | null = null;
    for (const a of areas) {
      const candidate = generateTakeoverOffer(career.gameSeed, career.day, a, 'coffee');
      if (candidate) {
        pickedArea = a;
        offer = candidate;
        break;
      }
    }
    expect(offer).not.toBeNull();

    const deposit = newBranchDepositThb(career, pickedArea.deposit);
    const cashBefore = career.cashThb;

    // Cash sufficient for deposit alone, but short for deposit + takeoverPrice -> throws takeover_cash_short
    const shortCashState = { ...career, cashThb: Math.max(100_000, deposit + offer!.takeoverPriceThb - 1) };
    expect(() =>
      openNewBranch(shortCashState, {
        businessTypeId: 'coffee',
        provinceId: province.provinceId,
        shopName: 'ร้านเซ้งกาแฟ',
        marketArea: {
          marketAreaId: pickedArea.marketAreaId,
          marketCategoryId: pickedArea.marketCategoryId,
          dailyTraffic: pickedArea.dailyTraffic,
          competitorCount: pickedArea.competitorCount,
          rentPerDay: pickedArea.rentPerDay,
          shopSizeSqm: pickedArea.shopSizeSqm,
          trafficTier: pickedArea.trafficTier,
        },
        allowedHours: { open: 6, close: 22 },
        depositThb: pickedArea.deposit,
        takeoverOffer: offer,
      }),
    ).toThrowError(NewBranchError);

    const { state: next, result } = openNewBranch(career, {
      businessTypeId: 'coffee',
      provinceId: province.provinceId,
      shopName: 'ร้านเซ้งกาแฟ',
      marketArea: {
        marketAreaId: pickedArea.marketAreaId,
        marketCategoryId: pickedArea.marketCategoryId,
        dailyTraffic: pickedArea.dailyTraffic,
        competitorCount: pickedArea.competitorCount,
        rentPerDay: pickedArea.rentPerDay,
        shopSizeSqm: pickedArea.shopSizeSqm,
        trafficTier: pickedArea.trafficTier,
      },
      allowedHours: { open: 6, close: 22 },
      depositThb: pickedArea.deposit,
      takeoverOffer: offer,
    });

    expect(result.takeoverPriceThb).toBe(offer!.takeoverPriceThb);
    expect(next.cashThb).toBe(cashBefore - deposit - offer!.takeoverPriceThb);
    expect(next.branch.shop40Counters?.length).toBe(offer!.counters.length);
    expect(next.branch.installedEquipment.length).toBe(offer!.equipment.length);

    // Every counter item on the new branch is attached to a real installed counter ID (not tempId)
    const counterIds = new Set((next.branch.shop40Counters ?? []).map((c) => c.id));
    for (const cId of counterIds) expect(cId.startsWith('takeover_')).toBe(false);
    const mountedCount = [...counterIds].reduce((s, id) => s + equipmentOnCounter(next.branch, id).length, 0);
    const expectedMounted = offer!.equipment.filter((e) => e.shop40Placement?.surface === 'counter').length;
    expect(mountedCount).toBe(expectedMounted);

    // Ledger recorded shop_takeover
    expect(next.ledger.some((e) => e.type === 'shop_takeover' && e.cashOutThb === offer!.takeoverPriceThb)).toBe(true);
  });
});

describe('Brand Inheritance (AUM2-CHG-186)', () => {
  it('ranks same-business branches by 7-day sales, picks top menu, and caps bonus at +10 (1 per 20 units)', () => {
    let state = makeReadyCareer('pork_skewer');
    const products = productsOfBusiness('pork_skewer');
    const p1 = products[0].productId;
    const p2 = products[1].productId;

    // Branch 1 sells 80 units of p1 in last 7 days (+4 rep) + old units outside 7-day window (ignored)
    recordRecentUnits(state.branch, state.day - 10, [{ productId: p1, units: 500 }]); // ignored (> 7d ago)
    recordRecentUnits(state.branch, state.day - 2, [{ productId: p1, units: 50 }]);
    recordRecentUnits(state.branch, state.day - 1, [{ productId: p1, units: 30 }, { productId: p2, units: 19 }]);

    // Open Branch 2 of same business type selling 250 units of p2 in last 7 days (+10 cap)
    const province = PROVINCES[1];
    const area2 = generateMarketAreas(state.gameSeed, province, 'education', 12)[0];
    state = openNewBranch(state, {
      businessTypeId: 'pork_skewer',
      provinceId: province.provinceId,
      shopName: 'หมูปิ้งลุงอ่ำ สีลม',
      marketArea: {
        marketAreaId: area2.marketAreaId,
        marketCategoryId: area2.marketCategoryId,
        dailyTraffic: area2.dailyTraffic,
        competitorCount: area2.competitorCount,
        rentPerDay: area2.rentPerDay,
        shopSizeSqm: area2.shopSizeSqm,
        trafficTier: area2.trafficTier,
      },
      allowedHours: { open: 6, close: 22 },
      depositThb: area2.deposit,
    }).state;
    recordRecentUnits(state.branch, state.day, [{ productId: p2, units: 250 }]);

    // Unrelated business type returns empty candidates
    expect(brandCandidatesForBusiness(state, 'coffee')).toHaveLength(0);

    const cands = brandCandidatesForBusiness(state, 'pork_skewer');
    expect(cands).toHaveLength(2);
    // Branch 2 has highest 7-day sales -> index 0 default
    expect(cands[0].shopName).toBe('หมูปิ้งลุงอ่ำ สีลม');
    expect(cands[0].signatureProductId).toBe(p2);
    expect(cands[0].signatureUnits7d).toBe(250);
    expect(cands[0].reputationBonus).toBe(10); // capped at +10

    // Branch 1 has 80 units of p1 -> +4 rep
    expect(cands[1].shopName).toBe('หมูปิ้งลุงอ่ำ');
    expect(cands[1].signatureProductId).toBe(p1);
    expect(cands[1].signatureUnits7d).toBe(80);
    expect(cands[1].reputationBonus).toBe(4);
  });

  it('applies bonus only when signature menu is open/priced, counts 14 days from first open day, and survives source changes', () => {
    let state = makeReadyCareer('pork_skewer');
    const sig = PRODUCTS['pork_skewer_set'];
    recordRecentUnits(state.branch, state.day, [{ productId: sig.productId, units: 120 }]); // +6 rep

    const cand = brandCandidatesForBusiness(state, 'pork_skewer')[0];
    expect(cand.reputationBonus).toBe(6);
    const launch = createBrandLaunch(cand);
    expect(launch.daysLeft).toBe(BRAND_LAUNCH_DAYS);
    expect(launch.startedDay).toBeNull();

    // Open Branch 2 inheriting Branch 1's brand + taking over an existing shop with equipment
    const province = PROVINCES[2];
    const communityAreas = generateMarketAreas(state.gameSeed, province, 'community', 12);
    let area2 = communityAreas[0];
    let takeover2: ShopTakeoverOffer | null = null;
    for (const a of communityAreas) {
      const candidate = generateTakeoverOffer(state.gameSeed, state.day, a, 'pork_skewer');
      if (candidate) {
        area2 = a;
        takeover2 = candidate;
        break;
      }
    }
    expect(takeover2).not.toBeNull();
    state = openNewBranch(state, {
      businessTypeId: 'pork_skewer',
      provinceId: province.provinceId,
      shopName: 'หมูปิ้งลุงอ่ำ สาขา 2',
      marketArea: {
        marketAreaId: area2.marketAreaId,
        marketCategoryId: area2.marketCategoryId,
        dailyTraffic: area2.dailyTraffic,
        competitorCount: area2.competitorCount,
        rentPerDay: area2.rentPerDay,
        shopSizeSqm: area2.shopSizeSqm,
        trafficTier: area2.trafficTier,
      },
      allowedHours: { open: 6, close: 22 },
      depositThb: area2.deposit,
      takeoverOffer: takeover2,
      brandLaunch: launch,
    }).state;
    const branch2Id = state.branch.branchId;

    // Before configuring signature menu recipe + price: paused (bonus = 0)
    expect(isBrandLaunchMenuServing(state)).toBe(false);
    expect(brandLaunchReputationBonus(state)).toBe(0);

    // Configure signature menu recipe & price -> bonus becomes +6
    state = setBranchRecipe(
      state,
      'pork_skewer_set',
      { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
      { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
    ).state;
    state = setProductPrice(state, 'pork_skewer_set', 35).state;
    expect(isBrandLaunchMenuServing(state)).toBe(true);
    expect(brandLaunchReputationBonus(state)).toBe(6);
    expect(marketingReputationBonus(state)).toBe(6);

    // Closing signature menu in BranchPolicy (post-company registration) pauses the bonus
    const pol = defaultPolicy(state);
    state.branch.policy = { ...pol, closedMenus: [sig.productId] };
    expect(isBrandLaunchMenuServing(state)).toBe(false);
    expect(brandLaunchReputationBonus(state)).toBe(0);

    // Reopen signature menu in policy -> bonus resumes
    state.branch.policy = { ...pol, closedMenus: [] };
    expect(brandLaunchReputationBonus(state)).toBe(6);

    // Source branch rename/modification does NOT affect Branch 2's locked snapshot
    state = switchBranch(state, 'branch_1').state;
    state.branch.shopName = 'ชื่อใหม่ที่เปลี่ยนไปแล้ว';
    state = switchBranch(state, branch2Id).state;
    expect(state.branch.brandLaunch?.brandName).toBe('หมูปิ้งลุงอ่ำ');
    expect(brandLaunchReputationBonus(state)).toBe(6);

    // Closing a day BEFORE Branch 2 ever opens for sale does NOT decrement the 14-day timer
    state = finishDay(state).state;
    expect(state.branch.brandLaunch?.startedDay).toBeNull();
    expect(state.branch.brandLaunch?.daysLeft).toBe(14);

    // Assign player as manager of Branch 2, stock ingredients/packaging, and open for sale -> 14-day countdown starts!
    state = assignPlayerManager(state).state;
    state = buyIngredient(state, 'pork_belly', 3).state;
    state = buyIngredient(state, 'sticky_rice_plain', 4).state;
    state = buyIngredient(state, 'marinade_basic', 1).state;
    state = buyPackaging(state, 'packaging_box_foam_t1', 2).state;
    state = buyPackaging(state, 'packaging_bag_thin_plastic_t1', 2).state;
    state = moveAllToWarehouse(state).state;
    const openDay = state.day;
    state = openShop(state).state;
    expect(brandLaunchReputationBonus(state)).toBe(6);
    state = finishDay(state).state;
    expect(state.branch.brandLaunch?.startedDay).toBe(openDay);
    expect(state.branch.brandLaunch?.daysLeft).toBe(13);

    // Remaining 13 days decrement to 0, bonus expires and brandLaunch is deleted to keep saves compact
    for (let i = 0; i < 13; i++) {
      state = finishDay(state).state;
    }
    expect(state.branch.brandLaunch).toBeUndefined();
    expect(brandLaunchReputationBonus(state)).toBe(0);
  });
});
