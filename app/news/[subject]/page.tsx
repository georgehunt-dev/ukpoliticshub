import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import Portrait from "@/components/Portrait";
import Storyline from "@/components/Storyline";
import EmailCapture from "@/components/EmailCapture";
import StoryRow from "@/components/StoryRow";
import { MoreLink, SectionHeading, formatDate } from "@/components/ui";
import { subjectBySlug, subjects } from "@/data/subjects";
import { countInWords, FEED_COUNT } from "@/data/news";
import { getNews } from "@/lib/news";
import { getPortrait } from "@/lib/portraits";
import type { PhotoSlug } from "@/lib/photos";
import { coverageFor, labelFor, LEAN_LABEL, type Lean, MIN_INDEXABLE } from "@/lib/subjects";
import { pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";

export const revalidate = 600;

export function generateStaticParams() {
  return subjects.map((subject) => ({ subject: subject.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[subject]">): Promise<Metadata> {
  const { subject: slug } = await params;
  const subject = subjectBySlug[slug];
  if (!subject) return { title: "Subject not found" };

  const { items } = await getNews();
  const coverage = coverageFor(subject, items);
  const thin = coverage.stories.length < MIN_INDEXABLE;

  return pageMeta({
    // The title carries the language people actually search; the h1 stays human.
    title: `${subject.name}: what the left and right are saying`,
    description: `Every story about ${subject.name} from the UK press, sorted by where each masthead sits on the political spectrum. ${coverage.stories.length} stories, updated ${formatDate(new Date().toISOString().slice(0, 10))}.`,
    path: `/news/${subject.slug}`,
    /**
     * A page with almost nothing on it should not be asking to rank. Google
     * reads a cluster of near-empty templated pages as low quality and applies
     * that judgement across the site, so thin subjects stay out of the index
     * until coverage arrives: the page still works for anyone who clicks it.
     */
    robots: thin ? { index: false, follow: true } : undefined,
  });
}

const LEAN_ORDER: Lean[] = ["left", "centre", "right"];

/** Photographs George judged too weak to open a page on. */
const WEAK_PHOTOS = new Set<PhotoSlug>(["dover", "polling-station"]);

/** Alt text for the photographs a subject page can open on. */
const PHOTO_ALT: Partial<Record<PhotoSlug, string>> = {
  london: "The Thames and the London skyline at sunset",
  westminster: "The Palace of Westminster at dusk, seen across the Thames from the South Bank",
  economy: "The Bank of England on Threadneedle Street, in the City of London",
  health: "St Thomas' Hospital in London",
  energy: "Offshore wind turbines in the Irish Sea",
  justice: "The Royal Courts of Justice on the Strand",
  "royal-navy": "HMS Kent, a Royal Navy Type 23 frigate, under way",
  russia: "The Kremlin walls and the Spasskaya Tower in Moscow",
  china: "The Great Hall of the People in Beijing",
  iran: "The Azadi Tower in Tehran",
  "europe-eu": "The Berlaymont building in Brussels, with the European flag",
};
const LEAN_ACCENT: Record<Lean, string> = {
  left: "#2b4a7a",
  centre: "var(--ink-faint)",
  right: "var(--oxblood)",
};

export default async function SubjectPage({ params }: PageProps<"/news/[subject]">) {
  const { subject: slug } = await params;
  const subject = subjectBySlug[slug];
  if (!subject) notFound();

  const { items } = await getNews();
  const coverage = coverageFor(subject, items);
  const portrait = subject.portrait ? getPortrait(subject.portrait) : undefined;
  /* The subject's own photograph where it has one, except the two George
     judged too weak to carry a page opening; people get the Thames and their
     portrait beside their name. */
  const heroPhoto: PhotoSlug =
    subject.photo && !WEAK_PHOTOS.has(subject.photo) ? subject.photo : "london";
  const heroAlt = PHOTO_ALT[heroPhoto] ?? "";
  const singleCount = LEAN_ORDER.reduce((n, lean) => n + coverage.singles[lean].length, 0);

  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "News", path: "/news" },
          { name: subject.name, path: `/news/${subject.slug}` },
        ]}
      />
      <PageHero
        photo={heroPhoto}
        alt={heroAlt}
        size="compact"
        eyebrow={
          <>
            <Link href="/news" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
              The news desk
            </Link>{" "}
            · {subject.role}
          </>
        }
        title={
          portrait && subject.portrait ? (
            <span className="flex items-center gap-4 sm:gap-6">
              <span aria-hidden="true" className="shrink-0">
                <Portrait slug={subject.portrait} name={subject.name} size="lg" />
              </span>
              <span className="min-w-0">{subject.name}</span>
            </span>
          ) : (
            subject.name
          )
        }
        standfirst={
          coverage.stories.length === 0 ? (
            <>Nothing in the feeds mentions {subject.name} at the moment. This page fills as the papers cover them.</>
          ) : (
            <>
              {coverage.stories.length} stories in the current feeds.{" "}
              {coverage.own} name {subject.kind === "issue" ? "it" : "them"} directly
              {coverage.linked > 0 && subject.linkedName ? (
                <>
                  ; {coverage.linked} arrived through {subject.linkedName} and are marked as such
                </>
              ) : null}
              .
            </>
          )
        }
      />

      <div className="shell py-14 sm:py-16">
      {coverage.storylines.length > 0 ? (
        <section>
          <SectionHeading
            eyebrow="More than one side"
            title="Covered from more than one side"
            standfirst="The same event, as different mastheads told it. Headlines are theirs, unedited."
          />
          {coverage.storylines.map((storyline) => (
            <Storyline
              key={storyline.id}
              storyline={storyline}
              title={labelFor(storyline)}
            />
          ))}
        </section>
      ) : null}

      {singleCount > 0 ? (
        <section className={coverage.storylines.length > 0 ? "mt-16" : ""}>
          <SectionHeading
            eyebrow="One masthead each"
            title="Everything else, by where the paper sits"
            standfirst="Stories only one masthead is carrying. Grouped by lean so you can read one side, then the other."
          />

          <div className="mt-7 grid gap-8 lg:grid-cols-3">
            {LEAN_ORDER.map((lean) => {
              const stories = coverage.singles[lean];
              return (
                <div key={lean} className="border-t-[3px]" style={{ borderColor: LEAN_ACCENT[lean] }}>
                  <p
                    className="mt-3 text-[0.72rem] font-bold uppercase tracking-[0.14em]"
                    style={{ color: LEAN_ACCENT[lean] }}
                  >
                    {LEAN_LABEL[lean]}
                    <span className="ml-1.5 text-ink-faint">{stories.length}</span>
                  </p>
                  {stories.length ? (
                    <ul className="divide-y divide-rule/60">
                      {stories.map((story) => (
                        <StoryRow key={story.url} story={story} />
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-3 text-[0.9rem] italic leading-snug text-ink-faint">
                      Our system was unable to detect coverage from this side of the political
                      spectrum on this subject.
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <EmailCapture
        className="mt-16"
        heading={`Follow ${subject.name} from both sides`}
        blurb="The day's stories as the left and the right each told them, in one email before breakfast."
        reason={`Coverage of ${subject.name}`}
      />

      <footer className="mt-14 border-t border-rule pt-5">
        <p className="measure text-[0.9rem] leading-relaxed text-ink-soft">
          Headlines and thumbnails belong to the publishers and link back to them. Where a
          masthead sits on the spectrum is a fixed rating explained at{" "}
          <Link href="/how-we-work" className="link-underline font-medium">
            how we work
          </Link>
          . Two of the {countInWords(FEED_COUNT)} feeds publish no images, and those stories carry a generic
          picture rather than one of the story.
        </p>
        <p className="mt-3">
          <MoreLink href="/news">Every subject we track</MoreLink>
        </p>
      </footer>
      </div>
    </>
  );
}
