import { INFLATION_ANNUAL_RATE_PCT, TENURE_RAISE_ANNUAL_PCT, TENURE_RAISE_EVERY_DAYS, TENURE_RAISE_MAX_MULTIPLIER } from '../config';
import { yearIndexOf } from './calendar';
import { roundHalfUp } from './math';

/**
 * Annual inflation of Thai baht prices (AUM2-CHG-229): 1.025 ^ (career year − 1), changing on 1 January.
 * Year 1 = 1, year 2 = 1.025, year 5 ≈ 1.104, year 10 ≈ 1.249, year 20 ≈ 1.599.
 */
export function inflationMultiplier(day: number): number {
  return Math.pow(1 + INFLATION_ANNUAL_RATE_PCT / 100, Math.max(0, yearIndexOf(day)));
}

/** A Thai baht amount as priced on `day`, rounded to whole baht. */
export function inflatedThb(thb: number, day: number): number {
  return roundHalfUp(thb * inflationMultiplier(day));
}

/** Pay multiplier by length of service (AUM2-CHG-231): +10% for every full year, at most 2.00. */
export function tenureMultiplier(tenureDays: number): number {
  const years = Math.floor(Math.max(0, tenureDays) / TENURE_RAISE_EVERY_DAYS);
  return Math.min(TENURE_RAISE_MAX_MULTIPLIER, Math.pow(1 + TENURE_RAISE_ANNUAL_PCT / 100, years));
}

/**
 * Pay of a person on `day` (AUM2-CHG-231): the base pay with inflation frozen on `baseDay` (the day they were hired,
 * or the day their level last changed), times the raise for the full years since `hiredDay`, in whole baht.
 * Without a hire day (a candidate not hired yet) it is the pay of a new hire today.
 */
export function payWithTenureThb(basePayThb: number, day: number, hiredDay?: number, baseDay?: number): number {
  const born = Math.min(day, baseDay ?? hiredDay ?? day);
  const tenure = hiredDay == null ? 0 : day - hiredDay;
  return roundHalfUp(basePayThb * inflationMultiplier(born) * tenureMultiplier(tenure));
}
