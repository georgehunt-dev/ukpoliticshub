/**
 * The ukpoliticshub mark: the hub. The centre of the Union Flag, cropped to
 * a circle, where every arm of the flag meets.
 *
 * Drawn to the flag's own proportions, with St Patrick's red saltire offset
 * as it is on the real flag, so it is the right way up. The favicon, the
 * home-screen icon and the files in public/brand are made from the same
 * geometry by scripts/make-brand.mjs; keep the two in step.
 *
 * The circle is cut with CSS rather than an SVG clipPath, which needs an id,
 * and the same mark appears more than once on some pages.
 */

const NAVY = "#0f1f38";
const RED = "#c8102e"; // the Union Flag's own red
const WHITE = "#ffffff";

/** St Patrick's arms, each offset to the same side, so they form a pinwheel. */
const K = 3.4 / Math.SQRT2;
const NEAR = (90 + K).toFixed(2);
const FAR = (90 - K).toFixed(2);
const k = K.toFixed(2);
const PATRICK = `M-${k} ${k}L-${NEAR} -${FAR}M-${k} -${k}L${FAR} -${NEAR}M${k} -${k}L${NEAR} ${FAR}M${k} ${k}L-${FAR} ${NEAR}`;

export function LogoMark({
  size = 32,
  className = "",
  title,
}: {
  size?: number;
  className?: string;
  /** Leave out where the mark sits inside a link that is already named. */
  title?: string;
}) {
  return (
    <svg
      viewBox="-50 -50 100 100"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      style={{ clipPath: "circle(50%)" }}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <rect x="-50" y="-50" width="100" height="100" fill={NAVY} />
      <path d="M-70 -70L70 70M70 -70L-70 70" stroke={WHITE} strokeWidth="20" />
      <path d={PATRICK} stroke={RED} strokeWidth="6.8" />
      <path d="M0 -70V70M-70 0H70" stroke={WHITE} strokeWidth="33" />
      <path d="M0 -70V70M-70 0H70" stroke={RED} strokeWidth="20" />
    </svg>
  );
}
