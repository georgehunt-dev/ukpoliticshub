/**
 * A faint Union Flag behind a navy sheet: the saltire and the cross of St
 * George in pale blue, at a few per cent, drawn rather than photographed so it
 * never competes with what sits on it. No red: it reads as Britain, not as a
 * flag, and never as one party's colour set against another's.
 *
 * Behind the by-election countdown and the "Make it yours" question on the
 * front page, and drawn from the same paths on the masthead share cards
 * (lib/og.tsx), so the three match.
 */

const PALE_BLUE = "#c9dcff";

/** The paths, on the flag's own 2:1 box. */
const SALTIRE = "M0 0L600 300M600 0L0 300";
const CROSS = "M300 0V300M0 150H600";

/** The same flag as a standalone SVG, for next/og, which draws img but not CSS. */
export function faintFlagSvg(width: number, height: number, opacity = 0.06): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><g opacity="${opacity}" fill="none" stroke="${PALE_BLUE}"><path d="${SALTIRE}" stroke-width="60"/><path d="${CROSS}" stroke-width="90"/></g></svg>`;
}

export default function FaintFlag({ className = "opacity-[0.05]" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 300"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 -z-10 h-full w-full ${className}`}
    >
      <path d={SALTIRE} stroke={PALE_BLUE} strokeWidth="60" fill="none" />
      <path d={CROSS} stroke={PALE_BLUE} strokeWidth="90" fill="none" />
    </svg>
  );
}
