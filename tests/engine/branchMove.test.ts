// AUM2-CHG-137: moving a branch to another Market Area and closing a branch (Aum, 2026-12-02 multi-branch design §7;
// 2026-12-03 00:00 BKK: ingredients take bag slots before equipment).
import { describe, expect, it } from 'vitest';
import {
  assignPlayerManager,
  branchDepositThb,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkCloseBranch,
  checkOpenShop,
  checkRelocate,
  closeBranch,
  closePlan,
  finishDay,
  fitSchedule,
  openNewBranch,
  openShop,
  playerBranchIdOf,
  readyBranchIds,
  relocateBranch,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
  switchBranch,
  waitingStaffOf,
} from '../../src/engine';
import { equipmentSalePriceThb } from '../../src/engine/bank';
import { createNewGameState, type Branch, type Employee, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };
const AREA2 = { ...AREA, marketAreaId: 'TH-10-education-02', rentPerDay: 600 };
const AREA3 = { ...AREA, marketAreaId: 'TH-50-tourism-01', marketCategoryId: 'tourism' as const, rentPerDay: 1000 };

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
  // Branch 1 paid its deposit at setup (ledger entry without a branch id).
  s.ledger.push({ day: 1, type: 'area_deposit', cashOutThb: 8000, assetInThb: 8000 });
  return { ...s, dayStartCashThb: s.cashThb };
}

function worker(id: string): Employee {
  return { employeeId: id, name: id, gender: 'female', portraitId: 'Female-01', skills: { manage: 2 }, morale: 50, hiredDay: 1 };
}

/** Branch 1 (player) and branch 2: a copy in another Area run by employee `boss`, deposit 6,000. */
function twoBranches(second: Partial<Branch> = {}): GameState {
  const s = readyShop();
  const two: Branch = {
    ...structuredClone(s.branch),
    branchId: 'branch_2',
    shopName: 'สาขาสอง',
    marketArea: AREA2,
    employees: [worker('boss')],
    manager: 'boss',
    depositThb: 6000,
    openedDay: 1,
    ...second,
  };
  return { ...s, otherBranches: [two] };
}

const MOVE = { provinceId: 'TH-50', marketArea: AREA3, allowedHours: { open: 9, close: 20 }, depositThb: 10_000 };

describe('moving a branch to another Area (AUM2-CHG-137)', () => {
  it('refunds the old deposit, pays the new one, keeps everything, and fits the hours', () => {
    const s = { ...twoBranches(), branch: { ...twoBranches().branch, schedule: { open: 7, close: 21 } } };
    expect(branchDepositThb(s, 'branch_1')).toBe(8000);
    const { state, result } = relocateBranch(s, MOVE);
    expect(result).toMatchObject({ oldDepositThb: 8000, newDepositThb: 10_000, oldRentThb: 800, newRentThb: 1000, cashAfterThb: s.cashThb - 2000 });
    expect(state.cashThb).toBe(s.cashThb - 2000);
    expect(state.branch).toMatchObject({ provinceId: 'TH-50', marketArea: AREA3, allowedHours: { open: 9, close: 20 }, schedule: { open: 9, close: 20 }, depositThb: 10_000 });
    expect(state.branch.installedEquipment).toEqual(s.branch.installedEquipment);
    expect(state.branch.ingredientLots).toEqual(s.branch.ingredientLots);
    expect(state.branch.recipes).toEqual(s.branch.recipes);
    expect(state.ledger.slice(-3).map((e) => e.type)).toEqual(['area_deposit_refund', 'area_deposit', 'branch_relocated']);
    expect(branchDepositThb(state, 'branch_1')).toBe(10_000);
  });

  it('cannot sell on the moving day; the new rent applies; the report shows both deposits', () => {
    const moved = relocateBranch(twoBranches(), MOVE).state;
    expect(checkOpenShop(moved)).toBe('relocated');
    expect(readyBranchIds(moved)).toEqual(['branch_2']);
    const { state, result } = finishDay(openShop(moved).state);
    const b1 = result.branches!.find((b) => b.branchId === 'branch_1')!;
    expect(b1.opened).toBe(false);
    expect(b1.rentThb).toBe(1000);
    expect(result.depositPaidThb).toBe(10_000);
    expect(result.depositRefundThb).toBe(8000);
    expect(state.depositPaidTodayThb).toBeUndefined();
    // The next day it opens again.
    const back = switchBranch(state, 'branch_1').state;
    expect(checkOpenShop(back)).toBeNull();
  });

  it('refuses an Area the career has, a deposit the cash cannot cover, and a running day', () => {
    const s = twoBranches();
    expect(checkRelocate(s, { marketArea: AREA2, depositThb: 1 })).toBe('area_taken');
    expect(checkRelocate({ ...s, cashThb: 1000 }, MOVE)).toBe('deposit_short');
    expect(checkRelocate({ ...s, cashThb: 2000 }, MOVE)).toBeNull();
    expect(checkRelocate(openShop(s).state)).toBe('day_running');
    expect(() => relocateBranch({ ...s, cashThb: 1000 }, MOVE)).toThrow('deposit_short');
  });

  it('fits a schedule into the new hours (max 12h), or clears one that no longer fits', () => {
    expect(fitSchedule({ open: 6, close: 22 }, { open: 9, close: 20 })).toEqual({ open: 9, close: 20 });
    expect(fitSchedule({ open: 6, close: 24 }, { open: 7, close: 24 })).toEqual({ open: 7, close: 19 });
    expect(fitSchedule({ open: 21, close: 23 }, { open: 9, close: 20 })).toBeNull();
    expect(fitSchedule(null, { open: 9, close: 20 })).toBeNull();
  });
});

describe('closing a branch (AUM2-CHG-137)', () => {
  it('cannot close the last branch or close once the shops open', () => {
    expect(checkCloseBranch(readyShop())).toBe('last_branch');
    expect(checkCloseBranch(openShop(twoBranches()).state)).toBe('day_running');
    expect(checkCloseBranch(twoBranches())).toBeNull();
  });

  it('refunds the deposit, moves stock and equipment to the bag, sends staff to wait and drops the branch', () => {
    let s = switchBranch(twoBranches(), 'branch_2').state;
    s.branch.finishedGoods = [{ productId: 'pork_skewer_set', units: 4, unitCogsThb: 20, finalFoodQualityScore: 60 }];
    const plan = closePlan(s);
    expect(plan.depositThb).toBe(6000);
    expect(plan.sold).toEqual([]);
    expect(plan.toBag.length).toBe(s.branch.installedEquipment.length);
    expect(plan.finishedUnits).toBe(4);
    expect(plan.finishedValueThb).toBe(80);
    expect(plan.staffToWaiting).toBe(1);
    const cash = s.cashThb;
    const { state, result } = closeBranch(s);
    expect(result.nextBranchId).toBe('branch_1');
    expect(state.branch.branchId).toBe('branch_1');
    expect(state.otherBranches).toBeUndefined();
    expect(state.cashThb).toBe(cash + 6000);
    expect(state.centralBag.equipment.length).toBe(plan.toBag.length);
    expect(state.centralBag.equipment.every((e) => !e.installed && e.pointId === null)).toBe(true);
    // Branch 2's stock is now in the bag, which travels with branch 1.
    const bagIngredients = state.branch.ingredientLots.filter((l) => l.location === 'central_bag');
    expect(bagIngredients.length).toBe(s.branch.ingredientLots.length);
    expect(waitingStaffOf(state).map((e) => e.employeeId)).toEqual(['boss']);
    expect(state.ledger.at(-1)).toMatchObject({ type: 'branch_closed', branchId: 'branch_2' });
    expect(finishDay(state).result.depositRefundThb).toBe(6000);
  });

  it('ingredients take bag slots first; equipment that does not fit is sold; stock that still does not fit is thrown away', () => {
    let s = switchBranch(twoBranches(), 'branch_2').state;
    const stacks = new Set([...s.branch.ingredientLots.map((l) => `ing:${l.optionId}`), ...s.branch.packagingLots.map((l) => `pkg:${l.resourceId}`)]).size;
    const machines = s.branch.installedEquipment.length;
    // Room for every stack and one machine.
    s = { ...s, centralBag: { ...s.centralBag, slotCapacity: stacks + 1 } };
    const plan = closePlan(s);
    expect(plan.stacksToBag.length).toBe(stacks);
    expect(plan.stacksDiscarded).toEqual([]);
    expect(plan.toBag.length).toBe(1);
    expect(plan.sold.length).toBe(machines - 1);
    const price = plan.sold.reduce((t, x) => t + x.priceThb, 0);
    expect(price).toBe(plan.sold.reduce((t, x) => t + equipmentSalePriceThb(s, x.equipment.bookValueThb, x.equipment.originalPurchasePriceThb), 0));
    const { state } = closeBranch(s);
    expect(state.cashThb).toBe(s.cashThb + 6000 + price);
    expect(finishDay(state).result.equipmentSoldThb).toBe(price);
    // No room at all: everything is sold or thrown away.
    const full = { ...s, centralBag: { ...s.centralBag, slotCapacity: 0 } };
    const none = closePlan(full);
    expect(none.stacksToBag).toEqual([]);
    expect(none.stacksDiscarded.length).toBe(stacks);
    expect(none.sold.length).toBe(machines);
    const after = closeBranch(full).state;
    expect(after.branch.ingredientLots.filter((l) => l.location === 'central_bag')).toEqual([]);
  });

  it("closing the player's branch leaves the player at no branch until they take a manager's post", () => {
    const s = twoBranches();
    const { state } = closeBranch(s);
    expect(playerBranchIdOf(state)).toBeNull();
    expect(state.branch.branchId).toBe('branch_2');
    // The day still runs at branch 2 even while the player works at no branch.
    const day = runRestOfDay(openShop(state).state);
    expect(day.today?.hours.length ?? 0).toBeGreaterThan(0);
    // Taking the manager's post of the one branch left puts the player back to work there.
    const back = assignPlayerManager(state).state;
    expect(playerBranchIdOf(back)).toBe('branch_2');
    expect(back.branch.manager).toBe('player');
  });

  it('a branch opened after a close never reuses the closed branch id', () => {
    const s = { ...twoBranches(), day: 40, cashThb: 500_000 };
    const three = openNewBranch(s, { businessTypeId: 'pork_skewer', provinceId: 'TH-50', shopName: 'สาม', marketArea: AREA3, allowedHours: { open: 7, close: 20 }, depositThb: 5000 }).state;
    expect(three.branch.branchId).toBe('branch_3');
    expect(three.branch.depositThb).toBe(5000);
    const closed = closeBranch(three).state;
    const four = openNewBranch(closed, { businessTypeId: 'pork_skewer', provinceId: 'TH-50', shopName: 'สี่', marketArea: AREA3, allowedHours: { open: 7, close: 20 }, depositThb: 5000 }).state;
    expect(four.branch.branchId).toBe('branch_4');
  });
});
