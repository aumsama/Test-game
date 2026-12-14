import { useMemo, useState } from 'react';
import { content } from '../../content';
import { allBranches, branchHasFreeSlot, branchView, employeeSlotsOpen, employeeSlotsUsed, findProvince } from '../../engine';
import type { GameState } from '../../state';
import { ShopLogo } from './ShopLogo';

/** Branches shown at a time; more come with ดูเพิ่ม, so thousands of branches stay smooth. */
const PAGE = 20;

/**
 * Pick the branch a person goes to (AUM2-CHG-136): only branches with a free employee slot are listed, in branch
 * order, with a search box for careers with many branches.
 */
export function BranchPickModal({
  state,
  title,
  excludeId,
  onPick,
  onCancel,
}: {
  state: GameState;
  title: string;
  excludeId?: string;
  onPick: (branchId: string) => void;
  onCancel: () => void;
}) {
  const t = content.branches;
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const rows = useMemo(
    () =>
      allBranches(state)
        .filter((b) => b.branchId !== excludeId && branchHasFreeSlot(state, b.branchId))
        .map((b) => {
          const view = branchView(state, b.branchId);
          let province = '';
          try {
            province = findProvince(b.provinceId).name;
          } catch {
            province = '';
          }
          return {
            id: b.branchId,
            name: b.shopName ?? content.equipment.overviewHeading,
            place: [province, b.marketArea ? content.location.categoryNames[b.marketArea.marketCategoryId] : ''].filter(Boolean).join(' · '),
            businessTypeId: b.businessTypeId,
            tier: b.marketArea?.trafficTier,
            free: employeeSlotsOpen(view) - employeeSlotsUsed(view),
          };
        }),
    [state, excludeId],
  );
  const q = query.trim();
  const visible = q ? rows.filter((r) => r.name.includes(q)) : rows;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal>
      <div className="modal-card">
        <h2 className="text-heading">{title}</h2>
        {rows.length > PAGE ? <input className="bl-search" value={query} placeholder={t.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} /> : null}
        <div className="menu-pick">
          {rows.length === 0 ? <p className="text-body">{t.pickNoSlot}</p> : visible.length === 0 ? <p className="text-body">{t.noMatch}</p> : null}
          {visible.slice(0, shown).map((r) => (
            <button key={r.id} type="button" className="choice-card mg-pick" onClick={() => onPick(r.id)}>
              <ShopLogo businessTypeId={r.businessTypeId} tier={r.tier} className="bl-card__icon" />
              <span className="mg-pick__text">
                <span className="text-body mg-pick__name">{r.name}</span>
                {r.place ? <span className="text-label">{r.place}</span> : null}
                <span className="text-label">{t.pickFree(r.free)}</span>
              </span>
              <span className="mg-btn mg-btn--go mg-pick__go">{t.pickThis}</span>
            </button>
          ))}
          {visible.length > shown ? (
            <button type="button" className="btn btn-secondary bl-more" onClick={() => setShown((n) => n + PAGE)}>
              {t.showMore(Math.min(PAGE, visible.length - shown))}
            </button>
          ) : null}
        </div>
        <button type="button" className="btn mg-btn mg-btn--neutral" onClick={onCancel}>
          {content.management.cancel}
        </button>
      </div>
    </div>
  );
}
