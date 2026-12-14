// AUM2-CHG-145: one recipe set for every branch after registration (Aum 2026-12-03, company-phase-design-v4 5.6): the
// company's recipe, price and toppings come from the branch that sold most in 30 days, and a change reaches every branch.
import { describe, expect, it } from 'vitest';
import {
  companyMenuBranchCount,
  finishDay,
  foundCompany,
  openNewBranch,
  recentUnitsOf,
  recordRecentUnits,
  setOrderAddOnOption,
  setBranchRecipe,
  setProductPrice,
  setToppingActive,
  switchBranch,
} from '../../src/engine';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type Branch, type BranchRecipe, type GameState } from '../../src/state';

const PORK = 'pork_skewer_set';
const recipe = (meat: string, rice: string): BranchRecipe => ({
  selectedOptions: { pork_meat: meat, sticky_rice: rice, pork_marinade: 'marinade_basic' },
  boxResourceId: 'packaging_box_foam_t1',
  cupResourceId: null,
  bagResourceId: 'packaging_bag_thin_plastic_t1',
});

/** Five pork branches (branch 1 the player's) and a boxed-meal branch, ready to register. */
function career(): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  s.branch.manager = 'player';
  s.branch.recipes = { [PORK]: recipe('pork_belly', 'sticky_rice_plain') };
  s.branch.setPrices = { [PORK]: 40 };
  const extra = (n: number, type = 'pork_skewer'): Branch => ({
    ...structuredClone(s.branch),
    branchId: `branch_${n}`,
    shopName: `ร้าน ${n}`,
    manager: null,
    businessTypeId: type,
  });
  const b3 = extra(3);
  b3.recipes = { [PORK]: recipe('pork_tenderloin', 'sticky_rice_black') };
  b3.setPrices = { [PORK]: 55 };
  const box = extra(6, 'boxed_meal');
  box.recipes = {};
  box.setPrices = {};
  s.otherBranches = [extra(2), b3, extra(4), extra(5), box];
  s.day = dayOfDate(0, 3, 10);
  return { ...s, cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 5 } };
}

const found = (s: GameState) => foundCompany(s, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
const branch = (s: GameState, id: string) => [s.branch, ...(s.otherBranches ?? [])].find((b) => b.branchId === id)!;

describe('units sold over the last 30 closings', () => {
  it('keeps 30 closings and adds up a menu', () => {
    const b = career().branch;
    for (let d = 1; d <= 40; d++) recordRecentUnits(b, d, [{ productId: PORK, units: 2 }]);
    expect(b.recentUnits).toHaveLength(30);
    expect(recentUnitsOf(b, 40, (id) => id === PORK)).toBe(60);
  });

  it('is recorded at the Daily Closing', () => {
    const s = career();
    const { state } = finishDay({ ...s, dayStartCashThb: s.cashThb });
    expect(state.branch.recentUnits?.at(-1)).toEqual({ day: s.day, units: {} });
  });
});

describe('the company recipe set at registration', () => {
  it('takes the recipe and price of the branch that sold the menu most and gives them to every pork branch', () => {
    const s = career();
    recordRecentUnits(branch(s, 'branch_3'), s.day - 1, [{ productId: PORK, units: 300 }]);
    recordRecentUnits(s.branch, s.day - 1, [{ productId: PORK, units: 100 }]);
    const after = found(s);
    expect(after.company!.menu.recipes[PORK].selectedOptions).toMatchObject({ pork_meat: 'pork_tenderloin', sticky_rice: 'sticky_rice_black' });
    expect(after.company!.menu.setPrices[PORK]).toBe(55);
    for (const id of ['branch_1', 'branch_2', 'branch_4', 'branch_5']) {
      expect(branch(after, id).recipes[PORK].selectedOptions.pork_meat).toBe('pork_tenderloin');
      expect(branch(after, id).setPrices[PORK]).toBe(55);
    }
    // The boxed-meal branch gets no pork menu.
    expect(branch(after, 'branch_6').recipes).toEqual({});
    expect(companyMenuBranchCount(after, 'pork_skewer')).toBe(5);
    expect(companyMenuBranchCount(s, 'pork_skewer')).toBe(0);
  });

  it('with no sales in 30 days uses the first branch that has the recipe', () => {
    const after = found(career());
    expect(after.company!.menu.recipes[PORK].selectedOptions.pork_meat).toBe('pork_belly');
    expect(branch(after, 'branch_3').setPrices[PORK]).toBe(40);
  });
});

describe('after registration', () => {
  it('a recipe or price set at any branch reaches every branch of that business type', () => {
    let s = found(career());
    s = switchBranch(s, 'branch_4').state;
    s = setBranchRecipe(s, PORK, recipe('pork_tenderloin', 'sticky_rice_butterfly_pea').selectedOptions, {
      boxResourceId: 'packaging_box_foam_t1',
      bagResourceId: 'packaging_bag_thin_plastic_t1',
    }).state;
    s = setProductPrice(s, PORK, 60).state;
    for (const id of ['branch_1', 'branch_2', 'branch_3', 'branch_5']) {
      expect(branch(s, id).recipes[PORK].selectedOptions.sticky_rice).toBe('sticky_rice_butterfly_pea');
      expect(branch(s, id).setPrices[PORK]).toBe(60);
    }
    expect(s.company!.menu.setPrices[PORK]).toBe(60);
  });

  it('toppings are the same at every branch', () => {
    let s = found(career());
    s = setToppingActive(s, 'topping_pearl', true).state;
    expect(branch(s, 'branch_5').activeToppings).toEqual(['topping_pearl']);
    expect(s.company!.menu.activeToppings).toEqual(['topping_pearl']);
  });

  it('a branch opened later starts with the company recipes and prices', () => {
    const s = { ...found(career()), cashThb: 5_000_000 };
    const area = { ...s.branch.marketArea!, marketAreaId: 'new_area' };
    const { state, result } = openNewBranch(s, {
      businessTypeId: 'pork_skewer',
      provinceId: s.branch.provinceId,
      shopName: 'ใหม่',
      marketArea: area,
      allowedHours: { open: 7, close: 21 },
      depositThb: 10_000,
    });
    expect(branch(state, result.branchId).recipes[PORK].selectedOptions.pork_meat).toBe('pork_belly');
    expect(branch(state, result.branchId).setPrices[PORK]).toBe(40);
  });
});

describe('the company add-on rice reaches new branches (bugfix B5)', () => {
  /** Two Isan branches (2 black rice, 3 plain) and a Northern one, then registered. */
  function isanCareer(): GameState {
    const s = career();
    const isan = (b: Branch, rice?: string): Branch => ({ ...b, businessTypeId: 'isan_food', recipes: {}, setPrices: {}, orderAddOnOptionId: rice });
    s.otherBranches = s.otherBranches!.map((b) =>
      b.branchId === 'branch_2' ? isan(b, 'sticky_rice_black') : b.branchId === 'branch_3' ? isan(b, 'sticky_rice_plain') : b.branchId === 'branch_4' ? { ...b, businessTypeId: 'northern_food', recipes: {}, setPrices: {}, orderAddOnOptionId: 'sticky_rice_khiao_ngu' } : b,
    );
    return s;
  }
  const open = (s: GameState, type: string, n: number) => {
    const area = { ...s.branch.marketArea!, marketAreaId: `new_area_${n}` };
    return openNewBranch({ ...s, cashThb: 5_000_000 }, { businessTypeId: type, provinceId: s.branch.provinceId, shopName: `ใหม่ ${n}`, marketArea: area, allowedHours: { open: 7, close: 21 }, depositThb: 10_000 });
  };

  it('at registration the first-opened branch of the type sets the company rice and syncs it to other branches of that type (AUM2-CHG-182)', () => {
    const s = found(isanCareer());
    expect(s.company!.menu.addOnOptions).toEqual({ isan_food: 'sticky_rice_black', northern_food: 'sticky_rice_khiao_ngu' });
    expect(branch(s, 'branch_3').orderAddOnOptionId).toBe('sticky_rice_black');
  });

  it('changing a company recipe migrates stockTargets from the removed ingredient to the new one when unused elsewhere (AUM2-CHG-182)', () => {
    let s = found(career());
    branch(s, 'branch_1').policy = { ...branch(s, 'branch_1').policy!, stockTargets: { 'ing:pork_belly': 12 } };
    branch(s, 'branch_2').policy = { ...branch(s, 'branch_2').policy!, stockTargets: { 'ing:pork_belly': 8 } };
    s = setBranchRecipe(s, PORK, recipe('pork_tenderloin', 'sticky_rice_plain').selectedOptions, {
      boxResourceId: 'packaging_box_foam_t1',
      bagResourceId: 'packaging_bag_thin_plastic_t1',
    }).state;
    expect(branch(s, 'branch_1').policy!.stockTargets!['ing:pork_tenderloin']).toBe(12);
    expect(branch(s, 'branch_1').policy!.stockTargets!['ing:pork_belly']).toBeUndefined();
    expect(branch(s, 'branch_2').policy!.stockTargets!['ing:pork_tenderloin']).toBe(8);
    expect(branch(s, 'branch_2').policy!.stockTargets!['ing:pork_belly']).toBeUndefined();
  });

  it('a new Isan branch serves the company black sticky rice; Northern keeps its own', () => {
    const s = found(isanCareer());
    const isan = open(s, 'isan_food', 1);
    expect(branch(isan.state, isan.result.branchId).orderAddOnOptionId).toBe('sticky_rice_black');
    const north = open(s, 'northern_food', 2);
    expect(branch(north.state, north.result.branchId).orderAddOnOptionId).toBe('sticky_rice_khiao_ngu');
  });

  it('a change after registration reaches every branch of the type and later branches', () => {
    let s = found(isanCareer());
    s = switchBranch(s, 'branch_3').state;
    s = setOrderAddOnOption(s, 'sticky_rice_butterfly_pea').state;
    expect(branch(s, 'branch_2').orderAddOnOptionId).toBe('sticky_rice_butterfly_pea');
    expect(branch(s, 'branch_4').orderAddOnOptionId).toBe('sticky_rice_khiao_ngu');
    const isan = open(s, 'isan_food', 3);
    expect(branch(isan.state, isan.result.branchId).orderAddOnOptionId).toBe('sticky_rice_butterfly_pea');
  });

  it('a company registered before (no stored rice) reads the first Isan branch in order; none at all keeps the default', () => {
    const s = found(isanCareer());
    delete s.company!.menu.addOnOptions;
    const isan = open(s, 'isan_food', 4);
    expect(branch(isan.state, isan.result.branchId).orderAddOnOptionId).toBe('sticky_rice_black');
    const s2 = found(career());
    delete s2.company!.menu.addOnOptions;
    const first = open(s2, 'isan_food', 5);
    expect(branch(first.state, first.result.branchId).orderAddOnOptionId).toBeUndefined();
  });

  it('a stored rice the business no longer allows is skipped', () => {
    const s = found(isanCareer());
    s.company!.menu.addOnOptions = { isan_food: 'not_a_rice' };
    const isan = open(s, 'isan_food', 6);
    expect(branch(isan.state, isan.result.branchId).orderAddOnOptionId).toBe('sticky_rice_black');
  });

  it('with every Isan branch gone, a new one still gets the rice the company chose', () => {
    const s = found(isanCareer());
    s.otherBranches = s.otherBranches!.filter((b) => b.businessTypeId !== 'isan_food');
    const isan = open(s, 'isan_food', 7);
    expect(branch(isan.state, isan.result.branchId).orderAddOnOptionId).toBe('sticky_rice_black');
  });

  it('before registration each branch keeps its own choice', () => {
    let s = switchBranch(isanCareer(), 'branch_3').state;
    s = setOrderAddOnOption(s, 'sticky_rice_butterfly_pea').state;
    expect(branch(s, 'branch_2').orderAddOnOptionId).toBe('sticky_rice_black');
  });
});
