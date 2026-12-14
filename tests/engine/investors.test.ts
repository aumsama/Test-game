// AUM2-CHG-184: Company System Phase 4 (investors, 8 perks, 15th-of-month offers, buyback, board meetings, 24 missions, 15-day takeover).
import { describe, expect, it } from 'vitest';
import { INVESTOR_ARCHETYPES, INVESTOR_RULES, type InvestorArchetypeId } from '../../src/config';
import {
  acceptInvestorOffer,
  addTruck,
  boardMembers,
  buyAndInstallEquipment,
  buybackInvestor,
  buybackInvestorQuote,
  checkBuybackInvestor,
  checkSkipWeek,
  checkTakeoverDeadline,
  checkWithdraw,
  copyBranchPolicy,
  dismissInvestorOffers,
  effectiveCreditRatePct,
  emptyQuarterStats,
  evaluateSingleMission,
  finishDay,
  foundCompany,
  hasActiveInvestorOffers,
  hqTrainingCostThb,
  isBoardMeetingDay,
  isInvestorOfferDay,
  marketingBoost,
  marketingReputationBonus,
  minorityShareholders,
  newBranchDepositThb,
  officeRentPerMonthThb,
  openBoardMeetingIfDue,
  ownerShare,
  processLaborClaims,
  PROVINCES,
  purchasingDiscountPct,
  quarterKeyOf,
  regionFuelDiscountPct,
  rentWarehouse,
  resolveBoardMeeting,
  rollMonthlyInvestorOffers,
  setBranchPolicy,
  setBranchRecipe,
  setCeoSalary,
  setDividendPct,
  setProductPrice,
  shareWeightedAvgTrust,
  skipWeek,
  takeoverDaysLeft,
  warehouseRentPerMonthThb,
} from '../../src/engine';
import { closeHeadOfficeMorale } from '../../src/engine/headOffice';
import { companyMonthKey, dayOfDate } from '../../src/engine/calendar';
import {
  createNewGameState,
  type BoardMission,
  type Employee,
  type GameState,
  type HqStaff,
  type Investor,
} from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

const emp = (id: string, morale = 80): Employee => ({
  employeeId: id,
  name: `พนักงาน ${id}`,
  gender: 'male',
  portraitId: 'Store-M-S01-01',
  skills: { manage: 3, cook: 3 },
  morale,
  hiredDay: 0,
});

const hq = (id: string, department: HqStaff['department'], level = 1, morale = 80, region?: string): HqStaff => ({
  staffId: id,
  name: `สนง ${id}`,
  gender: 'female',
  portraitId: 'Office-F-S01-01',
  department,
  level,
  morale,
  hiredDay: 0,
  ...(region ? { region, regions: [region] } : {}),
});

function makeCompany(day = dayOfDate(0, 6, 1), traits: Partial<GameState['traits']> = {}): GameState {
  let s = createNewGameState(42, {
    marketArea: AREA,
    allowedHours: { open: 7, close: 21 },
    loanTermYears: 10,
    traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0, MKT: 0, LEAD: 0, ...traits },
  });
  s.cashThb = 5_000_000;
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_two_door').state;
  s = buyAndInstallEquipment(s, 'cabinet_steel').state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  s.branch.employees = [emp('e1')];
  s.branch.manager = 'e1';
  s.otherBranches = Array.from({ length: 4 }, (_, i) => ({
    ...structuredClone(s.branch),
    branchId: `branch_${i + 2}`,
    shopName: `สาขา ${i + 2}`,
    employees: [emp(`e${i + 2}`)],
    manager: `e${i + 2}`,
  }));
  s = { ...s, day, cashThb: 5_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  s = foundCompany(s, { name: 'สยามฟู้ด', capitalThb: 1_000_000, seats: 10 }).state;
  s.company!.valuation = { day, netAssetsThb: 1_000_000, avgDailyProfitThb: 10_000, valueThb: 2_000_000 };
  return s;
}

function addInvestor(state: GameState, partial: Partial<Investor> & { investorId: string; archetype: InvestorArchetypeId; shares: number }): GameState {
  const s = structuredClone(state);
  const co = s.company!;
  const inv: Investor = {
    name: `นักลงทุน ${partial.investorId}`,
    gender: 'male',
    portraitId: 'Office-M-S01-01',
    investedThb: 200_000,
    joinedDay: s.day,
    trust: 60,
    ...partial,
  };
  co.investors = [...(co.investors ?? []), inv];
  co.shareholders = [...co.shareholders, { holderId: inv.investorId, shares: inv.shares }];
  return s;
}

describe('Investor data & pitch integrity', () => {
  it('defines all 8 archetypes with 3 missions and 4 pitches each, and avoids banned wording', () => {
    expect(INVESTOR_ARCHETYPES).toHaveLength(8);
    for (const arch of INVESTOR_ARCHETYPES) {
      expect(arch.missions).toHaveLength(3);
      expect(arch.pitches).toHaveLength(4);
      for (const p of arch.pitches) {
        expect(p).not.toContain('ขวัญ');
      }
    }
  });
});

describe('All 8 Investor Perks (non-stacking)', () => {
  it('applies each archetype perk and does not stack duplicates of the same archetype', () => {
    const base = makeCompany();

    // 1. dividend: -0.5% credit rate
    const baseRate = effectiveCreditRatePct(base);
    const withDiv = addInvestor(base, { investorId: 'i1', archetype: 'dividend', shares: 1000 });
    const withTwoDiv = addInvestor(withDiv, { investorId: 'i2', archetype: 'dividend', shares: 1000 });
    expect(effectiveCreditRatePct(withDiv)).toBeCloseTo(baseRate - 0.5, 5);
    expect(effectiveCreditRatePct(withTwoDiv)).toBeCloseTo(baseRate - 0.5, 5);

    // 2. growth: -10% new branch deposit
    expect(newBranchDepositThb(base, 100_000)).toBe(100_000);
    const withGrowth = addInvestor(base, { investorId: 'i1', archetype: 'growth', shares: 1000 });
    expect(newBranchDepositThb(withGrowth, 100_000)).toBe(90_000);

    // 3. conservative: -5% office rent & warehouse rent
    const baseOffice = officeRentPerMonthThb(base, 10);
    const baseWh = warehouseRentPerMonthThb(base);
    const withCons = addInvestor(base, { investorId: 'i1', archetype: 'conservative', shares: 1000 });
    expect(officeRentPerMonthThb(withCons, 10)).toBe(Math.round(baseOffice * 0.95));
    expect(warehouseRentPerMonthThb(withCons)).toBe(Math.round(baseWh * 0.95));

    // 4. brand: +5 reputation all branches
    expect(marketingReputationBonus(base)).toBe(0);
    const withBrand = addInvestor(base, { investorId: 'i1', archetype: 'brand', shares: 1000 });
    expect(marketingReputationBonus(withBrand)).toBe(5);

    // 5. supply_chain: +2% purchasing discount & +5% fuel discount
    const basePurch = purchasingDiscountPct(base);
    const baseFuel = regionFuelDiscountPct(base, 'bangkok');
    const withSup = addInvestor(base, { investorId: 'i1', archetype: 'supply_chain', shares: 1000 });
    expect(purchasingDiscountPct(withSup)).toBe(basePurch + 2);
    expect(regionFuelDiscountPct(withSup, 'bangkok')).toBe(baseFuel + 5);

    // 6. digital: +5% marketingBoost
    const baseBoost = marketingBoost(base);
    const withDig = addInvestor(base, { investorId: 'i1', archetype: 'digital', shares: 1000 });
    expect(marketingBoost(withDig)).toBeCloseTo(baseBoost + 0.05, 5);

    // 7. people: -10% HQ daily training fee & +1/day HQ morale
    const baseTrain = hqTrainingCostThb(base);
    const withPeople = addInvestor(base, { investorId: 'i1', archetype: 'people', shares: 1000 });
    withPeople.company!.staff = [hq('hq1', 'accounting', 1, 50)];
    expect(hqTrainingCostThb(withPeople)).toBe(Math.round(baseTrain * 0.9));
    closeHeadOfficeMorale(withPeople, 0);
    expect(withPeople.company!.staff[0].morale).toBe(51);
  });
});

describe('15th-of-month offers, dilution & dividend split', () => {
  it('rolls 3–5 offers on the 15th with 5%–25% shares, gender pronouns, and VC +15% entry pricing', () => {
    const s = makeCompany(dayOfDate(0, 6, 15));
    expect(isInvestorOfferDay(s.day)).toBe(true);
    const offers = rollMonthlyInvestorOffers(s);
    expect(offers.length).toBeGreaterThanOrEqual(3);
    expect(offers.length).toBeLessThanOrEqual(5);
    expect(hasActiveInvestorOffers(s)).toBe(true);

    for (const o of offers) {
      expect(o.sharePct).toBeGreaterThanOrEqual(5);
      expect(o.sharePct).toBeLessThanOrEqual(25);
      expect(o.pitchThb).not.toContain('{pronoun}');
      const expectedBase = Math.round((2_000_000 * o.sharePct) / 100);
      if (o.archetype === 'vc') {
        expect(o.offerPriceThb).toBe(Math.round(expectedBase * 1.15));
      } else {
        expect(o.offerPriceThb).toBe(expectedBase);
      }
    }

    const beforeCash = s.cashThb;
    const picked = offers[0];
    const after = acceptInvestorOffer(s, picked.offerId).state;
    expect(after.cashThb).toBe(beforeCash + picked.offerPriceThb);
    expect(after.company!.investors).toHaveLength(1);
    expect(after.company!.investors![0].trust).toBe(INVESTOR_RULES.startTrust);
    expect(ownerShare(after.company!)).toBeLessThan(1);
    expect(after.company!.nextBoardDay).toBeGreaterThan(s.day);
    // Once external investors exist, personal withdrawal is locked.
    expect(checkWithdraw(after, 10_000)).toBe('not_sole_owner');

    const dismissed = dismissInvestorOffers(after).state;
    expect(hasActiveInvestorOffers(dismissed)).toBe(false);
  });

  it('splits month-end dividends proportionally by ownerShare(co)', () => {
    // May 31 (month end, not a quarter boundary)
    let s = makeCompany(dayOfDate(0, 5, 31));
    // Owner starts with 100,000 shares (1,000,000 / 10 par). Add investor with 100,000 shares => 50/50 split.
    s = addInvestor(s, { investorId: 'inv_1', archetype: 'dividend', shares: 100_000 });
    s.company!.retainedEarningsThb = 500_000;
    s.company!.ownerCashThb = 100_000;
    s.loanPrincipalThb = 0; // no personal guarantee debt payment
    s = setDividendPct(s, 50).state;
    s.company!.month = { key: companyMonthKey(s.day), revenueThb: 0, costThb: 0, profitThb: 400_000 };
    const ownerBefore = s.company!.ownerCashThb;
    const after = finishDay(s).state;
    const r = after.lastReport!;
    // 50% of the month profit; the owner gets half of it, less 10% withholding tax (AUM2-CHG-225).
    expect(r.dividendThb).toBe(Math.round((400_000 + r.netProfitThb) * 0.5));
    const ownerGross = Math.round(r.dividendThb! * 0.5);
    expect(r.dividendWhtThb).toBe(Math.round(ownerGross * 0.1));
    expect(after.company!.ownerCashThb).toBe(ownerBefore + ownerGross - r.dividendWhtThb! - (r.ownerTaxPaidThb ?? 0));
    // Dividend investor trust rises +5 when dividend paid.
    expect(after.company!.investors![0].trust).toBe(65);
  });
});

describe('Share buyback formula & execution', () => {
  it('computes base 25%, 3-month profit 40%, distressed 10%, VC +15%, NEG discount, and min 10% floor', () => {
    let s = makeCompany(dayOfDate(0, 6, 10), { NEG: 0 });
    // Owner has 100,000 shares; add two investors of 50,000 each -> total 200,000 (each 25% of 2,000,000 = 500,000 base).
    s = addInvestor(s, { investorId: 'i_norm', archetype: 'brand', shares: 50_000, trust: 60 });
    s = addInvestor(s, { investorId: 'i_vc', archetype: 'vc', shares: 50_000, trust: 60 });

    // Base: 25% normal, 40% VC
    expect(buybackInvestorQuote(s, 'i_norm')).toMatchObject({ baseValueThb: 500_000, premiumPct: 25, buybackPriceThb: 625_000 });
    expect(buybackInvestorQuote(s, 'i_vc')).toMatchObject({ baseValueThb: 500_000, premiumPct: 40, buybackPriceThb: 700_000 });

    // 3+ profitable months: 40% normal, 55% VC
    s.company!.profitMonthsStreak = 3;
    expect(buybackInvestorQuote(s, 'i_norm').premiumPct).toBe(40);
    expect(buybackInvestorQuote(s, 'i_vc').premiumPct).toBe(55);

    // Distressed (trust < 30 or lastMonthProfitThb < 0): 10% normal, 25% VC
    s.company!.investors![0].trust = 25;
    expect(buybackInvestorQuote(s, 'i_norm').premiumPct).toBe(10);
    s.company!.profitMonthsStreak = 0;
    s.company!.lastMonthProfitThb = -50_000;
    expect(buybackInvestorQuote(s, 'i_vc').premiumPct).toBe(25);

    // NEG discount capped at 10% floor
    s.traits.NEG = 20;
    expect(buybackInvestorQuote(s, 'i_norm').premiumPct).toBe(10);
    expect(buybackInvestorQuote(s, 'i_vc').premiumPct).toBe(10);

    // Execute buyback using ownerCashThb
    s.company!.ownerCashThb = 1_000_000;
    const price = buybackInvestorQuote(s, 'i_norm').buybackPriceThb;
    const after = buybackInvestor(s, 'i_norm').state;
    expect(after.company!.ownerCashThb).toBe(1_000_000 - price);
    expect(after.company!.investors).toHaveLength(1);
    expect(ownerShare(after.company!)).toBeCloseTo(0.75, 5);

    // Insufficient owner cash blocks buyback
    after.company!.ownerCashThb = 100;
    expect(checkBuybackInvestor(after, 'i_vc')).toBe('owner_cash');
  });
});

describe('Board of Directors structure & share-weighted avgTrust', () => {
  it('keeps >= 5% investors up to 10 seats on board, puts < 5% in minority, and weights avgTrust by shares', () => {
    let s = makeCompany();
    // Owner: 100,000 shares. Add 11 large investors (20,000..31,000 shares each => >= 5%) + 1 tiny investor (500 shares < 5%).
    for (let i = 1; i <= 11; i++) {
      s = addInvestor(s, { investorId: `big_${i}`, archetype: 'growth', shares: 20_000 + i * 1_000, trust: 50 });
    }
    s = addInvestor(s, { investorId: 'tiny', archetype: 'brand', shares: 500, trust: 100 });

    const board = boardMembers(s.company!);
    expect(board).toHaveLength(10);
    expect(board[0].investorId).toBe('big_11');
    expect(board.some((b) => b.investorId === 'tiny')).toBe(false);
    expect(minorityShareholders(s.company!).some((m) => m.investorId === 'tiny')).toBe(true);

    // Share-weighted avgTrust test with clean numbers: 80% shares at trust 20, 20% shares at trust 100 => 36
    let s2 = makeCompany();
    s2 = addInvestor(s2, { investorId: 'a', archetype: 'dividend', shares: 80_000, trust: 20 });
    s2 = addInvestor(s2, { investorId: 'b', archetype: 'brand', shares: 20_000, trust: 100 });
    expect(shareWeightedAvgTrust(s2.company!)).toBe(36);
  });
});

describe('Quarterly Board Meeting, automatic trust deltas & 24 Missions', () => {
  it('opens on 1st of Jan/Apr/Jul/Oct, applies mission & quarter trust deltas, enforces forced missions when ownerShare < 0.5', () => {
    const qDay = dayOfDate(0, 7, 1); // July 1
    expect(isBoardMeetingDay(qDay)).toBe(true);
    let s = makeCompany(qDay);
    // Owner 100,000; inv1 80,000, inv2 40,000 and inv3 5,000 are all on the board (top 10, no minimum share: AUM2-CHG-226).
    s = addInvestor(s, { investorId: 'inv1', archetype: 'dividend', shares: 80_000, trust: 60 });
    s = addInvestor(s, { investorId: 'inv2', archetype: 'conservative', shares: 40_000, trust: 60 });
    s = addInvestor(s, { investorId: 'inv3', archetype: 'brand', shares: 5_000, trust: 60 });
    s.company!.quarterStats = {
      ...emptyQuarterStats(quarterKeyOf(qDay - 1)),
      revenueThb: 1_000_000,
      profitThb: 250_000,
      dividendsPaidThb: 120_000,
      profitableMonths: 3,
    };
    s.company!.activeMissions = [
      {
        missionId: 'm1',
        investorId: 'inv1',
        investorName: 'นักลงทุน inv1',
        archetype: 'dividend',
        missionType: 'dividend_profit_3_months',
        titleTh: 'ทำกำไรครบ 3 เดือน',
        issuedDay: qDay - 90,
        dueDay: qDay,
      },
    ];

    const meeting = openBoardMeetingIfDue(s);
    expect(meeting).not.toBeNull();
    expect(meeting!.evaluatedMissions[0].passed).toBe(true);
    // inv1: +12 (owner pass) + 3 (quarter profit) = 75
    // inv2 (board): +3 (board pass) + 3 (quarter profit) = 66
    // inv3 (board): +3 (board pass) + 3 (quarter profit) = 66
    expect(s.company!.investors!.find((i) => i.investorId === 'inv1')!.trust).toBe(75);
    expect(s.company!.investors!.find((i) => i.investorId === 'inv2')!.trust).toBe(66);
    expect(s.company!.investors!.find((i) => i.investorId === 'inv3')!.trust).toBe(66);
    expect(meeting!.proposedMissions.length).toBe(3);
    expect(meeting!.proposedMissions[0].forcedByBoard).toBe(true);
    expect(checkSkipWeek(s)).toBe('board_meeting');

    // Refusing forced mission throws
    expect(() => resolveBoardMeeting(s, { acceptedMissionIds: [] })).toThrow();

    // Accepting only forced mission declines the 2nd (-5 to its owner)
    const owner2Id = meeting!.proposedMissions[1].investorId;
    const before2 = s.company!.investors!.find((i) => i.investorId === owner2Id)!.trust;
    const after = resolveBoardMeeting(s, { acceptedMissionIds: [meeting!.proposedMissions[0].missionId], acceptEvent: true }).state;
    expect(after.company!.pendingBoardMeeting).toBeNull();
    expect(after.company!.activeMissions).toHaveLength(1);
    expect(after.company!.investors!.find((i) => i.investorId === owner2Id)!.trust).toBe(before2 - 5);
  });

  it('applies labor claim investor trust penalties (-12 people, -8 brand, -4 others)', () => {
    let s = makeCompany(dayOfDate(0, 6, 10));
    s = addInvestor(s, { investorId: 'p', archetype: 'people', shares: 20_000, trust: 60 });
    s = addInvestor(s, { investorId: 'b', archetype: 'brand', shares: 20_000, trust: 60 });
    s = addInvestor(s, { investorId: 'g', archetype: 'growth', shares: 20_000, trust: 60 });
    s.company!.quarterStats = emptyQuarterStats(quarterKeyOf(s.day));
    s.company!.pendingLaborClaims = [
      { claimId: 'c1', staffId: 'hq_x', staffName: 'อดีต', department: 'hr', severanceThb: 20_000, fineThb: 10_000, triggerDay: s.day },
    ];
    processLaborClaims(s);
    expect(s.company!.investors!.find((i) => i.investorId === 'p')!.trust).toBe(48);
    expect(s.company!.investors!.find((i) => i.investorId === 'b')!.trust).toBe(52);
    expect(s.company!.investors!.find((i) => i.investorId === 'g')!.trust).toBe(56);
    expect(s.company!.quarterStats!.hadLaborClaim).toBe(true);
  });

  it('evaluates all 24 board mission types accurately', () => {
    let s = makeCompany(dayOfDate(0, 7, 1));
    s.company!.staff = [
      hq('p1', 'purchasing', 2, 85),
      hq('l1', 'logistics', 2, 85, 'bangkok'),
      hq('m1', 'marketing', 5, 85),
    ];
    s = rentWarehouse(s, 'bangkok').state;
    s = addTruck(s, 'bangkok', false).state;
    s.company!.unlockedMenus = ['m1', 'm2', 'm3'];
    s.company!.lastMonthRevenueThb = 1_500_000;
    s.company!.valuation.valueThb = 2_600_000;
    s.branch.marketing = { flyer: true, socialAds: false, menuPromotion: null, storeDiscountPct: null, membership: false, delivery: true, influencerDaysLeft: 7, activation: {}, nextActivation: 1, dues: [], spentTodayThb: 0 };
    s.branch.reputationScore = 380;
    for (const b of s.otherBranches!) {
      b.marketing = { ...s.branch.marketing };
      b.reputationScore = 380;
    }
    const northProvince = PROVINCES.find((p) => p.region === 'ภาคเหนือ')!.provinceId;
    s.otherBranches![0].provinceId = northProvince;
    s.otherBranches![0].businessTypeId = 'smoothie';
    s = rentWarehouse(s, 'north').state;
    s = addTruck(s, 'north', false).state;
    s.cashThb = 10_000_000;

    const stats = {
      ...emptyQuarterStats(quarterKeyOf(s.day)),
      revenueThb: 2_000_000,
      profitThb: 500_000,
      cogsThb: 500_000,
      wasteThb: 5_000,
      deliveryRevenueThb: 600_000,
      deliveryOrders: 500,
      dividendsPaidThb: 200_000,
      profitableMonths: 3,
      staffTrainedCount: 3,
      moraleSum: 800,
      moraleDays: 10,
    };
    const prev = { ...emptyQuarterStats(quarterKeyOf(s.day) - 1), revenueThb: 1_000_000, deliveryOrders: 200 };
    const baseline: NonNullable<BoardMission['baseline']> = {
      valuationThb: 1_500_000,
      branchCount: 3,
      regions: ['bangkok'],
      businessTypes: ['pork_skewer'],
      debtThb: 500_000,
      avgReputation: 250,
      unlockedMenuCount: 0,
      supplyStaffLevelSum: 2,
      monthRevenueThb: 1_000_000,
    };

    const allMissionTypes = INVESTOR_ARCHETYPES.flatMap((a) => a.missions.map((m) => ({ arch: a.id, type: m.type, title: m.titleTh })));
    expect(allMissionTypes).toHaveLength(24);
    for (const m of allMissionTypes) {
      const res = evaluateSingleMission(
        s,
        {
          missionId: `test_${m.type}`,
          investorId: 'inv1',
          investorName: 'Test',
          archetype: m.arch,
          missionType: m.type,
          titleTh: m.title,
          issuedDay: 1,
          dueDay: s.day,
          targetValue: 2,
          baseline,
        },
        stats,
        prev,
      );
      expect(res.passed, `Expected mission ${m.type} to pass`).toBe(true);
    }
  });

  it('applies salary_objection 30% cut at month end and handles policy_push & follow_on_offer events', () => {
    let s = makeCompany(dayOfDate(0, 7, 1));
    s = addInvestor(s, { investorId: 'i1', archetype: 'conservative', shares: 120_000, trust: 40 });
    s = setCeoSalary(s, 100_000).state;
    // Trigger salary_objection (forced since ownerShare < 0.5)
    s.company!.pendingBoardMeeting = {
      day: s.day,
      quarterKey: quarterKeyOf(s.day),
      avgTrustBefore: 40,
      quarterRevenueThb: 500_000,
      quarterProfitThb: -50_000,
      quarterDividendsThb: 0,
      evaluatedMissions: [],
      proposedMissions: [],
      event: { type: 'salary_objection', investorId: 'i1', investorName: 'นักลงทุน i1', archetype: 'conservative', forced: true },
    };
    let after = resolveBoardMeeting(s, { acceptedMissionIds: [], acceptEvent: false }).state;
    expect(after.company!.ceoSalaryCutUntilDay).toBe(s.day + 90);
    // Advance to July 31 and check 30% cut => 70,000 paid
    after.day = dayOfDate(0, 7, 31);
    const closed = finishDay(after).state;
    expect(closed.lastReport!.ceoSalaryThb).toBe(70_000);

    // policy_push accepted (+8 trust & applies dept policy)
    let s2 = makeCompany(dayOfDate(0, 7, 1));
    s2 = addInvestor(s2, { investorId: 'i1', archetype: 'people', shares: 50_000, trust: 60 });
    s2.company!.pendingBoardMeeting = {
      day: s2.day,
      quarterKey: quarterKeyOf(s2.day),
      avgTrustBefore: 60,
      quarterRevenueThb: 500_000,
      quarterProfitThb: 100_000,
      quarterDividendsThb: 0,
      evaluatedMissions: [],
      proposedMissions: [],
      event: {
        type: 'policy_push',
        investorId: 'i1',
        investorName: 'นักลงทุน i1',
        archetype: 'people',
        policyKey: 'hrAutoTrainStaff',
        policyValue: true,
        policyLabelTh: 'เปิดอบรมอัตโนมัติ',
      },
    };
    const afterPol = resolveBoardMeeting(s2, { acceptedMissionIds: [], acceptEvent: true }).state;
    expect(afterPol.company!.deptPolicies?.hrAutoTrainStaff).toBe(true);
    expect(afterPol.company!.investors![0].trust).toBe(68);

    // follow_on_offer accepted adds cash & shares
    let s3 = makeCompany(dayOfDate(0, 7, 1));
    s3 = addInvestor(s3, { investorId: 'i1', archetype: 'growth', shares: 50_000, trust: 85 });
    const cashBefore = s3.cashThb;
    s3.company!.pendingBoardMeeting = {
      day: s3.day,
      quarterKey: quarterKeyOf(s3.day),
      avgTrustBefore: 85,
      quarterRevenueThb: 500_000,
      quarterProfitThb: 100_000,
      quarterDividendsThb: 0,
      evaluatedMissions: [],
      proposedMissions: [],
      event: {
        type: 'follow_on_offer',
        investorId: 'i1',
        investorName: 'นักลงทุน i1',
        archetype: 'growth',
        sharePct: 10,
        shares: 16_667,
        offerPriceThb: 220_000,
      },
    };
    const afterFo = resolveBoardMeeting(s3, { acceptedMissionIds: [], acceptEvent: true }).state;
    expect(afterFo.cashThb).toBe(cashBefore + 220_000);
    expect(afterFo.company!.investors![0].shares).toBeGreaterThan(50_000);
  });
});

describe('15-day Takeover countdown, Buyback rescue & Game Over', () => {
  it('issues 15-day takeover notice when ownerShare < 0.5 and avgTrust < 30; buyback rescues, timeout causes takeover Game Over', () => {
    const qDay = dayOfDate(0, 7, 1);
    let s = makeCompany(qDay);
    // Owner 100,000 shares, investor 150,000 shares => owner holds 40% (< 50%)
    s = addInvestor(s, { investorId: 'i1', archetype: 'vc', shares: 150_000, trust: 20 });
    s.company!.pendingBoardMeeting = {
      day: qDay,
      quarterKey: quarterKeyOf(qDay),
      avgTrustBefore: 20,
      quarterRevenueThb: 100_000,
      quarterProfitThb: -10_000,
      quarterDividendsThb: 0,
      evaluatedMissions: [],
      proposedMissions: [],
      event: null,
    };

    const res = resolveBoardMeeting(s, { acceptedMissionIds: [] });
    expect(res.result.takeoverIssued).not.toBeNull();
    expect(res.state.company!.takeoverNotice!.deadlineDay).toBe(qDay + 15);
    expect(takeoverDaysLeft(res.state)).toBe(15);

    // Path A: Rescue by buying back shares to reach >= 50%
    const rescueState = structuredClone(res.state);
    rescueState.company!.ownerCashThb = 10_000_000;
    const rescued = buybackInvestor(rescueState, 'i1');
    expect(rescued.result.takeoverCancelled).toBe(true);
    expect(rescued.state.company!.takeoverNotice).toBeNull();

    // Path B: Deadline expires without regaining 50% => Game Over (reason: 'takeover')
    const failState = structuredClone(res.state);
    failState.day = qDay + 15;
    expect(checkTakeoverDeadline(failState)).toBe(true);
    expect(failState.gameOver).toEqual({ day: qDay + 15, overdueDays: 0, reason: 'takeover' });
    expect(failState.ledger.some((e) => e.type === 'game_over' && e.reason === 'takeover')).toBe(true);
  });
});

describe('weekSkip stops for Phase 4 investor events', () => {
  it('stops on the 15th of the month with reason investor_offer and on July 1 with board_meeting', () => {
    const prepReady = (day: number): GameState => {
      let s = makeCompany(day);
      s.gameSeed = 7;
      s.loanPrincipalThb = 0;
      s.company!.staff = [hq('a', 'accounting', 5), hq('p', 'purchasing', 5), hq('l', 'logistics', 5, 80, 'bangkok')];
      s = rentWarehouse(s, 'bangkok').state;
      s = addTruck(s, 'bangkok', false).state;
      s = setBranchPolicy(s, 'branch_1', {
        stockTargets: {
          'ing:pork_belly': 6,
          'ing:sticky_rice_plain': 8,
          'ing:marinade_basic': 2,
          'pkg:packaging_box_foam_t1': 3,
          'pkg:packaging_bag_thin_plastic_t1': 3,
        },
      }).state;
      s = copyBranchPolicy(s, 'branch_1', s.otherBranches!.map((b) => b.branchId)).state;
      for (const b of [s.branch, ...s.otherBranches!]) {
        b.ingredientLots = [
          { lotId: 'l1', optionId: 'pork_belly', quantity: 6_000, unit: 'g', unitCostThb: 0.1, storageClass: 'fresh', location: 'fridge', daysLeft: 10 },
          { lotId: 'l2', optionId: 'sticky_rice_plain', quantity: 8_000, unit: 'g', unitCostThb: 0.05, storageClass: 'dry', location: 'dry', daysLeft: null },
          { lotId: 'l3', optionId: 'marinade_basic', quantity: 2_000, unit: 'ml', unitCostThb: 0.05, storageClass: 'dry', location: 'dry', daysLeft: null },
        ];
        b.packagingLots = [
          { lotId: 'p1', resourceId: 'packaging_box_foam_t1', pieces: 300, unitCostThb: 1 },
          { lotId: 'p2', resourceId: 'packaging_bag_thin_plastic_t1', pieces: 300, unitCostThb: 0.5 },
        ];
      }
      return s;
    };

    // 1. Stops on June 15 for investor_offer
    const afterOffer = skipWeek(prepReady(dayOfDate(0, 6, 13)));
    expect(afterOffer.day).toBe(dayOfDate(0, 6, 15));
    expect(afterOffer.lastWeek!.stop?.reason).toBe('investor_offer');
    expect(afterOffer.company!.investorOffers?.day).toBe(dayOfDate(0, 6, 15));

    // 2. Stops on July 1 for board_meeting when external investor holds shares
    let sBoard = prepReady(dayOfDate(0, 6, 30));
    sBoard = addInvestor(sBoard, { investorId: 'inv_b', archetype: 'growth', shares: 25_000, trust: 60 });
    const afterBoard = skipWeek(sBoard);
    expect(afterBoard.day).toBe(dayOfDate(0, 7, 1));
    expect(afterBoard.lastWeek!.stop?.reason).toBe('board_meeting');
    expect(afterBoard.company!.pendingBoardMeeting).not.toBeNull();
  });
});
