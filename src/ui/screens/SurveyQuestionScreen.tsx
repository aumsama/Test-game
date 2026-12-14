import { content } from '../../content';
import { FormHeader } from '../components/FormHeader';
import {
  type ChoiceId,
  type QuestionId,
  type SurveyAnswers,
  traitForChoice,
} from '../stubs/startingTraitsSurvey';

const CHOICES: ChoiceId[] = ['A', 'B', 'C', 'D', 'E', 'F'];

interface SurveyQuestionScreenProps {
  question: QuestionId;
  answers: SurveyAnswers;
  onSelect: (question: QuestionId, choice: ChoiceId) => void;
  onNext: () => void;
  onBack?: () => void;
}

export function SurveyQuestionScreen({
  question,
  answers,
  onSelect,
  onNext,
  onBack,
}: SurveyQuestionScreenProps) {
  const t = content.survey;
  const selected = answers[question];
  const q = t.questions[question];
  const selectedTrait = selected ? traitForChoice(question, selected) : null;
  const primaryLabel =
    question === 9 && selected ? t.seeOverview : t.next;

  return (
    <main className="screen screen--fixed">
      <FormHeader
        title={t.formTitle}
        tag={t.questionOf(question, 9)}
        progress={question / 9}
      />

      <section className="form-sheet">
        {/* Keyed by question so each new question starts scrolled to the top. */}
        <div key={question} className="form-sheet__scroll">
          <div className="form-sheet__qhead">
            <span className="form-sheet__badge">{t.questionBadge(question)}</span>
          </div>
          {question >= 7 ? <p className="form-sheet__context">{t.boothContext}</p> : null}
          <h2 className="form-sheet__prompt">{q.prompt}</h2>

          <div className="form-options" role="radiogroup" aria-label={q.prompt}>
            {CHOICES.map((choiceId) => {
              const isOn = selected === choiceId;
              return (
                <button
                  key={choiceId}
                  type="button"
                  role="radio"
                  aria-checked={isOn}
                  className={`form-option ${isOn ? 'form-option--on' : ''}`}
                  onClick={() => onSelect(question, choiceId)}
                >
                  <span className="form-option__radio" aria-hidden />
                  <span className="form-option__text">{q.choices[choiceId]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="form-foot">
        <div className="form-foot__status" role="status">
          {selectedTrait ? (
            <span key={selectedTrait} className="feedback-pill">
              {t.traitNames[selectedTrait]} {t.feedbackPlus}
            </span>
          ) : null}
        </div>
        <div className="footer-row">
          {onBack ? (
            <button type="button" className="btn btn-secondary" onClick={onBack}>
              {t.back}
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selected}
            onClick={onNext}
          >
            {primaryLabel}
          </button>
        </div>
      </footer>
    </main>
  );
}
