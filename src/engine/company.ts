// Company registration (AUM2-CHG-143, Aum 2026-12-03; design company-phase-design-v4 part 2): conditions, costs,
// the head office, the player as CEO, the one-time move of skill points, and the head office rent at month end.
import { admRentFactor } from './balanceCaps';
import { intlInvestedThb } from './intlEffects';
import { logisticsAssetsThb } from './logistics';
import { ensurePolicies } from './branchPolicy';
import {
  CAPITAL_INCREASE_FEE_PER_STEP_THB,
  CAPITAL_INCREASE_FEE_STEP_THB,
  CEO_MOVABLE_SKILLS,
  CEO_SALARY_STEP_THB,
  DIVIDEND_PCT_STEP,
  OWNER_LOAN_CAP_CAPITAL_RATIO,
  OWNER_TRANSFER_STEP_THB,
  COMPANY_ADVISOR_FEE_THB,
  COMPANY_CAPITAL_MIN_THB,
  COMPANY_CAPITAL_STEP_THB,
  COMPANY_MEMORANDUM_FEE,
  COMPANY_MIN_BRANCHES,
  COMPANY_MIN_LEVEL,
  COMPANY_REGISTRATION_FEE,
  COMPANY_SHARE_PAR_THB,
  INVESTOR_TRUST_DELTAS,
  OFFICE_DEPOSIT_MONTHS,
  OFFICE_MIN_SEATS,
  OFFICE_SEAT_RENT_PER_MONTH_THB,
  OFFICE_SEAT_STEP,
  OFFICE_SETUP_PER_SEAT_THB,
  debtStatusOf,
  type RegistrationFeeRate,
} from '../config';
import type { Branch, Company, GameState, LoanState, Traits } from '../state';
import { bagEquipmentBookValueThb, equipmentBookValueThb, inventoryBookValueThb } from './assets';
import { branchDepositThb } from './branchMove';
import { allBranches, branchCount, dayStarted } from './branches';
import { calendarDate, MONTH_DAYS, yearIndexOf } from './calendar';
import { addCofounders, checkCofounders, cofounderMoneyThb, type CofounderInput } from './cofounder';
import { businessTaxOwedThb, ceoSalaryCapThb, dividendWithholdingThb } from './tax';
import { pastDueTotalThb } from './debt';
import { adjustInvestorTrust, hasInvestorArchetype } from './hqDept';
import { depositAfterNeg } from './installation';
import { progressOf } from './level';
import { inflationMultiplier } from './inflation';
import { roundHalfUp } from './math';
import { PLAYER_PERSON_ID } from './staff';
import { applyCompanyMenu, companyMenuFromBranches } from './companyMenu';
import { managedUnitsAssetValueThb } from './rivals';
import { cloneState, postLedger, type Step } from './step';

/** The player holds the shares under this id. */
export const PLAYER_HOLDER_ID = 'player';

export type CompanyRefusal =
  | 'exists'
  | 'selling'
  | 'level'
  | 'branches'
  | 'overdue'
  | 'name'
  | 'capital'
  | 'seats'
  | 'cash'
  | 'cofounders';

export class CompanyError extends Error {
  constructor(public readonly code: CompanyRefusal | SkillMoveRefusal) {
    super(`Company action refused: ${code}`);
  }
}

/** Whether the player has founded a company and is its CEO. */
export function isCeo(state: GameState): boolean {
  return state.company != null;
}

/** A DBD fee: per step of capital (a part step counts as a whole one), kept between its lowest and highest amount. */
export function registrationFeeThb(rate: RegistrationFeeRate, capitalThb: number): number {
  const steps = Math.ceil(Math.max(0, capitalThb) / rate.stepThb);
  return Math.min(rate.maxThb, Math.max(rate.minThb, steps * rate.perStepThb));
}

/** Head office rent per month for a number of seats, after ADM (5% less per point) and conservative investor perk (-5%, AUM2-CHG-184). */
export function officeRentPerMonthThb(state: GameState, seats: number): number {
  const admFactor = admRentFactor(state);
  const raw = seats * OFFICE_SEAT_RENT_PER_MONTH_THB * admFactor * inflationMultiplier(state.day);
  return roundHalfUp(hasInvestorArchetype(state, 'conservative') ? raw * 0.95 : raw);
}

/** Head office deposit: 3 months of the rent before ADM, lowered by NEG like an Area deposit. */
export function officeDepositThb(state: GameState, seats: number): number {
  return depositAfterNeg(seats * OFFICE_SEAT_RENT_PER_MONTH_THB * OFFICE_DEPOSIT_MONTHS, state.traits.NEG ?? 0);
}

export interface RegistrationCost {
  memorandumFeeThb: number;
  registrationFeeThb: number;
  advisorFeeThb: number;
  officeDepositThb: number;
  officeEquipmentThb: number;
  /** Everything paid out at registration (the capital is not part of it). */
  paidThb: number;
  /** Cash the player needs: the capital plus everything paid. */
  cashNeededThb: number;
  rentPerMonthThb: number;
  shares: number;
}

/** What registering with this capital and this many head office seats costs (design part 2.2). */
export function registrationCost(state: GameState, capitalThb: number, seats: number): RegistrationCost {
  const memorandumFeeThb = registrationFeeThb(COMPANY_MEMORANDUM_FEE, capitalThb);
  const regFeeThb = registrationFeeThb(COMPANY_REGISTRATION_FEE, capitalThb);
  const deposit = officeDepositThb(state, seats);
  const equipment = seats * OFFICE_SETUP_PER_SEAT_THB;
  const paidThb = memorandumFeeThb + regFeeThb + COMPANY_ADVISOR_FEE_THB + deposit + equipment;
  return {
    memorandumFeeThb,
    registrationFeeThb: regFeeThb,
    advisorFeeThb: COMPANY_ADVISOR_FEE_THB,
    officeDepositThb: deposit,
    officeEquipmentThb: equipment,
    paidThb,
    cashNeededThb: capitalThb + paidThb,
    rentPerMonthThb: officeRentPerMonthThb(state, seats),
    shares: Math.floor(capitalThb / COMPANY_SHARE_PAR_THB),
  };
}

/** Cash needed for the smallest company: the lowest capital and the fewest seats. */
export function minimumCompanyCashThb(state: GameState): number {
  return registrationCost(state, COMPANY_CAPITAL_MIN_THB, OFFICE_MIN_SEATS).cashNeededThb;
}

export interface CompanyConditions {
  level: { ok: boolean; have: number; need: number };
  branches: { ok: boolean; have: number; need: number };
  cash: { ok: boolean; have: number; need: number };
  noOverdue: { ok: boolean };
  allMet: boolean;
}

/** The four conditions of registration and where the career stands on each (design part 2.1). */
export function companyConditions(state: GameState): CompanyConditions {
  const level = progressOf(state).level;
  const branches = branchCount(state);
  const need = minimumCompanyCashThb(state);
  const out = {
    level: { ok: level >= COMPANY_MIN_LEVEL, have: level, need: COMPANY_MIN_LEVEL },
    branches: { ok: branches >= COMPANY_MIN_BRANCHES, have: branches, need: COMPANY_MIN_BRANCHES },
    cash: { ok: state.cashThb >= need, have: state.cashThb, need },
    noOverdue: { ok: pastDueTotalThb(state) <= 0 },
  };
  return { ...out, allMet: out.level.ok && out.branches.ok && out.cash.ok && out.noOverdue.ok };
}

/** Branches the player manages now; they have no manager once the player becomes CEO. */
export function branchesLosingManager(state: GameState): Branch[] {
  return allBranches(state).filter((b) => b.manager === PLAYER_PERSON_ID || b.manager === undefined);
}

export interface FoundCompanyInput {
  name: string;
  capitalThb: number;
  seats: number;
  /** AUM2-CHG-227: co-founders, one per department (none = the player founds alone). */
  cofounders?: CofounderInput[];
}

/** Why the company cannot be registered with these choices now, or null. */
export function checkFoundCompany(state: GameState, input: FoundCompanyInput): CompanyRefusal | null {
  if (state.company) return 'exists';
  if (dayStarted(state)) return 'selling';
  const c = companyConditions(state);
  if (!c.level.ok) return 'level';
  if (!c.branches.ok) return 'branches';
  if (!c.noOverdue.ok) return 'overdue';
  if (input.name.trim() === '') return 'name';
  if (input.capitalThb < COMPANY_CAPITAL_MIN_THB || input.capitalThb % COMPANY_CAPITAL_STEP_THB !== 0) return 'capital';
  if (input.seats < OFFICE_MIN_SEATS || input.seats % OFFICE_SEAT_STEP !== 0) return 'seats';
  if (state.cashThb < ownerCashNeededThb(state, input)) return 'cash';
  if (input.cofounders && checkCofounders(state, input.cofounders)) return 'cofounders';
  return null;
}

/** Money the player pays at registration: the capital less what the co-founders put in, plus the fees (AUM2-CHG-233). */
export function ownerCashNeededThb(state: GameState, input: Pick<FoundCompanyInput, 'capitalThb' | 'seats' | 'cofounders'>): number {
  const cost = registrationCost(state, input.capitalThb, input.seats);
  const cofMoney = cofounderMoneyThb(cost.shares, COMPANY_SHARE_PAR_THB, input.cofounders ?? []);
  return input.capitalThb - cofMoney + cost.paidThb;
}

/**
 * Registers the company (design parts 2 and 3.2). The fees and the advisor are paid; the head office deposit and the
 * desks become the company's assets. The capital becomes the company's cash (GameState.cashThb) and the rest of the
 * cash is the owner's (Company.ownerCashThb). The player becomes CEO: they leave every manager's post and work at no branch, and the
 * one-time move of FOOD, SER and END points opens.
 */
export function foundCompany(input: GameState, choice: FoundCompanyInput): Step<RegistrationCost> {
  const refusal = checkFoundCompany(input, choice);
  if (refusal) throw new CompanyError(refusal);
  const state = cloneState(input);
  const cost = registrationCost(state, choice.capitalThb, choice.seats);
  // The capital becomes the company's cash; what is left after the costs stays the owner's (design 3.2, AUM2-CHG-144).
  // The co-founders' money is part of that capital, so the player puts in only the rest (AUM2-CHG-233).
  const ownerCashThb = state.cashThb - ownerCashNeededThb(state, choice);
  state.cashThb = choice.capitalThb;
  state.dayStartCashThb = state.cashThb;
  state.company = {
    name: choice.name.trim(),
    foundedDay: state.day,
    capitalThb: choice.capitalThb,
    shareParThb: COMPANY_SHARE_PAR_THB,
    shareholders: [{ holderId: PLAYER_HOLDER_ID, shares: cost.shares }],
    office: {
      seats: choice.seats,
      depositThb: cost.officeDepositThb,
      equipmentThb: cost.officeEquipmentThb,
    },
    skillMove: 'open',
    ownerCashThb,
    retainedEarningsThb: 0,
    ownerLoanThb: 0,
    ceoSalaryThb: 0,
    dividendPct: 0,
    lateFeeDueThb: 0,
    overdueDays: 0,
    // One recipe set for every branch from now on (design 5.6, AUM2-CHG-145).
    menu: companyMenuFromBranches(state),
    // Head office staff and the company value (AUM2-CHG-146).
    staff: [],
    salaryDueThb: 0,
    profitHistory: [],
    valuation: { day: state.day, netAssetsThb: 0, avgDailyProfitThb: 0, valueThb: 0 },
  };
  if (choice.cofounders && choice.cofounders.length > 0) addCofounders(state, choice.cofounders);
  applyCompanyMenu(state);
  // Every branch starts with a policy that matches what it does today (AUM2-CHG-147).
  ensurePolicies(state);
  // The first valuation on registration day is the company's net assets (Aum 2026-12-03).
  const netAssetsThb = companyNetAssetsThb(state);
  state.company.valuation = { day: state.day, netAssetsThb, avgDailyProfitThb: 0, valueThb: Math.max(0, netAssetsThb) };
  for (const b of branchesLosingManager(state)) b.manager = null;
  state.playerBranchId = null;
  postLedger(state, {
    type: 'company_founded',
    ownerCashThb,
    name: state.company.name,
    capitalThb: choice.capitalThb,
    seats: choice.seats,
    memorandumFeeThb: cost.memorandumFeeThb,
    registrationFeeThb: cost.registrationFeeThb,
    advisorFeeThb: cost.advisorFeeThb,
    cashOutThb: cost.paidThb,
    assetInThb: cost.officeDepositThb + cost.officeEquipmentThb,
  });
  return { state, result: cost };
}

/**
 * Head office rent due at the closing of `day`: the month's rent (after today's ADM) on the last day of each month. The
 * month the company was founded pays only for the days from the founding day on.
 */
export function officeRentDueThb(state: GameState, day: number): number {
  const company = state.company;
  if (!company) return 0;
  const d = calendarDate(day);
  const daysInMonth = MONTH_DAYS[d.month];
  if (d.dayOfMonth !== daysInMonth) return 0;
  const monthStart = day - daysInMonth + 1;
  const days = Math.min(daysInMonth, day - Math.max(monthStart, company.foundedDay) + 1);
  if (days <= 0) return 0;
  // Seats added this month pay from the next month (AUM2-CHG-146).
  const addedThisMonth = company.office.seatsAddedDay != null && company.office.seatsAddedDay >= monthStart ? company.office.seatsAdded ?? 0 : 0;
  return roundHalfUp((officeRentPerMonthThb(state, company.office.seats - addedThisMonth) * days) / daysInMonth);
}

export type SkillMoveRefusal = 'no_company' | 'move_done' | 'not_movable' | 'empty' | 'selling';

/** Why one point cannot be taken out of this skill now, or null (design part 3.6). */
export function checkMoveSkillPoint(state: GameState, trait: keyof Traits): SkillMoveRefusal | null {
  if (!state.company) return 'no_company';
  if (state.company.skillMove !== 'open') return 'move_done';
  if (!(CEO_MOVABLE_SKILLS as readonly string[]).includes(trait)) return 'not_movable';
  if (dayStarted(state)) return 'selling';
  if ((state.traits[trait] ?? 0) <= 0) return 'empty';
  return null;
}

/** Takes one point out of FOOD, SER or END and gives it back as a skill point to put anywhere. */
export function moveSkillPoint(input: GameState, trait: keyof Traits): Step<null> {
  const refusal = checkMoveSkillPoint(input, trait);
  if (refusal) throw new CompanyError(refusal);
  const state = cloneState(input);
  const p = progressOf(state);
  state.traits = { ...state.traits, [trait]: (state.traits[trait] ?? 0) - 1 };
  state.progress = { ...p, milestones: [...p.milestones], points: p.points + 1 };
  postLedger(state, { type: 'skill_move', trait, level: state.traits[trait] });
  return { state, result: null };
}

/** Ends the one-time move; from now on points only go into skills. */
export function finishSkillMove(input: GameState): Step<null> {
  if (!input.company) throw new CompanyError('no_company');
  if (input.company.skillMove !== 'open') throw new CompanyError('move_done');
  if (dayStarted(input)) throw new CompanyError('selling');
  const state = cloneState(input);
  state.company = { ...state.company!, skillMove: 'done' };
  postLedger(state, { type: 'skill_move_done' });
  return { state, result: null };
}

// ---------------------------------------------------------------------------------------------------------------
// Company money apart from the owner's (AUM2-CHG-144, design v4 part 3).

/** Whether this day is the last of its month (head office rent, CEO salary and dividends are paid at its closing). */
export function isMonthEnd(day: number): boolean {
  const d = calendarDate(day);
  return d.dayOfMonth === MONTH_DAYS[d.month];
}

/** What the company has past due: missed bank credit, emergency money and restructured debt payments, and its late fees. */
export function companyPastDueThb(state: GameState): number {
  const co = state.company;
  return (state.bankCredits ?? []).reduce((s, c) => s + c.pastDueThb, 0) + (co?.lateFeeDueThb ?? 0);
}

/** What the owner has past due on the guarantee debt (interest, principal and late fees). */
export function ownerPastDueThb(state: GameState): number {
  const loan = state.loan;
  return loan ? loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb : 0;
}

/** Everything the owner owes: the guarantee debt (principal, past-due interest, late fees) and the owner loan. */
export function ownerDebtThb(state: GameState): number {
  const loan = state.loan;
  return state.loanPrincipalThb + (loan?.pastDueInterestThb ?? 0) + (loan?.lateFeeDueThb ?? 0) + (state.company?.ownerLoanThb ?? 0);
}

/**
 * The company's net assets (design 4.1): its cash, stock and equipment at book value, Area deposits, the head office
 * deposit and desks and the owner loan it is owed, minus bank debts, its late fees and bills not yet paid.
 */
/** Book value across the business, before liabilities. */
export function businessGrossAssetsThb(state: GameState): number {
  const branches = allBranches(state);
  const stock = branches.reduce((s, b) => s + inventoryBookValueThb(b), 0);
  const equipment = branches.reduce((s, b) => s + equipmentBookValueThb(b), 0) + bagEquipmentBookValueThb(state);
  const deposits = branches.reduce((s, b) => s + (b.depositThb ?? branchDepositThb(state, b.branchId)), 0);
  const shopAssets = state.cashThb + stock + equipment + deposits;
  const co = state.company;
  if (!co) return shopAssets;
  return shopAssets + co.office.depositThb + co.office.equipmentThb +
    logisticsAssetsThb(state) + managedUnitsAssetValueThb(state) + co.ownerLoanThb + intlInvestedThb(state);
}

export function companyNetAssetsThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const bondsOwed = (co.stockMarket?.bonds ?? []).reduce((s, b) => s + b.principalThb + b.overdueThb, 0);
  const owed =
    (state.bankCredits ?? []).reduce((s, c) => s + c.balanceThb, 0) +
    bondsOwed +
    co.lateFeeDueThb +
    co.salaryDueThb +
    (state.unpaidExpensesThb ?? 0) +
    businessTaxOwedThb(state);
  return Math.round(businessGrossAssetsThb(state) - owed);
}

/** The share of the company the player holds (1 = 100%). */
export function ownerShare(company: Company): number {
  const total = company.shareholders.reduce((s, h) => s + h.shares, 0);
  const mine = company.shareholders.filter((h) => h.holderId === PLAYER_HOLDER_ID).reduce((s, h) => s + h.shares, 0);
  return total > 0 ? mine / total : 0;
}

export type OwnerMoneyRefusal =
  | 'no_company'
  | 'selling'
  | 'company_overdue'
  | 'salary_due'
  | 'not_sole_owner'
  | 'invalid_amount'
  | 'company_cash'
  | 'owner_loan_cap'
  | 'owner_cash'
  | 'no_owner_loan'
  | 'dividend_quarter'
  | 'ceo_salary_cap';

export class OwnerMoneyError extends Error {
  constructor(public readonly code: OwnerMoneyRefusal) {
    super(`Owner money refused: ${code}`);
  }
}

const validAmount = (amountThb: number, step: number) => Number.isInteger(amountThb) && amountThb > 0 && amountThb % step === 0;

/** Sets the CEO salary paid each month end (0 or more, in steps); takes effect from the next month end. */
export function setCeoSalary(input: GameState, amountThb: number): Step<null> {
  if (!input.company) throw new OwnerMoneyError('no_company');
  if (!Number.isInteger(amountThb) || amountThb < 0 || amountThb % CEO_SALARY_STEP_THB !== 0) throw new OwnerMoneyError('invalid_amount');
  if (amountThb > ceoSalaryCapThb(input)) throw new OwnerMoneyError('ceo_salary_cap');
  const state = cloneState(input);
  state.company = { ...state.company!, ceoSalaryThb: amountThb };
  return { state, result: null };
}

/** Calendar quarter key of a day: year × 4 + quarter (0 = Jan-Mar). */
function quarterKeyOfDay(day: number): number {
  return yearIndexOf(day) * 4 + Math.floor(calendarDate(day).month / 3);
}

/** Whether the dividend share can be changed now: once each calendar quarter (AUM2-CHG-225). */
export function canChangeDividendPct(state: GameState): boolean {
  const co = state.company;
  return co != null && co.dividendPctQuarterKey !== quarterKeyOfDay(state.day);
}

/** The first day of the next calendar quarter, when the dividend share can be changed again. */
export function nextDividendChangeDay(state: GameState): number {
  const key = quarterKeyOfDay(state.day);
  let d = state.day + 1;
  while (quarterKeyOfDay(d) === key) d += 1;
  return d;
}

/** Why the dividend share cannot be set to this %, or null. */
export function checkDividendPct(state: GameState, pct: number): OwnerMoneyRefusal | null {
  if (!state.company) return 'no_company';
  const steps = pct / DIVIDEND_PCT_STEP;
  if (!Number.isFinite(pct) || pct < 0 || pct > 100 || Math.abs(steps - Math.round(steps)) > 1e-9) return 'invalid_amount';
  if (pct === state.company.dividendPct) return 'invalid_amount';
  if (!canChangeDividendPct(state)) return 'dividend_quarter';
  return null;
}

/** Sets the share (%) of each month's net profit paid as dividend at month end; once a calendar quarter. */
export function setDividendPct(input: GameState, pct: number): Step<null> {
  const refusal = checkDividendPct(input, pct);
  if (refusal) throw new OwnerMoneyError(refusal);
  const state = cloneState(input);
  state.company = { ...state.company!, dividendPct: pct, dividendPctQuarterKey: quarterKeyOfDay(state.day) };
  return { state, result: null };
}

/** Dividend a month's net profit pays at this share (none for a loss), before the retained earnings and cash limits. */
export function dividendForProfitThb(monthProfitThb: number, pct: number): number {
  return monthProfitThb > 0 ? roundHalfUp((monthProfitThb * pct) / 100) : 0;
}

/** Maximum owner loan permitted: 50% of registered capital (AUM2-CHG-183). */
export function maxOwnerLoanThb(company: Company): number {
  return Math.floor(company.capitalThb * OWNER_LOAN_CAP_CAPITAL_RATIO);
}

/** Most the owner can withdraw now in whole steps, bounded by company cash and remaining owner-loan room (AUM2-CHG-183). */
export function withdrawMaxThb(state: GameState): number {
  const co = state.company;
  if (!co) return 0;
  const retained = Math.max(0, co.retainedEarningsThb);
  const loanRoom = Math.max(0, maxOwnerLoanThb(co) - co.ownerLoanThb);
  const cap = Math.min(state.cashThb, retained + loanRoom);
  return Math.max(0, Math.floor(cap / OWNER_TRANSFER_STEP_THB) * OWNER_TRANSFER_STEP_THB);
}

/** Why the owner cannot withdraw this amount now, or null (design 3.3.1 / AUM2-CHG-183). */
export function checkWithdraw(state: GameState, amountThb: number): OwnerMoneyRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (ownerShare(co) < 1) return 'not_sole_owner';
  if (co.salaryDueThb > 0) return 'salary_due';
  if (co.overdueDays > 0 || companyPastDueThb(state) > 0) return 'company_overdue';
  if (!validAmount(amountThb, OWNER_TRANSFER_STEP_THB)) return 'invalid_amount';
  if (amountThb > state.cashThb) return 'company_cash';
  const split = withdrawalSplit(state, amountThb);
  if (split.ownerLoanThb > 0 && co.ownerLoanThb + split.ownerLoanThb > maxOwnerLoanThb(co)) return 'owner_loan_cap';
  return null;
}

export interface Withdrawal {
  dividendThb: number;
  ownerLoanThb: number;
}

/** How a withdrawal splits: up to the retained earnings it is a dividend, the rest is money the owner borrows. */
export function withdrawalSplit(state: GameState, amountThb: number): Withdrawal {
  const dividendThb = Math.min(amountThb, Math.max(0, state.company?.retainedEarningsThb ?? 0));
  return { dividendThb, ownerLoanThb: amountThb - dividendThb };
}

/** The owner takes money from the company into their own (design 3.3.1). */
export function withdrawFromCompany(input: GameState, amountThb: number): Step<Withdrawal> {
  const refusal = checkWithdraw(input, amountThb);
  if (refusal) throw new OwnerMoneyError(refusal);
  const state = cloneState(input);
  const split = withdrawalSplit(state, amountThb);
  const co = state.company!;
  state.cashThb -= amountThb;
  // AUM2-CHG-225: the part taken from retained earnings is a dividend, 10% withheld as tax.
  const whtThb = dividendWithholdingThb(split.dividendThb);
  state.company = {
    ...co,
    ownerCashThb: co.ownerCashThb + amountThb - whtThb,
    retainedEarningsThb: co.retainedEarningsThb - split.dividendThb,
    ownerLoanThb: co.ownerLoanThb + split.ownerLoanThb,
  };
  if (split.ownerLoanThb > 0) {
    adjustInvestorTrust(state.company, () => INVESTOR_TRUST_DELTAS.ownerLoanBorrow);
  }
  postLedger(state, { type: 'owner_withdrawal', amountThb, dividendThb: split.dividendThb, ownerLoanThb: split.ownerLoanThb, taxThb: whtThb });
  return { state, result: split };
}

/** Why the owner cannot pay back this much of the owner loan now, or null. */
export function checkRepayOwnerLoan(state: GameState, amountThb: number): OwnerMoneyRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (co.ownerLoanThb <= 0) return 'no_owner_loan';
  if (!Number.isInteger(amountThb) || amountThb <= 0 || amountThb > co.ownerLoanThb) return 'invalid_amount';
  if (amountThb > co.ownerCashThb) return 'owner_cash';
  return null;
}

/** The owner pays back money borrowed from the company, from their own cash. */
export function repayOwnerLoan(input: GameState, amountThb: number): Step<null> {
  const refusal = checkRepayOwnerLoan(input, amountThb);
  if (refusal) throw new OwnerMoneyError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  state.cashThb += amountThb;
  state.company = { ...co, ownerCashThb: co.ownerCashThb - amountThb, ownerLoanThb: co.ownerLoanThb - amountThb };
  postLedger(state, { type: 'owner_loan_repaid', amountThb });
  return { state, result: null };
}

/** Fee for registering more capital (design 3.4): 500 baht for each 100,000 added. */
export function capitalIncreaseFeeThb(amountThb: number): number {
  return Math.ceil(Math.max(0, amountThb) / CAPITAL_INCREASE_FEE_STEP_THB) * CAPITAL_INCREASE_FEE_PER_STEP_THB;
}

/** Why the owner cannot add this much capital now, or null: steps of 100,000, the owner pays it and the fee. */
export function checkAddCapital(state: GameState, amountThb: number): OwnerMoneyRefusal | null {
  const co = state.company;
  if (!co) return 'no_company';
  if (dayStarted(state)) return 'selling';
  if (!validAmount(amountThb, COMPANY_CAPITAL_STEP_THB)) return 'invalid_amount';
  if (amountThb + capitalIncreaseFeeThb(amountThb) > co.ownerCashThb) return 'owner_cash';
  return null;
}

/** The owner puts more capital into the company: new shares at par, the fee paid from the owner's cash. */
export function addCapital(input: GameState, amountThb: number): Step<{ feeThb: number; shares: number }> {
  const refusal = checkAddCapital(input, amountThb);
  if (refusal) throw new OwnerMoneyError(refusal);
  const state = cloneState(input);
  const co = state.company!;
  const feeThb = capitalIncreaseFeeThb(amountThb);
  const shares = Math.floor(amountThb / co.shareParThb);
  state.cashThb += amountThb;
  state.company = {
    ...co,
    ownerCashThb: co.ownerCashThb - amountThb - feeThb,
    capitalThb: co.capitalThb + amountThb,
    shareholders: co.shareholders.map((h) => (h.holderId === PLAYER_HOLDER_ID ? { ...h, shares: h.shares + shares } : h)),
  };
  if (state.company.takeoverNotice && ownerShare(state.company) >= 0.5) {
    state.company.takeoverNotice = null;
    postLedger(state, { type: 'takeover_cancelled', ownerSharePct: Math.round(ownerShare(state.company) * 1000) / 10 });
  }
  postLedger(state, { type: 'capital_increase', amountThb, feeThb, shares });
  return { state, result: { feeThb, shares } };
}

/**
 * Money the company pays the owner (CEO salary, dividend). While the owner's guarantee debt is bad debt the bank takes
 * it first for what is past due (interest, late fees, then principal) until that is cleared (Aum, design 3.5); the rest
 * reaches the owner's cash. Changes state and loan in place (finishDay works on its own clone). Returns what the bank took.
 */
export function payOwnerIncome(state: GameState, loan: LoanState, amountThb: number): number {
  const co = state.company!;
  let left = amountThb;
  let taken = 0;
  if (debtStatusOf(loan.overdueDays ?? 0) === 'bad_debt') {
    const take = (due: number) => {
      const paid = Math.min(left, due);
      left -= paid;
      taken += paid;
      return paid;
    };
    loan.pastDueInterestThb -= take(loan.pastDueInterestThb);
    loan.lateFeeDueThb -= take(loan.lateFeeDueThb);
    const principal = take(loan.pastDuePrincipalThb);
    loan.pastDuePrincipalThb -= principal;
    state.loanPrincipalThb -= principal;
  }
  co.ownerCashThb += left;
  return taken;
}
