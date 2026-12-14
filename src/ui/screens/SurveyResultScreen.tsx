import { useState } from 'react';
import { content } from '../../content';
import { FormHeader } from '../components/FormHeader';
import { HelpTip } from '../components/HelpTip';
import {
  rankedTraits,
  type TraitId,
  type TraitScores,
} from '../stubs/startingTraitsSurvey';

interface SurveyResultScreenProps {
  scores: TraitScores;
  onReviewAnswers: () => void;
  onConfirmed: () => void;
}

function TraitMeter({ traitId, score }: { traitId: TraitId; score: number }) {
  const name = content.survey.traitNames[traitId];
  const dots = Array.from({ length: 10 }, (_, index) => index < score);
  return (
    <div className="trait-row">
      <div className="trait-row__head">
        <span className="trait-row__name">{name}</span>
        <span className="trait-row__score">{score}</span>
        <HelpTip title={name} lines={[content.survey.traitWhat[traitId], content.survey.traitDetails[traitId]]} />
      </div>
      <div className="trait-meter__row" aria-label={`${name} ${score}`}>
        {dots.map((filled, index) => (
          <span
            key={index}
            className={`trait-dot ${filled ? 'trait-dot--on' : ''}`}
            aria-hidden
          />
        ))}
      </div>
      <p className="trait-row__detail">{content.character.effects[traitId] ?? ''}</p>
    </div>
  );
}

export function SurveyResultScreen({
  scores,
  onReviewAnswers,
  onConfirmed,
}: SurveyResultScreenProps) {
  const t = content.survey;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const ranked = rankedTraits(scores);

  return (
    <main className="screen screen--fixed">
      <FormHeader title={t.resultTitle} />

      <section className="form-sheet">
        <div className="form-sheet__scroll">
          {ranked.map((id) => (
            <TraitMeter key={id} traitId={id} score={scores[id]} />
          ))}
        </div>
      </section>

      <footer className="form-foot">
        <div className="footer-row">
          <button type="button" className="btn btn-secondary" onClick={onReviewAnswers}>
            {t.reviewAnswers}
          </button>
          <button type="button" className="btn btn-primary" onClick={() => setConfirmOpen(true)}>
            {t.confirmContinue}
          </button>
        </div>
      </footer>

      {confirmOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.confirmTitle}</h2>
            <p className="text-body">{t.confirmBody}</p>
            <div className="footer-row">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmOpen(false)}
              >
                {t.confirmBack}
              </button>
              <button type="button" className="btn btn-primary" onClick={onConfirmed}>
                {t.confirmYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
