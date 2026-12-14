import { describe, expect, it } from 'vitest';
import { GAME_IMAGES } from '../../src/ui/imageManifest';

// Paths only: the glob is lazy, so no picture is loaded.
const ON_DISK = Object.keys(import.meta.glob('../../assets/**/*.{webp,png}')).map((p) => p.replace('../../assets/', ''));

describe('image preload list', () => {
  it('lists every game picture in assets/ exactly once', () => {
    const expected = [...ON_DISK].sort();
    expect(expected.length).toBeGreaterThan(40);
    expect([...GAME_IMAGES].sort()).toEqual(expected);
    expect(new Set(GAME_IMAGES).size).toBe(GAME_IMAGES.length);
  });

  it('loads every character standing picture before the opening scene pictures, and the scene poses before the shop pictures', () => {
    const at = (p: string) => GAME_IMAGES.indexOf(p);
    expect(at('characters/Male-01-01.webp')).toBeGreaterThan(at('scenes/kitchen_game_background.webp'));
    expect(at('characters/Female-10-01.webp')).toBeLessThan(at('scenes/AUM2-office-1080x2340.webp'));
    expect(at('characters/Female-10-05.webp')).toBeLessThan(at('intro/bank-loan-dialogue.webp'));
    expect(at('characters/Female-10-05.webp')).toBeGreaterThan(at('scenes/AUM2-bedroom-1080x2340.webp'));
  });
});
