import { describe, expect, it } from 'vitest';
import { marketEntryRefusal, setBranchRecipe, visitMarket } from '../../src/engine';
import { createNewGameState } from '../../src/state';

function withRecipe() {
  return setBranchRecipe(
    createNewGameState(7),
    'pork_skewer_set',
    { pork_meat: 'pork_belly', sticky_rice: 'sticky_rice_plain', pork_marinade: 'marinade_basic' },
    { boxResourceId: 'packaging_box_foam_t1', bagResourceId: 'packaging_bag_thin_plastic_t1' },
  ).state;
}

describe('ตลาด tab entry (AUM2-CHG-100)', () => {
  it('needs at least one saved recipe', () => {
    expect(marketEntryRefusal(createNewGameState(7))).toBe('no_recipe');
    expect(marketEntryRefusal(withRecipe())).toBeNull();
  });

  it('can be entered at any hour of the day before the shop opens', () => {
    expect(marketEntryRefusal({ ...withRecipe(), hour: 23 })).toBeNull();
    expect(marketEntryRefusal({ ...withRecipe(), hour: 22 })).toBeNull();
  });

  it('charges no game time on entering', () => {
    const s = withRecipe();
    expect(visitMarket(s).state.hour).toBe(s.hour ?? 5);
  });
});
