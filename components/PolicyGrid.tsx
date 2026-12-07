import Link from "next/link";
import Explain from "@/components/Explain";
import PolicyIcon from "@/components/PolicyIcon";
import PolicySwitcher from "@/components/PolicySwitcher";
import { NO_POSITION, POLICY_AREAS } from "@/data/policy-areas";
import { SectionHeading, SourceList } from "@/components/ui";
import type { Party } from "@/lib/types";

/**
 * Every party answers the same ten questions, in the same order.
 *
 * The comparability is the point: a reader can hold two pages side by side and
 * the areas line up. Where a party has published nothing we could source, the
 * area still appears and says so: an empty answer is information about the
 * platform, and hiding it would flatter parties with thin programmes.
 *
 * Read one issue at a time (see PolicySwitcher). Ten positions stacked made a
 * wall a phone reader scrolled past; one, set large, gets read.
 */
export default function PolicyGrid({ party }: { party: Party }) {
  const byArea = Object.fromEntries(party.policies.map((p) => [p.area, p]));
  const stated = party.policies.length;

  const areas = POLICY_AREAS.map((area) => ({
    id: area.id,
    name: area.name,
    sourced: Boolean(byArea[area.id]),
  }));

  const panels = POLICY_AREAS.map((area) => {
    const policy = byArea[area.id];
    return (
      <article key={area.id}>
        <h3 className="kicker flex items-center gap-2">
          <PolicyIcon area={area.id} className="h-[18px] w-[18px] shrink-0" />
          {area.name}
        </h3>
        <p className="mt-2 max-w-2xl text-[0.95rem] leading-snug text-ink-faint">{area.question}</p>

        {policy ? (
          <>
            <p className="mt-5 max-w-4xl text-balance font-display text-[1.9rem] leading-[1.12] tracking-[-0.015em] sm:text-[2.5rem]">
              {policy.summary}
            </p>
            <div className="mt-6 max-w-3xl">
              <p className="text-[1.05rem] leading-relaxed text-ink-soft">
                <Explain text={policy.position} />
              </p>
              {policy.caveat ? (
                <p className="mt-5 border-l-2 border-oxblood/50 pl-4 text-[0.98rem] leading-relaxed text-ink-soft">
                  <span className="mb-1 block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-oxblood">
                    Our note
                  </span>
                  <Explain text={policy.caveat} />
                </p>
              ) : null}
              {policy.source ? (
                <p className="mt-5">
                  <a
                    href={policy.source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex items-baseline gap-2 text-[0.92rem] font-medium text-ink-soft"
                  >
                    <span className="shrink-0 whitespace-nowrap text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
                      Check it
                    </span>
                    {policy.source.label}
                  </a>
                </p>
              ) : null}
            </div>
          </>
        ) : (
          <p className="mt-5 max-w-2xl text-[1.1rem] italic leading-relaxed text-ink-faint">{NO_POSITION}</p>
        )}
      </article>
    );
  });

  return (
    <section id="policies" className="scroll-mt-24">
      <SectionHeading
        eyebrow="Where they stand"
        title="The policies"
        standfirst="Pick an issue. All six parties are asked the same ten questions in the same order, so their answers line up. Positions are the party's own; anything marked Our note is ours, on where a policy is contested or short on detail."
        action={
          <p className="text-[0.95rem] text-ink-soft">
            <strong className="font-display text-[1.25rem] text-ink tabular">{stated}</strong> of{" "}
            <span className="tabular">{POLICY_AREAS.length}</span> areas with a position we could
            source
          </p>
        }
      />

      <PolicySwitcher areas={areas} panels={panels} />

      {party.policySources?.length ? (
        <div className="mt-12">
          <SourceList sources={party.policySources} label="Policy positions drawn from" />
        </div>
      ) : null}

      <p className="mt-4 text-[0.88rem] leading-relaxed text-ink-faint">
        Positions are summarised from each party&rsquo;s published material and reporting of it, not
        from a full manifesto reading, and platforms move.{" "}
        <Link href="/how-we-work" className="link-underline">
          How we work
        </Link>
        .
      </p>
    </section>
  );
}
