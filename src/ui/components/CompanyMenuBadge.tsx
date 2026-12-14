import { content } from '../../content';
import { companyMenuBranchCount } from '../../engine';
import type { GameState } from '../../state';
import { GameImage } from './GameImage';

/**
 * After registration the menu and price screens set the company's recipe set (AUM2-CHG-145): a small strip says how
 * many branches use it. Nothing before registration.
 */
export function CompanyMenuBadge({ state, kind }: { state: GameState; kind: 'recipe' | 'price' }) {
  const count = companyMenuBranchCount(state, state.branch.businessTypeId);
  if (count === 0) return null;
  const tc = content.company;
  const shop = content.business.cards[state.branch.businessTypeId as keyof typeof content.business.cards]?.title ?? '';
  return (
    <p className="co-menu-badge">
      <span className="co-menu-badge__icon">
        <GameImage path="ui/icons/icon_org_chart.webp" imageCode="org_chart" />
      </span>
      <span className="co-menu-badge__text">{kind === 'recipe' ? tc.menuBadgeRecipe(shop, count) : tc.menuBadgePrice(shop, count)}</span>
    </p>
  );
}
