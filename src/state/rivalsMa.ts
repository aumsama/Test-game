// State types for Sub-Brands, National Rival Chains, M&A & Managed Units (AUM2-CHG-209).
// Kept in a dedicated module per AGENTS.md §5 (AUM2-CHG-202) to keep gameState.ts compact.
import type { RivalHealth, RivalTier } from '../config';

/** One brand held under the company's portfolio (owned or acquired via M&A). */
export interface SubBrand {
  brandKey: string;
  nameTh: string;
  businessTypeId: string;
  origin: 'owned' | 'acquired';
  createdDay: number;
  sourceRivalId?: string;
}

/** Lightweight aggregate of acquired branches per `Sub-Brand × Province` (keeps 7,000-branch saves compact). */
export interface ManagedUnitGroup {
  groupId: string;
  brandKey: string;
  businessTypeId: string;
  provinceId: string;
  region: string;
  branchCount: number;
  baseDailyRevenuePerBranchThb: number;
  netMarginPct: number;
  acquiredDay: number;
  /** Counts down from 30 to 0 daily; while > 0, net profit is scaled to 70%. */
  integrationDaysLeft: number;
  sourceRivalId?: string;
  /** AUM2-CHG-214: store standard score 0..100 (rounded to 0.1); missing means the starting score (data/qc.json). */
  qcScore?: number;
}

/** One national rival restaurant chain distributed across real Thai provinces. */
export interface RivalChain {
  rivalId: string;
  nameTh: string;
  tier: RivalTier;
  businessTypeId: string;
  homeProvinceId: string;
  regions: string[];
  /** Province ID -> branch count (strictly bounded by each province's real Market Area slots). */
  branchCountByProvince: Record<string, number>;
  totalBranches: number;
  /** Organic brand reputation score (100..500; rivals live within 200..480 = 2.0–4.8 ★). */
  reputationScore: number;
  baseDailyRevenuePerBranchThb: number;
  netMarginPct: number;
  valuationThb: number;
  health: RivalHealth;
  status: 'active' | 'acquired' | 'defunct';
  acquiredDay?: number;
}

/** Compact daily summary for Managed Units shown in DayReport. */
export interface ManagedUnitsDaySummary {
  totalBranches: number;
  revenueThb: number;
  profitThb: number;
  hqCoveragePct: number;
  /** AUM2-CHG-214: branch-weighted average store standard score of all Managed Units after today's change. */
  avgQcScore?: number;
  /** AUM2-CHG-219: today's revenue and profit per brand key, [revenueThb, profitThb] (shown for holding subsidiaries). */
  byBrand?: Record<string, [number, number]>;
}
