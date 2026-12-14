// Character level system (AUM2-CHG-142, Aum 2026-12-03): the numbers live in data/progression.json.
import progressionData from '../../data/progression.json';

export const START_LEVEL: number = progressionData.startLevel;
/** Highest level any skill can reach (file 01 Trait Scale 0–10). */
export const TRAIT_CAP: number = progressionData.traitCap;
/** EXP to go from level L to L + 1: base × L below `fromLevel`, baseFromLevel × L from it on (Aum: harder from Lv. 20). */
export const EXP_PER_LEVEL_BASE: number = progressionData.expPerLevel.base;
export const EXP_PER_LEVEL_FROM_LEVEL: number = progressionData.expPerLevel.fromLevel;
export const EXP_PER_LEVEL_BASE_FROM_LEVEL: number = progressionData.expPerLevel.baseFromLevel;
/** EXP of a closing: a flat amount when the player's branch sold today, plus salesFactor × √(units sold, all branches). */
export const EXP_PLAYER_BRANCH_OPEN: number = progressionData.dailyExp.playerBranchOpen;
export const EXP_SALES_FACTOR: number = progressionData.dailyExp.salesFactor;
export type MilestoneId = 'first_profit' | 'first_employee' | 'all_points_filled' | 'all_staff_slots_filled';
/** First-time goals, once per career, in the order they are checked. */
export const EXP_MILESTONES: readonly { id: MilestoneId; exp: number }[] = progressionData.milestones as { id: MilestoneId; exp: number }[];
/** EXP for each new branch, at most one branch per closing. */
export const EXP_NEW_BRANCH: number = progressionData.newBranchExp;
/** After registration (AUM2-CHG-150, design v4 7.2 / 7.3): daily EXP from the company's profit and company goals. */
export const COMPANY_EXP_OPERATING: number = progressionData.companyExp.operating;
export const COMPANY_EXP_PROFIT_FACTOR: number = progressionData.companyExp.profitFactor;
export const COMPANY_EXP_PROFIT_ROOT: number = progressionData.companyExp.profitRoot;
export interface CompanyGoal {
  id: string;
  exp: number;
  /** Reached at this many branches. */
  branches?: number;
  /** Reached when a calendar month's company profit is at least this much. */
  monthProfitThb?: number;
}
export const COMPANY_GOALS: readonly CompanyGoal[] = progressionData.companyExp.goals;
/** A skill level that needs a character level first (Aum: 7 needs Lv. 10, then +5 per step). */
export const SKILL_LEVEL_GATES: readonly { traitLevel: number; minLevel: number }[] = progressionData.skillLevelGates;
