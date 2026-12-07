import type { Metadata } from "next";
import Link from "next/link";
import EmailCapture from "@/components/EmailCapture";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import Storyline from "@/components/Storyline";
import SubjectFinder from "@/components/SubjectFinder";
import { NewsStructuredData } from "@/components/StructuredData";
import { SectionHeading } from "@/components/ui";
import { FEED_COUNT, outletById, outlets } from "@/data/news";
import { subjects } from "@/data/subjects";
import { getNews } from "@/lib/news";
import { coverageFor, labelFor, leanOf, subjectCounts } from "@/lib/subjects";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  // Written for what people search, not for what we call the feature.
  title: "UK political news from the left and the right, side by side",
  description:
    `The same story as the left and the right reported it: every headline from ${FEED_COUNT} UK mastheads, sorted by where each sits on the political spectrum.`,
  path: "/news",
});

export const revalidate = 600;

export default async function NewsPage() {
  const { items, live, usingFallback, fetchedAt } = await getNews();

  const counts = subjectCounts(items);
  const covered = counts.filter((c) => c.count > 0);

  // The best storylines across every subject, for the front of the desk.
  const seen = new Set<string>();
  const featured = covered
    .slice(0, 8)
    .flatMap(({ subject }) =>
      coverageFor(subject, items)
        .storylines.filter((line) => line.right > 0 && line.left + line.centre > 0)
        .map((line) => ({ line, subject }))
    )
    .filter(({ line }) => {
      if (seen.has(line.id)) return false;
      seen.add(line.id);
      return true;
    })
    .sort((a, b) => b.line.stories.length - a.line.stories.length)
    .slice(0, 3);

  const spread = { left: 0, centre: 0, right: 0 };
  for (const item of items) spread[leanOf(outletById[item.outlet]?.bias ?? 0)] += 1;

  return (
    <>
      <PageHero
        photo="london"
        alt="The Thames and the London skyline at sunset"
        eyebrow="The news desk"
        title="The same story, from both sides"
        standfirst="Pick a person, a party or an issue and see how the left and the right have covered it: the same events, in their own words, with every masthead marked for where it sits."
      />

      <div className="shell py-14 sm:py-16">
        <NewsStructuredData items={items} dateModified={fetchedAt} />

        <div className="max-w-3xl">
          <SubjectFinder
            subjects={counts.map(({ subject, count }) => ({
              slug: subject.slug,
              name: subject.name,
              role: subject.role,
              count,
            }))}
          />
        </div>

        {/* The day's spread, set like the front page's key numbers: hairlines
            between the cells, no box round them. */}
        <ul className="mt-10 grid grid-cols-2 gap-px border-y border-rule-strong bg-[color:var(--rule)] sm:grid-cols-4">
          {[
            { label: "Stories now", value: items.length },
            { label: "Left of centre", value: spread.left },
            { label: "Centre", value: spread.centre },
            { label: "Right of centre", value: spread.right },
          ].map((cell) => (
            <li key={cell.label} className="bg-[color:var(--paper)] px-1 py-6 sm:px-6">
              <p className="kicker text-ink-soft">{cell.label}</p>
              <p className="mt-2 font-display text-5xl font-bold leading-none tracking-[-0.02em] tabular">
                {cell.value}
              </p>
            </li>
          ))}
        </ul>

        <p className="mt-3 text-[0.88rem] text-ink-faint">
          {usingFallback ? (
            <>Live feeds are unavailable, showing verified recent stories.</>
          ) : (
            <>
              Pulled from {live.length} politics feeds, refreshed every 10 minutes.
            </>
          )}
        </p>

        {featured.length > 0 ? (
          <section className="mt-16">
            <SectionHeading
              eyebrow="Both sides today"
              title="Covered from both sides today"
              standfirst="Where the left and the right are both running the same event, and wording it differently."
            />
            {featured.map(({ line, subject }) => (
              <div key={line.id}>
                <Storyline storyline={line} title={labelFor(line)} />
                <p className="mt-1.5 text-[0.8rem] text-ink-faint">
                  From{" "}
                  <Link href={`/news/${subject.slug}`} className="link-underline font-medium">
                    {subject.name}
                  </Link>
                </p>
              </div>
            ))}
          </section>
        ) : null}

        <section className="mt-16">
          <SectionHeading
            eyebrow="People, parties, issues"
            title="Every subject we track"
            standfirst="Leaders, parties and the issues they argue about. The number is how many stories the current feeds carry."
          />

          <Reveal>
            <ul className="mt-7 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
              {counts.map(({ subject, count }) => (
                <li key={subject.slug} className="reveal-item border-b border-rule">
                  <Link
                    href={`/news/${subject.slug}`}
                    className="group flex h-full flex-col py-4 transition-colors"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-display text-[1.35rem] leading-tight group-hover:text-oxblood">
                        {subject.name}
                      </span>
                      <span className="shrink-0 font-display text-[1.2rem] font-bold tabular text-ink-soft">
                        {count}
                      </span>
                    </span>
                    <span className="mt-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
                      {subject.role}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>

        <section className="mt-16">
          <SectionHeading
            eyebrow="The mastheads"
            title="Which papers are left wing, and which are right"
            standfirst="Every masthead we read on one scale, and what each actually covers, counted from its own output rather than asserted."
          />
          <p className="mt-6">
            <Link href="/news/outlets" className="pill pill-ink pill-sm">
              All {outlets.length} mastheads, left to right
            </Link>
          </p>
        </section>

        <EmailCapture
          className="mt-16"
          heading="Both sides, before your first coffee"
          blurb="The same stories you have just been reading, sorted the same way, in one email each morning."
          reason="The morning email"
        />

        <footer className="mt-14 border-t border-rule pt-5">
          <p className="measure text-[0.9rem] leading-relaxed text-ink-soft">
            Headlines, summaries and thumbnails belong to the publishers and link back to them.
            Where a masthead sits is a fixed rating, the same for every story it runs, and is
            explained at{" "}
            <Link href="/how-we-work" className="link-underline font-medium">
              how we work
            </Link>
            . {subjects.length} subjects tracked.
          </p>
        </footer>
      </div>
    </>
  );
}
