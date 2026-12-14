import {
  BUSINESS_TYPE_PORK_SKEWER,
  DAY_START_HOUR,
  CREDIT_SCORE_START,
  DEFAULT_LOAN_TERM_YEARS,
  MAX_OPEN_HOURS,
  CENTRAL_BAG_START_SLOTS,
  DEFAULT_SHOP_THEME_ID,
  LOAN_PRINCIPAL_THB,
  PROVINCE_ID_BANGKOK,
  STARTING_CASH_THB,
} from '../config';
import type { GenderId, HqDepartmentId, InvestorArchetypeId, MarketingFeeId, SegmentId, ShopThemeId, SkillId, StoreDiscountPct } from '../config';
import type { FranchiseDaySummary, FranchiseGroup, FranchiseProgram, FranchiseState } from './franchise';
import type { HoldingDaySummary, HoldingState, HoldingStatus } from './holding';
import type {
  ActiveIncidentEffect,
  FxHedge,
  IncidentDaySummary,
  IncidentScope,
  IncidentsState,
  PendingIncident,
  ResolvedIncident,
  ScheduledChain,
} from './incidents';
import type { IntlCountryOp, IntlDaySummary, InternationalState } from './international';
import type { CertAuditTally, CertCriterion, CertificationRecord, CertNotice, CertStatus } from './certifications';
import type { ManagedUnitGroup, ManagedUnitsDaySummary, RivalChain, SubBrand } from './rivalsMa';
import type { ExitListingTier, ExitRankId, ExitVictoryRecord, ListingBoard } from './exitVictory';
import type { PeriodKind, PeriodReportsState, PeriodSummaryRecord } from './periodReports';
export type {
  CertAuditTally,
  CertCriterion,
  CertificationRecord,
  CertNotice,
  CertStatus,
  FranchiseDaySummary,
  FranchiseGroup,
  FranchiseProgram,
  FranchiseState,
  HoldingDaySummary,
  HoldingState,
  HoldingStatus,
  IncidentDaySummary,
  IncidentsState,
  ActiveIncidentEffect,
  FxHedge,
  PendingIncident,
  ResolvedIncident,
  ScheduledChain,
  IncidentScope,
  IntlCountryOp,
  IntlDaySummary,
  InternationalState,
  ExitListingTier,
  ExitRankId,
  ExitVictoryRecord,
  ListingBoard,
  ManagedUnitGroup,
  ManagedUnitsDaySummary,
  PeriodKind,
  PeriodReportsState,
  PeriodSummaryRecord,
  RivalChain,
  SubBrand,
};


// Save-format version (file 04 Save System: schemaVersion=1).
export const SCHEMA_VERSION = 1 as const;

export interface PlayerProfile {
  /** First name, used when people in the game speak to the player. */
  name: string;
  /** Last name (AUM2-CHG-244); older saves have none. */
  lastName?: string;
  gender: string;
  portraitId: string;
}

/** Starting Traits points (file 01). */
export interface Traits {
  FOOD: number;
  OPS: number;
  PROC: number;
  SER: number;
  /** การต่อรอง, used by debt restructuring (AUM2-CHG-098); saves made before it have none (0). */
  NEG?: number;
  /** The other four starting traits (file 01). Saves made before AUM2-CHG-128 have none (0). */
  END?: number;
  MKT?: number;
  ADM?: number;
  LEAD?: number;
}

export type LotLocation = 'fridge' | 'dry' | 'central_bag' | 'unrefrigerated';

export interface IngredientLot {
  lotId: string;
  optionId: string;
  /** Stock in recipe units (g or ml). */
  quantity: number;
  unit: 'g' | 'ml';
  unitCostThb: number;
  storageClass: 'fresh' | 'dry';
  location: LotLocation;
  /** Fresh only: days left in storage; null when not refrigerated. */
  daysLeft: number | null;
}

export interface PackagingLot {
  lotId: string;
  resourceId: string;
  pieces: number;
  unitCostThb: number;
  /** Where the lot is held; missing means the branch warehouse (older saves). */
  location?: 'branch' | 'central_bag';
}

export interface TablePlacement {
  x: number;
  y: number;
  quarterTurn?: boolean;
}

export type Shop40EquipmentPlacement =
  | ({ surface: 'floor' } & TablePlacement)
  | ({ surface: 'counter'; counterId: string; quarterTurn?: boolean } &
    ({ slot: number; x?: never; y?: never } | { slot?: never; x: number; y: number }))
  | { surface: 'wall'; slot: number; quarterTurn?: boolean };

export interface Shop40Counter extends TablePlacement {
  id: string;
  compact?: boolean;
  /** Accounting values for purchased counters (AUM2-CHG-176); missing on legacy/virtual counters. */
  originalPurchasePriceThb?: number;
  bookValueThb?: number;
  accumulatedDepreciationThb?: number;
}

export interface StoredShopCounter {
  id: string;
  compact?: boolean;
  originalPurchasePriceThb: number;
  bookValueThb: number;
  accumulatedDepreciationThb: number;
}

export interface EquipmentInstance {
  instanceId: string;
  equipmentId: string;
  originalPurchasePriceThb: number;
  bookValueThb: number;
  accumulatedDepreciationThb: number;
  installed: boolean;
  /** Installation point while installed; null while stored in the Central Inventory Bag. */
  pointId?: string | null;
  /** Floor position in metres on the shop grid. The point still identifies the table slot. */
  tablePlacement?: TablePlacement;
  shop40Placement?: Shop40EquipmentPlacement;
}

/** Central Inventory Bag (file 02): slot-based; each equipment item or stored counter uses one slot. */
export interface CentralBag {
  slotCapacity: number;
  equipment: EquipmentInstance[];
  counters?: StoredShopCounter[];
}

export interface FinishedGoods {
  productId: string;
  units: number;
  unitCogsThb: number;
  /** Unit cost per ingredient option / packaging resource (AUM2-CHG-097); older saves have none. */
  unitCogsByItem?: Record<string, number>;
  finalFoodQualityScore: number;
}

/** An employee of the branch (AUM2-CHG-125). Skills are 1–3 in one to three of cook / service / manage. */
export interface Employee {
  employeeId: string;
  name: string;
  gender: GenderId;
  /** Face id from the shop-staff pictures, e.g. "Store-F-S01-06" (assets/staff/store/, Aum 2026-12-06). */
  portraitId: string;
  skills: Partial<Record<SkillId, number>>;
  /** 0–100; starts at 50; below 50 the skills count for less; 0 quits. */
  morale: number;
  hiredDay: number;
  /** Training in progress: days still to go and the skill that rises by 1 when they end (Aum, 2026-12-02). */
  trainingDaysLeft?: number;
  trainingSkill?: SkillId;
  /** Day the bonus was last given to this employee, so it can be given once a day. */
  bonusDay?: number;
  /** Permanent wage raise agreed through wage requests (AUM2-CHG-131); missing means none. */
  wageRaiseThb?: number;
  /** Day of this employee's last wage request; the next one waits 15 days (AUM2-CHG-131). */
  lastWageRequestDay?: number;
}

/**
 * An employee waiting for a branch (AUM2-CHG-136, design §6): no wage, morale falls 2 a day and they quit at 0;
 * training already paid for goes on. `waitingSince` is the career day they started waiting.
 */
export interface WaitingEmployee extends Employee {
  waitingSince: number;
}

/** What employee managers do with wage requests at the branches they run for the player (AUM2-CHG-136). */
export type ManagerWageRule = 'accept' | 'refuse';

/** One employee's day in the Daily Summary data (AUM2-CHG-125). */
export interface StaffDayLine {
  employeeId: string;
  name: string;
  wageThb: number;
  wagePaidThb: number;
  moraleChange: number;
  moraleNow: number;
  /** The shop made a profit that day (one of the reasons morale rose). */
  profit: boolean;
  noShow: boolean;
  rested: boolean;
  quit: boolean;
  /** Skill that finished training at the end of the day. */
  trained?: SkillId;
  inTraining: boolean;
  /** Off sick today (AUM2-CHG-131): no wage and no morale loss. */
  sick?: boolean;
}

export interface BranchRecipe {
  /** parentIngredientId -> optionId */
  selectedOptions: Record<string, string>;
  boxResourceId: string | null;
  /** Cup for drink menus (smoothie); older saves and food menus have none. */
  cupResourceId?: string | null;
  bagResourceId: string | null;
}

export type PhonePlan = Record<string, { sets: number; takeaway: number }>;
/** Planned portions for optional add-ons / toppings in a phone order (addOnId or toppingId -> portions; AUM2-CHG-213). */
export type PhoneAddOnPlan = Record<string, number>;

export interface ScheduledPhoneOrder {
  plan: PhonePlan;
  /** Optional add-on / topping planned portions (omitted when empty for save-size hygiene). */
  addOns?: PhoneAddOnPlan;
  excluded: string[];
  startsOnDay: number;
}

export interface PhoneOrderMorning {
  day: number;
  status: 'sent' | 'partial' | 'enough' | 'unavailable' | 'cash';
  totalThb: number;
}

export interface Branch {
  branchId: string;
  /** Province and business of this branch (moved here from GameState by AUM2-CHG-134). */
  provinceId: string;
  businessTypeId: string;
  /** Shop name entered at Branch Setup (file 04 "Shop naming"). */
  shopName: string | null;
  /** Shop theme shown in the scene (file 04 "Shop themes"); saves made before themes have none and use the default. */
  shopThemeId?: ShopThemeId;
  /** Market Area facts of this branch's location; null before the location is confirmed. */
  marketArea?: BranchMarketArea | null;
  installedEquipment: EquipmentInstance[];
  shop40Counters?: Shop40Counter[];
  ingredientLots: IngredientLot[];
  packagingLots: PackagingLot[];
  finishedGoods: FinishedGoods[];
  recipes: Record<string, BranchRecipe>;
  scheduledPhoneOrder?: ScheduledPhoneOrder;
  phoneOrderMorning?: PhoneOrderMorning;
  /**
   * Option the branch serves its order add-on with (Isan / Northern sticky rice, AUM2-CHG-156); missing means the
   * cheapest allowed option.
   */
  orderAddOnOptionId?: string;
  setPrices: Record<string, number>;
  /** AUM2-CHG-229: markup on the delivery menu price in % (0–35, steps of 5); missing means 0. */
  deliveryMarkupPct?: number;
  /** AUM2-CHG-145: units sold per menu on each of the last 30 closings (newest last), for the company recipe set. */
  recentUnits?: { day: number; units: Record<string, number> }[];
  /**
   * Who manages the shop (AUM2-CHG-125): 'player', the id of an employee appointed manager, or null while the slot
   * is empty (a shop with no manager cannot open). Saves made before the manager slot have none and count as
   * managed by the player.
   */
  manager?: string | null;
  /** Everyone hired, the manager (when an employee) included; older saves have none. */
  employees?: Employee[];
  /**
   * Who runs which machine: equipment instance id → people ('player' or an employee id). Missing means the crew is
   * placed automatically; once the player assigns duties every machine needs its own people.
   */
  stations?: Record<string, string[]>;
  /**
   * Machines whose people left the duty list without the player choosing it (quit, moved, sent to wait), so HR can
   * fill them (bugfix D1, Aum 2026-12-09). Cleared when filled or when the player sets duties; older saves have none.
   */
  vacatedStations?: string[];
  /** Topping kinds switched on for this branch (AUM2-CHG-124); older saves and other businesses have none. */
  activeToppings?: string[];
  /** Advertising / Marketing settings; older saves have none (all off). */
  marketing?: MarketingState;
  /** AUM2-CHG-147: the branch policy, set from registration on. */
  policy?: BranchPolicy;
  /** Menus unlocked at this branch alone (AUM2-CHG-149, design v4 5.5). */
  unlockedMenus?: string[];
  daySalesUnits: number;
  daySalesRevenueThb: number;
  dayCogsThb: number;
  dayWasteExpenseThb: number;
  dayFuelExpenseThb: number;
  dayUtilityExpenseThb: number;
  dayDepreciationExpenseThb: number;
  operatingHoursToday: number;
  /** Hours the confirmed Market Area allows, whole hours on the Global Clock (file 04 Branch Hours). */
  allowedHours?: HourRange | null;
  /** Player-saved opening schedule; used every day until edited. */
  schedule?: HourRange | null;
  /**
   * Spending of this branch today, cleared at Daily Closing (moved here from GameState by AUM2-CHG-135 so each
   * branch's day result shows its own): theme-change fees (ค่าตกแต่งร้าน, AUM2-CHG-092), employee bonuses
   * and training fees (AUM2-CHG-125). The Shop Upgrade fee went with the upgrade (AUM2-CHG-155).
   */
  decorationSpentTodayThb?: number;
  staffBonusTodayThb?: number;
  staffTrainingTodayThb?: number;
  /**
   * Today's selling progress of a branch that is not the one being looked at (AUM2-CHG-135). The branch being looked
   * at keeps its progress in GameState.today; switching branches swaps the two.
   */
  heldToday?: DayProgress | null;
  /** Career day this branch was opened (AUM2-CHG-135); branch 1 has none (day 1). */
  openedDay?: number;
  /**
   * Days in a row, up to yesterday, this branch made an operating profit (AUM2-CHG-138); kept only while the career
   * has more than one branch (high morale reads it). With one branch the career's daily closings are read instead.
   */
  profitStreakDays?: number;
  /**
   * Area deposit this branch paid (AUM2-CHG-137), refunded in full when it moves or closes. Missing on branch 1 and on
   * branches opened before this field: the last `area_deposit` ledger entry of the branch is used.
   */
  depositThb?: number;
  /** Career day the branch moved to another Market Area (AUM2-CHG-137); it cannot sell on that day. */
  relocatedDay?: number;
  /** AUM2-CHG-182: daily candidate reroll count for this branch (max 3/day, 500 THB each). */
  staffReroll?: { day: number; count: number };
  /** AUM2-CHG-186: launch reputation bonus inherited when opening this branch under an existing brand. */
  brandLaunch?: BranchBrandLaunch;
  /** AUM2-CHG-203: branch organic reputation score in [100, 500] (100 = 1.0★, 250 = 2.5★ default, 500 = 5.0★). */
  reputationScore?: number;
  /** AUM2-CHG-203: canonical brand identifier linking branches under the same brand (prepares for Sub-Brand). */
  brandKey?: string;
}

/** AUM2-CHG-186: launch reputation bonus inherited from an existing brand when opening a new branch. */
export interface BranchBrandLaunch {
  brandName: string;
  sourceBranchId: string;
  signatureProductId: string | null;
  /** Bonus reputation points (0–10; +1 per 20 units sold in last 7 days, capped at 10). */
  reputationBonus: number;
  /** Remaining launch bonus days (starts at 14; begins counting down on the branch's first open selling day). */
  daysLeft: number;
  /** Career day the branch first opened for sale (null until first opening). */
  startedDay: number | null;
}

/** Whole hours, 0–24; close is after open within one day. */
export interface HourRange {
  open: number;
  close: number;
}

/** Market Area facts the selling day needs (file 02 Market Area; stored at Branch Setup, AUM2-CHG-087). */
export interface BranchMarketArea {
  marketAreaId: string;
  marketCategoryId: 'education' | 'commercial' | 'community' | 'industrial' | 'tourism';
  dailyTraffic: number;
  rentPerDay: number;
  competitorCount: number;
  /** Floor area of the rented shop (AUM2-CHG-152); branches set up before it are 10 m² takeaway shops. */
  shopSizeSqm?: number;
  /** Traffic Tier of the Area (AUM2-CHG-162: picks the shop logo); branches set up before it show the low-tier logo. */
  trafficTier?: 'low' | 'medium' | 'high';
}

/** Loan repayment state (file 03 "Loan"). Outstanding principal stays in GameState.loanPrincipalThb. */
export interface LoanState {
  termYears: number;
  originalPrincipalThb: number;
  pastDueInterestThb: number;
  pastDuePrincipalThb: number;
  lateFeeDueThb: number;
  /** Consecutive Daily Closings that ended with a loan obligation unpaid (AUM2-CHG-093); older saves have none (0). */
  overdueDays?: number;
  /** AUM2-CHG-098: scheduled principal per day after a restructuring (none = original ÷ term days). */
  dailyPrincipalThb?: number;
  /** AUM2-CHG-098: career day of the last restructuring (none = never). */
  lastRestructureDay?: number;
}

/**
 * Bank credit (สินเชื่อ) or emergency money (เงินฉุกเฉิน) taken from the Finance screen (AUM2-CHG-095).
 * balanceThb is what is still owed, interest included; each Daily Closing adds the day's interest and collects the
 * fixed daily payment plus anything missed before. The last day of the term collects the whole balance.
 */
export interface BankCredit {
  id: string;
  /** AUM2-CHG-144: 'restructure' is the company's restructured debt (missed bank payments moved into a new loan). */
  kind: 'credit' | 'emergency' | 'restructure';
  amountThb: number;
  balanceThb: number;
  annualRatePct: number;
  dailyPaymentThb: number;
  /** Career day it was taken; the term ends on startDay + termDays − 1. */
  startDay: number;
  termDays: number;
  /** Scheduled payments missed and not yet paid. */
  pastDueThb: number;
  /**
   * AUM2-CHG-118: bank credit only. Principal not yet repaid (payments cover the day's interest first) and the credit
   * points this loan still holds (1 per 10,000 of that principal, rounded up). Saves from before have neither and
   * return no points.
   */
  principalLeftThb?: number;
  creditPointsHeld?: number;
}

/** One unpaid Subscription due (file 03 "Subscription settlement"). */
export interface MarketingDue {
  id: MarketingFeeId;
  /** Career day the fee was accrued. */
  day: number;
  amountThb: number;
}

/** Advertising / Marketing settings of the branch (AUM2-CHG-091, file 02 §D, file 06 §11). */
export interface MarketingState {
  flyer: boolean;
  socialAds: boolean;
  /** Product ID while Menu Promotion is on; null when off. */
  menuPromotion: string | null;
  /** Store-wide Discount rate while on; null when off. */
  storeDiscountPct: StoreDiscountPct | null;
  membership: boolean;
  delivery: boolean;
  /** Days of the Influencer campaign left, counting today; 0 when none is running. */
  influencerDaysLeft: number;
  /** Order each fee item was last turned on, for the payment order (file 03). */
  activation: Partial<Record<MarketingFeeId, number>>;
  nextActivation: number;
  /** Unpaid fees, carried as a liability; an item with dues is suspended (no effect, no new fee). */
  dues: MarketingDue[];
  /** Influencer payments made today, for today's marketing expense. */
  spentTodayThb: number;
}

/** One sold-hour line of the selling day. */
export interface HourLog {
  hour: number;
  customers: number;
  unitsSold: number;
  /** Units not sold today for any reason (service full, grills full or out of stock). */
  unfulfilledUnits: number;
  /** Part of unfulfilledUnits that failed because stock ran out. */
  stockOutUnits: number;
  /** Part of unfulfilledUnits made but cooked or served wrong (bugfix A4); older saves have none. */
  failedUnits?: number;
  revenueThb: number;
  /** People in the area who wanted to buy this hour, and of them who chose the shop (AUM2-CHG-111); older saves have none. */
  wantedCustomers?: number;
  choseCustomers?: number;
  /** The shop could not sell this hour because of an event (power or water cut, AUM2-CHG-131). */
  blockedBy?: string;
  /** Dine-in customers who left because every seat was taken this hour (AUM2-CHG-156). */
  noSeatCustomers?: number;
  /** Units of dine-in orders lost because every seat was taken this hour (AUM2-CHG-188). */
  noSeatUnits?: number;
}

export interface ProductDayTotals {
  units: number;
  revenueThb: number;
  /** Exact recipe + packaging cost of the units sold; rounded once at Daily Closing. */
  cogsExactThb: number;
  /** Exact cost of the units sold per ingredient option / packaging resource (AUM2-CHG-097). */
  cogsByItemExact?: Record<string, number>;
  unfulfilledUnits: number;
}

/** Extra facts of one event occurrence (AUM2-CHG-131). */
export interface EventParams {
  /** Supply category that cannot be bought (late delivery). */
  category?: string;
  /** First and end hour the shop cannot sell (power / water cut), end exclusive. */
  fromHour?: number;
  toHour?: number;
  /** Menu that went viral. */
  productId?: string;
  /** Employee concerned (sick, morale story). */
  employeeId?: string;
  employeeName?: string;
  /** Money or stock value lost (theft, damaged goods). */
  amountThb?: number;
  /** Interest change direction: +1 up, -1 down. */
  direction?: 1 | -1;
  /** Labor claim event fields (AUM2-CHG-183). */
  department?: HqDepartmentId;
  severanceThb?: number;
  fineThb?: number;
  totalThb?: number;
}

/** One random or permanent event: announced, in effect or just ended (AUM2-CHG-131). */
export interface ScheduledEvent {
  id: string;
  announcedDay: number;
  startDay: number;
  /** Last day of effect, inclusive. */
  endDay: number;
  storyIndex: number;
  params?: EventParams;
  /**
   * AUM2-CHG-138: where it happens. A province event has the province, a branch event the branch; an event with
   * neither happens to the whole country.
   */
  provinceId?: string;
  branchId?: string;
}

/** One line of the morning news card. */
export interface NewsItem {
  id: string;
  status: 'upcoming' | 'start' | 'instant' | 'choice';
  startDay: number;
  endDay: number;
  storyIndex: number;
  params?: EventParams;
  /** AUM2-CHG-138: province or branch the news is about; neither for news of the whole country. */
  provinceId?: string;
  branchId?: string;
}

/** Event state of a career (AUM2-CHG-131); older saves have none and start with no events. */
export interface EventsState {
  list: ScheduledEvent[];
  /** Random events that have ended, for the calendar. */
  history?: ScheduledEvent[];
  /**
   * Day each event last ended, for the 14-day repeat wait: by event id for country events, `id@province` and
   * `id@branch` for province and branch events (AUM2-CHG-138).
   */
  lastEnded: Record<string, number>;
  /** News of a morning; the card shows until newsSeenDay reaches that day. */
  news?: { day: number; items: NewsItem[] } | null;
  newsSeenDay?: number;
  /** Wage request waiting for the player's answer today. */
  wageRequest?: { day: number; employeeId: string; storyIndex: number } | null;
  /**
   * AUM2-CHG-136: this morning's wage requests at branches an employee manages, answered by the manager under the
   * career's wage rule (names of the employees who asked).
   */
  managedWage?: { day: number; raised: string[]; refused: string[] } | null;
  /** Employees off sick today. */
  sickToday?: { day: number; employeeIds: string[] } | null;
  /**
   * Stock spoiled by an event this morning, added to the day's waste at closing; `byBranch` holds each branch's part
   * (AUM2-CHG-138), `thb` the total.
   */
  wasteToday?: { day: number; thb: number; byBranch?: Record<string, number> } | null;
  /** Change of the bank's interest rate on new credit, in percentage points a year. */
  interestAdjustPct?: number;
  /** Rent raises applied so far (5% each, compounding). */
  rentRaises?: number;
}

/** Today's selling progress (AUM2-CHG-087); null before the shop opens. */
export interface DayProgress {
  day: number;
  openHour: number;
  closeHour: number;
  /** True once the shop has stopped selling today (closing time). */
  shopClosed: boolean;
  hours: HourLog[];
  products: Record<string, ProductDayTotals>;
  /** Exact preparation-waste cost from today's production; rounded once at Daily Closing. */
  prepWasteExactThb: number;
  /** Whether each employee came to work today, decided when the shop opened (AUM2-CHG-125). */
  employeesCame?: Record<string, boolean>;
  /** Names of employees who quit when the morning no-show took their morale to 0. */
  employeesLeft?: string[];
  /** Delivery channel today (AUM2-CHG-091); older saves have none. */
  delivery?: {
    orders: number;
    units: number;
    revenueExactThb: number;
    /** Delivery sales per menu (AUM2-CHG-104); older saves have none. */
    byProduct?: Record<string, { units: number; revenueExactThb: number }>;
  };
  /**
   * Dine-in today (AUM2-CHG-156): customers who sat and ate, their food sales (the 10% service charge kept apart),
   * those who left because no seat was free, and those who waited an extra hour for their food.
   */
  dineIn?: {
    customers: number;
    units: number;
    revenueExactThb: number;
    serviceChargeExactThb: number;
    noSeatCustomers: number;
    noSeatUnits?: number;
    waitedCustomers: number;
  };
  /** Seated dine-in customers the shop could not serve in time last hour: they wait one more hour (AUM2-CHG-156). */
  dineInWaiting?: WaitingDineIn[];
  /** Add-on portions (sticky rice) customers wanted but the shop had run out of; they still bought their food (Aum 2026-12-07). */
  addOnShortUnits?: number;
  /** Transient per-segment sales accumulator for today's selling hours (AUM2-CHG-198); cleared at Daily Closing. */
  segmentSales?: Partial<Record<SegmentId, { customers: number; units: number; revenueExactThb: number }>>;
}

/** One Customer Segment's sales in the latest Daily Summary (AUM2-CHG-198); kept on lastReport only, never in ledger. */
export interface SegmentSalesRow {
  segmentId: SegmentId;
  customers: number;
  units: number;
  revenueThb: number;
}

/** A seated dine-in customer whose order the shop could not start this hour; they wait one more hour (AUM2-CHG-156). */
export interface WaitingDineIn {
  segment: string;
  units: string[];
  pricePct?: number;
}

/** AUM2-CHG-144: the owner's own money at a Daily Closing after registration. */
export interface OwnerDayReport {
  /** The owner's cash after the closing. */
  cashEndThb: number;
  /** Paid on the guarantee debt from the owner's cash today (principal + interest + late fees). */
  debtPaidThb: number;
  principalPaidThb: number;
  interestPaidThb: number;
  lateFeePaidThb: number;
  /** Taken by the bank from the CEO salary and dividend while the guarantee debt is bad debt. */
  takenByBankThb: number;
  pastDueThb: number;
  overdueDays: number;
  principalLeftThb: number;
  /** AUM2-CHG-183: month-end interest (6%/yr) paid from ownerCashThb and any shortfall capitalized into ownerLoanThb. */
  ownerLoanInterestPaidThb?: number;
  ownerLoanInterestCapitalizedThb?: number;
}

export interface DayReport {
  day: number;
  weather: string;
  opened: boolean;
  openHour: number | null;
  lastSellHour: number | null;
  customers: number;
  unitsSold: number;
  unfulfilledUnits: number;
  stockOutUnits: number;
  /** Part of unfulfilledUnits made but cooked or served wrong (bugfix A4); older reports have none. */
  failedUnits?: number;
  /** People in the area who wanted to buy while the shop was open, and who chose the shop (AUM2-CHG-111).
   *  Reports from older saves have none, so the Market overview waits for the next closing. */
  wantedCustomers?: number;
  choseCustomers?: number;
  products: { productId: string; units: number; revenueThb: number; cogsThb: number }[];
  /** AUM2-CHG-198: yesterday's sales grouped by Customer Segment (sorted by revenue desc); omitted when empty and stripped from ledger. */
  segmentSales?: SegmentSalesRow[];
  revenueThb: number;
  cogsThb: number;
  /** ต้นทุนขาย by item (AUM2-CHG-097), rounded so the rows add up to cogsThb; itemId 'other' is cost with no
   *  item record (finished goods made before the update). Older reports have none. */
  cogsItems?: { itemId: string; thb: number }[];
  wasteThb: number;
  rentThb: number;
  /** AUM2-CHG-143: head office rent, charged at the closing of the last day of each month (part of operatingCostThb). */
  officeRentThb?: number;
  /** AUM2-CHG-144: CEO salary paid at month end (part of operatingCostThb) and the dividend paid from the company's
   *  cash. With a company the debt lines of the report are the company's; the owner's own are in `owner`. */
  ceoSalaryThb?: number;
  dividendThb?: number;
  /** AUM2-CHG-183: month-end interest income (6%/yr) charged on ownerLoanThb and cash received from ownerCashThb. */
  ownerLoanInterestThb?: number;
  ownerLoanInterestPaidThb?: number;
  owner?: OwnerDayReport;
  /** AUM2-CHG-146: head office salaries (month end), the accounting fine (month end), bonuses and training fees, all
   *  part of operatingCostThb; and the head office staff who quit at this closing. */
  hqSalaryThb?: number;
  accountingFineThb?: number;
  hqBonusThb?: number;
  hqTrainingThb?: number;
  hqQuit?: string[];
  /** AUM2-CHG-227: co-founders who left their post today because their trust reached 0. */
  cofounderLeft?: string[];
  /** The CEO salary was lowered because the cap fell below it (fewer branches). */
  ceoSalaryLowered?: { fromThb: number; toThb: number };
  /** AUM2-CHG-149: menu unlocks paid during the day. */
  menuUnlockThb?: number;
  /** AUM2-CHG-150: the company's net profit of the closing (the company report's latest day). */
  companyNetProfitThb?: number;
  /** AUM2-CHG-148: logistics costs of this closing (warehouse rent and drivers' pay only on the month's last day). */
  truckRentThb?: number;
  truckFuelThb?: number;
  truckDepreciationThb?: number;
  warehouseRentThb?: number;
  driverSalaryThb?: number;
  electricityThb: number;
  waterThb: number;
  fuelThb: number;
  depreciationThb: number;
  operatingCostThb: number;
  operatingProfitThb: number;
  startCashThb: number;
  cashInThb: number;
  cashOutThb: number;
  cashBeforeDebtThb: number;
  debtPaidThb: number;
  cashEndThb: number;
  principalPaidThb: number;
  interestPaidThb: number;
  lateFeePaidThb: number;
  interestChargedThb: number;
  lateFeeChargedThb: number;
  pastDueThb: number;
  /** AUM2-CHG-093: consecutive overdue days after this closing; reports from older saves have none (0). */
  overdueDays?: number;
  unpaidExpensesThb: number;
  netProfitThb: number;
  loanPrincipalThb: number;
  inventoryThb: number;
  equipmentThb: number;
  /** AUM2-CHG-091; reports from older saves have none (read as 0). */
  deliveryOrders?: number;
  deliveryRevenueThb?: number;
  deliveryPlatformFeeThb?: number;
  /** Delivery units and sales per menu (AUM2-CHG-104); reports from older saves have none, so no breakdown is shown. */
  deliveryProducts?: { productId: string; units: number; revenueThb: number }[];
  /**
   * Dine-in (AUM2-CHG-156): seated customers, their food sales, the 10% service charge on that food, and customers
   * who left because no seat was free. Shops that sell take-away only have none.
   */
  dineInCustomers?: number;
  dineInRevenueThb?: number;
  serviceChargeThb?: number;
  noSeatCustomers?: number;
  /** Units lost because every seat was taken in a 24–80 m² dine-in shop (AUM2-CHG-188). */
  noSeatUnits?: number;
  /** Add-on portions (sticky rice) not sold because it ran out; the food was still sold (Aum 2026-12-07). */
  addOnShortUnits?: number;
  /** Marketing expense of the day: daily fees accrued + Influencer paid today. */
  marketingThb?: number;
  /** Subscription fees paid at closing (today's and older dues). */
  marketingPaidThb?: number;
  /** Subscription fees still unpaid after closing. */
  marketingDueThb?: number;
  /** Theme-change fees paid today (AUM2-CHG-092). */
  decorationThb?: number;
  /** AUM2-CHG-125: the employee's wage due and paid at closing, the bonus given today, and what happened to morale. */
  /** Wages and bonuses of the day, all employees together (they are inside the operating cost). */
  staffWageThb?: number;
  /** AUM2-CHG-224: employees' 70% share of the dine-in service charge. */
  serviceChargeStaffThb?: number;
  /** AUM2-CHG-225 tax: net VAT of the day (a cost; negative = credit), VAT paid at month end, income tax charged
   * (company, or the sole shop's personal tax; negative = refund), 1.5% surcharge on unpaid tax, the owner's personal
   * tax with a company and its surcharge, earlier unpaid tax paid today, and 10% withheld from the owner's dividend. */
  vatThb?: number;
  vatPaidThb?: number;
  incomeTaxThb?: number;
  taxSurchargeThb?: number;
  ownerIncomeTaxThb?: number;
  ownerTaxSurchargeThb?: number;
  taxBackPaidThb?: number;
  dividendWhtThb?: number;
  /** AUM2-CHG-225: tax money paid today from the shop's / company's cash, and from the owner's personal cash. */
  taxPaidThb?: number;
  ownerTaxPaidThb?: number;
  /** AUM2-CHG-224 month-end overhead: employer's social security, equipment maintenance, POS system; audit fee on the year's last day. */
  socialSecurityThb?: number;
  maintenanceThb?: number;
  posSystemThb?: number;
  auditFeeThb?: number;
  staffBonusThb?: number;
  staffTrainingThb?: number;
  /** What happened to each employee yesterday, for the employee page. */
  staff?: StaffDayLine[];
  /** AUM2-CHG-095: bank credit and emergency money received today, equipment sold today, and their daily payments. */
  borrowedThb?: number;
  equipmentSoldThb?: number;
  creditPaidThb?: number;
  emergencyPaidThb?: number;
  /** What is still owed on bank credit / emergency money after closing. */
  creditBalanceThb?: number;
  emergencyBalanceThb?: number;
  /** AUM2-CHG-144: what is still owed on the company's restructured debt. */
  restructureBalanceThb?: number;
  creditScore?: number;
  /** AUM2-CHG-098: equipment the bank seized today, the money it raised (70% of Book Value) and days to the next. */
  seizedEquipmentId?: string;
  seizedThb?: number;
  nextSeizureInDays?: number;
  /** AUM2-CHG-098: the bank offers debt restructuring after this closing. */
  restructureOffered?: boolean;
  /** AUM2-CHG-131: events in effect on this day and the customers they added (+) or took away (−). */
  eventIds?: string[];
  eventCustomerDelta?: number;
  /** AUM2-CHG-131: the shop was closed all day by a flood. */
  closedByEvent?: string;
  /**
   * AUM2-CHG-135: each branch's own day when the career has more than one branch, in the branches' stored order. The
   * fields above are then all branches together (cash, debt and credit belong to the whole career).
   */
  branches?: BranchDayResult[];
  /** AUM2-CHG-137: Area deposits paid and refunded today; missing when none. */
  depositPaidThb?: number;
  depositRefundThb?: number;
  /**
   * Bugfix A5 (2026-12-08): money into the company today that is not sales, each shown on its own row; missing when
   * none. Capital the owner added, owner loan paid back, a warehouse deposit returned, a bought truck sold.
   */
  capitalInThb?: number;
  ownerLoanRepaidThb?: number;
  warehouseDepositBackThb?: number;
  truckSoldThb?: number;
  /** AUM2-CHG-136: employees who quit while waiting for a branch at this closing. */
  waitingQuit?: string[];
  /** AUM2-CHG-142: EXP earned at this closing; reports from older saves have none. */
  exp?: DayExp;
  /** AUM2-CHG-203: two-tier organic reputation change at this closing (stripped before ledger). */
  reputation?: BranchReputationDaySummary;
  /** AUM2-CHG-209: compact daily summary of M&A Managed Units (omitted when none). */
  managedUnits?: ManagedUnitsDaySummary;
  /** AUM2-CHG-215: compact daily summary of Thai franchise income (omitted when none). */
  franchise?: FranchiseDaySummary;
  /** AUM2-CHG-216: certificates that passed, failed, got a warning or were suspended today (omitted when none). */
  certNotices?: CertNotice[];
  /** AUM2-CHG-219: holding company fee and events of the day. */
  holding?: HoldingDaySummary;
  /** AUM2-CHG-220: overseas markets of the day. */
  international?: IntlDaySummary;
  /** AUM2-CHG-221: company incidents news of the day. */
  incident?: IncidentDaySummary;
}

/** AUM2-CHG-203: contributing factors for a branch's daily organic reputation change. */
export type ReputationReasonTag =
  | 'high_fulfillment'
  | 'fair_price'
  | 'overpriced'
  | 'stockout'
  | 'failed_order'
  | 'capacity_miss'
  | 'no_seat'
  | 'long_wait'
  | 'hq_ops_shield';

/** AUM2-CHG-203: compact per-branch daily reputation summary on DayReport / BranchDayResult. */
export interface BranchReputationDaySummary {
  before: number;
  after: number;
  delta: number;
  brandAfter: number;
  effectiveAfter: number;
  /** Up to 3 top contributing tags for UI display. */
  reasons: ReputationReasonTag[];
}

/** Fields of the Daily Summary that belong to one branch (AUM2-CHG-135); same names and meaning as in DayReport. */
export type BranchDayResult = Pick<
  DayReport,
  | 'opened' | 'openHour' | 'lastSellHour' | 'customers' | 'unitsSold' | 'unfulfilledUnits' | 'stockOutUnits' | 'failedUnits'
  | 'wantedCustomers' | 'choseCustomers' | 'products' | 'segmentSales' | 'revenueThb' | 'cogsThb' | 'cogsItems' | 'wasteThb' | 'rentThb'
  | 'electricityThb' | 'waterThb' | 'fuelThb' | 'depreciationThb' | 'operatingCostThb' | 'operatingProfitThb' | 'inventoryThb'
  | 'deliveryOrders' | 'deliveryRevenueThb' | 'deliveryPlatformFeeThb' | 'deliveryProducts' | 'marketingThb' | 'marketingPaidThb'
  | 'dineInCustomers' | 'dineInRevenueThb' | 'serviceChargeThb' | 'noSeatCustomers' | 'noSeatUnits' | 'addOnShortUnits'
  | 'marketingDueThb' | 'decorationThb' | 'staffWageThb' | 'serviceChargeStaffThb' | 'staffBonusThb' | 'staffTrainingThb' | 'staff'
  | 'eventCustomerDelta' | 'closedByEvent' | 'reputation'
> & { branchId: string; shopName: string | null; equipmentThb: number };

/** AUM2-CHG-151 / CHG-184 / CHG-191: why a 7-day run stopped before its seventh day (company design v1 5.3, v4 part 8). */
export type WeekStopReason = 'money' | 'wage_request' | 'branches' | 'game_over' | 'investor_offer' | 'board_meeting' | 'incident' | 'takeover_warning' | 'ipo_listed';

export interface WeekStop {
  reason: WeekStopReason;
  /** wage_request: the branch whose employee asked. */
  branchId?: string;
  /** branches: the branches that cannot open the next morning and why (an OpenRefusal), at most 50. */
  branches?: { branchId: string; shopName: string; refusal: string }[];
  /** branches: how many cannot open in all. */
  branchCount?: number;
}

/** AUM2-CHG-151: summary of the last 7-day run (company design v1 5.4). */
export interface WeekNewsDay {
  day: number;
  certNotices?: CertNotice[];
  holding?: HoldingDaySummary;
  international?: IntlDaySummary;
  incident?: IncidentDaySummary;
  franchiseNewBranches?: number;
}

export interface WeekReport {
  /** Days played, in order: sales and the company's net profit of each. */
  days: { day: number; revenueThb: number; profitThb: number }[];
  /** The three branches with the highest profit over the run. */
  topBranches: { branchId: string; shopName: string; profitThb: number }[];
  /** Events that began during the run (country and province ones, then branch ones), at most 30; `eventCount` is all. */
  events: { id: string; startDay: number; provinceId?: string; branchId?: string }[];
  eventCount: number;
  /** Important company news from the days of the run (certificates, holding vote, overseas markets, incidents, franchise). */
  news?: WeekNewsDay[];
  expTotal: number;
  levelBefore: number;
  levelAfter: number;
  pointsGained: number;
  stop: WeekStop | null;
}

/** AUM2-CHG-142: the character's level (Aum 2026-12-03). Older saves have none and start at Lv. 1 with 0 EXP. */
export interface CareerProgress {
  level: number;
  /** EXP gathered toward the next level. */
  exp: number;
  /** Skill points not yet put into a skill. */
  points: number;
  /** First-time goals already rewarded (once per career). */
  milestones: string[];
  /** New branches already rewarded (one at most per closing; a closed and reopened branch does not count again). */
  branchesRewarded: number;
}

/** AUM2-CHG-143: one owner of the company's shares (the player holds 100% for now; investors come later). */
export interface Shareholder {
  holderId: string;
  shares: number;
}

/** AUM2-CHG-143: the head office the company rents (seats, deposit, desks and computers). */
export interface HeadOffice {
  seats: number;
  /** AUM2-CHG-146: seats added this month pay rent from the next month (career day they were added, and how many). */
  seatsAddedDay?: number;
  seatsAdded?: number;
  /** Deposit paid to the landlord (3 months of rent, after NEG); an asset of the company. */
  depositThb: number;
  /** Desks, computers and office equipment at cost; an asset of the company. */
  equipmentThb: number;
}

/**
 * AUM2-CHG-143: the registered company (design v4 part 2, Aum 2026-12-03). From registration the player is the CEO and
 * runs no shop. Money is still one pot until the company's own money is split off (design step 3).
 */
export interface Company {
  /** The name between "บริษัท" and "จำกัด". */
  name: string;
  foundedDay: number;
  capitalThb: number;
  shareParThb: number;
  shareholders: Shareholder[];
  office: HeadOffice;
  /** The one-time move of FOOD, SER and END points after registration: open until the player confirms it. */
  skillMove: 'open' | 'done';
  /**
   * AUM2-CHG-144 (design v4 part 3): from registration GameState.cashThb is the company's cash; this is the owner's
   * own money. The guarantee debt (GameState.loan) is the owner's and is paid from it.
   */
  ownerCashThb: number;
  /** Profit kept by the company since registration, less dividends. */
  retainedEarningsThb: number;
  /** Money the owner took beyond the retained earnings (no interest); the owner owes it to the company. */
  ownerLoanThb: number;
  /** CEO salary and the dividend the owner set, both paid on the last day of each month. */
  ceoSalaryThb: number;
  /** AUM2-CHG-225: dividend as a share (%) of each month's net profit, 0-100 in 0.5 steps. */
  dividendPct: number;
  /** AUM2-CHG-225: calendar quarter key when the dividend share was last changed (once a quarter). */
  dividendPctQuarterKey?: number;
  /** The company's own late fees and the closings in a row it ended with a payment missed (bank credit). */
  lateFeeDueThb: number;
  overdueDays: number;
  /** Career day of the company's last debt restructuring. */
  lastRestructureDay?: number;
  /**
   * AUM2-CHG-145 (design v4 5.6): one recipe and one sell price per menu and one topping set for every branch of the
   * same business type, set at the company. Each branch keeps a copy in its own recipes / setPrices / activeToppings.
   */
  menu: CompanyMenu;
  /** AUM2-CHG-146 (design v4 5.1): head office staff, each in one seat. */
  staff: HqStaff[];
  /** Head office salaries the company could not pay yet. */
  salaryDueThb: number;
  /** Bonuses and training fees paid today for head office staff (shown in the next Daily Summary). */
  hqBonusTodayThb?: number;
  hqTrainingTodayThb?: number;
  /** The company's net profit at each closing since registration, the last 90 kept (design 4.2). */
  profitHistory: number[];
  /** The latest company valuation, made on registration day and on the 1st of every month. */
  valuation: CompanyValuation;
  /** AUM2-CHG-147: what the HR and marketing departments did this morning (shown on the head office screen). */
  deptToday?: DeptMorning | null;
  /** AUM2-CHG-148: warehouses and trucks by region. */
  logistics?: LogisticsState;
  /** Menus the research department unlocked for every branch of their business type (AUM2-CHG-149). */
  unlockedMenus?: string[];
  /** AUM2-CHG-150: this calendar month's sales, costs and net profit so far (company report, monthly profit goals). */
  month?: CompanyMonth;
  /** AUM2-CHG-182: branch priority order for department coverage (filtered automatically when branches close). */
  branchOrder?: string[];
  /** AUM2-CHG-182: daily accrued accounting fine for uncovered branches, collected and reset at month end. */
  accountingFineAccruedThb?: number;
  /** AUM2-CHG-182: daily head office candidate reroll state (max 3/day; optional target department). */
  hqReroll?: { day: number; count: number; targetDept?: HqDepartmentId | null };
  /** AUM2-CHG-183: company-wide department policies set on HeadOfficeScreen. */
  deptPolicies?: DepartmentPolicies;
  /** AUM2-CHG-183: pending Department of Labour Protection orders from unpaid HQ severance terminations. */
  pendingLaborClaims?: LaborClaim[];
  /** AUM2-CHG-184: external investors holding shares in the company. */
  investors?: Investor[];
  /** AUM2-CHG-184: monthly share-sale offers rolled on the 15th of each month. */
  investorOffers?: { day: number; offers: InvestorOffer[]; dismissed?: boolean } | null;
  /** AUM2-CHG-184: active quarterly board missions (90 days). */
  activeMissions?: BoardMission[];
  /** AUM2-CHG-184: career day of the next scheduled quarterly board meeting (1st of Jan/Apr/Jul/Oct). */
  nextBoardDay?: number;
  /** AUM2-CHG-184: open quarterly board meeting waiting for CEO decisions. */
  pendingBoardMeeting?: BoardMeetingState | null;
  /** AUM2-CHG-184: active 15-day takeover countdown notice issued by board/shareholders. */
  takeoverNotice?: TakeoverNotice | null;
  /** AUM2-CHG-184: consecutive calendar months with positive net profit (for buyback 3-month premium). */
  profitMonthsStreak?: number;
  /** AUM2-CHG-184: consecutive quarters with negative net profit (2+ triggers takeover eligibility). */
  lossQuartersStreak?: number;
  /** AUM2-CHG-184: net profit of the most recently completed calendar month (for buyback distressed discount). */
  lastMonthProfitThb?: number;
  /** AUM2-CHG-184: total revenue of the most recently completed calendar month (for VC monthly sales mission). */
  lastMonthRevenueThb?: number;
  /** AUM2-CHG-184: running stats for the current calendar quarter. */
  quarterStats?: QuarterStats;
  /** AUM2-CHG-184: archived stats of the previous completed quarter (for YoY/QoQ growth missions). */
  prevQuarterStats?: QuarterStats;
  /** AUM2-CHG-184: if >= state.day, CEO monthly salary is cut by 30% due to a board salary_objection. */
  ceoSalaryCutUntilDay?: number;
  /** AUM2-CHG-184: last career day on which the overdueDays >= 10 investor trust penalty was applied (avoids double penalty). */
  overdue10TrustPenalizedDay?: number;
  /** AUM2-CHG-191: net profit of up to the last 4 completed calendar quarters (for mai 4-quarter profit eligibility). */
  quarterProfits?: QuarterProfitRecord[];
  /** AUM2-CHG-191: most recent career day on which a Department of Labour Protection claim triggered. */
  lastLaborClaimDay?: number;
  /** AUM2-CHG-191: Stage 3A mai stock market state (undefined until board approves IPO or player interacts with mai). */
  stockMarket?: StockMarketState;
  /** AUM2-CHG-209: portfolio of owned and acquired sub-brands (omitted until initialized). */
  subBrands?: SubBrand[];
  /** AUM2-CHG-209: lightweight M&A Managed Units grouped by Sub-Brand x Province (omitted when empty). */
  managedUnits?: ManagedUnitGroup[];
  /** AUM2-CHG-215: Thai franchise programs and franchise branch groups; none until a brand opens to franchise. */
  franchise?: FranchiseState;
  /** AUM2-CHG-216: food and business certificates (one per company certificate, one per brand for halal). */
  certifications?: CertificationRecord[];
  /** AUM2-CHG-219: holding company restructure and status (omitted until the player applies). */
  holding?: HoldingState;
  /** AUM2-CHG-220: overseas markets (exchange rates and country x brand operations). */
  international?: InternationalState;
  /** AUM2-CHG-221: pending incident, timed effects, FX hedges and scheduled chain events. */
  incidents?: IncidentsState;
  /** AUM2-CHG-226: board votes by headcount (last failed day per kind for the 30-day wait, and the last result). */
  boardVotes?: BoardVotesState;
}

/** Board votes that decide a SET uplift, an exit sale or a holding restructure (AUM2-CHG-226). */
export type BoardVoteKind = 'set_uplift' | 'exit_sale' | 'holding_restructure';

export interface BoardVoteRecord {
  kind: BoardVoteKind;
  day: number;
  passed: boolean;
  yesCount: number;
  memberCount: number;
  /** Who voted yes / no. */
  votes: { investorId: string; vote: 'yes' | 'no' }[];
}

export interface BoardVotesState {
  failDay?: Partial<Record<BoardVoteKind, number>>;
  last?: BoardVoteRecord;
}

/** AUM2-CHG-184: an external investor holding shares in the company. */
export interface Investor {
  investorId: string;
  name: string;
  gender: GenderId;
  portraitId: string;
  archetype: InvestorArchetypeId;
  shares: number;
  investedThb: number;
  joinedDay: number;
  /** 0–100; starts at 60. */
  trust: number;
  /** AUM2-CHG-227: set for a co-founder: the department they direct, and the day they left the post (if they did). */
  cofounder?: { department: HqDepartmentId; leftRoleDay?: number };
}

/** AUM2-CHG-184: one monthly investor offer rolled on the 15th of each month (3–5 offers, 5%–25% shares). */
export interface InvestorOffer {
  offerId: string;
  name: string;
  gender: GenderId;
  portraitId: string;
  archetype: InvestorArchetypeId;
  sharePct: number;
  shares: number;
  offerPriceThb: number;
  pitchThb: string;
  accepted?: boolean;
}

/** AUM2-CHG-184: a 90-day quarterly mission proposed by a board member. */
export interface BoardMission {
  missionId: string;
  investorId: string;
  investorName: string;
  archetype: InvestorArchetypeId;
  missionType: string;
  titleTh: string;
  issuedDay: number;
  dueDay: number;
  forcedByBoard?: boolean;
  targetValue?: number;
  baseline?: {
    valuationThb?: number;
    branchCount?: number;
    regions?: string[];
    businessTypes?: string[];
    debtThb?: number;
    avgReputation?: number;
    unlockedMenuCount?: number;
    supplyStaffLevelSum?: number;
    monthRevenueThb?: number;
  };
}

/** AUM2-CHG-184: evaluation result of a finished mission shown at the start of a board meeting. */
export interface BoardMissionEval {
  missionId: string;
  investorId: string;
  investorName: string;
  archetype: InvestorArchetypeId;
  missionType: string;
  titleTh: string;
  passed: boolean;
  detailTh?: string;
}

/** AUM2-CHG-184 / CHG-191: special event rolled during a quarterly board meeting (0–1 per quarter). */
export interface BoardMeetingEvent {
  type: 'salary_objection' | 'policy_push' | 'follow_on_offer' | 'ipo_vote';
  investorId: string;
  investorName: string;
  archetype: InvestorArchetypeId;
  policyKey?: 'cashReserveThb' | 'hrAutoTrainStaff' | 'purchasingStockMode' | 'marketingInfluencerOnlyProfitable';
  policyValue?: number | boolean | string;
  policyLabelTh?: string;
  sharePct?: number;
  shares?: number;
  offerPriceThb?: number;
  forced?: boolean;
}

/** AUM2-CHG-184: open quarterly board meeting state waiting for CEO confirmation. */
export interface BoardMeetingState {
  day: number;
  quarterKey: number;
  avgTrustBefore: number;
  quarterRevenueThb: number;
  quarterProfitThb: number;
  quarterDividendsThb: number;
  evaluatedMissions: BoardMissionEval[];
  proposedMissions: BoardMission[];
  event: BoardMeetingEvent | null;
}

/** AUM2-CHG-184: 15-day takeover warning notice issued when CEO holds < 50% and meets takeover conditions. */
export interface TakeoverNotice {
  issuedDay: number;
  deadlineDay: number;
  reasons: ('low_trust' | 'overdue' | 'loss_streak' | 'c_warning')[];
}

/** AUM2-CHG-191: net profit of one completed calendar quarter (max 4 kept on Company). */
export interface QuarterProfitRecord {
  quarterKey: number;
  profitThb: number;
}

/** AUM2-CHG-191 / CHG-193: code identifying the main driver of the latest daily share price movement (no Thai strings stored in save). */
export type StockPriceDriver =
  | 'ipo_debut'
  | 'profit_strong'
  | 'profit_loss'
  | 'dividend_paid'
  | 'market_crash'
  | 'market_boom'
  | 'overdue_debt'
  | 'labor_claim'
  | 'owner_buy'
  | 'owner_sell'
  | 'po_dilution'
  | 'bond_default'
  | 'sec_fine'
  | 'c_warning'
  | 'set_uplift'
  | 'company_buyback'
  | 'steady';

/** AUM2-CHG-193: reason codes for an active mai Caution (`C`) warning (stored as short codes only). */
export type CautionReason = 'bond_default' | 'low_free_float' | 'loss_streak' | 'negative_equity';

/** AUM2-CHG-193: one active corporate bond series issued by a listed public company (max 5 active). */
export interface CorporateBond {
  bondId: string;
  termId: '3y' | '5y';
  principalThb: number;
  annualRatePct: number;
  issuedDay: number;
  maturityDay: number;
  nextCouponDay: number;
  /** Unpaid overdue coupon/principal after a missed payment; > 0 keeps C warning active until settled. */
  overdueThb: number;
}

/** AUM2-CHG-191 / CHG-193 / CHG-210: Stage 3A mai & Stage 3B SET stock market state on Company. */
export interface StockMarketState {
  status: 'pre_ipo' | 'roadshow' | 'listed';
  /** AUM2-CHG-210: stock exchange board when listed (omitted or 'mai' = mai, 'set' = SET main board). */
  board?: ListingBoard;
  /** True once the Board of Directors approves going public (not required when owner holds 100%). */
  boardApproved?: boolean;
  /** 3–6 uppercase ASCII letters (e.g. SIAM). */
  ticker?: string;
  /** Chosen Free Float percentage at IPO (20.00–35.00%). */
  ipoFloatPct?: number;
  /** Career day the 30-day IPO roadshow began / finishes. */
  roadshowStartDay?: number;
  roadshowEndDay?: number;
  /** Reference IPO offering price per share (THB, 2 decimals). */
  ipoPriceThb?: number;
  /** Career day the company began trading on mai. */
  listedDay?: number;
  /** AUM2-CHG-210: career day the company uplifted from mai to the SET main board. */
  setListedDay?: number;
  /** Net cash raised at IPO after fixed + percentage fees. */
  ipoNetProceedsThb?: number;
  /** Latest closing share price (THB, 2 decimals) and prior day's price. */
  sharePriceThb?: number;
  prevSharePriceThb?: number;
  /** Daily closing prices for up to the last 90 trading days (oldest -> newest). */
  priceHistory?: number[];
  /** Code for the main factor behind the latest price move. */
  lastPriceDriver?: StockPriceDriver;
  /** Day of the most recent roadshow cancellation, if any (for UI notice). */
  lastRoadshowCancelledDay?: number;
  /** Why the latest roadshow was cancelled. */
  lastRoadshowCancelReason?: 'overdue' | 'salary_due' | 'labor';
  /** AUM2-CHG-193: career day of the most recent Public Offering (PO) capital raise (365-day cooldown). */
  lastPoDay?: number;
  /** AUM2-CHG-193: active corporate bonds (max 5 series for save-size hygiene). */
  bonds?: CorporateBond[];
  /** AUM2-CHG-193: active Caution (`C`) warning reasons; omitted/empty when clean. */
  cautionReasons?: CautionReason[];
  /** AUM2-CHG-193: most recent day a quarterly SEC late-filing fine was charged. */
  lastSecFineDay?: number;
  /** AUM2-CHG-193: most recent day a corporate bond defaulted. */
  lastBondDefaultDay?: number;
}

/** AUM2-CHG-184: running quarterly metrics used to evaluate board missions and takeover streaks. */
export interface QuarterStats {
  quarterKey: number;
  revenueThb: number;
  profitThb: number;
  cogsThb: number;
  wasteThb: number;
  deliveryRevenueThb: number;
  deliveryOrders: number;
  dividendsPaidThb: number;
  profitableMonths: number;
  totalMonths: number;
  hadOverdueOrSalaryDue: boolean;
  staffTrainedCount: number;
  hadLaborClaim: boolean;
  hadLowMoraleQuit: boolean;
  moraleSum: number;
  moraleDays: number;
}

/** AUM2-CHG-183: company-wide department policies set on HeadOfficeScreen. */
export interface DepartmentPolicies {
  /** ฝ่ายบัญชีฯ: เงินสดสำรองขั้นต่ำของบริษัท (0 / 100_000 / 300_000 / 500_000 / 1_000_000) */
  cashReserveThb: number;
  /** ฝ่าย HR: เกณฑ์ทักษะรวมขั้นต่ำของผู้สมัครจากตลาด (0 / 4 / 6) */
  hrMinSkillPoints: 0 | 4 | 6;
  /** ฝ่าย HR: ส่งพนักงานหน้าร้านอบรมอัตโนมัติ (สูงสุด 1 คน/สาขา/ครั้ง, เมื่อเงินเหลือเหนือ cashReserveThb) */
  hrAutoTrainStaff: boolean;
  /** ฝ่ายจัดซื้อ: 'manual' (ใช้ stockTargets รายสาขา) | 'auto_20' | 'auto_30' (เฉลี่ยยอดขาย 7 วันใน recentUnits + 20% หรือ 30%) */
  purchasingStockMode: 'manual' | 'auto_20' | 'auto_30';
  /** ฝ่ายการตลาด: ต่ออายุอินฟลูเอนเซอร์เฉพาะสาขาที่ปิดวันล่าสุดมี operatingProfitThb > 0 */
  marketingInfluencerOnlyProfitable: boolean;
}

/** AUM2-CHG-183: pending labor claim filed after dismissing an HQ employee without statutory compensation. */
export interface LaborClaim {
  claimId: string;
  staffId: string;
  staffName: string;
  department: HqDepartmentId;
  severanceThb: number;
  fineThb: number;
  triggerDay: number;
}

/** AUM2-CHG-147 (design v4 part 6): what the player wants a branch to do; the departments carry it out. */
export interface BranchPolicy {
  /** Menus this branch does not sell. */
  closedMenus: string[];
  /** Employees the branch should have besides its manager (HR hires up to this). */
  staffTarget: number;
  /** Highest daily wage HR agrees to on a wage request; null means no limit. */
  maxWageThb: number | null;
  /** Marketing the marketing department keeps running at this branch. */
  marketing: MarketingPolicy;
  /**
   * AUM2-CHG-148: stock the purchasing department keeps in the shop before it opens, by stack key ('ing:<optionId>'
   * or 'pkg:<resourceId>'), in market purchase units (kg / L / tray, or packs). Missing means 0.
   */
  stockTargets?: Record<string, number>;
  /** AUM2-CHG-182: operations department automatically replaces expired equipment & counters (default true). */
  autoReplaceEquipment?: boolean;
}

export interface MarketingPolicy {
  flyer: boolean;
  socialAds: boolean;
  menuPromotion: string | null;
  storeDiscountPct: StoreDiscountPct | null;
  membership: boolean;
  delivery: boolean;
  /** Hire a new influencer whenever the last campaign has ended. */
  influencer: boolean;
}

export interface DeptMorning {
  day: number;
  hired: { name: string; branchId: string }[];
  managers: { name: string; branchId: string }[];
  wage: { name: string; branchId: string; accepted: boolean }[];
  /** AUM2-CHG-183: shop employees sent to training automatically by HR this morning. */
  trained?: { name: string; branchId: string; skill: SkillId; costThb: number }[];
  influencers: string[];
  influencerShort: string[];
  /** AUM2-CHG-182: expired equipment/counters replaced by operations this morning, and ones skipped for lack of cash. */
  replaced?: { branchId: string; equipmentId: string; costThb: number }[];
  replaceShort?: { branchId: string; equipmentId: string }[];
  /** AUM2-CHG-148: what purchasing bought for each branch, and what it could not buy and why. */
  purchases?: { branchId: string; thb: number }[];
  purchaseShort?: { branchId: string; itemKey: string; reason: 'cash' | 'storage' | 'unavailable' }[];
}

/** AUM2-CHG-148: logistics by region (Aum 2026-12-03): a warehouse and trucks per region. */
export interface LogisticsState {
  regions: Record<string, RegionLogistics>;
  /** Warehouse rent and drivers' pay built up day by day this month, paid on the month's last day. */
  warehouseRentAccruedThb: number;
  driverSalaryAccruedThb: number;
  /** Fuel of the trucks that delivered this morning, paid at the closing. */
  fuelTodayThb?: number;
}

export interface RegionLogistics {
  warehouse: { since: number; depositThb: number } | null;
  trucks: Truck[];
}

export interface Truck {
  truckId: string;
  owned: boolean;
  since: number;
  /** Bought trucks only: price and what is left after depreciation. */
  priceThb?: number;
  bookValueThb?: number;
}

export interface HqStaff {
  staffId: string;
  name: string;
  gender: GenderId;
  /** Face id from the head office pictures, e.g. "Office-M-S02-03" (assets/staff/office/, Aum 2026-12-06). */
  portraitId?: string;
  department: HqDepartmentId;
  level: number;
  morale: number;
  hiredDay: number;
  /** AUM2-CHG-231: the day the base pay was set (hire day, or the day the level last rose); inflation is frozen on it. */
  payBaseDay?: number;
  trainingDaysLeft?: number;
  bonusDay?: number;
  /** AUM2-CHG-148: the region a logistics person looks after (legacy single region). */
  region?: string;
  /** AUM2-CHG-181: regions a logistics person looks after (1/1/2/2/3 by level). */
  regions?: string[];
  /** AUM2-CHG-227: a co-founder directing the department (their investor id): double salary, never quits on morale. */
  cofounderId?: string;
}

export interface CompanyValuation {
  day: number;
  netAssetsThb: number;
  avgDailyProfitThb: number;
  valueThb: number;
}

export interface CompanyMenu {
  recipes: Record<string, BranchRecipe>;
  setPrices: Record<string, number>;
  activeToppings: string[];
  /**
   * The rice the company serves with the order add-on, per business type (bugfix B5, Aum 2026-12-09); a new branch of
   * that type starts with it. Companies registered before have none.
   */
  addOnOptions?: Record<string, string>;
}

/** AUM2-CHG-150: a calendar month of the company, added up at each closing. */
export interface CompanyMonth {
  /** Career month: year index × 12 + month (0–11). */
  key: number;
  revenueThb: number;
  costThb: number;
  profitThb: number;
}

/** AUM2-CHG-142: EXP earned at one Daily Closing and the levels it brought. */
export interface DayExp {
  /** EXP for the player's branch selling today (0 when it did not open). */
  openExp: number;
  /** Units sold by all branches and the EXP they gave. */
  units: number;
  salesExp: number;
  /** AUM2-CHG-150: after registration, the company's profit of the day and the EXP it gave (instead of sales EXP). */
  companyProfitThb?: number;
  profitExp?: number;
  /** First-time goals and new branches rewarded today. */
  goals: { id: string; exp: number }[];
  total: number;
  levelBefore: number;
  levelAfter: number;
  pointsGained: number;
}

/** AUM2-CHG-098 / CHG-184: the career ended at this Daily Closing or takeover deadline (file 03 "Game Over"). */
export interface GameOverInfo {
  day: number;
  overdueDays: number;
  reason?: 'bad_debt' | 'takeover';
}

export interface LedgerEntry {
  day: number;
  type: string;
  [field: string]: unknown;
}

/** One key event of the career kept from dropped ledger entries (same shape as the Game Over Screen's list). */
export interface ArchivedCareerEvent {
  day: number;
  kind: string;
  amountThb?: number;
  equipmentId?: string;
}

/** Bugfix C1: the summary of ledger entries dropped from the save (every field adds to what the kept entries say). */
export interface LedgerArchive {
  /** Entries up to and including this day have been folded in. */
  throughDay: number;
  /** Daily closings: sales and net profit (careerTotals). */
  salesThb: number;
  netProfitThb: number;
  /** Key career events (careerEvents) and where its running count stood. */
  careerEvents: ArchivedCareerEvent[];
  lastOverdueDays: number;
  firstOpened: boolean;
  /** The highest branch number ever opened (nextBranchId). */
  maxBranchNumber: number;
  /** The last Area deposit of each branch id (branchDepositThb). */
  areaDeposits: Record<string, number>;
  /** The last market checkout (lastWholesaleCart) and the last phone order of each branch (lastPhoneOrder). */
  lastWholesale?: LedgerEntry;
  lastPhoneOrders: Record<string, LedgerEntry>;
  /** Ended random events dropped from the calendar history. */
  eventsDropped: number;
}

/** AUM2-CHG-225: one year's loss kept to deduct from later profits (5 years, oldest first). */
export interface TaxLoss {
  /** Calendar year index the loss came from (0 = the first game year). */
  year: number;
  lossThb: number;
}

/**
 * AUM2-CHG-225: Thai tax books. The owner's personal income (sole shop profit, then the CEO salary) pays personal
 * income tax; the company's profit pays company income tax; VAT builds up daily and is paid at month end. Taxes are
 * paid at the end of June (first half) and of December (rest of the year); what cash cannot pay stays owed with 1.5%
 * a month and is paid by itself on any closing with cash.
 */
export interface TaxState {
  vatRegistered: boolean;
  /** Calendar year index of the running year. */
  year: number;
  /** Sales of the running calendar year (sole shop VAT threshold). */
  ytdSalesThb: number;
  /** VAT owed this month (negative = credit carried to the next month). */
  vatDueThb: number;
  personalYtdIncomeThb: number;
  personalYtdPaidThb: number;
  companyYtdProfitThb: number;
  companyYtdRevenueThb: number;
  companyYtdPaidThb: number;
  personalLosses: TaxLoss[];
  companyLosses: TaxLoss[];
  /** Tax owed and not yet paid: by the company (or the sole shop), and by the owner from personal cash. */
  unpaidCompanyThb: number;
  unpaidOwnerThb: number;
}

export interface GameState {
  schemaVersion: typeof SCHEMA_VERSION;
  gameSeed: number;
  /** Career day; every career starts on day 1 (file 02). */
  day: number;
  cashThb: number;
  loanPrincipalThb: number;
  player: PlayerProfile | null;
  traits: Traits;
  ledger: LedgerEntry[];
  /**
   * Bugfix C1 (2026-12-08): what the ledger entries older than the kept window (180 days) still told, folded in before
   * they were dropped, so the save stays small on a long career. Older saves have none.
   */
  ledgerArchive?: LedgerArchive;
  /** AUM2-CHG-224: wages charged this month per shop employee id, for the employer's social security at month end. */
  monthWagesThb?: Record<string, number>;
  /**
   * AUM2-CHG-212: bounded monthly (24), quarterly (12), and yearly (20) financial summaries tracked from Day 1
   * before and after company incorporation; omitted until the first closing day.
   */
  periodReports?: PeriodReportsState;
  /**
   * The branch the player is looking at (AUM2-CHG-134). Every screen and engine step works on this branch; the
   * other branches wait in `otherBranches` until the player switches to one of them.
   */
  branch: Branch;
  /** The career's other branches (AUM2-CHG-134); none until a second branch exists. */
  otherBranches?: Branch[];
  /**
   * The branch where the player works (AUM2-CHG-135): the player's FOOD, SER and END count only there. Missing means
   * branch 1; it moves when the player takes the manager's post of another branch. Null means the player works at no
   * branch (their branch closed, AUM2-CHG-137) until they take a manager's post again.
   */
  playerBranchId?: string | null;
  /** Employees waiting for a branch, for the whole career (AUM2-CHG-136); none when missing. */
  waitingStaff?: WaitingEmployee[];
  /** Wage requests at branches an employee manages (AUM2-CHG-136); missing means 'accept'. */
  managerWageRule?: ManagerWageRule;
  centralBag: CentralBag;
  /** Next number for lot / equipment instance IDs; stored so IDs replay identically after Load. */
  nextId: number;
  /** Global Clock hour 0–24 of the current day; older saves have none and start at 05:00 (AUM2-CHG-087). */
  hour?: number;
  /** Cash at 05:00 of the current day, for the Daily Summary cash flow. */
  dayStartCashThb?: number;
  loan?: LoanState;
  /** Operating expenses Daily Closing could not pay from cash; paid first at the next closing. */
  unpaidExpensesThb?: number;
  /** AUM2-CHG-225: Thai tax books (VAT, personal and company income tax); none before the first closing. */
  tax?: TaxState;
  /** Menu unlocks paid since the last closing (AUM2-CHG-149), shown on the Daily Summary. */
  menuUnlockTodayThb?: number;
  /** AUM2-CHG-095: credit score 0–100 (older saves have none and start at 30) and the paid-in-full streak toward +1. */
  creditScore?: number;
  creditPaidStreakDays?: number;
  /** Bank credit and emergency money still owed. */
  bankCredits?: BankCredit[];
  /** AUM2-CHG-118: career day of the last bank credit; the next one waits 30 days. */
  lastCreditDay?: number;
  /** Bank credit / emergency money received and equipment sold today, for the Daily Summary cash flow. */
  borrowedTodayThb?: number;
  equipmentSoldTodayThb?: number;
  /** AUM2-CHG-137: Area deposits paid and refunded today (new branch, moving, closing), cleared at Daily Closing. */
  depositPaidTodayThb?: number;
  depositRefundTodayThb?: number;
  today?: DayProgress | null;
  lastReport?: DayReport | null;
  /** AUM2-CHG-151: the last 7-day run; none before the first. */
  lastWeek?: WeekReport | null;
  /** AUM2-CHG-098: set when the career ends; the app then shows the Game Over Screen. */
  gameOver?: GameOverInfo | null;
  /** Random and permanent events (AUM2-CHG-131); older saves have none and start with no events. */
  events?: EventsState;
  /** AUM2-CHG-250: shop incidents before the company (cards, timed effects, follow-ups); the company keeps its own. */
  preIncidents?: IncidentsState;
  /**
   * AUM2-CHG-138: province the career started in. Each province rolls its own weather and events every morning; this
   * one keeps the career's original roll, so a one-branch career plays as before.
   */
  homeProvinceId?: string;
  /** AUM2-CHG-142: the character's level, EXP and unspent skill points; older saves have none (Lv. 1). */
  progress?: CareerProgress;
  /** AUM2-CHG-143: the registered company; none until the player founds one. */
  company?: Company;
  /** AUM2-CHG-203: map of brandKey -> organic brand reputation score (100..500, default 250); works pre- and post-company. */
  brandReputations?: Record<string, number>;
  /**
   * AUM2-CHG-214: per brandKey, the player's own branches' last days as [units made for sale, units cooked or served wrong],
   * newest last, at most data/qc.json ownBranches.lookbackDays rows (store standard score of own branches).
   */
  ownQcDays?: Record<string, [number, number][]>;
  /** AUM2-CHG-215: per brand, own branches' [revenue THB, open branches] for the last 14 open days (franchise sales). */
  ownSalesDays?: Record<string, [number, number][]>;
  /** AUM2-CHG-209: deterministic national rival chains across 77 provinces (lazily materialized when evolved/acquired). */
  rivals?: RivalChain[];
  /** AUM2-CHG-210: completed 100% Exit Victory record (undefined until player exits). */
  exitVictory?: ExitVictoryRecord;
}

export interface NewGameOptions {
  player?: PlayerProfile | null;
  traits?: Partial<Traits>;
  provinceId?: string;
  businessTypeId?: string;
  shopName?: string | null;
  allowedHours?: HourRange | null;
  marketArea?: BranchMarketArea | null;
  loanTermYears?: number;
  /**
   * Manager of the shop. Defaults to the player, as before the manager slot existed; the new-game flow passes null so
   * the player fills the slot on the Management screen (AUM2-CHG-125).
   */
  manager?: 'player' | null;
}

/** Shop facts a new branch starts with: the career's first one at New Game, or another one later (AUM2-CHG-135). */
export interface NewBranchOptions {
  provinceId?: string;
  businessTypeId?: string;
  shopName?: string | null;
  allowedHours?: HourRange | null;
  marketArea?: BranchMarketArea | null;
  manager?: 'player' | null;
}

/** An empty branch: no equipment, stock, recipes or staff, the starting installation points and the default theme. */
export function createBranch(branchId: string, options: NewBranchOptions = {}): Branch {
  return {
    branchId,
    provinceId: options.provinceId ?? PROVINCE_ID_BANGKOK,
    businessTypeId: options.businessTypeId ?? BUSINESS_TYPE_PORK_SKEWER,
    shopName: options.shopName ?? null,
    shopThemeId: DEFAULT_SHOP_THEME_ID,
    marketArea: options.marketArea ?? null,
    installedEquipment: [],
    ingredientLots: [],
    packagingLots: [],
    finishedGoods: [],
    recipes: {},
    setPrices: {},
    manager: options.manager === undefined ? 'player' : options.manager,
    employees: [],
    daySalesUnits: 0,
    daySalesRevenueThb: 0,
    dayCogsThb: 0,
    dayWasteExpenseThb: 0,
    dayFuelExpenseThb: 0,
    dayUtilityExpenseThb: 0,
    dayDepreciationExpenseThb: 0,
    operatingHoursToday: 0,
    allowedHours: options.allowedHours ?? null,
    // A new shop opens for up to MAX_OPEN_HOURS (12h) starting from the area's opening hour (AUM2-CHG-197).
    schedule: options.allowedHours
      ? { open: options.allowedHours.open, close: Math.min(options.allowedHours.close, options.allowedHours.open + MAX_OPEN_HOURS) }
      : null,
  };
}

export function createNewGameState(gameSeed: number, options: NewGameOptions = {}): GameState {
  return {
    schemaVersion: SCHEMA_VERSION,
    gameSeed: gameSeed >>> 0,
    day: 1,
    cashThb: STARTING_CASH_THB,
    loanPrincipalThb: LOAN_PRINCIPAL_THB,
    player: options.player ?? null,
    traits: { FOOD: 0, OPS: 0, PROC: 0, SER: 0, NEG: 0, ...options.traits },
    ledger: [],
    branch: createBranch('branch_1', options),
    homeProvinceId: options.provinceId ?? PROVINCE_ID_BANGKOK,
    centralBag: { slotCapacity: CENTRAL_BAG_START_SLOTS, equipment: [] },
    nextId: 1,
    hour: DAY_START_HOUR,
    dayStartCashThb: STARTING_CASH_THB,
    loan: {
      termYears: options.loanTermYears ?? DEFAULT_LOAN_TERM_YEARS,
      originalPrincipalThb: LOAN_PRINCIPAL_THB,
      pastDueInterestThb: 0,
      pastDuePrincipalThb: 0,
      lateFeeDueThb: 0,
    },
    unpaidExpensesThb: 0,
    creditScore: CREDIT_SCORE_START,
    creditPaidStreakDays: 0,
    bankCredits: [],
    today: null,
    lastReport: null,
  };
}

/** Shop fields that lived on GameState before AUM2-CHG-134 moved them into the branch (unlockedPointIds is dropped since AUM2-CHG-155). */
const LEGACY_SHOP_FIELDS = ['provinceId', 'businessTypeId', 'shopName', 'unlockedPointIds', 'shopThemeId', 'marketArea'] as const;

/**
 * Brings a save made before AUM2-CHG-134 into the many-branch shape: the shop fields stored on GameState move into
 * the branch (which becomes branch 1) and the old list of owned Market Areas is dropped, since it now comes from the
 * branches themselves. A save already in the new shape comes back unchanged (the same object).
 */
export function upgradeLegacyBranchFields(input: GameState): GameState {
  const legacy = input as GameState & Partial<Record<(typeof LEGACY_SHOP_FIELDS)[number] | 'branchAreaIds', unknown>>;
  const hasLegacy = LEGACY_SHOP_FIELDS.some((k) => k in legacy) || 'branchAreaIds' in legacy;
  if (!hasLegacy) return input;
  const { provinceId, businessTypeId, shopName, unlockedPointIds: _points, shopThemeId, marketArea, branchAreaIds: _ids, ...rest } = legacy;
  const branch = { ...input.branch } as Branch & Partial<Record<(typeof LEGACY_SHOP_FIELDS)[number], unknown>>;
  // A value already on the branch wins; the old top-level value only fills what is missing.
  if (branch.provinceId == null) branch.provinceId = (provinceId as string | undefined) ?? PROVINCE_ID_BANGKOK;
  if (branch.businessTypeId == null) branch.businessTypeId = (businessTypeId as string | undefined) ?? BUSINESS_TYPE_PORK_SKEWER;
  if (branch.shopName === undefined) branch.shopName = (shopName as string | null | undefined) ?? null;
  if (branch.shopThemeId === undefined && shopThemeId !== undefined) branch.shopThemeId = shopThemeId as ShopThemeId;
  if (branch.marketArea === undefined) branch.marketArea = (marketArea as BranchMarketArea | null | undefined) ?? null;
  return { ...(rest as Omit<GameState, 'branch'>), branch };
}
