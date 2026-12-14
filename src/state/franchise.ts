// State types for the Thai franchise system (AUM2-CHG-215).
// Franchise branches are kept as `brand × province` groups like Managed Units, so 7,000-branch saves stay small.

/** One brand opened to franchise buyers. */
export interface FranchiseProgram {
  brandKey: string;
  openedDay: number;
  /** Most new franchise branches the player accepts per month (0 = stop taking new ones). */
  monthlyCap: number;
}

/** Franchise branches of one brand in one province. */
export interface FranchiseGroup {
  groupId: string;
  brandKey: string;
  businessTypeId: string;
  provinceId: string;
  branchCount: number;
  firstOpenedDay: number;
  /** Store standard score 0..100 (rounded to 0.1); missing means the franchise starting score (data/qc.json). */
  qcScore?: number;
}

export interface FranchiseState {
  programs: FranchiseProgram[];
  groups: FranchiseGroup[];
}

/** Compact daily summary of franchise income shown in the Daily Summary. */
export interface FranchiseDaySummary {
  totalBranches: number;
  /** Franchise branches' own sales today (not the company's money). */
  salesThb: number;
  /** Royalty the company earned today (5% of sales). */
  royaltyThb: number;
  /** Entry fees from branches opened today (month end only). */
  entryFeesThb: number;
  newBranches: number;
  avgQcScore?: number;
}
