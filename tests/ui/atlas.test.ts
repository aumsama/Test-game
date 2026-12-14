// AUM2-CHG-165: picture sheets. src/ui/atlas.json must match the single pictures in art/ (run
// `python3 tools/build_atlases.py` after changing any of them) and every sheet must be in assets/.
import { describe, expect, it } from 'vitest';
import atlas from '../../src/ui/atlas.json';
import { ATLAS_SHEETS, atlasPaths, atlasSprite } from '../../src/ui/atlas';
import { GAME_IMAGES } from '../../src/ui/imageManifest';

// Paths only: the globs are lazy, so no picture is loaded.
const ART = Object.keys(import.meta.glob('../../art/**/*.webp')).map((p) => p.replace('../../art/', ''));
const SHEETS_ON_DISK = Object.keys(import.meta.glob('../../assets/atlas/*.webp')).map((p) => p.replace('../../assets/', ''));

describe('picture sheets', () => {
  it('hold every picture in art/ and nothing else (rebuild with tools/build_atlases.py)', () => {
    expect(atlasPaths().sort()).toEqual([...ART].sort());
    expect(ART.length).toBeGreaterThan(800);
  });

  it('are all in assets/atlas and in the preload list', () => {
    expect([...ATLAS_SHEETS].sort()).toEqual([...SHEETS_ON_DISK].sort());
    for (const s of ATLAS_SHEETS) expect(GAME_IMAGES).toContain(s);
  });

  it('place each picture inside a sheet of at most 1600 x 1600, without overlaps', () => {
    const bySheet = new Map<string, [number, number, number, number][]>();
    for (const p of atlasPaths()) {
      const [sheet, x, y, w, h] = atlasSprite(p)!;
      expect(ATLAS_SHEETS).toContain(sheet);
      expect(x + w).toBeLessThanOrEqual(1600);
      expect(y + h).toBeLessThanOrEqual(1600);
      const rects = bySheet.get(sheet) ?? [];
      for (const [a, b, c, d] of rects) expect(x >= a + c || a >= x + w || y >= b + d || b >= y + h).toBe(true);
      rects.push([x, y, w, h]);
      bySheet.set(sheet, rects);
    }
  });

  it('keeps the play link under its 512-file limit', () => {
    // Pictures plus fonts, code and the page itself (about 50 more files) must stay under 512.
    expect(GAME_IMAGES.length + 60).toBeLessThan(512);
    expect(atlas.sheets.length).toBeLessThan(80);
  });
});
