import Link from "next/link";
import { Cite, SectionHeading, formatDate } from "@/components/ui";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { spectrumBand } from "@/lib/spectrum";
import type { Party, PartySlug, Source } from "@/lib/types";

/**
 * The questions people type about a party, worded as they type them, each
 * answered in a line (George, 11 Dec 2026, from the SEO plan: Search Console
 * showed "how many mps do reform have", "who is leader of green party uk",
 * "restore britain membership numbers"). Answers in this shape are what
 * search engines lift into their answer boxes and what AI answer engines
 * quote.
 *
 * Every answer is a figure the page already prints, from the same data, so
 * it can never say something the rest of the page does not. A question we
 * cannot answer from a source (a membership figure the party has not
 * published) is left out rather than answered with a guess. No FAQPage
 * markup: /faq is the only page that carries it.
 */

/** The name as people search for it. */
const NAME: Record<PartySlug, string> = {
  labour: "the Labour Party",
  conservative: "the Conservative Party",
  reform: "Reform UK",
  green: "the Green Party",
  "liberal-democrats": "the Liberal Democrats",
  "restore-britain": "Restore Britain",
};

function sentence(text: string): string {
  const trimmed = text.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

/** "1. Rupert Lowe" reads as a list item; as an answer it is "1 (Rupert Lowe)". */
function mpsAnswer(mps: number | string): string {
  const text = String(mps);
  const numbered = text.match(/^(\d+)\.\s+(.+)$/);
  return sentence(numbered ? `${numbered[1]} (${numbered[2]})` : text);
}

/** Only the Lib Dems take a plural verb: "the Conservative Party has", "the Liberal Democrats have". */
const PLURAL: PartySlug[] = ["liberal-democrats"];

function placementAnswer(party: Party, name: string, plural: boolean): string {
  const band = spectrumBand(party.spectrum);
  const where =
    band === "Furthest right"
      ? `${plural ? "are" : "is"} the furthest right of the six`
      : `${plural ? "sit" : "sits"} ${band === "Centre" ? "in the centre" : `on the ${band.toLowerCase()}`}`;
  const score = `${party.spectrum > 0 ? "+" : party.spectrum < 0 ? "−" : ""}${Math.abs(party.spectrum)}`;
  return `On our placement, ${name} ${where}, at ${score} on our scale of −10 to +10. ${sentence(party.spectrumGloss)}`;
}

type Fact = { q: string; a: React.ReactNode; source?: Source };

export default function PartyQuickFacts({ party }: { party: Party }) {
  const name = NAME[party.slug];
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const plural = PLURAL.includes(party.slug);
  const [does, is, was] = plural ? ["do", "are", "were"] : ["does", "is", "was"];
  const poll = pollAverage.find((entry) => entry.party === party.slug)?.pct;
  const { leader } = party;

  const facts: Fact[] = [
    {
      q: `Who is the leader of ${name}?`,
      a: `${leader.name}: ${leader.role}${leader.seat ? `, ${leader.seat}` : ""}.`,
    },
    { q: `How many MPs ${does} ${name} have?`, a: mpsAnswer(party.mps) },
    ...(party.membership
      ? [{ q: `How many members ${does} ${name} have?`, a: sentence(party.membership), source: party.membershipSource }]
      : []),
    {
      q: `${plural ? "Are" : "Is"} ${name} left or right wing?`,
      a: (
        <>
          {placementAnswer(party, name, plural)}{" "}
          <Link href="/parties/left-to-right" className="link-underline">
            All six, left to right
          </Link>
          .
        </>
      ),
    },
    ...(poll != null
      ? [
          {
            q: `How ${is} ${name} polling?`,
            a: `${poll.toFixed(1)}% in the PollCheck seven-poll average at ${formatDate(POLL_AVERAGE_AS_OF)}.${
              party.slug === "restore-britain"
                ? " The figure is averaged from the most recent polls that name the party, as not every pollster asks about it, so it is not on quite the same basis as the other parties’."
                : ""
            }`,
            source: POLL_AVERAGE_SOURCE,
          },
        ]
      : []),
    { q: `When ${was} ${name} founded?`, a: sentence(party.founded) },
  ];

  return (
    <section>
      <SectionHeading eyebrow="Quick facts" title={`${Name} in brief`} />
      <div className="mt-8 grid gap-x-12 sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.q} className="border-t border-rule py-5">
            <h3 className="font-display text-[1.2rem] leading-snug">{fact.q}</h3>
            <p className="mt-2 text-[1rem] leading-relaxed text-ink-soft">{fact.a}</p>
            {fact.source ? (
              <p className="mt-2">
                <Cite source={fact.source} />
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
