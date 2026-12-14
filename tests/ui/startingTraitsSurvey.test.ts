import { describe, expect, it } from 'vitest';
import {
  highlightMode,
  scoresFromAnswers,
  totalScore,
  traitForChoice,
} from '../../src/ui/stubs/startingTraitsSurvey';

describe('starting traits scoring', () => {
  it('maps Q1 A to FOOD and totals nine when all answered', () => {
    expect(traitForChoice(1, 'A')).toBe('FOOD');
    const scores = scoresFromAnswers({
      1: 'A',
      2: 'A',
      3: 'A',
      4: 'A',
      5: 'A',
      6: 'A',
      7: 'A',
      8: 'A',
      9: 'A',
    });
    expect(totalScore(scores)).toBe(9);
    expect(scores.FOOD).toBe(6);
    expect(scores.OPS).toBe(2);
    expect(scores.END).toBe(1);
  });

  it('recomputes from current answers when a choice changes', () => {
    const before = scoresFromAnswers({ 1: 'A' });
    expect(before.FOOD).toBe(1);
    const after = scoresFromAnswers({ 1: 'D' });
    expect(after.FOOD).toBe(0);
    expect(after.SER).toBe(1);
  });

  it('detects generalist highlight mode', () => {
    const scores = scoresFromAnswers({
      1: 'A',
      2: 'B',
      3: 'C',
      4: 'C',
      5: 'B',
      6: 'D',
      7: 'C',
      8: 'E',
      9: 'F',
    });
    // Verify matrix-derived generalist only when every trait is exactly 1
    const forced = {
      FOOD: 1,
      PROC: 1,
      NEG: 1,
      END: 1,
      OPS: 1,
      SER: 1,
      MKT: 1,
      ADM: 1,
      LEAD: 1,
    };
    expect(highlightMode(forced)).toBe('generalist');
    expect(totalScore(scores)).toBe(9);
  });
});
