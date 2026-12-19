import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import StatesPicker, { type PickerItem } from "@/components/StatesPicker";
import ThreatPanel from "@/components/ThreatPanel";
import { OfficialFigure, formatDate } from "@/components/ui";
import { officialTerrorismThreat } from "@/data/threat";
import { type Assessment, STATES_CAVEAT, bandOf, partnerships, scoreOf, threats } from "@/data/states";
import { credit, getPhoto } from "@/lib/photos";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "UK terrorism threat level and state threats",
  description:
    "The official UK terrorism threat level, unadjusted, beside our own sourced assessments of Russia, Iran and China, and of how far the UK can rely on its allies.",
  path: "/threat",
});

export const revalidate = 3600;

/** What the picker needs from an assessment, worked out here on the server. */
function toItem(assessment: Assessment): PickerItem {
  const photo = getPhoto(assessment.photo);
  const band = bandOf(assessment);
  return {
    slug: assessment.slug,
    name: assessment.name,
    kind: assessment.kind,
    summary: assessment.summary,
    standfirst: assessment.standfirst,
    score: scoreOf(assessment),
    band: { label: band.label, note: band.note },
    assessedOn: assessment.assessedOn,
    factors: assessment.factors,
    official: assessment.official,
    dispute: assessment.dispute,
    photo: photo
      ? { file: photo.file, position: photo.position, alt: assessment.photoAlt, credit: credit(photo) }
      : null,
  };
}

/**
 * Design C (George, 13 Dec 2026: "threats & alliances C"): the official
 * level as a small pill on the photograph, then the six assessments picked
 * one at a time by face. The official level's full scale follows them.
 */
export default function ThreatPage() {
  const source = officialTerrorismThreat.source;

  return (
    <>
      <PageHero
        photo="royal-navy"
        alt="HMS Kent, a Royal Navy Type 23 frigate, under way at sea"
        eyebrow="National security"
        title="Threats & alliances"
        size="compact"
        meta={
          <div className="glass-d inline-flex max-w-full items-center gap-3 rounded-[1.4rem] py-2 pl-2 pr-4 text-[0.92rem] leading-snug text-white sm:rounded-full">
            <a
              href="#threat"
              className="tap shrink-0 self-start rounded-full bg-oxblood px-3 py-1 text-[0.85rem] font-bold text-white sm:self-center"
            >
              {officialTerrorismThreat.level}
            </a>
            <span className="min-w-0">
              Official UK terrorism threat level: {officialTerrorismThreat.meaning}.{" "}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap text-white/80 underline decoration-white/40 underline-offset-2 hover:text-white"
              >
                {source.label.split(",")[0]}, {formatDate(source.date)}
              </a>
              <OfficialFigure tone="light" className="ml-2.5 align-[0.1em]" />
            </span>
          </div>
        }
      />

      <div className="shell py-10 sm:py-14">
        <StatesPicker threats={threats.map(toItem)} alliances={partnerships.map(toItem)} />

        <div className="mt-16">
          <ThreatPanel />
        </div>

        <p className="measure mt-14 border-t border-rule-strong pt-6 text-[0.95rem] leading-relaxed text-ink-soft">
          {STATES_CAVEAT}
        </p>
      </div>
    </>
  );
}
