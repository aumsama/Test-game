// Balance sim (step 0 of the economy rebalance, Aum 2026-12-13): a fixed "standard player" that plays a single shop
// with the real engine. Every rule here is a fixed assumption Aum approved, so a run before and after each rebalance
// PR can be compared line by line. Nothing here changes game numbers.
import {
  EQUIPMENT_CATALOG,
  DINE_IN_WARE_FAMILIES,
  branchPointsOf,
  getEquipment,
  getIngredientOption,
  getProduct,
  orderAddOnOf,
  productIdsOf,
  productionFamiliesOf,
  PACKAGING_OPTIONS,
  PACKAGING_PIECES_PER_PACK,
  PACKAGING_PIECES_PER_KG_EQ,
  stockPerPurchaseUnit,
  shopSizeOf,
  recipePackagingIds,
} from '../../src/config';
import {
  addSkillPoint,
  assignPlayerManager,
  buyAndInstallAtPoint,
  checkAddSkillPoint,
  checkCheckout,
  checkOpenShop,
  checkHire,
  deliveryBranchIds,
  logisticsRegionOf,
  checkNewBranch,
  openNewBranch,
  newBranchDepositThb,
  tierOffers,
  categorySummaries,
  branchAreaIdsOf,
  availableEmployeeCandidates,
  hireEmployee,
  appointManager,
  checkOpenDay,
  branchIdsInOrder,
  switchBranch,
  checkoutCart,
  finishDay,
  generateMarketAreas,
  findProvince,
  isMenuUnlocked,
  moveAllToWarehouse,
  openMenu,
  openShop,
  payAreaDeposit,
  progressOf,
  runRestOfDay,
  setBranchHours,
  setBranchRecipe,
  setProductPrice,
  shopSizesForBusiness,
  missingTools,
  addOnOptionOf,
  sellEquipment,
  creditAvailableThb,
  takeCredit,
  storageCapacityKgEq,
  storageFreeKgEq,
  storageUsedKgEq,
} from '../../src/engine';
import { plainOptionId } from '../../src/engine/quality';
import { allBranches as allBranchesOf } from '../../src/engine';
import type { Branch } from '../../src/state';
import { equipmentAtPoint } from '../../src/engine/installation';
import { PROVINCES } from '../../src/engine/marketAreas';
import { createNewGameState, type DayReport, type Employee, type GameState } from '../../src/state';

export const KRABI = 'UNRESOLVED-P61';
export const OPEN_HOUR = 10;
export const CLOSE_HOUR = 20;
/** Starting traits: one point in every skill (the survey's "generalist" result, 9 answers). */
export const START_TRAITS = { FOOD: 1, OPS: 1, PROC: 1, SER: 1, NEG: 1, END: 1, MKT: 1, ADM: 1, LEAD: 1 };
/** Skill points from levels go round this list, one each, always in this order. */
export const SKILL_ROUND = ['FOOD', 'SER', 'OPS', 'END', 'PROC', 'NEG', 'MKT', 'ADM', 'LEAD'] as const;
/** People one person can run per machine group (data/equipment.json maxStationsPerOperator; grill 2, others 1–2). */
const UNITS_PER_FAMILY: Record<string, number> = { grill: 2, stove: 1, blender: 2, juicer: 1, shaver: 1, espresso_machine: 1, mortar: 1 };
/** Stock kept for tomorrow: expected sales × this. */
const STOCK_BUFFER = 1.15;
/** Cash to keep for the first purchases when the kit is bought (the bank credit covers a shortfall). */
const START_STOCK_RESERVE = 20_000;
/** Expected units per menu on day 1 (before any sales history). */
const DAY1_UNITS_PER_MENU = 60;
/** Every 7 days add the next menu while storage stayed at most this full all week. */
const ADD_MENU_MAX_FILL = 0.6;
/** Cash kept back when buying bigger storage. */
const UPGRADE_CASH_RESERVE = 5_000;

/** What the standard player remembers about one branch. */
export interface BranchLog {
  branchId: string;
  /** Daily results of this branch (from the closing report). */
  history: Pick<DayReport, 'day' | 'opened' | 'unitsSold' | 'stockOutUnits' | 'products'>[];
  /** Fullest storage class right after each morning's purchase (0–1), one entry per day. */
  storageFill: number[];
  /** How many menus (in data order) the branch sells. */
  menuCount: number;
  /** Mornings when a storage class could not hold the whole purchase. */
  storageShort: { day: number; cls: 'fresh' | 'dry' }[];
  /** Shared with SimLog.notes. */
  notes: string[];
}

export interface SimLog {
  reports: DayReport[];
  notes: string[];
  branches: Record<string, BranchLog>;
}

export function newLog(notes: string[] = []): SimLog {
  return { reports: [], notes, branches: {} };
}

export function branchLogOf(log: SimLog, branchId: string): BranchLog {
  return (log.branches[branchId] ??= { branchId, history: [], storageFill: [], menuCount: 1, storageShort: [], notes: log.notes });
}

function cheapestOf(family: string): string {
  const models = Object.values(EQUIPMENT_CATALOG).filter((m) => m.family === family);
  if (models.length === 0) throw new Error(`no equipment of family ${family}`);
  return models.reduce((a, b) => (b.purchasePriceThb < a.purchasePriceThb ? b : a)).equipmentId;
}

function cheapestPackaging(category: string): string | null {
  const opts = Object.values(PACKAGING_OPTIONS).filter((p) => p.category === category);
  if (opts.length === 0) return null;
  return opts.reduce((a, b) => (b.packPriceThb < a.packPriceThb ? b : a)).resourceId;
}

/** Buy one unit of a model at the first free point that takes its family; null when no point is free or cash is short. */
function installAtFreePoint(state: GameState, equipmentId: string): GameState | null {
  const family = getEquipment(equipmentId).family;
  for (const p of branchPointsOf(state.branch)) {
    if (!p.families.includes(family)) continue;
    if (equipmentAtPoint(state, p.pointId)) continue;
    if (state.cashThb < getEquipment(equipmentId).purchasePriceThb) return null;
    return buyAndInstallAtPoint(state, equipmentId, p.pointId).state;
  }
  return null;
}

/** The kit a new shop of this business buys: see newShop. */
export function starterKit(businessTypeId: string, serviceStyle: string, tablePoints: number): string[] {
  const families = new Set<string>(productionFamiliesOf(businessTypeId));
  const tools = new Set<string>();
  for (const pid of productIdsOf(businessTypeId)) for (const f of getProduct(pid).requiresEquipmentFamilies ?? []) tools.add(f);
  const kit: string[] = [];
  for (const f of families) for (let i = 0; i < (UNITS_PER_FAMILY[f] ?? 1); i++) kit.push(cheapestOf(f));
  for (const f of tools) if (!families.has(f)) kit.push(cheapestOf(f));
  kit.push(cheapestOf('fridge'), cheapestOf('dry_cabinet'));
  if (serviceStyle === 'dine_in') {
    for (let i = 0; i < tablePoints; i++) kit.push(cheapestOf('table'));
    for (const f of DINE_IN_WARE_FAMILIES) kit.push(cheapestOf(f));
  }
  return kit;
}

/**
 * New game: Krabi, education area, low tier, the smallest shop that serves the business's style (dine-in businesses
 * the smallest dine-in size), 20-year loan, the player as manager. Kit: the cheapest model of every machine the menus
 * need, as many as one person can run; tools menus need; the cheapest fridge and dry cabinet; for dine-in, the cheapest
 * table at every table point plus dining ware. Bank credit only for what the kit and the first stock need.
 */
export function newShop(businessTypeId: string, seed: number): { state: GameState; notes: string[] } {
  const notes: string[] = [];
  const sizes = shopSizesForBusiness(businessTypeId);
  const size = sizes.find((x) => x.serviceStyle === 'dine_in') ?? sizes[0];
  const province = findProvince(KRABI);
  const area = generateMarketAreas(seed, province, 'education', size.sqm).find((a) => a.trafficTier === 'low');
  if (!area) throw new Error('no low-tier education area in Krabi');
  let s = createNewGameState(seed, {
    businessTypeId,
    provinceId: KRABI,
    shopName: `sim-${businessTypeId}`,
    allowedHours: { open: parseInt(area.allowedHours.open), close: parseInt(area.allowedHours.close) },
    traits: { ...START_TRAITS },
    marketArea: {
      marketAreaId: area.marketAreaId,
      marketCategoryId: area.marketCategoryId,
      dailyTraffic: area.dailyTraffic,
      rentPerDay: area.rentPerDay,
      competitorCount: area.competitorCount,
      shopSizeSqm: area.shopSizeSqm,
      trafficTier: area.trafficTier,
    },
    loanTermYears: 20,
    manager: null,
  });
  s = payAreaDeposit(s, area.deposit).state;
  s = assignPlayerManager(s).state;
  notes.push(
    `ทำเล ${area.marketAreaId} คนผ่านวันละ ${area.dailyTraffic} คน ค่าเช่าวันละ ${area.rentPerDay} บาท มัดจำ ${area.deposit} บาท คู่แข่ง ${area.competitorCount} ร้าน ขนาดร้าน ${size.sqm} ตร.ม.`,
  );
  const kit = starterKit(businessTypeId, size.serviceStyle, size.tablePoints);
  const kitThb = kit.reduce((a, id) => a + getEquipment(id).purchasePriceThb, 0);
  const short = kitThb + START_STOCK_RESERVE - s.cashThb;
  if (short > 0) {
    const amount = Math.min(Math.ceil(short / 10_000) * 10_000, creditAvailableThb(s));
    if (amount >= 10_000) {
      s = takeCredit(s, amount).state;
      notes.push(`กู้สินเชื่อธนาคาร ${amount} บาท (ค่าอุปกรณ์ ${kitThb} บาท + เงินซื้อของตั้งต้น ${START_STOCK_RESERVE} บาท)`);
    }
  }
  for (const id of kit) {
    const next = installAtFreePoint(s, id);
    if (!next) notes.push(`ติดตั้ง ${id} ไม่ได้ (ไม่มีจุดว่างหรือเงินไม่พอ)`);
    else s = next;
  }
  notes.push(`ชุดอุปกรณ์: ${kit.join(', ')} รวม ${kitThb} บาท`);
  s = setBranchHours(s, OPEN_HOUR, CLOSE_HOUR).state;
  s = setPlainMenus(s, 1);
  return { state: s, notes };
}

/** Menus the branch can sell now (unlocked, tools installed), in data order. */
export function sellableMenuIds(state: GameState): string[] {
  return productIdsOf(state.branch.businessTypeId).filter((pid) => isMenuUnlocked(state, state.branch, pid) && missingTools(state.branch, pid).length === 0);
}

/** The first menuCount menus with the plain option in each slot and the cheapest packaging, priced at reference. */
export function setPlainMenus(input: GameState, menuCount: number): GameState {
  let s = input;
  const box = cheapestPackaging('box');
  const bag = cheapestPackaging('bag');
  const cup = cheapestPackaging('cup');
  for (const pid of sellableMenuIds(s).slice(0, menuCount)) {
    if (s.branch.recipes[pid]) continue;
    const product = getProduct(pid);
    const options: Record<string, string> = {};
    for (const slot of product.recipeSlots) options[slot.parentIngredientId] = plainOptionId(slot.allowedOptions);
    s = setBranchRecipe(s, pid, options, {
      boxResourceId: product.requiresBox ? box : null,
      bagResourceId: product.requiresBag ? bag : null,
      cupResourceId: product.requiresCup ? cup : null,
    }).state;
    s = setProductPrice(s, pid, 1).state;
  }
  return priceAtReference(s);
}

/** Set every menu's price to today's reference price (it moves with FOOD, so this runs every morning). */
export function priceAtReference(input: GameState): GameState {
  let s = input;
  for (const m of openMenu(s)) {
    if (m.setPriceThb !== m.referencePriceThb) s = setProductPrice(s, m.productId, m.referencePriceThb).state;
  }
  return s;
}

/**
 * Storage upgrade: when a class was too small on 2 of the last 3 mornings, buy the next larger model of that family
 * (when cash covers it plus a reserve), put it where the old one stood and sell the old one at its book value.
 */
function maybeUpgradeStorage(input: GameState, log: BranchLog): GameState {
  let s = input;
  for (const cls of ['fresh', 'dry'] as const) {
    const recent = log.storageShort.filter((x) => x.cls === cls && x.day >= s.day - 3).length;
    if (recent < 2) continue;
    const family = cls === 'fresh' ? 'fridge' : 'dry_cabinet';
    const current = s.branch.installedEquipment.find((e) => e.installed && getEquipment(e.equipmentId).family === family);
    if (!current || !current.pointId) continue;
    const cap = getEquipment(current.equipmentId).capacityKgEq ?? 0;
    const next = Object.values(EQUIPMENT_CATALOG)
      .filter((m) => m.family === family && (m.capacityKgEq ?? 0) > cap)
      .sort((a, b) => (a.capacityKgEq ?? 0) - (b.capacityKgEq ?? 0))[0];
    if (!next || s.cashThb < next.purchasePriceThb + UPGRADE_CASH_RESERVE) continue;
    const old = current.instanceId;
    s = buyAndInstallAtPoint(s, next.equipmentId, current.pointId).state;
    const sold = sellEquipment(s, old);
    s = moveAllToWarehouse(sold.state).state;
    log.storageShort = log.storageShort.filter((x) => x.cls !== cls);
    log.notes.push(`วัน ${s.day}: เปลี่ยน${cls === 'fresh' ? 'ตู้เย็น' : 'ตู้ของแห้ง'}เป็น ${next.equipmentId} ราคา ${next.purchasePriceThb} บาท ขายตัวเก่าได้ ${sold.result.priceThb} บาท`);
  }
  return s;
}

/** Expected units per menu: average demand (sold + not served for lack of stock) of the last 3 days. */
function expectedUnits(log: BranchLog, productId: string, menuCount: number): number {
  const last = log.history.slice(-3).filter((r) => r.opened);
  if (last.length === 0) return DAY1_UNITS_PER_MENU;
  // A menu added in the last 3 days has no full history yet: expect what an average menu sold.
  const daysOnMenu = last.filter((r) => r.products.some((x) => x.productId === productId)).length;
  const sold = last.reduce((a, r) => a + r.unitsSold, 0);
  const lost = last.reduce((a, r) => a + (r.stockOutUnits ?? 0), 0);
  if (daysOnMenu < last.length) return (sold + lost) / last.length / Math.max(1, menuCount);
  let units = 0;
  for (const r of last) units += r.products.find((x) => x.productId === productId)?.units ?? 0;
  // Units lost to stock-outs are spread over the menus by their share of sales.
  const share = sold > 0 ? units / sold : 1 / Math.max(1, menuCount);
  return (units + lost * share) / last.length;
}

/** Morning purchase: buy what tomorrow's expected sales need, minus stock on hand, in whole market units. */
export function morningPurchase(input: GameState, log: BranchLog): GameState {
  let s = input;
  const needMilli = new Map<string, number>();
  const needPieces = new Map<string, number>();
  const menuCount = openMenu(s).length;
  for (const [pid, recipe] of Object.entries(s.branch.recipes)) {
    if (!(s.branch.setPrices[pid] > 0)) continue;
    const units = Math.ceil(expectedUnits(log, pid, menuCount) * STOCK_BUFFER);
    if (units <= 0) continue;
    const product = getProduct(pid);
    for (const slot of product.recipeSlots) {
      const id = recipe.selectedOptions[slot.parentIngredientId];
      needMilli.set(id, (needMilli.get(id) ?? 0) + slot.quantity * units);
    }
    for (const id of recipePackagingIds(recipe)) if (id) needPieces.set(id, (needPieces.get(id) ?? 0) + units);
  }
  // Order add-on (sticky rice): about one portion per menu unit sold.
  const addOn = orderAddOnOf(s.branch.businessTypeId);
  const addOnOption = addOn ? addOnOptionOf(s.branch) : null;
  if (addOn && addOnOption) {
    let units = 0;
    for (const pid of Object.keys(s.branch.recipes)) if (s.branch.setPrices[pid] > 0) units += expectedUnits(log, pid, menuCount);
    const id = addOnOption.optionId;
    needMilli.set(id, (needMilli.get(id) ?? 0) + addOn.gramsPerUnit * Math.ceil(units * STOCK_BUFFER));
  }
  const lines: { kind: 'ingredient' | 'packaging'; id: string; quantity: number }[] = [];
  for (const [id, need] of needMilli) {
    const have = s.branch.ingredientLots.filter((l) => l.optionId === id).reduce((a, l) => a + l.quantity, 0);
    const per = stockPerPurchaseUnit(getIngredientOption(id));
    const q = Math.ceil((need - have) / per - 1e-9);
    if (q > 0) lines.push({ kind: 'ingredient', id, quantity: q });
  }
  for (const [id, need] of needPieces) {
    const have = s.branch.packagingLots.filter((l) => l.resourceId === id).reduce((a, l) => a + l.pieces, 0);
    const q = Math.ceil((need - have) / PACKAGING_PIECES_PER_PACK - 1e-9);
    if (q > 0) lines.push({ kind: 'packaging', id, quantity: q });
  }
  if (lines.length === 0) {
    log.storageFill.push(fillOf(s));
    return s;
  }
  // Scale down a storage class that would overflow (whole market units, at least what fits).
  for (const cls of ['fresh', 'dry'] as const) {
    const free = storageFreeKgEq(s, cls);
    const kg = (l: (typeof lines)[number]) =>
      l.kind === 'packaging' ? (l.quantity * PACKAGING_PIECES_PER_PACK) / PACKAGING_PIECES_PER_KG_EQ : (l.quantity * stockPerPurchaseUnit(getIngredientOption(l.id))) / 1000;
    const inCls = lines.filter((l) => (l.kind === 'packaging' ? 'dry' : getIngredientOption(l.id).storageClass === 'fresh' ? 'fresh' : 'dry') === cls);
    const total = inCls.reduce((a, l) => a + kg(l), 0);
    if (total > free && total > 0) {
      const f = free / total;
      // Every line keeps at least one unit (a missing small item stops the whole menu); big lines give up the rest.
      for (const l of inCls) l.quantity = Math.max(1, Math.floor(l.quantity * f));
      for (let guard = 0; guard < 10_000 && inCls.reduce((a, l) => a + kg(l), 0) > free; guard++) {
        const biggest = inCls.filter((l) => l.quantity > 1).sort((a, b) => kg(b) - kg(a))[0];
        if (!biggest) break;
        biggest.quantity -= 1;
      }
      log.storageShort.push({ day: s.day, cls });
    }
  }
  // Scale down when cash is short.
  let factor = 1;
  for (let i = 0; i < 20; i++) {
    const scaled = lines.map((l) => ({ ...l, quantity: Math.max(0, Math.floor(l.quantity * factor)) })).filter((l) => l.quantity > 0);
    if (scaled.length === 0) break;
    const check = checkCheckout(s, scaled);
    if (!check.refusal) {
      s = checkoutCart(s, scaled).state;
      break;
    }
    if (check.refusal !== 'insufficient_cash') {
      log.notes.push(`วัน ${s.day}: ซื้อของไม่ได้ (${check.refusal})`);
      break;
    }
    factor *= 0.8;
  }
  s = moveAllToWarehouse(s).state;
  log.storageFill.push(fillOf(s));
  return s;
}

function fillOf(s: GameState): number {
  let max = 0;
  for (const cls of ['fresh', 'dry'] as const) {
    const cap = storageCapacityKgEq(s, cls);
    if (cap > 0) max = Math.max(max, storageUsedKgEq(s, cls) / cap);
  }
  return max;
}

/** Every 7 days: add the next menu when storage was never fuller than ADD_MENU_MAX_FILL during the week. */
function maybeAddMenu(input: GameState, log: BranchLog): GameState {
  const week = log.storageFill.slice(-7);
  if (week.length < 7 || input.day % 7 !== 1) return input;
  if (Math.max(...week) > ADD_MENU_MAX_FILL) return input;
  const all = sellableMenuIds(input);
  if (log.menuCount >= all.length) return input;
  log.menuCount += 1;
  log.notes.push(`วัน ${input.day}: เพิ่มเมนูที่ ${log.menuCount} (${all[log.menuCount - 1]})`);
  return setPlainMenus(input, log.menuCount);
}

/** Skill points: one each round the fixed list, skipping a skill that is capped or needs a higher level. */
export function spendSkillPoints(input: GameState): GameState {
  let s = input;
  for (let guard = 0; guard < 50 && progressOf(s).points > 0; guard++) {
    const counts = SKILL_ROUND.map((t) => s.traits[t] ?? 0);
    const min = Math.min(...counts.filter((_, i) => checkAddSkillPoint(s, SKILL_ROUND[i]) === null));
    const pick = SKILL_ROUND.find((t) => (s.traits[t] ?? 0) === min && checkAddSkillPoint(s, t) === null);
    if (!pick) break;
    s = addSkillPoint(s, pick).state;
  }
  return s;
}

/** Replace a machine whose book value reached 0 with a new unit of the same model at the same point. */
export function replaceWornOut(input: GameState, log: { notes: string[] }): GameState {
  let s = input;
  for (const eq of [...s.branch.installedEquipment]) {
    if (!eq.installed || eq.bookValueThb > 0 || !eq.pointId) continue;
    const price = getEquipment(eq.equipmentId).purchasePriceThb;
    if (s.cashThb < price) continue;
    try {
      const bought = buyAndInstallAtPoint(s, eq.equipmentId, eq.pointId);
      s = bought.state;
      // The worn-out unit (book value 0) goes to the bag; sell it so the bag does not fill up.
      if (bought.result.movedToBag) s = sellEquipment(s, bought.result.movedToBag.instanceId).state;
      log.notes.push(`วัน ${s.day}: เปลี่ยน ${eq.equipmentId} ที่หมดอายุ ${price} บาท`);
    } catch (e) {
      log.notes.push(`วัน ${s.day}: เปลี่ยน ${eq.equipmentId} ไม่ได้ (${(e as Error).message})`);
    }
  }
  return s;
}

/** Cash kept back after a new branch's deposit and kit. */
const NEW_BRANCH_CASH_RESERVE = 30_000;

/** The employee a branch hires: today's candidate with the most skill points (first one on a tie). */
function bestCandidate(state: GameState): Employee | null {
  const list = availableEmployeeCandidates(state);
  if (list.length === 0) return null;
  const pts = (e: Employee) => Object.values(e.skills).reduce((a, b) => a + (b ?? 0), 0);
  return list.reduce((a, b) => (pts(b) > pts(a) ? b : a));
}

/**
 * Growth before a company: once the game allows a new branch (day and cash rules), open one in the next free Krabi
 * education area of the same tier when cash covers the deposit, the starter kit and a reserve. It copies branch 1's
 * menus and prices, buys the starter kit and hires the best candidate of the day as its manager.
 */
export function maybeOpenBranch(
  input: GameState,
  log: SimLog,
  target: number,
  seed: number,
  brandName?: string,
  /** A region to try first (to spread the company over regions); the usual order follows. */
  preferRegion?: string,
): GameState {
  if (branchIdsInOrder(input).length >= target || checkNewBranch(input) !== null) return input;
  const home = input.branch;
  const size = shopSizeOf(home.marketArea?.shopSizeSqm);
  // Same province and tier: the home branch's area kind first, then the other kinds in the game's order.
  // Then the other provinces of the same region, then the rest of the country, the most people first.
  const region = logisticsRegionOf(home.provinceId);
  const byPeople = [...PROVINCES].sort((a, b) => b.dailyTraffic - a.dailyTraffic);
  const provinces = [
    ...(preferRegion ? byPeople.filter((p) => logisticsRegionOf(p.provinceId) === preferRegion) : []),
    findProvince(home.provinceId),
    ...byPeople.filter((p) => p.provinceId !== home.provinceId && logisticsRegionOf(p.provinceId) === region),
    ...byPeople.filter((p) => logisticsRegionOf(p.provinceId) !== region),
  ];
  const owned = branchAreaIdsOf(input);
  let area: ReturnType<typeof generateMarketAreas>[number] | null = null;
  search: for (const province of provinces) {
    const kinds = [home.marketArea!.marketCategoryId, ...categorySummaries(province).map((c) => c.marketCategoryId).filter((c) => c !== home.marketArea!.marketCategoryId)];
    for (const kind of kinds) {
      const offer = tierOffers(generateMarketAreas(seed, province, kind, size.sqm), owned).find((o) => o.tier === home.marketArea!.trafficTier);
      if (offer?.area) {
        area = offer.area;
        break search;
      }
    }
  }
  if (!area) return input;
  // The first branch's fridge and dry cabinet replace the cheapest ones: the player has learned what size works.
  const homeStorage = (family: string) => home.installedEquipment.find((e) => e.installed && getEquipment(e.equipmentId).family === family)?.equipmentId;
  const kit = starterKit(home.businessTypeId, size.serviceStyle, size.tablePoints).map((id) => {
    const family = getEquipment(id).family;
    return family === 'fridge' || family === 'dry_cabinet' ? (homeStorage(family) ?? id) : id;
  });
  const kitThb = kit.reduce((a, id) => a + getEquipment(id).purchasePriceThb, 0);
  if (input.cashThb < newBranchDepositThb(input, area.deposit) + kitThb + NEW_BRANCH_CASH_RESERVE) return input;
  let s = openNewBranch(input, {
    businessTypeId: home.businessTypeId,
    provinceId: area.provinceId,
    // Every branch carries the same shop name, so they are one brand (the brand is the shop name).
    shopName: brandName ?? home.shopName ?? `sim-${home.businessTypeId}`,
    marketArea: {
      marketAreaId: area.marketAreaId,
      marketCategoryId: area.marketCategoryId,
      dailyTraffic: area.dailyTraffic,
      rentPerDay: area.rentPerDay,
      competitorCount: area.competitorCount,
      shopSizeSqm: area.shopSizeSqm,
      trafficTier: area.trafficTier,
    },
    allowedHours: { open: parseInt(area.allowedHours.open), close: parseInt(area.allowedHours.close) },
    depositThb: area.deposit,
    copyMenuFromBranchId: input.company ? null : home.branchId,
  }).state;
  for (const id of kit) {
    const next = installAtFreePoint(s, id);
    if (next) s = next;
  }
  const pick = bestCandidate(s);
  if (pick) {
    s = hireEmployee(s, pick.employeeId).state;
    s = appointManager(s, pick.employeeId).state;
  }
  s = setBranchHours(s, OPEN_HOUR, CLOSE_HOUR).state;
  const bl = branchLogOf(log, s.branch.branchId);
  bl.menuCount = Object.keys(s.branch.recipes).length;
  log.notes.push(`วัน ${s.day}: เปิดสาขา ${s.branch.branchId} ที่ ${area.marketAreaId} ค่าเช่าวันละ ${area.rentPerDay} บาท ผู้จัดการเป็นพนักงาน${pick ? '' : ' (ไม่มีผู้สมัคร)'}`);
  return switchBranch(s, home.branchId).state;
}

/** A branch with no manager (a new branch, or every branch once the player becomes CEO) hires the best candidate. */
export function ensureManager(input: GameState, log: BranchLog): GameState {
  if (input.branch.manager) return input;
  const pick = bestCandidate(input);
  if (!pick || checkHire(input) !== null) {
    log.notes.push(`วัน ${input.day}: ${input.branch.branchId} หาผู้จัดการไม่ได้`);
    return input;
  }
  const s = hireEmployee(input, pick.employeeId).state;
  return appointManager(s, pick.employeeId).state;
}

/** The standard player's morning at the branch being looked at. */
export function branchMorning(input: GameState, log: BranchLog, delivered: ReadonlySet<string>): GameState {
  let s = ensureManager(input, log);
  s = replaceWornOut(s, log);
  s = maybeUpgradeStorage(s, log);
  // A company has one menu and one price list for every branch: branch 1 decides them.
  if (!s.company || s.branch.branchId === branchIdsInOrder(s)[0]) {
    if (!s.company) s = maybeAddMenu(s, log);
    s = priceAtReference(s);
  }
  // The purchasing department buys for the branches it delivers to; the player buys for the rest.
  if (delivered.has(s.branch.branchId)) {
    log.storageFill.push(fillOf(s));
    return s;
  }
  return morningPurchase(s, log);
}

/** Runs fn at every branch in turn (the player switches to it), then comes back to the branch they started at. */
/** Whether branchMorning would do anything at this branch today (checked without switching to it). */
function needsMorningVisit(s: GameState, b: Branch, log: BranchLog, delivered: ReadonlySet<string>, firstId: string): boolean {
  if (!s.company || b.branchId === firstId || !delivered.has(b.branchId) || !b.manager) return true;
  if (b.installedEquipment.some((e) => e.installed && e.bookValueThb <= 0 && e.pointId)) return true;
  return (['fresh', 'dry'] as const).some((cls) => log.storageShort.filter((x) => x.cls === cls && x.day >= s.day - 3).length >= 2);
}

export function atEveryBranch(input: GameState, fn: (s: GameState, branchId: string) => GameState, only?: ReadonlySet<string>): GameState {
  let s = input;
  const home = s.branch.branchId;
  for (const id of branchIdsInOrder(s)) {
    if (only && !only.has(id)) continue;
    if (s.branch.branchId !== id) s = switchBranch(s, id).state;
    s = fn(s, id);
  }
  if (s.branch.branchId !== home) s = switchBranch(s, home).state;
  return s;
}

/** Writes the closing into the day log and each branch's history. */
export function recordClosing(log: SimLog, report: DayReport): void {
  log.reports.push(report);
  const rows = report.branches && report.branches.length > 0 ? report.branches : [{ ...report, branchId: Object.keys(log.branches)[0] ?? 'branch_1' }];
  for (const r of rows) {
    branchLogOf(log, r.branchId).history.push({ day: report.day, opened: r.opened, unitsSold: r.unitsSold, stockOutUnits: r.stockOutUnits, products: r.products });
  }
}

/** One full day of the standard player: skill points, every branch's morning, open, sell, close. */
export function playDay(
  input: GameState,
  log: SimLog,
  growth?: {
    targetBranches: number;
    seed: number;
    perDay?: number;
    brandName?: string;
    /** Per new branch: which brand it carries and which region to try first. */
    pick?: (s: GameState) => { brandName?: string; region?: string };
  },
  companyMorning?: (s: GameState) => GameState,
): GameState {
  let s = spendSkillPoints(input);
  if (growth) for (let i = 0; i < (growth.perDay ?? 1); i++) {
    const before = branchIdsInOrder(s).length;
    const choice = growth.pick?.(s) ?? {};
    s = maybeOpenBranch(s, log, growth.targetBranches, growth.seed, choice.brandName ?? growth.brandName, choice.region);
    if (branchIdsInOrder(s).length === before) break;
  }
  if (companyMorning) s = companyMorning(s);
  const delivered = new Set(s.company ? deliveryBranchIds(s) : []);
  // Switching branch copies the whole game, so only visit the branches that have something to do this morning.
  const first = branchIdsInOrder(s)[0];
  const needs = new Set(allBranchesOf(s).filter((b) => needsMorningVisit(s, b, branchLogOf(log, b.branchId), delivered, first)).map((b) => b.branchId));
  s = atEveryBranch(s, (x, id) => (needs.has(id) ? branchMorning(x, branchLogOf(log, id), delivered) : x), needs);
  if (checkOpenDay(s) === null) {
    s = openShop(s).state;
    s = runRestOfDay(s);
  } else {
    log.notes.push(`วัน ${s.day}: เปิดร้านไม่ได้ (${checkOpenShop(s)})`);
  }
  const closed = finishDay(s);
  recordClosing(log, closed.result);
  return closed.state;
}
