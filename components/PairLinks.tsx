import Link from "next/link";
import Portrait from "@/components/Portrait";
import { POLICY_AREAS } from "@/data/policy-areas";
import { allPairs, coverageFor, vsName } from "@/lib/compare";
import PolicyIcon from "@/components/PolicyIcon";
import type { Party } from "@/lib/types";

type Pair = ReturnType<typeof allPairs>[number];

/**
 * Every head to head as a pair of faces and the names people search for, one
 * link each. On the comparison index and under every pairing and issue page,
 * so all fifteen pairing pages are linked from every comparison page.
 */
export function PairLinks({ pairs, current }: { pairs: Pair[]; current?: string }) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {pairs.map((pair) => (
        <li key={pair.slug} className="border-b border-rule">
          <Link
            href={`/compare/${pair.slug}`}
            aria-current={pair.slug === current ? "page" : undefined}
            className="tap group flex min-h-[3.75rem] items-center gap-3.5 py-2 sm:min-h-[4.25rem] sm:py-2.5"
          >
            <FacePair left={pair.left} right={pair.right} />
            <span className="min-w-0 font-display text-[1.12rem] leading-tight group-hover:text-oxblood sm:text-[1.2rem]">
              {vsName(pair.left)} <span className="font-body text-[0.82rem] italic text-ink-faint">vs</span>{" "}
              {vsName(pair.right)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function FacePair({ left, right }: { left: Party; right: Party }) {
  return (
    <span className="flex shrink-0">
      {[left, right].map((party, i) => (
        <span
          key={party.slug}
          className={`block rounded-full p-[2px] ${i ? "-ml-3" : "relative z-10"}`}
          style={{ backgroundColor: party.colour }}
        >
          <span className="block rounded-full bg-[color:var(--paper)] p-[1.5px]">
            <Portrait slug={party.leader.slug} name={party.leader.name} size="xs" />
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * The ten issues as links to their all-six pages, with a note only where a
 * party's position could not be sourced.
 */
export function IssueLinks({ current }: { current?: string }) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {POLICY_AREAS.map((area) => {
        const { stated, total } = coverageFor(area.id);
        return (
          <li key={area.id} className="border-b border-rule">
            <Link
              href={`/compare/${area.id}`}
              aria-current={area.id === current ? "page" : undefined}
              className="tap group flex min-h-14 items-center gap-3 py-3"
            >
              <PolicyIcon area={area.id} className="h-7 w-7 shrink-0 text-ink-soft" />
              <span className="min-w-0">
                <span className="block font-display text-[1.15rem] leading-tight group-hover:text-oxblood group-aria-[current=page]:text-oxblood">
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
