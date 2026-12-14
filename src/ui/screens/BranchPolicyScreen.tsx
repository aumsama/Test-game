import { useMemo, useState } from 'react';
import { EMPLOYEE_BASE_WAGE_THB, getProduct, INGREDIENT_OPTIONS, MAX_OPEN_HOURS, STORE_DISCOUNT_RATES_PCT, type StoreDiscountPct } from '../../config';
import { content } from '../../content';
import {
  allBranches,
  branchIdsInOrder,
  branchView,
  copyBranchPolicy,
  dayStarted,
  defaultScheduleFor,
  deliveryBranchIds,
  deptPoliciesOf,
  employeesOf,
  employeeSlotsOpen,
  employeeSlotsUsed,
  findBranch,
  isCovered,
  isHalalLocked,
  isPorkProduct,
  marketingFeeThb,
  orderedBranchIdsForCompany,
  policyMenuIds,
  policyOf,
  policyStockKeys,
  setBranchOrder,
  setBranchPolicy,
  setPolicyHours,
  shopStockUnits,
  wageOf,
  type PolicyChange,
} from '../../engine';
import type { Branch, GameState, MarketingPolicy } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { GameImage } from '../components/GameImage';
import { HelpTip } from '../components/HelpTip';
import { productImage } from '../imagePaths';
import { stockItemName } from './HeadOfficeScreen';

interface BranchPolicyScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
}

const PAGE = 30;
const WAGE_STEP = 50;
const nameOf = (b: Branch) => b.shopName ?? b.branchId;
/** Market purchase unit of a stock target key. */
const unitOf = (key: string): 'kg' | 'L' | 'tray' | 'pack' => (key.startsWith('pkg:') ? 'pack' : INGREDIENT_OPTIONS[key.slice(4)]?.purchaseUnit ?? 'kg');

/** นโยบายสาขา (AUM2-CHG-147 / CHG-182): branch priority order and every branch's policy, opened from the head office screen. */
export function BranchPolicyScreen({ state, onStateChange, onBack }: BranchPolicyScreenProps) {
  const tc = content.company;
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const orderedIds = orderedBranchIdsForCompany(state);
  const branches = orderedIds.map((bid) => findBranch(state, bid)!);
  const locked = dayStarted(state);
  const searching = query.trim().length > 0;
  const visible = useMemo(() => {
    const q = query.trim();
    return branches.filter((b) => !q || nameOf(b).includes(q));
  }, [branches, query]);

  const moveBranch = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= orderedIds.length) return;
    const next = [...orderedIds];
    [next[index], next[target]] = [next[target], next[index]];
    onStateChange(setBranchOrder(state, next).state);
  };

  const branch = editing ? findBranch(state, editing) : null;
  return (
    <div className="shell">
      <GameHeader
        title={tc.policyHeading}
        cashThb={state.cashThb}
        state={state}
        onBack={branch ? () => setEditing(null) : onBack}
        backLabel={`‹ ${tc.policyBack}`}
      />
      <main className="shell__body shell__body--fixed shell__body--compact corp-ui corp-policy">
        {branch ? (
          <PolicyEditor key={branch.branchId} state={state} branch={branch} onStateChange={onStateChange} />
        ) : (
          <div className="scroll-frame fin-frame">
            <section className="info-card fin-card">
              <h2 className="info-card__title fin-title">
                {tc.policyListTitle} <span className="fin-meta">{tc.policyCount(branches.length)}</span>
              </h2>
              {branches.length > 3 ? (
                <input className="bl-search" value={query} placeholder={tc.policySearch} onChange={(e) => setQuery(e.target.value)} />
              ) : null}
              <div className="pol-list">
                {visible.length === 0 ? <p className="info-card__empty">{tc.policyNoMatch}</p> : null}
                {visible.slice(0, shown).map((b, idx) => (
                  <div key={b.branchId} className="pol-item">
                    {!searching && branches.length > 1 ? (
                      <div className="pol-order">
                        <button
                          type="button"
                          className="pol-order__btn"
                          aria-label={`${tc.branchOrderMoveUp} ${nameOf(b)}`}
                          disabled={locked || idx === 0}
                          onClick={() => moveBranch(idx, -1)}
                        >
                          ▲
                        </button>
                        <span className="pol-order__rank">{tc.branchOrderRank(idx + 1)}</span>
                        <button
                          type="button"
                          className="pol-order__btn"
                          aria-label={`${tc.branchOrderMoveDown} ${nameOf(b)}`}
                          disabled={locked || idx === branches.length - 1}
                          onClick={() => moveBranch(idx, 1)}
                        >
                          ▼
                        </button>
                      </div>
                    ) : null}
                    <PolicyRow state={state} branch={b} onPick={() => setEditing(b.branchId)} />
                  </div>
                ))}
              </div>
              {visible.length > shown ? (
                <button type="button" className="btn btn-secondary bl-more" onClick={() => setShown((n) => n + PAGE)}>
                  {tc.policyShowMore(Math.min(PAGE, visible.length - shown))}
                </button>
              ) : null}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

function DeptTags({ state, branchId }: { state: GameState; branchId: string }) {
  const tc = content.company;
  return (
    <span className="pol-tags">
      {isCovered(state, 'purchasing', branchId) ? (
        deliveryBranchIds(state).includes(branchId) ? (
          <span className="st-tag st-tag--ok pol-tag--ok">{tc.deptCovers(tc.departments.purchasing)}</span>
        ) : (
          <span className="st-tag">{tc.purchasingCantDeliver}</span>
        )
      ) : (
        <span className="st-tag">{tc.deptNotCovering(tc.departments.purchasing)}</span>
      )}
      {(['hr', 'marketing', 'operations'] as const).map((d) => {
        const on = isCovered(state, d, branchId);
        return (
          <span key={d} className={`st-tag ${on ? 'st-tag--ok pol-tag--ok' : ''}`}>
            {on ? tc.deptCovers(tc.departments[d]) : tc.deptNotCovering(tc.departments[d])}
          </span>
        );
      })}
    </span>
  );
}

function PolicyRow({ state, branch, onPick }: { state: GameState; branch: Branch; onPick: () => void }) {
  const tc = content.company;
  const h = content.day.hour;
  const view = branchView(state, branch.branchId);
  const p = policyOf(state, branch.branchId);
  const sched = branch.schedule ?? (branch.allowedHours ? defaultScheduleFor(branch.allowedHours) : null);
  const menus = policyMenuIds(state, branch);
  const open = menus.filter((m) => !p.closedMenus.includes(m)).length;
  return (
    <button type="button" className="pol-row" onClick={onPick}>
      <span className="pol-row__main">
        <span className="pol-row__name">{nameOf(branch)}</span>
        <span className="pol-row__facts">
          {sched ? <span className="pol-fact">{tc.policyRowHours(h(sched.open), h(sched.close))}</span> : null}
          <span className="pol-fact">{tc.policyRowStaff(employeeSlotsUsed(view), Math.max(p.staffTarget, employeeSlotsUsed(view)))}</span>
          <span className="pol-fact">{tc.policyRowMenus(open, menus.length)}</span>
        </span>
        <DeptTags state={state} branchId={branch.branchId} />
      </span>
      <span className="pol-row__go">{tc.policyEdit} ›</span>
    </button>
  );
}

function PolicyEditor({ state, branch, onStateChange }: { state: GameState; branch: Branch; onStateChange: (s: GameState) => void }) {
  const tc = content.company;
  const tm = content.marketing;
  const h = content.day.hour;
  const id = branch.branchId;
  const view = branchView(state, id);
  const p = policyOf(state, id);
  const locked = dayStarted(state);
  const [copying, setCopying] = useState(false);
  const [note, setNote] = useState('');
  const change = (c: PolicyChange) => {
    onStateChange(setBranchPolicy(state, id, c).state);
    setNote('');
  };
  const mk = (m: Partial<MarketingPolicy>) => change({ marketing: m });
  const menus = policyMenuIds(state, branch);
  const stockKeys = policyStockKeys(state, branch);
  const allowed = branch.allowedHours ?? null;
  const sched = branch.schedule ?? allowed;
  const slots = employeeSlotsOpen(view);
  // The target never reads lower than the staff the branch already has.
  const staffTarget = Math.max(p.staffTarget, employeeSlotsUsed(view));
  const staff = employeeSlotsUsed(view);
  const wages = employeesOf(view).map((e) => wageOf(view, e));
  const highest = wages.length > 0 ? Math.max(...wages) : 0;
  const suggested = Math.max(EMPLOYEE_BASE_WAGE_THB, Math.ceil(highest / WAGE_STEP) * WAGE_STEP);

  const setHours = (open: number, close: number) => onStateChange(setPolicyHours(state, id, open, close).state);

  const toggleRow = (label: string, on: boolean, cost: string | null, onClick: () => void) => (
    <div className="mk-card pol-mk">
      <span className="mk-text">
        <span className="mk-name">
          {label}
          {on ? <span className="st-tag st-tag--ok pol-tag--ok">{tm.on}</span> : null}
        </span>
        {cost ? <span className="mk-cost">{cost}</span> : null}
      </span>
      <button type="button" className={`btn ${on ? 'btn-secondary' : 'btn-primary'} st-btn`} disabled={locked} onClick={onClick}>
        {on ? tm.turnOff : tm.turnOn}
      </button>
    </div>
  );

  return (
    <div className="scroll-frame fin-frame">
      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{nameOf(branch)}</h2>
        <DeptTags state={state} branchId={id} />
        {locked ? <p className="text-label fin-p fin-warn">{tc.lockedSelling}</p> : null}
        {note ? <p className="text-label fin-p fin-hl">{note}</p> : null}
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.menusTitle}</h2>
        {menus.length === 0 ? <p className="info-card__empty">{tc.menuNone}</p> : null}
        <div className="pol-menus">
          {menus.map((m) => {
            const halal = isHalalLocked(state, branch) && isPorkProduct(m);
            const closed = halal || p.closedMenus.includes(m);
            return (
              <div key={m} className={`pol-menu ${closed ? 'pol-menu--off' : ''}`}>
                <span className="price-thumb pol-menu__thumb">
                  <GameImage path={productImage(m)} imageCode={m} />
                </span>
                <span className="pol-menu__text">
                  <span className="pol-menu__name">{getProduct(m).displayNameTh}</span>
                  <span className={`st-tag ${closed ? 'st-tag--bad' : 'st-tag--ok pol-tag--ok'}`}>
                    {halal ? content.certifications.halalLockTag : closed ? tc.menuClosed : tc.menuOpen}
                  </span>
                </span>
                <button
                  type="button"
                  className={`btn ${closed ? 'mg-btn mg-btn--go' : 'mg-btn mg-btn--stop'} st-btn pol-menu__btn`}
                  disabled={locked || halal}
                  onClick={() => change({ closedMenus: closed ? p.closedMenus.filter((x) => x !== m) : [...p.closedMenus, m] })}
                >
                  {closed ? tc.menuOpenBtn : tc.menuCloseBtn}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {sched && allowed ? (() => {
        const capped = { open: sched.open, close: Math.min(sched.close, allowed.close, sched.open + MAX_OPEN_HOURS) };
        const openHours = Math.max(1, capped.close - capped.open);
        return (
        <section className="info-card fin-card">
          <h2 className="info-card__title fin-title">{tc.hoursTitle}</h2>
          <ul className="sum-list">
            <Stepper
              label={tc.hoursOpen}
              value={h(capped.open)}
              canLess={!locked && capped.open > allowed.open}
              canMore={!locked && capped.open + 1 < capped.close}
              onLess={() => {
                const nextOpen = capped.open - 1;
                const nextClose = Math.min(capped.close, nextOpen + MAX_OPEN_HOURS);
                setHours(nextOpen, nextClose);
              }}
              onMore={() => setHours(capped.open + 1, capped.close)}
            />
            <Stepper
              label={tc.hoursClose}
              value={h(capped.close)}
              canLess={!locked && capped.close - 1 > capped.open}
              canMore={!locked && capped.close < allowed.close && capped.close - capped.open < MAX_OPEN_HOURS}
              onLess={() => setHours(capped.open, capped.close - 1)}
              onMore={() => setHours(capped.open, capped.close + 1)}
            />
          </ul>
          <p className="text-label fin-p">{tc.hoursAllowed(h(allowed.open), h(allowed.close), openHours, MAX_OPEN_HOURS)}</p>
        </section>
        );
      })() : null}

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.staffPolicyTitle}</h2>
        <ul className="sum-list">
          <Stepper
            label={tc.staffTarget}
            value={String(staffTarget)}
            canLess={!locked && staffTarget > employeeSlotsUsed(view)}
            canMore={!locked && staffTarget < slots}
            onLess={() => change({ staffTarget: staffTarget - 1 })}
            onMore={() => change({ staffTarget: staffTarget + 1 })}
          />
        </ul>
        <p className="text-label fin-p">{tc.staffNow(staff, slots)}</p>
        <ul className="sum-list">
          {p.maxWageThb == null ? (
            <li className="sum-row fin-steprow">
              <span>{tc.maxWage}</span>
              <b className="fin-step__val pol-nolimit">{tc.noLimit}</b>
            </li>
          ) : (
            <Stepper
              label={tc.maxWage}
              value={tc.maxWageValue(p.maxWageThb)}
              canLess={!locked && p.maxWageThb - WAGE_STEP >= EMPLOYEE_BASE_WAGE_THB}
              canMore={!locked}
              onLess={() => change({ maxWageThb: p.maxWageThb! - WAGE_STEP })}
              onMore={() => change({ maxWageThb: p.maxWageThb! + WAGE_STEP })}
            />
          )}
        </ul>
        {highest > 0 ? <p className="text-label fin-p">{tc.highestWageNow(highest)}</p> : null}
        <div className="pol-wage-row">
          <button
            type="button"
            className="btn btn-primary st-btn"
            disabled={locked}
            onClick={() => change({ maxWageThb: p.maxWageThb == null ? suggested : null })}
          >
            {p.maxWageThb == null ? tc.setLimit : tc.noLimit}
          </button>
        </div>
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">
          {tc.stockTitle}
          {deptPoliciesOf(state).purchasingStockMode !== 'manual' ? (
            <HelpTip
              title={tc.policyPurchasingModeLabel}
              lines={[tc.stockAutoNotice(deptPoliciesOf(state).purchasingStockMode as 'auto_20' | 'auto_30')]}
            />
          ) : null}
        </h2>
        {stockKeys.length === 0 ? <p className="info-card__empty">{tc.stockNone}</p> : null}
        <ul className="sum-list">
          {stockKeys.map((key) => {
            const target = p.stockTargets?.[key] ?? 0;
            const unit = unitOf(key);
            return (
              <li key={key} className="sum-row fin-steprow pol-stock">
                <span className="pol-stock__text">
                  <span className="pol-stock__name">{stockItemName(key)}</span>
                  <span className="pol-stock__have">{tc.stockNow(tc.stockAmount(shopStockUnits(branch, key), unit))}</span>
                </span>
                <span className="fin-step">
                  <button type="button" className="fin-step__btn" aria-label={`${stockItemName(key)} −`} disabled={locked || target <= 0} onClick={() => change({ stockTargets: { [key]: target - 1 } })}>
                    −
                  </button>
                  <b className="fin-step__val">{tc.stockAmount(target, unit)}</b>
                  <button type="button" className="fin-step__btn" aria-label={`${stockItemName(key)} +`} disabled={locked} onClick={() => change({ stockTargets: { [key]: target + 1 } })}>
                    +
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.marketingTitle}</h2>
        {toggleRow(tm.flyer, p.marketing.flyer, tm.perDay(marketingFeeThb(view, 'flyer_distribution')), () => mk({ flyer: !p.marketing.flyer }))}
        {toggleRow(tm.social, p.marketing.socialAds, tm.perDay(marketingFeeThb(view, 'social_media_ads')), () => mk({ socialAds: !p.marketing.socialAds }))}
        {toggleRow(tm.membership, p.marketing.membership, tm.perDay(marketingFeeThb(view, 'membership_program')), () => mk({ membership: !p.marketing.membership }))}
        {toggleRow(tm.delivery, p.marketing.delivery, null, () => mk({ delivery: !p.marketing.delivery }))}
        {toggleRow(tc.influencerRenew, p.marketing.influencer, null, () => mk({ influencer: !p.marketing.influencer }))}
        <div className="mk-card pol-mk">
          <span className="mk-text">
            <span className="mk-name">{tm.menuPromotion}</span>
            <span className="mk-cost">{tm.perDay(marketingFeeThb(view, 'menu_promotion'))}</span>
          </span>
          <span className="mk-opts">
            <button type="button" className={`mk-chip ${p.marketing.menuPromotion == null ? 'mk-chip--on' : ''}`} disabled={locked} onClick={() => mk({ menuPromotion: null })}>
              {tc.promoNone}
            </button>
            {menus.map((m) => (
              <button key={m} type="button" className={`mk-chip ${p.marketing.menuPromotion === m ? 'mk-chip--on' : ''}`} disabled={locked} onClick={() => mk({ menuPromotion: m })}>
                {getProduct(m).displayNameTh}
              </button>
            ))}
          </span>
        </div>
        <div className="mk-card pol-mk">
          <span className="mk-text">
            <span className="mk-name">{tm.storeDiscount}</span>
          </span>
          <span className="mk-opts">
            <button type="button" className={`mk-chip ${p.marketing.storeDiscountPct == null ? 'mk-chip--on' : ''}`} disabled={locked} onClick={() => mk({ storeDiscountPct: null })}>
              {tc.discountNone}
            </button>
            {STORE_DISCOUNT_RATES_PCT.map((pct: StoreDiscountPct) => (
              <button key={pct} type="button" className={`mk-chip ${p.marketing.storeDiscountPct === pct ? 'mk-chip--on' : ''}`} disabled={locked} onClick={() => mk({ storeDiscountPct: pct })}>
                {tm.pct(pct)}
              </button>
            ))}
          </span>
        </div>
      </section>

      <section className="info-card fin-card">
        <h2 className="info-card__title fin-title">{tc.operationsPolicyTitle}</h2>
        {toggleRow(tc.autoReplaceEquipment, p.autoReplaceEquipment !== false, null, () =>
          change({ autoReplaceEquipment: p.autoReplaceEquipment === false }),
        )}
      </section>

      {allBranches(state).length > 1 ? (
        <button type="button" className="btn btn-primary fin-btn pol-copy" disabled={locked} onClick={() => setCopying(true)}>
          {tc.copyPolicy}
        </button>
      ) : null}

      {copying ? (
        <CopySheet
          state={state}
          from={branch}
          onClose={() => setCopying(false)}
          onCopy={(ids) => {
            const r = copyBranchPolicy(state, id, ids);
            onStateChange(r.state);
            setCopying(false);
            setNote(tc.copied(r.result.copied));
          }}
        />
      ) : null}
    </div>
  );
}

function Stepper(props: { label: string; value: string; canLess: boolean; canMore: boolean; onLess: () => void; onMore: () => void }) {
  return (
    <li className="sum-row fin-steprow">
      <span>{props.label}</span>
      <span className="fin-step">
        <button type="button" className="fin-step__btn" aria-label={`${props.label} −`} disabled={!props.canLess} onClick={props.onLess}>
          −
        </button>
        <b className="fin-step__val">{props.value}</b>
        <button type="button" className="fin-step__btn" aria-label={`${props.label} +`} disabled={!props.canMore} onClick={props.onMore}>
          +
        </button>
      </span>
    </li>
  );
}

function CopySheet({ state, from, onClose, onCopy }: { state: GameState; from: Branch; onClose: () => void; onCopy: (ids: string[]) => void }) {
  const tc = content.company;
  const others = branchIdsInOrder(state).map((bid) => findBranch(state, bid)!).filter((b) => b.branchId !== from.branchId && b.businessTypeId === from.businessTypeId);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [shown, setShown] = useState(PAGE);
  const q = query.trim();
  const list = others.filter((b) => !q || nameOf(b).includes(q));
  const flip = (bid: string) =>
    setPicked((s) => {
      const n = new Set(s);
      if (n.has(bid)) n.delete(bid);
      else n.add(bid);
      return n;
    });
  return (
    <div className="modal-backdrop" role="dialog" aria-modal>
      <div className="modal-card sheet-card pol-sheet">
        <h2 className="sheet-card__title pol-sheet__title">
          {tc.copyTitle} <span className="fin-meta">{tc.copyPicked(picked.size)}</span>
        </h2>
        {others.length === 0 ? (
          <p className="info-card__empty">{tc.copyEmpty}</p>
        ) : (
          <>
            {others.length > 3 ? <input className="bl-search" value={query} placeholder={tc.policySearch} onChange={(e) => setQuery(e.target.value)} /> : null}
            <div className="pol-sheet__tools">
              <button type="button" className="mk-chip" onClick={() => setPicked(new Set([...picked, ...list.map((b) => b.branchId)]))}>
                {tc.copyAll}
              </button>
              <button type="button" className="mk-chip" onClick={() => setPicked(new Set())}>
                {tc.copyNone}
              </button>
            </div>
            <div className="pol-sheet__list">
              {list.slice(0, shown).map((b) => (
                <label key={b.branchId} className={`pol-pick ${picked.has(b.branchId) ? 'pol-pick--on' : ''}`}>
                  <input type="checkbox" checked={picked.has(b.branchId)} onChange={() => flip(b.branchId)} />
                  <span>{nameOf(b)}</span>
                </label>
              ))}
              {list.length > shown ? (
                <button type="button" className="btn btn-secondary bl-more" onClick={() => setShown((n) => n + PAGE)}>
                  {tc.policyShowMore(Math.min(PAGE, list.length - shown))}
                </button>
              ) : null}
            </div>
          </>
        )}
        <div className="footer-row">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            {tc.copyCancel}
          </button>
          <button type="button" className="btn btn-primary" disabled={picked.size === 0} onClick={() => onCopy([...picked])}>
            {tc.copyConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
