// AUM2-CHG-211: prevent iOS Safari & Home Screen WebApp pinch/gesture zoom while keeping Decoration Mode canvas zoom intact.
import { describe, expect, it } from 'vitest';
import indexHtml from '../../index.html?raw';
import { lockPageZoom } from '../../src/ui/lockPageScroll';

type MockEvent = {
  target: unknown;
  touches?: { length: number };
  ctrlKey?: boolean;
  preventDefault: () => void;
};

function makeMockDocument() {
  const listeners = new Map<string, Set<(event: MockEvent) => void>>();
  return {
    addEventListener(type: string, fn: (event: MockEvent) => void) {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener(type: string, fn: (event: MockEvent) => void) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, init: { target?: unknown; touches?: number; ctrlKey?: boolean } = {}): boolean {
      let prevented = false;
      const event: MockEvent = {
        target: init.target ?? { closest: () => null },
        touches: init.touches != null ? { length: init.touches } : undefined,
        ctrlKey: init.ctrlKey,
        preventDefault: () => {
          prevented = true;
        },
      };
      for (const fn of listeners.get(type) ?? []) fn(event);
      return prevented;
    },
  };
}

describe('lockPageZoom & iOS Home Screen viewport lock (AUM2-CHG-211)', () => {
  it('blocks Safari gesture events, multi-touch pinch, and ctrl+wheel zoom across normal screens while leaving single-finger touches alone', () => {
    const doc = makeMockDocument();
    const cleanup = lockPageZoom(doc);
    const stageTarget = { closest: () => null };

    expect(doc.dispatch('gesturestart', { target: stageTarget })).toBe(true);
    expect(doc.dispatch('gesturechange', { target: stageTarget })).toBe(true);
    expect(doc.dispatch('gestureend', { target: stageTarget })).toBe(true);
    expect(doc.dispatch('touchstart', { target: stageTarget, touches: 2 })).toBe(true);
    expect(doc.dispatch('touchmove', { target: stageTarget, touches: 2 })).toBe(true);
    expect(doc.dispatch('wheel', { target: stageTarget, ctrlKey: true })).toBe(true);

    // Single-finger swipes/taps and normal wheel scrolls must pass through normally.
    expect(doc.dispatch('touchstart', { target: stageTarget, touches: 1 })).toBe(false);
    expect(doc.dispatch('touchmove', { target: stageTarget, touches: 1 })).toBe(false);
    expect(doc.dispatch('wheel', { target: stageTarget, ctrlKey: false })).toBe(false);

    cleanup();
    expect(doc.dispatch('gesturestart', { target: stageTarget })).toBe(false);
    expect(doc.dispatch('touchmove', { target: stageTarget, touches: 2 })).toBe(false);
  });

  it('preserves two-finger canvas pinch zoom inside Decoration Mode while still blocking Safari page gesture zoom', () => {
    const doc = makeMockDocument();
    const cleanup = lockPageZoom(doc);
    const editViewportTarget = {
      closest: (sel: string) => (sel.includes('.angled-shop--edit .angled-shop__viewport') ? {} : null),
    };

    // Decoration Mode canvas PointerEvent pinch must still receive multi-touch and ctrl+wheel.
    expect(doc.dispatch('touchstart', { target: editViewportTarget, touches: 2 })).toBe(false);
    expect(doc.dispatch('touchmove', { target: editViewportTarget, touches: 2 })).toBe(false);
    expect(doc.dispatch('wheel', { target: editViewportTarget, ctrlKey: true })).toBe(false);
    // Safari's page-level gesture* events must still be blocked so the browser viewport itself never zooms.
    expect(doc.dispatch('gesturestart', { target: editViewportTarget })).toBe(true);

    cleanup();
  });

  it('locks viewport scale and enables standalone iOS Home Screen meta tags in index.html', () => {
    expect(indexHtml).toContain('minimum-scale=1');
    expect(indexHtml).toContain('maximum-scale=1');
    expect(indexHtml).toContain('user-scalable=no');
    expect(indexHtml).toContain('viewport-fit=cover');
    expect(indexHtml).toContain('name="apple-mobile-web-app-capable" content="yes"');
    expect(indexHtml).toContain('name="apple-mobile-web-app-status-bar-style" content="black-translucent"');
  });
});
