import { useRef, useState } from 'react';

export interface DragSliderProps {
  /** Minimum value (inclusive). */
  min: number;
  /** Maximum value (inclusive). */
  max: number;
  /** Step increment (e.g. 0.01 for 2-decimal percentages, 1 for discrete indices, 10_000 for THB). */
  step?: number;
  /** Current value. */
  value: number;
  /** Called continuously while dragging the thumb (never on track click/tap). */
  onChange: (value: number) => void;
  /** Accessible label for screen readers. */
  ariaLabel: string;
  /** Optional left/right boundary labels shown under the track. */
  minLabel?: string;
  maxLabel?: string;
  /** Optional visual color tone of the active fill bar and thumb. */
  tone?: 'blue' | 'green';
  /** Disable dragging when no valid range exists. */
  disabled?: boolean;
  /** Optional formatted string for aria-valuetext. */
  valueText?: string;
}

function decimalsOf(step: number): number {
  const s = String(step);
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

function snapValue(raw: number, min: number, max: number, step: number): number {
  if (max <= min) return min;
  const clamped = Math.max(min, Math.min(max, raw));
  if (step <= 0) return clamped;
  const dec = decimalsOf(step);
  const factor = Math.pow(10, dec);
  const steps = Math.round((clamped - min) / step);
  const snapped = min + steps * step;
  const rounded = Math.round(snapped * factor) / factor;
  return Math.max(min, Math.min(max, rounded));
}

/**
 * Standard game drag-only slider (AUM2-CHG-193, Aum 2026-12-09).
 * Requires pressing and holding the thumb handle with finger or mouse to drag; tapping/clicking the track
 * intentionally does NOT jump the value so vertical scrolling on mobile never triggers accidental changes.
 * Pulling slightly away vertically while holding slows sensitivity 4x for exact 0.01 fine tuning.
 */
export function DragSlider({
  min,
  max,
  step = 0.01,
  value,
  onChange,
  ariaLabel,
  minLabel,
  maxLabel,
  tone = 'blue',
  disabled = false,
  valueText,
}: DragSliderProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startVal: number;
    lastX: number;
    accVal: number;
    width: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);

  const span = Math.max(0, max - min);
  const safeVal = Math.max(min, Math.min(max, value));
  const pct = span > 0 ? Math.max(0, Math.min(100, ((safeVal - min) / span) * 100)) : 0;
  const isDisabled = disabled || span <= 0;

  const handleThumbPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const width = trackRef.current?.getBoundingClientRect().width ?? 0;
    if (width <= 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startVal: safeVal,
      lastX: e.clientX,
      accVal: safeVal,
      width,
    };
    setDragging(true);
  };

  const handleThumbPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    e.preventDefault();
    const dx = e.clientX - d.lastX;
    d.lastX = e.clientX;
    const fine = Math.abs(e.clientY - d.startY) >= 36;
    const speed = fine ? 0.25 : 1;
    d.accVal = Math.max(min, Math.min(max, d.accVal + (dx / d.width) * span * speed));
    const next = snapValue(d.accVal, min, max, step);
    if (next !== safeVal) onChange(next);
  };

  const handleThumbPointerEnd = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore release failure if pointer already lifted
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    let next: number | null = null;
    const bigStep = step * 10;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = snapValue(safeVal + step, min, max, step);
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = snapValue(safeVal - step, min, max, step);
    else if (e.key === 'PageUp') next = snapValue(safeVal + bigStep, min, max, step);
    else if (e.key === 'PageDown') next = snapValue(safeVal - bigStep, min, max, step);
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    if (next != null) {
      e.preventDefault();
      if (next !== safeVal) onChange(next);
    }
  };

  return (
    <div className={`ds ${tone === 'green' ? 'ds--green' : ''} ${isDisabled ? 'ds--disabled' : ''}`}>
      <div className="ds__rail" ref={trackRef}>
        <div className="ds__track" aria-hidden="true">
          <div className="ds__fill" style={{ width: `${pct}%` }} />
        </div>
        <button
          type="button"
          role="slider"
          className={`ds__thumb ${dragging ? 'ds__thumb--drag' : ''}`}
          style={{ left: `${pct}%` }}
          aria-label={ariaLabel}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={safeVal}
          aria-valuetext={valueText}
          aria-disabled={isDisabled}
          disabled={isDisabled}
          onPointerDown={handleThumbPointerDown}
          onPointerMove={handleThumbPointerMove}
          onPointerUp={handleThumbPointerEnd}
          onPointerCancel={handleThumbPointerEnd}
          onKeyDown={handleKeyDown}
        >
          <span className="ds__grip" aria-hidden="true" />
        </button>
      </div>
      {minLabel || maxLabel ? (
        <div className="ds__ends">
          <span>{minLabel ?? ''}</span>
          <span>{maxLabel ?? ''}</span>
        </div>
      ) : null}
    </div>
  );
}
