import { useMemo, useState, type ReactNode } from 'react';
import { PRODUCTS, businessOf, type SegmentId } from '../../config';
import { content } from '../../content';
import {
  areaCustomerAnalysis,
  branchBrandKey,
  branchReputationOf,
  branchYesterdayReputation,
  branchYesterdaySales,
  brandBranchCount,
  brandReputationOf,
  defaultScheduleFor,
  effectiveStarsScore,
  equipmentEffects,
  findProvince,
  formatStars,
  generateMarketAreas,
  hasInvestorArchetype,
  influencerReputation,
  isBrandLaunchMenuServing,
  marketingOf,
  marketingReputationBonus,
  marketShareNow,
  reputationItems,
  scheduleCoveragePct,
  starsToDemandReputation,
} from '../../engine';
import type { GameState, ReputationReasonTag } from '../../state';
import { HelpTip } from '../components/HelpTip';
import { SegmentDetailModal } from '../components/SegmentDetailModal';
import { SegmentIcon } from '../components/SegmentIcon';
import { SegmentMix } from '../components/SegmentMix';

const OURS = '#3d7cf5';
const RIVALS = '#e0453a';
const POSITIVE_REP_REASONS = new Set<ReputationReasonTag>(['high_fulfillment', 'fair_price', 'hq_ops_shield']);
/** Rounded to tens, so an estimate reads as one. */
const aboutTens = (n: number) => Math.round(n / 10) * 10;
const fmtHour = (h: number) => `${String(h).padStart(2, '0')}:00`;

/**
 * ภาพรวม tab of the Marketing screen (AUM2-CHG-111, layout AUM2-CHG-112, segment analytics AUM2-CHG-198, two-tier stars AUM2-CHG-203):
 * the Market Area with its real competitor count and tappable Segment mix, weighted hourly & target-customer
 * analysis, market share pie, last day's sales with per-segment breakdown, and two-tier shop reputation card.
 */
export function MarketOverview({ state }: { state: GameState }) {
  const t = content.marketing.overview;
  const aa = t.areaAnalysis;
  const area = state.branch.marketArea ?? null;
  const biz = businessOf(state.branch.businessTypeId);
  const tier = useMemo(() => {
    if (!area) return null;
    try {
      const areas = generateMarketAreas(state.gameSeed, findProvince(state.branch.provinceId), area.marketCategoryId);
      return areas.find((a) => a.marketAreaId === area.marketAreaId)?.trafficTier ?? null;
    } catch {
      return null;
    }
  }, [area, state.gameSeed, state.branch.provinceId]);

  const analysis = useMemo(
    () => (area ? areaCustomerAnalysis(area.marketCategoryId, state.branch.businessTypeId, state.branch.allowedHours) : null),
    [area, state.branch.businessTypeId, state.branch.allowedHours],
  );
  const schedule = state.branch.schedule ?? (state.branch.allowedHours ? defaultScheduleFor(state.branch.allowedHours) : null);
  const schedOpen = schedule ? schedule.open : null;
  const schedClose = schedule ? schedule.close : null;
  const currentCoverage = analysis && schedule ? scheduleCoveragePct(analysis, schedule) : 0;

  const now = marketShareNow(state);
  const sales = branchYesterdaySales(state.lastReport, state.branch.branchId);
  const segSales = sales?.segmentSales ?? [];
  const segSalesMaxRev = Math.max(1, ...segSales.map((r) => r.revenueThb));

  const influencerDays = marketingOf(state).influencerDaysLeft;
  const brandLaunch = state.branch.brandLaunch;
  const brandLaunchServing = isBrandLaunchMenuServing(state);
  const brandLaunchSigName = brandLaunch?.signatureProductId
    ? PRODUCTS[brandLaunch.signatureProductId]?.displayNameTh ?? brandLaunch.signatureProductId
    : '';
  const brandKey = branchBrandKey(state.branch);
  const sameBrandCount = brandBranchCount(state, brandKey);
  const branchStarsScore = branchReputationOf(state.branch);
  const brandStarsScore = brandReputationOf(state, brandKey);
  const effStarsScore = effectiveStarsScore(state, state.branch);
  const starDemandPct = starsToDemandReputation(effStarsScore);
  const yesterdayRep = branchYesterdayReputation(state.lastReport, state.branch.branchId);
  const bonusTotal = marketingReputationBonus(state) + equipmentEffects(state).reputation;
  const notes = [
    ...reputationItems(state).map((it) => ({ key: it.equipmentId, label: content.equipment.names[it.equipmentId] ?? it.equipmentId, value: t.plus(it.amount) })),
    ...(influencerDays > 0 ? [{ key: 'influencer', label: t.influencer, value: t.influencerOn(influencerReputation(state), influencerDays) }] : []),
    ...(hasInvestorArchetype(state, 'brand') ? [{ key: 'investor_brand', label: t.investorBrand, value: t.plus(5) }] : []),
    ...(brandLaunch && brandLaunch.daysLeft > 0 && brandLaunch.reputationBonus > 0
      ? [
          {
            key: 'brand_launch',
            label: t.brandLaunch(brandLaunch.brandName),
            value: !brandLaunchServing
              ? t.brandLaunchPaused(brandLaunchSigName)
              : brandLaunch.startedDay == null
                ? t.brandLaunchWaiting(brandLaunch.reputationBonus, brandLaunch.daysLeft)
                : t.brandLaunchOn(brandLaunch.reputationBonus, brandLaunch.daysLeft),
          },
        ]
      : []),
  ];
  const ourPct = now ? Math.round(now.share * 1000) / 10 : 0;
  const shopName = state.branch.shopName || t.ours;
  const [segOpen, setSegOpen] = useState(false);
  const [segSalesOpen, setSegSalesOpen] = useState(false);
  const [inspectSegment, setInspectSegment] = useState<SegmentId | null>(null);

  return (
    <div className="mo">
      {area ? (
        <div className="mo-card">
          <div className="mo-head">
            <h3 className="mo-title mo-title--blue">
              {t.areaHeading(tier ? content.location.tierNames[tier] : '', content.location.categoryNames[area.marketCategoryId])}
            </h3>
            <button type="button" className="mo-more" aria-expanded={segOpen} onClick={() => setSegOpen((v) => !v)}>
              {segOpen ? t.segmentsHide : t.segmentsShow} <span className={segOpen ? 'mo-more__arrow mo-more__arrow--up' : 'mo-more__arrow'}>▼</span>
            </button>
          </div>
          <div className="mo-pairs">
            <Pair tone="sky" label={t.traffic} value={t.people(area.dailyTraffic)} />
            <Pair tone="rose" label={t.competitors} value={t.shops(area.competitorCount)} />
          </div>
          {segOpen ? (
            <SegmentMix
              categoryId={area.marketCategoryId}
              title={t.segmentsTitle}
              bars={true}
              onSelectSegment={setInspectSegment}
              tapHint={t.segmentsTapHint}
            />
          ) : null}
        </div>
      ) : null}

      {analysis ? (
        <div className="mo-card">
          <Head tone="green" title={aa.title} help={aa.helpLines} />

          <div className="mo-targets">
            <span className="mo-targets__label">{aa.topTargetsLabel}</span>
            <div className="mo-targets__list">
              {analysis.topSegments.map((s) => (
                <button
                  key={s.segmentId}
                  type="button"
                  className="mo-target-pill"
                  onClick={() => setInspectSegment(s.segmentId)}
                >
                  <SegmentIcon id={s.segmentId} className="mo-target-pill__icon" />
                  <span className="mo-target-pill__name">{t.segmentNames[s.segmentId]}</span>
                  <b className="mo-target-pill__pct">{s.demandSharePct.toLocaleString('th-TH', { maximumFractionDigits: 1 })}%</b>
                </button>
              ))}
            </div>
          </div>

          <div className="mo-hourly">
            <div className="mo-hourly__head">
              <span>{aa.chartHeading}</span>
              <span className="mo-hourly__legend">
                <i className="mo-dot mo-dot--open" />
                {aa.legendOpen}
                <i className="mo-dot mo-dot--closed" />
                {aa.legendClosed}
              </span>
            </div>
            <div className="mo-hourly__bars" role="img" aria-label={aa.chartHeading}>
              {analysis.hourly.map((pt, idx) => {
                const inSchedule = schedOpen != null && schedClose != null && pt.hour >= schedOpen && pt.hour < schedClose;
                const showTick = idx === 0 || idx === analysis.hourly.length - 1 || idx % 2 === 0;
                return (
                  <div key={pt.hour} className="mo-hbar" title={`${fmtHour(pt.hour)} (${pt.pctOfPeak}%)`}>
                    <div className="mo-hbar__track">
                      <i
                        className={inSchedule ? 'mo-hbar__fill mo-hbar__fill--open' : 'mo-hbar__fill mo-hbar__fill--closed'}
                        style={{ height: `${Math.max(8, pt.pctOfPeak)}%` }}
                      />
                    </div>
                    <span className="mo-hbar__lbl">{showTick ? String(pt.hour).padStart(2, '0') : ''}</span>
                  </div>
                );
              })}
            </div>
            <div className="mo-hourly__foot">
              {schedule ? (
                <div className="mo-hourly__line mo-hourly__line--cur">
                  {aa.currentHoursValue(fmtHour(schedule.open), fmtHour(schedule.close), currentCoverage)}
                </div>
              ) : null}
              <div className="mo-hourly__line mo-hourly__line--best">
                <span>{aa.bestHoursLabel}:</span>{' '}
                <b>
                  {aa.bestHoursValue(
                    fmtHour(analysis.bestWindow.openHour),
                    fmtHour(analysis.bestWindow.closeHour),
                    analysis.bestWindow.coveragePct,
                  )}
                </b>
              </div>
            </div>
          </div>

          <div className={analysis.businessSupportsDineIn ? 'mo-pairs' : 'mo-pairs mo-pairs--one'}>
            <Pair
              tone="amber"
              label={aa.spendingLabel}
              value={aa.spendingValue(
                t.segmentDetail.spendingTier[analysis.spendingTier],
                (analysis.avgPremiumCeilingPct / 100).toLocaleString('th-TH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
              )}
            />
            {analysis.businessSupportsDineIn ? (
              <Pair tone="mint" label={aa.dineInLabel} value={aa.pctWhole(analysis.avgDineInPct)} />
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="mo-card">
        <Head tone="pink" title={t.shareTitle} />
        {now ? (
          <div className="mo-share">
            <div className="mo-pie" role="img" aria-label={`${shopName} ${t.pct(ourPct)}`}
              style={{ background: `conic-gradient(${OURS} 0 ${ourPct}%, ${RIVALS} ${ourPct}% 100%)` }}>
              <div className="mo-pie__hole"><b>{t.pct(ourPct)}</b><span>{t.ours}</span></div>
            </div>
            <div className="mo-legend">
              <div className="mo-legend__row mo-legend__row--ours">
                <i style={{ background: OURS }} /><span>{shopName}</span><b>{t.pct(ourPct)}</b>
                <em>{t.forecast(aboutTens(now.chose))}</em>
              </div>
              <div className="mo-legend__row mo-legend__row--rivals">
                <i style={{ background: RIVALS }} /><span>{t.rivals(area?.competitorCount ?? 0)}</span>
                <b>{t.pct(Math.round((100 - ourPct) * 10) / 10)}</b>
              </div>
            </div>
          </div>
        ) : (
          <p className="mo-note">{t.noShare}</p>
        )}
      </div>

      <div className="mo-card">
        <Head tone="teal" title={t.salesTitle} note={t.salesNote}>
          {sales ? <span className="mo-tag">{t.dayTag(sales.day)}</span> : null}
        </Head>
        {sales ? (
          <>
            <div className="mo-table">
              {[t.wanted, t.chose, t.served, t.missed].map((l) => <span key={l} className="mo-table__h">{l}</span>)}
              <b>{sales.wantedCustomers.toLocaleString('th-TH')}</b>
              <b className="mo-num--blue">{sales.choseCustomers.toLocaleString('th-TH')}</b>
              <b className="mo-num--green">{sales.customers.toLocaleString('th-TH')}</b>
              <b className="mo-num--red">{sales.missedCustomers.toLocaleString('th-TH')}</b>
            </div>
            {segSales.length > 0 ? (
              <div className="mo-segsales">
                <button
                  type="button"
                  className="mo-segsales__toggle"
                  aria-expanded={segSalesOpen}
                  onClick={() => setSegSalesOpen((v) => !v)}
                >
                  <span>{t.segmentSalesToggle(segSales.length)}</span>
                  <span className="mo-segsales__arrow">{segSalesOpen ? '▲' : '▼'}</span>
                </button>
                {segSalesOpen ? (
                  <div className="mo-segsales__list">
                    {segSales.map((row) => (
                      <button
                        key={row.segmentId}
                        type="button"
                        className="mo-segsales__row"
                        onClick={() => setInspectSegment(row.segmentId)}
                      >
                        <SegmentIcon id={row.segmentId} className="mo-segsales__icon" />
                        <div className="mo-segsales__info">
                          <div className="mo-segsales__top">
                            <span className="mo-segsales__name">{t.segmentNames[row.segmentId]}</span>
                            <b className="mo-segsales__rev">{t.segmentSalesRevenue(row.revenueThb)}</b>
                          </div>
                          <div className="mo-segsales__bot">
                            <span className="mo-segsales__meta">{t.segmentSalesMeta(row.customers, row.units, biz.text.sellUnit)}</span>
                            <i className="mo-segsales__bar">
                              <s style={{ width: `${Math.max(6, Math.round((row.revenueThb / segSalesMaxRev) * 100))}%` }} />
                            </i>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </>
        ) : (
          <p className="mo-note">{t.noSales}</p>
        )}
      </div>

      <div className="mo-card">
        <Head tone="violet" title={t.repTitle} help={t.repHelpLines}>
          <span className="mo-star-badge">{t.repStarBadge(formatStars(effStarsScore))}</span>
        </Head>

        <div className="mo-rep-stars">
          <div className="mo-rep-stars__summary">
            <span className={`mo-rep-impact ${starDemandPct > 0 ? 'mo-rep-impact--up' : starDemandPct < 0 ? 'mo-rep-impact--down' : ''}`}>
              {t.repDemandImpact(starDemandPct)}
            </span>
          </div>

          <div className={sameBrandCount >= 2 ? 'mo-rep-tiers' : 'mo-rep-tiers mo-rep-tiers--one'}>
            <div className="mo-rep-tier">
              <span className="mo-rep-tier__label">{t.repBranchLabel}</span>
              <div className="mo-rep-tier__val">
                <b>{t.repStarBadge(formatStars(branchStarsScore))}</b>
                {yesterdayRep ? (
                  <span
                    className={`mo-rep-delta ${yesterdayRep.delta > 0 ? 'mo-rep-delta--up' : yesterdayRep.delta < 0 ? 'mo-rep-delta--down' : ''}`}
                  >
                    {yesterdayRep.delta > 0
                      ? t.repDeltaUp(yesterdayRep.delta)
                      : yesterdayRep.delta < 0
                        ? t.repDeltaDown(yesterdayRep.delta)
                        : t.repDeltaFlat}
                  </span>
                ) : null}
              </div>
            </div>

            {sameBrandCount >= 2 ? (
              <div className="mo-rep-tier mo-rep-tier--brand">
                <span className="mo-rep-tier__label">{t.repBrandLabel}</span>
                <div className="mo-rep-tier__val">
                  <b>{t.repStarBadge(formatStars(brandStarsScore))}</b>
                </div>
              </div>
            ) : null}
          </div>

          {yesterdayRep && yesterdayRep.reasons.length > 0 ? (
            <div className="mo-rep-reasons">
              {yesterdayRep.reasons.map((tag) => (
                <span
                  key={tag}
                  className={`mo-rep-reason ${POSITIVE_REP_REASONS.has(tag) ? 'mo-rep-reason--good' : 'mo-rep-reason--bad'}`}
                >
                  {t.repReasons[tag] ?? tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="mo-rep-bonus-head">
          <span>{t.repBonusHeading}</span>
          {bonusTotal > 0 ? <b>{t.repBonusTotal(bonusTotal)}</b> : null}
        </div>
        {notes.length ? (
          <div className="mo-notebook">
            {notes.map((n) => (
              <div key={n.key} className="mo-notebook__line"><span>{n.label}</span><b>{n.value}</b></div>
            ))}
          </div>
        ) : (
          <p className="mo-note">{t.repNone}</p>
        )}
      </div>

      {inspectSegment ? (
        <SegmentDetailModal
          segmentId={inspectSegment}
          businessTypeId={state.branch.businessTypeId}
          onClose={() => setInspectSegment(null)}
        />
      ) : null}
    </div>
  );
}

function Head({ tone, title, note, help, badge, children }: { tone: string; title: string; note?: string; help?: readonly string[]; badge?: string; children?: ReactNode }) {
  return (
    <div className="mo-head mo-head--noted">
      <h3 className={`mo-title mo-title--${tone}`}>{title}</h3>
      {badge != null ? <span className="mo-score">{badge}</span> : null}
      {help ? <HelpTip title={title} lines={help} /> : null}
      {note ? <p className="mo-head__note">{note}</p> : null}
      {children}
    </div>
  );
}

function Pair({ tone, label, value }: { tone: string; label: string; value: ReactNode }) {
  return (
    <div className={`mo-pair mo-pair--${tone}`}><span>{label}</span><b>{value}</b></div>
  );
}
