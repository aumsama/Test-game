import { content } from '../../content';
import type { CorporateBoardVotePreview, CorporateVoteKind } from '../../engine';
import type { GameState } from '../../state';

interface BoardVoteBoxProps {
  state: GameState;
  kind: CorporateVoteKind;
  preview: CorporateBoardVotePreview;
}

/**
 * Board vote by headcount (AUM2-CHG-226): before the vote each member's chance of yes and the chance the vote
 * passes; on the day of a vote, who voted yes or no and the result.
 */
export function BoardVoteBox({ state, kind, preview }: BoardVoteBoxProps) {
  const ts = content.setExit;
  const last = state.company?.boardVotes?.last;
  const result = last && last.kind === kind && last.day === state.day ? last : null;
  const voteOf = new Map(result?.votes.map((v) => [v.investorId, v.vote]) ?? []);

  return (
    <div className="rma-filter-group">
      <span className="rma-filter-label">{ts.boardTitle}</span>
      {result && result.memberCount > 0 ? (
        <div className={result.passed ? 'rma-ok-box' : 'rma-err-box'}>
          {result.passed
            ? ts.boardResultPass(result.yesCount, result.memberCount)
            : ts.boardResultFail(result.yesCount, result.memberCount, preview.waitDaysLeft)}
        </div>
      ) : null}
      {preview.autoPass ? (
        <div className="rma-ok-box">{ts.boardSoleOwner}</div>
      ) : (
        <>
          {!result ? (
            <div className={preview.passChancePct >= 50 ? 'rma-ok-box' : 'rma-warn-box'}>
              {ts.boardPassChance(preview.passChancePct)}
            </div>
          ) : null}
          {preview.members.map((m) => {
            const vote = voteOf.get(m.investorId);
            return (
              <div key={m.investorId} className="rma-vote-row">
                <div className="rma-vote-row__top">
                  <span className="rma-vote-row__name">{m.investorName}</span>
                  {vote ? (
                    <span className={`rma-vote-tag ${vote === 'yes' ? 'rma-vote-tag--yes' : 'rma-vote-tag--no'}`}>
                      {vote === 'yes' ? ts.boardYes : ts.boardNo}
                    </span>
                  ) : (
                    <span className={`rma-vote-tag ${m.chancePct >= 50 ? 'rma-vote-tag--yes' : 'rma-vote-tag--no'}`}>
                      {ts.boardChance(m.chancePct)}
                    </span>
                  )}
                </div>
                <span className="rma-vote-row__reason">{ts.voteReason[m.reasonCode]}</span>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}
