// Investor archetypes, perks, board missions, trust deltas and pitch dialogues (AUM2-CHG-184).
import investorsData from '../../data/investors.json';

export type InvestorArchetypeId =
  | 'dividend'
  | 'growth'
  | 'conservative'
  | 'brand'
  | 'supply_chain'
  | 'digital'
  | 'vc'
  | 'people'
  /** A co-founder (AUM2-CHG-227): no perk, no board mission, never offered. */
  | 'cofounder';

export interface BoardMissionDef {
  type: string;
  titleTh: string;
}

export interface InvestorArchetypeDef {
  id: InvestorArchetypeId;
  nameTh: string;
  perkLabelTh: string;
  pitches: readonly string[];
  missions: readonly BoardMissionDef[];
}

export const INVESTOR_RULES = investorsData.rules;
export const INVESTOR_TRUST_DELTAS = investorsData.trustDeltas;
export const INVESTOR_ARCHETYPES: readonly InvestorArchetypeDef[] = investorsData.archetypes as unknown as InvestorArchetypeDef[];
export const INVESTOR_ARCHETYPE_IDS: readonly InvestorArchetypeId[] = INVESTOR_ARCHETYPES.map((a) => a.id);

const BY_ID = new Map<InvestorArchetypeId, InvestorArchetypeDef>(INVESTOR_ARCHETYPES.map((a) => [a.id, a]));

const COFOUNDER_ARCHETYPE: InvestorArchetypeDef = { id: 'cofounder', nameTh: 'ผู้ร่วมก่อตั้ง', perkLabelTh: '', pitches: [], missions: [] };

export function investorArchetypeOf(id: InvestorArchetypeId): InvestorArchetypeDef {
  return BY_ID.get(id) ?? COFOUNDER_ARCHETYPE;
}

export function boardMissionDefOf(missionType: string): BoardMissionDef | undefined {
  for (const a of INVESTOR_ARCHETYPES) {
    const found = a.missions.find((m) => m.type === missionType);
    if (found) return found;
  }
  return undefined;
}
