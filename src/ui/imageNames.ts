import { BUSINESSES, EQUIPMENT_PROTOTYPE_ID, INGREDIENT_OPTIONS, ORDER_ADD_ONS, PACKAGING_OPTIONS, PRODUCTS } from '../config';
import { content } from '../content';

let names: Map<string, string> | null = null;

/**
 * The Thai name shown in place of a picture that has not arrived yet (AUM2-CHG-156, Aum answer 11): menus,
 * ingredients, packaging, machines (by their picture code) and businesses. Null when the code is not a known item.
 */
export function nameForImageCode(code: string): string | null {
  if (!names) {
    names = new Map<string, string>();
    for (const p of Object.values(PRODUCTS)) names.set(p.productId, p.displayNameTh);
    for (const a of ORDER_ADD_ONS) names.set(a.addOnId, a.nameTh);
    for (const o of Object.values(INGREDIENT_OPTIONS)) names.set(o.optionId, o.displayNameTh);
    for (const o of Object.values(PACKAGING_OPTIONS)) names.set(o.resourceId, o.displayNameTh);
    for (const [equipmentId, proto] of Object.entries(EQUIPMENT_PROTOTYPE_ID)) {
      const name = content.equipment.names[equipmentId];
      if (name) {
        names.set(equipmentId, name);
        if (!names.has(proto)) names.set(proto, name);
      }
    }
    for (const b of Object.values(BUSINESSES)) names.set(b.businessTypeId, b.text.name);
  }
  return names.get(code) ?? null;
}
