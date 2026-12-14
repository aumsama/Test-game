// Staff faces and names (Aum 2026-12-06): data/staff_faces.json lists the pictures in assets/staff/, and
// data/staff_names.json holds the first and last names from Aum's all_character_names.csv. The game shows the Thai
// names; the English ones are kept for a translation later.
import facesData from '../../data/staff_faces.json';
import namesData from '../../data/staff_names.json';
import type { GenderId } from './staff';

/** store = shop staff (shop uniform), office = head office staff; the two are never mixed. */
export type StaffFaceKind = 'store' | 'office';
export type NationalityId = 'thai' | 'chinese' | 'japanese' | 'korean' | 'western';

export interface StaffName {
  th: string;
  en: string;
}

export interface NationalityNames {
  first: Record<GenderId, StaffName[]>;
  last: StaffName[];
}

/** Face ids such as "Store-F-S01-06" or "Office-M-S02-03-NonAsian" (the file name without .webp). */
export const STAFF_FACES: Readonly<Record<StaffFaceKind, readonly string[]>> = { store: facesData.store, office: facesData.office };

export const STAFF_NAMES = namesData.nationalities as Record<NationalityId, NationalityNames>;

/** Names for faces without "NonAsian"; faces with it take Western names only. */
export const ASIAN_NATIONALITIES: readonly NationalityId[] = ['thai', 'chinese', 'japanese', 'korean'];

/** Gender from the face id: the letter after the kind (F or M). */
export function faceGender(faceId: string): GenderId {
  return faceId.split('-')[1] === 'F' ? 'female' : 'male';
}

export function isNonAsianFace(faceId: string): boolean {
  return faceId.endsWith('-NonAsian');
}
