import { describe, expect, it } from 'vitest';
import { priceHasPendingEdit, priceMatchesSaved, recipeMatchesSaved, validPriceDraft } from '../../src/ui/unsavedMenu';

describe('menu and price draft safeguards', () => {
  it('requires the current typed price to match the saved value', () => {
    expect(priceMatchesSaved('45', 45)).toBe(true);
    expect(priceMatchesSaved('45.00', 45)).toBe(true);
    expect(priceMatchesSaved('55', 45)).toBe(false);
    expect(priceMatchesSaved('', 45)).toBe(false);
    expect(priceMatchesSaved('45', undefined)).toBe(false);
  });
  it('rejects invalid price text and distinguishes an untouched new field', () => {
    for (const value of ['', ' ', '0', '-1', '1.2.3', 'Infinity']) expect(validPriceDraft(value)).toBe(false);
    expect(validPriceDraft('0.5')).toBe(true);
    expect(priceHasPendingEdit('', undefined)).toBe(false);
    expect(priceHasPendingEdit('55', undefined)).toBe(true);
    expect(priceHasPendingEdit('', 45)).toBe(true);
    expect(priceHasPendingEdit('45.0', 45)).toBe(false);
  });
  it('compares every ingredient and packaging selection without relying on key order', () => {
    const recipe = { selectedOptions: { meat: 'p1', rice: 'r1' }, bagResourceId: 'b1', boxResourceId: null };
    expect(recipeMatchesSaved({ ...recipe, selectedOptions: { rice: 'r1', meat: 'p1' }, cupResourceId: null }, recipe)).toBe(true);
    expect(recipeMatchesSaved({ ...recipe, selectedOptions: { ...recipe.selectedOptions, sauce: 's1' } }, recipe)).toBe(false);
    expect(recipeMatchesSaved({ ...recipe, selectedOptions: { meat: 'p2', rice: 'r1' } }, recipe)).toBe(false);
    expect(recipeMatchesSaved({ ...recipe, bagResourceId: 'b2' }, recipe)).toBe(false);
    expect(recipeMatchesSaved(recipe, undefined)).toBe(false);
  });
});
