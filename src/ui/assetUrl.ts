/**
 * Picture addresses (AUM2-CHG-170, Aum 2026-12-07). The first screen downloads every single picture file once
 * and keeps it in the phone's memory; every screen then asks this file for the picture's address, so a picture
 * already kept never waits for the network again (the play link does not let the browser remember files).
 * A picture that is not kept yet uses its normal file address.
 */
const kept = new Map<string, string>();
const loading = new Map<string, Promise<void>>();

/** Normal file address of a picture in assets/. */
export function assetFileUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

/** Address to show a picture: the kept copy when there is one, else the file. */
export function assetUrl(path: string): string {
  return kept.get(path) ?? assetFileUrl(path);
}

/** True when the picture is kept in memory. */
export function isAssetKept(path: string): boolean {
  return kept.has(path);
}

/** Downloads a picture once and keeps it in memory. A file that fails stays on its normal address. */
export function keepAsset(path: string): Promise<void> {
  if (kept.has(path)) return Promise.resolve();
  const running = loading.get(path);
  if (running) return running;
  const job = (async () => {
    if (typeof fetch === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return;
    try {
      const res = await fetch(assetFileUrl(path));
      if (!res.ok) return;
      const blob = await res.blob();
      kept.set(path, URL.createObjectURL(blob));
    } catch {
      // Stays on the normal file address.
    }
  })().finally(() => loading.delete(path));
  loading.set(path, job);
  return job;
}
