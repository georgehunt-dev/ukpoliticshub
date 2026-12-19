import type { Metadata } from "next";
import Link from "next/link";
import Newsstand from "@/components/Newsstand";
import PageHero from "@/components/PageHero";
import WhoCoversWhat, { type CoverSubject } from "@/components/WhoCoversWhat";
import { OurAssessment, SectionHeading, formatShortDate } from "@/components/ui";
import { outlets } from "@/data/news";
import { getNews } from "@/lib/news";
import { attentionBySubject, withArticle } from "@/lib/outlet-coverage";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import { leanOf, LEAN_LABEL } from "@/lib/subjects";
import { subjectBySlug } from "@/data/subjects";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Which UK newspapers are left wing, and which are right",
  description:
    "Where every UK masthead we read sits on the political spectrum, from Novara Media to GB News, and what each one actually covers, counted from its own output.",
  path: "/news/outlets",
});

export const revalidate = 3600;

/** A one-word name for under the picture, and how it reads mid-sentence. */
const WORDS: Record<string, { label: string; phrase: string; photo?: PhotoSlug }> = {
  immigration: { label: "Immigration", phrase: "immigration and asylum" },
  economy: { label: "Economy", phrase: "tax and the economy" },
  nhs: { label: "Health", phrase: "the NHS and health" },
  energy: { label: "Energy", phrase: "energy and net zero" },
  crime: { label: "Crime", phrase: "crime and justice" },
  // Houses, rather than the skyline the subject's own page opens on.
  housing: { label: "Housing", phrase: "housing", photo: "england" },
  defence: { label: "Defence", phrase: "defence and foreign policy" },
  europe: { label: "Europe", phrase: "Europe and the ECHR" },
};

const list = new Intl.ListFormat("en-GB", { type: "conjunction" });

export default async function OutletsPage() {
  const { items, usingFallback } = await getNews();
  const ordered = [...outlets].sort((a, b) => a.bias - b.bias);
  const attention = attentionBySubject();
  const uncounted = ordered.filter((o) => o.notCarried);

  const subjects: CoverSubject[] = attention.subjects.map(({ slug, rows }) => {
    const subject = subjectBySlug[slug];
    const words = WORDS[slug] ?? { label: subject.name, phrase: subject.name };
    const photoSlug = words.photo ?? subject.photo;
    const photo = photoSlug ? getPhoto(photoSlug) : undefined;
    return {
      slug,
      label: words.label,
      phrase: words.phrase,
      photo: photo ? { file: photo.file, position: photo.position } : null,
      rows,
    };
  });

  return (
    <>
      <PageHero
        photo="london"
        alt="Tower Bridge and the City of London at dusk"
        size="slim"
        titleClassName="text-[1.95rem] sm:text-5xl lg:text-[3.4rem]"
        eyebrow={
          <Link href="/news" className="underline decoration-white/40 underline-offset-4 hover:decoration-white">
            The news desk
          </Link>
        }
        title="Which papers are left wing, and which are right"
        standfirst="The whole newsstand, from left to right. Then see who covers what."
      />

      <div className="shell pb-14 pt-7 sm:pb-16">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:mb-3">
          <p className="text-[1.05rem] leading-relaxed text-ink-soft">
            Where we place each one, from −10 (left) to +10 (right). Tap any to open it.
          </p>
          <OurAssessment />
        </div>

        {/* The fallback set is old stories, so every cover takes a library photograph. */}
        <Newsstand outlets={ordered} items={usingFallback ? [] : items} />
        <p className="mt-6 text-[0.85rem] leading-relaxed text-ink-faint">
          Most pictures are from the outlet&apos;s latest stories. The Sun&apos;s, and any whose feed has none or cannot
          be read, are photographs from our own library.
        </p>

        {subjects.length ? (
          <section className="mt-16 sm:mt-20" aria-label="Who covers what">
            <SectionHeading
              title="Who covers what"
              standfirst={`Pick a subject. Counted from their own feeds${
                attention.from && attention.to
                  ? `, ${formatShortDate(attention.from)} to ${formatShortDate(attention.to)}`
                  : ""
              }.`}
            />
            <div className="mt-8">
            <WhoCoversWhat
              subjects={subjects}
              outlets={ordered.map((o) => ({
                id: o.id,
                name: o.name,
                inSentence: withArticle(o.name).replace(/^The /, "the "),
                lean: LEAN_LABEL[leanOf(o.bias)],
              }))}
            />
            </div>
            {uncounted.length ? (
              <p className="mt-6 text-[0.85rem] leading-relaxed text-ink-faint">
                {list.format(uncounted.map((o) => o.name))} {uncounted.length === 1 ? "has" : "have"} no feed we can
                read, so {uncounted.length === 1 ? "it is" : "they are"} not counted.
              </p>
            ) : null}
          </section>
        ) : null}

      <footer className="mt-14 border-t border-rule pt-5">
        <p className="measure text-[0.9rem] leading-relaxed text-ink-soft">
          These placements are ours, not a published dataset. We looked for one: the most-cited UK
          study covers eight national newspapers and was published in 2017, before several of the
          outlets on this list existed. Rather than dress a nine-year-old survey as current
          evidence, each page shows what the masthead is measurably covering now and leaves the
          placement flagged as the judgement it is. The method is at{" "}
          <Link href="/how-we-work" className="link-underline font-medium">
            how we work
          </Link>
          .
        </p>
      </footer>
      </div>
    </>
  );
}
