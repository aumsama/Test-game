// State types for the holding company (AUM2-CHG-219).

/**
 * restructuring: fee paid, 30-day restructure running; awaiting_vote: restructure done, waiting for the next quarterly
 * board meeting; active: the company is a holding company; rejected: the board voted no or a condition was lost (fee refunded).
 */
export type HoldingStatus = 'restructuring' | 'awaiting_vote' | 'active' | 'rejected';

export interface HoldingState {
  status: HoldingStatus;
  appliedDay: number;
  feeThb: number;
  /** First day the restructure can be put to the board. */
  readyDay: number;
  establishedDay?: number;
  rejectedDay?: number;
  /** Why it was rejected: the board voted no, or a condition (SET listing, two brands) was lost before the vote. */
  rejectedReason?: 'board' | 'conditions';
  /** Board members who voted yes, and how many members voted, at the last vote (AUM2-CHG-226). */
  yesCount?: number;
  memberCount?: number;
}

/** What happened to the holding company today, for the Daily Summary. */
export interface HoldingDaySummary {
  /** Monthly holding management fee charged today (month end only). */
  feeThb: number;
  event?: 'ready' | 'established' | 'rejected';
  rejectedReason?: 'board' | 'conditions';
  refundThb?: number;
  yesCount?: number;
  memberCount?: number;
}
