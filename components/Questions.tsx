import Link from "next/link";
import AskElse from "@/components/AskElse";
import Reveal from "@/components/Reveal";
import { Crown } from "@/components/Engravings";
import { formatDate } from "@/components/ui";
import { upcomingElections } from "@/data/elections";
import { POLL_AVERAGE_SOURCE } from "@/data/polls";

/**
 * Questions people ask about the site, answered in a line or two each, with
 * the page that answers it properly.
 *
 * Every answer is taken from what the site already says about itself on
 * /how-we-work, /mission and /privacy, or from the data files, so it can
 * never say something the rest of the site does not. They are plain
 * <details>, so they open without JavaScript and every answer is in the page
 * for search engines and AI answer engines to read, with FAQPage data to
 * match.
 */

const general = upcomingElections.find((election) => election.name === "United Kingdom general election");

export const QUESTIONS: { q: string; a: string; href: string; more: string }[] = [
  {
    q: "Is ukpoliticshub linked to a political party?",
    a: "No. It is not endorsed by, affiliated with, funded by or connected to any political party, campaign or candidate, and no party has any editorial input.",
    href: "/how-we-work#independence",
    more: "How we stay independent",
  },
  {
    q: "Where do the poll figures come from?",
    a: `The Race for No.10 reports a published rolling average of British Polling Council members' polls (${POLL_AVERAGE_SOURCE.label}) rather than an average of our own, so you can check the headline against its source in one click.`,
    href: "/polls",
    more: "Every poll behind the average",
  },
  {
    q: "How do I find my MP?",
    a: "Type your postcode on Your area. Your browser sends it straight to postcodes.io, a free public service, to find the constituency; the postcode itself is never sent to this site.",
    href: "/constituencies",
    more: "Find your MP",
  },
  {
    q: "When is the next general election?",
    a: general
      ? `It must be held by ${formatDate(general.date)} at the latest. A Prime Minister may call one at any point before then.`
      : "The full timetable is on the elections page.",
    href: "/elections",
    more: "Every election coming up",
  },
  {
    q: "Which figures are your own judgement?",
    a: "Where we publish a judgement rather than a sourced fact (a party's place on the spectrum, a paper's lean, a threat assessment), it is flagged Our assessment, so you can weigh it differently from an official figure.",
    href: "/how-we-work",
    more: "How each judgement is made",
  },
  {
    q: "Do you track me or sell my data?",
    a: "No. Visits are counted with a tool that uses no cookies and stores nothing on your device, and there is no advertising. Your profile answers stay on your device unless you make an account to keep them, and they are never sold.",
    href: "/privacy",
    more: "Privacy, in plain English",
  },
  {
    q: "Who pays for it?",
    a: "The site carries no advertising, sells nothing and has never taken a penny from a party, campaign or candidate. It stays free; readers who find it useful can buy us a coffee.",
    href: "/mission",
    more: "What we stand for",
  },
];

export function QuestionsStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: QUESTIONS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

export default function Questions({ limit, heading = "h2" }: { limit?: number; heading?: "h1" | "h2" }) {
  const items = limit ? QUESTIONS.slice(0, limit) : QUESTIONS;
  const Heading = heading;
  return (
    <section aria-labelledby="questions-title" className="faq frame pb-14 pt-4 lg:pb-16">
      <div className="mx-auto max-w-[48rem]">
        <div className="text-center">
          {/* A fleuron in place of the kicker: the crown between two rules. */}
          <p className="flex items-center justify-center gap-4 text-ink">
            <span aria-hidden="true" className="h-px flex-1 bg-rule-strong" />
            <Crown className="h-8 w-auto" />
            <span aria-hidden="true" className="h-px flex-1 bg-rule-strong" />
            <span className="sr-only">Questions</span>
          </p>
          <Heading
            id="questions-title"
            className="mt-4 font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]"
          >
            What people ask us
          </Heading>
        </div>

        <Reveal className="reveal-kids mt-8 border-t border-rule">
          {items.map((item) => (
            <details key={item.q} className="border-b border-rule">
              <summary className="tap flex min-h-[3.75rem] items-center justify-between gap-6 py-4 text-[1.08rem] font-semibold leading-snug text-ink">
                {item.q}
                <svg
                  className="faq-chevron shrink-0 text-ink-faint"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <div className="pb-5 pr-10">
                <p className="text-[1rem] leading-relaxed text-ink-soft">{item.a}</p>
                <Link href={item.href} className="link-underline mt-2 inline-block text-[0.95rem] font-semibold text-oxblood">
                  {item.more} →
                </Link>
              </div>
            </details>
          ))}
          <AskElse />
        </Reveal>
      </div>
    </section>
  );
}
