// AUM2-CHG-222: stock dividend, retained earnings become registered capital as new shares for every shareholder.
import { describe, expect, it } from 'vitest';
import {
  checkMaiEligibility,
  checkStockDividend,
  companyNetAssetsThb,
  foundCompany,
  payStockDividend,
  previewStockDividend,
  stockDividendMaxThb,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState } from '../../src/state';

/** A founded company with 1,000,000 capital (100,000 shares at par 10) and 5,000,000 retained earnings. */
function company(): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day: dayOfDate(0, 3, 10), cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  const founded = foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
  founded.company!.retainedEarningsThb = 5_000_000;
  return founded;
}

describe('stock dividend (AUM2-CHG-222)', () => {
  it('turns retained earnings into capital with no cash out except the registration fee', () => {
    const s = company();
    const { state, result } = payStockDividend(s, 2_000_000);
    expect(result).toMatchObject({ feeThb: 10_000, newShares: 200_000, playerShares: 200_000, capitalAfterThb: 3_000_000 });
    expect(state.company!.capitalThb).toBe(3_000_000);
    expect(state.company!.retainedEarningsThb).toBe(3_000_000);
    expect(state.cashThb).toBe(s.cashThb - 10_000);
    // The player's new shares at par pay 10% withholding tax from the owner's own cash (AUM2-CHG-225).
    expect(result.playerTaxThb).toBe(200_000);
    expect(state.company!.ownerCashThb).toBe(s.company!.ownerCashThb - 200_000);
    expect(state.company!.shareholders).toEqual([{ holderId: 'player', shares: 300_000 }]);
    // Net assets change only by the fee: equity moves from retained earnings to capital.
    expect(companyNetAssetsThb(state)).toBe(companyNetAssetsThb(s) - 10_000);
    expect(state.ledger.at(-1)).toMatchObject({ type: 'stock_dividend', amountThb: 2_000_000, shares: 200_000 });
  });

  it('every shareholder gets new shares by their share; rounding leftovers go to the player', () => {
    const s = company();
    const co = s.company!;
    co.shareholders = [
      { holderId: 'player', shares: 70_001 },
      { holderId: 'inv_1', shares: 29_999 },
    ];
    co.investors = [{ investorId: 'inv_1', name: 'x', gender: 'male', portraitId: 'p', archetype: 'angel', shares: 29_999, investedThb: 1, joinedDay: 0, trust: 50 } as never];
    const { state, result } = payStockDividend(s, 1_000_000);
    expect(result.newShares).toBe(100_000);
    const inv = state.company!.shareholders.find((h) => h.holderId === 'inv_1')!.shares;
    expect(inv).toBe(29_999 + 29_999);
    expect(state.company!.investors![0].shares).toBe(inv);
    expect(state.company!.shareholders.find((h) => h.holderId === 'player')!.shares).toBe(70_001 + 100_000 - 29_999);
    expect(result.playerShares).toBe(100_000 - 29_999);
  });

  it('a listed share price moves down in proportion, so the market value stays the same', () => {
    const s = company();
    s.company!.stockMarket = { status: 'listed', sharePriceThb: 30, prevSharePriceThb: 28, priceHistory: [20, 28, 30] };
    const { state } = payStockDividend(s, 1_000_000);
    expect(state.company!.stockMarket).toMatchObject({ sharePriceThb: 15, prevSharePriceThb: 14, priceHistory: [10, 14, 15] });
  });

  it('refuses without enough retained earnings, during the IPO roadshow, or in wrong steps', () => {
    const s = company();
    expect(checkStockDividend(s, 50_000)).toBe('invalid_amount');
    expect(checkStockDividend(s, 5_100_000)).toBe('retained');
    expect(checkStockDividend({ ...s, company: { ...s.company!, stockMarket: { status: 'roadshow' } } }, 100_000)).toBe('roadshow');
    expect(checkStockDividend({ ...s, cashThb: 100 }, 100_000)).toBe('company_cash');
    expect(stockDividendMaxThb(s)).toBe(5_000_000);
    expect(stockDividendMaxThb({ ...s, company: { ...s.company!, retainedEarningsThb: 150_000 } })).toBe(100_000);
    expect(previewStockDividend(s, 300_000).newShares).toBe(30_000);
  });

  it('capital from a stock dividend counts for the mai capital rule', () => {
    const s = company();
    s.company!.retainedEarningsThb = 40_000_000;
    s.cashThb = 1_000_000;
    s.company!.ownerCashThb = 3_000_000;
    const before = checkMaiEligibility(s).items.find((i) => i.id === 'capital')!.passed;
    const after = checkMaiEligibility(payStockDividend(s, 29_000_000).state).items.find((i) => i.id === 'capital')!.passed;
    expect(before).toBe(false);
    expect(after).toBe(true);
  });
});
