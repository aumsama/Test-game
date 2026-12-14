// Thai franchise (AUM2-CHG-215): unlock rules, monthly new branches, entry fee, royalty, QC, cancel, daily closing.
import { describe, expect, it } from 'vitest';
import { FRANCHISE_DATA, FRANCHISE_ENTRY_FEE_THB, FRANCHISE_ROYALTY_PCT, QC_DATA } from '../../src/config';
import {
  FranchiseError,
  cancelFranchiseGroup,
  finishDay,
  foundCompany,
  franchiseBranchSalesThb,
  franchiseEligibility,
  franchiseGroupsOf,
  franchiseMonthlyDemand,
  franchiseNextMonthBranches,
  globalHqQuotaStatus,
  openFranchiseProgram,
  ownBranchAvgDailySalesThb,
  recordOwnBranchSalesDay,
  setFranchiseMonthlyCap,
  settleFranchiseDay,
} from '../../src/engine';
import { createBranch, createNewGameState, type FranchiseGroup, type GameState } from '../../src/state';

const BRAND = 'หมูปิ้งทดสอบ';
const AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

/** A company with `own` own branches of one brand, operations staff at `opsLevel` and the brand at `rep`. */
function companyState({ own = 10, opsLevel = 2, rep = 360 } = {}): GameState {
  const base = createNewGameState(31, {
    shopName: BRAND,
    businessTypeId: 'pork_skewer',
    marketArea: AREA,
    player: { name: 'ทดสอบ', gender: 'female', portraitId: 'Female-01-01' },
  } as Parameters<typeof createNewGameState>[1]);
  base.branch.brandKey = BRAND;
  base.otherBranches = [];
  for (let i = 2; i <= own; i++) {
    const b = createBranch(`branch_${i}`, {
      provinceId: 'TH-10',
      businessTypeId: 'pork_skewer',
      shopName: `${BRAND} ${i}`,
      marketArea: { ...AREA, marketAreaId: `TH-10/commercial/${String(i).padStart(4, '0')}` },
    } as Parameters<typeof createBranch>[1]);
    b.brandKey = BRAND;
    base.otherBranches.push(b);
  }
  base.progress = {
    level: 25,
    exp: 0,
    points: 0,
    milestones: [],
    branchesRewarded: own,
  } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const state = foundCompany(base, { name: 'บริษัททดสอบ', capitalThb: 10_000_000, seats: 20 }).state;
  state.cashThb = 100_000_000;
  state.brandReputations = { ...(state.brandReputations ?? {}), [BRAND]: rep };
  state.company!.staff = [
    {
      staffId: 'ops1',
      name: 'ก',
      gender: 'male',
      portraitId: 'm01',
      department: 'operations',
      level: opsLevel,
      morale: 80,
      hiredDay: 1,
    },
    {
      staffId: 'acc1',
      name: 'ข',
      gender: 'female',
      portraitId: 'f01',
      department: 'accounting',
      level: 3,
      morale: 80,
      hiredDay: 1,
    },
  ] as unknown as NonNullable<GameState['company']>['staff'];
  return state;
}

function withGroup(state: GameState, over: Partial<FranchiseGroup> = {}): GameState {
  state.company!.franchise = {
    programs: [{ brandKey: BRAND, openedDay: 1, monthlyCap: 5 }],
    groups: [
      {
        groupId: 'fr_1',
        brandKey: BRAND,
        businessTypeId: 'pork_skewer',
        provinceId: 'TH-10',
        branchCount: 4,
        firstOpenedDay: 1,
        qcScore: 90,
        ...over,
      },
    ],
  };
  return state;
}

describe('franchise unlock rules', () => {
  it('needs 3.5 stars, 10 own branches and operations level 2', () => {
    expect(franchiseEligibility(companyState(), BRAND).ok).toBe(true);
    const lowStars = franchiseEligibility(companyState({ rep: 340 }), BRAND);
    expect(lowStars.meetsStars).toBe(false);
    expect(lowStars.ok).toBe(false);
    expect(franchiseEligibility(companyState({ own: 9 }), BRAND).meetsBranches).toBe(false);
    expect(franchiseEligibility(companyState({ opsLevel: 1 }), BRAND).meetsOperations).toBe(false);
  });

  it('refuses to open the program while a rule is missing, and opens with a cap of 5', () => {
    expect(() => openFranchiseProgram(companyState({ rep: 300 }), BRAND)).toThrow(FranchiseError);
    const { state, result } = openFranchiseProgram(companyState(), BRAND);
    expect(result.monthlyCap).toBe(5);
    expect(() => openFranchiseProgram(state, BRAND)).toThrow(FranchiseError);
    expect(setFranchiseMonthlyCap(state, BRAND, 9).result.monthlyCap).toBe(5);
    expect(setFranchiseMonthlyCap(state, BRAND, -1).result.monthlyCap).toBe(0);
  });
});

describe('monthly new franchise branches', () => {
  it('grows from 1 to 5 a month with brand stars and QC, capped by the player', () => {
    const low = withGroup(companyState({ rep: 350 }), { qcScore: 70 });
    expect(franchiseMonthlyDemand(low, BRAND)).toBe(1);
    const high = withGroup(companyState({ rep: 500 }), { qcScore: 100 });
    high.ownQcDays = undefined;
    expect(franchiseMonthlyDemand(high, BRAND)).toBeGreaterThanOrEqual(4);
    high.company!.franchise!.programs[0].monthlyCap = 2;
    expect(franchiseNextMonthBranches(high, BRAND)).toBe(2);
    high.company!.franchise!.programs[0].monthlyCap = 0;
    expect(franchiseNextMonthBranches(high, BRAND)).toBe(0);
  });

  it('opens new branches only at month end, pays 150,000 baht each and starts them at QC 90', () => {
    const state = openFranchiseProgram(companyState({ rep: 500 }), BRAND).state;
    const expected = franchiseNextMonthBranches(state, BRAND);
    expect(expected).toBeGreaterThan(0);
    const cash = state.cashThb;
    expect(settleFranchiseDay(state, false)).toBeNull();
    const day = settleFranchiseDay(state, true)!;
    expect(day.newBranches).toBe(expected);
    expect(day.entryFeesThb).toBe(expected * FRANCHISE_ENTRY_FEE_THB);
    expect(state.cashThb).toBe(cash + day.entryFeesThb);
    const groups = franchiseGroupsOf(state, BRAND);
    expect(groups.reduce((s, g) => s + g.branchCount, 0)).toBe(expected);
    for (const g of groups) expect(g.qcScore).toBe(QC_DATA.startScore.thaiFranchise);
  });

  it('stops new branches while the brand falls below a rule, but existing branches still pay', () => {
    const state = withGroup(companyState({ rep: 340 }));
    const day = settleFranchiseDay(state, true)!;
    expect(day.newBranches).toBe(0);
    expect(day.royaltyThb).toBeGreaterThan(0);
  });
});

describe('franchise money and QC', () => {
  it('pays a 5% royalty of franchise sales every day into company cash', () => {
    const state = withGroup(companyState({ rep: 400 }));
    const g = state.company!.franchise!.groups[0];
    // No own sales recorded yet: the 5,000 baht fallback stands in (stars are not multiplied).
    expect(franchiseBranchSalesThb(state, g, false)).toBeCloseTo(
      FRANCHISE_DATA.sales.fallbackDailySalesPerBranchThb * 0.9,
      5,
    );
    // Own branches sold 60,000 over 2 openings and 40,000 over 2 openings: 25,000 per branch-day, franchise 70%.
    state.ownSalesDays = {
      [BRAND]: [
        [60_000, 2],
        [40_000, 2],
      ],
    };
    expect(ownBranchAvgDailySalesThb(state, BRAND)).toBe(25_000);
    expect(franchiseBranchSalesThb(state, g, false)).toBeCloseTo(25_000 * 0.7 * 0.9, 5);
    const cash = state.cashThb;
    const day = settleFranchiseDay(state, false)!;
    expect(day.totalBranches).toBe(4);
    expect(day.royaltyThb).toBe(Math.round((day.salesThb * FRANCHISE_ROYALTY_PCT) / 100));
    expect(state.cashThb).toBe(cash + day.royaltyThb);
  });

  it('counts franchise branches as one head office unit per 5', () => {
    const state = withGroup(companyState(), { branchCount: 11 });
    const q = globalHqQuotaStatus(state);
    expect(q.franchiseBranches).toBe(11);
    expect(q.franchiseQuota).toBe(3);
    expect(q.requiredQuota).toBe(q.ownedBranches + 3);
  });

  it('lowers franchise QC when head office cannot cover all branches', () => {
    const state = withGroup(companyState(), { branchCount: 200 });
    settleFranchiseDay(state, false);
    expect(state.company!.franchise!.groups[0].qcScore!).toBeLessThan(90);
  });

  it('cancels one province group with no payment', () => {
    const state = withGroup(companyState());
    const cash = state.cashThb;
    const res = cancelFranchiseGroup(state, 'fr_1');
    expect(res.result.branches).toBe(4);
    expect(franchiseGroupsOf(res.state, BRAND)).toHaveLength(0);
    expect(res.state.cashThb).toBe(cash);
    expect(() => cancelFranchiseGroup(res.state, 'fr_1')).toThrow(FranchiseError);
  });
});

describe('own branch sales for franchise', () => {
  it('keeps at most 14 open days per brand and skips branches that did not open', () => {
    const state = companyState();
    const id = state.branch.branchId;
    const other = state.otherBranches![0].branchId;
    for (let d = 0; d < 20; d++) {
      recordOwnBranchSalesDay(state, [
        { branchId: id, opened: true, revenueThb: 30_000 },
        { branchId: other, opened: d % 2 === 0, revenueThb: 10_000 },
      ]);
    }
    const days = state.ownSalesDays![BRAND];
    expect(days).toHaveLength(FRANCHISE_DATA.sales.lookbackDays);
    expect(days.at(-1)).toEqual([30_000, 1]);
    expect(days.at(-2)).toEqual([40_000, 2]);
    expect(ownBranchAvgDailySalesThb(state, BRAND)).toBeCloseTo((7 * 30_000 + 7 * 40_000) / 21, 5);
  });
});

describe('daily closing with franchise', () => {
  it('adds the royalty to the day report and company cash, and keeps it out of the closing ledger row', () => {
    const state = withGroup(companyState({ rep: 400 }));
    const after = finishDay(state).state;
    const fr = after.lastReport?.franchise;
    expect(fr?.totalBranches).toBe(4);
    expect(fr!.royaltyThb).toBeGreaterThan(0);
    const closing = after.ledger.filter((e) => e.type === 'daily_closing').at(-1) as Record<string, unknown>;
    expect(closing.franchise).toBeUndefined();
    expect(after.ledger.some((e) => e.type === 'franchise_income')).toBe(true);
  });
});
