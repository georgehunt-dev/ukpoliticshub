import type { Metadata } from "next";
import Link from "next/link";
import MissionValues from "@/components/MissionValues";
import Reveal from "@/components/Reveal";
import SupportLink from "@/components/SupportLink";
import PageHero from "@/components/PageHero";
import { SectionHeading } from "@/components/ui";
import { pageMeta } from "@/lib/seo";

/**
 * The one page where the site speaks about itself.
 *
 * Everywhere else the house rule is that copy should be reportable rather than
 * persuasive: state the figure, cite it, let the comparison do the arguing.
 * A statement of values cannot work that way, and this is the deliberate
 * exception. It is kept to four values and one sentence for the same reason:
 * a page of manifesto would undercut the restraint the rest of the site is
 * built on.
 *
 * What it must not become is a claim we cannot keep. "Never financially
 * affiliated with any political party" is a promise a reader can hold us to,
 * and it is the same promise made in the footer and on /how-we-work. If any of
 * those three ever change, all three change.
 */

export const metadata: Metadata = pageMeta({
  title: "Our mission",
  description:
    "Why ukpoliticshub exists: neutrality, palatability, knowledge and democracy, and a commitment never to be financially affiliated with any UK political party.",
  path: "/mission",
});

export default function MissionPage() {
  return (
    <>
      <PageHero
        photo="london"
        alt="The London skyline at dusk, looking east along the Thames"
        eyebrow="What we stand for"
        title="Our mission"
        standfirst="Why this site exists, and the four things it will not trade away."
      />

      <div className="shell py-14 sm:py-16">
      {/* The mission. Tightened from the original draft, which ran the vote
          and the power it carries through a single clause and lost both. The
          four beats are unchanged: knowledge, the vote, the power, the
          country. */}
      <Reveal>
        <blockquote className="reveal-item border-l-[3px] border-oxblood pl-6 sm:pl-10">
          <p className="max-w-5xl text-balance font-display text-[2rem] leading-[1.18] tracking-[-0.015em] sm:text-[2.9rem] lg:text-[3.3rem]">
            Give British people the knowledge to vote with confidence, and through that vote,
            the power to change the nation they love for the better.
          </p>
        </blockquote>
      </Reveal>

      <MissionValues />

      {/* A value is only worth printing if it is checkable. These are the two
          places a reader can go and hold us to it. */}
      <section className="mt-16">
        <SectionHeading eyebrow="Holding us to it" title="Take none of it on trust" />
        <p className="measure mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
          Every figure on this site carries a link to where it came from, so you can read the
          source rather than take our word for it. Where we publish a judgement of our own rather
          than a sourced fact (a party&rsquo;s place on the spectrum, a masthead&rsquo;s lean, a
          state threat assessment), it is flagged as ours so you can weigh it differently. Where
          someone disputes how we have characterised them, the dispute is printed next to the
          characterisation rather than settled by us.
        </p>
        <p className="mt-6 flex flex-wrap gap-3">
          <Link href="/how-we-work" className="pill pill-ink pill-sm">
            How every judgement here is made
          </Link>
          <Link href="/colophon" className="pill pill-outline pill-sm">
            Where the images come from
          </Link>
        </p>
      </section>

      {/* The ask sits here, immediately after the page has finished promising
          independence, because it is the same statement: what pays for the
          site is what determines who it answers to. Kept to the fact, with no
          urgency and no counter. */}
      <Reveal>
        <section className="reveal-item mt-16">
          <SectionHeading eyebrow="Who pays for this" title="No ads, no paywall, no party money" />
          <p className="measure mt-4 text-[1.05rem] leading-relaxed text-ink-soft">
            The site carries no advertising, sells nothing and has never taken a penny from a
            party, campaign or candidate. That is what lets the first value above be a promise
            rather than a preference: there is nobody to answer to except the people reading it.
            It stays free either way. If it has been useful, you can put something in the tin.
          </p>
          <p className="mt-6">
            <SupportLink>Buy us a coffee →</SupportLink>
          </p>
        </section>
      </Reveal>

      <p className="measure mt-14 border-t border-rule pt-5 text-[0.95rem] leading-relaxed text-ink-faint">
        ukpoliticshub is not endorsed by, affiliated with, funded by or connected to any political
        party, campaign or candidate. If you think we have fallen short of any of the four above,{" "}
        <Link href="/how-we-work#corrections" className="link-underline font-medium">
          we would rather hear it and fix it
        </Link>{" "}
        than defend it.
      </p>
      </div>
    </>
  );
}
