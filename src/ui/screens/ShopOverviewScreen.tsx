import { useState } from 'react';
import { getEquipment, MAX_OPEN_HOURS, productionFamiliesOf } from '../../config';
import { content } from '../../content';
import {
  branchCount,
  checkOpenShop,
  defaultScheduleFor,
  freshSpoilingTonight,
  pendingIncidentOf,
  pendingNews,
  readyBranchIds,
  setBranchHours,
  warehouseStacks,
} from '../../engine';
import type { GameState, HourRange } from '../../state';
import { BottomNav } from '../components/BottomNav';
import { EventNewsCard } from '../components/EventNews';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { ShopLogo } from '../components/ShopLogo';
import { ShopScene } from '../components/ShopScene';
import type { ManagementSection } from './MarketingScreen';

interface ShopOverviewScreenProps {
  state: GameState;
  allowedHours: HourRange | null;
  onStateChange: (state: GameState) => void;
  notice: string | null;
  /** AUM2-CHG-250: open the shop card that waits for an answer. */
  onIncident: () => void;
  onDecorate: (focusCooking?: boolean) => void;
  onContinue: () => void;
  onOpenShop: () => void;
  onEndDay: () => void;
  onStorage: () => void;
  onWarehouse: () => void;
  onMarketing: (section: ManagementSection) => void;
  onFinance: () => void;
  onMarket: () => void;
  onBranches: () => void;
}

export function ShopOverviewScreen({
  state, allowedHours, onStateChange, notice, onIncident, onDecorate, onContinue, onOpenShop,
  onEndDay, onStorage, onWarehouse, onMarketing, onFinance, onMarket, onBranches,
}: ShopOverviewScreenProps) {
  const [expanded, setExpanded] = useState<'status' | 'hours' | null>(null);
  const toggle = (panel: 'status' | 'hours') => setExpanded((previous) => previous === panel ? null : panel);
  const d = content.day;
  const t = d.overview;
  const m = content.management;
  const s = content.storage;
  const own = checkOpenShop(state);
  const count = branchCount(state);
  const ready = count > 1 ? readyBranchIds(state).length : own === null ? 1 : 0;
  const business = state.branch.businessTypeId;
  const families: readonly string[] = productionFamiliesOf(business);
  const hasCooker = state.branch.installedEquipment.some((item) =>
    item.installed && families.includes(getEquipment(item.equipmentId).family));
  const warehouseCount = warehouseStacks(state).length;
  const spoiling = freshSpoilingTonight(state);
  const fixEquipment = () => onDecorate(true);
  const manage = () => onMarketing('manager');

  const reason = own === null ? t.readyDetail
    : own === 'no_equipment' ? d.noEquipment[business] ?? d.refusal[own]
    : own === 'no_stock' ? t.stockShortage
    : own === 'no_manager' ? t.managerRequired
    : d.refusal[own];
  const equipmentAction = business === 'pork_skewer' && !hasCooker ? t.installGrill : t.checkEquipment;

  let action: { label: string; run?: () => void };
  if (ready > 0) {
    action = { label: count === 1 ? d.openShop : t.openBranches(ready), run: onOpenShop };
  } else {
    switch (own) {
      case 'no_equipment': action = { label: equipmentAction, run: fixEquipment }; break;
      case 'no_menu': action = { label: t.menuAndPrice, run: onContinue }; break;
      case 'no_stock': action = { label: t.goMarket, run: onMarket }; break;
      case 'no_manager': action = { label: t.setManager, run: manage }; break;
      case 'past_closing': action = { label: d.goSummary, run: onEndDay }; break;
      default: action = { label: d.openShop };
    }
  }

  return (
    <div className="shell">
      <GameHeader
        title={state.branch.shopName ?? content.equipment.overviewHeading}
        cashThb={state.cashThb}
        state={state}
        logo={<ShopLogo businessTypeId={business} tier={state.branch.marketArea?.trafficTier} className="game-header__logo" />}
      />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <section className="info-card info-card--table ov-panel">
          <div className="ov-scene ov-scene--angled">
            <ShopScene state={state} interactive={false} />
          </div>

          <div className="ov-scroll scroll-frame">
            <div className={'ov-meta' + (allowedHours ? ' ov-meta--with-hours' : '')}>
              <button type="button" className={'ov-meta__button ov-meta__status' + (own === null ? ' ov-status--ready' : '')}
                aria-expanded={expanded === 'status'} aria-controls="ov-status-detail" onClick={() => toggle('status')}>
                <OverviewIcon name={own === null ? 'retail_shop' : 'ingredient_shortage'} />
                <span>{own === null ? t.ready : t.compactRefusal[own]}</span>
              </button>
              {allowedHours ? <HoursCard state={state} allowed={allowedHours} onStateChange={onStateChange}
                expanded={expanded === 'hours'} onToggle={() => toggle('hours')} /> : null}
              <div id="ov-status-detail" className="ov-meta__detail" hidden={expanded !== 'status'}>
                <strong>{own === null ? t.ready : ready > 0 ? t.branchBlocked : t.blocked}</strong>
                <p>{reason}</p>
              </div>
            </div>
            <div className="ov-controls">
              <div className="ov-grid">
                <Shortcut icon="receipt_bill" label={t.menuAndPrice}
                  detail={hasCooker ? undefined : business === 'pork_skewer' ? t.afterGrill : t.afterEquipment}
                  onClick={hasCooker ? onContinue : undefined} />
                <Shortcut icon="hiring" label={m.tabEmployee} onClick={() => onMarketing('employee')} />
                <Shortcut icon="viral_trend" label={m.tabMarketing} onClick={() => onMarketing('marketing')} />
                <Shortcut icon="business_plan" label={content.equipment.decorate} onClick={() => onDecorate()} />
              </div>

              <div className="ov-grid ov-grid--secondary">
                <Shortcut icon="shopping_basket" label={t.warehouse}
                  detail={warehouseCount > 0 ? t.warehouseItems(warehouseCount) : t.warehouseEmpty}
                  onClick={onWarehouse} />
                <Shortcut icon="org_chart" label={content.branches.heading}
                  detail={t.branchTotal(count)} onClick={onBranches} />
              </div>
              {spoiling > 0 ? <p className="st-warn st-warn--sm">{s.spoilTonight(spoiling)}</p> : null}
              {notice ? <p className="shop-card__notice">{notice}</p> : null}
              {pendingIncidentOf(state) ? (
                <button type="button" className="btn mg-btn mg-btn--go fin-btn" onClick={onIncident}>
                  {content.incidents.shopButton(pendingIncidentOf(state)!.incidentId)}
                </button>
              ) : null}
            </div>
          </div>

          <footer className="ov-foot">
            <button type="button" className="btn btn-primary" disabled={!action.run} onClick={action.run}>
              {action.label}
            </button>
          </footer>
        </section>
      </main>
      <BottomNav onMarket={onMarket} onStorage={onStorage} onFinance={onFinance} state={state} />
      {pendingNews(state).length > 0 ? <EventNewsCard state={state} onStateChange={onStateChange} /> : null}
    </div>
  );
}

function OverviewIcon({ name }: { name: string }) {
  return <GameImage path={'ui/icons/icon_' + name + '.webp'} imageCode={'icon_' + name} className="ov-icon" />;
}

interface ShortcutProps {
  icon: string;
  label: string;
  detail?: string;
  onClick?: () => void;
}

function Shortcut({ icon, label, detail, onClick }: ShortcutProps) {
  return (
    <button type="button" className="ov-shortcut" disabled={!onClick} onClick={onClick}>
      <OverviewIcon name={icon} />
      <span className="ov-shortcut__text">
        <strong>{label}</strong>
        {detail ? <small>{detail}</small> : null}
      </span>
    </button>
  );
}

/** Preserve the branch's existing schedule and native hour pickers. */
function HoursCard({
  state,
  allowed,
  onStateChange,
  expanded,
  onToggle,
}: {
  state: GameState;
  allowed: HourRange;
  onStateChange: (state: GameState) => void;
  expanded: boolean;
  onToggle: () => void;
}) {
  const t = content.pricing;
  const raw: HourRange = state.branch.schedule ?? defaultScheduleFor(allowed);
  const current: HourRange = {
    open: raw.open,
    close: Math.min(raw.close, allowed.close, raw.open + MAX_OPEN_HOURS),
  };
  const openHours = Math.max(1, current.close - current.open);
  const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  const save = (open: number, close: number) => onStateChange(setBranchHours(state, open, close, allowed).state);
  const onOpenChange = (open: number) => {
    const nextClose =
      current.close > open && current.close - open <= MAX_OPEN_HOURS
        ? current.close
        : Math.min(allowed.close, Math.max(open + 1, open + Math.min(MAX_OPEN_HOURS, openHours)));
    save(open, nextClose);
  };

  return (
    <>
      <button type="button" className="ov-meta__button ov-meta__hours" aria-expanded={expanded}
        aria-controls="ov-hours-detail" aria-label={`${t.hoursHeading} ${t.hour(current.open)}–${t.hour(current.close)}`} onClick={onToggle}>
        <OverviewIcon name="time_management" />
        <span className="ov-hours__range">{t.hour(current.open)}–{t.hour(current.close)}</span>
      </button>
      <div id="ov-hours-detail" className="ov-meta__detail hours-overview ov-hours__fields" hidden={!expanded}>
        <p>{t.areaAllows} {t.hour(allowed.open)}–{t.hour(allowed.close)} · {t.hoursDuration(openHours, MAX_OPEN_HOURS)}</p>
        <div className="hours-overview__row">
          <HourSelect label={t.openTime} values={range(allowed.open, allowed.close - 1)}
            value={current.open} hour={t.hour} onChange={onOpenChange} />
          <HourSelect label={t.closeTime} values={range(current.open + 1, Math.min(allowed.close, current.open + MAX_OPEN_HOURS))}
            value={current.close} hour={t.hour} onChange={(close) => save(current.open, close)} />
        </div>
      </div>
    </>
  );
}

function HourSelect({
  label, values, value, onChange, hour,
}: {
  label: string;
  values: number[];
  value: number;
  onChange: (h: number) => void;
  hour: (h: number) => string;
}) {
  return (
    <label className="hour-field">
      <span className="hour-field__label">{label}</span>
      <select className="hour-field__select" value={value} onChange={(e) => onChange(Number(e.target.value))}>
        {values.map((h) => <option key={h} value={h}>{hour(h)}</option>)}
      </select>
    </label>
  );
}
