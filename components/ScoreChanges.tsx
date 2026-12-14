import { Cite, SectionHeading } from "@/components/ui";
import { formatDate } from "@/components/ui";
import { factorById } from "@/data/threat-model";
import { scoreChanges } from "@/data/threat-readings";

/**
 * Every time we have moved a score, with the date and the reason.
 *
 * A score nobody can audit is an opinion with a number attached. This is the
 * audit: what moved, when, by how much, and on the strength of what. It runs
 * newest first and it shows falls as readily as rises, because an assessment
 * that only ever climbs is one that is being written backwards from a
 * conclusion.
 *
 * Renders nothing until a score has actually moved, so a state we have never
 * revised does not carry an empty heading.
 */
export default function ScoreChanges({ slug }: { slug: string }) {
  const changes = [...(scoreChanges[slug] ?? [])].sort((a, b) => b.date.localeCompare(a.date));
  if (!changes.length) return null;

  return (
    <section className="mt-16">
      <SectionHeading
        eyebrow="On the record"
        title="What we have moved, and when"
        standfirst="Scores move when a person moves them, never because coverage spiked. Each change below says what it was, what it became and what changed our mind."
      />

      <ol className="mt-6 border-t border-rule">
        {changes.map((change) => {
          const alliance = typeof change.factor === "object";
          const name = typeof change.factor === "object" ? change.factor.name : factorById(change.factor).name;
          const up = change.to > change.from;
          return (
            <li
              key={`${change.date}-${name}`}
              className="grid gap-x-8 gap-y-2 border-b border-rule py-6 sm:grid-cols-[180px_minmax(0,1fr)]"
            >
              <div>
                <p className="text-[0.78rem] font-bold uppercase tracking-[0.13em] text-ink-faint">
                  {formatDate(change.date)}
                </p>
                <p className="mt-1 font-display text-[1.25rem] leading-tight">{name}</p>
                <p className="mt-1 font-display text-[1.15rem] tabular text-ink-soft">
                  {change.from}
                  <span aria-hidden="true"> → </span>
                  <span className={up !== alliance ? "text-oxblood" : "text-ink"}>{change.to}</span>
                  <span className="sr-only">
                    {up ? " raised to " : " lowered to "}
                    {change.to}
                  </span>
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[1rem] leading-relaxed text-ink-soft">{change.reason}</p>
                {change.source ? (
                  <div className="mt-2">
                    <Cite source={change.source} />
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
