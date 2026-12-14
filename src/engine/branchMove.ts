// Moving a branch to another Market Area and closing a branch (AUM2-CHG-137; Aum's approved multi-branch design §7,
// 2026-12-02, and the bag rule of 2026-12-03 00:00 BKK: ingredients go into the Central Inventory Bag first).
import { branchPointsOf, MAX_OPEN_HOURS, shopSizeOf } from '../config';
import type { Branch, BranchMarketArea, EquipmentInstance, GameState, HourRange } from '../state';
import { branchCount, branchIdsInOrder, dayStarted, FIRST_BRANCH_ID, findBranch, focusBranch, playerBranchIdOf } from './branches';
import { equipmentSalePriceThb } from './bank';
import { centralBagStackKeys, centralBagUsedSlots } from './installation';
import { branchAreaIdsOf } from './marketAreas';
import { newBranchDepositThb } from './newBranch';
import { defaultScheduleFor } from './pricing';
import { branchBrandKey, relocatedBranchReputation } from './reputation';
import { sendBranchStaffToWaiting, sendEmployeesToWaiting } from './staffMove';
import { cloneState, postLedger, type Step } from './step';
import { counterBookValueThb, counterOriginalPriceThb } from './tablePlacement';

/** Move placed counters into the bag (or sell them if the bag is full) so paid counter value is never lost. */
function evacuateBranchCounters(state: GameState, branch: Branch): void {
  const counters = branch.shop40Counters ?? [];
  if (counters.length === 0) return;
  for (const c of counters) {
    const bv = counterBookValueThb(c);
    if (centralBagUsedSlots(state) < state.centralBag.slotCapacity) {
      state.centralBag.counters = [
        ...(state.centralBag.counters ?? []),
        {
          id: c.id,
          ...(c.compact ? { compact: true } : {}),
          originalPurchasePriceThb: counterOriginalPriceThb(c),
          bookValueThb: bv,
          accumulatedDepreciationThb: c.accumulatedDepreciationThb ?? 0,
        },
      ];
    } else {
      const priceThb = equipmentSalePriceThb(state, bv, counterOriginalPriceThb(c));
      state.cashThb += priceThb;
      state.equipmentSoldTodayThb = (state.equipmentSoldTodayThb ?? 0) + priceThb;
      postLedger(state, {
        type: 'equipment_sale',
        equipmentId: c.compact ? 'counter_compact' : 'counter_wood',
        instanceId: c.id,
        cashInThb: priceThb,
        assetOutThb: bv,
      });
    }
  }
  delete branch.shop40Counters;
}

/** The Area deposit a branch has paid, refunded in full when it moves or closes. */
export function branchDepositThb(state: GameState, branchId: string): number {
  const branch = findBranch(state, branchId);
  if (branch?.depositThb != null) return branch.depositThb;
  for (let i = state.ledger.length - 1; i >= 0; i--) {
    const e = state.ledger[i];
    if (e.type !== 'area_deposit') continue;
    const id = typeof e.branchId === 'string' ? e.branchId : FIRST_BRANCH_ID;
    if (id === branchId) return typeof e.cashOutThb === 'number' ? e.cashOutThb : 0;
  }
  // A deposit paid before the kept ledger window (bugfix C1).
  return state.ledgerArchive?.areaDeposits[branchId] ?? 0;
}

/** Hours fitted into a new Area's allowed hours and MAX_OPEN_HOURS (AUM2-CHG-195). */
export function fitSchedule(schedule: HourRange | null | undefined, allowed: HourRange): HourRange | null {
  if (!schedule) return null;
  const open = Math.max(schedule.open, allowed.open);
  const close = Math.min(schedule.close, allowed.close, open + MAX_OPEN_HOURS);
  return open < close ? { open, close } : null;
}

// ---------- ย้ายร้าน ----------

export type RelocateRefusal = 'day_running' | 'area_taken' | 'deposit_short';

export interface RelocateInput {
  provinceId: string;
  marketArea: BranchMarketArea;
  allowedHours: HourRange;
  /** The new Area's deposit before NEG. */
  depositThb: number;
  /**
   * Moving to a smaller shop with fewer staff slots: the employees who stay (the player picks them). The others go
   * to the waiting list. Missing means the first ones hired stay (AUM2-CHG-156).
   */
  keepEmployeeIds?: readonly string[];
}

/**
 * What a move to a smaller shop leaves behind (Aum's approved shop-size design §2, AUM2-CHG-156): equipment on points
 * the new shop does not have (tables) goes into the Central Inventory Bag, or is sold when the bag is full; employees
 * beyond the new shop's staff slots go to the waiting list. Every other point is the same in every size for now.
 */
export interface DownsizePlan {
  toBag: EquipmentInstance[];
  sold: { equipment: EquipmentInstance; priceThb: number }[];
  /** Staff slots of the new shop (the manager is not counted). */
  staffSlots: number;
  /** Employees who must choose between staying and the waiting list (all non-manager employees), in hiring order. */
  staffCandidates: { employeeId: string; name: string }[];
  /** How many of them must go to the waiting list. */
  staffOver: number;
}

export function downsizePlan(state: GameState, marketArea: Pick<BranchMarketArea, 'shopSizeSqm'>): DownsizePlan {
  const branch = state.branch;
  const after = { ...branch, marketArea: { ...(branch.marketArea ?? {}), shopSizeSqm: marketArea.shopSizeSqm } } as typeof branch;
  const kept = new Set(branchPointsOf(after).map((p) => p.pointId));
  let free = Math.max(0, state.centralBag.slotCapacity - centralBagUsedSlots(state));
  const toBag: EquipmentInstance[] = [];
  const sold: { equipment: EquipmentInstance; priceThb: number }[] = [];
  for (const e of branch.installedEquipment) {
    if (!e.installed || !e.pointId || kept.has(e.pointId)) continue;
    if (free > 0) {
      free -= 1;
      toBag.push(e);
    } else sold.push({ equipment: e, priceThb: equipmentSalePriceThb(state, e.bookValueThb, e.originalPurchasePriceThb) });
  }
  const staffSlots = shopSizeOf(marketArea.shopSizeSqm).employeeSlots;
  const staffCandidates = (branch.employees ?? []).filter((e) => e.employeeId !== branch.manager).map((e) => ({ employeeId: e.employeeId, name: e.name }));
  return { toBag, sold, staffSlots, staffCandidates, staffOver: Math.max(0, staffCandidates.length - staffSlots) };
}

export interface RelocateQuote {
  oldDepositThb: number;
  newDepositThb: number;
  oldRentThb: number;
  newRentThb: number;
  cashAfterThb: number;
}

/** What moving the branch being looked at to this Area costs: deposits back and paid, rents, cash after. */
export function relocateQuote(state: GameState, opts: Pick<RelocateInput, 'marketArea' | 'depositThb'>): RelocateQuote {
  const oldDepositThb = branchDepositThb(state, state.branch.branchId);
  const newDepositThb = newBranchDepositThb(state, opts.depositThb);
  return {
    oldDepositThb,
    newDepositThb,
    oldRentThb: state.branch.marketArea?.rentPerDay ?? 0,
    newRentThb: opts.marketArea.rentPerDay,
    cashAfterThb: state.cashThb + oldDepositThb - newDepositThb,
  };
}

/** Why the branch being looked at cannot move to this Area now, or null. */
export function checkRelocate(state: GameState, opts?: Pick<RelocateInput, 'marketArea' | 'depositThb'>): RelocateRefusal | null {
  if (dayStarted(state)) return 'day_running';
  if (!opts) return null;
  if (branchAreaIdsOf(state).includes(opts.marketArea.marketAreaId)) return 'area_taken';
  if (relocateQuote(state, opts).cashAfterThb < 0) return 'deposit_short';
  return null;
}

export class BranchMoveError extends Error {
  constructor(public readonly code: RelocateRefusal | CloseRefusal) {
    super(`Branch move refused: ${code}`);
  }
}

/**
 * Move the branch being looked at to another Market Area, before the shops open. The business stays; the old deposit
 * comes back in full and the new one is paid at once; equipment, stock, finished goods, menu, prices, staff, manager,
 * upgrade level, theme and marketing all stay with the branch. It cannot sell today; the new Area's rent applies from
 * today. The opening hours are fitted into the new Area's allowed hours.
 */
export function relocateBranch(input: GameState, opts: RelocateInput): Step<RelocateQuote> {
  const refusal = checkRelocate(input, opts);
  if (refusal) throw new BranchMoveError(refusal);
  const quote = relocateQuote(input, opts);
  const state = cloneState(input);
  const branch = state.branch;
  const from = branch.marketArea?.marketAreaId ?? null;
  state.cashThb += quote.oldDepositThb;
  state.depositRefundTodayThb = (state.depositRefundTodayThb ?? 0) + quote.oldDepositThb;
  postLedger(state, { type: 'area_deposit_refund', branchId: branch.branchId, cashInThb: quote.oldDepositThb, assetOutThb: quote.oldDepositThb });
  state.cashThb -= quote.newDepositThb;
  state.depositPaidTodayThb = (state.depositPaidTodayThb ?? 0) + quote.newDepositThb;
  postLedger(state, { type: 'area_deposit', branchId: branch.branchId, cashOutThb: quote.newDepositThb, assetInThb: quote.newDepositThb });
  branch.provinceId = opts.provinceId;
  const sizeChanged = shopSizeOf(branch.marketArea?.shopSizeSqm).sqm !== shopSizeOf(opts.marketArea.shopSizeSqm).sqm;
  if (sizeChanged) {
    for (const item of branch.installedEquipment) {
      delete item.tablePlacement;
      delete item.shop40Placement;
    }
  }
  branch.marketArea = { ...opts.marketArea };
  branch.allowedHours = { ...opts.allowedHours };
  branch.schedule = fitSchedule(branch.schedule, opts.allowedHours) ?? defaultScheduleFor(opts.allowedHours);
  branch.depositThb = quote.newDepositThb;
  branch.relocatedDay = state.day;
  // AUM2-CHG-203: relocating pulls branch reputation halfway back toward neutral 2.5 ★ (250); brand reputation stays intact.
  branch.brandKey = branchBrandKey(branch);
  branch.reputationScore = relocatedBranchReputation(branch);
  // A smaller shop: tables without a point go to the bag or are sold; staff beyond the slots go to the waiting list.
  const plan = downsizePlan(input, opts.marketArea);
  const toBag = new Set(plan.toBag.map((e) => e.instanceId));
  for (const e of branch.installedEquipment) {
    if (toBag.has(e.instanceId)) state.centralBag.equipment.push({ ...e, installed: false, pointId: null });
  }
  for (const { equipment, priceThb } of plan.sold) {
    state.cashThb += priceThb;
    state.equipmentSoldTodayThb = (state.equipmentSoldTodayThb ?? 0) + priceThb;
    postLedger(state, { type: 'equipment_sale', equipmentId: equipment.equipmentId, instanceId: equipment.instanceId, cashInThb: priceThb, assetOutThb: equipment.bookValueThb });
  }
  const gone = new Set([...toBag, ...plan.sold.map((x) => x.equipment.instanceId)]);
  branch.installedEquipment = branch.installedEquipment.filter((e) => !gone.has(e.instanceId));
  if (sizeChanged) evacuateBranchCounters(state, branch);
  if (plan.staffOver > 0) {
    const keep = new Set(opts.keepEmployeeIds ?? plan.staffCandidates.slice(0, plan.staffSlots).map((e) => e.employeeId));
    const leave = plan.staffCandidates.filter((e) => !keep.has(e.employeeId)).map((e) => e.employeeId);
    if (plan.staffCandidates.length - leave.length > plan.staffSlots) throw new Error('More employees kept than the new shop has slots');
    sendEmployeesToWaiting(state, branch.branchId, leave);
  }
  postLedger(state, { type: 'branch_relocated', branchId: branch.branchId, fromMarketAreaId: from, toMarketAreaId: opts.marketArea.marketAreaId });
  return { state, result: quote };
}

// ---------- ปิดสาขา ----------

export type CloseRefusal = 'day_running' | 'last_branch';

export interface ClosePlan {
  depositThb: number;
  /** Equipment that goes into the Central Inventory Bag. */
  toBag: EquipmentInstance[];
  /** Equipment the bag has no slot for, sold at the normal equipment sale price. */
  sold: { equipment: EquipmentInstance; priceThb: number }[];
  /** Ingredient and packaging stacks (keys `ing:` / `pkg:`) moved into the bag, and those thrown away for lack of slots. */
  stacksToBag: string[];
  stacksDiscarded: { key: string; valueThb: number }[];
  /** Finished goods thrown away: units and their cost. */
  finishedUnits: number;
  finishedValueThb: number;
  /** Employees who go to the waiting list. */
  staffToWaiting: number;
}

/** Why the branch being looked at cannot close now, or null. */
export function checkCloseBranch(state: GameState): CloseRefusal | null {
  if (branchCount(state) <= 1) return 'last_branch';
  if (dayStarted(state)) return 'day_running';
  return null;
}

/** Stock of the branch being looked at that is not in the bag, grouped by stack key in the order it is held. */
function branchStacks(state: GameState): { key: string; valueThb: number }[] {
  const order: string[] = [];
  const value = new Map<string, number>();
  const add = (key: string, thb: number) => {
    if (!value.has(key)) order.push(key);
    value.set(key, (value.get(key) ?? 0) + thb);
  };
  for (const l of state.branch.ingredientLots) if (l.location !== 'central_bag' && l.quantity > 0) add(`ing:${l.optionId}`, l.quantity * l.unitCostThb);
  for (const l of state.branch.packagingLots) if (l.location !== 'central_bag' && l.pieces > 0) add(`pkg:${l.resourceId}`, l.pieces * l.unitCostThb);
  return order.map((key) => ({ key, valueThb: Math.round(value.get(key)! * 100) / 100 }));
}

/**
 * What closing the branch being looked at does, for the confirmation page. Ingredients and packaging take bag slots
 * first (a kind the bag already holds needs no new slot); equipment fills the slots left, and equipment that still
 * does not fit is sold; stock that still does not fit is thrown away (Aum, 2026-12-03).
 */
export function closePlan(state: GameState): ClosePlan {
  let free = Math.max(0, state.centralBag.slotCapacity - centralBagUsedSlots(state));
  const held = centralBagStackKeys(state);
  const stacksToBag: string[] = [];
  const stacksDiscarded: { key: string; valueThb: number }[] = [];
  for (const s of branchStacks(state)) {
    if (held.has(s.key)) stacksToBag.push(s.key);
    else if (free > 0) {
      free -= 1;
      held.add(s.key);
      stacksToBag.push(s.key);
    } else stacksDiscarded.push(s);
  }
  const toBag: EquipmentInstance[] = [];
  const sold: { equipment: EquipmentInstance; priceThb: number }[] = [];
  for (const e of state.branch.installedEquipment) {
    if (free > 0) {
      free -= 1;
      toBag.push(e);
    } else sold.push({ equipment: e, priceThb: equipmentSalePriceThb(state, e.bookValueThb, e.originalPurchasePriceThb) });
  }
  const goods = state.branch.finishedGoods.filter((g) => g.units > 0);
  return {
    depositThb: branchDepositThb(state, state.branch.branchId),
    toBag,
    sold,
    stacksToBag,
    stacksDiscarded,
    finishedUnits: goods.reduce((s, g) => s + g.units, 0),
    finishedValueThb: Math.round(goods.reduce((s, g) => s + g.units * g.unitCogsThb, 0) * 100) / 100,
    staffToWaiting: (state.branch.employees ?? []).length,
  };
}

/**
 * Close the branch being looked at, before the shops open; never the last branch. The deposit comes back; stock and
 * equipment go to the Central Inventory Bag as closePlan says (what does not fit is sold or thrown away); finished
 * goods are thrown away; employees go to the waiting list; upgrades and theme are lost; its rent stops today. If the
 * player worked there they work at no branch until they take a manager's post. The player's branch (or the first
 * branch) becomes the one being looked at.
 */
export function closeBranch(input: GameState): Step<ClosePlan & { branchId: string; nextBranchId: string }> {
  const refusal = checkCloseBranch(input);
  if (refusal) throw new BranchMoveError(refusal);
  const plan = closePlan(input);
  const state = cloneState(input);
  const branch = state.branch;
  const branchId = branch.branchId;

  sendBranchStaffToWaiting(state, branchId);

  const keep = new Set(plan.stacksToBag);
  branch.ingredientLots = branch.ingredientLots.flatMap((l) =>
    l.location === 'central_bag' ? [l] : keep.has(`ing:${l.optionId}`) ? [{ ...l, location: 'central_bag' as const }] : [],
  );
  branch.packagingLots = branch.packagingLots.flatMap((l) =>
    l.location === 'central_bag' ? [l] : keep.has(`pkg:${l.resourceId}`) ? [{ ...l, location: 'central_bag' as const }] : [],
  );
  for (const s of plan.stacksDiscarded) postLedger(state, { type: 'branch_closed_stock_discarded', branchId, stack: s.key, assetOutThb: s.valueThb });
  if (plan.finishedUnits > 0) postLedger(state, { type: 'branch_closed_goods_discarded', branchId, units: plan.finishedUnits, assetOutThb: plan.finishedValueThb });
  branch.finishedGoods = [];

  const toBag = new Set(plan.toBag.map((e) => e.instanceId));
  for (const e of branch.installedEquipment) {
    if (toBag.has(e.instanceId)) state.centralBag.equipment.push({ ...e, installed: false, pointId: null });
  }
  for (const { equipment, priceThb } of plan.sold) {
    state.cashThb += priceThb;
    state.equipmentSoldTodayThb = (state.equipmentSoldTodayThb ?? 0) + priceThb;
    postLedger(state, { type: 'equipment_sale', equipmentId: equipment.equipmentId, instanceId: equipment.instanceId, cashInThb: priceThb, assetOutThb: equipment.bookValueThb });
  }
  branch.installedEquipment = [];
  evacuateBranchCounters(state, branch);

  state.cashThb += plan.depositThb;
  state.depositRefundTodayThb = (state.depositRefundTodayThb ?? 0) + plan.depositThb;
  postLedger(state, { type: 'area_deposit_refund', branchId, cashInThb: plan.depositThb, assetOutThb: plan.depositThb });

  if (playerBranchIdOf(state) === branchId) state.playerBranchId = null;
  // Bring another branch forward (the bag's stock travels with it), then drop the closed one.
  const player = playerBranchIdOf(state);
  const nextBranchId = player && player !== branchId ? player : branchIdsInOrder(state).find((id) => id !== branchId)!;
  focusBranch(state, nextBranchId);
  state.otherBranches = (state.otherBranches ?? []).filter((b) => b.branchId !== branchId);
  if (state.otherBranches.length === 0) delete state.otherBranches;
  postLedger(state, { type: 'branch_closed', branchId, marketAreaId: branch.marketArea?.marketAreaId ?? null });
  return { state, result: { ...plan, branchId, nextBranchId } };
}
