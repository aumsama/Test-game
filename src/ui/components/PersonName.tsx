/**
 * A full name that breaks only between first and last name (Aum 2026-12-06 names): a long Thai name otherwise wraps
 * in the middle of a word on a phone.
 */
export function PersonName({ name }: { name: string }) {
  const cut = name.indexOf(' ');
  if (cut < 0) return <>{name}</>;
  return (
    <>
      <span className="person-name__part">{name.slice(0, cut)}</span> <span className="person-name__part">{name.slice(cut + 1)}</span>
    </>
  );
}
