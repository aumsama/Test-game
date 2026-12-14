// Employee and manager system (AUM2-CHG-125, Aum 2026-12-01): the numbers live in data/staff.json.
import staffData from '../../data/staff.json';

export type GenderId = 'male' | 'female';
export type SkillId = 'cook' | 'service' | 'manage';
export type TraitKey = 'FOOD' | 'SER' | 'OPS';

/** Pictures of the player characters (assets/characters/); employees and head office staff have their own faces (assets/staff/). */
export const CHARACTER_COUNT: Readonly<Record<GenderId, number>> = { male: 21, female: 10 };

export const EMPLOYEE_CANDIDATES_PER_DAY: number = staffData.candidatesPerDay;
/**
 * Hourly wage (AUM2-CHG-224, Aum 2026-12-13): a base per hour plus a step per skill point, for the hours the shop is
 * open; hours past the regular day are paid at the overtime multiplier. Paid at Daily Closing on each day the employee
 * worked or was in training (a training day counts its own hours). A manager who is an employee also gets the
 * manager allowance per day.
 */
export const EMPLOYEE_HOURLY_WAGE = staffData.hourlyWage as {
  baseHourlyThb: number;
  perSkillPointHourlyThb: number;
  regularHoursPerDay: number;
  overtimeMultiplier: number;
  trainingDayHours: number;
};
/** Lowest day wage: a 0-point employee for one regular day (used as the floor of the wage-request limit). */
export const EMPLOYEE_BASE_WAGE_THB: number = EMPLOYEE_HOURLY_WAGE.baseHourlyThb * EMPLOYEE_HOURLY_WAGE.regularHoursPerDay;
export const MANAGER_ALLOWANCE_THB: number = staffData.managerAllowanceThb;
/** Training: the employee picks one skill to raise by 1; it costs money and days away from work (wage still paid). */
export const TRAINING_COST_THB: number = staffData.trainingCostThb;
export const TRAINING_DAYS: number = staffData.trainingDays;
/** How many of the three skills a candidate has (random). */
export const EMPLOYEE_SKILL_COUNT_RANGE: readonly [number, number] = staffData.skillCountRange as [number, number];
/** One-off bonus the player can give once a day. */
export const EMPLOYEE_BONUS_THB: number = staffData.bonusThb;
export const EMPLOYEE_SKILL_RANGE: readonly [number, number] = staffData.skillValueRange as [number, number];

/** Which player trait each employee skill adds to (cook → FOOD, service → SER, manage → OPS). */
export const EMPLOYEE_SKILLS: readonly { skillId: SkillId; trait: TraitKey }[] = staffData.skills as { skillId: SkillId; trait: TraitKey }[];

/** Morale numbers: start, cap, the level that gives full skill, and each daily event. */
export const MORALE = staffData.morale as {
  start: number;
  max: number;
  fullSkillAt: number;
  wagePaid: number;
  profitDay: number;
  bonus: number;
  restDay: number;
  /** Each Daily Closing an employee spends waiting for a branch (AUM2-CHG-136). */
  waitingDay: number;
  noShow: number;
  stockOut: number;
  stockOutShareOfOrders: [number, number];
};

