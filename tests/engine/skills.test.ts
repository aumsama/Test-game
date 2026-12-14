// AUM2-CHG-129: what the starting skills do in the game (Aum 2026-12-02).
import { describe, expect, it } from 'vitest';
import {
  buyAndInstallEquipment,
  checkoutCart,
  depositAfterNeg,
  effectiveHourlyProductionCapacity,
  equipmentSalePriceThb,
  fridgeStorageDays,
  influencerCostThb,
  marketingFeeThb,
  sellEquipment,
  wholesalePriceThb,
  ageFreshLot,
} from '../../src/engine';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

function shop(traits: Partial<GameState['traits']> = {}): GameState {
  const s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10, traits });
  return { ...s, cashThb: 200_000, dayStartCashThb: 200_000 };
}

describe('OPS keeps fresh food longer and saves part of what would spoil', () => {
  it('+1 day of fridge storage per point', () => {
    const base = buyAndInstallEquipment(shop(), 'fridge_minibar').state;
    const withOps = buyAndInstallEquipment(shop({ OPS: 3 }), 'fridge_minibar').state;
    expect(fridgeStorageDays(withOps)).toBe((fridgeStorageDays(base) as number) + 3);
  });

  it('saves 5% of a spoiling lot per point; the rest is waste', () => {
    const lot = () => ({
      lotId: 'l1', optionId: 'pork_belly', quantity: 1000, unit: 'g' as const, unitCostThb: 0.2,
      storageClass: 'fresh' as const, location: 'fridge' as const, daysLeft: 1 as number | null,
    });
    const none = ageFreshLot(lot(), 0);
    expect(none.keep).toBeNull();
    expect(none.wasteThb).toBeCloseTo(200);
    const four = ageFreshLot(lot(), 4);
    expect(four.keep?.quantity).toBeCloseTo(200);
    expect(four.keep?.daysLeft).toBe(1);
    expect(four.wasteThb).toBeCloseTo(160);
  });
});

describe('PROC, NEG and MKT', () => {
  it('PROC lowers the wholesale price 5% per point in whole baht, and checkout charges it', () => {
    expect(wholesalePriceThb('ingredient', 'pork_belly', 1)).toBe(wholesalePriceThb('ingredient', 'pork_belly', 1, 0));
    const full = wholesalePriceThb('ingredient', 'pork_belly', 1);
    expect(wholesalePriceThb('ingredient', 'pork_belly', 1, 4)).toBe(Math.round(full * 0.8));
    const before = shop({ PROC: 4 });
    const after = checkoutCart(before, [{ kind: 'ingredient', id: 'pork_belly', quantity: 2 }]).state;
    expect(before.cashThb - after.cashThb).toBe(Math.round(full * 0.8) * 2);
  });

  it('NEG lowers the deposit and raises the price when equipment is sold', () => {
    expect(depositAfterNeg(24_000, 0)).toBe(24_000);
    expect(depositAfterNeg(24_000, 4)).toBe(19_200);
    let s = buyAndInstallEquipment(shop({ NEG: 4 }), 'grill_iron').state;
    const eq = s.branch.installedEquipment[0];
    expect(equipmentSalePriceThb(s, 1000)).toBe(1200);
    // Never more than 85% of the price new (AUM2-CHG-223): NEG helps only while Book Value + NEG stays under it.
    expect(equipmentSalePriceThb(s, 1000, 2000)).toBe(1200);
    expect(equipmentSalePriceThb(s, 1000, 1200)).toBe(1020);
    const cash = s.cashThb;
    s = sellEquipment(s, eq.instanceId).state;
    expect(s.cashThb - cash).toBe(Math.min(Math.round(eq.bookValueThb * 1.2), Math.floor(eq.originalPurchasePriceThb * 0.85)));
  });

  it('MKT lowers marketing fees 5% per point in whole baht', () => {
    const s0 = shop();
    const s4 = shop({ MKT: 4 });
    expect(marketingFeeThb(s0, 'flyer_distribution')).toBe(500);
    expect(marketingFeeThb(s4, 'flyer_distribution')).toBe(400);
    expect(influencerCostThb(s4)).toBe(24_000);
  });
});

describe('END raises hourly production capacity by 5% per point (AUM2-CHG-195)', () => {
  const capFor = (end: number, playerBranchId?: string | null): number => {
    let s = shop({ END: end });
    s = buyAndInstallEquipment(s, 'grill_charcoal_stainless').state; // base 20 sets/hr
    if (playerBranchId !== undefined) {
      s = {
        ...s,
        playerBranchId,
        ...(playerBranchId ? { otherBranches: [{ ...s.branch, branchId: playerBranchId }] } : {}),
        branch: {
          ...s.branch,
          manager: 'e1',
          employees: [{ employeeId: 'e1', name: 'พนักงาน', gender: 'female', portraitId: 'p1', skills: { cook: 1 }, morale: 50, hiredDay: 1, trainingDaysLeft: 0 }],
        },
      };
    }
    return effectiveHourlyProductionCapacity(s, 'grill');
  };

  it('END 0 gives 20, END 4 gives 24 (+20%), END 10 gives 30 (+50%), and only where the player works', () => {
    expect(capFor(0)).toBe(20);
    expect(capFor(4)).toBe(24);
    expect(capFor(10)).toBe(30);
    expect(capFor(10, null)).toBe(20);
    expect(capFor(10, 'branch_2')).toBe(20);
  });
});
