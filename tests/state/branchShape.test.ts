import { describe, expect, it } from 'vitest';
import { createNewGameState, upgradeLegacyBranchFields, type GameState } from '../../src/state';
import { allBranches, branchAreaIdsOf, branchCount, findBranch, switchBranch } from '../../src/engine';

const AREA = { marketAreaId: 'TH-81/tourism/0002', marketCategoryId: 'tourism' as const, dailyTraffic: 900, rentPerDay: 450, competitorCount: 3 };

/** A save in the shape used before AUM2-CHG-134: shop fields on GameState, owned area ids listed, none on the branch. */
function legacySave(s: GameState): GameState {
  const { provinceId, businessTypeId, shopName, shopThemeId, marketArea, ...branch } = s.branch;
  // Old saves also kept the unlocked installation points, which AUM2-CHG-155 drops.
  return { ...s, branch, provinceId, businessTypeId, shopName, unlockedPointIds: ['counter_1', 'counter_2', 'fridge', 'dry'], shopThemeId, marketArea, branchAreaIds: marketArea ? [marketArea.marketAreaId] : [] } as unknown as GameState;
}

describe('branch shape (AUM2-CHG-134)', () => {
  it('keeps every shop field on the branch of a new game', () => {
    const s = createNewGameState(3, { businessTypeId: 'boxed_meal', provinceId: 'TH-81', shopName: 'ครัวอันดามัน', marketArea: AREA });
    expect(s.branch).toMatchObject({ branchId: 'branch_1', provinceId: 'TH-81', businessTypeId: 'boxed_meal', shopName: 'ครัวอันดามัน', shopThemeId: 'original', marketArea: AREA });
    for (const key of ['provinceId', 'businessTypeId', 'shopName', 'unlockedPointIds', 'shopThemeId', 'marketArea', 'branchAreaIds']) {
      expect(key in s).toBe(false);
    }
    expect(s.otherBranches).toBeUndefined();
  });

  it('moves the shop fields of an older save into branch 1 and changes nothing else', () => {
    const now = createNewGameState(3, { businessTypeId: 'smoothie', provinceId: 'TH-81', shopName: 'ปั่นริมหาด', marketArea: AREA });
    now.branch.shopThemeId = 'original';
    now.cashThb = 12_345;
    const old = legacySave(now);
    const before = JSON.stringify(old);
    const up = upgradeLegacyBranchFields(old);
    expect(up).toEqual(now);
    expect(JSON.stringify(old)).toBe(before);
  });

  it('returns a save already in the new shape as the same object', () => {
    const s = createNewGameState(3, { marketArea: AREA });
    expect(upgradeLegacyBranchFields(s)).toBe(s);
    const once = upgradeLegacyBranchFields(legacySave(s));
    expect(upgradeLegacyBranchFields(once)).toBe(once);
  });

  it('fills what a very old save never had: no theme stays the default; the old point list is dropped', () => {
    const s = createNewGameState(3, { businessTypeId: 'boxed_meal' });
    const old = legacySave(s) as unknown as Record<string, unknown>;
    delete old.shopThemeId;
    delete old.unlockedPointIds;
    delete old.marketArea;
    delete old.branchAreaIds;
    const up = upgradeLegacyBranchFields(old as unknown as GameState);
    expect(up.branch.shopThemeId).toBeUndefined();
    expect('unlockedPointIds' in up.branch).toBe(false);
    expect(up.branch.marketArea).toBeNull();
    expect('branchAreaIds' in up).toBe(false);
  });

  it('keeps a value already on the branch over the old top-level one', () => {
    const s = createNewGameState(3, { shopName: 'ร้านใหม่' });
    const mixed = { ...s, shopName: 'ร้านเก่า' } as unknown as GameState;
    const up = upgradeLegacyBranchFields(mixed);
    expect(up.branch.shopName).toBe('ร้านใหม่');
    expect('shopName' in up).toBe(false);
  });
});

describe('many-branch helpers (AUM2-CHG-134)', () => {
  function threeBranches(): GameState {
    const s = createNewGameState(3, { shopName: 'หนึ่ง', marketArea: AREA });
    const two = { ...structuredClone(s.branch), branchId: 'branch_2', shopName: 'สอง', marketArea: { ...AREA, marketAreaId: 'TH-81/tourism/0005' } };
    const three = { ...structuredClone(s.branch), branchId: 'branch_3', shopName: 'สาม', marketArea: null };
    return { ...s, otherBranches: [two, three] };
  }

  it('lists, counts and finds branches', () => {
    expect(branchCount(createNewGameState(1))).toBe(1);
    expect(allBranches(createNewGameState(1)).map((b) => b.branchId)).toEqual(['branch_1']);
    const s = threeBranches();
    expect(branchCount(s)).toBe(3);
    expect(allBranches(s).map((b) => b.shopName)).toEqual(['หนึ่ง', 'สอง', 'สาม']);
    expect(findBranch(s, 'branch_3')?.shopName).toBe('สาม');
    expect(findBranch(s, 'branch_9')).toBeNull();
    expect(branchAreaIdsOf(s)).toEqual(['TH-81/tourism/0002', 'TH-81/tourism/0005']);
  });

  it('switches the branch being looked at without losing or reordering any branch', () => {
    const s = threeBranches();
    const before = JSON.stringify(s);
    const { state, result } = switchBranch(s, 'branch_3');
    expect(result.switched).toBe(true);
    expect(state.branch.shopName).toBe('สาม');
    expect(state.otherBranches?.map((b) => b.branchId)).toEqual(['branch_2', 'branch_1']);
    expect(JSON.stringify(s)).toBe(before);
    const back = switchBranch(state, 'branch_1').state;
    expect(back.branch.branchId).toBe('branch_1');
    expect(back.otherBranches?.map((b) => b.branchId)).toEqual(['branch_2', 'branch_3']);
    expect(new Set(allBranches(back).map((b) => b.branchId)).size).toBe(3);
  });

  it('does nothing when switching to the branch already shown and refuses an unknown branch', () => {
    const s = threeBranches();
    const same = switchBranch(s, 'branch_1');
    expect(same.result.switched).toBe(false);
    expect(same.state).toBe(s);
    expect(() => switchBranch(s, 'branch_9')).toThrow('Unknown branch');
  });
});
