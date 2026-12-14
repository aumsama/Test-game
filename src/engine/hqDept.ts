// Pure read-only head office department capacity, onboarding and level-based quality helpers (AUM2-CHG-181).
// Kept separate from headOffice.ts / branchPolicy.ts so bank, marketing, staff, storage, day, pricing and logistics
// can read department effects without circular imports.
import {
  ACCOUNTING_BRANCHES_AT_LEVEL_1,
  ACCOUNTING_BRANCHES_PER_LEVEL,
  ACCOUNTING_LOAN_RATE_DISCOUNT_PCT_BY_LEVEL,
  HQ_MAX_LEVEL,
  HQ_MORALE,
  HQ_ONBOARDING_DAYS,
  HR_HIRE_START_MORALE_BY_LEVEL,
  MARKETING_BOOST_PCT_BY_LEVEL,
  MORALE,
  OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL,
  OPERATIONS_PREP_WASTE_REDUCTION_PCT_BY_LEVEL,
  PURCHASING_BULK_DISCOUNT_PCT,
  PURCHASING_BULK_DISCOUNT_PCT_BY_LEVEL,
  RESEARCH_BRANCHES_BY_LEVEL,
  RESEARCH_SOP_FOOD_BONUS_BY_LEVEL,
  RESEARCH_UNLOCK_DISCOUNT_PCT_BY_LEVEL,
  type HqDepartmentId,
  type InvestorArchetypeId,
  BALANCE_CAPS,
} from '../config';
import type { DepartmentPolicies, GameState, HqStaff } from '../state';
import { branchCount, branchIdsInOrder } from './branches';

/** Default company-wide department policies (AUM2-CHG-183). */
export const DEFAULT_DEPT_POLICIES: DepartmentPolicies = {
  cashReserveThb: 0,
  hrMinSkillPoints: 0,
  hrAutoTrainStaff: false,
  purchasingStockMode: 'manual',
  marketingInfluencerOnlyProfitable: false,
};

/** Active company-wide department policies, falling back to defaults for older saves (AUM2-CHG-183). */
export function deptPoliciesOf(state: GameState): DepartmentPolicies {
  return { ...DEFAULT_DEPT_POLICIES, ...(state.company?.deptPolicies ?? {}) };
}

function byLevel(table: readonly number[], level: number, fallback = 0): number {
  if (level <= 0) return fallback;
  const idx = Math.max(0, Math.min(table.length - 1, level - 1));
  return table[idx] ?? fallback;
}

export function hqStaffOf(state: GameState): readonly HqStaff[] {
  return state.company?.staff ?? [];
}

export function isHqTraining(s: HqStaff): boolean {
  return (s.trainingDaysLeft ?? 0) > 0;
}

/** Organizational perks require 7 days of onboarding after hire; daily capacity works from day 1 (AUM2-CHG-181). */
export function isHqOnboarded(s: HqStaff, day: number): boolean {
  return day - s.hiredDay >= HQ_ONBOARDING_DAYS;
}

/** Work share at this morale: full from 50, less below in proportion (like the shops' staff). */
export function hqMoraleFactor(morale: number): number {
  return Math.max(0, Math.min(1, morale / HQ_MORALE.fullAt));
}

/** Branches one person of a branch-covering department looks after at full morale: 10 at level 1 and 5 more per level. */
export function branchesPerAccountant(level: number): number {
  return ACCOUNTING_BRANCHES_AT_LEVEL_1 + ACCOUNTING_BRANCHES_PER_LEVEL * (level - 1);
}

/**
 * Branches a department (accounting by default) can look after now.
 * Since AUM2-CHG-181 training is on-the-job, so staff in training work at 100%.
 */
export function accountingCapacity(state: GameState, department: HqDepartmentId = 'accounting', requireOnboarded = false): number {
  return hqStaffOf(state)
    .filter((s) => s.department === department && (!requireOnboarded || isHqOnboarded(s, state.day)))
    .reduce((sum, s) => sum + Math.floor(branchesPerAccountant(s.level) * hqMoraleFactor(s.morale)), 0);
}

/**
 * Effective level (1–5) of a head office department, or 0 when no matching staff are present.
 * Morale below 50 scales each person's level down proportionally; on-the-job trainees work at 100%.
 */
export function deptEffectiveLevel(state: GameState, department: HqDepartmentId, requireOnboarded = false): number {
  const staff = hqStaffOf(state).filter((s) => s.department === department && (!requireOnboarded || isHqOnboarded(s, state.day)));
  if (staff.length === 0) return 0;
  const avg = staff.reduce((sum, s) => sum + s.level * hqMoraleFactor(s.morale), 0) / staff.length;
  return Math.max(1, Math.min(HQ_MAX_LEVEL, Math.floor(avg)));
}

/** Branch IDs in the company's priority order (branchOrder first, then remaining open branches in default order; closed branches filtered out). */
export function orderedBranchIdsForCompany(state: GameState): string[] {
  const open = branchIdsInOrder(state);
  const saved = state.company?.branchOrder;
  if (!saved || saved.length === 0) return open;
  const openSet = new Set(open);
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of saved) {
    if (openSet.has(id) && !seen.has(id)) {
      seen.add(id);
      out.push(id);
    }
  }
  for (const id of open) {
    if (!seen.has(id)) out.push(id);
  }
  return out;
}

/** Branches a department looks after now: the first ones in company priority order, as many as its people can. */
export function coveredBranchIds(state: GameState, department: HqDepartmentId): string[] {
  if (!state.company) return [];
  return orderedBranchIdsForCompany(state).slice(0, accountingCapacity(state, department));
}

export function isCovered(state: GameState, department: HqDepartmentId, branchId: string): boolean {
  return coveredBranchIds(state, department).includes(branchId);
}

/** Accounting organizational privilege: onboarded accountants cover every branch. */
export function accountingOnboardedCoversAll(state: GameState): boolean {
  return state.company != null && accountingCapacity(state, 'accounting', true) >= branchCount(state);
}

/** Annual interest discount (%) on new company bank credit from onboarded accounting covering all branches (0–0.8%). */
export function accountingLoanRateDiscountPct(state: GameState): number {
  if (!accountingOnboardedCoversAll(state)) return 0;
  return byLevel(ACCOUNTING_LOAN_RATE_DISCOUNT_PCT_BY_LEVEL, deptEffectiveLevel(state, 'accounting', true), 0);
}

/** Whether at least one active investor of this archetype holds shares (non-stacking perk rule, AUM2-CHG-184). */
export function hasInvestorArchetype(state: GameState, archetype: InvestorArchetypeId): boolean {
  return (state.company?.investors ?? []).some((inv) => inv.archetype === archetype && inv.shares > 0);
}

/** Unique active investor archetypes holding shares, in join order (AUM2-CHG-184). */
export function activeInvestorArchetypes(state: GameState): InvestorArchetypeId[] {
  const seen = new Set<InvestorArchetypeId>();
  const out: InvestorArchetypeId[] = [];
  for (const inv of state.company?.investors ?? []) {
    if (inv.shares > 0 && inv.archetype !== 'cofounder' && !seen.has(inv.archetype)) {
      seen.add(inv.archetype);
      out.push(inv.archetype);
    }
  }
  return out;
}

/** Clamp investor trust to 0–100 (AUM2-CHG-184). */
export function clampInvestorTrust(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

/** Apply a trust delta to every investor in a company in place (AUM2-CHG-184). */
export function adjustInvestorTrust(company: { investors?: import('../state').Investor[] }, deltaFn: (inv: import('../state').Investor) => number): void {
  if (!company.investors || company.investors.length === 0) return;
  company.investors = company.investors.map((inv) => {
    const d = deltaFn(inv);
    return d === 0 ? inv : { ...inv, trust: clampInvestorTrust(inv.trust + d) };
  });
}

/** Wholesale bulk discount (%) from purchasing effective level (5/6/7/8/9%) plus supply_chain investor perk (+2%). */
export function purchasingDiscountPct(state: GameState): number {
  const lv = deptEffectiveLevel(state, 'purchasing');
  const base = byLevel(PURCHASING_BULK_DISCOUNT_PCT_BY_LEVEL, lv, PURCHASING_BULK_DISCOUNT_PCT);
  return Math.min(BALANCE_CAPS.purchasingDiscountMaxPct, base + (hasInvestorArchetype(state, 'supply_chain') ? 2 : 0));
}

/** Starting morale for newly hired shop staff at the current branch (50/54/58/62/66 when HR covers the branch). */
export function hrHireStartMorale(state: GameState): number {
  if (!state.company || !isCovered(state, 'hr', state.branch.branchId)) return MORALE.start;
  return byLevel(HR_HIRE_START_MORALE_BY_LEVEL, deptEffectiveLevel(state, 'hr'), MORALE.start);
}

/** Extra campaign boost percentage points (+0/+3/+6/+9/+12%) added to marketingBoost in branches covered by marketing. */
export function marketingDeptBoostPct(state: GameState): number {
  if (!state.company || !isCovered(state, 'marketing', state.branch.branchId)) return 0;
  return byLevel(MARKETING_BOOST_PCT_BY_LEVEL, deptEffectiveLevel(state, 'marketing'), 0);
}

/** Remaining preparation waste rate reduction (%) in branches covered by operations (5/10/15/20/30%). */
export function operationsPrepWasteReductionPct(state: GameState): number {
  if (!state.company || !isCovered(state, 'operations', state.branch.branchId)) return 0;
  return byLevel(OPERATIONS_PREP_WASTE_REDUCTION_PCT_BY_LEVEL, deptEffectiveLevel(state, 'operations'), 0);
}

/** Daily depreciation reduction (%) for installed equipment & counters in branches covered by operations (5/10/15/20/25%). */
export function operationsDepreciationReductionPct(state: GameState): number {
  if (!state.company || !isCovered(state, 'operations', state.branch.branchId)) return 0;
  return byLevel(OPERATIONS_DEPRECIATION_REDUCTION_PCT_BY_LEVEL, deptEffectiveLevel(state, 'operations'), 0);
}

/** Branches one research person supports at full morale by level (25/40/55/70/85). */
export function researchBranchesAtLevel(level: number): number {
  return byLevel(RESEARCH_BRANCHES_BY_LEVEL, level, RESEARCH_BRANCHES_BY_LEVEL[0]);
}

/** Branches one research person supports now: scaled by morale; on-the-job trainees work at 100%. */
export function researchPersonCapacity(level: number, morale: number): number {
  return Math.floor(researchBranchesAtLevel(level) * hqMoraleFactor(morale));
}

/** Branches the research department supports now (optionally counting only onboarded staff). */
export function researchCapacity(state: GameState, requireOnboarded = false): number {
  return hqStaffOf(state)
    .filter((s) => s.department === 'research' && (!requireOnboarded || isHqOnboarded(s, state.day)))
    .reduce((sum, s) => sum + researchPersonCapacity(s.level, s.morale), 0);
}

/** Research supports every branch (company-wide menu unlock scope). */
export function researchCoversAll(state: GameState): boolean {
  return state.company != null && researchCapacity(state) >= branchCount(state);
}

/** Onboarded research staff support every branch (unlock discount + central SOP food quality bonus). */
export function researchOnboardedCoversAll(state: GameState): boolean {
  return state.company != null && researchCapacity(state, true) >= branchCount(state);
}

/** Menu unlock fee discount (%) when onboarded research covers all branches (0/5/10/15/20%). */
export function researchUnlockDiscountPct(state: GameState): number {
  if (!researchOnboardedCoversAll(state)) return 0;
  return byLevel(RESEARCH_UNLOCK_DISCOUNT_PCT_BY_LEVEL, deptEffectiveLevel(state, 'research', true), 0);
}

/** Central recipe SOP food quality bonus (+0/+0/+1/+2/+3) when onboarded research covers all branches. */
export function researchSopFoodBonus(state: GameState): number {
  if (!researchOnboardedCoversAll(state)) return 0;
  return byLevel(RESEARCH_SOP_FOOD_BONUS_BY_LEVEL, deptEffectiveLevel(state, 'research', true), 0);
}
