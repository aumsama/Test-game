// AUM2-CHG-203: Two-Tier Reputation System (Branch + Brand Reputation, 1.0 ★ – 5.0 ★).
import { describe, expect, it } from 'vitest';
import {
  BRAND_DAILY_MAX_STEP,
  REP_DAILY_MAX_GAIN,
  REP_DAILY_MAX_LOSS,
  REP_DEFAULT,
  REP_MAX,
  REP_MIN,
  avgBranchReputation,
  branchBrandKey,
  branchReputationOf,
  branchYesterdayReputation,
  brandCandidatesForBusiness,
  brandReputationOf,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  closeBranch,
  computeBranchDailyRepDelta,
  createBrandLaunch,
  effectiveStarsScore,
  emptyQuarterStats,
  finishDay,
  formatStars,
  foundCompany,
  hireInfluencer,
  normalizeBrandKey,
  openBoardMeetingIfDue,
  openNewBranch,
  openShop,
  quarterKeyOf,
  relocateBranch,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
  starsToDemandReputation,
  totalEffectiveReputation,
  updateBrandReputations,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type Employee, type GameState } from '../../src/state';

const AREA_EDU = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

const AREA_COM = {
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 30_000,
  rentPerDay: 1_200,
  competitorCount: 3,
};

function worker(id: string, skills: Employee['skills'] = { manage: 2 }): Employee {
  return { employeeId: id, name: id, gender: 'female', portraitId: 'Female-01', skills, morale: 70, hiredDay: 1 };
}

function readyPorkShop(shopName = 'หมูปิ้งแม่ศรี', price = 45): GameState {
  let s = createNewGameState(7, {
    marketArea: AREA_EDU,
    allowedHours: { open: 7, close: 21 },
    loanTermYears: 10,
    shopName,
  });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 4).state;
  s = buyIngredient(s, 'sticky_rice_plain', 6).state;
  s = buyIngredient(s, 'marinade_basic', 2).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 3).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 3).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', price).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('two-tier reputation core formulas (AUM2-CHG-203)', () => {
  it('maps star scores 100..500 to demand.ts reputation -30..+50 with clamping', () => {
    expect(starsToDemandReputation(100)).toBe(-30);
    expect(starsToDemandReputation(250)).toBe(0);
    expect(starsToDemandReputation(400)).toBe(30);
    expect(starsToDemandReputation(500)).toBe(50);
    expect(starsToDemandReputation(50)).toBe(-30);
    expect(starsToDemandReputation(650)).toBe(50);
    expect(formatStars(100)).toBe('1.0');
    expect(formatStars(250)).toBe('2.5');
    expect(formatStars(310)).toBe('3.1');
    expect(formatStars(500)).toBe('5.0');
  });

  it('defaults legacy saves cleanly to 250 (2.5 ★, demand reputation 0)', () => {
    const s = createNewGameState(1, { marketArea: AREA_EDU, shopName: 'หมูปิ้งดั้งเดิม' });
    delete s.branch.reputationScore;
    delete s.branch.brandKey;
    delete s.brandReputations;
    expect(branchReputationOf(s.branch)).toBe(REP_DEFAULT);
    expect(branchBrandKey(s.branch)).toBe(normalizeBrandKey('หมูปิ้งดั้งเดิม'));
    expect(brandReputationOf(s, branchBrandKey(s.branch))).toBe(REP_DEFAULT);
    expect(effectiveStarsScore(s)).toBe(REP_DEFAULT);
    expect(totalEffectiveReputation(s)).toBe(0);
  });

  it('uses 100% branch for 1-branch brand and 70/30 branch/brand when >= 2 branches share brandKey', () => {
    const s = createNewGameState(1, { marketArea: AREA_EDU, shopName: 'หมูปิ้งแม่ศรี' });
    const key = normalizeBrandKey('หมูปิ้งแม่ศรี');
    s.branch.brandKey = key;
    s.branch.reputationScore = 340;
    s.brandReputations = { [key]: 450 };

    // Only 1 branch in this brand -> 100% branch (340), even if brandReputations holds another number.
    expect(effectiveStarsScore(s, s.branch)).toBe(340);

    // Add a 2nd branch in the same brand (new branch starts at 250 -> 70%*250 + 30%*450 = 310 = 3.1 ★).
    const b2: Branch = {
      ...structuredClone(s.branch),
      branchId: 'branch_2',
      shopName: 'หมูปิ้งแม่ศรี สาขาอโศก',
      brandKey: key,
      reputationScore: 250,
    };
    const multi: GameState = { ...s, otherBranches: [b2] };
    expect(effectiveStarsScore(multi, b2)).toBe(310);
    // Branch 1: 70%*340 + 30%*450 = 238 + 135 = 373.
    expect(effectiveStarsScore(multi, multi.branch)).toBe(373);

    // A branch under a different brand uses 100% of its own score.
    const otherBrand: Branch = {
      ...structuredClone(s.branch),
      branchId: 'branch_3',
      shopName: 'ร้านแยกแบรนด์',
      brandKey: 'separate_brand',
      reputationScore: 200,
    };
    const withOther: GameState = { ...multi, otherBranches: [b2, otherBrand] };
    expect(effectiveStarsScore(withOther, otherBrand)).toBe(200);
  });

  it('keeps Influencer and decor bonuses separate from organic stars while stacking into demand reputation', () => {
    let s = readyPorkShop('หมูปิ้งแม่ศรี');
    s = { ...s, cashThb: 200_000 };
    s.branch.reputationScore = 350; // 3.5 ★ -> +20 demand rep
    s = hireInfluencer(s).state; // +20 demand rep bonus
    expect(effectiveStarsScore(s)).toBe(350); // organic stars untouched
    expect(starsToDemandReputation(effectiveStarsScore(s))).toBe(20);
    expect(totalEffectiveReputation(s)).toBe(40); // +20 organic + +20 Influencer
  });
});

describe('computeBranchDailyRepDelta (AUM2-CHG-203 / AUM2-CHG-205 / AUM2-CHG-207)', () => {
  const baseInput = {
    opened: true,
    unitsSold: 100,
    unfulfilledUnits: 0,
    stockOutUnits: 0,
    failedUnits: 0,
    noSeatUnits: 0,
    waitedCustomers: 0,
    avgPriceRatio: 1.0,
    beforeScore: 250,
    opsShieldLevel: 0,
  };

  it('skips closed days or days with 0 demanded units', () => {
    expect(computeBranchDailyRepDelta({ ...baseInput, opened: false }).delta).toBe(0);
    expect(computeBranchDailyRepDelta({ ...baseInput, unitsSold: 0, unfulfilledUnits: 0 }).delta).toBe(0);
  });

  it('awards gains for >= 85%, >= 75%, and >= 65% (zero stockout) fulfillment plus fair price, with diminishing returns at >= 400', () => {
    const great = computeBranchDailyRepDelta(baseInput);
    expect(great.delta).toBe(5); // +4 (>=85%) + +1 (fair price <= 1.15)
    expect(great.after).toBe(255);
    expect(great.reasons).toEqual(['high_fulfillment', 'fair_price']);

    // 85% fulfillment with 3% natural error + 12% rush-hour cap miss (both within tolerances) still gets +5.
    const realisticGood = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 85,
      unfulfilledUnits: 15,
      failedUnits: 3, // 3% <= 3% tolerance -> 0 loss
      // capMiss = 12% <= 15% tolerance -> 0 loss
      avgPriceRatio: 1.0,
    });
    expect(realisticGood.delta).toBe(5);

    // 78% fulfillment -> +2; 9% noSeat -> -1; neutral price -> +1 net.
    const good78 = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 78,
      unfulfilledUnits: 22,
      noSeatUnits: 9, // noSeatLoss = round(0.09*8) = 1
      // capMiss = 13% <= 15% tolerance -> 0 loss
      avgPriceRatio: 1.2,
    });
    expect(good78.delta).toBe(1); // +2 (>=75%) - 1 (noSeat)

    // 68% fulfillment with 0 stockout gets +1 service gain; with stockout gets 0 service gain.
    const okNoStockout = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 68,
      unfulfilledUnits: 32,
      failedUnits: 3, // within 3% tolerance
      // capMiss = 29% -> excess 14% * 10 = 1 loss
      avgPriceRatio: 1.0, // +1 fair price
    });
    expect(okNoStockout.delta).toBe(1); // +1 (>=65% & 0 stockout) + +1 (fair price) - 1 (capMiss)

    const okWithStockout = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 68,
      unfulfilledUnits: 32,
      stockOutUnits: 10, // stockOutLoss = round(0.10*24) = 2; disables +1 service gain
      // capMiss = 22% -> excess 7% * 10 = 1 loss
      avgPriceRatio: 1.0, // +1 fair price
    });
    expect(okWithStockout.delta).toBe(-2); // +1 (fair price) - 2 (stockout) - 1 (capMiss)

    // At >= 400 (4.0 ★), rawGain 5 is halved via floor(5 * 0.5) = 2.
    const high = computeBranchDailyRepDelta({ ...baseInput, beforeScore: 400 });
    expect(high.delta).toBe(2);
    expect(high.after).toBe(402);
  });

  it('orders penalties by severity, applies tolerances and caps [-20, +8], penalizes overpricing by -3, and applies HQ Operations shield 5%..25%', () => {
    const failedHeavy = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 0,
      unfulfilledUnits: 100,
      failedUnits: 100,
      avgPriceRatio: 1.4,
    });
    // failedLoss = round(0.97 * 28) = 27 + 3 (overpriced) = 30 -> capped at 20.
    expect(failedHeavy.delta).toBe(-REP_DAILY_MAX_LOSS);
    expect(failedHeavy.reasons[0]).toBe('failed_order');

    const stockoutOnly = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 50,
      unfulfilledUnits: 50,
      stockOutUnits: 50,
      avgPriceRatio: 1.2,
    });
    // rawLoss = round(0.5 * 24) = 12
    expect(stockoutOnly.delta).toBe(-12);
    expect(stockoutOnly.reasons).toEqual(['stockout']);

    const capMissOnly = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 50,
      unfulfilledUnits: 50,
      avgPriceRatio: 1.2,
    });
    // excess capMiss = 0.50 - 0.15 = 0.35 -> round(0.35 * 10) = 4
    expect(capMissOnly.delta).toBe(-4);
    expect(capMissOnly.reasons).toEqual(['capacity_miss']);

    const noSeatAndWait = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 50,
      unfulfilledUnits: 50,
      noSeatUnits: 50,
      waitedCustomers: 15, // floor(15/5) = 3
      avgPriceRatio: 1.2,
    });
    // noSeatLoss = 4, waitLoss = 3 -> -7
    expect(noSeatAndWait.delta).toBe(-7);
    expect(noSeatAndWait.reasons).toEqual(['no_seat', 'long_wait']);

    // Overpriced > 1.35x with typical 5% failed rate yields +4 (fulfill>=85%) - 1 (excess failed 2%*28=0.56->1) - 3 (overpriced) = 0.
    const overpriced = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 95,
      unfulfilledUnits: 5,
      failedUnits: 5,
      avgPriceRatio: 1.5,
    });
    expect(overpriced.delta).toBe(0);
    expect(overpriced.reasons).toContain('overpriced');

    // HQ Operations Lv.5 shield reduces rawLoss by 25%: 12 * 0.75 = 9.
    const shielded = computeBranchDailyRepDelta({
      ...baseInput,
      unitsSold: 50,
      unfulfilledUnits: 50,
      stockOutUnits: 50,
      avgPriceRatio: 1.2,
      opsShieldLevel: 5,
    });
    expect(shielded.delta).toBe(-9);
    expect(shielded.reasons).toContain('hq_ops_shield');

    // Score clamps cleanly at REP_MIN (100) and REP_MAX (500).
    expect(computeBranchDailyRepDelta({ ...baseInput, beforeScore: 105, unitsSold: 0, unfulfilledUnits: 100, failedUnits: 100 }).after).toBe(REP_MIN);
    expect(computeBranchDailyRepDelta({ ...baseInput, beforeScore: 499 }).after).toBe(REP_MAX);
    expect(REP_DAILY_MAX_GAIN).toBe(8);
  });
});

describe('brand convergence, relocation, brand inheritance, and board mission (AUM2-CHG-203)', () => {
  it('syncs 1-branch brand 1:1 and converges multi-branch brand by 7-day volume weights capped at ±3/day', () => {
    const s = createNewGameState(1, { marketArea: AREA_EDU, shopName: 'หมูปิ้งแม่ศรี' });
    const key = normalizeBrandKey('หมูปิ้งแม่ศรี');
    s.day = 10;
    s.branch.brandKey = key;
    s.branch.reputationScore = 420;
    s.branch.recentUnits = [{ day: 10, units: { pork_skewer_set: 100 } }];

    updateBrandReputations(s);
    expect(brandReputationOf(s, key)).toBe(420);

    // Add a low-performing high-volume branch (200 units, rep 180) vs branch 1 (100 units, rep 420).
    // Weighted target = round((420*100 + 180*200) / 300) = round(78000 / 300) = 260.
    // Current brand = 420 -> diff = -160 -> 10% = -16 -> capped at -3 (BRAND_DAILY_MAX_STEP).
    const b2: Branch = {
      ...structuredClone(s.branch),
      branchId: 'branch_2',
      shopName: 'หมูปิ้งแม่ศรี 2',
      brandKey: key,
      reputationScore: 180,
      recentUnits: [{ day: 10, units: { pork_skewer_set: 200 } }],
    };
    const multi: GameState = { ...s, otherBranches: [b2] };
    updateBrandReputations(multi);
    expect(brandReputationOf(multi, key)).toBe(420 - BRAND_DAILY_MAX_STEP);

    // Small diff (diff = +6 -> 10% = 0.6 -> +1, min ±1 when |diff| >= 5).
    multi.brandReputations![key] = 254;
    updateBrandReputations(multi);
    expect(brandReputationOf(multi, key)).toBe(255);
  });

  it('pulls branch reputation halfway toward 250 on relocateBranch while keeping brand reputation intact', () => {
    let s = readyPorkShop('หมูปิ้งแม่ศรี');
    const key = normalizeBrandKey('หมูปิ้งแม่ศรี');
    s.branch.brandKey = key;
    s.branch.reputationScore = 450;
    s.brandReputations = { [key]: 450 };
    s.cashThb = 300_000;

    const moved = relocateBranch(s, {
      provinceId: 'TH-10',
      marketArea: AREA_COM,
      allowedHours: { open: 7, close: 21 },
      depositThb: 36_000,
    }).state;

    // Halfway between 450 and 250 -> 350. Brand stays 450.
    expect(branchReputationOf(moved.branch)).toBe(350);
    expect(moved.branch.brandKey).toBe(key);
    expect(brandReputationOf(moved, key)).toBe(450);
  });

  it('inherits brandKey and 30% brand pull + 14-day launch bonus on openNewBranch, and preserves brandReputations on closeBranch', () => {
    let s = readyPorkShop('หมูปิ้งแม่ศรี');
    const key = normalizeBrandKey('หมูปิ้งแม่ศรี');
    s.day = 35;
    s.cashThb = 500_000;
    s.branch.brandKey = key;
    s.branch.reputationScore = 450;
    s.branch.recentUnits = [{ day: 34, units: { pork_skewer_set: 100 } }]; // -> +5 launch bonus
    s.brandReputations = { [key]: 450 };

    const cand = brandCandidatesForBusiness(s, 'pork_skewer')[0]!;
    const launch = createBrandLaunch(cand);
    const opened = openNewBranch(s, {
      businessTypeId: 'pork_skewer',
      provinceId: 'TH-10',
      shopName: 'หมูปิ้งแม่ศรี อโศก',
      marketArea: AREA_COM,
      allowedHours: { open: 7, close: 21 },
      depositThb: 36_000,
      brandLaunch: launch,
      copyMenuFromBranchId: s.branch.branchId,
    }).state;

    expect(branchReputationOf(opened.branch)).toBe(REP_DEFAULT); // 250
    expect(opened.branch.brandKey).toBe(key);
    // 70%*250 + 30%*450 = 310 (3.1 ★) -> +12 demand rep; plus +5 launch bonus = +17 total!
    expect(effectiveStarsScore(opened, opened.branch)).toBe(310);
    expect(starsToDemandReputation(310)).toBe(12);
    expect(totalEffectiveReputation(opened)).toBe(17);

    // Closing branch 2 keeps brandReputations[key] intact.
    const afterClose = closeBranch(opened).state;
    expect(brandReputationOf(afterClose, key)).toBe(450);
  });

  it('evaluates brand_avg_reputation board mission at >= 380 (3.8 ★) or +30 (+0.3 ★), migrating pre-CHG-203 baselines', () => {
    const qDay = dayOfDate(0, 7, 1); // July 1 board meeting day
    const makeBoardState = (score: number, baselineAvgRep: number): GameState => {
      let s = readyPorkShop('หมูปิ้งแม่ศรี');
      s.day = qDay;
      s.cashThb = 5_000_000;
      s.progress = { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 };
      const extras: Branch[] = [2, 3, 4, 5].map((n) => ({
        ...structuredClone(s.branch),
        branchId: `branch_${n}`,
        shopName: `หมูปิ้งแม่ศรี ${n}`,
        brandKey: 'brand_test',
        reputationScore: score,
        marketArea: { ...AREA_EDU, marketAreaId: `TH-10-education-0${n}` },
        employees: [worker(`mgr_${n}`)],
        manager: `mgr_${n}`,
      }));
      s.branch.brandKey = 'brand_test';
      s.branch.reputationScore = score;
      s.brandReputations = { brand_test: score };
      s = { ...s, otherBranches: extras };
      s = foundCompany(s, { name: 'บจก. ทดสอบ', capitalThb: 1_000_000, seats: 10 }).state;
      s.company!.investors = [
        {
          investorId: 'inv1',
          archetype: 'brand',
          name: 'นักลงทุนสายแบรนด์',
          gender: 'female',
          portraitId: 'Office-F-S01-01',
          shares: 20_000,
          trust: 60,
          joinedDay: 1,
          investedThb: 200_000,
        },
      ];
      s.company!.shareholders = [
        { holderId: 'player', shares: 100_000 },
        { holderId: 'inv1', shares: 20_000 },
      ];
      s.company!.quarterStats = emptyQuarterStats(quarterKeyOf(qDay - 1));
      s.company!.activeMissions = [
        {
          missionId: 'm1',
          investorId: 'inv1',
          investorName: 'นักลงทุนสายแบรนด์',
          archetype: 'brand',
          missionType: 'brand_avg_reputation',
          titleTh: 'ดันชื่อเสียงเฉลี่ยทุกสาขาให้ถึง 3.8 ★ หรือเพิ่มขึ้นอย่างน้อย +0.3 ★',
          issuedDay: qDay - 90,
          dueDay: qDay,
          baseline: { avgReputation: baselineAvgRep },
        },
      ];
      return s;
    };

    // Legacy pre-CHG-203 baseline (< 100, e.g., 15) migrates to 250; 290 >= 250 + 30 -> passes!
    const sPassLegacy = makeBoardState(290, 15);
    expect(avgBranchReputation(sPassLegacy)).toBe(290);
    expect(openBoardMeetingIfDue(sPassLegacy)!.evaluatedMissions[0].passed).toBe(true);

    // At 270 with baseline 250 (< 380 and < 280) -> fails!
    const sFail = makeBoardState(270, 250);
    expect(openBoardMeetingIfDue(sFail)!.evaluatedMissions[0].passed).toBe(false);

    // At 380 (3.8 ★) even with high baseline 375 -> passes!
    const sPassAbs = makeBoardState(380, 375);
    expect(openBoardMeetingIfDue(sPassAbs)!.evaluatedMissions[0].passed).toBe(true);
  });

  it('updates branch & brand reputations during finishDay and strips reputation summary from ledger', () => {
    const base = readyPorkShop('หมูปิ้งแม่ศรี', 45);
    const key = branchBrandKey(base.branch);
    const b2: Branch = {
      ...structuredClone(base.branch),
      branchId: 'branch_2',
      shopName: 'หมูปิ้งแม่ศรี 2',
      brandKey: key,
      marketArea: AREA_COM,
      employees: [worker('boss')],
      manager: 'boss',
    };
    const s: GameState = { ...base, otherBranches: [b2] };
    const { state: after, result: report } = finishDay(runRestOfDay(openShop(s).state));

    expect(report.reputation).toBeDefined();
    expect(report.branches?.length).toBe(2);
    expect(branchYesterdayReputation(report, base.branch.branchId)).toEqual(report.branches![0].reputation);
    expect(branchYesterdayReputation(report, 'branch_2')).toEqual(report.branches![1].reputation);
    expect(after.brandReputations?.[key]).toBeDefined();
    // Ledger entry must not retain `reputation` summary (save-size hygiene).
    const closingEntry = after.ledger.find((e) => e.type === 'daily_closing');
    expect(closingEntry).toBeDefined();
    expect('reputation' in closingEntry!).toBe(false);
  });
});
