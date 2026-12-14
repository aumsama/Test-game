// Owner image paths by Stable ID (file 04 "Image asset intake"; .webp kept as delivered).
export const productImage = (productId: string) => `catalog/products/${productId}.webp`;
export const ingredientImage = (optionId: string) => `catalog/ingredients/${optionId}.webp`;
export const packagingImage = (resourceId: string) => `catalog/packaging/${resourceId}.webp`;
/** Shop staff and head office faces (Aum 2026-12-06): the face id names the set, e.g. "Office-M-S02-03". */
export const staffFaceImage = (faceId: string) => `staff/${faceId.startsWith('Office-') ? 'office' : 'store'}/${faceId}.webp`;
/** Front picture of an equipment model (AUM2-CHG-168); small items Aum has not drawn yet show their name instead. */
export const equipmentImage = (prototypeId: string) => `catalog/equipment/${prototypeId}-front.webp`;
