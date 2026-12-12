import Explain from "@/components/Explain";
import type { Policy } from "@/lib/types";

/**
 * A position in full, folded behind "In full" under its one-line summary.
 *
 * A <details>, so it opens without JavaScript and stays crawlable: search
 * engines read the full text even though a reader sees the short version
 * first. Shared by the comparison board, the pairings and the issue pages.
 * It takes plain fields rather than a whole party, so the board can use it
 * without shipping the party files to the browser.
 */
export default function PolicyDetail({
  policy,
  className = "mt-2",
}: {
  policy: Pick<Policy, "position" | "caveat" | "source">;
  className?: string;
}) {
  return (
    <details className={`group ${className}`}>
      <summary className="tap inline-flex min-h-9 cursor-pointer list-none items-center text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint transition-colors hover:text-oxblood [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">In full ▾</span>
        <span className="hidden group-open:inline">Less ▴</span>
      </summary>
      <div className="mt-1.5 border-l-2 border-rule pl-3.5">
        <p className="text-[0.92rem] leading-relaxed text-ink-soft">
          <Explain text={policy.position} />
        </p>
        {policy.caveat ? (
          <p className="mt-2 border-l-2 border-oxblood/40 pl-3 text-[0.85rem] leading-relaxed text-ink-soft">
            <Explain text={policy.caveat} />
          </p>
        ) : null}
        {policy.source ? (
          <a
            href={policy.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline mt-2.5 inline-flex items-baseline gap-1.5 text-[0.78rem] font-medium text-ink-soft"
          >
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
              Check it
            </span>
            {policy.source.label}
          </a>
        ) : null}
      </div>
    </details>
  );
}
