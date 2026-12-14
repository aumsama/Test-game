// AUM2-CHG-095: credit score, bank credit, emergency money and selling equipment.
import { describe, expect, it } from 'vitest';
import {
  bankBalanceThb,
  buyAndInstallAtPoint,
  checkSellEquipment,
  checkTakeCredit,
  checkTakeEmergency,
  creditAvailableThb,
  creditRatePct,
  creditScoreOf,
  creditWaitDaysLeft,
  dailyPaymentThb,
  emergencyInUse,
  finishDay,
  sellEquipment,
  takeCredit,
  takeEmergency,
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

/** A shop whose owner has built up 70 credit points (a new game starts at 30, AUM2-CHG-122). */
function shop(cash = 100_000): GameState {
  const s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  return { ...s, cashThb: cash, dayStartCashThb: cash, creditScore: 70 };
}

function overdue(days: number, cash = 100_000): GameState {
  const s = shop(cash);
  return { ...s, loan: { ...s.loan!, overdueDays: days } };
}

describe('credit score', () => {
  it('a new game starts at 30 points, so the first loan is at most 300,000 (AUM2-CHG-122)', () => {
    const s = { ...createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 }), cashThb: 100_000 };
    expect(creditScoreOf(s)).toBe(30);
    expect(creditAvailableThb(s)).toBe(300_000);
    expect(checkTakeCredit(s, 310_000)).toBe('over_limit');
    expect(checkTakeCredit(s, 300_000)).toBeNull();
  });

  it('gains 1 after 5 straight paid closings (CHG-098)', () => {
    let s = shop(1_000_000);
    expect(creditScoreOf(s)).toBe(70);
    for (let i = 0; i < 4; i++) s = finishDay(s).state;
    expect(creditScoreOf(s)).toBe(70);
    s = finishDay(s).state;
    expect(creditScoreOf(s)).toBe(71);
    expect(s.lastReport?.creditScore).toBe(71);
  });

  it('loses 1 a day while overdue up to day 20, then 2 a day (CHG-098)', () => {
    let s = shop(0);
    s = finishDay(s).state;
    expect(s.loan?.overdueDays).toBe(1);
    expect(creditScoreOf(s)).toBe(69);
    s = { ...s, cashThb: 0, loan: { ...s.loan!, overdueDays: 20 } };
    s = finishDay(s).state;
    expect(s.loan?.overdueDays).toBe(21);
    expect(creditScoreOf(s)).toBe(67);
  });

  it('a save without a score reads as the starting 30', () => {
    const s = shop();
    delete s.creditScore;
    expect(creditScoreOf(s)).toBe(30);
  });
});

describe('bank credit (สินเชื่อ)', () => {
  it('limit is score × 10,000 by debt status; rate 15% + 0.1% per point below 100', () => {
    expect(creditAvailableThb(shop())).toBe(700_000);
    expect(creditRatePct(70)).toBe(18);
    expect(creditRatePct(100)).toBe(15);
    expect(creditAvailableThb(overdue(5))).toBe(700_000);
    expect(creditAvailableThb(overdue(8))).toBe(350_000);
    expect(creditAvailableThb(overdue(20))).toBe(350_000);
    expect(creditAvailableThb(overdue(21))).toBe(170_000);
    expect(creditAvailableThb(overdue(31))).toBe(0);
    expect(checkTakeCredit(overdue(31), 10_000)).toBe('bad_debt');
  });

  it('adds cash, spends credit points, and is repaid daily at closing over 1 year (CHG-118)', () => {
    let s = shop();
    expect(checkTakeCredit(s, 5_000)).toBe('invalid_amount');
    expect(checkTakeCredit(s, 710_000)).toBe('over_limit');
    s = takeCredit(s, 300_000).state;
    expect(s.cashThb).toBe(400_000);
    expect(creditScoreOf(s)).toBe(40);
    expect(s.bankCredits?.[0]).toMatchObject({ annualRatePct: 18, principalLeftThb: 300_000, creditPointsHeld: 30 });
    const daily = dailyPaymentThb(300_000, 18, 365);
    expect(daily).toBe(899);
    const debtBefore = totalDebtThb(s);
    s = finishDay(s).state;
    const r = s.lastReport!;
    expect(r.borrowedThb).toBe(300_000);
    expect(r.creditPaidThb).toBe(daily);
    expect(bankBalanceThb(s, 'credit')).toBe(300_000 + 148 - daily);
    expect(r.cashOutThb).toBe(r.startCashThb + r.revenueThb + 300_000 - r.cashBeforeDebtThb);
    expect(totalDebtThb(s)).toBeLessThan(debtBefore);
  });

  it('a missed payment becomes past due and counts toward overdue days', () => {
    let s = takeCredit(shop(0), 100_000).state;
    s = { ...s, cashThb: 0 };
    s = finishDay(s).state;
    expect(s.bankCredits?.[0].pastDueThb).toBeGreaterThan(0);
    expect(s.loan?.overdueDays).toBe(1);
  });
});

describe('bank credit spends credit points (CHG-118)', () => {
  it('borrowing the whole limit leaves 0 points', () => {
    const s = takeCredit(shop(), 700_000).state;
    expect(creditScoreOf(s)).toBe(0);
    expect(creditAvailableThb({ ...s, day: s.day + 30 })).toBe(0);
  });

  it('the next loan waits 30 days and is priced at the points left before it', () => {
    let s = takeCredit(shop(), 300_000).state;
    expect(creditWaitDaysLeft(s)).toBe(30);
    expect(creditAvailableThb(s)).toBe(0);
    expect(checkTakeCredit(s, 10_000)).toBe('wait');
    s = { ...s, day: s.day + 29 };
    expect(checkTakeCredit(s, 10_000)).toBe('wait');
    s = { ...s, day: s.day + 1 };
    expect(creditWaitDaysLeft(s)).toBe(0);
    expect(creditAvailableThb(s)).toBe(400_000);
    s = takeCredit(s, 100_000).state;
    expect(creditScoreOf(s)).toBe(30);
    expect(s.bankCredits?.map((c) => c.annualRatePct)).toEqual([18, 21]);
  });

  it('every 10,000 of principal repaid returns 1 point', () => {
    let s = takeCredit({ ...shop(1_000_000), creditScore: 20 }, 20_000).state;
    expect(creditScoreOf(s)).toBe(18);
    // Repay on schedule: the first 10,000 of principal is repaid well inside the 1-year term.
    // The 5-day on-time bonus also adds points, so compare the score with and without the returned point.
    let days = 0;
    const held = (g: GameState) => g.bankCredits![0].creditPointsHeld;
    while (held(s) === 2 && days < 365) {
      const before = creditScoreOf(s);
      const next = finishDay(s);
      s = next.state;
      days += 1;
      if (held(s) === 1) {
        const bonus = (s.creditPaidStreakDays ?? 0) === 0 ? 1 : 0;
        expect(creditScoreOf(s)).toBe(before + 1 + bonus);
      }
    }
    expect(s.bankCredits?.[0].creditPointsHeld).toBe(1);
    expect(s.bankCredits?.[0].principalLeftThb).toBeLessThanOrEqual(10_000);
    expect(s.bankCredits?.[0].principalLeftThb).toBeGreaterThan(9_000);
  });

  it('paying a loan off returns all its points, capped at 100', () => {
    let s = takeCredit({ ...shop(1_000_000), creditScore: 100 }, 50_000).state;
    expect(creditScoreOf(s)).toBe(95);
    s = { ...s, day: s.day + 1, bankCredits: s.bankCredits!.map((c) => ({ ...c, startDay: s.day - 364 })) };
    s = finishDay(s).state;
    expect(bankBalanceThb(s, 'credit')).toBe(0);
    expect(creditScoreOf(s)).toBe(100);
  });

  it('a credit from an older save holds no points and returns none', () => {
    let s = takeCredit(shop(1_000_000), 50_000).state;
    s = { ...s, creditScore: 70, bankCredits: s.bankCredits!.map(({ principalLeftThb: _p, creditPointsHeld: _c, ...c }) => c) };
    s = finishDay(s).state;
    expect(creditScoreOf(s)).toBe(70);
  });
});

describe('emergency money (เงินฉุกเฉิน)', () => {
  it('10,000 / 30,000 / 50,000, one at a time, none at bad debt', () => {
    let s = shop();
    expect(checkTakeEmergency(s, 20_000)).toBe('invalid_amount');
    expect(checkTakeEmergency(overdue(31), 30_000)).toBe('bad_debt');
    s = takeEmergency(s, 30_000).state;
    expect(s.cashThb).toBe(130_000);
    expect(emergencyInUse(s)?.termDays).toBe(60);
    expect(checkTakeEmergency(s, 10_000)).toBe('in_use');
  });

  it('is fully repaid by the closing of day 60, then can be taken again', () => {
    let s = takeEmergency(shop(1_000_000), 10_000).state;
    for (let i = 0; i < 59; i++) s = finishDay(s).state;
    expect(emergencyInUse(s)).not.toBeNull();
    s = finishDay(s).state;
    expect(emergencyInUse(s)).toBeNull();
    expect(checkTakeEmergency(s, 50_000)).toBeNull();
  });
});

describe('selling equipment', () => {
  it('pays the current Book Value, at most 85% of the price new (AUM2-CHG-223), and removes the item', () => {
    let s = buyAndInstallAtPoint(shop(), 'grill_iron', 'counter_1').state;
    const eq = s.branch.installedEquipment[0];
    const cash = s.cashThb;
    s = sellEquipment(s, eq.instanceId).state;
    expect(s.cashThb).toBe(cash + Math.min(eq.bookValueThb, Math.floor(eq.originalPurchasePriceThb * 0.85)));
    expect(s.branch.installedEquipment).toHaveLength(0);
    expect(checkSellEquipment(s, eq.instanceId)).toBe('not_found');
    s = finishDay(s).state;
    expect(s.lastReport?.equipmentSoldThb).toBe(Math.min(eq.bookValueThb, Math.floor(eq.originalPurchasePriceThb * 0.85)));
  });
});
