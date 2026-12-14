import { buyAndInstallAtPoint, buyShopCounter } from '../../engine/installation';
import { gridSnap } from '../../engine/tablePlacement';
import { createNewGameState } from '../../state';
import { content } from '../../content';

export type Shop48Preview = 'ready' | 'empty';

export function getShop48Preview(search: string): Shop48Preview | null {
  const params = new URLSearchParams(search);
  const value = params.get('test-shop48') ?? params.get('test-shop40');
  return value === 'ready' || value === 'empty' ? value : null;
}

export function makeShop48Preview(mode: Shop48Preview) {
  const game = createNewGameState(48, {
    businessTypeId: 'coffee',
    shopName: content.equipment.shopPreviewName,
    allowedHours: { open: 7, close: 21 },
    marketArea: {
      marketAreaId: 'TH-10-commercial-01',
      marketCategoryId: 'commercial',
      dailyTraffic: 15000,
      rentPerDay: 800,
      competitorCount: 3,
      shopSizeSqm: 48,
    },
  });
  if (mode === 'empty') return game;
  const shop = buyShopCounter({ ...game, cashThb: 180_000 }, { x: gridSnap(.5), y: gridSnap(.5) }).state;
  const counterId = shop.branch.shop40Counters![0].id;
  const withEspresso = buyAndInstallAtPoint(shop, 'espresso_two_group_multiboiler', 'counter_1', undefined,
    { surface: 'counter', counterId, slot: 0 }).state;
  const withFirstTable = buyAndInstallAtPoint(withEspresso, 'table_tb02', 'table_1', { x: gridSnap(4), y: gridSnap(.5) }).state;
  return buyAndInstallAtPoint(withFirstTable, 'table_tb04', 'table_2', { x: gridSnap(2), y: gridSnap(3) }).state;
}
