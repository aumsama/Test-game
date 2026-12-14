import { useContext } from 'react';
import { content } from '../../content';
import { progressOf } from '../../engine';
import type { GameState } from '../../state';
import { GameMenuContext } from './GameMenu';

const ITEMS = [
  { id: 'shop', icon: '🏠' },
  { id: 'market', icon: '🛒' },
  { id: 'storage', icon: '📦' },
  { id: 'finance', icon: '📊' },
  { id: 'more', icon: '☰' },
] as const;

type NavId = (typeof ITEMS)[number]['id'];

interface BottomNavProps {
  active?: NavId;
  onShop?: () => void;
  /** ตลาด opens the Wholesale Market (AUM2-CHG-100). */
  onMarket?: () => void;
  /** คลัง opens the stock screen (AUM2-CHG-089). */
  onStorage?: () => void;
  /** การเงิน opens the Finance screen (AUM2-CHG-095). */
  onFinance?: () => void;
  /** With the game state the เพิ่มเติม button shows a dot while skill points wait to be used. */
  state?: GameState;
}

/** The shared bottom navigation, with เพิ่มเติม opening the game menu. */
export function BottomNav({ active = 'shop', onShop, onMarket, onStorage, onFinance, state }: BottomNavProps) {
  const t = content.equipment;
  const menu = useContext(GameMenuContext);
  const handlers = { shop: onShop, market: onMarket, storage: onStorage, finance: onFinance };
  const pointsWaiting = state != null && progressOf(state).points > 0;
  return (
    <nav className="bottom-nav" aria-label="เมนูหลัก">
      {ITEMS.map((item) => {
        const isMore = item.id === 'more';
        const built = !isMore || menu !== null;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav__item ${item.id === active ? 'bottom-nav__item--active' : ''}`}
            disabled={!built}
            title={built ? undefined : t.navSoon}
            aria-haspopup={isMore && menu ? 'dialog' : undefined}
            aria-controls={isMore && menu ? 'career-menu' : undefined}
            aria-expanded={isMore && menu ? menu.expanded : undefined}
            onClick={isMore ? (event) => menu?.open(event.currentTarget) : handlers[item.id]}
          >
            <span aria-hidden="true" className="bottom-nav__icon">
              {item.icon}
              {item.id === 'more' && pointsWaiting ? <span className="bottom-nav__dot" /> : null}
            </span>
            <span>{t.nav[item.id]}</span>
          </button>
        );
      })}
    </nav>
  );
}
