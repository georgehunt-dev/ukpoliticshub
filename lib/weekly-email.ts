import pollHistory from "@/data/generated/poll-history.json";
import { upcomingElections } from "@/data/elections";
import { partyBySlug } from "@/data/parties";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { allBallots, londonToday, pollsCloseAt, shortParty, upcomingBallots, type Ballot } from "@/lib/byelections";
import { emailImage } from "@/lib/email-image";
import { emailWeek } from "@/lib/email-week";
import type { EventStory } from "@/lib/events";
import { councilKey, photoForBallot, placeForWard } from "@/lib/local";
import type { Email, Reader } from "@/lib/opt-in-emails";
import { getPortrait, initials, personSlug } from "@/lib/portraits";
import { seatCompare } from "@/lib/seat-compare";
import { seatPhoto } from "@/lib/seat-photos";
import type { PartySlug } from "@/lib/types";
import type { WeekStory } from "@/lib/week-stories";
import { FAINT, INK, PAPER, RAISED, RULE, SANS, SERIF, SUNK, button, esc, kicker, url } from "@/lib/welcome-email";

/**
 * The weekly email, "the newsstand" (George, 14 Dec 2026): the top three
 * stories as a front page from each side, then the polls, the reader's seat
 * and elections. It goes out on a Sunday morning and covers the week
 * that ends that day (lib/email-week.ts). Curved corners on every picture, card and bar, never square.
 *
 * Everything in it is already on the site: no vote, no figure of our own. The
 * polls print last time's published average beside this one, and leave the
 * subtraction to the reader (data/polls.ts).
 */

const MIST = "#b9c0cc";
const CARD = 24;
const PICTURE = 14;
const DAY = 86_400_000;

const noon = (date: string) => new Date(`${date}T12:00:00Z`);
const day = (date: string | Date, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) =>
  (typeof date === "string" ? noon(date) : date).toLocaleDateString("en-GB", { ...opts, timeZone: "Europe/London" });

/** A feed's straight quotes, set as printed ones. The words are never touched. */
const quoted = (text: string) => esc(text.replace(/(^|[\s(])'/g, "$1‘").replace(/'/g, "’").replace(/(^|[\s(])"/g, "$1“").replace(/"/g, "”"));

const table = (inner: string, attrs = "") => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"${attrs}>${inner}</table>`;
const section = (inner: string) => `<tr><td class="pad" style="padding:40px 36px 0">${inner}</td></tr>`;
const heading = (text: string) => `<div style="font:700 24px/1.2 ${SERIF};color:${INK};margin-top:6px">${text}</div>`;
const small = (text: string, style = "") => `<div style="font:400 14px/1.45 ${SANS};color:${FAINT};${style}">${text}</div>`;
const wide = (src: string, alt: string, height: number) =>
  `<img src="${esc(src)}" width="528" height="${height}" alt="${esc(alt)}" style="display:block;width:100%;height:auto;border:0;border-radius:${PICTURE}px">`;

type Credit = { author: string | null; licence: string | null };

/** One outlet's headline as its own front page, then which side it came from. */
function newsstand(story: WeekStory, big: boolean): string {
  const page = (s: EventStory) => `<td width="48%" class="page" valign="top" style="width:48%;background:${big ? PAPER : RAISED};border-radius:10px;padding:${big ? "18px 18px 24px" : "13px 14px 18px"}">
<a href="${esc(s.url)}" style="text-decoration:none;color:${INK}"><div style="text-align:center;font:700 16px/1.3 ${SERIF};color:${INK};border-bottom:${big ? 2 : 1}px solid ${INK};padding-bottom:7px;margin-bottom:${big ? 12 : 10}px">${esc(s.outletName)}</div>
<div class="${big ? "cover" : "cover-s"}" style="font:700 ${big ? "24px/1.16" : "18px/1.2"} ${SERIF};color:${INK}">${quoted(s.title)}</div></a></td>`;
  const gap = `<td width="4%" style="width:4%;font-size:0;line-height:0">&nbsp;</td>`;
  const lean = (text: string) => `<td width="48%" align="center" style="width:48%;padding-top:8px;font:400 13px/1.4 ${SANS};color:${big ? MIST : FAINT}">${text}</td>`;
  return table(`<tr>${page(story.left)}${gap}${page(story.right)}</tr><tr>${lean("From the left")}${gap}${lean("From the right")}</tr>`);
}

/** The centre's headline, named as theirs. */
const titled = (story: WeekStory, cls: string, font: string, colour: string, credit: string) =>
  story.title
    ? `<a href="${esc(story.title.url)}" style="text-decoration:none;color:${colour}"><div class="${cls}" style="font:700 ${font} ${SERIF};color:${colour};margin-top:10px">${quoted(story.title.title)}</div></a>
<div style="font:400 13px/1.4 ${SANS};color:${credit};margin-top:8px">Headline from ${esc(story.title.outletName)}</div>`
    : "";

function storiesHtml(stories: WeekStory[]): string {
  const [lead, ...rest] = stories;
  if (!lead) return "";
  const overline = (text: string) => `<div style="font:700 11px ${SANS};letter-spacing:2px;text-transform:uppercase;color:${MIST}">${text}</div>`;
  // Portraits are tall, and cropped wide they lose half a face, so a person
  // stands beside the headline and only a place runs across the card.
  const top = lead.picture.file.startsWith("/img/people/")
    ? table(`<tr><td class="face" width="200" valign="middle" style="width:200px"><img class="face" src="${esc(emailImage(lead.picture.file, "side", lead.picture.position))}" width="200" alt="${esc(lead.picture.alt)}" style="display:block;width:200px;height:auto;border:0;border-radius:${PICTURE}px"></td>
<td class="beside" valign="middle" style="padding-left:24px">${overline("The big story")}${titled(lead, "story", "32px/1.12", "#ffffff", MIST)}</td></tr>`)
    : `${wide(emailImage(lead.picture.file, "lead", lead.picture.position), lead.picture.alt, 270)}<div style="height:24px;font-size:0;line-height:0">&nbsp;</div>${overline("The big story, told twice")}${titled(lead, "head", "34px/1.12", "#ffffff", MIST)}`;
  const first = `<tr><td class="edge" style="padding:0 18px">${table(
    `<tr><td class="inner" style="padding:18px 18px 28px">${top}
<div style="height:20px;font-size:0;line-height:0">&nbsp;</div>${newsstand(lead, true)}</td></tr>`,
    ` bgcolor="${INK}" style="background:${INK};border-radius:${CARD}px"`
  )}</td></tr>`;
  return (
    first +
    rest
      .map((story, i) =>
        section(
          table(`<tr><td class="side" width="168" valign="middle" style="width:168px"><img class="side" src="${esc(emailImage(story.picture.file, "side", story.picture.position))}" width="168" alt="${esc(story.picture.alt)}" style="display:block;width:168px;height:auto;border:0;border-radius:${PICTURE}px"></td>
<td class="beside" valign="middle" style="padding-left:24px">${kicker(`Story ${i + 2}`)}${titled(story, "story", "30px/1.12", INK, FAINT)}</td></tr>`) +
            `<div style="height:18px;font-size:0;line-height:0">&nbsp;</div>` +
            newsstand(story, false)
        )
      )
      .join("")
  );
}

type Point = { averageAsOf: string; shares: Record<string, number> };
/** The last average published at least five days before the one on the site. */
function pollsBefore(): Point | null {
  const cutoff = new Date(noon(POLL_AVERAGE_AS_OF).getTime() - 5 * DAY).toISOString().slice(0, 10);
  return (pollHistory.points as Point[]).filter((p) => p.averageAsOf <= cutoff).at(-1) ?? null;
}

const faceImg = (src: string, size: number, alt: string) =>
  `<img src="${esc(src)}" width="${size}" height="${size}" alt="${esc(alt)}" style="display:block;width:${size}px;height:${size}px;border:0;border-radius:50%">`;
const monogram = (name: string, size: number) =>
  `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${INK};text-align:center;font:700 ${Math.round(size * 0.36)}px/${size}px ${SERIF};color:#ffffff">${esc(initials(name))}</div>`;

function face(name: string, size: number, credits: Credit[]): string {
  const portrait = getPortrait(personSlug(name));
  if (!portrait) return monogram(name, size);
  credits.push(portrait);
  return faceImg(emailImage(portrait.file, "face"), size, name);
}

function pollsHtml(credits: Credit[]): string {
  const before = pollsBefore();
  const top = Math.max(...pollAverage.map((e) => e.pct));
  const leader = [...pollAverage].sort((a, b) => b.pct - a.pct)[0];
  const rows = pollAverage
    .map((entry) => {
      const party = partyBySlug[entry.party];
      const was = before?.shares[entry.party];
      return `<tr><td width="50" valign="middle" style="width:50px;padding:8px 0">${face(party.leader.name, 50, credits)}</td>
<td valign="middle" style="padding:8px 0 8px 16px">${table(`<tr><td style="font:600 15px/1.4 ${SANS};color:${INK}">${esc(party.shortName)}</td>
<td align="right" style="font:400 14px/1.4 ${SANS};color:${FAINT};white-space:nowrap">${was != null ? `was ${was.toFixed(1)}` : ""}</td>
<td width="52" align="right" style="width:52px;font:700 18px/1.3 ${SERIF};color:${INK}">${entry.pct.toFixed(1)}</td></tr>`)}
<div style="height:10px;margin-top:6px;border-radius:9px;background:${party.colour};width:${((entry.pct / top) * 100).toFixed(1)}%;font-size:0;line-height:0">&nbsp;</div></td></tr>`;
    })
    .join("");
  const source = `<a href="${POLL_AVERAGE_SOURCE.url}" style="color:${FAINT}">${esc(POLL_AVERAGE_SOURCE.label)}</a> to ${day(POLL_AVERAGE_AS_OF)}${before ? `, beside the same average on ${day(before.averageAsOf)}` : ""}.`;
  return section(`${kicker("The polls")}${heading(`${esc(partyBySlug[leader.party].shortName)} first, on ${leader.pct.toFixed(1)}%`)}${small(source, "margin:4px 0 8px")}${table(rows)}`);
}

function seatHtml(slug: string | null | undefined, credits: Credit[]): string {
  const seat = slug ? seatCompare(slug) : null;
  if (!seat) {
    return section(`${kicker("Your seat")}${heading("Who speaks for you?")}${small("Add your postcode and this part fills in with your MP and your seat.", "margin:4px 0 16px")}${button(url("/constituencies"), "Find your MP")}`);
  }
  const link = url(`/constituencies/${seat.slug}`);
  const photo = seatPhoto(seat.slug);
  if (photo) credits.push(photo);
  const majority = seat.latest?.majority != null ? `Majority ${seat.latest.majority.toLocaleString("en-GB")} ${seat.latest.label}.` : "";
  const who = seat.mp ? `${seat.mp.name}${seat.mp.party ? `, ${seat.mp.party}` : ""}.` : "";
  return section(`${kicker("Your seat")}
${photo ? `<div style="margin-top:14px"><a href="${link}">${wide(emailImage(photo.file, "place"), photo.shows, 245)}</a></div>${small(`${esc(photo.shows)}, in ${esc(seat.name)}`, "font-size:13px;margin-top:8px")}` : ""}
<a href="${link}" style="text-decoration:none;color:${INK}">${table(`<tr>${seat.mp ? `<td width="64" valign="middle" style="width:64px">${face(seat.mp.name, 64, credits)}</td>` : ""}
<td valign="middle" style="${seat.mp ? "padding-left:16px" : ""}"><div style="font:700 24px/1.2 ${SERIF};color:${INK}">${esc(seat.name)}</div>${small(esc([who, majority].filter(Boolean).join(" ")), "margin-top:3px")}</td></tr>`, ` style="margin-top:16px"`)}</a>`);
}

const COUNTS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** A picture of a town in the ward's own seat where we hold one, else the council's. */
function ballotPicture(ballot: Ballot) {
  const seat = placeForWard(ballot.ward, ballot.council)?.seat;
  const town = seat ? seatPhoto(seat.slug) : undefined;
  if (town?.district && councilKey(town.district) === councilKey(ballot.council)) return { ...town, position: "50% 60%" };
  const found = photoForBallot(ballot);
  return found ? { ...found.photo, position: "position" in found.photo ? found.photo.position : "50% 50%" } : null;
}

function elections(now: Date) {
  const ahead = upcomingBallots(now);
  const nextWeek = londonToday(new Date(now.getTime() + 7 * DAY));
  const soon = ahead.filter((b) => b.date <= nextWeek).length;
  const days = [...new Set(ahead.map((b) => b.date))].slice(0, 2).map((date) => {
    const ballots = ahead.filter((b) => b.date === date).map((b) => b.ballot);
    const [only] = ballots;
    return ballots.length === 1
      ? { date, title: `${only.ward}, ${only.council}`, sub: `Council by-election, ${only.candidates.length} candidates`, link: url(`/elections/${only.slug}`) }
      : { date, title: `${COUNTS[ballots.length] ?? ballots.length} council by-elections`, sub: [...new Set(ballots.map((b) => b.council))].join(", "), link: url("/elections/by-elections") };
  });
  const scheduled = upcomingElections.filter((e) => e.certainty === "scheduled" && e.date >= londonToday(now)).sort((a, b) => a.date.localeCompare(b.date));
  if (scheduled.length) {
    const { date } = scheduled[0];
    const [first, ...others] = scheduled.filter((e) => e.date === date).map((e) => e.name);
    days.push({ date, title: first, sub: others.length ? `And the ${others.join(", and the ")}` : "", link: url("/elections") });
  }

  const since = now.getTime() - 7 * DAY;
  const results = allBallots().flatMap(({ ballot, date }) => {
    const closed = pollsCloseAt(date).getTime();
    return ballot.result && closed >= since && closed <= now.getTime() ? [{ ballot, result: ballot.result }] : [];
  });
  const won = new Map<string, { name: string; colour: string; n: number }>();
  for (const { ballot, result } of results) {
    const party = result.partySlug ? partyBySlug[result.partySlug as PartySlug] : undefined;
    const name = party?.shortName ?? shortParty(result.party);
    const tally = won.get(name) ?? { name, colour: party?.colour ?? FAINT, n: 0 };
    won.set(name, { ...tally, n: tally.n + ballot.seats });
  }
  const counted = results.filter((r) => r.result.majority != null).sort((a, b) => a.result.majority! - b.result.majority!);
  return {
    title: `${COUNTS[soon] ?? soon} council by-election${soon === 1 ? "" : "s"} in the next seven days`,
    first: ahead[0]?.ballot ?? null,
    days,
    seats: results.reduce((sum, r) => sum + r.ballot.seats, 0),
    won: [...won.values()].sort((a, b) => b.n - a.n || a.name.localeCompare(b.name)),
    closest: counted[0] ?? null,
    /** Some councils publish who won but not the votes. */
    allCounted: counted.length === results.length,
  };
}

function electionsHtml(e: ReturnType<typeof elections>, credits: Credit[]): string {
  const photo = e.first ? ballotPicture(e.first) : null;
  if (photo) credits.push(photo);
  const picture =
    photo && e.first
      ? `<div style="margin-top:14px">${wide(emailImage(photo.file, "place", photo.position), photo.shows, 245)}</div>${small(`${esc(capital(photo.shows))}, in the ${esc(e.first.council)} council area`, "font-size:13px;margin-top:8px")}`
      : "";
  const rows = e.days
    .map(
      (d, i) => `<tr><td width="56" valign="middle" style="width:56px;padding:14px 0;${i ? `border-top:1px solid ${RULE}` : ""}"><div class="fig" style="font:700 32px/1 ${SERIF};color:${INK}">${day(d.date, { day: "numeric" })}</div><div style="font:400 13px/1.4 ${SANS};color:${FAINT}">${day(d.date, { month: "short" })}</div></td>
<td valign="middle" style="padding:14px 0 14px 8px;${i ? `border-top:1px solid ${RULE}` : ""}"><a href="${d.link}" style="text-decoration:none;color:${INK}"><div style="font:700 18px/1.3 ${SERIF};color:${INK}">${esc(d.title)}</div>${d.sub ? small(esc(d.sub), "margin-top:2px") : ""}</a></td></tr>`
    )
    .join("");
  const closest = e.closest
    ? `The closest${e.allCounted ? "" : " with votes published"} was ${esc(e.closest.ballot.ward)}, won by ${e.closest.result.majority} votes.`
    : "";
  const tally = (w: (typeof e.won)[number]) =>
    `<td valign="top" style="padding:14px 10px 0 0"><div style="width:22px;height:5px;border-radius:9px;background:${w.colour};font-size:0;line-height:0">&nbsp;</div><div class="fig" style="font:700 32px/1.2 ${SERIF};color:${INK};margin-top:5px">${w.n}</div><div style="font:400 13px/1.4 ${SANS};color:${FAINT}">${esc(w.name)}</div></td>`;
  const rowsOf = (n: number) => Array.from({ length: Math.ceil(e.won.length / n) }, (_, i) => e.won.slice(i * n, (i + 1) * n));
  const last = e.seats
    ? `<div style="height:10px;font-size:0;line-height:0">&nbsp;</div>${table(
        `<tr><td style="padding:18px 20px"><div style="font:700 18px/1.3 ${SERIF};color:${INK}">Last seven days: ${e.seats} council seat${e.seats === 1 ? "" : "s"} filled</div>${small(closest, "margin-top:3px")}
${table(rowsOf(4).map((four) => `<tr>${four.map(tally).join("")}</tr>`).join(""))}</td></tr>`,
        ` bgcolor="${RAISED}" style="background:${RAISED};border-radius:${PICTURE}px"`
      )}`
    : "";
  return section(`${kicker("Elections")}${heading(esc(e.title))}${picture}${table(rows, ` style="margin-top:8px"`)}${last}`);
}

function creditLine(credits: Credit[]): string {
  const byLicence = new Map<string, Set<string>>();
  for (const { author, licence } of credits) {
    if (!author) continue;
    const key = licence ?? "licence on our credits page";
    byLicence.set(key, (byLicence.get(key) ?? new Set()).add(author.replace(/\s+/g, " ").trim()));
  }
  return [...byLicence.entries()].map(([licence, authors]) => `${[...authors].join(", ")} (${licence})`).join("; ");
}

/** A real send: the reader's own stop link, and whether they asked for the email or were here before it began. */
export type Send = { stop: string; added: boolean };

/** Without `send` it is a sample, and says so. */
export function weeklyBriefing(reader: Reader, stories: WeekStory[], now = new Date(), send?: Send): Email {
  const week = emailWeek(now);
  const subject = `The week in British politics, ${week.label}`;
  const credits: Credit[] = stories.map((s) => s.picture);
  const votes = elections(now);
  const body = [storiesHtml(stories), pollsHtml(credits), seatHtml(reader.seatSlug, credits), electionsHtml(votes, credits)].join("\n");
  const preview = stories[0]?.title ? `${stories[0].title.title}, told from the left and the right. Then the polls, your seat and who's voting.` : "The top stories from both sides, the polls, your seat and who's voting.";

  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(subject)}</title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}a{color:inherit}img{border:0}
@media (max-width:520px){.outer{padding:0!important}.sheet{border-radius:0!important}.pad{padding:34px 22px 0!important}.foot{padding:24px 22px 40px!important}.edge{padding:0 10px!important}.bar{padding:10px 10px 8px!important}.barin{padding:15px 12px!important}.inner{padding:12px 12px 24px!important}.page{padding:12px 12px 16px!important}.cover{font-size:20px!important}.cover-s{font-size:16px!important}.head{font-size:28px!important}.story{font-size:23px!important}.side{width:116px!important}.face{width:128px!important}.beside{padding-left:16px!important}.fig{font-size:28px!important}.date{font-size:15px!important}.name{font-size:21px!important}}
@media (max-width:359px){.date{font-size:13px!important}.name{font-size:18px!important}}</style></head>
<body style="margin:0;background:${SUNK}">
<div style="display:none;max-height:0;overflow:hidden">${esc(preview)}</div>
${table(
  `<tr><td align="center" class="outer" style="padding:24px 10px">
<table class="sheet" width="600" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${PAPER}" style="max-width:600px;width:100%;background:${PAPER};border-radius:${CARD}px">
<tr><td class="bar" style="padding:18px 18px 12px">${table(
    `<tr><td class="barin" style="padding:17px 20px 17px 18px">${table(`<tr><td valign="middle"><a href="${url("/")}" style="text-decoration:none;color:#ffffff"><table cellpadding="0" cellspacing="0" role="presentation"><tr><td valign="middle" style="padding-right:10px"><img src="${url("/brand/ukph-mark-512.png")}" width="28" height="28" alt="" style="display:block;width:28px;height:28px;border-radius:50%"></td><td valign="middle" class="name" style="font:700 23px/1.2 ${SERIF};color:#ffffff">ukpoliticshub</td></tr></table></a></td>
<td align="right" valign="middle" class="date" style="font:600 17px/1.3 ${SANS};color:#ffffff;white-space:nowrap">${esc(week.label)}</td></tr>`)}</td></tr>`,
    ` bgcolor="${INK}" style="background:${INK};border-radius:${CARD}px"`
  )}</td></tr>
${body}
<tr><td class="pad" style="padding:30px 36px 0">${button(url("/news"), "See today's stories from both sides")}</td></tr><tr><td style="height:36px;font-size:0;line-height:0">&nbsp;</td></tr>
</table>
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%"><tr><td class="foot" style="padding:24px 36px 40px;font:400 13px/1.55 ${SANS};color:${FAINT}">
${
    send
      ? `${send.added ? "You're getting this because you had an account when the weekly email began, and we added you to the list." : "You're getting this because you asked for it."} It comes on Sunday mornings. <a href="${esc(send.stop)}" style="color:${INK};font-weight:700">Stop the weekly email</a>`
      : `<b style="color:${INK}">This is a sample, sent because you asked for one.</b> To get it every Sunday morning, switch it on in <a href="${url("/you#settings")}" style="color:${FAINT}">your profile</a>.`
  }<br><br>
Your vote is never put in an email. <a href="${url("/you#settings")}" style="color:${FAINT}">Your profile</a> &nbsp;&middot;&nbsp; <a href="${url("/privacy#email")}" style="color:${FAINT}">Privacy</a><br><br>
Headlines belong to the outlets and link to them. Left and right are our own placing of each outlet: <a href="${url("/news/outlets")}" style="color:${FAINT}">how we place them</a>. Pictures, cropped: ${esc(creditLine(credits))}. <a href="${url("/colophon")}" style="color:${FAINT}">Every credit</a></td></tr></table>
</td></tr>`,
  ` style="background:${SUNK}"`
)}</body></html>`;

  const mine = reader.seatSlug ? seatCompare(reader.seatSlug) : null;
  const before = pollsBefore();
  const text = [
    `THE WEEK IN BRITISH POLITICS, ${week.label.toUpperCase()}${send ? "" : " (sample)"}`,
    "",
    ...stories.flatMap((s, i) => [
      `${i + 1}. ${s.title ? `${s.title.title} (${s.title.outletName})` : "Told twice"}`,
      `From the left, ${s.left.outletName}: ${s.left.title} ${s.left.url}`,
      `From the right, ${s.right.outletName}: ${s.right.title} ${s.right.url}`,
      "",
    ]),
    `THE POLLS (${POLL_AVERAGE_SOURCE.label}, to ${day(POLL_AVERAGE_AS_OF)}${before ? `; "was" is ${day(before.averageAsOf)}` : ""})`,
    ...pollAverage.map((e) => `${partyBySlug[e.party].shortName} ${e.pct.toFixed(1)}${before?.shares[e.party] != null ? ` (was ${before.shares[e.party].toFixed(1)})` : ""}`),
    "",
    ...(mine ? ["YOUR SEAT", `${mine.name}${mine.mp ? `: ${mine.mp.name}${mine.mp.party ? `, ${mine.mp.party}` : ""}` : ""}. ${url(`/constituencies/${mine.slug}`)}`, ""] : []),
    "ELECTIONS",
    votes.title,
    ...votes.days.map((d) => `${day(d.date)}: ${d.title}${d.sub ? ` (${d.sub})` : ""}`),
    ...(votes.seats ? [`Last seven days: ${votes.won.map((w) => `${w.name} ${w.n}`).join(", ")}`] : []),
    "",
    ...(send ? [`Stop the weekly email: ${send.stop}`] : []),
    `Your profile: ${url("/you#settings")}`,
  ].join("\n");

  return { subject, html, text };
}
