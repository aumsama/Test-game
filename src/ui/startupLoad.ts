/**
 * The first screen waits for the game font and every game picture (AUM2-CHG-103; all pictures since
 * AUM2-CHG-169, Aum 2026-12-07), so no screen later shows an empty or late picture while the player plays.
 * Order: fonts, then every single picture file in the image manifest (downloaded once and kept in memory,
 * AUM2-CHG-170, so a screen never asks the network for it again), then every picture that lives in a
 * picture sheet is cut out of its sheet once (sheet by sheet, so each sheet is opened only once).
 */
import { atlasPaths, atlasSprite, ATLAS_SHEETS, spriteUrl } from './atlas';
import { keepAsset } from './assetUrl';
import { GAME_IMAGES } from './imageManifest';

const FONT_LOADS = ['700 1em "TH Mali Grade6"', '400 1em "TH Mali Grade6"'];
/** Single picture files (the sheets are loaded by cutting their pictures below). */
const SINGLE_IMAGES = GAME_IMAGES.filter((p) => !(ATLAS_SHEETS as readonly string[]).includes(p));
/** Every picture inside a sheet, grouped by sheet. */
const SHEET_PICTURES = atlasPaths().sort((a, b) => (atlasSprite(a)?.[0] ?? '').localeCompare(atlasSprite(b)?.[0] ?? ''));

/** How many files the first screen waits for. */
export const STARTUP_STEPS = FONT_LOADS.length + SINGLE_IMAGES.length + SHEET_PICTURES.length;
/** The longest the first screen waits before it shows anyway, in milliseconds (a very slow connection). */
export const STARTUP_TIMEOUT_MS = 120_000;
/** Single picture files downloading at the same time. */
const PARALLEL = 6;

function loadFont(spec: string): Promise<void> {
  return document.fonts.load(spec, 'เกมใหม่ Aa').then(
    () => undefined,
    () => undefined,
  );
}

async function runQueue(tasks: (() => Promise<void>)[], parallel: number, onDone: () => void): Promise<void> {
  const queue = [...tasks];
  const worker = async () => {
    for (let task = queue.shift(); task; task = queue.shift()) {
      await task().catch(() => undefined);
      onDone();
    }
  };
  await Promise.all(Array.from({ length: Math.min(parallel, queue.length) }, worker));
}

/**
 * Resolves when every startup file has loaded (a file that fails counts as done), or when the timeout passes.
 * `onStep` is called with the number of files finished so far, out of STARTUP_STEPS. Outside a browser it
 * resolves at once.
 */
export function loadStartupAssets(onStep: (done: number) => void, timeoutMs = STARTUP_TIMEOUT_MS): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.load) return Promise.resolve();
  let done = 0;
  const step = () => {
    done += 1;
    onStep(done);
  };
  const all = (async () => {
    await runQueue(FONT_LOADS.map((f) => () => loadFont(f)), FONT_LOADS.length, step);
    await runQueue(SINGLE_IMAGES.map((p) => () => keepAsset(p)), PARALLEL, step);
    // One at a time: pictures of the same sheet follow each other, so each sheet is downloaded once.
    await runQueue(SHEET_PICTURES.map((p) => () => spriteUrl(p).then(() => undefined)), 1, step);
  })();
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, timeoutMs));
  return Promise.race([all, timeout]);
}
