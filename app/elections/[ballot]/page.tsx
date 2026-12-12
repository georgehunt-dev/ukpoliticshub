import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import PlaceHero from "@/components/PlaceHero";
import ShareRow from "@/components/ShareRow";
import { formatDate } from "@/components/ui";
import {
  allBallots,
  type Ballot,
  ballotStatus,
  type BallotStatus,
  BYELECTION_SOURCE,
  daysUntil,
  getBallot,
  hasVotes,
  POLLING_STATION_FINDER,
  pollsCloseAt,
  resultLine,
  sameDay,
  shortParty,
  wasUnopposed,
} from "@/lib/byelections";
import ByElectionResult from "@/components/ByElectionResult";
import { councilCredit } from "@/lib/council-photos";
import { getPhoto } from "@/lib/photos";
import { seatPhotoCredit } from "@/lib/seat-photos";
import { getParty } from "@/data/parties";
import { photoForBallot, placeForWard, seatsForCouncil } from "@/lib/local";
import { clip, firstThatFits, pageMeta, SITE_URL } from "@/lib/seo";
import { BreadcrumbStructuredData, ByElectionStructuredData } from "@/components/StructuredData";

export function generateStaticParams() {
  return allBallots().map(({ ballot }) => ({ ballot: ballot.slug }));
}

/** The status (open, counting, declared) moves with the clock, so hourly. */
export const revalidate = 3600;

const fmt = new Intl.NumberFormat("en-GB");

/** "Thursday 10 December 2026": polling day is always named in full. */
function longDay(date: string): string {
  /* Built by hand: some runtimes put a comma after the weekday. */
  const day = new Date(`${date}T12:00:00Z`);
  const weekday = day.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const rest = day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `${weekday} ${rest}`;
}

function partyList(ballot: Ballot): string {
  const parties = [...new Set(ballot.candidates.map((candidate) => shortParty(candidate.party)))];
  return parties.length > 4 ? `${parties.slice(0, 4).join(", ")} and others` : parties.join(", ");
}


export async function generateMetadata({
  params,
}: PageProps<"/elections/[ballot]">): Promise<Metadata> {
  const { ballot: slug } = await params;
  const entry = getBallot(slug);
  if (!entry) return { title: "By-election not found" };

  const { ballot, date } = entry;
  const status = ballotStatus(date, Boolean(ballot.result));
  const year = date.slice(0, 4);
  /* What people search is "[ward] by election": before the poll they want
     who is standing, after it the result. The title says which this page
     has, so a reader can tell from the results page. */
  const before = status === "upcoming" || status === "polling";
  const title = before
    ? firstThatFits(
        `${ballot.ward} by-election ${year}: candidates, ${ballot.council}`,
        `${ballot.ward} by-election ${year}: who is standing`,
        `${ballot.ward} by-election ${year}`
      )
    : firstThatFits(
        `${ballot.ward} by-election ${year}: result, ${ballot.council}`,
        `${ballot.ward} by-election ${year} result`,
        `${ballot.ward} by-election ${year}`
      );
  const description = ballot.result
    ? `${ballot.ward}, ${ballot.council}, ${formatDate(date)}: ${resultLine(ballot)} ${
        hasVotes(ballot.result) ? "Every candidate's votes" : "Every candidate"
      }, and where the ward is.`
    : before
      ? `${ballot.candidates.length} candidates for ${ballot.ward}, ${ballot.council}, on ${longDay(date)}: ${partyList(ballot)}. Polls open 7am to 10pm.`
      : `The ${ballot.ward} by-election in ${ballot.council} on ${formatDate(date)}: all ${ballot.candidates.length} candidates (${partyList(ballot)}) and where the result is published.`;

  return pageMeta({
    title,
    description: clip(description),
    path: `/elections/${ballot.slug}`,
    shareTitle: `${ballot.ward} by-election, ${ballot.council}`,
    ownCard: true,
  });
}

/** A small label on the photograph saying where the contest stands. */
function StatusChip({ status, date }: { status: BallotStatus; date: string }) {
  const days = daysUntil(date);
  const text = {
    upcoming: days === 1 ? "Polling day is tomorrow" : `Polling day in ${days} days`,
    polling: "Polls open now, until 10pm",
    counting: "Polls closed · count under way",
    declared: "Result declared",
    unrecorded: "Past by-election",
  }[status];
  const live = status === "polling" || status === "counting";
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/14 px-3.5 py-1.5 text-[0.82rem] font-bold uppercase tracking-[0.12em] text-white ring-1 ring-white/25 backdrop-blur-sm">
      {live ? <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#ff5a5f]" /> : null}
      {text}
    </span>
  );
}

export default async function BallotPage({ params }: PageProps<"/elections/[ballot]">) {
  const { ballot: slug } = await params;
  const entry = getBallot(slug);
  if (!entry) notFound();

  const { ballot, date } = entry;
  const now = new Date();
  const status = ballotStatus(date, Boolean(ballot.result), now);
  const before = status === "upcoming" || status === "polling";
  const picture = photoForBallot(ballot);
  const closesAt = pollsCloseAt(date);
  const opensAt = new Date(closesAt.getTime() - 15 * 3_600_000);
  const where = placeForWard(ballot.ward, ballot.council);
  const overlaps = where ? [] : seatsForCouncil(ballot.council).slice(0, 6);
  const others = sameDay(date, ballot.slug);
  const seats = ballot.seats === 1 ? "one seat" : `${ballot.seats} seats`;

  const url = `${SITE_URL}/elections/${ballot.slug}`;
  const shareText = ballot.result
    ? `${ballot.ward} by-election, ${ballot.council}: ${resultLine(ballot)}`
    : before
      ? `${ballot.ward} by-election, ${ballot.council}, on ${longDay(date)}: ${ballot.candidates.length} candidates standing. Here is who.`
      : `${ballot.ward} by-election, ${ballot.council}, ${formatDate(date)}: who stood.`;

  const eyebrow = (
    <>
      <Link
        href="/elections/by-elections"
        className="underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
      >
        Council by-election
      </Link>{" "}
      · {ballot.council}
    </>
  );
  const title = `${ballot.ward} by-election`;
  const standfirst = {
    upcoming: `${longDay(date)}, polls open 7am to 10pm. ${ballot.candidates.length} candidates for ${seats} on ${ballot.council} council.`,
    polling: `Polls are open today, ${longDay(date)}, until 10pm. ${ballot.candidates.length} candidates for ${seats} on ${ballot.council} council.`,
    counting: `Polls closed at 10pm on ${longDay(date)}. ${ballot.candidates.length} candidates stood for ${seats} on ${ballot.council} council.`,
    declared: !ballot.result
      ? ""
      : wasUnopposed(ballot)
        ? `${resultLine(ballot)} Polling day would have been ${longDay(date)}.`
        : `${resultLine(ballot)} ${ballot.candidates.length} candidates stood for ${seats} on ${ballot.council} council, on ${longDay(date)}.`,
    unrecorded: `Held on ${longDay(date)}. ${ballot.candidates.length} candidates stood for ${seats} on ${ballot.council} council.`,
  }[status];

  const actions = (
    <>
      <ShareRow
        url={url}
        title={`${ballot.ward} by-election`}
        text={shareText}
        kind="by-election"
        tone="dark"
        compact
      />
      {before ? (
        <a
          href={POLLING_STATION_FINDER.url}
          target="_blank"
          rel="noopener noreferrer"
          className="pill pill-ghost pill-sm"
        >
          Find your polling station
        </a>
      ) : null}
    </>
  );

  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "Elections", path: "/elections" },
          { name: "Council by-elections", path: "/elections/by-elections" },
          { name: `${ballot.ward} by-election`, path: `/elections/${ballot.slug}` },
        ]}
      />
      <ByElectionStructuredData
        slug={ballot.slug}
        ward={ballot.ward}
        council={ballot.council}
        date={date}
        opensAt={opensAt.toISOString()}
        closesAt={closesAt.toISOString()}
        candidates={ballot.candidates}
        sourceUrl={ballot.source.url}
      />
      {/* A photograph of the council area, or of a town in it, captioned as
          exactly that. There is no free source of representative pictures of
          individual wards, and putting a picture of the wrong end of the
          borough under a ward name would be a small lie on every one of these
          pages. Where we hold neither, a landscape of England stands in and
          the page says so: every council we cannot place is an English
          county. */}
      {picture ? (
        <PlaceHero
          src={picture.photo.file}
          alt={`${picture.photo.shows}, in the ${ballot.council} council area`}
          position={picture.kind === "council" ? picture.photo.position : undefined}
          eyebrow={eyebrow}
          title={title}
          standfirst={standfirst}
          meta={<StatusChip status={status} date={date} />}
          actions={actions}
          caption={
            <>
              {picture.kind === "council" ? (
                <>
                  {picture.photo.shows.charAt(0).toUpperCase() + picture.photo.shows.slice(1)}: a photograph
                  of the {ballot.council} area, not of{" "}
                  {ballot.ward} itself.
                </>
              ) : (
                <>
                  Photograph shows {picture.photo.shows}, a {picture.photo.placeType.toLowerCase()} in
                  the {ballot.council} council area, not {ballot.ward} itself.
                </>
              )}{" "}
              Photo:{" "}
              {picture.photo.descriptionUrl ? (
                <a
                  href={picture.photo.descriptionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 underline-offset-2"
                >
                  {picture.kind === "council" ? councilCredit(picture.photo) : seatPhotoCredit(picture.photo)}
                </a>
              ) : picture.kind === "council" ? (
                councilCredit(picture.photo)
              ) : (
                seatPhotoCredit(picture.photo)
              )}
            </>
          }
        />
      ) : (
        <PageHero
          photo="england"
          alt={getPhoto("england")?.description ?? "A landscape in England."}
          size="compact"
          eyebrow={eyebrow}
          title={title}
          standfirst={standfirst}
          meta={<StatusChip status={status} date={date} />}
          actions={actions}
        />
      )}

      <div className="shell py-12 sm:py-16">
        {!picture ? (
          <p className="mb-8 text-[0.85rem] leading-snug text-ink-faint">
            Photograph shows England, not {ballot.ward}. We don&rsquo;t hold a picture of a place
            in {ballot.council}.
          </p>
        ) : null}

        {/* ── The result, or where it stands ─────────────────────────────── */}
        {ballot.result?.counts?.length ? (
          <ByElectionResult
            ballot={ballot}
            byPreference={seatsForCouncil(ballot.council)[0]?.nation === "Scotland"}
          />
        ) : ballot.result ? (
          <section className="border-t border-rule-strong pt-6">
            <h2 className="kicker">Result</h2>
            <p className="mt-2 font-display text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.75rem]">
              {ballot.result.winner} ({ballot.result.party})
            </p>
            {ballot.result.majority != null || ballot.result.turnoutPct != null ? (
              <dl className="mt-6 flex flex-wrap gap-x-14 gap-y-6">
                {ballot.result.majority != null ? (
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                      Majority
                    </dt>
                    <dd className="mt-1.5 font-display text-[2.75rem] font-bold leading-none tabular">
                      {fmt.format(ballot.result.majority)}
                    </dd>
                  </div>
                ) : null}
                {ballot.result.turnoutPct != null ? (
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                      Turnout
                    </dt>
                    <dd className="mt-1.5 font-display text-[2.75rem] font-bold leading-none tabular">
                      {ballot.result.turnoutPct}%
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            <p className="mt-5 text-[0.85rem]">
              <a
                href={ballot.result.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium text-ink-soft"
              >
                Source: {ballot.result.source.label}
              </a>
            </p>
          </section>
        ) : status === "counting" ? (
          <section className="border-t border-rule-strong pt-6">
            <h2 className="kicker">Result</h2>
            <p className="measure mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
              Polls have closed and the count is under way. We will publish the result here once
              the council declares it. We would rather leave this blank than print a projection.
            </p>
          </section>
        ) : status === "unrecorded" ? (
          <section className="border-t border-rule-strong pt-6">
            <h2 className="kicker">Result</h2>
            <p className="measure mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
              We have not recorded the result of this by-election. {ballot.council} declares it,
              and{" "}
              <a
                href={ballot.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium"
              >
                Democracy Club&rsquo;s page for this ballot
              </a>{" "}
              lists who was elected.
            </p>
          </section>
        ) : null}

        {/* ── The ballot paper. Once the count is in, the result above lists
            every candidate, so this would only repeat it. ──────────────── */}
        {ballot.result?.counts?.length ? null : (
        <section className={status === "upcoming" || status === "polling" ? "" : "mt-14"}>
          <div className="border-t border-rule-strong pt-6">
            <p className="kicker">{before ? "On the ballot paper" : "Who stood"}</p>
            <h2 className="mt-2 text-balance font-display text-[2rem] leading-[1.04] tracking-[-0.02em] sm:text-[2.6rem]">
              {before ? `Who is standing in ${ballot.ward}` : `The ${ballot.candidates.length} candidates`}
            </h2>
            <p className="mt-2.5 text-[1rem] leading-relaxed text-ink-soft">
              {ballot.candidates.length} candidates for {seats}, in the council&rsquo;s own
              alphabetical order.
            </p>
          </div>

          <ul className="mt-5 border-t border-rule">
            {ballot.candidates.map((candidate) => {
              const party = candidate.partySlug ? getParty(candidate.partySlug) : undefined;
              const won = ballot.result?.winner === candidate.name;
              return (
                <li
                  key={`${candidate.name}-${candidate.party}`}
                  className="flex items-center gap-3.5 border-b border-rule py-4"
                >
                  <span
                    aria-hidden="true"
                    className="h-9 w-1.5 shrink-0 rounded-full"
                    style={{ background: party?.colour ?? "var(--rule-strong)" }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[1.3rem] leading-tight sm:text-[1.5rem]">
                      {candidate.name}
                      {won ? (
                        <span className="ml-2 align-middle font-body text-[0.62rem] font-bold uppercase tracking-[0.14em] text-oxblood">
                          Elected
                        </span>
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-[0.95rem] text-ink-soft">
                      {candidate.partySlug ? (
                        <Link href={`/parties/${candidate.partySlug}`} className="link-underline">
                          {candidate.party}
                        </Link>
                      ) : (
                        candidate.party
                      )}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>

          <p className="measure mt-4 text-[0.85rem] leading-snug text-ink-faint">
            Party names link to our own page on where that party stands. Candidates standing as
            independents, or for parties we do not cover, are listed without a link rather than
            pointed somewhere that does not describe them.
          </p>
        </section>
        )}

        {/* ── Where it is, and who the MP is ─────────────────────────────── */}
        {where || overlaps.length ? (
          <section className="mt-14 border-t border-rule-strong pt-6">
            <h2 className="kicker">Where this is</h2>
            {where ? (
              <>
                <p className="mt-2 max-w-3xl text-[1.1rem] leading-relaxed text-ink-soft sm:text-[1.2rem]">
                  {where.place} is in the{" "}
                  <Link href={`/constituencies/${where.seat.slug}`} className="link-underline font-semibold text-ink">
                    {where.seat.name}
                  </Link>{" "}
                  constituency
                  {where.seat.mp ? (
                    <>
                      , whose MP is {where.seat.mp.name}
                      {where.seat.mp.party ? ` (${where.seat.mp.party})` : ""}
                    </>
                  ) : null}
                  .
                </p>
                <p className="mt-2 text-[0.85rem] leading-snug text-ink-faint">
                  The ward is named after {where.place}; a ward can cross a constituency
                  boundary.
                </p>
                <p className="mt-5">
                  {/* Long seat names wrap rather than run off a phone's screen. */}
                  <Link
                    href={`/constituencies/${where.seat.slug}`}
                    className="pill pill-outline pill-sm max-w-full whitespace-normal! py-2.5! text-left"
                  >
                    {where.seat.name}: the MP and the 2024 result
                  </Link>
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft">
                  {ballot.council}&rsquo;s area overlaps these constituencies:
                </p>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {overlaps.map((seat) => (
                    <li key={seat.slug}>
                      <Link
                        href={`/constituencies/${seat.slug}`}
                        className="link-underline font-display text-[1.15rem] text-ink-soft"
                      >
                        {seat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        ) : null}

        {/* ── Pass it on ─────────────────────────────────────────────────── */}
        <section className="mt-14 border-t border-rule-strong pt-6">
          <p className="kicker">Pass it on</p>
          <h2 className="mt-2 text-balance font-display text-[1.75rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
            {before ? `Know someone who votes in ${ballot.ward}?` : `Know someone in ${ballot.ward}?`}
          </h2>
          <p className="measure mt-2.5 text-[1.02rem] leading-relaxed text-ink-soft">
            {before
              ? "Send them the date, who is standing and where to find their polling station."
              : ballot.result
                ? hasVotes(ballot.result)
                  ? "Send them who won, and every candidate's votes."
                  : "Send them who won, and who else stood."
                : "Send them who stood, and where to find the result."}
          </p>
          <ShareRow
            url={url}
            title={`${ballot.ward} by-election`}
            text={shareText}
            whatsappText={ballot.result ? "Our local election results are in 👀" : undefined}
            kind="by-election"
            className="mt-5"
          />
        </section>

        {/* ── The rest of the day ────────────────────────────────────────── */}
        {others.length ? (
          <section className="mt-14 border-t border-rule pt-6">
            <h2 className="kicker kicker-muted">Also on {formatDate(date)}</h2>
            <ul className="mt-3 grid gap-x-8 sm:grid-cols-2">
              {others.map((other) => (
                <li key={other.slug} className="border-b border-rule">
                  <Link href={`/elections/${other.slug}`} className="tap group block py-3">
                    <span className="font-display text-[1.15rem] leading-tight group-hover:text-oxblood">
                      {other.ward}
                    </span>
                    <span className="text-[0.9rem] text-ink-soft"> · {other.council}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-10">
          <Link href="/elections/by-elections" className="pill pill-outline pill-sm">
            Every by-election, ward by ward
          </Link>
        </div>

        <EmailCapture
          className="mt-14"
          heading="Where Britain stands, every morning"
          blurb="One email each morning: the polls, the news from both sides, and what is coming up."
          reason="By-elections"
        />

        <footer className="mt-14 border-t border-rule pt-6">
          <p className="eyebrow mb-2">Source</p>
          <p className="measure text-[0.95rem] leading-relaxed text-ink-soft">
            The date and the candidate list come from{" "}
            <a
              href={ballot.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {BYELECTION_SOURCE.label}
            </a>
            , recorded against {ballot.council}&rsquo;s published statement of persons nominated.
            {ballot.result?.origin === "democracy-club"
              ? " The result is as Democracy Club recorded it after the count; the council's own declaration is the official record."
              : ""}
            {where || overlaps.length
              ? " The constituency is matched from the same place data as our seat pages."
              : ""}{" "}
            The polling station finder is{" "}
            <a
              href={POLLING_STATION_FINDER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {POLLING_STATION_FINDER.label}
            </a>
            , also run by Democracy Club.
          </p>
        </footer>
      </div>
    </>
  );
}
