import { useState, type ReactNode } from 'react';
import {
  DELIVERY_PLATFORM_FEE_PCT,
  getProduct,
  INFLUENCER_DAYS,
  MEMBERSHIP_DISCOUNT_PCT,
  STORE_DISCOUNT_RATES_PCT,
  type MarketingFeeId,
  type StoreDiscountPct,
} from '../../config';
import { content } from '../../content';
import {
  checkHireInfluencer,
  checkMarketingChange,
  hireInfluencer,
  isFeeItemOn,
  marketingDailyFeeThb,
  marketingDueOf,
  marketingOf,
  openMenu,
  setMarketing,
  type MarketingSettings,
  marketingFeeThb,
  influencerCostThb,
  influencerReputation,
  membershipExtraPct,
} from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { MarketOverview } from './MarketOverview';
import { BranchPlacePanel } from './BranchPlacePanel';
import { TeamPanel } from './ManagementPanels';

/** The three parts of การบริหาร (AUM2-CHG-125); marketing is the old โฆษณาและการตลาด screen, unchanged. */
export type ManagementSection = 'manager' | 'employee' | 'marketing';

interface MarketingScreenProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
  onBack: () => void;
  /** Which part opens first; defaults to marketing (the screen's old content). */
  initialSection?: ManagementSection;
  /** ย้ายร้าน and ปิดสาขา (AUM2-CHG-137). */
  onRelocate: () => void;
  onBranchClosed: () => void;
}

type Tab = 'overview' | 'employee' | 'ads' | 'promo' | 'channels';
type Tag = { text: string; tone: 'ok' | 'bad' };

/**
 * การบริหาร (AUM2-CHG-125): ผู้จัดการ, พนักงาน and การตลาด. The marketing part is the former โฆษณาและการตลาด
 * screen (AUM2-CHG-091, file 04 "Advertising and Marketing Screen").
 */
export function MarketingScreen({ state, onStateChange, onBack, initialSection = 'marketing', onRelocate, onBranchClosed }: MarketingScreenProps) {
  const t = content.marketing;
  const mg = content.management;
  const m = marketingOf(state);
  const locked = checkMarketingChange(state) != null;
  const menu = openMenu(state);
  const [tab, setTab] = useState<Tab>(initialSection === 'marketing' ? 'overview' : 'employee');
  const [promoPick, setPromoPick] = useState<string | null>(m.menuPromotion ?? menu[0]?.productId ?? null);
  const [discountPick, setDiscountPick] = useState<StoreDiscountPct | null>(m.storeDiscountPct);
  const [hiring, setHiring] = useState(false);

  const apply = (change: MarketingSettings) => onStateChange(setMarketing(state, change).state);
  const feeTag = (id: MarketingFeeId): Tag | null => {
    if (!isFeeItemOn(m, id)) return null;
    const due = marketingDueOf(m, id);
    return due > 0 ? { text: t.suspended(due), tone: 'bad' } : { text: t.on, tone: 'ok' };
  };
  const toggle = (on: boolean, change: MarketingSettings, disabled = false) => (
    <button
      type="button"
      className={`btn ${on ? 'btn-secondary' : 'btn-primary'} st-btn`}
      disabled={locked || disabled}
      onClick={() => apply(change)}
    >
      {on ? t.turnOff : t.turnOn}
    </button>
  );
  const hireRefusal = checkHireInfluencer(state);

  return (
    <main className="screen screen--fixed screen--head screen--compact marketing-screen">
      <GameHeader title={mg.heading} cashThb={state.cashThb} state={state} onBack={onBack} backLabel={`‹ ${t.back}`} />

      <div className="segmented" role="tablist">
        {(['overview', 'employee', 'ads', 'promo', 'channels'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`segmented__btn ${tab === id ? 'segmented__btn--on' : ''}`}
            onClick={() => setTab(id)}
          >
            {id === 'overview' ? t.tabOverview : id === 'employee' ? mg.tabEmployee : id === 'ads' ? t.tabAds : id === 'promo' ? t.tabPromo : t.tabChannels}
          </button>
        ))}
      </div>

      {tab === 'employee' ? (
        <div className="scroll-frame">
          <TeamPanel state={state} onStateChange={onStateChange} />
        </div>
      ) : (
      <div className="scroll-frame" key={tab}>
        <section className="market-group">
          {tab === 'overview' ? (
            <>
              <MarketOverview state={state} />
              <BranchPlacePanel state={state} onStateChange={onStateChange} onRelocate={onRelocate} onClosed={onBranchClosed} />
            </>
          ) : tab === 'ads' ? (
            <>
              <Card
                name={t.flyer}
                tag={feeTag('flyer_distribution')}
                cost={t.perDay(marketingFeeThb(state, 'flyer_distribution'))}
                effect={t.flyerEffect}
                action={toggle(m.flyer, { flyer: !m.flyer })}
              />
              <Card
                name={t.social}
                tag={feeTag('social_media_ads')}
                cost={t.perDay(marketingFeeThb(state, 'social_media_ads'))}
                effect={t.socialEffect}
                action={toggle(m.socialAds, { socialAds: !m.socialAds })}
              />
              <Card
                name={t.influencer}
                tag={m.influencerDaysLeft > 0 ? { text: t.daysLeft(m.influencerDaysLeft), tone: 'ok' } : null}
                cost={t.influencerCost(influencerCostThb(state))}
                effect={t.influencerEffect(influencerReputation(state), INFLUENCER_DAYS)}
                action={
                  m.influencerDaysLeft > 0 ? null : (
                    <button type="button" className="btn btn-primary st-btn" disabled={locked} onClick={() => setHiring(true)}>
                      {t.hire}
                    </button>
                  )
                }
              />
            </>
          ) : tab === 'promo' ? (
            <>
              <Card
                name={t.menuPromotion}
                tag={feeTag('menu_promotion')}
                cost={t.perDay(marketingFeeThb(state, 'menu_promotion'))}
                effect={t.menuPromotionEffect}
                action={toggle(m.menuPromotion != null, { menuPromotion: m.menuPromotion != null ? null : promoPick }, !promoPick)}
                extra={
                  menu.length > 0 ? (
                    <select
                      className="hour-field__select mk-select"
                      value={m.menuPromotion ?? promoPick ?? ''}
                      disabled={locked}
                      onChange={(e) => {
                        setPromoPick(e.target.value);
                        if (m.menuPromotion != null) apply({ menuPromotion: e.target.value });
                      }}
                    >
                      {menu.map((item) => (
                        <option key={item.productId} value={item.productId}>
                          {getProduct(item.productId).displayNameTh}
                        </option>
                      ))}
                    </select>
                  ) : null
                }
              />
              <Card
                name={t.storeDiscount}
                tag={m.storeDiscountPct != null ? { text: t.on, tone: 'ok' } : null}
                cost={t.storeDiscountCost}
                effect={t.storeDiscountEffect}
                action={toggle(
                  m.storeDiscountPct != null,
                  { storeDiscountPct: m.storeDiscountPct != null ? null : discountPick },
                  discountPick == null,
                )}
                extra={
                  <span className="mk-opts">
                    {STORE_DISCOUNT_RATES_PCT.map((pct) => {
                      const on = (m.storeDiscountPct ?? discountPick) === pct;
                      return (
                        <button
                          key={pct}
                          type="button"
                          className={`mk-chip ${on ? 'mk-chip--on' : ''}`}
                          aria-pressed={on}
                          disabled={locked}
                          onClick={() => {
                            setDiscountPick(pct);
                            if (m.storeDiscountPct != null) apply({ storeDiscountPct: pct });
                          }}
                        >
                          {t.pct(pct)}
                        </button>
                      );
                    })}
                  </span>
                }
              />
              <Card
                name={t.membership}
                tag={feeTag('membership_program')}
                cost={t.perDay(marketingFeeThb(state, 'membership_program'))}
                effect={t.membershipEffect(membershipExtraPct(state), MEMBERSHIP_DISCOUNT_PCT)}
                action={toggle(m.membership, { membership: !m.membership })}
              />
            </>
          ) : (
            <Card
              name={t.delivery}
              tag={m.delivery ? { text: t.on, tone: 'ok' } : null}
              cost={t.deliveryCost(DELIVERY_PLATFORM_FEE_PCT)}
              effect={t.deliveryEffect}
              action={toggle(m.delivery, { delivery: !m.delivery })}
            />
          )}
        </section>
      </div>
      )}

      {tab !== 'employee' ? (
        <footer className="form-foot">
          <p className="text-label menu-foot__note">{locked ? t.lockedNote : t.footNote(marketingDailyFeeThb(state))}</p>
        </footer>
      ) : null}

      {hiring ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{t.influencer}</h2>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{t.payNow}</span>
                <b>{t.baht(influencerCostThb(state))}</b>
              </li>
              <li className="sum-row">
                <span>{t.effect}</span>
                <b>{t.reputation(influencerReputation(state))}</b>
              </li>
              <li className="sum-row">
                <span>{t.duration}</span>
                <b>{t.days(INFLUENCER_DAYS)}</b>
              </li>
            </ul>
            {hireRefusal === 'not_enough_cash' ? <p className="cart-notice">{t.notEnoughCash}</p> : null}
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setHiring(false)}>
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={hireRefusal != null}
                onClick={() => {
                  onStateChange(hireInfluencer(state).state);
                  setHiring(false);
                }}
              >
                {t.confirmHire}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function Card({
  name,
  tag,
  cost,
  effect,
  action,
  extra,
}: {
  name: string;
  tag: Tag | null;
  cost: string;
  effect: string;
  action: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className="mk-card">
      <span className="mk-text">
        <span className="mk-name">
          {name}
          {tag ? <span className={`st-tag st-tag--${tag.tone}`}>{tag.text}</span> : null}
        </span>
        <span className="mk-cost">{cost}</span>
        <span className="mk-eff">{effect}</span>
      </span>
      {action}
      {extra}
    </div>
  );
}
