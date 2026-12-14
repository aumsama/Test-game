import { useEffect, useMemo, useRef, useState } from 'react';
import { content } from '../../content';
import { FormHeader } from '../components/FormHeader';
import { characterImage, charactersForGender, figureFit, type GenderId } from '../characters';
import type { CSSProperties } from 'react';
import { preloadGameImages } from '../preloadImages';
import { isPlayerDraftComplete, type PlayerDraft } from '../stubs/playerDraft';
import { assetUrl } from '../assetUrl';

interface CharacterCreateScreenProps {
  onBack: () => void;
  onStartGame: (draft: PlayerDraft) => void;
}

/**
 * Character Create (AUM2-CHG-106, design approved by Aum 2026-11-30): gender buttons, one full-body character at a
 * time (swipe or arrows, counter N / total), name field, เริ่มเกม. The character on show is the one chosen.
 */
export function CharacterCreateScreen({ onBack, onStartGame }: CharacterCreateScreenProps) {
  const t = content.characterCreate;
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState<GenderId | null>(null);
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const options = useMemo(() => (gender ? charactersForGender(gender) : []), [gender]);
  const chosen = options[index];

  const slideWidth = () => (track.current?.firstElementChild as HTMLElement | null)?.offsetWidth || 1;
  const goTo = (i: number) => track.current?.scrollTo({ left: i * slideWidth(), behavior: 'smooth' });

  // A new gender starts again from its first character.
  useEffect(() => {
    if (track.current) track.current.scrollLeft = 0;
  }, [gender]);

  const draft: Partial<PlayerDraft> = {
    name: name.trim(),
    lastName: lastName.trim(),
    gender: gender ?? undefined,
    appearanceId: chosen?.appearanceId,
  };
  const canStart = isPlayerDraftComplete(draft);

  const pickGender = (g: GenderId) => {
    setGender(g);
    setIndex(0);
  };

  const start = () => {
    if (!isPlayerDraftComplete(draft)) return;
    // The opening scenes use poses 02–05 of the chosen character; fetch them now.
    preloadGameImages(([2, 3, 4, 5] as const).map((pose) => characterImage(draft.appearanceId, pose)));
    onStartGame(draft);
  };


  return (
    <main className="screen screen--fixed">
      <FormHeader title={t.heading} onBack={onBack} backLabel={t.back} />

      <section className="cc-card">
        <div className={`cc-gender ${gender ? 'cc-gender--picked' : ''}`} role="radiogroup" aria-label={t.genderLabel}>
          {(['male', 'female'] as const).map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={gender === g}
              className={`cc-gender__btn cc-gender__btn--${g} ${gender === g ? 'is-on' : ''}`}
              onClick={() => pickGender(g)}
            >
              {g === 'male' ? t.genderMale : t.genderFemale}
            </button>
          ))}
        </div>

        {/* First and last name on one row, the same as the co-founder page (AUM2-CHG-244). */}
        <div className="cofc-names">
          <label className="cc-name">
            <span className="cc-name__label">{t.nameLabel}</span>
            <input className="cc-name__input" type="text" value={name} maxLength={20} autoComplete="off" onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="cc-name">
            <span className="cc-name__label">{t.lastNameLabel}</span>
            <input className="cc-name__input" type="text" value={lastName} maxLength={20} autoComplete="off" onChange={(event) => setLastName(event.target.value)} />
          </label>
        </div>

        <div className={`cc-stage ${gender ? `cc-stage--${gender}` : ''}`}>
          <div className="cc-stage__floor" aria-hidden />
          {gender ? (
            <>
              <div
                className="cc-track"
                ref={track}
                onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / slideWidth()))}
              >
                {options.map((option, i) => (
                  <button
                    key={option.appearanceId}
                    type="button"
                    className={`cc-slide ${i === index ? 'is-on' : ''}`}
                    onClick={() => goTo(i)}
                    aria-label={`${i + 1} / ${options.length}`}
                  >
                    <img
                      src={assetUrl(characterImage(option.appearanceId, 1))}
                      alt=""
                      draggable={false}
                      decoding="async"
                      style={{ '--k': figureFit(option.appearanceId).k, '--b': figureFit(option.appearanceId).b } as CSSProperties}
                    />
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="cc-arrow cc-arrow--prev"
                disabled={index === 0}
                onClick={() => goTo(index - 1)}
                aria-label={t.previous}
              />
              <button
                type="button"
                className="cc-arrow cc-arrow--next"
                disabled={index >= options.length - 1}
                onClick={() => goTo(index + 1)}
                aria-label={t.next}
              />
              <div className="cc-count">
                <b>{index + 1}</b> / {options.length}
              </div>
            </>
          ) : (
            <p className="cc-empty">{t.pickGenderHint}</p>
          )}
        </div>
      </section>

      <div className="form-foot">
        <button type="button" className="btn btn-primary" disabled={!canStart} onClick={start}>
          {t.startGame}
        </button>
      </div>
    </main>
  );
}
