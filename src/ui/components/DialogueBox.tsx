import { useLayoutEffect, useRef } from 'react';
import { content } from '../../content';

interface DialogueBoxProps {
  speaker?: string;
  body: string;
  hint?: string;
  onAdvance?: () => void;
}

/** Smallest text scale a card may shrink to so its text and tap hint fit the fixed card height. */
const MIN_FIT = 0.7;
const FIT_STEP = 0.03;

/**
 * Bottom dialogue panel — tap advances one beat (file 01 Opening Scene).
 * Every card has the same height (3 lines). The tap hint stays fixed at the right end of the
 * 3rd line whatever the text length; when a card's text does not fit, only that card's text shrinks.
 */
export function DialogueBox({ speaker, body, hint, onAdvance }: DialogueBoxProps) {
  const t = content;
  const bodyRef = useRef<HTMLDivElement>(null);
  const paragraphs = body.split(/\n{2,}/);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const fit = () => {
      let scale = 1;
      el.style.setProperty('--fit', '1');
      while (el.scrollHeight > el.clientHeight + 1 && scale > MIN_FIT) {
        scale = Math.max(MIN_FIT, scale - FIT_STEP);
        el.style.setProperty('--fit', scale.toFixed(2));
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [body, onAdvance]);

  return (
    <button
      type="button"
      className="dialogue-box"
      onClick={onAdvance}
      disabled={!onAdvance}
    >
      {speaker ? <div className="text-label dialogue-box__speaker">{speaker}</div> : null}
      <div ref={bodyRef} className="text-body dialogue-box__body">
        {onAdvance ? (
          <>
            {/* The spacer pushes the hint down to the card's last (3rd) line, where it always stays;
                text on that line wraps around it. */}
            <span className="dialogue-box__spacer" aria-hidden />
            <span className="dialogue-box__hint">{hint ?? t.opening.tapToContinue}</span>
          </>
        ) : null}
        {paragraphs.map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </div>
    </button>
  );
}
