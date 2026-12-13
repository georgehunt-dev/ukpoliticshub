import Image from "next/image";
import Link from "next/link";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import { LEAN_LABEL, leanOf, type Lean } from "@/lib/subjects";
import type { NewsItem, NewsOutlet } from "@/lib/types";

/**
 * Every outlet we place, as a newsstand running left to right (design C,
 * George, 13 Dec 2026: "Anyway to make it more visual?"). Outlets on the same
 * score stand in one pile.
 *
 * Every cover is the same: the outlet's name in our own type, then a picture.
 * The first version drew tabloids, broadsheets and broadcasters differently,
 * and George read the names as logos: "Make it say their name and not the
 * logo. It looks extremely inconsistent" (13 Dec). Keep them identical.
 *
 * The picture is the newest from the outlet's own feed, except The Sun's, which
 * is always its bus (see PINNED). One without pictures,
 * or without a feed, gets a photograph from our own library, and
 * the page says so beneath.
 *
 * On a phone the piles are laid flat: three groups, four to a row, each cover
 * with its own score, so nothing has to be swiped sideways.
 *
 * Feed pictures are the publishers' own, on their own CDNs, as plain <img>:
 * see StoryRow.
 */

/** Ours, dealt out in turn to the outlets with no picture of their own. */
const LIBRARY: PhotoSlug[] = [
  "westminster-above", "downing-street", "westminster", "buckingham-palace", "london", "polling-station-kent",
];

/** One licensed picture, whatever the feed has (George, 13 Dec 2026: "Use the bus"). */
const PINNED: Record<string, PhotoSlug> = { sun: "the-sun-bus" };

const ORDER: Lean[] = ["left", "centre", "right"];
const PILES: Record<number, string> = {
  1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3",
  4: "lg:grid-cols-4", 5: "lg:grid-cols-5", 6: "lg:grid-cols-6",
};

export function signed(bias: number): string {
  return bias > 0 ? `+${bias}` : bias < 0 ? `−${Math.abs(bias)}` : "0";
}

/** The newest picture in a feed. `items` is newest first. */
function newestPicture(items: NewsItem[]): string | undefined {
  const pictures = items.flatMap((item) => (item.imageUrl ? [item.imageUrl] : []));
  // A PNG photograph can run to several megabytes, far too much for a cover
  // this size, so one is used only when there is nothing else.
  return pictures.find((url) => !/\.png(\?|$)/i.test(url)) ?? pictures[0];
}

function Cover({ name, picture, library }: { name: string; picture?: string; library: PhotoSlug }) {
  const own = picture ? undefined : getPhoto(library);
  return (
    <span className="flex h-[6.4rem] flex-col bg-[color:var(--paper-raised)] p-1 shadow-[0_0_0_1px_rgba(15,31,56,0.2),0_8px_14px_-8px_rgba(15,31,56,0.45)] lg:h-[7.6rem] lg:p-1.5">
      <span className="mb-1 grid h-[1.75rem] shrink-0 place-items-center border-b border-ink pb-1 text-center font-display text-[0.72rem] font-bold leading-[1.02] tracking-[-0.015em] lg:h-[2.1rem] lg:text-[0.86rem]">
        {name}
      </span>
      <span className="relative block min-h-0 flex-1 overflow-hidden bg-[color:var(--paper-sunk)]">
        {picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={picture} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_25%]" />
        ) : own ? (
          <Image src={own.file} alt="" fill sizes="130px" className="object-cover" style={{ objectPosition: own.position }} />
        ) : null}
      </span>
    </span>
  );
}

export default function Newsstand({ outlets, items }: { outlets: NewsOutlet[]; items: NewsItem[] }) {
  const pictures = Object.fromEntries(
    outlets.map((o) => [o.id, PINNED[o.id] ? undefined : newestPicture(items.filter((item) => item.outlet === o.id))])
  );
  const bare = outlets.filter((o) => !pictures[o.id] && !PINNED[o.id]).map((o) => o.id);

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
                        name={outlet.name}
                        picture={pictures[outlet.id]}
                        library={PINNED[outlet.id] ?? LIBRARY[Math.max(bare.indexOf(outlet.id), 0) % LIBRARY.length]}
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
