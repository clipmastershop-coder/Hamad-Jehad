const SIZE = {
  "hero-shave": [2600, 1729], "visit-talk": [1976, 1733], "visit-cut": [1950, 1733], "visit-shave": [2080, 1733],
  "visit-mirror": [2600, 3237], "craft-shears": [2600, 3446], "room-wide": [2600, 1727], "room-row": [2600, 3900],
  "room-tools": [2600, 3354], "room-chair": [2600, 1733], "gallery-parlour": [2600, 1799], "gallery-recline": [2028, 1734],
  "gallery-comb": [2600, 3900], "gallery-clipper": [2600, 3900], "gallery-profile": [2400, 3600],
  "gallery-texture": [2400, 3192], "gallery-beard": [2400, 3600], "gallery-line": [2600, 3895],
} as const;

export type PhotoName = keyof typeof SIZE;

export default function Photo({
  name, alt, sizes, className = "", eager = false, pos,
}: { name: PhotoName; alt: string; sizes: string; className?: string; eager?: boolean; pos?: string }) {
  const [width, height] = SIZE[name];
  const widths = name === "hero-shave" || name === "room-wide" ? [720, 1200, 1800, 2400] : [480, 800, 1280];
  return (
    <img
      src={`/images/${name}-${widths[1]}.webp`}
      srcSet={widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", ")}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding={eager ? undefined : "async"}
      className={className}
      style={pos ? { objectPosition: pos } : undefined}
    />
  );
}
