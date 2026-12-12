import type { Metadata } from "next";
import Link from "next/link";
import CompareBoard, { type BoardIssue, type BoardParty, type BoardPolicy } from "@/components/CompareBoard";
import { ChipFace, StageFace } from "@/components/LeaderFace";
import PageHero from "@/components/PageHero";
import { IssueLinks, PairLinks } from "@/components/PairLinks";
import { SectionHeading } from "@/components/ui";
import { NO_POSITION, POLICY_AREAS } from "@/data/policy-areas";
import { pollAverage } from "@/data/polls";
import { ISSUE_ALT, ISSUE_PHOTO, allPairs, partiesBySpectrum, vsName } from "@/lib/compare";
import { credit, getPhoto } from "@/lib/photos";
import { pageMeta } from "@/lib/seo";
import type { PartySlug, PolicyArea } from "@/lib/types";

export const metadata: Metadata = pageMeta({
  title: "Compare UK party policies side by side",
  description:
    "Any two UK parties set against each other on any of ten issues, in their own published words and sourced, or all six on one question.",
  path: "/compare",
});

export default function CompareIndex() {
  // Start on the two parties leading the polls: the contest most readers
  // come to see, and a choice the numbers make rather than us.
  const [lead, second] = [...pollAverage].sort((x, y) => y.pct - x.pct);
  const initial: [PartySlug, PartySlug] = [lead.party, second.party];

  const parties: BoardParty[] = partiesBySpectrum.map((party) => ({
    slug: party.slug,
    name: vsName(party),
    short: party.shortName,
    colour: party.colour,
    leader: party.leader.name,
    chip: <ChipFace party={party} />,
    stage: <StageFace party={party} />,
  }));

  const issues: BoardIssue[] = POLICY_AREAS.map((area) => {
    const slug = ISSUE_PHOTO[area.id];
    const photo = slug ? getPhoto(slug) : undefined;
    return {
      id: area.id,
      name: area.name,
      question: area.question,
      photo: photo
        ? { file: photo.file, alt: ISSUE_ALT[area.id] ?? "", position: photo.position, credit: credit(photo) }
        : undefined,
    };
  });

  // Only the fields the board shows, so the rest of each party's file stays
  // on the server.
  const policies = Object.fromEntries(
    partiesBySpectrum.map((party) => [
      party.slug,
      Object.fromEntries(
        party.policies.map((p) => [
          p.area,
          { summary: p.summary, position: p.position, caveat: p.caveat, source: p.source } satisfies BoardPolicy,
        ]),
      ) as Partial<Record<PolicyArea, BoardPolicy>>,
    ]),
  ) as Record<PartySlug, Partial<Record<PolicyArea, BoardPolicy>>>;

  return (
    <>
      <PageHero
        photo="westminster"
        alt="The Palace of Westminster at night, seen across the Thames"
        size="compact"
        eyebrow="Side by side"
        title="Compare the parties"
        titleClassName="text-[2.2rem] sm:text-5xl lg:text-[3.4rem]"
        standfirst="Pick any two parties and any issue, in their own published words."
      />

      <div className="shell pb-14 sm:pb-16">
        <CompareBoard
          parties={parties}
          issues={issues}
          policies={policies}
          initial={initial}
          noPosition={NO_POSITION}
        />

        <section className="mt-16">
          <SectionHeading
            title="Every head to head"
            standfirst="Two parties across all ten issues, each pairing on its own page."
          />
          <div className="mt-6">
            <PairLinks pairs={allPairs()} />
          </div>
        </section>

        <section className="mt-16">
          <SectionHeading
            title="All six on one issue"
            standfirst="Every party on the same question, ordered left to right by where we place them."
          />
          <div className="mt-6">
            <IssueLinks />
          </div>
        </section>

        <footer className="mt-14 border-t border-rule pt-5">
          <p className="measure text-[0.9rem] leading-relaxed text-ink-soft">
            Each line is a party&rsquo;s position in brief, summarised from its own published
            material; &ldquo;In full&rdquo; gives the detail and the source. Parties run left to
            right by our placement, explained at{" "}
            <Link href="/how-we-work#spectrum" className="link-underline font-medium">
              how we place parties
            </Link>
            .
          </p>
        </footer>
      </div>
    </>
  );
}
