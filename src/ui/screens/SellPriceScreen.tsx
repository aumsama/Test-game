import { useState } from 'react';
import { DELIVERY_MARKUP_STEP_PCT, DELIVERY_MAX_MARKUP_PCT, PRODUCTS, productIdsOf } from '../../config';
import { content } from '../../content';
import { isMenuUnlocked, marketingOf, productPricingSummary, setDeliveryMarkup, setProductPrice } from '../../engine';
import type { GameState } from '../../state';
import { CompanyMenuBadge } from '../components/CompanyMenuBadge';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { UnsavedMenuDialog } from '../components/UnsavedMenuDialog';
import { priceHasPendingEdit, priceMatchesSaved, validPriceDraft } from '../unsavedMenu';
import { productImage } from '../imagePaths';

interface SellPriceScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Sell Price (file 04): costs from real stock, quality, reference price; the player types every SetPrice. */
export function SellPriceScreen({ state, onStateChange, onBack, onNext }: SellPriceScreenProps) {
  const t = content.pricing;
  // Menus not unlocked at this branch are left out (AUM2-CHG-149).
  const products = productIdsOf(state.branch.businessTypeId).filter((id) => state.branch.recipes[id] && isMenuUnlocked(state, state.branch, id));
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((id) => [id, state.branch.setPrices[id] != null ? String(state.branch.setPrices[id]) : ''])),
  );
  const [confirmBack, setConfirmBack] = useState(false);
  const deliveryMarkup = state.branch.deliveryMarkupPct ?? 0;
  const allSaved = products.length > 0 && products.every((id) => priceMatchesSaved(drafts[id] ?? '', state.branch.setPrices[id]));
  const hasPendingEdits = products.some((id) => priceHasPendingEdit(drafts[id] ?? '', state.branch.setPrices[id]));

  return (
    <main className="screen screen--fixed screen--head screen--pricing">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} onBack={() => hasPendingEdits ? setConfirmBack(true) : onBack()} backLabel={`‹ ${t.back}`} />

      <div className="scroll-frame">
        <CompanyMenuBadge state={state} kind="price" />
        {products.map((productId) => {
          const summary = productPricingSummary(state, productId);
          const text = drafts[productId] ?? '';
          const typed = Number(text);
          const valid = validPriceDraft(text);
          const saved = state.branch.setPrices[productId];
          const isSaved = priceMatchesSaved(text, saved);
          const money = (v: number | null) => (v == null ? '–' : t.baht(Math.round(v * 100) / 100));
          const profit = valid && summary.unitCostThb != null ? typed - summary.unitCostThb : null;
          return (
            <section key={productId} className="menu-card">
              <header className="menu-card__head menu-card__head--thumb">
                <span className="price-thumb">
                  <GameImage path={productImage(productId)} imageCode={productId} />
                </span>
                <span className="menu-card__title">{PRODUCTS[productId].displayNameTh}</span>
                <span className={`menu-card__status ${isSaved ? 'menu-card__status--saved' : ''}`}>
                  {isSaved ? t.saved : t.unsaved}
                </span>
              </header>
              <dl className="price-facts">
                <Fact label={t.ingredientCost} value={money(summary.ingredientCostThb)} muted={summary.ingredientCostThb == null} />
                <Fact label={PRODUCTS[productId].requiresCup ? t.packagingCostCup : t.packagingCost} value={money(summary.packagingCostThb)} muted={summary.packagingCostThb == null} />
                <Fact label={t.unitCost} value={money(summary.unitCostThb)} muted={summary.unitCostThb == null} strong />
                <Fact label={t.qualityScore} value={summary.finalFoodQualityScore.toLocaleString('th-TH')} />
                <Fact label={t.referencePrice} value={t.baht(summary.marketReferencePriceThb)} strong />
              </dl>
              {summary.unitCostThb == null ? <p className="price-note">{t.notComputable}</p> : null}
              <div className="price-entry">
                <label className="field">
                  <span className="text-label">{t.sellPriceUnit(content.business.unit[state.branch.businessTypeId] ?? 'ชุด')}</span>
                  <input
                    className="field-input"
                    inputMode="decimal"
                    value={text}
                    onChange={(e) => setDrafts((d) => ({ ...d, [productId]: e.target.value.replace(/[^0-9.]/g, '') }))}
                  />
                </label>
                <div className={`price-profit ${profit != null && profit < 0 ? 'price-profit--loss' : ''}`}>
                  <span>{t.profit}</span>
                  <span className="price-profit__value">
                    {profit == null ? '–' : t.baht(Math.round(profit * 100) / 100)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary menu-card__save"
                disabled={!valid || isSaved}
                onClick={() => onStateChange(setProductPrice(state, productId, typed).state)}
              >
                {t.savePrice}
              </button>
            </section>
          );
        })}
        {marketingOf(state).delivery ? (
        <section className="menu-card price-delivery">
          <header className="menu-card__head">
            <span className="menu-card__title">{t.deliveryHeading}</span>
          </header>
          <label className="field">
            <span className="text-label">{t.deliveryMarkup}</span>
            <div className="stepper">
              <button
                type="button"
                className="stepper__btn"
                aria-label="−"
                disabled={deliveryMarkup <= 0}
                onClick={() => onStateChange(setDeliveryMarkup(state, deliveryMarkup - DELIVERY_MARKUP_STEP_PCT).state)}
              >
                −
              </button>
              <span className="stepper__value">{t.deliveryMarkupValue(deliveryMarkup)}</span>
              <button
                type="button"
                className="stepper__btn"
                aria-label="+"
                disabled={deliveryMarkup >= DELIVERY_MAX_MARKUP_PCT}
                onClick={() => onStateChange(setDeliveryMarkup(state, deliveryMarkup + DELIVERY_MARKUP_STEP_PCT).state)}
              >
                +
              </button>
            </div>
          </label>
          <dl className="price-facts">
            {products
              .filter((id) => state.branch.setPrices[id] != null)
              .map((id) => (
                <div key={id} className="price-fact">
                  <dt>{PRODUCTS[id].displayNameTh}</dt>
                  <dd>{t.baht(Math.round((state.branch.setPrices[id] * (100 + deliveryMarkup)) / 100))}</dd>
                </div>
              ))}
          </dl>
        </section>
        ) : null}
      </div>

      <footer className="form-foot">
        {!allSaved ? <p className="text-label menu-foot__note">{t.goHoursBlocked}</p> : null}
        <button type="button" className="btn btn-primary" disabled={!allSaved} onClick={onNext}>
          {t.goHours}
        </button>
      </footer>
      {confirmBack ? <UnsavedMenuDialog onStay={() => setConfirmBack(false)} onDiscard={() => {
        setConfirmBack(false);
        onBack();
      }} /> : null}
    </main>
  );
}

function Fact({ label, value, muted, strong }: { label: string; value: string; muted?: boolean; strong?: boolean }) {
  return (
    <div className={`price-fact ${muted ? 'price-fact--muted' : ''} ${strong ? 'price-fact--strong' : ''}`}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
