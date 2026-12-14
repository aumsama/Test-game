import { useState } from 'react';
import { content } from '../../content';
import { BUSINESSES, SERVICE_STYLE_BY_BUSINESS, getDlcPack } from '../../config';
import { businessAccessOf, visibleBusinessIds } from '../../engine';
import { readEntitlements, type EntitlementState } from '../../state';
import { FormHeader } from '../components/FormHeader';

export type BusinessTypeId = string;

interface BusinessSelectScreenProps {
  onStartBusiness: (businessTypeId: BusinessTypeId) => void;
  /** Opening another branch (AUM2-CHG-135): the cash the career has now, and the way back to สาขาทั้งหมด. */
  cashThb?: number;
  onBack?: () => void;
  /** Optional account entitlements override (defaults to local account entitlements, AUM2-CHG-194). */
  entitlements?: EntitlementState;
}

export function BusinessSelectScreen({ onStartBusiness, cashThb, onBack, entitlements }: BusinessSelectScreenProps) {
  const t = content.business;
  const [selected, setSelected] = useState<BusinessTypeId | null>(null);
  const owned = entitlements ?? readEntitlements();
  const visibleIds = visibleBusinessIds(owned);

  return (
    <main className="screen screen--fixed">
      <FormHeader
        title={t.heading}
        tag={`${t.cashLabel} ${cashThb != null ? content.day.baht(cashThb) : t.cashAmount}`}
        onBack={onBack}
        backLabel={onBack ? content.branches.back : undefined}
      />

      <div className="scroll-frame">
        {visibleIds.map((id) => {
          const card = t.cards[id];
          const access = businessAccessOf(owned, id);
          const isLocked = access === 'locked';
          const pack = BUSINESSES[id]?.dlcId ? getDlcPack(BUSINESSES[id].dlcId!) : undefined;
          return (
            <button
              key={id}
              type="button"
              disabled={isLocked}
              className={`choice-card ${selected === id ? 'choice-card--selected' : ''} ${isLocked ? 'choice-card--locked' : ''}`}
              onClick={() => {
                if (!isLocked) setSelected(id);
              }}
            >
              <span className="biz-card__head">
                <span className="text-heading">{card.title}</span>
                <span className="biz-card__tags">
                  {isLocked ? <span className="dlc-tag">{t.dlcLockedBadge}</span> : null}
                  <span className={`service-tag service-tag--${SERVICE_STYLE_BY_BUSINESS[id] ?? 'takeaway'}`}>
                    {t.serviceStyle[SERVICE_STYLE_BY_BUSINESS[id] ?? 'takeaway']}
                  </span>
                </span>
              </span>
              <span className="text-body">{card.body}</span>
              {isLocked && pack ? <span className="text-label dlc-card-note">{t.dlcPackRequired(pack.nameTh)}</span> : null}
            </button>
          );
        })}
      </div>

      <div className="form-foot">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!selected}
          onClick={() => {
            if (selected) onStartBusiness(selected);
          }}
        >
          {selected ? t.cards[selected].start : t.cards.pork_skewer.start}
        </button>
      </div>
    </main>
  );
}
