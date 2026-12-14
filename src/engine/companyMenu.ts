// One recipe set for every branch after registration (AUM2-CHG-145, Aum 2026-12-03; design company-phase-design-v4 5.6).
// The company holds one recipe and one sell price per menu and one topping set; every branch of the same business type
// keeps a copy in its own recipes / setPrices / activeToppings, so selling and closing read the branch as before.
import { COMPANY_MENU_LOOKBACK_DAYS, getProduct, isToppingProduct, orderAddOnOf } from '../config';
import type { Branch, BranchRecipe, CompanyMenu, GameState } from '../state';
import { allBranches, branchIdsInOrder, findBranch } from './branches';

/** Keeps the units each menu sold at this closing, for the last 30 closings (newest last). Changes the branch in place. */
export function recordRecentUnits(branch: Branch, day: number, products: { productId: string; units: number }[]): void {
  const units: Record<string, number> = {};
  for (const p of products) if (p.units > 0) units[p.productId] = (units[p.productId] ?? 0) + p.units;
  const kept = (branch.recentUnits ?? []).filter((d) => d.day > day - COMPANY_MENU_LOOKBACK_DAYS && d.day !== day);
  branch.recentUnits = [...kept, { day, units }];
}

/** Units of a menu (or of every menu that `pick` accepts) the branch sold in the last 30 closings up to `day`. */
export function recentUnitsOf(branch: Branch, day: number, pick: (productId: string) => boolean): number {
  let total = 0;
  for (const d of branch.recentUnits ?? []) {
    if (d.day <= day - COMPANY_MENU_LOOKBACK_DAYS || d.day > day) continue;
    for (const [id, n] of Object.entries(d.units)) if (pick(id)) total += n;
  }
  return total;
}

/** Branches in branch-number order (branch 1 first). */
function branchesInOrder(state: GameState): Branch[] {
  return branchIdsInOrder(state).map((id) => findBranch(state, id)!);
}

/** The branch that sold the most among those `has` accepts; on a tie or no sales, the first such branch in order. */
function topSeller(state: GameState, has: (b: Branch) => boolean, pick: (productId: string) => boolean): Branch | null {
  let best: Branch | null = null;
  let bestUnits = -1;
  for (const b of branchesInOrder(state)) {
    if (!has(b)) continue;
    const units = recentUnitsOf(b, state.day, pick);
    if (units > bestUnits) {
      best = b;
      bestUnits = units;
    }
  }
  return best;
}

const copyRecipe = (r: BranchRecipe): BranchRecipe => ({ ...r, selectedOptions: { ...r.selectedOptions } });

/**
 * The company's recipe set at registration (design 5.6): each menu any branch has takes the recipe and sell price of
 * the branch that sold it most in the last 30 days (the first branch with that recipe when none sold it); the toppings
 * come from the branch that sold the most topping menus.
 */
export function companyMenuFromBranches(state: GameState): CompanyMenu {
  const menu: CompanyMenu = { recipes: {}, setPrices: {}, activeToppings: [] };
  const productIds = new Set(allBranches(state).flatMap((b) => Object.keys(b.recipes)));
  for (const productId of productIds) {
    const source = topSeller(state, (b) => b.recipes[productId] != null, (id) => id === productId)!;
    menu.recipes[productId] = copyRecipe(source.recipes[productId]);
    const price = source.setPrices[productId] > 0 ? source.setPrices[productId] : branchesInOrder(state).find((b) => b.setPrices[productId] > 0)?.setPrices[productId];
    if (price != null && price > 0) menu.setPrices[productId] = price;
  }
  const toppingSource = topSeller(state, (b) => (b.activeToppings ?? []).length > 0, isToppingProduct);
  menu.activeToppings = [...(toppingSource?.activeToppings ?? [])];
  // The add-on rice of each business type: the choice of its first-opened branch (Aum 2026-12-09, bugfix B5). The
  // branches keep their own until the player next changes it.
  const addOnOptions: Record<string, string> = {};
  for (const b of branchesInOrder(state)) {
    const addOn = orderAddOnOf(b.businessTypeId);
    if (!addOn || b.businessTypeId in addOnOptions) continue;
    addOnOptions[b.businessTypeId] = b.orderAddOnOptionId && addOn.allowedOptions.includes(b.orderAddOnOptionId) ? b.orderAddOnOptionId : addOn.allowedOptions[0];
  }
  if (Object.keys(addOnOptions).length > 0) menu.addOnOptions = addOnOptions;
  return menu;
}

/**
 * The add-on rice a new branch of this business type starts with after registration (bugfix B5): the company's
 * choice when it is still allowed, else (a company registered before) the first branch of that type in branch order
 * that has an allowed choice; undefined means the business's default rice.
 */
export function companyAddOnOptionOf(state: GameState, businessTypeId: string): string | undefined {
  const addOn = orderAddOnOf(businessTypeId);
  if (!addOn || !state.company) return undefined;
  const allowed = (id: string | undefined): id is string => id != null && addOn.allowedOptions.includes(id);
  const chosen = state.company.menu.addOnOptions?.[businessTypeId];
  if (allowed(chosen)) return chosen;
  return branchesInOrder(state).find((b) => b.businessTypeId === businessTypeId && allowed(b.orderAddOnOptionId))?.orderAddOnOptionId;
}

/** Copies the company's recipes, prices, toppings and add-on rice onto one branch (only the menus of its business type). */
export function applyCompanyMenuTo(menu: CompanyMenu, branch: Branch): void {
  const ofType = (id: string) => getProduct(id).businessTypeId === branch.businessTypeId;
  branch.recipes = Object.fromEntries(Object.entries(menu.recipes).filter(([id]) => ofType(id)).map(([id, r]) => [id, copyRecipe(r)]));
  branch.setPrices = Object.fromEntries(Object.entries(menu.setPrices).filter(([id]) => ofType(id)));
  branch.activeToppings = [...menu.activeToppings];
  const addOn = orderAddOnOf(branch.businessTypeId);
  const chosenAddOn = menu.addOnOptions?.[branch.businessTypeId];
  if (addOn && chosenAddOn && addOn.allowedOptions.includes(chosenAddOn)) {
    branch.orderAddOnOptionId = chosenAddOn;
  }
}

/** Copies the company's menu onto every branch. Changes the state in place (callers own the copy). */
export function applyCompanyMenu(state: GameState): void {
  const menu = state.company?.menu;
  if (!menu) return;
  for (const b of allBranches(state)) applyCompanyMenuTo(menu, b);
}

/** Branches that use the company's recipes for this business type (0 before registration). */
export function companyMenuBranchCount(state: GameState, businessTypeId: string): number {
  return state.company ? allBranches(state).filter((b) => b.businessTypeId === businessTypeId).length : 0;
}
