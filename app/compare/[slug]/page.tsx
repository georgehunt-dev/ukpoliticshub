import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import type { Metadata } from "next";
import ComparePicker from "@/components/ComparePicker";
import { HeadFace } from "@/components/LeaderFace";
import PartyHead from "@/components/PartyHead";
import { IssueLinks, PairLinks } from "@/components/PairLinks";
import PolicyIcon from "@/components/PolicyIcon";
import { IssueComparison, PairComparison, PairInBrief } from "@/components/CompareViews";
import { MoreLink } from "@/components/ui";
import {
  ISSUE_ALT,
  ISSUE_PHOTO,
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

const WESTMINSTER_ALT = "The Palace of Westminster seen across the Thames";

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
        titleClassName="text-[2.2rem] sm:text-5xl lg:text-[3.4rem]"
        eyebrow={view.kind === "issue" ? "Where they stand" : "Head to head"}
        title={
          view.kind === "issue" ? (
            <span className="flex items-center gap-4">
              <PolicyIcon area={view.area.id} className="h-9 w-9 shrink-0 sm:h-12 sm:w-12" />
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

    <div className="shell pb-14 sm:pb-16">
      {view.kind === "pair" ? (
        <>
          {/* The two faces head the two columns of every issue below, set on
              the same grid; the title above already says who is set against
              whom, so there is no banner repeating it. */}
          <div className="mt-8 grid gap-x-10 lg:mt-10 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)]">
            <div aria-hidden className="hidden lg:block" />
            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              {[view.left, view.right].map((party) => (
                <PartyHead
                  key={party.slug}
                  side={{
                    slug: party.slug,
                    name: vsName(party),
                    leader: party.leader.name,
                    colour: party.colour,
                    face: <HeadFace party={party} />,
                    href: `/parties/${party.slug}`,
                  }}
                />
              ))}
            </div>
          </div>
          <div className="mt-5">
            <PairComparison view={view} />
          </div>
          <div className="mt-14">
            <PairInBrief view={view} />
          </div>
        </>
      ) : (
        <>
          <div className="mt-8">
            <ComparePicker issue={view.area.id} />
          </div>
          <IssueComparison view={view} />
          <p className="mt-3 text-[0.9rem] text-ink-faint">
            Parties run left to right by our placement on the spectrum.
            {coverageFor(view.area.id).stated < coverageFor(view.area.id).total
              ? ` ${coverageFor(view.area.id).stated} of ${coverageFor(view.area.id).total} have a position we could source on this; a blank row may mean the party has said little, or that we have not found what it has said.`
              : null}
          </p>
        </>
      )}

      {/* Every other comparison, one tap away. On a pairing page the ones
          sharing a party with this page come first: they are what a reader
          comparing these two asks next. */}
      <nav aria-label="Other comparisons" className="mt-16">
        <h2 className="kicker mb-3">Head to head</h2>
        <PairLinks
          pairs={
            view.kind === "pair"
              ? allPairs()
                  .filter((p) => p.slug !== slug)
                  .map((pair) => ({
                    pair,
                    shared: [pair.left.slug, pair.right.slug].some(
                      (s) => s === view.left.slug || s === view.right.slug,
                    ),
                  }))
                  .sort((a, b) => Number(b.shared) - Number(a.shared))
                  .map(({ pair }) => pair)
              : allPairs()
          }
        />
        {view.kind === "pair" ? (
          <>
            <h2 className="kicker mb-3 mt-12">All six on one issue</h2>
            <IssueLinks />
          </>
        ) : null}
      </nav>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-5">
        <p className="text-[0.9rem] leading-relaxed text-ink-soft">
          Positions are summarised from each party&rsquo;s published material.{" "}
          <Link href="/how-we-work#spectrum" className="link-underline">
            How we place parties
          </Link>
          .
        </p>
        <MoreLink href="/compare">Compare any two on any issue</MoreLink>
      </div>
    </div>
    </>
  );
}
