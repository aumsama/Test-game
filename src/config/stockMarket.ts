import raw from '../../data/stock_market.json';

export type CorporateBondTermId = '3y' | '5y';

export interface CorporateBondTermDef {
  id: CorporateBondTermId;
  years: number;
  days: number;
  ratePct: number;
}

export interface StockMarketData {
  schemaVersion: number;
  source: string;
  requirements: {
    minCompanyDays: number;
    minBranches: number;
    minRegions: number;
    minCapitalThb: number;
    minNetAssetsThb: number;
    profitQuarters: number;
    minAnnualProfitThb: number;
    laborCleanDays: number;
    boardQuickApproveTrust: number;
  };
  ipo: {
    tickerMinLen: number;
    tickerMaxLen: number;
    floatPctMin: number;
    floatPctMax: number;
    floatPctStep: number;
    roadshowDays: number;
    fixedFeeThb: number;
    feeRatePct: number;
    bankLoanDiscountPct: number;
    silentPeriodDays: number;
    minPublicFloatPct: number;
  };
  pricing: {
    peBase: number;
    peMin: number;
    peMax: number;
    dailyLimitPct: number;
    meanReversionRate: number;
    dailyNoisePct: number;
    historyKeepDays: number;
  };
  boardVote: {
    acceptTrustDelta: number;
    declineTrustDelta: number;
  };
  trading: {
    brokerFeePct: number;
    minTradePct: number;
    maxTradePct: number;
    bigSaleThresholdPct: number;
    bigSalePriceImpactPct: number;
    bigSaleTrustDelta: number;
    buySupportThresholdPct: number;
    buySupportPriceImpactPct: number;
    buySupportTrustDelta: number;
  };
  publicOffering: {
    cooldownDays: number;
    minPct: number;
    maxPct: number;
    discountPct: number;
    feeRatePct: number;
  };
  bonds: {
    terms: CorporateBondTermDef[];
    maxNetAssetsRatio: number;
    maxActiveBonds: number;
    minIssueThb: number;
    couponIntervalDays: number;
    earlyRedeemFeePct: number;
    defaultPriceDropPct: number;
    defaultTrustDelta: number;
  };
  governance: {
    secLateFilingFineThb: number;
    secFinePriceImpactPct: number;
    cWarningLossQuarters: number;
  };
  setUplift: {
    minDaysOnMai: number;
    minOwnedBranches: number;
    minOwnedRegions: number;
    minCapitalThb: number;
    minNetAssetsThb: number;
    minAnnualProfitThb: number;
    minValuationThb: number;
    maxPublicFloatPct: number;
    secondaryFeeRatePct: number;
    bankLoanDiscountPct: number;
    peBase: number;
    peMin: number;
    peMax: number;
  };
  exitVictory: {
    multiples: {
      private: readonly [number, number];
      mai: readonly [number, number];
      set: readonly [number, number];
    };
    growthBrandVoteMinMultiple: number;
    negBonusPerPointPct: number;
    negBonusMaxPct: number;
    dissentTrustPenalty: number;
  };
}

export const STOCK_MARKET_DATA: StockMarketData = raw as unknown as StockMarketData;
export const MAI_REQUIREMENTS = STOCK_MARKET_DATA.requirements;
export const MAI_IPO_RULES = STOCK_MARKET_DATA.ipo;
export const MAI_PRICING_RULES = STOCK_MARKET_DATA.pricing;
export const MAI_BOARD_VOTE_RULES = STOCK_MARKET_DATA.boardVote;
export const MAI_TRADING_RULES = STOCK_MARKET_DATA.trading;
export const MAI_PO_RULES = STOCK_MARKET_DATA.publicOffering;
export const MAI_BOND_RULES = STOCK_MARKET_DATA.bonds;
export const MAI_GOVERNANCE_RULES = STOCK_MARKET_DATA.governance;
export const SET_UPLIFT_RULES = STOCK_MARKET_DATA.setUplift;
export const EXIT_VICTORY_RULES = STOCK_MARKET_DATA.exitVictory;

export function corporateBondTermOf(termId: CorporateBondTermId): CorporateBondTermDef {
  return MAI_BOND_RULES.terms.find((t) => t.id === termId) ?? MAI_BOND_RULES.terms[0];
}
