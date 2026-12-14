import { useLayoutEffect, useRef, useState } from 'react';
import { businessOf, getIngredientOption, getPackagingOption, getProduct, sellsDineIn } from '../../config';
import { content } from '../../content';
import { phoneOrder as t } from '../../content/phoneOrder';
import { branchNumber } from '../../engine/branches';
import { canPhoneOrder, confirmPhoneOrder, lastPhoneOrder, phoneOrderAddOns, phoneOrderMenus, quotePhoneOrder, savePhoneOrderSchedule, type PhoneAddOnPlan, type PhoneOrderItem, type PhonePlan } from '../../engine/phoneOrder';
import type { GameState } from '../../state';
import { ingredientImage, packagingImage, productImage } from '../imagePaths';
import { GameImage } from './GameImage';

function itemUnits(item: PhoneOrderItem) {
  if (item.kind === 'packaging') return {
    name: getPackagingOption(item.id).displayNameTh,
    amount: (value: number) => t.amount(value, 'ชิ้น'), unit: 'แพ็ก', recipeUnit: 'ชิ้น',
  };
  const option = getIngredientOption(item.id);
  const egg = option.gramsPerDisplayUnit;
  const liquid = option.recipeUnit === 'ml';
  return {
    name: option.displayNameTh,
    amount: (value: number) => t.amount(value / (egg ?? 1000), egg ? 'ฟอง' : liquid ? 'ลิตร' : 'กก.'),
    unit: option.purchaseUnit === 'tray' ? 'ถาด' : liquid ? 'ลิตร' : 'กก.',
    recipeUnit: liquid ? 'มล.' : 'กรัม',
  };
}

type Stage = 'plan' | 'review' | 'payment';
const stages = ['plan', 'review', 'payment'] as const;
const keyOf = (item: PhoneOrderItem) => (item.kind === 'ingredient' ? 'ing:' : 'pkg:') + item.id;

export function PhoneOrderSheet({ state, onChange, onClose }: {
  state: GameState; onChange: (state: GameState) => void; onClose: () => void;
}) {
  const schedule = state.branch.scheduledPhoneOrder;
  const morning = state.branch.phoneOrderMorning?.day === state.day ? state.branch.phoneOrderMorning : undefined;
  const [plan, setPlan] = useState<PhonePlan>(() => schedule?.plan ?? (lastPhoneOrder(state)?.plan as PhonePlan | undefined) ?? {});
  const [addOns, setAddOns] = useState<PhoneAddOnPlan>(() => schedule?.addOns ?? (lastPhoneOrder(state)?.addOns as PhoneAddOnPlan | undefined) ?? {});
  const [stage, setStage] = useState<Stage>('plan');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<string[]>(() => schedule?.excluded ?? []);
  const [repeat, setRepeat] = useState(() => Boolean(schedule));
  const [scheduleNotice, setScheduleNotice] = useState('');
  const [receipt, setReceipt] = useState<ReturnType<typeof quotePhoneOrder> | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [stage]);
  const addOnDefs = phoneOrderAddOns(state);
  const quote = receipt ?? quotePhoneOrder(state, plan, excluded, addOns);
  const purchases = quote.items.filter(item => item.quantity > 0);
  const canOrder = canPhoneOrder(state);
  const dineIn = sellsDineIn(state.branch);
  const hasTargets =
    phoneOrderMenus(state).some(id => (plan[id]?.sets ?? 0) > 0) ||
    addOnDefs.some(def => (addOns[def.id] ?? 0) > 0);
  const canSaveSchedule = repeat ? hasTargets : Boolean(schedule);
  const normalizedAddOns = Object.fromEntries(addOnDefs.filter(d => (addOns[d.id] ?? 0) > 0).map(d => [d.id, addOns[d.id]]));
  const scheduleChanged = repeat !== Boolean(schedule) || (repeat &&
    (JSON.stringify(schedule?.plan) !== JSON.stringify(plan) ||
      JSON.stringify(schedule?.addOns ?? {}) !== JSON.stringify(normalizedAddOns) ||
      JSON.stringify(schedule?.excluded) !== JSON.stringify(excluded)));
  const canPay = !receipt && canOrder && quote.feeThb > 0 && quote.totalThb <= state.cashThb;
  const sorted = [...quote.items].sort((a, b) => Number(b.short > 0) - Number(a.short > 0));
  const update = (id: string, field: 'sets' | 'takeaway', raw: string) => {
    setReceipt(null);
    setScheduleNotice('');
    const value = Math.max(0, Math.min(999, Math.floor(Number(raw) || 0)));
    setPlan(previous => {
      const target = previous[id] ?? { sets: 0, takeaway: 0 };
      return { ...previous, [id]: field === 'sets' ? { sets: value, takeaway: Math.min(target.takeaway, value) } :
        { ...target, takeaway: Math.min(target.sets, value) } };
    });
  };
  const updateAddOn = (id: string, raw: string) => {
    setReceipt(null);
    setScheduleNotice('');
    const value = Math.max(0, Math.min(999, Math.floor(Number(raw) || 0)));
    setAddOns(previous => ({ ...previous, [id]: value }));
  };
  const goReview = () => {
    const first = sorted[0];
    setExpanded(first ? keyOf(first) : null);
    setStage('review');
  };
  const saveRepeat = () => {
    const next = savePhoneOrderSchedule(state, repeat ? plan : null, excluded, repeat ? addOns : {});
    if (!next) return;
    onChange(next);
    setScheduleNotice(repeat ? t.repeatSaved : t.repeatStopped);
  };
  const confirm = () => {
    if (!canPay) return;
    const result = confirmPhoneOrder(state, plan, excluded, addOns);
    if (!result) return;
    setReceipt(result.receipt);
    const updated = scheduleChanged && canSaveSchedule ? savePhoneOrderSchedule(result.state, repeat ? plan : null, excluded, repeat ? addOns : {}) : null;
    onChange(updated ?? result.state);
    if (updated) setScheduleNotice(repeat ? t.repeatSaved : t.repeatStopped);
  };
  return (
    <div className="modal-backdrop phone-order-backdrop" role="dialog" aria-modal="true" aria-label={t.title}>
      <div className="modal-card sheet-card sheet-card--compact phone-order">
        <h2 className="sheet-card__title">{t.title}</h2>
        <p className="phone-order__branch">{t.branch(state.branch.shopName || businessOf(state.branch.businessTypeId).text.name, branchNumber(state.branch.branchId))}</p>
        <div className="segmented" role="group" aria-label={t.title}>
          {stages.map(key => (
            <button key={key} type="button" aria-pressed={stage === key} className={'segmented__btn' + (stage === key ? ' segmented__btn--on' : '')}
              onClick={() => key === 'review' ? goReview() : setStage(key)}>{t[key]}</button>
          ))}
        </div>
        <div className="sheet-card__scroll" ref={scroll}>
          {stage === 'plan' && <>
            <h3 className="detail-sub">{repeat ? t.dailyTarget : t.target}</h3>
            {phoneOrderMenus(state).map(id => {
              const name = getProduct(id).displayNameTh;
              const target = plan[id] ?? { sets: 0, takeaway: 0 };
              return <div key={id} className="phone-order__target">
                <label className="phone-order__pair phone-order__pair--pic">
                  <span className="market-row__img phone-order__pic"><GameImage path={productImage(id)} imageCode={id} /></span>
                  <strong>{name}</strong><input type="number" inputMode="numeric" min={0} max={999}
                  value={target.sets} onChange={event => update(id, 'sets', event.currentTarget.value)} aria-label={name} /></label>
                {dineIn && <label className="phone-order__pair"><span>{t.takeaway}</span><input type="number" inputMode="numeric" min={0} max={target.sets}
                  value={target.takeaway} onChange={event => update(id, 'takeaway', event.currentTarget.value)} aria-label={t.takeaway + ' ' + name} /></label>}
              </div>;
            })}
            {addOnDefs.length > 0 && <>
              <h3 className="detail-sub phone-order__addon-head">{t.addOnHeading}</h3>
              {addOnDefs.map(def => {
                const qty = addOns[def.id] ?? 0;
                return <div key={def.id} className="phone-order__target">
                  <label className="phone-order__pair phone-order__pair--pic">
                    <span className="market-row__img phone-order__pic"><GameImage path={ingredientImage(def.optionId)} imageCode={def.optionId} /></span>
                    <span><strong>{def.nameTh}</strong><small>{t.addOnUnit(def.unitTh, def.gramsPerUnit)}</small></span>
                    <input type="number" inputMode="numeric" min={0} max={999}
                      value={qty} onChange={event => updateAddOn(def.id, event.currentTarget.value)} aria-label={def.nameTh} />
                  </label>
                </div>;
              })}
            </>}
            <section className="phone-order__target phone-order__repeat">
              <label className="phone-order__include">
                <input type="checkbox" checked={repeat} onChange={event => {
                  setRepeat(event.currentTarget.checked);
                  setScheduleNotice('');
                }} />
                {t.repeatNext}
              </label>
              {repeat && <p>{t.repeatExplanation}</p>}
            </section>
            {scheduleNotice && <p className="cart-notice cart-notice--ok" role="status">{scheduleNotice}</p>}
            {morning && <p className="cart-notice cart-notice--ok">{t.morning[morning.status](morning.totalThb)}</p>}
          </>}
          {stage === 'review' && <>
            {sorted.length === 0 && <p className="text-label">{t.empty}</p>}
            {sorted.map(item => {
              const key = keyOf(item);
              const { name, amount, unit, recipeUnit } = itemUnits(item);
              const distinct = new Set(item.portions.map(portion => portion.productId)).size;
              const isOpen = expanded === key;
              return <section className="phone-order__material" key={key}>
                <button type="button" className="phone-order__item-heading" aria-expanded={isOpen}
                  aria-controls={'phone-' + key} onClick={() => setExpanded(isOpen ? null : key)}>
                  <span className="market-row__img phone-order__pic">
                    <GameImage path={item.kind === 'ingredient' ? ingredientImage(item.id) : packagingImage(item.id)} imageCode={item.id} />
                  </span>
                  <span><strong>{name}</strong><small>{t.uses(distinct)}</small></span>
                  <span className={'phone-order__quantity' + (item.short === 0 ? ' phone-order__quantity--enough' : '')}>
                    {item.short === 0 ? t.enough : t.amount(item.quantity, unit)}
                  </span><span aria-hidden="true">{isOpen ? '▲' : '▼'}</span>
                </button>
                <div id={'phone-' + key} className="phone-order__breakdown" hidden={!isOpen}>
                  {item.portions.map((portion, index) => <div key={portion.productId + ':' + index} className="phone-order__pair">
                    <span>{portion.labelTh ?? getProduct(portion.productId).displayNameTh}<small>{t.used(portion.sets, t.amount(portion.perSet, recipeUnit))}</small></span>
                    <b>{amount(portion.quantity)}</b>
                  </div>)}
                  <dl className="phone-order__lines">
                    <div className="phone-order__pair"><dt>{t.base}</dt><dd>{amount(item.base)}</dd></div>
                    {item.waste > 0 && <div className="phone-order__pair"><dt>{t.waste(quote.wasteRate * 100)}</dt><dd>+{amount(item.waste)}</dd></div>}
                    <div className="phone-order__pair"><dt>{t.need}</dt><dd>{amount(item.need)}</dd></div>
                    <div className="phone-order__pair"><dt>{t.stock}</dt><dd>{t.fromStock(amount(Math.min(item.need, item.held)), amount(item.held))}</dd></div>
                    <div className="phone-order__pair"><dt>{t.short}</dt><dd>{amount(item.short)}</dd></div>
                    <div className="phone-order__pair phone-order__emphasis"><dt>{t.buy}</dt><dd>{t.amount(item.wanted, unit)}</dd></div>
                  </dl>
                  {item.issue && <p className="cart-notice">{item.issue === 'storage' ? t.full : t.unavailable}</p>}
                  {!receipt && item.wanted > 0 && item.issue !== 'unavailable' && <label className="phone-order__include">
                    <input type="checkbox" checked={!excluded.includes(key)}
                      onChange={event => {
                        setScheduleNotice('');
                        setExcluded(event.currentTarget.checked ? excluded.filter(value => value !== key) : [...excluded, key]);
                      }} />
                    {t.include}
                  </label>}
                </div>
              </section>;
            })}
          </>}
          {stage === 'payment' && <div className="phone-order__target">
            {purchases.map(item => {
              const { name, unit } = itemUnits(item);
              return <div key={keyOf(item)} className="phone-order__pair"><span>{name} · {t.amount(item.quantity, unit)}</span><b>{t.baht(item.costThb)}</b></div>;
            })}
            <dl className="phone-order__lines">
              <div className="phone-order__pair"><dt>{t.goods}</dt><dd>{t.baht(quote.goodsThb)}</dd></div>
              <div className="phone-order__pair"><dt>{t.fee}</dt><dd>{t.baht(quote.feeThb)}</dd></div>
              <div className="phone-order__pair phone-order__emphasis"><dt>{t.total}</dt><dd>{t.baht(quote.totalThb)}</dd></div>
            </dl>
            {receipt ? <p className="cart-notice cart-notice--ok" role="status">{t.sent}</p> :
              !canOrder ? <p className="cart-notice">{lastPhoneOrder(state)?.day === state.day ? t.onlyOnce : t.closed}</p> :
              quote.feeThb === 0 ? <p className="text-label">{t.noOrder}</p> :
              quote.totalThb > state.cashThb ? <p className="cart-notice">{t.cashShort(quote.totalThb - state.cashThb)}</p> :
              quote.items.some(item => item.wanted > item.quantity) ? <p className="cart-notice">{t.remaining}</p> : null}
            {scheduleNotice && <p className="cart-notice cart-notice--ok" role="status">{scheduleNotice}</p>}
            {morning && <p className="cart-notice cart-notice--ok">{t.morning[morning.status](morning.totalThb)}</p>}
          </div>}
        </div>
        <div className="footer-row">
          <button type="button" className="btn btn-secondary" onClick={onClose}>{content.market.close}</button>
          {stage === 'plan' && (scheduleChanged && canSaveSchedule && (!canPay || !!schedule)
            ? <button type="button" className="btn btn-primary" onClick={saveRepeat}>{repeat ? t.saveRepeat : t.cancelRepeat}</button>
            : <button type="button" className="btn btn-primary" onClick={goReview}>{t.planNext}</button>)}
          {stage === 'review' && <button type="button" className="btn btn-primary" onClick={() => setStage('payment')}>{t.reviewNext}</button>}
          {stage === 'payment' && (canPay
            ? <button type="button" className="btn btn-primary" aria-label={t.confirm(quote.totalThb)} onClick={confirm}>{t.confirmButton}</button>
            : scheduleChanged && canSaveSchedule
              ? <button type="button" className="btn btn-primary" onClick={saveRepeat}>{repeat ? t.saveRepeat : t.cancelRepeat}</button>
              : <button type="button" className="btn btn-primary" disabled>{receipt ? t.paid : t.confirmButton}</button>)}
        </div>
      </div>
    </div>
  );
}
