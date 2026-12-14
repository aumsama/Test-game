import type { MarketCategoryId, SegmentId } from '../../config';
import { content } from '../../content';
import { SegmentIcon, segmentMix } from './SegmentIcon';

/**
 * The Segment mix box of the ภาพรวม tab (AUM2-CHG-112) with a small Segment picture in front of each name
 * (AUM2-CHG-116, Aum 2026-12-01: "ทำมาแบบนี้เหมือนเดิม แค่มีไอคอนเป็นอีโมจิข้างหน้าข้อความ").
 * AUM2-CHG-198: when `onSelectSegment` is provided, every Segment row is tappable to open SegmentDetailModal.
 * `limit` shows only the largest Segments, in one column. `className` lets a screen use its own colours
 * (Location Selection uses its cream theme, Aum 2026-12-01).
 */
export function SegmentMix({
  categoryId,
  title,
  limit,
  className,
  bars = true,
  onSelectSegment,
  tapHint,
}: {
  categoryId: MarketCategoryId;
  title: string;
  limit?: number;
  className?: string;
  /** false hides the bars (Location Selection, Aum 2026-12-01: "เอาอีหลอดนี้ออกไป"). */
  bars?: boolean;
  /** Optional tap handler to inspect a Segment's profile (AUM2-CHG-198). */
  onSelectSegment?: (id: SegmentId) => void;
  /** Optional helper hint shown in the header when segments are tappable. */
  tapHint?: string;
}) {
  const t = content.marketing.overview;
  const all = segmentMix(categoryId);
  const segs = limit ? all.slice(0, limit) : all;
  const segMax = Math.max(1, ...all.map((x) => x.pct));
  return (
    <div className={className ? `mo-segs ${className}` : 'mo-segs'}>
      <div className="mo-segs__title">
        <span>{title}</span>
        {onSelectSegment && tapHint ? <small className="mo-segs__hint">{tapHint}</small> : null}
      </div>
      {bars ? (
        <div className={limit ? 'mo-segs__grid mo-segs__grid--one' : 'mo-segs__grid'}>
          {segs.map((x) =>
            onSelectSegment ? (
              <button
                key={x.id}
                type="button"
                className="mo-seg mo-seg--icon mo-seg--btn"
                onClick={() => onSelectSegment(x.id)}
              >
                <SegmentIcon id={x.id} className="mo-seg__icon" />
                <span>{t.segmentNames[x.id]}</span>
                <i>
                  <s style={{ width: `${(x.pct / segMax) * 100}%` }} />
                </i>
                <b>{x.pct}%</b>
              </button>
            ) : (
              <div key={x.id} className="mo-seg mo-seg--icon">
                <SegmentIcon id={x.id} className="mo-seg__icon" />
                <span>{t.segmentNames[x.id]}</span>
                <i>
                  <s style={{ width: `${(x.pct / segMax) * 100}%` }} />
                </i>
                <b>{x.pct}%</b>
              </div>
            ),
          )}
        </div>
      ) : onSelectSegment ? (
        <div className="mo-segs__btn-cols">
          {(limit ? [segs] : [segs.slice(0, Math.ceil(segs.length / 2)), segs.slice(Math.ceil(segs.length / 2))]).map((col, ci) => (
            <div key={ci} className="mo-segs__btn-col">
              {col.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  className="mo-seg-tap"
                  onClick={() => onSelectSegment(x.id)}
                >
                  <SegmentIcon id={x.id} className="mo-seg__icon" />
                  <span>{t.segmentNames[x.id]}</span>
                  <b>{x.pct}%</b>
                </button>
              ))}
            </div>
          ))}
        </div>
      ) : (
        // Without bars the percent sits right after the longest name of its column (Aum 2026-12-01).
        <div className="mo-segs__cols">
          {(limit ? [segs] : [segs.slice(0, Math.ceil(segs.length / 2)), segs.slice(Math.ceil(segs.length / 2))]).map((col, ci) => (
            <div key={ci} className="mo-segs__col">
              {col.map((x) => (
                <div key={x.id} className="mo-seg--row">
                  <SegmentIcon id={x.id} className="mo-seg__icon" />
                  <span>{t.segmentNames[x.id]}</span>
                  <b>{x.pct}%</b>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
