import { describe, expect, it } from 'vitest';
import {
  CHARACTERS, CHARACTER_COUNT, STANDING_FIGURE, characterImage, charactersForGender, figureFit, resolveCharacter, sceneScale,
} from '../../src/ui/characters';
import { buildOpeningBeats, scenePose } from '../../src/ui/opening/beats';

// Paths only: the glob is lazy, so no picture is loaded.
const ON_DISK = new Set(
  Object.keys(import.meta.glob('../../assets/characters/*.webp')).map((p) => p.replace('../../assets/', '')),
);

describe('player characters (AUM2-CHG-106)', () => {
  it('has 21 male and 10 female characters', () => {
    expect(CHARACTER_COUNT).toEqual({ male: 21, female: 10 });
    expect(charactersForGender('male')).toHaveLength(21);
    expect(charactersForGender('female')).toHaveLength(10);
    expect(charactersForGender('female')[0]!.appearanceId).toBe('Female-01');
    expect(charactersForGender('male')[20]!.appearanceId).toBe('Male-21');
  });

  it('has all five pose pictures for every character, and no extra files', () => {
    const expected = CHARACTERS.flatMap((c) => ([1, 2, 3, 4, 5] as const).map((pose) => characterImage(c.appearanceId, pose)));
    expect(expected.filter((p) => !ON_DISK.has(p))).toEqual([]);
    expect(ON_DISK.size).toBe(expected.length);
  });

  it('gives old saves with a temporary id the first character of the same gender', () => {
    expect(resolveCharacter('Female-07', 'female').appearanceId).toBe('Female-07');
    expect(resolveCharacter('UNRESOLVED_male_01', 'male').appearanceId).toBe('Male-01');
    expect(resolveCharacter('UNRESOLVED_female_01', 'female').appearanceId).toBe('Female-01');
  });

  it('uses pose 02 in the office, 03 before the call, 04 on the call and 05 after it', () => {
    const poses = Object.fromEntries(buildOpeningBeats('female', 'มะลิ').map((b) => [b.id, scenePose(b)]));
    expect(poses).toEqual({
      tap1: 2, tap2: 2,
      tap3: 3, call_ui: 3,
      tap4: 4, tap5: 4, tap6: 4, tap7: 4, tap8: 4, tap9: 4, tap10: 4, tap11: 4, tap12: 4, tap13: 4,
      tap14: 5, tap15: 5, tap16: 5, tap17: 5, end: 5,
    });
  });

  it('measures every character so figures can be drawn at the same height', () => {
    for (const c of CHARACTERS) {
      const [top, bottom] = STANDING_FIGURE[c.appearanceId]!;
      expect(bottom).toBeGreaterThan(top);
      expect(bottom).toBeLessThanOrEqual(1280);
      expect(figureFit(c.appearanceId).k).toBeCloseTo(1280 / (bottom - top), 6);
    }
    expect(Object.keys(STANDING_FIGURE)).toHaveLength(CHARACTERS.length);
    // The reference character (used to place the scenes) is not rescaled; a shorter-drawn one is enlarged.
    expect(sceneScale('Female-02')).toBeCloseTo(1, 6);
    expect(sceneScale('Male-15')).toBeGreaterThan(1.1);
  });
});
