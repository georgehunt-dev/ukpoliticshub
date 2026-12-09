import type { Candidate } from "@/lib/constituencies";

/**
 * One election result as a share-of-vote table.
 *
 * Every candidate is listed, not just the top few: the long tail is often the
 * most interesting part of a seat, and trimming it would quietly edit the
 * result. Bars are drawn relative to the winner so the shape of the contest is
 * readable at a glance.
 */

const fmt = new Intl.NumberFormat("en-GB");

/**
 * How far this party ran ahead of or behind its own national share. A party
 * that stood only here has no national figure, and gets an em dash rather than
 * a zero. Those are different statements.
 */
function NationalCell({ share, national }: { share: number; national: number | undefined }) {
  if (national == null) {
    return (
      <td className="py-3.5 pl-3 text-right text-[0.8rem] text-ink-faint tabular-nums" title="Did not stand nationally">
        —
      </td>
    );
  }
  const delta = share - national;
  return (
    <td className="py-3.5 pl-3 text-right text-[0.8rem] tabular-nums">
      <span className={delta >= 0 ? "text-ink-soft" : "text-[color:var(--oxblood)]"}>
        {delta >= 0 ? "+" : "−"}
        {Math.abs(delta).toFixed(1)}
      </span>
    </td>
  );
}

export default function ConstituencyResult({
  candidates,
  label,
  nationalShare,
}: {
  candidates: Candidate[];
  label: string;
  /**
   * Party to national vote share at the same election. Passed only for the
   * general election, setting a by-election against national shares from a
   * different contest would compare two unlike things.
   */
  nationalShare?: Record<string, number>;
}) {
  const total = candidates.reduce((sum, c) => sum + c.votes, 0);
  const top = candidates[0]?.votes ?? 0;
  if (!total || !top) return null;

  return (
    <>
      {/* A phone: each candidate on two lines over a bar, so the share and the
          national comparison are never cut off at the screen's edge, which
          is what the five-column table did at 393px. */}
      <ol className="border-t border-rule-strong sm:hidden" aria-label={`${label} result, every candidate by votes received`}>
        {candidates.map((candidate, i) => {
          const share = (candidate.votes / total) * 100;
          const national = nationalShare?.[candidate.party];
          const delta = national != null ? share - national : null;
          return (
            <li key={`${candidate.name}-${i}`} className="border-b border-rule py-3.5">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                  <span className={`font-display text-[1.12rem] leading-tight ${i === 0 ? "font-bold" : ""}`}>{candidate.name}</span>
                  {i === 0 ? (
                    <span className="ml-2 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-oxblood">Elected</span>
                  ) : null}
                </span>
                <span className="shrink-0 font-display text-[1.25rem] font-bold tabular-nums">{share.toFixed(1)}%</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-3 text-[0.84rem] text-ink-soft">
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: candidate.colour ?? "transparent" }}
                  />
                  <span className="truncate">{candidate.party}</span>
                  <span className="shrink-0 text-ink-faint">· {fmt.format(candidate.votes)}</span>
                </span>
                {nationalShare ? (
                  <span
                    className={`shrink-0 tabular-nums ${delta != null && delta < 0 ? "text-[color:var(--oxblood)]" : "text-ink-faint"}`}
                    title={delta == null ? "Did not stand nationally" : undefined}
                  >
                    {delta == null ? "—" : `${delta >= 0 ? "+" : "−"}${Math.abs(delta).toFixed(1)} vs UK`}
                  </span>
                ) : null}
              </div>
              <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ink/[0.08]">
                <span
                  className="block h-full rounded-full"
                  style={{ width: `${(candidate.votes / top) * 100}%`, background: candidate.colour ?? "var(--ink-soft)" }}
                />
              </span>
            </li>
          );
        })}
      </ol>

    <table className="hidden w-full border-collapse text-left sm:table">
      <caption className="sr-only">
        {label} result, every candidate by votes received
      </caption>
      <thead>
        <tr className="border-b border-rule-strong">
          {[...["Candidate", "Party", "Votes", "Share"], ...(nationalShare ? ["vs UK"] : [])].map(
            (heading, i) => (
              <th
                key={heading}
                scope="col"
                className={`pb-2 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-faint ${
                  i >= 2 ? "text-right" : ""
                }`}
              >
                {heading}
              </th>
            )
          )}
        </tr>
      </thead>
      <tbody>
        {candidates.map((candidate, i) => {
          const share = (candidate.votes / total) * 100;
          return (
            <tr key={`${candidate.name}-${i}`} className="border-b border-rule align-baseline">
              <td className="py-3.5 pr-3">
                <span className={`font-display text-[1.08rem] ${i === 0 ? "font-bold" : "font-normal"}`}>{candidate.name}</span>
                {i === 0 ? (
                  <span className="ml-2 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-oxblood">
                    Elected
                  </span>
                ) : null}
              </td>
              <td className="py-3.5 pr-3 text-[0.88rem] text-ink-soft">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: candidate.colour ?? "transparent" }}
                  />
                  {candidate.party}
                </span>
              </td>
              <td className="py-3.5 pr-3 text-right font-body tabular-nums">
                {fmt.format(candidate.votes)}
              </td>
              <td className="w-[34%] py-3.5 text-right">
                <span className="flex items-center justify-end gap-2.5">
                  <span
                    aria-hidden="true"
                    className="hidden h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.08] sm:block"
                  >
                    <span
                      className="block h-full rounded-full"
                      style={{
                        width: `${(candidate.votes / top) * 100}%`,
                        background: candidate.colour ?? "var(--ink-soft)",
                      }}
                    />
                  </span>
                  <span className="shrink-0 tabular-nums">{share.toFixed(1)}%</span>
                </span>
              </td>
              {nationalShare ? <NationalCell share={share} national={nationalShare[candidate.party]} /> : null}
            </tr>
          );
        })}
      </tbody>
    </table>
    </>
  );
}
