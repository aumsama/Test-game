import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import {
  INGREDIENT_OPTIONS,
  PACKAGING_OPTIONS,
  PRODUCTS,
  TOPPINGS,
  TOPPING_GRAMS_PER_CUP,
  getDlcPack,
  isToppingProduct,
  orderAddOnOf,
  productIdsOf,
  type Product,
} from '../../config';
import { content } from '../../content';
import {
  activeToppingIds,
  addOnOptionOf,
  checkUnlockMenu,
  ingredientComponentScore,
  isMenuUnlocked,
  menuUnlockCostThb,
  missingEquipmentFamilies,
  productAccessOf,
  productDlcIdOf,
  researchCoversAll,
  setBranchRecipe,
  setOrderAddOnOption,
  setToppingActive,
  toppingNeedsEquipment,
  unlockMenu,
  visibleProductIdsOf,
  wholesalePriceThb,
} from '../../engine';
import { readEntitlements, type BranchRecipe, type EntitlementState, type GameState } from '../../state';
import { CompanyMenuBadge } from '../components/CompanyMenuBadge';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { HelpTip } from '../components/HelpTip';
import { UnsavedMenuDialog } from '../components/UnsavedMenuDialog';
import { recipeMatchesSaved } from '../unsavedMenu';
import { ingredientImage, packagingImage, productImage } from '../imagePaths';

interface MenuRecipeScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  /** ตั้งราคาขาย opens Sell Price (AUM2-CHG-100; the market is entered from the ตลาด tab). */
  onGoPricing: () => void;
  /** Optional account entitlements override (defaults to local account entitlements, AUM2-CHG-194). */
  entitlements?: EntitlementState;
}

interface Draft {
  selectedOptions: Record<string, string>;
  boxResourceId: string | null;
  cupResourceId: string | null;
  bagResourceId: string | null;
}

/** One recipe slot on the card: an ingredient slot, the box or the bag (owner design 2026-11-28). */
interface Slot {
  key: string;
  label: string;
  /** Recipe amount shown while the slot is empty, e.g. "80 กรัม". */
  amount: string;
  options: { id: string; name: string; image: string; price: string; effect: string }[];
  value: string | null;
  set: (d: Draft, id: string) => Draft;
}

const BOXES = Object.values(PACKAGING_OPTIONS).filter((p) => p.category === 'box');
const CUPS = Object.values(PACKAGING_OPTIONS).filter((p) => p.category === 'cup');
const BAGS = Object.values(PACKAGING_OPTIONS).filter((p) => p.category === 'bag');

function draftFrom(recipe: BranchRecipe | undefined): Draft {
  return {
    selectedOptions: { ...(recipe?.selectedOptions ?? {}) },
    boxResourceId: recipe?.boxResourceId ?? null,
    cupResourceId: recipe?.cupResourceId ?? null,
    bagResourceId: recipe?.bagResourceId ?? null,
  };
}

function isComplete(product: Product, draft: Draft): boolean {
  return (
    product.recipeSlots.every((slot) => slot.allowedOptions.includes(draft.selectedOptions[slot.parentIngredientId] ?? '')) &&
    (!product.requiresBox || draft.boxResourceId != null) &&
    (!product.requiresCup || draft.cupResourceId != null) &&
    (!product.requiresBag || draft.bagResourceId != null)
  );
}

/** Menu and Recipe Setup (file 04): add the business's day-one menus and save one active recipe per menu. */
export function MenuRecipeScreen({ state, onStateChange, onBack, onGoPricing, entitlements }: MenuRecipeScreenProps) {
  const t = content.menu;
  const owned = entitlements ?? readEntitlements();
  const saved = state.branch.recipes;
  const visibleIds = visibleProductIdsOf(owned, state.branch.businessTypeId);
  // Keep any recipe already present in a loaded save visible even before Restore Purchases (AUM2-CHG-194).
  const PRODUCT_ORDER = productIdsOf(state.branch.businessTypeId).filter((id) => visibleIds.includes(id) || Boolean(saved[id]));
  const [added, setAdded] = useState<string[]>(() => PRODUCT_ORDER.filter((id) => saved[id]));
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(PRODUCT_ORDER.map((id) => [id, draftFrom(saved[id])])),
  );
  const [picking, setPicking] = useState(false);
  const [pendingExit, setPendingExit] = useState<'back' | 'pricing' | null>(null);
  // The menu picker starts below the header, so the player still sees the day, time and other status (Aum 2026-12-07).
  const screenRef = useRef<HTMLElement>(null);
  const [headerBottom, setHeaderBottom] = useState(0);
  useLayoutEffect(() => {
    if (!picking) return;
    const header = screenRef.current?.querySelector('.game-header');
    setHeaderBottom(header instanceof HTMLElement ? header.offsetTop + header.offsetHeight : 0);
  }, [picking]);
  const [slotPick, setSlotPick] = useState<{ productId: string; slotKey: string } | null>(null);
  const [unlocking, setUnlocking] = useState<string | null>(null);
  const dlcLocked = (id: string) => productAccessOf(owned, id) === 'locked';
  const locked = (id: string) => !isMenuUnlocked(state, state.branch, id);
  const addMenu = (id: string) => {
    setAdded((list) => PRODUCT_ORDER.filter((p) => p === id || list.includes(p)));
    // Bring the new menu card into view inside the scrolling frame.
    window.setTimeout(() => document.getElementById(`menu-${id}`)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 50);
  };

  const notAdded = PRODUCT_ORDER.filter((id) => !added.includes(id));
  const savedCount = PRODUCT_ORDER.filter((id) => saved[id]).length;
  const hasPendingEdits = added.some((id) => !recipeMatchesSaved(drafts[id], saved[id]));
  const navigate = (destination: 'back' | 'pricing') => {
    if (hasPendingEdits) setPendingExit(destination);
    else if (destination === 'back') onBack();
    else onGoPricing();
  };

  const update = (productId: string, change: (d: Draft) => Draft) =>
    setDrafts((all) => ({ ...all, [productId]: change(all[productId]) }));

  const save = (productId: string) => {
    const d = drafts[productId];
    const { state: next } = setBranchRecipe(state, productId, d.selectedOptions, {
      boxResourceId: d.boxResourceId,
      cupResourceId: d.cupResourceId,
      bagResourceId: d.bagResourceId,
    });
    onStateChange(next);
  };

  const pt = content.market;
  /**
   * Slot name in Thai (Aum 2026-12-07): the menu text's own name when it has one, otherwise the Thai name from the
   * ingredient table (the first allowed choice), so no raw English id is ever shown.
   */
  const slotLabel = (parentId: string, allowed: readonly string[]): string =>
    t.slotNames[parentId] ?? allowed.map((id) => INGREDIENT_OPTIONS[id]?.displayNameTh).find(Boolean) ?? parentId;
  const slotsOf = (product: Product, draft: Draft): Slot[] => [
    ...product.recipeSlots.map((slot) => ({
      key: slot.parentIngredientId,
      label: slotLabel(slot.parentIngredientId, slot.allowedOptions),
      amount: slot.displayUnit ? t.amount(slot.displayQuantity ?? slot.quantity, slot.displayUnit) : t.amount(slot.quantity, slot.unit),
      options: slot.allowedOptions.map((id) => ({
        id,
        name: INGREDIENT_OPTIONS[id]?.displayNameTh ?? id,
        image: ingredientImage(id),
        price: pt.pricePerUnit(wholesalePriceThb('ingredient', id, state.day, state.traits.PROC), INGREDIENT_OPTIONS[id]?.purchaseUnit ?? 'kg'),
        effect: t.tasty(ingredientComponentScore(id, slot.quantity)),
      })),
      value: draft.selectedOptions[slot.parentIngredientId] ?? null,
      set: (d: Draft, id: string) => ({ ...d, selectedOptions: { ...d.selectedOptions, [slot.parentIngredientId]: id } }),
    })),
    ...(product.requiresBox
      ? [{
          key: 'box',
          label: t.boxLabel,
          amount: t.onePiece,
          options: BOXES.map((p) => ({ id: p.resourceId, name: p.displayNameTh, image: packagingImage(p.resourceId), price: pt.pricePerUnit(wholesalePriceThb('packaging', p.resourceId, state.day), 'pack'), effect: t.appeal(p.preferenceBonus) })),
          value: draft.boxResourceId,
          set: (d: Draft, id: string) => ({ ...d, boxResourceId: id }),
        }]
      : []),
    ...(product.requiresCup
      ? [{
          key: 'cup',
          label: t.cupLabel,
          amount: t.onePiece,
          options: CUPS.map((p) => ({ id: p.resourceId, name: p.displayNameTh, image: packagingImage(p.resourceId), price: pt.pricePerUnit(wholesalePriceThb('packaging', p.resourceId, state.day), 'pack'), effect: t.appeal(p.preferenceBonus) })),
          value: draft.cupResourceId,
          set: (d: Draft, id: string) => ({ ...d, cupResourceId: id }),
        }]
      : []),
    ...(product.requiresBag
      ? [{
          key: 'bag',
          label: t.bagLabel,
          amount: t.onePiece,
          options: BAGS.map((p) => ({ id: p.resourceId, name: p.displayNameTh, image: packagingImage(p.resourceId), price: pt.pricePerUnit(wholesalePriceThb('packaging', p.resourceId, state.day), 'pack'), effect: t.appeal(p.preferenceBonus) })),
          value: draft.bagResourceId,
          set: (d: Draft, id: string) => ({ ...d, bagResourceId: id }),
        }]
      : []),
  ];

  const openSlot = slotPick
    ? slotsOf(PRODUCTS[slotPick.productId], drafts[slotPick.productId]).find((sl) => sl.key === slotPick.slotKey) ?? null
    : null;

  // Branch Topping Activation: shown for a business that sells topping menus (the smoothie shop, AUM2-CHG-124).
  const showToppings = productIdsOf(state.branch.businessTypeId ?? 'pork_skewer').some(isToppingProduct);
  // Order add-on: the sticky rice every Isan / Northern order comes with; the shop picks the rice (AUM2-CHG-156).
  const addOn = orderAddOnOf(state.branch.businessTypeId);
  const addOnPick = addOn ? addOnOptionOf(state.branch)?.optionId : null;

  return (
    <main ref={screenRef} className="screen screen--fixed screen--head screen--compact screen--menu">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} onBack={() => navigate('back')} backLabel={`‹ ${t.back}`} />

      <div className="scroll-frame">
        <CompanyMenuBadge state={state} kind="recipe" />
        {added.length === 0 ? <p className="text-label menu-empty">{t.empty}</p> : null}
        {added.map((productId) => {
          const product = PRODUCTS[productId];
          const draft = drafts[productId];
          const isSaved = recipeMatchesSaved(draft, saved[productId]);
          return (
            <section key={productId} id={`menu-${productId}`} className="menu-card">
              <header className="menu-card__head menu-card__head--thumb">
                <span className="menu-card__thumb">
                  <GameImage path={productImage(productId)} imageCode={productId} />
                </span>
                <span className="menu-card__title">{product.displayNameTh}</span>
                {locked(productId) ? (
                  <span className="menu-card__status menu-card__status--locked">{t.locked}</span>
                ) : (
                  <span className={`menu-card__status ${isSaved ? 'menu-card__status--saved' : ''}`}>
                    {isSaved ? t.saved : t.unsaved}
                  </span>
                )}
              </header>
              {(() => {
                const missing = missingEquipmentFamilies(state.branch, productId);
                return missing.length > 0 ? (
                  <p className="menu-card__missing">{t.missingEquipment(missing.map((f) => t.equipmentFamilyNames[f] ?? f).join(' และ'))}</p>
                ) : null;
              })()}

              <div className="recipe-row">
                {slotsOf(product, draft).map((slot, i) => {
                  const chosen = slot.options.find((o) => o.id === slot.value) ?? null;
                  return (
                    <Fragment key={slot.key}>
                      {i > 0 ? <span className="recipe-row__plus" aria-hidden>+</span> : null}
                      <button
                        type="button"
                        className="recipe-slot"
                        aria-label={`${slot.label}: ${chosen ? chosen.name : slot.amount}`}
                        onClick={() => setSlotPick({ productId, slotKey: slot.key })}
                      >
                        <span className={`recipe-slot__box ${chosen ? '' : 'recipe-slot__box--empty'}`}>
                          <span className="recipe-slot__img">
                            {chosen ? (
                              <GameImage path={chosen.image} imageCode={chosen.id} />
                            ) : (
                              <>
                                <span className="recipe-slot__plus" aria-hidden>+</span>
                                <span className="recipe-slot__amount">{slot.amount}</span>
                              </>
                            )}
                          </span>
                          <span className="recipe-slot__name">{chosen ? chosen.name : slot.label}</span>
                        </span>
                      </button>
                    </Fragment>
                  );
                })}
              </div>

              {locked(productId) ? (
                <button type="button" className="btn btn-primary btn--compact menu-card__save" onClick={() => setUnlocking(productId)}>
                  {t.lockedPrice(menuUnlockCostThb(state, productId) ?? 0)}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary btn--compact menu-card__save"
                  disabled={!isComplete(product, draft) || isSaved}
                  onClick={() => save(productId)}
                >
                  {t.saveRecipe}
                </button>
              )}
            </section>
          );
        })}
        {showToppings ? (
          <section className="menu-card topping-card" aria-label={t.toppingHeading}>
            <header className="menu-card__head">
              <span className="menu-card__title">{t.toppingHeading}</span>
            </header>
            <p className="text-label topping-card__note fin-withhelp">
              {t.toppingNote}
              <HelpTip title={t.toppingHeading} lines={t.toppingHelp(TOPPING_GRAMS_PER_CUP)} />
            </p>
            {TOPPINGS.map((top) => {
              const on = activeToppingIds(state.branch).includes(top.toppingId);
              const needsMachine = toppingNeedsEquipment(state.branch, top);
              return (
                <div key={top.toppingId} className="topping-row">
                  <span className="topping-row__img">
                    <GameImage path={ingredientImage(top.optionId)} imageCode={top.optionId} />
                  </span>
                  <span className="topping-row__text">
                    <span className="topping-row__name">{INGREDIENT_OPTIONS[top.optionId].displayNameTh}</span>
                    <span className="topping-row__sub">
                      {t.toppingSurcharge(top.surchargeThb)}
                      {on && needsMachine ? ` · ${t.toppingNeedsMachine}` : ''}
                    </span>
                  </span>
                  <button
                    type="button"
                    className={`btn ${on ? 'btn-secondary' : 'btn-primary'} btn--compact topping-row__btn`}
                    onClick={() => onStateChange(setToppingActive(state, top.toppingId, !on).state)}
                  >
                    {on ? t.toppingTurnOff : t.toppingTurnOn}
                  </button>
                </div>
              );
            })}
          </section>
        ) : null}
        {addOn ? (
          <section className="menu-card topping-card" aria-label={t.addOnHeading(addOn.nameTh)}>
            <header className="menu-card__head">
              <span className="menu-card__title">{t.addOnHeading(addOn.nameTh)}</span>
            </header>
            <p className="text-label topping-card__note">{t.addOnNote(addOn.gramsPerUnit, addOn.unitTh)}</p>
            {addOn.allowedOptions.map((id) => {
              const option = INGREDIENT_OPTIONS[id];
              const on = addOnPick === id;
              return (
                <div key={id} className="topping-row">
                  <span className="topping-row__img">
                    <GameImage path={ingredientImage(id)} imageCode={id} />
                  </span>
                  <span className="topping-row__text">
                    <span className="topping-row__name">{option.displayNameTh}</span>
                    <span className="topping-row__sub">{t.addOnPrice(option.stars, addOn.priceThbByStars[String(option.stars)] ?? 0, addOn.unitTh)}</span>
                  </span>
                  <button
                    type="button"
                    className={`btn ${on ? 'btn-secondary' : 'btn-primary'} btn--compact topping-row__btn`}
                    disabled={on}
                    onClick={() => onStateChange(setOrderAddOnOption(state, id).state)}
                  >
                    {on ? t.addOnInUse : t.addOnUse}
                  </button>
                </div>
              );
            })}
          </section>
        ) : null}
        {notAdded.length > 0 ? (
          <button type="button" className="menu-add" onClick={() => setPicking(true)}>
            + {t.addMenu}
          </button>
        ) : null}
      </div>

      <footer className="form-foot">
        {savedCount === 0 || hasPendingEdits ? (
          <p className="text-label menu-foot__note">{savedCount === 0 ? t.wholesaleBlocked : t.pendingRecipeNote}</p>
        ) : null}
        <button type="button" className="btn btn-primary" disabled={savedCount === 0} onClick={() => navigate('pricing')}>
          {t.goPricing}
        </button>
      </footer>

      {pendingExit ? (
        <UnsavedMenuDialog onStay={() => setPendingExit(null)} onDiscard={() => {
          const destination = pendingExit;
          setPendingExit(null);
          if (destination === 'back') onBack();
          else onGoPricing();
        }} />
      ) : null}

      {picking ? (
        <div className="modal-backdrop modal-backdrop--below-header" role="dialog" aria-modal style={{ top: headerBottom }}>
          <div className="modal-card">
            <h2 className="text-heading">{t.pickMenuTitle}</h2>
            <div className="menu-pick">
              {notAdded.map((id) => {
                const isDlcLocked = dlcLocked(id);
                const dlcId = isDlcLocked ? productDlcIdOf(id) : null;
                const packName = dlcId ? getDlcPack(dlcId)?.nameTh : undefined;
                return (
                  <button
                    key={id}
                    type="button"
                    disabled={isDlcLocked}
                    className={`choice-card menu-pick__card ${isDlcLocked ? 'choice-card--locked' : ''}`}
                    onClick={() => {
                      if (isDlcLocked) return;
                      setPicking(false);
                      if (locked(id)) setUnlocking(id);
                      else addMenu(id);
                    }}
                  >
                    <span className="menu-pick__img">
                      <GameImage path={productImage(id)} imageCode={id} />
                    </span>
                    <span className="menu-pick__text">
                      <span className="text-body">{PRODUCTS[id].displayNameTh}</span>
                      {isDlcLocked ? (
                        <span className="menu-pick__lock">{t.dlcPackLocked(packName)}</span>
                      ) : locked(id) ? (
                        <span className="menu-pick__lock">{t.lockedPrice(menuUnlockCostThb(state, id) ?? 0)}</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <button type="button" className="btn btn-secondary" onClick={() => setPicking(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {unlocking ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.unlockTitle(PRODUCTS[unlocking].displayNameTh)}</h2>
            <p className="text-body">
              {!state.company ? t.unlockForShop : researchCoversAll(state) ? t.unlockForCompany : t.unlockForBranch(state.branch.shopName ?? '')}
            </p>
            <div className="menu-unlock__actions">
              <button type="button" className="btn btn-secondary" onClick={() => setUnlocking(null)}>
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={checkUnlockMenu(state, unlocking) != null}
                onClick={() => {
                  const id = unlocking;
                  onStateChange(unlockMenu(state, id).state);
                  setUnlocking(null);
                  addMenu(id);
                }}
              >
                {checkUnlockMenu(state, unlocking) === 'cash' ? t.unlockNoCash : t.unlockConfirm(menuUnlockCostThb(state, unlocking) ?? 0)}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {slotPick && openSlot ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card slot-pick">
            <h2 className="slot-pick__title">{t.pickSlotTitle(PRODUCTS[slotPick.productId].displayNameTh, openSlot.label)}</h2>
            <div className="slot-pick__grid" role="radiogroup" aria-label={openSlot.label}>
              {openSlot.options.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={openSlot.value === o.id}
                  className={`slot-option ${openSlot.value === o.id ? 'slot-option--on' : ''}`}
                  onClick={() => {
                    update(slotPick.productId, (d) => openSlot.set(d, o.id));
                    setSlotPick(null);
                  }}
                >
                  <span className="slot-option__img">
                    <GameImage path={o.image} imageCode={o.id} />
                  </span>
                  <span className="slot-option__name">{o.name}</span>
                  <span className="slot-option__effect">{o.effect}</span>
                  <span className="slot-option__price">{o.price}</span>
                </button>
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn--compact" onClick={() => setSlotPick(null)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
