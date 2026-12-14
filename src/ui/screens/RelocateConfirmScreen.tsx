import { useState } from 'react';
import { content } from '../../content';
import { downsizePlan, findProvince, relocateQuote, type MarketArea, type Province } from '../../engine';
import type { GameState } from '../../state';
import { FormHeader } from '../components/FormHeader';

interface RelocateConfirmScreenProps {
  state: GameState;
  area: MarketArea;
  province: Province;
  onBack: () => void;
  /** keepEmployeeIds: who stays when the new shop has fewer staff slots (AUM2-CHG-156). */
  onConfirm: (keepEmployeeIds?: string[]) => void;
}

/** ยืนยันย้ายร้าน (AUM2-CHG-137, design §7): old and new Area, both deposits, both rents and the cash after moving. */
export function RelocateConfirmScreen({ state, area, province, onBack, onConfirm }: RelocateConfirmScreenProps) {
  const t = content.branches;
  const loc = content.location;
  const old = state.branch.marketArea ?? null;
  let oldProvince = '';
  try {
    oldProvince = findProvince(state.branch.provinceId).name;
  } catch {
    oldProvince = '';
  }
  const quote = relocateQuote(state, { marketArea: { ...area }, depositThb: area.deposit });
  const short = quote.cashAfterThb < 0;
  // A smaller shop (AUM2-CHG-156): tables that lose their point, and staff beyond the new slots.
  const plan = downsizePlan(state, { shopSizeSqm: area.shopSizeSqm });
  const [keep, setKeep] = useState<string[]>(() => plan.staffCandidates.slice(0, plan.staffSlots).map((e) => e.employeeId));
  const keepOk = plan.staffOver === 0 || keep.length === plan.staffSlots;
  const toggle = (id: string) =>
    setKeep((k) => (k.includes(id) ? k.filter((x) => x !== id) : k.length < plan.staffSlots ? [...k, id] : k));
  const names = content.equipment.names;

  return (
    <main className="screen screen--fixed">
      <FormHeader title={t.relocateHeading} onBack={onBack} backLabel={loc.back} />

      <div className="scroll-frame">
        <section className="area-card">
          <div className="stat">
            <span className="text-label">{t.relocateFrom}</span>
            <span className="text-body">{[old ? loc.categoryNames[old.marketCategoryId] : '', oldProvince].filter(Boolean).join(' · ')}</span>
          </div>
          <div className="stat">
            <span className="text-label">{t.relocateTo}</span>
            <span className="text-body">
              {loc.areaName(area.ordinal)} · {loc.categoryNames[area.marketCategoryId]} · {province.name}
            </span>
          </div>
          <span className={`tier-badge tier-badge--${area.trafficTier}`}>{loc.tierNames[area.trafficTier]}</span>
          <dl className="stat-grid">
            <div className="stat">
              <dt className="text-label">{`${t.rentPerDay} (${t.relocateFrom})`}</dt>
              <dd className="text-number">{loc.baht(quote.oldRentThb)}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{`${t.rentPerDay} (${t.relocateTo})`}</dt>
              <dd className="text-number">{loc.baht(quote.newRentThb)}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{t.depositBack}</dt>
              <dd className="text-number bl-good">{`+${loc.baht(quote.oldDepositThb)}`}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{t.depositPay}</dt>
              <dd className="text-number mg-bad">{`−${loc.baht(quote.newDepositThb)}`}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{t.cashNow}</dt>
              <dd className="text-number">{loc.baht(state.cashThb)}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{t.cashAfterMove}</dt>
              <dd className={`text-number ${short ? 'mg-bad' : ''}`}>{loc.baht(quote.cashAfterThb)}</dd>
            </div>
          </dl>
          <p className="mg-alert">{t.relocateToday}</p>
        </section>
        {plan.toBag.length > 0 || plan.sold.length > 0 ? (
          <section className="area-card">
            <h2 className="text-heading">{t.downsizeItems}</h2>
            <ul className="sum-list">
              {plan.toBag.map((e) => (
                <li key={e.instanceId} className="sum-row">
                  <span>{names[e.equipmentId] ?? e.equipmentId}</span>
                  <span>{t.downsizeToBag}</span>
                </li>
              ))}
              {plan.sold.map(({ equipment, priceThb }) => (
                <li key={equipment.instanceId} className="sum-row">
                  <span>{names[equipment.equipmentId] ?? equipment.equipmentId}</span>
                  <span>{t.downsizeSold(loc.baht(priceThb))}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {plan.staffOver > 0 ? (
          <section className="area-card">
            <h2 className="text-heading">{t.downsizeStaff(plan.staffSlots)}</h2>
            <div className="choice-stack">
              {plan.staffCandidates.map((e) => {
                const on = keep.includes(e.employeeId);
                return (
                  <button
                    key={e.employeeId}
                    type="button"
                    className={`choice-card ${on ? 'choice-card--selected' : ''}`}
                    aria-pressed={on}
                    onClick={() => toggle(e.employeeId)}
                  >
                    <span className="text-body">{e.name}</span>
                    <span className="text-label">{on ? t.downsizeStays : t.downsizeWaits}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>

      <div className="form-foot">
        {short ? <p className="text-label mg-bad">{t.relocateShort}</p> : null}
        {!keepOk ? <p className="text-label mg-bad">{t.downsizePick(plan.staffSlots)}</p> : null}
        <button type="button" className="btn btn-primary" disabled={short || !keepOk} onClick={() => onConfirm(plan.staffOver > 0 ? keep : undefined)}>
          {t.relocateYes}
        </button>
      </div>
    </main>
  );
}
