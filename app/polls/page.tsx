import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PollDetail from "@/components/PollDetail";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Latest UK opinion polls behind the average",
  description:
    "The rolling average and the recent polls we can link, with fieldwork dates and a link to each pollster's own write-up, plus what has moved since the last update.",
  path: "/polls",
});

/** Matches the front page: the average is reported, not computed, so it goes
 *  stale on the same clock as the figures it quotes. */
export const revalidate = 3600;

export default function PollsPage() {
  return (
    <>
      <PageHero
        photo="election-count"
        alt="Sealed ballot boxes waiting to be opened at a general election count"
        eyebrow="Behind the average"
        title="The polls themselves"
        standfirst="The rolling average is only as good as what sits under it. Every poll listed here carries its fieldwork dates and a link to the pollster's own write-up, so any figure can be checked at source."
      />

      <div className="shell py-14 sm:py-16">
        <p className="measure text-[1.05rem] leading-relaxed text-ink-soft">
          Pollsters that publish only to clients and aggregators are counted in the average but
          cannot be listed, because we will not cite a write-up that does not exist.
        </p>
        <div className="mt-10">
          <PollDetail />
        </div>
      </div>
    </>
  );
}
