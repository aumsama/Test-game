// AUM2-CHG-098: debt restructuring, the bank's forced sale and Game Over (numbers approved by Aum 2026-11-30).
import { describe, expect, it } from 'vitest';
import { getIngredientOption, PACKAGING_OPTIONS, PORK_PRODUCTS } from '../../src/config';
import {
  buyAndInstallEquipment,
  canRestructure,
  careerEvents,
  careerTotals,
  checkRestructure,
  checkTakeCredit,
  cheapestMenuCostThb,
  creditAvailableThb,
  creditBanDaysLeft,
  creditScoreOf,
  finishDay,
  isGameOver,
  isSeizureDay,
  nextSeizureInDays,
  restructureDaysLeft,
  restructureDebt,
  restructurePlan,
  restructureWaitDaysLeft,
  takeCredit,
  totalDebtThb,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function shop(cash = 100_000, neg = 0): GameState {
  const s = { ...createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { NEG: neg } }), creditScore: 70 };
  return { ...s, cashThb: cash, dayStartCashThb: cash };
}

/** A shop overdue for `days` closings with past-due interest, principal and late fees. */
function overdue(days: number, neg = 0): GameState {
  const s = shop(0, neg);
  return {
    ...s,
    loan: { ...s.loan!, overdueDays: days, pastDueInterestThb: 50_000, pastDuePrincipalThb: 30_000, lateFeeDueThb: 2_000 },
  };
}

describe('debt restructuring', () => {
  it('is offered only while the debt is a serious default (days 21–30)', () => {
    expect(canRestructure(overdue(20))).toBe(false);
    expect(canRestructure(overdue(21))).toBe(true);
    expect(canRestructure(overdue(30))).toBe(true);
    expect(canRestructure(overdue(31))).toBe(false);
    expect(checkRestructure(overdue(31))).toBe('not_offered');
    expect(restructureDaysLeft(overdue(25))).toBe(6);
    expect(restructureDaysLeft(overdue(30))).toBe(1);
  });

  it('moves every past-due amount into the guarantee debt and waives 50% + 5% per NEG of late fees', () => {
    const s = overdue(25, 2);
    const plan = restructurePlan(s);
    expect(plan.pastDueThb).toBe(82_000);
    expect(plan.waiverPct).toBe(60);
    expect(plan.lateFeeWaivedThb).toBe(1_200);
    expect(plan.movedThb).toBe(80_800);
    // Past-due principal is already part of the principal: + interest 50,000 + fees left 800.
    expect(plan.principalAfterThb).toBe(5_000_000 + 50_800);
    expect(plan.dailyPrincipalNowThb).toBe(1_370);
    const daysLeft = Math.ceil((5_000_000 - 30_000) / 1_370);
    expect(plan.dailyPrincipalAfterThb).toBe(Math.round(5_050_800 / (daysLeft + 5 * 365)));

    const { state: after } = restructureDebt(s);
    expect(after.loanPrincipalThb).toBe(5_050_800);
    expect(after.loan).toMatchObject({ pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: 0, overdueDays: 0, lastRestructureDay: 1 });
    expect(after.loan!.dailyPrincipalThb).toBe(plan.dailyPrincipalAfterThb);
    expect(creditScoreOf(after)).toBe(60);
    expect(totalDebtThb(after)).toBe(totalDebtThb(s) - 1_200);
    expect(after.ledger.at(-1)?.type).toBe('debt_restructure');
  });

  it('a save without NEG waives 50%; the waiver never goes above 100%', () => {
    const old = overdue(25);
    delete old.traits.NEG;
    expect(restructurePlan(old).waiverPct).toBe(50);
    expect(restructurePlan(overdue(25, 20)).waiverPct).toBe(100);
  });

  it('moves missed bank credit payments too', () => {
    let s = shop(1_000_000);
    s = takeCredit(s, 100_000).state;
    s = { ...s, cashThb: 0, loan: { ...s.loan!, overdueDays: 22 } };
    s.bankCredits = s.bankCredits!.map((c) => ({ ...c, pastDueThb: 5_000 }));
    const before = s.bankCredits![0].balanceThb;
    const { state: after } = restructureDebt(s);
    expect(after.bankCredits![0]).toMatchObject({ pastDueThb: 0, balanceThb: before - 5_000 });
    expect(after.loanPrincipalThb).toBe(s.loanPrincipalThb + 5_000);
  });

  it('the moved bank credit is not repaid, so its points are dropped, not returned (CHG-118)', () => {
    let s = takeCredit(shop(1_000_000), 100_000).state;
    s = { ...s, cashThb: 0, creditScore: 60, loan: { ...s.loan!, overdueDays: 22 } };
    s.bankCredits = s.bankCredits!.map((c) => ({ ...c, pastDueThb: 15_000 }));
    const { state: after } = restructureDebt(s);
    expect(after.bankCredits![0]).toMatchObject({ principalLeftThb: 85_000, creditPointsHeld: 9 });
    expect(creditScoreOf(after)).toBe(50);
  });

  it('blocks new bank credit for 60 days and the next restructuring for 60 days', () => {
    const { state: after } = restructureDebt(overdue(25));
    expect(creditBanDaysLeft(after)).toBe(60);
    expect(creditAvailableThb({ ...after, cashThb: 0 })).toBe(0);
    expect(checkTakeCredit(after, 10_000)).toBe('restructure_ban');
    const later = { ...after, day: 61 };
    expect(creditBanDaysLeft(later)).toBe(0);
    const again = { ...after, day: 30, loan: { ...after.loan!, overdueDays: 25 } };
    expect(restructureWaitDaysLeft(again)).toBe(31);
    expect(checkRestructure(again)).toBe('waiting');
    expect(canRestructure({ ...again, day: 61 })).toBe(true);
  });

  it('the closing uses the restructured daily principal', () => {
    const { state: after } = restructureDebt(overdue(25));
    const r = finishDay({ ...after, cashThb: 1_000_000 }).result;
    expect(r.principalPaidThb).toBe(after.loan!.dailyPrincipalThb);
  });
});

describe('forced sale at bad debt', () => {
  it('seizes on overdue day 31 and every 7 days after', () => {
    expect([30, 31, 32, 37, 38, 45].map(isSeizureDay)).toEqual([false, true, false, false, true, true]);
    expect(nextSeizureInDays(31)).toBe(7);
    expect(nextSeizureInDays(36)).toBe(2);
  });

  it('sells the most valuable equipment for 70% and pays what is past due first', () => {
    let s = shop(1_000_000);
    s = buyAndInstallEquipment(s, 'grill_iron').state;
    s = buyAndInstallEquipment(s, 'fridge_minibar').state;
    const owned = s.branch.installedEquipment;
    const top = owned.reduce((a, b) => (b.bookValueThb > a.bookValueThb ? b : a));
    s = { ...s, cashThb: 0, loan: { ...s.loan!, overdueDays: 30, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } };
    const { state: after, result: r } = finishDay(s);
    expect(after.loan!.overdueDays).toBe(31);
    expect(r.seizedEquipmentId).toBe(top.equipmentId);
    const bookAtClosing = after.ledger.find((e) => e.type === 'equipment_seized')!.assetOutThb as number;
    expect(r.seizedThb).toBe(Math.round(bookAtClosing * 0.7));
    expect(after.branch.installedEquipment.some((e) => e.instanceId === top.instanceId)).toBe(false);
    expect(r.nextSeizureInDays).toBe(7);
    expect(r.cashEndThb).toBe(after.cashThb);
    expect(r.cashEndThb + r.debtPaidThb).toBe(r.cashBeforeDebtThb + r.seizedThb!);
  });

  it('no seizure the next day', () => {
    const s = { ...shop(0), loan: { ...shop(0).loan!, overdueDays: 31, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } };
    const r = finishDay(buyAndInstallEquipment({ ...s, cashThb: 100_000 }, 'grill_iron').state).result;
    expect(r.seizedEquipmentId).toBeUndefined();
  });
});

describe('Game Over', () => {
  it('cheapest menu cost: whole purchase units for 10 sets plus a pack of each packaging', () => {
    const pack = (cat: string) => Math.min(...Object.values(PACKAGING_OPTIONS).filter((p) => p.category === cat).map((p) => p.packPriceThb));
    const costs = Object.values(PORK_PRODUCTS).map((p) =>
      p.recipeSlots.reduce((s, slot) => s + Math.ceil((slot.quantity * 10) / 1000) * Math.min(...slot.allowedOptions.map((o) => getIngredientOption(o).basePriceThb)), 0) +
      (p.requiresBox ? pack('box') : 0) + (p.requiresBag ? pack('bag') : 0) + (p.requiresCup ? pack('cup') : 0),
    );
    expect(cheapestMenuCostThb()).toBe(Math.min(...costs));
    expect(cheapestMenuCostThb()).toBeGreaterThan(0);
  });

  it('ends the career at bad debt with no equipment, no stock and cash short of 10 sets', () => {
    const s = { ...shop(0), loan: { ...shop(0).loan!, overdueDays: 33, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } };
    const { state } = finishDay(s);
    expect(state.gameOver).toEqual({ day: 1, overdueDays: 34 });
    expect(careerEvents(state).at(-1)).toEqual({ day: 1, kind: 'game_over' });
  });

  it('does not end while equipment is left, cash is enough, or the debt is not bad yet', () => {
    const bad = (cash: number) => ({ ...shop(cash), loan: { ...shop(cash).loan!, overdueDays: 33, pastDueInterestThb: 100_000, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } });
    expect(finishDay(buyAndInstallEquipment({ ...bad(0), cashThb: 50_000 }, 'grill_iron').state).state.gameOver).toBeFalsy();
    expect(finishDay({ ...shop(0), loan: { ...shop(0).loan!, overdueDays: 20, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } }).state.gameOver).toBeFalsy();
  });

  it('career events and totals come from the ledger', () => {
    let s = shop(0);
    s = finishDay(s).state;
    const ev = careerEvents(s);
    expect(ev.map((e) => e.kind)).toContain('fell_behind');
    expect(careerTotals(s)).toEqual({ salesThb: 0, netProfitThb: s.lastReport!.netProfitThb });
  });
});

describe('career events order', () => {
  it('a seizure on the day the debt turns bad reads after "กลายเป็นหนี้เสีย"', () => {
    let s = buyAndInstallEquipment(shop(1_000_000), 'grill_iron').state;
    s = { ...s, cashThb: 0, loan: { ...s.loan!, overdueDays: 30, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } };
    const kinds = careerEvents(finishDay(s).state).map((e) => e.kind);
    expect(kinds.indexOf('bad_debt')).toBeLessThan(kinds.indexOf('seized'));
  });
});

describe('Game Over looks at every branch (bugfix A7)', () => {
  /** Bad debt, no equipment, no stock: a pork skewer branch 1 and an empty coffee branch 2. */
  function twoShops(cash: number, coffeeFocus: boolean): GameState {
    const s = { ...shop(cash), loan: { ...shop(cash).loan!, overdueDays: 33, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } };
    const coffee = { ...structuredClone(s.branch), branchId: 'branch_2', businessTypeId: 'coffee', recipes: {} };
    const two: GameState = { ...s, otherBranches: [coffee] };
    return coffeeFocus ? { ...two, branch: coffee, otherBranches: [s.branch] } : two;
  }

  // AUM2-CHG-192: pork_skewer_set now auto-links all pork_meat cut options including pork_shoulder (135 vs 150 THB/kg → 275 THB for 10 sets).
  it('275 baht (the pork skewer 10 sets) keeps both views alive; 274 baht ends the career in both', () => {
    expect(cheapestMenuCostThb(10, 'pork_skewer')).toBe(275);
    expect(cheapestMenuCostThb(10, 'coffee')).toBe(532);
    for (const focus of [false, true]) {
      expect(isGameOver(twoShops(275, focus), false)).toBe(false);
      expect(isGameOver(twoShops(274, focus), false)).toBe(true);
    }
  });

  it('a single shop still uses its own business type', () => {
    const one = (cash: number) => ({ ...shop(cash), loan: { ...shop(cash).loan!, overdueDays: 33, pastDueInterestThb: 100, pastDuePrincipalThb: 0, lateFeeDueThb: 0 } });
    expect(isGameOver(one(275), false)).toBe(false);
    expect(isGameOver(one(274), false)).toBe(true);
    const coffeeOnly = (cash: number) => ({ ...one(cash), branch: { ...one(cash).branch, businessTypeId: 'coffee' } });
    expect(isGameOver(coffeeOnly(532), false)).toBe(false);
    expect(isGameOver(coffeeOnly(531), false)).toBe(true);
  });

  it('equipment at another branch or one makeable set keeps the career going', () => {
    const s = twoShops(0, true);
    const grill = buyAndInstallEquipment({ ...s, branch: s.otherBranches![0], otherBranches: [s.branch], cashThb: 50_000 }, 'grill_iron').state;
    expect(isGameOver({ ...grill, cashThb: 0 }, false)).toBe(false);
    expect(isGameOver(twoShops(0, true), true)).toBe(false);
    expect(isGameOver(twoShops(0, true), false)).toBe(true);
  });
});
