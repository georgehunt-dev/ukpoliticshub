import type { Metadata } from "next";
import { ComingUp, Results } from "@/components/ElectionCalendar";
import PageHero from "@/components/PageHero";
import PageTabs from "@/components/PageTabs";
import { BYELECTION_SOURCE } from "@/lib/byelections";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "UK election dates and by-election results",
  description:
    "The UK election calendar by date: council by-elections, the next local and devolved votes and the general election deadline, with every Westminster by-election this Parliament.",
  path: "/elections",
});

/** Council by-elections are added and closed with the clock, so hourly, as
 *  on the by-elections page. */
export const revalidate = 3600;

/**
 * The elections page as a calendar: two tabs, so a phone opens on what is
 * coming up rather than on a long scroll through both. Both panels are
 * rendered on the server, and `/elections#results` opens on the results.
 */
export default function ElectionsPage() {
  const now = new Date();

  return (
    <>
      <PageHero
        photo="westminster-above"
        alt="Big Ben and the Palace of Westminster from above, with the City of London behind"
        size="compact"
        eyebrow="This Parliament"
        title="UK elections"
        titleClassName="text-[2.2rem] sm:text-5xl lg:text-[3.4rem]"
        standfirst="Every polling day ahead, set out by date, and how each contest went."
      />

      <div className="shell pb-2 pt-8 sm:pb-4 sm:pt-10">
        <PageTabs
          label="Elections"
          tabs={[
            { id: "coming-up", label: "Coming up" },
            { id: "results", label: "Results" },
          ]}
          /* Keyed: a list of elements passed from the server needs keys like any other. */
          panels={[<ComingUp key="coming-up" now={now} />, <Results key="results" now={now} />]}
        />

        <footer className="mt-6 border-t border-rule pt-4">
          {/* Full width, two lines on a wide screen (George, 12 Dec 2026: "kill some
              of that dead space"). */}
          <p className="text-[0.9rem] leading-relaxed text-ink-soft">
            Council by-election dates, candidates and results come from{" "}
            <a
              href={BYELECTION_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {BYELECTION_SOURCE.label}
            </a>
            , against each council&rsquo;s published statement of persons nominated. A ward is
            listed only once nominations have closed. Every other date and result carries its own
            source.
          </p>
        </footer>
      </div>
    </>
  );
}
