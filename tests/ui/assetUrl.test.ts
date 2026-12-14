import { afterEach, describe, expect, it, vi } from 'vitest';
import { assetFileUrl, assetUrl, isAssetKept, keepAsset } from '../../src/ui/assetUrl';

describe('kept pictures (AUM2-CHG-170)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses the normal file address until a picture is kept', () => {
    expect(assetUrl('ui/test_a.webp')).toBe(assetFileUrl('ui/test_a.webp'));
    expect(isAssetKept('ui/test_a.webp')).toBe(false);
  });

  it('downloads a picture once and then shows the kept copy', async () => {
    const fetchMock = vi.fn(async () => new Response(new Blob(['x'], { type: 'image/webp' })));
    vi.stubGlobal('fetch', fetchMock);
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:kept-b' }));
    await Promise.all([keepAsset('ui/test_b.webp'), keepAsset('ui/test_b.webp')]);
    await keepAsset('ui/test_b.webp');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(assetUrl('ui/test_b.webp')).toBe('blob:kept-b');
  });

  it('keeps the file address when the download fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })));
    await keepAsset('ui/test_c.webp');
    expect(isAssetKept('ui/test_c.webp')).toBe(false);
    expect(assetUrl('ui/test_c.webp')).toBe(assetFileUrl('ui/test_c.webp'));
  });
});
