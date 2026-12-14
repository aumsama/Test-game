// Calendar of a career (Aum, 2026-11-29): day 1 = 1 January, year 69; 365 days a year.
import { DAYS_PER_YEAR, START_YEAR_SHORT } from '../config';

export const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

/** Calendar date of a career day; month is 0–11. */
export function calendarDate(day: number): { dayOfMonth: number; month: number; yearShort: number } {
  const index = day - 1;
  let rest = ((index % DAYS_PER_YEAR) + DAYS_PER_YEAR) % DAYS_PER_YEAR;
  let month = 0;
  while (rest >= MONTH_DAYS[month]) {
    rest -= MONTH_DAYS[month];
    month += 1;
  }
  return { dayOfMonth: rest + 1, month, yearShort: START_YEAR_SHORT + Math.floor(index / DAYS_PER_YEAR) };
}

/** Month 1–12 of a career day. */
export function monthOf(day: number): number {
  return calendarDate(day).month + 1;
}

/** Career year of a day, counted from 0 (day 1–365 is year 0). */
export function yearIndexOf(day: number): number {
  return Math.floor((day - 1) / DAYS_PER_YEAR);
}

/** Career day of a date (month 1–12) in a career year counted from 0; year −1 gives days before day 1. */
export function dayOfDate(yearIndex: number, month: number, dayOfMonth: number): number {
  let index = dayOfMonth - 1;
  for (let m = 0; m < month - 1; m++) index += MONTH_DAYS[m];
  return 1 + yearIndex * DAYS_PER_YEAR + index;
}

/** Career month of a day: year index × 12 + month (0–11), for adding up a calendar month (AUM2-CHG-150). */
export function companyMonthKey(day: number): number {
  return yearIndexOf(day) * 12 + calendarDate(day).month;
}
