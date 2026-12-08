import type { Metadata } from "next";
import Link from "next/link";
import BiasScale from "@/components/BiasScale";
import PageHero from "@/components/PageHero";
import { SectionHeading } from "@/components/ui";
import { countInWords, outlets, uncarriedOutlets } from "@/data/news";
import { parties } from "@/data/parties";
import { RUSSIA_BANDS, russiaFactors, russiaScore } from "@/data/threat";
import { PARTNERSHIP_BANDS, assessments, bandOf, scoreOf } from "@/data/states";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Methodology",
  description:
    "How we rate news outlets, place parties on the left–right spectrum, report polls and build threat assessments, and what each method cannot tell you.",
  path: "/how-we-work",
});

const CONTENTS = [
  { id: "independence", label: "Independence" },
  { id: "polls", label: "Polling" },
  { id: "bias", label: "How we rate news outlets" },
  { id: "spectrum", label: "Placing parties" },
  { id: "russia", label: "The state assessments" },
  { id: "ask", label: "Ask" },
  { id: "corrections", label: "Corrections" },
];

export default function MethodologyPage() {
  return (
    <>
      <PageHero
        photo="justice"
        alt="The Royal Courts of Justice on the Strand"
        eyebrow="How this site works"
        title="Methodology"
        standfirst="A site that promises both sides has to show its workings."
      />

      <div className="shell py-14 sm:py-16">
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16 xl:gap-24">
      <div className="min-w-0 max-w-4xl">
      <p className="text-[1.15rem] leading-relaxed text-ink-soft sm:text-[1.25rem]">
        This page sets out how every judgement on ukpoliticshub is made, and, just as
        importantly, what each method cannot tell you.
      </p>

      {/* ── Independence ────────────────────────────────────────────────── */}
      <section id="independence" className="mt-14">
        <SectionHeading title="Independence" />
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-soft">
          ukpoliticshub is not endorsed by, affiliated with, funded by or connected to any
          political party, campaign or candidate. No party has any editorial input. Where we publish
          a judgement of our own rather than a sourced fact, it is flagged{" "}
          <strong className="font-semibold text-oxblood">Our assessment</strong> so you can weigh it
          differently from an official figure.
        </p>
      </section>

      {/* ── Polling ─────────────────────────────────────────────────────── */}
      <section id="polls" className="mt-16">
        <SectionHeading title="Polling" />
        <div className="mt-5 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <p>
            The Race for No.10 reports an existing published rolling average of British Polling
            Council members&rsquo; voting-intention polls, rather than computing an average of our
            own. That is deliberate: you can check our headline number against its source in one
            click, and we cannot quietly put a thumb on the scale by choosing which polls to include.
          </p>
          <p>
            The individual polls behind the average are listed on the front page with their
            pollster, fieldwork dates and a link to the pollster&rsquo;s own write-up. Not every poll
            in the average appears: some pollsters release to clients and aggregators without
            publishing a write-up of their own, and we would rather list fewer polls than cite a
            source that is not where the figure came from. Where a pollster did not publish a figure
            for a party, we print an em dash rather than a zero or an estimate.
          </p>
          <p>
            <strong className="font-semibold text-ink">What this cannot tell you:</strong> vote share
            is not seats. Under first-past-the-post a party on 12% nationally may hold five seats
            while a party on 21% holds over a hundred. We do not publish a seat projection, because
            the available models diverge sharply and get quoted as fact. Movements of a point or two
            between polls are usually noise, not news.
          </p>
        </div>
      </section>

      {/* ── Outlet bias ─────────────────────────────────────────────────── */}
      <section id="bias" className="mt-16">
        <SectionHeading title="How we rate news outlets" />
        <div className="mt-5 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <p>
            Each masthead carries a fixed position on a −10 (left) to +10 (right) scale. The rating
            describes the outlet, not the individual article, and it does not change from story to
            story. Positions draw on Ofcom&rsquo;s news-consumption research, the Reuters Institute
            Digital News Report&rsquo;s left–right placement of news audiences, and published
            perception surveys. Where those sources disagree, we take the midpoint.
          </p>
          <p>
            We rate the outlet rather than the article on purpose. The news table is filled from live
            RSS feeds with no human in the loop, so per-article scoring would mean having a model
            judge the slant of every headline: precisely the point at which a site promising
            neutrality becomes the story.
          </p>
          <p>
            <strong className="font-semibold text-ink">What this cannot tell you:</strong> a
            right-leaning paper runs stories that damage the right, and a left-leaning one does the
            reverse. A rating is a prior, not a verdict on the piece in front of you. Broadcasters
            regulated for due impartiality sit near the centre by obligation, which is not the same
            as being free of editorial judgement. Reasonable people place several of these mastheads
            a point or two from where we have.
          </p>
          {/* Built from the outlet list, so a masthead that stops serving its
              feed is named here the day it is taken out of the table. */}
          <p>
            {countInWords(uncarriedOutlets.length).replace(/^./, (c) => c.toUpperCase())}{" "}
            outlets below are rated but do not appear in the news table.{" "}
            {uncarriedOutlets.map((outlet, index) => (
              <span key={outlet.id}>
                <strong className="font-semibold text-ink">{outlet.name}</strong>{" "}
                {outlet.notCarried}
                {index === uncarriedOutlets.length - 1 ? ". " : "; "}
              </span>
            ))}
            We list their ratings for reference rather than quietly dropping them, so you can see
            the full picture of who we do and do not carry.
          </p>
        </div>

        <div className="panel mt-8 divide-y divide-[color:var(--rule)]">
          {[...outlets]
            .sort((a, b) => a.bias - b.bias)
            .map((outlet) => (
              <div key={outlet.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3.5">
                <a
                  href={outlet.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline w-44 shrink-0 text-[0.98rem] font-semibold"
                >
                  {outlet.name}
                </a>
                <BiasScale value={outlet.bias} label={outlet.name} />
                <span className="ml-auto font-display text-lg font-bold tabular">
                  {outlet.bias > 0 ? "+" : ""}
                  {outlet.bias}
                </span>
              </div>
            ))}
        </div>
      </section>

      {/* ── Spectrum ────────────────────────────────────────────────────── */}
      <section id="spectrum" className="mt-16">
        <SectionHeading title="Placing parties on the spectrum" />
        <div className="mt-5 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <p>
            Party positions use the same −10 to +10 axis, as a composite of economic and social
            policy. These are editorial judgements informed by published academic classification,
            each party&rsquo;s own stated policy, and where commentators across the spectrum place
            them. They are not measurements, and we would not defend any single figure to the point.
          </p>
          <p>
            Where a party disputes how it is characterised, the dispute is printed alongside the
            characterisation rather than resolved by us. Restore Britain is the clearest current
            case: political scientists classify it as far-right and ethno-nationalist, and the party
            rejects that description as a smear campaign. Both statements appear on its page.
          </p>
          <p>
            <strong className="font-semibold text-ink">What this cannot tell you:</strong> a single
            axis flattens real disagreement. A party can be economically interventionist and socially
            restrictive at once, and the number will hide that. Read the position note, not just the
            dot.
          </p>
        </div>

        <ul className="panel mt-8 divide-y divide-[color:var(--rule)]">
          {[...parties]
            .sort((a, b) => a.spectrum - b.spectrum)
            .map((party) => (
              <li key={party.slug} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3.5">
                <Link
                  href={`/parties/${party.slug}`}
                  className="link-underline w-32 shrink-0 text-[0.98rem] font-semibold"
                >
                  {party.shortName}
                </Link>
                <span
                  className="font-display text-lg font-bold tabular"
                  style={{ color: party.colour }}
                >
                  {party.spectrum > 0 ? "+" : ""}
                  {party.spectrum}
                </span>
                <span className="min-w-0 flex-1 text-[0.95rem] leading-snug text-ink-soft">
                  {party.spectrumNote}
                </span>
              </li>
            ))}
        </ul>
      </section>

      {/* ── Russia ──────────────────────────────────────────────────────── */}
      <section id="russia" className="mt-16">
        <SectionHeading title="The state assessments" />
        <div className="mt-5 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <p>
            We publish six of these. Three measure{" "}
            <em>sustained state-level pressure on the United Kingdom</em>: Russia, currently{" "}
            <strong className="font-semibold text-ink tabular">{russiaScore}/100</strong>, alongside
            Iran and China. Three measure the opposite: what the UK can currently rely on from the
            United States, NATO, and France and the EU. None of them measures the likelihood of open
            war, which remains low.
          </p>
          <p>
            The three threat assessments answer the <em>same six questions</em>, with the same
            weights applied to all of them. That was not always true. Each state used to be scored
            on its own set of factors, which meant the composites could not honestly be compared:
            a fifth of Russia&rsquo;s score came from a question about Russian capacity being
            absorbed in Ukraine, a factor no other state faced, and the result was that Russia
            scored below China. That was an artefact of which questions were asked, not a judgement
            about which state presses hardest on Britain.
          </p>
          <p>
            Each factor is still scored 0–100 on its own evidence, and each shows the reporting
            behind it. Where a state has no evidence against one of the six, the factor still
            appears, scores low, and says the evidence is absent, dropping the inconvenient
            question is what broke the old model. Where the UK government has made a formal
            designation. Russia and Iran sit on the enhanced tier of the Foreign Influence
            Registration Scheme and China does not. We print it and score against it rather than
            around it. Where the state rejects the characterisation, the rejection is printed
            beside our assessment.
          </p>
          <p>
            The three alliance assessments still carry their own factors and are not yet on a
            shared set. They are comparable with each other only loosely, and that is the next
            piece of work rather than something to gloss over here.
          </p>
          <p>
            Threats and alliances are deliberately kept on separate scales. They share a method but
            not a meaning, and one rail carrying both would invite the reading that a strong
            alliance cancels out a hostile state.
          </p>
          <p>The six questions and the weights every threat assessment carries:</p>
        </div>

        <ul className="panel mt-8 divide-y divide-[color:var(--rule)]">
          {russiaFactors.map((factor) => (
            <li key={factor.name} className="flex items-baseline gap-4 py-3.5">
              <span className="w-12 shrink-0 font-display text-lg font-bold tabular">
                {factor.weight}%
              </span>
              <span className="min-w-0 flex-1 text-[1rem]">{factor.name}</span>
              <span className="shrink-0 font-display text-lg font-bold tabular text-ink-soft">
                {factor.score}
              </span>
            </li>
          ))}
        </ul>

        <div className="panel mt-8 py-5">
          <p className="kicker mb-4">All six assessments, as they currently stand</p>
          <ul className="space-y-1.5">
            {assessments.map((a) => (
              <li key={a.slug} className="flex flex-wrap items-baseline gap-x-3 text-[0.95rem]">
                <span className="w-10 shrink-0 font-display text-lg font-bold tabular">
                  {scoreOf(a)}
                </span>
                <span className="w-32 shrink-0 font-semibold">{a.name}</span>
                <span className="w-24 shrink-0 text-[0.7rem] font-bold uppercase tracking-[0.1em] text-ink-faint">
                  {bandOf(a).label}
                </span>
                <span className="min-w-0 flex-1 text-ink-soft">
                  {a.kind === "threat" ? "Pressure on the UK" : "What the UK can rely on"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel mt-8 py-5">
          <p className="kicker mb-4">Threat bands</p>
          <ul className="space-y-1.5">
            {RUSSIA_BANDS.map((band) => (
              <li key={band.label} className="flex flex-wrap items-baseline gap-x-3 text-[0.95rem]">
                <span className="w-16 shrink-0 font-semibold tabular">
                  {band.min}–{band.max}
                </span>
                <span className="w-24 shrink-0 font-semibold">{band.label}</span>
                <span className="min-w-0 flex-1 text-ink-soft">{band.note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel mt-8 py-5">
          <p className="kicker mb-4">Alliance bands</p>
          <ul className="space-y-1.5">
            {PARTNERSHIP_BANDS.map((band) => (
              <li key={band.label} className="flex flex-wrap items-baseline gap-x-3 text-[0.95rem]">
                <span className="w-16 shrink-0 font-semibold tabular">
                  {band.min}&ndash;{band.max}
                </span>
                <span className="w-24 shrink-0 font-semibold">{band.label}</span>
                <span className="min-w-0 flex-1 text-ink-soft">{band.note}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 border-l-[3px] border-oxblood pl-5">
          <p className="text-[1rem] leading-relaxed text-ink-soft">
            <strong className="font-semibold text-oxblood">
              This is our assessment, and nobody else&rsquo;s.
            </strong>{" "}
            It is not produced, endorsed or reviewed by the UK government, JTAC, MI5 or any
            intelligence agency, and it carries no official standing whatsoever. We built it because
            the official threat-level system covers terrorism, not state pressure, and readers
            deserve something more structured than a headline. Treat it as a way of organising
            public evidence, nothing more. The terrorism threat level published beside it is the
            genuine official figure, and we never adjust that.
          </p>
        </div>
      </section>

      {/* ── Ask ─────────────────────────────────────────────────────────── */}
      <section id="ask" className="mt-16">
        <SectionHeading title="Ask, and what answers it" />
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-soft">
          The Ask box on the front page and at the foot of every page opens a chat that answers
          questions, and AI helps word the answers. It is worth being precise about what that
          does and does not mean here, because the phrase covers a lot of very different things.
        </p>

        <div className="mt-5 space-y-4 text-[1.05rem] leading-relaxed text-ink-soft">
          <p>
            <span className="font-semibold text-ink">It reads our own pages, and GOV.UK for the rules.</span>{" "}
            Answers about the parties, the polls, MPs and elections are assembled from the sourced
            pages already published on this site. Questions about the rules as they stand, such as
            tax rates, the minimum wage or how to register to vote, are answered from GOV.UK, the
            government&rsquo;s official site. Only its guidance and services pages are used, never
            its news, press releases or speeches, which speak for the government of the day. It
            cannot reach the rest of the web, and it is not asked to recall anything from its own
            training. GOV.UK&rsquo;s pages contain public sector information licensed under the Open
            Government Licence v3.0.
          </p>
          <p>
            <span className="font-semibold text-ink">It shows you where each answer came from.</span>{" "}
            Every answer lists the pages behind it, so you can check the claim against the same
            source we used rather than taking the answer on trust.
          </p>
          <p>
            <span className="font-semibold text-ink">It says when it does not know.</span> Where a
            question falls outside what we publish, it says the site does not cover that and
            offers the nearest pages we do hold. It is built to decline rather than to produce a
            confident guess: a plausible invented figure is the one failure this site cannot
            absorb.
          </p>
          <p>
            <span className="font-semibold text-ink">It answers the same way every time.</span>{" "}
            The bottom line comes first, then the facts that matter, then the pages. Any picture is
            one of the photographs or portraits already on the site, with its credit, and the
            question it offers to go on with is one it has already checked it can answer.
          </p>
          <p>
            It can still be wrong, in the ordinary way that a summary of a longer page can be
            wrong. Where an answer and a page disagree, the page is the record. If you find one
            that is off, the correction note below applies to it as much as to any figure here.
          </p>
        </div>
      </section>

      {/* ── Corrections ─────────────────────────────────────────────────── */}
      <section id="corrections" className="mt-16">
        <SectionHeading title="Corrections" />
        <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-soft">
          If a figure here is wrong or out of date, we want to fix it rather than defend it. Every
          number on this site carries a link to its source precisely so that errors are easy to
          catch. Sourced data is refreshed on a rolling basis and each section states the date it
          was last assessed.
        </p>
      </section>
      </div>

      {/* On a wide screen, the page's sections stay in reach down the side. */}
      <nav aria-label="On this page" className="hidden lg:block">
        <div className="sticky top-[var(--header-clear)] border-t border-rule-strong pt-5">
          <p className="kicker">On this page</p>
          <ul className="mt-4 space-y-2.5 text-[0.98rem]">
            {CONTENTS.map((item) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="link-underline text-ink-soft">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      </div>
      </div>
    </>
  );
}
