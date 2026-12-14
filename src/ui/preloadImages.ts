import { keepAsset } from './assetUrl';
import { GAME_IMAGES } from './imageManifest';

/**
 * Download game pictures in the background, a few at a time (AUM2-CHG-085). Each picture is kept in memory
 * (AUM2-CHG-170), so a screen that shows it later never waits for the network.
 */
export function preloadGameImages(paths: readonly string[] = GAME_IMAGES, parallel = 4): void {
  const queue = [...paths];
  const next = (): void => {
    const path = queue.shift();
    if (path) void keepAsset(path).then(next);
  };
  for (let i = 0; i < parallel; i++) next();
}
