// Caps on skill, head office and resale bonuses (AUM2-CHG-223, economy rebalance PR1).
import raw from '../../data/balance_caps.json';

export interface BalanceCaps {
  /** Selling equipment, a counter or a truck back never pays more than this % of what it cost new. */
  resaleMaxPctOfPurchasePrice: number;
  /** ADM rent discount (5% per point) stops here: shop, head office and warehouse rent. */
  admRentDiscountMaxPct: number;
  /** OPS saves this much of spoiling fresh stock at most (5% per point). */
  opsExpiredRecoveryMaxPct: number;
  /** Preparation waste never goes below this % after every reduction. */
  preparationWasteFloorPct: number;
  /** MKT makes marketing at most this % cheaper (5% per point). */
  mktMarketingCostDiscountMaxPct: number;
  /** Marketing effect multiplier (MKT + marketing department + investor) never above this. */
  marketingBoostMaxMultiplier: number;
  /** Purchasing department + supply chain investor wholesale discount cap (the holding discount is added on top). */
  purchasingDiscountMaxPct: number;
  /** Head office training fee: at most this % cheaper, and never below hqTrainingMinThb. */
  hqTrainingDiscountMaxPct: number;
  hqTrainingMinThb: number;
  /** Each of the player's other branches of the same business in the same province counts as this many competitors. */
  ownBranchSameProvinceCompetitorWeight: number;
}

export const BALANCE_CAPS: BalanceCaps = raw;
