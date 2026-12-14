// Player characters (AUM2-CHG-106, Aum 2026-11-30). Owner pictures in assets/characters/, delivered by the owner (saved again at WebP quality 75, AUM2-CHG-170):
// <Female|Male>-<NN>-<pose>.webp — NN is the character number, pose 01–05:
//   01 standing (Character Create), 02 carrying a box (office scene), 03 sitting, looking at the phone (bedroom),
//   04 on the phone with the bank, 05 after the call.
// More characters come later: add the files and raise the count in src/config/staff.ts.

import { CHARACTER_COUNT, type GenderId } from '../config/staff';

export type { GenderId };
export type PoseNo = 1 | 2 | 3 | 4 | 5;

export { CHARACTER_COUNT };

const FILE_PREFIX: Readonly<Record<GenderId, string>> = { male: 'Male', female: 'Female' };

export interface CharacterOption {
  /** Saved with the player, e.g. "Female-03". */
  appearanceId: string;
  gender: GenderId;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

export const CHARACTERS: readonly CharacterOption[] = (['male', 'female'] as const).flatMap((gender) =>
  Array.from({ length: CHARACTER_COUNT[gender] }, (_, i) => ({
    appearanceId: `${FILE_PREFIX[gender]}-${pad2(i + 1)}`,
    gender,
  })),
);

export function charactersForGender(gender: GenderId): CharacterOption[] {
  return CHARACTERS.filter((c) => c.gender === gender);
}

export function characterImage(appearanceId: string, pose: PoseNo): string {
  return `characters/${appearanceId}-${pad2(pose)}.webp`;
}

/**
 * The character to draw for a saved appearance. Saves made before AUM2-CHG-106 hold a temporary id
 * (e.g. "UNRESOLVED_male_01"); they get the first character of the same gender.
 */
export function resolveCharacter(appearanceId: string, gender: GenderId): CharacterOption {
  return CHARACTERS.find((c) => c.appearanceId === appearanceId) ?? charactersForGender(gender)[0]!;
}

/**
 * Where the visible figure sits inside each standing picture (pose 01), in pixels of the 1280-px-tall file:
 * [top of the head, soles of the feet]. The owner pictures leave different empty space above shorter
 * characters, so Character Create uses this to draw every figure at the same height (Aum, 2026-11-30).
 * Measured from the alpha channel; add a line when a character is added.
 */
export const STANDING_FIGURE: Readonly<Record<string, readonly [number, number]>> = {
  'Female-01': [21, 1259],
  'Female-02': [21, 1259],
  'Female-03': [20, 1260],
  'Female-04': [21, 1259],
  'Female-05': [20, 1259],
  'Female-06': [147, 1260],
  'Female-07': [150, 1260],
  'Female-08': [149, 1260],
  'Female-09': [18, 1262],
  'Female-10': [18, 1262],
  'Male-01': [21, 1260],
  'Male-02': [18, 1262],
  'Male-03': [18, 1262],
  'Male-04': [18, 1262],
  'Male-05': [18, 1262],
  'Male-06': [146, 1260],
  'Male-07': [122, 1260],
  'Male-08': [105, 1260],
  'Male-09': [157, 1260],
  'Male-10': [125, 1260],
  'Male-11': [142, 1260],
  'Male-12': [130, 1261],
  'Male-13': [137, 1260],
  'Male-14': [170, 1260],
  'Male-15': [190, 1260],
  'Male-16': [180, 1260],
  'Male-17': [18, 1262],
  'Male-18': [18, 1262],
  'Male-19': [18, 1262],
  'Male-20': [18, 1262],
  'Male-21': [18, 1262],
};

export const PICTURE_HEIGHT = 1280;

/** Scale factors for drawing a standing picture so its figure fills a given height with the feet on the floor. */
export function figureFit(appearanceId: string): { k: number; b: number } {
  const [top, bottom] = STANDING_FIGURE[appearanceId] ?? [0, PICTURE_HEIGHT];
  const height = bottom - top;
  return { k: PICTURE_HEIGHT / height, b: (PICTURE_HEIGHT - bottom) / height };
}

/** Figure height (px of the 1280-px file) of Female-02, the character Aum used to place the scenes. */
const REFERENCE_FIGURE_HEIGHT = 1238;

/**
 * How much to scale a character's picture in a scene so every figure is as tall as the reference one
 * (all five poses of a character share the same empty space above the head and the same feet line).
 */
export function sceneScale(appearanceId: string): number {
  const [top, bottom] = STANDING_FIGURE[appearanceId] ?? [0, REFERENCE_FIGURE_HEIGHT];
  return REFERENCE_FIGURE_HEIGHT / (bottom - top);
}
