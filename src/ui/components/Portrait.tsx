import type { GameState } from '../../state';
import { characterImage, PICTURE_HEIGHT, resolveCharacter, STANDING_FIGURE, type GenderId } from '../characters';
import { staffFaceImage } from '../imagePaths';
import { GameImage } from './GameImage';

/** Share of the figure's height the square window shows, from the top of the head down (head and shoulders). */
const WINDOW_SHARE = 0.4;

interface PortraitProps {
  /** Player character id such as "Male-07", or a staff face id such as "Store-F-S01-06"; null shows an empty slot. */
  portraitId: string | null;
  /** Side of the square in px. */
  size?: number;
  className?: string;
}

/**
 * A character's head and shoulders in a rounded square (AUM2-CHG-125, Aum 2026-12-01: the manager and employee
 * slots). The standing picture is cropped from just above the head so every character fills the frame alike.
 */
export function Portrait({ portraitId, size = 72, className = '' }: PortraitProps) {
  if (portraitId && isStaffFace(portraitId)) {
    // Staff faces are already head and shoulders (Aum 2026-12-06): fit the whole picture, standing on the bottom edge.
    return (
      <span className={`portrait portrait--face ${className}`} style={{ width: size, height: size }}>
        <GameImage path={staffFaceImage(portraitId)} imageCode={portraitId} className="portrait__face" />
      </span>
    );
  }
  const [top, bottom] = (portraitId && STANDING_FIGURE[portraitId]) || [0, PICTURE_HEIGHT];
  const window = (bottom - top) * WINDOW_SHARE;
  const k = size / window;
  return (
    <span className={`portrait ${portraitId ? '' : 'portrait--empty'} ${className}`} style={{ width: size, height: size }}>
      {portraitId ? (
        <GameImage
          path={characterImage(portraitId, 1)}
          imageCode={portraitId}
          className="portrait__img"
          // Scale so the window fills the square; shift up to the head; centre across.
          style={{ height: PICTURE_HEIGHT * k, top: -top * k }}
        />
      ) : (
        <span className="portrait__plus" aria-hidden>
          +
        </span>
      )}
    </span>
  );
}

/** The player's picture id for a slot; a save with a temporary id gets the first character of the same gender. */
export function playerPortraitId(state: GameState): string | null {
  const p = state.player;
  if (!p) return null;
  return resolveCharacter(p.portraitId, (p.gender === 'female' ? 'female' : 'male') as GenderId).appearanceId;
}

/** Shop staff and head office faces (assets/staff/) rather than a player character. */
export function isStaffFace(portraitId: string): boolean {
  return portraitId.startsWith('Store-') || portraitId.startsWith('Office-');
}
