import { COFOUNDER_RULES, COMPANY_SHARE_PAR_THB, HQ_DEPARTMENTS } from '../../config';
import { content } from '../../content';
import { cofounderShares, cofounderTitle, type CofounderInput } from '../../engine';
import { Portrait } from './Portrait';
import { assetUrl } from '../assetUrl';
import { SHARE_COLORS, SharePie } from './SharePie';

interface CofounderSectionProps {
  list: CofounderInput[];
  onChange: (list: CofounderInput[]) => void;
  totalShares: number;
  /** Opens the สร้างผู้ร่วมก่อตั้ง page. */
  onCreate: () => void;
}

/** Registration card for co-founders (AUM2-CHG-227): one row per co-founder, a ring chart of who holds the shares, and a button to the สร้างผู้ร่วมก่อตั้ง page (AUM2-CHG-233). */
export function CofounderSection({ list, onChange, totalShares, onCreate }: CofounderSectionProps) {
  const tc = content.company;
  const totalPct = list.reduce((s, c) => s + c.sharePct, 0);
  const shares = cofounderShares(totalShares, list);
  const moneyThb = shares.reduce((s, n) => s + n * COMPANY_SHARE_PAR_THB, 0);
  const pctLeft = COFOUNDER_RULES.totalSharePctMax - totalPct;
  const canAdd = list.length < HQ_DEPARTMENTS.length && pctLeft >= COFOUNDER_RULES.sharePctMin;
  const icon = assetUrl('ui/icons/icon_business_consultant.webp');

  return (
    <section className="info-card co-card co-card--purple">
      <h2 className="co-head">
        <span className="co-head__tile">
          <img className="co-head__icon" src={icon} alt="" aria-hidden="true" draggable={false} />
        </span>
        <span>{tc.cofTitle}</span>
      </h2>
      {list.length > 0 ? (
        <SharePie
          compact
          slices={[
            { key: 'you', label: tc.cofYou, pct: 100 - totalPct, color: SHARE_COLORS[0] },
            ...list.map((c, i) => ({ key: c.department, label: `${c.firstName} ${c.lastName}`, pct: c.sharePct, color: SHARE_COLORS[i + 1] })),
          ]}
          centerValue={`${100 - totalPct}%`}
          centerLabel={tc.cofYourShare}
          ariaLabel={tc.cofSharesAria}
        />
      ) : null}
      {list.length > 0 ? (
        <ul className="cof-list">
          {list.map((c, i) => (
            <li key={c.department} className="cof-row" style={{ borderLeftColor: SHARE_COLORS[i + 1] }}>
              <Portrait portraitId={c.appearanceId} size={44} />
              <span className="cof-row__text">
                <b>{`${c.firstName} ${c.lastName}`}</b>
                <span className="cof-row__pills">
                  <span className="co-pill co-pill--blue">{cofounderTitle(c.department)}</span>
                  <span className="cof-row__dept">{tc.cofTitleName(c.department)}</span>
                </span>
              </span>
              <span className="cof-row__side">
                <span className="co-pill co-pill--green">{tc.cofShare(c.sharePct)}</span>
                <button type="button" className="cof-remove" onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  {tc.cofRemove}
                </button>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {list.length > 0 ? <span className="co-chip">{tc.cofMoney(moneyThb, totalPct)}</span> : null}
      <button type="button" className="btn cof-add" disabled={!canAdd} onClick={onCreate}>
        {tc.cofAdd}
      </button>
    </section>
  );
}
