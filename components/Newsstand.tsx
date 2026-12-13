import Link from "next/link";
import { FACES, type Face } from "@/components/MastheadPlate";
import { LEAN_LABEL, leanOf, type Lean } from "@/lib/subjects";
import type { NewsItem, NewsOutlet } from "@/lib/types";

/**
 * Every outlet we place, as a newsstand running left to right (design C,
 * George, 13 Dec 2026: "Anyway to make it more visual?"). Papers are small
 * front pages and broadcasters small screens, each carrying the newest picture
 * from its own feed. Outlets on the same score stand in one pile.
 *
 * The names are set in our own type, never the outlets' logos, for the reason
 * MastheadPlate gives. An outlet whose feed has no pictures shows its newest
 * headline; one with no feed shows its name alone. Nothing is made up to fill
 * a cover.
 *
 * On a phone the piles are laid flat: three groups, four to a row, each cover
 * with its own score, so nothing has to be swiped sideways.
 *
 * Pictures are the publishers' own, on their own CDNs, as plain <img>: see
 * StoryRow.
 */

const ORDER: Lean[] = ["left", "centre", "right"];
const PILES: Record<number, string> = {
  1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3",
  4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6",
};

export function signed(bias: number): string {
  return bias > 0 ? `+${bias}` : bias < 0 ? `−${Math.abs(bias)}` : "0";
}

/** The newest story with a picture, else the newest story. `items` is newest first. */
function onTheCover(items: NewsItem[]): NewsItem | undefined {
  const pictured = items.filter((item) => item.imageUrl);
  // A PNG photograph can run to several megabytes, far too much for a cover
  // this size, so one is used only when there is nothing else.
  return pictured.find((item) => !/\.png(\?|$)/i.test(item.imageUrl!)) ?? pictured[0] ?? items[0];
}

function Art({ story, dark }: { story: NewsItem; dark: boolean }) {
  if (story.imageUrl) {
    return (
      <span className={`block min-h-0 flex-1 overflow-hidden ${dark ? "rounded-t-[5px] bg-white/10" : "bg-[color:var(--paper-sunk)]"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={story.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_25%]" />
      </span>
    );
  }
  return (
    <span className={`min-h-0 flex-1 overflow-hidden ${dark ? "rounded-t-[5px] bg-white/10 p-1.5" : "pt-0.5"}`}>
      <span
        className={
          dark
            ? "line-clamp-3 text-[0.6rem] font-semibold leading-[1.2] text-white lg:text-[0.72rem]"
            : "line-clamp-4 font-display text-[0.64rem] font-bold leading-[1.15] lg:text-[0.82rem]"
        }
      >
        {story.title}
      </span>
    </span>
  );
}

function Cover({ outlet, face, story }: { outlet: NewsOutlet; face: Face; story?: NewsItem }) {
  if (face === "broadcast") {
    return (
      <span className="block">
        <span className="flex h-[4.7rem] flex-col rounded-[9px] bg-ink p-1 text-white shadow-[0_8px_14px_-8px_rgba(15,31,56,0.5)] lg:h-[5.9rem] lg:p-[5px]">
          {story ? <Art story={story} dark /> : null}
          <span className={`block text-center text-[0.64rem] font-bold leading-none tracking-[-0.02em] lg:text-[0.8rem] ${story ? "pb-0.5 pt-1.5" : "m-auto"}`}>
            {outlet.name}
          </span>
        </span>
        <span aria-hidden="true" className="mx-auto block h-1.5 w-[38%] bg-ink [clip-path:polygon(28%_0,72%_0,100%_100%,0_100%)]" />
      </span>
    );
  }

  const tabloid = face === "tabloid";
  return (
    <span className="flex h-[6.2rem] flex-col bg-[color:var(--paper-raised)] p-1 shadow-[0_0_0_1px_rgba(15,31,56,0.2),0_8px_14px_-8px_rgba(15,31,56,0.45)] lg:h-[7.6rem] lg:p-1.5">
      {story ? (
        <>
          <span
            className={`mb-1 block text-center font-display font-bold leading-[1.02] ${
              tabloid
                ? "bg-ink px-0.5 py-1 text-[0.62rem] uppercase tracking-[-0.01em] text-white lg:text-[0.8rem]"
                : "border-b border-ink pb-1 text-[0.72rem] tracking-[-0.01em] lg:text-[0.9rem]"
            }`}
          >
            {outlet.name}
          </span>
          <Art story={story} dark={false} />
        </>
      ) : (
        <span
          className={`grid flex-1 place-items-center text-center font-display font-bold leading-none tracking-[-0.01em] ${
            tabloid
              ? "bg-ink text-[1.05rem] uppercase text-white lg:text-[1.25rem] xl:text-[1.5rem]"
              : "border-y-[3px] border-double border-ink text-[0.92rem] lg:text-[1.05rem] xl:text-[1.3rem]"
          }`}
        >
          {outlet.name}
        </span>
      )}
    </span>
  );
}

export default function Newsstand({ outlets, items }: { outlets: NewsOutlet[]; items: NewsItem[] }) {
  const groups = ORDER.map((lean) => {
    const members = outlets.filter((o) => leanOf(o.bias) === lean).sort((a, b) => a.bias - b.bias);
    const scores = [...new Set(members.map((o) => o.bias))];
    return { lean, piles: scores.map((bias) => ({ bias, members: members.filter((o) => o.bias === bias) })) };
  }).filter((group) => group.piles.length);

  return (
    <div
      className="stand grid gap-y-7 lg:items-end lg:gap-x-3.5 lg:gap-y-0"
      style={{ "--stand": groups.map((g) => `minmax(0,${g.piles.length}fr)`).join(" ") } as React.CSSProperties}
    >
      {groups.map(({ lean, piles }) => (
        <section key={lean} aria-labelledby={`stand-${lean}`} className="flex flex-col">
          <h2 id={`stand-${lean}`} className="kicker kicker-muted lg:order-2 lg:mt-2 lg:text-center">
            {LEAN_LABEL[lean]}
          </h2>
          <div
            className={`mt-3 grid grid-cols-4 items-end gap-x-2.5 gap-y-3 sm:grid-cols-7 lg:mt-0 lg:gap-x-3.5 lg:gap-y-0 ${PILES[piles.length] ?? "lg:grid-cols-6"}`}
          >
            {piles.map(({ bias, members }) => (
              <div key={bias} className="contents lg:block">
                <div className="contents lg:-mx-[7px] lg:flex lg:flex-col lg:items-center lg:gap-2 lg:border-b-2 lg:border-ink lg:px-[7px]">
                  {members.map((outlet) => (
                    <Link
                      key={outlet.id}
                      href={`/news/outlets/${outlet.id}`}
                      aria-label={`${outlet.name}, ${signed(bias)}, ${LEAN_LABEL[lean].toLowerCase()}`}
                      className="tap block w-full min-w-0 max-w-[7.75rem]"
                    >
                      <Cover
                        outlet={outlet}
                        face={FACES[outlet.id] ?? "broadsheet"}
                        story={onTheCover(items.filter((item) => item.outlet === outlet.id))}
                      />
                      <span className="block border-t-[1.5px] border-ink pt-1 text-center font-display text-[0.95rem] font-bold leading-tight tabular lg:hidden">
                        {signed(bias)}
                      </span>
                    </Link>
                  ))}
                </div>
                <p aria-hidden="true" className="hidden pt-2 text-center font-display text-[1.4rem] font-bold leading-none tabular lg:block">
                  {signed(bias)}
                </p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
