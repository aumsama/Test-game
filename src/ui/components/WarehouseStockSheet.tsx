import { useLayoutEffect, useRef, useState } from 'react';
import { getIngredientOption, getPackagingOption } from '../../config';
import { content } from '../../content';
import { warehouseStacks, type StockRow } from '../../engine';
import type { GameState } from '../../state';
import { ingredientImage, packagingImage } from '../imagePaths';
import { GameImage } from './GameImage';
import { StockTodayCard } from './StockTodayCard';

/** Read-only look at the stock screen from the Wholesale Market: stock today, then the bag and the shop warehouse (Aum 2026-12-07). */
export function WarehouseStockSheet({ state, onClose }: { state: GameState; onClose: () => void }) {
  const t = content.storage;
  const m = content.market;
  const nameOf = (r: StockRow) => (r.kind === 'ingredient' ? getIngredientOption(r.id).displayNameTh : getPackagingOption(r.id).displayNameTh);
  const qtyOf = (r: StockRow) => {
    const egg = r.kind === 'ingredient' ? getIngredientOption(r.id).gramsPerDisplayUnit : undefined;
    return egg ? t.qty(Math.floor(r.quantity / egg + 1e-9), 'egg') : t.qty(r.quantity, r.unit);
  };
  const items = warehouseStacks(state);
  // The sheet starts right under the day, time and weather bar (Aum 2026-12-07).
  const backdropRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    const header = backdropRef.current?.parentElement?.querySelector('.game-header');
    if (!(header instanceof HTMLElement)) return;
    const parentTop = backdropRef.current?.parentElement?.getBoundingClientRect().top ?? 0;
    // Bottom edge of the last thing in the header (the day / time / weather bar), without the header's own padding.
    const last = header.lastElementChild instanceof HTMLElement ? header.lastElementChild : header;
    setTop(Math.round(last.getBoundingClientRect().bottom - parentTop));
  }, []);

  return (
    <div ref={backdropRef} className="modal-backdrop" role="dialog" aria-modal style={{ top, paddingTop: 0 }}>
      <div className="modal-card sheet-card sheet-card--compact stock-sheet">
        <StockTodayCard state={state} />
        <div className="sheet-card__scroll">
          {items.length === 0 ? (
            <p className="st-empty">{t.warehouseEmpty}</p>
          ) : (
            items.map((r) => (
              <div key={r.key} className="stock-line">
                <span className="market-row__img stock-line__img">
                  <GameImage path={r.kind === 'ingredient' ? ingredientImage(r.id) : packagingImage(r.id)} imageCode={r.id} />
                </span>
                <span className="stock-line__name">{nameOf(r)}</span>
                <b className="stock-line__qty">{qtyOf(r)}</b>
              </div>
            ))
          )}
        </div>
        <div className="footer-row">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {m.close}
          </button>
        </div>
      </div>
    </div>
  );
}
