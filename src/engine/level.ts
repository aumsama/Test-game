// Character level (AUM2-CHG-142, Aum 2026-12-03; design company-phase-design-v4 part 1): EXP from real selling days,
// one skill point per level, skill levels 7–10 wait for character levels.
import {
  COMPANY_EXP_OPERATING,
  COMPANY_EXP_PROFIT_FACTOR,
  COMPANY_EXP_PROFIT_ROOT,
  COMPANY_GOALS,
  EXP_MILESTONES,
  EXP_NEW_BRANCH,
  EXP_PER_LEVEL_BASE,
  EXP_PER_LEVEL_BASE_FROM_LEVEL,
  EXP_PER_LEVEL_FROM_LEVEL,
  EXP_PLAYER_BRANCH_OPEN,
  EXP_SALES_FACTOR,
  HQ_HIRING_DEPARTMENTS,
  shopPointsOf,
  SKILL_LEVEL_GATES,
  START_LEVEL,
  TRAIT_CAP,
} from '../config';
import type { Branch, CareerProgress, DayExp, GameState, Traits } from '../state';
import { allBranches, branchCount, dayStarted } from './branches';
import { branchDepositThb } from './branchMove';
import { bagEquipmentBookValueThb, equipmentBookValueThb, inventoryBookValueThb } from './assets';
import { totalDebtThb } from './day';
import { companyNetAssetsThb, ownerShare } from './company';
import { ownerTaxOwedThb } from './tax';
import { cloneState, postLedger, type Step } from './step';
import { employeeSlotsOfBranch } from './staff';

export type TraitId = keyof Traits;

/** The nine skills in the order the character screen shows them (file 01 Trait Set). */
export const SKILL_ORDER: readonly TraitId[] = ['FOOD', 'SER', 'OPS', 'END', 'PROC', 'NEG', 'MKT', 'ADM', 'LEAD'];

/** The character's progress; a save without one starts at Lv. 1 with 0 EXP. */
export function progressOf(state: GameState): CareerProgress {
  return state.progress ?? { level: START_LEVEL, exp: 0, points: 0, milestones: [], branchesRewarded: 0 };
}

/** EXP needed to go from `level` to the next one: 100 × level, and 200 × level from Lv. 20 (Aum). */
export function expToNextLevel(level: number): number {
  return (level >= EXP_PER_LEVEL_FROM_LEVEL ? EXP_PER_LEVEL_BASE_FROM_LEVEL : EXP_PER_LEVEL_BASE) * level;
}

/** EXP for the units all branches sold in a day: 2 × √units, rounded (4× the sales, 2× the EXP; no ceiling). */
export function salesExp(units: number): number {
  return units > 0 ? Math.round(EXP_SALES_FACTOR * Math.sqrt(units)) : 0;
}

/** EXP for the company's profit of a day after registration: 5 × the 4th root, rounded; nothing on a loss (design 7.2). */
export function companyProfitExp(profitThb: number): number {
  return profitThb > 0 ? Math.round(COMPANY_EXP_PROFIT_FACTOR * Math.pow(profitThb, 1 / COMPANY_EXP_PROFIT_ROOT)) : 0;
}

/** A company goal reached at this closing (design 7.3). `monthProfitThb` is given only at a month's last closing. */
function companyGoalReached(state: GameState, goal: (typeof COMPANY_GOALS)[number], monthProfitThb: number | null): boolean {
  if (!state.company) return false;
  if (goal.id === 'company_registered') return true;
  if (goal.id === 'all_departments') return HQ_HIRING_DEPARTMENTS.every((d) => state.company!.staff.some((s) => s.department === d));
  if (goal.branches != null) return branchCount(state) >= goal.branches;
  if (goal.monthProfitThb != null) return monthProfitThb != null && monthProfitThb >= goal.monthProfitThb;
  return false;
}

/** Every installation point of the branch holds installed equipment (AUM2-CHG-155). */
function allPointsFilled(branch: Branch): boolean {
  const used = new Set(branch.installedEquipment.filter((e) => e.installed && e.pointId).map((e) => e.pointId));
  return shopPointsOf(branch.businessTypeId, branch.marketArea?.shopSizeSqm).every((p) => used.has(p.pointId));
}

/** Every employee slot of the branch is taken; the manager has a post of their own and does not count (AUM2-CHG-155). */
function allStaffSlotsFilled(branch: Branch): boolean {
  const staff = (branch.employees ?? []).filter((e) => e.employeeId !== branch.manager).length;
  return staff >= employeeSlotsOfBranch(branch);
}

function goalReached(state: GameState, id: string, operatingProfitThb: number): boolean {
  switch (id) {
    case 'first_profit':
      return operatingProfitThb > 0;
    case 'first_employee':
      return allBranches(state).some((b) => (b.employees?.length ?? 0) > 0) || (state.waitingStaff?.length ?? 0) > 0;
    case 'all_points_filled':
      return allBranches(state).some(allPointsFilled);
    case 'all_staff_slots_filled':
      return allBranches(state).some(allStaffSlotsFilled);
    default:
      return false;
  }
}

/**
 * EXP of a Daily Closing (called by finishDay on its own copy): 10 when the player's branch sold today, 2 × √(units
 * sold by every branch), first-time goals and at most one new branch. After registration (AUM2-CHG-150): 10 when any
 * branch sold, 5 × ⁴√(the company's profit) instead of the sales EXP, the company goals, and no EXP for new branches.
 * Levels rise while the EXP covers the next one, each giving one skill point.
 */
export function addDayExp(
  state: GameState,
  day: {
    playerBranchOpened: boolean;
    units: number;
    operatingProfitThb: number;
    /** After registration: whether any branch sold, the company's net profit, and the month's profit at its last closing. */
    company?: { anyBranchOpened: boolean; netProfitThb: number; monthProfitThb: number | null };
  },
): DayExp {
  const p = { ...progressOf(state), milestones: [...progressOf(state).milestones] };
  const co = state.company ? day.company : undefined;
  const openExp = co ? (co.anyBranchOpened ? COMPANY_EXP_OPERATING : 0) : day.playerBranchOpened ? EXP_PLAYER_BRANCH_OPEN : 0;
  const sales = co ? 0 : salesExp(day.units);
  const profitExp = co ? companyProfitExp(co.netProfitThb) : 0;
  const goals: { id: string; exp: number }[] = [];
  for (const m of EXP_MILESTONES) {
    if (p.milestones.includes(m.id) || !goalReached(state, m.id, day.operatingProfitThb)) continue;
    p.milestones.push(m.id);
    goals.push({ id: m.id, exp: m.exp });
  }
  if (co) {
    for (const g of COMPANY_GOALS) {
      if (p.milestones.includes(g.id) || !companyGoalReached(state, g, co.monthProfitThb)) continue;
      p.milestones.push(g.id);
      goals.push({ id: g.id, exp: g.exp });
    }
  } else if (branchCount(state) - 1 > p.branchesRewarded) {
    p.branchesRewarded += 1;
    goals.push({ id: 'new_branch', exp: EXP_NEW_BRANCH });
  }
  const total = openExp + sales + profitExp + goals.reduce((s, g) => s + g.exp, 0);
  const levelBefore = p.level;
  p.exp += total;
  let pointsGained = 0;
  while (p.exp >= expToNextLevel(p.level)) {
    p.exp -= expToNextLevel(p.level);
    p.level += 1;
    pointsGained += 1;
  }
  p.points += pointsGained;
  state.progress = p;
  return {
    openExp,
    units: day.units,
    salesExp: sales,
    ...(co ? { companyProfitThb: co.netProfitThb, profitExp } : {}),
    goals,
    total,
    levelBefore,
    levelAfter: p.level,
    pointsGained,
  };
}

/** Character level a skill level needs first (Lv. 10 for 7, then +5 per step); 0 when there is no condition. */
export function levelNeededFor(traitLevel: number): number {
  return SKILL_LEVEL_GATES.find((g) => g.traitLevel === traitLevel)?.minLevel ?? 0;
}

export type SkillPointRefusal = 'selling' | 'no_points' | 'max' | 'needs_level';

export function checkAddSkillPoint(state: GameState, trait: TraitId): SkillPointRefusal | null {
  if (dayStarted(state)) return 'selling';
  const p = progressOf(state);
  if (p.points <= 0) return 'no_points';
  const next = (state.traits[trait] ?? 0) + 1;
  if (next > TRAIT_CAP) return 'max';
  if (p.level < levelNeededFor(next)) return 'needs_level';
  return null;
}

/** Puts one skill point into a skill (not during the selling day; it counts from the next selling day). */
export function addSkillPoint(input: GameState, trait: TraitId): Step<null> {
  const refusal = checkAddSkillPoint(input, trait);
  if (refusal) throw new Error(`Cannot add a point to ${trait}: ${refusal}`);
  const state = cloneState(input);
  const p = progressOf(state);
  state.progress = { ...p, milestones: [...p.milestones], points: p.points - 1 };
  state.traits = { ...state.traits, [trait]: (state.traits[trait] ?? 0) + 1 };
  postLedger(state, { type: 'skill_point', trait, level: state.traits[trait] });
  return { state, result: null };
}

/** One line of the net worth card: a kind of asset or debt and its amount (always positive; the kind says which side). */
export interface NetWorthLine {
  key: string;
  amountThb: number;
  /** Set on the company share line: the share of the company the player holds, 0 to 1. */
  share?: number;
}

export interface NetWorthBreakdown {
  assets: NetWorthLine[];
  debts: NetWorthLine[];
  totalThb: number;
}

/**
 * The character's net worth today (AUM2-CHG-218; shown on the status row and the character screen).
 * Before a company exists: cash, stock and equipment at book value and Area deposits, minus everything owed.
 * After registration: the owner's cash, plus the player's share of the company's net assets today, minus what the
 * owner owes (the guarantee debt and money borrowed from the company).
 */
export function netWorthBreakdown(state: GameState): NetWorthBreakdown {
  const assets: NetWorthLine[] = [];
  const debts: NetWorthLine[] = [];
  if (state.company) {
    const co = state.company;
    const share = ownerShare(co);
    assets.push({ key: 'ownerCash', amountThb: co.ownerCashThb });
    assets.push({ key: 'companyShare', amountThb: Math.round(companyNetAssetsThb(state) * share), share });
    debts.push({ key: 'guarantee', amountThb: state.loanPrincipalThb + (state.loan?.pastDueInterestThb ?? 0) + (state.loan?.lateFeeDueThb ?? 0) });
    debts.push({ key: 'ownerLoan', amountThb: co.ownerLoanThb });
    if (ownerTaxOwedThb(state) > 0) debts.push({ key: 'tax', amountThb: ownerTaxOwedThb(state) });
  } else {
    const branches = allBranches(state);
    assets.push({ key: 'cash', amountThb: state.cashThb });
    assets.push({ key: 'stock', amountThb: branches.reduce((s, b) => s + inventoryBookValueThb(b), 0) });
    assets.push({
      key: 'equipment',
      amountThb: branches.reduce((s, b) => s + equipmentBookValueThb(b), 0) + bagEquipmentBookValueThb(state),
    });
    assets.push({ key: 'deposits', amountThb: branches.reduce((s, b) => s + branchDepositThb(state, b.branchId), 0) });
    debts.push({ key: 'debts', amountThb: totalDebtThb(state) });
    debts.push({ key: 'unpaid', amountThb: state.unpaidExpensesThb ?? 0 });
    if (ownerTaxOwedThb(state) > 0) debts.push({ key: 'tax', amountThb: ownerTaxOwedThb(state) });
  }
  const total = assets.reduce((s, l) => s + l.amountThb, 0) - debts.reduce((s, l) => s + l.amountThb, 0);
  return { assets, debts, totalThb: Math.round(total) };
}

export function netWorthThb(state: GameState): number {
  return netWorthBreakdown(state).totalThb;
}
