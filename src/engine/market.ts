import { getIngredientOption, getPackagingOption, PACKAGING_PIECES_PER_PACK, stockPerPurchaseUnit, TRAIT_POWER_PER_POINT } from '../config';
import { inflationMultiplier } from './inflation';
import { roundHalfUp } from './math';
import type { GameState } from '../state';
import { eventPackagingPricePct, eventPricePct, isIngredientUnavailable, seasonalFactorPct } from './events';
import { centralBagStackKeys, centralBagUsedSlots } from './installation';
import { assertCashNonNegative, cloneState, postLedger, takeId, type Step } from './step';

/** One cart line: ingredients in purchase units (kg or L), packaging in packs of 100 pieces. */
export interface CartLine {
  kind: 'ingredient' | 'packaging';
  id: string;
  quantity: number;
}

export type CheckoutRefusal = 'empty' | 'insufficient_cash' | 'bag_full' | 'unavailable';

export class CheckoutError extends Error {
  constructor(public readonly code: CheckoutRefusal) {
    super(`Checkout refused: ${code}`);
  }
}

/**
 * Wholesale price for one purchase unit on a given day (file 02 "ราคาตลาดส่ง"):
 * BasePrice × SeasonalFactor × EventFactor (AUM2-CHG-131). Fruit and vegetables cost 70% in their 120-day harvest
 * season; `eventPct` is today's event change in % (eventPricePct). Packaging keeps its pack price.
 */
export function wholesalePriceThb(kind: CartLine['kind'], id: string, day: number, proc = 0, eventPct = 0): number {
  if (kind === 'packaging') {
    const pack = roundHalfUp((getPackagingOption(id).packPriceThb * inflationMultiplier(day) * (100 + eventPct)) / 100);
    // PROC (การจัดซื้อ) lowers what the buyer pays: 5% per point, in whole baht (AUM2-CHG-129).
    return proc > 0 ? roundHalfUp(pack * Math.max(0, 1 - proc * TRAIT_POWER_PER_POINT)) : pack;
  }
  const option = getIngredientOption(id);
  const seasonal = seasonalFactorPct(option.parentIngredientId, day);
  const basePriceThb = option.basePriceThb * inflationMultiplier(day);
  if (seasonal === 100 && eventPct === 0 && proc <= 0) return roundHalfUp(basePriceThb);
  return roundHalfUp(((basePriceThb * seasonal * (100 + eventPct)) / 10_000) * Math.max(0, 1 - proc * TRAIT_POWER_PER_POINT));
}

/** Price without the harvest season and events (with PROC): the struck-out price on a changed price tag. */
export function regularPriceThb(kind: CartLine['kind'], id: string, proc = 0, day = 1): number {
  const base = roundHalfUp((kind === 'ingredient' ? getIngredientOption(id).basePriceThb : getPackagingOption(id).packPriceThb) * inflationMultiplier(day));
  return proc > 0 ? roundHalfUp(base * Math.max(0, 1 - proc * TRAIT_POWER_PER_POINT)) : base;
}

/** Price the player pays today: with today's events and the PROC skill. */
export function marketPriceThb(state: GameState, kind: CartLine['kind'], id: string): number {
  return wholesalePriceThb(kind, id, state.day, state.traits.PROC, kind === 'ingredient' ? eventPricePct(state, state.day, id) : eventPackagingPricePct(state));
}

/** Up to 7 days of prices ending today (file 02 "ราคาย้อนหลัง"), with the harvest season; a new career shows only the days played. */
export function wholesalePriceHistory(kind: CartLine['kind'], id: string, today: number): { day: number; priceThb: number }[] {
  const out: { day: number; priceThb: number }[] = [];
  for (let day = Math.max(1, today - 6); day <= today; day++) out.push({ day, priceThb: wholesalePriceThb(kind, id, day) });
  return out;
}

const stackKey = (line: CartLine) => `${line.kind === 'ingredient' ? 'ing' : 'pkg'}:${line.id}`;

export interface CheckoutCheck {
  totalThb: number;
  /** Bag slots the new lines need beyond stacks already in the bag. */
  newSlots: number;
  freeSlots: number;
  refusal: CheckoutRefusal | null;
}

/** Check a cart without changing state (file 02 "การซื้อสินค้าในตลาดค้าส่ง"). */
export function checkCheckout(state: GameState, lines: readonly CartLine[]): CheckoutCheck {
  const valid = lines.filter((l) => l.quantity > 0);
  const totalThb = valid.reduce((sum, l) => sum + marketPriceThb(state, l.kind, l.id) * l.quantity, 0);
  const held = centralBagStackKeys(state);
  const newSlots = new Set(valid.map(stackKey).filter((k) => !held.has(k))).size;
  const freeSlots = Math.max(0, state.centralBag.slotCapacity - centralBagUsedSlots(state));
  let refusal: CheckoutRefusal | null = null;
  if (valid.length === 0) refusal = 'empty';
  // Late delivery: one supply category cannot be bought today (AUM2-CHG-131).
  else if (valid.some((l) => l.kind === 'ingredient' && isIngredientUnavailable(state, l.id))) refusal = 'unavailable';
  else if (state.cashThb < totalThb) refusal = 'insufficient_cash';
  else if (newSlots > freeSlots) refusal = 'bag_full';
  return { totalThb, newSlots, freeSlots, refusal };
}

/**
 * Pay for the whole cart at once. On success cash drops by the total and every line enters the
 * Central Inventory Bag together; a refusal leaves cash, stock and the cart unchanged.
 */
export function checkoutCart(input: GameState, lines: readonly CartLine[]): Step<{ totalThb: number }> {
  for (const l of lines) {
    if (!(l.quantity > 0) || !Number.isInteger(l.quantity)) throw new Error(`Cart quantity must be a positive integer: ${l.id}`);
  }
  const check = checkCheckout(input, lines);
  if (check.refusal) throw new CheckoutError(check.refusal);

  const state = cloneState(input);
  state.cashThb -= check.totalThb;
  assertCashNonNegative(state);
  for (const line of lines) {
    const unitPrice = marketPriceThb(state, line.kind, line.id);
    if (line.kind === 'ingredient') {
      const option = getIngredientOption(line.id);
      // 1 kg = 1000 g, 1 L = 1000 ml, 1 tray of eggs = 1800 g-eq; stock is kept in recipe units.
      const perUnit = stockPerPurchaseUnit(option);
      state.branch.ingredientLots.push({
        lotId: takeId(state, 'ing'),
        optionId: line.id,
        quantity: line.quantity * perUnit,
        unit: option.recipeUnit,
        unitCostThb: unitPrice / perUnit,
        storageClass: option.storageClass,
        location: 'central_bag',
        daysLeft: null,
      });
    } else {
      state.branch.packagingLots.push({
        lotId: takeId(state, 'pkg'),
        resourceId: line.id,
        pieces: line.quantity * PACKAGING_PIECES_PER_PACK,
        unitCostThb: unitPrice / PACKAGING_PIECES_PER_PACK,
        location: 'central_bag',
      });
    }
  }
  postLedger(state, {
    type: 'wholesale_purchase',
    lines: lines.map((l) => ({ ...l })),
    cashOutThb: check.totalThb,
  });
  return { state, result: { totalThb: check.totalThb } };
}

/**
 * "ซื้อเหมือนครั้งก่อน" (AUM2-CHG-101): the lines of the most recent paid market checkout,
 * read from the ledger, so older saves work without a new save field. Empty when nothing was bought yet.
 */
export function lastWholesaleCart(state: GameState): CartLine[] {
  const lines = (entry: Record<string, unknown>) =>
    (entry.lines as CartLine[])
      .filter((l) => (l.kind === 'ingredient' || l.kind === 'packaging') && l.quantity > 0)
      .map((l) => ({ kind: l.kind, id: l.id, quantity: l.quantity }));
  for (let i = state.ledger.length - 1; i >= 0; i--) {
    const entry = state.ledger[i];
    if (entry.type !== 'wholesale_purchase' || !Array.isArray(entry.lines)) continue;
    return lines(entry);
  }
  // A checkout before the kept ledger window (bugfix C1).
  const old = state.ledgerArchive?.lastWholesale;
  return old && Array.isArray(old.lines) ? lines(old) : [];
}
