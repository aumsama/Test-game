/**
 * The game screen must never move with a finger swipe (owner request, file 04 Screen fit).
 * A swipe is blocked unless it starts inside an element that can actually scroll in that
 * direction (province list, Decoration Mode pan, long screens on small phones, a dialogue
 * card's overflow).
 */
function canScroll(start: EventTarget | null, dx: number, dy: number): boolean {
  const horizontal = Math.abs(dx) > Math.abs(dy);
  let el = start instanceof Element ? start : null;
  while (el && el !== document.body) {
    const style = getComputedStyle(el);
    if (horizontal) {
      if (/(auto|scroll)/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1) {
        const atStart = el.scrollLeft <= 0;
        const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 1;
        if ((dx > 0 && !atStart) || (dx < 0 && !atEnd)) return true;
      }
    } else if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      // A finger moving down (dy > 0) scrolls the content back toward its top.
      if ((dy > 0 && !atTop) || (dy < 0 && !atBottom)) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function lockPageScroll(): void {
  let lastX = 0;
  let lastY = 0;
  document.addEventListener(
    'touchstart',
    (event) => {
      lastX = event.touches[0]?.clientX ?? 0;
      lastY = event.touches[0]?.clientY ?? 0;
    },
    { passive: true },
  );
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) return;
      const touch = event.touches[0];
      if (!touch) return;
      const dx = touch.clientX - lastX;
      const dy = touch.clientY - lastY;
      lastX = touch.clientX;
      lastY = touch.clientY;
      if (!canScroll(event.target, dx, dy)) event.preventDefault();
    },
    { passive: false },
  );
}

/**
 * Estimate active mobile software keyboard height from visualViewport (AUM2-CHG-206).
 * Ignores small (< 120 px) browser address-bar transitions so normal scrolling never adds empty space.
 */
export function computeKeyboardInsetPx(layoutHeight: number, viewportHeight: number, viewportOffsetTop = 0): number {
  const raw = Math.round(layoutHeight - viewportHeight - viewportOffsetTop);
  return raw >= 120 ? raw : 0;
}

function findVerticalScrollContainer(el: Element): HTMLElement | null {
  let cur = el.parentElement;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const style = getComputedStyle(cur);
    if (/(auto|scroll)/.test(style.overflowY) && cur.scrollHeight > cur.clientHeight + 1) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

/**
 * Keep the game header & outer page still when the phone keyboard opens (Aum 2026-12-07), while expanding internal
 * scroll room (`--kb-inset`) and scrolling ONLY the focused input's inner scroll container so the mobile keyboard
 * never covers what the player is typing (AUM2-CHG-206).
 */
export function keepPageStill(): void {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  const setInset = (px: number) => root.style.setProperty('--kb-inset', `${Math.max(0, px)}px`);

  const syncKeyboardAndReveal = () => {
    if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
    if (root.scrollTop !== 0) root.scrollTop = 0;
    if (document.body.scrollTop !== 0) document.body.scrollTop = 0;

    const active = document.activeElement;
    const editing = isEditableTarget(active);
    const vv = window.visualViewport;
    const inset = editing && vv ? computeKeyboardInsetPx(window.innerHeight, vv.height, vv.offsetTop) : 0;
    setInset(inset);

    if (editing && active instanceof HTMLElement) {
      const container = findVerticalScrollContainer(active);
      if (container) {
        const containerRect = container.getBoundingClientRect();
        const visibleBottom = vv ? vv.offsetTop + vv.height : window.innerHeight;
        const rect = active.getBoundingClientRect();
        const margin = 18;
        if (rect.bottom + margin > visibleBottom) {
          const maxShift = Math.max(0, rect.top - (containerRect.top + 8));
          const delta = Math.min(rect.bottom + margin - visibleBottom, maxShift);
          if (delta > 0) container.scrollTop += delta;
        }
      }
    }
  };

  window.addEventListener('scroll', syncKeyboardAndReveal, { passive: true });
  window.visualViewport?.addEventListener('resize', syncKeyboardAndReveal);
  window.visualViewport?.addEventListener('scroll', syncKeyboardAndReveal);
  // The keyboard slides in over a moment, so check again a few times after a text box gets focus.
  document.addEventListener('focusin', () => {
    for (const ms of [0, 100, 300, 600]) window.setTimeout(syncKeyboardAndReveal, ms);
  });
  document.addEventListener('focusout', () => {
    window.setTimeout(() => {
      if (!isEditableTarget(document.activeElement)) setInset(0);
    }, 120);
  });
}

type EventTargetLike = {
  addEventListener: (type: string, listener: (event: { target: unknown; preventDefault: () => void }) => void, options?: boolean) => void;
  removeEventListener: (type: string, listener: (event: { target: unknown; preventDefault: () => void }) => void, options?: boolean) => void;
};

function isEditableTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { closest?: (selector: string) => unknown; tagName?: string; isContentEditable?: boolean };
  if (typeof el.closest === 'function') {
    return el.closest('input, textarea, [contenteditable="true"]') != null;
  }
  const tag = typeof el.tagName === 'string' ? el.tagName.toUpperCase() : '';
  return tag === 'INPUT' || tag === 'TEXTAREA' || Boolean(el.isContentEditable);
}

/**
 * Prevent browser save-image context menus, drag-out-to-desktop, and accidental text/image selection across the game
 * while leaving text inputs (player name, shop name, search, ticker) fully usable (AUM2-CHG-199).
 */
export function protectGameAssets(target: EventTargetLike | null = typeof document !== 'undefined' ? (document as unknown as EventTargetLike) : null): () => void {
  if (!target) return () => {};
  const onContextMenu = (event: { target: unknown; preventDefault: () => void }) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
  };
  const onDragStart = (event: { target: unknown; preventDefault: () => void }) => {
    event.preventDefault();
  };
  const onSelectStart = (event: { target: unknown; preventDefault: () => void }) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
  };
  target.addEventListener('contextmenu', onContextMenu, true);
  target.addEventListener('dragstart', onDragStart, true);
  target.addEventListener('selectstart', onSelectStart, true);
  return () => {
    target.removeEventListener('contextmenu', onContextMenu, true);
    target.removeEventListener('dragstart', onDragStart, true);
    target.removeEventListener('selectstart', onSelectStart, true);
  };
}

type ZoomEventLike = {
  target: unknown;
  touches?: { length: number };
  ctrlKey?: boolean;
  preventDefault: () => void;
};

type ZoomEventTargetLike = {
  addEventListener: (
    type: string,
    listener: (event: ZoomEventLike) => void,
    options?: boolean | { passive?: boolean; capture?: boolean },
  ) => void;
  removeEventListener: (
    type: string,
    listener: (event: ZoomEventLike) => void,
    options?: boolean | { passive?: boolean; capture?: boolean },
  ) => void;
};

/** Decoration Mode canvas handles its own two-finger PointerEvent pinch zoom (AngledShopScene.tsx). */
function isInGamePinchTarget(target: unknown): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { closest?: (selector: string) => unknown };
  return typeof el.closest === 'function' && el.closest('.angled-shop--edit .angled-shop__viewport') != null;
}

/**
 * Prevent browser/iOS Home Screen pinch-to-zoom and Safari gesture zoom across the entire game (AUM2-CHG-211).
 * iOS Safari ignores `user-scalable=no` on pinch gestures unless `gesture*` and multi-touch events are prevented.
 * Leaves Decoration Mode's in-canvas PointerEvent pinch zoom (`.angled-shop--edit .angled-shop__viewport`) intact.
 */
export function lockPageZoom(
  target: ZoomEventTargetLike | null = typeof document !== 'undefined' ? (document as unknown as ZoomEventTargetLike) : null,
): () => void {
  if (!target) return () => {};
  const onGesture = (event: ZoomEventLike) => {
    event.preventDefault();
  };
  const onMultiTouch = (event: ZoomEventLike) => {
    if ((event.touches?.length ?? 0) > 1 && !isInGamePinchTarget(event.target)) {
      event.preventDefault();
    }
  };
  const onWheel = (event: ZoomEventLike) => {
    if (event.ctrlKey && !isInGamePinchTarget(event.target)) {
      event.preventDefault();
    }
  };
  const opts = { passive: false };
  target.addEventListener('gesturestart', onGesture, opts);
  target.addEventListener('gesturechange', onGesture, opts);
  target.addEventListener('gestureend', onGesture, opts);
  target.addEventListener('touchstart', onMultiTouch, opts);
  target.addEventListener('touchmove', onMultiTouch, opts);
  target.addEventListener('wheel', onWheel, opts);
  return () => {
    target.removeEventListener('gesturestart', onGesture, opts);
    target.removeEventListener('gesturechange', onGesture, opts);
    target.removeEventListener('gestureend', onGesture, opts);
    target.removeEventListener('touchstart', onMultiTouch, opts);
    target.removeEventListener('touchmove', onMultiTouch, opts);
    target.removeEventListener('wheel', onWheel, opts);
  };
}

