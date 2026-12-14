import { describe, expect, it } from 'vitest';
import { INGREDIENT_OPTIONS, PACKAGING_OPTIONS, STARTING_CASH_THB } from '../../src/config';
import {
  centralBagUsedSlots,
  checkCheckout,
  checkoutCart,
  wholesalePriceHistory,
  type CartLine,
} from '../../src/engine';
import { createNewGameState } from '../../src/state';

const belly = INGREDIENT_OPTIONS.pork_belly.basePriceThb;
const foam = PACKAGING_OPTIONS.packaging_box_foam_t1.packPriceThb;

describe('wholesale checkout', () => {
  it('pays the whole cart once and puts every line in the Central Inventory Bag', () => {
    const s0 = createNewGameState(1);
    const cart: CartLine[] = [
      { kind: 'ingredient', id: 'pork_belly', quantity: 3 },
      { kind: 'packaging', id: 'packaging_box_foam_t1', quantity: 2 },
    ];
    const { state, result } = checkoutCart(s0, cart);
    expect(result.totalThb).toBe(belly * 3 + foam * 2);
    expect(state.cashThb).toBe(STARTING_CASH_THB - result.totalThb);
    const lot = state.branch.ingredientLots.find((l) => l.optionId === 'pork_belly')!;
    expect(lot).toMatchObject({ quantity: 3000, location: 'central_bag' });
    expect(state.branch.packagingLots[0]).toMatchObject({ pieces: 200, location: 'central_bag' });
    expect(centralBagUsedSlots(state)).toBe(2);
    expect(s0.cashThb).toBe(STARTING_CASH_THB);
  });

  it('stacks a repeat purchase of the same option in its existing slot', () => {
    let s = checkoutCart(createNewGameState(1), [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).state;
    expect(checkCheckout(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).newSlots).toBe(0);
    s = checkoutCart(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).state;
    expect(centralBagUsedSlots(s)).toBe(1);
  });

  it('refuses short cash or a full bag and changes nothing', () => {
    const s = createNewGameState(1);
    const poor = { ...s, cashThb: belly - 1 };
    expect(checkCheckout(poor, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }]).refusal).toBe('insufficient_cash');
    expect(() => checkoutCart(poor, [{ kind: 'ingredient', id: 'pork_belly', quantity: 1 }])).toThrow(/insufficient_cash/);
    const tiny = { ...s, centralBag: { ...s.centralBag, slotCapacity: 1 } };
    const two: CartLine[] = [
      { kind: 'ingredient', id: 'pork_belly', quantity: 1 },
      { kind: 'ingredient', id: 'fresh_milk', quantity: 1 },
    ];
    expect(checkCheckout(tiny, two)).toMatchObject({ refusal: 'bag_full', newSlots: 2, freeSlots: 1 });
    expect(checkCheckout(s, []).refusal).toBe('empty');
  });

  it('shows up to 7 days of price history; V1 prices stay at BasePrice', () => {
    expect(wholesalePriceHistory('ingredient', 'pork_belly', 1)).toEqual([{ day: 1, priceThb: belly }]);
    const week = wholesalePriceHistory('ingredient', 'pork_belly', 10);
    expect(week.map((p) => p.day)).toEqual([4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(week.map((p) => p.priceThb))).toEqual(new Set([belly]));
  });
});
