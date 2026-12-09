import Link from "next/link";
import { getParty } from "@/data/parties";
import { type Ballot, hasVotes, wasUnopposed } from "@/lib/byelections";

/**
 * A council by-election's recorded count: every candidate, most votes first,
 * with a bar for each. Shares are worked out only for a one-seat contest,
 * where each voter has one vote; in a two-seat contest each voter has two,
 * and a share of the total would mean nothing.
 *
 * Nothing here is estimated. Where Democracy Club has recorded who was elected
 * but not the votes (Scottish councils count by preference, so there is no
 * single total per candidate), the list says who was elected and stops there.
 */

const fmt = new Intl.NumberFormat("en-GB");

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">{label}</dt>
      <dd className="mt-1.5 font-display text-[2.4rem] font-bold leading-none tabular-nums sm:text-[2.75rem]">
        {value}
      </dd>
    </div>
  );
}

export default function ByElectionResult({
  ballot,
  byPreference = false,
}: {
  ballot: Ballot;
  /** A Scottish council, counted by single transferable vote. */
  byPreference?: boolean;
}) {
  const result = ballot.result;
  const counts = result?.counts;
  if (!result || !counts?.length) return null;

  const counted = hasVotes(result);
  const unopposed = wasUnopposed(ballot);
  const total = counted ? counts.reduce((sum, count) => sum + (count.votes ?? 0), 0) : 0;
  const top = counted ? (counts[0].votes ?? 0) : 0;
  const shares = counted && ballot.seats === 1 && total > 0;
  const elected = counts.filter((count) => count.elected);

  return (
    <section className="border-t border-rule-strong pt-6">
      <p className="kicker">Result</p>
      <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.04] tracking-[-0.02em] sm:text-[2.6rem]">
        {elected.length > 1
          ? `${elected.length} councillors elected`
          : unopposed
            ? `${result.winner}, elected unopposed`
            : `${result.winner} won`}
      </h2>

      {counted ? (
        <dl className="mt-6 flex flex-wrap gap-x-14 gap-y-6">
          {result.majority != null ? <Stat label="Majority" value={fmt.format(result.majority)} /> : null}
          <Stat label="Votes for candidates" value={fmt.format(total)} />
        </dl>
      ) : null}

      <ol
        className="mt-7 border-t border-rule-strong"
        aria-label={`${ballot.ward} by-election result, every candidate${counted ? " by votes received" : ""}`}
      >
        {counts.map((count) => {
          const party = count.partySlug ? getParty(count.partySlug) : undefined;
          const colour = party?.colour ?? "var(--ink-soft)";
          return (
            <li key={`${count.name}-${count.party}`} className="border-b border-rule py-3.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className={`font-display text-[1.2rem] leading-tight sm:text-[1.35rem] ${count.elected ? "font-bold" : ""}`}>
                    {count.name}
                  </span>
                  {count.elected ? (
                    <span className="ml-2 align-middle text-[0.62rem] font-bold uppercase tracking-[0.14em] text-oxblood">
                      Elected
                    </span>
                  ) : null}
                </span>
                {counted ? (
                  <span className="shrink-0 font-display text-[1.25rem] font-bold tabular-nums">
                    {shares ? `${(((count.votes ?? 0) / total) * 100).toFixed(1)}%` : fmt.format(count.votes ?? 0)}
                  </span>
                ) : null}
              </div>
              <div className="mt-1 flex min-w-0 items-center gap-2 text-[0.9rem] text-ink-soft">
                <span aria-hidden="true" className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colour }} />
                <span className="truncate">
                  {count.partySlug ? (
                    <Link href={`/parties/${count.partySlug}`} className="link-underline">
                      {count.party}
                    </Link>
                  ) : (
                    count.party
                  )}
                </span>
                {shares ? (
                  <span className="shrink-0 text-ink-faint tabular-nums">· {fmt.format(count.votes ?? 0)} votes</span>
                ) : null}
              </div>
              {counted && top > 0 ? (
                <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink/[0.08]">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${((count.votes ?? 0) / top) * 100}%`, background: colour }}
                  />
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="measure mt-4 text-[0.85rem] leading-snug text-ink-faint">
        {unopposed
          ? "With one candidate for one seat, no poll is held and the candidate is declared elected."
          : counted
            ? `Votes as recorded by Democracy Club; the council's own declaration is the official count.${
                shares
                  ? " Shares are of the votes for candidates, so spoilt ballot papers are left out."
                  : " Each voter had more than one vote, so no shares are given."
              }`
            : `Democracy Club has recorded who was elected but not each candidate's votes.${
                byPreference
                  ? " Scottish councils count by preference, so there is no single total per candidate to print."
                  : " We will add them once they are recorded."
              }`}{" "}
        Party names link to our page on where that party stands.
      </p>
      <p className="mt-3 text-[0.85rem]">
        <a
          href={result.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline font-medium text-ink-soft"
        >
          Source: {result.source.label}
        </a>
      </p>
    </section>
  );
}
