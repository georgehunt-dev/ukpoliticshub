import Link from "next/link";
import Explain from "@/components/Explain";
import PolicyIcon from "@/components/PolicyIcon";
import Portrait from "@/components/Portrait";
import PolicyDetail from "@/components/PolicyDetail";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { NO_POSITION, POLICY_AREAS } from "@/data/policy-areas";
import { formatDate } from "@/components/ui";
import { isPlural, nameInSentence, type IssueView, type PairView } from "@/lib/compare";
import { spectrumBand } from "@/lib/spectrum";
import type { Party } from "@/lib/types";

/**
 * Comparison rows.
 *
 * The summary line carries the page: six of those scan in seconds, where six
 * full positions would be a wall. The detail sits behind "In full"
 * (PolicyDetail), which works without JavaScript and stays crawlable.
 */

/** Each party's share in the current rolling average. */
const POLL = Object.fromEntries(pollAverage.map((entry) => [entry.party, entry.pct]));

function Missing() {
  return <p className="text-[0.86rem] leading-relaxed text-ink-faint">{NO_POSITION}</p>;
}

/**
 * Every party on one issue, ordered left to right by spectrum placement.
 *
 * Who (the leader's face, the party, where it stands in the polls) and then
 * the position, set large under a rule in the party's colour. The poll share
 * answers "and does anyone back them"; it is cited under the list. The
 * numeric placement that used to close each row is left to the order of the
 * rows and to /how-we-work, where it is explained.
 */
export function IssueComparison({ view }: { view: IssueView }) {
  const hasRestore = view.rows.some((row) => row.party.slug === "restore-britain");
  return (
    <>
      <ol className="mt-6 border-t border-rule-strong">
        {view.rows.map(({ party, policy }) => (
          <li
            key={party.slug}
            className="grid items-start gap-x-8 gap-y-3 border-b border-rule py-5 sm:grid-cols-[15rem_minmax(0,1fr)] sm:py-6 lg:grid-cols-[17rem_minmax(0,1fr)]"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="shrink-0 rounded-full p-[2.5px]" style={{ backgroundColor: party.colour }}>
                <span className="block rounded-full bg-[color:var(--paper)] p-[2px]">
                  <Portrait slug={party.leader.slug} name={party.leader.name} size="md" party={party.slug} accent={party.colour} />
                </span>
              </span>
              <div className="min-w-0">
                <Link
                  href={`/parties/${party.slug}`}
                  className="block font-display text-[1.35rem] leading-tight transition-colors hover:text-oxblood"
                >
                  {party.shortName}
                </Link>
                <p className="text-[0.82rem] text-ink-faint">{party.leader.name}</p>
                {POLL[party.slug] != null ? (
                  <p className="mt-0.5 text-[0.82rem] text-ink-soft">
                    <span className="font-display text-[1rem] tabular text-ink">{POLL[party.slug].toFixed(1)}%</span> in the polls
                  </p>
                ) : null}
              </div>
            </div>

            <div className="min-w-0 border-l-[3px] pl-4 sm:pl-6" style={{ borderColor: policy ? party.colour : "var(--rule)" }}>
              {policy ? (
                <>
                  <p className="font-display text-[1.2rem] leading-[1.25] sm:text-[1.5rem]">
                    <Explain text={policy.summary} />
                  </p>
                  <PolicyDetail policy={policy} partyHref={`/parties/${party.slug}`} className="mt-2" />
                </>
              ) : (
                <Missing />
              )}
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[0.84rem] leading-relaxed text-ink-faint">
        Polling:{" "}
        <a href={POLL_AVERAGE_SOURCE.url} target="_blank" rel="noopener noreferrer" className="link-underline">
          PollCheck seven-poll average
        </a>{" "}
        at {formatDate(POLL_AVERAGE_AS_OF)}.
        {hasRestore
          ? " Restore Britain\u2019s figure is averaged from the most recent polls that name the party, so it is not on quite the same basis as the others\u2019."
          : ""}
      </p>
    </>
  );
}

/** "sits on the centre-left", or "is the furthest right of the six". */
function placement(party: Party): string {
  const band = spectrumBand(party.spectrum);
  const verb = isPlural(party) ? "sit" : "sits";
  if (band === "Furthest right") return `${isPlural(party) ? "are" : "is"} the furthest right of the six`;
  if (band === "Centre") return `${verb} in the centre`;
  return `${verb} on the ${band.toLowerCase()}`;
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The answer, first: the question people type ("what's the difference
 * between Labour and the Green Party?") as the heading, and under it what the
 * site already holds on the two, in plain sentences. Every fact is one the
 * site prints elsewhere with its source: our placement (and how we make it),
 * the leaders, the poll average, and how many of the ten issues each has a
 * sourced position on. Nothing here weighs one party against the other; the
 * issues below do that in the parties' own terms.
 */
export function PairInBrief({ view }: { view: PairView }) {
  const { left, right, rows } = view;
  const apart = Math.abs(left.spectrum - right.spectrum);
  const stated = (side: "left" | "right") => rows.filter((row) => row[side]).length;
  const hasRestore = left.slug === "restore-britain" || right.slug === "restore-britain";
  const leftPoll = POLL[left.slug];
  const rightPoll = POLL[right.slug];
  const issues = POLICY_AREAS.length === 10 ? "ten" : String(POLICY_AREAS.length);

  return (
    <section className="measure">
      <h2 className="font-display text-[1.7rem] leading-tight sm:text-[2.1rem]">
        What&rsquo;s the difference between {nameInSentence(left)} and {nameInSentence(right)}?
      </h2>
      <p className="mt-4 text-[1.08rem] leading-relaxed text-ink-soft">
        On our placement, {nameInSentence(left)} {placement(left)} and{" "}
        {isPlural(left) ? "are" : "is"} led by {left.leader.name};{" "}
        {nameInSentence(right)} {placement(right)} and {isPlural(right) ? "are" : "is"} led by{" "}
        {right.leader.name}. That puts them {apart} {apart === 1 ? "point" : "points"} apart on our
        scale of &minus;10 to +10 (
        <Link href="/how-we-work#spectrum" className="link-underline">
          how we place parties
        </Link>
        ).
      </p>
      {leftPoll != null && rightPoll != null ? (
        <p className="mt-3 text-[1.08rem] leading-relaxed text-ink-soft">
          In the{" "}
          <a
            href={POLL_AVERAGE_SOURCE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline"
          >
            PollCheck seven-poll average
          </a>{" "}
          at {formatDate(POLL_AVERAGE_AS_OF)}, {nameInSentence(left)} {isPlural(left) ? "are" : "is"} on{" "}
          {leftPoll.toFixed(1)}% and {nameInSentence(right)} on {rightPoll.toFixed(1)}%.
          {hasRestore
            ? " Restore Britain\u2019s figure is averaged from the most recent polls that name the party, as not every pollster asks about it, so it is not on quite the same basis as the other parties\u2019."
            : ""}
        </p>
      ) : null}

      <dl className="mt-6 grid gap-5 sm:grid-cols-2">
        {[left, right].map((party) => (
          <div key={party.slug} className="border-t-[3px] pt-3" style={{ borderColor: party.colour }}>
            <dt className="kicker kicker-muted">{capitalise(nameInSentence(party))} in a line</dt>
            <dd className="mt-1.5 text-[1rem] leading-relaxed">{party.spectrumGloss}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-6 text-[1rem] leading-relaxed text-ink-soft">
        Above, all {issues} issues side by side, each in the party&rsquo;s own published terms.{" "}
        {stated("left") === POLICY_AREAS.length && stated("right") === POLICY_AREAS.length ? (
          <>We have a sourced position for both on every one.</>
        ) : (
          <>
            We have a sourced position for {nameInSentence(left)} on {stated("left")} of them and for{" "}
            {nameInSentence(right)} on {stated("right")}.
          </>
        )}
      </p>
    </section>
  );
}

/**
 * Two parties down every issue, set out as the comparison board sets one:
 * the issue, then the two positions side by side under a rule in each
 * party's colour, the further-left party always on the left. Side by side on
 * a phone too: the point of the page is reading one against the other.
 *
 * There used to be a sticky header of the two names over the rows; the two
 * faces heading the columns above (PartyHead) say which side is which, and
 * each rule carries the colour, so nothing follows the reader down the page.
 */
export function PairComparison({ view }: { view: PairView }) {
  const { left, right, rows } = view;

  return (
    <ol className="border-b border-rule">
      {rows.map(({ area, left: l, right: r }) => (
        <li
          key={area.id}
          id={area.id}
          className="grid scroll-mt-24 gap-x-10 border-t border-rule py-6 sm:py-8 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)]"
        >
          <div>
            <h3 className="flex items-center gap-2.5 font-display text-[1.3rem] leading-tight sm:text-[1.6rem] lg:items-start lg:text-[1.45rem]">
              <PolicyIcon area={area.id} className="h-6 w-6 shrink-0 text-ink-soft sm:h-7 sm:w-7 lg:mt-0.5" />
              <Link href={`/compare/${area.id}`} className="transition-colors hover:text-oxblood">
                {area.name}
              </Link>
            </h3>
            <p className="mt-1 max-w-3xl text-[0.9rem] leading-snug text-ink-faint sm:text-[0.95rem]">
              {area.question}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 sm:gap-8 lg:mt-0">
            {[
              { policy: l, party: left },
              { policy: r, party: right },
            ].map(({ policy, party }) => (
              <div
                key={party.slug}
                className="min-w-0 border-t-[3px] pt-3"
                style={{ borderColor: policy ? party.colour : "var(--rule)" }}
              >
                {policy ? (
                  <>
                    <p className="font-display text-[1.08rem] leading-[1.25] sm:text-[1.4rem]">
                      <Explain text={policy.summary} />
                    </p>
                    <PolicyDetail policy={policy} partyHref={`/parties/${party.slug}`} className="mt-2.5" />
                  </>
                ) : (
                  <Missing />
                )}
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
