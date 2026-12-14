import { getIngredientOption, getPackagingOption, getProduct } from '../../config';
import { content } from '../../content';
import { menuStockFromWarehouse } from '../../engine';
import type { GameState } from '../../state';

/** "สต็อกวันนี้": whole sets each saved menu can make from warehouse stock and what runs out first (stock screen and market). */
export function StockTodayCard({ state }: { state: GameState }) {
  const t = content.storage;
  const menus = menuStockFromWarehouse(state);
  if (menus.length === 0) return null;
  const nameOf = (r: { kind: string; id: string }) =>
    r.kind === 'ingredient' ? getIngredientOption(r.id).displayNameTh : getPackagingOption(r.id).displayNameTh;
  return (
    <section className="info-card st-can">
      <h2 className="info-card__title">{t.canSellHeading}</h2>
      <ul className="sum-list">
        {menus.map((m) => (
          <li key={m.productId} className="st-can__item">
            <div className="sum-row">
              <span>{getProduct(m.productId).displayNameTh}</span>
              <b>{t.sets(m.sets, content.business.unit[state.branch.businessTypeId])}</b>
            </div>
            {m.limit ? (
              <div className="sum-row st-sub">
                <span>{t.runsOutFirst}</span>
                <b>{nameOf(m.limit)}</b>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
