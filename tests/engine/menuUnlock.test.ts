// AUM2-CHG-149: menu unlocks and the research department (Aum 2026-12-03 19:47 BKK; design v4 5.5 and 5.2).
// No menu in data/products.json has an unlock price yet, so these tests give one menu a trial price and take it back after.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PRODUCTS, type Product } from '../../src/config';
import {
  buyAndInstallEquipment,
  checkUnlockMenu,
  finishDay,
  foundCompany,
  isMenuUnlocked,
  menuUnlockCostThb,
  openMenu,
  policyMenuIds,
  productPricingSummary,
  researchCapacity,
  researchCoversAll,
  researchSopFoodBonus,
  setBranchRecipe,
  setProductPrice,
  switchBranch,
  unlockMenu,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type Employee, type GameState, type HqStaff } from '../../src/state';

const PORK = 'pork_skewer_set';
const PEPPER = 'pork_skewer_black_pepper_set';
const PRICE = 20_000;
const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const RECIPE = { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic', black_pepper: 'black_pepper_basic' };
const PACK = { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' };

const pepper = PRODUCTS[PEPPER] as Product;
beforeEach(() => {
  pepper.unlockPriceThb = PRICE;
});
afterEach(() => {
  delete pepper.unlockPriceThb;
});

function worker(id: string): Employee {
  return { employeeId: id, name: `คน ${id}`, gender: 'male', portraitId: 'Male-01', skills: { manage: 2, cook: 2 }, morale: 50, hiredDay: 0 };
}

function shop(): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = setBranchRecipe(s, PORK, RECIPE, PACK).state;
  s = setProductPrice(s, PORK, 45).state;
  s.branch.employees = [worker('m1')];
  s.branch.manager = 'm1';
  return { ...s, cashThb: 100_000 };
}

/** A company with five pork branches. */
function company(): GameState {
  const s = shop();
  const extra = (n: number): Branch => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, employees: [], manager: null });
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  const ready = { ...s, day: dayOfDate(0, 6, 10), cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
  return foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
}

const research = (id: string, over: Partial<HqStaff> = {}): HqStaff => ({
  staffId: id, name: 'ก', gender: 'female', department: 'research', level: 1, morale: 50, hiredDay: 0, ...over,
});
const branch = (s: GameState, id: string) => (s.branch.branchId === id ? s.branch : s.otherBranches!.find((b) => b.branchId === id)!);

describe('menu unlocks without a company', () => {
  it('a menu with an unlock price is locked until the branch pays for it', () => {
    const s = shop();
    expect(isMenuUnlocked(s, s.branch, PORK)).toBe(true);
    expect(isMenuUnlocked(s, s.branch, PEPPER)).toBe(false);
    expect(() => setBranchRecipe(s, PEPPER, RECIPE, PACK)).toThrow();
    expect(checkUnlockMenu(s, PORK)).toBe('not_locked');
    expect(checkUnlockMenu({ ...s, cashThb: PRICE - 1 }, PEPPER)).toBe('cash');
    const r = unlockMenu(s, PEPPER);
    expect(r.result).toEqual({ scope: 'branch', costThb: PRICE });
    expect(r.state.cashThb).toBe(s.cashThb - PRICE);
    expect(checkUnlockMenu(r.state, PEPPER)).toBe('unlocked');
    let u = setBranchRecipe(r.state, PEPPER, RECIPE, PACK).state;
    u = setProductPrice(u, PEPPER, 55).state;
    expect(openMenu(u).map((m) => m.productId)).toContain(PEPPER);
  });

  it('the unlock is a cost on the day\'s summary', () => {
    const s = unlockMenu(shop(), PEPPER).state;
    const next = finishDay({ ...s, dayStartCashThb: s.cashThb + PRICE }).state;
    expect(next.lastReport!.menuUnlockThb).toBe(PRICE);
    expect(next.menuUnlockTodayThb).toBeUndefined();
  });
});

describe('the research department', () => {
  it('supports 25/40/55/70/85 branches a person by level, scaled by morale, and works 100% while training', () => {
    const s = company();
    expect(researchCapacity(s)).toBe(0);
    // Lv.3 = 55 branches; morale 10/50 -> floor(55 * 0.2) = 11.
    s.company!.staff = [research('r1', { level: 3, morale: 10 })];
    expect(researchCapacity(s)).toBe(11);
    // On-the-job training works at 100%.
    s.company!.staff = [research('r1', { level: 1, trainingDaysLeft: 10 })];
    expect(researchCapacity(s)).toBe(25);
    expect(researchCoversAll(s)).toBe(true);
    for (const [lv, cap] of [[1, 25], [2, 40], [3, 55], [4, 70], [5, 85]] as const) {
      s.company!.staff = [research('r1', { level: lv })];
      expect(researchCapacity(s)).toBe(cap);
    }
  });

  it('onboarded research covering all branches gives 0/5/10/15/20% unlock discount and +0/+0/+1/+2/+3 SOP food bonus', () => {
    const s = company();
    const baseSummary = productPricingSummary(s, PORK);
    // Newly hired today (not yet onboarded 7 days): no discount and no SOP bonus yet.
    s.company!.staff = [research('r1', { level: 5, hiredDay: s.day })];
    expect(menuUnlockCostThb(s, PEPPER)).toBe(PRICE);
    expect(researchSopFoodBonus(s)).toBe(0);
    expect(productPricingSummary(s, PORK).finalFoodQualityScore).toBe(baseSummary.finalFoodQualityScore);

    // After 7 days onboarding: test all 5 levels.
    for (const [lv, disc, sop] of [
      [1, 0, 0],
      [2, 5, 0],
      [3, 10, 1],
      [4, 15, 2],
      [5, 20, 3],
    ] as const) {
      s.company!.staff = [research('r1', { level: lv, hiredDay: s.day - 7 })];
      expect(menuUnlockCostThb(s, PEPPER)).toBe(Math.round(PRICE * (1 - disc / 100)));
      expect(researchSopFoodBonus(s)).toBe(sop);
      expect(productPricingSummary(s, PORK).finalFoodQualityScore).toBe(baseSummary.finalFoodQualityScore + sop);
    }
    const unlocked = unlockMenu(s, PEPPER);
    expect(unlocked.result).toEqual({ scope: 'company', costThb: Math.round(PRICE * 0.8) });
  });

  it('with research enough, one payment unlocks the menu at every branch, new ones included', () => {
    const s = company();
    s.company!.staff = [research('r1')];
    const r = unlockMenu(s, PEPPER);
    expect(r.result.scope).toBe('company');
    for (const id of ['branch_1', 'branch_3', 'branch_5']) expect(isMenuUnlocked(r.state, branch(r.state, id), PEPPER)).toBe(true);
    const later = { ...structuredClone(branch(r.state, 'branch_5')), branchId: 'branch_6', unlockedMenus: undefined };
    expect(isMenuUnlocked(r.state, later, PEPPER)).toBe(true);
  });

  it('without research enough, each branch pays for itself and a branch that has not paid cannot sell it', () => {
    const s = company();
    s.company!.staff = [research('r1', { morale: 8 })]; // floor(25 * 8/50) = 4 of 5 branches: not enough.
    expect(researchCoversAll(s)).toBe(false);
    let u = unlockMenu(s, PEPPER).state;
    expect(u.branch.unlockedMenus).toEqual([PEPPER]);
    // The company's recipe and price reach every branch, but branch 2 has not unlocked the menu.
    u = setBranchRecipe(u, PEPPER, RECIPE, PACK).state;
    u = setProductPrice(u, PEPPER, 55).state;
    expect(policyMenuIds(u, u.branch)).toContain(PEPPER);
    expect(policyMenuIds(u, branch(u, 'branch_2'))).not.toContain(PEPPER);
    const b2 = switchBranch(u, 'branch_2').state;
    b2.branch.employees = [worker('m2')];
    b2.branch.manager = 'm2';
    expect(openMenu(b2).map((m) => m.productId)).not.toContain(PEPPER);
    // A branch that paid before is not charged again when the company later unlocks it.
    expect(checkUnlockMenu(u, PEPPER)).toBe('unlocked');
  });
});
