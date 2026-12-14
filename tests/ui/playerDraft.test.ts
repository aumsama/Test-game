import { describe, expect, it } from 'vitest';
import { isPlayerDraftComplete } from '../../src/ui/stubs/playerDraft';
import { buildOpeningBeats } from '../../src/ui/opening/beats';

describe('player draft gate', () => {
  it('requires first name, last name, gender and appearance', () => {
    expect(isPlayerDraftComplete({ name: 'อาม', lastName: 'ใจดี', gender: 'male' })).toBe(false);
    expect(isPlayerDraftComplete({ name: 'อาม', gender: 'male', appearanceId: 'UNRESOLVED_male_01' })).toBe(false);
    expect(
      isPlayerDraftComplete({
        name: 'อาม',
        lastName: 'ใจดี',
        gender: 'male',
        appearanceId: 'UNRESOLVED_male_01',
      }),
    ).toBe(true);
  });
});

describe('opening beats', () => {
  it('covers 17 taps, call UI and scene end for both genders', () => {
    for (const gender of ['male', 'female'] as const) {
      const beats = buildOpeningBeats(gender, 'อาม');
      expect(beats.filter((beat) => beat.kind === 'dialogue')).toHaveLength(17);
      expect(beats.some((beat) => beat.kind === 'incoming_call')).toBe(true);
      expect(beats.some((beat) => beat.body?.includes('คุณอาม'))).toBe(true);
      expect(beats.at(-1)?.kind).toBe('scene_end');
    }
  });
});
