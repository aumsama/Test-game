import { useRef, useState } from 'react';
import { COFOUNDER_RULES, COMPANY_SHARE_PAR_THB, HQ_DEPARTMENTS, type HqDepartmentId } from '../../config';
import { content } from '../../content';
import { cofounderShares, hqStaffSalaryThb, type CofounderInput } from '../../engine';
import type { GameState } from '../../state';
import { assetUrl } from '../assetUrl';
import { charactersForGender, type GenderId } from '../characters';
import { GameHeader } from '../components/GameHeader';
import { GameSelect } from '../components/GameSelect';
import { Portrait, playerPortraitId } from '../components/Portrait';
import { SHARE_COLORS, SharePie } from '../components/SharePie';

/** Picture of each head office department (the same icons as the Head Office screen). */
export const DEPT_ICONS: Record<HqDepartmentId, string> = {
  accounting: 'ui/icons/icon_accounting.webp',
  hr: 'ui/icons/icon_hiring.webp',
  marketing: 'ui/icons/icon_viral_trend.webp',
  purchasing: 'ui/icons/icon_shopping_basket.webp',
  logistics: 'ui/icons/icon_on_time_delivery.webp',
  operations: 'ui/icons/icon_retail_shop.webp',
  research: 'ui/icons/icon_research_development.webp',
};

/** Characters shown at once: 2 rows of 5; more swipe in sideways. */
const LOOKS_PER_PAGE = 10;

interface CofounderCreateScreenProps {
  state: GameState;
  list: CofounderInput[];
  totalShares: number;
  onCancel: () => void;
  onAdd: (c: CofounderInput) => void;
}

/**
 * สร้างผู้ร่วมก่อตั้ง (AUM2-CHG-233, Aum 2026-12-13): a full page like Character Create. Gender buttons, first and last
 * name on one row, characters 2 rows of 5 swiping sideways, the department in the game's drop-down, and the share
 * picker with a ring chart that follows every tap.
 */
export function CofounderCreateScreen({ state, list, totalShares, onCancel, onAdd }: CofounderCreateScreenProps) {
  const tc = content.company;
  const taken = new Set([playerPortraitId(state) ?? '', ...list.map((c) => c.appearanceId)]);
  const freeDepts = HQ_DEPARTMENTS.filter((d) => !list.some((c) => c.department === d));
  const [gender, setGender] = useState<GenderId>('female');
  const options = charactersForGender(gender).filter((o) => !taken.has(o.appearanceId));
  const [look, setLook] = useState<string>(options[0]?.appearanceId ?? '');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dept, setDept] = useState<HqDepartmentId>(freeDepts[0]);
  const pctLeft = COFOUNDER_RULES.totalSharePctMax - list.reduce((s, c) => s + c.sharePct, 0);
  const maxPct = Math.min(COFOUNDER_RULES.sharePctMax, pctLeft);
  const [pct, setPct] = useState(Math.min(5, maxPct));
  const [page, setPage] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const lookOk = options.some((o) => o.appearanceId === look);
  const draft: CofounderInput = { gender, appearanceId: look, firstName, lastName, department: dept, sharePct: pct };
  const payThb = cofounderShares(totalShares, [...list, draft]).at(-1)! * COMPANY_SHARE_PAR_THB;
  const salaryThb = hqStaffSalaryThb({ level: COFOUNDER_RULES.startLevel, cofounderId: 'x' }, state.day);
  const ready = lookOk && firstName.trim() !== '' && lastName.trim() !== '' && pct >= COFOUNDER_RULES.sharePctMin;

  const pages: (typeof options)[] = [];
  for (let i = 0; i < options.length; i += LOOKS_PER_PAGE) pages.push(options.slice(i, i + LOOKS_PER_PAGE));

  const pickGender = (g: GenderId) => {
    setGender(g);
    setLook(charactersForGender(g).find((o) => !taken.has(o.appearanceId))?.appearanceId ?? '');
    setPage(0);
    trackRef.current?.scrollTo({ left: 0 });
  };

  const draftName = `${firstName.trim()} ${lastName.trim()}`.trim() || tc.cofNewPerson;
  const youPct = 100 - list.reduce((s, c) => s + c.sharePct, 0) - pct;
  const slices = [
    { key: 'you', label: tc.cofYou, pct: youPct, color: SHARE_COLORS[0] },
    ...list.map((c, i) => ({ key: c.department, label: `${c.firstName} ${c.lastName}`, pct: c.sharePct, color: SHARE_COLORS[i + 1] })),
    { key: 'new', label: draftName, pct, color: SHARE_COLORS[list.length + 1] },
  ];

  const Head = ({ img, title }: { img: string; title: string }) => (
    <h2 className="co-head">
      <span className="co-head__tile">
        <img className="co-head__icon" src={assetUrl(`ui/icons/icon_${img}.webp`)} alt="" aria-hidden="true" draggable={false} />
      </span>
      <span>{title}</span>
    </h2>
  );

  return (
    <div className="shell">
      <GameHeader title={tc.cofModalTitle} cashThb={state.cashThb} onBack={onCancel} backLabel={tc.back} />
      <main className="shell__body shell__body--fixed shell__body--compact">
        <div className="scroll-frame ch-frame co-frame">
          <section className="info-card co-card co-card--purple">
            <Head img="business_consultant" title={tc.cofCharacter} />
            <div className="cc-gender cc-gender--picked" role="radiogroup" aria-label={tc.cofGender}>
              {(['male', 'female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={gender === g}
                  className={`cc-gender__btn cc-gender__btn--${g} ${gender === g ? 'is-on' : ''}`}
                  onClick={() => pickGender(g)}
                >
                  {g === 'male' ? tc.cofMale : tc.cofFemale}
                </button>
              ))}
            </div>
            <div className="cofc-names">
              <label className="cc-name">
                <span className="cc-name__label">{tc.cofFirstName}</span>
                <input className="cc-name__input" value={firstName} maxLength={20} autoComplete="off" onChange={(e) => setFirstName(e.target.value)} />
              </label>
              <label className="cc-name">
                <span className="cc-name__label">{tc.cofLastName}</span>
                <input className="cc-name__input" value={lastName} maxLength={20} autoComplete="off" onChange={(e) => setLastName(e.target.value)} />
              </label>
            </div>
            <div className={`cofc-looks cofc-looks--${gender}`}>
              <div
                className="cofc-track"
                ref={trackRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  setPage(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
                }}
              >
                {pages.map((p, i) => (
                  <div key={i} className="cofc-page">
                    {p.map((o) => (
                      <button
                        key={o.appearanceId}
                        type="button"
                        className={`cofc-look ${look === o.appearanceId ? 'cofc-look--on' : ''}`}
                        aria-pressed={look === o.appearanceId}
                        onClick={() => setLook(o.appearanceId)}
                      >
                        <Portrait portraitId={o.appearanceId} size={58} />
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {pages.length > 1 ? (
                <div className="cofc-dots" aria-label={tc.cofPageOf(page + 1, pages.length)}>
                  {pages.map((_, i) => (
                    <i key={i} className={i === page ? 'is-on' : ''} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>

          <section className="info-card co-card co-card--blue">
            <Head img="org_chart" title={tc.cofDepartment} />
            <GameSelect
              value={dept}
              ariaLabel={tc.cofDepartment}
              options={freeDepts.map((d) => ({ value: d, label: tc.departments[d], sub: tc.cofTitleFull(d), icon: assetUrl(DEPT_ICONS[d]) }))}
              onChange={setDept}
            />
          </section>

          <section className="info-card co-card co-card--green">
            <Head img="budget_capital" title={tc.cofSharePick} />
            <SharePie slices={slices} centerValue={`${pct}%`} centerLabel={draftName === tc.cofNewPerson ? tc.cofNewPerson : firstName.trim()} ariaLabel={tc.cofSharesAria}>
              <div className="stepper cofc-stepper">
                <button type="button" className="stepper__btn" aria-label="−" disabled={pct <= COFOUNDER_RULES.sharePctMin} onClick={() => setPct(pct - 1)}>
                  −
                </button>
                <span className="stepper__value co-seats__value">{`${pct}%`}</span>
                <button type="button" className="stepper__btn" aria-label="+" disabled={pct >= maxPct} onClick={() => setPct(pct + 1)}>
                  +
                </button>
              </div>
              <span className="cofc-money__tile">
                <small>{tc.cofPaysLabel}</small>
                <b>{tc.baht(payThb)}</b>
              </span>
              <span className="cofc-money__tile cofc-money__tile--pay">
                <small>{tc.cofSalaryLabel}</small>
                <b>{tc.baht(salaryThb)}</b>
              </span>
            </SharePie>
          </section>
        </div>
      </main>
      <div className="form-foot co-foot">
        <div className="footer-row cofc-foot">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            {tc.cofCancel}
          </button>
          <button type="button" className="btn btn-primary" disabled={!ready} onClick={() => onAdd({ ...draft, firstName: firstName.trim(), lastName: lastName.trim() })}>
            {tc.cofConfirm}
          </button>
        </div>
      </div>
    </div>
  );
}
