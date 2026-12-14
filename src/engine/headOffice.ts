// Head office staff, the accounting department, more seats and the company value (AUM2-CHG-146, Aum 2026-12-03;
// design company-phase-design-v4 4.1–4.3, 5.1 and the accounting row of 5.2). Numbers live in data/company.json.
import { globalBrandBonusPct } from './intlEffects';
import {
  ACCOUNTING_FINE_PER_BRANCH_THB,
  DAYS_PER_YEAR,
  DEPT_CASH_RESERVE_OPTIONS_THB,
  DEPT_HR_MIN_SKILL_OPTIONS,
  HQ_BONUS_THB,
  HQ_CANDIDATE_LEVEL_RANGE,
  HQ_CANDIDATES_PER_DAY,
  HQ_HIRING_DEPARTMENTS,
  HQ_MAX_LEVEL,
  HQ_MORALE,
  HQ_SALARY_BASE_THB,
  HQ_SALARY_PER_LEVEL_THB,
  HQ_TERMINATION,
  HQ_TRAINING_COST_THB,
  HQ_TRAINING_DAYS,
  INVESTOR_TRUST_DELTAS,
  OFFICE_ADD_SEAT_STEP,
  OFFICE_SETUP_PER_SEAT_THB,
  TRAIT_POWER_PER_POINT,
  VALUATION_PROFIT_DAYS,
  privatePeFor,
  type HqDepartmentId,
  BALANCE_CAPS,
} from '../config';
import type { CompanyValuation, DepartmentPolicies, GameState, HqStaff, LaborClaim } from '../state';
import { branchCount, branchIdsInOrder, dayStarted } from './branches';
import { calendarDate, MONTH_DAYS } from './calendar';
import { companyNetAssetsThb, officeDepositThb } from './company';
import {
  DEFAULT_DEPT_POLICIES,
  accountingCapacity,
  adjustInvestorTrust,
  branchesPerAccountant,
  deptEffectiveLevel,
  deptPoliciesOf,
  hasInvestorArchetype,
  hqMoraleFactor,
  hqStaffOf,
  isHqOnboarded,
  isHqTraining,
} from './hqDept';
import { defaultLogisticsRegion } from './logistics';
import { mixSeed } from './demand';
import { roundHalfUp } from './math';
import { createRng } from './rng';
import { newStaffIdentity, peopleById, takenIdentities } from './staffIdentity';
import { hqStaffSalaryThb } from './cofounder';
import { inflatedThb } from './inflation';
import { cloneState, postLedger, takeId, type Step } from './step';

export {
  DEFAULT_DEPT_POLICIES,
  accountingCapacity,
  branchesPerAccountant,
  deptEffectiveLevel,
  deptPoliciesOf,
  hqMoraleFactor,
  hqStaffOf,
  isHqOnboarded,
  isHqTraining,
};

const HQ_SEED = 0x4f71ce;
const LABOR_CLAIM_SEED = 0x1ab0;

/** Maximum paid HQ candidate rerolls per day (AUM2-CHG-182). */
export const HQ_REROLL_MAX_PER_DAY = 3;
/** Cost of a general HQ candidate reroll in baht (AUM2-CHG-182). */
export const HQ_REROLL_COST_THB = 3_000;
/** Cost of a department-targeted HQ candidate reroll in baht (AUM2-CHG-182). */
export const HQ_REROLL_TARGET_COST_THB = 5_000;

function hashStaffId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(h, 31) + id.charCodeAt(i)) >>> 0;
  return h;
}

/** Monthly salary of a head office employee: 25,000 at level 1 and 10,000 more per level (AUM2-CHG-224; was 20,000 + 5,000, AUM2-CHG-181). */
export function hqSalaryThb(level: number, day = 1): number {
  return inflatedThb(HQ_SALARY_BASE_THB + HQ_SALARY_PER_LEVEL_THB * (level - 1), day);
}

/** Remaining paid HQ candidate rerolls left today (0–3). */
export function hqRerollsLeft(state: GameState): number {
  const r = state.company?.hqReroll;
  const used = r && r.day === state.day ? r.count : 0;
  return Math.max(0, HQ_REROLL_MAX_PER_DAY - used);
}

/** Cost of an HQ candidate reroll: 3,000 general or 5,000 for a specific department (AUM2-CHG-182). */
export function hqRerollCostThb(targetDept?: HqDepartmentId | null): number {
  return targetDept ? HQ_REROLL_TARGET_COST_THB : HQ_REROLL_COST_THB;
}

/** This morning's three head office candidates (or the latest rerolled batch today; all 7 departments since AUM2-CHG-181). */
export function hqCandidates(state: GameState): HqStaff[] {
  if (!state.company) return [];
  const reroll = state.company.hqReroll?.day === state.day ? state.company.hqReroll : null;
  const count = reroll?.count ?? 0;
  const targetDept = reroll?.targetDept ?? null;
  const deptSalt = targetDept ? HQ_HIRING_DEPARTMENTS.indexOf(targetDept) + 1 : 0;
  const [lo, hi] = HQ_CANDIDATE_LEVEL_RANGE;
  const out: HqStaff[] = [];
  const people = peopleById(state);
  const taken = takenIdentities(state);
  for (let i = 0; i < HQ_CANDIDATES_PER_DAY; i++) {
    const seed = count > 0 ? mixSeed(state.gameSeed, state.day, HQ_SEED, i, count, deptSalt) : mixSeed(state.gameSeed, state.day, HQ_SEED, i);
    const rng = createRng(seed);
    const staffId = count > 0 ? `hq_${state.day}_${i + 1}_r${count}` : `hq_${state.day}_${i + 1}`;
    // A face from the head office pictures and a name to match (Aum 2026-12-06); someone already hired keeps theirs.
    const { name, gender, portraitId } = people.get(staffId) ?? newStaffIdentity(createRng(mixSeed(seed, 0xfa5e)), 'office', taken);
    const department = targetDept ?? HQ_HIRING_DEPARTMENTS[rng.int(0, HQ_HIRING_DEPARTMENTS.length - 1)];
    out.push({ staffId, name, gender, portraitId, department, level: rng.int(lo, hi), morale: HQ_MORALE.start, hiredDay: state.day });
  }
  return out;
}

/** Today's HQ candidates that have not been hired yet (AUM2-CHG-182). */
export function availableHqCandidates(state: GameState): HqStaff[] {
  const hired = new Set(hqStaffOf(state).map((s) => s.staffId));
  return hqCandidates(state).filter((c) => !hired.has(c.staffId));
}

export type HqRefusal =
  | 'no_company'
  | 'selling'
  | 'salary_due'
  | 'no_seat'
  | 'unknown_candidate'
  | 'already_hired'
  | 'no_staff'
  | 'in_training'
  | 'not_training'
  | 'max_level'
  | 'bonus_given'
  | 'company_cash'
  | 'invalid_seats'
  | 'invalid_policy'
  | 'reroll_limit'
  | 'unknown_department'
  | 'cofounder';

export class HqError extends Error {
  constructor(public readonly code: HqRefusal) {
    super(`Head office action refused: ${code}`);
  }
}

/** Seats taken: one per head office employee. */
export function seatsUsed(state: GameState): number {
  return hqStaffOf(state).length;
}

export function checkDeptPoliciesChange(state: GameState, patch: Partial<DepartmentPolicies>): HqRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (patch.cashReserveThb !== undefined && !DEPT_CASH_RESERVE_OPTIONS_THB.includes(patch.cashReserveThb)) return 'invalid_policy';
  if (patch.hrMinSkillPoints !== undefined && !DEPT_HR_MIN_SKILL_OPTIONS.includes(patch.hrMinSkillPoints)) return 'invalid_policy';
  if (patch.purchasingStockMode !== undefined && !['manual', 'auto_20', 'auto_30'].includes(patch.purchasingStockMode)) return 'invalid_policy';
  return null;
}

/** Update company-wide department policies outside the selling day (AUM2-CHG-183). */
export function setDeptPolicies(input: GameState, patch: Partial<DepartmentPolicies>): Step<DepartmentPolicies> {
  const refusal = checkDeptPoliciesChange(input, patch);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const next: DepartmentPolicies = { ...deptPoliciesOf(state), ...patch };
  state.company!.deptPolicies = next;
  return { state, result: next };
}

export function checkRerollHqCandidates(state: GameState, targetDept?: HqDepartmentId | null): HqRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (targetDept != null && !HQ_HIRING_DEPARTMENTS.includes(targetDept)) return 'unknown_department';
  if (hqRerollsLeft(state) <= 0) return 'reroll_limit';
  if (state.cashThb < hqRerollCostThb(targetDept)) return 'company_cash';
  return null;
}

/** Pay 3,000 THB (general) or 5,000 THB (targeted department) to roll a fresh set of 3 HQ candidates, up to 3 times/day (AUM2-CHG-182). */
export function rerollHqCandidates(input: GameState, targetDept?: HqDepartmentId | null): Step<HqStaff[]> {
  const refusal = checkRerollHqCandidates(input, targetDept);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  const cost = hqRerollCostThb(targetDept);
  const prev = co.hqReroll?.day === state.day ? co.hqReroll.count : 0;
  state.cashThb -= cost;
  co.hqReroll = { day: state.day, count: prev + 1, targetDept: targetDept ?? null };
  postLedger(state, { type: 'hq_candidates_rerolled', costThb: cost, targetDept: targetDept ?? null, count: prev + 1 });
  return { state, result: availableHqCandidates(state) };
}

/** Save the company's branch priority order for department coverage and logistics delivery (AUM2-CHG-182). */
export function setBranchOrder(input: GameState, order: readonly string[]): Step<string[]> {
  if (!input.company) throw new HqError('no_company');
  if (dayStarted(input)) throw new HqError('selling');
  const state = cloneState(input);
  const existing = branchIdsInOrder(state);
  const existingSet = new Set(existing);
  const seen = new Set<string>();
  const next: string[] = [];
  for (const id of order) {
    if (existingSet.has(id) && !seen.has(id)) {
      seen.add(id);
      next.push(id);
    }
  }
  for (const id of existing) {
    if (!seen.has(id)) next.push(id);
  }
  state.company!.branchOrder = next;
  return { state, result: next };
}

export function checkHireHq(state: GameState, staffId: string): HqRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (co.salaryDueThb > 0) return 'salary_due';
  if (co.staff.some((s) => s.staffId === staffId)) return 'already_hired';
  if (!hqCandidates(state).some((c) => c.staffId === staffId)) return 'unknown_candidate';
  if (co.staff.length >= co.office.seats) return 'no_seat';
  return null;
}

/** Hire one of today's candidates into a free seat; the salary starts today. */
export function hireHqStaff(input: GameState, staffId: string): Step<HqStaff> {
  const refusal = checkHireHq(input, staffId);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const found = hqCandidates(state).find((c) => c.staffId === staffId)!;
  // A logistics person starts on the first region with branches and nobody yet; the player can adjust regions (AUM2-CHG-148 / CHG-181).
  const firstRegion = found.department === 'logistics' ? defaultLogisticsRegion(state) : undefined;
  const pick = firstRegion ? { ...found, region: firstRegion, regions: [firstRegion] } : found;
  state.company = { ...state.company!, staff: [...state.company!.staff, pick] };
  postLedger(state, { type: 'hq_hired', staffId, department: pick.department, level: pick.level });
  return { state, result: pick };
}

/** Statutory severance days by tenure under Thai Labour Protection Act (AUM2-CHG-183; 1 year = 365 days). */
export function severanceDaysForTenure(tenureDays: number): number {
  if (tenureDays < 120) return 0;
  if (tenureDays < DAYS_PER_YEAR) return 30;
  if (tenureDays < DAYS_PER_YEAR * 3) return 90;
  if (tenureDays < DAYS_PER_YEAR * 6) return 180;
  if (tenureDays < DAYS_PER_YEAR * 10) return 240;
  if (tenureDays < DAYS_PER_YEAR * 20) return 300;
  return 400;
}

export interface HqTerminationQuote {
  staffId: string;
  tenureDays: number;
  accruedSalaryThb: number;
  dailyWageThb: number;
  noticeDays: number;
  noticePayThb: number;
  severanceDays: number;
  severancePayThb: number;
  totalCompensationThb: number;
  totalPayWithCompensationThb: number;
  potentialFineThb: number;
}

export interface HqDismissalResult {
  quote: HqTerminationQuote;
  payCompensation: boolean;
  paidThb: number;
  shortfallThb: number;
  quitNames: string[];
  claimFiled: boolean;
}

/** Quote accrued salary, 30-day notice pay, and statutory severance for dismissing an HQ employee (AUM2-CHG-183). */
export function hqTerminationQuote(state: GameState, staffId: string): HqTerminationQuote {
  const co = state.company;
  if (!co) throw new HqError('no_company');
  const staff = co.staff.find((s) => s.staffId === staffId);
  if (!staff) throw new HqError('no_staff');
  const tenureDays = Math.max(0, state.day - staff.hiredDay);
  const accruedSalaryThb = hqSalaryDueThb(staff, Math.max(state.day, staff.hiredDay));
  const dailyWageThb = hqStaffSalaryThb(staff, state.day) / 30;
  const noticeDays = HQ_TERMINATION.noticeDays;
  const noticePayThb = roundHalfUp(dailyWageThb * noticeDays);
  const severanceDays = severanceDaysForTenure(tenureDays);
  const severancePayThb = roundHalfUp(dailyWageThb * severanceDays);
  const totalCompensationThb = noticePayThb + severancePayThb;
  const potentialFineThb = Math.max(
    HQ_TERMINATION.laborClaimFineMinThb,
    roundHalfUp(totalCompensationThb * HQ_TERMINATION.laborClaimFineRate),
  );
  return {
    staffId,
    tenureDays,
    accruedSalaryThb,
    dailyWageThb,
    noticeDays,
    noticePayThb,
    severanceDays,
    severancePayThb,
    totalCompensationThb,
    totalPayWithCompensationThb: accruedSalaryThb + totalCompensationThb,
    potentialFineThb,
  };
}

/**
 * Dismiss an HQ employee (AUM2-CHG-183): always allowed even if cash is short (shortfall goes to company.salaryDueThb).
 * - payCompensation = true: pays accruedSalaryThb + noticePayThb + severancePayThb.
 * - payCompensation = false: pays accruedSalaryThb only, drops remaining HQ morale by 8 (quits at 0), and rolls an 80%
 *   chance to queue a Department of Labour Protection claim in 7–30 days.
 */
export function fireHqStaff(input: GameState, staffId: string, payCompensation = true): Step<HqDismissalResult> {
  const coIn = input.company;
  if (!coIn) throw new HqError('no_company');
  if (dayStarted(input)) throw new HqError('selling');
  const target = coIn.staff.find((s) => s.staffId === staffId);
  if (!target) throw new HqError('no_staff');
  // A co-founder is removed from the post instead (AUM2-CHG-227).
  if (target.cofounderId) throw new HqError('cofounder');
  const state = cloneState(input);
  const co = state.company!;
  const quote = hqTerminationQuote(state, staffId);
  const dueThb = payCompensation ? quote.totalPayWithCompensationThb : quote.accruedSalaryThb;
  const paidThb = Math.min(state.cashThb, dueThb);
  const shortfallThb = dueThb - paidThb;
  state.cashThb -= paidThb;
  co.salaryDueThb += shortfallThb;

  // Remove the dismissed employee immediately (also ends any in-progress training).
  co.staff = co.staff.filter((s) => s.staffId !== staffId);

  const quitNames: string[] = [];
  let claimFiled = false;
  if (!payCompensation) {
    co.staff = co.staff
      .map((s) => ({ ...s, morale: addMoraleTo(s.morale, HQ_TERMINATION.unpaidMoralePenalty) }))
      .filter((s) => {
        if (s.morale > 0 || s.cofounderId) return true;
        quitNames.push(s.name);
        return false;
      });
    const rng = createRng(mixSeed(state.gameSeed, state.day, LABOR_CLAIM_SEED, hashStaffId(staffId)));
    if (rng.int(1, 100) <= HQ_TERMINATION.laborClaimChancePct) {
      const [minDays, maxDays] = HQ_TERMINATION.laborClaimDaysRange;
      const triggerDay = state.day + rng.int(minDays, maxDays);
      const claim: LaborClaim = {
        claimId: takeId(state, 'claim'),
        staffId: target.staffId,
        staffName: target.name,
        department: target.department,
        severanceThb: quote.totalCompensationThb,
        fineThb: quote.potentialFineThb,
        triggerDay,
      };
      co.pendingLaborClaims = [...(co.pendingLaborClaims ?? []), claim];
      claimFiled = true;
    }
  }

  postLedger(state, {
    type: 'hq_let_go',
    staffId,
    payCompensation,
    accruedSalaryThb: quote.accruedSalaryThb,
    compensationThb: payCompensation ? quote.totalCompensationThb : 0,
    paidThb,
    shortfallThb,
    claimFiled,
  });
  return { state, result: { quote, payCompensation, paidThb, shortfallThb, quitNames, claimFiled } };
}

export interface LaborClaimOutcome {
  claim: LaborClaim;
  totalThb: number;
  paidThb: number;
  shortfallThb: number;
  quitNames: string[];
}

/**
 * Process due Department of Labour Protection orders on the morning of state.day (called right after rollMorningEvents,
 * AUM2-CHG-183). Mutates state in place.
 */
export function processLaborClaims(state: GameState): LaborClaimOutcome[] {
  const co = state.company;
  const pending = co?.pendingLaborClaims;
  if (!co || !pending || pending.length === 0) return [];
  const due = pending.filter((c) => c.triggerDay <= state.day);
  if (due.length === 0) return [];
  co.pendingLaborClaims = pending.filter((c) => c.triggerDay > state.day);

  const ev = (state.events ??= { list: [], lastEnded: {} });
  if (!ev.news || ev.news.day !== state.day) ev.news = { day: state.day, items: [] };
  const outcomes: LaborClaimOutcome[] = [];
  for (const claim of due) {
    const totalThb = claim.severanceThb + claim.fineThb;
    const paidThb = Math.min(state.cashThb, totalThb);
    const shortfallThb = totalThb - paidThb;
    state.cashThb -= paidThb;
    co.salaryDueThb += shortfallThb;

    const quitNames: string[] = [];
    co.staff = co.staff
      .map((s) => ({ ...s, morale: addMoraleTo(s.morale, HQ_TERMINATION.laborClaimMoralePenalty) }))
      .filter((s) => {
        if (s.morale > 0 || s.cofounderId) return true;
        quitNames.push(s.name);
        return false;
      });

    // AUM2-CHG-184: labor claim hurts investor trust (people -12, brand -8, others -4) and flags quarterStats.
    adjustInvestorTrust(co, (inv) =>
      inv.archetype === 'people'
        ? INVESTOR_TRUST_DELTAS.laborClaimPeople
        : inv.archetype === 'brand'
          ? INVESTOR_TRUST_DELTAS.laborClaimBrand
          : INVESTOR_TRUST_DELTAS.laborClaimOther,
    );
    co.lastLaborClaimDay = state.day;
    if (co.quarterStats) {
      co.quarterStats.hadLaborClaim = true;
      if (quitNames.length > 0) co.quarterStats.hadLowMoraleQuit = true;
    }

    ev.news.items.push({
      id: 'labor_claim',
      status: 'instant',
      startDay: state.day,
      endDay: state.day,
      storyIndex: 0,
      params: {
        employeeId: claim.staffId,
        employeeName: claim.staffName,
        department: claim.department,
        severanceThb: claim.severanceThb,
        fineThb: claim.fineThb,
        totalThb,
      },
    });

    postLedger(state, {
      type: 'labor_claim_order',
      claimId: claim.claimId,
      staffId: claim.staffId,
      severanceThb: claim.severanceThb,
      fineThb: claim.fineThb,
      totalThb,
      paidThb,
      shortfallThb,
    });
    outcomes.push({ claim, totalThb, paidThb, shortfallThb, quitNames });
  }
  return outcomes;
}

export function checkTrainHq(state: GameState, staffId: string): HqRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const s = co.staff.find((x) => x.staffId === staffId);
  if (!s) return 'no_staff';
  if (isHqTraining(s)) return 'in_training';
  if (s.level >= HQ_MAX_LEVEL) return 'max_level';
  return null;
}

/**
 * Start on-the-job training for one level up (AUM2-CHG-181): 15 days while working at 100%,
 * billed daily at closing (no upfront lump-sum deduction).
 */
export function trainHqStaff(input: GameState, staffId: string): Step<null> {
  const refusal = checkTrainHq(input, staffId);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  co.staff = co.staff.map((s) => (s.staffId === staffId ? { ...s, trainingDaysLeft: HQ_TRAINING_DAYS } : s));
  postLedger(state, { type: 'hq_training_started', staffId, days: HQ_TRAINING_DAYS });
  return { state, result: null };
}

export function checkCancelHqTraining(state: GameState, staffId: string): HqRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const s = co.staff.find((x) => x.staffId === staffId);
  if (!s) return 'no_staff';
  if (!isHqTraining(s)) return 'not_training';
  return null;
}

/** Cancel on-the-job training mid-way without refunding daily fees already paid (AUM2-CHG-181). */
export function cancelHqTraining(input: GameState, staffId: string): Step<null> {
  const refusal = checkCancelHqTraining(input, staffId);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  co.staff = co.staff.map((s) => {
    if (s.staffId !== staffId) return s;
    const { trainingDaysLeft: _cancelled, ...rest } = s;
    return rest;
  });
  postLedger(state, { type: 'hq_training_cancelled', staffId });
  return { state, result: null };
}

/** Daily on-the-job training fee after the CEO's LEAD (-5%/pt) and people investor perk (-10%, AUM2-CHG-184). */
export function hqTrainingCostThb(state: GameState): number {
  const afterLead = HQ_TRAINING_COST_THB * Math.max(0, 1 - ceoLeadPoints(state) * TRAIT_POWER_PER_POINT);
  const raw = hasInvestorArchetype(state, 'people') ? afterLead * 0.9 : afterLead;
  // At most hqTrainingDiscountMaxPct cheaper in all, and never below hqTrainingMinThb (AUM2-CHG-223).
  const floor = Math.max(BALANCE_CAPS.hqTrainingMinThb, HQ_TRAINING_COST_THB * (1 - BALANCE_CAPS.hqTrainingDiscountMaxPct / 100));
  return roundHalfUp(Math.max(floor, raw));
}

/** The CEO's LEAD points (AUM2-CHG-147): head office morale +1 a day per point, and cheaper head office training. */
export function ceoLeadPoints(state: GameState): number {
  return state.company ? Math.max(0, state.traits.LEAD ?? 0) : 0;
}

export function checkHqBonus(state: GameState, staffId: string): HqRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  const s = co.staff.find((x) => x.staffId === staffId);
  if (!s) return 'no_staff';
  if (s.bonusDay === state.day) return 'bonus_given';
  if (state.cashThb < HQ_BONUS_THB) return 'company_cash';
  return null;
}

/** Once a day per person: 500 from the company, morale +1. */
export function giveHqBonus(input: GameState, staffId: string): Step<null> {
  const refusal = checkHqBonus(input, staffId);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  state.cashThb -= HQ_BONUS_THB;
  co.staff = co.staff.map((s) => (s.staffId === staffId ? { ...s, bonusDay: state.day, morale: addMoraleTo(s.morale, HQ_MORALE.bonus) } : s));
  co.hqBonusTodayThb = (co.hqBonusTodayThb ?? 0) + HQ_BONUS_THB;
  return { state, result: null };
}

const addMoraleTo = (morale: number, delta: number) => Math.max(0, Math.min(HQ_MORALE.max, morale + delta));

/** Branches beyond what accounting looks after, and the month's fine for them (2,000 each). */
export function accountingFineThb(state: GameState): number {
  if (!state.company) return 0;
  return Math.max(0, branchCount(state) - accountingCapacity(state)) * ACCOUNTING_FINE_PER_BRANCH_THB;
}

/** The month's salary of one person at the closing of the month's last day: by the days worked in a first month. */
export function hqSalaryDueThb(s: HqStaff, day: number): number {
  const d = calendarDate(day);
  const daysInMonth = MONTH_DAYS[d.month];
  const monthStart = day - d.dayOfMonth + 1;
  const days = Math.min(daysInMonth, day - Math.max(monthStart, s.hiredDay) + 1);
  return days <= 0 ? 0 : roundHalfUp((hqStaffSalaryThb(s, day) * days) / daysInMonth);
}

/** What adding seats costs now: 3 months' deposit (after NEG) and 20,000 of desks per seat. */
export function addSeatsCost(state: GameState, seats: number): { depositThb: number; equipmentThb: number; totalThb: number } {
  const depositThb = officeDepositThb(state, seats);
  const equipmentThb = seats * OFFICE_SETUP_PER_SEAT_THB;
  return { depositThb, equipmentThb, totalThb: depositThb + equipmentThb };
}

export function checkAddSeats(state: GameState, seats: number): HqRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (!Number.isInteger(seats) || seats <= 0 || seats % OFFICE_ADD_SEAT_STEP !== 0) return 'invalid_seats';
  if (state.cashThb < addSeatsCost(state, seats).totalThb) return 'company_cash';
  return null;
}

/** More head office seats, in steps of 10; their rent starts next month. The deposit and desks are assets. */
export function addOfficeSeats(input: GameState, seats: number): Step<{ depositThb: number; equipmentThb: number; totalThb: number }> {
  const refusal = checkAddSeats(input, seats);
  if (refusal) throw new HqError(refusal);
  const state = cloneState(input);
  const cost = addSeatsCost(state, seats);
  const co = state.company!;
  const sameMonth = co.office.seatsAddedDay != null && monthIndex(co.office.seatsAddedDay) === monthIndex(state.day);
  state.cashThb -= cost.totalThb;
  co.office = {
    ...co.office,
    seats: co.office.seats + seats,
    depositThb: co.office.depositThb + cost.depositThb,
    equipmentThb: co.office.equipmentThb + cost.equipmentThb,
    seatsAddedDay: state.day,
    seatsAdded: (sameMonth ? co.office.seatsAdded ?? 0 : 0) + seats,
  };
  postLedger(state, { type: 'office_seats_added', seats, cashOutThb: cost.totalThb, assetInThb: cost.totalThb });
  return { state, result: cost };
}

/** A running month number (year × 12 + month) of a career day. */
export function monthIndex(day: number): number {
  const d = calendarDate(day);
  return d.yearShort * 12 + d.month;
}

/**
 * The company's value (design 4.2): net assets + the average daily profit of the last 90 closings × 365 × 5; with an
 * average below 0 the net assets alone; never below 0. Before 90 closings the average is over the closings there are.
 */
export function valueCompany(state: GameState): CompanyValuation {
  const history = (state.company?.profitHistory ?? []).slice(-VALUATION_PROFIT_DAYS);
  const avg = history.length > 0 ? history.reduce((s, p) => s + p, 0) / history.length : 0;
  const netAssetsThb = companyNetAssetsThb(state);
  // Global Brand Bonus (AUM2-CHG-220): +3% per country with a 30-day profit, at most +30%.
  // AUM2-CHG-228: the larger of net assets and annual profit × P/E (no double counting).
  const earnings = avg > 0 ? avg * DAYS_PER_YEAR * privatePeFor(branchCount(state)) : 0;
  const base = Math.max(netAssetsThb, earnings);
  const valueThb = Math.max(0, Math.round(base * (1 + globalBrandBonusPct(state) / 100)));
  return { day: state.day, netAssetsThb, avgDailyProfitThb: Math.round(avg), valueThb };
}

/** Whether the company still needs this month's valuation (made on the 1st, or the first day played in a new month). */
export function valuationDue(state: GameState): boolean {
  const co = state.company;
  return co != null && monthIndex(co.valuation.day) !== monthIndex(state.day);
}

export interface HqClosing {
  salaryThb: number;
  fineThb: number;
  bonusThb: number;
  trainingThb: number;
  trained: string[];
}

/**
 * Head office part of a Daily Closing, before the debts (finishDay works on its own copy):
 * 1) Owed salaries and (on month end) this month's HQ salaries are paid first; shortfalls stay in salaryDueThb.
 * 2) On month end, the accounting fine is paid; shortfalls join unpaidExpensesThb.
 * 3) On-the-job training daily fees are deducted in co.staff order (AUM2-CHG-181): if cash < dailyFee,
 *    training pauses for that day without deducting cash or adding to unpaidExpensesThb.
 */
export function closeHeadOfficeBills(state: GameState, monthEnd: boolean): HqClosing {
  const co = state.company!;
  const salaryDueToday = monthEnd ? co.staff.reduce((sum, s) => sum + hqSalaryDueThb(s, state.day), 0) : 0;
  const owed = co.salaryDueThb + salaryDueToday;
  const paid = Math.min(state.cashThb, owed);
  state.cashThb -= paid;
  co.salaryDueThb = owed - paid;
  const daysInMonth = MONTH_DAYS[calendarDate(state.day).month];
  co.accountingFineAccruedThb = (co.accountingFineAccruedThb ?? 0) + accountingFineThb(state) / daysInMonth;
  let fineThb = 0;
  if (monthEnd) {
    fineThb = roundHalfUp(co.accountingFineAccruedThb ?? 0);
    co.accountingFineAccruedThb = 0;
    const finePaid = Math.min(state.cashThb, fineThb);
    state.cashThb -= finePaid;
    state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (fineThb - finePaid);
  }
  const dailyFee = hqTrainingCostThb(state);
  let trainingThb = co.hqTrainingTodayThb ?? 0;
  const trained: string[] = [];
  co.staff = co.staff.map((s) => {
    if (!isHqTraining(s)) return s;
    if (state.cashThb < dailyFee) return s;
    state.cashThb -= dailyFee;
    trainingThb += dailyFee;
    const left = (s.trainingDaysLeft ?? 0) - 1;
    if (left > 0) return { ...s, trainingDaysLeft: left };
    trained.push(s.staffId);
    const { trainingDaysLeft: _done, ...rest } = s;
    return { ...rest, level: Math.min(HQ_MAX_LEVEL, s.level + 1), payBaseDay: state.day };
  });
  const bonusThb = co.hqBonusTodayThb ?? 0;
  delete co.hqBonusTodayThb;
  delete co.hqTrainingTodayThb;
  return { salaryThb: salaryDueToday, fineThb, bonusThb, trainingThb, trained };
}

/**
 * Head office morale after the closing's profit is known: +1 on a profitable day, −2 while salaries are owed,
 * +1/day with people investor perk (AUM2-CHG-184); at 0 a person quits. Returns the names of those who quit.
 */
export function closeHeadOfficeMorale(state: GameState, companyNetProfitThb: number): string[] {
  const co = state.company!;
  const delta =
    (companyNetProfitThb > 0 ? HQ_MORALE.profitDay : 0) +
    (co.salaryDueThb > 0 ? HQ_MORALE.salaryOverdueDay : 0) +
    ceoLeadPoints(state) +
    (hasInvestorArchetype(state, 'people') ? 1 : 0);
  const quit: string[] = [];
  co.staff = co.staff
    .map((s) => ({ ...s, morale: addMoraleTo(s.morale, delta) }))
    .filter((s) => {
      if (s.morale > 0 || s.cofounderId) return true;
      quit.push(s.name);
      return false;
    });
  co.profitHistory = [...co.profitHistory, companyNetProfitThb].slice(-VALUATION_PROFIT_DAYS);
  return quit;
}
