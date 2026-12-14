import { useMemo } from 'react';
import { PRODUCTS, businessOf, type SegmentId } from '../../config';
import { content } from '../../content';
import { segmentProfile, type PeakHourRange } from '../../engine';
import { readEntitlements } from '../../state';
import { SegmentIcon } from './SegmentIcon';

const fmtHour = (h: number) => `${String(h).padStart(2, '0')}:00`;

export function formatPeakRanges(ranges: readonly PeakHourRange[]): string {
  if (ranges.length === 0) return '—';
  return `${ranges.map((r) => `${fmtHour(r.from)}–${fmtHour(r.to)}`).join(', ')} น.`;
}

/**
 * Tap-to-inspect Customer Segment modal (AUM2-CHG-198): shows real engine stats for the selected
 * Customer Segment paired with the chosen/active business type (interest, peak hours + 24h bar chart,
 * spending ceiling, price sensitivity, average basket size, dine-in intent, delivery family bonus,
 * and favorite menus).
 */
export function SegmentDetailModal({
  segmentId,
  businessTypeId,
  onClose,
}: {
  segmentId: SegmentId;
  businessTypeId: string;
  onClose: () => void;
}) {
  const ov = content.marketing.overview;
  const d = ov.segmentDetail;
  const profile = useMemo(
    () => segmentProfile(segmentId, businessTypeId, readEntitlements()),
    [segmentId, businessTypeId],
  );
  const biz = businessOf(businessTypeId);
  const sellUnit = biz.text.sellUnit;
  const bizTitle = content.business.cards[biz.businessTypeId]?.title ?? biz.text.name;
  const maxWeight = Math.max(1, ...profile.hourlyWeights);
  const peakThreshold = maxWeight * 0.7;
  const ceilingMult = (profile.premiumCeilingPct / 100).toLocaleString('th-TH', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const avgBasket = profile.avgBasketUnits.toLocaleString('th-TH', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <div
      className="modal-backdrop seg-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={ov.segmentNames[segmentId]}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card sheet-card seg-modal">
        <div className="seg-modal__head">
          <span className="seg-modal__avatar">
            <SegmentIcon id={segmentId} className="seg-modal__icon" />
          </span>
          <div className="seg-modal__titles">
            <h2 className="sheet-card__title seg-modal__name">{ov.segmentNames[segmentId]}</h2>
            <span className="seg-modal__biz">{bizTitle}</span>
          </div>
          <span className={`seg-interest seg-interest--${profile.interestLevel}`}>
            <span>{d.interestLevel[profile.interestLevel]}</span>
            <b>{profile.propensityPct}%</b>
          </span>
        </div>

        <div className="sheet-card__scroll seg-modal__body">
          {profile.isDeliveryFamily ? <div className="seg-delivery-banner">{d.deliveryBadge}</div> : null}

          <section className="seg-panel">
            <div className="seg-panel__head">
              <span className="seg-panel__title">{d.peakHoursHeading}</span>
              <b className="seg-panel__value">{formatPeakRanges(profile.peakHours)}</b>
            </div>
            <div className="seg-chart24" role="img" aria-label={d.chartHeading}>
              {profile.hourlyWeights.map((w, h) => {
                const pct = Math.max(6, Math.round((w / maxWeight) * 100));
                const isPeak = w >= peakThreshold && w > 0;
                return (
                  <span key={h} className="seg-chart24__col" title={`${fmtHour(h)} (${w})`}>
                    <i
                      className={isPeak ? 'seg-chart24__bar seg-chart24__bar--peak' : 'seg-chart24__bar'}
                      style={{ height: `${w > 0 ? pct : 3}%` }}
                    />
                  </span>
                );
              })}
            </div>
            <div className="seg-chart24__ticks" aria-hidden="true">
              <span>00</span>
              <span>06</span>
              <span>12</span>
              <span>18</span>
              <span>23</span>
            </div>
          </section>

          <div className="seg-stats">
            <div className="seg-stat seg-stat--amber">
              <span className="seg-stat__label">{d.spendingLabel}</span>
              <b className="seg-stat__main">{d.spendingTier[profile.spendingTier]}</b>
              <span className="seg-stat__sub">{d.ceilingValue(ceilingMult)}</span>
            </div>

            <div className="seg-stat seg-stat--rose">
              <span className="seg-stat__label">{d.sensitivityLabel}</span>
              <b className="seg-stat__main">{d.sensitivityLevel[profile.priceSensitivity]}</b>
              <span className="seg-stat__sub">{d.elasticityHint(profile.priceElasticityE)}</span>
            </div>

            <div className={profile.businessSupportsDineIn ? 'seg-stat seg-stat--sky' : 'seg-stat seg-stat--sky seg-stat--wide'}>
              <span className="seg-stat__label">{d.basketLabel}</span>
              <b className="seg-stat__main">{d.basketValue(avgBasket, sellUnit)}</b>
              <span className="seg-stat__sub">{d.basketRange(profile.minBasketUnits, profile.maxBasketUnits, sellUnit)}</span>
            </div>

            {profile.businessSupportsDineIn ? (
              <div className="seg-stat seg-stat--teal">
                <span className="seg-stat__label">{d.dineInLabel}</span>
                <b className="seg-stat__main">{d.dineInValue(profile.avgDineInPct)}</b>
                <span className="seg-stat__sub">{d.dineInTakeaway(profile.avgDineInPct)}</span>
              </div>
            ) : null}
          </div>

          <section className="seg-panel">
            <div className="seg-panel__head">
              <span className="seg-panel__title">{d.favoritesHeading}</span>
            </div>
            {profile.favoriteMenus.length > 0 ? (
              <div className="seg-favs">
                {profile.favoriteMenus.map((m) => (
                  <span key={m.productId} className="seg-fav-chip">
                    {PRODUCTS[m.productId]?.displayNameTh ?? m.productId}
                  </span>
                ))}
              </div>
            ) : (
              <p className="seg-favs__empty">{d.favoritesNone}</p>
            )}
          </section>
        </div>

        <div className="footer-row">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {d.close}
          </button>
        </div>
      </div>
    </div>
  );
}
