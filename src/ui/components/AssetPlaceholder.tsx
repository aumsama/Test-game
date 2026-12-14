interface AssetPlaceholderProps {
  /** Image path / Stable code without extension, shown until the file exists under assets/. */
  imageCode: string;
  className?: string;
  label?: string;
  /** The item's Thai name: shown instead of the code while the picture has not arrived (AUM2-CHG-156). */
  name?: string | null;
}

/** Empty frame for missing art — never invents pixels; shows the item's name, or the asset code. */
export function AssetPlaceholder({ imageCode, className, label, name }: AssetPlaceholderProps) {
  return (
    <div
      className={`asset-placeholder ${name ? 'asset-placeholder--name' : ''} ${className ?? ''}`.replace(/\s+/g, ' ').trim()}
      role="img"
      aria-label={label ?? name ?? imageCode}
      data-image-code={imageCode}
    >
      <span className="text-label asset-placeholder__code">{name ?? imageCode}</span>
    </div>
  );
}
