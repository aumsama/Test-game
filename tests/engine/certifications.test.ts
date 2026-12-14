// Food and business certifications (AUM2-CHG-216): apply, audit criteria, 10% chance, lifecycle and effects.
import { describe, expect, it } from 'vitest';
import { CERT_DATA, CERT_RULES } from '../../src/config';
import {
  CertError,
  applyCertification,
  auditMissingCriteria,
  brandPorkBranchCount,
  canRenewCertification,
  certApplyBlocks,
  certOf,
  closeBrandPorkMenus,
  dailyQcDelta,
  esgFairPriceFactor,
  foundCompany,
  gmpPrepWasteFactor,
  halalCustomerBonusPct,
  isoQcModifiersOf,
  openMenu,
  packagingPiecesOf,
  preparationWasteRate,
  renewCertification,
  setBranchPolicy,
  stepCertificationsDay,
} from '../../src/engine';
import { createBranch, createNewGameState, type CertificationRecord, type GameState } from '../../src/state';

const BRAND = 'ครัวอีสานทดสอบ';
const AREA = {
  marketAreaId: 'TH-10/commercial/0001',
  marketCategoryId: 'commercial' as const,
  dailyTraffic: 20_000,
  rentPerDay: 800,
  competitorCount: 3,
};
const PORK = 'isan_larb_moo';
const PLAIN = 'isan_som_tam_thai';

/** A company with two isan branches of one brand selling one pork and one non-pork menu. */
function companyState({ opsLevel = 3, accLevel = 3 } = {}): GameState {
  const base = createNewGameState(41, {
    shopName: BRAND,
    businessTypeId: 'isan_food',
    marketArea: AREA,
    player: { name: 'ทดสอบ', gender: 'female', portraitId: 'Female-01-01' },
  } as Parameters<typeof createNewGameState>[1]);
  base.branch.brandKey = BRAND;
  const other = createBranch('branch_2', {
    provinceId: 'TH-10',
    businessTypeId: 'isan_food',
    shopName: `${BRAND} 2`,
    marketArea: { ...AREA, marketAreaId: 'TH-10/community/0002', marketCategoryId: 'community' },
  } as Parameters<typeof createBranch>[1]);
  other.brandKey = BRAND;
  // Company registration needs 5 branches: three more of another brand without menus.
  const extra = [3, 4, 5].map((i) => {
    const b = createBranch(`branch_${i}`, {
      provinceId: 'TH-10',
      businessTypeId: 'isan_food',
      shopName: `อื่น ${i}`,
      marketArea: { ...AREA, marketAreaId: `TH-10/commercial/000${i}` },
    } as Parameters<typeof createBranch>[1]);
    b.brandKey = 'อื่น';
    return b;
  });
  base.otherBranches = [other, ...extra];
  for (const b of [base.branch, other]) {
    for (const id of [PORK, PLAIN]) {
      b.recipes[id] = { selectedOptions: {} } as GameState['branch']['recipes'][string];
      b.setPrices[id] = 60;
    }
  }
  base.progress = {
    level: 25,
    exp: 0,
    points: 0,
    milestones: [],
    branchesRewarded: 5,
  } as unknown as GameState['progress'];
  base.cashThb = 50_000_000;
  const state = foundCompany(base, { name: 'บริษัททดสอบ', capitalThb: 10_000_000, seats: 20 }).state;
  state.cashThb = 10_000_000;
  state.brandReputations = { ...(state.brandReputations ?? {}), [BRAND.toLowerCase()]: 360 };
  state.company!.staff = [
    {
      staffId: 'ops1',
      name: 'ก',
      gender: 'male',
      portraitId: 'm01',
      department: 'operations',
      level: opsLevel,
      morale: 80,
      hiredDay: 1,
    },
    {
      staffId: 'acc1',
      name: 'ข',
      gender: 'female',
      portraitId: 'f01',
      department: 'accounting',
      level: accLevel,
      morale: 80,
      hiredDay: 1,
    },
  ] as unknown as NonNullable<GameState['company']>['staff'];
  return state;
}

function withCert(
  state: GameState,
  rec: Partial<CertificationRecord> & Pick<CertificationRecord, 'certId'>,
): GameState {
  state.company!.certifications = [
    ...(state.company!.certifications ?? []),
    { status: 'active', appliedDay: 1, expiresDay: state.day + 300, offDays: 0, ...rec },
  ];
  return state;
}

const row = (over: Record<string, unknown> = {}) => ({
  branchId: 'x',
  opened: true,
  unitsSold: 100,
  failedUnits: 2,
  cogsThb: 1000,
  wasteThb: 90,
  cogsItems: [] as { itemId: string; thb: number }[],
  ...over,
});

describe('halal application', () => {
  it('needs every pork menu of the brand closed; one tap closes them', () => {
    const s = companyState();
    expect(brandPorkBranchCount(s, BRAND)).toBe(2);
    expect(certApplyBlocks(s, 'halal', BRAND)).toContain('pork_menu');
    const closed = closeBrandPorkMenus(s, BRAND);
    expect(closed.result.branches).toBe(2);
    expect(brandPorkBranchCount(closed.state, BRAND)).toBe(0);
    expect(certApplyBlocks(closed.state, 'halal', BRAND)).toEqual([]);
  });

  it('a pork skewer brand can never apply', () => {
    const s = createNewGameState(5, {
      shopName: 'หมูปิ้ง',
      businessTypeId: 'pork_skewer',
      marketArea: AREA,
    } as Parameters<typeof createNewGameState>[1]);
    s.company = { certifications: [] } as unknown as GameState['company'];
    s.branch.brandKey = 'หมูปิ้ง';
    expect(certApplyBlocks(s, 'halal', 'หมูปิ้ง')).toContain('pork_business');
  });

  it('charges the fee, starts a 20-day audit and locks pork menus', () => {
    const s0 = closeBrandPorkMenus(companyState(), BRAND).state;
    const cash = s0.cashThb;
    const { state, result } = applyCertification(s0, 'halal', BRAND);
    expect(result.status).toBe('auditing');
    expect(result.auditDaysLeft).toBe(20);
    expect(state.cashThb).toBe(cash - CERT_RULES.halal.auditFeeThb);
    // Reopening the pork menu is refused while the brand is halal.
    expect(() => setBranchPolicy(state, state.branch.branchId, { closedMenus: [] })).toThrow();
    expect(openMenu(state).some((m) => m.productId === PORK)).toBe(false);
    expect(() => applyCertification(state, 'halal', BRAND)).toThrow(CertError);
  });
});

describe('company certificate requirements', () => {
  it('GMP needs operations level 2 and ISO 9001 operations and accounting level 3', () => {
    expect(certApplyBlocks(companyState({ opsLevel: 1 }), 'gmp')).toContain('operations_level');
    expect(certApplyBlocks(companyState({ opsLevel: 2 }), 'gmp')).toEqual([]);
    const iso = certApplyBlocks(companyState({ opsLevel: 3, accLevel: 2 }), 'iso_9001');
    expect(iso).toEqual(['accounting_level']);
    // No day has been sold yet, so there is no packaging figure to meet the green bar (AUM2-CHG-243).
    expect(certApplyBlocks(companyState(), 'green_esg')).toEqual(['eco_packaging']);
  });
});

describe('audit day', () => {
  it('fails on missing criteria and lists them; a new audit then takes 15 days', () => {
    const s = withCert(companyState(), {
      certId: 'gmp',
      status: 'auditing',
      auditDaysLeft: 1,
      audit: { days: 29, made: 1000, wrong: 100 },
    });
    const notices = stepCertificationsDay(s, [row({ unitsSold: 100, failedUnits: 10 })]);
    expect(notices[0]).toMatchObject({ certId: 'gmp', kind: 'failed', criteria: ['own_qc'] });
    expect(certOf(s, 'gmp')!.status).toBe('failed');
    const re = applyCertification(s, 'gmp');
    expect(re.result.auditDaysLeft).toBe(CERT_DATA.retryAuditDays);
  });

  it('with every criterion met, about 10% of audits still fail by chance', () => {
    let failed = 0;
    const runs = 400;
    for (let d = 0; d < runs; d++) {
      const s = withCert(companyState(), {
        certId: 'green_esg',
        status: 'auditing',
        auditDaysLeft: 1,
        audit: { days: 14 },
      });
      s.day = 100 + d;
      const n = stepCertificationsDay(s, [row({ wasteThb: 50 })]);
      if (n[0].kind === 'failed') {
        expect(n[0].criteria).toEqual(['chance']);
        failed += 1;
      } else {
        expect(n[0].kind).toBe('passed');
        expect(certOf(s, 'green_esg')!.expiresDay).toBe(s.day + 360);
      }
    }
    expect(failed / runs).toBeGreaterThan(0.05);
    expect(failed / runs).toBeLessThan(0.15);
  });

  it('judges Green ESG on eco packaging and waste over the audit window', () => {
    const s = companyState();
    const base: CertificationRecord = { certId: 'green_esg', status: 'auditing', appliedDay: 1, auditDaysLeft: 0 };
    expect(
      auditMissingCriteria(s, {
        ...base,
        audit: { days: 15, ecoPieces: 79, allPieces: 100, wasteThb: 160, cogsThb: 1000 },
      }),
    ).toEqual(['eco_packaging', 'waste']);
    expect(
      auditMissingCriteria(s, {
        ...base,
        audit: { days: 15, ecoPieces: 80, allPieces: 100, wasteThb: 150, cogsThb: 1000 },
      }),
    ).toEqual([]);
  });

  it('ISO 9001 fails when head office was short on any audit day', () => {
    const s = companyState();
    expect(
      auditMissingCriteria(s, {
        certId: 'iso_9001',
        status: 'auditing',
        appliedDay: 1,
        audit: { days: 30, hqShortDays: 1 },
      }),
    ).toEqual(['hq_coverage']);
  });
});

describe('held certificates', () => {
  it('a warning after 30 days off the criteria, suspended at 60, and back to active when fixed', () => {
    const s = withCert(companyState(), { certId: 'green_esg', offDays: 29 });
    const bad = [row({ wasteThb: 300 })];
    expect(stepCertificationsDay(s, bad)[0]).toMatchObject({ kind: 'probation', criteria: ['waste'] });
    expect(stepCertificationsDay(s, [row({ wasteThb: 50 })])[0]).toMatchObject({ kind: 'restored' });
    certOf(s, 'green_esg')!.offDays = 59;
    certOf(s, 'green_esg')!.status = 'probation';
    expect(stepCertificationsDay(s, bad)[0]).toMatchObject({ kind: 'suspended' });
    expect(certOf(s, 'green_esg')!.suspendedReason).toBe('criteria');
    // Re-audit is open again; only yesterday's packaging (none here) still blocks it (AUM2-CHG-243).
    expect(certApplyBlocks(s, 'green_esg')).toEqual(['eco_packaging']);
  });

  it('expires after 360 days and the renewal brings it back', () => {
    const s = withCert(companyState(), { certId: 'gmp', expiresDay: 50 });
    s.day = 10;
    expect(canRenewCertification(s, 'gmp')).toBe(false);
    s.day = 25;
    expect(canRenewCertification(s, 'gmp')).toBe(true);
    s.day = 51;
    expect(stepCertificationsDay(s, [])[0]).toMatchObject({ kind: 'expired' });
    const cash = s.cashThb;
    const r = renewCertification(s, 'gmp');
    expect(r.result.status).toBe('active');
    expect(r.result.expiresDay).toBe(51 + 360);
    expect(r.state.cashThb).toBe(cash - CERT_RULES.gmp.renewalFeeThb);
  });
});

describe('certificate effects', () => {
  it('GMP cuts preparation waste by 30%', () => {
    const s = companyState({ opsLevel: 0 });
    s.company!.staff = [];
    const before = preparationWasteRate(s);
    withCert(s, { certId: 'gmp' });
    expect(gmpPrepWasteFactor(s)).toBeCloseTo(0.7);
    expect(preparationWasteRate(s)).toBeCloseTo(before * 0.7, 10);
  });

  it('ISO 9001 adds 1 QC on covered days and slows the loss by 25%', () => {
    const s = withCert(companyState(), { certId: 'iso_9001' });
    const iso = isoQcModifiersOf(s);
    expect(dailyQcDelta(1, false, iso)).toBe(2);
    expect(dailyQcDelta(0.6, false, iso)).toBeCloseTo(-0.9);
  });

  it('halal adds 5% customers only in the South, community or tourism areas', () => {
    const s = withCert(companyState(), { certId: 'halal', brandKey: BRAND.toLowerCase() });
    expect(halalCustomerBonusPct(s, s.branch)).toBe(0);
    expect(halalCustomerBonusPct(s, s.otherBranches![0])).toBe(5);
  });

  it('Green ESG raises the fair share price 5% and investor trust on passing', () => {
    const s = withCert(companyState(), { certId: 'green_esg' });
    expect(esgFairPriceFactor(s)).toBeCloseTo(1.05);
    const t = withCert(companyState(), {
      certId: 'green_esg',
      status: 'auditing',
      auditDaysLeft: 1,
      audit: { days: 14 },
    });
    t.company!.investors = [
      { investorId: 'i1', archetype: 'vc', trust: 60 },
      { investorId: 'i2', archetype: 'dividend', trust: 60 },
    ] as unknown as NonNullable<GameState['company']>['investors'];
    for (let d = 0; d < 50; d++) {
      t.day = 200 + d;
      const rec = certOf(t, 'green_esg')!;
      rec.status = 'auditing';
      rec.auditDaysLeft = 1;
      rec.audit = { days: 14 };
      if (stepCertificationsDay(t, [row({ wasteThb: 50 })])[0].kind === 'passed') break;
    }
    expect(t.company!.investors![0].trust).toBe(65);
    expect(t.company!.investors![1].trust).toBe(60);
  });

  it('counts eco packaging pieces from the packaging cost lines', () => {
    const p = packagingPiecesOf([
      {
        cogsItems: [
          { itemId: 'packaging_box_kraft_t3', thb: 120 },
          { itemId: 'packaging_bag_thin_plastic_t1', thb: 30 },
          { itemId: 'pork_belly', thb: 500 },
        ],
      },
    ]);
    expect(p).toEqual({ eco: 100, all: 200 });
  });
});
