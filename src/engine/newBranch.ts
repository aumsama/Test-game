// Opening another branch (AUM2-CHG-135; Aum 2026-12-02, file 03 multi-branch design).
// Needs 30 played days and 100,000 baht in cash (a condition, not a fee); one branch per Market Area; the Area deposit
// (30 × the shop's rent since AUM2-CHG-152, lowered by NEG) is paid. A new branch starts empty, with no manager and reputation 0.
import { ensurePolicies } from './branchPolicy';
import {
  getProduct,
  INGREDIENT_OPTIONS,
  isToppingProduct,
  NEW_BRANCH_MIN_CASH_THB,
  NEW_BRANCH_MIN_DAY,
  orderAddOnOf,
  productIdsOf,
} from '../config';
import { applyCompanyMenuTo, companyAddOnOptionOf } from './companyMenu';
import {
  createBranch,
  type Branch,
  type BranchBrandLaunch,
  type BranchMarketArea,
  type BranchRecipe,
  type EquipmentInstance,
  type GameState,
  type HourRange,
  type Shop40Counter,
  type Shop40EquipmentPlacement,
} from '../state';
import { allBranches, branchNumber, dayStarted, findBranch, focusBranch } from './branches';
import { hasInvestorArchetype } from './hqDept';
import { depositAfterNeg } from './installation';
import { branchAreaIdsOf } from './marketAreas';
import { roundHalfUp } from './math';
import { isMenuUnlocked } from './menuUnlock';
import { branchBrandKey, branchReputationOf, normalizeBrandKey, REP_DEFAULT } from './reputation';
import { BRAND_LOOKBACK_DAYS, type ShopTakeoverOffer } from './shopTakeover';
import { cloneState, postLedger, takeId, type Step } from './step';

export type NewBranchRefusal = 'day_running' | 'too_early' | 'not_enough_cash';

/** Existing branch eligible to copy recipes, prices, toppings and add-on rice into a new branch before company registration (AUM2-CHG-190). */
export interface MenuCopyCandidate {
  branchId: string;
  shopName: string;
  recipeCount: number;
  pricedCount: number;
  toppingCount: number;
  addOnNameTh: string | null;
  totalUnits7d: number;
}

const copyBranchRecipe = (r: BranchRecipe): BranchRecipe => ({
  ...r,
  selectedOptions: { ...r.selectedOptions },
});

/**
 * Existing open branches of the same business type that have at least one copyable recipe when opening a new branch
 * before company registration (AUM2-CHG-190). Returns an empty list after registration because the company's central menu applies automatically.
 */
export function menuCopyCandidatesForBusiness(state: GameState, businessTypeId: string): MenuCopyCandidate[] {
  if (state.company) return [];
  const hasToppings = productIdsOf(businessTypeId).some(isToppingProduct);
  const addOn = orderAddOnOf(businessTypeId);
  const probeBranch = createBranch('menu_copy_probe', { businessTypeId });
  const candidates: MenuCopyCandidate[] = [];

  for (const branch of allBranches(state)) {
    if (branch.businessTypeId !== businessTypeId) continue;
    let recipeCount = 0;
    let pricedCount = 0;
    for (const productId of Object.keys(branch.recipes)) {
      if (getProduct(productId).businessTypeId !== businessTypeId) continue;
      if (!isMenuUnlocked(state, probeBranch, productId)) continue;
      recipeCount += 1;
      if ((branch.setPrices[productId] ?? 0) > 0) pricedCount += 1;
    }
    if (recipeCount === 0) continue;

    let totalUnits7d = 0;
    for (const dayEntry of branch.recentUnits ?? []) {
      if (dayEntry.day <= state.day - BRAND_LOOKBACK_DAYS || dayEntry.day > state.day) continue;
      for (const units of Object.values(dayEntry.units)) {
        if (units > 0) totalUnits7d += units;
      }
    }

    const toppingCount = hasToppings ? (branch.activeToppings ?? []).length : 0;
    let addOnNameTh: string | null = null;
    if (addOn) {
      const optionId =
        branch.orderAddOnOptionId && addOn.allowedOptions.includes(branch.orderAddOnOptionId)
          ? branch.orderAddOnOptionId
          : addOn.allowedOptions[0];
      addOnNameTh = INGREDIENT_OPTIONS[optionId]?.displayNameTh ?? null;
    }

    candidates.push({
      branchId: branch.branchId,
      shopName: branch.shopName ?? '',
      recipeCount,
      pricedCount,
      toppingCount,
      addOnNameTh,
      totalUnits7d,
    });
  }

  candidates.sort((a, b) => b.totalUnits7d - a.totalUnits7d || branchNumber(a.branchId) - branchNumber(b.branchId));
  return candidates;
}

/** Copy unlocked recipes, sell prices, active toppings and order add-on from an existing branch of the same business type. */
function copyMenuFromBranch(state: GameState, source: Branch, target: Branch): void {
  if (source.businessTypeId !== target.businessTypeId) return;
  for (const [productId, recipe] of Object.entries(source.recipes)) {
    if (getProduct(productId).businessTypeId !== target.businessTypeId) continue;
    if (!isMenuUnlocked(state, target, productId)) continue;
    target.recipes[productId] = copyBranchRecipe(recipe);
    const price = source.setPrices[productId];
    if (price != null && price > 0) target.setPrices[productId] = price;
  }
  if (productIdsOf(target.businessTypeId).some(isToppingProduct) && (source.activeToppings?.length ?? 0) > 0) {
    target.activeToppings = [...source.activeToppings!];
  }
  const addOn = orderAddOnOf(target.businessTypeId);
  if (addOn && source.orderAddOnOptionId && addOn.allowedOptions.includes(source.orderAddOnOptionId)) {
    target.orderAddOnOptionId = source.orderAddOnOptionId;
  }
}

/** Why the เปิดสาขาใหม่ button cannot start now, or null. */
export function checkNewBranch(state: GameState): NewBranchRefusal | null {
  if (dayStarted(state)) return 'day_running';
  if (state.day < NEW_BRANCH_MIN_DAY) return 'too_early';
  if (state.cashThb < NEW_BRANCH_MIN_CASH_THB) return 'not_enough_cash';
  return null;
}

/** Played days still needed before a new branch can open (0 when enough). */
export function daysUntilNewBranch(state: GameState): number {
  return Math.max(0, NEW_BRANCH_MIN_DAY - state.day);
}

export interface NewBranchInput {
  businessTypeId: string;
  provinceId: string;
  shopName: string;
  marketArea: BranchMarketArea;
  allowedHours: HourRange;
  /** The Area's deposit before NEG. */
  depositThb: number;
  /** Optional shop takeover package whose used counters & equipment are bought and installed at opening (AUM2-CHG-186). */
  takeoverOffer?: ShopTakeoverOffer | null;
  /** Optional inherited brand snapshot locking a 14-day launch reputation bonus (AUM2-CHG-186). */
  brandLaunch?: BranchBrandLaunch | null;
  /** Optional existing same-business branch id to copy recipes, prices, toppings and add-on rice from before company registration (AUM2-CHG-190). */
  copyMenuFromBranchId?: string | null;
}

export class NewBranchError extends Error {
  constructor(public readonly code: NewBranchRefusal | 'area_taken' | 'deposit_short' | 'takeover_cash_short') {
    super(`New branch refused: ${code}`);
  }
}

/** The deposit a new branch pays for an Area, after the player's NEG and growth investor perk (-10%, AUM2-CHG-184). */
export function newBranchDepositThb(state: GameState, depositThb: number): number {
  const afterNeg = depositAfterNeg(depositThb, state.traits.NEG ?? 0);
  return hasInvestorArchetype(state, 'growth') ? roundHalfUp(afterNeg * 0.9) : afterNeg;
}

/**
 * The id of the next branch: one past the highest branch number the career has ever used, so a closed branch's id
 * (still named in the ledger and in waiting employees' ids) is never given to another branch (AUM2-CHG-137).
 */
export function nextBranchId(state: GameState): string {
  const used = allBranches(state).map((b) => branchNumber(b.branchId));
  for (const e of state.ledger) if (e.type === 'branch_opened' && typeof e.branchId === 'string') used.push(branchNumber(e.branchId));
  // Branches opened before the kept ledger window (bugfix C1).
  if (state.ledgerArchive) used.push(state.ledgerArchive.maxBranchNumber);
  return `branch_${Math.max(...used) + 1}`;
}

/** Open the branch, pay its deposit (and optional takeover price) and make it the branch being looked at. */
export function openNewBranch(
  input: GameState,
  opts: NewBranchInput,
): Step<{ branchId: string; depositThb: number; takeoverPriceThb?: number }> {
  const refusal = checkNewBranch(input);
  if (refusal) throw new NewBranchError(refusal);
  if (branchAreaIdsOf(input).includes(opts.marketArea.marketAreaId)) throw new NewBranchError('area_taken');
  const depositThb = newBranchDepositThb(input, opts.depositThb);
  const takeover = opts.takeoverOffer ?? null;
  const takeoverPriceThb = takeover ? takeover.takeoverPriceThb : 0;
  if (input.cashThb < depositThb + takeoverPriceThb) {
    throw new NewBranchError(takeover ? 'takeover_cash_short' : 'deposit_short');
  }
  const state = cloneState(input);
  const branchId = nextBranchId(state);
  const branch = createBranch(branchId, {
    provinceId: opts.provinceId,
    businessTypeId: opts.businessTypeId,
    shopName: opts.shopName,
    allowedHours: opts.allowedHours,
    marketArea: opts.marketArea,
    // No manager yet: the player takes the post or appoints an employee before the branch can open.
    manager: null,
  });
  branch.openedDay = state.day;
  branch.depositThb = depositThb;

  // Populate used counters & equipment from the takeover package onto the 40 cm shop grid (AUM2-CHG-186).
  if (takeover) {
    const counterIdMap = new Map<string, string>();
    const installedCounters: Shop40Counter[] = [];
    for (const c of takeover.counters) {
      const realId = takeId(state, 'counter');
      counterIdMap.set(c.tempId, realId);
      installedCounters.push({
        id: realId,
        x: c.x,
        y: c.y,
        ...(c.quarterTurn ? { quarterTurn: true } : {}),
        ...(c.compact ? { compact: true } : {}),
        originalPurchasePriceThb: c.originalPurchasePriceThb,
        bookValueThb: c.bookValueThb,
        accumulatedDepreciationThb: c.accumulatedDepreciationThb,
      });
    }
    branch.shop40Counters = installedCounters;

    const installedEquipment: EquipmentInstance[] = [];
    for (const eq of takeover.equipment) {
      let shop40Placement: Shop40EquipmentPlacement | undefined = eq.shop40Placement ? { ...eq.shop40Placement } : undefined;
      if (shop40Placement?.surface === 'counter') {
        const mappedCounterId = counterIdMap.get(shop40Placement.counterId) ?? shop40Placement.counterId;
        shop40Placement = { ...shop40Placement, counterId: mappedCounterId };
      }
      installedEquipment.push({
        instanceId: takeId(state, 'eq'),
        equipmentId: eq.equipmentId,
        originalPurchasePriceThb: eq.originalPurchasePriceThb,
        bookValueThb: eq.bookValueThb,
        accumulatedDepreciationThb: eq.accumulatedDepreciationThb,
        installed: true,
        pointId: eq.pointId,
        ...(shop40Placement ? { shop40Placement } : {}),
        ...(eq.tablePlacement ? { tablePlacement: { ...eq.tablePlacement } } : {}),
      });
    }
    branch.installedEquipment = installedEquipment;
  }

  // Lock brand launch bonus onto the new branch (AUM2-CHG-186) and initialize two-tier reputation (AUM2-CHG-203).
  branch.reputationScore = REP_DEFAULT;
  if (opts.brandLaunch) {
    branch.brandLaunch = { ...opts.brandLaunch };
    const sourceBranch = findBranch(state, opts.brandLaunch.sourceBranchId);
    const inheritedKey = sourceBranch ? branchBrandKey(sourceBranch) : normalizeBrandKey(opts.brandLaunch.brandName);
    branch.brandKey = inheritedKey;
    if (sourceBranch && state.brandReputations?.[inheritedKey] == null) {
      (state.brandReputations ??= {})[inheritedKey] = branchReputationOf(sourceBranch);
    }
  } else {
    branch.brandKey = normalizeBrandKey(opts.shopName || opts.businessTypeId);
  }

  // A branch opened after registration starts with the company's recipes and prices (AUM2-CHG-145).
  // Before registration, the player may copy an existing same-business branch's menus and prices as a starting point (AUM2-CHG-190).
  if (state.company) {
    applyCompanyMenuTo(state.company.menu, branch);
    // ...and the company's add-on rice for its business type (bugfix B5).
    const addOnOptionId = companyAddOnOptionOf(state, branch.businessTypeId);
    if (addOnOptionId) branch.orderAddOnOptionId = addOnOptionId;
  } else if (opts.copyMenuFromBranchId) {
    const source = findBranch(state, opts.copyMenuFromBranchId);
    if (source) copyMenuFromBranch(state, source, branch);
  }
  state.otherBranches = [...(state.otherBranches ?? []), branch];
  // ...and a policy of its own (AUM2-CHG-147).
  ensurePolicies(state);
  state.cashThb -= depositThb + takeoverPriceThb;
  state.depositPaidTodayThb = (state.depositPaidTodayThb ?? 0) + depositThb;
  postLedger(state, { type: 'area_deposit', branchId, cashOutThb: depositThb, assetInThb: depositThb });
  if (takeover && takeoverPriceThb > 0) {
    postLedger(state, {
      type: 'shop_takeover',
      branchId,
      packageTier: takeover.packageTier,
      counterCount: takeover.counters.length,
      equipmentCount: takeover.equipment.length,
      cashOutThb: takeoverPriceThb,
      assetInThb: takeoverPriceThb,
    });
  }
  postLedger(state, { type: 'branch_opened', branchId, marketAreaId: opts.marketArea.marketAreaId, businessTypeId: opts.businessTypeId });
  focusBranch(state, branchId);
  return { state, result: { branchId, depositThb, ...(takeoverPriceThb > 0 ? { takeoverPriceThb } : {}) } };
}
