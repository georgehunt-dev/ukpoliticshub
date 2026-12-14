import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ConstituencyResult from "@/components/ConstituencyResult";
import ProfileCallout from "@/components/ProfileCallout";
import MySeatButton from "@/components/MySeatButton";
import PageHero from "@/components/PageHero";
import PlaceHero from "@/components/PlaceHero";
import Portrait from "@/components/Portrait";
import SafetyMeter from "@/components/SafetyMeter";
import ShareRow from "@/components/ShareRow";
import { BreadcrumbStructuredData, ConstituencyStructuredData } from "@/components/StructuredData";
import { OfficialFigure, SectionHeading, formatDate } from "@/components/ui";
import { getParty } from "@/data/parties";
import { ballotStatus, wonBy } from "@/lib/byelections";
import {
  CONSTITUENCIES,
  CONSTITUENCY_SOURCE,
  electionLabel,
  type ElectionResult,
  getConstituency,
  photoForNation,
  safetyOf,
} from "@/lib/constituencies";
import { ballotsForSeat, nearbySeats } from "@/lib/local";
import { credit, getPhoto } from "@/lib/photos";
import { getPortrait, personSlug } from "@/lib/portraits";
import type { PartySlug } from "@/lib/types";
import { headlinePlaces, PLACE_SOURCE, placesInSeat } from "@/lib/places";
import { seatPhoto, seatPhotoCredit } from "@/lib/seat-photos";
import { NATIONAL, seatContext } from "@/lib/seat-context";
import { DESCRIPTION_ROOM, firstThatFits, pageMeta, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return CONSTITUENCIES.map((seat) => ({ slug: seat.slug }));
}

const fmt = new Intl.NumberFormat("en-GB");

export async function generateMetadata({
  params,
}: PageProps<"/constituencies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const seat = getConstituency(slug);
  if (!seat) return { title: "Constituency not found" };

  const mp = seat.mp ? `${seat.mp.name} (${seat.mp.party ?? "no party listed"})` : "The seat is vacant";
  const latest = seat.byElection ?? seat.election;
  const majority =
    latest?.majority != null ? `, majority ${fmt.format(latest.majority)} in ${latest.date?.slice(0, 4) ?? "2024"}` : "";
  // Naming the towns is what makes the description match how people search:
  // almost nobody types a constituency name. As many as fit in a search
  // result, up to three, rather than a list Google cuts off halfway.
  const places = headlinePlaces(seat.slug, 3).map((place) => place.name);
  const describe = (count: number) =>
    `Who is the MP for ${seat.name}? ${mp}${majority}. How safe the seat is and every candidate's vote.${
      count ? ` Covers ${places.slice(0, count).join(", ")}.` : ""
    }`;
  let count = places.length;
  while (count > 0 && describe(count).length > DESCRIPTION_ROOM) count--;

  return pageMeta({
    title: firstThatFits(
      `${seat.name} constituency: MP and 2024 result`,
      `${seat.name} MP and 2024 result`,
      `${seat.name} constituency`
    ),
    description: describe(count),
    path: `/constituencies/${seat.slug}`,
    shareTitle: seat.mp ? `${seat.name}: ${seat.mp.name}, MP` : `${seat.name} constituency`,
    ownCard: true,
  });
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="min-w-0 border-t border-rule-strong pt-3 sm:pt-4">
      <p className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-faint sm:text-[0.75rem]">{label}</p>
      <p className="mt-1.5 font-display text-[1.7rem] font-bold leading-none tracking-[-0.02em] tabular sm:mt-2 sm:text-[2.6rem]">
        {value}
      </p>
      {note ? <p className="mt-1.5 text-[0.8rem] leading-snug text-ink-soft sm:text-[0.9rem]">{note}</p> : null}
    </div>
  );
}

/** One election: the headline numbers, then every candidate. */
function Result({
  result,
  title,
  eyebrow,
  standfirst,
  footnote,
  /** Only the general election is set against the national picture. */
  compareToNation = false,
}: {
  result: ElectionResult;
  title: string;
  eyebrow?: string;
  standfirst?: string;
  footnote?: React.ReactNode;
  compareToNation?: boolean;
}) {
  const label = electionLabel(result);
  const turnoutDelta =
    compareToNation && result.turnoutPct != null ? result.turnoutPct - NATIONAL.turnoutPct : null;
  return (
    <section className="mt-16">
      <SectionHeading eyebrow={eyebrow ?? label} title={title} standfirst={standfirst} />

      <div className="mt-6 grid grid-cols-3 gap-4 sm:mt-7 sm:gap-8">
        <Stat
          label="Majority"
          value={result.majority != null ? fmt.format(result.majority) : "—"}
          note={result.majorityPct != null ? `${result.majorityPct.toFixed(1)}% of votes` : undefined}
        />
        <Stat
          label="Turnout"
          value={result.turnoutPct != null ? `${result.turnoutPct.toFixed(1)}%` : "—"}
          note={
            turnoutDelta != null
              ? `${turnoutDelta >= 0 ? "+" : "−"}${Math.abs(turnoutDelta).toFixed(1)} on the UK's ${NATIONAL.turnoutPct.toFixed(1)}%`
              : result.electorate != null
                ? `of ${fmt.format(result.electorate)} registered`
                : undefined
          }
        />
        <Stat
          label="Votes"
          value={fmt.format(result.totalVotes)}
          note={`${result.candidates.length} candidates`}
        />
      </div>

      <div className="mt-4">
        <OfficialFigure />
      </div>

      <div className="mt-6 overflow-x-auto sm:mt-8">
        <ConstituencyResult
          candidates={result.candidates}
          label={label}
          nationalShare={compareToNation ? NATIONAL.share : undefined}
        />
      </div>

      {footnote ? (
        <p className="measure mt-5 text-[0.9rem] leading-relaxed text-ink-soft">{footnote}</p>
      ) : null}
    </section>
  );
}

/** The MP's party as one of the six the site covers, for the crest badge. */
const PARTY_SLUG: Record<string, PartySlug> = {
  Labour: "labour",
  "Labour (Co-op)": "labour",
  Conservative: "conservative",
  "Reform UK": "reform",
  "Liberal Democrat": "liberal-democrats",
  "Green Party": "green",
  "Restore Britain": "restore-britain",
};

/** How many named places to print before folding the rest away. */
const PLACES_SHOWN = 24;

export default async function ConstituencyPage({ params }: PageProps<"/constituencies/[slug]">) {
  const { slug } = await params;
  const seat = getConstituency(slug);
  if (!seat) notFound();

  // A photograph of a named town in the seat, where we have one. The nation
  // photograph is the fallback, not the default. It was the same picture on
  // 543 pages.
  const local = seatPhoto(seat.slug);
  const photo = getPhoto(photoForNation(seat.nation));
  const election = seat.election;
  const byElection = seat.byElection;
  const latest = byElection ?? election;
  const winner = election?.candidates[0];
  const runnerUp = election?.candidates[1];
  const safety = safetyOf(election?.majorityPct ?? null);
  const nearby = nearbySeats(seat.slug);
  const context = election ? seatContext(election) : null;
  const places = headlinePlaces(seat.slug);
  /* Every named place but the hamlets, so "which constituency is Cove in"
     finds its answer, in the order lib/places ranks them. */
  const named = placesInSeat(seat.slug).filter((place) => place.type !== "Hamlet");
  const ballots = ballotsForSeat(seat.slug);
  const now = new Date();

  const mpPartySlug = seat.mp?.party ? PARTY_SLUG[seat.mp.party] : undefined;
  const mpParty = mpPartySlug ? getParty(mpPartySlug) : undefined;
  const mpPortraitSlug = seat.mp ? personSlug(seat.mp.name) : undefined;
  const mpHasPortrait = mpPortraitSlug ? Boolean(getPortrait(mpPortraitSlug)) : false;

  const url = `${SITE_URL}/constituencies/${seat.slug}`;
  const shareText = seat.mp
    ? `Who is the MP for ${seat.name}? ${seat.mp.name}${seat.mp.party ? ` (${seat.mp.party})` : ""}${
        latest?.majority != null ? `, by ${fmt.format(latest.majority)} votes` : ""
      }.`
    : `${seat.name}: the MP, the 2024 result and how safe the seat is.`;

  const eyebrow = `${seat.nation} · Constituency`;
  const standfirst = places.length ? (
    <>
      Covers{" "}
      {places
        .slice(0, 4)
        .map((place) => place.name)
        .join(" · ")}
      {places.length > 4 ? " and more" : ""}
    </>
  ) : undefined;

  /* The answer to the question most readers arrive with, on the photograph
     itself: on a phone the first screen used to be the picture and the name
     and nothing else. */
  const mpLine = seat.mp ? (
    <div className="flex items-center gap-3.5">
      {mpHasPortrait && mpPortraitSlug ? (
        <Portrait
          slug={mpPortraitSlug}
          name={seat.mp.name}
          size="md"
          party={mpPartySlug}
          accent={mpParty?.colour ?? seat.mp.partyColour ?? undefined}
        />
      ) : null}
      <div className="min-w-0">
        <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white/70">Member of Parliament</p>
        <p className="mt-0.5 font-display text-[1.55rem] leading-tight sm:text-[1.85rem]">{seat.mp.name}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[0.95rem] text-white/85">
          {seat.mp.party ? (
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 rounded-full ring-1 ring-white/60"
                style={{ background: seat.mp.partyColour ?? "transparent" }}
              />
              {seat.mp.party}
            </span>
          ) : null}
          {seat.mp.party && latest?.majority != null ? <span aria-hidden="true">·</span> : null}
          {latest?.majority != null ? <span>majority {fmt.format(latest.majority)}</span> : null}
        </p>
      </div>
    </div>
  ) : null;

  const actions = (
    <>
      <ShareRow
        url={url}
        title={`${seat.name} constituency`}
        text={shareText}
        kind="seat"
        tone="dark"
        compact
      />
      <MySeatButton slug={seat.slug} name={seat.name} tone="dark" />
    </>
  );

  return (
    <>
      {/* Names the place for the profile prompt: "Make __ yours". */}
      <meta name="ukph-place" content={seat.name} />
      <BreadcrumbStructuredData
        trail={[
          { name: "Your area", path: "/constituencies" },
          { name: seat.name, path: `/constituencies/${seat.slug}` },
        ]}
      />
      {/* A photograph of a named town in this seat, captioned as that town.
          There is still no such thing as a photograph of a whole constituency,
          so the caption never claims one. It says which place is shown and
          that it is not the whole seat. Where we hold nothing for a seat, the
          nation photograph stands in and the page says so. */}
      {local ? (
        <PlaceHero
          src={local.file}
          alt={`${local.shows}, in the ${seat.name} constituency`}
          eyebrow={eyebrow}
          title={seat.name}
          standfirst={standfirst}
          meta={mpLine}
          actions={actions}
          caption={
            <>
              {/* Where the town shares the seat's name, "not the whole of
                  Basingstoke" under a picture of Basingstoke reads as nonsense.
                  Same point, said the other way round. */}
              {seat.name.toLowerCase().includes(local.shows.toLowerCase()) ? (
                <>
                  Photograph shows {local.shows}. The constituency reaches beyond the{" "}
                  {local.placeType.toLowerCase()} itself.
                </>
              ) : (
                <>
                  Photograph shows {local.shows}, a {local.placeType.toLowerCase()} in this
                  constituency, not the whole of {seat.name}.
                </>
              )}{" "}
              Photo: {seatPhotoCredit(local)}
            </>
          }
        />
      ) : (
        <PageHero
          photo={photoForNation(seat.nation)}
          alt={photo?.description ?? `Landscape in ${seat.nation}.`}
          size="compact"
          eyebrow={eyebrow}
          title={seat.name}
          standfirst={standfirst}
          meta={mpLine}
          actions={actions}
        />
      )}

      <ConstituencyStructuredData
        name={seat.name}
        slug={seat.slug}
        nation={seat.nation}
        mp={seat.mp}
        places={places.map((place) => place.name)}
      />

      <div className="shell py-12 sm:py-16">
        {!local ? (
          <p className="mb-8 text-[0.85rem] leading-snug text-ink-faint">
            Photograph shows {seat.nation}, not {seat.name}. We don&rsquo;t hold a picture of a
            place in this seat.
          </p>
        ) : null}

        {/* ── How safe, in words and on the scale ───────────────────────── */}
        {context ? (
          <SafetyMeter
            context={context}
            label={safety.label}
            title={`How safe is ${seat.name}?`}
            className=""
          >
            <p className="mt-5 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.15rem]">
              {context.winner} won it at the {electionLabel(election!)} by{" "}
              <b className="text-ink">{fmt.format(context.majority)} votes</b>, a margin of{" "}
              {context.majorityPct.toFixed(1)} points.
              {context.challenger ? (
                <>
                  {" "}
                  A swing of <b className="text-ink">{context.swingToLose.toFixed(1)} points</b> to{" "}
                  {context.challenger} would take it.
                </>
              ) : null}{" "}
              That is safer than {fmt.format(context.saferThan)} of the{" "}
              {fmt.format(context.totalRanked)} seats with a published margin.
            </p>
          </SafetyMeter>
        ) : null}

        {/* ── The MP, and how to reach them ─────────────────────────────── */}
        {seat.mp ? (
          <section className="mt-12 border-t border-rule pt-6">
            <h2 className="kicker">Your MP</h2>
            <p className="mt-2 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft">
              <b className="font-semibold text-ink">{seat.mp.name}</b> is the MP for {seat.name}
              {seat.mp.party ? (
                <>
                  , for{" "}
                  {mpPartySlug ? (
                    <Link href={`/parties/${mpPartySlug}`} className="link-underline">
                      {seat.mp.party}
                    </Link>
                  ) : (
                    seat.mp.party
                  )}
                </>
              ) : null}
              .
              {seat.mp.memberId ? (
                <>
                  {" "}
                  <a
                    href={`https://members.parliament.uk/member/${seat.mp.memberId}/contact`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline font-medium"
                  >
                    Contact them, and see how they have voted, on Parliament&rsquo;s site
                  </a>
                  .
                </>
              ) : null}
            </p>
          </section>
        ) : (
          <section className="mt-12 border-t border-rule pt-6">
            <h2 className="kicker">Your MP</h2>
            <p className="mt-2 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft">
              {seat.name} has no MP at the moment. Parliament lists the seat as vacant, and it stays
              that way until a by-election is held.
            </p>
          </section>
        )}

        {/* ── The results ────────────────────────────────────────────────── */}
        {/* Where a by-election has been held it comes first: it is both the
            most recent verdict and how the sitting MP actually got there. */}
        {byElection ? (
          <Result
            result={byElection}
            title={`The ${seat.name} by-election`}
            standfirst={`This seat has voted since the general election. ${
              seat.mp?.name ?? "The sitting member"
            } was returned at the ${electionLabel(byElection)}.`}
          />
        ) : null}

        {election ? (
          <Result
            result={election}
            eyebrow={byElection ? "And at the 2024 general election" : "2024 general election"}
            title={`How ${seat.name} voted`}
            standfirst={
              winner && runnerUp
                ? `${winner.party} finished ahead of ${runnerUp.party} by ${fmt.format(
                    election.majority ?? 0
                  )} votes.`
                : undefined
            }
            compareToNation
            footnote={
              <>
                <span className="font-semibold">{safety.label}.</span> {safety.note} The{" "}
                <span className="font-semibold">vs UK</span> figure is each party&rsquo;s share
                here against its own national share, summed from all {NATIONAL.seats} results:
                arithmetic on the published count, not a forecast.
              </>
            }
          />
        ) : (
          <p className="mt-16 text-[1.05rem] leading-relaxed text-ink-soft">
            We don&rsquo;t hold a published 2024 general election result for this seat.
          </p>
        )}

        {/* ── Council by-elections here ──────────────────────────────────── */}
        {ballots.length ? (
          <section className="mt-16 border-t border-rule-strong pt-6">
            <p className="kicker">Local elections</p>
            <h2 className="mt-2 font-display text-[1.75rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              Council by-elections in {seat.name}
            </h2>
            <ul className="mt-4 border-t border-rule">
              {ballots.map(({ ballot, date }) => {
                const status = ballotStatus(date, Boolean(ballot.result), now);
                return (
                  <li key={ballot.slug} className="border-b border-rule">
                    <Link
                      href={`/elections/${ballot.slug}`}
                      className="tap group flex items-baseline justify-between gap-4 py-4"
                    >
                      <span className="min-w-0">
                        <span className="block font-display text-[1.25rem] leading-tight group-hover:text-oxblood">
                          {ballot.ward}
                        </span>
                        <span className="mt-0.5 block text-[0.9rem] text-ink-soft">
                          {ballot.council} · {ballot.candidates.length} candidates
                          {ballot.result ? ` · ${wonBy(ballot.result)}` : ""}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 text-right text-[0.78rem] font-bold uppercase tracking-[0.12em] ${
                          status === "polling" ? "text-oxblood" : "text-ink-faint"
                        }`}
                      >
                        {status === "polling" ? "Polls open today" : formatDate(date)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* ── Where the seat is ──────────────────────────────────────────── */}
        {named.length ? (
          <section className="mt-16 border-t border-rule pt-6">
            <h2 className="font-display text-[1.75rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
              Towns and villages in {seat.name}
            </h2>
            <p className="measure mt-3 text-[1.02rem] leading-relaxed text-ink-soft">
              {named
                .slice(0, PLACES_SHOWN)
                .map((place) => place.name)
                .join(" · ")}
              {named.length > PLACES_SHOWN ? "" : "."}
            </p>
            {named.length > PLACES_SHOWN ? (
              <details className="mt-2">
                <summary className="tap cursor-pointer text-[0.95rem] font-semibold text-ink-soft underline decoration-[color:var(--rule-strong)] underline-offset-4">
                  And {named.length - PLACES_SHOWN} more
                </summary>
                <p className="measure mt-2 text-[0.95rem] leading-relaxed text-ink-soft">
                  {named
                    .slice(PLACES_SHOWN)
                    .map((place) => place.name)
                    .join(" · ")}
                  .
                </p>
              </details>
            ) : null}
            <p className="mt-3 text-[0.82rem] leading-snug text-ink-faint">
              Each place sits in this constituency by its mapped centre. A large village can
              straddle a boundary.
            </p>
          </section>
        ) : null}

        {/* ── Pass it on ─────────────────────────────────────────────────── */}
        <section className="mt-16 border-t border-rule-strong pt-6">
          <p className="kicker">Pass it on</p>
          <h2 className="mt-2 text-balance font-display text-[1.75rem] leading-tight tracking-[-0.02em] sm:text-[2.2rem]">
            Know someone in {seat.name}?
          </h2>
          <p className="measure mt-2.5 text-[1.02rem] leading-relaxed text-ink-soft">
            Send them this page: who their MP is, how the seat voted and how close it was. The
            link opens with the seat&rsquo;s own picture.
          </p>
          <ShareRow url={url} title={`${seat.name} constituency`} text={shareText} kind="seat" className="mt-5" />
        </section>

        <ProfileCallout place={seat.name} className="mt-14" />

        {/* ── Onward ─────────────────────────────────────────────────────── */}
        {nearby.length ? (
          <section className="mt-14 border-t border-rule pt-6">
            <h2 className="kicker kicker-muted">Nearby seats</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {nearby.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={`/constituencies/${other.slug}`}
                    className="link-underline font-display text-[1.1rem] text-ink-soft"
                  >
                    {other.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6">
              <Link href="/constituencies" className="pill pill-outline pill-sm">
                Look up another constituency
              </Link>
            </p>
          </section>
        ) : null}

        <footer className="mt-14 border-t border-rule pt-6">
          <p className="eyebrow mb-2">Source</p>
          <p className="measure text-[0.95rem] leading-relaxed text-ink-soft">
            The sitting member and the full 2024 result come from the{" "}
            <a
              href={CONSTITUENCY_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {CONSTITUENCY_SOURCE.label}
            </a>
            . Vote shares, turnout percentage and the margin are worked out from those published
            counts, and the national comparisons are the same arithmetic across all{" "}
            {NATIONAL.seats} results.{" "}
            {places.length ? (
              <>
                Places in this seat, and which seats lie nearest, are from{" "}
                <a
                  href={PLACE_SOURCE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline font-medium"
                >
                  {PLACE_SOURCE.label}
                </a>
                .{" "}
              </>
            ) : null}
            Photograph:{" "}
            {local ? (
              local.descriptionUrl ? (
                <a
                  href={local.descriptionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline font-medium"
                >
                  {seatPhotoCredit(local)}
                </a>
              ) : (
                seatPhotoCredit(local)
              )
            ) : photo ? (
              <a
                href={photo.descriptionUrl ?? "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium"
              >
                {credit(photo)}
              </a>
            ) : (
              "—"
            )}
            .
          </p>
        </footer>
      </div>
    </>
  );
}
