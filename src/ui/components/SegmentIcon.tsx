import { useState } from 'react';
import { SEGMENT_COMPOSITION_PCT, SEGMENT_IDS, type MarketCategoryId, type SegmentId } from '../../config';
import { assetUrl } from '../assetUrl';

/**
 * A small picture of a customer Segment (AUM2-CHG-116), cut from Aum's Segment picture sheet into
 * assets/ui/segments/segment_<SegmentId>.webp. It is shown like an emoji in front of the Segment name;
 * if the picture fails to load nothing is shown and the name stays.
 */
export const SEGMENT_ICON_IMAGES: readonly string[] = SEGMENT_IDS.map((id) => `ui/segments/segment_${id}.webp`);

const missing = new Set<SegmentId>();

export function SegmentIcon({ id, className }: { id: SegmentId; className: string }) {
  const [failed, setFailed] = useState(missing.has(id));
  if (failed) return null;
  return (
    <img
      className={className}
      src={assetUrl(`ui/segments/segment_${id}.webp`)}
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

/** The 12 Segments of a Market Category with their share in percent, largest first (file 06 §17). */
export function segmentMix(categoryId: MarketCategoryId): { id: SegmentId; pct: number }[] {
  return SEGMENT_IDS.map((id, i) => ({ id, pct: SEGMENT_COMPOSITION_PCT[categoryId][i] })).sort((a, b) => b.pct - a.pct);
}
