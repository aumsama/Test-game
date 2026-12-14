// The selling day (AUM2-CHG-087): Global Clock, readiness, hourly sales and Daily Closing at 24:00.
// File 03 "Global Clock", "Stamina", order fulfilment, "Daily Closing" order and "Loan"; file 02 D01.
import { admRentFactor } from './balanceCaps';
import {
  AREA_PROFILE,
  DAY_END_HOUR,
  DAY_START_HOUR,
  DAYS_PER_YEAR,
  DEFAULT_LOAN_TERM_YEARS,
  DEFAULT_PRODUCT_PREFERENCE,
  DELIVERY_AUDIENCE_PCT,
  DELIVERY_PLATFORM_FEE_PCT,
  MENU_PROMOTION_PREFERENCE_BONUS,
  ELECTRICITY_RATE_THB_PER_UNIT,
  MORALE,
  getEquipment,
  getPackagingOption,
  recipePackagingIds,
  getProduct,
  businessMarketProfile,
  shopSizeOf,
  productionFamiliesOf,
  SEGMENT_IDS,
  LOAN_ANNUAL_INTEREST_PCT,
  LOAN_LATE_FEE_THB,
  LOAN_PRINCIPAL_THB,
  OWNER_LOAN_ANNUAL_RATE_PCT,
  INVESTOR_RULES,
  MAX_OPEN_HOURS,
  BASE_FOOD_EXECUTION_ERROR_RATE,
  BASE_SERVICE_ERROR_RATE,
  SER_POWER_PER_POINT,
  TRAIT_POWER_PER_POINT,
  TOPPING_GRAMS_PER_CUP,
  WATER_RATE_THB_PER_UNIT,
  DINE_IN_SERVICE_TIME_MULTIPLIER,
  DINE_IN_TAKEAWAY_CONVERT_PCT,
  INGREDIENT_OPTIONS,
  SEAT_TURNS_PER_HOUR,
  SERVICE_CHARGE_PCT,
  dineInSharePct,
  orderAddOnChancePct,
  orderAddOnOf,
  sellsDineIn,
  DINE_IN_WARE_FAMILIES,
  businessOf,
  type IngredientOption,
  type SegmentId,
  type WeatherType,
  BALANCE_CAPS,
  OVERHEAD,
} from '../config';
import { bankBalanceThb, creditScoreOf, overdueDaysNow, settleBankCredits, updateCreditScore } from './bank';
import { trimOldHistory } from './archive';
import { BAD_DEBT_FROM_DAY, canRestructure, dailyPrincipalThb, isGameOver, isSeizureDay, nextSeizureInDays, seizeEquipment } from './debt';
import { debtPrepaidToday } from './debtPrepay';
import type { Branch, BranchDayResult, BranchReputationDaySummary, DayProgress, DayReport, GameState, HourRange, IngredientLot, LoanState, ProductDayTotals, SegmentSalesRow, StaffDayLine } from '../state';
import { bagEquipmentBookValueThb, equipmentBookValueThb, inventoryBookValueThb } from './assets';
import { COUNTER_DAILY_DEPRECIATION_RATE, counterBookValueThb, counterOriginalPriceThb } from './tablePlacement';
import { expectedDemand, hourOrders, mixSeed, type DemandContext, type DemandTally, type MenuEntry, type Order } from './demand';
import { createRng } from './rng';
import { demandMarketing, marketingBoost, promotedProductId, settleMarketing } from './marketing';
import { inflatedThb, inflationMultiplier } from './inflation';
import { roundHalfUp } from './math';
import {
  branchBrandKey,
  branchOpsShieldLevel,
  branchReputationOf,
  brandReputationOf,
  computeBranchDailyRepDelta,
  effectiveStarsScore,
  REP_DEFAULT,
  totalEffectiveReputation,
  updateBrandReputations,
  type DailyRepResult,
} from './reputation';
import { effectiveHourlyProductionCapacity, equipmentFoodBonus, hourlyProductionCapacity, idleProductionUnits, missingTools } from './production';
import { addDayExp } from './level';
import { dividendForProfitThb, isMonthEnd, officeRentDueThb, ownerShare, payOwnerIncome } from './company';
import { isYearEnd, recordPeriodDay } from './periodReports';
import { closeMonthOverhead, recordMonthWage, serviceChargePayoutThb } from './overhead';
import { ceoSalaryCapThb, closeTaxDay, dividendWithholdingThb, isVatRegistered, vatOfDayThb } from './tax';
import { addMorale, advanceTraining, effectiveTraits, employeeWorks, employeesOf, hasManager, isTraining, leadPointsOf, operatorCountOf, quitIfSpent, wageOf } from './staff';
import { cupToppingRng, drawToppings, toppingCandidates } from './topping';
import { marketReferencePriceForComponents, plainOptionId } from './quality';
import { cloneState, postLedger, type Step } from './step';
import {
  allBranches,
  branchCount,
  branchIdsInOrder,
  branchToday,
  branchView,
  dayRunning,
  dayStarted,
  focusBranch,
  forEachBranch,
  playerBranchIdOf,
} from './branches';
import { ageFreshLot, isWarehouseLot, isWarehousePackaging, opsPointsOf, preparationWasteRate } from './storage';
import { equipmentEffects } from './upgrade';
import { recordRecentUnits } from './companyMenu';
import { isMenuClosed, rollBranchWageRequests, runDepartmentsMorning } from './branchPolicy';
import { runScheduledPhoneOrders } from './phoneOrder';
import { closeCofounderDay } from './cofounder';
import { closeHeadOfficeBills, closeHeadOfficeMorale, processLaborClaims, valuationDue, valueCompany } from './headOffice';
import { hasInvestorArchetype, operationsDepreciationReductionPct, researchSopFoodBonus } from './hqDept';
import { checkTakeoverDeadline, openBoardMeetingIfDue, recordQuarterDayStats, rollMonthlyInvestorOffers } from './investors';
import { tickStockMarketDaily } from './stockMarket';
import { settleManagedUnitsDay } from './ma';
import { recordOwnBranchSalesDay, settleFranchiseDay } from './franchise';
import { stepHoldingDay } from './holding';
import { settleInternationalDay, stepInternationalMonth } from './international';
import { stepIncidentsDay } from './incidents';
import { halalCustomerBonusPct, isHalalLocked, isPorkProduct, stepCertificationsDay } from './certifications';
import { recordOwnBranchQcDay } from './qc';
import { rivalCompetitorDelta, stepRivalChainsMonthly } from './rivals';
import { closeLogistics } from './logistics';
import { calendarDate, companyMonthKey, MONTH_DAYS } from './calendar';
import { isMenuUnlocked } from './menuUnlock';
import {
  activeEvents,
  blockedBy,
  closedByEvent,
  eventCompetitorDelta,
  eventChannelMods,
  eventDemandPct,
  eventElectricityPct,
  eventWasteTodayThb,
  eventWasteUnsplitThb,
  isSickToday,
  marketVisitHours,
  provinceWeather,
  rentRaiseFactor,
  rollManagedWageRequest,
  rollMorningEvents,
  viralMenu,
} from './events';
import { closeWaitingDay, employeeManagedBranchIds, managerWageRuleOf, withEachBranch } from './staffMove';

export { calendarDate } from './calendar';

export function currentHour(state: GameState): number {
  return state.hour ?? DAY_START_HOUR;
}

/** Effective opening schedule for a branch, always capped at MAX_OPEN_HOURS (12h; AUM2-CHG-197). */
function branchSchedule(branch: Branch): HourRange | null {
  const s = branch.schedule ?? branch.allowedHours;
  if (!s) return null;
  return { open: s.open, close: Math.min(s.close, s.open + MAX_OPEN_HOURS) };
}

/** Today's weather in the province of the branch being looked at (each province rolls its own, AUM2-CHG-138). */
export function todayWeather(state: GameState): WeatherType {
  return provinceWeather(state, state.branch.provinceId, state.day);
}

export function loanState(state: GameState): LoanState {
  return (
    state.loan ?? {
      termYears: DEFAULT_LOAN_TERM_YEARS,
      originalPrincipalThb: LOAN_PRINCIPAL_THB,
      pastDueInterestThb: 0,
      pastDuePrincipalThb: 0,
      lateFeeDueThb: 0,
    }
  );
}

/** Everything owed to the bank now: outstanding principal, past-due interest and late fees. */
export function totalDebtThb(state: GameState): number {
  const loan = loanState(state);
  const bank = (state.bankCredits ?? []).reduce((s, c) => s + c.balanceThb, 0);
  // AUM2-CHG-144: the company's own late fees once it exists.
  return state.loanPrincipalThb + loan.pastDueInterestThb + loan.lateFeeDueThb + bank + (state.company?.lateFeeDueThb ?? 0);
}

/** A Wholesale Market visit takes 2 hours (file 03 CHG-031; 3 in a traffic jam); it needs time left before 24:00. */
export function canVisitMarket(state: GameState): boolean {
  return !state.today && currentHour(state) + marketVisitHours(state) <= DAY_END_HOUR;
}

/** Why the ตลาด tab cannot open the Wholesale Market now (AUM2-CHG-100); null when it can. */
export type MarketEntryRefusal = 'no_recipe' | 'market_closed';

export function marketEntryRefusal(state: GameState): MarketEntryRefusal | null {
  if (Object.keys(state.branch.recipes).length === 0) return 'no_recipe';
  if (!canVisitMarket(state)) return 'market_closed';
  return null;
}

export function visitMarket(input: GameState): Step<null> {
  if (!canVisitMarket(input)) throw new Error('market_closed');
  const state = cloneState(input);
  state.hour = currentHour(state) + marketVisitHours(state);
  return { state, result: null };
}

/** Products on sale today: saved recipe and a SetPrice above 0. */
export function openMenu(state: GameState): MenuEntry[] {
  const out: MenuEntry[] = [];
  const halalLocked = isHalalLocked(state, state.branch);
  const promoted = promotedProductId(state);
  const viral = viralMenu(state);
  // Order add-on (sticky rice): its price at the chosen stars and the normal (★1) price count in the price the customer
  // judges (Aum 2026-12-06, AUM2-CHG-158).
  const addOn = orderAddOnOf(state.branch.businessTypeId);
  const addOnOption = addOn ? addOnOptionOf(state.branch) : null;
  const addOnPrices = addOn ? Object.values(addOn.priceThbByStars) : [];
  const addOnFields =
    addOn && addOnOption && addOnPrices.length > 0
      ? { addOnPriceThb: inflatedThb(addOn.priceThbByStars[String(addOnOption.stars)] ?? 0, state.day), addOnReferencePriceThb: inflatedThb(Math.min(...addOnPrices), state.day) }
      : {};
  for (const [productId, recipe] of Object.entries(state.branch.recipes)) {
    const price = state.branch.setPrices[productId];
    if (!(price > 0)) continue;
    // A menu the branch policy closes is not sold there (AUM2-CHG-147).
    if (isMenuClosed(state.branch, productId)) continue;
    // A menu the branch has not unlocked is not sold there (AUM2-CHG-149).
    if (!isMenuUnlocked(state, state.branch, productId)) continue;
    // A halal brand's branches do not sell pork menus (AUM2-CHG-216).
    if (halalLocked && isPorkProduct(productId)) continue;
    const product = getProduct(productId);
    // A menu whose machine is missing or has no operator is not offered (e.g. bingsu without the ice shaver).
    if (hourlyProductionCapacity(state.branch, product.equipmentFamily, operatorCountOf(state)) <= 0) continue;
    // A menu that needs a tool the shop lacks is not offered either (coconut ice cream toast without a toaster, AUM2-CHG-156).
    if (missingTools(state.branch, productId).length > 0) continue;
    const components = product.recipeSlots.map((slot) => ({
      optionId: recipe.selectedOptions[slot.parentIngredientId],
      quantity: slot.quantity,
    }));
    const food = effectiveTraits(state).FOOD;
    const equipBonus = equipmentFoodBonus(state.branch, productId, operatorCountOf(state)) + researchSopFoodBonus(state);
    const { marketReferencePriceThb } = marketReferencePriceForComponents(components, food, equipBonus, state.day);
    // Plain price: the cheapest option in every slot, same cook and machine (Aum 2026-12-06, AUM2-CHG-160). Each
    // customer group buys less once the price passes its ceiling, a multiple of this price.
    const plainComponents = product.recipeSlots.map((slot) => ({ optionId: plainOptionId(slot.allowedOptions), quantity: slot.quantity }));
    const plainReferencePriceThb = marketReferencePriceForComponents(plainComponents, food, equipBonus, state.day).marketReferencePriceThb;
    let bonus = 0;
    for (const id of recipePackagingIds(recipe)) bonus += getPackagingOption(id).preferenceBonus;
    // Menu Promotion +2, combined with Packaging before the single normalization (file 02 Product Preference).
    if (productId === promoted) bonus += Math.round(MENU_PROMOTION_PREFERENCE_BONUS * marketingBoost(state));
    // A viral menu is ordered more often while the trend lasts (AUM2-CHG-131).
    if (viral && productId === viral.productId) bonus += viral.bonus;
    const entry: MenuEntry = { productId, setPriceThb: price, referencePriceThb: marketReferencePriceThb, plainReferencePriceThb, preference: DEFAULT_PRODUCT_PREFERENCE + bonus, ...addOnFields };
    // Boxed meal: base Product Preference by Segment from file 06 §17 (pork keeps 10 for every Segment).
    const base = businessMarketProfile(state.branch.businessTypeId).productPreference;
    const bySeg: NonNullable<MenuEntry['segmentPreference']> = {};
    for (const seg of SEGMENT_IDS) {
      const b = base[seg]?.[productId];
      if (b != null) bySeg[seg] = b + bonus;
    }
    if (Object.keys(bySeg).length > 0) entry.segmentPreference = bySeg;
    out.push(entry);
  }
  return out;
}

export type OpenRefusal = 'no_equipment' | 'no_menu' | 'no_stock' | 'no_manager' | 'past_closing' | 'event_closed' | 'relocated';

/** Ready-to-open check for the เปิดร้าน button. */
export function checkOpenShop(state: GameState): OpenRefusal | null {
  // At least one grill (pork) or stove (boxed meal) that can work with the people the shop has.
  const canMake = productionFamiliesOf(state.branch.businessTypeId).some((f) => hourlyProductionCapacity(state.branch, f, operatorCountOf(state)) > 0);
  const schedule = branchSchedule(state.branch);
  if (!schedule || currentHour(state) >= schedule.close) return 'past_closing';
  // A flood keeps the shop closed on its first days (AUM2-CHG-131).
  if (closedByEvent(state)) return 'event_closed';
  // A branch that moved to another Area today cannot sell (AUM2-CHG-137).
  if (state.branch.relocatedDay === state.day) return 'relocated';
  // Say the real cause first: a shop with no manager has no one working, so it looks like it has no equipment.
  if (!hasManager(state.branch)) return 'no_manager';
  if (!canMake) return 'no_equipment';
  const menu = openMenu(state);
  if (menu.length === 0) return 'no_menu';
  const wasteRate = preparationWasteRate(state);
  // A shop that can seat customers serves them on its own dishes, so it can open without packaging (AUM2-CHG-156).
  const packaged = !(sellsDineIn(state.branch) && seatTurnsThisHour(state.branch) > 0);
  if (!menu.some((m) => hasStockForUnit(state.branch, m.productId, wasteRate, packaged))) return 'no_stock';
  // A shop with no manager cannot open (AUM2-CHG-125): the player fills the slot on the Management screen.
  if (!hasManager(state.branch)) return 'no_manager';
  return null;
}

/** Branches that can open now, in branch-number order (AUM2-CHG-135). */
export function readyBranchIds(state: GameState): string[] {
  return branchIdsInOrder(state).filter((id) => checkOpenShop(branchView(state, id)) === null);
}

/**
 * Ready check for the one เปิดร้าน button (AUM2-CHG-135): null when at least one branch can open; otherwise why the
 * branch being looked at cannot. With one branch it is the same as checkOpenShop.
 */
export function checkOpenDay(state: GameState): OpenRefusal | null {
  const own = checkOpenShop(state);
  if (own === null || branchCount(state) === 1) return own;
  return readyBranchIds(state).length > 0 ? null : own;
}

/**
 * Open the shops: every branch that is ready opens, each at its own opening time, and the clock moves to the earliest
 * of them if it is earlier (AUM2-CHG-135). A branch that is not ready stays closed today (it still pays its rent at
 * closing). If the branch being looked at stays closed, the player's branch (or the first open one) is brought forward
 * so the selling day always looks at an open branch.
 */
export function openShop(input: GameState): Step<null> {
  const refusal = checkOpenDay(input);
  if (refusal) throw new Error(refusal);
  if (dayStarted(input)) throw new Error('already_open');
  const ready = readyBranchIds(input);
  const state = cloneState(input);
  const home = state.branch.branchId;
  const startHour = currentHour(state);
  let firstOpen = DAY_END_HOUR;
  for (const id of ready) {
    focusBranch(state, id);
    firstOpen = Math.min(firstOpen, openBranchToday(state, startHour));
  }
  focusBranch(state, home);
  state.hour = firstOpen;
  if (!state.today) {
    const player = playerBranchIdOf(state);
    focusBranch(state, player && ready.includes(player) ? player : ready[0]);
  }
  return { state, result: null };
}

/** Open the branch being looked at: today's progress and the morning check of its employees. Returns its open hour. */
function openBranchToday(state: GameState, startHour: number): number {
  const schedule = branchSchedule(state.branch)!;
  const openHour = Math.max(startHour, schedule.open);
  // Morning check (AUM2-CHG-125): employees come unless unpaid bills are carried or they are in training; a no-show
  // costs morale and a spent employee quits.
  const came: Record<string, boolean> = {};
  for (const e of employeesOf(state)) came[e.employeeId] = employeeWorks(state, e);
  state.today = {
    day: state.day,
    openHour,
    closeHour: schedule.close,
    shopClosed: false,
    hours: [],
    products: {},
    prepWasteExactThb: 0,
    ...(employeesOf(state).length > 0 ? { employeesCame: came } : {}),
  };
  const left: string[] = [];
  for (const e of [...employeesOf(state)]) {
    // Someone off sick is away without losing morale (AUM2-CHG-131).
    if (came[e.employeeId] || isTraining(e) || isSickToday(state, e.employeeId)) continue;
    addMorale(e, MORALE.noShow);
    if (quitIfSpent(state, e.employeeId)) left.push(e.name);
  }
  if (left.length > 0) state.today.employeesLeft = left;
  return openHour;
}

/**
 * Orders one operator can serve in an hour: 60 / ActualServiceTime (file 06 §1; SER lowers the controllable part).
 * Service times are the business's own (pork 0.4 + 0.8, boxed meal 0.5 + 1.0 minutes).
 */
export function serviceOrdersPerHour(ser: number, equipmentMinutes = 0, businessTypeId?: string): number {
  const profile = businessMarketProfile(businessTypeId);
  // A queue caller takes its minutes off the controllable part (AUM2-CHG-094); the fixed part always stays.
  const controllable = profile.controllableServiceMin * Math.max(0, 1 - ser * SER_POWER_PER_POINT);
  const minutes = profile.fixedServiceMin + Math.max(0, controllable - equipmentMinutes);
  return Math.floor(60 / minutes + 1e-9);
}

function stockOf(lots: readonly IngredientLot[], optionId: string): number {
  // Selling uses warehouse stock only (Aum, 2026-11-29, AUM2-CHG-089); the Central Inventory Bag is not used.
  return lots.reduce((sum, l) => (l.optionId === optionId && l.quantity > 0 && isWarehouseLot(l) ? sum + l.quantity : sum), 0);
}

function take(lots: IngredientLot[], optionId: string, amount: number): number {
  let remaining = amount;
  let cost = 0;
  for (const lot of lots) {
    if (remaining <= 1e-9) break;
    if (lot.optionId !== optionId || lot.quantity <= 0 || !isWarehouseLot(lot)) continue;
    const t = Math.min(lot.quantity, remaining);
    lot.quantity -= t;
    cost += t * lot.unitCostThb;
    remaining -= t;
  }
  return cost;
}

/** Dine-in orders are served on the shop's dishes, so they take no packaging (Aum, 2026-12-06, AUM2-CHG-156). */
function hasStockForUnit(branch: Branch, productId: string, wasteRate: number, packaged = true): boolean {
  const product = getProduct(productId);
  const recipe = branch.recipes[productId];
  for (const slot of product.recipeSlots) {
    const need = slot.quantity * (1 + wasteRate);
    if (stockOf(branch.ingredientLots, recipe.selectedOptions[slot.parentIngredientId]) + 1e-9 < need) return false;
  }
  if (!packaged) return true;
  for (const id of recipePackagingIds(recipe)) {
    if (id && !branch.packagingLots.some((l) => l.resourceId === id && l.pieces > 0 && isWarehousePackaging(l))) return false;
  }
  return true;
}

/** Make one unit from stock (caller checked hasStockForUnit): recipe + packaging cost (not for dine-in) and preparation waste. */
function makeOneUnit(
  branch: Branch,
  productId: string,
  wasteRate: number,
  packaged = true,
): { cogs: number; waste: number; byItem: Record<string, number> } {
  const product = getProduct(productId);
  const recipe = branch.recipes[productId];
  let cogs = 0;
  let waste = 0;
  const byItem: Record<string, number> = {};
  for (const slot of product.recipeSlots) {
    const optionId = recipe.selectedOptions[slot.parentIngredientId];
    const cost = take(branch.ingredientLots, optionId, slot.quantity);
    cogs += cost;
    byItem[optionId] = (byItem[optionId] ?? 0) + cost;
    if (wasteRate > 0) waste += take(branch.ingredientLots, optionId, slot.quantity * wasteRate);
  }
  for (const id of packaged ? recipePackagingIds(recipe) : []) {
    if (!id) continue;
    const lot = branch.packagingLots.find((l) => l.resourceId === id && l.pieces > 0 && isWarehousePackaging(l))!;
    lot.pieces -= 1;
    cogs += lot.unitCostThb;
    byItem[id] = (byItem[id] ?? 0) + lot.unitCostThb;
  }
  return { cogs, waste, byItem };
}

/** The player's other branches of the same business in the same province count half a competitor each (AUM2-CHG-223). */
export function ownSameProvinceCompetitors(state: GameState): number {
  const b = state.branch;
  const n = (state.otherBranches ?? []).filter((o) => o.provinceId === b.provinceId && o.businessTypeId === b.businessTypeId).length;
  return n * BALANCE_CAPS.ownBranchSameProvinceCompetitorWeight;
}

function demandContext(state: GameState): DemandContext | null {
  const area = state.branch.marketArea;
  if (!area) return null;
  // Rear-counter / shelf equipment (AUM2-CHG-094): reputation, walk-in attraction and Delivery Audience.
  const effects = equipmentEffects(state);
  const marketing = demandMarketing(state);
  return {
    gameSeed: state.gameSeed,
    day: state.day,
    weather: todayWeather(state),
    category: area.marketCategoryId,
    // Halal brand in the South, a community or a tourism area: 5% more people come (AUM2-CHG-216).
    dailyTraffic: Math.round((area.dailyTraffic * (100 + halalCustomerBonusPct(state, state.branch))) / 100),
    competitorCount: Math.max(
      0,
      area.competitorCount +
        eventCompetitorDelta(state) +
        rivalCompetitorDelta(state, state.branch.provinceId, state.branch.businessTypeId) +
        ownSameProvinceCompetitors(state),
    ),
    reputation: totalEffectiveReputation(state),
    menu: openMenu(state),
    businessTypeId: state.branch.businessTypeId,
    eventPct: eventDemandPct(state),
    eventChannel: eventChannelMods(state),
    marketing: {
      ...marketing,
      attractionA: marketing.attractionA + effects.attraction,
      deliveryAudiencePct: DELIVERY_AUDIENCE_PCT + effects.delivery_audience_pct + (hasInvestorArchetype(state, 'digital') ? 5 : 0),
    },
  };
}

/** Market share with what is set now (AUM2-CHG-111); null without a Market Area or open menu. */
export interface MarketShareNow {
  /** Shop share of the people who want to buy, 0–1. */
  share: number;
  /** People in the area expected to want to buy during today's opening hours. */
  wanted: number;
  /** Of them, expected to choose the shop (before service and stock limits). */
  chose: number;
}

export function marketShareNow(state: GameState): MarketShareNow | null {
  const ctx = demandContext(state);
  const schedule = branchSchedule(state.branch);
  if (!ctx || !schedule || ctx.menu.length === 0) return null;
  const { wanted, chose } = expectedDemand(ctx, schedule.open, schedule.close);
  if (!(wanted > 0)) return null;
  return { share: chose / wanted, wanted, chose };
}

export interface HourResult {
  sold: boolean;
}

/**
 * Run the current hour at every open branch (AUM2-CHG-135): at each one customers order (D01), the shop serves up to
 * service capacity, the grills / stoves make up to their hourly capacity from stock, and unfilled units are recorded.
 * Then clock +1 hour, once for the whole career.
 */
export function runHour(input: GameState): Step<HourResult> {
  if (!dayRunning(input)) return { state: input, result: { sold: false } };
  const state = cloneState(input);
  return { state, result: runHourOn(state) };
}

/** One hour on a state the caller already copied (AUM2-CHG-151: the rest of the day copies the game once). */
function runHourOn(state: GameState): HourResult {
  const home = state.branch.branchId;
  const hour = currentHour(state);
  let sold = false;
  let ran = false;
  let waiting = false;
  for (const id of branchIdsInOrder(state)) {
    const t = branchToday(state, id);
    if (!t || t.shopClosed) continue;
    focusBranch(state, id);
    const r = sellBranchHour(state, hour);
    if (r === 'waiting') waiting = true;
    else if (r !== 'closed') {
      ran = true;
      sold ||= r.sold;
    }
  }
  focusBranch(state, home);
  if (!ran && !waiting) return { sold: false };
  state.hour = hour + 1;
  // Closing time.
  for (const b of allBranches(state)) {
    const t = branchToday(state, b.branchId);
    if (!t || t.shopClosed) continue;
    if (state.hour >= t.closeHour) {
      t.shopClosed = true;
    }
  }
  return { sold };
}

/**
 * One hour of the branch being looked at. 'closed' when it closes now without selling, 'waiting' before its own
 * opening time, otherwise whether anything sold.
 */
function sellBranchHour(state: GameState, hour: number): 'closed' | 'waiting' | { sold: boolean } {
  const today = state.today as DayProgress;
  const branch = state.branch;

  if (hour >= today.closeHour) {
    loseWaitingDineIn(today);
    today.shopClosed = true;
    return 'closed';
  }
  if (hour < today.openHour) return 'waiting';

  const effects = equipmentEffects(state);
  // A power or water cut: no sales and no machines this hour, but the clock still runs (AUM2-CHG-131).
  const blocked = blockedBy(state, hour);
  if (blocked) {
    loseWaitingDineIn(today);
    today.hours.push({ hour, customers: 0, unitsSold: 0, unfulfilledUnits: 0, stockOutUnits: 0, revenueThb: 0, wantedCustomers: 0, choseCustomers: 0, blockedBy: blocked });
    return { sold: false };
  }
  // Worked out once for the hour: nothing in the order loop changes who works here (AUM2-CHG-151: speed).
  const traits = effectiveTraits(state);
  const serviceOrders = serviceOrdersPerHour(traits.SER, effects.service_min, state.branch.businessTypeId);
  // Service time in tenths of an order: a take-away order takes 10, a dine-in order 1.5 × that (AUM2-CHG-156).
  let serviceLeft = serviceOrders * SERVICE_STEPS;
  const dineInCost = Math.round(SERVICE_STEPS * DINE_IN_SERVICE_TIME_MULTIPLIER);
  // Hourly making capacity by machine family (includes player END +5%/pt where player works, AUM2-CHG-195).
  const gridLeft: Record<string, number> = Object.fromEntries(
    productionFamiliesOf(state.branch.businessTypeId).map((f) => [f, effectiveHourlyProductionCapacity(state, f)]),
  );
  const wasteRate = preparationWasteRate(state);
  const ctx = demandContext(state);
  const tally: DemandTally = { wanted: 0, chose: 0 };
  const fresh = ctx ? hourOrders(ctx, hour, tally) : [];
  // A Dine-in business splits its walk-in customers by the dine-in share in every shop size (AUM2-CHG-156, updated
  // AUM2-CHG-188): at a 12 m² takeaway-only shop, 30% of dine-in-intent customers switch to takeaway and the other
  // 70% walk away without counting as unfulfilled/no-seat; 24–80 m² shops seat them or record noSeatCustomers/noSeatUnits.
  const splitOn = businessOf(branch.businessTypeId).serviceStyle === 'dine_in';
  const dineInOn = sellsDineIn(branch);
  // Seated customers from last hour keep their seats and are served first (AUM2-CHG-156).
  const waiting = dineInOn ? (today.dineInWaiting ?? []) : [];
  today.dineInWaiting = [];
  let seatsLeft = dineInOn ? seatTurnsThisHour(branch) - waiting.length : 0;
  const queue: { order: Order; waited: boolean }[] = [
    ...waiting.map((w) => ({ order: { segment: w.segment as Order['segment'], units: [...w.units], pricePct: w.pricePct }, waited: true })),
    ...fresh.map((order) => ({ order, waited: false })),
  ];
  const addOn = orderAddOnOf(branch.businessTypeId);
  const addOnOption = addOn ? addOnOptionOf(branch) : null;

  let customers = 0;
  let unitsSold = 0;
  let unfulfilled = 0;
  let stockOut = 0;
  /** Units made that came out wrong or were served wrong (bugfix A4): part of `unfulfilled`, apart from stock-outs. */
  let failed = 0;
  let revenue = 0;
  let noSeat = 0;
  let noSeatUnits = 0;
  let skippedDineIn = 0;
  const lose = (order: Order) => {
    unfulfilled += order.units.length;
    for (const id of order.units) productTotals(today, id).unfulfilledUnits += 1;
  };
  const wait = (order: Order) => {
    (today.dineInWaiting ??= []).push({ segment: order.segment, units: order.units, pricePct: order.pricePct });
    dineInTotals(today).waitedCustomers += 1;
  };
  for (const [orderIndex, { order, waited }] of queue.entries()) {
    // Delivery and Social Media customers take away; walk-in customers split by the dine-in share of the hour.
    let dineIn =
      waited ||
      (splitOn &&
        order.channel !== 'delivery' &&
        !order.social &&
        createRng(mixSeed(state.gameSeed, state.day, hour, orderIndex, 0xd1e)).next() * 100 < dineInSharePct(order.segment, hour));
    if (dineIn && !waited) {
      if (!dineInOn) {
        // 12 m² takeaway-only shop (AUM2-CHG-188): 30% switch to takeaway, 70% walk away without counting as missed.
        const switchToTakeaway =
          createRng(mixSeed(state.gameSeed, state.day, hour, orderIndex, 0x7a3e)).next() * 100 < DINE_IN_TAKEAWAY_CONVERT_PCT;
        if (switchToTakeaway) {
          dineIn = false;
        } else {
          skippedDineIn += 1;
          continue;
        }
      } else {
        if (seatsLeft <= 0) {
          // No free seat in a 24–80 m² dine-in shop: customer leaves and units are tracked separately from capacity miss.
          noSeat += 1;
          noSeatUnits += order.units.length;
          lose(order);
          continue;
        }
        seatsLeft -= 1;
      }
    }
    const cost = dineIn ? dineInCost : SERVICE_STEPS;
    const canWait = dineIn && !waited;
    if (serviceLeft < cost) {
      if (canWait) wait(order);
      else lose(order);
      continue;
    }
    // A seated customer waits when the machines cannot make the whole order this hour (file shop-size §4.4).
    if (canWait && !machinesCanMake(branch, order.units, gridLeft, wasteRate, false)) {
      wait(order);
      continue;
    }
    serviceLeft -= cost;
    // SER: a wrongly served customer pays nothing and what was made for them is lost (AUM2-CHG-129).
    const serviceFailed =
      createRng(mixSeed(state.gameSeed, state.day, hour, orderIndex, 0x5e12)).next() <
      BASE_SERVICE_ERROR_RATE * Math.max(0, 1 - traits.SER * TRAIT_POWER_PER_POINT);
    let bought = 0;
    let orderRevenue = 0;
    const orderLines: Record<string, { units: number; revenue: number }> = {};
    for (const [unitIndex, productId] of order.units.entries()) {
      const totals = productTotals(today, productId);
      // Store-wide Discount / Membership pay a share of SetPrice; Delivery pays SetPrice (file 02 §D).
      const price = (branch.setPrices[productId] * (order.pricePct ?? 100)) / 100;
      const fg = branch.finishedGoods.find((g) => g.productId === productId && g.units > 0);
      if (fg) {
        fg.units -= 1;
        totals.cogsExactThb += fg.unitCogsThb;
        addItemCosts(totals, fg.unitCogsByItem ?? {});
      } else {
        if (!hasStockForUnit(branch, productId, wasteRate, !dineIn)) {
          unfulfilled += 1;
          stockOut += 1;
          totals.unfulfilledUnits += 1;
          continue;
        }
        const family = getProduct(productId).equipmentFamily;
        if ((gridLeft[family] ?? 0) <= 0 || missingTools(branch, productId).length > 0) {
          unfulfilled += 1;
          totals.unfulfilledUnits += 1;
          continue;
        }
        gridLeft[family] -= 1;
        const made = makeOneUnit(branch, productId, wasteRate, !dineIn);
        totals.cogsExactThb += made.cogs;
        addItemCosts(totals, made.byItem);
        today.prepWasteExactThb += made.waste;
        // FOOD: the unit can come out wrong and cannot be sold; its ingredients are lost (AUM2-CHG-129).
        const foodFailed =
          createRng(mixSeed(state.gameSeed, state.day, hour, orderIndex, unitIndex, 0xf00d)).next() <
          BASE_FOOD_EXECUTION_ERROR_RATE * Math.max(0, 1 - traits.FOOD * TRAIT_POWER_PER_POINT);
        if (foodFailed) {
          unfulfilled += 1;
          failed += 1;
          totals.unfulfilledUnits += 1;
          continue;
        }
      }
      // A wrongly served unit was made and is lost: it counts once as not delivered (bugfix A4).
      if (serviceFailed) {
        unfulfilled += 1;
        failed += 1;
        totals.unfulfilledUnits += 1;
        continue;
      }
      // Toppings (AUM2-CHG-124): drawn per cup, short stock drops only that topping, surcharge only when delivered, and it follows the same Discount / Membership share as the SetPrice (Aum, 2026-12-02).
      let unitPrice = price;
      for (const topping of drawToppings(toppingCandidates(branch, productId), cupToppingRng(state.gameSeed, state.day, hour, orderIndex, unitIndex))) {
        if (stockOf(branch.ingredientLots, topping.optionId) + 1e-9 < TOPPING_GRAMS_PER_CUP) continue;
        const cost = take(branch.ingredientLots, topping.optionId, TOPPING_GRAMS_PER_CUP);
        totals.cogsExactThb += cost;
        addItemCosts(totals, { [topping.optionId]: cost });
        unitPrice += (topping.surchargeThb * (order.pricePct ?? 100)) / 100;
      }
      totals.units += 1;
      totals.revenueThb += unitPrice;
      revenue += unitPrice;
      orderRevenue += unitPrice;
      bought += 1;
      const line = (orderLines[productId] ??= { units: 0, revenue: 0 });
      line.units += 1;
      line.revenue += unitPrice;
    }
    // Order add-on (sticky rice): ordered by 50%–70% of orders by segment (AUM2-CHG-213); when ordered, at least
    // one portion per unit bought (or the Segment's minimum), priced by the chosen rice's stars. When stock runs out,
    // the customer still buys the food and only the missing portions are counted (Aum 2026-12-07).
    const wantsAddOn =
      addOn != null &&
      addOnOption != null &&
      bought > 0 &&
      createRng(mixSeed(state.gameSeed, state.day, hour, orderIndex, 0xadd0)).next() * 100 < orderAddOnChancePct(addOn, order.segment);
    const addOnWanted = wantsAddOn ? Math.max(bought, addOn.minUnitsBySegment[order.segment] ?? addOn.defaultMinUnits) : 0;
    const addOnInStock = addOn && addOnOption ? Math.floor((stockOf(branch.ingredientLots, addOnOption.optionId) + 1e-9) / addOn.gramsPerUnit) : 0;
    const portions = Math.min(addOnWanted, addOnInStock);
    if (addOnWanted > portions) today.addOnShortUnits = (today.addOnShortUnits ?? 0) + (addOnWanted - portions);
    if (addOn && addOnOption && portions > 0) {
      const cost = take(branch.ingredientLots, addOnOption.optionId, portions * addOn.gramsPerUnit);
      const addOnRevenue = (portions * inflatedThb(addOn.priceThbByStars[String(addOnOption.stars)] ?? 0, state.day) * (order.pricePct ?? 100)) / 100;
      const totals = productTotals(today, addOn.addOnId);
      totals.units += portions;
      totals.revenueThb += addOnRevenue;
      totals.cogsExactThb += cost;
      addItemCosts(totals, { [addOnOption.optionId]: cost });
      revenue += addOnRevenue;
      orderRevenue += addOnRevenue;
    }
    // Dine-in: food sales kept apart, plus the 10% service charge on that food (file shop-size §4.5).
    let dineInCharge = 0;
    if (dineIn && bought > 0) {
      const d = dineInTotals(today);
      dineInCharge = (orderRevenue * SERVICE_CHARGE_PCT) / 100;
      d.customers += 1;
      d.units += bought;
      d.revenueExactThb += orderRevenue;
      d.serviceChargeExactThb += dineInCharge;
      revenue += dineInCharge;
    }
    if (bought > 0) {
      customers += 1;
      const segMap = (today.segmentSales ??= {});
      const segRow = (segMap[order.segment] ??= { customers: 0, units: 0, revenueExactThb: 0 });
      segRow.customers += 1;
      segRow.units += bought;
      segRow.revenueExactThb += orderRevenue + dineInCharge;
    }
    unitsSold += bought;
    if (order.channel === 'delivery' && bought > 0) {
      const d = (today.delivery ??= { orders: 0, units: 0, revenueExactThb: 0 });
      d.orders += 1;
      d.units += bought;
      d.revenueExactThb += orderRevenue;
      // Per-menu Delivery sales for the Daily Summary (AUM2-CHG-104).
      const byProduct = (d.byProduct ??= {});
      for (const [id, l] of Object.entries(orderLines)) {
        const row = (byProduct[id] ??= { units: 0, revenueExactThb: 0 });
        row.units += l.units;
        row.revenueExactThb += l.revenue;
      }
    }
  }
  branch.finishedGoods = branch.finishedGoods.filter((g) => g.units > 0);
  branch.ingredientLots = branch.ingredientLots.filter((l) => l.quantity > 1e-9);
  branch.packagingLots = branch.packagingLots.filter((l) => l.pieces > 0);

  const revenueThb = roundHalfUp(revenue);
  state.cashThb += revenueThb;
  branch.daySalesUnits += unitsSold;
  branch.daySalesRevenueThb += revenueThb;
  branch.operatingHoursToday += 1;
  today.hours.push({
    hour,
    customers,
    unitsSold,
    unfulfilledUnits: unfulfilled,
    stockOutUnits: stockOut,
    failedUnits: failed,
    revenueThb,
    wantedCustomers: tally.wanted,
    choseCustomers: Math.max(0, tally.chose - skippedDineIn),
    ...(noSeat ? { noSeatCustomers: noSeat, noSeatUnits } : {}),
  });
  if (noSeat) {
    const d = dineInTotals(today);
    d.noSeatCustomers += noSeat;
    d.noSeatUnits = (d.noSeatUnits ?? 0) + noSeatUnits;
  }

  return { sold: true };
}

/** Service time is counted in tenths of a take-away order, so a dine-in order can take 1.5 orders' time (AUM2-CHG-156). */
const SERVICE_STEPS = 10;

/** Seats × turns: how many seated customers the branch's tables can take this hour (file shop-size §4.2). */
export function seatTurnsThisHour(branch: Branch): number {
  // No dish set or no dishwasher: nobody can be seated (Aum, 2026-12-06, AUM2-CHG-156).
  if (missingDineInWare(branch).length > 0) return 0;
  const seats = branch.installedEquipment.reduce((s, eq) => {
    if (!eq.installed || eq.bookValueThb <= 0) return s;
    const model = getEquipment(eq.equipmentId);
    return model.family === 'table' ? s + (model.seats ?? 0) : s;
  }, 0);
  return seats * SEAT_TURNS_PER_HOUR;
}

/** Dine-in ware families (dish set, dishwasher) the branch lacks: not installed, or worn out to Book Value 0. */
export function missingDineInWare(branch: Branch): string[] {
  return DINE_IN_WARE_FAMILIES.filter(
    (family) => !branch.installedEquipment.some((eq) => eq.installed && eq.bookValueThb > 0 && getEquipment(eq.equipmentId).family === family),
  );
}

/** The rice option a branch serves with its order add-on: the player's pick, else the first allowed option. */
export function addOnOptionOf(branch: Branch): IngredientOption | null {
  const addOn = orderAddOnOf(branch.businessTypeId);
  if (!addOn) return null;
  const id = branch.orderAddOnOptionId && addOn.allowedOptions.includes(branch.orderAddOnOptionId) ? branch.orderAddOnOptionId : addOn.allowedOptions[0];
  return INGREDIENT_OPTIONS[id] ?? null;
}

/** Seated customers still waiting when the shop closes or the power goes leave without food. */
function loseWaitingDineIn(today: DayProgress) {
  for (const w of today.dineInWaiting ?? []) for (const id of w.units) productTotals(today, id).unfulfilledUnits += 1;
  today.dineInWaiting = [];
}

function dineInTotals(today: DayProgress) {
  return (today.dineIn ??= { customers: 0, units: 0, revenueExactThb: 0, serviceChargeExactThb: 0, noSeatCustomers: 0, waitedCustomers: 0 });
}

/** Can the machines make every unit of the order this hour? Units on the shelf or out of stock need no machine. */
function machinesCanMake(branch: Branch, units: readonly string[], gridLeft: Record<string, number>, wasteRate: number, packaged: boolean): boolean {
  const shelf: Record<string, number> = {};
  for (const g of branch.finishedGoods) shelf[g.productId] = (shelf[g.productId] ?? 0) + g.units;
  const need: Record<string, number> = {};
  for (const id of units) {
    if ((shelf[id] ?? 0) > 0) {
      shelf[id] -= 1;
      continue;
    }
    if (!hasStockForUnit(branch, id, wasteRate, packaged) || missingTools(branch, id).length > 0) continue;
    const family = getProduct(id).equipmentFamily;
    need[family] = (need[family] ?? 0) + 1;
  }
  return Object.entries(need).every(([f, n]) => (gridLeft[f] ?? 0) >= n);
}

function addItemCosts(totals: ProductDayTotals, costs: Record<string, number>) {
  const map = (totals.cogsByItemExact ??= {});
  for (const [id, c] of Object.entries(costs)) map[id] = (map[id] ?? 0) + c;
}

/**
 * ต้นทุนขาย by item (AUM2-CHG-097): exact costs summed over menus, then rounded with the largest-remainder
 * method so the rows add up exactly to the rounded total. Cost with no item record becomes 'other'.
 */
export function cogsItemsOf(products: ProductDayTotals[], totalThb: number): { itemId: string; thb: number }[] {
  const exact: Record<string, number> = {};
  let covered = 0;
  let all = 0;
  for (const p of products) {
    all += p.cogsExactThb;
    for (const [id, c] of Object.entries(p.cogsByItemExact ?? {})) {
      exact[id] = (exact[id] ?? 0) + c;
      covered += c;
    }
  }
  if (all - covered > 1e-6) exact.other = all - covered;
  const rows = Object.keys(exact)
    .filter((id) => exact[id] > 1e-9)
    .map((id) => ({ itemId: id, thb: Math.floor(exact[id]), rem: exact[id] - Math.floor(exact[id]) }));
  if (rows.length === 0) return [];
  let left = totalThb - rows.reduce((s, r) => s + r.thb, 0);
  const order = [...rows].sort((a, b) => b.rem - a.rem || b.thb - a.thb);
  for (let i = 0; left > 0; i = (i + 1) % order.length, left -= 1) order[i].thb += 1;
  for (let i = order.length - 1; left < 0; i = (i - 1 + order.length) % order.length) {
    if (order[i].thb > 0) {
      order[i].thb -= 1;
      left += 1;
    }
  }
  return rows.filter((r) => r.thb > 0).map(({ itemId, thb }) => ({ itemId, thb }));
}

function productTotals(today: DayProgress, productId: string) {
  return (today.products[productId] ??= { units: 0, revenueThb: 0, cogsExactThb: 0, unfulfilledUnits: 0 });
}

/** Run every remaining open hour of today at once (same results as hour by hour). */
export function runRestOfDay(input: GameState): GameState {
  if (!dayRunning(input)) return input;
  return runRestOfDayOn(cloneState(input));
}

/** The rest of the day on a state the caller owns and nothing else holds (the 7-day run, AUM2-CHG-151). */
export function runRestOfDayOn(state: GameState): GameState {
  while (dayRunning(state)) runHourOn(state);
  return state;
}

/** One branch's part of Daily Closing (AUM2-CHG-135), gathered while that branch is brought forward. */
interface BranchBooks {
  branchId: string;
  shopName: string | null;
  today: DayProgress | null;
  products: DayReport['products'];
  revenueThb: number;
  cogsThb: number;
  cogsItems: { itemId: string; thb: number }[];
  wasteThb: number;
  depreciationThb: number;
  fuelThb: number;
  electricityThb: number;
  waterThb: number;
  rentThb: number;
  openHours: number;
  deliveryRevenueThb: number;
  deliveryPlatformFeeThb: number;
  staffLines: StaffDayLine[];
  staffWageThb: number;
  /** AUM2-CHG-224: the employees' 70% of today's dine-in service charge. */
  serviceChargeStaffThb: number;
  marketing: { expenseThb: number; paidThb: number; dueThb: number };
  decorationThb: number;
  staffBonusThb: number;
  staffTrainingThb: number;
  operatingCostThb: number;
  operatingProfitThb: number;
  eventCustomerDelta?: number;
  closedEvent: string | null;
  inventoryThb: number;
  equipmentThb: number;
  repDelta?: DailyRepResult;
  reputation?: BranchReputationDaySummary;
}

/** Expected choosers with the day's events minus without them, over the hours the shop sold; null when none apply. */
function eventCustomerDeltaOf(state: GameState, today: DayProgress | null): number | undefined {
  const hours = today?.hours ?? [];
  if (!today || hours.length === 0) return undefined;
  const ctx = demandContext(state);
  const competitorDelta = eventCompetitorDelta(state);
  if (!ctx || ctx.menu.length === 0 || (!ctx.eventPct && competitorDelta === 0)) return undefined;
  const last = hours[hours.length - 1].hour + 1;
  const withEvents = expectedDemand(ctx, today.openHour, last).chose;
  const without = expectedDemand({ ...ctx, eventPct: undefined, competitorCount: ctx.competitorCount - competitorDelta }, today.openHour, last).chose;
  return Math.round(withEvents - without);
}

/**
 * First part of a branch's closing: stock, sales, waste, depreciation, fuel and utilities, rent; then the delivery
 * platform fee and the employees' wages are paid from cash (in that order, branch by branch).
 */
function closeBranchSales(state: GameState): BranchBooks {
  const branch = state.branch;
  const today = state.today ?? null;
  // Customers the day's events added or took away (expected choosers with and without them), worked out first, from
  // the shop as it sold: before depreciation, marketing days and anything else the closing changes (bugfix B4).
  const eventCustomerDelta = eventCustomerDeltaOf(state, today);

  // Reconcile stock: fresh outside a fridge is wasted; refrigerated fresh loses one day.
  let expiryWaste = 0;
  const remaining: IngredientLot[] = [];
  for (const lot of branch.ingredientLots) {
    if (lot.quantity <= 0) continue;
    if (lot.storageClass === 'fresh') {
      const aged = ageFreshLot(lot, opsPointsOf(state));
      expiryWaste += aged.wasteThb;
      if (aged.keep) remaining.push(aged.keep);
      continue;
    }
    remaining.push(lot);
  }
  branch.ingredientLots = remaining;

  // A menu whose units all came out wrong sold none but used its ingredients: its cost stays in the books (bugfix A4).
  const costed = Object.entries(today?.products ?? {}).filter(([, t]) => t.units > 0 || t.cogsExactThb > 0);
  const products = costed.map(([productId, t]) => ({
    productId,
    units: t.units,
    revenueThb: roundHalfUp(t.revenueThb),
    cogsThb: roundHalfUp(t.cogsExactThb),
  }));
  // Units per menu over the last 30 closings, for the company recipe set at registration (AUM2-CHG-145).
  recordRecentUnits(branch, state.day, products.filter((p) => p.units > 0));
  const revenueThb = (today?.hours ?? []).reduce((s, h) => s + h.revenueThb, 0);
  const cogsThb = products.reduce((s, p) => s + p.cogsThb, 0);
  const cogsItems = cogsItemsOf(costed.map(([, t]) => t), cogsThb);
  // Stock spoiled by an event this morning joins the day's waste (AUM2-CHG-131); it happened at the player's branch.
  const wasteThb = roundHalfUp(today?.prepWasteExactThb ?? 0) + roundHalfUp(expiryWaste) + eventWasteTodayThb(state, branch.branchId);

  // Depreciation of installed equipment and placed counters (capped at Book Value; reduced by operations dept in covered branches, AUM2-CHG-181).
  let depreciationThb = 0;
  const depFactor = 1 - operationsDepreciationReductionPct(state) / 100;
  for (const eq of branch.installedEquipment) {
    if (!eq.installed || eq.bookValueThb <= 0) continue;
    const posted = Math.min(roundHalfUp(eq.originalPurchasePriceThb * getEquipment(eq.equipmentId).dailyDepreciationRate * depFactor), eq.bookValueThb);
    eq.bookValueThb -= posted;
    eq.accumulatedDepreciationThb += posted;
    depreciationThb += posted;
  }
  for (const counter of branch.shop40Counters ?? []) {
    const bv = counterBookValueThb(counter);
    if (bv <= 0) continue;
    const orig = counterOriginalPriceThb(counter);
    const posted = Math.min(roundHalfUp(orig * COUNTER_DAILY_DEPRECIATION_RATE * depFactor), bv);
    counter.originalPurchasePriceThb = orig;
    counter.bookValueThb = bv - posted;
    counter.accumulatedDepreciationThb = (counter.accumulatedDepreciationThb ?? 0) + posted;
    depreciationThb += posted;
  }

  // Fuel and utilities for the hours the shop was open: equipment use + the Market Area's base use (file 06 §17).
  const openHours = branch.operatingHoursToday;
  let fuel = 0;
  let electricityUnits = 0;
  let waterUnits = 0;
  if (openHours > 0) {
    // A stove left without an operator (S05 needs two people) does not run, so it uses no fuel.
    const crew = operatorCountOf(state);
    const idle = new Set(productionFamiliesOf(state.branch.businessTypeId).flatMap((f) => idleProductionUnits(branch, f, crew)));
    for (const eq of branch.installedEquipment) {
      if (!eq.installed || idle.has(eq.instanceId)) continue;
      const model = getEquipment(eq.equipmentId);
      // Per-model fuel of grills (G01–G05) and stoves (S01–S05), file 06 §19.1; other items use none.
      if (model.family === 'grill' || model.family === 'stove') fuel += model.fuelCostThbPerHour * openHours;
      electricityUnits += model.electricityUnitsPerHour * openHours;
      waterUnits += model.waterUnitsPerHour * openHours;
    }
    if (state.branch.marketArea) {
      const profile = AREA_PROFILE[state.branch.marketArea.marketCategoryId];
      electricityUnits += profile.baseElectricityPerOpenHour * openHours;
      waterUnits += profile.baseWaterPerOpenHour * openHours;
      // Lights, fans and air of the seating area grow with the shop size (AUM2-CHG-156: 0 / 3 / 6 / 12 units an hour).
      electricityUnits += shopSizeOf(state.branch.marketArea.shopSizeSqm).seatingElectricityUnitsPerOpenHour * openHours;
    }
  }
  const fuelThb = roundHalfUp(fuel * inflationMultiplier(state.day));
  // ADM lowers the rent the shop pays (AUM2-CHG-128): 5% per point (Aum 2026-12-02: rent only).
  const admFactor = admRentFactor(state);
  // Energy cost events raise the electricity bill (AUM2-CHG-131).
  const electricityThb = roundHalfUp((electricityUnits * ELECTRICITY_RATE_THB_PER_UNIT * inflationMultiplier(state.day) * (100 + eventElectricityPct(state))) / 100);
  const waterThb = roundHalfUp(waterUnits * WATER_RATE_THB_PER_UNIT * inflationMultiplier(state.day));
  // Rent rises 5% for every full year the shop has been open (AUM2-CHG-131).
  const rentThb = roundHalfUp((state.branch.marketArea?.rentPerDay ?? 0) * admFactor * rentRaiseFactor(state));

  // Delivery: the platform keeps 30% of Delivery gross sales (file 06 §11); today's delivery cash covers it.
  const deliveryRevenueThb = roundHalfUp(today?.delivery?.revenueExactThb ?? 0);
  const deliveryPlatformFeeThb = roundHalfUp((deliveryRevenueThb * DELIVERY_PLATFORM_FEE_PCT) / 100);
  state.cashThb -= Math.min(state.cashThb, deliveryPlatformFeeThb);

  // Employee wages (AUM2-CHG-125): paid first at closing, for each day an employee worked or was in training; what
  // cash cannot cover is carried with the unpaid bills, and employees stay home next morning while any bill is carried.
  const staffLines: StaffDayLine[] = [];
  let staffWageThb = 0;
  for (const e of employeesOf(state)) {
    const trainingToday = isTraining(e);
    const worked = today?.employeesCame?.[e.employeeId] === true;
    const wageThb = worked || trainingToday ? wageOf(state, e) : 0;
    const wagePaidThb = Math.min(state.cashThb, wageThb);
    state.cashThb -= wagePaidThb;
    state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (wageThb - wagePaidThb);
    staffWageThb += wageThb;
    recordMonthWage(state, e.employeeId, wageThb);
    staffLines.push({
      employeeId: e.employeeId, name: e.name, wageThb, wagePaidThb, moraleChange: 0, moraleNow: e.morale, profit: false,
      noShow: today != null && !worked && !trainingToday && !isSickToday(state, e.employeeId), rested: false, quit: false, inTraining: trainingToday,
      ...(isSickToday(state, e.employeeId) ? { sick: true } : {}),
    });
  }

  // Dine-in service charge (AUM2-CHG-224): 70% goes to the employees who worked today, the shop keeps 30%; paid from
  // cash like wages, what cash cannot cover joins the bills not yet paid.
  const workers = staffLines.filter((l) => today?.employeesCame?.[l.employeeId] === true).length;
  const serviceChargeTodayThb = roundHalfUp(today?.dineIn?.serviceChargeExactThb ?? 0);
  const serviceChargeStaffThb = serviceChargePayoutThb(serviceChargeTodayThb, workers);
  const scPaid = Math.min(state.cashThb, serviceChargeStaffThb);
  state.cashThb -= scPaid;
  state.unpaidExpensesThb = (state.unpaidExpensesThb ?? 0) + (serviceChargeStaffThb - scPaid);

  return {
    branchId: branch.branchId,
    shopName: branch.shopName,
    today,
    products,
    revenueThb,
    cogsThb,
    cogsItems,
    wasteThb,
    depreciationThb,
    fuelThb,
    electricityThb,
    waterThb,
    rentThb,
    openHours,
    deliveryRevenueThb,
    deliveryPlatformFeeThb,
    staffLines,
    staffWageThb,
    serviceChargeStaffThb,
    marketing: { expenseThb: 0, paidThb: 0, dueThb: 0 },
    decorationThb: 0,
    staffBonusThb: 0,
    staffTrainingThb: 0,
    operatingCostThb: 0,
    operatingProfitThb: 0,
    ...(eventCustomerDelta != null ? { eventCustomerDelta } : {}),
    closedEvent: null,
    inventoryThb: 0,
    equipmentThb: 0,
  };
}

/**
 * Second part of a branch's closing, after the career's debt is settled: subscriptions, the branch's operating
 * profit, and its employees' morale for the day.
 */
function closeBranchResult(state: GameState, books: BranchBooks): void {
  const branch = state.branch;
  const today = books.today;
  // Subscriptions after loan settlement and late fee (file 03 closing step 9).
  books.marketing = settleMarketing(state);
  // Inherited brand launch 14-day countdown starts on the branch's first open selling day (AUM2-CHG-186).
  if (branch.brandLaunch) {
    if (branch.brandLaunch.startedDay == null && today != null) {
      branch.brandLaunch.startedDay = state.day;
    }
    if (branch.brandLaunch.startedDay != null) {
      branch.brandLaunch.daysLeft = Math.max(0, branch.brandLaunch.daysLeft - 1);
      if (branch.brandLaunch.daysLeft === 0) {
        if (!branch.brandKey) branch.brandKey = branchBrandKey(branch);
        delete branch.brandLaunch;
      }
    }
  }
  books.decorationThb = branch.decorationSpentTodayThb ?? 0;
  books.staffBonusThb = branch.staffBonusTodayThb ?? 0;
  books.staffTrainingThb = branch.staffTrainingTodayThb ?? 0;
  delete branch.decorationSpentTodayThb;
  delete branch.staffBonusTodayThb;
  delete branch.staffTrainingTodayThb;
  books.operatingCostThb =
    books.cogsThb + books.wasteThb + books.rentThb + books.electricityThb + books.waterThb + books.fuelThb + books.depreciationThb +
    books.deliveryPlatformFeeThb + books.marketing.expenseThb + books.decorationThb + books.staffWageThb + books.serviceChargeStaffThb +
    books.staffBonusThb + books.staffTrainingThb;
  books.operatingProfitThb = books.revenueThb - books.operatingCostThb;
  const operatingProfitThb = books.operatingProfitThb;

  // Employee morale for the day (AUM2-CHG-125). A no-show was already charged when the shop opened; someone in
  // training has no morale events; training that ends today raises the skill.
  const hoursToday = today?.hours ?? [];
  const sold = hoursToday.reduce((sum, h) => sum + h.unitsSold, 0);
  const turnedAway = hoursToday.reduce((sum, h) => sum + h.unfulfilledUnits, 0);
  const stockOut = hoursToday.reduce((sum, h) => sum + h.stockOutUnits, 0);
  const failed = hoursToday.reduce((sum, h) => sum + (h.failedUnits ?? 0), 0);
  const trained = advanceTraining(state);
  const fanMorale = equipmentEffects(state).morale_per_day;
  for (const line of books.staffLines) {
    const e = state.branch.employees?.find((x) => x.employeeId === line.employeeId);
    if (!e) continue;
    const before = e.morale;
    const worked = today?.employeesCame?.[e.employeeId] === true;
    if (worked) {
      if (line.wagePaidThb >= line.wageThb) addMorale(e, MORALE.wagePaid);
      if (books.serviceChargeStaffThb > 0) addMorale(e, OVERHEAD.serviceCharge.staffMorale);
      if (operatingProfitThb > 0) addMorale(e, MORALE.profitDay);
      if (fanMorale > 0) addMorale(e, fanMorale);
      // Stock-outs that turned away more than 1/5 of the orders.
      const [num, den] = MORALE.stockOutShareOfOrders;
      if (stockOut * den > (sold + turnedAway) * num) addMorale(e, MORALE.stockOut);
    } else if (!today && !line.inTraining && !line.sick) {
      line.rested = true;
      addMorale(e, MORALE.restDay);
    }
    // LEAD: the manager's points lift every working or resting employee's morale each day (AUM2-CHG-130).
    if (!line.inTraining) addMorale(e, leadPointsOf(state));
    line.profit = operatingProfitThb > 0;
    line.moraleChange = e.morale - before;
    line.moraleNow = e.morale;
    if (trained[e.employeeId]) line.trained = trained[e.employeeId];
    line.quit = quitIfSpent(state, e.employeeId);
  }
  for (const name of today?.employeesLeft ?? []) {
    books.staffLines.push({ employeeId: `left_${name}`, name, wageThb: 0, wagePaidThb: 0, moraleChange: 0, moraleNow: 0, profit: false, noShow: true, rested: false, quit: true, inTraining: false });
  }

  // Two-tier organic branch reputation update (AUM2-CHG-203); brand convergence runs once after all branches finish.
  const menuToday = openMenu(state);
  const pricedMenus = menuToday.filter((m) => m.referencePriceThb > 0);
  const avgPriceRatio = pricedMenus.length > 0
    ? pricedMenus.reduce((s, m) => s + m.setPriceThb / m.referencePriceThb, 0) / pricedMenus.length
    : null;
  const repDelta = computeBranchDailyRepDelta({
    opened: today != null,
    unitsSold: sold,
    unfulfilledUnits: turnedAway,
    stockOutUnits: stockOut,
    failedUnits: failed,
    noSeatUnits: today?.dineIn?.noSeatUnits ?? 0,
    waitedCustomers: today?.dineIn?.waitedCustomers ?? 0,
    avgPriceRatio,
    beforeScore: branchReputationOf(branch),
    opsShieldLevel: branchOpsShieldLevel(state, branch.branchId),
  });
  if (repDelta.after !== REP_DEFAULT || branch.reputationScore != null) {
    branch.reputationScore = repDelta.after;
  }
  books.repDelta = repDelta;

  books.closedEvent = !today ? closedByEvent(state) : null;
  // The branch's own stock and equipment; the Central Inventory Bag belongs to no branch.
  books.inventoryThb = roundHalfUp(
    inventoryBookValueThb({
      ...branch,
      ingredientLots: branch.ingredientLots.filter((l) => l.location !== 'central_bag'),
      packagingLots: branch.packagingLots.filter((l) => l.location !== 'central_bag'),
    }),
  );
  books.equipmentThb = equipmentBookValueThb(branch);
}

/** Adds rows with the same key together, keeping the order in which each key first appears. */
function mergeRows<T extends Record<string, unknown>>(rows: T[], key: keyof T, sumKeys: (keyof T)[]): T[] {
  const out = new Map<unknown, T>();
  for (const r of rows) {
    const have = out.get(r[key]);
    if (!have) {
      out.set(r[key], { ...r });
      continue;
    }
    for (const k of sumKeys) (have[k] as number) = (have[k] as number) + (r[k] as number);
  }
  return [...out.values()];
}

/** One branch's day for the Daily Summary (AUM2-CHG-135). */
function branchDayResult(b: BranchBooks): BranchDayResult {
  const hours = b.today?.hours ?? [];
  const segmentSales = segmentSalesOf(b.today);
  return {
    branchId: b.branchId,
    shopName: b.shopName,
    opened: !!b.today,
    openHour: b.today?.openHour ?? null,
    lastSellHour: hours.length ? hours[hours.length - 1].hour : null,
    customers: hours.reduce((s, h) => s + h.customers, 0),
    unitsSold: hours.reduce((s, h) => s + h.unitsSold, 0),
    unfulfilledUnits: hours.reduce((s, h) => s + h.unfulfilledUnits, 0),
    stockOutUnits: hours.reduce((s, h) => s + h.stockOutUnits, 0),
    failedUnits: hours.reduce((s, h) => s + (h.failedUnits ?? 0), 0),
    wantedCustomers: hours.reduce((s, h) => s + (h.wantedCustomers ?? 0), 0),
    choseCustomers: hours.reduce((s, h) => s + (h.choseCustomers ?? 0), 0),
    products: b.products,
    ...(segmentSales.length > 0 ? { segmentSales } : {}),
    revenueThb: b.revenueThb,
    cogsThb: b.cogsThb,
    cogsItems: b.cogsItems,
    wasteThb: b.wasteThb,
    rentThb: b.rentThb,
    electricityThb: b.electricityThb,
    waterThb: b.waterThb,
    fuelThb: b.fuelThb,
    depreciationThb: b.depreciationThb,
    operatingCostThb: b.operatingCostThb,
    operatingProfitThb: b.operatingProfitThb,
    inventoryThb: b.inventoryThb,
    equipmentThb: b.equipmentThb,
    deliveryOrders: b.today?.delivery?.orders ?? 0,
    deliveryRevenueThb: b.deliveryRevenueThb,
    deliveryPlatformFeeThb: b.deliveryPlatformFeeThb,
    deliveryProducts: deliveryProductsOf(b.today),
    ...dineInRowsOf(b.today),
    marketingThb: b.marketing.expenseThb,
    marketingPaidThb: b.marketing.paidThb,
    marketingDueThb: b.marketing.dueThb,
    decorationThb: b.decorationThb,
    staffWageThb: b.staffWageThb,
    ...(b.serviceChargeStaffThb > 0 ? { serviceChargeStaffThb: b.serviceChargeStaffThb } : {}),
    staffBonusThb: b.staffBonusThb,
    staffTrainingThb: b.staffTrainingThb,
    staff: b.staffLines,
    ...(b.eventCustomerDelta != null ? { eventCustomerDelta: b.eventCustomerDelta } : {}),
    ...(b.closedEvent ? { closedByEvent: b.closedEvent } : {}),
    ...(b.reputation ? { reputation: b.reputation } : {}),
  };
}

type DineInRows = Pick<DayReport, 'dineInCustomers' | 'dineInRevenueThb' | 'serviceChargeThb' | 'noSeatCustomers' | 'noSeatUnits' | 'addOnShortUnits'>;

/** Dine-in rows of one branch's Daily Summary (AUM2-CHG-156); none for a branch that had no dine-in or add-on today. */
function dineInRowsOf(today: DayProgress | null | undefined): DineInRows {
  const d = today?.dineIn;
  const out: DineInRows = {};
  if (d) {
    out.dineInCustomers = d.customers;
    out.dineInRevenueThb = roundHalfUp(d.revenueExactThb);
    out.serviceChargeThb = roundHalfUp(d.serviceChargeExactThb);
    out.noSeatCustomers = d.noSeatCustomers;
    if (d.noSeatUnits) out.noSeatUnits = d.noSeatUnits;
  }
  if (today?.addOnShortUnits) out.addOnShortUnits = today.addOnShortUnits;
  return out;
}

function sumDineInRows(rows: DineInRows[]): DineInRows {
  const out: DineInRows = {};
  for (const r of rows) {
    for (const k of ['dineInCustomers', 'dineInRevenueThb', 'serviceChargeThb', 'noSeatCustomers', 'noSeatUnits', 'addOnShortUnits'] as const) {
      if (r[k] != null) out[k] = (out[k] ?? 0) + (r[k] as number);
    }
  }
  return out;
}

function deliveryProductsOf(today: DayProgress | null): NonNullable<DayReport['deliveryProducts']> {
  return Object.entries(today?.delivery?.byProduct ?? {}).map(([productId, row]) => ({
    productId,
    units: row.units,
    revenueThb: roundHalfUp(row.revenueExactThb),
  }));
}

/** Per-segment sales rows for a branch's day (AUM2-CHG-198), sorted by revenue desc then customers desc. */
function segmentSalesOf(today: DayProgress | null | undefined): SegmentSalesRow[] {
  return Object.entries(today?.segmentSales ?? {})
    .filter(([, row]) => row != null && row.customers > 0)
    .map(([segmentId, row]) => ({
      segmentId: segmentId as SegmentId,
      customers: row!.customers,
      units: row!.units,
      revenueThb: roundHalfUp(row!.revenueExactThb),
    }))
    .sort((a, b) => b.revenueThb - a.revenueThb || b.customers - a.customers);
}

/**
 * Money into the company today that is not sales (bugfix A5): capital added and owner loan paid back (amountThb), a
 * warehouse deposit returned and a bought truck sold (cashInThb). Read from today's ledger entries only, so the next
 * closing never counts them again.
 */
function companyMoneyInToday(state: GameState) {
  const out = { capitalInThb: 0, ownerLoanRepaidThb: 0, warehouseDepositBackThb: 0, truckSoldThb: 0, totalThb: 0 };
  for (let i = state.ledger.length - 1; i >= 0; i--) {
    const e = state.ledger[i];
    if (e.day < state.day) break;
    if (e.day !== state.day) continue;
    const amount = Number(e.amountThb ?? 0);
    const cashIn = Number(e.cashInThb ?? 0);
    if (e.type === 'capital_increase' || e.type === 'investor_joined' || e.type === 'investor_follow_on') out.capitalInThb += amount;
    else if (e.type === 'owner_loan_repaid') out.ownerLoanRepaidThb += amount;
    else if (e.type === 'warehouse_returned') out.warehouseDepositBackThb += cashIn;
    else if (e.type === 'truck_sold') out.truckSoldThb += cashIn;
  }
  out.totalThb = out.capitalInThb + out.ownerLoanRepaidThb + out.warehouseDepositBackThb + out.truckSoldThb;
  return out;
}

/**
 * Daily Closing at 24:00 (file 03 closing order): stop sales, finalize results, reconcile stock and waste,
 * accrue rent / utilities / fuel / depreciation and interest, pay from cash, settle the loan in order
 * (past-due interest → today's interest → late fee → past-due principal → today's principal), add a late fee
 * when anything due stays unpaid, write the report, then sleep 00:00–05:00 (+20 an hour) and start the next day.
 * Cash never goes below 0: unpaid operating expenses carry to the next closing (UNRESOLVED in file 03; interim).
 * With many branches (AUM2-CHG-135) every branch closes its own books, branch by branch; bills, debt and credit are
 * paid once for the whole career; the report is all branches together, with each branch's day in `branches`.
 */
export function finishDay(input: GameState): Step<DayReport> {
  const state = cloneState(runRestOfDay(input));
  const loan = { ...loanState(state) };
  const playerId = playerBranchIdOf(state);

  const books: BranchBooks[] = [];
  forEachBranch(state, () => books.push(closeBranchSales(state)));
  // An older event waste total with no branch split is counted once for the whole career (bugfix A1).
  const unsplitEventWasteThb = eventWasteUnsplitThb(state);

  // Pay operating expenses (and any carried from before) from cash.
  // Head office rent on the last day of each month (AUM2-CHG-143).
  const officeRentThb = officeRentDueThb(state, state.day);
  const billsThb = books.reduce((s, b) => s + b.fuelThb + b.electricityThb + b.waterThb + b.rentThb, 0) + officeRentThb;
  const expensesDue = billsThb + (state.unpaidExpensesThb ?? 0);
  const expensesPaid = Math.min(state.cashThb, expensesDue);
  state.cashThb -= expensesPaid;
  state.unpaidExpensesThb = expensesDue - expensesPaid;
  // AUM2-CHG-144 / CHG-184: with a company, GameState.cashThb is the company's cash and the guarantee debt is the owner's, paid
  // from Company.ownerCashThb. The CEO salary is paid at month end from the company's cash (30% cut if board salary_objection active).
  const co = state.company ?? null;
  const monthEnd = co != null && isMonthEnd(state.day);
  let ownerIncomeToDebtThb = 0;
  // Fewer branches lower the cap: the set salary follows it down and the player is told.
  let ceoSalaryLowered: { fromThb: number; toThb: number } | undefined;
  if (co && co.ceoSalaryThb > ceoSalaryCapThb(state)) {
    ceoSalaryLowered = { fromThb: co.ceoSalaryThb, toThb: ceoSalaryCapThb(state) };
    co.ceoSalaryThb = ceoSalaryLowered.toThb;
  }
  const effectiveCeoSalary =
    co && co.ceoSalaryCutUntilDay != null && state.day <= co.ceoSalaryCutUntilDay
      ? roundHalfUp((co.ceoSalaryThb * (100 - INVESTOR_RULES.salaryCutPct)) / 100)
      : (co?.ceoSalaryThb ?? 0);
  // AUM2-CHG-225: the CEO salary is capped at 50,000 + 10,000 per branch (at most 500,000) a month.
  const ceoSalaryThb = monthEnd ? Math.min(state.cashThb, effectiveCeoSalary, ceoSalaryCapThb(state)) : 0;
  state.cashThb -= ceoSalaryThb;
  if (co && ceoSalaryThb > 0) ownerIncomeToDebtThb += payOwnerIncome(state, loan, ceoSalaryThb);
  // Head office (AUM2-CHG-146): training goes on, owed salaries first, then at month end salaries and the accounting fine.
  const hq = co ? closeHeadOfficeBills(state, monthEnd) : null;
  // Logistics (AUM2-CHG-148): truck rent and fuel today, bought trucks depreciate, warehouse rent and drivers at month end.
  const lg = co ? closeLogistics(state, monthEnd) : null;
  const logisticsCostThb = lg ? lg.truckRentThb + lg.fuelThb + lg.depreciationThb + lg.warehouseRentThb + lg.driverSalaryThb : 0;
  // Managed Units (AUM2-CHG-209): settle M&A managed branches daily and credit net profit to company cash.
  const managedUnitsDay = co ? settleManagedUnitsDay(state) : null;
  // Thai franchise (AUM2-CHG-215): royalty on franchise sales daily, new branches and their entry fees at month end.
  const franchiseDay = co ? settleFranchiseDay(state, monthEnd) : null;
  // Holding company (AUM2-CHG-219): restructure progress, the board vote and the monthly management fee.
  const holdingClosing = co ? stepHoldingDay(state, monthEnd) : null;
  // Overseas markets (AUM2-CHG-220): daily income per country, and at month end new exchange rates and master franchise growth.
  const intlDay = co ? settleInternationalDay(state) : null;
  if (co && monthEnd && intlDay) intlDay.newBranchFeesThb = stepInternationalMonth(state).newBranchFeesThb;
  else if (co && monthEnd) stepInternationalMonth(state);
  // Multi-outcome incidents (AUM2-CHG-221): expiry, chains, auto-pick of an unanswered card, and a new roll.
  const incidentDay = stepIncidentsDay(state);
  // Month-end overhead (AUM2-CHG-224): social security, equipment maintenance, POS system, and the yearly audit fee.
  const overhead = closeMonthOverhead(state, isMonthEnd(state.day), isYearEnd(state.day));
  const overheadThb = overhead.socialSecurityThb + overhead.maintenanceThb + overhead.posSystemThb + overhead.auditFeeThb;
  const cashBeforeDebtThb = state.cashThb;

  // Interest accrues on outstanding principal; then automatic settlement in file 03 order.
  const interestChargedThb = state.loanPrincipalThb > 0
    ? roundHalfUp((state.loanPrincipalThb * LOAN_ANNUAL_INTEREST_PCT) / (100 * DAYS_PER_YEAR))
    : 0;
  const scheduled = Math.min(
    dailyPrincipalThb(loan),
    Math.max(0, state.loanPrincipalThb - loan.pastDuePrincipalThb),
  );
  const pay = (due: number) => {
    if (co) {
      const paid = Math.min(co.ownerCashThb, due);
      co.ownerCashThb -= paid;
      return paid;
    }
    const paid = Math.min(state.cashThb, due);
    state.cashThb -= paid;
    return paid;
  };
  // A company pays its own late fees and bank debts first, from its own cash (AUM2-CHG-144).
  let companyLateFeePaidThb = 0;
  let bank: ReturnType<typeof settleBankCredits> | null = null;
  if (co) {
    companyLateFeePaidThb = Math.min(state.cashThb, co.lateFeeDueThb);
    state.cashThb -= companyLateFeePaidThb;
    co.lateFeeDueThb -= companyLateFeePaidThb;
    bank = settleBankCredits(state);
  }
  const pastInterestPaid = pay(loan.pastDueInterestThb);
  const interestPaid = pay(interestChargedThb);
  const lateFeePaidThb = pay(loan.lateFeeDueThb);
  const pastPrincipalPaid = pay(loan.pastDuePrincipalThb);
  const principalPaid = pay(scheduled);
  // Bank credit and emergency money after the guarantee debt (AUM2-CHG-095).
  if (!bank) bank = settleBankCredits(state);
  const ownerUnpaidToday =
    loan.pastDueInterestThb - pastInterestPaid +
    (interestChargedThb - interestPaid) +
    (loan.pastDuePrincipalThb - pastPrincipalPaid) +
    (scheduled - principalPaid);
  const unpaidToday = (co ? 0 : bank.unpaidTodayThb) + ownerUnpaidToday;
  loan.pastDueInterestThb = loan.pastDueInterestThb - pastInterestPaid + (interestChargedThb - interestPaid);
  loan.pastDuePrincipalThb = loan.pastDuePrincipalThb - pastPrincipalPaid + (scheduled - principalPaid);
  loan.lateFeeDueThb -= lateFeePaidThb;
  const ownerLateFeeChargedThb = unpaidToday > 0 ? LOAN_LATE_FEE_THB : 0;
  loan.lateFeeDueThb += ownerLateFeeChargedThb;
  const companyLateFeeChargedThb = co && bank.unpaidTodayThb > 0 ? LOAN_LATE_FEE_THB : 0;
  if (co) co.lateFeeDueThb += companyLateFeeChargedThb;
  const lateFeeChargedThb = ownerLateFeeChargedThb + companyLateFeeChargedThb;
  state.loanPrincipalThb -= pastPrincipalPaid + principalPaid;
  // Debt status (file 03, AUM2-CHG-093): count consecutive closings that end with any loan obligation unpaid. With a
  // company the owner's guarantee debt and the company's bank debts count apart; the one credit score takes the worse.
  const ownerPastDueNowThb = loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb;
  if (co) {
    loan.overdueDays = ownerPastDueNowThb > 0 ? (loan.overdueDays ?? 0) + 1 : 0;
    co.overdueDays = bank.pastDueThb + co.lateFeeDueThb > 0 ? co.overdueDays + 1 : 0;
    updateCreditScore(state, Math.max(loan.overdueDays, co.overdueDays));
  } else {
    loan.overdueDays = ownerPastDueNowThb + bank.pastDueThb > 0 ? (loan.overdueDays ?? 0) + 1 : 0;
    updateCreditScore(state, loan.overdueDays);
  }
  const overdueNow = co ? co.overdueDays : loan.overdueDays;
  // Bad debt (AUM2-CHG-098): on day 31 and every 7 days after, the bank seizes equipment and sells it for 70%. A
  // company's equipment pays only the company's debts (AUM2-CHG-144).
  state.loan = loan;
  let seizure: ReturnType<typeof seizeEquipment> = null;
  if (isSeizureDay(overdueNow)) {
    if (co) {
      const companyBook = { ...loan, pastDueInterestThb: 0, pastDuePrincipalThb: 0, lateFeeDueThb: co.lateFeeDueThb };
      seizure = seizeEquipment(state, companyBook);
      co.lateFeeDueThb = companyBook.lateFeeDueThb;
    } else {
      seizure = seizeEquipment(state, loan);
    }
  }
  // Stock the seizure threw away is that branch's waste today, booked once (bugfix A2, Aum 2026-12-09).
  if (seizure && seizure.stockDiscardedThb > 0) {
    const owner = books.find((b) => b.branchId === seizure!.branchId) ?? books[0];
    owner.wasteThb = Math.round((owner.wasteThb + seizure.stockDiscardedThb) * 100) / 100;
  }
  state.loan = loan;
  const pastDueThb =
    (co ? co.lateFeeDueThb : loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb) +
    (state.bankCredits ?? []).reduce((s, c) => s + c.pastDueThb, 0);
  const borrowedThb = state.borrowedTodayThb ?? 0;
  const equipmentSoldThb = state.equipmentSoldTodayThb ?? 0;
  state.borrowedTodayThb = 0;
  state.equipmentSoldTodayThb = 0;
  // Area deposits of a new, moved or closed branch (AUM2-CHG-137).
  const companyIn = companyMoneyInToday(state);
  const depositPaidThb = state.depositPaidTodayThb ?? 0;
  const depositRefundThb = state.depositRefundTodayThb ?? 0;
  delete state.depositPaidTodayThb;
  delete state.depositRefundTodayThb;

  // Subscriptions, operating profit and morale, branch by branch.
  const byId = new Map(books.map((b) => [b.branchId, b]));
  forEachBranch(state, () => closeBranchResult(state, byId.get(state.branch.branchId)!));
  // AUM2-CHG-203: converge brand reputations once every branch has updated its daily organic score, then build summaries.
  updateBrandReputations(state);
  for (const branch of allBranches(state)) {
    const bk = byId.get(branch.branchId);
    if (!bk?.repDelta) continue;
    const key = branchBrandKey(branch);
    bk.reputation = {
      before: bk.repDelta.before,
      after: bk.repDelta.after,
      delta: bk.repDelta.delta,
      brandAfter: brandReputationOf(state, key),
      effectiveAfter: effectiveStarsScore(state, branch),
      reasons: bk.repDelta.reasons,
    };
  }
  // Employees waiting for a branch: no wage, morale falls, training goes on (AUM2-CHG-136).
  const waitingQuit = closeWaitingDay(state);

  const sum = (pick: (b: BranchBooks) => number) => books.reduce((s, b) => s + pick(b), 0);
  const revenueThb = sum((b) => b.revenueThb);
  const cogsThb = sum((b) => b.cogsThb);
  const wasteThb = sum((b) => b.wasteThb) + unsplitEventWasteThb;
  const rentThb = sum((b) => b.rentThb);
  const electricityThb = sum((b) => b.electricityThb);
  const waterThb = sum((b) => b.waterThb);
  const fuelThb = sum((b) => b.fuelThb);
  const depreciationThb = sum((b) => b.depreciationThb);
  const deliveryRevenueThb = sum((b) => b.deliveryRevenueThb);
  const deliveryPlatformFeeThb = sum((b) => b.deliveryPlatformFeeThb);
  const staffWageThb = sum((b) => b.staffWageThb);
  const serviceChargeStaffThb = sum((b) => b.serviceChargeStaffThb);
  const staffBonusThb = sum((b) => b.staffBonusThb);
  const staffTrainingThb = sum((b) => b.staffTrainingThb);
  // Menu unlocks paid during the day (AUM2-CHG-149).
  const menuUnlockThb = state.menuUnlockTodayThb ?? 0;
  delete state.menuUnlockTodayThb;
  const hqCostThb = hq ? hq.salaryThb + hq.fineThb + hq.bonusThb + hq.trainingThb : 0;
  // Net VAT (AUM2-CHG-225): 7/107 of the day's sales less the ingredients and packaging used or wasted, once registered.
  const vatThb = isVatRegistered(state) ? vatOfDayThb(revenueThb, cogsThb + wasteThb) : 0;
  const operatingCostThb = vatThb + sum((b) => b.operatingCostThb) + unsplitEventWasteThb + officeRentThb + ceoSalaryThb + hqCostThb + logisticsCostThb + menuUnlockThb + (holdingClosing?.monthlyFeeThb ?? 0) + overheadThb;
  const operatingProfitThb = revenueThb - operatingCostThb;
  // AUM2-CHG-144 / CHG-183: the company keeps its profit (its bank interest and late fees out; the guarantee debt is
  // the owner's), then pays the month's dividend while nothing of its own (nor HQ salaries) is past due, within the
  // retained earnings. On month end, an outstanding owner loan also earns 6%/year interest for the company.
  let ownerLoanInterestThb = 0;
  let ownerLoanInterestPaidThb = 0;
  let ownerLoanInterestCapitalizedThb = 0;
  if (co && monthEnd && co.ownerLoanThb > 0) {
    const daysInMonth = MONTH_DAYS[calendarDate(state.day).month];
    ownerLoanInterestThb = roundHalfUp((co.ownerLoanThb * OWNER_LOAN_ANNUAL_RATE_PCT * daysInMonth) / (100 * DAYS_PER_YEAR));
  }
  const franchiseIncomeThb = franchiseDay ? franchiseDay.royaltyThb + franchiseDay.entryFeesThb : 0;
  // Overseas income (AUM2-CHG-220): the company's share after local costs, plus master franchise new-branch fees.
  const intlIncomeThb = intlDay ? intlDay.incomeThb + intlDay.newBranchFeesThb : 0;
  // Franchise and overseas income have no further cost to the company, so they count in full as both revenue and profit.
  const managedProfitThb = (managedUnitsDay?.profitThb ?? 0) + franchiseIncomeThb + intlIncomeThb + (incidentDay?.incomeThb ?? 0);
  const managedRevenueThb = (managedUnitsDay?.revenueThb ?? 0) + franchiseIncomeThb + Math.max(0, intlIncomeThb) + Math.max(0, incidentDay?.incomeThb ?? 0);
  const companyProfitBeforeTaxThb =
    operatingProfitThb + managedProfitThb - bank.interestChargedThb - companyLateFeeChargedThb + ownerLoanInterestThb;
  const soleProfitBeforeTaxThb = operatingProfitThb - interestChargedThb - bank.interestChargedThb - lateFeeChargedThb;
  // Thai tax (AUM2-CHG-225): overseas income was taxed abroad, so it stays out of the company's taxable profit.
  const tax = closeTaxDay(state, {
    salesThb: revenueThb,
    vatThb,
    companyRevenueThb: co ? revenueThb + managedRevenueThb - Math.max(0, intlIncomeThb) : 0,
    companyProfitThb: co ? companyProfitBeforeTaxThb - intlIncomeThb : 0,
    personalIncomeThb: co ? ceoSalaryThb : soleProfitBeforeTaxThb,
  });
  const businessTaxCostThb = tax.businessTaxThb + tax.businessSurchargeThb;
  const companyNetProfitThb = companyProfitBeforeTaxThb - (co ? businessTaxCostThb : 0);
  let dividendThb = 0;
  let dividendWhtThb = 0;
  const hqQuit: string[] = [];
  const cofounderLeft: string[] = [];
  if (co) {
    co.retainedEarningsThb += companyNetProfitThb;
    hqQuit.push(...closeHeadOfficeMorale(state, companyNetProfitThb));
    cofounderLeft.push(...closeCofounderDay(state));
    if (monthEnd && co.overdueDays === 0 && bank.pastDueThb + co.lateFeeDueThb === 0 && co.salaryDueThb === 0) {
      // AUM2-CHG-225: the dividend is the chosen share of the month's net profit (today included); none for a loss.
      const key = companyMonthKey(state.day);
      const monthProfitSoFarThb = (co.month && co.month.key === key ? co.month.profitThb : 0) + companyNetProfitThb;
      dividendThb = Math.max(0, Math.min(dividendForProfitThb(monthProfitSoFarThb, co.dividendPct), co.retainedEarningsThb, state.cashThb));
      state.cashThb -= dividendThb;
      co.retainedEarningsThb -= dividendThb;
      if (dividendThb > 0) {
        const ownerDividendThb = roundHalfUp(dividendThb * ownerShare(co));
        // 10% withholding tax on the owner's dividend; the owner gets the rest.
        dividendWhtThb = dividendWithholdingThb(ownerDividendThb);
        if (ownerDividendThb > 0) ownerIncomeToDebtThb += payOwnerIncome(state, loan, ownerDividendThb - dividendWhtThb);
      }
    }
    if (ownerLoanInterestThb > 0) {
      ownerLoanInterestPaidThb = Math.min(co.ownerCashThb, ownerLoanInterestThb);
      co.ownerCashThb -= ownerLoanInterestPaidThb;
      state.cashThb += ownerLoanInterestPaidThb;
      ownerLoanInterestCapitalizedThb = ownerLoanInterestThb - ownerLoanInterestPaidThb;
      if (ownerLoanInterestCapitalizedThb > 0) co.ownerLoanThb += ownerLoanInterestCapitalizedThb;
      postLedger(state, {
        type: 'owner_loan_interest',
        interestThb: ownerLoanInterestThb,
        paidThb: ownerLoanInterestPaidThb,
        capitalizedThb: ownerLoanInterestCapitalizedThb,
      });
    }
  }
  const staffLines = books.flatMap((b) => b.staffLines);
  const opened = books.filter((b) => b.today);
  const playerBooks = (playerId && byId.get(playerId)) || books[0];
  const hours = books.flatMap((b) => b.today?.hours ?? []);
  const lastSell = opened.map((b) => b.today!.hours).filter((h) => h.length > 0).map((h) => h[h.length - 1].hour);
  const deltas = books.map((b) => b.eventCustomerDelta).filter((d): d is number => d != null);
  const closedEvent = opened.length === 0 ? playerBooks.closedEvent : null;

  const startCashThb = state.dayStartCashThb ?? input.cashThb;
  const prepaidToday = debtPrepaidToday(state);
  const reportCashBeforeDebtThb = cashBeforeDebtThb + prepaidToday.companyTotalThb;
  const seizedPaidThb = seizure
    ? seizure.interestPaidThb + seizure.lateFeePaidThb + seizure.principalPaidThb + seizure.creditPaidThb + seizure.emergencyPaidThb
    : 0;
  // With a company the report's debt lines are the company's (its cash flow adds up); the owner's are in `owner`.
  const ownerClosingPaidThb = pastInterestPaid + interestPaid + lateFeePaidThb + pastPrincipalPaid + principalPaid;
  const ownerPaidThb = ownerClosingPaidThb + prepaidToday.ownerTotalThb;
  const debtPaidThb =
    (co ? 0 : ownerClosingPaidThb) +
    bank.creditPaidThb +
    bank.emergencyPaidThb +
    seizedPaidThb +
    companyLateFeePaidThb +
    prepaidToday.companyTotalThb;
  // Events of the day.
  const eventIds = activeEvents(state).map((e) => e.id);
  // Character EXP of the day (AUM2-CHG-142): the player's branch sold today, units of every branch, first-time goals.
  // AUM2-CHG-150 / CHG-184: the company's month and quarter stats (company report, monthly goals, board missions & trust).
  let monthProfitThb: number | null = null;
  let monthRevenueThb: number | null = null;
  if (co) {
    const key = companyMonthKey(state.day);
    const m = co.month && co.month.key === key ? co.month : { key, revenueThb: 0, costThb: 0, profitThb: 0 };
    const totalCoRevToday = revenueThb + managedRevenueThb;
    co.month = { key, revenueThb: m.revenueThb + totalCoRevToday, costThb: m.costThb + (totalCoRevToday - companyNetProfitThb), profitThb: m.profitThb + companyNetProfitThb };
    if (monthEnd) {
      monthProfitThb = co.month.profitThb;
      monthRevenueThb = co.month.revenueThb;
    }
    const staffTrainedToday = (hq?.trained.length ?? 0) + staffLines.filter((s) => s.trained).length;
    const lowMoraleQuitToday = hqQuit.length > 0 || staffLines.some((s) => s.quit) || waitingQuit.length > 0;
    recordQuarterDayStats(state, {
      revenueThb: totalCoRevToday,
      companyNetProfitThb,
      cogsThb,
      wasteThb,
      deliveryRevenueThb,
      deliveryOrders: sum((b) => b.today?.delivery?.orders ?? 0),
      dividendThb,
      monthEnd,
      monthProfitThb,
      monthRevenueThb,
      staffTrainedToday,
      lowMoraleQuitToday,
    });
  }
  const dayExp = addDayExp(state, {
    playerBranchOpened: playerId != null && byId.get(playerId)?.today != null,
    units: hours.reduce((s, h) => s + h.unitsSold, 0),
    operatingProfitThb,
    ...(co ? { company: { anyBranchOpened: opened.length > 0, netProfitThb: companyNetProfitThb, monthProfitThb } } : {}),
  });
  const mergedSegMap = new Map<SegmentId, SegmentSalesRow>();
  for (const b of books) {
    for (const row of segmentSalesOf(b.today)) {
      const existing = mergedSegMap.get(row.segmentId);
      if (existing) {
        existing.customers += row.customers;
        existing.units += row.units;
        existing.revenueThb += row.revenueThb;
      } else {
        mergedSegMap.set(row.segmentId, { ...row });
      }
    }
  }
  const mergedSegmentSales = [...mergedSegMap.values()].sort(
    (a, b) => b.revenueThb - a.revenueThb || b.customers - a.customers,
  );
  const branchRows = books.map(branchDayResult);
  const report: DayReport = {
    day: state.day,
    weather: todayWeather(state),
    opened: opened.length > 0,
    openHour: opened.length > 0 ? Math.min(...opened.map((b) => b.today!.openHour)) : null,
    lastSellHour: lastSell.length ? Math.max(...lastSell) : null,
    customers: hours.reduce((s, h) => s + h.customers, 0),
    unitsSold: hours.reduce((s, h) => s + h.unitsSold, 0),
    unfulfilledUnits: hours.reduce((s, h) => s + h.unfulfilledUnits, 0),
    stockOutUnits: hours.reduce((s, h) => s + h.stockOutUnits, 0),
    failedUnits: hours.reduce((s, h) => s + (h.failedUnits ?? 0), 0),
    wantedCustomers: hours.reduce((s, h) => s + (h.wantedCustomers ?? 0), 0),
    choseCustomers: hours.reduce((s, h) => s + (h.choseCustomers ?? 0), 0),
    products: mergeRows(books.flatMap((b) => b.products), 'productId', ['units', 'revenueThb', 'cogsThb']),
    ...(mergedSegmentSales.length > 0 ? { segmentSales: mergedSegmentSales } : {}),
    revenueThb,
    cogsThb,
    cogsItems: mergeRows(books.flatMap((b) => b.cogsItems), 'itemId', ['thb']),
    wasteThb,
    rentThb,
    ...(officeRentThb > 0 ? { officeRentThb } : {}),
    ...(ceoSalaryThb > 0 ? { ceoSalaryThb } : {}),
    ...(dividendThb > 0 ? { dividendThb } : {}),
    ...(ownerLoanInterestThb > 0 ? { ownerLoanInterestThb } : {}),
    ...(ownerLoanInterestPaidThb > 0 ? { ownerLoanInterestPaidThb } : {}),
    ...(hq && hq.salaryThb > 0 ? { hqSalaryThb: hq.salaryThb } : {}),
    ...(hq && hq.fineThb > 0 ? { accountingFineThb: hq.fineThb } : {}),
    ...(hq && hq.bonusThb > 0 ? { hqBonusThb: hq.bonusThb } : {}),
    ...(hq && hq.trainingThb > 0 ? { hqTrainingThb: hq.trainingThb } : {}),
    ...(hqQuit.length > 0 ? { hqQuit } : {}),
    ...(cofounderLeft.length > 0 ? { cofounderLeft } : {}),
    ...(ceoSalaryLowered ? { ceoSalaryLowered } : {}),
    ...(menuUnlockThb > 0 ? { menuUnlockThb } : {}),
    ...(serviceChargeStaffThb > 0 ? { serviceChargeStaffThb } : {}),
    ...(vatThb !== 0 ? { vatThb } : {}),
    ...(tax.vatPaidThb > 0 ? { vatPaidThb: tax.vatPaidThb } : {}),
    ...(tax.businessTaxThb !== 0 ? { incomeTaxThb: tax.businessTaxThb } : {}),
    ...(tax.businessSurchargeThb > 0 ? { taxSurchargeThb: tax.businessSurchargeThb } : {}),
    ...(tax.ownerTaxThb !== 0 ? { ownerIncomeTaxThb: tax.ownerTaxThb } : {}),
    ...(tax.ownerSurchargeThb > 0 ? { ownerTaxSurchargeThb: tax.ownerSurchargeThb } : {}),
    ...(tax.unpaidPaidThb > 0 ? { taxBackPaidThb: tax.unpaidPaidThb } : {}),
    ...(tax.cashPaidThb !== 0 ? { taxPaidThb: tax.cashPaidThb } : {}),
    ...(tax.ownerCashPaidThb !== 0 ? { ownerTaxPaidThb: tax.ownerCashPaidThb } : {}),
    ...(dividendWhtThb > 0 ? { dividendWhtThb } : {}),
    ...(overhead.socialSecurityThb > 0 ? { socialSecurityThb: overhead.socialSecurityThb } : {}),
    ...(overhead.maintenanceThb > 0 ? { maintenanceThb: overhead.maintenanceThb } : {}),
    ...(overhead.posSystemThb > 0 ? { posSystemThb: overhead.posSystemThb } : {}),
    ...(overhead.auditFeeThb > 0 ? { auditFeeThb: overhead.auditFeeThb } : {}),
    ...(co ? { companyNetProfitThb } : {}),
    ...(lg && lg.truckRentThb > 0 ? { truckRentThb: lg.truckRentThb } : {}),
    ...(lg && lg.fuelThb > 0 ? { truckFuelThb: lg.fuelThb } : {}),
    ...(lg && lg.depreciationThb > 0 ? { truckDepreciationThb: lg.depreciationThb } : {}),
    ...(lg && lg.warehouseRentThb > 0 ? { warehouseRentThb: lg.warehouseRentThb } : {}),
    ...(lg && lg.driverSalaryThb > 0 ? { driverSalaryThb: lg.driverSalaryThb } : {}),
    ...(co
      ? {
          owner: {
            cashEndThb: co.ownerCashThb,
            debtPaidThb: ownerPaidThb,
            principalPaidThb: pastPrincipalPaid + principalPaid + prepaidToday.ownerPrincipalThb,
            interestPaidThb: pastInterestPaid + interestPaid + prepaidToday.ownerInterestThb,
            lateFeePaidThb: lateFeePaidThb + prepaidToday.ownerLateFeeThb,
            takenByBankThb: ownerIncomeToDebtThb,
            pastDueThb: loan.pastDueInterestThb + loan.pastDuePrincipalThb + loan.lateFeeDueThb,
            overdueDays: loan.overdueDays ?? 0,
            principalLeftThb: state.loanPrincipalThb,
            ...(ownerLoanInterestPaidThb > 0 ? { ownerLoanInterestPaidThb } : {}),
            ...(ownerLoanInterestCapitalizedThb > 0 ? { ownerLoanInterestCapitalizedThb } : {}),
          },
        }
      : {}),
    electricityThb,
    waterThb,
    fuelThb,
    depreciationThb,
    operatingCostThb,
    operatingProfitThb,
    startCashThb,
    cashInThb: revenueThb + managedProfitThb,
    // Start + money in before debt − money out before debt = cash before debt (bugfix A5; AUM2-CHG-208 separates voluntary prepayment).
    cashOutThb: startCashThb + revenueThb + managedProfitThb + borrowedThb + equipmentSoldThb + depositRefundThb + companyIn.totalThb - depositPaidThb - reportCashBeforeDebtThb,
    cashBeforeDebtThb: reportCashBeforeDebtThb,
    debtPaidThb,
    cashEndThb: state.cashThb,
    principalPaidThb: (co ? 0 : pastPrincipalPaid + principalPaid + prepaidToday.companyGuaranteePrincipalThb) + (seizure?.principalPaidThb ?? 0),
    interestPaidThb: (co ? 0 : pastInterestPaid + interestPaid + prepaidToday.companyGuaranteeInterestThb) + (seizure?.interestPaidThb ?? 0),
    lateFeePaidThb: (co ? companyLateFeePaidThb : lateFeePaidThb + prepaidToday.companyGuaranteeLateFeeThb) + (seizure?.lateFeePaidThb ?? 0),
    interestChargedThb: (co ? 0 : interestChargedThb) + bank.interestChargedThb,
    lateFeeChargedThb: co ? companyLateFeeChargedThb : lateFeeChargedThb,
    pastDueThb,
    overdueDays: overdueNow,
    unpaidExpensesThb: state.unpaidExpensesThb,
    netProfitThb: co ? companyNetProfitThb : soleProfitBeforeTaxThb - businessTaxCostThb,
    loanPrincipalThb: state.loanPrincipalThb,
    inventoryThb: roundHalfUp(allBranches(state).reduce((s, b) => s + inventoryBookValueThb(b), 0)),
    equipmentThb: allBranches(state).reduce((s, b) => s + equipmentBookValueThb(b), 0) + bagEquipmentBookValueThb(state),
    deliveryOrders: sum((b) => b.today?.delivery?.orders ?? 0),
    deliveryProducts: mergeRows(books.flatMap((b) => deliveryProductsOf(b.today)), 'productId', ['units', 'revenueThb']),
    deliveryRevenueThb,
    deliveryPlatformFeeThb,
    ...sumDineInRows(books.map((b) => dineInRowsOf(b.today))),
    marketingThb: sum((b) => b.marketing.expenseThb),
    marketingPaidThb: sum((b) => b.marketing.paidThb),
    marketingDueThb: sum((b) => b.marketing.dueThb),
    decorationThb: sum((b) => b.decorationThb),
    ...(staffLines.length > 0 || staffBonusThb > 0 || staffTrainingThb > 0
      ? { staffWageThb, staffBonusThb, staffTrainingThb, staff: staffLines }
      : {}),
    borrowedThb,
    equipmentSoldThb,
    ...(depositPaidThb > 0 ? { depositPaidThb } : {}),
    ...(depositRefundThb > 0 ? { depositRefundThb } : {}),
    ...(companyIn.capitalInThb > 0 ? { capitalInThb: companyIn.capitalInThb } : {}),
    ...(companyIn.ownerLoanRepaidThb > 0 ? { ownerLoanRepaidThb: companyIn.ownerLoanRepaidThb } : {}),
    ...(companyIn.warehouseDepositBackThb > 0 ? { warehouseDepositBackThb: companyIn.warehouseDepositBackThb } : {}),
    ...(companyIn.truckSoldThb > 0 ? { truckSoldThb: companyIn.truckSoldThb } : {}),
    creditPaidThb: bank.creditPaidThb + (seizure?.creditPaidThb ?? 0) + prepaidToday.companyCreditPaidThb,
    emergencyPaidThb: bank.emergencyPaidThb + (seizure?.emergencyPaidThb ?? 0) + prepaidToday.companyEmergencyPaidThb,
    creditBalanceThb: bankBalanceThb(state, 'credit'),
    emergencyBalanceThb: bankBalanceThb(state, 'emergency'),
    ...(co ? { restructureBalanceThb: bankBalanceThb(state, 'restructure') } : {}),
    creditScore: creditScoreOf(state),
    seizedEquipmentId: seizure?.equipmentId,
    seizedThb: seizure?.priceThb,
    nextSeizureInDays: overdueNow >= BAD_DEBT_FROM_DAY ? nextSeizureInDays(overdueNow) : undefined,
    restructureOffered: canRestructure(state),
    ...(eventIds.length > 0 ? { eventIds } : {}),
    ...(deltas.length > 0 ? { eventCustomerDelta: deltas.reduce((a, b) => a + b, 0) } : {}),
    ...(closedEvent ? { closedByEvent: closedEvent } : {}),
    ...(books.length > 1 ? { branches: branchRows } : {}),
    ...(waitingQuit.length > 0 ? { waitingQuit } : {}),
    exp: dayExp,
    ...((byId.get(state.branch.branchId)?.reputation ?? books[0]?.reputation)
      ? { reputation: byId.get(state.branch.branchId)?.reputation ?? books[0]?.reputation }
      : {}),
    ...(managedUnitsDay ? { managedUnits: managedUnitsDay } : {}),
    ...(franchiseDay ? { franchise: franchiseDay } : {}),
  };
  // Each branch's profit streak for high morale, kept only while the career has many branches (AUM2-CHG-138).
  if (report.branches) {
    for (const r of report.branches) {
      const b = allBranches(state).find((x) => x.branchId === r.branchId);
      if (b) b.profitStreakDays = r.operatingProfitThb > 0 ? (b.profitStreakDays ?? 0) + 1 : 0;
    }
  }
  const {
    products: _products,
    branches: _branches,
    segmentSales: _segmentSales,
    reputation: _reputation,
    managedUnits: _managedUnits,
    franchise: _franchise,
    ...ledgerFields
  } = report;
  postLedger(state, { type: 'daily_closing', ...ledgerFields, openHours: sum((b) => b.openHours) });
  // AUM2-CHG-214: own branches' cooked or served wrong units per brand, last 7 days (store standard score).
  recordOwnBranchQcDay(state, branchRows);
  // AUM2-CHG-215: own branches' sales per brand, last 14 open days (Thai franchise sales).
  recordOwnBranchSalesDay(state, branchRows);
  // AUM2-CHG-216: certificate audits and daily criteria checks.
  const certNotices = stepCertificationsDay(state, branchRows);
  if (certNotices.length > 0) report.certNotices = certNotices;
  if (holdingClosing?.summary) report.holding = holdingClosing.summary;
  if (intlDay) report.international = intlDay;
  if (incidentDay) report.incident = incidentDay;
  // AUM2-CHG-212: accumulate monthly, quarterly, and yearly summaries from Day 1 (pre- and post-company).
  recordPeriodDay(state, report);

  // Next day: reset counters, sleep 00:00–05:00, Auto Save happens in the app after this state is set.
  for (const branch of allBranches(state)) {
    branch.daySalesUnits = 0;
    branch.daySalesRevenueThb = 0;
    branch.dayCogsThb = 0;
    branch.dayWasteExpenseThb = 0;
    branch.dayFuelExpenseThb = 0;
    branch.dayUtilityExpenseThb = 0;
    branch.dayDepreciationExpenseThb = 0;
    branch.operatingHoursToday = 0;
    delete branch.heldToday;
  }
  state.today = null;
  state.lastReport = report;
  state.day += 1;
  state.hour = DAY_START_HOUR;
  // Morning events at 05:00 (AUM2-CHG-131), before the day's starting cash so a theft shows in it. Each event happens
  // to the country, a province or one branch (AUM2-CHG-138); the roll runs with the player's branch brought forward
  // for its wage request (the first branch when the player runs none, AUM2-CHG-137).
  // Only the branch where the player works gets a wage request card (bugfix B3): the first branch only shows the
  // morning events when the player runs none, and its wage requests go to its manager or HR like any other branch.
  const home = state.branch.branchId;
  const eventBranchId = playerId ?? branchIdsInOrder(state)[0];
  focusBranch(state, eventBranchId);
  rollMorningEvents(state, playerId != null);
  focusBranch(state, home);
  // Department of Labour Protection orders due this morning (AUM2-CHG-183).
  if (state.company) processLaborClaims(state);
  // Branches an employee manages answer their own wage requests under the career's rule (AUM2-CHG-136).
  const accept = managerWageRuleOf(state) === 'accept';
  const managedIds = employeeManagedBranchIds(state, playerId ?? '');
  // After registration HR answers by the branch policy at the branches it looks after (AUM2-CHG-147).
  if (state.company) rollBranchWageRequests(state, managedIds, accept);
  else withEachBranch(state, managedIds, () => rollManagedWageRequest(state, accept));
  state.dayStartCashThb = state.cashThb;
  // Monthly national rival chain evolution at month-end closing (AUM2-CHG-209).
  if (monthEnd) stepRivalChainsMonthly(state);
  // The company is valued on the 1st of every month, from the figures to the end of the month before (AUM2-CHG-146).
  if (valuationDue(state)) state.company!.valuation = valueCompany(state);
  // Investor & Stage 3A mai stock market morning hooks (AUM2-CHG-184, AUM2-CHG-191).
  if (state.company) {
    checkTakeoverDeadline(state);
    if (!state.gameOver) {
      rollMonthlyInvestorOffers(state);
      openBoardMeetingIfDue(state);
      tickStockMarketDaily(state, { companyNetProfitThb, dividendPaidTodayThb: dividendThb });
    }
  }
  // HR and marketing carry out the branch policies before the shops open (AUM2-CHG-147).
  if (state.company) runDepartmentsMorning(state, playerId ? null : eventBranchId);
  else runScheduledPhoneOrders(state);
  // Game Over check after the forced sale (AUM2-CHG-098); the app shows the Daily Summary first.
  const canMakeOneSet = allBranches(state).some((b) => {
    const view = branchView(state, b.branchId);
    const wasteRate = preparationWasteRate(view);
    return Object.keys(b.recipes).some((id) => hasStockForUnit(b, id, wasteRate));
  });
  if (!state.gameOver && isGameOver(state, canMakeOneSet)) {
    state.gameOver = { day: report.day, overdueDays: overdueDaysNow(state) };
    postLedger(state, { type: 'game_over', day: report.day, overdueDays: overdueDaysNow(state) });
  }
  // Keep 180 days of ledger and event history in full; older entries are folded into a small summary (bugfix C1).
  trimOldHistory(state);
  return { state, result: report };
}
