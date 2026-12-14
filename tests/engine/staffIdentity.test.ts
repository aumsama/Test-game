// Staff faces and names (Aum 2026-12-06): shop staff take store faces, head office staff take office faces; the name
// matches the face's gender, Western names only on NonAsian faces; full names never repeat; a hired person keeps theirs.
import { describe, expect, it } from 'vitest';
import { ASIAN_NATIONALITIES, faceGender, isNonAsianFace, STAFF_FACES, STAFF_NAMES, type NationalityId } from '../../src/config/staffIdentity';
import { employeeCandidates, foundCompany, hireEmployee, hqCandidates } from '../../src/engine';
import { createRng } from '../../src/engine/rng';
import { newStaffIdentity, takenIdentities, type TakenIdentities } from '../../src/engine/staffIdentity';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState } from '../../src/state';

const nationalitiesOf = (name: string, gender: 'male' | 'female'): NationalityId[] => {
  const cut = name.indexOf(' ');
  const [first, last] = [name.slice(0, cut), name.slice(cut + 1)];
  return (Object.keys(STAFF_NAMES) as NationalityId[]).filter(
    (n) => STAFF_NAMES[n].first[gender].some((x) => x.th === first) && STAFF_NAMES[n].last.some((x) => x.th === last),
  );
};

describe('staff face and name data', () => {
  it('lists exactly the pictures in art/staff/store and art/staff/office', () => {
    const onDisk = Object.keys(import.meta.glob('../../art/staff/**/*.webp'));
    const files = (kind: string) => onDisk.filter((p) => p.includes(`/staff/${kind}/`)).map((p) => p.split('/').pop()!.replace(/\.webp$/, '')).sort();
    expect([...STAFF_FACES.store].sort()).toEqual(files('store'));
    expect([...STAFF_FACES.office].sort()).toEqual(files('office'));
    expect(STAFF_FACES.store).toHaveLength(380);
    expect(STAFF_FACES.office).toHaveLength(177);
    expect(STAFF_FACES.store.every((f) => f.startsWith('Store-'))).toBe(true);
    expect(STAFF_FACES.office.every((f) => f.startsWith('Office-'))).toBe(true);
  });

  it('keeps the Thai and the English names of every nationality', () => {
    for (const n of Object.keys(STAFF_NAMES) as NationalityId[]) {
      for (const g of ['male', 'female'] as const) expect(STAFF_NAMES[n].first[g].length).toBeGreaterThan(20);
      expect(STAFF_NAMES[n].last.length).toBeGreaterThan(20);
    }
    expect(STAFF_NAMES.western.first.male.every((x) => x.th && x.en)).toBe(true);
  });
});

describe('a new person', () => {
  it('matches the face: gender from F/M, Western names only on NonAsian faces, Asian names on the others', () => {
    const taken: TakenIdentities = { names: new Set(), faces: new Set() };
    let western = 0;
    for (let i = 0; i < 2000; i++) {
      const p = newStaffIdentity(createRng(i * 7919 + 1), i % 2 ? 'store' : 'office', taken);
      expect(p.gender).toBe(faceGender(p.portraitId));
      const n = nationalitiesOf(p.name, p.gender);
      if (isNonAsianFace(p.portraitId)) {
        expect(n).toContain('western');
        western++;
      } else expect(n.some((x) => ASIAN_NATIONALITIES.includes(x))).toBe(true);
    }
    expect(western).toBeGreaterThan(0);
    // 2,000 people and not one full name twice.
    expect(taken.names.size).toBe(2000);
  });

  it('skips faces already in use while free ones remain', () => {
    const taken: TakenIdentities = { names: new Set(), faces: new Set() };
    for (let i = 0; i < STAFF_FACES.office.length; i++) newStaffIdentity(createRng(i + 11), 'office', taken);
    expect(taken.faces.size).toBe(STAFF_FACES.office.length);
  });
});

describe('candidates', () => {
  const shop = (): GameState => ({ ...createNewGameState(5, { businessTypeId: 'smoothie' }), cashThb: 100_000 });

  it('three applicants a day with store faces and three different names; the one hired keeps face and name', () => {
    const s = shop();
    const before = employeeCandidates(s);
    expect(new Set(before.map((c) => c.name)).size).toBe(3);
    expect(new Set(before.map((c) => c.portraitId)).size).toBe(3);
    const hired = hireEmployee(s, before[1].employeeId).state;
    expect(hired.branch.employees?.[0]).toMatchObject({ name: before[1].name, portraitId: before[1].portraitId });
    // The others of the morning do not change either.
    expect(employeeCandidates(hired)).toEqual(before);
    expect(takenIdentities(hired).names.has(before[1].name)).toBe(true);
  });

  it('head office applicants take office faces only', () => {
    const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
    const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
    s.branch.manager = 'player';
    s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
    const ready = { ...s, day: dayOfDate(0, 6, 20), cashThb: 2_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
    const co = foundCompany(ready, { name: 'ก', capitalThb: 1_000_000, seats: 10 }).state;
    for (const c of hqCandidates(co)) {
      expect(STAFF_FACES.office).toContain(c.portraitId);
      expect(c.gender).toBe(faceGender(c.portraitId!));
    }
  });
});
