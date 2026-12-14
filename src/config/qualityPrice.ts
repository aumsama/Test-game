import bandData from '../../data/quality_price_bands.json';

/**
 * Global Quality-Price Band — file 06 §15 / CHG-047, table in data/quality_price_bands.json.
 * Scores go in bands of 2 points (band = ceil(score / 2)); band 1 costs the start price and every later band adds
 * the step of the score range it falls in.
 */
interface PriceStep {
  fromScore: number;
  /** null = no upper end. */
  toScore: number | null;
  stepThb: number;
}
const STEPS = bandData.steps as PriceStep[];
const POINTS_PER_BAND: number = bandData.pointsPerBand;

export const QUALITY_PRICE_BAND_START_THB: number = bandData.startPriceThb;

export function marketReferencePriceFromScore(finalFoodQualityScore: number): number {
  if (!Number.isFinite(finalFoodQualityScore) || finalFoodQualityScore < 1) {
    throw new Error(`FinalFoodQualityScore must be >= 1, got ${finalFoodQualityScore}`);
  }
  const band = Math.ceil(finalFoodQualityScore / POINTS_PER_BAND);
  let price = QUALITY_PRICE_BAND_START_THB;
  for (const step of STEPS) {
    const fromBand = Math.ceil(step.fromScore / POINTS_PER_BAND);
    const toBand = step.toScore === null ? band : Math.min(band, Math.ceil(step.toScore / POINTS_PER_BAND));
    if (toBand >= fromBand) price += step.stepThb * (toBand - fromBand + 1);
  }
  return price;
}
