// TEMP-STUB: file 04 New Game Setup / state PlayerProfile —
// Claude owns src/state. UI keeps the draft until setPlayerProfile (or equivalent) exists on GameState.

import type { GenderId } from '../characters';

export interface PlayerDraft {
  name: string;
  lastName: string;
  gender: GenderId;
  appearanceId: string;
}

export function isPlayerDraftComplete(draft: Partial<PlayerDraft>): draft is PlayerDraft {
  return (
    typeof draft.name === 'string' &&
    draft.name.trim().length > 0 &&
    typeof draft.lastName === 'string' &&
    draft.lastName.trim().length > 0 &&
    (draft.gender === 'male' || draft.gender === 'female') &&
    typeof draft.appearanceId === 'string' &&
    draft.appearanceId.length > 0
  );
}
