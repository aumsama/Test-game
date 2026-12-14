// Employee and manager system (AUM2-CHG-125, Aum 2026-12-01 and 2026-12-02).
// Employees are hired from three daily candidates into employee slots (one open at the start, one more for each Shop
// Upgrade level bought). One of them, or the player, is the manager. Everyone works the machines they are assigned,
// adds skill to the shop, is paid by skill, and keeps a morale that starts at 50, moves with daily events and quits at 0.
import { isSickToday } from './events';
import {
  EMPLOYEE_BONUS_THB,
  EMPLOYEE_CANDIDATES_PER_DAY,
  EMPLOYEE_SKILL_COUNT_RANGE,
  EMPLOYEE_SKILL_RANGE,
  EMPLOYEE_SKILLS,
  EMPLOYEE_HOURLY_WAGE,
  getEquipment,
  MANAGER_ALLOWANCE_THB,
  MAX_STATIONS_PER_OPERATOR,
  MORALE,
  operatorGroupOf,
  shopSizeOf,
  TRAINING_COST_THB,
  TRAINING_DAYS,
  TRAIT_POWER_PER_POINT,
  type SkillId,
} from '../config';
import type { Branch, Employee, EquipmentInstance, GameState, Traits } from '../state';
import { mixSeed } from './demand';
import { inflatedThb, payWithTenureThb } from './inflation';
import { roundHalfUp } from './math';
import { createRng } from './rng';
import { hrHireStartMorale } from './hqDept';
import { newStaffIdentity, peopleById, takenIdentities } from './staffIdentity';
import { cloneState, postLedger, type Step } from './step';
import { allBranches, branchCount, branchNumber, dayStarted, FIRST_BRANCH_ID, playerBranchIdOf, playerWorksHere } from './branches';
import type { Crew } from './production';

/** The player, as a person who can run machines. */
export const PLAYER_PERSON_ID = 'player';

/** Legacy saves have no manager field: the player has always run the shop, so they count as the manager. */
export function hasManager(branch: Pick<Branch, 'manager'>): boolean {
  return branch.manager !== null;
}

export function employeesOf(state: GameState): readonly Employee[] {
  return state.branch.employees ?? [];
}

export function employeeById(state: GameState, employeeId: string): Employee | null {
  return employeesOf(state).find((e) => e.employeeId === employeeId) ?? null;
}

/** Whether this employee is the shop's manager. */
export function isManager(state: GameState, employeeId: string): boolean {
  return state.branch.manager === employeeId;
}

/** The manager when an employee holds the post; null when the player or nobody does. */
export function managerEmployee(state: GameState): Employee | null {
  const id = state.branch.manager;
  return id && id !== PLAYER_PERSON_ID ? employeeById(state, id) : null;
}

/**
 * The manager's LEAD points (AUM2-CHG-130): the player's own LEAD when the player runs the shop, the employee manager's
 * บริหารงาน level when an employee does. Without a manager (or without anyone to lead) it is 0 where it is used.
 */
export function leadPointsOf(state: GameState): number {
  const id = state.branch.manager;
  if (id === null) return 0;
  if (id === undefined || id === PLAYER_PERSON_ID) return Math.max(0, state.traits.LEAD ?? 0);
  return employeeById(state, id)?.skills.manage ?? 0;
}

/** Training fee after LEAD: 5% less per point, in whole baht. */
export function trainingCostThb(state: GameState): number {
  return roundHalfUp(TRAINING_COST_THB * Math.max(0, 1 - leadPointsOf(state) * TRAIT_POWER_PER_POINT));
}

/** Skill points an employee has in total. */
export function skillPoints(e: Employee): number {
  return Object.values(e.skills).reduce<number>((sum, v) => sum + (v ?? 0), 0);
}

/**
 * Wage per hour (AUM2-CHG-224): 40 baht plus 5 baht for every skill point, with the inflation of the hire day and the
 * raise for the years of service on `day` (AUM2-CHG-229, AUM2-CHG-231).
 */
export function hourlyWageOf(e: Employee, day = 1): number {
  return payWithTenureThb(EMPLOYEE_HOURLY_WAGE.baseHourlyThb + EMPLOYEE_HOURLY_WAGE.perSkillPointHourlyThb * skillPoints(e), day, e.hiredDay);
}

/** Pay for a number of hours at an hourly rate: the regular hours as they are, the hours past them at 1.5x (rounded). */
export function hoursPayThb(hourlyThb: number, hours: number): number {
  const h = Math.max(0, hours);
  const regular = Math.min(h, EMPLOYEE_HOURLY_WAGE.regularHoursPerDay);
  const overtime = h - regular;
  return hourlyThb * regular + roundHalfUp(hourlyThb * EMPLOYEE_HOURLY_WAGE.overtimeMultiplier * overtime);
}

/** Overtime part of a day's pay at an hourly rate. */
export function overtimePayThb(hourlyThb: number, hours: number): number {
  return hoursPayThb(hourlyThb, hours) - hourlyThb * Math.min(Math.max(0, hours), EMPLOYEE_HOURLY_WAGE.regularHoursPerDay);
}

/**
 * Hours the branch being looked at is open today: today's opening once the shop has opened, otherwise its saved
 * schedule; a regular day when there is neither.
 */
export function shopHoursToday(state: GameState): number {
  const t = state.today;
  if (t) return Math.max(0, t.closeHour - t.openHour);
  const s = state.branch.schedule;
  return s ? Math.max(0, s.close - s.open) : EMPLOYEE_HOURLY_WAGE.regularHoursPerDay;
}

/** Hours an employee is paid for today: the training day's hours while in training, else the shop's hours. */
export function paidHoursOf(state: GameState, e: Employee): number {
  return isTraining(e) ? EMPLOYEE_HOURLY_WAGE.trainingDayHours : shopHoursToday(state);
}

/**
 * Wage per day (AUM2-CHG-224): hourly pay for the paid hours with overtime, plus the manager allowance and raises
 * agreed on wage requests (both per day). `hours` defaults to today's paid hours.
 */
export function wageOf(state: GameState, e: Employee, hours: number = paidHoursOf(state, e)): number {
  return (
    hoursPayThb(hourlyWageOf(e, state.day), hours) + (isManager(state, e.employeeId) ? inflatedThb(MANAGER_ALLOWANCE_THB, state.day) : 0) + (e.wageRaiseThb ?? 0)
  );
}

/** Employee slots of a branch by its shop size: 2 / 4 / 6 / 9 for 10 / 20 / 40 / 80 m² (Aum, 2026-12-05, AUM2-CHG-155). */
export function employeeSlotsOfBranch(branch: Branch): number {
  return shopSizeOf(branch.marketArea?.shopSizeSqm).employeeSlots;
}

/** Employee slots of the branch being looked at (the manager is not counted). */
export function employeeSlotsOpen(state: GameState): number {
  return employeeSlotsOfBranch(state.branch);
}

/** Slots in use: everyone hired except the manager, who has the manager's post instead. */
export function employeeSlotsUsed(state: GameState): number {
  return employeesOf(state).filter((e) => !isManager(state, e.employeeId)).length;
}

export function isTraining(e: Employee): boolean {
  return (e.trainingDaysLeft ?? 0) > 0;
}

/**
 * Whether the employee works today. Before the shop opens it is the morning check: unpaid bills carried from closing
 * (the game's "cash below zero", since cash itself never drops under 0) keep employees at home, and someone in
 * training is away. After the shop has opened, the decision made at opening stands.
 */
export function employeeWorks(state: GameState, e: Employee): boolean {
  if (isTraining(e)) return false;
  if (state.today) return state.today.employeesCame?.[e.employeeId] === true;
  // Off sick today (AUM2-CHG-131).
  if (isSickToday(state, e.employeeId)) return false;
  return !((state.unpaidExpensesThb ?? 0) > 0);
}

export function workingEmployees(state: GameState): Employee[] {
  return employeesOf(state).filter((e) => employeeWorks(state, e));
}

/** Machines that need people: installed equipment of a group with an operator limit, in installation order. */
export function stationUnits(branch: Branch): EquipmentInstance[] {
  return branch.installedEquipment.filter((eq) => {
    if (!eq.installed || eq.bookValueThb <= 0) return false;
    return operatorGroupOf(getEquipment(eq.equipmentId).family) in MAX_STATIONS_PER_OPERATOR;
  });
}

/**
 * The people at each machine when the crew is placed automatically: in order the player, the manager, then the other
 * employees, each taking machines up to the limit of the machine's group (S05 takes two people).
 */
export function autoStations(state: GameState): Record<string, string[]> {
  const manager = state.branch.manager;
  const people = [
    // The player only works the machines of the branch where they work (AUM2-CHG-135).
    ...(playerWorksHere(state) ? [PLAYER_PERSON_ID] : []),
    ...employeesOf(state).filter((e) => e.employeeId === manager).map((e) => e.employeeId),
    ...employeesOf(state).filter((e) => e.employeeId !== manager).map((e) => e.employeeId),
  ];
  const load = new Map<string, number>();
  const out: Record<string, string[]> = {};
  for (const eq of stationUnits(state.branch)) {
    const model = getEquipment(eq.equipmentId);
    const group = operatorGroupOf(model.family);
    const limit = MAX_STATIONS_PER_OPERATOR[group] ?? 1;
    const need = model.operatorsPerUnit ?? 1;
    const free = people.filter((id) => (load.get(`${group}:${id}`) ?? 0) < limit);
    // A unit built for more people (S05) still runs with one, at part capacity (Aum 2026-12-02).
    out[eq.instanceId] = free.slice(0, need);
    for (const id of out[eq.instanceId]) load.set(`${group}:${id}`, (load.get(`${group}:${id}`) ?? 0) + 1);
  }
  return out;
}

/** The assigned duties as the player set them, or the automatic placement while the player has set none. */
export function stationsOf(state: GameState): Record<string, string[]> {
  return state.branch.stations ?? autoStations(state);
}

function personWorks(state: GameState, personId: string): boolean {
  if (personId === PLAYER_PERSON_ID) return playerWorksHere(state);
  const e = employeeById(state, personId);
  return e != null && employeeWorks(state, e);
}

/** Machines nobody works (explicit duties only): they stay idle until someone is assigned. */
export function unstaffedStations(state: GameState): EquipmentInstance[] {
  if (!state.branch.stations) return [];
  const stations = state.branch.stations;
  return stationUnits(state.branch).filter((eq) => (stations[eq.instanceId] ?? []).length === 0);
}

/** The machines one person runs. */
export function stationsOfPerson(state: GameState, personId: string): EquipmentInstance[] {
  const stations = stationsOf(state);
  return stationUnits(state.branch).filter((eq) => (stations[eq.instanceId] ?? []).includes(personId));
}

/**
 * Who is at work for the machines: a head count while the crew is placed automatically, the working people at each
 * machine once the player has assigned duties.
 */
export function operatorCountOf(state: GameState): Crew {
  if (!state.branch.stations) return (playerWorksHere(state) ? 1 : 0) + workingEmployees(state).length;
  const crew = new Map<string, string[]>();
  for (const [instanceId, people] of Object.entries(state.branch.stations)) {
    crew.set(instanceId, people.filter((id) => personWorks(state, id)));
  }
  return crew;
}

/** Share of an employee's skill that counts: full at morale 50 and above, in proportion below it. */
export function moraleFactor(morale: number): number {
  return Math.max(0, Math.min(1, morale / MORALE.fullSkillAt));
}

/**
 * Traits the shop works with today. Each skill that working employees have is averaged with the player's trait,
 * one share each (cook → FOOD, service → SER, manage → OPS); a skill nobody working has leaves the player's trait alone.
 * At a branch where the player does not work (AUM2-CHG-135) the player's FOOD and SER do not count: those two come
 * from the working employees alone, and are 0 when nobody working has the skill. The player's other traits count at
 * every branch.
 */
export function effectiveTraits(state: GameState): Traits {
  const out = { ...state.traits };
  const here = playerWorksHere(state);
  if (!here) {
    out.FOOD = 0;
    out.SER = 0;
  }
  const working = workingEmployees(state);
  if (working.length === 0) return out;
  for (const { skillId, trait } of EMPLOYEE_SKILLS) {
    const values = working.filter((e) => e.skills[skillId] != null).map((e) => (e.skills[skillId] ?? 0) * moraleFactor(e.morale));
    if (values.length === 0) continue;
    const sum = values.reduce((a, b) => a + b, 0);
    const playerShare = here || (trait !== 'FOOD' && trait !== 'SER');
    out[trait] = playerShare ? (state.traits[trait] + sum) / (1 + values.length) : sum / values.length;
  }
  return out;
}

const NAME_SEED = 0xe111;
/** Face and name draw from their own numbers, so a hired person keeping theirs leaves the skills as they were. */
const FACE_SEED = 0xfa5e;

/**
 * The people looking for work this morning: new faces every day, the same ones for the same save and day.
 * Each has a face from the shop-staff pictures, a name that fits it, and one to three of the skills at 1–3.
 */
export const BRANCH_REROLL_MAX_PER_DAY = 3;
export const BRANCH_REROLL_COST_THB = 500;

function branchRerollCount(state: GameState): number {
  const r = state.branch.staffReroll;
  return r && r.day === state.day ? r.count : 0;
}

/** How many candidate rerolls remain today for the current branch (0–3). */
export function branchRerollsLeft(state: GameState): number {
  return Math.max(0, BRANCH_REROLL_MAX_PER_DAY - branchRerollCount(state));
}

/**
 * The people looking for work this morning: new faces every day, the same ones for the same save and day (and reroll round).
 * Each has a face from the shop-staff pictures, a name that fits it, and one to three of the skills at 1–3.
 */
export function employeeCandidates(state: GameState): Employee[] {
  const [lo, hi] = EMPLOYEE_SKILL_RANGE;
  const [minSkills, maxSkills] = EMPLOYEE_SKILL_COUNT_RANGE;
  const out: Employee[] = [];
  // Each branch has its own three people every day (Aum, 2026-12-02: they live in different places); branch 1 keeps
  // the faces it always had.
  const n = branchNumber(state.branch.branchId);
  const own = state.branch.branchId !== FIRST_BRANCH_ID;
  const reroll = branchRerollCount(state);
  const people = peopleById(state);
  const taken = takenIdentities(state);
  for (let i = 0; i < EMPLOYEE_CANDIDATES_PER_DAY; i++) {
    const baseSeed = own ? mixSeed(state.gameSeed, state.day, NAME_SEED, i, n, 0xb4a) : mixSeed(state.gameSeed, state.day, NAME_SEED, i);
    const seed = reroll > 0 ? mixSeed(baseSeed, 0x7e7011, reroll) : baseSeed;
    const rng = createRng(seed);
    const suffix = reroll > 0 ? `_r${reroll}` : '';
    const employeeId = own ? `emp_b${n}_${state.day}_${i + 1}${suffix}` : `emp_${state.day}_${i + 1}${suffix}`;
    // A face from the shop-staff set and a name to match (Aum 2026-12-06); someone already hired keeps theirs.
    const { name, gender, portraitId } = people.get(employeeId) ?? newStaffIdentity(createRng(mixSeed(seed, FACE_SEED)), 'store', taken);
    const count = rng.int(minSkills, maxSkills);
    const kinds = EMPLOYEE_SKILLS.map((s) => s.skillId);
    const skills: Partial<Record<SkillId, number>> = {};
    for (let k = 0; k < count; k++) {
      const left = kinds.filter((s) => !(s in skills));
      skills[left[rng.int(0, left.length - 1)]] = rng.int(lo, hi);
    }
    out.push({
      employeeId,
      name,
      gender,
      portraitId,
      skills,
      morale: hrHireStartMorale(state),
      hiredDay: state.day,
    });
  }
  return out;
}

/** Today's candidates not yet hired in any branch or waiting pool (AUM2-CHG-182). */
export function availableEmployeeCandidates(state: GameState): Employee[] {
  const hired = new Set<string>();
  for (const b of allBranches(state)) for (const e of b.employees ?? []) hired.add(e.employeeId);
  for (const e of state.waitingStaff ?? []) hired.add(e.employeeId);
  return employeeCandidates(state).filter((c) => !hired.has(c.employeeId));
}

export type StaffRefusal =
  | 'shop_open'
  | 'no_slot'
  | 'no_employee'
  | 'unknown_candidate'
  | 'already_hired'
  | 'bonus_given'
  | 'insufficient_cash'
  | 'manager_taken'
  | 'is_manager'
  | 'in_training'
  | 'skill_maxed'
  | 'unknown_machine'
  | 'ceo'
  | 'reroll_limit';

export class StaffError extends Error {
  constructor(public readonly code: StaffRefusal) {
    super(`Staff action refused: ${code}`);
  }
}

export function checkRerollBranchCandidates(state: GameState): StaffRefusal | null {
  if (state.today) return 'shop_open';
  if (branchRerollCount(state) >= BRANCH_REROLL_MAX_PER_DAY) return 'reroll_limit';
  if (state.cashThb < BRANCH_REROLL_COST_THB) return 'insufficient_cash';
  return null;
}

/** Post a fresh recruitment ad for this branch: 500 THB, up to 3 times/day before shop opens (AUM2-CHG-182). */
export function rerollBranchCandidates(input: GameState): Step<Employee[]> {
  const refusal = checkRerollBranchCandidates(input);
  if (refusal) throw new StaffError(refusal);
  const state = cloneState(input);
  const nextCount = branchRerollCount(state) + 1;
  state.cashThb -= BRANCH_REROLL_COST_THB;
  state.branch.staffReroll = { day: state.day, count: nextCount };
  postLedger(state, { type: 'branch_candidates_reroll', branchId: state.branch.branchId, count: nextCount, cashOutThb: BRANCH_REROLL_COST_THB });
  return { state, result: availableEmployeeCandidates(state) };
}

/** Why hiring is not possible now, or null. */
export function checkHire(state: GameState): StaffRefusal | null {
  if (state.today) return 'shop_open';
  if (employeeSlotsUsed(state) >= employeeSlotsOpen(state)) return 'no_slot';
  return null;
}

/** Hire one of this morning's candidates: free, before the shop opens, into a free employee slot. */
export function hireEmployee(input: GameState, employeeId: string): Step<Employee> {
  const refusal = checkHire(input);
  if (refusal) throw new StaffError(refusal);
  // Hired anywhere in the career (AUM2-CHG-136): a person moved to another branch or waiting for one is not hired twice.
  if (allBranches(input).some((b) => b.employees?.some((e) => e.employeeId === employeeId)) || input.waitingStaff?.some((e) => e.employeeId === employeeId)) {
    throw new StaffError('already_hired');
  }
  const pick = employeeCandidates(input).find((c) => c.employeeId === employeeId);
  if (!pick) throw new StaffError('unknown_candidate');
  const state = cloneState(input);
  state.branch.employees = [...employeesOf(state), pick];
  return { state, result: pick };
}

/** Take a person off every machine of the branch being looked at. */
export function dropFromStations(state: GameState, personId: string): void {
  dropPeopleFromStations(state.branch, new Set([personId]));
}

/** Take people off every machine of a branch; the machines they leave are marked for HR to fill (bugfix D1). */
export function dropPeopleFromStations(branch: Branch, personIds: ReadonlySet<string>): void {
  const stations = branch.stations;
  if (!stations) return;
  for (const id of Object.keys(stations)) {
    const left = stations[id].filter((p) => !personIds.has(p));
    if (left.length === stations[id].length) continue;
    stations[id] = left;
    if (!(branch.vacatedStations ?? []).includes(id)) branch.vacatedStations = [...(branch.vacatedStations ?? []), id];
  }
}

/**
 * HR fills the machines of the branch being looked at that lost their people (bugfix D1, Aum 2026-12-09): people who
 * are no longer here (a player who became CEO, someone who left) come off the list, and machines marked as left empty
 * take employees of the branch who are not in training, those running the fewest machines first, within each group's
 * limit per person and the people each machine takes. A machine the player left empty on purpose stays empty.
 * Returns the machines that got someone.
 */
export function refillStations(state: GameState): string[] {
  const branch = state.branch;
  const stations = branch.stations;
  if (!stations) return [];
  const here = new Set(employeesOf(state).map((e) => e.employeeId));
  if (playerWorksHere(state)) here.add(PLAYER_PERSON_ID);
  const units = stationUnits(branch);
  const vacated = new Set((branch.vacatedStations ?? []).filter((id) => units.some((u) => u.instanceId === id)));
  for (const u of units) {
    const list = stations[u.instanceId] ?? [];
    const keep = list.filter((p) => here.has(p));
    if (keep.length !== list.length) {
      stations[u.instanceId] = keep;
      vacated.add(u.instanceId);
    }
  }
  const groupOf = (u: EquipmentInstance) => operatorGroupOf(getEquipment(u.equipmentId).family);
  const load = (p: string, group?: string) =>
    units.filter((u) => (group == null || groupOf(u) === group) && (stations[u.instanceId] ?? []).includes(p)).length;
  const people = employeesOf(state).filter((e) => !isTraining(e)).map((e) => e.employeeId);
  const filled: string[] = [];
  for (const u of units) {
    if (!vacated.has(u.instanceId)) continue;
    const model = getEquipment(u.equipmentId);
    const group = groupOf(u);
    const limit = MAX_STATIONS_PER_OPERATOR[group] ?? 1;
    const need = model.operatorsPerUnit ?? 1;
    const list = (stations[u.instanceId] ??= []);
    while (list.length < need) {
      const pick = people
        .filter((p) => !list.includes(p) && load(p, group) < limit)
        .sort((a, b) => load(a) - load(b))[0];
      if (!pick) break;
      list.push(pick);
      if (!filled.includes(u.instanceId)) filled.push(u.instanceId);
    }
    if (list.length >= need) vacated.delete(u.instanceId);
  }
  if (vacated.size > 0) branch.vacatedStations = [...vacated];
  else delete branch.vacatedStations;
  return filled;
}

/**
 * Assign newly hired or waiting-pulled employees to understaffed machines when a branch uses explicit station duties
 * (AUM2-CHG-182). Respects operatorsPerUnit and MAX_STATIONS_PER_OPERATOR; skips trainees.
 */
export function assignNewStaffToStations(state: GameState, newEmployeeIds: readonly string[]): void {
  const branch = state.branch;
  const stations = branch.stations;
  if (!stations || newEmployeeIds.length === 0) return;
  const units = stationUnits(branch);
  const vacated = new Set(branch.vacatedStations ?? []);
  const groupOf = (u: EquipmentInstance) => operatorGroupOf(getEquipment(u.equipmentId).family);
  const load = (p: string, group?: string) =>
    units.filter((u) => (group == null || groupOf(u) === group) && (stations[u.instanceId] ?? []).includes(p)).length;
  const ready = newEmployeeIds.filter((id) => {
    const emp = employeeById(state, id);
    return emp != null && !isTraining(emp);
  });
  for (const personId of ready) {
    for (const u of units) {
      const existing = stations[u.instanceId];
      // A machine the player explicitly left empty stays empty unless it lost its operator (bugfix D1).
      if (existing != null && existing.length === 0 && !vacated.has(u.instanceId)) continue;
      const model = getEquipment(u.equipmentId);
      const group = groupOf(u);
      const limit = MAX_STATIONS_PER_OPERATOR[group] ?? 1;
      const need = model.operatorsPerUnit ?? 1;
      const list = (stations[u.instanceId] ??= []);
      if (list.length >= need || list.includes(personId)) continue;
      if (load(personId, group) >= limit) continue;
      list.push(personId);
    }
  }
}

/**
 * Keep the duty list in step with the machines (bugfix A6, 2026-12-08): the machine `oldInstanceId` has left the
 * branch, so its entry goes. When `next` replaced it at the same point, the people who ran the old machine move to the
 * new one as far as its group allows (each person's limit of machines in the group, and the people the new machine
 * takes); anyone who cannot move waits for the player to assign them. Branches placed automatically are left alone.
 */
export function moveStationDuty(branch: Branch, oldInstanceId: string, next: EquipmentInstance | null): void {
  const stations = branch.stations;
  if (!stations) return;
  const people = stations[oldInstanceId] ?? [];
  delete stations[oldInstanceId];
  if (!next) return;
  const units = stationUnits(branch);
  if (!units.some((u) => u.instanceId === next.instanceId)) return;
  const model = getEquipment(next.equipmentId);
  const group = operatorGroupOf(model.family);
  const limit = MAX_STATIONS_PER_OPERATOR[group] ?? 1;
  const need = model.operatorsPerUnit ?? 1;
  const load = (personId: string) =>
    units.filter(
      (u) => u.instanceId !== next.instanceId && operatorGroupOf(getEquipment(u.equipmentId).family) === group && (stations[u.instanceId] ?? []).includes(personId),
    ).length;
  stations[next.instanceId] = people.filter((p) => load(p) < limit).slice(0, need);
}

/** Let an employee go before the shop opens; free (Aum, 2026-12-01). The manager must be replaced first. */
export function fireEmployee(input: GameState, employeeId: string): Step<null> {
  if (input.today) throw new StaffError('shop_open');
  if (!employeeById(input, employeeId)) throw new StaffError('no_employee');
  if (isManager(input, employeeId)) throw new StaffError('is_manager');
  const state = cloneState(input);
  state.branch.employees = employeesOf(state).filter((e) => e.employeeId !== employeeId);
  dropFromStations(state, employeeId);
  return { state, result: null };
}

/**
 * The branch whose manager's post the player would leave by taking this branch's (AUM2-CHG-135), or null. The player
 * runs one branch at a time.
 */
export function playerManagedElsewhere(state: GameState): Branch | null {
  return allBranches(state).find((b) => b.branchId !== state.branch.branchId && b.manager === PLAYER_PERSON_ID) ?? null;
}

/**
 * Why the player cannot take this branch's manager's post now, or null. An employee who holds the post goes back to an
 * ordinary employee slot, so the post is refused when every slot is taken (bugfix B1, 2026-12-08).
 */
export function checkAssignPlayerManager(state: GameState): StaffRefusal | null {
  if (dayStarted(state)) return 'shop_open';
  // A CEO runs no shop (AUM2-CHG-143).
  if (state.company) return 'ceo';
  if (state.branch.manager === PLAYER_PERSON_ID && playerWorksHere(state)) return 'manager_taken';
  const manager = state.branch.manager;
  const employeeManager = manager != null && manager !== PLAYER_PERSON_ID && employeeById(state, manager) != null;
  if (employeeManager && employeeSlotsUsed(state) + 1 > employeeSlotsOpen(state)) return 'no_slot';
  return null;
}

/**
 * Put the player in the manager slot; an employee who held it goes back to being an ordinary employee. With more
 * than one branch the player moves here to work (AUM2-CHG-135): a branch they managed before is left without a manager.
 */
export function assignPlayerManager(input: GameState): Step<null> {
  const refusal = checkAssignPlayerManager(input);
  if (refusal) throw new StaffError(refusal);
  const state = cloneState(input);
  state.branch.manager = PLAYER_PERSON_ID;
  if (branchCount(state) > 1) {
    for (const b of state.otherBranches ?? []) if (b.manager === PLAYER_PERSON_ID) b.manager = null;
  }
  // A player at no branch (theirs closed, AUM2-CHG-137) starts working here, even with one branch left.
  if (playerBranchIdOf(state) !== state.branch.branchId && (branchCount(state) > 1 || state.playerBranchId === null)) {
    state.playerBranchId = state.branch.branchId;
  }
  return { state, result: null };
}

/** Appoint an employee as manager (they stop using an employee slot); the earlier manager is an ordinary employee. */
export function appointManager(input: GameState, employeeId: string): Step<null> {
  if (input.today) throw new StaffError('shop_open');
  const e = employeeById(input, employeeId);
  if (!e) throw new StaffError('no_employee');
  if (isManager(input, employeeId)) throw new StaffError('manager_taken');
  if (isTraining(e)) throw new StaffError('in_training');
  const state = cloneState(input);
  state.branch.manager = employeeId;
  return { state, result: null };
}

/** Why training this employee in this skill is not possible now, or null. */
export function checkTraining(state: GameState, employeeId: string, skillId: SkillId): StaffRefusal | null {
  const e = employeeById(state, employeeId);
  if (!e) return 'no_employee';
  if (state.today) return 'shop_open';
  if (isTraining(e)) return 'in_training';
  if (isManager(state, employeeId)) return 'is_manager';
  if ((e.skills[skillId] ?? 0) >= EMPLOYEE_SKILL_RANGE[1]) return 'skill_maxed';
  if (state.cashThb < trainingCostThb(state)) return 'insufficient_cash';
  return null;
}

/**
 * Send an employee to train one skill (Aum, 2026-12-02): the training fee is paid now, the employee is away for
 * TRAINING_DAYS days while the wage is still paid every day, and the skill rises by 1 (a missing skill starts at 1)
 * when the last day closes. The manager cannot train; the shop needs them.
 */
export function trainEmployee(input: GameState, employeeId: string, skillId: SkillId): Step<null> {
  const refusal = checkTraining(input, employeeId, skillId);
  if (refusal) throw new StaffError(refusal);
  const state = cloneState(input);
  const e = employeeById(state, employeeId)!;
  const fee = trainingCostThb(state);
  state.cashThb -= fee;
  state.branch.staffTrainingTodayThb = (state.branch.staffTrainingTodayThb ?? 0) + fee;
  e.trainingDaysLeft = TRAINING_DAYS;
  e.trainingSkill = skillId;
  return { state, result: null };
}

/** The bonus can be given once a day to each employee, from cash. */
export function checkBonus(state: GameState, employeeId: string): StaffRefusal | null {
  const e = employeeById(state, employeeId);
  if (!e) return 'no_employee';
  if (e.bonusDay === state.day) return 'bonus_given';
  if (state.cashThb < EMPLOYEE_BONUS_THB) return 'insufficient_cash';
  return null;
}

/** Give the day's bonus: cash out now, morale +1; it shows in today's Daily Summary. */
export function giveEmployeeBonus(input: GameState, employeeId: string): Step<null> {
  const refusal = checkBonus(input, employeeId);
  if (refusal) throw new StaffError(refusal);
  const state = cloneState(input);
  state.cashThb -= EMPLOYEE_BONUS_THB;
  state.branch.staffBonusTodayThb = (state.branch.staffBonusTodayThb ?? 0) + EMPLOYEE_BONUS_THB;
  const e = employeeById(state, employeeId)!;
  e.bonusDay = state.day;
  addMorale(e, MORALE.bonus);
  return { state, result: null };
}

/** Change an employee's morale within 0–100 (the caller handles quitting at 0). */
export function addMorale(e: Employee, delta: number): void {
  e.morale = Math.max(0, Math.min(MORALE.max, e.morale + delta));
}

/** At 0 morale an employee quits at once (a quitting manager leaves the post empty). Returns true when that happened. */
export function quitIfSpent(state: GameState, employeeId: string): boolean {
  const e = employeeById(state, employeeId);
  if (!e || e.morale > 0) return false;
  state.branch.employees = employeesOf(state).filter((x) => x.employeeId !== employeeId);
  dropFromStations(state, employeeId);
  if (state.branch.manager === employeeId) state.branch.manager = null;
  return true;
}

/**
 * Set the machines a person runs (before the shop opens). The first time duties are set, today's automatic
 * placement is written down for every machine, so from then on a machine without people stays idle. Machines that
 * need more people than assigned stay idle too.
 */
export function setStations(input: GameState, personId: string, instanceIds: readonly string[]): Step<null> {
  if (input.today) throw new StaffError('shop_open');
  if (personId !== PLAYER_PERSON_ID && !employeeById(input, personId)) throw new StaffError('no_employee');
  const units = stationUnits(input.branch);
  if (instanceIds.some((id) => !units.some((u) => u.instanceId === id))) throw new StaffError('unknown_machine');
  const state = cloneState(input);
  const stations = { ...stationsOf(state) };
  for (const u of units) {
    const others = (stations[u.instanceId] ?? []).filter((p) => p !== personId);
    stations[u.instanceId] = instanceIds.includes(u.instanceId) ? [...others, personId] : others;
  }
  // A machine that needs fewer people than are on it keeps the newest ones.
  for (const u of units) {
    const need = getEquipment(u.equipmentId).operatorsPerUnit ?? 1;
    if (stations[u.instanceId].length > need) stations[u.instanceId] = stations[u.instanceId].slice(-need);
  }
  state.branch.stations = stations;
  // The player has looked at the duties: machines left empty now are their choice (bugfix D1).
  delete state.branch.vacatedStations;
  return { state, result: null };
}

/** Training: tick one day for everyone training and finish those whose days are done. Returns the finished skills. */
export function advanceTraining(state: GameState): Record<string, SkillId> {
  const finished: Record<string, SkillId> = {};
  for (const e of employeesOf(state)) {
    const skill = advanceTrainingOf(e);
    if (skill) finished[e.employeeId] = skill;
  }
  return finished;
}

/** One day of training for one person; returns the skill that rose when the training ended today. */
export function advanceTrainingOf(e: Employee): SkillId | null {
  if (!isTraining(e)) return null;
  e.trainingDaysLeft = (e.trainingDaysLeft ?? 0) - 1;
  if (e.trainingDaysLeft <= 0 && e.trainingSkill) {
    const skill = e.trainingSkill;
    e.skills[skill] = Math.min(EMPLOYEE_SKILL_RANGE[1], (e.skills[skill] ?? 0) + 1);
    delete e.trainingDaysLeft;
    delete e.trainingSkill;
    return skill;
  }
  return null;
}
