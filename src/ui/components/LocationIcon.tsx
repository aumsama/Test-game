import { useState } from 'react';
import type { MarketCategoryId } from '../../config';
import { assetUrl } from '../assetUrl';

/**
 * Pictures of the Market Categories in Location Selection (the Traffic Tier pictures were replaced by shop logos, AUM2-CHG-162) (AUM2-CHG-116), cut from Aum's
 * sheets into assets/ui/locations/. If a picture fails to load, an empty
 * space of the same size keeps the names in line. ย่านท่องเที่ยว, อุตสาหกรรม and ชุมชน were recut from Aum's new
 * pictures (2026-12-01).
 */
type LocationIconName = MarketCategoryId;

const FILES: Record<LocationIconName, string> = {
  education: 'category_education',
  commercial: 'category_commercial',
  industrial: 'category_industrial',
  tourism: 'category_tourism',
  community: 'category_community',
};

export const LOCATION_ICON_IMAGES: readonly string[] = Object.values(FILES).map((f) => `ui/locations/${f}.webp`);

const missing = new Set<string>();

export function LocationIcon({ id, className }: { id: MarketCategoryId; className: string }) {
  const [failed, setFailed] = useState(missing.has(id));
  const file = (FILES as Record<string, string | undefined>)[id];
  if (!file || failed) return <span className={className} aria-hidden="true" />;
  return (
    <img
      className={className}
      src={assetUrl(`ui/locations/${file}.webp`)}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => {
        missing.add(id);
        setFailed(true);
      }}
    />
  );
}
