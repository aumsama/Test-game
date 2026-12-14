import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { content } from '../../content';

interface HelpTipProps {
  /** Heading of the explanation box, normally the name of the card the button sits on. */
  title: string;
  /** One paragraph per entry. */
  lines: readonly string[];
}

/**
 * The shared "?" button (AUM2-CHG-234). Tapping it opens a game-drawn box that explains how the card's numbers are
 * worked out, so the card itself stays short. The box closes with its button, on Escape or on a tap outside it.
 */
export function HelpTip({ title, lines }: HelpTipProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="help-tip"
        aria-label={`${content.help.openLabel}: ${title}`}
        onClick={() => setOpen(true)}
      >
        ?
      </button>
      {open ? createPortal(
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-card sheet-card sheet-card--compact help-box">
            <h2 id={titleId} className="sheet-card__title help-box__title">
              <span className="help-box__mark" aria-hidden="true">?</span>
              {title}
            </h2>
            <div className="help-box__body">
              {lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <div className="footer-row">
              <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
                {content.help.close}
              </button>
            </div>
          </div>
        </div>,
        document.querySelector('.app-frame') ?? document.body,
      ) : null}
    </>
  );
}
