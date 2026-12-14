// Food and business certifications config (AUM2-CHG-216).
import raw from '../../data/certifications.json';
import type { MarketCategoryId } from './market';
import type { InvestorArchetypeId } from './investors';

export const CERT_IDS = ['halal', 'gmp', 'iso_9001', 'green_esg'] as const;
export type CertId = (typeof CERT_IDS)[number];

interface CertBase {
  scope: 'brand' | 'company';
  auditFeeThb: number;
  auditDays: number;
  renewalFeeThb: number;
}

export interface CertificationsConfig {
  schemaVersion: number;
  source: string;
  validityDays: number;
  renewWindowDays: number;
  retryAuditDays: number;
  failChancePctWhenCriteriaMet: number;
  probationAfterOffDays: number;
  suspendAfterOffDays: number;
  certs: {
    halal: CertBase & {
      minBrandReputation: number;
      porkParentIngredientIds: string[];
      customerBonusPct: number;
      bonusRegions: string[];
      bonusMarketCategories: MarketCategoryId[];
    };
    gmp: CertBase & { minOperationsLevel: number; minOwnQc: number; prepWasteReductionPct: number };
    iso_9001: CertBase & {
      minOperationsLevel: number;
      minAccountingLevel: number;
      minStoredQc: number;
      extraQcGainPerDay: number;
      qcLossReductionPct: number;
    };
    green_esg: CertBase & {
      minEcoPackagingPct: number;
      ecoPackagingMinTier: number;
      maxWastePctOfCogs: number;
      investorTrustBonus: number;
      investorArchetypes: InvestorArchetypeId[];
      fairSharePriceBonusPct: number;
      exitQualityScoreBonus: number;
    };
  };
}

export const CERT_DATA: CertificationsConfig = raw as unknown as CertificationsConfig;
export const CERT_RULES = CERT_DATA.certs;
