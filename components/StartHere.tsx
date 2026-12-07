import Link from "next/link";
import Reveal from "@/components/Reveal";
import SpectrumRow, { type SpectrumParty } from "@/components/SpectrumRow";
import { OurAssessment } from "@/components/ui";
import { allPlacements, partiesLeftToRight, spectrumBand } from "@/lib/spectrum";

/**
 * Orientation for readers with no background in British politics: the whole
 * spectrum on one line, in plain English, before any of the detail below.
 *
 * The placements are a judgement of ours, so the panel carries the same
 * assessment flag every other judgement on the site carries. The previous
 * version published them bare, which it should not have.
 */
export default function StartHere() {
  const placements = allPlacements();

  const parties: SpectrumParty[] = partiesLeftToRight().map((party) => ({
    slug: party.slug,
    name: party.shortName,
    band: spectrumBand(party.spectrum, placements),
    spectrum: party.spectrum,
    colour: party.colour,
    gloss: party.spectrumGloss,
    leader: party.leader.name,
  }));

  return (
    <section aria-label="Start here">
      <Reveal className="reveal-kids frame py-14 sm:py-16 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-t border-rule-strong pt-6">
          <div>
            <p className="kicker">New to this?</p>
            <h2 className="mt-2 font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.6rem] lg:text-[2.5rem]">
              The whole spectrum, left to right
            </h2>
          </div>
          <OurAssessment />
        </div>

        <p className="measure mt-3 text-[1.05rem] leading-relaxed text-ink-soft sm:text-[1.15rem]">
          Broadly, the left favours more state spending and looser immigration rules; the right
          favours lower taxes and tighter ones. Each column says where a party sits and what that
          means in practice,{" "}
          <Link href="/how-we-work#spectrum" className="link-underline">
            how we place them
          </Link>
          .
        </p>

        <SpectrumRow parties={parties} />
      </Reveal>
    </section>
  );
}
