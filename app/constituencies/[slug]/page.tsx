import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ConstituencyResult from "@/components/ConstituencyResult";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import PlaceHero from "@/components/PlaceHero";
import Portrait from "@/components/Portrait";
import SafetyMeter from "@/components/SafetyMeter";
import SignupPromptButton from "@/components/SignupPromptButton";
import { BreadcrumbStructuredData, ConstituencyStructuredData } from "@/components/StructuredData";
import { OfficialFigure, SectionHeading } from "@/components/ui";
import { getParty } from "@/data/parties";
import {
  CONSTITUENCIES,
  CONSTITUENCY_SOURCE,
  electionLabel,
  type ElectionResult,
  getConstituency,
  nearbyByName,
  photoForNation,
  safetyOf,
} from "@/lib/constituencies";
import { credit, getPhoto } from "@/lib/photos";
import { getPortrait } from "@/lib/portraits";
import type { PartySlug } from "@/lib/types";
import { headlinePlaces, PLACE_SOURCE } from "@/lib/places";
import { seatPhoto, seatPhotoCredit } from "@/lib/seat-photos";
import { NATIONAL, seatContext } from "@/lib/seat-context";
import { DESCRIPTION_ROOM, firstThatFits, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return CONSTITUENCIES.map((seat) => ({ slug: seat.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/constituencies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const seat = getConstituency(slug);
  if (!seat) return { title: "Constituency not found" };

  const mp = seat.mp ? `${seat.mp.name} (${seat.mp.party ?? "no party listed"})` : "The sitting MP";
  // Naming the towns is what makes the description match how people search:
  // almost nobody types a constituency name. As many as fit in a search
  // result, up to three, rather than a list Google cuts off halfway.
  const places = headlinePlaces(seat.slug, 3).map((place) => place.name);
  const describe = (count: number) =>
    `Who is the MP for ${seat.name}? ${mp}, with the 2024 result, turnout and majority.${
      count ? ` Covers ${places.slice(0, count).join(", ")}.` : ""
    }`;
  let count = places.length;
  while (count > 0 && describe(count).length > DESCRIPTION_ROOM) count--;

  return pageMeta({
    title: firstThatFits(
      `${seat.name} MP and 2024 election result`,
      `${seat.name} MP and 2024 result`
    ),
    description: describe(count),
    path: `/constituencies/${seat.slug}`,
    shareTitle: seat.mp ? `${seat.name}: ${seat.mp.name}, MP` : `${seat.name} constituency`,
  });
}

const fmt = new Intl.NumberFormat("en-GB");

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="border-t border-rule-strong pt-4">
      <p className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">{label}</p>
      <p className="mt-2 font-display text-[2.6rem] font-bold leading-none tracking-[-0.02em] tabular sm:text-[3rem]">
        {value}
      </p>
      {note ? <p className="mt-2 text-[0.9rem] leading-snug text-ink-soft">{note}</p> : null}
    </div>
  );
}

/** One election: the headline numbers, then every candidate. */
function Result({
  result,
  title,
  standfirst,
  footnote,
  /** Only the general election is set against the national picture. */
  compareToNation = false,
}: {
  result: ElectionResult;
  title: string;
  standfirst?: string;
  footnote?: React.ReactNode;
  compareToNation?: boolean;
}) {
  const label = electionLabel(result);
  const turnoutDelta =
    compareToNation && result.turnoutPct != null ? result.turnoutPct - NATIONAL.turnoutPct : null;
  return (
    <section className="mt-16">
      <SectionHeading eyebrow={label} title={title} standfirst={standfirst} />

      <div className="mt-7 grid gap-6 sm:grid-cols-3 sm:gap-8">
        <Stat
          label="Majority"
          value={result.majority != null ? fmt.format(result.majority) : "—"}
          note={
            result.majorityPct != null
              ? `${result.majorityPct.toFixed(1)}% of votes cast.`
              : undefined
          }
        />
        <Stat
          label="Turnout"
          value={result.turnoutPct != null ? `${result.turnoutPct.toFixed(1)}%` : "—"}
          note={
            turnoutDelta != null
              ? `${turnoutDelta >= 0 ? "+" : ""}${turnoutDelta.toFixed(
                  1
                )} points on the UK figure of ${NATIONAL.turnoutPct.toFixed(1)}%.`
              : result.turnout != null && result.electorate != null
                ? `${fmt.format(result.turnout)} of ${fmt.format(result.electorate)} on the register.`
                : undefined
          }
        />
        <Stat
          label="Candidates"
          value={fmt.format(result.candidates.length)}
          note={`${fmt.format(result.totalVotes)} valid votes counted.`}
        />
      </div>

      <div className="mt-4">
        <OfficialFigure />
      </div>

      <div className="mt-8 overflow-x-auto">
        <ConstituencyResult
          candidates={result.candidates}
          label={label}
          nationalShare={compareToNation ? NATIONAL.share : undefined}
        />
      </div>

      {footnote ? (
        <p className="measure mt-5 text-[0.92rem] leading-relaxed text-ink-soft">{footnote}</p>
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

function personSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^(sir|dame|dr|rt hon)\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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
  const winner = election?.candidates[0];
  const runnerUp = election?.candidates[1];
  const safety = safetyOf(election?.majorityPct ?? null);
  const nearby = nearbyByName(seat.slug);
  const context = election ? seatContext(election) : null;
  const places = headlinePlaces(seat.slug);

  const mpPartySlug = seat.mp?.party ? PARTY_SLUG[seat.mp.party] : undefined;
  const mpParty = mpPartySlug ? getParty(mpPartySlug) : undefined;
  const mpPortraitSlug = seat.mp ? personSlug(seat.mp.name) : undefined;
  const mpHasPortrait = mpPortraitSlug ? Boolean(getPortrait(mpPortraitSlug)) : false;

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
  ) : seat.mp ? (
    <>
      Represented by {seat.mp.name}
      {seat.mp.party ? ` (${seat.mp.party})` : ""}
    </>
  ) : undefined;

  return (
    <>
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
        />
      )}

      <ConstituencyStructuredData
        name={seat.name}
        slug={seat.slug}
        nation={seat.nation}
        mp={seat.mp}
        places={places.map((place) => place.name)}
      />

      <div className="shell py-14 sm:py-16">
        <div>
          {!local ? (
            <p className="mb-8 text-[0.85rem] leading-snug text-ink-faint">
              Photograph shows {seat.nation}, not {seat.name}. We don&rsquo;t hold a picture of a
              place in this seat.
            </p>
          ) : null}

          {/* ── The answer ─────────────────────────────────────────────── */}
          {/* Readers arrive asking two things: who represents me, and is this
              seat safe. Both are answered here in words before any table. */}
          {seat.mp ? (
            <section className="border-t border-rule-strong pt-6">
              <p className="kicker">Your member of parliament</p>
              <div className="mt-4 flex items-center gap-5 sm:gap-6">
                {mpHasPortrait && mpPortraitSlug ? (
                  <Portrait
                    slug={mpPortraitSlug}
                    name={seat.mp.name}
                    size="lg"
                    party={mpPartySlug}
                    accent={mpParty?.colour ?? seat.mp.partyColour ?? undefined}
                  />
                ) : null}
                <div className="min-w-0">
                  <h2 className="font-display text-[2.25rem] leading-[1.02] tracking-[-0.02em] sm:text-[3rem]">
                    {seat.mp.name}
                  </h2>
                  {seat.mp.party ? (
                    <p className="mt-2 flex items-center gap-2 text-[1rem] text-ink-soft">
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 rounded-full"
                        style={{ background: seat.mp.partyColour ?? "transparent" }}
                      />
                      {mpPartySlug ? (
                        <Link href={`/parties/${mpPartySlug}`} className="link-underline">
                          {seat.mp.party}
                        </Link>
                      ) : (
                        seat.mp.party
                      )}
                    </p>
                  ) : null}
                </div>
              </div>

              {context ? (
                <p className="mt-6 max-w-3xl text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.15rem]">
                  {context.winner} won {seat.name} at the {electionLabel(election!)} with a
                  majority of <b className="text-ink">{fmt.format(context.majority)} votes</b>, or{" "}
                  {context.majorityPct.toFixed(1)} points.
                  {context.challenger ? (
                    <>
                      {" "}
                      A swing of{" "}
                      <b className="text-ink">{context.swingToLose.toFixed(1)} points</b> to{" "}
                      {context.challenger} would take it.
                    </>
                  ) : null}{" "}
                  That makes it safer than {fmt.format(context.saferThan)} of the{" "}
                  {fmt.format(context.totalRanked)} seats with a published margin, and less safe
                  than the other {fmt.format(context.totalRanked - context.saferThan)}.
                </p>
              ) : null}

              {seat.mp.memberId ? (
                <p className="mt-4">
                  <a
                    href={`https://members.parliament.uk/member/${seat.mp.memberId}/contact`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline font-body text-[0.98rem] font-medium text-ink-soft"
                  >
                    Contact them, and see their voting record, on Parliament&rsquo;s site
                  </a>
                </p>
              ) : null}
            </section>
          ) : null}

          {context ? <SafetyMeter context={context} label={safety.label} /> : null}
        </div>

        {/* ── The results ────────────────────────────────────────────────── */}
        {/* Where a by-election has been held it comes first: it is both the
            most recent verdict and how the sitting MP actually got there. */}
        {byElection ? (
          <Result
            result={byElection}
            title="The by-election"
            standfirst={`This seat has voted since the general election. ${
              seat.mp?.name ?? "The sitting member"
            } was returned at the ${electionLabel(byElection)}.`}
          />
        ) : null}

        {election ? (
          <Result
            result={election}
            title={byElection ? "And at the general election" : "How the seat voted"}
            standfirst={
              !byElection && winner && runnerUp
                ? `${winner.party} finished ahead of ${runnerUp.party} by ${fmt.format(
                    election.majority ?? 0
                  )} votes.`
                : undefined
            }
            compareToNation
            footnote={
              <>
                <span className="font-semibold">{safety.label}.</span> {safety.note} The{" "}
                <span className="font-semibold">vs UK</span> column is each party&rsquo;s share
                here against its own national share, summed from all {NATIONAL.seats} results.
                That describes the {electionLabel(election)} only: arithmetic on the published
                count, not a forecast.
              </>
            }
          />
        ) : (
          <p className="mt-16 text-[1.05rem] leading-relaxed text-ink-soft">
            We don&rsquo;t hold a published 2024 general election result for this seat.
          </p>
        )}

        {/* ── Local news, honestly labelled ──────────────────────────────── */}
        <section className="mt-16 border-t border-rule-strong pt-6">
          <p className="kicker">Coming soon</p>
          <h2 className="mt-2 font-display text-[1.9rem] leading-tight tracking-[-0.02em] sm:text-[2.4rem]">
            Local news for {seat.name}
          </h2>
          <p className="measure mt-3 text-[1.05rem] leading-relaxed text-ink-soft">
            We&rsquo;re working on pulling local reporting into each seat page, from across the
            spectrum and sourced the same way as everything else here. It isn&rsquo;t built yet,
            and we&rsquo;d rather say so than fill the space.
          </p>
          <p className="mt-4">
            <SignupPromptButton constituency={seat.name} reason={`Local news for ${seat.name}`}>
              Get told when it lands
            </SignupPromptButton>
          </p>
        </section>

        {/* ── Onward ─────────────────────────────────────────────────────── */}
        {nearby.length ? (
          <section className="mt-16 border-t border-rule pt-6">
            <p className="eyebrow">Nearby in the list</p>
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

        <EmailCapture
          className="mt-14"
          heading={`The morning email, and ${seat.name} when it lands`}
          blurb="One email each morning on where Britain stands, and local news for your seat as soon as we build it."
          reason={`Local news for ${seat.name}`}
          constituency={seat.name}
        />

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
                Places in this seat are from{" "}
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
