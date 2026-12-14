// Halal helpers shared by menus, branch policy and certifications (AUM2-CHG-216). Reads the save and config only.
import { CERT_RULES, getProduct } from '../config';
import type { Branch, GameState } from '../state';
import { branchBrandKey } from './reputation';

/** A menu with pork in any recipe slot. */
export function isPorkProduct(productId: string): boolean {
  const pork = CERT_RULES.halal.porkParentIngredientIds;
  return getProduct(productId).recipeSlots.some((s) => pork.includes(s.parentIngredientId));
}

/** Pork menus are locked in a halal brand's branches from the halal application until it is cancelled or suspended. */
export function isHalalLocked(state: GameState, branch: Branch): boolean {
  const key = branchBrandKey(branch);
  const r = state.company?.certifications?.find((c) => c.certId === 'halal' && c.brandKey === key);
  return r != null && (r.status === 'auditing' || r.status === 'active' || r.status === 'probation');
}
