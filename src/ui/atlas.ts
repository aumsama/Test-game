// Picture sheets (AUM2-CHG-165, Aum 2026-12-07): the play link holds at most 512 files, so staff faces and menu and
// ingredient pictures are packed into sheets in assets/atlas/ by tools/build_atlases.py (the single files live in
// art/). A picture is asked for by its old path, e.g. "staff/store/Store-F-S01-06.webp"; this file cuts it out of its
// sheet once and hands back a small picture URL, so every <img> and its styles work as before.
import atlas from './atlas.json';

/** Sheet path, then the picture's x, y, width and height in the sheet. */
export type Sprite = readonly [sheet: string, x: number, y: number, w: number, h: number];

const SPRITES = atlas.sprites as unknown as Record<string, Sprite>;

/** Every sheet file under assets/ (the image manifest loads them in the background). */
export const ATLAS_SHEETS: readonly string[] = atlas.sheets;

export function atlasSprite(path: string): Sprite | undefined {
  return SPRITES[path];
}

/** Every picture path that lives in a sheet. */
export function atlasPaths(): string[] {
  return Object.keys(SPRITES);
}

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

type Sheet = ImageBitmap | HTMLImageElement;

/** Sheets open at once; an older one is closed when a fifth is needed, to keep memory low on a phone. */
const OPEN_SHEETS = 4;
const sheets = new Map<string, Promise<Sheet>>();
const urls = new Map<string, Promise<string>>();
const ready = new Map<string, string>();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`sheet ${src}`));
    img.src = src;
  });
}

async function loadSheet(sheet: string): Promise<Sheet> {
  const src = asset(sheet);
  // A fetched file is the game's own data, so the canvas may always read it back.
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function') {
    try {
      const res = await fetch(src);
      if (res.ok) return await createImageBitmap(await res.blob());
    } catch {
      // Fall back to a plain image below.
    }
  }
  return loadImage(src);
}

function openSheet(sheet: string): Promise<Sheet> {
  const open = sheets.get(sheet);
  if (open) {
    // Most recently used goes last.
    sheets.delete(sheet);
    sheets.set(sheet, open);
    return open;
  }
  const p = loadSheet(sheet);
  sheets.set(sheet, p);
  while (sheets.size > OPEN_SHEETS) {
    const [oldest, old] = sheets.entries().next().value as [string, Promise<Sheet>];
    sheets.delete(oldest);
    void old.then((s) => 'close' in s && s.close(), () => undefined);
  }
  return p;
}

function cut(sheet: Sheet, [, x, y, w, h]: Sprite): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('no canvas'));
  ctx.drawImage(sheet, x, y, w, h, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('no blob'))), 'image/webp', 0.92),
  );
}

/** The picture's URL when it has been cut already (so a screen shown again needs no wait). */
export function spriteUrlNow(path: string): string | undefined {
  return ready.get(path);
}

/** Cut the picture out of its sheet (once per picture) and give its URL. */
export function spriteUrl(path: string): Promise<string> {
  const known = urls.get(path);
  if (known) return known;
  const sprite = SPRITES[path];
  if (!sprite) return Promise.reject(new Error(`not in a sheet: ${path}`));
  const p = openSheet(sprite[0])
    .then((sheet) => cut(sheet, sprite))
    .then((url) => {
      ready.set(path, url);
      return url;
    });
  // A failure may be passing (a slow network): let a later screen try again.
  p.catch(() => urls.delete(path));
  urls.set(path, p);
  return p;
}
