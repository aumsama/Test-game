import { content } from '../../content';
import { readHallOfFame, type ExitVictoryRecord } from '../../state';

interface ExitVictoryScreenProps {
  record: ExitVictoryRecord;
  onFinishToHallOfFame: () => void;
  onRevertAndContinue: () => void;
}

/** Celebratory Exit Victory (100% Company Sale) & Hall of Fame summary screen (AUM2-CHG-210). */
export function ExitVictoryScreen({
  record,
  onFinishToHallOfFame,
  onRevertAndContinue,
}: ExitVictoryScreenProps) {
  const ts = content.setExit;
  const hallCount = readHallOfFame().length;
  const companyDisplay = record.ticker ? `${record.companyName} (${record.ticker})` : record.companyName;

  return (
    <main className="screen screen--fixed screen--compact sexit-victory-screen">
      <div className="scroll-frame fin-frame">
        <section className="sexit-victory-banner">
            <span className="sexit-victory-banner__sub">{ts.victorySubtitle}</span>
            <h1 className="sexit-victory-banner__company">{companyDisplay}</h1>
            <span className="sexit-victory-banner__rank">{ts.victoryRankName[record.rankId]}</span>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title sexit-hero-band">{ts.victoryHeading}</h2>
            <div className="sexit-payout-box">
              <span className="sexit-payout-box__label">{ts.victoryPayoutLabel}</span>
              <b className="sexit-payout-box__val">{ts.baht(record.founderPayoutThb)}</b>
            </div>
          </section>

          <section className="info-card fin-card">
            <h2 className="info-card__title fin-title">{ts.victorySummaryTitle}</h2>
            <ul className="sum-list">
              <li className="sum-row">
                <span>{ts.victoryCompanyRow}</span>
                <b>{companyDisplay}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryTierRow}</span>
                <b>{ts.exitTierName[record.listingTier]}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryGrossRow}</span>
                <b className="fin-hl">{ts.baht(record.grossSalePriceThb)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryMultipleRow}</span>
                <b>{ts.victoryMultipleVal(record.exitMultiple, record.negBonusPct)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryDebtRow}</span>
                <b>−{ts.baht(record.debtSettledThb)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.exitFounderShareRow(record.founderSharePct)}</span>
                <b className="fin-good">{ts.baht(record.founderPayoutThb)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryOwnedBranchesRow}</span>
                <b>{ts.victoryBranchesVal(record.ownedBranches)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryManagedBranchesRow}</span>
                <b>{ts.victoryBranchesVal(record.managedBranches)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryBrandsRow}</span>
                <b>{ts.victoryBrandsVal(record.subBrandCount)}</b>
              </li>
              <li className="sum-row">
                <span>{ts.victoryDaysRow}</span>
                <b>{ts.victoryDaysVal(record.day)}</b>
              </li>
            </ul>
            {hallCount > 0 ? <div className="fin-date">{ts.victoryHallCount(hallCount)}</div> : null}
          </section>

          <div className="rma-modal-actions">
            <button type="button" className="rma-btn-green" onClick={onFinishToHallOfFame}>
              {ts.victoryFinishBtn}
            </button>
          <button type="button" className="sexit-btn-blue" onClick={onRevertAndContinue}>
            {ts.victoryContinueBtn}
          </button>
        </div>
      </div>
    </main>
  );
}
