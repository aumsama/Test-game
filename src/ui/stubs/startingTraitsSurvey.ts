// TEMP-STUB: docs/01 Character Creation scoring matrix + docs/03 repayment preview table.
// Claude owns config/state persistence; UI uses this until setStartingTraits / loan-plan APIs exist.

export const TRAIT_IDS = [
  'FOOD',
  'PROC',
  'NEG',
  'END',
  'OPS',
  'SER',
  'MKT',
  'ADM',
  'LEAD',
] as const;

export type TraitId = (typeof TRAIT_IDS)[number];
export type ChoiceId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type QuestionId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

/** File 01 Scoring Matrix — Primary Trait per Choice. */
export const QUESTION_TRAIT_MATRIX: Record<QuestionId, Record<ChoiceId, TraitId>> = {
  1: { A: 'FOOD', B: 'PROC', C: 'NEG', D: 'SER', E: 'OPS', F: 'LEAD' },
  2: { A: 'FOOD', B: 'PROC', C: 'NEG', D: 'SER', E: 'ADM', F: 'MKT' },
  3: { A: 'FOOD', B: 'PROC', C: 'NEG', D: 'END', E: 'ADM', F: 'MKT' },
  4: { A: 'OPS', B: 'ADM', C: 'END', D: 'SER', E: 'LEAD', F: 'MKT' },
  5: { A: 'OPS', B: 'ADM', C: 'END', D: 'SER', E: 'MKT', F: 'LEAD' },
  6: { A: 'END', B: 'OPS', C: 'ADM', D: 'SER', E: 'NEG', F: 'LEAD' },
  7: { A: 'FOOD', B: 'PROC', C: 'MKT', D: 'END', E: 'OPS', F: 'LEAD' },
  8: { A: 'FOOD', B: 'PROC', C: 'NEG', D: 'SER', E: 'ADM', F: 'END' },
  9: { A: 'FOOD', B: 'PROC', C: 'NEG', D: 'MKT', E: 'OPS', F: 'LEAD' },
};

export type TraitScores = Record<TraitId, number>;
export type SurveyAnswers = Partial<Record<QuestionId, ChoiceId>>;

export function emptyTraitScores(): TraitScores {
  return {
    FOOD: 0,
    PROC: 0,
    NEG: 0,
    END: 0,
    OPS: 0,
    SER: 0,
    MKT: 0,
    ADM: 0,
    LEAD: 0,
  };
}

/** Scores from current answers only (file 01: backtracking removes old before adding new). */
export function scoresFromAnswers(answers: SurveyAnswers): TraitScores {
  const scores = emptyTraitScores();
  for (const question of [1, 2, 3, 4, 5, 6, 7, 8, 9] as QuestionId[]) {
    const choice = answers[question];
    if (!choice) continue;
    const trait = QUESTION_TRAIT_MATRIX[question][choice];
    scores[trait] += 1;
  }
  return scores;
}

export function traitForChoice(question: QuestionId, choice: ChoiceId): TraitId {
  return QUESTION_TRAIT_MATRIX[question][choice];
}

export function totalScore(scores: TraitScores): number {
  return TRAIT_IDS.reduce((sum, id) => sum + scores[id], 0);
}

export type HighlightMode = 'standout' | 'tied' | 'generalist';

export function highlightMode(scores: TraitScores): HighlightMode {
  if (TRAIT_IDS.every((id) => scores[id] === 1) && totalScore(scores) === 9) {
    return 'generalist';
  }
  const max = Math.max(...TRAIT_IDS.map((id) => scores[id]));
  const tops = TRAIT_IDS.filter((id) => scores[id] === max && max > 0);
  if (tops.length >= 3 && max >= 2) return 'tied';
  if (tops.length >= 2 && max >= 2) return 'tied';
  return 'standout';
}

export function rankedTraits(scores: TraitScores): TraitId[] {
  return [...TRAIT_IDS].sort((a, b) => {
    if (scores[b] !== scores[a]) return scores[b] - scores[a];
    return TRAIT_IDS.indexOf(a) - TRAIT_IDS.indexOf(b);
  });
}

/** docs/03 §1 Financial Pressure preview — display only until Claude config API exists. */
export const LOAN_PLAN_OPTIONS = [
  { years: 5, principalPerDayApprox: 2740, firstDayBurdenApprox: 4795 },
  { years: 10, principalPerDayApprox: 1370, firstDayBurdenApprox: 3425 },
  { years: 15, principalPerDayApprox: 913, firstDayBurdenApprox: 2968 },
  { years: 20, principalPerDayApprox: 685, firstDayBurdenApprox: 2740 },
] as const;

export type LoanPlanYears = (typeof LOAN_PLAN_OPTIONS)[number]['years'];
