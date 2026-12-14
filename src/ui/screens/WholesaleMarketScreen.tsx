import { useMemo, useState } from 'react';
import { INGREDIENT_CATEGORIES, INGREDIENT_CATEGORY_OF, INGREDIENT_OPTIONS, PACKAGING_OPTIONS, PRODUCTS, TOPPINGS, isToppingProduct, orderAddOnOf } from '../../config';
import { content } from '../../content';
import {
  addOnOptionOf,
  checkCheckout,
  checkoutCart,
  eventPackagingPricePct,
  eventPricePct,
  isIngredientUnavailable,
  lastWholesaleCart,
  marketPriceThb,
  menuStockFromWarehouse,
  regularPriceThb,
  seasonalFactorPct,
  wholesalePriceHistory,
  type CartLine,
} from '../../engine';
import type { GameState } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { GameHeader } from '../components/GameHeader';
import { PhoneOrderSheet } from '../components/PhoneOrderSheet';
import { phoneOrder } from '../../content/phoneOrder';
import { GameImage } from '../components/GameImage';
import { EventMarketBanner } from '../components/EventNews';
import { WarehouseStockSheet } from '../components/WarehouseStockSheet';
import { ingredientImage, packagingImage } from '../imagePaths';
import { matchesSupply, sortSupply, type StockFilter, type PriceSort } from '../supplyView';

interface WholesaleMarketScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  /** กลับ and ร้าน go back to Shop Overview (AUM2-CHG-100). */
  onExit: () => void;
  onStorage: () => void;
  onFinance: () => void;
  /** เพิ่มเติม in the Bottom Navigation: the character screen (AUM2-CHG-142). */
}

interface Item {
  kind: CartLine['kind'];
  id: string;
  name: string;
  unit: 'kg' | 'L' | 'pack' | 'tray';
}

const ALL_ITEMS: Item[] = [
  ...Object.values(INGREDIENT_OPTIONS).map((o) => ({
    kind: 'ingredient' as const,
    id: o.optionId,
    name: o.displayNameTh,
    unit: o.purchaseUnit,
  })),
  ...Object.values(PACKAGING_OPTIONS).map((o) => ({
    kind: 'packaging' as const,
    id: o.resourceId,
    name: o.displayNameTh,
    unit: 'pack' as const,
  })),
];

/** Sizes of one + or − tap on the list; the step button cycles through them. */
const STEP_SIZES = [1, 5, 10] as const;

const keyOf = (i: { kind: string; id: string }) => `${i.kind}:${i.id}`;
const imageOf = (i: { kind: string; id: string }) => (i.kind === 'ingredient' ? ingredientImage(i.id) : packagingImage(i.id));

/**
 * Items a business can use (AUM2-CHG-120): the ingredient options its menus allow and the packaging its menus
 * take (box / bag), so a pork shop does not list rice or chicken.
 */
function businessItems(businessTypeId: string): Item[] {
  const products = Object.values(PRODUCTS).filter((p) => p.businessTypeId === businessTypeId);
  const options = new Set(products.flatMap((p) => p.recipeSlots.flatMap((s) => s.allowedOptions)));
  // A business with topping menus (smoothie shop) also sells the topping ingredients (AUM2-CHG-124).
  if (products.some((p) => isToppingProduct(p.productId))) for (const top of TOPPINGS) options.add(top.optionId);
  // A business that sells sticky rice with every order also buys every sticky rice choice (Aum 2026-12-07).
  for (const id of orderAddOnOf(businessTypeId)?.allowedOptions ?? []) options.add(id);
  const categories = new Set<string>();
  for (const p of products) {
    if (p.requiresBox) categories.add('box');
    if (p.requiresBag) categories.add('bag');
    if (p.requiresCup) categories.add('cup');
  }
  return ALL_ITEMS.filter((i) =>
    i.kind === 'ingredient' ? options.has(i.id) : categories.has(PACKAGING_OPTIONS[i.id].category),
  );
}

/** IDs this shop actually buys: options and packaging in its saved recipes (file 02 filter "ของที่ร้านนี้ใช้"). */
function usedKeys(state: GameState): Set<string> {
  const keys = new Set<string>();
  for (const r of Object.values(state.branch.recipes)) {
    for (const optionId of Object.values(r.selectedOptions)) keys.add(`ingredient:${optionId}`);
    if (r.boxResourceId) keys.add(`packaging:${r.boxResourceId}`);
    if (r.cupResourceId) keys.add(`packaging:${r.cupResourceId}`);
    if (r.bagResourceId) keys.add(`packaging:${r.bagResourceId}`);
  }
  // Toppings switched on for the branch (AUM2-CHG-124).
  for (const id of state.branch.activeToppings ?? []) {
    const top = TOPPINGS.find((x) => x.toppingId === id);
    if (top) keys.add(`ingredient:${top.optionId}`);
  }
  // The sticky rice every order takes, as chosen on the menu screen (Aum 2026-12-07).
  const addOn = addOnOptionOf(state.branch);
  if (addOn) keys.add(`ingredient:${addOn.optionId}`);
  return keys;
}

/** Chips on the detail sheet: stars and fresh/dry for ingredients; appeal for packaging (file 04). */
function itemFacts(item: Item): { tone: 'star' | 'fresh' | 'dry' | 'appeal'; text: string }[] {
  const t = content.market;
  if (item.kind === 'packaging') return [{ tone: 'appeal', text: t.appeal(PACKAGING_OPTIONS[item.id].preferenceBonus) }];
  const o = INGREDIENT_OPTIONS[item.id];
  // No taste chip: taste depends on each menu's recipe amount, shown in the recipe picker (Aum, 2026-11-29).
  return [
    { tone: 'star', text: t.stars(o.stars) },
    { tone: o.storageClass, text: t.storage[o.storageClass] },
  ];
}

function stockLabel(state: GameState, item: Item): string {
  const t = content.market;
  if (item.kind === 'packaging') {
    const pieces = state.branch.packagingLots.filter((l) => l.resourceId === item.id).reduce((s, l) => s + l.pieces, 0);
    return t.have(pieces, 'pieces');
  }
  const qty = state.branch.ingredientLots.filter((l) => l.optionId === item.id).reduce((s, l) => s + l.quantity, 0);
  const egg = INGREDIENT_OPTIONS[item.id]?.gramsPerDisplayUnit;
  if (egg) return t.have(Math.floor(qty / egg + 1e-9), 'eggs');
  return t.have(Math.round((qty / 1000) * 100) / 100, item.unit === 'L' ? 'L' : 'kg');
}

/** Wholesale Market (file 04): filters, item detail with 7-day price history, one cart paid at once. */
export function WholesaleMarketScreen({ state, onStateChange, onExit, onStorage, onFinance }: WholesaleMarketScreenProps) {
  const t = content.market;
  const used = useMemo(() => usedKeys(state), [state]);
  // ของที่ร้านนี้ใช้ / ของธุรกิจนี้ / ดูทั้งหมด: the whole market only when asked (AUM2-CHG-156, Aum answer 10).
  const [filter, setFilter] = useState<'used' | 'business' | 'all'>(used.size > 0 ? 'used' : 'business');
  const [toolsOpen, setToolsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [priceSort, setPriceSort] = useState<PriceSort>('default');
  const filtersActive = query.trim() !== '' || stockFilter !== 'all' || priceSort !== 'default';
  const [stockOpen, setStockOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const morningOrder = state.branch.phoneOrderMorning?.day === state.day ? state.branch.phoneOrderMorning : undefined;
  const [detail, setDetail] = useState<Item | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  // How much one tap of + or − adds or takes away on the list (Aum 2026-12-07): 1, 5 or 10.
  const [step, setStep] = useState<(typeof STEP_SIZES)[number]>(1);
  const nextStep = () => setStep((s) => STEP_SIZES[(STEP_SIZES.indexOf(s) + 1) % STEP_SIZES.length]);

  const shopItems = useMemo(() => businessItems(state.branch.businessTypeId), [state.branch.businessTypeId]);
  const quantities = useMemo(() => {
    const result = new Map<string, number>();
    for (const lot of state.branch.ingredientLots) {
      const key = `ingredient:${lot.optionId}`;
      result.set(key, (result.get(key) ?? 0) + lot.quantity);
    }
    for (const lot of state.branch.packagingLots) {
      const key = `packaging:${lot.resourceId}`;
      result.set(key, (result.get(key) ?? 0) + lot.pieces);
    }
    return result;
  }, [state]);
  const limiting = useMemo(() => new Set(menuStockFromWarehouse(state).flatMap((menu) => menu.limit ? [keyOf(menu.limit)] : [])), [state]);
  const baseItems = filter === 'used' ? shopItems.filter((i) => used.has(keyOf(i))) : filter === 'business' ? shopItems : ALL_ITEMS;
  const items = baseItems.filter((item) => matchesSupply(item.name, query, stockFilter, quantities.get(keyOf(item)) ?? 0, limiting.has(keyOf(item))));
  // The whole market has over 200 ingredients, so it is split by category.
  const ingredientGroups =
    filter === 'all'
      ? INGREDIENT_CATEGORIES.map((c) => ({ label: c.nameTh, list: items.filter((i) => i.kind === 'ingredient' && INGREDIENT_CATEGORY_OF[i.id] === c.category) }))
      : [{ label: t.groupIngredients, list: items.filter((i) => i.kind === 'ingredient') }];
  const groups: { label: string; list: Item[] }[] = [
    ...ingredientGroups,
    { label: t.groupPackaging, list: items.filter((i) => i.kind === 'packaging') },
  ].filter((g) => g.list.length > 0).map((g) => ({ ...g, list: sortSupply(g.list, priceSort, (i) => marketPriceThb(state, i.kind, i.id)) }));

  // Today's price with the harvest season and events (AUM2-CHG-131).
  const price = (i: { kind: CartLine['kind']; id: string }) => marketPriceThb(state, i.kind, i.id);
  /** Event price change of one item in % (events may change only some supply categories). */
  const eventPctOf = (i: Item) => (i.kind === 'ingredient' ? eventPricePct(state, state.day, i.id) : eventPackagingPricePct(state));
  const harvest = (i: Item) => i.kind === 'ingredient' && seasonalFactorPct(INGREDIENT_OPTIONS[i.id].parentIngredientId, state.day) < 100;
  const offToday = (i: Item) => i.kind === 'ingredient' && isIngredientUnavailable(state, i.id);
  const itemOf = (line: CartLine) => ALL_ITEMS.find((i) => keyOf(i) === keyOf(line))!;

  const cartQty = (item: Item) => cart.find((l) => keyOf(l) === keyOf(item))?.quantity ?? 0;
  /** List steppers set the cart quantity directly; 0 takes the item out of the cart. */
  const setItemQty = (item: Item, qty: number) => {
    setCart((c) => {
      const found = c.find((l) => keyOf(l) === keyOf(item));
      if (qty <= 0) return c.filter((l) => l !== found);
      return found ? c.map((l) => (l === found ? { ...l, quantity: qty } : l)) : [...c, { kind: item.kind, id: item.id, quantity: qty }];
    });
    setNotice(null);
  };
  const setQty = (line: CartLine, qty: number) =>
    setCart((c) => (qty <= 0 ? c.filter((l) => l !== line) : c.map((l) => (l === line ? { ...l, quantity: qty } : l))));

  /** Last paid checkout (AUM2-CHG-101); items no longer sold are skipped. */
  const lastCart = useMemo(() => lastWholesaleCart(state).filter((l) => ALL_ITEMS.some((i) => keyOf(i) === keyOf(l))), [state]);
  const buyAgain = () => {
    setCart(lastCart.map((l) => ({ ...l })));
    setNotice({ ok: true, text: t.buyAgainDone });
    setCartOpen(true);
  };

  const check = checkCheckout(state, cart);
  const pay = () => {
    if (check.refusal === 'insufficient_cash') {
      setNotice({ ok: false, text: t.shortCash(check.totalThb - state.cashThb) });
      return;
    }
    if (check.refusal === 'bag_full') {
      setNotice({ ok: false, text: t.shortSlots(check.newSlots, check.freeSlots) });
      return;
    }
    if (check.refusal === 'unavailable') {
      setNotice({ ok: false, text: content.events.checkoutUnavailable });
      return;
    }
    if (check.refusal) return;
    onStateChange(checkoutCart(state, cart).state);
    setCart([]);
    setNotice({ ok: true, text: t.paid });
  };

  return (
    <main className="screen screen--fixed screen--head screen--compact wholesale-screen">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} onBack={onExit} backLabel={`‹ ${t.back}`} />
      <div className="segmented" role="tablist">
        {(['used', 'business', 'all'] as const).map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            className={`segmented__btn ${filter === f ? 'segmented__btn--on' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'used' ? t.filterUsed : f === 'business' ? t.filterBusiness : t.filterAll}
          </button>
        ))}
      </div>

      <div className="scroll-frame" key={filter}>
        <EventMarketBanner state={state} />
        <div className="supply-tools">
          <div className="supply-actions">
            <button type="button" className={`market-step supply-toggle${filtersActive ? ' supply-toggle--active' : ''}`} aria-expanded={toolsOpen} aria-controls="wholesale-filters" onClick={() => setToolsOpen((open) => !open)}>{t.searchFilters} {toolsOpen ? '▲' : '▼'}</button>
            <button type="button" className="market-step" onClick={() => setStockOpen(true)}>{t.checkStock}</button>
            <button type="button" className="market-step" aria-label={t.stepButton(step)} onClick={nextStep}>{t.stepCompact(step)}</button>
          </div>
          {toolsOpen && <div className="supply-panel" id="wholesale-filters">
            <input type="search" className="field-input supply-search" aria-label={t.search} placeholder={t.search} value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="supply-filters">
              <select className="field-input" aria-label={t.stockFilter} value={stockFilter} onChange={(e) => setStockFilter(e.target.value as StockFilter)}>
                <option value="all">{t.stockAll}</option>
                <option value="limiting">{t.stockLimiting}</option>
                <option value="empty">{t.stockEmpty}</option>
              </select>
              <select className="field-input" aria-label={t.priceSort} value={priceSort} onChange={(e) => setPriceSort(e.target.value as PriceSort)}>
                <option value="default">{t.sortDefault}</option>
                <option value="asc">{t.sortAsc}</option>
                <option value="desc">{t.sortDesc}</option>
              </select>
            </div>
            <button type="button" className="market-step supply-apply" onClick={() => setToolsOpen(false)}>{t.showProducts}</button>
          </div>}
        </div>
        {groups.length === 0 && <p className="st-empty">{t.noMatches}</p>}
        {groups.map((g) => (
          <section key={g.label} className="market-group">
            <h2 className="market-group__title">{g.label}</h2>
            {g.list.map((item) => {
              const qty = cartQty(item);
              const off = offToday(item);
              const changed = item.kind === 'ingredient' && (eventPctOf(item) !== 0 || harvest(item));
              return (
                <div key={keyOf(item)} className={`market-row ${qty > 0 ? 'market-row--in' : ''} ${off ? 'market-row--off' : ''}`}>
                  <button type="button" className="market-row__open" onClick={() => setDetail(item)}>
                    <span className="market-row__img">
                      <GameImage path={imageOf(item)} imageCode={item.id} />
                    </span>
                    <span className="market-row__text">
                      <span className="market-row__name">{item.name}</span>
                      <span className="market-row__have">{stockLabel(state, item)}</span>
                    </span>
                  </button>
                  <span className="market-row__buy">
                    {/* Price and any event tag share one line, so every row is the same height (Aum 2026-12-07). */}
                    <span className="market-row__priceline">
                      {off ? (
                        <span className="market-row__price ev-off">{content.events.unavailable}</span>
                      ) : (
                        <span className="market-row__price">
                          {changed ? <span className="ev-old">{regularPriceThb(item.kind, item.id, state.traits.PROC, state.day).toLocaleString('th-TH')}</span> : null}
                          {t.rowPrice(price(item), item.unit)}
                        </span>
                      )}
                      {!off && item.kind === 'ingredient' && eventPctOf(item) !== 0 ? (
                        <span className={`ev-tag ${eventPctOf(item) > 0 ? 'ev-tag--up' : 'ev-tag--down'}`}>
                          {eventPctOf(item) > 0 ? content.events.priceUp(eventPctOf(item)) : content.events.priceDown(-eventPctOf(item))}
                        </span>
                      ) : null}
                      {!off && harvest(item) ? <span className="ev-tag ev-tag--down">{content.events.harvest}</span> : null}
                    </span>
                    {off ? null : <Stepper value={qty} step={step} pastel onChange={(q) => setItemQty(item, q)} />}
                  </span>
                </div>
              );
            })}
          </section>
        ))}
      </div>

      <footer className="form-foot">
        {morningOrder && <p className="cart-notice cart-notice--ok">{phoneOrder.morning[morningOrder.status](morningOrder.totalThb)}</p>}
        {!state.company && <button type="button" className="btn btn-primary" onClick={() => setPhoneOpen(true)}>{phoneOrder.title}</button>}
        {cart.length > 0 && <div className="supply-total" aria-live="polite">
          <span>{t.total(check.totalThb)}</span>
          <span className={check.totalThb > state.cashThb ? 'supply-total--short' : ''}>{check.totalThb > state.cashThb ? t.shortCash(check.totalThb - state.cashThb) : t.cashAfter(state.cashThb - check.totalThb)}</span>
        </div>}
        <div className="footer-row">
          <button type="button" className="btn btn-primary" disabled={lastCart.length === 0} onClick={buyAgain}>
            {t.buyAgain}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setCartOpen(true)}>
            {t.cartButton(cart.length)}
          </button>
        </div>
      </footer>
      <BottomNav active="market" onShop={onExit} onStorage={onStorage} onFinance={onFinance} state={state} />

      {stockOpen ? <WarehouseStockSheet state={state} onClose={() => setStockOpen(false)} /> : null}
      {phoneOpen ? <PhoneOrderSheet state={state} onChange={onStateChange} onClose={() => setPhoneOpen(false)} /> : null}

      {detail ? (
        <ItemDetail
          item={detail}
          today={state.day}
          todayPriceThb={price(detail)}
          stock={stockLabel(state, detail)}
          onClose={() => setDetail(null)}
        />
      ) : null}

      {cartOpen ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{t.cartTitle}</h2>
            <div className="sheet-card__scroll">
              {cart.length === 0 ? <p className="text-label">{t.cartEmpty}</p> : null}
              {cart.map((line) => {
                const item = itemOf(line);
                return (
                  <div key={keyOf(line)} className="cart-line">
                    <span className="cart-line__img">
                      <GameImage path={imageOf(item)} imageCode={item.id} />
                    </span>
                    <span className="cart-line__text">
                      <span className="cart-line__name">{item.name}</span>
                      <span className="cart-line__unit">{t.pricePerUnit(price(line), item.unit)}</span>
                    </span>
                    <Stepper value={line.quantity} onChange={(q) => setQty(line, q)} />
                    <span className="cart-line__end">
                      <span className="cart-line__sum">{t.lineTotal(price(line) * line.quantity)}</span>
                      <button type="button" className="link-btn" onClick={() => setQty(line, 0)}>
                        {t.remove}
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="cart-total">{t.total(check.totalThb)}</p>
            {check.refusal && check.refusal !== 'empty' ? <p className="cart-notice">{check.refusal === 'insufficient_cash' ? t.shortCash(check.totalThb - state.cashThb) : check.refusal === 'bag_full' ? t.shortSlots(check.newSlots, check.freeSlots) : content.events.checkoutUnavailable}</p> : null}
            {notice && (!check.refusal || check.refusal === 'empty') ? <p className={`cart-notice ${notice.ok ? 'cart-notice--ok' : ''}`}>{notice.text}</p> : null}
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => { setCartOpen(false); setNotice(null); }}>
                {t.close}
              </button>
              <button type="button" className="btn btn-primary" disabled={check.refusal != null} onClick={pay}>
                {t.pay}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Stepper({
  value,
  onChange,
  min = 0,
  step = 1,
  pastel = false,
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  step?: number;
  pastel?: boolean;
}) {
  return (
    <div className={`stepper ${pastel ? 'stepper--pastel' : ''}`}>
      <button type="button" className="stepper__btn" aria-label="−" disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
        −
      </button>
      <span className="stepper__value">{value.toLocaleString('th-TH')}</span>
      <button type="button" className="stepper__btn" aria-label="+" onClick={() => onChange(value + step)}>
        +
      </button>
    </div>
  );
}

function ItemDetail({
  item,
  today,
  todayPriceThb,
  stock,
  onClose,
}: {
  item: Item;
  today: number;
  todayPriceThb: number;
  stock: string;
  onClose: () => void;
}) {
  const t = content.market;
  const description = t.descriptions[item.id];
  // Past days carry the harvest season; today also carries today's events and PROC (AUM2-CHG-131).
  const history = wholesalePriceHistory(item.kind, item.id, today).map((p) => (p.day === today ? { ...p, priceThb: todayPriceThb } : p));
  const todayPrice = todayPriceThb;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal>
      <div className="modal-card sheet-card sheet-card--compact">
        <div className="sheet-card__scroll">
          <div className="detail-top detail-card">
            <div className="detail-hero">
              <GameImage path={imageOf(item)} imageCode={item.id} />
            </div>
            <div className="detail-top__text">
              <h2 className="detail-top__name">{item.name}</h2>
              <span className="detail-card__price">
                <small>{t.priceToday}</small>
                <b>{todayPrice.toLocaleString('th-TH')}</b>
                <small>{t.perUnit(item.unit)}</small>
              </span>
              <span className="detail-card__have">{stock}</span>
            </div>
          </div>
          <div className="detail-facts">
            {itemFacts(item).map((f) => (
              <span key={f.tone} className={`detail-fact detail-fact--${f.tone}`}>
                {f.tone === 'star' ? <i>{f.text}</i> : f.text}
              </span>
            ))}
          </div>
          {description ? <p className="detail-desc">{description}</p> : null}
          <h3 className="detail-sub">{t.priceHistory}</h3>
          <PriceChart points={history} />
        </div>
        <div className="footer-row">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/** 7-day price line; a flat V1 history draws a level line at today's price. */
function PriceChart({ points }: { points: { day: number; priceThb: number }[] }) {
  const t = content.market;
  const W = 300;
  const H = 84;
  const padX = 28;
  const top = 18;
  const bottom = 20;
  const prices = points.map((p) => p.priceThb);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const span = hi - lo || Math.max(1, hi * 0.2);
  const base = hi === lo ? lo - span / 2 : lo;
  const slots = 7;
  const x = (i: number) => padX + (i * (W - padX * 2)) / (slots - 1);
  const y = (v: number) => top + (1 - (v - base) / span) * (H - top - bottom);
  const path = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p.priceThb).toFixed(1)}`).join(' ');
  const last = points[points.length - 1];
  return (
    <svg className="price-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={t.priceHistory}>
      <line x1={padX} x2={W - padX} y1={H - bottom} y2={H - bottom} className="price-chart__axis" />
      {points.length > 1 ? <path d={path} className="price-chart__line" /> : null}
      {points.map((p, i) => (
        <g key={p.day}>
          <circle cx={x(i)} cy={y(p.priceThb)} r={i === points.length - 1 ? 5 : 3.5} className="price-chart__dot" />
          <text x={x(i)} y={H - 5} className="price-chart__day">
            {t.dayLabel(p.day)}
          </text>
        </g>
      ))}
      <text x={x(points.length - 1)} y={y(last.priceThb) - 10} className="price-chart__value">
        {last.priceThb.toLocaleString('th-TH')}
      </text>
    </svg>
  );
}
