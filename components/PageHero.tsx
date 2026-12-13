import Image from "next/image";
import { credit, getPhoto, type PhotoSlug } from "@/lib/photos";

/**
 * The opening of a page: a full-bleed photograph with the page's title, set
 * large in Times, sitting on a dark foot of the picture.
 *
 * It must be the first element a page returns (structured data, which is a
 * <script> and takes no room, may come before it). The header floats over it
 * as a pill of glass, and globals.css only drops the header clearance when it
 * finds `.page-hero` first in `main`.
 *
 * The photograph is credited on the picture itself. A page with no suitable
 * photograph passes none and gets the same opening in plain ink.
 *
 * Words arrive once, on load, rising out of a soft blur in reading order;
 * the photograph settles in behind them. Pure CSS: see `.rise` in globals.css.
 */
export default function PageHero({
  photo: slug,
  alt = "",
  position,
  eyebrow,
  title,
  standfirst,
  actions,
  aside,
  meta,
  size = "standard",
  titleClassName = "text-[2.6rem] sm:text-6xl lg:text-[5.25rem]",
  id,
}: {
  photo?: PhotoSlug;
  /** Describe the picture. Required whenever a photograph is passed. */
  alt?: string;
  /** Overrides the photograph's stored object-position for this crop. */
  position?: string;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  standfirst?: React.ReactNode;
  /** Pill buttons under the standfirst. */
  actions?: React.ReactNode;
  /** A second column on a wide screen, e.g. the front page's standings. */
  aside?: React.ReactNode;
  /** Anything else under the standfirst, before the actions. */
  meta?: React.ReactNode;
  /** "slim" is for a page whose picture is further down, such as the newsstand. */
  size?: "tall" | "standard" | "compact" | "slim";
  titleClassName?: string;
  id?: string;
}) {
  const photo = slug ? getPhoto(slug) : undefined;
  const height = {
    tall: "min-h-[44rem] lg:min-h-[47rem]",
    standard: "min-h-[30rem] sm:min-h-[34rem] lg:min-h-[38rem]",
    compact: "min-h-[22rem] sm:min-h-[25rem]",
    slim: "min-h-[17rem] sm:min-h-[18.5rem]",
  }[size];

  return (
    <section
      id={id}
      className={`page-hero relative isolate flex items-end overflow-hidden bg-ink text-white ${height}`}
    >
      {photo ? (
        <>
          <Image
            src={photo.file}
            alt={alt}
            fill
            priority
            sizes="100vw"
            className="settle object-cover"
            style={{ objectPosition: position ?? photo.position }}
          />
          <div className="hero-scrim absolute inset-0" />
        </>
      ) : null}

      <div className={`shell relative w-full ${size === "slim" ? "pb-6 pt-28 lg:pt-32" : "pb-8 pt-32 sm:pb-10 lg:pb-12"}`}>
        <div
          className={
            aside
              ? "grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end lg:gap-[clamp(2rem,5vw,5rem)]"
              : ""
          }
        >
          <div className="min-w-0 max-w-5xl">
            {eyebrow ? (
              <p className="rise kicker kicker-light" style={{ animationDelay: "0.15s" }}>
                {eyebrow}
              </p>
            ) : null}
            <h1
              className={`rise text-balance font-display leading-[0.98] tracking-[-0.025em] ${eyebrow ? "mt-3" : ""} ${titleClassName}`}
              style={{ animationDelay: "0.25s" }}
            >
              {title}
            </h1>
            {standfirst ? (
              <div
                className="rise mt-4 max-w-2xl text-[1.1rem] leading-relaxed text-white/90 sm:text-[1.3rem]"
                style={{ animationDelay: "0.35s" }}
              >
                {standfirst}
              </div>
            ) : null}
            {meta ? (
              <div className="rise mt-5" style={{ animationDelay: "0.4s" }}>
                {meta}
              </div>
            ) : null}
            {actions ? (
              <div className="rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: "0.45s" }}>
                {actions}
              </div>
            ) : null}
          </div>
          {aside ? <div className="min-w-0">{aside}</div> : null}
        </div>

        {photo ? (
          <p className={`rise text-right text-[0.78rem] text-white/75 ${size === "slim" ? "mt-4 lg:-mt-5" : "mt-6"}`} style={{ animationDelay: "0.9s" }}>
            Photo: {credit(photo)}
          </p>
        ) : null}
      </div>
    </section>
  );
}
