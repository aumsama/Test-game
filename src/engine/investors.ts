// Investor offers, share buyback, Board of Directors, quarterly board meetings, 24 missions, and 15-day takeover (AUM2-CHG-184).
import {
  INVESTOR_ARCHETYPE_IDS,
  INVESTOR_RULES,
  INVESTOR_TRUST_DELTAS,
  MAI_BOARD_VOTE_RULES,
  MAI_REQUIREMENTS,
  boardMissionDefOf,
  investorArchetypeOf,
  type InvestorArchetypeId,
} from '../config';
import type {
  BoardMeetingEvent,
  BoardMeetingState,
  BoardMission,
  BoardMissionEval,
  Company,
  GameState,
  Investor,
  InvestorOffer,
  QuarterStats,
  TakeoverNotice,
} from '../state';
import { bankBalanceThb } from './bank';
import { allBranches, branchCount, branchView, dayStarted } from './branches';
import { calendarDate, dayOfDate, monthOf, yearIndexOf } from './calendar';
import { PLAYER_HOLDER_ID, companyNetAssetsThb, officeRentPerMonthThb, ownerShare } from './company';
import { mixSeed } from './demand';
import { hqStaffSalaryThb } from './cofounder';
import {
  accountingCapacity,
  adjustInvestorTrust,
  deptPoliciesOf,
  hqStaffOf,
} from './hqDept';
import { isTruckWorking, logisticsOf, logisticsRegionOf, warehouseRentPerMonthThb } from './logistics';
import { marketingOf } from './marketing';
import { roundHalfUp } from './math';
import { effectiveStarsScore, REP_DEFAULT } from './reputation';
import { createRng } from './rng';
import { newStaffIdentity, takenIdentities } from './staffIdentity';
import { cloneState, postLedger, takeId, type Step } from './step';

const INVESTOR_OFFER_SEED = 0x1a7e57;
const BOARD_MEETING_SEED = 0xb0a2d;

export type InvestorRefusal =
  | 'no_company'
  | 'selling'
  | 'no_offer'
  | 'already_accepted'
  | 'no_investor'
  | 'owner_cash'
  | 'no_board_meeting'
  | 'forced_mission_required';

export class InvestorError extends Error {
  constructor(public readonly code: InvestorRefusal) {
    super(`Investor action refused: ${code}`);
  }
}

/** All external investors holding shares in the company. */
export function investorsOf(state: GameState): readonly Investor[] {
  return state.company?.investors ?? [];
}

/** Total shares issued by the company (owner + all investors). */
export function totalSharesOf(company: Company): number {
  return company.shareholders.reduce((sum, h) => sum + h.shares, 0);
}

/** Share ratio (0–1) for a given share count. */
export function investorShareRatio(company: Company, shares: number): number {
  const total = totalSharesOf(company);
  return total > 0 ? shares / total : 0;
}

/**
 * Board of Directors members excluding CEO: investors holding >= 5% of total shares, sorted by shares descending,
 * capped at 10 seats. Anyone diluted below 5% drops off the board into minority shareholders automatically.
 */
export function boardMembers(company: Company): Investor[] {
  const total = totalSharesOf(company);
  if (total <= 0) return [];
  return [...(company.investors ?? [])]
    .filter((inv) => inv.shares > 0)
    .sort((a, b) => b.shares - a.shares || a.joinedDay - b.joinedDay || a.investorId.localeCompare(b.investorId))
    .slice(0, INVESTOR_RULES.boardMaxSeats);
}

/** Minority shareholders: external investors not holding a seat on the Board of Directors. */
export function minorityShareholders(company: Company): Investor[] {
  const boardIds = new Set(boardMembers(company).map((b) => b.investorId));
  return (company.investors ?? []).filter((inv) => inv.shares > 0 && !boardIds.has(inv.investorId));
}

/** Share-weighted average trust (0–100) across all external investors; returns 100 when no investors exist. */
export function shareWeightedAvgTrust(company: Company): number {
  const list = (company.investors ?? []).filter((inv) => inv.shares > 0);
  const totalInvShares = list.reduce((sum, inv) => sum + inv.shares, 0);
  if (totalInvShares <= 0) return 100;
  const weighted = list.reduce((sum, inv) => sum + inv.trust * inv.shares, 0) / totalInvShares;
  return Math.round(weighted * 10) / 10;
}

/** Calendar quarter key: yearIndex * 4 + quarterIndex (0=Q1 Jan–Mar, 1=Q2 Apr–Jun, 2=Q3 Jul–Sep, 3=Q4 Oct–Dec). */
export function quarterKeyOf(day: number): number {
  return yearIndexOf(day) * 4 + Math.floor(calendarDate(day).month / 3);
}

/** Whether `day` is the 15th of the month (investor offer day). */
export function isInvestorOfferDay(day: number): boolean {
  return calendarDate(day).dayOfMonth === INVESTOR_RULES.offerDayOfMonth;
}

/** Whether `day` is a quarterly board meeting day (1st of Jan / Apr / Jul / Oct). */
export function isBoardMeetingDay(day: number): boolean {
  const d = calendarDate(day);
  return d.dayOfMonth === 1 && INVESTOR_RULES.boardQuarterMonths.includes(d.month + 1);
}

/** Next quarterly board meeting day strictly after `afterDay`. */
export function nextBoardMeetingDay(afterDay: number): number {
  const y = yearIndexOf(afterDay);
  for (let yr = y; yr <= y + 2; yr++) {
    for (const m of INVESTOR_RULES.boardQuarterMonths) {
      const candidate = dayOfDate(yr, m, 1);
      if (candidate > afterDay) return candidate;
    }
  }
  return afterDay + INVESTOR_RULES.boardMissionDays;
}

/** Empty quarter metrics accumulator. */
export function emptyQuarterStats(quarterKey: number): QuarterStats {
  return {
    quarterKey,
    revenueThb: 0,
    profitThb: 0,
    cogsThb: 0,
    wasteThb: 0,
    deliveryRevenueThb: 0,
    deliveryOrders: 0,
    dividendsPaidThb: 0,
    profitableMonths: 0,
    totalMonths: 0,
    hadOverdueOrSalaryDue: false,
    staffTrainedCount: 0,
    hadLaborClaim: false,
    hadLowMoraleQuit: false,
    moraleSum: 0,
    moraleDays: 0,
  };
}

/** Base company valuation used for investor pricing (never below registered capital). */
export function effectiveValuationThb(company: Company): number {
  return Math.max(company.valuation.valueThb, company.capitalThb);
}

/** Number of new shares to issue so the incoming investor holds `sharePct`% after dilution. */
export function newSharesForPct(totalShares: number, sharePct: number): number {
  return Math.max(1, Math.round((totalShares * sharePct) / (100 - sharePct)));
}

/** Format an investor pitch template with gender-matched pronoun ("ผม" / "ฉัน"). */
export function formatInvestorPitch(template: string, gender: 'male' | 'female'): string {
  return template.replace(/\{pronoun\}/g, gender === 'male' ? 'ผม' : 'ฉัน');
}

/**
 * Roll 3–5 monthly investor offers on the 15th of the month (mutates state.company in place).
 * Deterministic from gameSeed + state.day.
 */
export function rollMonthlyInvestorOffers(state: GameState): InvestorOffer[] {
  const co = state.company;
  if (!co || !isInvestorOfferDay(state.day)) return [];
  if (co.investorOffers && co.investorOffers.day === state.day) return co.investorOffers.offers;

  const seed = mixSeed(state.gameSeed, state.day, INVESTOR_OFFER_SEED);
  const rng = createRng(seed);
  const [minOffers, maxOffers] = INVESTOR_RULES.offerCountRange;
  const [minPct, maxPct] = INVESTOR_RULES.offerSharePctRange;
  const count = rng.int(minOffers, maxOffers);

  // Shuffle archetypes so the 3–5 offers in one month represent distinct investor archetypes.
  const pool = [...INVESTOR_ARCHETYPE_IDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const pickedArchetypes = pool.slice(0, count);

  const taken = takenIdentities(state);

  const valuation = effectiveValuationThb(co);
  const totalShares = totalSharesOf(co);
  const offers: InvestorOffer[] = pickedArchetypes.map((archetype, idx) => {
    const idRng = createRng(mixSeed(seed, 0xface, idx));
    const { name, gender, portraitId } = newStaffIdentity(idRng, 'office', taken);
    const sharePct = rng.int(minPct, maxPct);
    const shares = newSharesForPct(totalShares, sharePct);
    const basePrice = roundHalfUp((valuation * sharePct) / 100);
    const offerPriceThb = archetype === 'vc' ? roundHalfUp(basePrice * INVESTOR_RULES.vcEntryMultiplier) : basePrice;
    const def = investorArchetypeOf(archetype);
    const pitchRaw = def.pitches[rng.int(0, def.pitches.length - 1)] ?? def.pitches[0];
    return {
      offerId: `offer_${state.day}_${idx + 1}`,
      name,
      gender,
      portraitId,
      archetype,
      sharePct,
      shares,
      offerPriceThb,
      pitchThb: formatInvestorPitch(pitchRaw, gender),
    };
  });

  co.investorOffers = { day: state.day, offers, dismissed: false };
  return offers;
}

/** Whether there are active, undismissed investor offers waiting for review today. */
export function hasActiveInvestorOffers(state: GameState): boolean {
  const box = state.company?.investorOffers;
  if (!box || box.day !== state.day || box.dismissed) return false;
  return box.offers.some((o) => !o.accepted);
}

export function checkAcceptInvestorOffer(state: GameState, offerId: string): InvestorRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const box = co.investorOffers;
  if (!box || box.day !== state.day) return 'no_offer';
  const offer = box.offers.find((o) => o.offerId === offerId);
  if (!offer) return 'no_offer';
  if (offer.accepted) return 'already_accepted';
  return null;
}

/**
 * Accept a monthly investor offer: issues new shares (diluting existing shareholders), adds offerPriceThb to company
 * cash, registers the investor at starting trust 60, and schedules the next quarterly board meeting if not yet set.
 */
export function acceptInvestorOffer(input: GameState, offerId: string): Step<Investor> {
  const refusal = checkAcceptInvestorOffer(input, offerId);
  if (refusal) throw new InvestorError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  const box = co.investorOffers!;
  const offer = box.offers.find((o) => o.offerId === offerId)!;
  offer.accepted = true;

  const newShares = newSharesForPct(totalSharesOf(co), offer.sharePct);
  const investorId = takeId(state, 'inv');
  const investor: Investor = {
    investorId,
    name: offer.name,
    gender: offer.gender,
    portraitId: offer.portraitId,
    archetype: offer.archetype,
    shares: newShares,
    investedThb: offer.offerPriceThb,
    joinedDay: state.day,
    trust: INVESTOR_RULES.startTrust,
  };

  state.cashThb += offer.offerPriceThb;
  co.shareholders = [...co.shareholders, { holderId: investorId, shares: newShares }];
  co.investors = [...(co.investors ?? []), investor];
  if (!co.nextBoardDay) co.nextBoardDay = nextBoardMeetingDay(state.day);
  if (!co.quarterStats) co.quarterStats = emptyQuarterStats(quarterKeyOf(state.day));

  postLedger(state, {
    type: 'investor_joined',
    investorId,
    name: investor.name,
    archetype: investor.archetype,
    sharePct: offer.sharePct,
    shares: newShares,
    amountThb: offer.offerPriceThb,
  });
  return { state, result: investor };
}

/** Dismiss today's investor offers alert (player can still open HeadOfficeScreen to view remaining offers today). */
export function dismissInvestorOffers(input: GameState): Step<null> {
  if (!input.company) throw new InvestorError('no_company');
  const state = cloneState(input);
  if (state.company!.investorOffers) {
    state.company!.investorOffers = { ...state.company!.investorOffers, dismissed: true };
  }
  return { state, result: null };
}

export interface BuybackQuote {
  investorId: string;
  shares: number;
  sharePct: number;
  baseValueThb: number;
  premiumPct: number;
  buybackPriceThb: number;
}

/**
 * Quote the personal-cash price to buy back 100% of an investor's shares (locked formula §4.4):
 * - Base premium: 25%, or 40% if 3+ consecutive profitable months, or 10% if trust < 30 or last month was a loss.
 * - VC archetype adds +15%.
 * - NEG trait reduces premium by 1% per point.
 * - Minimum premium is 10%.
 */
export function buybackInvestorQuote(state: GameState, investorId: string): BuybackQuote {
  const co = state.company;
  if (!co) throw new InvestorError('no_company');
  const inv = (co.investors ?? []).find((x) => x.investorId === investorId);
  if (!inv) throw new InvestorError('no_investor');

  const totalShares = totalSharesOf(co);
  const ratio = totalShares > 0 ? inv.shares / totalShares : 0;
  const val = effectiveValuationThb(co);
  const baseValueThb = roundHalfUp(val * ratio);

  let premiumPct = INVESTOR_RULES.buybackBasePremiumPct;
  const distressed = inv.trust < INVESTOR_RULES.buybackDistressedTrust || (co.lastMonthProfitThb ?? 0) < 0;
  if (distressed) {
    premiumPct = INVESTOR_RULES.buybackDistressedPremiumPct;
  } else if ((co.profitMonthsStreak ?? 0) >= INVESTOR_RULES.buybackProfitStreakMonths) {
    premiumPct = INVESTOR_RULES.buybackProfitStreakPremiumPct;
  }
  if (inv.archetype === 'vc') premiumPct += INVESTOR_RULES.buybackVcExtraPremiumPct;
  premiumPct -= Math.max(0, state.traits.NEG ?? 0);
  premiumPct = Math.max(INVESTOR_RULES.buybackMinPremiumPct, premiumPct);

  const buybackPriceThb = roundHalfUp(baseValueThb * (1 + premiumPct / 100));
  return {
    investorId,
    shares: inv.shares,
    sharePct: Math.round(ratio * 1000) / 10,
    baseValueThb,
    premiumPct,
    buybackPriceThb,
  };
}

export function checkBuybackInvestor(state: GameState, investorId: string): InvestorRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const inv = (co.investors ?? []).find((x) => x.investorId === investorId);
  if (!inv) return 'no_investor';
  const quote = buybackInvestorQuote(state, investorId);
  if (co.ownerCashThb < quote.buybackPriceThb) return 'owner_cash';
  return null;
}

/**
 * Buy back an investor's entire stake using ownerCashThb. Transfers shares to the player, removes the investor
 * and their active missions, and cancels an active takeoverNotice immediately if ownerShare(co) >= 0.5.
 */
export function buybackInvestor(input: GameState, investorId: string): Step<{ quote: BuybackQuote; takeoverCancelled: boolean }> {
  const refusal = checkBuybackInvestor(input, investorId);
  if (refusal) throw new InvestorError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  const inv = co.investors!.find((x) => x.investorId === investorId)!;
  const quote = buybackInvestorQuote(state, investorId);

  co.ownerCashThb -= quote.buybackPriceThb;
  co.shareholders = co.shareholders
    .filter((h) => h.holderId !== investorId)
    .map((h) => (h.holderId === PLAYER_HOLDER_ID ? { ...h, shares: h.shares + inv.shares } : h));
  co.investors = co.investors!.filter((x) => x.investorId !== investorId);
  if (co.activeMissions) {
    co.activeMissions = co.activeMissions.filter((m) => m.investorId !== investorId);
  }

  let takeoverCancelled = false;
  if (co.takeoverNotice && ownerShare(co) >= 0.5) {
    co.takeoverNotice = null;
    takeoverCancelled = true;
    postLedger(state, {
      type: 'takeover_cancelled',
      ownerSharePct: Math.round(ownerShare(co) * 1000) / 10,
    });
  }

  postLedger(state, {
    type: 'investor_buyback',
    investorId,
    name: inv.name,
    archetype: inv.archetype,
    shares: inv.shares,
    amountThb: quote.buybackPriceThb,
    premiumPct: quote.premiumPct,
  });
  return { state, result: { quote, takeoverCancelled } };
}

// ---------------------------------------------------------------------------------------------------------------
// Quarterly metrics, 24 Board Missions, Board Meetings & Takeover

/** Average effective organic star score (100..500, default 250) across all open branches (AUM2-CHG-203). */
export function avgBranchReputation(state: GameState): number {
  const branches = allBranches(state);
  if (branches.length === 0) return REP_DEFAULT;
  let total = 0;
  for (const b of branches) {
    total += effectiveStarsScore(state, b);
  }
  return total / branches.length;
}

/** Average morale across all HQ staff and branch employees (returns 100 if nobody hired yet). */
export function avgCompanyMorale(state: GameState): number {
  const hq = hqStaffOf(state);
  const shop = allBranches(state).flatMap((b) => b.employees ?? []);
  const totalCount = hq.length + shop.length;
  if (totalCount === 0) return 100;
  const sum = hq.reduce((s, x) => s + x.morale, 0) + shop.reduce((s, x) => s + x.morale, 0);
  return sum / totalCount;
}

/** Monthly fixed costs estimate used by dividend_cash_reserve_3x mission. */
export function monthlyFixedCostsThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const officeRent = officeRentPerMonthThb(state, co.office.seats);
  const hqSalaries = co.staff.reduce((s, x) => s + hqStaffSalaryThb(x, state.day), 0);
  const warehouseCount = Object.values(logisticsOf(state).regions).filter((r) => r.warehouse != null).length;
  const warehouseRent = warehouseCount * warehouseRentPerMonthThb(state);
  const branchRent = allBranches(state).reduce((s, b) => s + (b.marketArea?.rentPerDay ?? 0) * 30, 0);
  return Math.max(100_000, officeRent + hqSalaries + warehouseRent + branchRent);
}

function distinctBranchRegions(state: GameState): string[] {
  return [...new Set(allBranches(state).map((b) => logisticsRegionOf(b.provinceId)))];
}

function distinctBusinessTypes(state: GameState): string[] {
  return [...new Set(allBranches(state).map((b) => b.businessTypeId))];
}

function totalUnlockedMenuCount(state: GameState): number {
  const coCount = state.company?.unlockedMenus?.length ?? 0;
  const branchCountUnlocked = allBranches(state).reduce((s, b) => s + (b.unlockedMenus?.length ?? 0), 0);
  return coCount + branchCountUnlocked;
}

function supplyStaffLevelSum(state: GameState): number {
  return hqStaffOf(state)
    .filter((s) => s.department === 'purchasing' || s.department === 'logistics')
    .reduce((sum, s) => sum + s.level, 0);
}

function totalCompanyBankDebt(state: GameState): number {
  return bankBalanceThb(state, 'credit') + bankBalanceThb(state, 'emergency') + bankBalanceThb(state, 'restructure');
}

function marketingCoverageRatio(state: GameState): number {
  const branches = allBranches(state);
  if (branches.length === 0) return 0;
  let active = 0;
  for (const b of branches) {
    const m = marketingOf(branchView(state, b.branchId));
    if (
      m.flyer ||
      m.socialAds ||
      m.menuPromotion != null ||
      m.storeDiscountPct != null ||
      m.membership ||
      m.influencerDaysLeft > 0
    ) {
      active += 1;
    }
  }
  return active / branches.length;
}

function allBranchRegionsHaveLogistics(state: GameState): boolean {
  const regions = distinctBranchRegions(state);
  if (regions.length === 0) return false;
  const log = logisticsOf(state);
  return regions.every((rid) => {
    const r = log.regions[rid];
    return r != null && r.warehouse != null && r.trucks.some(isTruckWorking);
  });
}

/**
 * Record daily company metrics into quarterStats at Daily Closing (called from day.ts).
 * Mutates state.company in place.
 */
function pushQuarterProfit(co: Company, quarterKey: number, profitThb: number): void {
  const list = co.quarterProfits ? [...co.quarterProfits] : [];
  if (list.some((r) => r.quarterKey === quarterKey)) return;
  list.push({ quarterKey, profitThb });
  const keep = MAI_REQUIREMENTS.profitQuarters;
  co.quarterProfits = list.length > keep ? list.slice(list.length - keep) : list;
}

export function recordQuarterDayStats(
  state: GameState,
  input: {
    revenueThb: number;
    companyNetProfitThb: number;
    cogsThb: number;
    wasteThb: number;
    deliveryRevenueThb: number;
    deliveryOrders: number;
    dividendThb: number;
    monthEnd: boolean;
    monthProfitThb: number | null;
    monthRevenueThb: number | null;
    staffTrainedToday: number;
    lowMoraleQuitToday: boolean;
  },
): void {
  const co = state.company;
  if (!co) return;
  const qKey = quarterKeyOf(state.day);
  if (!co.quarterStats || co.quarterStats.quarterKey !== qKey) {
    if (co.quarterStats) {
      co.prevQuarterStats = { ...co.quarterStats };
      pushQuarterProfit(co, co.quarterStats.quarterKey, co.quarterStats.profitThb);
    }
    co.quarterStats = emptyQuarterStats(qKey);
  }
  const q = co.quarterStats;
  q.revenueThb += input.revenueThb;
  q.profitThb += input.companyNetProfitThb;
  q.cogsThb += input.cogsThb;
  q.wasteThb += input.wasteThb;
  q.deliveryRevenueThb += input.deliveryRevenueThb;
  q.deliveryOrders += input.deliveryOrders;
  q.dividendsPaidThb += input.dividendThb;
  q.staffTrainedCount += input.staffTrainedToday;
  if (input.lowMoraleQuitToday) q.hadLowMoraleQuit = true;
  if (co.overdueDays > 0 || co.salaryDueThb > 0) q.hadOverdueOrSalaryDue = true;
  q.moraleSum += avgCompanyMorale(state);
  q.moraleDays += 1;

  // Automatic trust penalty when company overdueDays hits >= 10 (applied once per overdue streak / 10-day interval).
  if (co.overdueDays >= 10 && (co.investors?.length ?? 0) > 0) {
    const last = co.overdue10TrustPenalizedDay ?? 0;
    if (last === 0 || state.day - last >= 10) {
      co.overdue10TrustPenalizedDay = state.day;
      adjustInvestorTrust(co, (inv) =>
        inv.archetype === 'conservative' ? INVESTOR_TRUST_DELTAS.overdue10Conservative : INVESTOR_TRUST_DELTAS.overdue10All,
      );
    }
  } else if (co.overdueDays === 0) {
    delete co.overdue10TrustPenalizedDay;
  }

  if (input.monthEnd) {
    const mp = input.monthProfitThb ?? 0;
    co.lastMonthProfitThb = mp;
    if (input.monthRevenueThb != null) co.lastMonthRevenueThb = input.monthRevenueThb;
    q.totalMonths += 1;
    if (mp > 0) {
      q.profitableMonths += 1;
      co.profitMonthsStreak = (co.profitMonthsStreak ?? 0) + 1;
    } else {
      co.profitMonthsStreak = 0;
    }

    // Monthly dividend trust delta (only if external investors exist).
    if ((co.investors?.length ?? 0) > 0) {
      if (input.dividendThb > 0) {
        adjustInvestorTrust(co, (inv) =>
          inv.archetype === 'dividend' ? INVESTOR_TRUST_DELTAS.dividendPaidDividend : INVESTOR_TRUST_DELTAS.dividendPaidOther,
        );
      } else if (mp > 0 && co.retainedEarningsThb > 0) {
        adjustInvestorTrust(co, (inv) =>
          inv.archetype === 'dividend' ? INVESTOR_TRUST_DELTAS.dividendSkippedWithProfit : 0,
        );
      }
    }
  }
}

/** Evaluate a single active BoardMission against the finished quarter stats and current company state. */
export function evaluateSingleMission(
  state: GameState,
  mission: BoardMission,
  stats: QuarterStats,
  prevStats: QuarterStats | undefined,
): BoardMissionEval {
  const co = state.company!;
  const base = mission.baseline ?? {};
  let passed = false;

  switch (mission.missionType) {
    case 'dividend_payout_pct': {
      const target = roundHalfUp(effectiveValuationThb(co) * 0.05);
      passed = stats.dividendsPaidThb >= target;
      break;
    }
    case 'dividend_profit_3_months':
      passed = stats.profitableMonths >= 3;
      break;
    case 'dividend_cash_reserve_3x':
      passed = state.cashThb >= monthlyFixedCostsThb(state) * 3;
      break;
    case 'growth_open_branches': {
      const need = (base.branchCount ?? 0) + (mission.targetValue ?? 2);
      passed = branchCount(state) >= need;
      break;
    }
    case 'growth_new_region': {
      const oldSet = new Set(base.regions ?? []);
      passed = distinctBranchRegions(state).some((r) => !oldSet.has(r));
      break;
    }
    case 'growth_revenue_20pct':
      passed = prevStats && prevStats.revenueThb > 0
        ? stats.revenueThb >= roundHalfUp(prevStats.revenueThb * 1.2)
        : stats.revenueThb > 0;
      break;
    case 'conservative_zero_overdue':
      passed = !stats.hadOverdueOrSalaryDue && co.overdueDays === 0 && co.salaryDueThb === 0;
      break;
    case 'conservative_net_margin_18':
      passed = stats.revenueThb > 0 && stats.profitThb / stats.revenueThb >= 0.18;
      break;
    case 'conservative_reduce_debt_20': {
      const nowDebt = totalCompanyBankDebt(state);
      const baseDebt = base.debtThb ?? 0;
      passed = nowDebt === 0 || (baseDebt > 0 && nowDebt <= roundHalfUp(baseDebt * 0.8));
      break;
    }
    case 'brand_avg_reputation': {
      const nowRep = avgBranchReputation(state);
      const baseRep = (base.avgReputation ?? 0) >= 100 ? base.avgReputation! : REP_DEFAULT;
      passed = nowRep >= 380 || nowRep >= baseRep + 30;
      break;
    }
    case 'brand_marketing_coverage_60':
      passed = marketingCoverageRatio(state) >= 0.6;
      break;
    case 'brand_unlock_menus_3':
      passed = totalUnlockedMenuCount(state) >= (base.unlockedMenuCount ?? 0) + 3;
      break;
    case 'supply_waste_under_3pct':
      passed = stats.cogsThb > 0 ? stats.wasteThb / stats.cogsThb < 0.03 : stats.wasteThb === 0;
      break;
    case 'supply_logistics_all_regions':
      passed = allBranchRegionsHaveLogistics(state);
      break;
    case 'supply_upgrade_staff':
      passed = supplyStaffLevelSum(state) >= (base.supplyStaffLevelSum ?? 0) + 1;
      break;
    case 'digital_delivery_share_25':
      passed = stats.revenueThb > 0 && stats.deliveryRevenueThb / stats.revenueThb >= 0.25;
      break;
    case 'digital_delivery_orders_25pct':
      passed = prevStats && prevStats.deliveryOrders > 0
        ? stats.deliveryOrders >= roundHalfUp(prevStats.deliveryOrders * 1.25)
        : stats.deliveryOrders > 0;
      break;
    case 'digital_marketing_100pct':
      passed = accountingCapacity(state, 'marketing') >= branchCount(state);
      break;
    case 'vc_valuation_30pct':
      passed = co.valuation.valueThb >= roundHalfUp((base.valuationThb ?? 0) * 1.3);
      break;
    case 'vc_new_business_type': {
      const oldSet = new Set(base.businessTypes ?? []);
      passed = distinctBusinessTypes(state).some((bt) => !oldSet.has(bt));
      break;
    }
    case 'vc_monthly_sales_35pct': {
      const baseRev = base.monthRevenueThb ?? 0;
      const nowRev = co.lastMonthRevenueThb ?? 0;
      passed = baseRev > 0 ? nowRev >= roundHalfUp(baseRev * 1.35) : nowRev > 0;
      break;
    }
    case 'people_avg_morale_75': {
      const avg = stats.moraleDays > 0 ? stats.moraleSum / stats.moraleDays : avgCompanyMorale(state);
      passed = avg >= 75;
      break;
    }
    case 'people_train_3_staff':
      passed = stats.staffTrainedCount >= 3;
      break;
    case 'people_zero_labor_quit':
      passed = !stats.hadLaborClaim && !stats.hadLowMoraleQuit;
      break;
    default:
      passed = false;
  }

  return {
    missionId: mission.missionId,
    investorId: mission.investorId,
    investorName: mission.investorName,
    archetype: mission.archetype,
    missionType: mission.missionType,
    titleTh: mission.titleTh,
    passed,
  };
}

/** Build 2–3 mission proposals for the new quarter from current Board members (largest shareholders first, distinct archetypes). */
function buildMissionProposals(state: GameState, seed: number): BoardMission[] {
  const co = state.company!;
  // Co-founders have no board missions of their own (AUM2-CHG-227).
  const board = boardMembers(co).filter((m) => m.archetype !== 'cofounder');
  if (board.length === 0) return [];
  const rng = createRng(mixSeed(seed, 0x1111));
  const want = board.length >= 3 ? 3 : 2;
  const dueDay = nextBoardMeetingDay(state.day);
  const forced = ownerShare(co) < 0.5;

  const chosen: Investor[] = [];
  const seenArchetypes = new Set<InvestorArchetypeId>();
  for (const m of board) {
    if (chosen.length >= want) break;
    if (seenArchetypes.has(m.archetype)) continue;
    seenArchetypes.add(m.archetype);
    chosen.push(m);
  }
  // If 1–2 board members share archetypes or only 1 board member exists, allow a second mission from the top member.
  let extraIdx = 0;
  while (chosen.length < want && extraIdx < board.length) {
    chosen.push(board[extraIdx]);
    extraIdx += 1;
  }

  const usedTypes = new Set<string>();
  const curBranches = branchCount(state);
  const growthTarget = curBranches < 5 ? 2 : curBranches < 15 ? 3 : 4;
  const baseline = {
    valuationThb: effectiveValuationThb(co),
    branchCount: curBranches,
    regions: distinctBranchRegions(state),
    businessTypes: distinctBusinessTypes(state),
    debtThb: totalCompanyBankDebt(state),
    avgReputation: avgBranchReputation(state),
    unlockedMenuCount: totalUnlockedMenuCount(state),
    supplyStaffLevelSum: supplyStaffLevelSum(state),
    monthRevenueThb: co.lastMonthRevenueThb ?? 0,
  };

  const out: BoardMission[] = [];
  chosen.forEach((member, idx) => {
    const def = investorArchetypeOf(member.archetype);
    const candidates = def.missions.filter((m) => !usedTypes.has(m.type));
    const pick = candidates.length > 0 ? candidates[rng.int(0, candidates.length - 1)] : def.missions[0];
    usedTypes.add(pick.type);
    const titleTh =
      pick.type === 'growth_open_branches'
        ? `เปิดสาขาใหม่เพิ่มในไตรมาสอย่างน้อย ${growthTarget} สาขา`
        : (boardMissionDefOf(pick.type)?.titleTh ?? pick.titleTh);
    out.push({
      missionId: `mission_${state.day}_${idx + 1}`,
      investorId: member.investorId,
      investorName: member.name,
      archetype: member.archetype,
      missionType: pick.type,
      titleTh,
      issuedDay: state.day,
      dueDay,
      ...(forced && idx === 0 ? { forcedByBoard: true } : {}),
      ...(pick.type === 'growth_open_branches' ? { targetValue: growthTarget } : {}),
      baseline,
    });
  });

  return out;
}

function canProposeIpoVote(state: GameState): boolean {
  const co = state.company;
  if (!co) return false;
  if (co.stockMarket?.boardApproved) return false;
  if (co.stockMarket?.status === 'roadshow' || co.stockMarket?.status === 'listed') return false;
  const branches = allBranches(state);
  const regions = new Set(branches.map((b) => logisticsRegionOf(b.provinceId))).size;
  const quarters = co.quarterProfits ?? [];
  const annualProfit = quarters.reduce((s, q) => s + q.profitThb, 0);
  const hasLoss = quarters.some((q) => q.profitThb <= 0);
  const laborClean = co.lastLaborClaimDay == null || state.day - co.lastLaborClaimDay >= MAI_REQUIREMENTS.laborCleanDays;
  const checks = [
    state.day - co.foundedDay >= MAI_REQUIREMENTS.minCompanyDays,
    branches.length >= MAI_REQUIREMENTS.minBranches && regions >= MAI_REQUIREMENTS.minRegions,
    co.capitalThb >= MAI_REQUIREMENTS.minCapitalThb,
    companyNetAssetsThb(state) >= MAI_REQUIREMENTS.minNetAssetsThb,
    quarters.length >= MAI_REQUIREMENTS.profitQuarters && !hasLoss && annualProfit >= MAI_REQUIREMENTS.minAnnualProfitThb,
    accountingCapacity(state, 'accounting') >= branches.length && co.overdueDays === 0 && co.salaryDueThb === 0 && laborClean,
  ];
  return checks.filter(Boolean).length >= 5;
}

/** Roll 0–1 special board event for this quarterly meeting (Stage 3A unlocks ipo_vote). */
function rollBoardEvent(state: GameState, quarterProfitThb: number, avgTrust: number, seed: number): BoardMeetingEvent | null {
  const co = state.company!;
  const board = boardMembers(co);
  if (board.length === 0) return null;
  const rng = createRng(mixSeed(seed, 0x2222));

  // 1. Salary objection when quarter had a loss or avgTrust < 50 (and CEO takes a salary).
  if ((quarterProfitThb < 0 || avgTrust < 50) && co.ceoSalaryThb > 0) {
    const speaker = board[0];
    return {
      type: 'salary_objection',
      investorId: speaker.investorId,
      investorName: speaker.name,
      archetype: speaker.archetype,
      forced: ownerShare(co) < 0.5,
    };
  }

  // 1b. Stage 3A (AUM2-CHG-191): propose mai IPO board approval vote once company meets >= 5 of 6 operational criteria.
  if (avgTrust >= 50 && canProposeIpoVote(state)) {
    const speaker = board.find((m) => m.archetype === 'vc' || m.archetype === 'growth') ?? board[0];
    return {
      type: 'ipo_vote',
      investorId: speaker.investorId,
      investorName: speaker.name,
      archetype: speaker.archetype,
    };
  }

  // 2. Follow-on offer when avgTrust >= 75 and company has profitable streak.
  if (avgTrust >= 75 && quarterProfitThb > 0 && (co.profitMonthsStreak ?? 0) >= 2 && rng.int(1, 100) <= 60) {
    const speaker = board[rng.int(0, board.length - 1)];
    const sharePct = rng.int(5, 10);
    const shares = newSharesForPct(totalSharesOf(co), sharePct);
    const offerPriceThb = roundHalfUp(((effectiveValuationThb(co) * sharePct) / 100) * INVESTOR_RULES.followOnMultiplier);
    return {
      type: 'follow_on_offer',
      investorId: speaker.investorId,
      investorName: speaker.name,
      archetype: speaker.archetype,
      sharePct,
      shares,
      offerPriceThb,
    };
  }

  // 3. Policy push from a board member whose preferred policy isn't active yet.
  const policies = deptPoliciesOf(state);
  const pushes: BoardMeetingEvent[] = [];
  for (const m of board) {
    if (m.archetype === 'conservative' && policies.cashReserveThb < 300_000) {
      pushes.push({
        type: 'policy_push',
        investorId: m.investorId,
        investorName: m.name,
        archetype: m.archetype,
        policyKey: 'cashReserveThb',
        policyValue: 300_000,
        policyLabelTh: 'ตั้งเงินสดสำรองขั้นต่ำของบริษัทเป็น 300,000 บาท',
      });
    } else if (m.archetype === 'people' && !policies.hrAutoTrainStaff) {
      pushes.push({
        type: 'policy_push',
        investorId: m.investorId,
        investorName: m.name,
        archetype: m.archetype,
        policyKey: 'hrAutoTrainStaff',
        policyValue: true,
        policyLabelTh: 'เปิดระบบส่งพนักงานหน้าร้านอบรมอัตโนมัติ (ฝ่ายบุคคล)',
      });
    } else if (m.archetype === 'supply_chain' && policies.purchasingStockMode === 'manual') {
      pushes.push({
        type: 'policy_push',
        investorId: m.investorId,
        investorName: m.name,
        archetype: m.archetype,
        policyKey: 'purchasingStockMode',
        policyValue: 'auto_20',
        policyLabelTh: 'ปรับโหมดจัดซื้ออัตโนมัติเป็น ยอดขายเฉลี่ย +20%',
      });
    } else if ((m.archetype === 'dividend' || m.archetype === 'conservative') && !policies.marketingInfluencerOnlyProfitable) {
      pushes.push({
        type: 'policy_push',
        investorId: m.investorId,
        investorName: m.name,
        archetype: m.archetype,
        policyKey: 'marketingInfluencerOnlyProfitable',
        policyValue: true,
        policyLabelTh: 'ต่ออายุอินฟลูเอนเซอร์เฉพาะสาขาที่ทำกำไร',
      });
    }
  }
  if (pushes.length > 0 && rng.int(1, 100) <= 75) {
    return pushes[rng.int(0, pushes.length - 1)];
  }
  return null;
}

/**
 * Open the quarterly board meeting on the 1st of Jan / Apr / Jul / Oct when external shareholders exist (ownerShare < 1).
 * Evaluates prior quarter profit & active missions, applies automatic trust changes, archives quarterStats, and populates
 * `company.pendingBoardMeeting`. Mutates state in place.
 */
export function openBoardMeetingIfDue(state: GameState): BoardMeetingState | null {
  const co = state.company;
  if (!co || ownerShare(co) >= 1 || (co.investors?.length ?? 0) === 0) return null;
  if (co.pendingBoardMeeting) return co.pendingBoardMeeting;
  if (!isBoardMeetingDay(state.day)) return null;
  if (co.nextBoardDay && state.day < co.nextBoardDay) return null;

  const finishedStats = co.quarterStats ?? emptyQuarterStats(quarterKeyOf(state.day - 1));
  const prevStats = co.prevQuarterStats;
  const boardIds = new Set(boardMembers(co).map((b) => b.investorId));

  // 1. Evaluate previous quarter's active missions & apply trust deltas.
  const evaluatedMissions: BoardMissionEval[] = (co.activeMissions ?? []).map((m) =>
    evaluateSingleMission(state, m, finishedStats, prevStats),
  );
  for (const ev of evaluatedMissions) {
    if (ev.passed) {
      adjustInvestorTrust(co, (inv) => {
        if (inv.investorId === ev.investorId) return INVESTOR_TRUST_DELTAS.missionSuccessOwner;
        if (boardIds.has(inv.investorId)) return INVESTOR_TRUST_DELTAS.missionSuccessBoard;
        return INVESTOR_TRUST_DELTAS.missionSuccessMinority;
      });
    } else {
      adjustInvestorTrust(co, (inv) => {
        if (inv.investorId === ev.investorId) return INVESTOR_TRUST_DELTAS.missionFailOwner;
        if (boardIds.has(inv.investorId)) return INVESTOR_TRUST_DELTAS.missionFailBoard;
        return INVESTOR_TRUST_DELTAS.missionFailMinority;
      });
    }
  }

  // 2. Apply quarter profit/loss trust deltas & update lossQuartersStreak.
  if (finishedStats.revenueThb > 0 || finishedStats.profitThb !== 0) {
    if (finishedStats.profitThb > 0) {
      co.lossQuartersStreak = 0;
      adjustInvestorTrust(co, () => INVESTOR_TRUST_DELTAS.quarterProfit);
    } else if (finishedStats.profitThb < 0) {
      co.lossQuartersStreak = (co.lossQuartersStreak ?? 0) + 1;
      adjustInvestorTrust(co, (inv) =>
        inv.archetype === 'conservative' || inv.archetype === 'dividend'
          ? INVESTOR_TRUST_DELTAS.quarterLossStrict
          : INVESTOR_TRUST_DELTAS.quarterLossAll,
      );
    }
  }

  // Record finished quarter into the 4-quarter profit history before rolling ipo_vote eligibility.
  pushQuarterProfit(co, finishedStats.quarterKey, finishedStats.profitThb);

  const avgTrustBefore = shareWeightedAvgTrust(co);
  const seed = mixSeed(state.gameSeed, state.day, BOARD_MEETING_SEED);
  const proposedMissions = buildMissionProposals(state, seed);
  const event = rollBoardEvent(state, finishedStats.profitThb, avgTrustBefore, seed);

  // Archive finished quarter and reset for the new quarter.
  co.prevQuarterStats = { ...finishedStats };
  co.quarterStats = emptyQuarterStats(quarterKeyOf(state.day));
  co.activeMissions = [];

  const meeting: BoardMeetingState = {
    day: state.day,
    quarterKey: quarterKeyOf(state.day),
    avgTrustBefore,
    quarterRevenueThb: finishedStats.revenueThb,
    quarterProfitThb: finishedStats.profitThb,
    quarterDividendsThb: finishedStats.dividendsPaidThb,
    evaluatedMissions,
    proposedMissions,
    event,
  };
  co.pendingBoardMeeting = meeting;
  co.nextBoardDay = nextBoardMeetingDay(state.day);
  return meeting;
}

export interface BoardMeetingDecision {
  acceptedMissionIds: string[];
  acceptEvent?: boolean;
}

export interface BoardMeetingOutcome {
  acceptedMissions: BoardMission[];
  declinedMissionCount: number;
  takeoverIssued: TakeoverNotice | null;
  followOnCashThb: number;
}

/**
 * Resolve the open quarterly board meeting: locks accepted missions, applies decline penalties (-5 to declined owners),
 * executes the optional board event, checks takeover conditions (ownerShare < 0.5 && (avgTrust < 30 || overdueDays >= 20
 * || lossQuartersStreak >= 2)), and closes the meeting.
 */
export function resolveBoardMeeting(input: GameState, decision: BoardMeetingDecision): Step<BoardMeetingOutcome> {
  const coIn = input.company;
  if (!coIn) throw new InvestorError('no_company');
  const meetingIn = coIn.pendingBoardMeeting;
  if (!meetingIn) throw new InvestorError('no_board_meeting');

  // Verify forced mission is accepted when ownerShare < 0.5.
  const acceptedSet = new Set(decision.acceptedMissionIds);
  for (const m of meetingIn.proposedMissions) {
    if (m.forcedByBoard && !acceptedSet.has(m.missionId)) {
      throw new InvestorError('forced_mission_required');
    }
  }

  const state = cloneState(input);
  const co = state.company!;
  const meeting = co.pendingBoardMeeting!;

  // 1. Missions accepted vs declined.
  const acceptedMissions: BoardMission[] = [];
  let declinedMissionCount = 0;
  for (const m of meeting.proposedMissions) {
    if (acceptedSet.has(m.missionId)) {
      acceptedMissions.push(m);
    } else {
      declinedMissionCount += 1;
      adjustInvestorTrust(co, (inv) => (inv.investorId === m.investorId ? INVESTOR_TRUST_DELTAS.missionDeclineOwner : 0));
    }
  }
  co.activeMissions = acceptedMissions;

  // 2. Special board event resolution.
  let followOnCashThb = 0;
  if (meeting.event) {
    const ev = meeting.event;
    const accepted = ev.forced ? true : Boolean(decision.acceptEvent);
    if (ev.type === 'salary_objection') {
      if (accepted) {
        co.ceoSalaryCutUntilDay = state.day + INVESTOR_RULES.salaryCutDays;
      } else {
        adjustInvestorTrust(co, () => INVESTOR_TRUST_DELTAS.salaryObjectionRefused);
      }
    } else if (ev.type === 'policy_push' && ev.policyKey) {
      if (accepted) {
        co.deptPolicies = { ...deptPoliciesOf(state), [ev.policyKey]: ev.policyValue };
        adjustInvestorTrust(co, (inv) => (inv.investorId === ev.investorId ? INVESTOR_TRUST_DELTAS.policyPushAccepted : 0));
      } else {
        adjustInvestorTrust(co, (inv) => (inv.investorId === ev.investorId ? INVESTOR_TRUST_DELTAS.policyPushRefused : 0));
      }
    } else if (ev.type === 'follow_on_offer' && accepted && ev.sharePct && ev.offerPriceThb) {
      const addShares = newSharesForPct(totalSharesOf(co), ev.sharePct);
      state.cashThb += ev.offerPriceThb;
      followOnCashThb = ev.offerPriceThb;
      co.shareholders = co.shareholders.map((h) => (h.holderId === ev.investorId ? { ...h, shares: h.shares + addShares } : h));
      co.investors = (co.investors ?? []).map((inv) =>
        inv.investorId === ev.investorId
          ? { ...inv, shares: inv.shares + addShares, investedThb: inv.investedThb + ev.offerPriceThb! }
          : inv,
      );
      postLedger(state, {
        type: 'investor_follow_on',
        investorId: ev.investorId,
        sharePct: ev.sharePct,
        shares: addShares,
        amountThb: ev.offerPriceThb,
      });
    } else if (ev.type === 'ipo_vote') {
      if (accepted) {
        co.stockMarket = { ...(co.stockMarket ?? { status: 'pre_ipo' }), status: 'pre_ipo', boardApproved: true };
        const boardIds = new Set(boardMembers(co).map((b) => b.investorId));
        adjustInvestorTrust(co, (inv) => (boardIds.has(inv.investorId) ? MAI_BOARD_VOTE_RULES.acceptTrustDelta : 2));
        postLedger(state, { type: 'mai_board_approved', investorId: ev.investorId, via: 'board_meeting' });
      } else {
        adjustInvestorTrust(co, (inv) => (inv.investorId === ev.investorId ? MAI_BOARD_VOTE_RULES.declineTrustDelta : 0));
      }
    }
  }

  // 3. Takeover notice check (only if not already active).
  let takeoverIssued: TakeoverNotice | null = null;
  if (!co.takeoverNotice && ownerShare(co) < 0.5) {
    const reasons: TakeoverNotice['reasons'] = [];
    if (shareWeightedAvgTrust(co) < INVESTOR_RULES.takeoverTrustThreshold) reasons.push('low_trust');
    if (co.overdueDays >= INVESTOR_RULES.takeoverOverdueDaysThreshold) reasons.push('overdue');
    if ((co.lossQuartersStreak ?? 0) >= INVESTOR_RULES.takeoverLossQuartersThreshold) reasons.push('loss_streak');
    if ((co.stockMarket?.cautionReasons?.length ?? 0) > 0) reasons.push('c_warning');
    if (reasons.length > 0) {
      takeoverIssued = {
        issuedDay: state.day,
        deadlineDay: state.day + INVESTOR_RULES.takeoverDays,
        reasons,
      };
      co.takeoverNotice = takeoverIssued;
      postLedger(state, {
        type: 'takeover_notice',
        issuedDay: takeoverIssued.issuedDay,
        deadlineDay: takeoverIssued.deadlineDay,
        reasons,
      });
    }
  }

  co.pendingBoardMeeting = null;
  postLedger(state, {
    type: 'board_meeting_resolved',
    acceptedMissions: acceptedMissions.map((m) => m.missionType),
    declinedMissionCount,
    eventType: meeting.event?.type ?? null,
    eventAccepted: meeting.event ? (meeting.event.forced ? true : Boolean(decision.acceptEvent)) : null,
    takeoverIssued: takeoverIssued != null,
  });
  return { state, result: { acceptedMissions, declinedMissionCount, takeoverIssued, followOnCashThb } };
}

/**
 * Morning check for an expired 15-day takeover notice: if deadline reached and CEO still holds < 50%, triggers Game Over
 * with reason 'takeover'. If CEO already holds >= 50%, clears the notice. Mutates state in place.
 */
export function checkTakeoverDeadline(state: GameState): boolean {
  const co = state.company;
  const notice = co?.takeoverNotice;
  if (!co || !notice) return false;
  if (ownerShare(co) >= 0.5) {
    co.takeoverNotice = null;
    return false;
  }
  if (state.day >= notice.deadlineDay) {
    state.gameOver = { day: state.day, overdueDays: 0, reason: 'takeover' };
    postLedger(state, {
      type: 'game_over',
      day: state.day,
      overdueDays: 0,
      reason: 'takeover',
      companyName: co.name,
    });
    return true;
  }
  return false;
}

/** Days remaining in the active takeover countdown (0 when none or expired). */
export function takeoverDaysLeft(state: GameState): number {
  const notice = state.company?.takeoverNotice;
  if (!notice) return 0;
  return Math.max(0, notice.deadlineDay - state.day);
}

/** Utility re-export of calendar month helper for tests/UI. */
export { monthOf };
