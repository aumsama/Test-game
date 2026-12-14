// Holding company (AUM2-CHG-219): unlock, restructure, board vote, monthly fee and purchasing discount.
import { describe, expect, it } from 'vitest';
import { HOLDING_RULES } from '../../src/config';
import {
  HoldingError,
  applyHolding,
  foundCompany,
  holdingApplyBlocks,
  holdingBrandCount,
  holdingFeeQuoteThb,
  holdingMonthlyFeeThb,
  holdingPurchasingDiscountPct,
  holdingSubsidiaries,
  isBoardMeetingDay,
  nextBoardMeetingDay,
  stepHoldingDay,
} from '../../src/engine';
import { createBranch, createNewGameState, type GameState } from '../../src/state';

const BRAND = 'ครัวอีสานทดสอบ';
const AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};
const PORK = 'isan_larb_moo';
const PLAIN = 'isan_som_tam_thai';

/** A company with two isan branches of one brand selling one pork and one non-pork menu. */
function companyState(): GameState {
  const base = createNewGameState(41, {
    shopName: BRAND,
    businessTypeId: 'isan_food',
    marketArea: AREA,
    player: { name: 'ทดสอบ', gender: 'female', portraitId: 'Female-01-01' },
  } as Parameters<typeof createNewGameState>[1]);
  base.branch.brandKey = BRAND;
  const other = createBranch('branch_2', {
    provinceId: 'TH-10',
    businessTypeId: 'isan_food',
    shopName: `${BRAND} 2`,
    marketArea: { ...AREA, marketAreaId: 'TH-10/community/0002', marketCategoryId: 'community' },
  } as Parameters<typeof createBranch>[1]);
  other.brandKey = BRAND;
  // Company registration needs 5 branches: three more of another brand without menus.
  const extra = [3, 4, 5].map((i) => {
    const b = createBranch(`branch_${i}`, {
      provinceId: 'TH-10',
      businessTypeId: 'isan_food',
      shopName: `อื่น ${i}`,
      marketArea: { ...AREA, marketAreaId: `TH-10/commercial/000${i}` },
    } as Parameters<typeof createBranch>[1]);
    b.brandKey = 'อื่น';
    return b;
  });
  base.otherBranches = [other, ...extra];
  for (const b of [base.branch, other]) {
    for (const id of [PORK, PLAIN]) {
      b.recipes[id] = { selectedOptions: {} } as GameState['branch']['recipes'][string];
      b.setPrices[id] = 60;
    }
  }
  base.progress = {
    level: 25,
    exp: 0,
    points: 0,
    milestones: [],
    branchesRewarded: 5,
  } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const state = foundCompany(base, { name: 'บริษัททดสอบ', capitalThb: 10_000_000, seats: 20 }).state;
  state.cashThb = 10_000_000;
  state.brandReputations = { ...(state.brandReputations ?? {}), [BRAND.toLowerCase()]: 360 };
  state.company!.stockMarket = { status: 'listed', board: 'set' } as never;
  return state;
}

function cloneS(s: GameState): GameState {
  return structuredClone(s);
}

describe('holding company (AUM2-CHG-219)', () => {
  it('needs the SET main board and two brands, and the cash for the fee', () => {
    const s = companyState();
    expect(holdingBrandCount(s)).toBe(2);
    expect(holdingApplyBlocks(s)).toEqual([]);
    const mai = cloneS(s);
    mai.company!.stockMarket = { status: 'listed', board: 'mai' } as never;
    expect(holdingApplyBlocks(mai)).toContain('not_set');
    const poor = cloneS(s);
    poor.cashThb = 1_000;
    expect(holdingApplyBlocks(poor)).toContain('cash');
    expect(() => applyHolding(poor)).toThrow(HoldingError);
  });

  it('charges 2% of the company value but at least 5,000,000 THB', () => {
    const s = companyState();
    expect(holdingFeeQuoteThb(s)).toBe(HOLDING_RULES.restructure.minFeeThb);
    s.company!.valuation.valueThb = 1_000_000_000;
    expect(holdingFeeQuoteThb(s)).toBe(20_000_000);
  });

  it('pays the fee, restructures for 30 days, then the quarterly board makes it a holding', () => {
    const s = companyState();
    const before = s.cashThb;
    const { state: a } = applyHolding(s);
    expect(a.cashThb).toBe(before - HOLDING_RULES.restructure.minFeeThb);
    expect(a.company!.holding).toMatchObject({ status: 'restructuring', readyDay: s.day + 30 });
    expect(holdingApplyBlocks(a)).toContain('already');
    expect(holdingPurchasingDiscountPct(a)).toBe(0);

    // Not ready yet: nothing changes.
    expect(stepHoldingDay(a, false).summary).toBeNull();
    // Ready but not a board day: waits for the vote.
    const ready = cloneS(a);
    ready.day = a.company!.holding!.readyDay;
    while (isBoardMeetingDay(ready.day)) ready.day += 1;
    expect(stepHoldingDay(ready, false).summary?.event).toBe('ready');
    expect(ready.company!.holding!.status).toBe('awaiting_vote');
    // On the next board day the company has no board members, so the vote passes.
    ready.day = nextBoardMeetingDay(ready.day);
    const vote = stepHoldingDay(ready, false);
    expect(vote.summary?.event).toBe('established');
    expect(ready.company!.holding!.status).toBe('active');
    expect(holdingPurchasingDiscountPct(ready)).toBe(1);
  });

  it('gives the fee back when a condition is lost before the vote', () => {
    const s = companyState();
    const a = applyHolding(s).state;
    a.company!.holding!.status = 'awaiting_vote';
    a.company!.stockMarket = { status: 'listed', board: 'mai' } as never;
    a.day = nextBoardMeetingDay(a.day);
    const cash = a.cashThb;
    const r = stepHoldingDay(a, false);
    expect(r.summary).toMatchObject({ event: 'rejected', rejectedReason: 'conditions', refundThb: HOLDING_RULES.restructure.minFeeThb });
    expect(a.cashThb).toBe(cash + HOLDING_RULES.restructure.minFeeThb);
    expect(a.company!.holding!.status).toBe('rejected');
    expect(holdingApplyBlocks(a)).not.toContain('already');
  });

  it('charges the monthly fee at month end: 300,000 plus 50,000 per brand, unpaid part goes to bills', () => {
    const s = companyState();
    s.company!.holding = { status: 'active', appliedDay: 1, feeThb: 5_000_000, readyDay: 31, establishedDay: 31 };
    expect(holdingMonthlyFeeThb(s)).toBe(300_000 + 50_000 * 2);
    const cash = s.cashThb;
    const r = stepHoldingDay(s, true);
    expect(r.monthlyFeeThb).toBe(400_000);
    expect(s.cashThb).toBe(cash - 400_000);
    expect(stepHoldingDay(s, false).monthlyFeeThb).toBe(0);
    const poor = cloneS(s);
    poor.cashThb = 100_000;
    poor.unpaidExpensesThb = 0;
    stepHoldingDay(poor, true);
    expect(poor.cashThb).toBe(0);
    expect(poor.unpaidExpensesThb).toBe(300_000);
  });

  it('caps the purchasing discount at 5% and lists every brand as a subsidiary', () => {
    const s = companyState();
    s.company!.holding = { status: 'active', appliedDay: 1, feeThb: 5_000_000, readyDay: 31, establishedDay: 31 };
    s.company!.subBrands = Array.from({ length: 9 }, (_, i) => ({
      brandKey: `b${i}`,
      nameTh: `แบรนด์ ${i}`,
      businessTypeId: 'isan_food',
      origin: 'owned' as const,
      createdDay: 1,
    }));
    expect(holdingPurchasingDiscountPct(s)).toBe(5);
    const subs = holdingSubsidiaries(s);
    expect(subs.length).toBe(holdingBrandCount(s));
    expect(subs.find((x) => x.brandKey === BRAND.toLowerCase() || x.nameTh === BRAND)?.ownBranches).toBe(2);
  });
});
