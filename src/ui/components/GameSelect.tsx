import { useEffect, useRef, useState } from 'react';

export interface GameSelectOption<T extends string> {
  value: T;
  label: string;
  /** Second, smaller line under the label. */
  sub?: string;
  /** Picture shown in a tile at the left of the row (asset url). */
  icon?: string;
}

interface GameSelectProps<T extends string> {
  value: T;
  options: readonly GameSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
}

function Row<T extends string>({ o }: { o: GameSelectOption<T> }) {
  return (
    <>
      {o.icon ? (
        <span className="gsel__tile" aria-hidden="true">
          <img src={o.icon} alt="" draggable={false} />
        </span>
      ) : null}
      <span className="gsel__text">
        <b>{o.label}</b>
        {o.sub ? <small>{o.sub}</small> : null}
      </span>
    </>
  );
}

/**
 * The game's own drop-down (AUM2-CHG-233): a card-like button that opens a list drawn by the game, never the browser's
 * picker. The list opens under the button, scrolls inside its own frame, and closes on a pick, on Escape or on a tap outside.
 */
export function GameSelect<T extends string>({ value, options, onChange, ariaLabel }: GameSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    // Bring the opened list into view inside whatever scrolls around it.
    rootRef.current?.querySelector('.gsel__list')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  return (
    <div className={`gsel ${open ? 'gsel--open' : ''}`} ref={rootRef}>
      <button type="button" className="gsel__btn" aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel} onClick={() => setOpen(!open)}>
        {current ? <Row o={current} /> : null}
        <span className="gsel__arrow" aria-hidden="true" />
      </button>
      {open ? (
        <ul className="gsel__list" role="listbox" aria-label={ariaLabel}>
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                className={`gsel__opt ${o.value === value ? 'gsel__opt--on' : ''}`}
                onClick={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                <Row o={o} />
                {o.value === value ? <span className="gsel__check" aria-hidden="true">✓</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
