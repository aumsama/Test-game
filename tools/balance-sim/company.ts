// The standard player as a company owner (scenarios C and D). The company is built from the scenario B career: the
// player registers as soon as the game allows, the owner then puts in outside money as capital (the "starting money"
// Aum approved) so the company reaches its size at once, and the head office is staffed to cover every branch.
import { HQ_HIRING_DEPARTMENTS, type HqDepartmentId } from '../../src/config';
import { PROVINCES } from '../../src/engine/marketAreas';
import {
  accountingCapacity,
  activeRegions,
  addCapital,
  addOfficeSeats,
  addTruck,
  availableHqCandidates,
  branchIdsInOrder,
  branchesPerTruckInRegion,
  checkAddSeats,
  checkRerollHqCandidates,
  companyConditions,
  foundCompany,
  pendingIncidentOf,
  incidentPreview,
  resolveIncident,
  setCeoSalary,
  findBranch,
  effectiveBranchStockTargets,
  policyStockKeys,
  setBranchPolicy,
  registrationCost,
  hireHqStaff,
  hqStaffOf,
  logisticsOf,
  logisticsRegionOf,
  logisticsStaffOf,
  regionGap,
  rentWarehouse,
  rerollHqCandidates,
  researchCapacity,
  setDeptPolicies,
  setLogisticsRegions,
  logisticsRegionsOf,
} from '../../src/engine';
import type { GameState } from '../../src/state';
import { newLog, newShop, playDay, type SimLog } from './player';

export const COMPANY_NAME = 'บริษัทจำลอง';
/** Registered capital at registration, in baht (less when cash does not cover it). */
export const START_CAPITAL_THB = 2_000_000;
/** Monthly CEO salary: covers the owner's own starting-loan payments (about 2,740 baht a day). */
export const CEO_SALARY_THB = 100_000;
/** Owner's own money kept for loan payments until the first salary. */
const OWNER_BUFFER_THB = 100_000;

/** Plays scenario B's career until every registration condition is met; returns the morning of that day. */
export function careerUntilCompany(businessTypeId: string, seed: number, maxDays = 2000): { state: GameState; log: SimLog } {
  let { state, notes } = newShop(businessTypeId, seed);
  const log = newLog(notes);
  for (let d = 0; d < maxDays; d++) {
    if (companyConditions(state).allMet) return { state, log };
    state = playDay(state, log, { targetBranches: 5, seed });
  }
  throw new Error(`no company after ${maxDays} days`);
}

/** Registers the company with START_CAPITAL_THB and 10 seats. */
export function registerCompany(input: GameState, log: SimLog): GameState {
  let capital = START_CAPITAL_THB;
  while (capital > 1_000_000 && registrationCost(input, capital, 10).cashNeededThb > input.cashThb) capital -= 100_000;
  const s = foundCompany(input, { name: COMPANY_NAME, capitalThb: capital, seats: 10 }).state;
  log.notes.push(`วัน ${s.day}: ตั้งบริษัท ทุนจดทะเบียน ${capital.toLocaleString('en-US')} บาท ที่นั่งสำนักงาน 10 ที่`);
  return s;
}

/** Outside money the owner brings in and puts into the company as new capital (counted separately in the report). */
export function injectCapital(input: GameState, log: SimLog, amountThb: number): GameState {
  // The owner also keeps OWNER_BUFFER_THB for their own loan payments until the first CEO salary arrives.
  const s = { ...input, company: { ...input.company!, ownerCashThb: input.company!.ownerCashThb + amountThb * 1.01 + 10_000 + OWNER_BUFFER_THB } };
  const r = addCapital(s, amountThb);
  log.notes.push(`วัน ${input.day}: เจ้าของใส่เงินนอกเกมเป็นทุนเพิ่ม ${amountThb.toLocaleString('en-US')} บาท (ค่าธรรมเนียม ${r.result.feeThb.toLocaleString('en-US')} บาท)`);
  return r.state;
}

/** People each department still needs to look after every branch (logistics: one per region in use). */
export function hqNeeds(state: GameState): Partial<Record<HqDepartmentId, boolean>> {
  const n = branchIdsInOrder(state).length;
  const need: Partial<Record<HqDepartmentId, boolean>> = {};
  for (const d of HQ_HIRING_DEPARTMENTS) {
    if (d === 'research') need[d] = researchCapacity(state) < n;
    else if (d === 'logistics') need[d] = activeRegions(state).some((r) => logisticsStaffOf(state, r).length === 0);
    else need[d] = accountingCapacity(state, d) < n;
  }
  return need;
}

/** Morning hiring: take today's candidates of departments still short, then pay for targeted candidate lists. */
export function staffHeadOffice(input: GameState, log: SimLog): GameState {
  let s = input;
  const hireFrom = () => {
    for (const c of availableHqCandidates(s)) {
      if (!hqNeeds(s)[c.department]) continue;
      const co = s.company!;
      if (co.staff.length >= co.office.seats) {
        if (checkAddSeats(s, 10) !== null) return;
        s = addOfficeSeats(s, 10).state;
      }
      s = hireHqStaff(s, c.staffId).state;
    }
  };
  hireFrom();
  for (let i = 0; i < 3; i++) {
    const dept = HQ_HIRING_DEPARTMENTS.find((d) => hqNeeds(s)[d]);
    if (!dept || checkRerollHqCandidates(s, dept) !== null) break;
    s = rerollHqCandidates(s, dept).state;
    hireFrom();
  }
  // Logistics people look after every region in use that their level allows, the empty ones first.
  for (const p of hqStaffOf(s).filter((x) => x.department === 'logistics')) {
    const empty = activeRegions(s).filter((r) => logisticsStaffOf(s, r).length === 0);
    if (empty.length > 0 && logisticsRegionsOf(p).length === 1 && logisticsStaffOf(s, logisticsRegionsOf(p)[0]).length > 1) {
      s = setLogisticsRegions(s, p.staffId, [empty[0]]).state;
    }
  }
  void log;
  return s;
}

/** Warehouse and rented trucks in every region with branches, enough trucks for the branches there. */
export function equipLogistics(input: GameState, log: SimLog): GameState {
  let s = input;
  for (const region of activeRegions(s)) {
    const lg = logisticsOf(s).regions[region];
    if (!lg?.warehouse) {
      s = rentWarehouse(s, region).state;
      log.notes.push(`วัน ${s.day}: เช่าโกดังภาค ${region}`);
    }
    const branches = branchIdsInOrder(s).filter((id) => logisticsRegionOf(findProv(s, id)) === region).length;
    const need = Math.ceil(branches / branchesPerTruckInRegion(s, region));
    while ((logisticsOf(s).regions[region]?.trucks.length ?? 0) < need) s = addTruck(s, region, false).state;
  }
  void regionGap;
  return s;
}

function findProv(s: GameState, branchId: string): string {
  const b = branchId === s.branch.branchId ? s.branch : s.otherBranches?.find((x) => x.branchId === branchId);
  return b!.provinceId;
}

/**
 * A branch with no sales history yet gets stock targets for the purchasing department: the first branch's current
 * targets (what a branch of this business sells). Afterwards purchasing works from the branch's own sales.
 */
export function seedStockTargets(input: GameState): GameState {
  let s = input;
  const ids = branchIdsInOrder(s);
  const first = findBranch(s, ids[0])!;
  const model = effectiveBranchStockTargets(s, first);
  for (const id of ids.slice(1)) {
    const b = findBranch(s, id)!;
    if (b.policy?.stockTargets && Object.keys(b.policy.stockTargets).length > 0) continue;
    const keys = new Set(policyStockKeys(s, b));
    const targets = Object.fromEntries(Object.entries(model).filter(([k]) => keys.has(k)));
    if (Object.keys(targets).length > 0) s = setBranchPolicy(s, id, { stockTargets: targets }).state;
  }
  return s;
}

/** A company incident card: the player picks the affordable option with the best readiness score (cheaper on a tie). */
export function answerIncident(input: GameState, log: SimLog): GameState {
  const p = pendingIncidentOf(input);
  if (!p) return input;
  const options = incidentPreview(input, p).filter((o) => o.affordable);
  if (options.length === 0) return input;
  const pick = options.reduce((a, b) => (b.s > a.s || (b.s === a.s && b.costThb < a.costThb) ? b : a));
  const r = resolveIncident(input, pick.optionId);
  log.notes.push(`วัน ${input.day}: เหตุการณ์บริษัท ${p.incidentId} เลือก ${pick.optionId} ผล ${r.result.outcome}`);
  return r.state;
}

/** Purchasing restocks from the branch's last 7 days of sales plus 20%. */
export function setCompanyPolicies(input: GameState): GameState {
  const s = setDeptPolicies(input, { purchasingStockMode: 'auto_20', cashReserveThb: 300_000 }).state;
  return setCeoSalary(s, CEO_SALARY_THB).state;
}

/** Provinces of a logistics region, the most people first (the home province is tried before these). */
export function provincesOfRegion(regionId: string): string[] {
  return PROVINCES.filter((p) => logisticsRegionOf(p.provinceId) === regionId)
    .sort((a, b) => b.dailyTraffic - a.dailyTraffic)
    .map((p) => p.provinceId);
}
