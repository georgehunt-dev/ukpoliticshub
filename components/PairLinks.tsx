import Link from "next/link";
import { POLICY_AREAS } from "@/data/policy-areas";
import { allPairs, coverageFor, vsName } from "@/lib/compare";
import PolicyIcon from "@/components/PolicyIcon";

type Pair = ReturnType<typeof allPairs>[number];

/**
 * Every head to head, one plain link each in the names people search for.
 * On the comparison index and under every pairing and issue page, so all
 * fifteen pairing pages are linked from every comparison page. Set as a
 * tight two- or three-column list rather than a stack of rows with faces:
 * on a phone the stack ran to well over a screen, and the faces repeated
 * the picker above it.
 */
export function PairLinks({ pairs, current, className = "lg:grid-cols-3" }: { pairs: Pair[]; current?: string; className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-5 border-t border-rule sm:gap-x-8 ${className}`}>
      {pairs.map((pair) => (
        <li key={pair.slug} className="border-b border-rule">
          <Link
            href={`/compare/${pair.slug}`}
            aria-current={pair.slug === current ? "page" : undefined}
            className="tap flex min-h-11 items-center py-1.5 font-display text-[1rem] leading-snug transition-colors hover:text-oxblood sm:text-[1.08rem]"
          >
            <span>
              {vsName(pair.left)} <span className="font-body text-[0.8rem] italic text-ink-faint">vs</span>{" "}
              {vsName(pair.right)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The ten issues as links to their all-six pages, with a note only where a
 * party's position could not be sourced.
 */
export function IssueLinks({ current, className = "lg:grid-cols-3 xl:grid-cols-5" }: { current?: string; className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-5 border-t border-rule sm:gap-x-8 ${className}`}>
      {POLICY_AREAS.map((area) => {
        const { stated, total } = coverageFor(area.id);
        return (
          <li key={area.id} className="border-b border-rule">
            <Link
              href={`/compare/${area.id}`}
              aria-current={area.id === current ? "page" : undefined}
              className="tap group flex min-h-12 items-center gap-2.5 py-2"
            >
              <PolicyIcon area={area.id} className="h-5 w-5 shrink-0 text-ink-soft sm:h-6 sm:w-6" />
              <span className="min-w-0">
                <span className="block font-display text-[1rem] leading-tight sm:text-[1.08rem] group-hover:text-oxblood group-aria-[current=page]:text-oxblood">
                  {area.name}
                </span>
                {stated < total ? (
                  <span className="block text-[0.8rem] text-ink-faint tabular">
                    {stated} of {total} sourced
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
