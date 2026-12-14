/**
 * Every picture the game shows, in the order the player meets them (AUM2-CHG-085). The game downloads them
 * all in the background as soon as it opens, so later screens show their pictures at once.
 * tests/ui/imageManifest.test.ts keeps this list equal to the files in assets/.
 * Every business's shop scenes are listed (pork, boxed meal AUM2-CHG-120, smoothie AUM2-CHG-121).
 * Character pictures (about 7 MB since AUM2-CHG-170, 5 poses for each of the 31 characters) are loaded in the background too
 * (AUM2-CHG-108, Aum 2026-11-30): first the standing picture of every character, which Character Create shows,
 * then the two opening scene backgrounds, then poses 02–05 of every character, which the opening scenes show.
 * Menu and ingredient pictures and staff faces come as picture sheets (assets/atlas/, AUM2-CHG-165); the staff
 * face sheets come last.
 */
import { CHARACTERS, characterImage, type PoseNo } from './characters';
import { EVENT_ICON_IMAGES } from './components/EventNews';
import { HEADER_ICON_IMAGES } from './components/HeaderIcon';
import { LOCATION_ICON_IMAGES } from './components/LocationIcon';
import { SHOP_LOGO_IMAGES } from './components/ShopLogo';
import { SEGMENT_ICON_IMAGES } from './components/SegmentIcon';
import { COMPANY_ICON_IMAGES } from './screens/CompanyRegisterScreen';
import { STAFF_ICON_IMAGES } from './screens/ManagementPanels';
import { ATLAS_SHEETS } from './atlas';

const SCENE_POSES: readonly PoseNo[] = [2, 3, 4, 5];
const STANDING_PICTURES = CHARACTERS.map((c) => characterImage(c.appearanceId, 1));
const SCENE_POSE_PICTURES = CHARACTERS.flatMap((c) => SCENE_POSES.map((pose) => characterImage(c.appearanceId, pose)));

export const GAME_IMAGES: readonly string[] = [
  'scenes/title_cover.webp',
  'ui/game_logo.webp',
  'scenes/kitchen_game_background.webp',
  ...HEADER_ICON_IMAGES,
  ...LOCATION_ICON_IMAGES,
  // Shop logos by business and Traffic Tier (AUM2-CHG-162).
  ...SHOP_LOGO_IMAGES,
  ...SEGMENT_ICON_IMAGES,
  ...STAFF_ICON_IMAGES,
  // Random event icons (AUM2-CHG-131); icons already listed in header, staff or company screens are skipped.
  ...EVENT_ICON_IMAGES.filter(
    (p) =>
      !(HEADER_ICON_IMAGES as readonly string[]).includes(p) &&
      !(STAFF_ICON_IMAGES as readonly string[]).includes(p) &&
      !(COMPANY_ICON_IMAGES as readonly string[]).includes(p),
  ),
  // Company registration icons (AUM2-CHG-143).
  ...COMPANY_ICON_IMAGES.filter((p) => !HEADER_ICON_IMAGES.includes(p)),
  ...STANDING_PICTURES,
  'scenes/AUM2-office-1080x2340.webp',
  'scenes/AUM2-bedroom-1080x2340.webp',
  ...SCENE_POSE_PICTURES,
  'intro/bank-loan-dialogue.webp',
  ...ATLAS_SHEETS.filter((f) => !f.startsWith('atlas/staff-')),
  'catalog/packaging/packaging_bag_art_print_t4.webp',
  'catalog/packaging/packaging_bag_kraft_paper_t3.webp',
  'catalog/packaging/packaging_bag_thick_plastic_t2.webp',
  'catalog/packaging/packaging_bag_thin_plastic_t1.webp',
  'catalog/packaging/packaging_box_bagasse_t4.webp',
  'catalog/packaging/packaging_box_clear_plastic_t2.webp',
  'catalog/packaging/packaging_box_foam_t1.webp',
  'catalog/packaging/packaging_box_kraft_t3.webp',
  'catalog/packaging/packaging_cup_coated_paper_t3.webp',
  'catalog/packaging/packaging_cup_pla_t4.webp',
  'catalog/packaging/packaging_cup_rigid_plastic_t2.webp',
  'catalog/packaging/packaging_cup_thin_plastic_t1.webp',
  'scenes/shop_t00_10sqm.webp',
  'scenes/shop_t00_20sqm.webp',
  'scenes/shop_t00_40sqm.webp',
  'scenes/shop_t00_80sqm.webp',
  ...ATLAS_SHEETS.filter((f) => f.startsWith('atlas/staff-')),
];
