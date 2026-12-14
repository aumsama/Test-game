import { createPortal } from 'react-dom';
import { content } from '../../content';

/** Used only when the player explicitly navigates away with unsaved menu or price edits. */
export function UnsavedMenuDialog({ onStay, onDiscard }: { onStay: () => void; onDiscard: () => void }) {
  const t = content.menu;
  return createPortal(
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t.unsavedTitle}>
      <div className="modal-card">
        <h2 className="text-heading">{t.unsavedTitle}</h2>
        <p className="text-body">{t.unsavedLeaveNote}</p>
        <div className="menu-unlock__actions unsaved-menu-actions">
          <button type="button" className="btn btn-primary" autoFocus onClick={onStay}>{t.stayEditing}</button>
          <button type="button" className="btn btn-secondary" onClick={onDiscard}>{t.discardAndLeave}</button>
        </div>
      </div>
    </div>,
    document.querySelector('.app-frame') ?? document.body,
  );
}
