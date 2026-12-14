import { useState } from 'react';
import { BUSINESS_IDS, type TrafficTier } from '../../config';
import { assetUrl } from '../assetUrl';

/**
 * Shop logos from Aum's 2026-12-06 picture set (AUM2-CHG-162): one logo per business and Traffic Tier
 * (low = budget, medium = standard, high = gold), resized to 256 px into assets/ui/logos/. The ribbon on the logo is
 * left empty on purpose; the shop name stays where it was. Logos of businesses not in the game yet are kept in
 * collab/assets-spare/logos/. Reads BUSINESS_IDS dynamically so new/DLC businesses need no hardcoded list (AUM2-CHG-194).
 */
const TIERS: readonly TrafficTier[] = ['low', 'medium', 'high'];

const logoPath = (businessTypeId: string, tier: TrafficTier) => `ui/logos/${businessTypeId}_${tier}.webp`;

export const SHOP_LOGO_IMAGES: readonly string[] = BUSINESS_IDS.flatMap((b) => TIERS.map((t) => logoPath(b, t)));

const missing = new Set<string>();

/** The logo of a business at a Traffic Tier; an empty frame of the same size when there is none. */
export function ShopLogo({ businessTypeId, tier, className }: { businessTypeId: string; tier: TrafficTier | undefined; className: string }) {
  const path = logoPath(businessTypeId, tier ?? 'low');
  const [failed, setFailed] = useState(missing.has(path) || !(SHOP_LOGO_IMAGES as readonly string[]).includes(path));
  if (failed) return <span className={className} aria-hidden="true" />;
  return (
    <img
      className={className}
      src={assetUrl(path)}
      alt=""
      aria-hidden="true"
      draggable={false}
      onError={() => {
        missing.add(path);
        setFailed(true);
      }}
    />
  );
}
