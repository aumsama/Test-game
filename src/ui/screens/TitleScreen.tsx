import { useState } from 'react';
import { content } from '../../content';
import { assetUrl } from '../assetUrl';

interface TitleScreenProps {
  /** A valid save exists, so เล่นต่อ is enabled. */
  canContinue: boolean;
  /** Any save exists (valid or damaged), so เกมใหม่ asks before deleting it. */
  hasSave: boolean;
  saveCorrupt: boolean;
  onNewGame: () => void;
  onContinue: () => void;
}

// First screen of the player flow (file 04 New Game Setup, Save System).
export function TitleScreen({ canContinue, hasSave, saveCorrupt, onNewGame, onContinue }: TitleScreenProps) {
  const t = content;
  const [confirming, setConfirming] = useState(false);
  return (
    <main className="screen screen--center screen--title">
      <img className="title-cover" src={assetUrl('scenes/title_cover.webp')} alt="" draggable={false} />
      <h1 className="title-brand">
        <img className="title-brand__logo" src={assetUrl('ui/game_logo.webp')} alt={t.app.title} draggable={false} />
      </h1>
      <div className="stack">
        <button type="button" className="btn btn-primary" onClick={() => (hasSave ? setConfirming(true) : onNewGame())}>
          {t.title.newGame}
        </button>
        <button type="button" className="btn btn-secondary" disabled={!canContinue} onClick={onContinue}>
          {t.title.continue}
        </button>
        {saveCorrupt ? <p className="cart-notice title-notice">{t.title.saveCorrupt}</p> : null}
      </div>

      {confirming ? (
        <div className="modal-backdrop" role="dialog" aria-modal>
          <div className="modal-card">
            <h2 className="text-heading">{t.title.confirmNewTitle}</h2>
            <p className="text-body">{t.title.confirmNewBody}</p>
            <div className="footer-row">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>
                {t.title.confirmNewCancel}
              </button>
              <button type="button" className="btn btn-primary" onClick={onNewGame}>
                {t.title.confirmNewYes}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
