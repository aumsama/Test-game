import { useLayoutEffect, useRef, useState } from 'react';
import { DEFAULT_SHOP_SIZE_SQM, SHOP_THEME_IDS, productionFamiliesOf, type ShopThemeId } from '../../config';
import { content } from '../../content';
import {
  changeShopTheme,
  checkShopThemeChange,
  currentShopThemeId,
  themeChangeCostThb,
} from '../../engine';
import { decorationPointsOf, placementSurface, shopCounters, shopGridBySize } from '../../engine/tablePlacement';
import type { GameState } from '../../state';
import { GameHeader } from '../components/GameHeader';
import { ShopScene } from '../components/ShopScene';
import { paintThemePreview } from '../shopLayout/scene';

interface DecorationModeScreenProps {
  state: GameState;
  focusCooking?: boolean;
  onStateChange: (next: GameState) => void;
  onExit: () => void;
}

function ThemePreviewCanvas({ themeId, shopSizeSqm }: { themeId: ShopThemeId; shopSizeSqm: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    paintThemePreview(ctx, el.width, el.height, themeId, shopGridBySize(shopSizeSqm));
  }, [themeId, shopSizeSqm]);
  return <canvas ref={canvas} width={336} height={240} aria-hidden="true" />;
}

/** Decoration Mode shares the shop view and adds the placement controls. */
export function DecorationModeScreen({ state, focusCooking, onStateChange, onExit }: DecorationModeScreenProps) {
  const t = content.equipment;
  const [themeOpen, setThemeOpen] = useState(false);
  const [themePick, setThemePick] = useState<ShopThemeId | null>(null);
  const themeNow = currentShopThemeId(state);
  const shopSizeSqm = state.branch.marketArea?.shopSizeSqm ?? DEFAULT_SHOP_SIZE_SQM;
  const themeRefusal = themePick ? checkShopThemeChange(state, themePick) : null;
  const singleThemeOnly = SHOP_THEME_IDS.length <= 1;
  const families: readonly string[] = productionFamiliesOf(state.branch.businessTypeId);
  const cookingPoint = focusCooking
    ? decorationPointsOf(state.branch).find((point) => point.families.some((family) => families.includes(family)))
    : undefined;
  const surface = cookingPoint ? placementSurface(cookingPoint) : undefined;
  const initialCategory = surface === 'counter' && shopCounters(state.branch).length === 0 ? 'structure' : surface;

  const closeTheme = () => {
    setThemeOpen(false);
    setThemePick(null);
  };

  const confirmTheme = () => {
    if (!themePick || themeRefusal) return;
    onStateChange(changeShopTheme(state, themePick).state);
    closeTheme();
  };

  return (
    <div className="shell">
      <GameHeader title={t.decorationHeading} cashThb={state.cashThb} onBack={onExit} backLabel={t.exitDecoration} />
      <main className="shell__body shell__body--scene">
        <ShopScene
          state={state}
          interactive
          initialCategory={initialCategory}
          onRoomChange={onStateChange}
          onOpenTheme={() => setThemeOpen(true)}
          themeOpen={themeOpen}
        />

        {themeOpen ? (
          <section className="model-sheet" aria-label={t.themeSheetTitle}>
            <div className="model-sheet__head">
              <h2 className="model-sheet__title">{t.themeSheetTitle}</h2>
              <button type="button" className="model-sheet__close" onClick={closeTheme}>
                {t.cancel}
              </button>
            </div>
            {singleThemeOnly ? null : <p className="model-sheet__note">{t.themeCostNote(t.baht(themeChangeCostThb(state)))}</p>}
            <div className="model-sheet__list">
              {SHOP_THEME_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  className={`model-card ${singleThemeOnly ? 'model-card--single' : ''} ${themePick === id ? 'model-card--selected' : ''}`}
                  onClick={() => setThemePick(id === themeNow ? null : id)}
                >
                  <span className="model-card__img model-card__img--theme">
                    <ThemePreviewCanvas themeId={id} shopSizeSqm={shopSizeSqm} />
                  </span>
                  <span className="model-card__name">{t.themeNames[id]}</span>
                  <span className="model-card__price">{id === themeNow ? t.themeInUse : t.baht(themeChangeCostThb(state))}</span>
                </button>
              ))}
            </div>
            {themeRefusal === 'insufficient_cash' ? <p className="model-sheet__error">{t.refusal.insufficient_cash}</p> : null}
            {!singleThemeOnly ? (
              <button type="button" className="btn btn-primary" disabled={!themePick || themeRefusal != null} onClick={confirmTheme}>
                {themePick ? t.themeConfirm(t.themeNames[themePick], t.baht(themeChangeCostThb(state))) : t.themeSheetTitle}
              </button>
            ) : null}
          </section>
        ) : null}

      </main>
    </div>
  );
}
