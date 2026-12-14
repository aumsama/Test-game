// State types for food and business certifications (AUM2-CHG-216).
import type { CertId } from '../config';

/**
 * auditing: fee paid, waiting for the audit day; active: valid; probation: criteria broken 30 days in a row;
 * suspended: criteria broken 60 days (needs a new audit) or expired (needs the renewal fee); failed: the last audit did
 * not pass (a new audit takes 15 days). Only active and probation give the certificate's effect.
 */
export type CertStatus = 'auditing' | 'active' | 'probation' | 'suspended' | 'failed';

/** Why a certificate failed an audit or is off its criteria (shown to the player). */
export type CertCriterion =
  | 'pork_menu'
  | 'brand_stars'
  | 'own_qc'
  | 'hq_coverage'
  | 'stored_qc'
  | 'eco_packaging'
  | 'waste'
  | 'operations_level'
  | 'accounting_level'
  | 'chance';

/** Sums over the audit window; the criteria are judged from these on the audit day. */
export interface CertAuditTally {
  days: number;
  /** Days with a pork menu open (halal) or brand stars below 3 (halal). */
  porkDays?: number;
  lowStarDays?: number;
  /** Own branches' units made and cooked or served wrong (GMP). */
  made?: number;
  wrong?: number;
  /** Days head office did not cover the whole quota, and the sum / count of stored-QC averages (ISO 9001). */
  hqShortDays?: number;
  storedQcSum?: number;
  storedQcDays?: number;
  /** Packaging pieces used: eco (tier 3–4) and all; waste and COGS in THB (Green ESG). */
  ecoPieces?: number;
  allPieces?: number;
  wasteThb?: number;
  cogsThb?: number;
}

export interface CertificationRecord {
  certId: CertId;
  /** Set for brand certificates (halal); missing for company-wide ones. */
  brandKey?: string;
  status: CertStatus;
  appliedDay: number;
  /** Audit days still to wait while auditing. */
  auditDaysLeft?: number;
  audit?: CertAuditTally;
  /** Last day of validity (active, probation, suspended for expiry). */
  expiresDay?: number;
  /** Consecutive closing days the certificate's criteria were not met (active / probation). */
  offDays?: number;
  suspendedReason?: 'expired' | 'criteria';
  /** Criteria that failed the last audit (failed status). */
  failedCriteria?: CertCriterion[];
}

/** One line for the Daily Summary about a certificate that changed today. */
export interface CertNotice {
  certId: CertId;
  brandKey?: string;
  kind: 'passed' | 'failed' | 'probation' | 'suspended' | 'expired' | 'restored';
  criteria?: CertCriterion[];
}
