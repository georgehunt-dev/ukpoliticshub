import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import AssessmentCard from "@/components/AssessmentCard";
import AssessmentNews from "@/components/AssessmentNews";
import ScoreChanges from "@/components/ScoreChanges";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import { MoreLink } from "@/components/ui";
import {
  assessmentBySlug,
  assessments,
  bandOf,
  partnerships,
  scoreOf,
  STATES_CAVEAT,
  threats,
} from "@/data/states";
import { clip, pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";

export function generateStaticParams() {
  return assessments.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/threat/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const assessment = assessmentBySlug[slug];
  if (!assessment) return { title: "Assessment not found" };

  const score = scoreOf(assessment);
  const band = bandOf(assessment);
  const kind =
    assessment.kind === "threat"
      ? "state pressure on the UK"
      : "what the UK can rely on from this partner";

  return pageMeta({
    title: `${assessment.name}: our assessment`,
    description: clip(
      `Our weighted assessment of ${kind}: ${assessment.name} scores ${score}/100 (${band.label}). Every factor scored on its own evidence and sourced. Not a government figure.`
    ),
    path: `/threat/${assessment.slug}`,
  });
}

export const revalidate = 600;

export default async function AssessmentPage({ params }: PageProps<"/threat/[slug]">) {
  const { slug } = await params;
  const assessment = assessmentBySlug[slug];
  if (!assessment) notFound();

  const score = scoreOf(assessment);
  const band = bandOf(assessment);
  const isThreat = assessment.kind === "threat";
  const siblings = (isThreat ? threats : partnerships).filter((a) => a.slug !== assessment.slug);

  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "Threats & alliances", path: "/threat" },
          { name: assessment.name, path: `/threat/${assessment.slug}` },
        ]}
      />
      <PageHero
        photo={assessment.photo}
        alt={assessment.photoAlt}
        eyebrow={isThreat ? "State threat · Our assessment" : "Alliance · Our assessment"}
        title={assessment.name}
        standfirst={assessment.summary}
        meta={
          <p className="flex items-baseline gap-3 text-white">
            <span className="font-display text-[3.5rem] font-bold leading-none tabular sm:text-[4.5rem]">
              {score}
            </span>
            <span className="font-display text-2xl text-white/75">/100</span>
            <span className="kicker kicker-light ml-2">{band.label}</span>
          </p>
        }
      />

      <div className="shell py-14 sm:py-16">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-ink-soft">
          <Link href="/threat" className="link-underline font-medium">
            Threats &amp; alliances
          </Link>
          <span aria-hidden="true" className="text-ink-faint">
            ›
          </span>
          <span>
            {assessment.name} · {score}/100 · {band.label}
          </span>
        </nav>

        <p className="mt-2 text-[0.85rem] leading-snug text-ink-faint">
          Photograph shows {assessment.photoAlt.replace(/^The /, "the ")}: a landmark, chosen
          because it identifies the country without editorialising about it.
        </p>

        <div className="mt-10">
          <AssessmentCard assessment={assessment} />
        </div>

        <section className="mt-16 border-t border-rule-strong pt-6">
          <p className="kicker">
            {isThreat ? "The other threat assessments" : "The other alliances"}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
            {siblings.map((other) => (
              <li key={other.slug}>
                <Link
                  href={`/threat/${other.slug}`}
                  className="link-underline font-display text-[1.35rem] text-ink"
                >
                  {other.name}{" "}
                  <span className="tabular text-ink-faint">{scoreOf(other)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <MoreLink href="/threat">All six, and the official terrorism level</MoreLink>
          </p>
        </section>

        {/* Coverage updates itself; the score above does not. */}
        <AssessmentNews
          slug={assessment.slug}
          name={assessment.name}
          assessedOn={assessment.assessedOn}
        />

        {/* Directly under the live coverage on purpose: that section says the
            score does not move with the news, and this is where a reader
            checks whether that is true. */}
        <ScoreChanges slug={assessment.slug} />

        <EmailCapture
          className="mt-16"
          heading="The threat picture, every morning"
          blurb="The official terrorism level, our own read on state pressure, and the day's politics from both sides."
          reason="The morning email"
        />

        <p className="measure mt-14 border-t border-rule-strong pt-6 text-[0.95rem] leading-relaxed text-ink-soft">
          {STATES_CAVEAT}
        </p>
      </div>
    </>
  );
}
