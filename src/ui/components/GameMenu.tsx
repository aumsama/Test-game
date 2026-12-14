import { createContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { content } from '../../content';
import type { CareerMenuSaveResult } from '../careerMenuSave';
import { GameImage } from './GameImage';

type MenuPage = 'menu' | 'settings' | 'exit';
interface GameMenuTrigger {
  open: (trigger: HTMLButtonElement) => void;
  expanded: boolean;
}

export const GameMenuContext = createContext<GameMenuTrigger | null>(null);

const MOTION_KEY = 'aum2.reduceMenuMotion';

function readMotionPreference(): boolean {
  try {
    return localStorage.getItem(MOTION_KEY) === 'true';
  } catch {
    return false;
  }
}

interface GameMenuProps {
  children: ReactNode;
  skillPointsWaiting: boolean;
  onCharacter: () => void;
  onCompany?: () => void;
  onSave?: () => Promise<CareerMenuSaveResult>;
  onExit: () => void;
}

export function GameMenu({ children, skillPointsWaiting, onCharacter, onCompany, onSave, onExit }: GameMenuProps) {
  const t = content.gameMenu;
  const [page, setPage] = useState<MenuPage | null>(null);
  const [reduceMotion, setReduceMotion] = useState(readMotionPreference);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<CareerMenuSaveResult | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const expanded = page !== null;
  const isSubpage = page === 'settings' || page === 'exit';

  useEffect(() => {
    if (page) {
      closeRef.current?.focus({ preventScroll: true });
    } else {
      triggerRef.current?.focus({ preventScroll: true });
      triggerRef.current = null;
    }
  }, [page]);

  const close = () => {
    if (!saving) setPage(null);
  };
  const open = (trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setResult(null);
    setPage('menu');
  };
  const go = (action: () => void) => {
    setPage(null);
    action();
  };
  const changeMotion = (checked: boolean) => {
    setReduceMotion(checked);
    try {
      localStorage.setItem(MOTION_KEY, String(checked));
    } catch {
      // The current tab can still honor the preference if storage is unavailable.
    }
  };
  const save = async (exit: boolean) => {
    if (!onSave || saving) return;
    setSaving(true);
    setResult(null);
    const outcome = await onSave().catch(() => 'failed' as const);
    setSaving(false);
    setResult(outcome);
    if (exit && outcome !== 'failed') go(onExit);
  };

  const status = saving ? t.saving : result === 'device' ? t.savedOnDevice
    : result === 'cloud' ? t.savedToCloud : result === 'failed' ? t.saveFailed : '';

  return (
    <div className={`app-frame game-menu-frame${expanded ? ' game-menu-frame--open' : ''}${reduceMotion ? ' game-menu-frame--reduced' : ''}`}>
      <GameMenuContext.Provider value={{ open, expanded }}>
        <div className="game-menu-stage" inert={expanded} aria-hidden={expanded || undefined}>{children}</div>
      </GameMenuContext.Provider>
      <button type="button" className="game-menu-scrim" aria-label={t.close} tabIndex={-1}
        aria-hidden="true" disabled={!expanded || saving} onClick={close} />
      <aside id="career-menu" className="game-menu-drawer" role="dialog" aria-modal={expanded || undefined}
        aria-labelledby="career-menu-title" aria-hidden={!expanded || undefined} inert={!expanded}
        onKeyDown={(event) => { if (event.key === 'Escape') close(); }}>
        <header className="game-menu-header">
          <h2 id="career-menu-title">{page === 'settings' ? t.settings : page === 'exit' ? t.exitTitle : t.heading}</h2>
          <button type="button" className="game-menu-close" ref={closeRef} disabled={saving}
            aria-label={isSubpage ? t.back : t.close}
            onClick={() => isSubpage ? setPage('menu') : close()}>
            <span aria-hidden="true">{isSubpage ? '‹' : '×'}</span>
          </button>
        </header>
        <div className="game-menu-body">
          {page === 'menu' ? (
            <>
              <div className="game-menu-group">
                <button type="button" className="game-menu-link" disabled={saving} onClick={() => go(onCharacter)}>
                  <GameImage path="ui/icons/icon_high_morale.webp" imageCode="icon_high_morale" className="game-menu-icon" />
                  <span>{t.character}</span>
                  {skillPointsWaiting ? <span className="game-menu-dot" role="img" aria-label={t.skillPoints} /> : null}
                </button>
                {onCompany ? (
                  <button type="button" className="game-menu-link" disabled={saving} onClick={() => go(onCompany)}>
                    <GameImage path="ui/icons/icon_org_chart.webp" imageCode="icon_org_chart" className="game-menu-icon" />
                    <span>{t.company}</span>
                  </button>
                ) : null}
                <button type="button" className="game-menu-link" disabled={saving} onClick={() => setPage('settings')}>
                  <span className="game-menu-icon game-menu-symbol" aria-hidden="true">⚙</span><span>{t.settings}</span>
                </button>
              </div>
              {onSave ? (
                <div className="game-menu-actions">
                  <p className={`game-menu-status${result === 'failed' ? ' game-menu-status--error' : ''}`} role="status">{status}</p>
                  <button type="button" className="btn btn-primary" disabled={saving} onClick={() => void save(false)}>{t.save}</button>
                  <button type="button" className="btn btn-secondary" disabled={saving}
                    onClick={() => { setResult(null); setPage('exit'); }}>{t.exit}</button>
                </div>
              ) : null}
            </>
          ) : page === 'settings' ? (
            <label className="game-menu-link game-menu-setting">
              <span>{t.reduceMotion}</span>
              <input type="checkbox" checked={reduceMotion} onChange={(event) => changeMotion(event.target.checked)} />
            </label>
          ) : page === 'exit' ? (
            <div className="game-menu-actions">
              <p className={`game-menu-status${result === 'failed' ? ' game-menu-status--error' : ''}`} role="status">{status}</p>
              <button type="button" className="btn btn-primary" disabled={saving} onClick={() => void save(true)}>{t.saveAndExit}</button>
              <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => setPage('menu')}>{t.cancel}</button>
            </div>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
