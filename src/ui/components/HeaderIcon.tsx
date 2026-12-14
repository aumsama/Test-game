import { useState } from 'react';
import { assetUrl } from '../assetUrl';

/**
 * A Header icon (AUM2-CHG-113, pictures AUM2-CHG-114): a picture from Aum's icon set in assets/ui/icons/; the emoji
 * shows only if the picture fails to load. New icon files must also be added to GAME_IMAGES in imageManifest.ts.
 */
export type HeaderIconName =
  | 'date'
  | 'time'
  | 'weather_sunny'
  | 'weather_normal'
  | 'weather_drizzle'
  | 'weather_thunderstorm'
  | 'weather_heavy_rain'
  | 'weather_typhoon'
  | 'weather_hail'
  | 'weather_fog'
  | 'weather_dust'
  | 'weather_hot'
  | 'weather_cold'
  | 'weather_storm'
  | 'weather_smog'
  | 'debt'
  | 'assets'
  | 'wallet';

const missing = new Set<HeaderIconName>();

/** Which picture of Aum's icon set each Header slot uses (Aum, 2026-12-01). */
const HEADER_ICON_FILES: Record<HeaderIconName, string> = {
  date: 'festival_holiday',
  time: 'time_management',
  // One picture per weather type, from Aum's weather sheet (2026-12-03, AUM2-CHG-140; six more AUM2-CHG-141).
  weather_sunny: 'wx_sunny',
  weather_normal: 'wx_normal',
  weather_drizzle: 'wx_drizzle',
  weather_thunderstorm: 'wx_thunderstorm',
  weather_heavy_rain: 'wx_heavy_rain',
  weather_typhoon: 'wx_typhoon',
  weather_hail: 'wx_hail',
  weather_fog: 'wx_fog',
  weather_dust: 'wx_dust',
  weather_hot: 'wx_hot',
  weather_cold: 'wx_cold',
  weather_storm: 'wx_storm',
  weather_smog: 'wx_smog',
  debt: 'loan',
  assets: 'retail_shop',
  wallet: 'cash_and_coins',
};

export const HEADER_ICON_IMAGES: readonly string[] = [...new Set(Object.values(HEADER_ICON_FILES))].map((f) => `ui/icons/icon_${f}.webp`);

export function headerIconPath(name: HeaderIconName): string {
  return `ui/icons/icon_${HEADER_ICON_FILES[name]}.webp`;
}

export function HeaderIcon({ name, emoji, className }: { name: HeaderIconName; emoji: string; className: string }) {
  const [failed, setFailed] = useState(missing.has(name));
  if (failed) {
    return (
      <span className={className} aria-hidden="true">
        {emoji}
      </span>
    );
  }
  return (
    <img
      className={`${className} ${className}--img`}
      src={assetUrl(headerIconPath(name))}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => {
        missing.add(name);
        setFailed(true);
      }}
    />
  );
}
