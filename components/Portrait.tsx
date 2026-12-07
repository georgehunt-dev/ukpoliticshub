import Image from "next/image";
import PartyEmblem from "@/components/PartyEmblem";
import { onLight } from "@/lib/colour";
import cropData from "@/data/generated/portrait-crops.json";
import { getPortrait, initials } from "@/lib/portraits";
import type { PartySlug } from "@/lib/types";

type Size = "xs" | "sm" | "md" | "lg" | "xl";

const DIMENSIONS: Record<Size, { px: number; className: string; text: string; badge: number }> = {
  xs: { px: 36, className: "h-9 w-9", text: "text-xs", badge: 17 },
  sm: { px: 48, className: "h-12 w-12", text: "text-sm", badge: 21 },
  md: { px: 72, className: "h-[72px] w-[72px]", text: "text-base", badge: 26 },
  lg: { px: 112, className: "h-28 w-28", text: "text-xl", badge: 34 },
  xl: { px: 176, className: "h-44 w-44", text: "text-3xl", badge: 46 },
};

type Crop = { w: number; h: number; x: number; y: number };
const crops = cropData.crops as Record<string, Crop>;

/**
 * A leader or frontbencher's photograph from Wikimedia Commons, or a
 * typographic monogram where no freely licensed portrait exists.
 *
 * Round, and centred on the face. The Commons files are framed every which
 * way (some cut at the chin, some with a lectern in shot), so each one carries
 * a face-centred square crop in data/generated/portrait-crops.json and is
 * positioned inside the circle by that, rather than by `object-top`.
 *
 * `party` adds the party's crest as a small badge on the lower right: the
 * site's own engraved crest from PartyEmblem, never the party's logo, which
 * is a trademark and is not reproduced.
 */
export default function Portrait({
  slug,
  name,
  size = "md",
  accent,
  party,
  className = "",
}: {
  slug: string;
  name: string;
  size?: Size;
  /** Party colour, drawn as a thin ring around the circle. */
  accent?: string;
  /** Adds the party crest as a badge. Pass the crest colour as `accent`. */
  party?: PartySlug;
  className?: string;
}) {
  const portrait = getPortrait(slug);
  const crop = crops[slug];
  const dim = DIMENSIONS[size];

  return (
    <span className={`relative inline-block shrink-0 ${dim.className} ${className}`}>
      <span className="absolute inset-0 overflow-hidden rounded-full bg-paper-sunk">
        {portrait ? (
          crop ? (
            <Image
              src={portrait.file}
              alt={`${name}, portrait`}
              width={Math.round((dim.px * crop.w) / 100)}
              height={Math.round((dim.px * crop.h) / 100)}
              className="absolute max-w-none"
              style={{
                width: `${crop.w}%`,
                height: `${crop.h}%`,
                left: `${crop.x}%`,
                top: `${crop.y}%`,
              }}
            />
          ) : (
            <Image
              src={portrait.file}
              alt={`${name}, portrait`}
              width={dim.px}
              height={dim.px}
              className="h-full w-full object-cover object-top"
            />
          )
        ) : (
          /* An engraved monogram, not a failed image. Some figures (a new
             party's spokesperson, say) have no freely licensed photograph, and
             we will not use an unlicensed one. This should look like a decision. */
          <span
            className="relative flex h-full w-full items-center justify-center"
            style={{
              background:
                "repeating-linear-gradient(135deg, var(--paper-sunk) 0 6px, var(--paper-raised) 6px 12px)",
            }}
            title={`No freely licensed photograph of ${name} is available`}
          >
            <span
              className={`relative font-display font-bold tracking-tight ${dim.text}`}
              style={{ color: accent ?? "var(--ink-soft)" }}
            >
              {initials(name)}
            </span>
          </span>
        )}
        <span
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow:
              accent && !party
                ? `inset 0 0 0 2px ${accent}`
                : "inset 0 0 0 1px rgba(15, 31, 56, 0.16)",
          }}
        />
      </span>

      {party ? (
        <span
          className="absolute flex items-center justify-center rounded-full bg-white shadow-[0_1px_3px_rgba(8,16,32,0.35)]"
          style={{
            width: dim.badge,
            height: dim.badge,
            right: -Math.round(dim.badge * 0.18),
            bottom: -Math.round(dim.badge * 0.18),
          }}
        >
          <PartyEmblem
            slug={party}
            colour={accent?.startsWith("#") ? onLight(accent) : accent ?? "var(--ink)"}
            size={Math.round(dim.badge * 0.86)}
          />
        </span>
      ) : null}
    </span>
  );
}
