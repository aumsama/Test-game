import { describe, expect, it } from 'vitest';
import { MAI_BOND_RULES, MAI_GOVERNANCE_RULES, MAI_IPO_RULES, MAI_PO_RULES, MAI_PRICING_RULES, MAI_REQUIREMENTS } from '../../src/config';
import {
  PUBLIC_HOLDER_ID,
  archiveQuarterProfit,
  bondAmountForCapacityPct,
  checkIssueCorporateBond,
  checkMaiEligibility,
  checkOwnerMarketTrade,
  checkPublicOffering,
  checkRedeemCorporateBond,
  checkRequestBoardIpoApproval,
  checkSubmitMaiIpo,
  companyLegalName,
  companyNetAssetsThb,
  effectiveCreditRatePct,
  executeOwnerMarketTrade,
  foundCompany,
  hasCautionWarning,
  isPublicCompany,
  isValidTicker,
  issueCorporateBond,
  issuePublicOffering,
  marketCapThb,
  maxOwnerBuyPct,
  maxOwnerSellPct,
  openBoardMeetingIfDue,
  ownerShare,
  poCooldownDaysLeft,
  previewMaiIpo,
  publicLoanRateDiscountPct,
  publicShareRatio,
  publicSharesOf,
  redeemCorporateBondEarly,
  remainingBondCapacityThb,
  requestBoardIpoApproval,
  resolveBoardMeeting,
  roadshowDaysLeft,
  silentPeriodDaysLeft,
  submitMaiIpo,
  tickStockMarketDaily,
  totalSharesOf,
  weekStopAfterDay,
} from '../../src/engine';
import { PROVINCES } from '../../src/engine/marketAreas';
import { createBranch, createNewGameState, type GameState } from '../../src/state';

const PROV_CENTRAL = PROVINCES.find((p) => p.region === 'กรุงเทพมหานครและปริมณฑล')!.provinceId;
const PROV_NORTH = PROVINCES.find((p) => p.region === 'ภาคเหนือ')!.provinceId;
const PROV_SOUTH = PROVINCES.find((p) => p.region === 'ภาคใต้')!.provinceId;

/** Build a mature company that satisfies all 6 operational mai criteria (30 branches across 3 regions, 30M capital/net assets, 4 profit quarters >= 10M, 100% accounting). */
function eligibleCompanyState(opts?: { withInvestor?: boolean; boardApproved?: boolean; day?: number }): GameState {
  const base = createNewGameState(42);
  const provinces = [PROV_CENTRAL, PROV_NORTH, PROV_SOUTH];
  const extraBranches = Array.from({ length: 29 }, (_, i) => {
    const prov = provinces[(i + 1) % provinces.length];
    const b = createBranch(`branch_${i + 2}`, { provinceId: prov });
    return {
      ...b,
      shopName: `หมูปิ้งสยาม สาขา ${i + 2}`,
      businessTypeId: 'pork_skewer' as const,
      marketArea: {
        marketAreaId: `${prov}-commercial-${i + 2}`,
        marketCategoryId: 'commercial' as const,
        dailyTraffic: 12_000,
        rentPerDay: 600,
        competitorCount: 2,
        shopSizeSqm: 24,
      },
    };
  });

  const seeded: GameState = {
    ...base,
    day: 100,
    cashThb: 40_000_000,
    dayStartCashThb: 40_000_000,
    progress: { level: 25, exp: 0, points: 0, milestones: [], branchesRewarded: 0 },
    otherBranches: extraBranches,
  };
  const founded = foundCompany(seeded, { name: 'สยามฟู้ด', capitalThb: 30_000_000, seats: 10 }).state;
  const co = founded.company!;

  // Advance > 365 days past foundedDay (day 100 -> day 500, or custom day e.g. Jan 1 board day).
  const targetDay = opts?.day ?? 500;
  founded.day = targetDay;
  founded.cashThb = 35_000_000;
  founded.dayStartCashThb = 35_000_000;
  co.retainedEarningsThb = 12_000_000;
  co.valuation = { day: targetDay, netAssetsThb: 36_000_000, avgDailyProfitThb: 40_000, valueThb: 109_000_000 };
  co.profitHistory = Array.from({ length: 90 }, () => 40_000);
  co.profitMonthsStreak = 6;
  co.quarterProfits = [
    { quarterKey: 1, profitThb: 3_000_000 },
    { quarterKey: 2, profitThb: 3_200_000 },
    { quarterKey: 3, profitThb: 3_400_000 },
    { quarterKey: 4, profitThb: 3_600_000 },
  ];
  // 2 Lv.5 accountants cover 2 × (10 + 4*5) = 60 branches (>= 30).
  co.staff = [
    { staffId: 'hq_1', name: 'สมชาย บัญชี', gender: 'male', portraitId: 'M_Asian_01', department: 'accounting', level: 5, hiredDay: 100, morale: 80 },
    { staffId: 'hq_2', name: 'สมหญิง บัญชี', gender: 'female', portraitId: 'F_Asian_01', department: 'accounting', level: 5, hiredDay: 100, morale: 80 },
  ];

  if (opts?.withInvestor) {
    const invShares = 600_000; // ~16.7% after adding to 3,000,000
    co.shareholders = [...co.shareholders, { holderId: 'inv_1', shares: invShares }];
    co.investors = [
      {
        investorId: 'inv_1',
        name: 'วิชัย ร่วมทุน',
        gender: 'male',
        portraitId: 'M_Asian_02',
        archetype: 'vc',
        shares: invShares,
        investedThb: 15_000_000,
        joinedDay: 150,
        trust: 70,
      },
    ];
  }
  if (opts?.boardApproved) {
    co.stockMarket = { status: 'pre_ipo', boardApproved: true };
  }
  return founded;
}

describe('Stage 3A mai stock market Phase A (AUM2-CHG-191)', () => {
  it('checks all 7 mai eligibility criteria accurately', () => {
    const s = eligibleCompanyState();
    const ok = checkMaiEligibility(s);
    expect(ok.allPassed).toBe(true);
    expect(ok.passedCount).toBe(7);
    expect(ok.needsBoardVote).toBe(false);

    // Fail age (< 365 days)
    const young = { ...s, day: s.company!.foundedDay + 200 };
    expect(checkMaiEligibility(young).items[0].passed).toBe(false);

    // Fail regions (< 3 regions)
    const oneRegion: GameState = {
      ...s,
      otherBranches: s.otherBranches!.map((b) => ({ ...b, provinceId: PROV_CENTRAL })),
    };
    expect(checkMaiEligibility(oneRegion).items[1].passed).toBe(false);

    // Fail profit when 1 of 4 quarters had a loss
    const lossQ: GameState = {
      ...s,
      company: {
        ...s.company!,
        quarterProfits: [
          { quarterKey: 1, profitThb: 5_000_000 },
          { quarterKey: 2, profitThb: -100_000 },
          { quarterKey: 3, profitThb: 5_000_000 },
          { quarterKey: 4, profitThb: 5_000_000 },
        ],
      },
    };
    expect(checkMaiEligibility(lossQ).items[4].passed).toBe(false);

    // Fail governance when labor claim occurred within last 90 days
    const recentClaim: GameState = {
      ...s,
      company: { ...s.company!, lastLaborClaimDay: s.day - 45 },
    };
    expect(checkMaiEligibility(recentClaim).items[5].passed).toBe(false);

    // Pass governance again once 90 days have elapsed
    const oldClaim: GameState = {
      ...s,
      company: { ...s.company!, lastLaborClaimDay: s.day - MAI_REQUIREMENTS.laborCleanDays },
    };
    expect(checkMaiEligibility(oldClaim).items[5].passed).toBe(true);
  });

  it('requires board approval when private investors exist, supports quick approval and quarterly ipo_vote agenda', () => {
    const withInv = eligibleCompanyState({ withInvestor: true });
    expect(checkMaiEligibility(withInv).allPassed).toBe(false);
    expect(checkMaiEligibility(withInv).operationalPassed).toBe(true);
    expect(checkMaiEligibility(withInv).items[6].passed).toBe(false);

    // Low trust blocks quick out-of-cycle approval
    const lowTrust: GameState = {
      ...withInv,
      company: {
        ...withInv.company!,
        investors: [{ ...withInv.company!.investors![0], trust: 45 }],
      },
    };
    expect(checkRequestBoardIpoApproval(lowTrust)).toBe('low_board_trust');

    // Quick approval succeeds when avgTrust >= 60 and boosts trust
    const approved = requestBoardIpoApproval(withInv).state;
    expect(checkMaiEligibility(approved).allPassed).toBe(true);
    expect(approved.company!.investors![0].trust).toBe(78);

    // Quarterly board meeting on Jan 1 (day 731 = Year 3 Jan 1) proposes ipo_vote and accepting unlocks boardApproved
    const onBoardDay = eligibleCompanyState({ withInvestor: true, day: 731 });
    onBoardDay.company!.quarterStats = {
      quarterKey: 7,
      revenueThb: 20_000_000,
      profitThb: 3_500_000,
      cogsThb: 8_000_000,
      wasteThb: 100_000,
      deliveryRevenueThb: 4_000_000,
      deliveryOrders: 20_000,
      dividendsPaidThb: 0,
      hadOverdueOrSalaryDue: false,
      hadLaborClaim: false,
      hadLowMoraleQuit: false,
      staffTrainedCount: 0,
      moraleSum: 7000,
      moraleDays: 90,
      profitableMonths: 3,
      totalMonths: 3,
    };
    const meeting = openBoardMeetingIfDue(onBoardDay);
    expect(meeting?.event?.type).toBe('ipo_vote');
    const resolved = resolveBoardMeeting(onBoardDay, {
      acceptedMissionIds: meeting!.proposedMissions.map((m) => m.missionId),
      acceptEvent: true,
    }).state;
    expect(resolved.company!.stockMarket?.boardApproved).toBe(true);
  });

  it('validates ticker/float, runs 30-day roadshow, cancels on compliance breach, and lists as บมจ. with net proceeds & -1% loan discount', () => {
    const s = eligibleCompanyState();
    expect(isValidTicker('siam')).toBe(true);
    expect(isValidTicker('ab')).toBe(false);
    expect(isValidTicker('ABCDEFG')).toBe(false);
    expect(isValidTicker('S1AM')).toBe(false);
    expect(checkSubmitMaiIpo(s, 'AB', 25)).toBe('invalid_ticker');
    expect(checkSubmitMaiIpo(s, 'SIAM', 10)).toBe('invalid_float');

    const rateBefore = effectiveCreditRatePct(s);
    const quote = previewMaiIpo(s, 25);
    expect(quote.netProceedsThb).toBeGreaterThan(0);
    expect(quote.feeThb).toBe(MAI_IPO_RULES.fixedFeeThb + Math.round((quote.grossProceedsThb * MAI_IPO_RULES.feeRatePct) / 100));

    // File IPO -> 30-day roadshow
    const filed = submitMaiIpo(s, { ticker: 'siam', floatPct: 25 }).state;
    expect(filed.company!.stockMarket?.status).toBe('roadshow');
    expect(filed.company!.stockMarket?.ticker).toBe('SIAM');
    expect(roadshowDaysLeft(filed)).toBe(MAI_IPO_RULES.roadshowDays);

    // Compliance breach during roadshow cancels filing and emits instant news
    const breached = structuredClone(filed);
    breached.day += 5;
    breached.company!.overdueDays = 1;
    const cancelRes = tickStockMarketDaily(breached, { companyNetProfitThb: 10_000, dividendPaidTodayThb: 0 });
    expect(cancelRes.event).toBe('roadshow_cancelled');
    expect(breached.company!.stockMarket?.status).toBe('pre_ipo');
    expect(breached.company!.stockMarket?.lastRoadshowCancelledDay).toBe(breached.day);

    // Clean 30-day roadshow completes First Trading Day
    const listing = structuredClone(filed);
    const cashBefore = listing.cashThb;
    const sharesBefore = totalSharesOf(listing.company!);
    listing.day = listing.company!.stockMarket!.roadshowEndDay!;
    const listRes = tickStockMarketDaily(listing, { companyNetProfitThb: 40_000, dividendPaidTodayThb: 0 });
    expect(listRes.event).toBe('listed');
    expect(isPublicCompany(listing)).toBe(true);
    expect(companyLegalName(listing.company!)).toBe('บริษัท สยามฟู้ด จำกัด (มหาชน)');
    expect(listing.cashThb).toBe(cashBefore + quote.netProceedsThb);
    expect(publicSharesOf(listing.company!)).toBe(quote.newShares);
    expect(totalSharesOf(listing.company!)).toBe(sharesBefore + quote.newShares);
    expect(publicShareRatio(listing.company!)).toBeCloseTo(0.25, 2);
    expect(ownerShare(listing.company!)).toBeCloseTo(0.75, 2);
    expect(marketCapThb(listing.company!)).toBeGreaterThan(0);
    expect(effectiveCreditRatePct(listing)).toBeCloseTo(Math.max(0, rateBefore - 1), 1);
    expect(weekStopAfterDay(listing)?.reason).toBe('ipo_listed');
    expect(listing.company!.shareholders.some((h) => h.holderId === PUBLIC_HOLDER_ID)).toBe(true);

    // Sole-owner company that went straight to mai (no private investors) must NOT open an empty 0-member board meeting
    listing.day = 731;
    expect(openBoardMeetingIfDue(listing)).toBeNull();
  });

  it('updates daily share price within +-15% Ceiling/Floor and caps priceHistory at 90 days (save-size hygiene)', () => {
    const s = eligibleCompanyState();
    const filed = submitMaiIpo(s, { ticker: 'SIAM', floatPct: 25 }).state;
    filed.day = filed.company!.stockMarket!.roadshowEndDay!;
    tickStockMarketDaily(filed, { companyNetProfitThb: 40_000, dividendPaidTodayThb: 0 });

    // Simulate 120 trading days and check +-15% daily limit + 90-day history cap.
    for (let i = 1; i <= 120; i++) {
      filed.day += 1;
      const before = filed.company!.stockMarket!.sharePriceThb!;
      const res = tickStockMarketDaily(filed, {
        companyNetProfitThb: i % 10 === 0 ? -50_000 : 45_000,
        dividendPaidTodayThb: i % 30 === 0 ? 500_000 : 0,
      });
      expect(res.event).toBe('priced');
      const after = filed.company!.stockMarket!.sharePriceThb!;
      const pctChange = ((after - before) / before) * 100;
      expect(pctChange).toBeLessThanOrEqual(MAI_PRICING_RULES.dailyLimitPct + 0.05);
      expect(pctChange).toBeGreaterThanOrEqual(-MAI_PRICING_RULES.dailyLimitPct - 0.05);
    }

    expect(filed.company!.stockMarket!.priceHistory!.length).toBe(MAI_PRICING_RULES.historyKeepDays);

    // Verify archiveQuarterProfit also caps quarterProfits at 4 entries and deduplicates by quarterKey.
    archiveQuarterProfit(filed.company!, 4, 9_999_999);
    expect(filed.company!.quarterProfits!.length).toBe(4);
    archiveQuarterProfit(filed.company!, 5, 4_000_000);
    expect(filed.company!.quarterProfits!.length).toBe(4);
    expect(filed.company!.quarterProfits!.map((q) => q.quarterKey)).toEqual([2, 3, 4, 5]);
  });
});

function listedCompanyState(opts?: { withInvestor?: boolean; floatPct?: number }): GameState {
  const s = eligibleCompanyState({ withInvestor: opts?.withInvestor, boardApproved: opts?.withInvestor });
  const filed = submitMaiIpo(s, { ticker: 'SIAM', floatPct: opts?.floatPct ?? 25 }).state;
  filed.day = filed.company!.stockMarket!.roadshowEndDay!;
  tickStockMarketDaily(filed, { companyNetProfitThb: 40_000, dividendPaidTodayThb: 0 });
  return filed;
}

describe('Stage 3A mai stock market Phase B (AUM2-CHG-193)', () => {
  it('supports 2-decimal IPO Free Float percentages (20.00–35.00%)', () => {
    const s = eligibleCompanyState();
    expect(checkSubmitMaiIpo(s, 'SIAM', 24.75)).toBeNull();
    expect(checkSubmitMaiIpo(s, 'SIAM', 19.99)).toBe('invalid_float');
    expect(checkSubmitMaiIpo(s, 'SIAM', 35.01)).toBe('invalid_float');
    const filed = submitMaiIpo(s, { ticker: 'SIAM', floatPct: 24.75 }).state;
    expect(filed.company!.stockMarket!.ipoFloatPct).toBe(24.75);
  });

  it('enforces 180d Silent Period, >=15% Free Float floor, 0.15% broker fee, and takeover cancellation on owner market trades', () => {
    const s = listedCompanyState({ withInvestor: true, floatPct: 25 });
    s.company!.ownerCashThb = 80_000_000;

    // During 180-day Silent Period: selling is blocked, buying is allowed while public float >= 15%.
    expect(silentPeriodDaysLeft(s)).toBe(MAI_IPO_RULES.silentPeriodDays);
    expect(maxOwnerSellPct(s)).toBe(0);
    expect(checkOwnerMarketTrade(s, 'sell', 1.25)).toBe('silent_period');

    // Buying 11% from a 25% public float would drop float to 14% (< 15%) -> blocked!
    expect(checkOwnerMarketTrade(s, 'buy', 11.0)).toBe('free_float_floor');
    expect(maxOwnerBuyPct(s)).toBeLessThanOrEqual(10);

    // Buying 5.25% from public float works cleanly with 0.15% broker fee from ownerCashThb (company cash untouched).
    const coCashBefore = s.cashThb;
    const ownerCashBefore = s.company!.ownerCashThb;
    const buyStep = executeOwnerMarketTrade(s, 'buy', 5.25);
    expect(buyStep.state.cashThb).toBe(coCashBefore);
    expect(buyStep.state.company!.ownerCashThb).toBe(ownerCashBefore - (buyStep.result.grossThb + buyStep.result.feeThb));
    expect(publicShareRatio(buyStep.state.company!) * 100).toBeGreaterThanOrEqual(15);

    // After 180 days: owner can sell personal shares (large sell >= 2% impacts price & board trust).
    const afterSilent = { ...buyStep.state, day: buyStep.state.company!.stockMarket!.listedDay! + MAI_IPO_RULES.silentPeriodDays };
    expect(silentPeriodDaysLeft(afterSilent)).toBe(0);
    const trustBefore = afterSilent.company!.investors![0].trust;
    const sellStep = executeOwnerMarketTrade(afterSilent, 'sell', 3.5);
    expect(sellStep.state.company!.ownerCashThb).toBeGreaterThan(afterSilent.company!.ownerCashThb);
    expect(sellStep.state.company!.investors![0].trust).toBeLessThan(trustBefore);
    expect(sellStep.state.company!.stockMarket!.lastPriceDriver).toBe('owner_sell');

    // Buying back above 50% clears an active takeoverNotice immediately.
    const takeoverState = listedCompanyState({ floatPct: 35 });
    takeoverState.day = takeoverState.company!.stockMarket!.listedDay! + 200;
    const soldDown = executeOwnerMarketTrade(takeoverState, 'sell', 18).state; // owner drops from 65% -> 47%
    expect(ownerShare(soldDown.company!)).toBeLessThan(0.5);
    soldDown.company!.takeoverNotice = { issuedDay: soldDown.day, deadlineDay: soldDown.day + 15, reasons: ['c_warning'] };
    soldDown.company!.ownerCashThb = 200_000_000;
    const rescued = executeOwnerMarketTrade(soldDown, 'buy', 5).state; // back to 52%
    expect(ownerShare(rescued.company!)).toBeGreaterThanOrEqual(0.5);
    expect(rescued.company!.takeoverNotice).toBeNull();
  });

  it('runs Public Offering (PO) with 1/yr cooldown, 0.01–100.00% DragSlider range, -10% discount, 2% fee & dilution', () => {
    const s = listedCompanyState({ floatPct: 25 });
    expect(poCooldownDaysLeft(s)).toBe(MAI_PO_RULES.cooldownDays);
    expect(checkPublicOffering(s, 12.5)).toBe('po_cooldown');

    // Advance 365 days past listing -> PO unlocked.
    s.day = s.company!.stockMarket!.listedDay! + MAI_PO_RULES.cooldownDays;
    expect(poCooldownDaysLeft(s)).toBe(0);
    expect(checkPublicOffering(s, 0)).toBe('invalid_po_pct');
    expect(checkPublicOffering(s, 100.01)).toBe('invalid_po_pct');
    expect(checkPublicOffering(s, 12.35)).toBeNull();

    const cashBefore = s.cashThb;
    const sharesBefore = totalSharesOf(s.company!);
    const ownerBefore = ownerShare(s.company!);
    const po = issuePublicOffering(s, 12.35);
    expect(po.state.cashThb).toBe(cashBefore + po.result.netProceedsThb);
    expect(totalSharesOf(po.state.company!)).toBe(sharesBefore + po.result.newShares);
    expect(ownerShare(po.state.company!)).toBeLessThan(ownerBefore);
    expect(po.state.company!.stockMarket!.lastPriceDriver).toBe('po_dilution');
    // Second PO within the same year is blocked.
    expect(checkPublicOffering(po.state, 5)).toBe('po_cooldown');
  });

  it('issues 3y/5y corporate bonds within 50% net assets cap, preserves netAssets, supports 1% early redemption, and enforces bond default -> -15% floor + C warning + -15 trust', () => {
    const s = listedCompanyState({ withInvestor: true, floatPct: 25 });
    const netBefore = companyNetAssetsThb(s);
    const capBefore = remainingBondCapacityThb(s);
    expect(capBefore).toBe(Math.round(netBefore * 0.5));

    // Over-cap and below-min rejected.
    expect(checkIssueCorporateBond(s, '3y', 50_000)).toBe('bond_below_min');
    expect(checkIssueCorporateBond(s, '3y', capBefore + 100_000)).toBe('bond_over_cap');

    // Issuing a bond at 40.50% of remaining capacity keeps netAssets unchanged (cash +X, bond liability +X).
    const amt = bondAmountForCapacityPct(s, 40.5);
    const issued = issueCorporateBond(s, '5y', amt);
    expect(issued.result.annualRatePct).toBe(5.5);
    expect(issued.result.maturityDay).toBe(s.day + 1825);
    expect(companyNetAssetsThb(issued.state)).toBe(netBefore);
    expect(remainingBondCapacityThb(issued.state)).toBe(capBefore - amt);

    // Early redemption charges 1% fee and retires the bond.
    const cashPreRedeem = issued.state.cashThb;
    const redeemed = redeemCorporateBondEarly(issued.state, issued.result.bondId);
    expect(redeemed.result.earlyFeeThb).toBe(Math.round(amt * 0.01));
    expect(redeemed.state.cashThb).toBe(cashPreRedeem - redeemed.result.totalPayThb);
    expect(redeemed.state.company!.stockMarket!.bonds).toBeUndefined();

    // Test Bond Default: issue 3y bond, drain company cash before coupon date -> default!
    const b2 = issueCorporateBond(s, '3y', 10_000_000);
    const defState = b2.state;
    const trustBefore = defState.company!.investors![0].trust;
    const priceBefore = defState.company!.stockMarket!.sharePriceThb!;
    const rateBefore = effectiveCreditRatePct(defState);
    defState.cashThb = 0;
    defState.day = b2.result.nextCouponDay;
    const tick = tickStockMarketDaily(defState, { companyNetProfitThb: 0, dividendPaidTodayThb: 0 });

    expect(tick.bondDefaulted).toBe(true);
    expect(defState.company!.stockMarket!.lastPriceDriver).toBe('bond_default');
    expect(defState.company!.stockMarket!.sharePriceThb).toBeCloseTo(priceBefore * 0.85, 1);
    expect(hasCautionWarning(defState)).toBe(true);
    expect(defState.company!.stockMarket!.cautionReasons).toContain('bond_default');
    expect(defState.company!.investors![0].trust).toBe(Math.max(0, trustBefore + MAI_BOND_RULES.defaultTrustDelta));
    // Caution C suspends -1.0% public loan discount and blocks PO & new bonds.
    expect(publicLoanRateDiscountPct(defState)).toBe(0);
    expect(effectiveCreditRatePct(defState)).toBeCloseTo(rateBefore + 1, 1);
    expect(checkPublicOffering({ ...defState, day: defState.day + 400 }, 5)).toBe('caution_active');
    expect(checkIssueCorporateBond(defState, '3y', 500_000)).toBe('caution_active');
    expect(defState.events?.news?.items.some((i) => i.id === 'mai_bond_default')).toBe(true);

    // Redeeming the defaulted bond requires cash, clears Caution C, and restores -1.0% public loan discount!
    expect(checkRedeemCorporateBond(defState, b2.result.bondId)).toBe('company_cash_short');
    defState.cashThb = 50_000_000;
    expect(checkRedeemCorporateBond(defState, b2.result.bondId)).toBeNull();
    const cleared = redeemCorporateBondEarly(defState, b2.result.bondId).state;
    expect(hasCautionWarning(cleared)).toBe(false);
    expect(publicLoanRateDiscountPct(cleared)).toBe(MAI_IPO_RULES.bankLoanDiscountPct);
  });

  it('charges quarterly SEC late-filing fine (200k) on under-covered accounting and triggers public-market Hostile Takeover on C warning with owner < 50%', () => {
    const s = listedCompanyState({ floatPct: 35 });
    // Remove accountants so accounting coverage < 30 branches.
    s.company!.staff = [];
    // Sell down owner share below 50% and trigger a 3-quarter loss streak for C warning.
    s.day = s.company!.stockMarket!.listedDay! + 200;
    const sold = executeOwnerMarketTrade(s, 'sell', 20).state; // 65% -> 45%
    sold.company!.quarterProfits = [
      { quarterKey: 1, profitThb: 1_000_000 },
      { quarterKey: 2, profitThb: -200_000 },
      { quarterKey: 3, profitThb: -300_000 },
      { quarterKey: 4, profitThb: -400_000 },
    ];
    // Advance to next Jan 1 (day 1096 = year 4 Jan 1, board/SEC quarter day).
    sold.day = 1096;
    const cashBefore = sold.cashThb;
    const res = tickStockMarketDaily(sold, { companyNetProfitThb: -10_000, dividendPaidTodayThb: 0 });
    expect(res.secFined).toBe(true);
    expect(sold.cashThb).toBe(cashBefore - MAI_GOVERNANCE_RULES.secLateFilingFineThb);
    expect(sold.events?.news?.items.some((i) => i.id === 'mai_sec_fine')).toBe(true);
    expect(hasCautionWarning(sold)).toBe(true);
    expect(sold.company!.takeoverNotice).not.toBeNull();
    expect(sold.company!.takeoverNotice!.reasons).toContain('c_warning');
    expect(weekStopAfterDay(sold)?.reason).toBe('takeover_warning');
  });
});
