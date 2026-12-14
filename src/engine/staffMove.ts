import { MORALE } from '../config';
import type { GameState, ManagerWageRule, WaitingEmployee } from '../state';
import { branchIdsInOrder, branchView, dayStarted, findBranch, focusBranch } from './branches';
import { addMorale, advanceTrainingOf, dropFromStations, dropPeopleFromStations, employeeById, employeeSlotsOpen, employeeSlotsUsed, isManager, StaffError } from './staff';
import { cloneState, type Step } from './step';

/**
 * Staff across branches (AUM2-CHG-136, multi-branch design §6): moving an employee to another branch, the career's
 * list of employees waiting for a branch, and the rule employee managers follow for wage requests.
 */

/** Why a person cannot join this branch now, or null. */
export type JoinRefusal = 'day_running' | 'unknown_branch' | 'same_branch' | 'no_slot';

/** Whether the branch has a free employee slot (its own Shop Upgrade level counts). */
export function branchHasFreeSlot(state: GameState, branchId: string): boolean {
  const view = branchView(state, branchId);
  return employeeSlotsUsed(view) < employeeSlotsOpen(view);
}

/** Why this employee of the branch being looked at cannot move to that branch now, or null. */
export function checkMoveEmployee(state: GameState, employeeId: string, toBranchId: string): JoinRefusal | 'no_employee' | null {
  if (!employeeById(state, employeeId)) return 'no_employee';
  if (dayStarted(state)) return 'day_running';
  if (!findBranch(state, toBranchId)) return 'unknown_branch';
  if (toBranchId === state.branch.branchId) return 'same_branch';
  if (!branchHasFreeSlot(state, toBranchId)) return 'no_slot';
  return null;
}

/**
 * Move an employee of the branch being looked at to another branch, before the shops open; free, and they work there
 * the same day. Their machine duties here are cleared; training, morale, wage raises and the day's bonus go with them.
 * A manager who moves leaves this branch without a manager (the screen asks first) and is an ordinary employee there.
 */
export function moveEmployee(input: GameState, employeeId: string, toBranchId: string): Step<{ leftWithoutManager: boolean }> {
  const refusal = checkMoveEmployee(input, employeeId, toBranchId);
  if (refusal === 'no_employee') throw new StaffError('no_employee');
  if (refusal) throw new Error(refusal);
  const state = cloneState(input);
  const e = employeeById(state, employeeId)!;
  const wasManager = isManager(state, employeeId);
  state.branch.employees = (state.branch.employees ?? []).filter((x) => x.employeeId !== employeeId);
  dropFromStations(state, employeeId);
  if (wasManager) state.branch.manager = null;
  const to = findBranch(state, toBranchId)!;
  to.employees = [...(to.employees ?? []), e];
  return { state, result: { leftWithoutManager: wasManager } };
}

// ---------- Waiting for a branch ----------

export function waitingStaffOf(state: GameState): readonly WaitingEmployee[] {
  return state.waitingStaff ?? [];
}

/** Days this person has been waiting (0 on the day they started). */
export function daysWaiting(state: GameState, e: WaitingEmployee): number {
  return Math.max(0, state.day - e.waitingSince);
}

/**
 * Put every employee of a branch on the waiting list (used when a branch closes, design §7). The branch keeps no
 * manager who is an employee and no machine duties for them. The state must be a copy the caller owns.
 */
export function sendBranchStaffToWaiting(state: GameState, branchId: string): void {
  sendEmployeesToWaiting(state, branchId, (findBranch(state, branchId)?.employees ?? []).map((e) => e.employeeId));
}

/**
 * Put some employees of a branch on the waiting list (a move to a smaller shop with fewer staff slots, AUM2-CHG-156;
 * a closed branch sends everyone). The state must be a copy the caller owns.
 */
export function sendEmployeesToWaiting(state: GameState, branchId: string, employeeIds: readonly string[]): void {
  const branch = findBranch(state, branchId);
  if (!branch || !branch.employees || branch.employees.length === 0) return;
  const ids = new Set(employeeIds);
  const moved = branch.employees.filter((e) => ids.has(e.employeeId)).map((e) => ({ ...e, waitingSince: state.day }));
  if (moved.length === 0) return;
  branch.employees = branch.employees.filter((e) => !ids.has(e.employeeId));
  if (branch.manager && ids.has(branch.manager)) branch.manager = null;
  dropPeopleFromStations(branch, ids);
  state.waitingStaff = [...waitingStaffOf(state), ...moved];
}

/** Why this waiting person cannot be sent to that branch now, or null. */
export function checkSendWaiting(state: GameState, employeeId: string, toBranchId: string): JoinRefusal | 'no_employee' | null {
  if (!waitingStaffOf(state).some((e) => e.employeeId === employeeId)) return 'no_employee';
  if (dayStarted(state)) return 'day_running';
  if (!findBranch(state, toBranchId)) return 'unknown_branch';
  if (!branchHasFreeSlot(state, toBranchId)) return 'no_slot';
  return null;
}

/** ส่งเข้าสาขา: a waiting person joins a branch with a free slot, before the shops open, and works there the same day. */
export function sendWaitingToBranch(input: GameState, employeeId: string, toBranchId: string): Step<null> {
  const refusal = checkSendWaiting(input, employeeId, toBranchId);
  if (refusal === 'no_employee') throw new StaffError('no_employee');
  if (refusal) throw new Error(refusal);
  const state = cloneState(input);
  const list = waitingStaffOf(state);
  const { waitingSince: _since, ...employee } = list.find((e) => e.employeeId === employeeId)!;
  state.waitingStaff = list.filter((e) => e.employeeId !== employeeId);
  const to = findBranch(state, toBranchId)!;
  to.employees = [...(to.employees ?? []), employee];
  return { state, result: null };
}

/** ให้ออก: let a waiting person go; free, like letting an employee go. */
export function letWaitingGo(input: GameState, employeeId: string): Step<null> {
  if (!waitingStaffOf(input).some((e) => e.employeeId === employeeId)) throw new StaffError('no_employee');
  const state = cloneState(input);
  state.waitingStaff = waitingStaffOf(state).filter((e) => e.employeeId !== employeeId);
  return { state, result: null };
}

/**
 * Daily Closing for the waiting list: training already paid for goes on, morale falls by 2, and anyone at 0 quits.
 * No wage is paid. Returns the names of those who quit. The state must be a copy the caller owns.
 */
export function closeWaitingDay(state: GameState): string[] {
  const list = state.waitingStaff;
  if (!list || list.length === 0) return [];
  const quit: string[] = [];
  for (const e of list) {
    advanceTrainingOf(e);
    addMorale(e, MORALE.waitingDay);
    if (e.morale <= 0) quit.push(e.name);
  }
  state.waitingStaff = list.filter((e) => e.morale > 0);
  return quit;
}

// ---------- Wage rule for branches with an employee manager ----------

export function managerWageRuleOf(state: GameState): ManagerWageRule {
  return state.managerWageRule ?? 'accept';
}

/** Choose what employee managers do with wage requests: always agree (the default) or never agree. */
export function setManagerWageRule(input: GameState, rule: ManagerWageRule): Step<null> {
  if (managerWageRuleOf(input) === rule) return { state: input, result: null };
  const state = cloneState(input);
  state.managerWageRule = rule;
  return { state, result: null };
}

/** Branch ids other than `skipId` whose manager is an employee, in branch-number order. */
export function employeeManagedBranchIds(state: GameState, skipId: string): string[] {
  return branchIdsInOrder(state).filter((id) => {
    if (id === skipId) return false;
    const b = findBranch(state, id)!;
    return b.manager != null && (b.employees ?? []).some((e) => e.employeeId === b.manager);
  });
}

/** Runs `fn` with each listed branch brought forward, then brings back the branch that was being looked at. */
export function withEachBranch(state: GameState, ids: readonly string[], fn: () => void): void {
  if (ids.length === 0) return;
  const home = state.branch.branchId;
  for (const id of ids) {
    focusBranch(state, id);
    fn();
  }
  focusBranch(state, home);
}
