import { DEFAULT_SHOP_SIZE_SQM, shopSceneFileFor, type ShopThemeId } from '../../config';
import type { GameState } from '../../state';
import { AngledShopScene } from '../shopLayout/AngledShopScene';

export function shopSceneFile(state: GameState, themeId: ShopThemeId): string {
  return shopSceneFileFor(themeId, state.branch.marketArea?.shopSizeSqm ?? DEFAULT_SHOP_SIZE_SQM);
}

export interface ShopSceneProps {
  state: GameState;
  interactive: boolean;
  showItems?: boolean;
  initialCategory?: 'structure' | 'counter' | 'floor' | 'wall';
  onRoomChange?: (state: GameState) => void;
  onOpenTheme?: () => void;
  themeOpen?: boolean;
}

export function ShopScene(props: ShopSceneProps) {
  return <AngledShopScene key={props.state.branch.branchId} {...props} />;
}
