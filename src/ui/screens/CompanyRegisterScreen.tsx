import { useState } from 'react';
import { DragSlider } from '../components/DragSlider';
import { COMPANY_CAPITAL_MIN_THB, COMPANY_CAPITAL_STEP_THB, COMPANY_SHARE_PAR_THB, OFFICE_MIN_SEATS, OFFICE_SEAT_STEP } from '../../config';
import { content } from '../../content';
import { branchIdsInOrder, branchesLosingManager, checkFoundCompany, foundCompany, ownerCashNeededThb, registrationCost, type CofounderInput } from '../../engine';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { Portrait, playerPortraitId } from '../components/Portrait';
import { assetUrl } from '../assetUrl';
import { CofounderSection } from '../components/CofounderSection';
import { CofounderCreateScreen } from './CofounderCreateScreen';

/** Company icons (Aum's icon set), this screen's and the head office departments'; icon_rent and icon_org_chart are listed by other screens. */
export const COMPANY_ICON_IMAGES: readonly string[] = [
  'business_plan',
  'budget_capital',
  'receipt_bill',
  'tax_law',
  'business_consultant',
  'accounting',
  'retail_shop',
  // Head office departments (AUM2-CHG-148): purchasing and logistics.
  'shopping_basket',
  'on_time_delivery',
  // Research department (AUM2-CHG-149).
  'research_development',
].map((n) => `ui/icons/icon_${n}.webp`);

/** Desks drawn for the head office; more seats show as one "+N" tile. */
const DESKS_SHOWN = 40;

interface CompanyRegisterScreenProps {
  state: GameState;
  onBack: () => void;
  /** Called with the state after registration. */
  onFounded: (state: GameState) => void;
}

/** The highest capital (in 100,000 steps) the cash covers together with every cost of registration. */
function capitalMaxThb(state: GameState, seats: number, cofounders: CofounderInput[]): number {
  let capital = Math.floor(state.cashThb / COMPANY_CAPITAL_STEP_THB) * COMPANY_CAPITAL_STEP_THB;
  while (capital > COMPANY_CAPITAL_MIN_THB && ownerCashNeededThb(state, { capitalThb: capital, seats, cofounders }) > state.cashThb) {
    capital -= COMPANY_CAPITAL_STEP_THB;
  }
  return Math.max(COMPANY_CAPITAL_MIN_THB, capital);
}

/** จดทะเบียนบริษัท (AUM2-CHG-143, design v4 part 2.2): name, capital, head office seats, every cost, then register. */
export function CompanyRegisterScreen({ state, onBack, onFounded }: CompanyRegisterScreenProps) {
  const tc = content.company;
  const [name, setName] = useState(state.branch.shopName ?? '');
  const [seats, setSeats] = useState(OFFICE_MIN_SEATS);
  const [capitalPick, setCapitalPick] = useState(COMPANY_CAPITAL_MIN_THB);
  const [confirm, setConfirm] = useState(false);
  const [cofounders, setCofounders] = useState<CofounderInput[]>([]);
  const [creatingCofounder, setCreatingCofounder] = useState(false);
  const capitalMax = capitalMaxThb(state, seats, cofounders);
  const capital = Math.min(capitalPick, capitalMax);
  const cost = registrationCost(state, capital, seats);
  const choice = { name, capitalThb: capital, seats, cofounders };
  const cofPct = cofounders.reduce((s, c) => s + c.sharePct, 0);
  const refusal = checkFoundCompany(state, choice);
  const ownerNeeded = ownerCashNeededThb(state, choice);
  const moreSeatsFit = ownerCashNeededThb(state, { capitalThb: capital, seats: seats + OFFICE_SEAT_STEP, cofounders }) <= state.cashThb;
  const order = branchIdsInOrder(state);
  const losing = branchesLosingManager(state).sort((a, b) => order.indexOf(a.branchId) - order.indexOf(b.branchId));

  const icon = (name: string) => assetUrl(`ui/icons/icon_${name}.webp`);
  const Head = ({ img, title }: { img: string; title: string }) => (
    <h2 className="co-head">
      <span className="co-head__tile">
        <img className="co-head__icon" src={icon(img)} alt="" aria-hidden="true" draggable={false} />
      </span>
      <span>{title}</span>
    </h2>
  );
  const shownDesks = Math.min(seats, DESKS_SHOWN);
  const cashShort = state.cashThb < ownerNeeded;
  const costRows: { img: string; label: string; thb: number }[] = [
    { img: 'tax_law', label: tc.memorandumFee, thb: cost.memorandumFeeThb },
    { img: 'tax_law', label: tc.registrationFee, thb: cost.registrationFeeThb },
    { img: 'business_consultant', label: tc.advisorFee, thb: cost.advisorFeeThb },
    { img: 'rent', label: tc.officeDeposit, thb: cost.officeDepositThb },
    { img: 'accounting', label: tc.officeEquipment, thb: cost.officeEquipmentThb },
  ];

  if (creatingCofounder) {
    return (
      <CofounderCreateScreen
        state={state}
        list={cofounders}
        totalShares={cost.shares}
        onCancel={() => setCreatingCofounder(false)}
        onAdd={(c) => {
          setCofounders([...cofounders, c]);
          setCreatingCofounder(false);
        }}
      />
    );
  }

  return (
    <div className="shell">
      <GameHeader title={tc.registerHeading} cashThb={state.cashThb} onBack={onBack} backLabel={tc.back} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame ch-frame co-frame">
          <section className="co-plaque">
            <img className="co-plaque__icon" src={icon('business_plan')} alt="" aria-hidden="true" draggable={false} />
            <div className="co-plaque__body">
              <span className="co-plaque__label">{tc.nameTitle}</span>
              <div className="co-name">
                <span>{tc.namePrefix}</span>
                <input
                  className="field-input co-name__input"
                  value={name}
                  maxLength={40}
                  placeholder={tc.namePlaceholder}
                  aria-label={tc.nameTitle}
                  onChange={(e) => setName(e.target.value)}
                />
                <span>{tc.nameSuffix}</span>
              </div>
              <div className="co-owner">
                <Portrait portraitId={playerPortraitId(state)} size={36} className="co-owner__face" />
                <span className="co-owner__name">{state.player?.name ?? ''}</span>
                <span className="co-pill co-pill--blue">{tc.ceo}</span>
                <span className="co-pill co-pill--green">{cofPct > 0 ? tc.ownPct(100 - cofPct) : tc.ownAll}</span>
              </div>
            </div>
          </section>

          <section className="info-card co-card co-card--green">
            <Head img="budget_capital" title={tc.capitalTitle} />
            <div className="co-money">{tc.baht(capital)}</div>
            <span className="co-chip">{tc.sharesLine(cost.shares, COMPANY_SHARE_PAR_THB)}</span>
            {capitalMax > COMPANY_CAPITAL_MIN_THB ? (
              <DragSlider
                min={COMPANY_CAPITAL_MIN_THB}
                max={capitalMax}
                step={COMPANY_CAPITAL_STEP_THB}
                value={capital}
                onChange={setCapitalPick}
                ariaLabel={tc.capitalTitle}
                minLabel={tc.baht(COMPANY_CAPITAL_MIN_THB)}
                maxLabel={tc.baht(capitalMax)}
                tone="green"
                valueText={tc.baht(capital)}
              />
            ) : null}
          </section>

          <CofounderSection list={cofounders} onChange={setCofounders} totalShares={cost.shares} onCreate={() => setCreatingCofounder(true)} />

          <section className="info-card co-card co-card--blue">
            <Head img="org_chart" title={tc.officeTitle} />
            <div className="co-desks" aria-hidden="true">
              {Array.from({ length: shownDesks }, (_, i) => (
                <span key={i} className="co-desk">
                  <i />
                </span>
              ))}
              {seats > shownDesks ? <span className="co-desk co-desk--more">{`+${seats - shownDesks}`}</span> : null}
            </div>
            <div className="co-seats">
              <div className="stepper">
                <button
                  type="button"
                  className="stepper__btn"
                  aria-label="−"
                  disabled={seats <= OFFICE_MIN_SEATS}
                  onClick={() => setSeats(seats - OFFICE_SEAT_STEP)}
                >
                  −
                </button>
                <span className="stepper__value co-seats__value">{tc.seats(seats)}</span>
                <button type="button" className="stepper__btn" aria-label="+" disabled={!moreSeatsFit} onClick={() => setSeats(seats + OFFICE_SEAT_STEP)}>
                  +
                </button>
              </div>
              <span className="co-rent">
                <small>{tc.rentPerMonth}</small>
                <b>{tc.baht(cost.rentPerMonthThb)}</b>
              </span>
            </div>
          </section>

          <section className="info-card co-card co-card--orange">
            <Head img="receipt_bill" title={tc.costTitle} />
            <ul className="co-receipt">
              {costRows.map((r) => (
                <li key={r.label} className="co-receipt__row">
                  <img src={icon(r.img)} alt="" aria-hidden="true" draggable={false} />
                  <span>{r.label}</span>
                  <b>{tc.baht(r.thb)}</b>
                </li>
              ))}
            </ul>
            <div className="co-stamp">
              <span>{tc.paidTotal}</span>
              <b>{tc.baht(cost.paidThb)}</b>
            </div>
            <div className="co-cash">
              <div className="co-cash__labels">
                <span>{`${tc.cashNeeded} ${tc.baht(ownerNeeded)}`}</span>
                <span>{`${tc.cashNow} ${tc.baht(state.cashThb)}`}</span>
              </div>
              <div className={`co-cash__bar ${cashShort ? 'co-cash__bar--short' : ''}`}>
                <b style={{ width: `${cashShort ? 100 : Math.max(4, (ownerNeeded / Math.max(1, state.cashThb)) * 100)}%` }} />
              </div>
            </div>
          </section>

          {losing.length > 0 ? (
            <section className="info-card co-card co-card--red">
              <Head img="retail_shop" title={tc.noManagerTitle} />
              <ul className="co-shops">
                {losing.map((b) => (
                  <li key={b.branchId} className="co-shop">
                    <img src={icon('retail_shop')} alt="" aria-hidden="true" draggable={false} />
                    <span className="co-shop__text">
                      <b>{b.shopName ?? b.branchId}</b>
                      <span className="co-pill co-pill--red">{tc.noManagerTag}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="co-line">{tc.noManagerNote}</p>
            </section>
          ) : null}
        </div>
      </main>
      <div className="form-foot co-foot">
        {refusal === 'cash' ? <p className="text-label mg-bad">{tc.cashShort}</p> : null}
        <button type="button" className="btn btn-primary" disabled={refusal != null} onClick={() => setConfirm(true)}>
          {tc.submit}
        </button>
      </div>

      {confirm ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{tc.confirmTitle(name.trim())}</h2>
            <p className="text-body">{tc.confirmBody(cost.paidThb)}</p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirm(false)}>
                {tc.confirmNo}
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setConfirm(false);
                  onFounded(foundCompany(state, choice).state);
                }}
              >
                {tc.confirmYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
