// Who a new person is (Aum 2026-12-06): a face from the right set (shop staff or head office), a gender that matches
// the face, and a full name that matches both. Western names go only on "NonAsian" faces; the other faces take Thai,
// Chinese, Japanese or Korean names. First and last names are drawn separately from the same nationality, and no two
// people in the career share a full name. Faces already in use are skipped while free ones remain.
import { ASIAN_NATIONALITIES, faceGender, isNonAsianFace, STAFF_FACES, STAFF_NAMES, type NationalityId, type StaffFaceKind } from '../config/staffIdentity';
import type { GenderId } from '../config/staff';
import type { GameState } from '../state';
import { allBranches } from './branches';
import type { Rng } from './rng';

export interface StaffIdentity {
  name: string;
  gender: GenderId;
  /** Face id; also the picture name in assets/staff/<kind>/. */
  portraitId: string;
}

/** Names and faces in use: every employee at every branch, those waiting for a branch, head office staff, the player. */
export interface TakenIdentities {
  names: Set<string>;
  faces: Set<string>;
}

/** Everyone in the career by id, so a candidate already hired keeps the face and name they were hired with. */
export function peopleById(state: GameState): Map<string, StaffIdentity> {
  const out = new Map<string, StaffIdentity>();
  for (const b of allBranches(state)) b.employees?.forEach((e) => out.set(e.employeeId, e));
  state.waitingStaff?.forEach((e) => out.set(e.employeeId, e));
  state.company?.staff.forEach((s) => s.portraitId && out.set(s.staffId, { name: s.name, gender: s.gender, portraitId: s.portraitId }));
  return out;
}

export function takenIdentities(state: GameState): TakenIdentities {
  const names = new Set<string>();
  const faces = new Set<string>();
  const add = (p: { name: string; portraitId?: string }) => {
    names.add(p.name);
    if (p.portraitId) faces.add(p.portraitId);
  };
  for (const b of allBranches(state)) b.employees?.forEach(add);
  state.waitingStaff?.forEach(add);
  state.company?.staff.forEach(add);
  state.company?.investors?.forEach(add);
  if (state.player) names.add(state.player.name);
  return { names, faces };
}

const pick = <T>(rng: Rng, list: readonly T[]): T => list[rng.int(0, list.length - 1)];

/** Asian nationality, weighted by how many first names of that gender the list has (Thai is the biggest share). */
function asianNationality(rng: Rng, gender: GenderId): NationalityId {
  const sizes = ASIAN_NATIONALITIES.map((n) => STAFF_NAMES[n].first[gender].length);
  let roll = rng.int(0, sizes.reduce((a, b) => a + b, 0) - 1);
  for (let i = 0; i < sizes.length; i++) {
    if (roll < sizes[i]) return ASIAN_NATIONALITIES[i];
    roll -= sizes[i];
  }
  return ASIAN_NATIONALITIES[0];
}

/** Tries before a name is allowed to repeat (only if nearly every name of a nationality is taken). */
const NAME_TRIES = 200;
/** Tries before the first free face in list order is used (every face may be in use in a very big company). */
const FACE_TRIES = 400;

/**
 * A new person for the given face set. Adds the chosen name and face to `taken`, so a batch of candidates made in a
 * row never repeats a name or a face.
 */
export function newStaffIdentity(rng: Rng, kind: StaffFaceKind, taken: TakenIdentities): StaffIdentity {
  // Re-roll a face in use instead of picking from the free ones by position, so a face or name taken later (a
  // candidate hired) does not change the other candidates of the same morning.
  const all = STAFF_FACES[kind];
  let portraitId = pick(rng, all);
  for (let i = 0; i < FACE_TRIES && taken.faces.has(portraitId); i++) portraitId = pick(rng, all);
  if (taken.faces.has(portraitId)) portraitId = all.find((f) => !taken.faces.has(f)) ?? portraitId;
  const gender = faceGender(portraitId);
  const nationality = isNonAsianFace(portraitId) ? 'western' : asianNationality(rng, gender);
  const pool = STAFF_NAMES[nationality];
  let name = '';
  for (let i = 0; i < NAME_TRIES; i++) {
    name = `${pick(rng, pool.first[gender]).th} ${pick(rng, pool.last).th}`;
    if (!taken.names.has(name)) break;
  }
  taken.names.add(name);
  taken.faces.add(portraitId);
  return { name, gender, portraitId };
}
