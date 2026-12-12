import NewsDeskSwitch from "@/components/NewsDeskSwitch";
import { type EventStory, type NewsDesk as Desk, type NewsEvent, largerImage } from "@/lib/events";
import { getPhoto } from "@/lib/photos";
import type { Lean } from "@/lib/subjects";

/**
 * The news desk: what only the left ran, the events both sides ran with their
 * headlines set against each other, and what only the right ran (George's
 * pick of three designs, 12 Dec 2026).
 *
 * Pictures are the publishers' own, on their own CDNs, as plain <img> for the
 * reason StoryRow gives. The two feeds without pictures fall back to the
 * generic press photograph.
 */

const COLOUR: Record<Lean, string> = {
  left: "#2b4a7a",
  centre: "var(--rule-strong)",
  right: "var(--oxblood)",
};
const TEXT: Record<Lean, string> = {
  left: "text-[#2b4a7a]",
  centre: "text-ink-faint",
  right: "text-oxblood",
};

/** Up to this many events in the middle; fewer on a quiet day. */
const MAX_EVENTS = 10;
/** One-sided stories shown before "Show all". */
const SIDE_ROWS = 8;

const fallback = () => getPhoto("press-generic")?.file;

function when(iso: string): string {
  const date = new Date(iso);
  const london = (opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", ...opts }).format(date);
  const today = london({ day: "numeric", month: "short" }) ===
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short" }).format(new Date());
  return today
    ? london({ hour: "numeric", minute: "2-digit", hour12: true }).replace(" ", "")
    : london({ day: "numeric", month: "short" });
}

function Masthead({ story }: { story: EventStory }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[0.74rem] font-bold text-ink-soft">
      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: COLOUR[story.lean] }} />
      {story.outletName}
    </span>
  );
}

function Split({ counts, height = 6 }: { counts: Record<Lean, number>; height?: number }) {
  return (
    <div className="flex gap-[2px] overflow-hidden rounded-full" style={{ height }} aria-hidden>
      {(["left", "centre", "right"] as Lean[]).map((lean) =>
        counts[lean] ? <span key={lean} style={{ flex: counts[lean], background: COLOUR[lean] }} /> : null
      )}
    </div>
  );
}

function Row({ story }: { story: EventStory }) {
  const src = story.imageUrl ?? fallback();
  return (
    <li className="border-b border-rule">
      <a href={story.url} target="_blank" rel="noopener noreferrer" className="tap group flex gap-3 py-3">
        <span className="block h-[58px] w-[76px] shrink-0 overflow-hidden rounded-lg bg-[color:var(--paper-sunk)]">
          {src ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          ) : null}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-1.5">
            <Masthead story={story} />
            <span className="text-[0.72rem] font-semibold text-ink-faint">· {when(story.publishedAt)}</span>
          </span>
          <span className="mt-1 block font-display text-[1.02rem] font-bold leading-[1.2] group-hover:text-oxblood">
            {story.title}
          </span>
        </span>
      </a>
    </li>
  );
}

function OnlyColumn({ lean, stories }: { lean: "left" | "right"; stories: EventStory[] }) {
  const first = stories.slice(0, SIDE_ROWS);
  const rest = stories.slice(SIDE_ROWS);
  return (
    <>
      <div className="flex items-end justify-between border-b-[3px] pb-3" style={{ borderColor: COLOUR[lean] }}>
        <h2 className="font-display text-[1.55rem] font-bold leading-none">Only on the {lean}</h2>
        <span className="text-[0.82rem] font-bold tabular text-ink-faint">{stories.length}</span>
      </div>
      {stories.length ? (
        <>
          <ul>
            {first.map((story) => (
              <Row key={story.url} story={story} />
            ))}
          </ul>
          {rest.length ? (
            <details className="group/more">
              <summary className="tap mt-4 inline-flex cursor-pointer list-none text-[0.9rem] font-bold text-ink-soft underline decoration-rule-strong underline-offset-4 group-open/more:hidden">
                Show all {stories.length}
              </summary>
              <ul>
                {rest.map((story) => (
                  <Row key={story.url} story={story} />
                ))}
              </ul>
            </details>
          ) : null}
        </>
      ) : (
        <p className="mt-4 text-[0.92rem] italic leading-relaxed text-ink-faint">
          Nothing from the {lean} right now that the other side has not also run.
        </p>
      )}
    </>
  );
}

function Headline({ story, accent }: { story: EventStory; accent: Lean }) {
  return (
    <a
      href={story.url}
      target="_blank"
      rel="noopener noreferrer"
      className="tap group block rounded-[14px] bg-[color:var(--paper)] px-3.5 py-3"
      style={{ boxShadow: `inset 3px 0 0 ${COLOUR[accent]}` }}
    >
      <Masthead story={story} />
      <span className="mt-1.5 block font-display text-[1.02rem] font-bold leading-[1.22] group-hover:text-oxblood">
        {story.title}
      </span>
    </a>
  );
}

function EventCard({ event }: { event: NewsEvent }) {
  const first = (lean: Lean) => event.stories.find((s) => s.lean === lean);
  const left = first("left");
  const centre = first("centre");
  const right = first("right");

  // The two headlines set against each other, and a centre headline over them
  // only when it is not already one of the two.
  let pair: [EventStory, Lean][];
  let lede: EventStory | undefined;
  if (event.bothSides) {
    pair = [[(left ?? centre)!, left ? "left" : "centre"], [right!, "right"]];
    lede = left && centre ? centre : undefined;
  } else {
    const seen = new Set<string>();
    pair = event.stories
      .filter((s) => (seen.has(s.outlet) ? false : (seen.add(s.outlet), true)))
      .slice(0, 2)
      .map((s) => [s, s.lean] as [EventStory, Lean]);
  }

  const pictured = event.stories.find((s) => s.imageUrl);
  const src = largerImage(pictured?.imageUrl) ?? fallback();
  const outlets = new Set(event.stories.map((s) => s.outlet)).size;

  return (
    <article className="overflow-hidden rounded-[22px] bg-[color:var(--paper-raised,#fbf9f4)] shadow-[0_1px_0_var(--rule),0_18px_40px_-28px_rgba(15,31,56,0.5)]">
      <div className="relative h-[190px] bg-[color:var(--paper-sunk)] sm:h-[220px]">
        {src ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
        ) : null}
        <span className="absolute left-3.5 top-3.5 rounded-full bg-[rgba(15,31,56,0.78)] px-2.5 py-1.5 text-[0.7rem] font-extrabold uppercase tracking-[0.12em] text-white backdrop-blur">
          {outlets} outlets · {event.bothSides ? "both sides" : `${event.left ? "left" : event.right ? "right" : "centre"} only`}
        </span>
      </div>
      <div className="px-5 pb-5 pt-4">
        <Split counts={event} />
        {lede ? (
          <a href={lede.url} target="_blank" rel="noopener noreferrer" className="tap group mt-3.5 block">
            <span className="block font-display text-[1.6rem] font-bold leading-[1.08] group-hover:text-oxblood sm:text-[1.75rem]">
              {lede.title}
            </span>
            <span className="mt-1.5 block">
              <Masthead story={lede} />
            </span>
          </a>
        ) : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {pair.map(([story, accent]) => (
            <Headline key={story.url} story={story} accent={accent} />
          ))}
        </div>
        <details className="group/all mt-3">
          <summary className="tap flex cursor-pointer list-none items-center justify-between text-[0.82rem] font-semibold text-ink-faint">
            <span>
              {event.left} left · {event.centre} centre · {event.right} right
            </span>
            <span className="font-bold text-ink-soft">
              <span className="group-open/all:hidden">All {event.stories.length} headlines</span>
              <span className="hidden group-open/all:inline">Fewer</span>
            </span>
          </summary>
          <ul className="mt-2">
            {event.stories.map((story) => (
              <Row key={story.url} story={story} />
            ))}
          </ul>
        </details>
      </div>
    </article>
  );
}

export default function NewsDesk({ desk }: { desk: Desk }) {
  // Both-sides events first; on a quiet day, topped up with what most
  // mastheads are running.
  const both = desk.events.filter((e) => e.bothSides).slice(0, MAX_EVENTS);
  const events = both.length >= 3 ? both : [...both, ...desk.events.filter((e) => !e.bothSides)].slice(0, 3);
  const { spread } = desk;

  const balance = (
    <div className="flex items-center gap-3 text-[0.84rem] font-bold">
      <span className={TEXT.left}>Left {spread.left}</span>
      <div className="max-w-[360px] flex-1">
        <Split counts={spread} height={10} />
      </div>
      <span className={TEXT.right}>Right {spread.right}</span>
      <span className="hidden text-ink-faint sm:inline">· Centre {spread.centre}</span>
    </div>
  );

  return (
    <NewsDeskSwitch
      balance={balance}
      left={<OnlyColumn lean="left" stories={desk.only.left} />}
      right={<OnlyColumn lean="right" stories={desk.only.right} />}
      both={
        events.length ? (
          <div className="grid gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-[0.95rem] italic text-ink-faint">
            No story is on more than one masthead yet today.
          </p>
        )
      }
    />
  );
}
