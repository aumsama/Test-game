// Store standard score (QC) and one head office quota for every kind of branch (AUM2-CHG-214).
import { describe, expect, it } from 'vitest';
import { QC_DATA, QC_HQ_QUOTA, QC_START_MANAGED_UNITS } from '../../src/config';
import {
  brandQc,
  dailyQcDelta,
  globalHqQuotaStatus,
  managedGroupQc,
  nextQc,
  ownBranchesQc,
  ownQcFromCounts,
  qcBrandDragPerDay,
  qcTone,
  recordOwnBranchQcDay,
  stepManagedUnitsQc,
} from '../../src/engine';
import { createNewGameState, type GameState, type ManagedUnitGroup } from '../../src/state';

const AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};

function baseState(): GameState {
  const s = createNewGameState(9, { shopName: 'ร้านทดสอบ', businessTypeId: 'coffee', marketArea: AREA });
  s.branch.brandKey = 'ร้านทดสอบ';
  return s;
}

function group(over: Partial<ManagedUnitGroup> = {}): ManagedUnitGroup {
  return {
    groupId: 'mu_1',
    brandKey: 'ร้านทดสอบ',
    businessTypeId: 'coffee',
    provinceId: 'TH-10',
    region: 'central',
    branchCount: 9,
    baseDailyRevenuePerBranchThb: 10_000,
    netMarginPct: 10,
    acquiredDay: 1,
    integrationDaysLeft: 0,
    ...over,
  };
}

/** A state with a company shell holding the given Managed Unit groups and no head office staff. */
function withGroups(groups: ManagedUnitGroup[]): GameState {
  const s = baseState();
  s.company = { managedUnits: groups, staff: [] } as unknown as GameState['company'];
  return s;
}

describe('QC config (AUM2-CHG-214)', () => {
  it('keeps the approved numbers', () => {
    expect(QC_START_MANAGED_UNITS).toBe(80);
    expect(QC_DATA.startScore.thaiFranchise).toBe(90);
    expect(QC_DATA.startScore.international).toBe(90);
    expect(QC_HQ_QUOTA).toEqual({
      owned: 1,
      managedUnits: 3,
      thaiFranchise: 5,
      intlDirect: 3,
      intlJointVenture: 5,
      intlMasterFranchise: 8,
    });
  });
});

describe('daily QC change', () => {
  it('gains 1 when head office covers everything and loses 3 x the missing share otherwise', () => {
    expect(dailyQcDelta(1)).toBe(1);
    expect(dailyQcDelta(0)).toBe(-3);
    expect(dailyQcDelta(0.6)).toBeCloseTo(-1.2);
    expect(dailyQcDelta(0.6, true)).toBeCloseTo(-1.8);
    expect(nextQc(99.5, 1)).toBe(100);
    expect(nextQc(1, 0)).toBe(0);
    expect(nextQc(80, 0.6)).toBe(78.8);
  });

  it('drags brand stars only below 70 (2 per day) and harder below 50 (4 per day)', () => {
    expect(qcBrandDragPerDay(70)).toBe(0);
    expect(qcBrandDragPerDay(69.9)).toBe(2);
    expect(qcBrandDragPerDay(50)).toBe(2);
    expect(qcBrandDragPerDay(49)).toBe(4);
    expect(qcTone(80)).toBe('good');
    expect(qcTone(75)).toBe('normal');
    expect(qcTone(69)).toBe('bad');
  });
});

describe('one head office quota', () => {
  it('needs own branches 1:1 plus Managed Units 1:3, rounded up', () => {
    const s = withGroups([group({ branchCount: 10 })]);
    const q = globalHqQuotaStatus(s);
    expect(q.ownedQuota).toBe(1);
    expect(q.managedQuota).toBe(4);
    expect(q.requiredQuota).toBe(5);
    expect(q.coverageRatio).toBe(0);
    expect(globalHqQuotaStatus(s, 2).managedQuota).toBe(4);
    expect(globalHqQuotaStatus(s, 3).managedQuota).toBe(5);
  });
});

describe('Managed Units QC step', () => {
  it('starts old groups at 80, moves QC by coverage and drags the brand weighted by branch share', () => {
    const s = withGroups([group({ branchCount: 9, qcScore: 60 }), group({ groupId: 'mu_2', branchCount: 9 })]);
    expect(managedGroupQc(s.company!.managedUnits![1])).toBe(80);
    s.brandReputations = { ร้านทดสอบ: 300 };
    const avg = stepManagedUnitsQc(s);
    // No staff: both groups lose 3 -> 57 and 77; average 67.
    expect(s.company!.managedUnits![0].qcScore).toBe(57);
    expect(s.company!.managedUnits![1].qcScore).toBe(77);
    expect(avg).toBe(67);
    // Brand has 1 own + 18 managed branches; the low group is 9 of 19 -> 2 x 9/19 = 0.95 -> 1 point.
    expect(s.brandReputations['ร้านทดสอบ']).toBe(299);
  });

  it('returns null when there are no groups', () => {
    expect(stepManagedUnitsQc(baseState())).toBeNull();
  });
});

describe('own branches QC', () => {
  it('reads 100 - 2 x off-standard %, so the 5% base rate gives 90', () => {
    expect(ownQcFromCounts(0, 0)).toBeNull();
    expect(ownQcFromCounts(100, 5)).toBe(90);
    expect(ownQcFromCounts(100, 0)).toBe(100);
    expect(ownQcFromCounts(10, 10)).toBe(0);
  });

  it('keeps the last 7 open days per brand and skips closed days', () => {
    const s = baseState();
    const id = s.branch.branchId;
    for (let d = 0; d < 9; d++) {
      recordOwnBranchQcDay(s, [{ branchId: id, opened: true, unitsSold: 95, failedUnits: d < 2 ? 50 : 5 }]);
    }
    recordOwnBranchQcDay(s, [{ branchId: id, opened: false, unitsSold: 0, failedUnits: 0 }]);
    expect(s.ownQcDays!['ร้านทดสอบ']).toHaveLength(7);
    expect(ownBranchesQc(s, 'ร้านทดสอบ')).toBe(90);
    expect(brandQc(s, 'ร้านทดสอบ')).toBe(90);
  });

  it('weights a brand QC across own branches and Managed Units', () => {
    const s = withGroups([group({ branchCount: 3, qcScore: 70 })]);
    recordOwnBranchQcDay(s, [{ branchId: s.branch.branchId, opened: true, unitsSold: 95, failedUnits: 5 }]);
    // 1 own branch at 90 + 3 managed at 70 -> 75.
    expect(brandQc(s, 'ร้านทดสอบ')).toBe(75);
    expect(brandQc(s, 'ไม่มีแบรนด์นี้')).toBeNull();
  });

  it('drops brands that no longer have own branches', () => {
    const s = baseState();
    s.ownQcDays = { แบรนด์เก่า: [[10, 1]] };
    recordOwnBranchQcDay(s, [{ branchId: s.branch.branchId, opened: true, unitsSold: 10, failedUnits: 0 }]);
    expect(Object.keys(s.ownQcDays!)).toEqual(['ร้านทดสอบ']);
  });
});
