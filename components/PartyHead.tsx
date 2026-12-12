import Link from "next/link";
import type { ReactNode } from "react";

export type HeadSide = {
  slug: string;
  name: string;
  leader: string;
  colour: string;
  /** The leader's portrait, rendered on the server (see HeadFace). */
  face: ReactNode;
  /** The party's own page. */
  href?: string;
};

/**
 * The head of one side of a comparison: the leader's face in a ring of the
 * party's colour, the party, and who leads it. Two of these stand over the
 * two columns of positions, so the comparison reads as two columns under two
 * faces; the page's title or the row of faces above already says who is set
 * against whom, so there is no banner repeating it.
 *
 * Solid ink on parchment, no panel: the colour is the ring and the rule under
 * the column and nothing more, because two fields of party colour side by
 * side would read as a contest staged by us.
 *
 * No hooks, so the comparison board (client) and the pairing pages (server)
 * share it.
 */
export default function PartyHead({ side }: { side: HeadSide | null }) {
  if (!side) {
    return (
      <div className="flex min-w-0 items-center gap-3 sm:gap-4">
        <span
          aria-hidden
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border-2 border-dashed border-rule-strong font-display text-[1.3rem] text-ink-faint sm:h-[82px] sm:w-[82px] sm:text-[1.8rem]"
        >
          ?
        </span>
        <p className="min-w-0 text-[0.9rem] font-semibold leading-snug text-ink-soft sm:text-[1.05rem]">
          Pick a second party
        </p>
      </div>
    );
  }

  const name = (
    <span className="block font-display text-[1.05rem] font-bold leading-[1.05] tracking-[-0.02em] sm:text-[1.7rem] xl:text-[2rem]">
      {side.name}
    </span>
  );

  return (
    <div className="flex min-w-0 items-center gap-2 sm:gap-4">
      <span className="shrink-0 rounded-full p-[2px] sm:p-[3px]" style={{ backgroundColor: side.colour }}>
        <span className="block rounded-full bg-[color:var(--paper)] p-[2px]">{side.face}</span>
      </span>
      <div className="min-w-0">
        {side.href ? (
          <Link href={side.href} className="tap block transition-colors hover:text-oxblood">
            {name}
          </Link>
        ) : (
          name
        )}
        <p className="mt-0.5 truncate text-[0.76rem] text-ink-faint sm:mt-1 sm:text-[0.95rem]">{side.leader}</p>
      </div>
    </div>
  );
}
