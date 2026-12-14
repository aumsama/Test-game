import { useState } from 'react';
import { getIngredientOption, getPackagingOption } from '../../config';
import { content } from '../../content';
import {
  bagStacks,
  centralBagUsedSlots,
  checkMoveToBag,
  checkMoveToWarehouse,
  moveAllToWarehouse,
  moveToBag,
  moveToWarehouse,
  storageCapacityKgEq,
  storageFreeKgEq,
  storageUsedKgEq,
  warehouseStacks,
  type StockRow,
  type StorageClass,
} from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { HelpTip } from '../components/HelpTip';
import { StockTodayCard } from '../components/StockTodayCard';
import { ingredientImage, packagingImage } from '../imagePaths';
import { expiryFirst } from '../supplyView';

export type StorageTab = 'bag' | 'warehouse';

interface StorageScreenProps {
  state: GameState;
  initialTab?: StorageTab;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  onDecorate: () => void;
}

const nameOf = (r: { kind: string; id: string }) =>
  r.kind === 'ingredient' ? getIngredientOption(r.id).displayNameTh : getPackagingOption(r.id).displayNameTh;
const imageOf = (r: { kind: string; id: string }) => (r.kind === 'ingredient' ? ingredientImage(r.id) : packagingImage(r.id));

/** คลังสินค้า (AUM2-CHG-089): move stock between the Central Inventory Bag and the branch fridge / dry cabinet. */
export function StorageScreen({ state, initialTab = 'bag', onStateChange, onBack, onDecorate }: StorageScreenProps) {
  const t = content.storage;
  const names = content.equipment.names;
  const [tab, setTab] = useState(initialTab);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggleGroup = (id: string) => setCollapsed((previous) => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const groupTitle = (id: string, label: string, count: number, meta = t.items(count)) => (
    <h2 className="st-group-heading">
      <button type="button" className="st-group-toggle" aria-expanded={!collapsed.has(id)} onClick={() => toggleGroup(id)}>
        <span>{label}</span><span className="st-group-count">{meta} {collapsed.has(id) ? '▼' : '▲'}</span>
      </button>
    </h2>
  );
  const bag = bagStacks(state);
  const wh = warehouseStacks(state);
  const fridge = state.branch.installedEquipment.find((e) => e.installed && e.pointId === 'fridge');
  const cabinet = state.branch.installedEquipment.find((e) => e.installed && e.pointId === 'dry');
  const hasFresh = storageCapacityKgEq(state, 'fresh') > 0;
  const hasDry = storageCapacityKgEq(state, 'dry') > 0;
  const canMoveAny = bag.some((r) => checkMoveToWarehouse(state, r.key) == null);

  // Eggs are kept in g-eq and shown in ฟอง (AUM2-CHG-120).
  const qtyOf = (r: StockRow) => {
    const egg = r.kind === 'ingredient' ? getIngredientOption(r.id).gramsPerDisplayUnit : undefined;
    return egg ? t.qty(Math.floor(r.quantity / egg + 1e-9), 'egg') : t.qty(r.quantity, r.unit);
  };
  const row = (r: StockRow, tag: { text: string; tone?: 'bad' | 'warn' | 'ok' }, action: 'in' | 'out') => {
    const blocked = action === 'in' ? checkMoveToWarehouse(state, r.key) : checkMoveToBag(state, r.key);
    return (
      <div key={r.key} className="market-row st-row">
        <span className="market-row__img">
          <GameImage path={imageOf(r)} imageCode={r.id} />
        </span>
        <span className="st-row__text">
          <span className="market-row__name">{nameOf(r)}</span>
          <span className="st-row__qty">{qtyOf(r)}</span>
          <span className={`st-tag ${tag.tone ? `st-tag--${tag.tone}` : ''}`}>{tag.text}</span>
        </span>
        <button
          type="button"
          className={`btn ${action === 'in' ? 'btn-primary' : 'btn-secondary'} st-btn`}
          disabled={blocked != null}
          onClick={() =>
            onStateChange(action === 'in' ? moveToWarehouse(state, r.key).state : moveToBag(state, r.key).state)
          }
        >
          {action === 'in' ? t.moveIn : t.moveOut}
        </button>
      </div>
    );
  };

  const bagTag = (r: StockRow) => (r.storageClass === 'fresh' ? { text: t.freshInBag, tone: 'bad' as const } : { text: t.dry });
  const whTag = (r: StockRow) =>
    r.storageClass === 'fresh' && r.daysLeft != null
      ? { text: t.daysLeft(r.daysLeft), tone: r.daysLeft <= 1 ? ('warn' as const) : ('ok' as const) }
      : { text: t.dry };

  const capBar = (cls: StorageClass) => {
    const cap = storageCapacityKgEq(state, cls);
    const used = storageUsedKgEq(state, cls);
    return (
      <div className="st-cap">
        <span>{t.capUsed(used, cap)}</span>
        <i>
          <b style={{ width: `${cap > 0 ? Math.min(100, (used / cap) * 100) : 0}%` }} />
        </i>
      </div>
    );
  };

  const whSection = (cls: StorageClass) => {
    const has = cls === 'fresh' ? hasFresh : hasDry;
    const unit = cls === 'fresh' ? fridge : cabinet;
    const items = wh.filter((r) => r.storageClass === cls);
    const sorted = cls === 'fresh' ? expiryFirst(items) : [...items.filter((r) => r.kind === 'ingredient'), ...items.filter((r) => r.kind === 'packaging')];
    const groupId = `warehouse-${cls}`;
    const label = cls === 'fresh' ? t.fresh : t.dry;
    return (
      <section className="market-group">
        {groupTitle(groupId, has && unit ? `${label} · ${names[unit.equipmentId]}` : label, items.length)}
        {!has ? (
          !collapsed.has(groupId) && <p className="st-empty">{cls === 'fresh' ? t.noFridge : t.noCabinet}</p>
        ) : (
          <>
            {capBar(cls)}
            {!collapsed.has(groupId) && (items.length === 0 ? <p className="st-empty">{t.warehouseEmpty}</p> : sorted.map((r) => row(r, whTag(r), 'out')))}
          </>
        )}
      </section>
    );
  };

  const ingredientsInBag = [...bag.filter((r) => r.kind === 'ingredient' && r.storageClass === 'fresh'), ...bag.filter((r) => r.kind === 'ingredient' && r.storageClass !== 'fresh')];
  const packagingInBag = bag.filter((r) => r.kind === 'packaging');

  return (
    <main className="screen screen--fixed screen--head screen--compact storage-screen">
      <GameHeader title={t.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${t.back}`} />

      <div className="segmented" role="tablist">
        {(['bag', 'warehouse'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`segmented__btn ${tab === id ? 'segmented__btn--on' : ''}`}
            onClick={() => setTab(id)}
          >
            {id === 'bag' ? t.tabBag : t.tabWarehouse}
          </button>
        ))}
      </div>

      <div className="scroll-frame" key={tab}>
        <StockTodayCard state={state} />
        {tab === 'bag' ? (
          <>
            {ingredientsInBag.some((r) => r.storageClass === 'fresh') ? <p className="st-warn">{t.bagWarning}</p> : null}
            {bag.length === 0 ? <p className="st-empty">{t.bagEmpty}</p> : null}
            {ingredientsInBag.length > 0 ? (
              <section className="market-group">
                {groupTitle('bag-ingredients', t.groupIngredients, ingredientsInBag.length, t.bagSlots(centralBagUsedSlots(state), state.centralBag.slotCapacity))}
                {!collapsed.has('bag-ingredients') && ingredientsInBag.map((r) => row(r, bagTag(r), 'in'))}
              </section>
            ) : null}
            {packagingInBag.length > 0 ? (
              <section className="market-group">
                {groupTitle('bag-packaging', t.groupPackaging, packagingInBag.length, ingredientsInBag.length === 0 ? t.bagSlots(centralBagUsedSlots(state), state.centralBag.slotCapacity) : t.items(packagingInBag.length))}
                {!collapsed.has('bag-packaging') && packagingInBag.map((r) => row(r, bagTag(r), 'in'))}
              </section>
            ) : null}
          </>
        ) : (
          <>
            {whSection('fresh')}
            {whSection('dry')}
          </>
        )}
      </div>

      <footer className="form-foot">
        {tab === 'bag' ? (
          <>
            <p className="text-label menu-foot__note">{t.freeNote(storageFreeKgEq(state, 'fresh'), storageFreeKgEq(state, 'dry'))}</p>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!canMoveAny}
              onClick={() => onStateChange(moveAllToWarehouse(state).state)}
            >
              {t.moveAllIn}
            </button>
          </>
        ) : !hasFresh || !hasDry ? (
          <button type="button" className="btn btn-primary" onClick={onDecorate}>
            {t.goDecorate}
          </button>
        ) : (
          <HelpTip title={t.fridgeHelpTitle} lines={t.fridgeHelp} />
        )}
      </footer>
    </main>
  );
}
