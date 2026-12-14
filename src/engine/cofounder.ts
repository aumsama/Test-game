// Co-founders (AUM2-CHG-227, Aum 2026-12-13): chosen at company founding, each one directs a head office department.
// They buy shares at par with their own money, out of the registered capital that the player chose (1-10% each, at most 49% together), sit with the shareholders (board vote by
// trust, dividends), work as a level-3 head office person of their department at double salary, never quit on morale,
// and leave the post when their trust reaches 0 or the player removes them (trust -20). Shares stay theirs either way.
import { payWithTenureThb } from './inflation';
import { COFOUNDER_RULES, HQ_DEPARTMENTS, HQ_MORALE, HQ_SALARY_BASE_THB, HQ_SALARY_PER_LEVEL_THB, type GenderId, type HqDepartmentId } from '../config';
import type { Company, GameState, HqStaff, Investor } from '../state';
import { dayStarted } from './branches';
import { cloneState, postLedger, type Step } from './step';

export interface CofounderInput {
  gender: GenderId;
  /** Full-body character, e.g. "Female-03"; not the player's and not another co-founder's. */
  appearanceId: string;
  firstName: string;
  lastName: string;
  department: HqDepartmentId;
  /** Share of all shares after founding, whole % from 1 to 10. */
  sharePct: number;
}

export type CofounderRefusal = 'cofounder_count' | 'cofounder_department' | 'cofounder_character' | 'cofounder_name' | 'cofounder_share';

export function cofounderTitle(department: HqDepartmentId): string {
  return COFOUNDER_RULES.titles[department] ?? '';
}

/** Why this set of co-founders is not allowed, or null. */
export function checkCofounders(state: GameState, list: readonly CofounderInput[]): CofounderRefusal | null {
  if (list.length > HQ_DEPARTMENTS.length) return 'cofounder_count';
  const depts = new Set<string>();
  const looks = new Set<string>([state.player?.portraitId ?? '']);
  let total = 0;
  for (const c of list) {
    if (!HQ_DEPARTMENTS.includes(c.department) || depts.has(c.department)) return 'cofounder_department';
    depts.add(c.department);
    if (!c.appearanceId || looks.has(c.appearanceId)) return 'cofounder_character';
    looks.add(c.appearanceId);
    if (c.firstName.trim() === '' || c.lastName.trim() === '') return 'cofounder_name';
    const r = COFOUNDER_RULES;
    if (!Number.isInteger(c.sharePct) || c.sharePct < r.sharePctMin || c.sharePct > r.sharePctMax) return 'cofounder_share';
    total += c.sharePct;
  }
  return total > COFOUNDER_RULES.totalSharePctMax ? 'cofounder_share' : null;
}

/** Shares each co-founder buys: their % of all the shares the registered capital is cut into (the capital does not grow). */
export function cofounderShares(totalShares: number, list: readonly Pick<CofounderInput, 'sharePct'>[]): number[] {
  return list.map((c) => Math.round((totalShares * c.sharePct) / 100));
}

/** Money the co-founders put in together (shares at par); it is part of the registered capital, not on top of it. */
export function cofounderMoneyThb(totalShares: number, parThb: number, list: readonly Pick<CofounderInput, 'sharePct'>[]): number {
  return cofounderShares(totalShares, list).reduce((s, n) => s + n * parThb, 0);
}

/** At founding: each co-founder buys shares, joins the shareholders and directs their department. */
export function addCofounders(state: GameState, list: readonly CofounderInput[]): void {
  const co = state.company!;
  const totalShares = co.shareholders.find((h) => h.holderId === 'player')?.shares ?? 0;
  const shares = cofounderShares(totalShares, list);
  list.forEach((c, i) => {
    const investorId = `cofounder_${c.department}`;
    const name = `${c.firstName.trim()} ${c.lastName.trim()}`;
    const paidThb = shares[i] * co.shareParThb;
    const investor: Investor = {
      investorId,
      name,
      gender: c.gender,
      portraitId: c.appearanceId,
      archetype: 'cofounder',
      shares: shares[i],
      investedThb: paidThb,
      joinedDay: state.day,
      trust: COFOUNDER_RULES.startTrust,
      cofounder: { department: c.department },
    };
    const staff: HqStaff = {
      staffId: investorId,
      name,
      gender: c.gender,
      portraitId: c.appearanceId,
      department: c.department,
      level: COFOUNDER_RULES.startLevel,
      morale: HQ_MORALE.start,
      hiredDay: state.day,
      cofounderId: investorId,
    };
    co.investors = [...(co.investors ?? []), investor];
    co.shareholders = [...co.shareholders, { holderId: investorId, shares: shares[i] }];
    co.staff = [...co.staff, staff];
    // The co-founder's money is part of the registered capital: the player's shares shrink by what they bought.
    co.shareholders = co.shareholders.map((h) => (h.holderId === 'player' ? { ...h, shares: h.shares - shares[i] } : h));
    postLedger(state, { type: 'cofounder_joined', investorId, department: c.department, shares: shares[i], amountThb: paidThb });
  });
}

/** Monthly salary of a head office person on `day` (inflation of the base day and the raise for years of service, AUM2-CHG-231): a co-founder director earns double. */
export function hqStaffSalaryThb(s: Pick<HqStaff, 'level' | 'cofounderId' | 'payBaseDay'> & { hiredDay?: number }, day = 1): number {
  const base = HQ_SALARY_BASE_THB + HQ_SALARY_PER_LEVEL_THB * (s.level - 1);
  return payWithTenureThb(base * (s.cofounderId ? COFOUNDER_RULES.salaryMultiplier : 1), day, s.hiredDay, s.payBaseDay);
}

export function cofounderOf(co: Company, staff: HqStaff): Investor | undefined {
  return staff.cofounderId ? (co.investors ?? []).find((i) => i.investorId === staff.cofounderId) : undefined;
}

export type RemoveCofounderRefusal = 'no_company' | 'selling' | 'not_cofounder';

export function checkRemoveCofounder(state: GameState, staffId: string): RemoveCofounderRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  const s = co.staff.find((x) => x.staffId === staffId);
  if (!s?.cofounderId) return 'not_cofounder';
  return null;
}

function leavePost(co: Company, staffId: string, day: number, trustDelta: number): HqStaff | undefined {
  const s = co.staff.find((x) => x.staffId === staffId);
  if (!s) return undefined;
  co.staff = co.staff.filter((x) => x.staffId !== staffId);
  co.investors = (co.investors ?? []).map((inv) =>
    inv.investorId === s.cofounderId
      ? { ...inv, trust: Math.max(0, inv.trust + trustDelta), cofounder: { ...(inv.cofounder ?? { department: s.department }), leftRoleDay: day } }
      : inv,
  );
  return s;
}

/** The player removes a co-founder from their post: trust -20, the shares stay theirs, they cannot come back to a post. */
export function removeCofounderFromRole(input: GameState, staffId: string): Step<null> {
  const refusal = checkRemoveCofounder(input, staffId);
  if (refusal) throw new Error(`Remove co-founder refused: ${refusal}`);
  const state = cloneState(input);
  const s = leavePost(state.company!, staffId, state.day, -COFOUNDER_RULES.removeFromRoleTrustPenalty);
  postLedger(state, { type: 'cofounder_removed', staffId, department: s?.department });
  return { state, result: null };
}

/** Daily closing: a co-founder whose trust reached 0 leaves the post. Returns their names. */
export function closeCofounderDay(state: GameState): string[] {
  const co = state.company;
  if (!co) return [];
  const left: string[] = [];
  for (const s of [...co.staff]) {
    if (!s.cofounderId) continue;
    const inv = cofounderOf(co, s);
    if (inv && inv.trust <= 0) {
      leavePost(co, s.staffId, state.day, 0);
      left.push(s.name);
      postLedger(state, { type: 'cofounder_left', staffId: s.staffId, department: s.department });
    }
  }
  return left;
}
