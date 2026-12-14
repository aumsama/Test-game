// Stock dividend (AUM2-CHG-222): the company turns retained earnings into registered capital by giving every
// shareholder new shares in proportion to what they hold. No cash leaves the company; only the registration fee
// for the capital increase is paid from company cash.
import { dividendWithholdingThb } from './tax';
import { COMPANY_CAPITAL_STEP_THB } from '../config';
import type { Company, GameState } from '../state';
import { dayStarted } from './branches';
import { capitalIncreaseFeeThb, PLAYER_HOLDER_ID } from './company';
import { cloneState, postLedger, type Step } from './step';

export type StockDividendRefusal = 'no_company' | 'selling' | 'roadshow' | 'invalid_amount' | 'retained' | 'company_cash' | 'owner_cash_tax';

export class StockDividendError extends Error {
  constructor(public readonly code: StockDividendRefusal) {
    super(`Stock dividend refused: ${code}`);
  }
}

export interface StockDividendQuote {
  amountThb: number;
  feeThb: number;
  /** New shares in total, at the company's par value. */
  newShares: number;
  /** New shares the player receives. */
  playerShares: number;
  /** AUM2-CHG-225: 10% tax on the par value of the player's new shares, paid from the owner's own cash. */
  playerTaxThb: number;
  capitalAfterThb: number;
}

/** Most retained earnings that can become capital now, in whole capital steps (0 when none). */
export function stockDividendMaxThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  let amount = Math.floor(Math.max(0, co.retainedEarningsThb) / COMPANY_CAPITAL_STEP_THB) * COMPANY_CAPITAL_STEP_THB;
  while (amount > 0 && capitalIncreaseFeeThb(amount) > state.cashThb) amount -= COMPANY_CAPITAL_STEP_THB;
  return amount;
}

/** New shares for each holder, in proportion to their holding; the shares left over by rounding go to the player. */
function splitNewShares(co: Company, newShares: number): Map<string, number> {
  const total = co.shareholders.reduce((s, h) => s + h.shares, 0);
  const out = new Map<string, number>();
  let given = 0;
  for (const h of co.shareholders) {
    const n = total > 0 ? Math.floor((h.shares * newShares) / total) : 0;
    out.set(h.holderId, (out.get(h.holderId) ?? 0) + n);
    given += n;
  }
  out.set(PLAYER_HOLDER_ID, (out.get(PLAYER_HOLDER_ID) ?? 0) + (newShares - given));
  return out;
}

export function previewStockDividend(state: GameState, amountThb: number): StockDividendQuote {
  const co = state.company;
  const newShares = co ? Math.floor(amountThb / co.shareParThb) : 0;
  const playerShares = co ? (splitNewShares(co, newShares).get(PLAYER_HOLDER_ID) ?? 0) : 0;
  return {
    amountThb,
    feeThb: capitalIncreaseFeeThb(amountThb),
    newShares,
    playerShares,
    playerTaxThb: co ? dividendWithholdingThb(playerShares * co.shareParThb) : 0,
    capitalAfterThb: (co?.capitalThb ?? 0) + amountThb,
  };
}

/** Why this stock dividend cannot be paid now, or null. */
export function checkStockDividend(state: GameState, amountThb: number): StockDividendRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  // The IPO price per share is fixed when the company files; no new shares until the roadshow ends.
  if (co.stockMarket?.status === 'roadshow') return 'roadshow';
  if (!Number.isInteger(amountThb) || amountThb <= 0 || amountThb % COMPANY_CAPITAL_STEP_THB !== 0) return 'invalid_amount';
  if (amountThb > co.retainedEarningsThb) return 'retained';
  if (capitalIncreaseFeeThb(amountThb) > state.cashThb) return 'company_cash';
  if (previewStockDividend(state, amountThb).playerTaxThb > co.ownerCashThb) return 'owner_cash_tax';
  return null;
}

/** Turn retained earnings into capital: new shares at par for every shareholder by their share of the company. */
export function payStockDividend(input: GameState, amountThb: number): Step<StockDividendQuote> {
  const refusal = checkStockDividend(input, amountThb);
  if (refusal) throw new StockDividendError(refusal);
  const quote = previewStockDividend(input, amountThb);
  const state = cloneState(input);
  const co = state.company!;
  const oldTotal = co.shareholders.reduce((s, h) => s + h.shares, 0);
  const split = splitNewShares(co, quote.newShares);
  co.shareholders = co.shareholders.map((h) => ({ ...h, shares: h.shares + (split.get(h.holderId) ?? 0) }));
  if (co.investors) co.investors = co.investors.map((inv) => ({ ...inv, shares: inv.shares + (split.get(inv.investorId) ?? 0) }));
  co.retainedEarningsThb -= amountThb;
  co.capitalThb += amountThb;
  state.cashThb -= quote.feeThb;
  co.ownerCashThb -= quote.playerTaxThb;
  // A listed share is worth less after the split in the same proportion, so the price moves with it, not as a crash.
  const sm = co.stockMarket;
  const newTotal = oldTotal + quote.newShares;
  if (sm && oldTotal > 0 && newTotal > oldTotal) {
    const f = oldTotal / newTotal;
    const adj = (p: number) => Math.round(p * f * 100) / 100;
    if (sm.sharePriceThb != null) sm.sharePriceThb = adj(sm.sharePriceThb);
    if (sm.prevSharePriceThb != null) sm.prevSharePriceThb = adj(sm.prevSharePriceThb);
    if (sm.priceHistory) sm.priceHistory = sm.priceHistory.map(adj);
  }
  postLedger(state, { type: 'stock_dividend', amountThb, feeThb: quote.feeThb, shares: quote.newShares, taxThb: quote.playerTaxThb });
  return { state, result: quote };
}
