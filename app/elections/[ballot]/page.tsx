import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import PlaceHero from "@/components/PlaceHero";
import { SectionHeading, formatDate } from "@/components/ui";
import {
  allBallots,
  BYELECTION_SOURCE,
  getBallot,
  pollsCloseAt,
} from "@/lib/byelections";
import { councilCredit, councilPhoto } from "@/lib/council-photos";
import { getParty } from "@/data/parties";
import { clip, firstThatFits, pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";

export function generateStaticParams() {
  return allBallots().map(({ ballot }) => ({ ballot: ballot.slug }));
}

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: PageProps<"/elections/[ballot]">): Promise<Metadata> {
  const { ballot: slug } = await params;
  const entry = getBallot(slug);
  if (!entry) return { title: "By-election not found" };

  const { ballot, date } = entry;
  return pageMeta({
    title: firstThatFits(
      `${ballot.ward} by-election, ${ballot.council}: ${formatDate(date)}`,
      `${ballot.ward} by-election: ${formatDate(date)}`
    ),
    description: clip(
      `Who is standing in the ${ballot.ward} by-election in ${ballot.council} on ${formatDate(date)}: all ${ballot.candidates.length} candidates and their parties, from the council's nominations.`
    ),
    path: `/elections/${ballot.slug}`,
  });
}

export default async function BallotPage({ params }: PageProps<"/elections/[ballot]">) {
  const { ballot: slug } = await params;
  const entry = getBallot(slug);
  if (!entry) notFound();

  const { ballot, date } = entry;
  const closed = pollsCloseAt(date) <= new Date();
  const photo = councilPhoto(ballot.council);

  const eyebrow = (
    <>
      <Link
        href="/elections/by-elections"
        className="underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white"
      >
        Council by-elections
      </Link>{" "}
      · {ballot.council}
    </>
  );
  const title = `${ballot.ward} by-election`;
  const standfirst = (
    <>
      {closed ? "Polls closed" : "Polls are open"} on {formatDate(date)} from 7am to 10pm.{" "}
      {ballot.seats === 1 ? "One seat" : `${ballot.seats} seats`} on {ballot.council}, contested by{" "}
      {ballot.candidates.length} candidates.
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
      {/* A photograph of the council area, captioned as exactly that. There is
          no free source of representative pictures of individual wards, and
          putting a picture of the wrong end of the borough under a ward name
          would be a small lie on every one of these pages. Where we hold no
          council photograph, the count stands in. */}
      {photo ? (
        <PlaceHero
          src={photo.file}
          alt={`${photo.shows}, in the ${ballot.council} council area`}
          position={photo.position}
          eyebrow={eyebrow}
          title={title}
          standfirst={standfirst}
          caption={
            <>
              {photo.shows}: a photograph of the {ballot.council} area, not of {ballot.ward}{" "}
              itself. Photo:{" "}
              {photo.descriptionUrl ? (
                <a
                  href={photo.descriptionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/40 underline-offset-2"
                >
                  {councilCredit(photo)}
                </a>
              ) : (
                councilCredit(photo)
              )}
            </>
          }
        />
      ) : (
        <PageHero
          photo="election-count"
          alt="Sealed ballot boxes waiting to be opened at a count"
          size="compact"
          eyebrow={eyebrow}
          title={title}
          standfirst={standfirst}
        />
      )}

      <div className="shell py-14 sm:py-16">
        {ballot.result ? (
          <section className="border-t border-rule-strong pt-6">
            <p className="kicker">Result</p>
            <h2 className="mt-2 font-display text-[2rem] leading-tight tracking-[-0.02em] sm:text-[2.75rem]">
              {ballot.result.winner} ({ballot.result.party})
            </h2>
            {ballot.result.majority != null || ballot.result.turnoutPct != null ? (
              <dl className="mt-6 flex flex-wrap gap-x-14 gap-y-6">
                {ballot.result.majority != null ? (
                  <div>
                    <dt className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                      Majority
                    </dt>
                    <dd className="mt-1.5 font-display text-[2.75rem] font-bold leading-none tabular">
                      {ballot.result.majority.toLocaleString("en-GB")}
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
        ) : closed ? (
          <section className="border-t border-rule-strong pt-6">
            <p className="kicker">Result</p>
            <p className="measure mt-2 text-[1.05rem] leading-relaxed text-ink-soft">
              Polls have closed and the count is under way. We will publish the result here once
              the council declares it. We would rather leave this blank than print a projection.
            </p>
          </section>
        ) : null}

        <section className={ballot.result || closed ? "mt-16" : ""}>
          <SectionHeading
            title="Who is standing"
            standfirst="Every candidate on the ballot paper, in alphabetical order, exactly as the council published them."
          />

          <ul className="mt-6 divide-y divide-[color:var(--rule)] border-y border-rule">
            {ballot.candidates.map((candidate) => {
              const party = candidate.partySlug ? getParty(candidate.partySlug) : undefined;
              return (
                <li
                  key={`${candidate.name}-${candidate.party}`}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5"
                >
                  <span className="font-display text-xl leading-tight sm:text-2xl">
                    {candidate.name}
                  </span>
                  <span className="flex items-center gap-2.5 text-[0.98rem] text-ink-soft">
                    {party ? (
                      <span
                        aria-hidden="true"
                        className="inline-block h-3 w-3 shrink-0 rounded-full"
                        style={{ background: party.colour }}
                      />
                    ) : null}
                    {candidate.partySlug ? (
                      <Link href={`/parties/${candidate.partySlug}`} className="link-underline">
                        {candidate.party}
                      </Link>
                    ) : (
                      candidate.party
                    )}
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

        <div className="mt-14">
          <Link href="/elections/by-elections" className="pill pill-outline">
            Every by-election, ward by ward
          </Link>
        </div>

        <footer className="mt-14 border-t border-rule-strong pt-6">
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
          </p>
        </footer>
      </div>
    </>
  );
}
