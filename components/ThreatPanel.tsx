import { Cite, OfficialFigure } from "@/components/ui";
import { OFFICIAL_LEVELS, officialTerrorismThreat } from "@/data/threat";

/**
 * The official terrorism threat level, the first thing under the page's
 * photograph on /threat.
 *
 * This is the only authoritative number on the site: set by JTAC and MI5,
 * published exactly as issued, never adjusted. It used to share the row with
 * our Russia score, which put an official figure and an editorial one side by
 * side as equals. Russia now sits with the other five assessments below, all
 * flagged as ours, which is a cleaner separation than a visual one.
 *
 * The level is set as large as the page's title, with the five-rung scale
 * laid along the page as a meter so the current rung reads as a position.
 */
export default function ThreatPanel() {
  const currentIndex = OFFICIAL_LEVELS.findIndex(
    (level) => level.level === officialTerrorismThreat.level
  );

  return (
    <section id="threat" className="scroll-mt-24 border-t border-rule-strong pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="kicker">UK terrorism threat level</p>
        <OfficialFigure />
      </div>

      <div className="mt-4 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-20">
        <div>
          <h2 className="font-display text-[4.5rem] leading-none tracking-[-0.02em] text-oxblood sm:text-[6rem] lg:text-[7rem]">
            {officialTerrorismThreat.level}
          </h2>
          <p className="mt-3 text-[1.15rem] text-ink-soft sm:text-[1.3rem]">
            An attack is <strong className="font-semibold text-ink">highly likely</strong>.
          </p>
        </div>

        {/* The scale, laid along the page: five rungs, filled up to the current one. */}
        <div>
          <div
            role="img"
            aria-label={`Level ${currentIndex + 1} of ${OFFICIAL_LEVELS.length}`}
            className="grid grid-cols-5 gap-1.5"
          >
            {OFFICIAL_LEVELS.map((level, index) => (
              <span
                key={level.level}
                className={`h-2.5 rounded-full ${
                  index <= currentIndex ? "bg-oxblood" : "bg-[color:var(--paper-sunk)]"
                }`}
              />
            ))}
          </div>
          <ol className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-5">
            {OFFICIAL_LEVELS.map((level) => {
              const isCurrent = level.level === officialTerrorismThreat.level;
              return (
                <li key={level.level}>
                  <p
                    className={`font-display text-[1.1rem] leading-tight ${
                      isCurrent ? "font-bold text-ink" : "text-ink-faint"
                    }`}
                  >
                    {level.level}
                  </p>
                  <p className="mt-0.5 text-[0.82rem] leading-snug text-ink-faint">{level.meaning}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-rule pt-4">
        <p className="measure text-[0.92rem] leading-relaxed text-ink-soft">
          Set by the {officialTerrorismThreat.setBy}. Scope: {officialTerrorismThreat.scope}. We
          publish it exactly as issued and never adjust it.
        </p>
        <Cite source={officialTerrorismThreat.source} />
      </div>
    </section>
  );
}
