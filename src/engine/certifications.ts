// Food and business certifications (AUM2-CHG-216): halal per brand, GMP, ISO 9001 and Green ESG for the company.
// Pay the audit fee, wait the audit days while the game measures the criteria, then pass (still a 10% chance to fail)
// or fail with the criteria that were missing. A certificate lasts 360 days; breaking its criteria 30 days in a row
// gives a warning and 60 days suspends it.
import { CERT_DATA, CERT_RULES, PACKAGING_OPTIONS, type CertId } from '../config';
import type {
  BranchDayResult,
  Branch,
  CertAuditTally,
  CertCriterion,
  CertificationRecord,
  CertNotice,
  GameState,
} from '../state';
import { allBranches, dayStarted } from './branches';
import { ensurePolicies, isMenuClosed } from './branchPolicy';
import { mixSeed } from './demand';
import { isHalalLocked, isPorkProduct } from './halal';
import { deptEffectiveLevel } from './hqDept';
export { isHalalLocked, isPorkProduct };
import { findProvince } from './marketAreas';
import { franchiseGroupQc, globalHqQuotaStatus, isoQcModifiersOf, managedGroupQc, ownQcFromCounts } from './qc';
import { branchBrandKey, brandReputationOf, normalizeBrandKey } from './reputation';
import { createRng } from './rng';
import { cloneState, postLedger, type Step } from './step';

const CERT_SEED = 0x43455254; // "CERT"

export type CertApplyBlock =
  | 'no_company'
  | 'day_running'
  | 'cash'
  | 'already'
  | 'no_brand'
  | 'pork_business'
  | 'pork_menu'
  | 'brand_stars'
  | 'own_qc'
  | 'hq_coverage'
  | 'stored_qc'
  | 'eco_packaging'
  | 'waste'
  | 'operations_level'
  | 'accounting_level';

export class CertError extends Error {
  constructor(public readonly reason: CertApplyBlock | 'not_renewable' | 'no_cert') {
    super(`Certification refused: ${reason}`);
  }
}

// ---------------------------------------------------------------------------
// Lookups
// ---------------------------------------------------------------------------

function keyOf(certId: CertId, brandKey?: string): string | undefined {
  return CERT_RULES[certId].scope === 'brand' && brandKey != null ? normalizeBrandKey(brandKey) : undefined;
}

export function certificationsOf(state: GameState): CertificationRecord[] {
  return state.company?.certifications ?? [];
}

export function certOf(state: GameState, certId: CertId, brandKey?: string): CertificationRecord | undefined {
  const key = keyOf(certId, brandKey);
  return certificationsOf(state).find((r) => r.certId === certId && r.brandKey === key);
}

/** A certificate gives its effect only while active or under a warning. */
export function isCertEffective(state: GameState, certId: CertId, brandKey?: string): boolean {
  const r = certOf(state, certId, brandKey);
  return r != null && (r.status === 'active' || r.status === 'probation');
}

/**
 * A branch sells a pork menu: it has a recipe and a price, the branch policy has not closed it and the brand's halal
 * lock does not hold it back.
 */
export function branchSellsPork(state: GameState, branch: Branch): boolean {
  if (isHalalLocked(state, branch)) return false;
  return Object.keys(branch.recipes).some(
    (id) => isPorkProduct(id) && (branch.setPrices[id] ?? 0) > 0 && !isMenuClosed(branch, id),
  );
}

function brandBranches(state: GameState, brandKey: string): Branch[] {
  const key = normalizeBrandKey(brandKey);
  return allBranches(state).filter((b) => branchBrandKey(b) === key);
}

/** Branches of a brand that still sell a pork menu. */
export function brandPorkBranchCount(state: GameState, brandKey: string): number {
  return brandBranches(state, brandKey).filter((b) => branchSellsPork(state, b)).length;
}

/** A business where every menu has pork can never be halal (pork skewer). */
export function businessAllPork(businessTypeId: string, productIds: readonly string[]): boolean {
  return productIds.length > 0 && productIds.every(isPorkProduct) && businessTypeId.length > 0;
}

/** Extra customers (%) for a branch of a halal brand in the South, a community area or a tourism area. */
export function halalCustomerBonusPct(state: GameState, branch: Branch): number {
  if (!isCertEffective(state, 'halal', branchBrandKey(branch))) return 0;
  const rule = CERT_RULES.halal;
  let region = '';
  try {
    region = findProvince(branch.provinceId).region;
  } catch {
    region = '';
  }
  const category = branch.marketArea?.marketCategoryId;
  const inArea =
    rule.bonusRegions.includes(region) || (category != null && rule.bonusMarketCategories.includes(category));
  return inArea ? rule.customerBonusPct : 0;
}

/** Preparation waste multiplier from GMP (0.7 while GMP works, else 1). */
export function gmpPrepWasteFactor(state: GameState): number {
  return isCertEffective(state, 'gmp') ? 1 - CERT_RULES.gmp.prepWasteReductionPct / 100 : 1;
}

/** ISO 9001 changes to the daily QC move of Managed Units and franchise groups. */
export function isoQcModifiers(state: GameState): { extraGain: number; lossFactor: number } {
  return isoQcModifiersOf(state);
}

/** Fair share price multiplier from Green ESG. */
export function esgFairPriceFactor(state: GameState): number {
  return isCertEffective(state, 'green_esg') ? 1 + CERT_RULES.green_esg.fairSharePriceBonusPct / 100 : 1;
}

/** Exit sale quality score bonus from Green ESG (0..1 scale). */
export function esgExitQualityBonus(state: GameState): number {
  return isCertEffective(state, 'green_esg') ? CERT_RULES.green_esg.exitQualityScoreBonus : 0;
}

// ---------------------------------------------------------------------------
// Apply, renew, cancel
// ---------------------------------------------------------------------------

/** Audit days for a new application: the certificate's own days, or 15 after a failed audit. */
export function certAuditDays(state: GameState, certId: CertId, brandKey?: string): number {
  return certOf(state, certId, brandKey)?.status === 'failed' ? CERT_DATA.retryAuditDays : CERT_RULES[certId].auditDays;
}

/** What stops an application now (empty when the player can apply). */
export function certApplyBlocks(state: GameState, certId: CertId, brandKey?: string): CertApplyBlock[] {
  const out: CertApplyBlock[] = [];
  if (!state.company) return ['no_company'];
  if (dayStarted(state)) out.push('day_running');
  const rec = certOf(state, certId, brandKey);
  if (rec && !(rec.status === 'failed' || (rec.status === 'suspended' && rec.suspendedReason === 'criteria'))) {
    out.push('already');
  }
  if (certId === 'halal') {
    const branches = brandKey != null ? brandBranches(state, brandKey) : [];
    if (branches.length === 0) out.push('no_brand');
    else {
      const biz = branches[0].businessTypeId ?? 'pork_skewer';
      const ids = Object.keys(branches[0].recipes);
      if (biz === 'pork_skewer' || businessAllPork(biz, ids)) out.push('pork_business');
      else if (branches.some((b) => branchSellsPork(state, b))) out.push('pork_menu');
      // The brand's stars are known now, so a brand below the bar cannot pass the audit (Aum 2026-12-14).
      if (brandReputationOf(state, brandKey ?? '') < CERT_RULES.halal.minBrandReputation) out.push('brand_stars');
    }
  }
  if (certId === 'gmp') {
    if (deptEffectiveLevel(state, 'operations') < CERT_RULES.gmp.minOperationsLevel) out.push('operations_level');
    const qc = companyOwnQc(state);
    if (qc != null && qc < CERT_RULES.gmp.minOwnQc) out.push('own_qc');
  }
  if (certId === 'iso_9001') {
    if (deptEffectiveLevel(state, 'operations') < CERT_RULES.iso_9001.minOperationsLevel) out.push('operations_level');
    if (deptEffectiveLevel(state, 'accounting') < CERT_RULES.iso_9001.minAccountingLevel) out.push('accounting_level');
    // Today's numbers must already meet the bar; the audit still checks them every day of the wait (Aum 2026-12-14).
    if (globalHqQuotaStatus(state).coverageRatio < 1) out.push('hq_coverage');
    const stored = storedQcAverage(state);
    if (stored != null && stored < CERT_RULES.iso_9001.minStoredQc) out.push('stored_qc');
  }
  if (certId === 'green_esg') {
    // Yesterday's packaging and waste must already meet the bar (Aum 2026-12-14).
    const m = certLastDayMetrics(state);
    if (!m || m.allPieces === 0 || (m.ecoPieces * 100) / m.allPieces < CERT_RULES.green_esg.minEcoPackagingPct) out.push('eco_packaging');
    if (m && m.cogsThb > 0 && (m.wasteThb * 100) / m.cogsThb > CERT_RULES.green_esg.maxWastePctOfCogs) out.push('waste');
  }
  if (state.cashThb < CERT_RULES[certId].auditFeeThb) out.push('cash');
  return out;
}

/** Yesterday's packaging and waste figures for the green certificate, from the last day report. */
export function certLastDayMetrics(state: GameState): CertDayMetrics | null {
  const r = state.lastReport;
  if (!r) return null;
  const rows = r.branches ?? [{ ...r, branchId: state.branch.branchId }];
  return certDayMetrics(state, rows);
}

/** Pay the audit fee and start the audit wait. */
export function applyCertification(input: GameState, certId: CertId, brandKey?: string): Step<CertificationRecord> {
  const blocks = certApplyBlocks(input, certId, brandKey);
  if (blocks.length > 0) throw new CertError(blocks[0]);
  const state = cloneState(input);
  const co = state.company!;
  const key = keyOf(certId, brandKey);
  const days = certAuditDays(state, certId, brandKey);
  const fee = CERT_RULES[certId].auditFeeThb;
  const record: CertificationRecord = {
    certId,
    ...(key != null ? { brandKey: key } : {}),
    status: 'auditing',
    appliedDay: state.day,
    auditDaysLeft: days,
    audit: { days: 0 },
  };
  co.certifications = [
    ...(co.certifications ?? []).filter((r) => !(r.certId === certId && r.brandKey === key)),
    record,
  ];
  state.cashThb -= fee;
  postLedger(state, {
    type: 'certification_audit_fee',
    certId,
    ...(key != null ? { brandKey: key } : {}),
    amountThb: fee,
  });
  return { state, result: record };
}

/** The renewal can be paid in the last 30 days of validity, or any time after it expired. */
export function canRenewCertification(state: GameState, certId: CertId, brandKey?: string): boolean {
  const r = certOf(state, certId, brandKey);
  if (!r || r.expiresDay == null) return false;
  if (r.status === 'suspended') return r.suspendedReason === 'expired';
  if (r.status !== 'active' && r.status !== 'probation') return false;
  return state.day > r.expiresDay - CERT_DATA.renewWindowDays;
}

function addEsgTrust(state: GameState): void {
  const rule = CERT_RULES.green_esg;
  for (const inv of state.company?.investors ?? []) {
    if (rule.investorArchetypes.includes(inv.archetype)) inv.trust = Math.min(100, inv.trust + rule.investorTrustBonus);
  }
}

/** Pay the renewal: 360 more days from the old end, or from today after it expired. */
export function renewCertification(input: GameState, certId: CertId, brandKey?: string): Step<CertificationRecord> {
  if (!canRenewCertification(input, certId, brandKey)) throw new CertError('not_renewable');
  const fee = CERT_RULES[certId].renewalFeeThb;
  if (input.cashThb < fee) throw new CertError('cash');
  if (dayStarted(input)) throw new CertError('day_running');
  const state = cloneState(input);
  const r = certOf(state, certId, brandKey)!;
  const expired = r.status === 'suspended';
  r.expiresDay = (expired ? state.day : r.expiresDay!) + CERT_DATA.validityDays;
  if (expired) {
    r.status = (r.offDays ?? 0) >= CERT_DATA.probationAfterOffDays ? 'probation' : 'active';
    delete r.suspendedReason;
  }
  state.cashThb -= fee;
  if (certId === 'green_esg') addEsgTrust(state);
  postLedger(state, {
    type: 'certification_renewal',
    certId,
    ...(r.brandKey ? { brandKey: r.brandKey } : {}),
    amountThb: fee,
  });
  return { state, result: r };
}

/** Give up a certificate (halal: lets the brand's branches open pork menus again). No refund. */
export function cancelCertification(input: GameState, certId: CertId, brandKey?: string): Step<null> {
  if (!certOf(input, certId, brandKey)) throw new CertError('no_cert');
  if (dayStarted(input)) throw new CertError('day_running');
  const state = cloneState(input);
  const key = keyOf(certId, brandKey);
  state.company!.certifications = certificationsOf(state).filter((r) => !(r.certId === certId && r.brandKey === key));
  postLedger(state, { type: 'certification_cancelled', certId, ...(key != null ? { brandKey: key } : {}) });
  return { state, result: null };
}

/** Close every pork menu in every branch of a brand (one tap before a halal application). */
export function closeBrandPorkMenus(input: GameState, brandKey: string): Step<{ branches: number }> {
  if (!input.company) throw new CertError('no_company');
  if (dayStarted(input)) throw new CertError('day_running');
  const state = cloneState(input);
  ensurePolicies(state);
  let branches = 0;
  for (const b of brandBranches(state, brandKey)) {
    const pork = Object.keys(b.recipes).filter(isPorkProduct);
    const closed = new Set(b.policy!.closedMenus);
    const before = closed.size;
    for (const id of pork) closed.add(id);
    if (closed.size !== before) {
      b.policy!.closedMenus = [...closed];
      branches += 1;
    }
  }
  return { state, result: { branches } };
}

// ---------------------------------------------------------------------------
// Daily closing
// ---------------------------------------------------------------------------

type TodayRow = Pick<
  BranchDayResult,
  'branchId' | 'opened' | 'unitsSold' | 'failedUnits' | 'cogsThb' | 'wasteThb' | 'cogsItems'
>;

/** Today's numbers the certificates are judged on. */
export interface CertDayMetrics {
  made: number;
  wrong: number;
  hqCovered: boolean;
  storedQcAvg: number | null;
  ecoPieces: number;
  allPieces: number;
  wasteThb: number;
  cogsThb: number;
}

/** Stored-QC average over Managed Units and franchise groups, branch-weighted (null when there are none). */
export function storedQcAverage(state: GameState): number | null {
  let sum = 0;
  let n = 0;
  for (const g of state.company?.managedUnits ?? []) {
    if (g.branchCount <= 0) continue;
    sum += managedGroupQc(g) * g.branchCount;
    n += g.branchCount;
  }
  for (const g of state.company?.franchise?.groups ?? []) {
    if (g.branchCount <= 0) continue;
    sum += franchiseGroupQc(g) * g.branchCount;
    n += g.branchCount;
  }
  return n > 0 ? sum / n : null;
}

/** Packaging pieces used in the given branch rows, eco (tier 3–4) and all, read from their packaging cost lines. */
export function packagingPiecesOf(rows: readonly Pick<BranchDayResult, 'cogsItems'>[]): { eco: number; all: number } {
  const minTier = CERT_RULES.green_esg.ecoPackagingMinTier;
  let eco = 0;
  let all = 0;
  for (const r of rows) {
    for (const item of r.cogsItems ?? []) {
      const opt = PACKAGING_OPTIONS[item.itemId];
      if (!opt || opt.costPerPieceThb <= 0) continue;
      const pieces = Math.round(item.thb / opt.costPerPieceThb);
      all += pieces;
      if (opt.tier >= minTier) eco += pieces;
    }
  }
  return { eco, all };
}

export function certDayMetrics(state: GameState, rows: readonly TodayRow[]): CertDayMetrics {
  let made = 0;
  let wrong = 0;
  let wasteThb = 0;
  let cogsThb = 0;
  for (const r of rows) {
    if (!r.opened) continue;
    const w = Math.max(0, r.failedUnits ?? 0);
    made += Math.max(0, r.unitsSold) + w;
    wrong += w;
    wasteThb += Math.max(0, r.wasteThb);
    cogsThb += Math.max(0, r.cogsThb);
  }
  const pieces = packagingPiecesOf(rows.filter((r) => r.opened));
  return {
    made,
    wrong,
    hqCovered: globalHqQuotaStatus(state).coverageRatio >= 1,
    storedQcAvg: storedQcAverage(state),
    ecoPieces: pieces.eco,
    allPieces: pieces.all,
    wasteThb,
    cogsThb,
  };
}

/** Own branches' QC over the last 7 recorded days, all brands together (null before any sale). */
export function companyOwnQc(state: GameState): number | null {
  let made = 0;
  let wrong = 0;
  for (const days of Object.values(state.ownQcDays ?? {})) {
    for (const d of days) {
      made += d[0];
      wrong += d[1];
    }
  }
  return ownQcFromCounts(made, wrong);
}

function addTally(t: CertAuditTally, certId: CertId, state: GameState, m: CertDayMetrics, brandKey?: string): void {
  t.days += 1;
  if (certId === 'halal' && brandKey != null) {
    if (brandPorkBranchCount(state, brandKey) > 0) t.porkDays = (t.porkDays ?? 0) + 1;
  } else if (certId === 'gmp') {
    t.made = (t.made ?? 0) + m.made;
    t.wrong = (t.wrong ?? 0) + m.wrong;
  } else if (certId === 'iso_9001') {
    if (!m.hqCovered) t.hqShortDays = (t.hqShortDays ?? 0) + 1;
    if (m.storedQcAvg != null) {
      t.storedQcSum = Math.round(((t.storedQcSum ?? 0) + m.storedQcAvg) * 10) / 10;
      t.storedQcDays = (t.storedQcDays ?? 0) + 1;
    }
  } else if (certId === 'green_esg') {
    t.ecoPieces = (t.ecoPieces ?? 0) + m.ecoPieces;
    t.allPieces = (t.allPieces ?? 0) + m.allPieces;
    t.wasteThb = (t.wasteThb ?? 0) + m.wasteThb;
    t.cogsThb = (t.cogsThb ?? 0) + m.cogsThb;
  }
}

/** Criteria missing on the audit day, judged from the audit window's tally. */
export function auditMissingCriteria(state: GameState, r: CertificationRecord): CertCriterion[] {
  const t = r.audit ?? { days: 0 };
  const out: CertCriterion[] = [];
  if (r.certId === 'halal') {
    if ((t.porkDays ?? 0) > 0) out.push('pork_menu');
    if (brandReputationOf(state, r.brandKey ?? '') < CERT_RULES.halal.minBrandReputation) out.push('brand_stars');
  } else if (r.certId === 'gmp') {
    const qc = ownQcFromCounts(t.made ?? 0, t.wrong ?? 0);
    if (qc == null || qc < CERT_RULES.gmp.minOwnQc) out.push('own_qc');
    if (deptEffectiveLevel(state, 'operations') < CERT_RULES.gmp.minOperationsLevel) out.push('operations_level');
  } else if (r.certId === 'iso_9001') {
    const rule = CERT_RULES.iso_9001;
    if ((t.hqShortDays ?? 0) > 0) out.push('hq_coverage');
    if ((t.storedQcDays ?? 0) > 0 && (t.storedQcSum ?? 0) / t.storedQcDays! < rule.minStoredQc) out.push('stored_qc');
    if (deptEffectiveLevel(state, 'operations') < rule.minOperationsLevel) out.push('operations_level');
    if (deptEffectiveLevel(state, 'accounting') < rule.minAccountingLevel) out.push('accounting_level');
  } else if (r.certId === 'green_esg') {
    const rule = CERT_RULES.green_esg;
    if ((t.allPieces ?? 0) > 0 && ((t.ecoPieces ?? 0) * 100) / t.allPieces! < rule.minEcoPackagingPct)
      out.push('eco_packaging');
    if ((t.cogsThb ?? 0) > 0 && ((t.wasteThb ?? 0) * 100) / t.cogsThb! > rule.maxWastePctOfCogs) out.push('waste');
  }
  return out;
}

/** Criteria missing today for a certificate already held (warning / suspension count). */
export function dailyMissingCriteria(state: GameState, r: CertificationRecord, m: CertDayMetrics): CertCriterion[] {
  const out: CertCriterion[] = [];
  if (r.certId === 'halal') {
    if (brandPorkBranchCount(state, r.brandKey ?? '') > 0) out.push('pork_menu');
    if (brandReputationOf(state, r.brandKey ?? '') < CERT_RULES.halal.minBrandReputation) out.push('brand_stars');
  } else if (r.certId === 'gmp') {
    const qc = companyOwnQc(state);
    if (qc != null && qc < CERT_RULES.gmp.minOwnQc) out.push('own_qc');
  } else if (r.certId === 'iso_9001') {
    if (!m.hqCovered) out.push('hq_coverage');
    if (m.storedQcAvg != null && m.storedQcAvg < CERT_RULES.iso_9001.minStoredQc) out.push('stored_qc');
  } else if (r.certId === 'green_esg') {
    const rule = CERT_RULES.green_esg;
    if (m.allPieces > 0 && (m.ecoPieces * 100) / m.allPieces < rule.minEcoPackagingPct) out.push('eco_packaging');
    if (m.cogsThb > 0 && (m.wasteThb * 100) / m.cogsThb > rule.maxWastePctOfCogs) out.push('waste');
  }
  return out;
}

/**
 * Daily closing step (mutates the cloned state): audits count down and are judged, held certificates are checked
 * against their criteria and their end date. Returns today's notices for the Daily Summary.
 */
export function stepCertificationsDay(state: GameState, rows: readonly TodayRow[]): CertNotice[] {
  const list = state.company?.certifications;
  if (!list || list.length === 0) return [];
  const m = certDayMetrics(state, rows);
  const notices: CertNotice[] = [];
  const note = (r: CertificationRecord, kind: CertNotice['kind'], criteria?: CertCriterion[]) =>
    notices.push({
      certId: r.certId,
      ...(r.brandKey ? { brandKey: r.brandKey } : {}),
      kind,
      ...(criteria && criteria.length > 0 ? { criteria } : {}),
    });

  list.forEach((r, index) => {
    if (r.status === 'auditing') {
      r.audit ??= { days: 0 };
      addTally(r.audit, r.certId, state, m, r.brandKey);
      r.auditDaysLeft = Math.max(0, (r.auditDaysLeft ?? 0) - 1);
      if (r.auditDaysLeft > 0) return;
      let missing = auditMissingCriteria(state, r);
      if (missing.length === 0) {
        const rng = createRng(mixSeed(state.gameSeed >>> 0, state.day, CERT_SEED, index));
        if (rng.next() * 100 < CERT_DATA.failChancePctWhenCriteriaMet) missing = ['chance'];
      }
      delete r.auditDaysLeft;
      delete r.audit;
      if (missing.length > 0) {
        r.status = 'failed';
        r.failedCriteria = missing;
        note(r, 'failed', missing);
        postLedger(state, { type: 'certification_failed', certId: r.certId, criteria: missing });
      } else {
        r.status = 'active';
        r.expiresDay = state.day + CERT_DATA.validityDays;
        r.offDays = 0;
        delete r.failedCriteria;
        if (r.certId === 'green_esg') addEsgTrust(state);
        note(r, 'passed');
        postLedger(state, { type: 'certification_passed', certId: r.certId });
      }
      return;
    }
    if (r.status !== 'active' && r.status !== 'probation') return;
    if (r.expiresDay != null && state.day > r.expiresDay) {
      r.status = 'suspended';
      r.suspendedReason = 'expired';
      note(r, 'expired');
      return;
    }
    const missing = dailyMissingCriteria(state, r, m);
    if (missing.length === 0) {
      r.offDays = 0;
      if (r.status === 'probation') {
        r.status = 'active';
        note(r, 'restored');
      }
      return;
    }
    r.offDays = (r.offDays ?? 0) + 1;
    if (r.offDays >= CERT_DATA.suspendAfterOffDays) {
      r.status = 'suspended';
      r.suspendedReason = 'criteria';
      note(r, 'suspended', missing);
    } else if (r.offDays >= CERT_DATA.probationAfterOffDays && r.status === 'active') {
      r.status = 'probation';
      note(r, 'probation', missing);
    }
  });
  return notices;
}
