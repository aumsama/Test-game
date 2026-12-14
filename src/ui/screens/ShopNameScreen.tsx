import { useState } from 'react';
import { PRODUCTS } from '../../config';
import { content } from '../../content';
import { FormHeader } from '../components/FormHeader';
import {
  BRAND_LAUNCH_DAYS,
  BRAND_UNITS_PER_REP,
  createBrandLaunch,
  depositAfterNeg,
  type BrandCandidate,
  type MarketArea,
  type MenuCopyCandidate,
  type Province,
  type ShopTakeoverOffer,
} from '../../engine';
import type { BranchBrandLaunch } from '../../state';
import type { BusinessTypeId } from './BusinessSelectScreen';

interface ShopNameScreenProps {
  businessTypeId: BusinessTypeId;
  province: Province;
  area: MarketArea;
  /** The player's NEG points: they lower the deposit (AUM2-CHG-129). */
  neg?: number;
  /** Actual deposit after NEG and any perks (defaults to depositAfterNeg). */
  depositThb?: number;
  /** Optional Shop Takeover package chosen on LocationSelectScreen (AUM2-CHG-186). */
  takeoverOffer?: ShopTakeoverOffer | null;
  /** Existing branches of the same business type eligible for Brand Inheritance (AUM2-CHG-186). */
  brandCandidates?: readonly BrandCandidate[];
  /** Existing branches of the same business type eligible for copying recipes and prices before company registration (AUM2-CHG-190). */
  menuCopyCandidates?: readonly MenuCopyCandidate[];
  onBack: () => void;
  onConfirm: (shopName: string, brandLaunch?: BranchBrandLaunch | null, copyMenuFromBranchId?: string | null) => void;
  /** Opening another branch (AUM2-CHG-135): cash before and after paying today, and the confirm button's words. */
  cash?: { nowThb: number; afterThb: number };
  confirmLabel?: string;
}

// File 04 "Location Selection": ตั้งชื่อร้าน shows the business and the chosen Area, then ยืนยันตั้งร้าน.
export function ShopNameScreen({
  businessTypeId,
  province,
  area,
  neg = 0,
  depositThb,
  takeoverOffer,
  brandCandidates = [],
  menuCopyCandidates = [],
  onBack,
  onConfirm,
  cash,
  confirmLabel,
}: ShopNameScreenProps) {
  const t = content.location;
  const hasBrandChoices = brandCandidates.length > 0;
  const hasMenuCopyChoices = menuCopyCandidates.length > 0;
  const [brandMode, setBrandMode] = useState<'inherit' | 'new'>(hasBrandChoices ? 'inherit' : 'new');
  const [sourceId, setSourceId] = useState<string>(brandCandidates[0]?.branchId ?? '');
  const [menuCopyMode, setMenuCopyMode] = useState<'copy' | 'fresh'>(hasMenuCopyChoices ? 'copy' : 'fresh');
  const [menuSourceId, setMenuSourceId] = useState<string>(menuCopyCandidates[0]?.branchId ?? '');
  const [menuSourceManual, setMenuSourceManual] = useState(false);
  const [suffix, setSuffix] = useState<string>(() => (hasBrandChoices ? `สาขา ${brandCandidates.length + 1}` : ''));
  const [name, setName] = useState('');

  const selectedCandidate =
    hasBrandChoices && brandMode === 'inherit'
      ? brandCandidates.find((c) => c.branchId === sourceId) ?? brandCandidates[0]
      : null;

  const selectedMenuSource =
    hasMenuCopyChoices && menuCopyMode === 'copy'
      ? menuCopyCandidates.find((c) => c.branchId === menuSourceId) ?? menuCopyCandidates[0]
      : null;

  const finalName = selectedCandidate
    ? `${selectedCandidate.brandName}${suffix.trim() ? ` ${suffix.trim()}` : ''}`.trim()
    : name.trim();

  const actualDeposit = depositThb ?? depositAfterNeg(area.deposit, neg);
  const takeoverPrice = takeoverOffer?.takeoverPriceThb ?? 0;
  const totalToday = actualDeposit + takeoverPrice;
  const takeoverItemCount = takeoverOffer ? takeoverOffer.counters.length + takeoverOffer.equipment.length : 0;

  const sigName = selectedCandidate?.signatureProductId
    ? PRODUCTS[selectedCandidate.signatureProductId]?.displayNameTh ?? selectedCandidate.signatureProductId
    : null;

  const handleSelectBrandSource = (branchId: string) => {
    setSourceId(branchId);
    if (!menuSourceManual && menuCopyCandidates.some((c) => c.branchId === branchId)) {
      setMenuSourceId(branchId);
    }
  };

  const handleConfirm = () => {
    if (!finalName) return;
    const launch = selectedCandidate ? createBrandLaunch(selectedCandidate) : null;
    onConfirm(finalName, launch, selectedMenuSource?.branchId ?? null);
  };

  return (
    <main className="screen screen--fixed">
      <FormHeader title={t.nameHeading} onBack={onBack} backLabel={t.back} />

      <div className="scroll-frame">
        {hasBrandChoices ? (
          <section className="area-card brand-card">
            <div className="brand-card__title">{t.brandHeading}</div>
            <div className="segmented" role="tablist" aria-label={t.brandHeading}>
              <button
                type="button"
                role="tab"
                aria-selected={brandMode === 'inherit'}
                className={`segmented__btn ${brandMode === 'inherit' ? 'segmented__btn--on' : ''}`}
                onClick={() => setBrandMode('inherit')}
              >
                {t.brandModeInherit}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={brandMode === 'new'}
                className={`segmented__btn ${brandMode === 'new' ? 'segmented__btn--on' : ''}`}
                onClick={() => setBrandMode('new')}
              >
                {t.brandModeNew}
              </button>
            </div>

            {selectedCandidate ? (
              <>
                <label className="field">
                  <span className="text-label">{t.brandSuffixLabel}</span>
                  <input
                    className="field-input"
                    value={suffix}
                    placeholder={t.brandSuffixPlaceholder}
                    onChange={(e) => setSuffix(e.target.value)}
                  />
                </label>

                <div className="brand-preview">
                  <span className="text-label">{t.brandFullNameLabel}</span>
                  <strong className="text-body">{finalName}</strong>
                </div>

                <div className="brand-source-block">
                  <span className="text-label">{t.brandSourceLabel}</span>
                  {brandCandidates.length > 1 ? (
                    <div className="brand-source-list">
                      {brandCandidates.map((cand) => {
                        const active = cand.branchId === selectedCandidate.branchId;
                        return (
                          <button
                            key={cand.branchId}
                            type="button"
                            className={`brand-source-btn ${active ? 'brand-source-btn--on' : ''}`}
                            onClick={() => handleSelectBrandSource(cand.branchId)}
                          >
                            <span className="brand-source-btn__name">{cand.shopName}</span>
                            <span className="brand-source-btn__sales">{t.brandSourceSales(cand.totalUnits7d)}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="brand-source-single">
                      <strong>{selectedCandidate.shopName}</strong>
                      <span>{t.brandSourceSales(selectedCandidate.totalUnits7d)}</span>
                    </div>
                  )}
                </div>

                <div className="brand-bonus-box">
                  <div className="brand-bonus-box__row">
                    <span className="text-label">{t.brandSignatureLabel}</span>
                    <strong className="text-body">{sigName ?? t.brandSignatureNone}</strong>
                  </div>
                  <div className="brand-bonus-box__row">
                    <span className="text-label">{t.brandBonusLabel}</span>
                    <strong className={selectedCandidate.reputationBonus > 0 ? 'brand-bonus-box__val' : 'text-label'}>
                      {selectedCandidate.reputationBonus > 0
                        ? t.brandBonusValue(selectedCandidate.reputationBonus, BRAND_LAUNCH_DAYS)
                        : '+0'}
                    </strong>
                  </div>
                  <p className="brand-bonus-box__note">
                    {selectedCandidate.reputationBonus > 0 && sigName
                      ? t.brandBonusRule(sigName, selectedCandidate.signatureUnits7d)
                      : t.brandBonusZero(Math.max(1, BRAND_UNITS_PER_REP - selectedCandidate.signatureUnits7d))}
                  </p>
                </div>
              </>
            ) : (
              <label className="field">
                <span className="text-label">{t.nameLabel}</span>
                <input
                  className="field-input"
                  value={name}
                  placeholder={t.namePlaceholder}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
          </section>
        ) : (
          <label className="field">
            <span className="text-label">{t.nameLabel}</span>
            <input
              className="field-input"
              value={name}
              placeholder={t.namePlaceholder}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        )}

        <section className="area-card">
          <div className="stat">
            <span className="text-label">{t.nameBusinessLabel}</span>
            <span className="text-body">{content.business.cards[businessTypeId].title}</span>
          </div>
          <div className="stat">
            <span className="text-label">{t.nameAreaLabel}</span>
            <span className="text-body">
              {t.areaName(area.ordinal)} · {t.categoryNames[area.marketCategoryId]} · {province.name}
            </span>
          </div>
          <div className="shop-name-tags">
            <span className={`tier-badge tier-badge--${area.trafficTier}`}>{t.tierNames[area.trafficTier]}</span>
            {takeoverOffer ? (
              <span className="takeover-chip">
                {t.takeoverChip(t.takeoverTierNames[takeoverOffer.packageTier], takeoverItemCount)}
              </span>
            ) : null}
          </div>
          <dl className="stat-grid">
            <div className="stat">
              <dt className="text-label">{t.rentLabel}</dt>
              <dd className="text-number">{t.baht(area.rentPerDay)}</dd>
            </div>
            <div className="stat">
              <dt className="text-label">{takeoverOffer ? t.takeoverDepositRow : t.depositLabel}</dt>
              <dd className="text-number">{t.baht(actualDeposit)}</dd>
            </div>
            {takeoverOffer ? (
              <>
                <div className="stat">
                  <dt className="text-label">{t.takeoverSummaryPrice}</dt>
                  <dd className="text-number">{t.baht(takeoverPrice)}</dd>
                </div>
                <div className="stat">
                  <dt className="text-label">{t.takeoverTotalToday}</dt>
                  <dd className="text-number">{t.baht(totalToday)}</dd>
                </div>
              </>
            ) : null}
            {cash ? (
              <>
                <div className="stat">
                  <dt className="text-label">{content.branches.cashNow}</dt>
                  <dd className="text-number">{t.baht(cash.nowThb)}</dd>
                </div>
                <div className="stat">
                  <dt className="text-label">{takeoverOffer ? t.takeoverCashAfter : content.branches.cashAfter}</dt>
                  <dd className={`text-number ${cash.afterThb < 0 ? 'mg-bad' : ''}`}>{t.baht(cash.afterThb)}</dd>
                </div>
              </>
            ) : null}
          </dl>
        </section>

        {hasMenuCopyChoices ? (
          <section className="area-card menu-copy-card">
            <div className="brand-card__title">{t.menuCopyHeading}</div>
            <div className="segmented" role="tablist" aria-label={t.menuCopyHeading}>
              <button
                type="button"
                role="tab"
                aria-selected={menuCopyMode === 'copy'}
                className={`segmented__btn ${menuCopyMode === 'copy' ? 'segmented__btn--on' : ''}`}
                onClick={() => setMenuCopyMode('copy')}
              >
                {t.menuCopyModeCopy}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={menuCopyMode === 'fresh'}
                className={`segmented__btn ${menuCopyMode === 'fresh' ? 'segmented__btn--on' : ''}`}
                onClick={() => setMenuCopyMode('fresh')}
              >
                {t.menuCopyModeFresh}
              </button>
            </div>

            {selectedMenuSource ? (
              <>
                <div className="brand-source-block">
                  <span className="text-label">{t.menuCopySourceLabel}</span>
                  {menuCopyCandidates.length > 1 ? (
                    <div className="brand-source-list">
                      {menuCopyCandidates.map((cand) => {
                        const active = cand.branchId === selectedMenuSource.branchId;
                        return (
                          <button
                            key={cand.branchId}
                            type="button"
                            className={`brand-source-btn ${active ? 'brand-source-btn--on' : ''}`}
                            onClick={() => {
                              setMenuSourceId(cand.branchId);
                              setMenuSourceManual(true);
                            }}
                          >
                            <span className="brand-source-btn__name">{cand.shopName}</span>
                            <span className="brand-source-btn__sales">
                              {t.menuCopySourceCount(cand.recipeCount, cand.pricedCount)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="brand-source-single">
                      <strong>{selectedMenuSource.shopName}</strong>
                      <span>{t.menuCopySourceCount(selectedMenuSource.recipeCount, selectedMenuSource.pricedCount)}</span>
                    </div>
                  )}
                </div>

                <div className="menu-copy-box">
                  <div className="menu-copy-box__row">
                    <span className="text-label">{t.menuCopyRecipesLabel}</span>
                    <strong className="menu-copy-box__val">{t.menuCopyRecipesValue(selectedMenuSource.recipeCount)}</strong>
                  </div>
                  <div className="menu-copy-box__row">
                    <span className="text-label">{t.menuCopyPricesLabel}</span>
                    <strong className={selectedMenuSource.pricedCount > 0 ? 'menu-copy-box__val' : 'text-label'}>
                      {t.menuCopyPricesValue(selectedMenuSource.pricedCount)}
                    </strong>
                  </div>
                  {selectedMenuSource.toppingCount > 0 ? (
                    <div className="menu-copy-box__row">
                      <span className="text-label">{t.menuCopyToppingsLabel}</span>
                      <strong className="menu-copy-box__val">{t.menuCopyToppingsValue(selectedMenuSource.toppingCount)}</strong>
                    </div>
                  ) : null}
                  {selectedMenuSource.addOnNameTh ? (
                    <div className="menu-copy-box__row">
                      <span className="text-label">{t.menuCopyAddOnLabel}</span>
                      <strong className="text-body">{selectedMenuSource.addOnNameTh}</strong>
                    </div>
                  ) : null}
                  <p className="menu-copy-box__note">{t.menuCopyFlexibleNote}</p>
                </div>
              </>
            ) : null}
          </section>
        ) : null}
      </div>

      <div className="form-foot">
        {cash && cash.afterThb < 0 ? (
          <p className="text-label mg-bad">{takeoverOffer ? t.takeoverCashShort : content.branches.depositShort}</p>
        ) : null}
        <button
          type="button"
          className="btn btn-primary"
          disabled={!finalName || (cash != null && cash.afterThb < 0)}
          onClick={handleConfirm}
        >
          {confirmLabel ?? t.confirmShop}
        </button>
      </div>
    </main>
  );
}
