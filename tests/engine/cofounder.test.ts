import { describe, expect, it } from 'vitest';
import {
  checkFoundCompany,
  checkHireHq,
  closeCofounderDay,
  cofounderShares,
  fireHqStaff,
  foundCompany,
  hqSalaryDueThb,
  hqStaffSalaryThb,
  ownerCashNeededThb,
  ownerShare,
  previewCorporateBoardVote,
  removeCofounderFromRole,
  type CofounderInput,
} from '../../src/engine';
import { closeHeadOfficeMorale } from '../../src/engine/headOffice';
import { dayOfDate } from '../../src/engine/calendar';
import { createNewGameState, type GameState } from '../../src/state';

function ready(): GameState {
  const s = createNewGameState(3, { traits: { FOOD: 4, SER: 3, END: 2, NEG: 0, ADM: 0 } });
  const extra = (n: number) => ({ ...structuredClone(s.branch), branchId: `branch_${n}`, shopName: `ร้าน ${n}`, manager: null });
  s.branch.manager = 'player';
  s.otherBranches = [extra(2), extra(3), extra(4), extra(5)];
  s.player = { name: 'ผู้เล่น', gender: 'male', portraitId: 'Male-01' };
  return { ...s, day: dayOfDate(0, 3, 10), cashThb: 3_000_000, progress: { level: 20, exp: 0, points: 0, milestones: [], branchesRewarded: 4 } };
}

const cof = (department: CofounderInput['department'], appearanceId: string, sharePct: number): CofounderInput => ({
  gender: appearanceId.startsWith('Male') ? 'male' : 'female',
  appearanceId,
  firstName: 'สมชาย',
  lastName: department,
  department,
  sharePct,
});

const base = { name: 'ก', capitalThb: 1_000_000, seats: 10 };

describe('co-founders (AUM2-CHG-227)', () => {
  it('buy shares at par out of the registered capital: the capital does not grow, the player pays the rest (AUM2-CHG-233)', () => {
    const s = ready();
    const list = [cof('accounting', 'Female-01', 10), cof('marketing', 'Male-02', 10)];
    const { state } = foundCompany(s, { ...base, cofounders: list });
    const co = state.company!;
    // 100,000 shares in all; each co-founder 10,000 shares = 100,000 THB; the player keeps 80,000 shares.
    expect(cofounderShares(100_000, list)).toEqual([10_000, 10_000]);
    expect(co.capitalThb).toBe(1_000_000);
    expect(state.cashThb).toBe(1_000_000);
    expect(co.shareholders.find((h) => h.holderId === 'player')!.shares).toBe(80_000);
    expect(ownerShare(co)).toBeCloseTo(0.8, 5);
    expect(co.investors!.map((i) => [i.investorId, i.archetype, i.trust, i.shares])).toEqual([
      ['cofounder_accounting', 'cofounder', 70, 10_000],
      ['cofounder_marketing', 'cofounder', 70, 10_000],
    ]);
    // The player puts in 200,000 THB less than founding alone: the co-founders paid that part of the capital.
    expect(co.ownerCashThb).toBe(foundCompany(s, base).state.company!.ownerCashThb + 200_000);
    expect(ownerCashNeededThb(s, { ...base, cofounders: list })).toBe(ownerCashNeededThb(s, base) - 200_000);
  });

  it('direct their department at level 3 on double salary and take a seat', () => {
    const { state } = foundCompany(ready(), { ...base, cofounders: [cof('accounting', 'Female-01', 5)] });
    const staff = state.company!.staff[0];
    expect(staff).toMatchObject({ department: 'accounting', level: 3, cofounderId: 'cofounder_accounting', portraitId: 'Female-01' });
    expect(hqStaffSalaryThb(staff)).toBe(90_000);
    expect(hqStaffSalaryThb({ level: 3 })).toBe(45_000);
    // A full month at month end.
    expect(hqSalaryDueThb({ ...staff, hiredDay: 0 }, dayOfDate(0, 4, 30))).toBe(90_000);
    expect(checkHireHq(state, 'nobody')).not.toBe('no_seat');
  });

  it('refuses: more than 10% each, more than 49% together, two in one department, the player character, missing names', () => {
    const s = ready();
    const check = (cofounders: CofounderInput[]) => checkFoundCompany(s, { ...base, cofounders });
    expect(check([cof('accounting', 'Female-01', 11)])).toBe('cofounders');
    expect(check([cof('accounting', 'Female-01', 10), cof('hr', 'Female-02', 10), cof('marketing', 'Female-03', 10), cof('operations', 'Female-04', 10), cof('research', 'Female-05', 10)])).toBe('cofounders');
    expect(check([cof('accounting', 'Female-01', 10), cof('hr', 'Female-02', 10), cof('marketing', 'Female-03', 10), cof('operations', 'Female-04', 10), cof('research', 'Female-05', 9)])).toBeNull();
    expect(check([cof('accounting', 'Female-01', 5), cof('accounting', 'Female-02', 5)])).toBe('cofounders');
    expect(check([cof('accounting', 'Male-01', 5)])).toBe('cofounders');
    expect(check([cof('accounting', 'Female-01', 5), cof('hr', 'Female-01', 5)])).toBe('cofounders');
    expect(check([{ ...cof('accounting', 'Female-01', 5), lastName: ' ' }])).toBe('cofounders');
  });

  it('sit on the board and vote by trust; never quit on morale; leave the post when trust reaches 0, keeping the shares', () => {
    let s = foundCompany(ready(), { ...base, cofounders: [cof('accounting', 'Female-01', 5)] }).state;
    expect(previewCorporateBoardVote(s, 'set_uplift').members.map((m) => m.investorId)).toEqual(['cofounder_accounting']);
    s.company!.staff[0].morale = 1;
    s.company!.salaryDueThb = 1;
    expect(closeHeadOfficeMorale(s, -1)).toEqual([]);
    expect(s.company!.staff).toHaveLength(1);
    s.company!.investors![0].trust = 0;
    expect(closeCofounderDay(s)).toEqual(['สมชาย accounting']);
    expect(s.company!.staff).toHaveLength(0);
    expect(s.company!.investors![0]).toMatchObject({ shares: expect.any(Number), cofounder: { department: 'accounting', leftRoleDay: s.day } });
  });

  it('the player removes a co-founder from the post (trust -20) instead of letting them go', () => {
    const s = foundCompany(ready(), { ...base, cofounders: [cof('hr', 'Female-02', 5)] }).state;
    expect(() => fireHqStaff(s, 'cofounder_hr')).toThrow('cofounder');
    const after = removeCofounderFromRole(s, 'cofounder_hr').state;
    expect(after.company!.staff).toHaveLength(0);
    expect(after.company!.investors![0].trust).toBe(50);
    expect(after.company!.shareholders.find((h) => h.holderId === 'cofounder_hr')!.shares).toBeGreaterThan(0);
  });
});
