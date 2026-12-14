import { useMemo, useState } from 'react';
import { content } from '../../content';
import { FormHeader } from '../components/FormHeader';
import { LocationIcon } from '../components/LocationIcon';
import { ShopLogo } from '../components/ShopLogo';
import { SegmentIcon } from '../components/SegmentIcon';
import { SegmentMix } from '../components/SegmentMix';
import { SegmentDetailModal } from '../components/SegmentDetailModal';
import type { MarketCategoryId, SegmentId } from '../../config';
import {
  PROVINCES,
  areaCustomerAnalysis,
  categorySummaries,
  competitorRangeOf,
  generateMarketAreas,
  generateTakeoverOffer,
  provinceAreaCount,
  depositAfterNeg,
  shopSizesForBusiness,
  tierOffers,
  type MarketArea,
  type Province,
  type ShopTakeoverOffer,
  type TierOffer,
} from '../../engine';
import type { BusinessTypeId } from './BusinessSelectScreen';

interface LocationSelectScreenProps {
  gameSeed: number;
  businessTypeId: BusinessTypeId;
  /** Market Area ids of branches the player already owns; empty for a new career (AUM2-CHG-099). */
  ownedAreaIds?: readonly string[];
  /** The player's NEG points: they lower the deposit shown and paid (AUM2-CHG-129). */
  neg?: number;
  /** Custom deposit calculator (e.g. newBranchDepositThb with growth investor perk); defaults to depositAfterNeg. */
  depositForArea?: (depositThb: number) => number;
  /** The player's cash: an area whose deposit is higher than this cannot be chosen. */
  cashThb?: number;
  /** Current career day (passed only in new-branch flow to show deterministic weekly Shop Takeover offers, AUM2-CHG-186). */
  day?: number;
  onBack: () => void;
  onSelectArea: (area: MarketArea, province: Province) => void;
  /** Passed only when opening a new branch (never New Game or Relocate). */
  onSelectTakeover?: (area: MarketArea, province: Province, offer: ShopTakeoverOffer) => void;
}

type Step = 'province' | 'category' | 'area';

// Owner decision 2026-11-27: provinces are one scrolling list in Thai alphabetical order.
const PROVINCES_SORTED = [...PROVINCES].sort((a, b) => a.name.localeCompare(b.name, 'th'));

// File 04 "Location Selection": province → Market Category → three Tier cards (AUM2-CHG-099) → เลือกทำเลนี้.
export function LocationSelectScreen({
  gameSeed,
  businessTypeId,
  ownedAreaIds = [],
  neg = 0,
  depositForArea,
  cashThb,
  day,
  onBack,
  onSelectArea,
  onSelectTakeover,
}: LocationSelectScreenProps) {
  const t = content.location;
  const [step, setStep] = useState<Step>('province');
  const [query, setQuery] = useState('');
  const [province, setProvince] = useState<Province | null>(null);
  const [categoryId, setCategoryId] = useState<MarketCategoryId | null>(null);
  // Only the sizes the business's takeaway / dine-in tag allows (AUM2-CHG-152).
  const sizes = shopSizesForBusiness(businessTypeId);
  const [shopSizeSqm, setShopSizeSqm] = useState(sizes[0].sqm);
  const [inspecting, setInspecting] = useState<{ area: MarketArea; offer: ShopTakeoverOffer } | null>(null);
  const [inspectSegment, setInspectSegment] = useState<SegmentId | null>(null);

  const calcDeposit = (raw: number) => (depositForArea ? depositForArea(raw) : depositAfterNeg(raw, neg));

  const visibleProvinces = useMemo(
    () => PROVINCES_SORTED.filter((p) => p.name.includes(query.trim())),
    [query],
  );

  const summaries = useMemo(() => (province ? categorySummaries(province) : []), [province]);
  const areas = useMemo(
    () => (province && categoryId ? generateMarketAreas(gameSeed, province, categoryId, shopSizeSqm, day ?? 1) : []),
    [gameSeed, province, categoryId, shopSizeSqm, day],
  );
  const offers = useMemo(() => tierOffers(areas, ownedAreaIds), [areas, ownedAreaIds]);
  const areaInsight = useMemo(
    () => (categoryId ? areaCustomerAnalysis(categoryId, businessTypeId) : null),
    [categoryId, businessTypeId],
  );

  const takeoverByTier = useMemo(() => {
    const map: Partial<Record<TierOffer['tier'], ShopTakeoverOffer>> = {};
    if (day == null || !onSelectTakeover) return map;
    for (const offer of offers) {
      if (!offer.area) continue;
      const tk = generateTakeoverOffer(gameSeed, day, offer.area, businessTypeId);
      if (tk) map[offer.tier] = tk;
    }
    return map;
  }, [day, onSelectTakeover, offers, gameSeed, businessTypeId]);

  const goBack = () => {
    setInspecting(null);
    setInspectSegment(null);
    if (step === 'area') setStep('category');
    else if (step === 'category') setStep('province');
    else onBack();
  };

  const heading =
    step === 'province' || !province
      ? t.provinceHeading
      : step === 'category' || !categoryId
        ? t.categoryHeading(province.name)
        : t.areaHeading(province.name, t.categoryNames[categoryId]);

  return (
    <main className="screen screen--fixed">
      <FormHeader
        title={heading}
        tag={content.business.cards[businessTypeId].title}
        onBack={goBack}
        backLabel={t.back}
      />

      {step === 'province' && (
        <>
          <input
            className="field-input"
            value={query}
            placeholder={t.provinceSearchPlaceholder}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
          />
          {visibleProvinces.length === 0 ? (
            <p className="loc-not-found">{t.provinceNotFound}</p>
          ) : (
            <div className="scroll-frame province-scroll">
              {visibleProvinces.map((p) => (
                <button
                  key={p.provinceId}
                  type="button"
                  className="tile"
                  onClick={() => {
                    setProvince(p);
                    setCategoryId(null);
                    setStep('category');
                  }}
                >
                  <span className="text-body">{p.name}</span>
                  <span className="text-label">{t.provinceAreaCount(provinceAreaCount(p))}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {step === 'category' && province && (
        <>
          <div className="scroll-frame">
            {summaries.map((s) => (
              <button
                key={s.marketCategoryId}
                type="button"
                className="loc-category"
                onClick={() => {
                  setCategoryId(s.marketCategoryId);
                  setStep('area');
                }}
              >
                <LocationIcon id={s.marketCategoryId} className="loc-category__pic" />
                <span className="loc-category__card">
                  <span className="loc-category__head">
                    <span className="text-heading">{t.categoryNames[s.marketCategoryId]}</span>
                  </span>
                  <span className="text-body loc-category__desc">{t.categoryDescriptions[s.marketCategoryId]}</span>
                  <span className="text-label loc-category__count">{t.categoryAreaCount(s.areaCount)}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {step === 'area' && province && categoryId && (
        <div className="scroll-frame">
          <SegmentMix
            categoryId={categoryId}
            title={content.marketing.overview.segmentsTitle}
            className="loc-mix"
            bars={false}
            onSelectSegment={setInspectSegment}
            tapHint={content.marketing.overview.segmentsTapHint}
          />
          {areaInsight ? (
            <section className="loc-insight">
              <div className="loc-insight__head">{content.marketing.overview.areaAnalysis.compactTitle}</div>
              <div className="loc-insight__targets">
                <span className="loc-insight__sub">{content.marketing.overview.areaAnalysis.topTargetsLabel}</span>
                <div className="loc-insight__chips">
                  {areaInsight.topSegments.map((s) => (
                    <button
                      key={s.segmentId}
                      type="button"
                      className="loc-target-chip"
                      onClick={() => setInspectSegment(s.segmentId)}
                    >
                      <SegmentIcon id={s.segmentId} className="loc-target-chip__icon" />
                      <span>{content.marketing.overview.segmentNames[s.segmentId]}</span>
                      <b>{s.demandSharePct.toLocaleString('th-TH', { maximumFractionDigits: 1 })}%</b>
                    </button>
                  ))}
                </div>
              </div>
              <div className="loc-insight__stats">
                <div className={areaInsight.businessSupportsDineIn ? 'loc-insight__stat' : 'loc-insight__stat loc-insight__stat--wide'}>
                  <span>{content.marketing.overview.areaAnalysis.spendingLabel}</span>
                  <b>
                    {content.marketing.overview.segmentDetail.spendingTier[areaInsight.spendingTier]} ·{' '}
                    {(areaInsight.avgPremiumCeilingPct / 100).toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} เท่า
                  </b>
                </div>
                {areaInsight.businessSupportsDineIn ? (
                  <div className="loc-insight__stat">
                    <span>{content.marketing.overview.areaAnalysis.dineInLabel}</span>
                    <b>{content.marketing.overview.areaAnalysis.pctWhole(areaInsight.avgDineInPct)}</b>
                  </div>
                ) : null}
                <div className="loc-insight__stat loc-insight__stat--wide">
                  <span>{content.marketing.overview.areaAnalysis.bestHoursLabel}</span>
                  <b>
                    {content.marketing.overview.areaAnalysis.bestHoursValue(
                      `${String(areaInsight.bestWindow.openHour).padStart(2, '0')}:00`,
                      `${String(areaInsight.bestWindow.closeHour).padStart(2, '0')}:00`,
                      areaInsight.bestWindow.coveragePct,
                    )}
                  </b>
                </div>
              </div>
            </section>
          ) : null}
          {sizes.length > 1 && (
            <div className="size-pick" role="radiogroup" aria-label={t.shopSizeHeading}>
              {sizes.map((s) => (
                <button
                  key={s.sqm}
                  type="button"
                  role="radio"
                  aria-checked={s.sqm === shopSizeSqm}
                  className={`size-pick__btn ${s.sqm === shopSizeSqm ? 'size-pick__btn--on' : ''}`}
                  onClick={() => setShopSizeSqm(s.sqm)}
                >
                  {t.shopSize(s.sqm)}
                </button>
              ))}
            </div>
          )}
          {offers.map((offer) => {
            const takeover = takeoverByTier[offer.tier] ?? null;
            return (
              <TierCard
                businessTypeId={businessTypeId}
                depositThb={offer.area ? calcDeposit(offer.area.deposit) : 0}
                shortThb={offer.area && cashThb != null ? Math.max(0, calcDeposit(offer.area.deposit) - cashThb) : 0}
                key={offer.tier}
                offer={offer}
                takeover={takeover}
                onInspectTakeover={
                  offer.area && takeover
                    ? () => setInspecting({ area: offer.area!, offer: takeover })
                    : undefined
                }
                onSelect={() => {
                  if (offer.area) onSelectArea(offer.area, province);
                }}
              />
            );
          })}
        </div>
      )}

      {inspecting && province && onSelectTakeover && (
        <TakeoverDetailModal
          area={inspecting.area}
          offer={inspecting.offer}
          depositThb={calcDeposit(inspecting.area.deposit)}
          onClose={() => setInspecting(null)}
          onConfirm={() => {
            const { area, offer } = inspecting;
            setInspecting(null);
            onSelectTakeover(area, province, offer);
          }}
        />
      )}

      {inspectSegment ? (
        <SegmentDetailModal
          segmentId={inspectSegment}
          businessTypeId={businessTypeId}
          onClose={() => setInspectSegment(null)}
        />
      ) : null}
    </main>
  );
}

function TierCard({
  businessTypeId,
  offer,
  depositThb,
  shortThb,
  takeover,
  onInspectTakeover,
  onSelect,
}: {
  businessTypeId: string;
  offer: TierOffer;
  depositThb: number;
  /** How much cash is missing for the deposit (0 when the player can pay it). */
  shortThb: number;
  takeover: ShopTakeoverOffer | null;
  onInspectTakeover?: () => void;
  onSelect: () => void;
}) {
  const t = content.location;
  const { tier, area, owned, total } = offer;
  const [minCompetitors, maxCompetitors] = competitorRangeOf(tier);
  // Every area of a tier has the same traffic, rent and deposit; only the competitor draw differs per area.
  const shown = area;
  return (
    <section className="area-card">
      <div className="area-card__head">
        <span className="loc-name">
          <span className="loc-tier-tile">
            <ShopLogo businessTypeId={businessTypeId} tier={tier} className="loc-tier-tile__pic" />
          </span>
          <span className="loc-tier-col">
            <span className={`tier-badge tier-badge--${tier}`}>{t.tierNames[tier]}</span>
            <span className="loc-tier-tags">
              {shown ? <span className="size-tag">{t.shopSize(shown.shopSizeSqm)}</span> : null}
              {takeover ? <span className="takeover-badge">{t.takeoverBadge}</span> : null}
            </span>
          </span>
        </span>
      </div>
      {total === 0 || !shown ? (
        <p className="text-label">{total === 0 ? t.emptyTier : t.tierFull}</p>
      ) : (
        <dl className="stat-grid">
          <Stat label={t.trafficLabel} value={t.people(shown.dailyTraffic)} />
          <Stat label={t.rentLabel} value={t.baht(shown.rentPerDay)} />
          <Stat label={t.depositLabel} value={t.baht(depositThb)} />
          <Stat label={t.competitorLabel} value={t.competitorRange(minCompetitors, maxCompetitors)} />
          <Stat label={t.hoursLabel} value={t.hours(shown.allowedHours.open, shown.allowedHours.close)} />
          <Stat label={t.ownedLabel} value={t.ownedCount(owned, total)} />
        </dl>
      )}
      {shortThb > 0 ? <p className="text-label fin-warn">{t.depositShort(shortThb)}</p> : null}
      {takeover && onInspectTakeover ? (
        <div className="area-card__actions">
          <button type="button" className="btn btn-takeover" onClick={onInspectTakeover}>
            {t.takeoverViewBtn}
          </button>
          <button type="button" className="btn btn-primary" disabled={!area || shortThb > 0} onClick={onSelect}>
            {t.selectArea}
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-primary" disabled={!area || shortThb > 0} onClick={onSelect}>
          {t.selectArea}
        </button>
      )}
    </section>
  );
}

function TakeoverDetailModal({
  area,
  offer,
  depositThb,
  onClose,
  onConfirm,
}: {
  area: MarketArea;
  offer: ShopTakeoverOffer;
  depositThb: number;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const t = content.location;
  const totalCount = offer.counters.length + offer.equipment.length;
  const savedThb = Math.max(0, offer.originalTotalThb - offer.takeoverPriceThb);
  const totalToday = offer.takeoverPriceThb + depositThb;

  return (
    <div className="modal-backdrop takeover-backdrop" role="dialog" aria-modal="true" aria-label={t.takeoverModalTitle}>
      <div className="modal-card sheet-card takeover-modal">
        <div className="takeover-modal__head">
          <h2 className="sheet-card__title">{t.takeoverModalTitle}</h2>
          <div className="takeover-modal__tags">
            <span className={`takeover-tier takeover-tier--${offer.packageTier}`}>{t.takeoverTierNames[offer.packageTier]}</span>
            <span className="size-tag">{t.shopSize(area.shopSizeSqm)}</span>
          </div>
        </div>

        <div className="takeover-summary">
          <div className="takeover-summary__row">
            <span className="text-label">{t.takeoverSummaryPrice}</span>
            <strong className="text-number">{t.baht(offer.takeoverPriceThb)}</strong>
          </div>
          <div className="takeover-summary__row">
            <span className="text-label">{t.takeoverDepositRow}</span>
            <strong className="text-number">{t.baht(depositThb)}</strong>
          </div>
          <div className="takeover-summary__row takeover-summary__row--total">
            <span className="text-body">{t.takeoverTotalToday}</span>
            <strong className="text-number">{t.baht(totalToday)}</strong>
          </div>
          {savedThb > 0 ? <div className="takeover-summary__saved">{t.takeoverSavedNote(savedThb)}</div> : null}
        </div>

        <div className="takeover-items-label">{t.takeoverItemsHeading(totalCount)}</div>
        <div className="sheet-card__scroll takeover-list">
          {offer.counters.map((c, idx) => (
            <div key={c.tempId} className="takeover-item">
              <div className="takeover-item__top">
                <span className="takeover-item__name">
                  {c.compact ? content.equipment.shopLayoutCompactCounter : content.equipment.shopLayoutCounter} #{idx + 1}
                </span>
                <strong className="takeover-item__price">{t.takeoverBookValue(c.bookValueThb)}</strong>
              </div>
              <div className="takeover-item__meta">
                <span>{t.takeoverOriginalPrice(c.originalPurchasePriceThb)}</span>
                <span>{t.takeoverDaysLeft(c.estimatedDaysLeft)}</span>
              </div>
            </div>
          ))}
          {offer.equipment.map((item, idx) => (
            <div key={`${item.pointId}-${idx}`} className="takeover-item">
              <div className="takeover-item__top">
                <span className="takeover-item__name">{content.equipment.names[item.equipmentId] ?? item.equipmentId}</span>
                <strong className="takeover-item__price">{t.takeoverBookValue(item.bookValueThb)}</strong>
              </div>
              <div className="takeover-item__meta">
                <span>{t.takeoverOriginalPrice(item.originalPurchasePriceThb)}</span>
                <span>{t.takeoverDaysLeft(item.estimatedDaysLeft)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="footer-row">
          <button type="button" className="btn btn-muted" onClick={onClose}>
            {t.takeoverCloseBtn}
          </button>
          <button type="button" className="btn btn-takeover" onClick={onConfirm}>
            {t.takeoverSelectBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <dt className="text-label">{label}</dt>
      <dd className="text-number">{value}</dd>
    </div>
  );
}
