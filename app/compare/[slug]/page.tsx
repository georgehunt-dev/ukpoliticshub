import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import type { PhotoSlug } from "@/lib/photos";
import type { Metadata } from "next";
import ComparePicker from "@/components/ComparePicker";
import PolicyIcon from "@/components/PolicyIcon";
import { IssueComparison, PairComparison, PairInBrief } from "@/components/CompareViews";
import { MoreLink } from "@/components/ui";
import {
  allCompareSlugs,
  allPairs,
  canonicalPairSlug,
  coverageFor,
  nameInSentence,
  resolveCompare,
  vsName,
} from "@/lib/compare";
import { pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";

export function generateStaticParams() {
  return allCompareSlugs().map((slug) => ({ slug }));
}

/* A photograph per issue, from the site's own licensed set. Dover and the
   polling-station sign are left out: neither reads well at this size. */
const ISSUE_PHOTO: Partial<Record<string, PhotoSlug>> = {
  economy: "economy",
  health: "health",
  housing: "england",
  crime: "justice",
  energy: "energy",
  defence: "royal-navy",
  europe: "europe-eu",
};

const WESTMINSTER_ALT = "The Palace of Westminster seen across the Thames";

const ISSUE_ALT: Partial<Record<string, string>> = {
  economy: "The Bank of England and the City of London",
  health: "St Thomas' Hospital beside the Thames",
  housing: "Castle Combe, a Cotswold village in Wiltshire",
  crime: "The Royal Courts of Justice on the Strand",
  energy: "Offshore wind turbines at Barrow, off Walney Island",
  defence: "HMS Kent, a Royal Navy Type 23 frigate",
  europe: "European flags outside the Berlaymont, the European Commission in Brussels",
};

function sentenceStart(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function generateMetadata(props: PageProps<"/compare/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const view = resolveCompare(slug);
  if (!view) return {};

  if (view.kind === "issue") {
    const { stated, total } = coverageFor(view.area.id);
    return pageMeta({
      title: `${view.area.name}: where every party stands`,
      description: `What all six major UK parties say on ${view.area.name.toLowerCase()}, side by side and sourced. ${stated} of ${total} have a published position.`,
      path: `/compare/${slug}`,
    });
  }

  // Worded the way people search: "reform uk vs restore britain",
  // "difference between labour and green party".
  return pageMeta({
    title: `${vsName(view.left)} vs ${vsName(view.right)}: what\u2019s the difference?`,
    description: `${sentenceStart(nameInSentence(view.left))} and ${nameInSentence(view.right)} compared: where each sits left to right, who leads it, its polling, and its position on all ten issues, sourced.`,
    path: `/compare/${slug}`,
  });
}

export default async function ComparePage(props: PageProps<"/compare/[slug]">) {
  const { slug } = await props.params;
  const view = resolveCompare(slug);
  if (!view) {
    const canonical = canonicalPairSlug(slug);
    if (canonical) permanentRedirect(`/compare/${canonical}`);
    notFound();
  }

  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "Compare", path: "/compare" },
          {
            name:
              view.kind === "pair"
                ? `${vsName(view.left)} vs ${vsName(view.right)}`
                : view.area.name,
            path: `/compare/${slug}`,
          },
        ]}
      />
      <PageHero
        photo={view.kind === "issue" ? ISSUE_PHOTO[view.area.id] ?? "westminster" : "westminster"}
        alt={view.kind === "issue" ? ISSUE_ALT[view.area.id] ?? WESTMINSTER_ALT : WESTMINSTER_ALT}
        size="compact"
        eyebrow={view.kind === "issue" ? "Where they stand" : "Head to head"}
        title={
          view.kind === "issue" ? (
            <span className="flex items-center gap-4">
              <PolicyIcon area={view.area.id} className="h-10 w-10 shrink-0 sm:h-14 sm:w-14" />
              {view.area.name}
            </span>
          ) : (
            `${vsName(view.left)} vs ${vsName(view.right)}`
          )
        }
        standfirst={
          view.kind === "issue"
            ? view.area.question
            : "All ten areas, in each party\u2019s own stated terms."
        }
        meta={
          <Link
            href="/compare"
            className="inline-flex min-h-11 items-center text-[0.95rem] font-semibold text-white/80 transition-colors hover:text-white"
          >
            ← All comparisons
          </Link>
        }
      />

    <div className="shell py-12 sm:py-14">
      {view.kind === "pair" ? (
        <div className="mb-12">
          <PairInBrief view={view} />
        </div>
      ) : null}

      {view.kind === "issue" ? (
        <ComparePicker issue={view.area.id} />
      ) : (
        <ComparePicker left={view.left.slug} right={view.right.slug} />
      )}

      {view.kind === "issue" ? (
        <>
          <p className="measure mt-8 text-[1.05rem] leading-relaxed text-ink-soft">
            Parties are ordered left to right by our placement on the spectrum, and each line is
            the position in brief.
          </p>
          <IssueComparison view={view} />
          <p className="mt-5 text-[0.9rem] text-ink-faint">
            {coverageFor(view.area.id).stated} of {coverageFor(view.area.id).total} parties have a
            position we could source on this. A blank row may mean the party has said little, or that
            we have not found what it has said.
          </p>
        </>
      ) : (
        <>
          <div className="mt-12" />
          <PairComparison view={view} />
        </>
      )}

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-rule-strong pt-6">
        <p className="text-[0.95rem] leading-relaxed text-ink-soft">
          Positions are summarised from each party&rsquo;s published material.{" "}
          <Link href="/how-we-work#spectrum" className="link-underline">
            How we place parties
          </Link>
          .
        </p>
        <MoreLink href="/compare">Compare something else</MoreLink>
      </div>

      {/* Only the pairings need this now. The ten issues used to be listed
          here as well as being the only other way to change issue; they are
          the picker at the top of the page instead. */}
      {view.kind === "pair" ? (
      <nav aria-label="Other comparisons" className="mt-12">
        <p className="kicker mb-4">Other pairings</p>
        <div className="flex flex-wrap gap-2">
          {/* All fourteen others, the ones sharing a party with this page
              first: they are what a reader comparing these two asks next. */}
          {allPairs()
                .filter((p) => p.slug !== slug)
                .map((pair) => ({
                  pair,
                  shared: [pair.left.slug, pair.right.slug].some(
                    (s) => s === view.left.slug || s === view.right.slug,
                  ),
                }))
                .sort((a, b) => Number(b.shared) - Number(a.shared))
                .map(({ pair }) => (
                  <Link
                    key={pair.slug}
                    href={`/compare/${pair.slug}`}
                    className="pill pill-outline pill-sm"
                  >
                    {vsName(pair.left)} vs {vsName(pair.right)}
                  </Link>
                ))}
        </div>
      </nav>
      ) : null}
    </div>
    </>
  );
}
