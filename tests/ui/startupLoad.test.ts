import { describe, expect, it, vi } from 'vitest';
import { atlasPaths } from '../../src/ui/atlas';
import { GAME_IMAGES } from '../../src/ui/imageManifest';
import { ATLAS_SHEETS } from '../../src/ui/atlas';
import { loadStartupAssets, STARTUP_STEPS } from '../../src/ui/startupLoad';

describe('startup loading (AUM2-CHG-103, all pictures AUM2-CHG-169)', () => {
  it('waits for both fonts, every single picture file and every picture in a sheet', () => {
    const singles = GAME_IMAGES.filter((p) => !ATLAS_SHEETS.includes(p)).length;
    expect(STARTUP_STEPS).toBe(2 + singles + atlasPaths().length);
    expect(STARTUP_STEPS).toBeGreaterThan(1000);
  });

  it('resolves at once outside a browser, without reporting steps', async () => {
    const onStep = vi.fn();
    await loadStartupAssets(onStep, 10);
    expect(onStep).not.toHaveBeenCalled();
  });
});
