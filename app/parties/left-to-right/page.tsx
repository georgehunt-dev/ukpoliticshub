import Link from "next/link";
import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import SpectrumBar from "@/components/SpectrumBar";
import { BreadcrumbStructuredData } from "@/components/StructuredData";
import { OurAssessment, SectionHeading } from "@/components/ui";
import { parties } from "@/data/parties";
import { isPlural, nameInSentence, pairSlug, vsName } from "@/lib/compare";
import { spectrumBand } from "@/lib/spectrum";
import { pageMeta } from "@/lib/seo";
import type { Party } from "@/lib/types";

/**
 * The six parties in order from left to right, worded for how people search
 * ("uk political parties left to right", "most left wing party uk", "uk
 * political spectrum"; Search Console, December 2026). George, 11 Dec 2026,
 * from the SEO plan: "do all three in that order".
 *
 * Every placement, note and gloss is the party file's own, the same figures
 * the party pages and /how-we-work#spectrum print, so this page can never
 * place a party differently from the rest of the site. The answers to the
 * questions are composed from those figures in code.
 *
 * No FAQPage markup: /faq is the only page that carries it.
 */

export const metadata: Metadata = pageMeta({
  title: "UK political parties from left to right",
  description:
    "The six main UK parties in order from left to right, from the Greens to Restore Britain: where each sits on our scale of −10 to +10, and why.",
  path: "/parties/left-to-right",
});

const ordered = [...parties].sort((a, b) => a.spectrum - b.spectrum);
const leftmost = ordered[0];
const rightmost = ordered[ordered.length - 1];

function score(party: Party): string {
  return `${party.spectrum > 0 ? "+" : party.spectrum < 0 ? "−" : ""}${Math.abs(party.spectrum)}`;
}

/** "Green Party (−8)": the name as people search for it, with the placement. */
function withScore(party: Party): string {
  return `${nameInSentence(party)} (${score(party)})`;
}

function list(items: string[]): string {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * The party file's note, read on a page of its own. Restore Britain's points
 * to "Credibility and concerns below", which is on its own page, not this one.
 */
function note(party: Party): string {
  return party.spectrumNote.replace(/ under Credibility and concerns below\.$/, " on its page.");
}

/** The note without its opening label ("Left.", "The furthest right of the six on our placement."). */
function noteBody(party: Party): string {
  return note(party).replace(/^[^.]*\.\s*/, "");
}

/** "Public ownership, wealth taxes and heavy climate spending." read mid-sentence. */
function glossInline(party: Party): string {
  const gloss = party.spectrumGloss.trim().replace(/\.$/, "");
  return gloss.charAt(0).toLowerCase() + gloss.slice(1);
}

const centre = ordered.filter((party) => spectrumBand(party.spectrum) === "Centre");

const QUESTIONS: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is the most left-wing party in the UK?",
    a: `Of the six main parties, ${withScore(leftmost)}. ${noteBody(leftmost)} We place only these six; smaller parties are not on our scale.`,
  },
  {
    q: "What is the most right-wing party in the UK?",
    a: `Of the six main parties, ${withScore(rightmost)}. ${noteBody(rightmost)} Next to it is ${withScore(ordered[ordered.length - 2])}.`,
  },
  {
    q: "Which parties are in the centre?",
    a: centre.length
      ? `On our placement, ${list(centre.map(withScore))} ${centre.length > 1 || isPlural(centre[0]) ? "sit" : "sits"} in the centre, with ${list(
          ordered.filter((party) => spectrumBand(party.spectrum) === "Centre-left").map(withScore)
        )} on the centre-left and ${list(
          ordered.filter((party) => spectrumBand(party.spectrum) === "Centre-right").map(withScore)
        )} on the centre-right.`
      : "None of the six sits in the centre on our placement.",
  },
  {
    q: "What separates left from right on this scale?",
    a: `Our scale combines economic and social policy into one number. Towards the left, ${nameInSentence(leftmost)}: ${glossInline(leftmost)}. Towards the right, ${nameInSentence(ordered[ordered.length - 2])}: ${glossInline(ordered[ordered.length - 2])}. A single axis flattens real disagreement: a party can be economically interventionist and socially restrictive at once, so read each party’s note, not just its number.`,
  },
  {
    q: "How do you decide where a party sits?",
    a: (
      <>
        Each placement is an editorial judgement, informed by published academic classification,
        the party&rsquo;s own stated policy and where commentators across the spectrum place it.
        It is not a measurement. Where a party disputes how it is described, the dispute is
        printed alongside.{" "}
        <Link href="/how-we-work#spectrum" className="link-underline">
          How we place parties
        </Link>
        .
      </>
    ),
  },
];

export default function LeftToRightPage() {
  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "Parties", path: "/parties" },
          { name: "Left to right", path: "/parties/left-to-right" },
        ]}
      />
      <PageHero
        photo="westminster"
        alt="The Palace of Westminster seen across the Thames"
        size="compact"
        eyebrow="The spectrum"
        title="UK political parties, left to right"
        standfirst="Where the six main parties sit, from the most left-wing to the most right-wing, and why we place them there."
        meta={
          <Link
            href="/parties"
            className="inline-flex min-h-11 items-center text-[0.95rem] font-semibold text-white/80 transition-colors hover:text-white"
          >
            ← All six parties
          </Link>
        }
      />

      <div className="shell space-y-16 py-12 sm:space-y-20 sm:py-14">
        {/* ── The answer, first ─────────────────────────────────────────── */}
        <section>
          <p className="max-w-3xl font-display text-[1.6rem] leading-snug sm:text-[2rem]">
            From left to right: {list(ordered.map((party) => nameInSentence(party)))}.
          </p>
          <p className="mt-4 flex flex-wrap items-center gap-3 text-[0.95rem] text-ink-soft">
            <OurAssessment />
            <span>On a scale of −10 (left) to +10 (right). A judgement, not a measurement.</span>
          </p>
          <div className="mt-8">
            <SpectrumBar />
          </div>
        </section>

        {/* ── All six, in order ─────────────────────────────────────────── */}
        <section>
          <SectionHeading eyebrow="In order" title="Where each party sits" />
          <Reveal as="ol" className="mt-8 border-t border-rule-strong">
            {ordered.map((party, index) => {
              const next = ordered[index + 1];
              return (
                <li key={party.slug} className="reveal-item grid gap-4 border-b border-rule py-7 sm:grid-cols-[4rem_minmax(0,1fr)_auto] sm:gap-8">
                  <p
                    aria-hidden="true"
                    className="font-display text-[2.4rem] font-bold leading-none tabular"
                    style={{ color: party.colour }}
                  >
                    {score(party)}
                  </p>
                  <div className="min-w-0">
                    <h3 className="font-display text-[1.7rem] leading-tight tracking-[-0.01em] sm:text-[2rem]">
                      <Link href={`/parties/${party.slug}`} className="hover:text-oxblood">
                        {party.name}
                      </Link>
                    </h3>
                    <p className="mt-1 text-[0.95rem] text-ink-faint">
                      {score(party)} on our scale · led by {party.leader.name}
                    </p>
                    <p className="mt-3 max-w-3xl text-[1.02rem] leading-relaxed text-ink-soft">{note(party)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                    <Link href={`/parties/${party.slug}`} className="pill pill-outline pill-sm">
                      Policies
                    </Link>
                    {next ? (
                      <Link href={`/compare/${pairSlug(party.slug, next.slug)}`} className="pill pill-outline pill-sm">
                        vs {vsName(next)}
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </Reveal>
        </section>

        {/* ── The questions people search for ───────────────────────────── */}
        <section>
          <SectionHeading eyebrow="Questions" title="Left and right in British politics" />
          <div className="mt-8 grid gap-x-12 sm:grid-cols-2">
            {QUESTIONS.map((item) => (
              <div key={item.q} className="border-t border-rule py-5">
                <h3 className="font-display text-[1.2rem] leading-snug">{item.q}</h3>
                <p className="mt-2 text-[1rem] leading-relaxed text-ink-soft">{item.a}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-[1rem] text-ink-soft">
            <Link href="/compare" className="link-underline">
              Compare any two parties, issue by issue
            </Link>
            .
          </p>
        </section>
      </div>
    </>
  );
}
