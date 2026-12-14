import { useEffect, useMemo, useRef, useState } from 'react';
import { content } from '../content';
import { BankPlanScreen } from './screens/BankPlanScreen';
import { BusinessSelectScreen, type BusinessTypeId } from './screens/BusinessSelectScreen';
import { CharacterCreateScreen } from './screens/CharacterCreateScreen';
import { DecorationModeScreen } from './screens/DecorationModeScreen';
import { MenuRecipeScreen } from './screens/MenuRecipeScreen';
import { WholesaleMarketScreen } from './screens/WholesaleMarketScreen';
import { SellPriceScreen } from './screens/SellPriceScreen';
import { ShopOverviewScreen } from './screens/ShopOverviewScreen';
import { LocationSelectScreen } from './screens/LocationSelectScreen';
import { ShopNameScreen } from './screens/ShopNameScreen';
import {
  branchAreaIdsOf,
  branchCount,
  brandCandidatesForBusiness,
  checkSkipWeek,
  finishWeek,
  playWeekDay,
  startWeek,
  WEEK_DAYS,
  depositAfterNeg,
  finishDay,
  fixRemovedRecipeOptions,
  marketEntryRefusal,
  menuCopyCandidatesForBusiness,
  newBranchDepositThb,
  openNewBranch,
  openShop,
  relocateBranch,
  parseHour,
  payAreaDeposit,
  progressOf,
  switchBranch,
  visitMarket,
  type ShopTakeoverOffer,
} from '../engine';
import { BranchListScreen } from './screens/BranchListScreen';
import { WaitingStaffScreen } from './screens/WaitingStaffScreen';
import { RelocateConfirmScreen } from './screens/RelocateConfirmScreen';
import type { MarketEntryRefusal } from '../engine';
import { DaySummaryScreen } from './screens/DaySummaryScreen';
import { SellingDayScreen } from './screens/SellingDayScreen';
import { MarketingScreen, type ManagementSection } from './screens/MarketingScreen';
import { StorageScreen, type StorageTab } from './screens/StorageScreen';
import { FinanceScreen } from './screens/FinanceScreen';
import { CharacterScreen } from './screens/CharacterScreen';
import { HeadOfficeScreen } from './screens/HeadOfficeScreen';
import { BoardMeetingScreen } from './screens/BoardMeetingScreen';
import { StockMarketScreen } from './screens/StockMarketScreen';
import { RivalsMaScreen } from './screens/RivalsMaScreen';
import { CertificationsScreen } from './screens/CertificationsScreen';
import { HoldingScreen } from './screens/HoldingScreen';
import { InternationalScreen } from './screens/InternationalScreen';
import { IncidentScreen } from './screens/IncidentScreen';
import { BranchPolicyScreen } from './screens/BranchPolicyScreen';
import { WeekSummaryScreen } from './screens/WeekSummaryScreen';
import { WeekProgress } from './components/WeekButton';
import { GameMenu } from './components/GameMenu';
import { saveCareerFromMenu } from './careerMenuSave';
import { CompanyReportScreen } from './screens/CompanyReportScreen';
import { PeriodReportScreen } from './screens/PeriodReportScreen';
import { CompanyRegisterScreen } from './screens/CompanyRegisterScreen';
import { GameOverScreen } from './screens/GameOverScreen';
import { ExitVictoryScreen } from './screens/ExitVictoryScreen';
import { BUSINESS_IDS, LOAN_PRINCIPAL_THB, ORDER_ADD_ONS, PRODUCTS, STARTING_CASH_THB } from '../config';
import {
  clearCloudSave,
  clearLocalSaveDbQueued,
  clearSave,
  createNewGameState,
  decodeSave,
  encodeSave,
  flushCloudSave,
  flushLocalSaveDb,
  hasIndexedDb,
  loadCloudSave,
  loadLocalSaveDb,
  LOCAL_STORAGE_MAX_BYTES,
  newerSave,
  queueCloudSave,
  queueLocalSaveDb,
  readSave,
  recordHallOfFame,
  setCloudSaveListener,
  setLocalSaveDbListener,
  upgradeLegacyBranchFields,
  writeSaveTextResult,
  type GameState,
  type PeriodKind,
  type WeekStop,
} from '../state';
import { OpeningSceneScreen } from './screens/OpeningSceneScreen';
import { SurveyQuestionScreen } from './screens/SurveyQuestionScreen';
import { SurveyResultScreen } from './screens/SurveyResultScreen';
import { TitleScreen } from './screens/TitleScreen';
import { StartupLoadingScreen } from './screens/StartupLoadingScreen';
import { loadStartupAssets } from './startupLoad';
import { getShop48Preview, makeShop48Preview } from './shopLayout/preview';
import type { MarketArea, Province } from '../engine';
import type { PlayerDraft } from './stubs/playerDraft';
import {
  scoresFromAnswers,
  type ChoiceId,
  type LoanPlanYears,
  type QuestionId,
  type SurveyAnswers,
  type TraitScores,
} from './stubs/startingTraitsSurvey';

// Screen routing for the app shell (file 04). One screen file per screen under ./screens.
export type ScreenId =
  | 'title'
  | 'character_create'
  | 'opening'
  | 'survey_question'
  | 'survey_result'
  | 'bank'
  | 'business_select'
  | 'location_select'
  | 'shop_name'
  | 'shop_overview'
  | 'decoration'
  | 'menu_recipe'
  | 'wholesale_market'
  | 'sell_price'
  | 'selling_day'
  | 'day_summary'
  | 'storage'
  | 'finance'
  | 'marketing'
  | 'menu_placeholder'
  | 'game_over'
  | 'branch_list'
  | 'waiting_staff'
  | 'relocate_confirm'
  | 'character'
  | 'company_register'
  | 'head_office'
  | 'board_meeting'
  | 'stock_market'
  | 'rivals_ma'
  | 'certifications'
  | 'holding'
  | 'international'
  | 'incident'
  | 'exit_victory'
  | 'branch_policy'
  | 'company_report'
  | 'period_report'
  | 'week_summary';

/** Everything needed to reopen the game where the player left it (file 04 Save System, First Slice: save on every screen). */
interface SessionSave {
  screen: ScreenId;
  playerDraft: PlayerDraft | null;
  answers: SurveyAnswers;
  question: QuestionId;
  lockedTraits: TraitScores | null;
  loanYears: LoanPlanYears | null;
  businessTypeId: BusinessTypeId | null;
  gameSeed: number;
  chosenArea: { area: MarketArea; province: Province } | null;
  game: GameState | null;
  depositNote: string | null;
  /** Choices so far while opening another branch (AUM2-CHG-135); none in a new career. */
  newBranch?: NewBranchPick | null;
  /** Moving the branch being looked at (AUM2-CHG-137): the Area picked so far. */
  relocating?: { chosen: { area: MarketArea; province: Province } | null } | null;
}

/** Business and Area picked on the way to opening another branch. */
interface NewBranchPick {
  businessTypeId: BusinessTypeId | null;
  chosen: { area: MarketArea; province: Province } | null;
  takeoverOffer?: ShopTakeoverOffer | null;
}

/** Market Area facts for the selling day, from the confirmed area card. */
function branchAreaOf(area: MarketArea) {
  return {
    marketAreaId: area.marketAreaId,
    marketCategoryId: area.marketCategoryId,
    dailyTraffic: area.dailyTraffic,
    rentPerDay: area.rentPerDay,
    competitorCount: area.competitorCount,
    shopSizeSqm: area.shopSizeSqm,
    trafficTier: area.trafficTier,
  };
}

/** Saves made before the selling day (AUM2-CHG-087) keep the area and loan term only in the session; copy them in. */
function withDayFields(
  game: GameState | null,
  chosenArea: { area: MarketArea } | null,
  loanYears: LoanPlanYears | null,
): GameState | null {
  if (!game) return game;
  // Shop fields saved on GameState before AUM2-CHG-134 move into the branch (branch 1).
  const next = { ...upgradeLegacyBranchFields(game) };
  if (next.branch.marketArea == null && chosenArea) next.branch = { ...next.branch, marketArea: branchAreaOf(chosenArea.area) };
  if (!next.loan && loanYears != null) {
    next.loan = {
      termYears: loanYears,
      originalPrincipalThb: LOAN_PRINCIPAL_THB,
      pastDueInterestThb: 0,
      pastDuePrincipalThb: 0,
      lateFeeDueThb: 0,
    };
  }
  if (next.dayStartCashThb == null) next.dayStartCashThb = next.cashThb;
  // A recipe option a menu no longer allows switches to the menu's first option (AUM2-CHG-133).
  return fixRemovedRecipeOptions(next);
}

const MENU_NAMES = Object.fromEntries([
  ...Object.values(PRODUCTS).map((p) => [p.productId, p.displayNameTh]),
  // Order add-ons (sticky rice) appear in the per-menu sales rows too (AUM2-CHG-156).
  ...ORDER_ADD_ONS.map((a) => [a.addOnId, a.nameTh]),
]);

/** Businesses with menus, equipment and a Shop Template in the game: every file in data/businesses/ (AUM2-CHG-156). */
const PLAYABLE_BUSINESSES: readonly string[] = BUSINESS_IDS;

export function App() {
  const [shopPreview] = useState(() => getShop48Preview(window.location.search));
  const [saved, setSaved] = useState(() => shopPreview ? { status: 'none' as const } : readSave<SessionSave>());
  const lastSaveText = useRef<string | null>(null);
  const saveClearedRef = useRef(false);
  // The first screen waits for the font and title pictures (AUM2-CHG-103); a slow connection never shows the fallback font.
  const [startupDone, setStartupDone] = useState(0);
  const [startupReady, setStartupReady] = useState(Boolean(shopPreview));
  useEffect(() => {
    let live = true;
    void loadStartupAssets((n) => live && setStartupDone(n)).then(() => live && setStartupReady(true));
    return () => {
      live = false;
    };
  }, []);

  // Load newer saves from IndexedDB (primary large local store) and claude.ai cloud storage; keep whichever copy is newest.
  useEffect(() => {
    let live = true;
    if (shopPreview) return;
    const mergeRemote = (text: string | null) => {
      if (!live || saveClearedRef.current || text == null) return;
      setSaved((cur) => newerSave(cur, decodeSave<SessionSave>(text)));
    };
    void loadLocalSaveDb().then(mergeRemote);
    void loadCloudSave().then(mergeRemote);
    return () => {
      live = false;
    };
  }, [shopPreview]);
  const [screen, setScreen] = useState<ScreenId>(shopPreview ? 'shop_overview' : 'title');
  const [headOfficeBackTo, setHeadOfficeBackTo] = useState<ScreenId>('character');
  const openHeadOffice = (backTo: ScreenId = 'character') => {
    setHeadOfficeBackTo(backTo);
    setScreen('head_office');
  };
  // AUM2-CHG-151: days played so far while the 7-day button runs; null when it is not running.
  const [weekDone, setWeekDone] = useState<number | null>(null);
  const [playerDraft, setPlayerDraft] = useState<PlayerDraft | null>(null);
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [question, setQuestion] = useState<QuestionId>(1);
  const [lockedTraits, setLockedTraits] = useState<TraitScores | null>(null);
  const [loanYears, setLoanYears] = useState<LoanPlanYears | null>(null);
  const [businessTypeId, setBusinessTypeId] = useState<BusinessTypeId | null>(shopPreview ? 'coffee' : null);
  const [gameSeed, setGameSeed] = useState(() => Date.now() >>> 0);
  const [managementSection, setManagementSection] = useState<ManagementSection>('marketing');
  const [storageTab, setStorageTab] = useState<StorageTab>('bag');
  const [focusCooking, setFocusCooking] = useState(false);
  const [chosenArea, setChosenArea] = useState<{ area: MarketArea; province: Province } | null>(null);
  const [game, setGame] = useState<GameState | null>(() => shopPreview ? makeShop48Preview(shopPreview) : null);
  /** Snapshot kept while viewing ExitVictoryScreen so the player can choose to revert before the 100% sale (AUM2-CHG-210). */
  const [preExitSnapshot, setPreExitSnapshot] = useState<GameState | null>(null);
  /** Origin screen & optional target period when opening PeriodReportScreen (AUM2-CHG-212). */
  const [periodReportView, setPeriodReportView] = useState<{ backTo: ScreenId; kind?: PeriodKind; key?: number }>({ backTo: 'finance' });
  const openPeriodReport = (backTo: ScreenId, kind?: PeriodKind, key?: number) => {
    setPeriodReportView({ backTo, kind, key });
    setScreen('period_report');
  };
  const [depositNote, setDepositNote] = useState<string | null>(null);
  /** Set while the player opens another branch: the business, location and name pages then work for that branch. */
  const [newBranch, setNewBranch] = useState<NewBranchPick | null>(null);
  const [relocating, setRelocating] = useState<{ chosen: { area: MarketArea; province: Province } | null } | null>(null);
  /** Why the ตลาด tab could not open the market; shown as a dialog over the current screen (AUM2-CHG-100). */
  const [marketBlocked, setMarketBlocked] = useState<MarketEntryRefusal | null>(null);
  /** The game could not be saved on this device or cloud (storage full / cloud error): 'show' until the player closes it. */
  const [saveFailed, setSaveFailed] = useState<'show' | 'closed' | null>(null);
  const [saveFailedReason, setSaveFailedReason] = useState<'local' | 'cloud' | null>(null);
  const localSaveFailedRef = useRef(false);
  const localMirrorSavedRef = useRef(false);
  const cloudSaveFailedRef = useRef(false);

  const saveFromMenu = () => saveCareerFromMenu(lastSaveText.current, (mirrored) => {
    localMirrorSavedRef.current = mirrored;
    if (mirrored) {
      localSaveFailedRef.current = false;
      if (!cloudSaveFailedRef.current) {
        setSaveFailedReason(null);
        setSaveFailed(null);
      }
    }
  });

  const liveScores = useMemo(() => scoresFromAnswers(answers), [answers]);

  useEffect(() => {
    if (shopPreview) return;
    setLocalSaveDbListener((status) => {
      if (status === 'saved') {
        localSaveFailedRef.current = false;
        // If localStorage was skipped (> 2 MB) or hit quota, drop any stale copy there so IndexedDB is the sole local truth.
        if (!localMirrorSavedRef.current) clearSave();
        if (!cloudSaveFailedRef.current) {
          setSaveFailedReason(null);
          setSaveFailed(null);
        }
      } else if (!localMirrorSavedRef.current) {
        localSaveFailedRef.current = true;
        setSaveFailedReason('local');
        setSaveFailed((v) => v ?? 'show');
      }
    });
    setCloudSaveListener((status) => {
      if (status === 'failed') {
        cloudSaveFailedRef.current = true;
        setSaveFailedReason((r) => r ?? 'cloud');
        setSaveFailed((v) => v ?? 'show');
      } else {
        cloudSaveFailedRef.current = false;
        if (!localSaveFailedRef.current) {
          setSaveFailedReason(null);
          setSaveFailed(null);
        }
      }
    });
    const flushAll = () => {
      flushLocalSaveDb();
      flushCloudSave();
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') flushAll();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', flushAll);
    return () => {
      setLocalSaveDbListener(null);
      setCloudSaveListener(null);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', flushAll);
    };
  }, [shopPreview]);

  // Preview changes last for the open page only. They never enter the career or cloud save.
  useEffect(() => {
    if (shopPreview) return;
    if (screen === 'title') {
      if (lastSaveText.current) setSaved(decodeSave<SessionSave>(lastSaveText.current));
      return;
    }
    const session: SessionSave = {
      screen,
      playerDraft,
      answers,
      question,
      lockedTraits,
      loanYears,
      businessTypeId,
      gameSeed,
      chosenArea,
      game,
      depositNote,
      newBranch,
      ...(relocating ? { relocating } : {}),
    };
    const text = encodeSave(session, new Date());
    saveClearedRef.current = false;
    lastSaveText.current = text;
    // AUM2-CHG-187: IndexedDB is the primary local store (handles 1,000–7,000 branches). Mirror smaller saves (<= 2 MB)
    // to localStorage for instant title-screen detection; only warn if neither local store can persist the save.
    if (hasIndexedDb()) {
      const mirror = text.length <= LOCAL_STORAGE_MAX_BYTES ? writeSaveTextResult(text) : 'failed';
      localMirrorSavedRef.current = mirror === 'saved';
      if (mirror === 'saved') {
        localSaveFailedRef.current = false;
        if (!cloudSaveFailedRef.current) {
          setSaveFailedReason(null);
          setSaveFailed(null);
        }
      }
      queueLocalSaveDb(text);
    } else {
      const result = writeSaveTextResult(text);
      localMirrorSavedRef.current = result === 'saved';
      if (result === 'failed') {
        localSaveFailedRef.current = true;
        setSaveFailedReason('local');
        setSaveFailed((v) => v ?? 'show');
      } else if (result === 'saved') {
        localSaveFailedRef.current = false;
        if (!cloudSaveFailedRef.current) {
          setSaveFailedReason(null);
          setSaveFailed(null);
        }
      }
    }
    queueCloudSave(text);
  }, [screen, playerDraft, answers, question, lockedTraits, loanYears, businessTypeId, gameSeed, chosenArea, game, depositNote, newBranch, relocating, shopPreview]);

  const continueGame = () => {
    if (saved.status !== 'ok') return;
    const s = saved.envelope.state;
    setHeadOfficeBackTo('character');
    setPlayerDraft(s.playerDraft);
    setAnswers(s.answers ?? {});
    setQuestion(s.question ?? 1);
    setLockedTraits(s.lockedTraits);
    setLoanYears(s.loanYears);
    setBusinessTypeId(s.businessTypeId);
    setGameSeed(s.gameSeed);
    setChosenArea(s.chosenArea);
    setGame(withDayFields(s.game, s.chosenArea, s.loanYears));
    setDepositNote(s.depositNote);
    setNewBranch(s.newBranch ?? null);
    setRelocating(s.relocating ?? null);
    // Branch Hours moved into Shop Overview (Aum, 2026-11-28): older saves on the removed screens reopen there.
    const legacy = s.screen as string;
    const lost =
      (s.screen === 'selling_day' && !s.game?.today) || (s.screen === 'day_summary' && !s.game?.lastReport) || (s.screen === 'week_summary' && !s.game?.lastWeek);
    // The survey bridge page was folded into the Opening Scene (AUM2-CHG-109): a save left on it reopens on question 1.
    const resumed =
      legacy === 'branch_hours' || legacy === 'prep_placeholder' || lost
        ? 'shop_overview'
        : legacy === 'survey_intro'
          ? 'survey_question'
          : s.screen;
    // A finished career always reopens on the Game Over Screen unless its last Daily Summary is still open.
    setScreen(s.game?.gameOver && resumed !== 'day_summary' ? 'game_over' : resumed);
  };

  const startNewGame = () => {
    saveClearedRef.current = true;
    if (!shopPreview) {
      clearSave();
      clearLocalSaveDbQueued();
      clearCloudSave();
    }
    lastSaveText.current = null;
    setSaved({ status: 'none' });
    setPlayerDraft(null);
    setAnswers({});
    setQuestion(1);
    setLockedTraits(null);
    setLoanYears(null);
    setBusinessTypeId(null);
    setGameSeed(Date.now() >>> 0);
    setChosenArea(null);
    setGame(null);
    setDepositNote(null);
    setNewBranch(null);
    setScreen('character_create');
  };

  const menuScreen = (): ScreenId =>
    game && PLAYABLE_BUSINESSES.includes(game.branch.businessTypeId) ? 'menu_recipe' : 'menu_placeholder';

  const openStorage = (tab: StorageTab = 'bag') => {
    setDepositNote(null);
    setStorageTab(tab);
    setScreen('storage');
  };

  const decorateShop = (cooking = false) => {
    setDepositNote(null);
    setFocusCooking(cooking);
    setScreen('decoration');
  };

  /** ตลาด tab: enter the Wholesale Market (2 game hours) or explain why not (AUM2-CHG-100). */
  /** เล่นผ่าน 7 วัน (AUM2-CHG-151): one normal day at a time, letting the progress card draw between days. */
  const runWeek = async () => {
    if (!game || weekDone != null || checkSkipWeek(game) !== null) return;
    setWeekDone(0);
    const run = startWeek(game);
    let g = game;
    let stop: WeekStop | null = null;
    for (let i = 0; i < WEEK_DAYS && !stop; i++) {
      await new Promise((resolve) => setTimeout(resolve, 30));
      const r = playWeekDay(g, run);
      g = r.state;
      stop = r.stop;
      setWeekDone(i + 1);
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
    setGame(finishWeek(g, run, stop));
    setWeekDone(null);
    setScreen('week_summary');
  };

  const goMarket = () => {
    if (!game) return;
    const refusal = marketEntryRefusal(game);
    if (refusal) {
      setMarketBlocked(refusal);
      return;
    }
    setDepositNote(null);
    setGame(visitMarket(game).state);
    setScreen('wholesale_market');
  };

  if (!startupReady) {
    return (
      <div className="app-frame">
        <StartupLoadingScreen done={startupDone} />
      </div>
    );
  }

  return (
    <GameMenu
      skillPointsWaiting={game != null && progressOf(game).points > 0}
      onCharacter={() => {
        setDepositNote(null);
        setScreen('character');
      }}
      onCompany={game?.company ? () => openHeadOffice(screen) : undefined}
      onSave={game && !shopPreview ? saveFromMenu : undefined}
      onExit={() => setScreen('title')}
    >
      {screen === 'title' && (
        <TitleScreen
          canContinue={saved.status === 'ok'}
          hasSave={saved.status !== 'none'}
          saveCorrupt={saved.status === 'corrupt'}
          onNewGame={startNewGame}
          onContinue={continueGame}
        />
      )}

      {screen === 'character_create' && (
        <CharacterCreateScreen
          onBack={() => setScreen('title')}
          onStartGame={(draft) => {
            setPlayerDraft(draft);
            // TEMP-STUB: persist PlayerProfile when Claude adds setPlayerProfile.
            setScreen('opening');
          }}
        />
      )}

      {screen === 'opening' && playerDraft && (
        <OpeningSceneScreen
          player={playerDraft}
          onComplete={() => {
            setQuestion(1);
            setScreen('survey_question');
          }}
        />
      )}

      {screen === 'survey_question' && (
        <SurveyQuestionScreen
          question={question}
          answers={answers}
          onSelect={(q, choice: ChoiceId) => {
            setAnswers((prev) => ({ ...prev, [q]: choice }));
          }}
          onBack={
            question > 1
              ? () => setQuestion((q) => (q - 1) as QuestionId)
              : undefined
          }
          onNext={() => {
            if (question < 9) {
              setQuestion((q) => (q + 1) as QuestionId);
              return;
            }
            setScreen('survey_result');
          }}
        />
      )}

      {screen === 'survey_result' && (
        <SurveyResultScreen
          scores={liveScores}
          onReviewAnswers={() => {
            setQuestion(1);
            setScreen('survey_question');
          }}
          onConfirmed={() => {
            // TEMP-STUB: lock Starting Traits into GameState when Claude adds API.
            setLockedTraits(liveScores);
            setScreen('bank');
          }}
        />
      )}

      {screen === 'bank' && playerDraft && (
        <BankPlanScreen
          playerName={playerDraft.name}
          gender={playerDraft.gender}
          onConfirmed={(years) => {
            // TEMP-STUB: persist repayment term when Claude adds finance API.
            setLoanYears(years);
            setScreen('business_select');
          }}
        />
      )}

      {screen === 'business_select' && !newBranch && (
        <BusinessSelectScreen
          onStartBusiness={(id) => {
            setBusinessTypeId(id);
            setScreen('location_select');
          }}
        />
      )}

      {/* Opening another branch (AUM2-CHG-135): the same three pages, for the new branch. */}
      {screen === 'business_select' && newBranch && game && (
        <BusinessSelectScreen
          cashThb={game.cashThb}
          onBack={() => {
            setNewBranch(null);
            setScreen('branch_list');
          }}
          onStartBusiness={(id) => {
            setNewBranch({ businessTypeId: id, chosen: null });
            setScreen('location_select');
          }}
        />
      )}

      {screen === 'location_select' && newBranch?.businessTypeId && game && (
        <LocationSelectScreen
          gameSeed={game.gameSeed}
          businessTypeId={newBranch.businessTypeId}
          ownedAreaIds={branchAreaIdsOf(game)}
          neg={game.traits.NEG ?? 0}
          depositForArea={(d) => newBranchDepositThb(game, d)}
          cashThb={game.cashThb}
          day={game.day}
          onBack={() => setScreen('business_select')}
          onSelectArea={(area, province) => {
            setNewBranch({ ...newBranch, chosen: { area, province }, takeoverOffer: null });
            setScreen('shop_name');
          }}
          onSelectTakeover={(area, province, offer) => {
            setNewBranch({ ...newBranch, chosen: { area, province }, takeoverOffer: offer });
            setScreen('shop_name');
          }}
        />
      )}

      {screen === 'shop_name' && newBranch?.businessTypeId && newBranch.chosen && game && (() => {
        const depositThb = newBranchDepositThb(game, newBranch.chosen.area.deposit);
        const takeoverOffer = newBranch.takeoverOffer ?? null;
        const totalToday = depositThb + (takeoverOffer?.takeoverPriceThb ?? 0);
        return (
          <ShopNameScreen
            businessTypeId={newBranch.businessTypeId}
            province={newBranch.chosen.province}
            area={newBranch.chosen.area}
            neg={game.traits.NEG ?? 0}
            depositThb={depositThb}
            takeoverOffer={takeoverOffer}
            brandCandidates={brandCandidatesForBusiness(game, newBranch.businessTypeId)}
            menuCopyCandidates={menuCopyCandidatesForBusiness(game, newBranch.businessTypeId)}
            cash={{ nowThb: game.cashThb, afterThb: game.cashThb - totalToday }}
            confirmLabel={content.branches.confirmBranch}
            onBack={() => setScreen('location_select')}
            onConfirm={(name, brandLaunch, copyMenuFromBranchId) => {
              const { area, province } = newBranch.chosen!;
              const { state } = openNewBranch(game, {
                businessTypeId: newBranch.businessTypeId!,
                provinceId: province.provinceId,
                shopName: name,
                marketArea: branchAreaOf(area),
                allowedHours: { open: parseHour(area.allowedHours.open), close: parseHour(area.allowedHours.close) },
                depositThb: area.deposit,
                takeoverOffer,
                brandLaunch: brandLaunch ?? null,
                copyMenuFromBranchId: copyMenuFromBranchId ?? null,
              });
              setGame(state);
              setNewBranch(null);
              setDepositNote(null);
              setScreen('shop_overview');
            }}
          />
        );
      })()}

      {screen === 'branch_list' && game && (
        <BranchListScreen
          state={game}
          onPickBranch={(id) => {
            setGame(switchBranch(game, id).state);
            setScreen('shop_overview');
          }}
          onNewBranch={() => {
            setNewBranch({ businessTypeId: null, chosen: null });
            setScreen('business_select');
          }}
          onOpenShop={() => {
            setDepositNote(null);
            setGame(openShop(game).state);
            setScreen('selling_day');
          }}
          onEndDay={() => {
            setGame(finishDay(game).state);
            setScreen('day_summary');
          }}
          onBack={() => setScreen('shop_overview')}
          onMarket={goMarket}
          onStorage={() => openStorage()}
          onFinance={() => setScreen('finance')}
          onWaiting={() => setScreen('waiting_staff')}
          onSkipWeek={runWeek}
        />
      )}

      {screen === 'waiting_staff' && game && (
        <WaitingStaffScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen('branch_list')}
          onShop={() => setScreen('shop_overview')}
          onMarket={goMarket}
          onStorage={() => openStorage()}
          onFinance={() => setScreen('finance')}
        />
      )}

      {/* Moving a branch (AUM2-CHG-137): the location pages for the same business, then the confirmation. */}
      {screen === 'location_select' && relocating && !newBranch && game && (
        <LocationSelectScreen
          gameSeed={game.gameSeed}
          businessTypeId={game.branch.businessTypeId as BusinessTypeId}
          ownedAreaIds={branchAreaIdsOf(game)}
          neg={game.traits.NEG ?? 0}
          cashThb={game.cashThb}
          day={game.day}
          onBack={() => {
            setRelocating(null);
            setScreen('marketing');
          }}
          onSelectArea={(area, province) => {
            setRelocating({ chosen: { area, province } });
            setScreen('relocate_confirm');
          }}
        />
      )}

      {screen === 'relocate_confirm' && relocating?.chosen && game && (
        <RelocateConfirmScreen
          state={game}
          area={relocating.chosen.area}
          province={relocating.chosen.province}
          onBack={() => setScreen('location_select')}
          onConfirm={(keepEmployeeIds) => {
            const { area, province } = relocating.chosen!;
            setGame(
              relocateBranch(game, {
                provinceId: province.provinceId,
                marketArea: branchAreaOf(area),
                allowedHours: { open: parseHour(area.allowedHours.open), close: parseHour(area.allowedHours.close) },
                depositThb: area.deposit,
                ...(keepEmployeeIds ? { keepEmployeeIds } : {}),
              }).state,
            );
            setRelocating(null);
            setScreen('shop_overview');
          }}
        />
      )}

      {screen === 'location_select' && !newBranch && !relocating && businessTypeId && (
        <LocationSelectScreen
          gameSeed={gameSeed}
          businessTypeId={businessTypeId}
          neg={lockedTraits?.NEG ?? 0}
          cashThb={STARTING_CASH_THB}
          onBack={() => setScreen('business_select')}
          onSelectArea={(area, province) => {
            setChosenArea({ area, province });
            setScreen('shop_name');
          }}
        />
      )}

      {screen === 'shop_name' && !newBranch && businessTypeId && chosenArea && (
        <ShopNameScreen
          businessTypeId={businessTypeId}
          province={chosenArea.province}
          area={chosenArea.area}
          neg={lockedTraits?.NEG ?? 0}
          onBack={() => setScreen('location_select')}
          onConfirm={(name) => {
            const fresh = createNewGameState(gameSeed, {
              businessTypeId,
              // The province the player chose; before this every career stored Bangkok (fixed with AUM2-CHG-134).
              provinceId: chosenArea.province.provinceId,
              shopName: name,
              allowedHours: {
                open: parseHour(chosenArea.area.allowedHours.open),
                close: parseHour(chosenArea.area.allowedHours.close),
              },
              traits: lockedTraits
                ? { FOOD: lockedTraits.FOOD, OPS: lockedTraits.OPS, PROC: lockedTraits.PROC, SER: lockedTraits.SER, NEG: lockedTraits.NEG, END: lockedTraits.END, MKT: lockedTraits.MKT, ADM: lockedTraits.ADM, LEAD: lockedTraits.LEAD }
                : undefined,
              player: playerDraft
                ? { name: playerDraft.name, lastName: playerDraft.lastName, gender: playerDraft.gender, portraitId: playerDraft.appearanceId }
                : null,
              marketArea: branchAreaOf(chosenArea.area),
              loanTermYears: loanYears ?? undefined,
              // The manager slot starts empty: the player takes it on the Management screen (AUM2-CHG-125).
              manager: null,
            });
            const { state, result } = payAreaDeposit(fresh, depositAfterNeg(chosenArea.area.deposit, lockedTraits?.NEG ?? 0));
            setDepositNote(result.paid ? content.equipment.depositPaid : content.equipment.depositSkipped);
            setGame(state);
            setScreen('shop_overview');
          }}
        />
      )}

      {screen === 'shop_overview' && game && (
        <ShopOverviewScreen
          state={game}
          allowedHours={
            game.branch.allowedHours ??
            (chosenArea
              ? { open: parseHour(chosenArea.area.allowedHours.open), close: parseHour(chosenArea.area.allowedHours.close) }
              : null)
          }
          onStateChange={setGame}
          notice={depositNote}
          onIncident={() => setScreen('incident')}
          onDecorate={decorateShop}
          onContinue={() => setScreen(menuScreen())}
          onOpenShop={() => {
            setDepositNote(null);
            setGame(openShop(game).state);
            setScreen('selling_day');
          }}
          onEndDay={() => {
            setDepositNote(null);
            setGame(finishDay(game).state);
            setScreen('day_summary');
          }}
          onStorage={() => openStorage()}
          onWarehouse={() => openStorage('warehouse')}
          onMarketing={(section) => {
            setDepositNote(null);
            setManagementSection(section);
            setScreen('marketing');
          }}
          onFinance={() => {
            setDepositNote(null);
            setScreen('finance');
          }}
          onMarket={goMarket}
          onBranches={() => {
            setDepositNote(null);
            setScreen('branch_list');
          }}
        />
      )}

      {screen === 'finance' && game && (
        <FinanceScreen
          state={game}
          onStateChange={setGame}
          onShop={() => setScreen('shop_overview')}
          onStorage={() => openStorage()}
          onMarket={goMarket}
          onPeriodReport={() => openPeriodReport('finance')}
        />
      )}

      {screen === 'character' && game && (
        <CharacterScreen
          state={game}
          onStateChange={setGame}
          onShop={() => setScreen(branchCount(game) > 1 ? 'branch_list' : 'shop_overview')}
          onMarket={goMarket}
          onStorage={() => openStorage()}
          onFinance={() => setScreen('finance')}
          onRegister={() => setScreen('company_register')}
          onHeadOffice={() => openHeadOffice()}
        />
      )}

      {screen === 'head_office' && game?.company && (
        <HeadOfficeScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen(headOfficeBackTo)}
          onPolicy={() => setScreen('branch_policy')}
          onReport={() => setScreen('company_report')}
          onBoardMeeting={() => setScreen('board_meeting')}
          onStockMarket={() => setScreen('stock_market')}
          onRivalsMa={() => setScreen('rivals_ma')}
          onCertifications={() => setScreen('certifications')}
          onHolding={() => setScreen('holding')}
          onInternational={() => setScreen('international')}
          onIncident={() => setScreen('incident')}
        />
      )}

      {screen === 'board_meeting' && game?.company?.pendingBoardMeeting && (
        <BoardMeetingScreen
          state={game}
          onStateChange={setGame}
          onDone={() => setScreen('head_office')}
          onBack={() => setScreen('head_office')}
        />
      )}

      {screen === 'stock_market' && game?.company && (
        <StockMarketScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen('head_office')}
          onExitVictory={(preSale, sold) => {
            setPreExitSnapshot(preSale);
            setGame(sold);
            setScreen('exit_victory');
          }}
        />
      )}

      {screen === 'exit_victory' && game?.exitVictory && (
        <ExitVictoryScreen
          record={game.exitVictory}
          onFinishToHallOfFame={() => {
            recordHallOfFame(game.exitVictory!);
            clearSave();
            clearLocalSaveDbQueued();
            void clearCloudSave();
            setPreExitSnapshot(null);
            setGame(null);
            setScreen('title');
          }}
          onRevertAndContinue={() => {
            if (preExitSnapshot) {
              setGame(preExitSnapshot);
            } else {
              const { exitVictory: _dropped, ...rest } = game;
              setGame(rest);
            }
            setPreExitSnapshot(null);
            setScreen('stock_market');
          }}
        />
      )}

      {screen === 'holding' && game?.company && (
        <HoldingScreen state={game} onStateChange={setGame} onBack={() => setScreen('head_office')} />
      )}
      {screen === 'incident' && game && (
        <IncidentScreen state={game} onStateChange={setGame} onBack={() => setScreen(game.company ? 'head_office' : 'shop_overview')} />
      )}
      {screen === 'international' && game?.company && (
        <InternationalScreen state={game} onStateChange={setGame} onBack={() => setScreen('head_office')} />
      )}
      {screen === 'certifications' && game?.company && (
        <CertificationsScreen state={game} onStateChange={setGame} onBack={() => setScreen('head_office')} />
      )}

      {screen === 'rivals_ma' && game?.company && (
        <RivalsMaScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen('head_office')}
        />
      )}

      {screen === 'company_report' && game?.company && (
        <CompanyReportScreen
          state={game}
          onBack={() => setScreen('head_office')}
          onSkipWeek={runWeek}
          onPeriodReport={() => openPeriodReport('company_report')}
        />
      )}

      {screen === 'period_report' && game && (
        <PeriodReportScreen
          state={game}
          initialKind={periodReportView.kind}
          initialKey={periodReportView.key}
          onBack={() => setScreen(periodReportView.backTo)}
        />
      )}

      {screen === 'week_summary' && game?.lastWeek && (
        <WeekSummaryScreen
          state={game}
          onGoOn={() => setScreen(branchCount(game) > 1 ? 'branch_list' : 'shop_overview')}
          onFinance={() => setScreen('finance')}
          onBranch={(id) => {
            setGame(switchBranch(game, id).state);
            setScreen('shop_overview');
          }}
          onReport={() => setScreen('company_report')}
          onHeadOffice={() => openHeadOffice()}
          onIncident={() => setScreen(game.company?.incidents?.pending ? 'incident' : 'head_office')}
          onBoardMeeting={() => setScreen(game.company?.pendingBoardMeeting ? 'board_meeting' : 'head_office')}
          onStockMarket={() => setScreen(game.company ? 'stock_market' : 'head_office')}
          onGameOver={() => setScreen('game_over')}
        />
      )}

      {weekDone != null ? <WeekProgress done={weekDone} total={WEEK_DAYS} /> : null}
      {screen === 'branch_policy' && game?.company && (
        <BranchPolicyScreen state={game} onStateChange={setGame} onBack={() => setScreen('head_office')} />
      )}

      {screen === 'company_register' && game && (
        <CompanyRegisterScreen
          state={game}
          onBack={() => setScreen('character')}
          onFounded={(next) => {
            setGame(next);
            setScreen('character');
          }}
        />
      )}

      {screen === 'marketing' && game && (
        <MarketingScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen('shop_overview')}
          initialSection={managementSection}
          onRelocate={() => {
            setRelocating({ chosen: null });
            setScreen('location_select');
          }}
          onBranchClosed={() => setScreen('branch_list')}
        />
      )}

      {screen === 'storage' && game && (
        <StorageScreen
          state={game}
          initialTab={storageTab}
          onStateChange={setGame}
          onBack={() => setScreen('shop_overview')}
          onDecorate={() => decorateShop()}
        />
      )}

      {screen === 'decoration' && game && (
        <DecorationModeScreen state={game} focusCooking={focusCooking} onStateChange={setGame}
          onExit={() => setScreen('shop_overview')} />
      )}

      {screen === 'menu_recipe' && game && (
        <MenuRecipeScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen('shop_overview')}
          onGoPricing={() => setScreen('sell_price')}
        />
      )}

      {screen === 'wholesale_market' && game && (
        <WholesaleMarketScreen
          state={game}
          onStateChange={setGame}
          onExit={() => setScreen('shop_overview')}
          onStorage={() => openStorage()}
          onFinance={() => setScreen('finance')}
        />
      )}

      {screen === 'sell_price' && game && (
        <SellPriceScreen
          state={game}
          onStateChange={setGame}
          onBack={() => setScreen(menuScreen())}
          onNext={() => setScreen('shop_overview')}
        />
      )}

      {screen === 'selling_day' && game && (
        <SellingDayScreen
          state={game}
          onStateChange={setGame}
          onFinishDay={() => {
            setGame(finishDay(game).state);
            setScreen('day_summary');
          }}
        />
      )}

      {screen === 'day_summary' && game?.lastReport && (
        <DaySummaryScreen
          report={game.lastReport}
          state={game}
          menuNames={MENU_NAMES}
          onNextDay={() => setScreen(game.gameOver ? 'game_over' : branchCount(game) > 1 ? 'branch_list' : 'shop_overview')}
          onCharacter={game.gameOver ? undefined : () => setScreen('character')}
          onPeriodReport={game.gameOver ? undefined : (kind, key) => openPeriodReport('day_summary', kind, key)}
        />
      )}

      {screen === 'game_over' && game && <GameOverScreen state={game} onRestart={startNewGame} />}

      {screen === 'menu_placeholder' && businessTypeId && game && (
        <main className="screen screen--center">
          <p className="text-heading">{game.branch.shopName}</p>
          <p className="text-body">{content.business.cards[businessTypeId].title}</p>
          <p className="text-label">
            {content.equipment.cashLabel}: {content.equipment.baht(game.cashThb)}
          </p>
          {depositNote ? <p className="text-label">{depositNote}</p> : null}
          <p className="text-label">{content.equipment.installedCount(game.branch.installedEquipment.length)}</p>
          <p className="text-label">{content.equipment.menuPending}</p>
          <p className="text-label">
            {loanYears != null ? content.bank.planYears(loanYears) : ''}
            {lockedTraits ? ` · ${content.survey.confirmYes}` : ''}
          </p>
        </main>
      )}

      {saveFailed === 'show' ? (
        <div className="modal-backdrop up-backdrop" role="dialog" aria-modal>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{content.save.failedTitle}</h2>
            <p className="text-label menu-foot__note">
              {saveFailedReason === 'cloud' ? content.save.cloudFailedText : content.save.failedText}
            </p>
            <div className="footer-row">
              <button type="button" className="btn btn-primary" onClick={() => setSaveFailed('closed')}>
                {content.save.failedClose}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {marketBlocked ? (
        <div className="modal-backdrop up-backdrop" role="dialog" aria-modal>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{content.market.blockedTitle}</h2>
            <p className="text-label menu-foot__note">
              {marketBlocked === 'no_recipe' ? content.menu.wholesaleBlocked : content.day.marketClosed}
            </p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setMarketBlocked(null)}>
                {content.market.blockedClose}
              </button>
              {marketBlocked === 'no_recipe' ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setMarketBlocked(null);
                    setScreen(menuScreen());
                  }}
                >
                  {content.market.blockedGoMenu}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </GameMenu>
  );
}
