import { describe, expect, it } from 'vitest';
import { getProduct } from '../../src/config';
import { createNewGameState } from '../../src/state';
import { buyAndInstallEquipment, buyIngredient, buyPackaging, setBranchRecipe } from '../../src/engine/purchase';
import {
  confirmPhoneOrder, phoneOrderAddOns, phoneOrderMenus, quotePhoneOrder,
  runScheduledPhoneOrders, savePhoneOrderSchedule, type PhonePlan,
} from '../../src/engine/phoneOrder';
import { setToppingActive } from '../../src/engine/topping';
import { finishDay } from '../../src/engine/day';
import { warehouseStacks } from '../../src/engine/storage';
import { marketPriceThb } from '../../src/engine/market';

const plan: PhonePlan = { pork_skewer_set: { sets: 50, takeaway: 50 }, pork_skewer_milk_set: { sets: 30, takeaway: 30 } };
const porkId = 'pork_belly';
const riceId = 'sticky_rice_plain';
const box = 'packaging_box_foam_t1';
const bag = 'packaging_bag_thin_plastic_t1';

function defaultRecipeOptions(productId: string) {
  return Object.fromEntries(getProduct(productId).recipeSlots.map(slot => [slot.parentIngredientId, slot.allowedOptions[0]]));
}

function readyBranch() {
  let state = createNewGameState(23);
  const other = structuredClone(state.branch);
  state.branch.branchId = 'branch_2';
  state.otherBranches = [other];
  const options = { pork_meat: porkId, sticky_rice: riceId, pork_marinade: 'marinade_basic' };
  const packaging = { boxResourceId: box, bagResourceId: bag };
  state = setBranchRecipe(state, 'pork_skewer_set', options, packaging).state;
  state = setBranchRecipe(state, 'pork_skewer_milk_set', { ...options, milk_base: 'fresh_milk' }, packaging).state;
  state = buyAndInstallEquipment(state, 'fridge_minibar').state;
  state = buyAndInstallEquipment(state, 'cabinet_wood').state;
  state = buyIngredient(state, porkId, 3.8).state;
  state = buyPackaging(state, box, 1).state;
  state.branch.packagingLots[0].pieces = 40;
  return state;
}

function smoothieBranch() {
  let state = createNewGameState(29);
  state.branch.businessTypeId = 'smoothie';
  state.branch.recipes = {};
  state.branch.setPrices = {};
  state.branch.installedEquipment = [];
  state = buyAndInstallEquipment(state, 'fridge_minibar').state;
  state = buyAndInstallEquipment(state, 'cabinet_wood').state;
  state = setBranchRecipe(
    state,
    'banana_smoothie',
    defaultRecipeOptions('banana_smoothie'),
    { cupResourceId: 'packaging_cup_thin_plastic_t1', bagResourceId: bag },
  ).state;
  state = setToppingActive(state, 'topping_pearl', true).state;
  state = setToppingActive(state, 'topping_whipped_cream', true).state;
  // Enabled, but needs foam_mixer which is not installed: must not appear in phoneOrderAddOns.
  state = setToppingActive(state, 'topping_cream_cheese', true).state;
  return state;
}

function isanBranch() {
  let state = createNewGameState(31);
  state.branch.businessTypeId = 'isan_food';
  state.branch.recipes = {};
  state.branch.setPrices = {};
  state.branch.installedEquipment = [];
  state.branch.orderAddOnOptionId = 'sticky_rice_black';
  state = buyAndInstallEquipment(state, 'fridge_minibar').state;
  state = buyAndInstallEquipment(state, 'cabinet_wood').state;
  state = setBranchRecipe(
    state,
    'isan_larb_moo',
    defaultRecipeOptions('isan_larb_moo'),
    { boxResourceId: box, bagResourceId: bag },
  ).state;
  return state;
}

describe('phone orders', () => {
  it('combines both recipes, counts only branch warehouse stock, and rounds after deduction', () => {
    const state = readyBranch();
    expect(phoneOrderMenus(state)).toHaveLength(2);
    const quote = quotePhoneOrder(state, plan);
    const pork = quote.items.find(item => item.id === porkId)!;
    expect(pork.portions.map(portion => portion.quantity)).toEqual([4000, 2400]);
    expect(pork.base).toBe(6400);
    expect(pork.waste).toBeCloseTo(6400 * quote.wasteRate);
    expect(pork.held).toBe(3800);
    expect(pork.short).toBeCloseTo(pork.need - 3800);
    expect(pork.quantity).toBe(Math.ceil(pork.short / 1000));
    expect(pork.costThb).toBe(pork.quantity * marketPriceThb(state, 'ingredient', porkId));
    const packaging = quote.items.find(item => item.id === box)!;
    expect(packaging).toMatchObject({ base: 80, held: 40, short: 40, quantity: 1 });
  });

  it('charges delivery once and receives at the selected branch without touching the bag or another branch', () => {
    const state = readyBranch();
    const result = confirmPhoneOrder(state, plan)!;
    expect(result.receipt.feeThb).toBe(500);
    expect(result.state.cashThb).toBe(state.cashThb - result.receipt.totalThb);
    const bought = result.receipt.items.find(item => item.id === porkId)!.quantity;
    expect(warehouseStacks(result.state).find(row => row.id === porkId)?.quantity).toBe(3800 + bought * 1000);
    expect(result.state.centralBag).toEqual(state.centralBag);
    expect(result.state.otherBranches).toEqual(state.otherBranches);
    expect(confirmPhoneOrder(result.state, plan)).toBeNull();
  });

  it('does not charge for an empty or unaffordable order', () => {
    const state = readyBranch();
    expect(quotePhoneOrder(state, {}).feeThb).toBe(0);
    expect(confirmPhoneOrder(state, {})).toBeNull();
    expect(confirmPhoneOrder({ ...state, cashThb: 499 }, plan)).toBeNull();
  });

  it('uses the latest saved daily plan on the next 05:00 game tick without a second confirmation', () => {
    const start = readyBranch();
    const paidToday = confirmPhoneOrder(start, plan)!.state;
    const first = savePhoneOrderSchedule(paidToday, plan)!;
    const revised = { ...plan, pork_skewer_milk_set: { sets: 75, takeaway: 75 } };
    const scheduled = savePhoneOrderSchedule(first, revised)!;
    expect(scheduled.cashThb).toBe(paidToday.cashThb);
    expect(scheduled.branch.scheduledPhoneOrder?.startsOnDay).toBe(start.day + 1);
    expect(scheduled.branch.scheduledPhoneOrder?.plan.pork_skewer_milk_set.sets).toBe(75);
    expect(scheduled.branch.scheduledPhoneOrder?.addOns).toBeUndefined();
    const next = finishDay(scheduled).state;
    expect(next.day).toBe(start.day + 1);
    expect(next.branch.branchId).toBe('branch_2');
    expect(next.branch.phoneOrderMorning?.status).toBe('sent');
    const automatic = next.ledger.filter(entry => entry.type === 'phone_order' && entry.scheduled);
    expect(automatic).toHaveLength(1);
    expect(automatic[0]).toMatchObject({ branchId: 'branch_2', deliveryFeeThb: 500, plan: revised });
    const remainingCash = next.cashThb;
    runScheduledPhoneOrders(next);
    expect(next.cashThb).toBe(remainingCash);
    expect(next.otherBranches?.[0].phoneOrderMorning).toBeUndefined();
  });

  it('keeps the plan active when stock is already enough, and allows the next delivery to be cancelled', () => {
    const start = readyBranch();
    const paid = confirmPhoneOrder(start, plan)!.state;
    const scheduled = savePhoneOrderSchedule(paid, plan)!;
    scheduled.day += 1;
    runScheduledPhoneOrders(scheduled);
    expect(scheduled.branch.phoneOrderMorning).toMatchObject({ status: 'enough', totalThb: 0 });
    expect(scheduled.cashThb).toBe(paid.cashThb);
    const cancelled = savePhoneOrderSchedule(scheduled, null)!;
    cancelled.day += 1;
    runScheduledPhoneOrders(cancelled);
    expect(cancelled.branch.scheduledPhoneOrder).toBeUndefined();
    expect(cancelled.ledger.filter(entry => entry.type === 'phone_order')).toHaveLength(1);
  });

  it('skips delivery when the branch cannot afford the order and charges nothing', () => {
    const scheduled = savePhoneOrderSchedule(readyBranch(), plan)!;
    scheduled.day += 1;
    scheduled.cashThb = 499;
    runScheduledPhoneOrders(scheduled);
    expect(scheduled.branch.phoneOrderMorning).toMatchObject({ status: 'cash', totalThb: 0 });
    expect(scheduled.cashThb).toBe(499);
    expect(warehouseStacks(scheduled).find(row => row.id === porkId)?.quantity).toBe(3800);
  });

  it('lists usable active toppings on a smoothie shop and orders the player-chosen portions (AUM2-CHG-213)', () => {
    const state = smoothieBranch();
    const defs = phoneOrderAddOns(state);
    expect(defs.map(d => d.id)).toEqual(['topping_whipped_cream', 'topping_pearl']);
    const quote = quotePhoneOrder(
      state,
      { banana_smoothie: { sets: 20, takeaway: 20 } },
      [],
      { topping_pearl: 50, topping_whipped_cream: 40, topping_cream_cheese: 30 },
    );
    const pearl = quote.items.find(item => item.id === 'pearl_ready_to_use_basic')!;
    const whip = quote.items.find(item => item.id === 'whipping_cream_basic')!;
    expect(pearl).toMatchObject({ base: 1500, waste: 0, need: 1500, quantity: 2 });
    expect(pearl.portions[0].labelTh).toBeTruthy();
    expect(whip).toMatchObject({ base: 1200, waste: 0, need: 1200, quantity: 2 });
    expect(quote.items.find(item => item.id === 'cream_cheese_basic')).toBeUndefined();

    const paid = confirmPhoneOrder(
      state,
      { banana_smoothie: { sets: 20, takeaway: 20 } },
      [],
      { topping_pearl: 50, topping_whipped_cream: 40 },
    )!;
    expect(warehouseStacks(paid.state).find(r => r.id === 'pearl_ready_to_use_basic')?.quantity).toBe(2000);
    expect(warehouseStacks(paid.state).find(r => r.id === 'whipping_cream_basic')?.quantity).toBe(2000);
    const entry = paid.state.ledger.find(e => e.type === 'phone_order');
    expect(entry?.addOns).toEqual({ topping_pearl: 50, topping_whipped_cream: 40 });
  });

  it('lets Isan shops choose sticky rice quantity explicitly instead of auto-adding 1:1 per menu, and supports add-on-only schedules (AUM2-CHG-213)', () => {
    const state = isanBranch();
    const defs = phoneOrderAddOns(state);
    expect(defs).toHaveLength(1);
    expect(defs[0]).toMatchObject({ id: 'sticky_rice_add_on', optionId: 'sticky_rice_black', gramsPerUnit: 75 });

    // Ordering food alone does not silently add sticky rice.
    const foodOnly = quotePhoneOrder(state, { isan_larb_moo: { sets: 50, takeaway: 50 } });
    expect(foodOnly.items.find(item => item.id === 'sticky_rice_black')).toBeUndefined();

    // Ordering sticky rice explicitly uses 75 g/portion with no prep waste, even with 0 main menus.
    const riceOnly = quotePhoneOrder(state, {}, [], { sticky_rice_add_on: 40 });
    expect(riceOnly.items).toHaveLength(1);
    expect(riceOnly.items[0]).toMatchObject({ id: 'sticky_rice_black', base: 3000, waste: 0, need: 3000, quantity: 3 });
    expect(riceOnly.feeThb).toBe(500);

    // Scheduling an add-on-only order persists addOns and delivers at next morning 05:00.
    const scheduled = savePhoneOrderSchedule(state, {}, [], { sticky_rice_add_on: 40 })!;
    expect(scheduled.branch.scheduledPhoneOrder?.addOns).toEqual({ sticky_rice_add_on: 40 });
    scheduled.day += 1;
    runScheduledPhoneOrders(scheduled);
    expect(scheduled.branch.phoneOrderMorning?.status).toBe('sent');
    expect(warehouseStacks(scheduled).find(r => r.id === 'sticky_rice_black')?.quantity).toBe(3000);
  });
});
