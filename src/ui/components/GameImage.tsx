import { useEffect, useState, type CSSProperties } from 'react';
import { atlasSprite, spriteUrl, spriteUrlNow, type Sprite } from '../atlas';
import { GAME_IMAGES } from '../imageManifest';
import { nameForImageCode } from '../imageNames';
import { AssetPlaceholder } from './AssetPlaceholder';
import { assetUrl } from '../assetUrl';


let known: Set<string> | null = null;
/** Pictures that are in assets/ (the manifest); built on first use because the manifest imports components. */
const isKnown = (path: string) => (known ??= new Set(GAME_IMAGES)).has(path);

/** Shown for the moment a picture is being cut out of its sheet: transparent, at the picture's own size. */
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

interface GameImageProps {
  /** Path under assets/, e.g. `catalog/items/grill_01.webp` (file 04 Image asset intake). */
  path: string;
  /** Shown in the empty frame while the file is not in assets/ yet. */
  imageCode: string;
  className?: string;
  alt?: string;
  style?: CSSProperties;
}

/**
 * The owner's image when the file exists; otherwise an empty frame with the item's Thai name (AUM2-CHG-156), or the
 * image code when the item has no name. A picture that is not in assets/ is not requested at all. Staff faces and
 * menu and ingredient pictures come out of picture sheets (AUM2-CHG-165) and look the same.
 */
export function GameImage({ path, imageCode, className, alt = '', style }: GameImageProps) {
  const [missing, setMissing] = useState(false);
  const sprite = atlasSprite(path);
  if (missing || (!sprite && !isKnown(path))) return <AssetPlaceholder imageCode={imageCode} name={nameForImageCode(imageCode)} className={className} />;
  if (sprite) return <SheetImage key={path} path={path} sprite={sprite} className={className} alt={alt} style={style} onMissing={() => setMissing(true)} />;
  return <img className={className} style={style} src={assetUrl(path)} alt={alt} draggable={false} onError={() => setMissing(true)} />;
}

interface SheetImageProps {
  path: string;
  sprite: Sprite;
  className?: string;
  alt: string;
  style?: CSSProperties;
  onMissing: () => void;
}

function SheetImage({ path, sprite, className, alt, style, onMissing }: SheetImageProps) {
  const [src, setSrc] = useState(() => spriteUrlNow(path));
  useEffect(() => {
    if (src) return;
    let live = true;
    spriteUrl(path).then(
      (url) => live && setSrc(url),
      () => live && onMissing(),
    );
    return () => {
      live = false;
    };
  }, [path, src, onMissing]);
  // width and height keep the picture's own size while it is being cut, so the screen does not jump.
  return <img className={className} style={style} src={src ?? EMPTY} width={sprite[3]} height={sprite[4]} alt={alt} draggable={false} />;
}
