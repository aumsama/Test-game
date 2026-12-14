import { describe, expect, it } from 'vitest';
import { createNewGameState, SCHEMA_VERSION } from '../../src/state';

describe('new game state', () => {
  it('starts with the approved cash and loan principal (file 00)', () => {
    const s = createNewGameState(1);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.cashThb).toBe(50_000);
    expect(s.loanPrincipalThb).toBe(5_000_000);
    expect(s.day).toBe(1);
    expect(s.nextId).toBe(1);
    expect(s.player).toBeNull();
  });
});
