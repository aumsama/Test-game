// Central DLC & Feature Gate registry (AUM2-CHG-194, Aum 2026-12-09).
// Any business, product, equipment, theme, event, or feature without a `dlcId` belongs to the base game.
// Paid packs live in data/dlcs.json with per-pack visibility ('hidden' while in development, 'locked' when published).
import dlcsData from '../../data/dlcs.json';

/** How an unowned DLC pack appears in menus/screens: 'hidden' omits it completely; 'locked' previews it with a lock badge. */
export type DlcVisibility = 'hidden' | 'locked';

export interface DlcStoreProductIds {
  readonly android?: string;
  readonly ios?: string;
}

export interface DlcPackDef {
  readonly dlcId: string;
  readonly nameTh: string;
  readonly descriptionTh: string;
  readonly visibility: DlcVisibility;
  /** Play Store / App Store IAP identifiers for mobile packaging. */
  readonly storeProductIds?: DlcStoreProductIds;
  /** Major system/feature IDs unlocked by this pack (e.g. 'franchise_mode', 'central_factory'). */
  readonly features?: readonly string[];
  /** Optional asset/atlas group name so future DLC textures can load only when owned. */
  readonly assetGroup?: string;
}

interface DlcsFile {
  schemaVersion: number;
  packs: DlcPackDef[];
}

export const DLC_LIST: readonly DlcPackDef[] = (dlcsData as DlcsFile).packs;

export const DLC_IDS: readonly string[] = DLC_LIST.map((p) => p.dlcId);

export const DLC_PACKS: Readonly<Record<string, DlcPackDef>> = Object.fromEntries(DLC_LIST.map((p) => [p.dlcId, p]));

/** Map from gated featureId -> dlcId that unlocks it (empty when a feature belongs to the base game). */
export const FEATURE_DLC_MAP: Readonly<Record<string, string>> = Object.fromEntries(
  DLC_LIST.flatMap((p) => (p.features ?? []).map((featureId) => [featureId, p.dlcId])),
);

export function getDlcPack(dlcId: string, packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS): DlcPackDef | undefined {
  return packs[dlcId];
}

/** Return the dlcId gating a featureId, or null when the feature belongs to the base game. */
export function dlcIdForFeature(featureId: string, packs: Readonly<Record<string, DlcPackDef>> = DLC_PACKS): string | null {
  if (packs === DLC_PACKS) return FEATURE_DLC_MAP[featureId] ?? null;
  for (const pack of Object.values(packs)) {
    if (pack.features?.includes(featureId)) return pack.dlcId;
  }
  return null;
}
