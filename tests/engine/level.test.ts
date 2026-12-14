// AUM2-CHG-142: character level — EXP at Daily Closing, one skill point per level, skill levels 7–10 wait for levels,
// and the character's net worth (Aum 2026-12-03, company-phase-design-v4 part 1).
import { describe, expect, it } from 'vitest';
import {
  addDayExp,
  addSkillPoint,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkAddSkillPoint,
  expToNextLevel,
  finishDay,
  levelNeededFor,
  netWorthThb,
  openShop,
  progressOf,
  salesExp,
  setBranchRecipe,
  setProductPrice,
  totalDebtThb,
} from '../../src/engine';
import { shopPointsOf } from '../../src/config';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

function readyShop(seed = 7): GameState {
  let s = createNewGameState(seed, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
  s = buyIngredient(s, 'sticky_rice_plain', 5).state;
  s = buyIngredient(s, 'marinade_basic', 1).state;
  s = buyPackaging(s, 'packaging_box_foam_t1', 2).state;
  s = buyPackaging(s, 'packaging_bag_thin_plastic_t1', 2).state;
  s = setBranchRecipe(
    s,
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('EXP needed per level', () => {
  it('is 100 × level below Lv. 20 and 200 × level from Lv. 20 (Aum)', () => {
    expect(expToNextLevel(1)).toBe(100);
    expect(expToNextLevel(6)).toBe(600);
    expect(expToNextLevel(19)).toBe(1900);
    expect(expToNextLevel(20)).toBe(4000);
    expect(expToNextLevel(25)).toBe(5000);
  });

  it('sales EXP is 2 × √units: 4× the sales gives 2× the EXP, with no ceiling', () => {
    expect(salesExp(0)).toBe(0);
    expect(salesExp(150)).toBe(24);
    expect(salesExp(600)).toBe(49);
    expect(salesExp(750)).toBe(55);
    expect(salesExp(3000)).toBe(110);
    expect(salesExp(15_000)).toBe(245);
  });
});

describe('EXP at Daily Closing', () => {
  it('a new career starts at Lv. 1 with 0 EXP and no points', () => {
    expect(progressOf(createNewGameState(1))).toEqual({ level: 1, exp: 0, points: 0, milestones: [], branchesRewarded: 0 });
  });

  it('gives 10 when the player\'s branch sold, 2 × √units, and the first profitable day once', () => {
    const s = openShop(readyShop()).state;
    const { state, result } = finishDay(s);
    const x = result.exp!;
    expect(x.openExp).toBe(10);
    expect(x.units).toBe(result.unitsSold);
    expect(x.salesExp).toBe(salesExp(result.unitsSold));
    const profitGoal = result.operatingProfitThb > 0 ? 50 : 0;
    expect(x.goals.filter((g) => g.id === 'first_profit').length).toBe(profitGoal > 0 ? 1 : 0);
    expect(x.total).toBe(10 + x.salesExp + profitGoal);
    const p = progressOf(state);
    const before = Array.from({ length: p.level - 1 }, (_, i) => expToNextLevel(i + 1)).reduce((a, b) => a + b, 0);
    expect(before + p.exp).toBe(x.total);
  });

  it('a day the shop stays closed gives no EXP', () => {
    const { result } = finishDay(readyShop());
    expect(result.exp).toMatchObject({ openExp: 0, salesExp: 0, total: 0 });
  });

  it('levels rise while the EXP covers the next one, one skill point each, and the rest carries over', () => {
    const s = createNewGameState(1);
    const x = addDayExp(s, { playerBranchOpened: true, units: 10_000, operatingProfitThb: 0 });
    // 10 + 200 = 210 EXP: Lv. 1 → 2 (100), the 110 left is short of Lv. 2 → 3 (200).
    expect(x.total).toBe(210);
    expect(x).toMatchObject({ levelBefore: 1, levelAfter: 2, pointsGained: 1 });
    expect(progressOf(s)).toMatchObject({ level: 2, exp: 110, points: 1 });
  });

  it('first-time goals pay once: first employee, then every employee slot filled (AUM2-CHG-155)', () => {
    const s = createNewGameState(1);
    const hire = (id: string) => ({ employeeId: id, name: id, gender: 'female' as const, portraitId: 'Female-01', skills: { cook: 1 }, morale: 50, hiredDay: 1 });
    s.branch.employees = [hire('e1')];
    const first = addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 });
    expect(first.goals.map((g) => g.id)).toEqual(['first_employee']);
    expect(first.total).toBe(50);
    // A 10 m² shop holds 2 employees besides the manager.
    s.branch.employees = [hire('e1'), hire('e2')];
    const full = addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 });
    expect(full.goals).toEqual([{ id: 'all_staff_slots_filled', exp: 100 }]);
    const again = addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 });
    expect(again.goals).toEqual([]);
  });

  it('every installation point holding equipment pays 100 EXP once (AUM2-CHG-155)', () => {
    const s = createNewGameState(1);
    const points = shopPointsOf(s.branch.businessTypeId);
    s.branch.installedEquipment = points.slice(1).map((p, i) => ({
      instanceId: `eq${i}`, equipmentId: 'grill_iron', originalPurchasePriceThb: 1, bookValueThb: 1, accumulatedDepreciationThb: 0, installed: true, pointId: p.pointId,
    }));
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([]);
    s.branch.installedEquipment.push({ instanceId: 'eqx', equipmentId: 'grill_iron', originalPurchasePriceThb: 1, bookValueThb: 1, accumulatedDepreciationThb: 0, installed: true, pointId: points[0].pointId });
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([{ id: 'all_points_filled', exp: 100 }]);
  });

  it('a new branch gives 200 EXP, one branch per closing, and a closed then reopened branch does not count again', () => {
    const s = createNewGameState(1);
    const extra = (id: string) => ({ ...structuredClone(s.branch), branchId: id });
    s.otherBranches = [extra('branch_2'), extra('branch_3')];
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([{ id: 'new_branch', exp: 200 }]);
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([{ id: 'new_branch', exp: 200 }]);
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([]);
    s.otherBranches = [extra('branch_2')];
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([]);
    s.otherBranches = [extra('branch_2'), extra('branch_4')];
    expect(addDayExp(s, { playerBranchOpened: false, units: 0, operatingProfitThb: 0 }).goals).toEqual([]);
  });
});

describe('skill points', () => {
  const withPoints = (level: number, points: number, traits: Partial<GameState['traits']> = {}): GameState => {
    const s = createNewGameState(1, { traits });
    return { ...s, progress: { level, exp: 0, points, milestones: [], branchesRewarded: 0 } };
  };

  it('skill level 7 needs Lv. 10, then 5 more levels per step (Aum)', () => {
    expect([1, 6, 7, 8, 9, 10].map(levelNeededFor)).toEqual([0, 0, 10, 15, 20, 25]);
  });

  it('puts a point into any skill and uses it up; none left means no more', () => {
    const s = withPoints(3, 1, { PROC: 2 });
    expect(checkAddSkillPoint(s, 'PROC')).toBeNull();
    const after = addSkillPoint(s, 'PROC').state;
    expect(after.traits.PROC).toBe(3);
    expect(progressOf(after).points).toBe(0);
    expect(checkAddSkillPoint(after, 'LEAD')).toBe('no_points');
    expect(after.ledger.at(-1)).toMatchObject({ type: 'skill_point', trait: 'PROC', level: 3 });
  });

  it('refuses 7 before Lv. 10, allows it at Lv. 10, and stops at 10', () => {
    expect(checkAddSkillPoint(withPoints(9, 1, { FOOD: 6 }), 'FOOD')).toBe('needs_level');
    expect(checkAddSkillPoint(withPoints(10, 1, { FOOD: 6 }), 'FOOD')).toBeNull();
    expect(checkAddSkillPoint(withPoints(24, 1, { FOOD: 9 }), 'FOOD')).toBe('needs_level');
    expect(checkAddSkillPoint(withPoints(25, 1, { FOOD: 9 }), 'FOOD')).toBeNull();
    expect(checkAddSkillPoint(withPoints(40, 1, { FOOD: 10 }), 'FOOD')).toBe('max');
  });

  it('cannot be used during the selling day', () => {
    const s = openShop({ ...readyShop(), progress: { level: 2, exp: 0, points: 1, milestones: [], branchesRewarded: 0 } }).state;
    expect(checkAddSkillPoint(s, 'END')).toBe('selling');
    expect(() => addSkillPoint(s, 'END')).toThrow('selling');
  });
});

describe('net worth before a company', () => {
  it('is cash plus stock, equipment and deposits, minus everything owed', () => {
    const s = createNewGameState(1);
    expect(netWorthThb(s)).toBe(s.cashThb - totalDebtThb(s));
    const shop = readyShop();
    const stock = shop.branch.ingredientLots.reduce((t, l) => t + l.quantity * l.unitCostThb, 0) +
      shop.branch.packagingLots.reduce((t, l) => t + l.pieces * l.unitCostThb, 0);
    const equipment = shop.branch.installedEquipment.reduce((t, e) => t + e.bookValueThb, 0);
    expect(netWorthThb(shop)).toBe(Math.round(shop.cashThb + stock + equipment - totalDebtThb(shop) - (shop.unpaidExpensesThb ?? 0)));
  });
});
