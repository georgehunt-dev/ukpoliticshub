import Image from "next/image";
import Link from "next/link";
import MonthSwitcher from "@/components/MonthSwitcher";
import Portrait from "@/components/Portrait";
import { Cite } from "@/components/ui";
import { recentResults, upcomingElections } from "@/data/elections";
import { getParty, partyBySlug } from "@/data/parties";
import {
  type Ballot,
  ballotStatus,
  BYELECTION_SOURCE,
  BYELECTIONS_FETCHED_AT,
  daysUntil,
  londonToday,
  POLLING_DAYS,
  POLLING_STATION_FINDER,
  type PollingDay,
  pollsCloseAt,
  shortParty,
} from "@/lib/byelections";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import type { ElectionEvent } from "@/lib/types";

/**
 * The elections page as a calendar (George, 12 Dec 2026: "a calendar look"),
 * second go.
 *
 * Coming up opens on the next polling day, set large, with the general
 * election deadline beside it as the smaller figure it is. Under them, a
 * segmented row of only the months that have something on; picking one shows
 * that month's grid with its polling days marked and its contests in one
 * column. Results: the months newest first, the older ones folded behind a tap.
 *
 * Every date comes from a data file: the national dates from
 * data/elections.ts, the council by-elections from Democracy Club's export in
 * data/generated/byelections.json. A stretch with nothing listed is said to
 * have nothing listed, never that nothing is happening.
 *
 * Server-rendered throughout; the scripts are PageTabs and MonthSwitcher, and
 * without them every month is in the HTML.
 */

/* ── Colour key ─────────────────────────────────────────────────────────── */

type Kind = "general" | "national" | "council";

/** One red, the Union Flag's, for every polling day of every kind (George,
 *  12 Dec 2026: drop the gold; "general and by-elections don't need
 *  different colours"). The words say what kind a day is. The same on both
 *  tabs; kept as a map so a kind can be told apart again in one place. */
const KIND_COLOUR: Record<Kind, string> = {
  general: "var(--oxblood)",
  national: "var(--oxblood)",
  council: "var(--oxblood)",
};

const CERTAINTY_LABEL: Record<string, string> = {
  scheduled: "Fixed date",
  deadline: "Latest possible date",
  expected: "Expected",
};

const CERTAINTY_CLASS: Record<string, string> = {
  scheduled: "text-ink-soft",
  deadline: "text-oxblood",
  expected: "text-ink-soft",
};

/* ── Dates ──────────────────────────────────────────────────────────────── */

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const format = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(at(iso));

const weekdayShort = (iso: string) => format(iso, { weekday: "short" });
const monthName = (ym: string) => format(`${ym}-01`, { month: "long" });
const monthShort = (ym: string) => format(`${ym}-01`, { month: "short" });
const dayMonth = (iso: string) => format(iso, { day: "numeric", month: "long" });

/** 1,093 is a number nobody can feel. "About 3 years" is. */
function roughly(days: number): string {
  if (days < 60) return `about ${Math.round(days / 7)} weeks`;
  if (days < 730) return `about ${Math.round(days / 30.44)} months`;
  const years = Math.round((days / 365.25) * 10) / 10;
  return `about ${years % 1 === 0 ? years.toFixed(0) : years.toFixed(1)} years`;
}

function away(days: number): string {
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 45) return `In ${days} days`;
  return `In ${roughly(days)}`;
}

function nextMonth(ym: string, step = 1): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + step, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Whole months from one YYYY-MM to another. */
function monthsBetween(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm);
}

/* ── The council by-election feed ───────────────────────────────────────── */

/**
 * Democracy Club's by-elections reach the page as a file a scheduled job
 * commits (scripts/fetch-byelections.mjs), so there is no request to wait on.
 * What can go wrong is the file: empty or malformed after a bad run. Then the
 * page carries on with the national dates and says the council ones are
 * missing, rather than showing an empty calendar as though nothing were on.
 */
const FEED_OK = Array.isArray(POLLING_DAYS) && !Number.isNaN(Date.parse(BYELECTIONS_FETCHED_AT ?? ""));
const FEED: PollingDay[] = FEED_OK ? POLLING_DAYS : [];

function FeedNote() {
  if (FEED_OK) return null;
  return (
    <p className="mt-6 max-w-3xl border-l-2 border-rule-strong pl-4 text-[0.98rem] leading-relaxed text-ink-soft">
      Council by-elections could not be loaded just now, so only the national dates are shown.{" "}
      <a href={BYELECTION_SOURCE.url} target="_blank" rel="noopener noreferrer" className="link-underline font-semibold text-ink">
        Democracy Club
      </a>{" "}
      lists every one.
    </p>
  );
}

/* ── Building the calendar ──────────────────────────────────────────────── */

export type CalendarDay = { date: string; events: ElectionEvent[]; ballots: Ballot[] };

function kindOf(day: { events: ElectionEvent[] }): Kind {
  if (day.events.some((e) => e.certainty === "deadline" || /general election/i.test(e.name))) return "general";
  return day.events.length ? "national" : "council";
}

/** Every polling day still to come, soonest first. A by-election stays
 *  "coming up" until its polls close at 10pm. */
function upcomingDays(now: Date): CalendarDay[] {
  const today = londonToday(now);
  const days = new Map<string, CalendarDay>();
  const day = (date: string) => {
    if (!days.has(date)) days.set(date, { date, events: [], ballots: [] });
    return days.get(date)!;
  };
  for (const event of upcomingElections) if (event.date >= today) day(event.date).events.push(event);
  for (const polling of FEED) {
    if (pollsCloseAt(polling.date) > now) day(polling.date).ballots.push(...polling.ballots);
  }
  return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function byMonth<T extends { date: string }>(items: T[]): { ym: string; items: T[] }[] {
  const months = new Map<string, T[]>();
  for (const item of items) {
    const ym = item.date.slice(0, 7);
    months.set(ym, [...(months.get(ym) ?? []), item]);
  }
  return [...months.entries()].map(([ym, list]) => ({ ym, items: list }));
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** "Plaid Cymru - The Party of Wales" reads as "Plaid Cymru" in a list. */
const partyName = (party: string) => shortParty(party).replace(/ - .*$/, "");

/* ── The small month grid ───────────────────────────────────────────────── */

type Mark = { kind: Kind; href: string; label: string; held?: boolean };

/**
 * One month, Monday first as UK calendars are. A polling day still to come is
 * a filled circle in its colour; one already held is a ring. Today is ringed
 * in ink. Each marked day is a link to its contests.
 */
function MonthGrid({ ym, today, marks }: { ym: string; today: string; marks: Map<string, Mark> }) {
  const [y, m] = ym.split("-").map(Number);
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(y, m, 0)).getUTCDate();

  return (
    <div className="w-full max-w-[17rem]">
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink-faint">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="pb-1.5">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead-${i}`} aria-hidden="true" />
        ))}
        {Array.from({ length }, (_, i) => {
          const day = i + 1;
          const iso = `${ym}-${String(day).padStart(2, "0")}`;
          const mark = marks.get(iso);
          const isToday = iso === today;
          const base = "mx-auto flex h-[2.15rem] w-[2.15rem] items-center justify-center rounded-full text-[0.9rem] tabular";

          if (mark) {
            const colour = KIND_COLOUR[mark.kind];
            return (
              <Link
                key={iso}
                href={mark.href}
                aria-label={mark.label}
                title={mark.label}
                className={`tap ${base} font-bold ${mark.held ? "text-ink" : "text-white"}`}
                style={
                  mark.held
                    ? // A day already polled: a red ring; a day ahead is filled red.
                      { boxShadow: `inset 0 0 0 2px ${colour}` }
                    : { background: colour, boxShadow: isToday ? "0 0 0 2px var(--paper), 0 0 0 4px var(--ink)" : undefined }
                }
              >
                {day}
              </Link>
            );
          }
          return (
            <span
              key={iso}
              aria-hidden="true"
              className={`${base} ${isToday ? "font-bold text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]" : iso < today ? "text-ink-faint/60" : "text-ink-soft"}`}
            >
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ── Small pieces ───────────────────────────────────────────────────────── */

function Dot({ colour }: { colour: string }) {
  return <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colour }} />;
}

/** `group` names the <details> whose open state turns the chevron. */
function Chevron({ group }: { group: "month" | "more" }) {
  const turn = group === "month" ? "group-open/month:rotate-180" : "group-open/more:rotate-180";
  return (
    <svg aria-hidden="true" viewBox="0 0 12 8" className={`h-2 w-3 shrink-0 fill-none stroke-current stroke-[1.6] text-ink-faint transition-transform ${turn}`}>
      <path d="M1 1.5l5 5 5-5" />
    </svg>
  );
}

function DateStamp({ iso }: { iso: string }) {
  return (
    <div>
      <span className="block font-display text-[2.6rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[3rem]">
        {Number(iso.slice(8))}
      </span>
      <span className="mt-1.5 block text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink-faint">
        {weekdayShort(iso)}
      </span>
    </div>
  );
}

function MonthHeading({ ym, as: Tag = "h3" }: { ym: string; as?: "h2" | "h3" }) {
  return (
    <Tag className="font-display leading-none tracking-[-0.02em]">
      {/* Just the month: the switch above already names the year, and the
          small grey year beside it looked sloppy (George, 12 Dec 2026). */}
      <span className="text-[2rem] sm:text-[2.4rem]">{monthName(ym)}</span>
      <span className="sr-only"> {ym.slice(0, 4)}</span>
    </Tag>
  );
}

/* ── The next polling day, and the general election deadline ────────────── */

function WardList({ ballots, date }: { ballots: Ballot[]; date: string }) {
  const named = ballots.length > 3 ? ballots.slice(0, 2) : ballots;
  const links = named.map((ballot) => (
    <span key={ballot.slug}>
      <Link href={`/elections/${ballot.slug}`} className="link-underline font-semibold text-ink">
        {ballot.ward}
      </Link>{" "}
      <span className="whitespace-nowrap">({ballot.council})</span>
    </span>
  ));
  const rest = ballots.length - named.length;
  const parts: React.ReactNode[] = [...links];
  if (rest) {
    parts.push(
      <a key="rest" href={`#day-${date}`} className="link-underline font-semibold text-ink">
        {rest} more
      </a>
    );
  }
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i === 0 ? "" : i === parts.length - 1 ? " and " : ", "}
          {part}
        </span>
      ))}
    </>
  );
}

function NextDay({ day, now, generalAhead }: { day: CalendarDay | undefined; now: Date; generalAhead: boolean }) {
  if (!day) {
    return (
      <div>
        <p className="kicker kicker-ink">Next polling day</p>
        <p className="mt-4 max-w-2xl font-display text-[1.6rem] leading-snug sm:text-[2rem]">
          No polling day is on our calendar {generalAhead ? "before the general election deadline" : "yet"}.
        </p>
        <p className="mt-3 max-w-2xl text-[1.02rem] leading-relaxed text-ink-soft">
          Council by-elections are added once their nominations close, and national dates once they
          are set.
        </p>
      </div>
    );
  }

  const days = daysUntil(day.date, now);
  const sameYear = day.date.slice(0, 4) === londonToday(now).slice(0, 4);
  const when = format(day.date, { weekday: "long", day: "numeric", month: "long", ...(sameYear ? {} : { year: "numeric" }) });
  const kind = kindOf(day);
  const council = day.ballots.length;

  return (
    <div>
      <p className="kicker kicker-ink flex items-center gap-2">
        <Dot colour={KIND_COLOUR[kind]} />
        Next polling day
      </p>
      <div className="mt-4 flex items-start gap-5 sm:gap-9">
        <p className="shrink-0">
          {days <= 0 ? (
            <span className="block font-display text-[3.4rem] font-bold leading-[0.85] tracking-[-0.02em] sm:text-[5rem]">Today</span>
          ) : (
            <>
              <span className="block font-display text-[4.4rem] font-bold leading-[0.8] tracking-[-0.02em] tabular sm:text-[6.4rem]">
                {days.toLocaleString("en-GB")}
              </span>
              <span className="mt-2 block text-[0.95rem] font-semibold text-ink-soft">{days === 1 ? "day to go" : "days to go"}</span>
            </>
          )}
        </p>
        <div className="min-w-0 pt-0.5 sm:pt-1.5">
          <h2 id="next-heading" className="text-balance font-display text-[1.85rem] leading-[1.02] tracking-[-0.02em] sm:text-[2.9rem]">
            {when}
          </h2>
          <p className="mt-2.5 max-w-2xl text-[1.02rem] leading-snug text-ink-soft sm:text-[1.15rem]">
            {day.events.length ? <span className="font-semibold text-ink">{day.events.map((e) => e.name).join(" and ")}</span> : null}
            {day.events.length && council ? ", and " : null}
            {council === 1 ? (
              <>
                {day.events.length ? "a council by-election in " : "Council by-election in "}
                <WardList ballots={day.ballots} date={day.date} />
              </>
            ) : council > 1 ? (
              <>
                {plural(council, "council by-election")}: <WardList ballots={day.ballots} date={day.date} />
              </>
            ) : null}
            {days <= 0 ? ". Polls close at 10pm." : null}
          </p>
        </div>
      </div>
    </div>
  );
}

function GeneralDeadline({ day, now }: { day: CalendarDay; now: Date }) {
  const days = daysUntil(day.date, now);
  return (
    <div className="border-t border-rule pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
      <p className="kicker kicker-muted flex items-center gap-2">
        <Dot colour={KIND_COLOUR.general} />
        General election
      </p>
      <p className="mt-4 flex items-baseline gap-2.5">
        <span className="font-display text-[2.6rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[3.2rem]">
          {days.toLocaleString("en-GB")}
        </span>
        <span className="text-[0.95rem] font-semibold text-ink-soft">days at most</span>
      </p>
      <p className="mt-3 max-w-sm text-[1rem] leading-snug text-ink-soft">
        <span className="font-semibold text-ink">{format(day.date, { day: "numeric", month: "long", year: "numeric" })}</span> is
        the latest it can be held. A Prime Minister can call one sooner.
      </p>
    </div>
  );
}

/* ── One polling day still to come, in its month ────────────────────────── */

const colourOf = (slug: string | null) => (slug && getParty(slug)?.colour) || "var(--rule-strong)";

function WardRow({ ballot }: { ballot: Ballot }) {
  const parties = [...new Map(ballot.candidates.map((c) => [partyName(c.party), c])).entries()].sort(([a], [b]) => a.localeCompare(b));
  return (
    <li className="border-t border-rule first:border-t-0">
      <Link href={`/elections/${ballot.slug}`} className="tap group block py-3.5">
        <span className="flex items-baseline justify-between gap-4">
          <span className="min-w-0">
            <span className="font-display text-[1.3rem] leading-tight group-hover:text-oxblood sm:text-[1.4rem]">{ballot.ward}</span>
            <span className="ml-2 text-[0.92rem] text-ink-soft">{ballot.council}</span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </span>
        {/* On a phone the parties are a row of dots, so a ward stays two lines;
            from sm up there is room to name them, alphabetically. */}
        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.84rem] text-ink-soft">
          <span aria-hidden="true" className="flex gap-1 sm:hidden">
            {parties.map(([name, candidate]) => (
              <span key={name} className="h-2.5 w-2.5 rounded-full" style={{ background: colourOf(candidate.partySlug) }} />
            ))}
          </span>
          <span className="font-semibold text-ink-faint">
            {plural(ballot.candidates.length, "candidate")}
            <span className="sr-only">: {parties.map(([name]) => name).join(", ")}</span>
          </span>
          {parties.map(([name, candidate]) => (
            <span key={name} aria-hidden="true" className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="h-2 w-2 rounded-full" style={{ background: colourOf(candidate.partySlug) }} />
              {name}
            </span>
          ))}
        </span>
      </Link>
    </li>
  );
}

function UpcomingDay({ day, now }: { day: CalendarDay; now: Date }) {
  const kind = kindOf(day);
  const label = day.events.length ? (kind === "general" ? "General election" : "Polling day") : day.ballots.length === 1 ? "Council by-election" : plural(day.ballots.length, "council by-election");
  return (
    <li
      id={`day-${day.date}`}
      className="grid scroll-mt-28 grid-cols-[3.75rem_minmax(0,1fr)] gap-x-5 border-t border-rule py-6 first:border-t-0 first:pt-0 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-x-7"
    >
      <DateStamp iso={day.date} />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.78rem] font-bold uppercase tracking-[0.14em]">
          <Dot colour={KIND_COLOUR[kind]} />
          <span style={{ color: kind === "general" ? KIND_COLOUR.general : "var(--ink)" }}>{label}</span>
          <span className="font-semibold normal-case tracking-normal text-ink-faint">{away(daysUntil(day.date, now))}</span>
        </p>

        {day.events.map((event) => (
          <div key={event.name} className="mt-3 border-b border-rule pb-4 last:border-b-0 last:pb-0">
            <h4 className="font-display text-[1.55rem] leading-tight tracking-[-0.01em] sm:text-[1.8rem]">{event.name}</h4>
            <p className={`mt-1 text-[0.72rem] font-bold uppercase tracking-[0.14em] ${CERTAINTY_CLASS[event.certainty] ?? "text-ink-soft"}`}>
              {CERTAINTY_LABEL[event.certainty]}
            </p>
            <p className="mt-2 text-[1rem] leading-relaxed text-ink-soft sm:text-[1.05rem]">{event.detail}</p>
            <p className="mt-2.5">
              <Cite source={event.source} />
            </p>
          </div>
        ))}

        {day.ballots.length ? (
          <ul className={day.events.length ? "mt-4 border-t border-rule" : "mt-2"}>
            {day.ballots.map((ballot) => (
              <WardRow key={ballot.slug} ballot={ballot} />
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

/* ── Coming up ──────────────────────────────────────────────────────────── */

/**
 * The one line that gives a sense of scale: the longest stretch where the
 * calendar runs dry, read from the data so it moves when dates are added.
 * Short gaps between nearby months are left alone: council by-elections fill
 * them as nominations close.
 */
function quietStretch(months: { ym: string; items: CalendarDay[] }[]): string | null {
  let longest: { from: string; after: (typeof months)[number]; length: number } | null = null;
  for (let i = 1; i < months.length; i++) {
    const length = monthsBetween(months[i - 1].ym, months[i].ym);
    if (length >= 6 && (!longest || length > longest.length)) {
      longest = { from: nextMonth(months[i - 1].ym), after: months[i], length };
    }
  }
  if (!longest) return null;
  const { from, after } = longest;
  const lastListed = nextMonth(from, -1);
  const toGeneral = after.items.some((d) => kindOf(d) === "general");
  const end = toGeneral ? "the general election deadline" : `${monthName(after.ym)} ${after.ym.slice(0, 4)}`;
  return `Nothing else is on our calendar between ${monthName(from)} ${from.slice(0, 4)} and ${end}. Polling days after ${monthName(lastListed)} ${lastListed.slice(0, 4)} will be added as they are confirmed.`;
}

function WhereNext() {
  const links = [
    { href: POLLING_STATION_FINDER.url, label: "Find your polling station", note: `${POLLING_STATION_FINDER.label}, from Democracy Club`, external: true },
    { href: "/elections/by-elections", label: "Every council by-election", note: "Ward by ward, with every candidate" },
    { href: "#results", label: "Results so far", note: "Westminster by-elections this Parliament, and council wards since the May 2026 elections" },
  ];
  return (
    <aside aria-label="Where next" className="border-t border-rule pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1">
      <ul className="grid gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="tap group flex items-baseline justify-between gap-4 border-b border-rule py-3"
            >
              <span>
                <span className="block font-semibold text-ink group-hover:text-oxblood">{link.label}</span>
                <span className="block text-[0.88rem] text-ink-faint">{link.note}</span>
              </span>
              <span aria-hidden="true" className="text-ink-faint">
                {link.external ? "↗" : "→"}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export function ComingUp({ now }: { now: Date }) {
  const today = londonToday(now);
  const days = upcomingDays(now);
  const general = days.find((d) => kindOf(d) === "general");
  const next = days.find((d) => kindOf(d) !== "general");
  const months = byMonth(days);

  /* Contests already held this month stay on its grid, as rings that open the
     results. */
  const held = new Map<string, Mark>();
  const thisMonth = today.slice(0, 7);
  for (const polling of FEED) {
    if (polling.date.startsWith(thisMonth) && pollsCloseAt(polling.date) <= now) {
      held.set(polling.date, { kind: "council", href: "#results", label: `${dayMonth(polling.date)}: results`, held: true });
    }
  }
  for (const result of recentResults) {
    if (result.date.startsWith(thisMonth) && result.date < today) {
      held.set(result.date, { kind: "national", href: "#results", label: `${dayMonth(result.date)}: results`, held: true });
    }
  }

  const segments = months.map(({ ym }) => {
    const short = `${monthShort(ym)} ${ym.slice(0, 4)}`;
    return {
      id: ym,
      title: `${monthName(ym)} ${ym.slice(0, 4)}`,
      // Just the month: the panel says what is on (George, 12 Dec 2026).
      label: short,
    };
  });

  const panels = months.map(({ ym, items }) => {
    const marks = new Map<string, Mark>(ym === thisMonth ? held : []);
    for (const day of items) {
      marks.set(day.date, { kind: kindOf(day), href: `#day-${day.date}`, label: `${dayMonth(day.date)}: ${day.events.map((e) => e.name).concat(day.ballots.length ? [plural(day.ballots.length, "council by-election")] : []).join(" and ")}` });
    }
    const heldHere = ym === thisMonth && held.size > 0;
    return (
      <div key={ym} className="grid gap-x-12 gap-y-7 pb-2 md:grid-cols-[16rem_minmax(0,1fr)] xl:gap-x-16">
        <div>
          <MonthHeading ym={ym} />
          <div className="mt-5">
            <MonthGrid ym={ym} today={today} marks={marks} />
          </div>
          {heldHere ? (
            <p className="mt-4 text-[0.88rem]">
              <a href="#results" className="link-underline font-semibold text-ink-soft">
                Results from earlier in {monthName(ym)}
              </a>
            </p>
          ) : null}
        </div>
        <ol className="min-w-0 max-w-[52rem]">
          {items.map((day) => (
            <UpcomingDay key={day.date} day={day} now={now} />
          ))}
        </ol>
      </div>
    );
  });

  const quiet = quietStretch(months);

  return (
    <>
      <FeedNote />

      <section
        aria-labelledby="next-heading"
        className={`mt-8 grid gap-y-7 pb-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_26rem] ${months.length ? "border-b border-rule-strong" : ""}`}
      >
        <NextDay day={next} now={now} generalAhead={Boolean(general)} />
        {general ? <GeneralDeadline day={general} now={now} /> : null}
      </section>

      {months.length ? (
        <section aria-label="Month by month" className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-y-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-10 xl:grid-cols-[minmax(0,1fr)_26rem]">
          <MonthSwitcher months={segments} panels={panels} label="Months with a polling day" note={quiet} />
          <WhereNext />
        </section>
      ) : null}
    </>
  );
}

/* ── Results ────────────────────────────────────────────────────────────── */

/** A round photographic plate, sized and ruled to match a small Portrait. */
function ResultPhoto({ slug, alt }: { slug: PhotoSlug; alt: string }) {
  const photo = getPhoto(slug);
  if (!photo) return null;
  return (
    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-paper-sunk">
      <Image
        src={photo.file}
        alt={alt}
        width={48}
        height={48}
        sizes="48px"
        className="h-full w-full object-cover"
        style={{ objectPosition: photo.position }}
      />
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-[color:var(--rule)]" />
    </div>
  );
}

type Contest = (typeof recentResults)[number];

type Held =
  | { date: string; kind: "contest"; contest: Contest }
  | { date: string; kind: "council"; ballots: Ballot[] };

/** A Westminster by-election or a national polling day: the winner's share
 *  as a bar in the party's colour, and what happened behind a tap. */
function ContestRow({ contest }: { contest: Contest }) {
  const byElection = contest.name.endsWith(" by-election");
  const seat = byElection ? contest.name.replace(/ by-election$/, "") : contest.name;
  const winner = contest.winner;
  const ours = typeof winner?.party === "string" ? partyBySlug[winner.party] : undefined;
  const party = ours ?? (typeof winner?.party === "object" ? winner.party : undefined);
  const image = contest.image;

  return (
    <div className="flex max-w-3xl gap-3.5 sm:gap-5">
      {image?.kind === "portrait" ? (
        <Portrait slug={image.slug} name={image.name} size="sm" party={ours?.slug} accent={party?.colour} />
      ) : image?.kind === "photo" ? (
        <ResultPhoto slug={image.slug} alt={image.alt} />
      ) : (
        /* No picture: keep the words in line with the rows that have one. */
        <span aria-hidden="true" className="h-12 w-12 shrink-0" />
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
          <Dot colour={KIND_COLOUR.national} />
          {byElection ? "Westminster by-election" : "Polling day"}
        </p>
        <h4 className="mt-1 font-display text-[1.5rem] leading-tight tracking-[-0.01em] sm:text-[1.8rem]">{seat}</h4>
        {winner && party ? (
          <>
            <p className="mt-1 text-[0.95rem] text-ink-soft">
              <span className="font-semibold text-ink">{winner.name}</span>, {party.shortName}
            </p>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="h-2 flex-1 rounded-full bg-[color:var(--paper-sunk)] shadow-[inset_0_0_0_1px_var(--rule)]">
                <span className="bar-grow block h-full rounded-full" style={{ width: `${winner.share}%`, backgroundColor: party.colour }} />
              </span>
              <span className="shrink-0 font-display text-[1.5rem] font-bold leading-none tabular">
                {winner.share}%<span className="sr-only"> of the vote</span>
              </span>
            </div>
          </>
        ) : (
          <p className="mt-1 text-[0.95rem] text-ink-soft">{contest.headline}</p>
        )}
        <details className="group/more mt-1">
          <summary className="tap inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[0.9rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
            What happened
            <Chevron group="more" />
          </summary>
          {winner ? <p className="font-display text-[1.15rem] leading-snug">{contest.headline}</p> : null}
          <p className="mt-1.5 text-[1rem] leading-relaxed text-ink-soft">{contest.detail}</p>
          <p className="mt-2">
            <Cite source={contest.source} />
          </p>
        </details>
      </div>
    </div>
  );
}

/** A council by-election day: a line per ward, ruled in the winner's colour. */
function CouncilDay({ date, ballots, now }: { date: string; ballots: Ballot[]; now: Date }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
        <Dot colour={KIND_COLOUR.council} />
        {ballots.length === 1 ? "Council by-election" : plural(ballots.length, "council by-election")}
      </p>
      <ul className="mt-2">
        {ballots.map((ballot) => {
          const result = ballot.result;
          const party = result?.partySlug ? getParty(result.partySlug) : undefined;
          const status = ballotStatus(date, Boolean(result), now);
          return (
            <li key={ballot.slug} className="border-t border-rule">
              <Link href={`/elections/${ballot.slug}`} className="tap group flex gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="w-1.5 shrink-0 rounded-full"
                  style={{ background: result ? (party?.colour ?? "var(--ink-faint)") : "var(--rule)" }}
                />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <span className="min-w-0">
                    <span className="font-display text-[1.2rem] leading-tight group-hover:text-oxblood sm:text-[1.3rem]">{ballot.ward}</span>
                    <span className="ml-2 text-[0.88rem] text-ink-soft">{ballot.council}</span>
                  </span>
                  <span className="shrink-0 text-[0.9rem]">
                    {result ? (
                      <span className="font-semibold text-ink">
                        {/^independent$/i.test(result.party) ? "Independent" : partyName(result.party)}
                      </span>
                    ) : (
                      <span className="text-ink-faint">{status === "counting" ? "Count under way" : "Result not recorded"}</span>
                    )}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** "1 Westminster by-election and 11 council by-elections". */
function monthTally(items: Held[]): string {
  const westminster = items.filter((i) => i.kind === "contest" && i.contest.name.endsWith(" by-election")).length;
  const days = items.filter((i) => i.kind === "contest" && !i.contest.name.endsWith(" by-election")).length;
  const council = items.reduce((sum, i) => sum + (i.kind === "council" ? i.ballots.length : 0), 0);
  return [
    westminster ? plural(westminster, "Westminster by-election") : "",
    days ? plural(days, "national polling day") : "",
    council ? plural(council, "council by-election") : "",
  ]
    .filter(Boolean)
    .join(" and ");
}

/** How many of the newest months open on arrival; older ones wait behind a tap. */
const OPEN_MONTHS = 2;

export function Results({ now }: { now: Date }) {
  const today = londonToday(now);
  const held: Held[] = [
    ...recentResults.map((contest) => ({ date: contest.date, kind: "contest" as const, contest })),
    ...FEED.filter((day) => pollsCloseAt(day.date) <= now).map((day) => ({
      date: day.date,
      kind: "council" as const,
      ballots: day.ballots,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date) || (a.kind === "contest" ? -1 : 1));

  const months = byMonth(held);

  return (
    <>
      <FeedNote />
      <p className="mt-8 max-w-3xl text-[1rem] leading-relaxed text-ink-soft">
        Newest first. Westminster contests show the winner&rsquo;s share of the vote; council wards
        are ruled in the winning party&rsquo;s colour and open on every candidate.
      </p>

      <div className="mt-6 border-b border-rule">
        {months.map(({ ym, items }, index) => {
          const marks = new Map<string, Mark>();
          for (const item of items) {
            if (!marks.has(item.date) || item.kind === "contest") {
              marks.set(item.date, {
                kind: item.kind === "contest" ? "national" : "council",
                href: `#held-${item.date}`,
                label: `${dayMonth(item.date)}: ${item.kind === "contest" ? item.contest.name : "council by-elections"}`,
              });
            }
          }
          const dates = [...new Set(items.map((item) => item.date))];

          return (
            <details key={ym} open={index < OPEN_MONTHS} className="group/month border-t border-rule-strong">
              <summary className="tap flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                  <MonthHeading ym={ym} />
                  <span className="text-[0.95rem] text-ink-soft">{monthTally(items)}</span>
                </span>
                <Chevron group="month" />
              </summary>
              <div className="grid gap-x-12 pb-8 lg:grid-cols-[16rem_minmax(0,1fr)] xl:gap-x-16">
                <div className="hidden pt-1 lg:block">
                  <MonthGrid ym={ym} today={today} marks={marks} />
                </div>
                <ol className="min-w-0 max-w-[56rem]">
                  {dates.map((date) => (
                    <li
                      key={date}
                      id={`held-${date}`}
                      className="grid scroll-mt-28 grid-cols-[3.75rem_minmax(0,1fr)] gap-x-5 border-t border-rule py-6 first:border-t-0 first:pt-1 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-x-7"
                    >
                      <DateStamp iso={date} />
                      <div className="grid min-w-0 gap-6">
                        {items
                          .filter((item) => item.date === date)
                          .map((item) =>
                            item.kind === "contest" ? (
                              <ContestRow key={item.contest.name} contest={item.contest} />
                            ) : (
                              <CouncilDay key={`council-${date}`} date={date} ballots={item.ballots} now={now} />
                            )
                          )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          );
        })}
      </div>
    </>
  );
}
