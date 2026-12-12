import Image from "next/image";
import Link from "next/link";
import Portrait from "@/components/Portrait";
import { Cite } from "@/components/ui";
import { recentResults, upcomingElections } from "@/data/elections";
import { getParty, partyBySlug } from "@/data/parties";
import {
  type Ballot,
  ballotStatus,
  daysUntil,
  londonToday,
  POLLING_DAYS,
  pollsCloseAt,
  shortParty,
} from "@/lib/byelections";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import type { ElectionEvent } from "@/lib/types";

/**
 * The elections page as a calendar (George, 12 Dec 2026: "a calendar look").
 *
 * Coming up: a line from today to the general election deadline with every
 * polling day on it, then one block per month that has a polling day in it,
 * each with a small month grid beside the day's contests. Results: the same
 * months in reverse, newest first.
 *
 * Every date comes from a data file: the national dates from
 * data/elections.ts, the council by-elections from Democracy Club's export in
 * data/generated/byelections.json. A month with nothing listed is said to have
 * nothing listed, never that nothing is happening.
 *
 * Server-rendered throughout; the only script on the page is PageTabs.
 */

/* ── Colour key ─────────────────────────────────────────────────────────── */

type Kind = "general" | "national" | "council";

/** Red for the general election, navy for national and local polling days,
 *  gold for council by-elections. The same three on both tabs. */
const KIND_COLOUR: Record<Kind, string> = {
  general: "var(--oxblood)",
  national: "var(--ink)",
  council: "var(--gold)",
};

const KIND_LABEL: Record<Kind, string> = {
  general: "General election",
  national: "Polling day",
  council: "Council by-elections",
};

const CERTAINTY_LABEL: Record<string, string> = {
  scheduled: "Fixed date",
  deadline: "Latest possible date",
  expected: "Expected",
};

const CERTAINTY_CLASS: Record<string, string> = {
  scheduled: "text-ink-soft",
  deadline: "text-oxblood",
  expected: "text-gold",
};

/* ── Dates ──────────────────────────────────────────────────────────────── */

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const format = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(at(iso));

const weekdayShort = (iso: string) => format(iso, { weekday: "short" });
const monthName = (ym: string) => format(`${ym}-01`, { month: "long" });
const monthShort = (ym: string) => format(`${ym}-01`, { month: "short" });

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

/** "January to April 2027", "June 2027 to July 2029". */
function monthRange(from: string, to: string): string {
  const [fy, ty] = [from.slice(0, 4), to.slice(0, 4)];
  if (from === to) return `${monthName(from)} ${fy}`;
  return fy === ty
    ? `${monthName(from)} to ${monthName(to)} ${ty}`
    : `${monthName(from)} ${fy} to ${monthName(to)} ${ty}`;
}

function nextMonth(ym: string, step = 1): string {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + step, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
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
  for (const polling of POLLING_DAYS) {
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
                    ? { boxShadow: `inset 0 0 0 2px ${colour}` }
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

/* ── The line to the general election ───────────────────────────────────── */

function BigCount({ label, days, colour, children }: { label: string; days: number; colour: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
        <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colour }} />
        {label}
      </p>
      <p className="mt-2 flex items-baseline gap-2.5">
        <span className="font-display text-[3rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[4rem]">
          {days <= 0 ? "Today" : days.toLocaleString("en-GB")}
        </span>
        {days > 0 ? (
          <span className="text-[0.95rem] font-semibold text-ink-soft">{days === 1 ? "day" : "days"}</span>
        ) : null}
      </p>
      <p className="mt-2 text-[0.98rem] leading-snug text-ink-soft">{children}</p>
    </div>
  );
}

function describe(day: CalendarDay): string {
  const names = day.events.map((e) => e.name);
  if (day.ballots.length) {
    names.push(
      day.ballots.length === 1
        ? `${day.ballots[0].ward} by-election`
        : `${day.ballots.length} council by-elections`
    );
  }
  return names.join(" and ");
}

function RoadAhead({ days, now }: { days: CalendarDay[]; now: Date }) {
  const today = londonToday(now);
  const end = days.at(-1)!;
  const span = Math.max(1, daysUntil(end.date, now));
  const pos = (iso: string) => Math.min(1, Math.max(0, daysUntil(iso, now) / span));
  /* Clamped so a dot on today or on the deadline sits inside the bar. */
  const left = (p: number) => `calc(0.5rem + (100% - 1rem) * ${p})`;

  const next = days[0];
  const general = days.find((d) => kindOf(d) === "general");
  const months = byMonth(days);

  const years: { year: string; from: number; to: number }[] = [];
  for (let y = Number(today.slice(0, 4)); y <= Number(end.date.slice(0, 4)); y++) {
    const from = pos(`${y}-01-01`);
    const to = pos(`${y + 1}-01-01`);
    if (to > from) years.push({ year: String(y), from, to });
  }

  return (
    <section aria-label="Polling days ahead" className="mt-8">
      <div className="grid grid-cols-2 gap-6 sm:max-w-3xl sm:gap-12">
        <BigCount label="Next polling day" days={daysUntil(next.date, now)} colour={KIND_COLOUR[kindOf(next)]}>
          <span className="font-semibold text-ink">{format(next.date, { weekday: "long", day: "numeric", month: "long" })}</span>
          <span className="hidden sm:inline">, {describe(next)}</span>
        </BigCount>
        {general && general !== next ? (
          <BigCount label="General election" days={daysUntil(general.date, now)} colour={KIND_COLOUR.general}>
            <span className="font-semibold text-ink">{format(general.date, { day: "numeric", month: "long", year: "numeric" })}</span>{" "}
            at the latest<span className="hidden sm:inline">, or sooner if one is called</span>
          </BigCount>
        ) : null}
      </div>

      {/* The bar: today on the left, the last listed polling day on the right,
          drawn to scale, a segment per year. */}
      <div className="relative mb-3 mt-7 pb-12 pt-11 sm:pt-12" aria-hidden="true">
        <div className="relative h-7 overflow-hidden rounded-full bg-[color:var(--paper-sunk)] shadow-[inset_0_0_0_1px_var(--rule)]">
          {years.map(({ year, from, to }, index) => {
            /* On a phone a year's label would sit on a nearby dot; there it
               is left to the dots' own labels. */
            const crowded = days.some((d) => Math.abs(pos(d.date) - (from + to) / 2) < 0.1);
            return (
              <span
                key={year}
                className={`absolute inset-y-0 flex items-center justify-center text-[0.7rem] font-bold tracking-[0.08em] text-ink-faint ${index ? "border-l-2 border-[color:var(--paper)]" : ""}`}
                style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }}
              >
                {to - from > 0.08 ? <span className={crowded ? "max-sm:hidden" : ""}>{year}</span> : null}
              </span>
            );
          })}
        </div>

        {days.map((day) => (
          <span
            key={day.date}
            className="absolute top-11 mt-1.5 h-4 w-4 -translate-x-1/2 rounded-full shadow-[0_0_0_2.5px_var(--paper)] sm:top-12"
            style={{ left: left(pos(day.date)), background: KIND_COLOUR[kindOf(day)] }}
          />
        ))}

        {months.map(({ ym, items }, index) => {
          const p = pos(items[0].date);
          const first = index === 0;
          const last = index === months.length - 1 && months.length > 1;
          const above = index % 2 === 0;
          const kinds = new Set(items.map(kindOf));
          const what = kinds.has("general")
            ? "General election, latest date"
            : [...new Set(items.flatMap((d) => [...d.events.map((e) => e.name), ...(d.ballots.length ? ["council by-elections"] : [])]))]
                .join(" and ")
                .replace(/^./, (c) => c.toUpperCase());
          const dates = items.map((d) => Number(d.date.slice(8))).join(" & ");
          return (
            <span
              key={ym}
              className={`absolute whitespace-nowrap text-[0.82rem] leading-tight ${above ? "top-0" : "bottom-0"} ${first ? "" : last ? "-translate-x-full text-right" : "-translate-x-1/2 text-center"}`}
              style={{ left: first ? 0 : last ? "100%" : left(p) }}
            >
              <span className="block font-bold text-ink">
                {dates} {monthShort(ym)} {ym.slice(0, 4)}
              </span>
              <span className="hidden text-ink-soft sm:block">{what}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}

/* ── One polling day still to come ──────────────────────────────────────── */

function Chevron() {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 8" className="h-2 w-3 shrink-0 fill-none stroke-current stroke-[1.6] text-ink-faint transition-transform group-open:rotate-180">
      <path d="M1 1.5l5 5 5-5" />
    </svg>
  );
}

function DateStamp({ iso }: { iso: string }) {
  return (
    <div>
      <span className="block font-display text-[2.9rem] font-bold leading-[0.85] tracking-[-0.02em] tabular sm:text-[3.4rem]">
        {Number(iso.slice(8))}
      </span>
      <span className="mt-1.5 block text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink-faint">
        {weekdayShort(iso)}
      </span>
    </div>
  );
}

function WardLink({ ballot }: { ballot: Ballot }) {
  return (
    <li className="border-t border-rule">
      <Link href={`/elections/${ballot.slug}`} className="tap group block py-3.5">
        <span className="block font-display text-[1.3rem] leading-tight group-hover:text-oxblood sm:text-[1.4rem]">
          {ballot.ward}
        </span>
        <span className="mt-0.5 block text-[0.9rem] text-ink-soft">{ballot.council}</span>
        <span className="mt-2 flex items-center gap-2">
          <span aria-hidden="true" className="flex gap-1">
            {ballot.candidates.map((candidate) => (
              <span
                key={`${candidate.name}-${candidate.party}`}
                title={candidate.party}
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: (candidate.partySlug && getParty(candidate.partySlug)?.colour) || "var(--rule-strong)" }}
              />
            ))}
          </span>
          <span className="text-[0.8rem] font-semibold text-ink-faint">
            {ballot.candidates.length} {ballot.candidates.length === 1 ? "candidate" : "candidates"}
          </span>
        </span>
      </Link>
    </li>
  );
}

function UpcomingDay({ day, now }: { day: CalendarDay; now: Date }) {
  const kind = kindOf(day);
  return (
    <li id={`day-${day.date}`} className="grid scroll-mt-28 grid-cols-[4rem_minmax(0,1fr)] gap-x-5 border-t border-rule py-6 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-7">
      <DateStamp iso={day.date} />
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.78rem] font-bold uppercase tracking-[0.14em]">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOUR[kind] }} />
          <span style={{ color: kind === "council" ? "var(--ink)" : KIND_COLOUR[kind] }}>
            {day.events.length ? KIND_LABEL[kind] : day.ballots.length === 1 ? "Council by-election" : KIND_LABEL.council}
          </span>
          <span className="font-semibold normal-case tracking-normal text-ink-faint">
            {away(daysUntil(day.date, now))}
          </span>
        </p>

        {day.events.length ? (
          <div className="mt-1">
            {day.events.map((event) => (
              <details key={event.name} className="group border-b border-rule last:border-b-0">
                <summary className="tap flex min-h-11 max-w-3xl cursor-pointer list-none items-center justify-between gap-4 py-2.5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0">
                    <h3 className="font-display text-[1.6rem] leading-tight tracking-[-0.01em] sm:text-[2rem]">
                      {event.name}
                    </h3>
                    <span className={`mt-0.5 block text-[0.72rem] font-bold uppercase tracking-[0.14em] ${CERTAINTY_CLASS[event.certainty] ?? "text-ink-soft"}`}>
                      {CERTAINTY_LABEL[event.certainty]}
                    </span>
                  </span>
                  <Chevron />
                </summary>
                <div className="pb-4">
                  <p className="max-w-3xl text-[1rem] leading-relaxed text-ink-soft sm:text-[1.05rem]">{event.detail}</p>
                  <p className="mt-2.5">
                    <Cite source={event.source} />
                  </p>
                </div>
              </details>
            ))}
          </div>
        ) : null}

        {day.ballots.length ? (
          <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
            {day.ballots.map((ballot) => (
              <WardLink key={ballot.slug} ballot={ballot} />
            ))}
          </ul>
        ) : null}
      </div>
    </li>
  );
}

/* ── Coming up ──────────────────────────────────────────────────────────── */

function MonthHeading({ ym }: { ym: string }) {
  return (
    <h2 className="font-display leading-none tracking-[-0.02em]">
      <span className="text-[2.2rem] sm:text-[2.6rem]">{monthName(ym)}</span>{" "}
      <span className="text-[1.3rem] text-ink-faint sm:text-[1.5rem]">{ym.slice(0, 4)}</span>
    </h2>
  );
}

function Gap({ from, to }: { from: string; to: string }) {
  return (
    <li className="flex items-center gap-4 border-t border-rule py-5 text-[0.95rem] text-ink-faint">
      <span aria-hidden="true" className="flex flex-col gap-1">
        <span className="h-1 w-1 rounded-full bg-[color:var(--rule-strong)]" />
        <span className="h-1 w-1 rounded-full bg-[color:var(--rule-strong)]" />
        <span className="h-1 w-1 rounded-full bg-[color:var(--rule-strong)]" />
      </span>
      <span>
        <span className="font-semibold text-ink-soft">{monthRange(from, to)}:</span> nothing on our calendar yet.
      </span>
    </li>
  );
}

export function ComingUp({ now }: { now: Date }) {
  const today = londonToday(now);
  const days = upcomingDays(now);
  const months = byMonth(days);

  if (!days.length) {
    return (
      <p className="measure mt-8 text-[1.05rem] leading-relaxed text-ink-soft">
        No polling day is on our calendar yet. Council by-elections are added once nominations
        close.
      </p>
    );
  }

  /* Contests already held this month stay on its grid, as rings that open the
     results. */
  const held = new Map<string, Mark>();
  const thisMonth = today.slice(0, 7);
  for (const polling of POLLING_DAYS) {
    if (polling.date.startsWith(thisMonth) && pollsCloseAt(polling.date) <= now) {
      held.set(polling.date, { kind: "council", href: "#results", label: `${format(polling.date, { day: "numeric", month: "long" })}: results`, held: true });
    }
  }
  for (const result of recentResults) {
    if (result.date.startsWith(thisMonth) && result.date < today) {
      held.set(result.date, { kind: "national", href: "#results", label: `${format(result.date, { day: "numeric", month: "long" })}: results`, held: true });
    }
  }

  const blocks: React.ReactNode[] = [];
  months.forEach(({ ym, items }, index) => {
    const prev = months[index - 1];
    if (prev && nextMonth(prev.ym) !== ym) {
      blocks.push(<Gap key={`gap-${ym}`} from={nextMonth(prev.ym)} to={nextMonth(ym, -1)} />);
    }

    const marks = new Map<string, Mark>(ym === thisMonth ? held : []);
    for (const day of items) {
      marks.set(day.date, { kind: kindOf(day), href: `#day-${day.date}`, label: `${format(day.date, { day: "numeric", month: "long" })}: ${describe(day)}` });
    }
    const heldHere = ym === thisMonth && held.size > 0;

    blocks.push(
      <li key={ym} className="grid gap-x-12 gap-y-6 border-t border-rule-strong py-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:py-10">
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
        <ol>
          {items.map((day) => (
            <UpcomingDay key={day.date} day={day} now={now} />
          ))}
        </ol>
      </li>
    );
  });

  return (
    <>
      <RoadAhead days={days} now={now} />
      <ol className="border-b border-rule">{blocks}</ol>
      <p className="mt-8">
        <Link href="/elections/by-elections" className="pill pill-outline pill-sm">
          Every council by-election, ward by ward <span aria-hidden="true">→</span>
        </Link>
      </p>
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
  const party = winner ? partyBySlug[winner.party] : undefined;

  return (
    <div className="flex max-w-3xl gap-3.5 sm:gap-5">
      {contest.image.kind === "portrait" ? (
        <Portrait slug={contest.image.slug} name={contest.image.name} size="sm" party={party?.slug} accent={party?.colour} />
      ) : (
        <ResultPhoto slug={contest.image.slug} alt={contest.image.alt} />
      )}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[0.74rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOUR.national }} />
          {byElection ? "Westminster by-election" : "Polling day"}
        </p>
        <h3 className="mt-1 font-display text-[1.5rem] leading-tight tracking-[-0.01em] sm:text-[1.8rem]">{seat}</h3>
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
        <details className="group mt-1">
          <summary className="tap inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-[0.9rem] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
            What happened
            <Chevron />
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
        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: KIND_COLOUR.council }} />
        {ballots.length === 1 ? "Council by-election" : `${ballots.length} council by-elections`}
      </p>
      <ul className="mt-2 grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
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
                <span className="min-w-0">
                  <span className="block font-display text-[1.2rem] leading-tight group-hover:text-oxblood sm:text-[1.3rem]">
                    {ballot.ward}
                  </span>
                  <span className="mt-0.5 block text-[0.86rem] text-ink-soft">
                    {ballot.council}
                    {" · "}
                    {result ? (
                      <span className="font-semibold text-ink">
                        {/^independent$/i.test(result.party) ? "Independent" : shortParty(result.party)}
                      </span>
                    ) : status === "counting" ? (
                      "count under way"
                    ) : (
                      "result not recorded"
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

export function Results({ now }: { now: Date }) {
  const today = londonToday(now);
  const held: Held[] = [
    ...recentResults.map((contest) => ({ date: contest.date, kind: "contest" as const, contest })),
    ...POLLING_DAYS.filter((day) => pollsCloseAt(day.date) <= now).map((day) => ({
      date: day.date,
      kind: "council" as const,
      ballots: day.ballots,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date) || (a.kind === "contest" ? -1 : 1));

  const months = byMonth(held);

  return (
    <>
      <p className="mt-8 max-w-3xl text-[1rem] leading-relaxed text-ink-soft">
        Newest first. Westminster contests show the winner&rsquo;s share of the vote; council wards
        are ruled in the winning party&rsquo;s colour, and open on every candidate.
      </p>

      <ol className="mt-6 border-b border-rule">
        {months.map(({ ym, items }) => {
          const marks = new Map<string, Mark>();
          for (const item of items) {
            if (!marks.has(item.date) || item.kind === "contest") {
              marks.set(item.date, {
                kind: item.kind === "contest" ? "national" : "council",
                href: `#held-${item.date}`,
                label: `${format(item.date, { day: "numeric", month: "long" })}: ${item.kind === "contest" ? item.contest.name : "council by-elections"}`,
              });
            }
          }
          const dates = [...new Set(items.map((item) => item.date))];

          return (
            <li key={ym} className="grid gap-x-12 gap-y-5 border-t border-rule-strong py-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:py-10">
              <div>
                <MonthHeading ym={ym} />
                <div className="mt-5 hidden lg:block">
                  <MonthGrid ym={ym} today={today} marks={marks} />
                </div>
              </div>
              <ol>
                {dates.map((date) => (
                  <li
                    key={date}
                    id={`held-${date}`}
                    className="grid scroll-mt-28 grid-cols-[4rem_minmax(0,1fr)] gap-x-5 border-t border-rule py-6 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-7"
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
            </li>
          );
        })}
      </ol>
    </>
  );
}
