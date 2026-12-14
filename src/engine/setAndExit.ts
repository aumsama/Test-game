// Stage 3B SET Main-Board Uplift, Company Share Buyback & Exit Victory (100% Sale) engine (AUM2-CHG-210).
// Kept in a dedicated module per AGENTS.md §5 (AUM2-CHG-202) to preserve existing Stage 3A mai stockMarket.ts cleanly.
import { esgExitQualityBonus } from './certifications';
import {
  EXIT_VICTORY_RULES,
  INVESTOR_RULES,
  MAI_IPO_RULES,
  MAI_PRICING_RULES,
  MAI_REQUIREMENTS,
  MAI_TRADING_RULES,
  SET_UPLIFT_RULES,
} from '../config';
import type {
  BoardVoteKind,
  Company,
  ExitListingTier,
  ExitRankId,
  ExitVictoryRecord,
  GameState,
} from '../state';
import { dayStarted } from './branches';
import { companyNetAssetsThb, ownerShare } from './company';
import { adjustInvestorTrust } from './hqDept';
import { boardMembers, effectiveValuationThb, totalSharesOf } from './investors';
import { companyBranchFootprint, subBrandsOf } from './ma';
import { mixSeed } from './demand';
import { roundHalfUp } from './math';
import { createRng } from './rng';
import { brandReputationOf, effectiveStarsScore } from './reputation';
import { cloneState, postLedger, type Step } from './step';
import {
  PUBLIC_HOLDER_ID,
  fairMarketValuationThb,
  fairSharePriceThb,
  hasCautionWarning,
  isPublicCompany,
  marketCapThb,
  ownerSharesOf,
  publicShareRatio,
  publicSharesOf,
  totalOutstandingBondsThb,
} from './stockMarket';

export type SetExitRefusal =
  | 'no_company'
  | 'selling'
  | 'not_listed'
  | 'not_on_mai'
  | 'already_on_set'
  | 'caution_active'
  | 'not_eligible'
  | 'invalid_secondary_pct'
  | 'public_float_cap'
  | 'board_rejected'
  | 'board_wait'
  | 'invalid_buyback_pct'
  | 'free_float_floor'
  | 'company_cash_short'
  | 'zero_valuation';

export class SetExitError extends Error {
  constructor(public readonly reason: SetExitRefusal) {
    super(`SET/Exit action refused: ${reason}`);
  }
}

export type CorporateVoteKind = BoardVoteKind;

export type CorporateVoteReasonCode =
  | 'set_growth_support'
  | 'debt_heavy'
  | 'dilution_concern'
  | 'financials_solid'
  | 'org_ready'
  | 'exit_payout_support'
  | 'exit_safe_harvest'
  | 'exit_premium_multiple'
  | 'exit_low_multiple'
  | 'trust_support'
  | 'trust_caution';

export interface CorporateBoardVoteMember {
  investorId: string;
  investorName: string;
  archetype: string;
  shares: number;
  /** Chance this member votes yes: trust plus the archetype's view, kept within 0-100 (AUM2-CHG-226). */
  chancePct: number;
  reasonCode: CorporateVoteReasonCode;
  /** Filled in once the vote is rolled. */
  vote?: 'yes' | 'no';
}

/** Before the vote: who sits on the board, each member's chance of yes, and the chance the vote passes. */
export interface CorporateBoardVotePreview {
  members: CorporateBoardVoteMember[];
  /** True when there is no board: the vote passes by itself. */
  autoPass: boolean;
  passChancePct: number;
  /** Days left before this kind may be put to the board again after a failed vote (0 = may vote now). */
  waitDaysLeft: number;
}

/** The rolled vote: one vote per member, counted by headcount (more than half passes, a tie fails). */
export interface CorporateBoardVoteSummary {
  passed: boolean;
  yesCount: number;
  noCount: number;
  memberCount: number;
  dissentingIds: string[];
  votes: CorporateBoardVoteMember[];
}

export interface SetEligibilityItem {
  id: 'mai_tenure' | 'scale' | 'capital' | 'net_assets' | 'profit' | 'valuation' | 'board';
  passed: boolean;
}

export interface SetEligibility {
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  onMai: boolean;
  alreadyOnSet: boolean;
  daysOnMai: number;
  hasCaution: boolean;
  ownedBranches: number;
  managedBranches: number;
  ownedRegions: number;
  capitalThb: number;
  netAssetsThb: number;
  completedQuarters: number;
  annualProfitThb: number;
  valuationThb: number;
  boardVote: CorporateBoardVotePreview;
  items: SetEligibilityItem[];
}

export interface SetUpliftQuote {
  secondaryOfferPct: number;
  newShares: number;
  offerPriceThb: number;
  grossProceedsThb: number;
  feeThb: number;
  netProceedsThb: number;
  totalSharesAfter: number;
  ownerShareAfterPct: number;
  publicShareAfterPct: number;
}

export interface SetUpliftResult {
  /** The board's vote; when it fails nothing else happens and the uplift can be proposed again after 30 days. */
  boardVote: CorporateBoardVoteSummary;
  quote: SetUpliftQuote;
  sharePriceAfterThb: number;
  dissentingCount: number;
}

export interface CompanyBuybackQuote {
  pctOfTotal: number;
  shares: number;
  sharePriceThb: number;
  grossThb: number;
  feeThb: number;
  totalCostThb: number;
  totalSharesAfter: number;
  ownerShareAfterPct: number;
  publicShareAfterPct: number;
}

export interface ExitSaleQuote {
  listingTier: ExitListingTier;
  valuationThb: number;
  avgBrandStars: number;
  qualityGrowthScore: number;
  exitMultiple: number;
  negPoints: number;
  negBonusPct: number;
  grossSalePriceThb: number;
  debtSettledThb: number;
  netProceedsThb: number;
  founderSharePct: number;
  founderPayoutThb: number;
  ownedBranches: number;
  managedBranches: number;
  subBrandCount: number;
  rankId: ExitRankId;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function clampDailyPrice(prevPrice: number, targetPrice: number): number {
  const lim = MAI_PRICING_RULES.dailyLimitPct / 100;
  const lo = Math.max(0.1, round2(prevPrice * (1 - lim)));
  const hi = Math.max(lo, round2(prevPrice * (1 + lim)));
  return Math.max(lo, Math.min(hi, round2(targetPrice)));
}

function setHolderShares(co: Company, holderId: string, shares: number): void {
  const clean = Math.max(0, Math.round(shares));
  const rest = co.shareholders.filter((h) => h.holderId !== holderId);
  co.shareholders = clean > 0 ? [...rest, { holderId, shares: clean }] : rest;
}

/** Current corporate listing tier (`private` | `mai` | `set`). */
export function listingTierOf(state: GameState): ExitListingTier {
  const sm = state.company?.stockMarket;
  if (sm?.status !== 'listed') return 'private';
  return sm.board === 'set' ? 'set' : 'mai';
}

/** True once the company has uplifted from mai to the SET main board. */
export function isSetListed(state: GameState): boolean {
  return listingTierOf(state) === 'set';
}

/** Total company debts settled out of gross sale proceeds on a 100% Exit (bank credits + bonds + dues). */
export function totalCompanyDebtThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const bankDebt = (state.bankCredits ?? []).reduce((s, c) => s + c.balanceThb, 0);
  const bonds = totalOutstandingBondsThb(co);
  return Math.max(0, roundHalfUp(bankDebt + bonds + co.lateFeeDueThb + co.salaryDueThb + (state.unpaidExpensesThb ?? 0)));
}

/** Average organic brand reputation score (100..500) across all company Sub-Brands. */
function avgCompanyBrandRepScore(state: GameState): number {
  const brands = subBrandsOf(state);
  if (brands.length === 0) return effectiveStarsScore(state);
  const sum = brands.reduce((s, b) => s + brandReputationOf(state, b.brandKey), 0);
  return sum / brands.length;
}

/** Quality & profit-growth score in `[0, 1]` used to position Exit multiple inside its tier range. */
function exitQualityGrowthScore(state: GameState): { avgStars: number; score: number } {
  const co = state.company;
  const avgRep = avgCompanyBrandRepScore(state);
  const avgStars = round2(avgRep / 100);
  // 2.5★ -> 0.0, 5.0★ -> 1.0
  const starComponent = clamp((avgRep - 250) / 250, 0, 1);

  let growthComponent = 0;
  const quarters = co?.quarterProfits ?? [];
  if (quarters.length >= 2) {
    const prev = quarters[quarters.length - 2].profitThb;
    const last = quarters[quarters.length - 1].profitThb;
    if (prev > 0 && last > prev) {
      growthComponent = clamp((last - prev) / prev / 0.3, 0, 1);
    } else if (last > 0) {
      growthComponent = 0.35;
    }
  } else {
    growthComponent = clamp((co?.profitMonthsStreak ?? 0) / 6, 0, 1);
  }

  // Green ESG certificate raises the quality score (AUM2-CHG-216).
  return { avgStars, score: clamp(starComponent * 0.6 + growthComponent * 0.4 + esgExitQualityBonus(state), 0, 1) };
}

function exitRankOf(founderPayoutThb: number, tier: ExitListingTier, totalBranches: number): ExitRankId {
  if (founderPayoutThb >= 1_000_000_000 || (tier === 'set' && founderPayoutThb >= 500_000_000)) return 'legend';
  if (founderPayoutThb >= 250_000_000 || tier === 'set') return 'national_mogul';
  if (founderPayoutThb >= 80_000_000 || tier === 'mai') return 'regional_tycoon';
  if (founderPayoutThb >= 20_000_000 || totalBranches >= 15) return 'chain_builder';
  return 'founder';
}

/**
 * Quote a 100% Company Exit Sale:
 * - Unlocked from Company Registration (`private`, `mai`, `set`) whenever valuation > 0.
 * - Base multiple: private `2.00–2.50x`, mai `2.50–3.00x`, SET `3.00–3.50x` (by average brand stars & profit growth).
 * - NEG bonus: `+5%` per NEG point applied multiplicatively.
 * - Deducts total company debt before splitting net proceeds by `ownerShare(co)`.
 */
export function exitSaleQuote(state: GameState): ExitSaleQuote {
  const co = state.company;
  const tier = listingTierOf(state);
  const fp = companyBranchFootprint(state);
  const subBrandCount = subBrandsOf(state).length;
  if (!co) {
    return {
      listingTier: 'private',
      valuationThb: 0,
      avgBrandStars: 2.5,
      qualityGrowthScore: 0,
      exitMultiple: EXIT_VICTORY_RULES.multiples.private[0],
      negPoints: 0,
      negBonusPct: 0,
      grossSalePriceThb: 0,
      debtSettledThb: 0,
      netProceedsThb: 0,
      founderSharePct: 0,
      founderPayoutThb: 0,
      ownedBranches: 0,
      managedBranches: 0,
      subBrandCount: 0,
      rankId: 'founder',
    };
  }

  const valuationThb =
    tier === 'private'
      ? effectiveValuationThb(co)
      : Math.max(effectiveValuationThb(co), fairMarketValuationThb(state), marketCapThb(co));

  const { avgStars, score } = exitQualityGrowthScore(state);
  const [multLo, multHi] = EXIT_VICTORY_RULES.multiples[tier];
  const exitMultiple = round2(multLo + (multHi - multLo) * score);
  const negPoints = Math.max(0, state.traits.NEG ?? 0);
  const negBonusPct = Math.min(EXIT_VICTORY_RULES.negBonusMaxPct, negPoints * EXIT_VICTORY_RULES.negBonusPerPointPct);
  const grossSalePriceThb =
    valuationThb > 0 ? roundHalfUp(valuationThb * exitMultiple * (1 + negBonusPct / 100)) : 0;
  const debtSettledThb = totalCompanyDebtThb(state);
  const netProceedsThb = Math.max(0, grossSalePriceThb - debtSettledThb);
  const ratio = ownerShare(co);
  const founderSharePct = round2(ratio * 100);
  const founderPayoutThb = roundHalfUp(netProceedsThb * ratio);
  const rankId = exitRankOf(founderPayoutThb, tier, fp.totalBranches);

  return {
    listingTier: tier,
    valuationThb,
    avgBrandStars: avgStars,
    qualityGrowthScore: round2(score),
    exitMultiple,
    negPoints,
    negBonusPct,
    grossSalePriceThb,
    debtSettledThb,
    netProceedsThb,
    founderSharePct,
    founderPayoutThb,
    ownedBranches: fp.ownedBranches,
    managedBranches: fp.managedBranches,
    subBrandCount,
    rankId,
  };
}

/** Each board member's chance of voting yes: trust plus the archetype's view of this kind of proposal (0-100). */
function boardMemberChances(
  state: GameState,
  kind: CorporateVoteKind,
  opts?: { secondaryOfferPct?: number },
): CorporateBoardVoteMember[] {
  const co = state.company;
  if (!co) return [];
  const board = boardMembers(co);
  if (board.length === 0) return [];
  const netAssets = companyNetAssetsThb(state);
  const debtRatio = netAssets > 0 ? totalCompanyDebtThb(state) / netAssets : 2;
  const secPct = opts?.secondaryOfferPct ?? 0;
  const exitMult = kind === 'exit_sale' ? exitSaleQuote(state).exitMultiple : 0;

  return board.map((inv) => {
    let score = inv.trust;
    let reasonCode: CorporateVoteReasonCode = inv.trust >= 50 ? 'trust_support' : 'trust_caution';

    // A holding restructure is voted like a SET uplift: growth-minded investors back it, conservative ones look at debt.
    if (kind === 'set_uplift' || kind === 'holding_restructure') {
      if (inv.archetype === 'vc' || inv.archetype === 'growth' || inv.archetype === 'brand') {
        score += 25;
        reasonCode = 'set_growth_support';
      } else if (inv.archetype === 'conservative' || inv.archetype === 'dividend') {
        if (debtRatio > 0.8) {
          score -= 20;
          reasonCode = 'debt_heavy';
        } else if (secPct > 20) {
          score -= 20;
          reasonCode = 'dilution_concern';
        } else {
          score += 10;
          reasonCode = 'financials_solid';
        }
      } else if (inv.trust >= 50) {
        score += 10;
        reasonCode = 'org_ready';
      } else {
        score -= 10;
        reasonCode = 'trust_caution';
      }
    } else if (inv.archetype === 'vc' || inv.archetype === 'dividend') {
      score += 30;
      reasonCode = 'exit_payout_support';
    } else if (inv.archetype === 'conservative') {
      score += 15;
      reasonCode = 'exit_safe_harvest';
    } else if (inv.archetype === 'growth' || inv.archetype === 'brand') {
      if (exitMult >= EXIT_VICTORY_RULES.growthBrandVoteMinMultiple) {
        score += 15;
        reasonCode = 'exit_premium_multiple';
      } else {
        score -= 10;
        reasonCode = 'exit_low_multiple';
      }
    } else {
      score += inv.trust >= 50 ? 5 : -10;
    }

    return {
      investorId: inv.investorId,
      investorName: inv.name,
      archetype: inv.archetype,
      shares: inv.shares,
      chancePct: Math.max(0, Math.min(100, Math.round(score))),
      reasonCode,
    };
  });
}

/** Chance (0-100, 1 decimal) that more than half of the members vote yes. */
function passChancePctOf(chances: number[]): number {
  if (chances.length === 0) return 100;
  let dist = [1];
  for (const c of chances) {
    const p = c / 100;
    const next = new Array<number>(dist.length + 1).fill(0);
    dist.forEach((q, k) => {
      next[k] += q * (1 - p);
      next[k + 1] += q * p;
    });
    dist = next;
  }
  const need = Math.floor(chances.length / 2) + 1;
  const pass = dist.slice(need).reduce((sum, q) => sum + q, 0);
  return Math.round(pass * 1000) / 10;
}

/** Days left before `kind` may be put to the board again after a failed vote (AUM2-CHG-226: 30 days). */
export function boardVoteWaitDaysLeft(state: GameState, kind: CorporateVoteKind): number {
  const failDay = state.company?.boardVotes?.failDay?.[kind];
  if (failDay == null) return 0;
  return Math.max(0, failDay + INVESTOR_RULES.boardVoteRetryDays - state.day);
}

/** Board vote before it is held: members (top 10 shareholders other than the CEO), chances and the pass chance. */
export function previewCorporateBoardVote(
  state: GameState,
  kind: CorporateVoteKind,
  opts?: { secondaryOfferPct?: number },
): CorporateBoardVotePreview {
  const members = boardMemberChances(state, kind, opts);
  return {
    members,
    autoPass: state.company != null && members.length === 0,
    passChancePct: state.company ? passChancePctOf(members.map((m) => m.chancePct)) : 0,
    waitDaysLeft: boardVoteWaitDaysLeft(state, kind),
  };
}

const KIND_SEED: Record<CorporateVoteKind, number> = { set_uplift: 7101, exit_sale: 7102, holding_restructure: 7103 };

/**
 * Hold the board vote: each member votes yes with their chance; more than half of the members passes, a tie fails,
 * no board passes. Seeded by the game seed and the day so the same day gives the same result.
 */
export function rollCorporateBoardVote(
  state: GameState,
  kind: CorporateVoteKind,
  opts?: { secondaryOfferPct?: number },
): CorporateBoardVoteSummary {
  if (!state.company) return { passed: false, yesCount: 0, noCount: 0, memberCount: 0, dissentingIds: [], votes: [] };
  const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, KIND_SEED[kind]));
  const votes = boardMemberChances(state, kind, opts).map((m) => ({
    ...m,
    vote: (rng.next() * 100 < m.chancePct ? 'yes' : 'no') as 'yes' | 'no',
  }));
  const yesCount = votes.filter((v) => v.vote === 'yes').length;
  const memberCount = votes.length;
  return {
    passed: memberCount === 0 || yesCount * 2 > memberCount,
    yesCount,
    noCount: memberCount - yesCount,
    memberCount,
    dissentingIds: votes.filter((v) => v.vote === 'no').map((v) => v.investorId),
    votes,
  };
}

/** Keep the vote's result on the company; a failed vote starts the 30-day wait for this kind. */
export function recordCorporateBoardVote(co: Company, kind: CorporateVoteKind, day: number, vote: CorporateBoardVoteSummary): void {
  const failDay = { ...(co.boardVotes?.failDay ?? {}) };
  if (vote.passed) delete failDay[kind];
  else failDay[kind] = day;
  co.boardVotes = {
    failDay,
    last: {
      kind,
      day,
      passed: vote.passed,
      yesCount: vote.yesCount,
      memberCount: vote.memberCount,
      votes: vote.votes.map((v) => ({ investorId: v.investorId, vote: v.vote ?? 'no' })),
    },
  };
}

// ---------------------------------------------------------------------------
// Stage 3B: SET Main-Board Uplift (mai -> SET)
// ---------------------------------------------------------------------------

/** Evaluate all 7 Stage 3B SET uplift criteria (player-operated branches ONLY; Managed Units excluded from branch count). */
export function checkSetEligibility(state: GameState, secondaryOfferPct = 0): SetEligibility {
  const co = state.company;
  const sm = co?.stockMarket;
  const fp = companyBranchFootprint(state);
  const boardVote = previewCorporateBoardVote(state, 'set_uplift', { secondaryOfferPct });
  if (!co) {
    return {
      allPassed: false,
      passedCount: 0,
      totalCount: 7,
      onMai: false,
      alreadyOnSet: false,
      daysOnMai: 0,
      hasCaution: false,
      ownedBranches: 0,
      managedBranches: 0,
      ownedRegions: 0,
      capitalThb: 0,
      netAssetsThb: 0,
      completedQuarters: 0,
      annualProfitThb: 0,
      valuationThb: 0,
      boardVote,
      items: [
        { id: 'mai_tenure', passed: false },
        { id: 'scale', passed: false },
        { id: 'capital', passed: false },
        { id: 'net_assets', passed: false },
        { id: 'profit', passed: false },
        { id: 'valuation', passed: false },
        { id: 'board', passed: false },
      ],
    };
  }

  const alreadyOnSet = sm?.status === 'listed' && sm.board === 'set';
  const onMai = sm?.status === 'listed' && !alreadyOnSet;
  const daysOnMai = onMai && sm?.listedDay != null ? Math.max(0, state.day - sm.listedDay) : 0;
  const hasCaution = hasCautionWarning(state);
  const capitalThb = co.capitalThb;
  const netAssetsThb = companyNetAssetsThb(state);
  const quarters = co.quarterProfits ?? [];
  const completedQuarters = quarters.length;
  const annualProfitThb = quarters.reduce((s, q) => s + q.profitThb, 0);
  const valuationThb = Math.max(effectiveValuationThb(co), fairMarketValuationThb(state), marketCapThb(co));

  const tenureOk = onMai && daysOnMai >= SET_UPLIFT_RULES.minDaysOnMai && !hasCaution;
  const scaleOk =
    fp.ownedBranches >= SET_UPLIFT_RULES.minOwnedBranches && fp.ownedRegions >= SET_UPLIFT_RULES.minOwnedRegions;
  const capitalOk = capitalThb >= SET_UPLIFT_RULES.minCapitalThb;
  const netAssetsOk = netAssetsThb >= SET_UPLIFT_RULES.minNetAssetsThb;
  const profitOk =
    completedQuarters >= MAI_REQUIREMENTS.profitQuarters && annualProfitThb >= SET_UPLIFT_RULES.minAnnualProfitThb;
  const valuationOk = valuationThb >= SET_UPLIFT_RULES.minValuationThb;
  const boardOk = boardVote.waitDaysLeft === 0;

  const items: SetEligibilityItem[] = [
    { id: 'mai_tenure', passed: tenureOk },
    { id: 'scale', passed: scaleOk },
    { id: 'capital', passed: capitalOk },
    { id: 'net_assets', passed: netAssetsOk },
    { id: 'profit', passed: profitOk },
    { id: 'valuation', passed: valuationOk },
    { id: 'board', passed: boardOk },
  ];
  const passedCount = items.filter((i) => i.passed).length;

  return {
    allPassed: items.every((i) => i.passed),
    passedCount,
    totalCount: items.length,
    onMai,
    alreadyOnSet,
    daysOnMai,
    hasCaution,
    ownedBranches: fp.ownedBranches,
    managedBranches: fp.managedBranches,
    ownedRegions: fp.ownedRegions,
    capitalThb,
    netAssetsThb,
    completedQuarters,
    annualProfitThb,
    valuationThb,
    boardVote,
    items,
  };
}

/**
 * Maximum optional Secondary Offering percentage (of existing total shares, 2 decimals) during SET uplift
 * that keeps total post-uplift public float <= `SET_UPLIFT_RULES.maxPublicFloatPct` (50.00%).
 */
export function maxSetSecondaryOfferPct(state: GameState): number {
  const co = state.company;
  if (!co || !isPublicCompany(state)) return 0;
  const total = totalSharesOf(co);
  const pub = publicSharesOf(co);
  const capRatio = SET_UPLIFT_RULES.maxPublicFloatPct / 100;
  if (total <= 0 || capRatio >= 1) return 0;
  const maxNewShares = Math.max(0, Math.floor((capRatio * total - pub) / (1 - capRatio)));
  return Math.floor((maxNewShares / total) * 10000) / 100;
}

/** Preview SET uplift with optional Secondary Offering (`0` = uplift only). */
export function previewSetUplift(state: GameState, secondaryOfferPct = 0): SetUpliftQuote {
  const co = state.company;
  const sm = co?.stockMarket;
  const total = co ? totalSharesOf(co) : 0;
  const offerPriceThb = sm?.sharePriceThb ?? sm?.ipoPriceThb ?? 0;
  const pct = round2(Math.max(0, secondaryOfferPct));
  if (!co || !isPublicCompany(state) || total <= 0 || offerPriceThb <= 0) {
    return {
      secondaryOfferPct: pct,
      newShares: 0,
      offerPriceThb: 0,
      grossProceedsThb: 0,
      feeThb: 0,
      netProceedsThb: 0,
      totalSharesAfter: total,
      ownerShareAfterPct: co ? round2(ownerShare(co) * 100) : 0,
      publicShareAfterPct: co ? round2(publicShareRatio(co) * 100) : 0,
    };
  }
  const newShares = pct > 0 ? Math.max(1, Math.round((total * pct) / 100)) : 0;
  const grossProceedsThb = roundHalfUp(newShares * offerPriceThb);
  const feeThb = roundHalfUp((grossProceedsThb * SET_UPLIFT_RULES.secondaryFeeRatePct) / 100);
  const netProceedsThb = Math.max(0, grossProceedsThb - feeThb);
  const totalSharesAfter = total + newShares;
  const ownerShareAfterPct = round2((ownerSharesOf(co) / totalSharesAfter) * 100);
  const publicShareAfterPct = round2(((publicSharesOf(co) + newShares) / totalSharesAfter) * 100);

  return {
    secondaryOfferPct: pct,
    newShares,
    offerPriceThb,
    grossProceedsThb,
    feeThb,
    netProceedsThb,
    totalSharesAfter,
    ownerShareAfterPct,
    publicShareAfterPct,
  };
}

/** Validate uplifting the company from mai to the SET main board. */
export function checkExecuteSetUplift(state: GameState, opts?: { secondaryOfferPct?: number }): SetExitRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (sm?.status !== 'listed') return 'not_on_mai';
  if (sm.board === 'set') return 'already_on_set';
  if (hasCautionWarning(state)) return 'caution_active';

  const pct = round2(opts?.secondaryOfferPct ?? 0);
  if (!Number.isFinite(pct) || pct < 0) return 'invalid_secondary_pct';
  const quote = previewSetUplift(state, pct);
  if (pct > 0 && quote.publicShareAfterPct > SET_UPLIFT_RULES.maxPublicFloatPct + 1e-6) {
    return 'public_float_cap';
  }

  const elig = checkSetEligibility(state, pct);
  if (elig.boardVote.waitDaysLeft > 0) return 'board_wait';
  if (!elig.allPassed) return 'not_eligible';
  return null;
}

/** Execute uplift from mai to the SET main board (with optional Secondary Offering). */
export function executeSetUplift(input: GameState, opts?: { secondaryOfferPct?: number }): Step<SetUpliftResult> {
  const refusal = checkExecuteSetUplift(input, opts);
  if (refusal) throw new SetExitError(refusal);

  const pct = round2(opts?.secondaryOfferPct ?? 0);
  const vote = rollCorporateBoardVote(input, 'set_uplift', { secondaryOfferPct: pct });
  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const quote = previewSetUplift(state, pct);
  recordCorporateBoardVote(co, 'set_uplift', state.day, vote);
  if (!vote.passed) {
    postLedger(state, { type: 'board_vote_failed', kind: 'set_uplift', yesCount: vote.yesCount, memberCount: vote.memberCount });
    return { state, result: { boardVote: vote, quote, sharePriceAfterThb: sm.sharePriceThb ?? 0, dissentingCount: vote.noCount } };
  }

  sm.board = 'set';
  sm.setListedDay = state.day;

  if (quote.newShares > 0) {
    co.capitalThb += quote.newShares * co.shareParThb;
    setHolderShares(co, PUBLIC_HOLDER_ID, publicSharesOf(co) + quote.newShares);
    state.cashThb += quote.netProceedsThb;
    state.dayStartCashThb = state.cashThb;
  }

  if (vote.dissentingIds.length > 0) {
    const dissentSet = new Set(vote.dissentingIds);
    adjustInvestorTrust(co, (inv) => (dissentSet.has(inv.investorId) ? -EXIT_VICTORY_RULES.dissentTrustPenalty : 0));
  }

  // Re-rate share price smoothly toward the higher SET fundamental price (capped by daily +-15% limit).
  const prevPrice = sm.sharePriceThb ?? sm.ipoPriceThb ?? fairSharePriceThb(state);
  const setFair = fairSharePriceThb(state);
  const target = prevPrice + (setFair - prevPrice) * 0.35;
  const nextPrice = clampDailyPrice(prevPrice, Math.max(prevPrice, target));
  sm.prevSharePriceThb = prevPrice;
  sm.sharePriceThb = nextPrice;
  sm.lastPriceDriver = 'set_uplift';
  if (sm.priceHistory && sm.priceHistory.length > 0) {
    sm.priceHistory = [...sm.priceHistory.slice(0, -1), nextPrice];
  }

  postLedger(state, {
    type: 'set_uplifted',
    ticker: sm.ticker,
    secondaryOfferPct: pct,
    newShares: quote.newShares,
    netProceedsThb: quote.netProceedsThb,
    sharePriceAfterThb: nextPrice,
    dissentingCount: vote.dissentingIds.length,
  });

  return {
    state,
    result: {
      boardVote: vote,
      quote,
      sharePriceAfterThb: nextPrice,
      dissentingCount: vote.dissentingIds.length,
    },
  };
}

// ---------------------------------------------------------------------------
// Company Share Buyback (using Company Cash to retire public shares)
// ---------------------------------------------------------------------------

/** Maximum % of total shares (2 decimals) the company can buy back and retire from public float while preserving >= 15% Free Float. */
export function maxCompanyBuybackPct(state: GameState): number {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co || sm?.status !== 'listed' || hasCautionWarning(state)) return 0;
  const total = totalSharesOf(co);
  const pub = publicSharesOf(co);
  const price = sm.sharePriceThb ?? sm.ipoPriceThb ?? 0;
  if (total <= 0 || pub <= 0 || price <= 0) return 0;

  const minRatio = MAI_IPO_RULES.minPublicFloatPct / 100;
  const maxByFloat = Math.max(0, Math.floor((pub - minRatio * total) / (1 - minRatio)));
  const unitWithFee = price * (1 + MAI_TRADING_RULES.brokerFeePct / 100);
  const maxByCash = Math.floor(Math.max(0, state.cashThb) / unitWithFee);
  const maxShares = Math.min(maxByFloat, maxByCash);
  if (maxShares <= 0) return 0;
  return Math.floor((maxShares / total) * 10000) / 100;
}

/** Preview retiring `pctOfTotal`% of total shares from public float using company cash. */
export function previewCompanyBuyback(state: GameState, pctOfTotal: number): CompanyBuybackQuote {
  const co = state.company;
  const sm = co?.stockMarket;
  const total = co ? totalSharesOf(co) : 0;
  const sharePriceThb = sm?.sharePriceThb ?? sm?.ipoPriceThb ?? 0;
  const pct = round2(Math.max(0, pctOfTotal));
  if (!co || sm?.status !== 'listed' || total <= 0 || sharePriceThb <= 0 || pct <= 0) {
    return {
      pctOfTotal: pct,
      shares: 0,
      sharePriceThb,
      grossThb: 0,
      feeThb: 0,
      totalCostThb: 0,
      totalSharesAfter: total,
      ownerShareAfterPct: co ? round2(ownerShare(co) * 100) : 0,
      publicShareAfterPct: co ? round2(publicShareRatio(co) * 100) : 0,
    };
  }
  const shares = Math.max(1, Math.round((total * pct) / 100));
  const grossThb = roundHalfUp(shares * sharePriceThb);
  const feeThb = roundHalfUp((grossThb * MAI_TRADING_RULES.brokerFeePct) / 100);
  const totalCostThb = grossThb + feeThb;
  const totalSharesAfter = Math.max(1, total - shares);
  const pubAfter = Math.max(0, publicSharesOf(co) - shares);
  const ownerShareAfterPct = round2((ownerSharesOf(co) / totalSharesAfter) * 100);
  const publicShareAfterPct = round2((pubAfter / totalSharesAfter) * 100);

  return {
    pctOfTotal: pct,
    shares,
    sharePriceThb,
    grossThb,
    feeThb,
    totalCostThb,
    totalSharesAfter,
    ownerShareAfterPct,
    publicShareAfterPct,
  };
}

/** Validate a company-funded public share buyback (retirement). */
export function checkCompanyBuyback(state: GameState, pctOfTotal: number): SetExitRefusal | null {
  const co = state.company;
  const sm = co?.stockMarket;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (sm?.status !== 'listed') return 'not_listed';
  if (hasCautionWarning(state)) return 'caution_active';

  const pct = round2(pctOfTotal);
  if (!Number.isFinite(pctOfTotal) || pct < MAI_TRADING_RULES.minTradePct || pct > MAI_TRADING_RULES.maxTradePct) {
    return 'invalid_buyback_pct';
  }
  const quote = previewCompanyBuyback(state, pct);
  if (quote.shares <= 0 || quote.shares > publicSharesOf(co)) return 'invalid_buyback_pct';
  if (quote.publicShareAfterPct < MAI_IPO_RULES.minPublicFloatPct - 1e-6) return 'free_float_floor';
  if (quote.totalCostThb > state.cashThb) return 'company_cash_short';
  return null;
}

/** Execute a company-funded share buyback from public float, retiring the shares and raising remaining shareholders' %. */
export function executeCompanyBuyback(input: GameState, pctOfTotal: number): Step<CompanyBuybackQuote> {
  const refusal = checkCompanyBuyback(input, pctOfTotal);
  if (refusal) throw new SetExitError(refusal);

  const state = cloneState(input);
  const co = state.company!;
  const sm = co.stockMarket!;
  const pct = round2(pctOfTotal);
  const quote = previewCompanyBuyback(state, pct);

  state.cashThb -= quote.totalCostThb;
  setHolderShares(co, PUBLIC_HOLDER_ID, publicSharesOf(co) - quote.shares);

  if (co.takeoverNotice && ownerShare(co) >= 0.5) {
    co.takeoverNotice = null;
  }

  if (pct >= MAI_TRADING_RULES.buySupportThresholdPct && sm.sharePriceThb != null) {
    const refPrev = sm.prevSharePriceThb ?? sm.sharePriceThb;
    sm.sharePriceThb = clampDailyPrice(refPrev, sm.sharePriceThb * (1 + MAI_TRADING_RULES.buySupportPriceImpactPct / 100));
    sm.lastPriceDriver = 'company_buyback';
    if (sm.priceHistory && sm.priceHistory.length > 0) {
      sm.priceHistory = [...sm.priceHistory.slice(0, -1), sm.sharePriceThb];
    }
  }

  postLedger(state, {
    type: 'company_share_buyback',
    shares: quote.shares,
    pctOfTotal: pct,
    totalCostThb: quote.totalCostThb,
    ownerShareAfterPct: quote.ownerShareAfterPct,
    publicShareAfterPct: quote.publicShareAfterPct,
  });

  return { state, result: quote };
}

// ---------------------------------------------------------------------------
// Exit Victory (100% Company Sale)
// ---------------------------------------------------------------------------

/** Validate executing a 100% Company Exit Sale. */
export function checkExecuteExitSale(state: GameState): SetExitRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const quote = exitSaleQuote(state);
  if (quote.valuationThb <= 0) return 'zero_valuation';
  if (boardVoteWaitDaysLeft(state, 'exit_sale') > 0) return 'board_wait';
  return null;
}

export interface ExitSaleResult {
  boardVote: CorporateBoardVoteSummary;
  /** The sale; null when the board voted no (the sale can be proposed again after 30 days). */
  record: ExitVictoryRecord | null;
}

/** Execute a 100% Company Exit Sale, crediting the founder's share of net proceeds to `ownerCashThb` and storing `state.exitVictory`. */
export function executeExitSale(input: GameState): Step<ExitSaleResult> {
  const refusal = checkExecuteExitSale(input);
  if (refusal) throw new SetExitError(refusal);

  const vote = rollCorporateBoardVote(input, 'exit_sale');
  const quote = exitSaleQuote(input);
  const state = cloneState(input);
  const co = state.company!;
  recordCorporateBoardVote(co, 'exit_sale', state.day, vote);
  if (!vote.passed) {
    postLedger(state, { type: 'board_vote_failed', kind: 'exit_sale', yesCount: vote.yesCount, memberCount: vote.memberCount });
    return { state, result: { boardVote: vote, record: null } };
  }

  if (vote.dissentingIds.length > 0) {
    const dissentSet = new Set(vote.dissentingIds);
    adjustInvestorTrust(co, (inv) => (dissentSet.has(inv.investorId) ? -EXIT_VICTORY_RULES.dissentTrustPenalty : 0));
  }

  co.ownerCashThb += quote.founderPayoutThb;

  const record: ExitVictoryRecord = {
    day: state.day,
    listingTier: quote.listingTier,
    companyName: co.name,
    ...(co.stockMarket?.status === 'listed' && co.stockMarket.ticker ? { ticker: co.stockMarket.ticker } : {}),
    valuationThb: quote.valuationThb,
    exitMultiple: quote.exitMultiple,
    negPoints: quote.negPoints,
    negBonusPct: quote.negBonusPct,
    grossSalePriceThb: quote.grossSalePriceThb,
    debtSettledThb: quote.debtSettledThb,
    netProceedsThb: quote.netProceedsThb,
    founderSharePct: quote.founderSharePct,
    founderPayoutThb: quote.founderPayoutThb,
    ownedBranches: quote.ownedBranches,
    managedBranches: quote.managedBranches,
    subBrandCount: quote.subBrandCount,
    rankId: quote.rankId,
  };

  state.exitVictory = record;
  postLedger(state, {
    type: 'company_exit_sale',
    listingTier: record.listingTier,
    grossSalePriceThb: record.grossSalePriceThb,
    debtSettledThb: record.debtSettledThb,
    netProceedsThb: record.netProceedsThb,
    founderPayoutThb: record.founderPayoutThb,
  });

  return { state, result: { boardVote: vote, record } };
}
