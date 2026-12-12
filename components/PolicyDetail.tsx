import Link from "next/link";
import Explain from "@/components/Explain";
import type { Policy } from "@/lib/types";

/**
 * Under a position's one-line summary: where it comes from, always in view,
 * and the position in full, folded behind "In full".
 *
 * The source sits outside the fold because every position on the site is
 * meant to be checkable in one tap. Where we hold no single source for the
 * line, it says so and points at the party's own page, where the sources the
 * profile draws on are listed; it never borrows a nearby link.
 *
 * The fold is a <details>, so it opens without JavaScript and stays
 * crawlable. Shared by the comparison board, the pairings and the issue
 * pages. It takes plain fields rather than a whole party, so the board can
 * use it without shipping the party files to the browser.
 */
export default function PolicyDetail({
  policy,
  partyHref,
  className = "mt-2",
}: {
  policy: Pick<Policy, "position" | "caveat" | "source">;
  /** The party's own page, for a position with no single source. */
  partyHref?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {policy.source ? (
        <a
          href={policy.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline inline-flex max-w-full items-baseline gap-1.5 text-[0.8rem] font-medium leading-snug text-ink-soft"
        >
          <span className="text-[0.64rem] font-bold uppercase tracking-[0.12em] text-ink-faint">Source</span>
          <span className="line-clamp-2 sm:line-clamp-none">{policy.source.label}</span>
        </a>
      ) : (
        <p className="text-[0.8rem] leading-snug text-ink-faint">
          <span className="text-[0.64rem] font-bold uppercase tracking-[0.12em]">Source</span>{" "}
          no single document for this line;{" "}
          {partyHref ? (
            <Link href={partyHref} className="link-underline">
              the party&rsquo;s sources are on its page
            </Link>
          ) : (
            "the party’s sources are on its page"
          )}
          .
        </p>
      )}
      <details className="group mt-0.5">
        <summary className="tap inline-flex min-h-9 cursor-pointer list-none items-center text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-oxblood [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">In full ▾</span>
          <span className="hidden group-open:inline">Less ▴</span>
        </summary>
        <div className="mt-1 border-l-2 border-rule pl-3.5">
          <p className="text-[0.95rem] leading-relaxed text-ink-soft">
            <Explain text={policy.position} />
          </p>
          {policy.caveat ? (
            <p className="mt-2 border-l-2 border-oxblood/40 pl-3 text-[0.88rem] leading-relaxed text-ink-soft">
              <Explain text={policy.caveat} />
            </p>
          ) : null}
        </div>
      </details>
    </div>
  );
}
