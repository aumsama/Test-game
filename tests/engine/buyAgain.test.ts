import { describe, expect, it } from 'vitest';
import { checkoutCart, lastWholesaleCart } from '../../src/engine';
import { createNewGameState } from '../../src/state';

describe('ซื้อเหมือนครั้งก่อน (AUM2-CHG-101)', () => {
  it('is empty before any paid checkout', () => {
    expect(lastWholesaleCart(createNewGameState(7))).toEqual([]);
  });

  it('returns the lines of the most recent paid checkout', () => {
    let s = createNewGameState(7);
    s = checkoutCart(s, [{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }]).state;
    const second = [
      { kind: 'ingredient' as const, id: 'sticky_rice_plain', quantity: 3 },
      { kind: 'packaging' as const, id: 'packaging_box_foam_t1', quantity: 1 },
    ];
    s = checkoutCart(s, second).state;
    expect(lastWholesaleCart(s)).toEqual(second);
  });

  it('returns copies, so editing the cart does not change the ledger', () => {
    const s = checkoutCart(createNewGameState(7), [{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }]).state;
    lastWholesaleCart(s)[0].quantity = 99;
    expect(lastWholesaleCart(s)[0].quantity).toBe(2);
  });
});
