import type { ReactNode } from 'react';

interface FormHeaderProps {
  title: string;
  /** Small right-hand tag, e.g. "ข้อ 1 จาก 9". */
  tag?: string;
  /** 0–1; shows the progress bar when given. */
  progress?: number;
  /** Shows a back button at the left of the header. */
  onBack?: () => void;
  backLabel?: string;
  /** Extra fixed info under the title row, e.g. cash and bag chips. */
  children?: ReactNode;
}

/**
 * Compact one-row header (owner decision 2026-11-28): back, title and tag share one row.
 * Fixed screen header (owner design standard, file 04): it never scrolls; long screen
 * content scrolls inside its own frame below it.
 */
export function FormHeader({ title, tag, progress, onBack, backLabel, children }: FormHeaderProps) {
  return (
    <header className={`form-head ${onBack ? 'form-head--back' : ''}`}>
      <div className="form-head__row">
        {onBack ? (
          <button type="button" className="form-head__back" onClick={onBack}>
            ‹ {backLabel}
          </button>
        ) : (
          <span className="form-head__icon" aria-hidden />
        )}
        <h1 className="form-head__title">{title}</h1>
        {tag ? <span className="form-head__tag">{tag}</span> : null}
      </div>
      {children}
      {progress != null ? (
        <div className="progress-bar" aria-hidden>
          <div className="progress-bar__fill" style={{ width: `${progress * 100}%` }} />
        </div>
      ) : null}
    </header>
  );
}
