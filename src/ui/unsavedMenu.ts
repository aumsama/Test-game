/** UI draft comparison only; the engine remains the source of saved recipes and prices. */
interface RecipeSelection {
  selectedOptions: Record<string, string>;
  boxResourceId?: string | null;
  cupResourceId?: string | null;
  bagResourceId?: string | null;
}

export function recipeMatchesSaved(draft: RecipeSelection, saved: RecipeSelection | undefined): boolean {
  if (!saved) return false;
  const keys = Object.keys(draft.selectedOptions);
  return keys.length === Object.keys(saved.selectedOptions).length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(saved.selectedOptions, key) && draft.selectedOptions[key] === saved.selectedOptions[key]) &&
    (draft.boxResourceId ?? null) === (saved.boxResourceId ?? null) &&
    (draft.cupResourceId ?? null) === (saved.cupResourceId ?? null) &&
    (draft.bagResourceId ?? null) === (saved.bagResourceId ?? null);
}

export function validPriceDraft(text: string): boolean {
  const price = Number(text);
  return text.trim() !== '' && Number.isFinite(price) && price > 0;
}

export function priceMatchesSaved(text: string, saved: number | undefined): boolean {
  return saved != null && validPriceDraft(text) && Number(text) === saved;
}

/** An untouched blank field has no pending edit, even if its price is not yet set. */
export function priceHasPendingEdit(text: string, saved: number | undefined): boolean {
  return saved == null ? text.trim() !== '' : !priceMatchesSaved(text, saved);
}
