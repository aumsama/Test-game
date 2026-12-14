import { content } from '../../content';
import { STARTUP_STEPS } from '../startupLoad';

interface StartupLoadingScreenProps {
  /** Files finished so far, out of STARTUP_STEPS. */
  done: number;
}

/** Shown before the title screen while the font and title pictures download (AUM2-CHG-103). */
export function StartupLoadingScreen({ done }: StartupLoadingScreenProps) {
  const t = content.startup;
  const percent = Math.round((Math.min(done, STARTUP_STEPS) / STARTUP_STEPS) * 100);
  return (
    <main className="screen screen--center startup-loading" aria-busy="true">
      <h1 className="startup-loading__name">{content.app.title}</h1>
      <div className="startup-loading__bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="startup-loading__fill" style={{ width: `${percent}%` }} />
      </div>
      <p className="startup-loading__text">{t.loading}</p>
    </main>
  );
}
