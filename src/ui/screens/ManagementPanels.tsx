import { useState, type ReactNode } from 'react';
import {
  EMPLOYEE_BONUS_THB,
  EMPLOYEE_SKILLS,
  EMPLOYEE_SKILL_RANGE,
  MORALE,
  TRAINING_DAYS,
  getEquipment,
  type SkillId,
} from '../../config';
import { content } from '../../content';
import {
  BRANCH_REROLL_COST_THB,
  BRANCH_REROLL_MAX_PER_DAY,
  PLAYER_PERSON_ID,
  appointManager,
  assignPlayerManager,
  availableEmployeeCandidates,
  branchRerollsLeft,
  checkAssignPlayerManager,
  checkRerollBranchCandidates,
  branchCount,
  dayStarted,
  findBranch,
  moveEmployee,
  playerManagedElsewhere,
  playerWorksHere,
  checkBonus,
  checkHire,
  checkTraining,
  employeeSlotsOpen,
  employeeSlotsUsed,
  employeeWorks,
  employeesOf,
  fireEmployee,
  giveEmployeeBonus,
  hasManager,
  hireEmployee,
  isManager,
  isTraining,
  managerWageRuleOf,
  rerollBranchCandidates,
  setManagerWageRule,
  setStations,
  stationUnits,
  stationsOf,
  stationsOfPerson,
  trainEmployee,
  unstaffedStations,
  wageOf,
  trainingCostThb,
} from '../../engine';
import type { Employee, EquipmentInstance, GameState, StaffDayLine } from '../../state';
import { BranchPickModal } from '../components/BranchPickModal';
import { GameImage } from '../components/GameImage';
import { Portrait, playerPortraitId } from '../components/Portrait';
import { PersonName } from '../components/PersonName';

/** Icons from Aum's icon set used on the พนักงาน tab (listed in the image manifest). */
export const STAFF_ICON_IMAGES = ['ui/icons/icon_high_morale.webp', 'ui/icons/icon_org_chart.webp', 'ui/icons/icon_hiring.webp'] as const;
const StaffIcon = ({ name }: { name: 'org_chart' | 'hiring' }) => (
  <GameImage path={`ui/icons/icon_${name}.webp`} imageCode={`icon_${name}`} className="mg-role__icon" />
);

interface PanelProps {
  state: GameState;
  onStateChange: (state: GameState) => void;
}

const num = (n: number) => n.toLocaleString('th-TH', { maximumFractionDigits: 0 });

/** Machine names; two machines of the same model get a number so they can be told apart. */
function machineNames(units: readonly EquipmentInstance[]): Record<string, string> {
  const names = content.equipment.names as Record<string, string>;
  const total: Record<string, number> = {};
  for (const u of units) total[u.equipmentId] = (total[u.equipmentId] ?? 0) + 1;
  const seen: Record<string, number> = {};
  const out: Record<string, string> = {};
  for (const u of units) {
    seen[u.equipmentId] = (seen[u.equipmentId] ?? 0) + 1;
    const base = names[u.equipmentId] ?? u.equipmentId;
    out[u.instanceId] = total[u.equipmentId] > 1 ? `${base} (${seen[u.equipmentId]})` : base;
  }
  return out;
}

/** What happened to one employee yesterday, as full sentences; only things that happened. */
function yesterdayLines(line: StaffDayLine | undefined): string[] {
  const t = content.management;
  if (!line) return [];
  const out: string[] = [];
  if (line.inTraining) out.push(t.inTraining);
  if (line.noShow) out.push(t.noShow);
  else if (line.rested) out.push(t.rested(line.moraleChange));
  else if (line.moraleChange > 0) {
    const why = [line.wageThb > 0 && line.wagePaidThb >= line.wageThb ? t.reasonWage : null, line.profit ? t.reasonProfit : null]
      .filter(Boolean)
      .join(' และ ');
    out.push(t.moraleUp(line.moraleChange, why));
  } else if (line.moraleChange < 0) out.push(t.moraleDown(-line.moraleChange));
  if (!line.noShow && line.wageThb > 0 && line.wagePaidThb < line.wageThb) out.push(t.wageShort(line.wageThb, line.wagePaidThb));
  if (line.trained) out.push(t.trained(t.skillNames[line.trained]));
  if (line.quit) out.push(t.quit(line.name));
  return out;
}

/** The machines a person runs, with the button that opens the duty list. */
function Duties({ state, personId, onAssign }: { state: GameState; personId: string; onAssign: () => void }) {
  const t = content.management;
  const units = stationUnits(state.branch);
  const names = machineNames(units);
  const mine = stationsOfPerson(state, personId);
  const locked = state.today != null;
  return (
    <div className="mg-duties">
      <span className="mg-duties__head">
        <b>{t.dutiesHeading}</b>
        <button type="button" className="btn mg-btn mg-btn--go mg-duties__btn" disabled={locked || units.length === 0} onClick={onAssign}>
          {t.assign}
        </button>
      </span>
      {mine.length > 0 ? (
        <span className="mg-chips">
          {mine.map((u) => (
            <span key={u.instanceId} className="mg-chip">
              {names[u.instanceId]}
            </span>
          ))}
        </span>
      ) : (
        <span className="mg-duties__none">{t.dutiesNone}</span>
      )}
    </div>
  );
}

/** One person: picture, role, name, a tag on the right, and whatever the person's card holds. */
function PersonCard({
  portraitId,
  role,
  roleClass,
  name,
  tag,
  tagBad = false,
  children,
}: {
  portraitId: string | null;
  role: string;
  roleClass: string;
  name: string;
  tag?: string;
  tagBad?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="info-card mg-person">
      <div className="mg-person__top">
        <Portrait portraitId={portraitId} size={76} />
        <div className="mg-person__text">
          <span className={`mg-role ${roleClass}`}>
            <StaffIcon name={roleClass === 'mg-role--manager' ? 'org_chart' : 'hiring'} />
            {role}
          </span>
          <span className="mg-person__name"><PersonName name={name} /></span>
        </div>
        {tag ? <span className={`mg-tag mg-person__side ${tagBad ? 'mg-tag--bad' : 'mg-tag--ok'}`}>{tag}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** พนักงาน tab: the manager, then every employee as a card, then the free and the locked employee slots. */
export function TeamPanel({ state, onStateChange }: PanelProps) {
  const t = content.management;
  const [hiring, setHiring] = useState(false);
  const [picking, setPicking] = useState(false);
  const [firing, setFiring] = useState<Employee | null>(null);
  const [training, setTraining] = useState<Employee | null>(null);
  const [dutyFor, setDutyFor] = useState<string | null>(null);
  const [moveFrom, setMoveFrom] = useState<string | null>(null);
  /** ย้ายสาขา (AUM2-CHG-136): the employee being moved, then the branch picked for a manager's confirm. */
  const [moving, setMoving] = useState<Employee | null>(null);
  const [moveTo, setMoveTo] = useState<{ employee: Employee; branchId: string } | null>(null);
  const manyBranches = branchCount(state) > 1;
  const managedWages = state.events?.managedWage;
  const wagesToday = managedWages?.day === state.day
    ? content.branches.wageToday(managedWages.raised.length, managedWages.refused.length)
    : '';
  const employees = employeesOf(state);
  /** Take the manager's post; leaving another branch without its manager asks first (AUM2-CHG-135). */
  const takePost = () => {
    const elsewhere = playerManagedElsewhere(state);
    if (elsewhere) setMoveFrom(elsewhere.shopName ?? '');
    else onStateChange(assignPlayerManager(state).state);
  };
  const locked = state.today != null;
  // A CEO runs no shop (AUM2-CHG-143): the player cannot take the manager's post.
  const ceo = state.company != null;
  // The manager would go back to an employee slot; with every slot taken the post cannot change hands (bugfix B1).
  const postFull = checkAssignPlayerManager(state) === 'no_slot';
  const playerPortrait = playerPortraitId(state);
  const playerName = state.player?.name || t.managerSelf;
  const managerId = state.branch.manager;
  const filled = hasManager(state.branch);
  const managerEmployeeRow = managerId && managerId !== PLAYER_PERSON_ID ? employees.find((e) => e.employeeId === managerId) : undefined;
  const playerManages = filled && !managerEmployeeRow;
  const slotsOpen = employeeSlotsOpen(state);
  const freeSlots = Math.max(0, slotsOpen - employeeSlotsUsed(state));
  const hireRefusal = checkHire(state);
  const unstaffed = unstaffedStations(state);
  const lastStaff = new Map((state.lastReport?.staff ?? []).map((l) => [l.employeeId, l]));

  const employeeCard = (e: Employee) => {
    const manager = isManager(state, e.employeeId);
    const works = employeeWorks(state, e);
    const bonusRefusal = checkBonus(state, e.employeeId);
    const inTraining = isTraining(e);
    const tag = inTraining ? t.statusTraining(e.trainingDaysLeft ?? 0) : works ? t.statusCome : t.statusAbsent;
    const lines = yesterdayLines(lastStaff.get(e.employeeId));
    return (
      <PersonCard
        key={e.employeeId}
        portraitId={e.portraitId}
        role={manager ? t.managerHeading : t.employeeHeading}
        roleClass={manager ? 'mg-role--manager' : 'mg-role--staff'}
        name={e.name}
        tag={tag}
        tagBad={!works && !inTraining}
      >
        <div className="mg-inset">
          <div className="mg-tiles">
            {EMPLOYEE_SKILLS.filter((sk) => e.skills[sk.skillId] != null).map((sk) => (
              <span key={sk.skillId} className="mg-tile">
                <b className="mg-tile__value">{e.skills[sk.skillId]}</b>
                <span className="mg-tile__label">{t.skillNames[sk.skillId]}</span>
              </span>
            ))}
            <span className="mg-tile mg-tile--wage">
              <b className="mg-tile__value">
                <GameImage path="ui/icons/icon_cash_and_coins.webp" imageCode="icon_cash_and_coins" className="mg-tile__icon" />
                {num(wageOf(state, e))}
              </b>
              <span className="mg-tile__label">{t.wageUnit}</span>
            </span>
          </div>
          <div className="mg-morale" aria-label={t.morale}>
            <span className="mg-morale__head">
              <GameImage
                path={e.morale < MORALE.fullSkillAt ? 'ui/icons/icon_staff_tired.webp' : 'ui/icons/icon_high_morale.webp'}
                imageCode="icon_morale"
                className="mg-morale__icon"
              />
              <span className="mg-morale__label">{t.morale}</span>
              <b className="mg-morale__value">{t.moraleValue(e.morale)}</b>
            </span>
            <span className="mg-morale__bar">
              <span className="mg-morale__fill" style={{ width: `${e.morale}%` }} />
              <span className="mg-morale__mark" style={{ left: `${MORALE.fullSkillAt}%` }} />
            </span>
          </div>
          {e.morale < MORALE.fullSkillAt ? <p className="mg-alert mg-alert--bad">{t.moraleLow}</p> : null}
          {lines.map((line) => (
            <p key={line} className="mg-alert">{line}</p>
          ))}
          <Duties state={state} personId={e.employeeId} onAssign={() => setDutyFor(e.employeeId)} />
        </div>
        <div className="mg-actions">
          <button
            type="button"
            className="btn btn-primary st-btn"
            disabled={bonusRefusal != null}
            onClick={() => onStateChange(giveEmployeeBonus(state, e.employeeId).state)}
          >
            {t.bonus(EMPLOYEE_BONUS_THB)}
          </button>
          <button type="button" className="btn btn-primary st-btn" disabled={locked || manager || inTraining} onClick={() => setTraining(e)}>
            {t.train}
          </button>
          {manager ? (
            ceo ? null : (
              <button type="button" className="btn mg-btn mg-btn--go st-btn" disabled={locked || postFull} onClick={takePost}>
                {t.takeOver}
              </button>
            )
          ) : (
            <button
              type="button"
              className="btn mg-btn mg-btn--go st-btn"
              disabled={locked || inTraining}
              onClick={() => onStateChange(appointManager(state, e.employeeId).state)}
            >
              {t.appoint}
            </button>
          )}
          <button
            type="button"
            className={`btn mg-btn mg-btn--stop st-btn ${manager && ceo ? 'mg-actions__wide' : ''}`}
            disabled={locked || manager}
            onClick={() => setFiring(e)}
          >
            {t.fire}
          </button>
          {manyBranches ? (
            <button type="button" className="btn mg-btn mg-btn--move st-btn mg-actions__wide" disabled={dayStarted(state)} onClick={() => setMoving(e)}>
              {content.branches.moveStaff}
            </button>
          ) : null}
        </div>
        {bonusRefusal === 'bonus_given' || bonusRefusal === 'insufficient_cash' ? (
          <p className="mg-bonus-note">{bonusRefusal === 'bonus_given' ? t.bonusGiven : t.bonusShort}</p>
        ) : null}
        {manager && !ceo && postFull ? <p className="mg-bonus-note">{t.takeOverNoSlot}</p> : null}
      </PersonCard>
    );
  };

  const others = employees.filter((e) => e.employeeId !== managerId);
  const nameOf = (id: string) => (id === PLAYER_PERSON_ID ? playerName : (employees.find((e) => e.employeeId === id)?.name ?? ''));

  return (
    <section className="market-group mg-panel">
      {unstaffed.length > 0 ? <p className="mg-alert mg-alert--bad">{t.unstaffed(unstaffed.length)}</p> : null}

      {managerEmployeeRow ? (
        <>
          {employeeCard(managerEmployeeRow)}
          {/* The player works here only at the branch where they work (AUM2-CHG-135). */}
          {playerWorksHere(state) ? (
            <PersonCard portraitId={playerPortrait} role={t.playerRole} roleClass="mg-role--staff" name={playerName} tag={t.playerTag}>
              <Duties state={state} personId={PLAYER_PERSON_ID} onAssign={() => setDutyFor(PLAYER_PERSON_ID)} />
            </PersonCard>
          ) : null}
        </>
      ) : playerManages ? (
        <PersonCard portraitId={playerPortrait} role={t.managerHeading} roleClass="mg-role--manager" name={playerName} tag={t.managerStatus}>
          <Duties state={state} personId={PLAYER_PERSON_ID} onAssign={() => setDutyFor(PLAYER_PERSON_ID)} />
          {employees.length > 0 ? (
            <button type="button" className="btn mg-btn mg-btn--neutral mg-person__btn" disabled={locked} onClick={() => setPicking(true)}>
              {t.managerChange}
            </button>
          ) : null}
        </PersonCard>
      ) : (
        <PersonCard portraitId={null} role={t.managerHeading} roleClass="mg-role--manager" name={t.managerMissing}>
          <button
            type="button"
            className="btn mg-btn mg-btn--go mg-person__btn"
            disabled={locked || (ceo && !employees.some((x) => !isTraining(x)))}
            onClick={() => setPicking(true)}
          >
            {t.managerSet}
          </button>
        </PersonCard>
      )}

      {manyBranches ? (
        <section className="info-card mg-wage-rule">
          <label className="field">
            <span className="text-label">{content.branches.wageRuleTitle}</span>
            <select className="field-input" value={managerWageRuleOf(state)}
              onChange={(event) => onStateChange(setManagerWageRule(state, event.target.value as 'accept' | 'refuse').state)}>
              <option value="accept">{content.branches.wageAccept}</option>
              <option value="refuse">{content.branches.wageRefuse}</option>
            </select>
          </label>
          {wagesToday ? <p className="text-label">{wagesToday}</p> : null}
        </section>
      ) : null}

      {others.map(employeeCard)}

      {Array.from({ length: freeSlots }, (_, i) => (
        <PersonCard key={`free_${i}`} portraitId={null} role={t.employeeHeading} roleClass="mg-role--staff" name={t.slotEmpty}>
          <button type="button" className="btn mg-btn mg-btn--go mg-person__btn" disabled={hireRefusal != null} onClick={() => setHiring(true)}>
            {t.hire}
          </button>
        </PersonCard>
      ))}

      {moveFrom != null ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card sheet-card sheet-card--compact">
            <h2 className="sheet-card__title">{content.branches.moveTitle}</h2>
            <p className="text-label menu-foot__note">{content.branches.moveBody(moveFrom)}</p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setMoveFrom(null)}>
                {content.branches.moveCancel}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onStateChange(assignPlayerManager(state).state);
                  setMoveFrom(null);
                }}
              >
                {content.branches.moveYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {moving ? (
        <BranchPickModal
          state={state}
          title={content.branches.moveStaffTitle(moving.name)}
          excludeId={state.branch.branchId}
          onCancel={() => setMoving(null)}
          onPick={(branchId) => {
            if (isManager(state, moving.employeeId)) setMoveTo({ employee: moving, branchId });
            else onStateChange(moveEmployee(state, moving.employeeId, branchId).state);
            setMoving(null);
          }}
        />
      ) : null}

      {moveTo ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{content.branches.moveManagerTitle}</h2>
            <p className="text-body">
              {content.branches.moveManagerBody(moveTo.employee.name, findBranch(state, moveTo.branchId)?.shopName ?? '')}
            </p>
            <div className="mg-actions">
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setMoveTo(null)}>
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(moveEmployee(state, moveTo.employee.employeeId, moveTo.branchId).state);
                  setMoveTo(null);
                }}
              >
                {content.branches.moveManagerYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {picking ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.managerPickTitle}</h2>
            <div className="menu-pick">
              {!playerManages && !ceo ? (
                <button
                  type="button"
                  className="choice-card mg-pick"
                  disabled={postFull}
                  onClick={() => {
                    setPicking(false);
                    takePost();
                  }}
                >
                  <Portrait portraitId={playerPortrait} size={64} />
                  <span className="mg-pick__text">
                    <span className="text-body mg-pick__name">{t.managerPickSelf(state.player?.name ?? '')}</span>
                    {postFull ? <span className="text-label">{t.takeOverNoSlot}</span> : null}
                  </span>
                </button>
              ) : null}
              {employees
                .filter((e) => e.employeeId !== managerId && !isTraining(e))
                .map((e) => (
                  <button
                    key={e.employeeId}
                    type="button"
                    className="choice-card mg-pick"
                    onClick={() => {
                      onStateChange(appointManager(state, e.employeeId).state);
                      setPicking(false);
                    }}
                  >
                    <Portrait portraitId={e.portraitId} size={64} />
                    <span className="mg-pick__text">
                      <span className="text-body mg-pick__name"><PersonName name={e.name} /></span>
                      <span className="text-label">{t.wage(wageOf({ ...state, branch: { ...state.branch, manager: e.employeeId } }, e))}</span>
                    </span>
                  </button>
                ))}
            </div>
            <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setPicking(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {hiring ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.candidatesTitle}</h2>
            {(() => {
              const candidates = availableEmployeeCandidates(state);
              const rerollsLeft = branchRerollsLeft(state);
              const rerollRefusal = checkRerollBranchCandidates(state);
              return (
                <>
                  <div className="menu-pick">
                    {candidates.length === 0 ? (
                      <p className="info-card__empty">{t.candidatesAllHired}</p>
                    ) : (
                      candidates.map((c) => (
                        <button
                          key={c.employeeId}
                          type="button"
                          className="choice-card mg-pick"
                          aria-label={`${t.hireThis}: ${c.name}`}
                          onClick={() => {
                            onStateChange(hireEmployee(state, c.employeeId).state);
                            setHiring(false);
                          }}
                        >
                          <Portrait portraitId={c.portraitId} size={64} />
                          <span className="mg-pick__text">
                            <span className="text-body mg-pick__name"><PersonName name={c.name} /></span>
                            <span className="mg-chips">
                              {EMPLOYEE_SKILLS.filter((sk) => c.skills[sk.skillId] != null).map((sk) => (
                                <span key={sk.skillId} className="mg-chip">
                                  {t.skill(t.skillNames[sk.skillId], c.skills[sk.skillId] ?? 0)}
                                </span>
                              ))}
                            </span>
                            <span className="text-label">{t.wage(wageOf(state, c))}</span>
                          </span>
                          <span className="mg-btn mg-btn--go mg-pick__go">{t.hireThis}</span>
                        </button>
                      ))
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary fin-btn"
                    disabled={rerollRefusal != null}
                    onClick={() => onStateChange(rerollBranchCandidates(state).state)}
                  >
                    {rerollRefusal === 'reroll_limit'
                      ? t.rerollLimit
                      : rerollRefusal === 'insufficient_cash'
                        ? t.rerollCashShort
                        : t.rerollCandidates(BRANCH_REROLL_COST_THB, rerollsLeft, BRANCH_REROLL_MAX_PER_DAY)}
                  </button>
                </>
              );
            })()}
            <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setHiring(false)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {training ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.trainTitle(training.name)}</h2>
            <p className="text-body">{t.trainInfo(trainingCostThb(state), TRAINING_DAYS)}</p>
            <div className="menu-pick">
              {EMPLOYEE_SKILLS.map((sk) => {
                const level = training.skills[sk.skillId as SkillId] ?? 0;
                const refusal = checkTraining(state, training.employeeId, sk.skillId);
                return (
                  <div key={sk.skillId} className="choice-card mg-pick">
                    <span className="mg-pick__text">
                      <span className="text-body mg-pick__name">{t.skillNames[sk.skillId]}</span>
                      <span className="text-label">
                        {level >= EMPLOYEE_SKILL_RANGE[1] ? t.trainMaxed : level > 0 ? t.trainLevel(level) : t.trainNone}
                      </span>
                      {refusal === 'insufficient_cash' ? <span className="text-label mg-bad">{t.trainShort}</span> : null}
                    </span>
                    <button
                      type="button"
                      className="btn mg-btn mg-btn--go mg-pick__btn"
                      disabled={refusal != null}
                      onClick={() => {
                        onStateChange(trainEmployee(state, training.employeeId, sk.skillId).state);
                        setTraining(null);
                      }}
                    >
                      {t.trainThis}
                    </button>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setTraining(null)}>
              {t.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {dutyFor ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.dutyTitle(nameOf(dutyFor))}</h2>
            <div className="menu-pick">
              {(() => {
                const units = stationUnits(state.branch);
                const names = machineNames(units);
                const stations = stationsOf(state);
                const mineNow = stationsOfPerson(state, dutyFor).map((x) => x.instanceId);
                return units.map((u) => {
                  const people = stations[u.instanceId] ?? [];
                  const mine = people.includes(dutyFor);
                  const others = people.filter((p) => p !== dutyFor).map(nameOf);
                  const need = getEquipment(u.equipmentId).operatorsPerUnit ?? 1;
                  return (
                    <button
                      key={u.instanceId}
                      type="button"
                      className={`choice-card mg-duty ${mine ? 'mg-duty--on' : ''}`}
                      aria-pressed={mine}
                      onClick={() =>
                        onStateChange(setStations(state, dutyFor, mine ? mineNow.filter((id) => id !== u.instanceId) : [...mineNow, u.instanceId]).state)
                      }
                    >
                      <span className="mg-duty__check" aria-hidden>
                        {mine ? '✓' : ''}
                      </span>
                      <span className="mg-pick__text">
                        <span className="text-body mg-pick__name">{names[u.instanceId]}</span>
                        {need > 1 ? <span className="text-label">{t.dutyNeeds(need)}</span> : null}
                        {others.length > 0 ? <span className="text-label">{others.map(t.dutyOther).join(' · ')}</span> : null}
                      </span>
                    </button>
                  );
                });
              })()}
            </div>
            <button type="button" className="btn mg-btn mg-btn--go" onClick={() => setDutyFor(null)}>
              {t.done}
            </button>
          </div>
        </div>
      ) : null}

      {firing ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.fireTitle}</h2>
            <p className="text-body">{t.fireBody(firing.name)}</p>
            <div className="mg-actions">
              <button type="button" className="btn mg-btn mg-btn--neutral" onClick={() => setFiring(null)}>
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn mg-btn mg-btn--stop"
                onClick={() => {
                  onStateChange(fireEmployee(state, firing.employeeId).state);
                  setFiring(null);
                }}
              >
                {t.fireYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
