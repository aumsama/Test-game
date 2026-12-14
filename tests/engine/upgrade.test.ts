// AUM2-CHG-094: rear-counter / shelf equipment effects. AUM2-CHG-155: the Shop Upgrade is gone, every point is open.
import { describe, expect, it } from 'vitest';
import { EQUIPMENT_CATALOG, REAR_COUNTER_FAMILIES, SHELF_FAMILIES, shopPointsOf } from '../../src/config';
import {
  buyAndInstallAtPoint,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  checkInstallAtPoint,
  employeeCandidates,
  equipmentEffects,
  finishDay,
  hireEmployee,
  openShop,
  preparationWasteRate,
  serviceOrdersPerHour,
  setBranchRecipe,
  setProductPrice,
  reputationItems,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

function shop(cash = 100_000): GameState {
  const s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  return { ...s, cashThb: cash, dayStartCashThb: cash };
}

describe('no Shop Upgrade (AUM2-CHG-155)', () => {
  it('every installation point takes its equipment from the first day', () => {
    const s = shop();
    for (const p of shopPointsOf(s.branch.businessTypeId)) {
      const fits = Object.values(EQUIPMENT_CATALOG).find((m) => p.families.includes(m.family))!;
      expect(checkInstallAtPoint(s, fits.equipmentId, p.pointId)).toBeNull();
    }
    expect(shopPointsOf(s.branch.businessTypeId)).toHaveLength(9);
  });
});

describe('rear-counter and shelf models', () => {
  it('24 models, 3 per family; they go on the cash counter and the support slots, never on a machine point (AUM2-CHG-168)', () => {
    const models = Object.values(EQUIPMENT_CATALOG).filter((m) => m.effect);
    expect(models).toHaveLength(24);
    for (const f of [...REAR_COUNTER_FAMILIES, ...SHELF_FAMILIES]) expect(models.filter((m) => m.family === f)).toHaveLength(3);
    const s = shop();
    expect(checkInstallAtPoint(s, 'fan_16in', 'cash_2')).toBeNull();
    expect(checkInstallAtPoint(s, 'plant_bonsai', 'cash_3')).toBeNull();
    expect(checkInstallAtPoint(s, 'plant_bonsai', 'counter_1')).toBe('incompatible');
    expect(checkInstallAtPoint(s, 'grill_iron', 'cash_1')).toBe('incompatible');
  });

  it('the same family counts only its best model; different families add up; Book Value 0 stops it', () => {
    // Four small items need a 20 m² shop: three on the cash counter and one in the kitchen's support slot (AUM2-CHG-168).
    const s0 = shop();
    let s: GameState = { ...s0, branch: { ...s0.branch, marketArea: { ...s0.branch.marketArea!, shopSizeSqm: 20 } } };
    s = buyAndInstallAtPoint(s, 'luckycat_wood', 'cash_1').state;
    s = buyAndInstallAtPoint(s, 'luckycat_gold', 'cash_2').state;
    s = buyAndInstallAtPoint(s, 'plant_leafy', 'cash_3').state;
    s = buyAndInstallAtPoint(s, 'sign_led', 'support_1').state;
    const e = equipmentEffects(s);
    expect(e.reputation).toBe(3 + 2);
    expect(e.attraction).toBe(500);
    // Market overview list (AUM2-CHG-111): the same best-per-family items, adding up to the same total.
    const items = reputationItems(s).sort((a, b) => a.equipmentId.localeCompare(b.equipmentId));
    expect(items).toEqual([
      { equipmentId: 'luckycat_gold', amount: 3 },
      { equipmentId: 'plant_leafy', amount: 2 },
    ]);
    const gold = s.branch.installedEquipment.find((x) => x.equipmentId === 'luckycat_gold')!;
    gold.bookValueThb = 0;
    expect(equipmentEffects(s).reputation).toBe(1 + 2);
  });
});

describe('effects in the selling day', () => {
  it('a scale lowers Preparation Waste by its percentage points', () => {
    const s = shop();
    expect(preparationWasteRate(s)).toBeCloseTo(0.1);
    expect(preparationWasteRate(buyAndInstallAtPoint(s, 'scale_digital', 'cash_1').state)).toBeCloseTo(0.08);
  });

  it('a queue caller shortens service time; the fixed part stays', () => {
    expect(serviceOrdersPerHour(0)).toBe(50);
    expect(serviceOrdersPerHour(0, 0.2)).toBe(60);
    expect(serviceOrdersPerHour(0, 5)).toBe(150);
  });

  it('a desk fan adds daily employee morale on working days (AUM2-CHG-195)', () => {
    const setup = () => {
      let s = shop();
      s = buyAndInstallEquipment(s, 'grill_iron').state;
      s = buyAndInstallEquipment(s, 'fridge_minibar').state;
      s = buyIngredient(s, 'pork_belly', 10).state;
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
      const cand = employeeCandidates(s)[0];
      s = hireEmployee(s, cand.employeeId).state;
      return { ...s, hour: 7 };
    };
    const base = finishDay(openShop(setup()).state).result;
    const withFan = buyAndInstallAtPoint(setup(), 'fan_16in', 'cash_3').state;
    expect(equipmentEffects(withFan).morale_per_day).toBe(2);
    const fanRes = finishDay(openShop(withFan).state).result;
    expect(fanRes.staff![0].moraleChange - base.staff![0].moraleChange).toBe(2);
  });
});
