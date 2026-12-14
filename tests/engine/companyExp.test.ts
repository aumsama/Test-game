// AUM2-CHG-150: EXP after registration, the company goals and the company report (Aum 2026-12-03 20:19–20:36 BKK;
// design v4 parts 6 and 7).
import { describe, expect, it } from 'vitest';
import {
  addDayExp,
  buyAndInstallEquipment,
  companyProfitExp,
  finishDay,
  foundCompany,
  problemBranches,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type GameState, type HqStaff } from '../../src/state';

const PORK = 'pork_skewer_set';
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

function company(branches = 5): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = setBranchRecipe(s, PORK, { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' }, { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' }).state;
  s = setProductPrice(s, PORK, 45).state;
  const extra = (n: number): Branch => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, employees: [], manager: null });
  s.otherBranches = Array.from({ length: branches - 1 }, (_, i) => extra(i + 2));
  const ready = { ...s, day: dayOfDate(0, 6, 10), cashThb: 3_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: branches - 1 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
}

const hq = (department: HqStaff['department']): HqStaff => ({ staffId: `hq_${department}`, name: 'ก', gender: 'female', department, level: 1, morale: 50, hiredDay: 0 });

describe('daily EXP after registration (design 7.2)', () => {
  it('gives 5 × the 4th root of the profit, nothing on a loss', () => {
    expect(companyProfitExp(15_000)).toBe(55);
    expect(companyProfitExp(150_000)).toBe(98);
    expect(companyProfitExp(1_670_000)).toBe(180);
    expect(companyProfitExp(-5_000)).toBe(0);
  });

  it('10 when any branch sold, the profit EXP instead of sales EXP, and the registration goal once', () => {
    const s = company();
    const x = addDayExp(s, { playerBranchOpened: false, units: 400, operatingProfitThb: 15_000, company: { anyBranchOpened: true, netProfitThb: 15_000, monthProfitThb: null } });
    expect(x.openExp).toBe(10);
    expect(x.salesExp).toBe(0);
    expect(x.profitExp).toBe(55);
    expect(x.goals.map((g) => g.id)).toContain('company_registered');
    const y = addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: -2_000, company: { anyBranchOpened: false, netProfitThb: -2_000, monthProfitThb: null } });
    expect(y.total).toBe(0);
  });
});

describe('company goals (design 7.3)', () => {
  it('every department, 10 branches and a month of 1 million profit each give their EXP once; no EXP per new branch', () => {
    const s = company(10);
    s.progress = { ...s.progress!, milestones: ['company_registered'] };
    s.company!.staff = (['accounting', 'purchasing', 'logistics', 'hr', 'marketing'] as const).map(hq);
    const base = { playerBranchOpened: false, units: 0, operatingProfitThb: 0 };
    let x = addDayExp(s, { ...base, company: { anyBranchOpened: false, netProfitThb: 0, monthProfitThb: 900_000 } });
    expect(x.goals.map((g) => g.id)).toEqual(['branches_10']);
    s.company!.staff.push(hq('operations'), hq('research'));
    s.otherBranches!.push({ ...structuredClone(s.branch), branchId: 'branch_11', shopName: 'ร้าน 11' });
    x = addDayExp(s, { ...base, company: { anyBranchOpened: false, netProfitThb: 0, monthProfitThb: 1_000_000 } });
    expect(x.goals).toEqual([
      { id: 'all_departments', exp: 300 },
      { id: 'month_profit_1m', exp: 500 },
    ]);
    x = addDayExp(s, { ...base, company: { anyBranchOpened: false, netProfitThb: 0, monthProfitThb: 1_000_000 } });
    expect(x.goals).toEqual([]);
  });

  it('a closing adds up the month and gives the company EXP', () => {
    const s = company();
    const next = finishDay({ ...s, dayStartCashThb: s.cashThb }).state;
    expect(next.company!.month).toMatchObject({ revenueThb: 0 });
    expect(next.company!.month!.profitThb).toBe(next.lastReport!.companyNetProfitThb);
    expect(next.lastReport!.exp!.goals.map((g) => g.id)).toContain('company_registered');
  });
});

describe('company report', () => {
  it('lists only branches with a problem: no manager, not opened, a loss, purchasing short', () => {
    const s = company();
    for (const b of [s.branch, ...s.otherBranches!]) b.manager = 'someone';
    expect(problemBranches(s)).toEqual([]);
    s.otherBranches![0].manager = null;
    s.company!.deptToday = { day: s.day, hired: [], managers: [], wage: [], influencers: [], influencerShort: [], purchaseShort: [{ branchId: 'branch_3', itemKey: 'ing:pork_belly', reason: 'cash' }] };
    expect(problemBranches(s).map((p) => [p.branchId, p.problems])).toEqual([
      ['branch_2', ['no_manager']],
      ['branch_3', ['purchase_short']],
    ]);
    const next = finishDay({ ...s, dayStartCashThb: s.cashThb }).state;
    const rows = problemBranches(next);
    expect(rows.find((r) => r.branchId === 'branch_1')!.problems).toEqual(expect.arrayContaining(['loss', 'closed']));
  });
});
