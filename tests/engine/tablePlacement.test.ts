import { describe, expect, it } from 'vitest';
import {
  bagEquipmentBookValueThb,
  buyAndInstallAtPoint,
  buyIngredient,
  buyShopCounter,
  centralBagUsedSlots,
  checkBuyShopCounter,
  checkSellShopCounter,
  checkStoreEquipment,
  checkStoreShopCounter,
  closeDay,
  COMPACT_COUNTER_PRICE_THB,
  COUNTER_DAILY_DEPRECIATION_RATE,
  COUNTER_PRICE_THB,
  CounterError,
  decorationPointsOf,
  equipmentAtPoint,
  equipmentBookValueThb,
  installFromBagAtPoint,
  netWorthThb,
  placeStoredCounter,
  relocateBranch,
  sellShopCounter,
  shopCategoryQuota,
  storeInstalledEquipment,
  storeShopCounter,
} from '../../src/engine';
import { canSetShopEquipment, equipmentAnchor, moveShopEquipment, moveShopTable, setShopCounter, shopCounters, tablePosition, SHOP_GRID, gridSnap, counterSize, equipmentFootprint, shopGrid, canPlaceOnShopFloor, tableSize, canPlaceTable } from '../../src/engine/tablePlacement';
import { seatTurnsThisHour } from '../../src/engine/day';
import { createNewGameState, decodeSave, encodeSave, type GameState } from '../../src/state';
import { BUSINESS_LIST } from '../../src/config';

function coffee(shopSizeSqm = 40): GameState {
  const input = createNewGameState(3, {
    businessTypeId: 'coffee',
    marketArea: {
      marketAreaId: 'TH-10-commercial-01',
      marketCategoryId: 'commercial',
      dailyTraffic: 15_000,
      rentPerDay: 800,
      competitorCount: 3,
      shopSizeSqm,
    },
  });
  return { ...input, cashThb: 100_000 };
}

const cell = (x: number, y: number) => ({ x: x*SHOP_GRID, y: y*SHOP_GRID });
const at = (x: number, y: number) => ({ x: gridSnap(x), y: gridSnap(y) });

describe('40 cm shop grid', () => {
  it('shows tables from old saves at separate positions and moves them without buying again', () => {
    let state = buyAndInstallAtPoint(coffee(), 'dish_set_basic', 'dish_rack').state;
    state = buyAndInstallAtPoint(state, 'dishwasher_compact', 'dishwasher').state;
    state = buyAndInstallAtPoint(state, 'table_tb02', 'table_1').state;
    state = buyAndInstallAtPoint(state, 'table_tb03', 'table_5').state;
    const table = equipmentAtPoint(state, 'table_1')!;
    expect(table.tablePlacement).toBeUndefined();
    expect(tablePosition(state.branch, table)).toEqual(at(4, 0));

    const next = moveShopTable(state, table.instanceId, at(4.5, 2.5));
    expect(next).not.toBe(state);
    expect(equipmentAtPoint(next, 'table_1')).toEqual({ ...table, tablePlacement: at(4.5, 2.5) });
    expect(next.cashThb).toBe(state.cashThb);
    expect(next.ledger).toEqual(state.ledger);
    expect(seatTurnsThisHour(next.branch)).toBe(seatTurnsThisHour(state.branch));
    expect(decodeSave<GameState>(encodeSave(next, new Date()))).toMatchObject({ status: 'ok', envelope: { state: next } });
    expect(moveShopTable(next, table.instanceId, at(.5, 3.2))).toBe(next);
    expect(moveShopTable(next, table.instanceId, at(2.5, .5))).not.toBe(next);
    expect(moveShopTable(next, table.instanceId, cell(19, 6))).toBe(next);
  });

  it('validates new placement before charging and keeps the position when replacing a model', () => {
    const start = setShopCounter(coffee(), at(1, 1));
    expect(() => buyAndInstallAtPoint(start, 'table_tb02', 'table_1', at(1, 1))).toThrow(/table_blocked/);
    expect(start.branch.installedEquipment).toHaveLength(0);

    const placed = buyAndInstallAtPoint(start, 'table_tb02', 'table_1', at(3, .5)).state;
    expect(placed.cashThb).toBe(start.cashThb - 3500);
    expect(() => buyAndInstallAtPoint(placed, 'table_tb03', 'table_2', at(3.6, 0))).toThrow(/table_blocked/);
    const replacement = buyAndInstallAtPoint(placed, 'table_tb03', 'table_1');
    expect(replacement.result.installed.tablePlacement).toEqual(at(3, .5));
    expect(replacement.result.movedToBag?.tablePlacement).toBeUndefined();
  });

  it('adds counters to the empty scene, prevents overlap, and carries the stocked surface when moved', () => {
    const empty = coffee();
    expect(shopCounters(empty.branch)).toEqual([]);
    const laidOut = setShopCounter(empty, at(1, 1));
    const [counter] = shopCounters(laidOut.branch);
    expect(laidOut.cashThb).toBe(empty.cashThb);
    expect(setShopCounter(laidOut, at(2, 1))).toBe(laidOut);
    expect(setShopCounter(laidOut, cell(13, 13))).not.toBe(laidOut);
    const slot = { surface: 'counter' as const, counterId: counter.id, slot: 0 };
    expect(() => buyAndInstallAtPoint(empty, 'espresso_home_semi_auto', 'counter_1', undefined, slot)).toThrow(/table_blocked/);
    expect(() => buyAndInstallAtPoint(laidOut, 'fridge_minibar', 'fridge', undefined, slot)).toThrow(/table_blocked/);
    const {state: stocked, result} = buyAndInstallAtPoint(laidOut, 'espresso_home_semi_auto', 'counter_1', undefined, slot);
    expect(canSetShopEquipment(stocked.branch, slot)).toBe(false);
    expect(() => buyAndInstallAtPoint(stocked, 'espresso_home_semi_auto', 'counter_2', undefined, slot)).toThrow(/table_blocked/);
    const shifted = setShopCounter(stocked, at(4, 1), counter.id);
    expect(shifted.cashThb).toBe(stocked.cashThb);
    const anchored = equipmentAnchor(shifted.branch, slot)!;
    const previous = equipmentAnchor(stocked.branch, slot)!;
    expect(anchored[0]-previous[0]).toBeCloseTo(at(4,1).x-at(1,1).x);
    expect(anchored[1]).toBeCloseTo(previous[1]);
    const moved = moveShopEquipment(shifted, result.installed.instanceId, { ...slot, slot: 1 });
    expect(equipmentAtPoint(moved,'counter_1')?.shop40Placement).toEqual({ ...slot, slot: 1 });
  });

  it('swaps the occupied cells when turning a counter and carries the equipment in its local 2 × 2 slot', () => {
    const shop = setShopCounter(coffee(), cell(2, 2));
    const [counter] = shopCounters(shop.branch);
    const position = { surface:'counter' as const, counterId:counter.id, ...cell(2, 0) };
    const { state, result } = buyAndInstallAtPoint(shop, 'espresso_home_semi_auto', 'counter_1', undefined, position);
    const turned = setShopCounter(state, { ...cell(2,2), quarterTurn:true }, counter.id);
    expect(turned).not.toBe(state);
    expect(counterSize(true)).toEqual({ width:2*SHOP_GRID, depth:4*SHOP_GRID });
    // Local slot (2..4, 0..2) on a turned counter at (2, 2) maps to world (2..4, 4..6) -> center (3, 5).
    expect(equipmentAnchor(turned.branch, position, result.installed.equipmentId)).toEqual([
      expect.closeTo(3*SHOP_GRID), expect.closeTo(5*SHOP_GRID), .90,
    ]);
    expect(setShopCounter(turned, { ...cell(2, 12), quarterTurn:true }, counter.id)).toBe(turned);
    expect(equipmentFootprint('espresso_two_group_multiboiler', true)).toEqual({width:2*SHOP_GRID,depth:2*SHOP_GRID});
  });

  it('rotates the exact 4 × 6 table footprint, sizes the compact counter at 2 × 2, and enforces 2 × 2 counter slots (1 on compact, 2 on standard)', () => {
    const room = coffee(48);
    expect(tableSize()).toEqual({ width:4*SHOP_GRID, depth:6*SHOP_GRID });
    expect(tableSize(true)).toEqual({ width:6*SHOP_GRID, depth:4*SHOP_GRID });
    expect(canPlaceTable(room.branch, cell(13, 9))).toBe(true);
    expect(canPlaceTable(room.branch, cell(13, 10))).toBe(false);
    expect(canPlaceTable(room.branch, { ...cell(13, 8), quarterTurn:true })).toBe(true);
    expect(canPlaceTable(room.branch, { ...cell(13, 9), quarterTurn:true })).toBe(false);
    const table = buyAndInstallAtPoint(room, 'table_tb02', 'table_1', { ...cell(2, 2), quarterTurn:true }).state;
    expect(setShopCounter(table, { ...cell(7,2), compact:true })).toBe(table);
    expect(setShopCounter(table, { ...cell(2,6), compact:true })).not.toBe(table);

    // Compact counter is 2 × 2 cells (0.8 × 0.8 m) and holds exactly 1 countertop item (2 × 2 slot).
    const withCompact = setShopCounter(room, { ...cell(15,13), compact:true });
    const [compactCounter] = shopCounters(withCompact.branch);
    expect(compactCounter).toMatchObject({ compact:true, ...cell(15,13) });
    expect(counterSize(false, compactCounter.compact)).toEqual({ width:.8, depth:.8 });
    expect(counterSize(true, compactCounter.compact)).toEqual({ width:.8, depth:.8 });
    // Cannot place compact 2 × 2 counter at row 14 (overruns bottom wall of 15-row room).
    expect(setShopCounter(room, { ...cell(15,14), compact:true })).toBe(room);
    const compactSlot = { surface:'counter' as const, counterId:compactCounter.id, ...cell(0,0) };
    expect(canSetShopEquipment(withCompact.branch, compactSlot, undefined, 'espresso_home_semi_auto')).toBe(true);
    expect(canSetShopEquipment(withCompact.branch, compactSlot, undefined, 'espresso_two_group_multiboiler')).toBe(true);
    // Unaligned cell or second slot on a compact counter is refused.
    expect(canSetShopEquipment(withCompact.branch, { ...compactSlot, ...cell(1,0) }, undefined, 'espresso_home_semi_auto')).toBe(false);
    expect(canSetShopEquipment(withCompact.branch, { ...compactSlot, ...cell(2,0) }, undefined, 'espresso_home_semi_auto')).toBe(false);
    const compactStocked = buyAndInstallAtPoint(withCompact, 'espresso_home_semi_auto', 'counter_1', undefined, compactSlot).state;
    expect(canSetShopEquipment(compactStocked.branch, compactSlot, undefined, 'espresso_two_group_multiboiler')).toBe(false);

    // Standard 4 × 2 counter holds exactly 2 countertop items: left (0,0) and right (2,0).
    const withStandard = setShopCounter(room, cell(2, 2));
    const [stdCounter] = shopCounters(withStandard.branch);
    const leftSlot = { surface:'counter' as const, counterId:stdCounter.id, ...cell(0,0) };
    const midInvalid = { surface:'counter' as const, counterId:stdCounter.id, ...cell(1,0) };
    const rightSlot = { surface:'counter' as const, counterId:stdCounter.id, ...cell(2,0) };
    expect(canSetShopEquipment(withStandard.branch, midInvalid, undefined, 'espresso_home_semi_auto')).toBe(false);
    const stdOne = buyAndInstallAtPoint(withStandard, 'espresso_home_semi_auto', 'counter_1', undefined, leftSlot).state;
    expect(canSetShopEquipment(stdOne.branch, leftSlot, undefined, 'espresso_home_semi_auto')).toBe(false);
    expect(canSetShopEquipment(stdOne.branch, rightSlot, undefined, 'espresso_two_group_multiboiler')).toBe(true);
    const stdTwo = buyAndInstallAtPoint(stdOne, 'espresso_two_group_multiboiler', 'counter_2', undefined, rightSlot).state;
    expect(canSetShopEquipment(stdTwo.branch, leftSlot, undefined, 'espresso_home_semi_auto')).toBe(false);
    expect(canSetShopEquipment(stdTwo.branch, rightSlot, undefined, 'espresso_home_semi_auto')).toBe(false);
  });

  it('reserves exactly the front-right 3 × 3 cells in each room', () => {
    for (const [sqm, columns, rows] of [[12,15,5],[24,15,10],[48,20,15],[80,25,20]]) {
      const state = coffee(sqm);
      const grid = shopGrid(state.branch);
      expect(grid).toMatchObject({ sqm, columns, rows });
      expect(grid.width * grid.depth).toBeCloseTo(sqm);
      for (let col = columns - 3; col < columns; col++) {
        for (let row = rows - 3; row < rows; row++) {
          expect(canPlaceOnShopFloor(state.branch, { ...cell(col, row), width:SHOP_GRID, depth:SHOP_GRID })).toBe(false);
        }
      }
      expect(canPlaceOnShopFloor(state.branch, { ...cell(columns-4, rows-1), width:SHOP_GRID, depth:SHOP_GRID })).toBe(true);
      expect(canPlaceOnShopFloor(state.branch, { ...cell(columns-1, rows-4), width:SHOP_GRID, depth:SHOP_GRID })).toBe(true);
      expect(setShopCounter(state, { ...cell(columns-4, rows-2), compact:true })).toBe(state);
      expect(canSetShopEquipment(state.branch, { surface:'floor', ...cell(columns-3, rows-3) }, undefined, 'fridge_minibar')).toBe(false);
      expect(canPlaceOnShopFloor(state.branch, { ...cell(columns, rows-1), width:SHOP_GRID, depth:SHOP_GRID })).toBe(false);
    }
    for (const [from, to] of [[10,12],[20,24],[40,48]]) {
      expect(shopGrid(coffee(from).branch)).toEqual(shopGrid(coffee(to).branch));
    }
  });
});

describe('paid counters, quotas, bag storage and selling (AUM2-CHG-176)', () => {
  it('charges 2,500 THB for a standard counter and 1,200 THB for a compact counter, enforces shop-size limits, and depreciates daily', () => {
    let s = coffee(12); // 12 m² counter limit = 2
    expect(shopCategoryQuota(s.branch, 'structure')).toEqual({ used: 0, limit: 2 });
    expect(checkBuyShopCounter({ ...s, cashThb: COUNTER_PRICE_THB - 1 }, cell(0, 0))).toBe('insufficient_cash');

    const buy1 = buyShopCounter(s, cell(0, 0));
    s = buy1.state;
    expect(s.cashThb).toBe(100_000 - COUNTER_PRICE_THB);
    expect(buy1.result.bookValueThb).toBe(COUNTER_PRICE_THB);
    expect(s.ledger.at(-1)).toMatchObject({ type: 'equipment_purchase', equipmentId: 'counter_wood', cashOutThb: 2_500 });

    const buy2 = buyShopCounter(s, { ...cell(5, 0), compact: true });
    s = buy2.state;
    expect(s.cashThb).toBe(100_000 - COUNTER_PRICE_THB - COMPACT_COUNTER_PRICE_THB);
    expect(buy2.result.bookValueThb).toBe(COMPACT_COUNTER_PRICE_THB);
    expect(shopCategoryQuota(s.branch, 'structure')).toEqual({ used: 2, limit: 2 });
    expect(checkBuyShopCounter(s, cell(8, 0))).toBe('counter_limit');
    expect(() => buyShopCounter(s, cell(8, 0))).toThrow(CounterError);

    expect(equipmentBookValueThb(s.branch)).toBe(COUNTER_PRICE_THB + COMPACT_COUNTER_PRICE_THB);
    const closed = closeDay(s);
    const expectedDep1 = Math.round(COUNTER_PRICE_THB * COUNTER_DAILY_DEPRECIATION_RATE);
    const expectedDep2 = Math.round(COMPACT_COUNTER_PRICE_THB * COUNTER_DAILY_DEPRECIATION_RATE);
    expect(closed.result.depreciationExpenseThb).toBe(expectedDep1 + expectedDep2);
    expect(equipmentBookValueThb(closed.state.branch)).toBe(COUNTER_PRICE_THB + COMPACT_COUNTER_PRICE_THB - expectedDep1 - expectedDep2);
  });

  it('refuses storing or selling a counter while equipment sits on top, then allows store, re-place for free, and sell with NEG bonus', () => {
    let s = coffee(48);
    s = { ...s, traits: { ...s.traits, NEG: 2 } };
    const bought = buyShopCounter(s, cell(1, 1));
    s = bought.state;
    const counterId = bought.result.id;
    const placed = buyAndInstallAtPoint(s, 'espresso_home_semi_auto', 'counter_1', undefined, {
      surface: 'counter',
      counterId,
      ...cell(0, 0),
    });
    s = placed.state;

    // Cannot store or sell counter while espresso machine is on top.
    expect(checkStoreShopCounter(s, counterId)).toBe('has_equipment');
    expect(checkSellShopCounter(s, counterId)).toBe('has_equipment');

    // Unmount espresso machine into central bag, then store counter into central bag.
    const storedEq = storeInstalledEquipment(s, placed.result.installed.instanceId);
    s = storedEq.state;
    expect(s.branch.installedEquipment).toHaveLength(0);
    expect(s.centralBag.equipment).toHaveLength(1);
    expect(centralBagUsedSlots(s)).toBe(1);

    const storedCounter = storeShopCounter(s, counterId);
    s = storedCounter.state;
    expect(shopCounters(s.branch)).toHaveLength(0);
    expect(s.centralBag.counters).toHaveLength(1);
    expect(centralBagUsedSlots(s)).toBe(2);
    expect(bagEquipmentBookValueThb(s)).toBe(8_000 + COUNTER_PRICE_THB);

    // Re-place counter and machine from bag for free, keeping net worth intact.
    const netBefore = netWorthThb(s);
    const cashBefore = s.cashThb;
    const reCounter = placeStoredCounter(s, counterId, cell(3, 1));
    s = reCounter.state;
    expect(s.cashThb).toBe(cashBefore);
    expect(s.centralBag.counters).toBeUndefined();
    const reEq = installFromBagAtPoint(s, storedEq.result.stored.instanceId, 'counter_1', undefined, {
      surface: 'counter',
      counterId,
      ...cell(0, 0),
    });
    s = reEq.state;
    expect(s.cashThb).toBe(cashBefore);
    expect(netWorthThb(s)).toBe(netBefore);
    expect(centralBagUsedSlots(s)).toBe(0);

    // Store machine and sell counter with NEG=2: +10% would be 2,750 THB, but a sale is at most 85% of the price new (2,125 THB, AUM2-CHG-223).
    s = storeInstalledEquipment(s, reEq.result.installed.instanceId).state;
    const sold = sellShopCounter(s, counterId);
    expect(sold.result.priceThb).toBe(2_125);
    expect(sold.state.cashThb).toBe(cashBefore + 2_125);
    expect(sold.state.ledger.at(-1)).toMatchObject({ type: 'equipment_sale', equipmentId: 'counter_wood', cashInThb: 2_125 });
  });

  it('refuses storing equipment while the shop is open or when the bag has no room for a fridge plus its stock', () => {
    let s = coffee(24);
    const fridge = buyAndInstallAtPoint(s, 'fridge_minibar', 'fridge', undefined, { surface: 'floor', ...cell(0, 0) });
    s = fridge.state;
    s = buyIngredient(s, 'fresh_milk', 1).state;
    const openState: GameState = {
      ...s,
      today: { day: 1, openHour: 7, closeHour: 17, hours: [], shopClosed: false, products: {}, prepWasteExactThb: 0 },
    };
    expect(checkStoreEquipment(openState, fridge.result.installed.instanceId)).toBe('shop_open');

    const tightBag: GameState = { ...s, centralBag: { ...s.centralBag, slotCapacity: 1 } };
    // Needs 1 slot for the fridge itself + 1 slot for the fresh milk stack.
    expect(checkStoreEquipment(tightBag, fridge.result.installed.instanceId)).toBe('bag_full');

    const stored = storeInstalledEquipment(s, fridge.result.installed.instanceId);
    expect(stored.result.movedStacks).toEqual(['ing:fresh_milk']);
    expect(stored.state.centralBag.equipment).toHaveLength(1);
    expect(centralBagUsedSlots(stored.state)).toBe(2);
  });

  it('hides the 24 small support/cash items from decoration points and enforces 12 m² takeaway across all businesses', () => {
    for (const b of BUSINESS_LIST) {
      const small = createNewGameState(1, {
        businessTypeId: b.businessTypeId,
        marketArea: {
          marketAreaId: 'TH-10-commercial-01',
          marketCategoryId: 'commercial',
          dailyTraffic: 10_000,
          rentPerDay: 500,
          competitorCount: 2,
          shopSizeSqm: 12,
        },
      });
      const pts = decorationPointsOf(small.branch);
      expect(pts.some((p) => p.kind === 'support' || p.kind === 'cash')).toBe(false);
      expect(pts.some((p) => p.kind === 'table')).toBe(false);
      expect(shopCategoryQuota(small.branch, 'table')).toEqual({ used: 0, limit: 0 });
    }
  });

  it('preserves purchased counters in the central bag when relocating to a different shop size', () => {
    let s = coffee(48);
    const bought = buyShopCounter(s, cell(1, 1));
    s = bought.state;
    const relocated = relocateBranch(s, {
      provinceId: s.branch.provinceId ?? 'TH-10',
      marketArea: {
        marketAreaId: 'TH-10-commercial-02',
        marketCategoryId: 'commercial',
        dailyTraffic: 15_000,
        rentPerDay: 600,
        competitorCount: 2,
        shopSizeSqm: 24,
      },
      allowedHours: { open: 7, close: 21 },
      depositThb: 18_000,
    }).state;
    expect(relocated.branch.shop40Counters).toBeUndefined();
    expect(relocated.centralBag.counters).toHaveLength(1);
    expect(relocated.centralBag.counters![0]).toMatchObject({ id: bought.result.id, bookValueThb: COUNTER_PRICE_THB });
  });
});
