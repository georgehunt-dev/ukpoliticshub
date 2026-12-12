import Link from "next/link";
import PolicyIcon from "@/components/PolicyIcon";
import { POLICY_AREAS } from "@/data/policy-areas";
import type { PolicyArea } from "@/lib/types";

/**
 * The ten issues as a row of pills, the current one filled: a tap changes
 * issue. Links rather than a menu, so all ten are in view and every issue
 * page links every other. One row that swipes on a phone, wrapping once
 * there is room, as the comparison board's issues do.
 *
 * The two party selects that used to sit under it are gone: every pairing is
 * now one tap away in the faces listed at the foot of each comparison page.
 */
export default function ComparePicker({ issue }: { issue?: PolicyArea }) {
  return (
    <ul aria-label="Issues" className="swipe-row swipe-wrap gap-2">
      {POLICY_AREAS.map((area) => {
        const current = area.id === issue;
        return (
          <li key={area.id}>
            <Link
              href={`/compare/${area.id}`}
              aria-current={current ? "page" : undefined}
              className={`tap flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-4 text-[0.95rem] transition-colors ${
                current
                  ? "bg-ink font-bold text-[color:var(--paper)]"
                  : "font-semibold text-ink-soft shadow-[inset_0_0_0_1.5px_var(--rule)] hover:bg-[color:var(--paper-sunk)] hover:text-ink"
              }`}
            >
              <PolicyIcon area={area.id} className="h-[17px] w-[17px] shrink-0" />
              {area.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
