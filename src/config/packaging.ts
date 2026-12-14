// Global Packaging Catalog: the numbers live in data/packaging.json (file 06 §13.1 / CHG-062 CSV).
// This file only loads them and keeps the names the engine and UI already use.
// tests/data/packaging.test.ts checks the JSON against the approved CSV on every test run.
import packagingData from '../../data/packaging.json';

export interface PackagingOption {
  resourceId: string;
  category: 'box' | 'cup' | 'bag';
  tier: number;
  displayNameTh: string;
  packPriceThb: number;
  costPerPieceThb: number;
  preferenceBonus: number;
}

/** Each Product Unit needs one Box/Cup and one Bag. Pack = 100 pieces = 500 g. */
export const PACKAGING_PIECES_PER_PACK: number = packagingData.piecesPerPack;
export const PACKAGING_PACK_WEIGHT_G: number = packagingData.packWeightG;
export const PACKAGING_PIECE_WEIGHT_G: number = packagingData.pieceWeightG;
/** Warehouse space (Aum, 2026-11-29, AUM2-CHG-089): Packaging uses the Dry cabinet; 100 pieces = 1 kg-eq. */
export const PACKAGING_PIECES_PER_KG_EQ: number = packagingData.piecesPerKgEq;

export const PACKAGING_OPTIONS: Readonly<Record<string, PackagingOption>> = Object.fromEntries(
  (packagingData.options as PackagingOption[]).map((option) => [option.resourceId, option]),
);

/** The packaging a recipe uses: box, cup and bag, whichever are chosen (a menu uses a box or a cup, plus a bag). */
export function recipePackagingIds(recipe: {
  boxResourceId?: string | null;
  cupResourceId?: string | null;
  bagResourceId?: string | null;
}): string[] {
  return [recipe.boxResourceId, recipe.cupResourceId, recipe.bagResourceId].filter((id): id is string => !!id);
}

export function getPackagingOption(resourceId: string): PackagingOption {
  const option = PACKAGING_OPTIONS[resourceId];
  if (!option) {
    throw new Error(`Unknown packaging option: ${resourceId}`);
  }
  return option;
}
