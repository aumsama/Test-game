// AUM2-CHG-199: block right-click contextmenu, drag-out-to-desktop, and selection outside text inputs.
import { describe, expect, it } from 'vitest';
import { protectGameAssets } from '../../src/ui/lockPageScroll';

function makeMockDocument() {
  const listeners = new Map<string, Set<(event: { target: unknown; preventDefault: () => void }) => void>>();
  return {
    addEventListener(type: string, fn: (event: { target: unknown; preventDefault: () => void }) => void) {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener(type: string, fn: (event: { target: unknown; preventDefault: () => void }) => void) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, target: unknown): boolean {
      let prevented = false;
      const event = { target, preventDefault: () => { prevented = true; } };
      for (const fn of listeners.get(type) ?? []) fn(event);
      return prevented;
    },
  };
}

describe('protectGameAssets (AUM2-CHG-199)', () => {
  it('blocks contextmenu, dragstart, and selectstart on images and non-editable game surfaces', () => {
    const doc = makeMockDocument();
    const cleanup = protectGameAssets(doc);

    const imgTarget = { tagName: 'IMG', closest: () => null };
    const divTarget = { tagName: 'DIV', closest: () => null };

    expect(doc.dispatch('contextmenu', imgTarget)).toBe(true);
    expect(doc.dispatch('contextmenu', divTarget)).toBe(true);
    expect(doc.dispatch('dragstart', imgTarget)).toBe(true);
    expect(doc.dispatch('dragstart', divTarget)).toBe(true);
    expect(doc.dispatch('selectstart', imgTarget)).toBe(true);
    expect(doc.dispatch('selectstart', divTarget)).toBe(true);

    cleanup();
    expect(doc.dispatch('contextmenu', imgTarget)).toBe(false);
    expect(doc.dispatch('dragstart', imgTarget)).toBe(false);
  });

  it('allows contextmenu and text selection inside input, textarea, and contenteditable fields while still blocking dragstart', () => {
    const doc = makeMockDocument();
    const cleanup = protectGameAssets(doc);

    const inputTarget = { tagName: 'INPUT', closest: (sel: string) => (sel.includes('input') ? {} : null) };
    const textareaTarget = { tagName: 'TEXTAREA' };
    const editableTarget = { tagName: 'DIV', isContentEditable: true };

    expect(doc.dispatch('contextmenu', inputTarget)).toBe(false);
    expect(doc.dispatch('selectstart', inputTarget)).toBe(false);
    expect(doc.dispatch('contextmenu', textareaTarget)).toBe(false);
    expect(doc.dispatch('selectstart', textareaTarget)).toBe(false);
    expect(doc.dispatch('contextmenu', editableTarget)).toBe(false);
    expect(doc.dispatch('selectstart', editableTarget)).toBe(false);
    expect(doc.dispatch('dragstart', inputTarget)).toBe(true);

    cleanup();
  });
});
