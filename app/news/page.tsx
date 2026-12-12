import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import NewsDesk from "@/components/NewsDesk";
import SubjectFinder from "@/components/SubjectFinder";
import { NewsStructuredData } from "@/components/StructuredData";
import { SectionHeading } from "@/components/ui";
import { FEED_COUNT, outlets } from "@/data/news";
import { subjects } from "@/data/subjects";
import { getNews } from "@/lib/news";
import { subjectCounts } from "@/lib/subjects";
import { buildDesk } from "@/lib/events";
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
  const desk = buildDesk(items);

  return (
    <>
      <PageHero
        photo="london"
        alt="The Thames and the London skyline at sunset"
        eyebrow="The news desk"
        title="The same story, from both sides"
        standfirst="Every politics headline from the papers and broadcasters we read, set out by where each one sits: what only the left is running, what both sides are running in their own words, and what only the right is running."
      />

      <div className="shell pb-14 sm:pb-16">
        <NewsStructuredData items={items} dateModified={fetchedAt} />

        <NewsDesk desk={desk} />

        <p className="mt-6 max-w-3xl text-[0.86rem] leading-relaxed text-ink-faint">
          {usingFallback ? (
            <>Live feeds are unavailable, showing verified recent stories. </>
          ) : (
            <>Pulled from {live.length} politics feeds, refreshed every 10 minutes. </>
          )}
          Stories are matched by their wording, so &ldquo;only on the left&rdquo; means we found
          no matching story from the right, not that none exists.
        </p>

        <section className="mt-16">
          <SectionHeading
            eyebrow="People, parties, issues"
            title="Every subject we track"
            standfirst="Leaders, parties and the issues they argue about. The number is how many stories the current feeds carry."
          />

          <div className="mt-6 max-w-3xl">
            <SubjectFinder
              subjects={counts.map(({ subject, count }) => ({
                slug: subject.slug,
                name: subject.name,
                role: subject.role,
                count,
              }))}
            />
          </div>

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
