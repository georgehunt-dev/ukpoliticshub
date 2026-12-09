import Image from "next/image";

/**
 * PageHero for a photograph that is not in the site's photo registry: a town
 * inside a constituency (lib/seat-photos) or a council area (lib/council-photos).
 *
 * Same opening as PageHero, built the same way: it must be the first element a
 * page returns, it carries `.page-hero` so the header floats over it, and the
 * words rise in reading order. The difference is the credit line, which here
 * also says what the picture shows and what it does not, because a photograph
 * of one town is not a photograph of a whole seat or ward.
 */
export default function PlaceHero({
  src,
  alt,
  position = "50% 50%",
  eyebrow,
  title,
  standfirst,
  meta,
  actions,
  caption,
}: {
  src: string;
  alt: string;
  position?: string;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  standfirst?: React.ReactNode;
  /** Anything else under the standfirst, before the actions, as in PageHero. */
  meta?: React.ReactNode;
  /** Pill buttons under the standfirst. */
  actions?: React.ReactNode;
  /** What the photograph shows and who took it, printed on the picture. */
  caption: React.ReactNode;
}) {
  return (
    <section className="page-hero relative isolate flex min-h-[26rem] items-end overflow-hidden bg-ink text-white sm:min-h-[30rem] lg:min-h-[34rem]">
      <Image
        src={src}
        alt={alt}
        fill
        priority
        sizes="100vw"
        className="settle object-cover"
        style={{ objectPosition: position }}
      />
      <div className="hero-scrim absolute inset-0" />

      <div className="shell relative w-full pb-8 pt-32 sm:pb-10">
        <div className="min-w-0 max-w-5xl">
          {eyebrow ? (
            <p className="rise kicker kicker-light" style={{ animationDelay: "0.15s" }}>
              {eyebrow}
            </p>
          ) : null}
          <h1
            className={`rise text-balance font-display text-[2.6rem] leading-[0.98] tracking-[-0.025em] sm:text-6xl lg:text-[4.5rem] ${eyebrow ? "mt-3" : ""}`}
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
            <div className="rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: "0.45s" }}>
              {actions}
            </div>
          ) : null}
        </div>

        <p
          className="rise mt-6 max-w-3xl text-[0.78rem] leading-snug text-white/75 sm:ml-auto sm:text-right"
          style={{ animationDelay: "0.9s" }}
        >
          {caption}
        </p>
      </div>
    </section>
  );
}
