/** Presentation-only helpers: no stock, pricing or checkout mutations. */
export type StockFilter = 'all' | 'limiting' | 'empty';
export type PriceSort = 'default' | 'asc' | 'desc';

export function matchesSupply(name: string, query: string, filter: StockFilter, quantity: number, limiting: boolean): boolean {
  const normalized = (s: string) => s.normalize('NFC').trim().toLocaleLowerCase('th-TH');
  return normalized(name).includes(normalized(query)) &&
    (filter === 'all' || (filter === 'empty' ? quantity <= 0 : limiting));
}

/** Preserve the original unit positions. Compare prices only within the same purchase unit. */
export function sortSupply<T extends { unit: string }>(items: readonly T[], sort: PriceSort, price: (item: T) => number): T[] {
  if (sort === 'default') return [...items];
  const buckets = new Map<string, T[]>();
  for (const item of items) {
    const bucket = buckets.get(item.unit) ?? [];
    bucket.push(item);
    buckets.set(item.unit, bucket);
  }
  for (const bucket of buckets.values()) bucket.sort((a, b) => (sort === 'asc' ? 1 : -1) * (price(a) - price(b)));
  const offsets = new Map<string, number>();
  return items.map((item) => {
    const index = offsets.get(item.unit) ?? 0;
    offsets.set(item.unit, index + 1);
    return buckets.get(item.unit)![index];
  });
}

/** Earliest expiry first, stable for equal or unknown expiry. */
export function expiryFirst<T extends { daysLeft: number | null }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity));
}
