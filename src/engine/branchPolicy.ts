// Branch policies, the HR department and the marketing department (AUM2-CHG-147, Aum 2026-12-03; design
// company-phase-design-v4 part 6 and the HR / marketing rows of 5.2). Every branch has a policy from registration on;
// HR and marketing staff carry it out each morning for as many branches as they can look after, in branch order.
import { isHalalLocked, isPorkProduct } from './halal';
import { EMPLOYEE_SKILLS, EMPLOYEE_SKILL_RANGE, EVENT_RULES, TRAINING_DAYS, getEquipment, type SkillId } from '../config';
import type { Branch, BranchPolicy, DeptMorning, Employee, EquipmentInstance, GameState, MarketingPolicy } from '../state';
import { branchIdsInOrder, branchView, dayStarted, findBranch, focusBranch } from './branches';
import { answerWageRequestIn, rollManagedWageRequest } from './events';
import { fitSchedule } from './branchMove';
import { coveredBranchIds, deptPoliciesOf, isCovered } from './hqDept';
import { policyStockKeys, runPurchasingMorning } from './logistics';
import { isMenuUnlocked } from './menuUnlock';
import { applyMarketingSettings, influencerCostThb, marketingOf, startInfluencer } from './marketing';
import { checkBranchHours } from './pricing';
import {
  assignNewStaffToStations,
  availableEmployeeCandidates,
  employeesOf,
  employeeSlotsOpen,
  employeeSlotsUsed,
  hasManager,
  isManager,
  isTraining,
  moveStationDuty,
  refillStations,
  skillPoints,
  trainingCostThb,
  wageOf,
} from './staff';
import { cloneState, postLedger, takeId, type Step } from './step';
import { counterBookValueThb, counterPriceThb } from './tablePlacement';

export { coveredBranchIds, isCovered };

/** The policy a branch starts with: what it does today (its menus open, its staff count, its marketing). */
export function defaultPolicy(view: GameState): BranchPolicy {
  const m = marketingOf(view);
  return {
    closedMenus: [],
    staffTarget: employeeSlotsUsed(view),
    maxWageThb: null,
    autoReplaceEquipment: true,
    marketing: {
      flyer: m.flyer,
      socialAds: m.socialAds,
      menuPromotion: m.menuPromotion,
      storeDiscountPct: m.storeDiscountPct,
      membership: m.membership,
      delivery: m.delivery,
      influencer: m.influencerDaysLeft > 0,
    },
  };
}

/** A branch's policy (the starting one when none is saved yet). */
export function policyOf(state: GameState, branchId: string): BranchPolicy {
  return findBranch(state, branchId)?.policy ?? defaultPolicy(branchView(state, branchId));
}

/** Gives every branch without a policy its starting one (registration, new branches, the morning). */
export function ensurePolicies(state: GameState): void {
  if (!state.company) return;
  for (const id of branchIdsInOrder(state)) {
    const b = findBranch(state, id)!;
    if (!b.policy) b.policy = defaultPolicy(branchView(state, id));
  }
}

/** Menus a branch can sell (recipe and price set, unlocked there), the closed ones included. */
export function policyMenuIds(state: GameState, branch: Branch): string[] {
  return Object.keys(branch.recipes).filter((id) => branch.setPrices[id] > 0 && isMenuUnlocked(state, branch, id));
}

export function isMenuClosed(branch: Branch, productId: string): boolean {
  return branch.policy?.closedMenus.includes(productId) ?? false;
}

export type PolicyRefusal = 'no_company' | 'selling' | 'unknown_branch' | 'bad_menu' | 'halal_pork' | 'bad_staff' | 'bad_wage' | 'bad_hours' | 'bad_promotion' | 'bad_stock';

export class PolicyError extends Error {
  constructor(public readonly code: PolicyRefusal) {
    super(`Policy refused: ${code}`);
  }
}

export interface PolicyChange {
  closedMenus?: string[];
  staffTarget?: number;
  maxWageThb?: number | null;
  marketing?: Partial<MarketingPolicy>;
  /** Stock to keep, in market purchase units, by 'ing:<option>' / 'pkg:<packaging>' (AUM2-CHG-148); merged into the old targets. */
  stockTargets?: Record<string, number>;
  /** Whether the operations department automatically buys replacements for expired equipment and counters (AUM2-CHG-182). */
  autoReplaceEquipment?: boolean;
}

export function checkPolicyChange(state: GameState, branchId: string, change: PolicyChange): PolicyRefusal | null {
  if (!state.company) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const b = findBranch(state, branchId);
  if (!b) return 'unknown_branch';
  if (change.closedMenus && change.closedMenus.some((id) => !(id in b.recipes))) return 'bad_menu';
  // A halal brand keeps its pork menus closed (AUM2-CHG-216).
  if (change.closedMenus && isHalalLocked(state, b)) {
    const closed = new Set(change.closedMenus);
    if (Object.keys(b.recipes).some((id) => isPorkProduct(id) && !closed.has(id))) return 'halal_pork';
  }
  if (change.staffTarget != null && (!Number.isInteger(change.staffTarget) || change.staffTarget < 0 || change.staffTarget > employeeSlotsOpen(branchView(state, branchId)))) {
    return 'bad_staff';
  }
  if (change.maxWageThb != null && (!Number.isInteger(change.maxWageThb) || change.maxWageThb <= 0)) return 'bad_wage';
  const promo = change.marketing?.menuPromotion;
  if (promo != null && !(promo in b.recipes)) return 'bad_promotion';
  if (change.stockTargets) {
    const keys = new Set(policyStockKeys(state, b));
    for (const [key, n] of Object.entries(change.stockTargets)) if (!keys.has(key) || !Number.isInteger(n) || n < 0) return 'bad_stock';
  }
  return null;
}

/** Change a branch's policy outside the selling day; a branch the marketing department covers gets the change now. */
export function setBranchPolicy(input: GameState, branchId: string, change: PolicyChange): Step<null> {
  const refusal = checkPolicyChange(input, branchId, change);
  if (refusal) throw new PolicyError(refusal);
  const state = cloneState(input);
  ensurePolicies(state);
  const b = findBranch(state, branchId)!;
  const p = b.policy!;
  b.policy = {
    closedMenus: change.closedMenus ? [...change.closedMenus] : p.closedMenus,
    staffTarget: change.staffTarget ?? p.staffTarget,
    maxWageThb: change.maxWageThb !== undefined ? change.maxWageThb : p.maxWageThb,
    autoReplaceEquipment: change.autoReplaceEquipment ?? p.autoReplaceEquipment ?? true,
    marketing: { ...p.marketing, ...(change.marketing ?? {}) },
    stockTargets: change.stockTargets ? { ...(p.stockTargets ?? {}), ...change.stockTargets } : p.stockTargets,
  };
  if (!b.policy.stockTargets) delete b.policy.stockTargets;
  if (change.marketing && isCovered(state, 'marketing', branchId)) withBranch(state, branchId, () => applyMarketingPolicy(state, null));
  return { state, result: null };
}

/** Opening hours from the policy page: the branch's own schedule, inside the hours its Area allows. */
export function setPolicyHours(input: GameState, branchId: string, open: number, close: number): Step<null> {
  if (!input.company) throw new PolicyError('no_company');
  if (dayStarted(input)) throw new PolicyError('selling');
  const b = findBranch(input, branchId);
  if (!b) throw new PolicyError('unknown_branch');
  const allowed = b.allowedHours ?? null;
  if (!allowed || checkBranchHours(allowed, open, close)) throw new PolicyError('bad_hours');
  const state = cloneState(input);
  const target = findBranch(state, branchId)!;
  target.allowedHours = allowed;
  target.schedule = { open, close };
  return { state, result: null };
}

/**
 * Copy one branch's policy and opening hours to others of the same business type. Menus another branch cannot sell are
 * left out; the hours are fitted inside each branch's allowed hours.
 */
export function copyBranchPolicy(input: GameState, fromId: string, toIds: readonly string[]): Step<{ copied: number }> {
  if (!input.company) throw new PolicyError('no_company');
  if (dayStarted(input)) throw new PolicyError('selling');
  const from = findBranch(input, fromId);
  if (!from) throw new PolicyError('unknown_branch');
  const state = cloneState(input);
  ensurePolicies(state);
  const src = findBranch(state, fromId)!;
  const policy = src.policy!;
  let copied = 0;
  for (const id of toIds) {
    if (id === fromId) continue;
    const b = findBranch(state, id);
    if (!b || b.businessTypeId !== src.businessTypeId) continue;
    const slots = employeeSlotsOpen(branchView(state, id));
    b.policy = {
      closedMenus: policy.closedMenus.filter((m) => m in b.recipes),
      staffTarget: Math.min(policy.staffTarget, slots),
      maxWageThb: policy.maxWageThb,
      autoReplaceEquipment: policy.autoReplaceEquipment ?? true,
      marketing: { ...policy.marketing, menuPromotion: policy.marketing.menuPromotion && policy.marketing.menuPromotion in b.recipes ? policy.marketing.menuPromotion : null },
    };
    if (policy.stockTargets) {
      const keys = new Set(policyStockKeys(state, b));
      b.policy.stockTargets = Object.fromEntries(Object.entries(policy.stockTargets).filter(([k]) => keys.has(k)));
    }
    const allowed = b.allowedHours ?? null;
    const sched = src.schedule ?? src.allowedHours ?? null;
    if (allowed && sched) {
      const fitted = fitSchedule(sched, allowed);
      if (fitted) b.schedule = fitted;
    }
    if (isCovered(state, 'marketing', id)) withBranch(state, id, () => applyMarketingPolicy(state, null));
    copied += 1;
  }
  return { state, result: { copied } };
}

function withBranch(state: GameState, branchId: string, fn: () => void): void {
  const home = state.branch.branchId;
  focusBranch(state, branchId);
  fn();
  focusBranch(state, home);
}

function emptyMorning(day: number): DeptMorning {
  return { day, hired: [], managers: [], wage: [], influencers: [], influencerShort: [] };
}

function morningOf(state: GameState): DeptMorning {
  const co = state.company!;
  if (!co.deptToday || co.deptToday.day !== state.day) co.deptToday = emptyMorning(state.day);
  return co.deptToday;
}

/** Whether HR agrees to this employee's wage request under the branch policy (the branch being looked at). */
export function hrAgrees(state: GameState, emp: Employee): boolean {
  const max = state.branch.policy?.maxWageThb ?? null;
  return max == null || wageOf(state, emp) + EVENT_RULES.wageRequest.raiseThb <= max;
}

/** Pull a waiting employee out of state.waitingStaff and strip waitingSince, preserving all skills/morale/training. */
function pullFromWaitingStaff(state: GameState, employeeId: string): Employee | null {
  const waiting = state.waitingStaff ?? [];
  const idx = waiting.findIndex((e) => e.employeeId === employeeId);
  if (idx < 0) return null;
  const { waitingSince: _ws, ...emp } = waiting[idx];
  state.waitingStaff = waiting.filter((_, i) => i !== idx);
  return emp;
}

/**
 * Hire up to the branch policy's staffTarget: pull from waitingStaff first (most skill points), then hire from today's
 * available candidates, and assign newly added staff to empty stations when the branch has station assignments (AUM2-CHG-182).
 */
function hireToTarget(state: GameState, log: DeptMorning): void {
  const target = Math.min(state.branch.policy?.staffTarget ?? 0, employeeSlotsOpen(state));
  if (employeeSlotsUsed(state) >= target) return;
  const minSkills = deptPoliciesOf(state).hrMinSkillPoints;
  const addedIds: string[] = [];
  const waitingPool = [...(state.waitingStaff ?? [])].sort((a, b) => skillPoints(b) - skillPoints(a));
  while (employeeSlotsUsed(state) < target && waitingPool.length > 0) {
    const next = waitingPool.shift()!;
    const pick = pullFromWaitingStaff(state, next.employeeId);
    if (!pick) continue;
    state.branch.employees = [...employeesOf(state), pick];
    addedIds.push(pick.employeeId);
    log.hired.push({ name: pick.name, branchId: state.branch.branchId });
    postLedger(state, { type: 'hr_hired', employeeId: pick.employeeId, branchId: state.branch.branchId });
  }
  if (employeeSlotsUsed(state) < target) {
    const pool = availableEmployeeCandidates(state)
      .filter((c) => skillPoints(c) >= minSkills)
      .sort((a, b) => skillPoints(b) - skillPoints(a));
    while (employeeSlotsUsed(state) < target && pool.length > 0) {
      const pick = pool.shift()!;
      state.branch.employees = [...employeesOf(state), pick];
      addedIds.push(pick.employeeId);
      log.hired.push({ name: pick.name, branchId: state.branch.branchId });
      postLedger(state, { type: 'hr_hired', employeeId: pick.employeeId, branchId: state.branch.branchId });
    }
  }
  if (addedIds.length > 0 && state.branch.stations != null) {
    assignNewStaffToStations(state, addedIds);
  }
}

/** Make the employee with the most management skill the manager when the post is empty. */
function fillManager(state: GameState, log: DeptMorning): void {
  if (hasManager(state.branch)) return;
  const pick = employeesOf(state)
    .filter((e) => !isTraining(e))
    .sort((a, b) => (b.skills.manage ?? 0) - (a.skills.manage ?? 0) || skillPoints(b) - skillPoints(a))[0];
  if (!pick) return;
  state.branch.manager = pick.employeeId;
  log.managers.push({ name: pick.name, branchId: state.branch.branchId });
  postLedger(state, { type: 'hr_manager', employeeId: pick.employeeId, branchId: state.branch.branchId });
}

/**
 * A branch run by its manager alone (staff target 0) whose manager left: nobody is there to promote, so HR pulls from
 * waitingStaff first (skipping trainees), or hires today's best candidate for the post straight into it (bugfix D2 / AUM2-CHG-182).
 * The target of 0 still means no ordinary employees.
 */
function hireManagerDirectly(state: GameState, log: DeptMorning): void {
  if (hasManager(state.branch) || (state.branch.policy?.staffTarget ?? 0) > 0) return;
  if (employeesOf(state).some((e) => !isTraining(e))) return;
  const minSkills = deptPoliciesOf(state).hrMinSkillPoints;
  const waitingPick = [...(state.waitingStaff ?? [])]
    .filter((e) => !isTraining(e))
    .sort((a, b) => (b.skills.manage ?? 0) - (a.skills.manage ?? 0) || skillPoints(b) - skillPoints(a))[0];
  const pick = waitingPick
    ? pullFromWaitingStaff(state, waitingPick.employeeId)
    : availableEmployeeCandidates(state)
        .filter((c) => skillPoints(c) >= minSkills)
        .sort((a, b) => (b.skills.manage ?? 0) - (a.skills.manage ?? 0) || skillPoints(b) - skillPoints(a))[0];
  if (!pick) return;
  const branchId = state.branch.branchId;
  state.branch.employees = [...employeesOf(state), pick];
  state.branch.manager = pick.employeeId;
  if (state.branch.stations != null) assignNewStaffToStations(state, [pick.employeeId]);
  log.hired.push({ name: pick.name, branchId });
  postLedger(state, { type: 'hr_hired', employeeId: pick.employeeId, branchId });
  log.managers.push({ name: pick.name, branchId });
  postLedger(state, { type: 'hr_manager', employeeId: pick.employeeId, branchId });
}

/**
 * HR automatic shop-staff training (AUM2-CHG-183): at most 1 non-manager employee per branch at a time when
 * deptPolicies.hrAutoTrainStaff is enabled and spending keeps company cash at or above cashReserveThb.
 */
function autoTrainBranchStaff(state: GameState, log: DeptMorning): void {
  const policies = deptPoliciesOf(state);
  if (!policies.hrAutoTrainStaff) return;
  const staff = employeesOf(state);
  if (staff.some(isTraining)) return;
  const fee = trainingCostThb(state);
  if (state.cashThb - fee < policies.cashReserveThb) return;
  const maxSkill = EMPLOYEE_SKILL_RANGE[1];
  const allSkills: SkillId[] = EMPLOYEE_SKILLS.map((s) => s.skillId);
  const eligible = staff
    .filter((e) => !isManager(state, e.employeeId) && allSkills.some((sk) => (e.skills[sk] ?? 0) < maxSkill))
    .sort((a, b) => skillPoints(a) - skillPoints(b));
  const pick = eligible[0];
  if (!pick) return;
  const skill = allSkills
    .filter((sk) => (pick.skills[sk] ?? 0) < maxSkill)
    .sort((a, b) => (pick.skills[a] ?? 0) - (pick.skills[b] ?? 0))[0];
  if (!skill) return;
  state.cashThb -= fee;
  state.branch.staffTrainingTodayThb = (state.branch.staffTrainingTodayThb ?? 0) + fee;
  pick.trainingDaysLeft = TRAINING_DAYS;
  pick.trainingSkill = skill;
  postLedger(state, { type: 'hr_trained', employeeId: pick.employeeId, branchId: state.branch.branchId, skill, costThb: fee });
  (log.trained ??= []).push({ name: pick.name, branchId: state.branch.branchId, skill, costThb: fee });
}

/** Operating profit of a branch from the most recent closing report, or null if not yet recorded (AUM2-CHG-183). */
function lastBranchOperatingProfitThb(state: GameState, branchId: string): number | null {
  const r = state.lastReport;
  if (!r) return null;
  if (r.branches) {
    const row = r.branches.find((b) => b.branchId === branchId);
    return row ? row.operatingProfitThb : null;
  }
  return r.operatingProfitThb;
}

/** Put the marketing policy into effect at the branch being looked at; hire a new influencer when the last one ended. */
function applyMarketingPolicy(state: GameState, log: DeptMorning | null): void {
  const p = state.branch.policy?.marketing;
  if (!p) return;
  applyMarketingSettings(state, {
    flyer: p.flyer,
    socialAds: p.socialAds,
    menuPromotion: p.menuPromotion && !isMenuClosed(state.branch, p.menuPromotion) ? p.menuPromotion : null,
    storeDiscountPct: p.storeDiscountPct,
    membership: p.membership,
    delivery: p.delivery,
  });
  if (!log || !p.influencer || marketingOf(state).influencerDaysLeft > 0) return;
  const policies = deptPoliciesOf(state);
  if (policies.marketingInfluencerOnlyProfitable) {
    const lastProfit = lastBranchOperatingProfitThb(state, state.branch.branchId);
    if (lastProfit == null || lastProfit <= 0) return;
  }
  const cost = influencerCostThb(state);
  if (state.cashThb - cost >= policies.cashReserveThb) {
    startInfluencer(state);
    log.influencers.push(state.branch.branchId);
  } else {
    log.influencerShort.push(state.branch.branchId);
  }
}

/**
 * Operations department morning work at the focused branch (AUM2-CHG-182 / CHG-183):
 * automatically buys and installs replacements for expired equipment (bookValueThb <= 0) and expired counters
 * when the branch policy allows it and spending stays at or above deptPolicies.cashReserveThb. Old expired equipment
 * is discarded directly (not moved to centralBag) while preserving pointId, shop40Placement, tablePlacement, and station duties.
 */
function runOperationsMorning(state: GameState, log: DeptMorning): void {
  if (state.branch.policy?.autoReplaceEquipment === false) return;
  const reserve = deptPoliciesOf(state).cashReserveThb;
  const branchId = state.branch.branchId;
  const expiredEq = state.branch.installedEquipment.filter((eq) => eq.installed && eq.bookValueThb <= 0);
  for (const old of expiredEq) {
    const model = getEquipment(old.equipmentId);
    if (state.cashThb - model.purchasePriceThb < reserve) {
      (log.replaceShort ??= []).push({ branchId, equipmentId: old.equipmentId });
      continue;
    }
    state.cashThb -= model.purchasePriceThb;
    const fresh: EquipmentInstance = {
      instanceId: takeId(state, 'eq'),
      equipmentId: old.equipmentId,
      originalPurchasePriceThb: model.purchasePriceThb,
      bookValueThb: model.purchasePriceThb,
      accumulatedDepreciationThb: 0,
      installed: true,
      pointId: old.pointId,
      ...(old.tablePlacement ? { tablePlacement: { ...old.tablePlacement } } : {}),
      ...(old.shop40Placement ? { shop40Placement: { ...old.shop40Placement } } : {}),
    };
    state.branch.installedEquipment = state.branch.installedEquipment.map((eq) => (eq.instanceId === old.instanceId ? fresh : eq));
    moveStationDuty(state.branch, old.instanceId, fresh);
    postLedger(state, { type: 'ops_equipment_replaced', branchId, equipmentId: old.equipmentId, costThb: model.purchasePriceThb });
    (log.replaced ??= []).push({ branchId, equipmentId: old.equipmentId, costThb: model.purchasePriceThb });
  }
  for (const counter of state.branch.shop40Counters ?? []) {
    if (counterBookValueThb(counter) > 0) continue;
    const price = counterPriceThb(counter.compact);
    const eqKey = counter.compact ? 'counter_compact' : 'counter_standard';
    if (state.cashThb - price < reserve) {
      (log.replaceShort ??= []).push({ branchId, equipmentId: eqKey });
      continue;
    }
    state.cashThb -= price;
    counter.originalPurchasePriceThb = price;
    counter.bookValueThb = price;
    counter.accumulatedDepreciationThb = 0;
    postLedger(state, { type: 'ops_equipment_replaced', branchId, equipmentId: eqKey, costThb: price });
    (log.replaced ??= []).push({ branchId, equipmentId: eqKey, costThb: price });
  }
}

/**
 * The departments' morning, on a state the caller owns (finishDay, after the day moves on). `wageBranchId` is the
 * branch whose wage request waits for the player's answer: HR answers it when it looks after that branch.
 * Order (AUM2-CHG-182): HR -> Marketing -> Operations -> Purchasing, each following company branch priority order.
 */
export function runDepartmentsMorning(state: GameState, wageBranchId: string | null): void {
  if (!state.company) return;
  ensurePolicies(state);
  const log = morningOf(state);
  const hrIds = coveredBranchIds(state, 'hr');
  const hr = new Set(hrIds);
  const home = state.branch.branchId;
  for (const id of hrIds) {
    focusBranch(state, id);
    hireToTarget(state, log);
    fillManager(state, log);
    hireManagerDirectly(state, log);
    hireToTarget(state, log);
    // Machines that lost their people take the branch's employees (bugfix D1).
    refillStations(state);
    autoTrainBranchStaff(state, log);
  }
  for (const id of coveredBranchIds(state, 'marketing')) {
    focusBranch(state, id);
    applyMarketingPolicy(state, log);
  }
  for (const id of coveredBranchIds(state, 'operations')) {
    focusBranch(state, id);
    runOperationsMorning(state, log);
  }
  // The wage request waiting for the player at a branch HR looks after: HR answers it by the policy.
  const req = state.events?.wageRequest;
  if (wageBranchId && hr.has(wageBranchId) && req && req.day === state.day) {
    focusBranch(state, wageBranchId);
    const emp = employeesOf(state).find((e) => e.employeeId === req.employeeId);
    if (emp) {
      const accept = hrAgrees(state, emp);
      const seen = state.events!.newsSeenDay;
      answerWageRequestIn(state, accept);
      state.events!.newsSeenDay = seen;
      if (state.events!.news) state.events!.news = { ...state.events!.news, items: state.events!.news.items.filter((n) => n.id !== 'wage_request') };
      log.wage.push({ name: emp.name, branchId: wageBranchId, accepted: accept });
    }
  }
  focusBranch(state, home);
  // Purchasing last, so it buys for the menus, staff, and equipment the morning left (AUM2-CHG-148 / CHG-182).
  runPurchasingMorning(state, log);
}

/** Wage requests at branches an employee manages: HR's rule where HR looks after the branch, the career's elsewhere. */
export function rollBranchWageRequests(state: GameState, ids: readonly string[], careerAccepts: boolean): void {
  const hr = new Set(coveredBranchIds(state, 'hr'));
  const home = state.branch.branchId;
  for (const id of ids) {
    focusBranch(state, id);
    if (hr.has(id)) {
      const log = morningOf(state);
      let decided: { name: string; accept: boolean } | null = null;
      rollManagedWageRequest(state, (emp) => {
        const accept = hrAgrees(state, emp);
        decided = { name: emp.name, accept };
        return accept;
      });
      const d = decided as { name: string; accept: boolean } | null;
      if (d) log.wage.push({ name: d.name, branchId: id, accepted: d.accept });
    } else {
      rollManagedWageRequest(state, careerAccepts);
    }
  }
  focusBranch(state, home);
}
