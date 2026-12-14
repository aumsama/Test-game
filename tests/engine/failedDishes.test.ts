// Bugfix A4 (2026-12-08): what a dish cooked or served wrong used stays in ต้นทุนขาย even when nothing sold, and the
// Daily Summary counts those dishes apart from "ทำไม่ทัน" (Aum 2026-12-09).
import { describe, expect, it, vi } from 'vitest';

const rates = vi.hoisted(() => ({ food: 0, service: 0 }));
vi.mock('../../src/config', async (importOriginal) => {
  const real = await importOriginal<Record<string, unknown>>();
  const out: Record<string, unknown> = { ...real };
  Object.defineProperty(out, 'BASE_FOOD_EXECUTION_ERROR_RATE', { get: () => rates.food, enumerable: true });
  Object.defineProperty(out, 'BASE_SERVICE_ERROR_RATE', { get: () => rates.service, enumerable: true });
  return out;
});

import {
  buyAndInstallEquipment,
  buyIngredient,
  buyPackaging,
  finishDay,
  openShop,
  setBranchRecipe,
  setProductPrice,
} from '../../src/engine';
import { content } from '../../src/content';
import { createNewGameState, type GameState } from '../../src/state';

const AREA = { marketAreaId: 'TH-10-education-01', marketCategoryId: 'education' as const, dailyTraffic: 20_000, rentPerDay: 800, competitorCount: 4 };

function readyShop(): GameState {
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
  s = setProductPrice(s, 'pork_skewer_set', 45).state;
  return { ...s, dayStartCashThb: s.cashThb };
}

const sumOf = (rows: { thb?: number; cogsThb?: number }[] | undefined, key: 'thb' | 'cogsThb') => (rows ?? []).reduce((t, r) => t + (r[key] ?? 0), 0);

function day(food: number, service: number) {
  rates.food = food;
  rates.service = service;
  try {
    return finishDay(openShop(readyShop()).state).result;
  } finally {
    rates.food = 0;
    rates.service = 0;
  }
}

describe('dishes cooked or served wrong (bugfix A4)', () => {
  it('every dish cooked wrong: nothing sold, no revenue, but the ingredients used are in ต้นทุนขาย', () => {
    const r = day(1, 0);
    expect(r.unitsSold).toBe(0);
    expect(r.revenueThb).toBe(0);
    expect(r.failedUnits).toBeGreaterThan(0);
    expect(r.cogsThb).toBeGreaterThan(0);
    const row = r.products.find((p) => p.productId === 'pork_skewer_set')!;
    expect(row.units).toBe(0);
    expect(row.cogsThb).toBe(r.cogsThb);
    expect(sumOf(r.cogsItems, 'thb')).toBe(r.cogsThb);
    expect(r.operatingCostThb).toBeGreaterThanOrEqual(r.cogsThb);
  });

  it('every dish served wrong: also kept in ต้นทุนขาย and counted once as not delivered', () => {
    const r = day(0, 1);
    expect(r.unitsSold).toBe(0);
    expect(r.failedUnits).toBeGreaterThan(0);
    expect(r.cogsThb).toBeGreaterThan(0);
    expect(r.failedUnits!).toBeLessThanOrEqual(r.unfulfilledUnits - r.stockOutUnits);
    expect(sumOf(r.cogsItems, 'thb')).toBe(r.cogsThb);
  });

  it('a normal day has no failed dishes and the same totals as before', () => {
    const r = day(0, 0);
    expect(r.failedUnits).toBe(0);
    expect(r.unitsSold).toBeGreaterThan(0);
    expect(sumOf(r.products, 'cogsThb')).toBe(r.cogsThb);
    expect(sumOf(r.cogsItems, 'thb')).toBe(r.cogsThb);
  });

  it('some dishes wrong and some right: the menu row keeps both, and cost covers every dish made', () => {
    const good = day(0, 0);
    const mixed = day(0.3, 0);
    expect(mixed.failedUnits).toBeGreaterThan(0);
    expect(mixed.unitsSold).toBeGreaterThan(0);
    expect(mixed.products.find((p) => p.productId === 'pork_skewer_set')!.cogsThb).toBe(mixed.cogsThb);
    expect(sumOf(mixed.cogsItems, 'thb')).toBe(mixed.cogsThb);
    expect(good.failedUnits).toBe(0);
  });

  it('the summary line names failed dishes apart from ทำไม่ทัน and ของไม่พอ', () => {
    expect(content.day.missedNote(7, 76, 'ที่', 2)).toBe('ของไม่พอ พลาดโอกาสขาย 7 ที่ ทำไม่ทัน 76 ที่ หลุดมาตรฐานขายไม่ได้ 2 ที่');
    expect(content.day.missedNote(0, 0, 'ที่', 0)).toBe('');
  });
});
