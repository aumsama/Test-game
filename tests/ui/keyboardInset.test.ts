// AUM2-CHG-206: mobile software keyboard inset calculation for internal scroll frames.
import { describe, expect, it } from 'vitest';
import { computeKeyboardInsetPx } from '../../src/ui/lockPageScroll';

describe('computeKeyboardInsetPx (AUM2-CHG-206)', () => {
  it('returns the software keyboard height when visualViewport shrinks by at least 120 px', () => {
    expect(computeKeyboardInsetPx(852, 462, 0)).toBe(390);
    expect(computeKeyboardInsetPx(852, 462, 20)).toBe(370);
    expect(computeKeyboardInsetPx(852, 732, 0)).toBe(120);
  });

  it('ignores small browser address-bar height changes below 120 px', () => {
    expect(computeKeyboardInsetPx(852, 790, 0)).toBe(0);
    expect(computeKeyboardInsetPx(852, 733, 0)).toBe(0);
    expect(computeKeyboardInsetPx(852, 852, 0)).toBe(0);
  });

  it('clamps negative values to zero when viewport is taller than layoutHeight', () => {
    expect(computeKeyboardInsetPx(800, 860, 0)).toBe(0);
    expect(computeKeyboardInsetPx(852, 800, 80)).toBe(0);
  });
});
