import { content } from '../../content';
import type { GenderId } from '../../content/th';
import type { PoseNo } from '../characters';

export type OpeningBeatKind =
  | 'dialogue'
  | 'incoming_call'
  | 'scene_end';

export interface OpeningBeat {
  id: string;
  kind: OpeningBeatKind;
  scene: 'company' | 'apartment';
  speaker?: 'character' | 'bank';
  /** Gendered or fixed body text. */
  body?: string;
}

function gendered(
  entry: { readonly male: string; readonly female: string },
  gender: GenderId,
): string {
  return gender === 'female' ? entry.female : entry.male;
}

/** Build the Opening Scene beat list for the selected gender (file 01). */
export function buildOpeningBeats(gender: GenderId, playerName: string): OpeningBeat[] {
  const b = content.openingBeats;
  return [
    { id: 'tap1', kind: 'dialogue', scene: 'company', speaker: 'character', body: gendered(b.tap1, gender) },
    { id: 'tap2', kind: 'dialogue', scene: 'company', speaker: 'character', body: gendered(b.tap2, gender) },
    { id: 'tap3', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap3, gender) },
    { id: 'call_ui', kind: 'incoming_call', scene: 'apartment' },
    { id: 'tap4', kind: 'dialogue', scene: 'apartment', speaker: 'bank', body: b.tap4(playerName) },
    { id: 'tap5', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap5, gender) },
    { id: 'tap6', kind: 'dialogue', scene: 'apartment', speaker: 'bank', body: b.tap6 },
    { id: 'tap7', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap7, gender) },
    { id: 'tap8', kind: 'dialogue', scene: 'apartment', speaker: 'bank', body: b.tap8 },
    { id: 'tap9', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap9, gender) },
    { id: 'tap10', kind: 'dialogue', scene: 'apartment', speaker: 'bank', body: b.tap10 },
    { id: 'tap11', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap11, gender) },
    { id: 'tap12', kind: 'dialogue', scene: 'apartment', speaker: 'bank', body: b.tap12 },
    { id: 'tap13', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap13, gender) },
    { id: 'tap14', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap14, gender) },
    { id: 'tap15', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap15, gender) },
    { id: 'tap16', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap16, gender) },
    { id: 'tap17', kind: 'dialogue', scene: 'apartment', speaker: 'character', body: gendered(b.tap17, gender) },
    { id: 'end', kind: 'scene_end', scene: 'apartment' },
  ];
}

/** Scene background pictures (owner files, AUM2-CHG-106). */
export function sceneBackground(scene: OpeningBeat['scene']): string {
  return scene === 'company' ? 'scenes/AUM2-office-1080x2340.webp' : 'scenes/AUM2-bedroom-1080x2340.webp';
}

const AFTER_CALL = new Set(['tap14', 'tap15', 'tap16', 'tap17', 'end']);

/**
 * Character pose for a beat (Aum 2026-11-30): office = 02 carrying a box; bedroom = 03 looking at the phone
 * (also while the phone rings), 04 during the bank call (TAP 4–13), 05 after the call (TAP 14 onward, TAP 17 included).
 */
export function scenePose(beat: OpeningBeat): PoseNo {
  if (beat.scene === 'company') return 2;
  if (AFTER_CALL.has(beat.id)) return 5;
  const n = Number(beat.id.replace('tap', ''));
  return n >= 4 && n <= 13 ? 4 : 3;
}

/**
 * Where the character stands, as % of the scene (Aum's placement, 2026-11-30): picture height, centre from the
 * left, and the feet line from the top. The dialogue box overlaps the feet on purpose so the character looks grounded.
 */
export const SCENE_PLACEMENT: Readonly<Record<OpeningBeat['scene'], { heightPct: number; centerXPct: number; feetPct: number }>> = {
  company: { heightPct: 77, centerXPct: 50, feetPct: 92 },
  apartment: { heightPct: 73, centerXPct: 53, feetPct: 95 },
};
