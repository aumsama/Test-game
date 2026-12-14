import type { DayReport, LedgerEntry } from '../../state';

export interface AnalysisDay {
  day: number;
  revenueThb: number | null;
  netProfitThb: number | null;
}

function knownNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Only completed days in the last week. Never invent zeroes for absent history. */
export function analysisHistory(ledger: readonly LedgerEntry[], report: Pick<DayReport, 'day' | 'revenueThb' | 'netProfitThb'>): AnalysisDay[] {
  const rows = new Map<number, AnalysisDay>();
  for (const entry of ledger) {
    if (entry.type !== 'daily_closing' || entry.day < report.day - 6 || entry.day >= report.day) continue;
    const revenueThb = knownNumber(entry.revenueThb);
    const netProfitThb = knownNumber(entry.netProfitThb);
    if (revenueThb != null || netProfitThb != null) rows.set(entry.day, { day: entry.day, revenueThb, netProfitThb });
  }
  rows.set(report.day, { day: report.day, revenueThb: report.revenueThb, netProfitThb: report.netProfitThb });
  return [...rows.values()].sort((a, b) => b.day - a.day);
}

/** Null when revenue is zero: there is no meaningful percentage denominator. */
export function analysisMargin(profit: number, revenue: number): number | null {
  return revenue > 0 ? profit / revenue * 100 : null;
}

export function analysisMissed(r: Pick<DayReport, 'unfulfilledUnits' | 'stockOutUnits' | 'failedUnits' | 'noSeatUnits'>) {
  const stock = r.stockOutUnits;
  const seats = r.noSeatUnits ?? 0;
  const failed = r.failedUnits ?? 0;
  const capacity = Math.max(0, r.unfulfilledUnits - stock - seats - failed);
  return { stock, seats, capacity, failed };
}
