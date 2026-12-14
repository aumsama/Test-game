// AUM2-CHG-111: market overview — people who wanted to buy / chose the shop per day, and the share expected now.
import { describe, expect, it } from 'vitest';
import {
  branchYesterdaySales,
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  expectedDemand,
  finishDay,
  hourOrders,
  marketShareNow,
  openMenu,
  openShop,
  runRestOfDay,
  setBranchRecipe,
  setProductPrice,
  type DemandTally,
} from '../../src/engine';
import { createNewGameState, type Branch, type Employee, type GameState } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10-education-01',
  marketCategoryId: 'education' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 4,
};

const AREA_COMMERCIAL = {
  marketAreaId: 'TH-10-commercial-01',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 30_000,
  rentPerDay: 1_200,
  competitorCount: 3,
};

function worker(id: string, skills: Employee['skills']): Employee {
  return { employeeId: id, name: id, gender: 'female', portraitId: 'Female-01', skills, morale: 50, hiredDay: 1 };
}

function readyShop(price = 45): GameState {
  let s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 }, loanTermYears: 10 });
  s = buyAndInstallEquipment(s, 'grill_iron').state;
  s = buyAndInstallEquipment(s, 'fridge_minibar').state;
  s = buyIngredient(s, 'pork_belly', 3).state;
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
  s = setProductPrice(s, 'pork_skewer_set', price).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

describe('market overview (AUM2-CHG-111)', () => {
  it('hourOrders tallies the people who wanted to buy and who chose the shop without changing the orders', () => {
    const s = readyShop();
    const ctx = { gameSeed: 7, day: 1, weather: 'normal' as const, category: 'education' as const, dailyTraffic: 20_000, competitorCount: 4, reputation: 0, menu: openMenu(s) };
    const tally: DemandTally = { wanted: 0, chose: 0 };
    const orders = hourOrders(ctx, 12, tally);
    expect(orders).toEqual(hourOrders(ctx, 12));
    expect(tally.chose).toBe(orders.length);
    expect(tally.wanted).toBeGreaterThan(tally.chose);
  });

  it('the day report keeps wanted ≥ chose ≥ customers served', () => {
    const r = finishDay(runRestOfDay(openShop(readyShop()).state)).result;
    expect(r.wantedCustomers).toBeGreaterThan(0);
    expect(r.wantedCustomers!).toBeGreaterThanOrEqual(r.choseCustomers!);
    expect(r.choseCustomers!).toBeGreaterThanOrEqual(r.customers);
  });

  it('at the market price with no marketing, the expected share is A ÷ (A + C × 10,000) (file 02 §B.4)', () => {
    const menu = openMenu(readyShop()).map((m) => ({ ...m, setPriceThb: m.referencePriceThb }));
    const ctx = { gameSeed: 7, day: 1, weather: 'normal' as const, category: 'education' as const, dailyTraffic: 20_000, competitorCount: 4, reputation: 0, menu };
    const d = expectedDemand(ctx, 7, 21);
    expect(d.chose / d.wanted).toBeCloseTo(10_000 / 50_000, 6);
    // Reputation +5 multiplies the share by 1.05 (file 02 §B.5).
    const r = expectedDemand({ ...ctx, reputation: 5 }, 7, 21);
    expect(r.chose / r.wanted).toBeCloseTo((10_000 / 50_000) * 1.05, 6);
    expect(r.wanted).toBeCloseTo(d.wanted, 6);
  });

  it('the share expected now is close to what a selling day gives', () => {
    const s = readyShop();
    const now = marketShareNow(s)!;
    expect(now.share).toBeGreaterThan(0);
    expect(now.share).toBeLessThanOrEqual(0.8);
    const r = finishDay(runRestOfDay(openShop(s).state)).result;
    expect(Math.abs(r.choseCustomers! / r.wantedCustomers! - now.share)).toBeLessThan(0.03);
  });

  it('no share without an open menu', () => {
    const s = createNewGameState(7, { marketArea: AREA, allowedHours: { open: 7, close: 21 } });
    expect(marketShareNow(s)).toBeNull();
  });
});

describe('branchYesterdaySales (AUM2-CHG-200)', () => {
  it('returns the single branch report and matches segmentSales customer sum', () => {
    const s = readyShop();
    const r = finishDay(runRestOfDay(openShop(s).state)).result;
    const ys = branchYesterdaySales(r, s.branch.branchId)!;
    expect(ys).not.toBeNull();
    expect(ys.day).toBe(r.day);
    expect(ys.customers).toBe(r.customers);
    expect(ys.wantedCustomers).toBe(Math.round(r.wantedCustomers!));
    expect(ys.choseCustomers).toBe(Math.round(r.choseCustomers!));
    expect(ys.missedCustomers).toBe(Math.max(0, ys.choseCustomers - ys.customers));
    expect(ys.segmentSales.reduce((sum, row) => sum + row.customers, 0)).toBe(ys.customers);
  });

  it('isolates each branch in multi-branch reports instead of mixing all-branch totals', () => {
    const base = readyShop(45);
    const b1Id = base.branch.branchId;
    const b2Id = 'branch_commercial_2';
    const two: Branch = {
      ...structuredClone(base.branch),
      branchId: b2Id,
      shopName: 'สาขาย่านการค้า',
      marketArea: AREA_COMMERCIAL,
      employees: [worker('boss', { manage: 2 })],
      manager: 'boss',
    };
    const s: GameState = { ...base, otherBranches: [two] };

    const report = finishDay(runRestOfDay(openShop(s).state)).result;
    expect(report.branches?.length).toBe(2);

    const b1 = branchYesterdaySales(report, b1Id)!;
    const b2 = branchYesterdaySales(report, b2Id)!;
    expect(b1).not.toBeNull();
    expect(b2).not.toBeNull();
    expect(b1.customers).toBeGreaterThan(0);
    expect(b2.customers).toBeGreaterThan(0);
    // Neither branch's card shows the combined all-branch total.
    expect(b1.customers + b2.customers).toBe(report.customers);
    expect(b1.customers).toBeLessThan(report.customers);
    expect(b2.customers).toBeLessThan(report.customers);
    // Each branch's 4-column served total matches its own segmentSales breakdown.
    expect(b1.segmentSales.reduce((sum, row) => sum + row.customers, 0)).toBe(b1.customers);
    expect(b2.segmentSales.reduce((sum, row) => sum + row.customers, 0)).toBe(b2.customers);
    // A brand-new branch not present in yesterday's report returns null.
    expect(branchYesterdaySales(report, 'branch_brand_new')).toBeNull();
  });

  it('returns null for a branch that did not open yesterday while another branch did', () => {
    const base = readyShop(45);
    const b1Id = base.branch.branchId;
    const b2Id = 'branch_closed_2';
    const two: Branch = {
      ...structuredClone(base.branch),
      branchId: b2Id,
      shopName: 'สาขายังไม่พร้อม',
      marketArea: AREA_COMMERCIAL,
      // No manager -> cannot open when player runs branch 1.
      employees: [],
      manager: null,
    };
    const s: GameState = { ...base, otherBranches: [two] };

    const report = finishDay(runRestOfDay(openShop(s).state)).result;
    expect(report.branches?.length).toBe(2);
    expect(branchYesterdaySales(report, b1Id)).not.toBeNull();
    expect(branchYesterdaySales(report, b2Id)).toBeNull();
  });
});

