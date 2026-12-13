import { upcomingElections } from "@/data/elections";
import { partyBySlug } from "@/data/parties";
import { POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { upcomingBallots } from "@/lib/byelections";
import type { NewsDesk } from "@/lib/events";
import { seatCompare } from "@/lib/seat-compare";
import { FAINT, INK, PAPER, RAISED, RULE, SANS, SERIF, SUNK, button, esc, figure, kicker, url } from "@/lib/welcome-email";

/**
 * The three opt-in emails (mockups 66 to 68, George, 13 Dec 2026): the weekly
 * briefing, a reminder before a vote, and a note when the reader's MP changes.
 *
 * Until they are switched on, each is sent only as a sample, at the reader's
 * own request (`/api/account/samples`), with a line at the top saying so. They
 * are built from the reader's seat and the site's own published data, never
 * from who the reader would vote for, and a figure appears only where the site
 * already prints it with its source.
 */

export type Email = { subject: string; html: string; text: string };
export type Reader = { seatSlug?: string | null };

const ROW = (left: string, right: string, sub = "") =>
  `<tr><td style="border-top:1px solid ${RULE};padding:14px 0"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
<td style="font:700 18px/1.3 ${SERIF};color:${INK}">${left}${sub ? `<div style="font:400 14px/1.45 ${SANS};color:${FAINT};margin-top:3px">${sub}</div>` : ""}</td>
<td align="right" style="font:600 15px ${SANS};color:${INK};white-space:nowrap;padding-left:12px;vertical-align:top">${right}</td></tr></table></td></tr>`;

const OUTLINE = (href: string, label: string) =>
  `<a href="${href}" style="display:block;text-align:center;color:${INK};text-decoration:none;font:700 16px ${SANS};padding:13px;border-radius:99px;border:1.5px solid ${INK}">${esc(label)}</a>`;

function day(date: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" }) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "Europe/London" });
}

function shell(o: { subject: string; preview: string; sample: string; kicker: string; title: string; standfirst: string; body: string; why: string }): string {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(o.subject)}</title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}a{color:inherit}img{border:0}
@media (max-width:520px){.pad{padding-left:22px!important;padding-right:22px!important}.big{font-size:34px!important}.fig{font-size:24px!important}}</style></head>
<body style="margin:0;background:${SUNK}">
<div style="display:none;max-height:0;overflow:hidden">${esc(o.preview)}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${SUNK}"><tr><td align="center" style="padding:24px 10px">
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:${PAPER};border-radius:18px;overflow:hidden">
<tr><td><a href="${url("/")}"><img src="${url("/img/email/welcome-london.jpg")}" width="600" alt="ukpoliticshub" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>
<tr><td class="pad" style="background:${INK};padding:12px 36px;font:600 13px/1.5 ${SANS};color:#ffffff">${esc(o.sample)}</td></tr>
<tr><td class="pad" style="padding:30px 36px 6px">${kicker(o.kicker)}
<div class="big" style="font:700 38px/1.08 ${SERIF};color:${INK};margin:10px 0 12px">${esc(o.title)}</div>
<div style="font:17px/1.6 ${SANS};color:${INK}">${esc(o.standfirst)}</div>
<div style="border-top:1px solid ${RULE};margin-top:24px;font-size:0;line-height:0">&nbsp;</div></td></tr>
${o.body}
</table>
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%"><tr><td class="pad" style="padding:24px 36px 40px;font:13px/1.55 ${SANS};color:${FAINT}">
You're getting this sample because you asked for one on your profile. When ${esc(o.why)} starts, it will be off until you switch it on, and every one will have a one-click way to stop it.<br><br>
Your vote is never put in an email. <a href="${url("/you#settings")}" style="color:${FAINT}">Your profile</a> &nbsp;&middot;&nbsp; <a href="${url("/privacy#email")}" style="color:${FAINT}">Privacy</a></td></tr></table>
</td></tr></table></body></html>`;
}

function seatLine(slug: string | null | undefined) {
  const seat = slug ? seatCompare(slug) : null;
  if (!seat) return null;
  const mp = seat.mp;
  const latest = seat.latest;
  const parts = [
    mp ? `${mp.name}${mp.party ? `, ${mp.party}` : ""}` : null,
    latest?.majority != null ? `majority ${latest.majority.toLocaleString("en-GB")} ${latest.label}` : null,
  ].filter(Boolean);
  return { seat, line: parts.join(", ") };
}

/** The next polling days: council by-elections on our calendar, then the scheduled elections. */
function comingUp(now: Date) {
  const byDay = new Map<string, string[]>();
  for (const { ballot, date } of upcomingBallots(now)) {
    byDay.set(date, [...(byDay.get(date) ?? []), ballot.council]);
  }
  const rows: { date: string; label: string; sub: string }[] = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 2)
    .map(([date, councils]) => ({
      date,
      label: councils.length === 1 ? "Council by-election" : `${councils.length} council by-elections`,
      sub: [...new Set(councils)].join(", "),
    }));
  const today = now.toISOString().slice(0, 10);
  const next = upcomingElections.filter((e) => e.certainty === "scheduled" && e.date >= today);
  if (next.length) {
    const date = next[0].date;
    rows.push({ date, label: next.filter((e) => e.date === date).map((e) => e.name).join(", and the "), sub: "" });
  }
  return rows;
}

export function weeklyBriefing(reader: Reader, desk: NewsDesk | null, now = new Date()): Email {
  const subject = "The week in British politics";
  const bars = pollAverage
    .map((entry) => {
      const party = partyBySlug[entry.party];
      return `<tr><td style="padding:6px 0;font:600 15px ${SANS};color:${INK};width:120px">${esc(party?.shortName ?? entry.party)}</td>
<td style="padding:6px 0"><div style="height:12px;border-radius:9px;background:${party?.colour ?? FAINT};width:${Math.round(entry.pct * 3)}%;font-size:0;line-height:0">&nbsp;</div></td>
<td align="right" style="padding:6px 0 6px 10px;font:700 17px ${SERIF};color:${INK};width:52px">${entry.pct.toFixed(1)}</td></tr>`;
    })
    .join("");
  const pollDate = POLL_AVERAGE_SOURCE.date ? day(POLL_AVERAGE_SOURCE.date, { day: "numeric", month: "long", year: "numeric" }) : "";

  // Each event as one headline from each side: the newest on the left (or the
  // centre, where the left did not carry it) and the newest on the right.
  const pairs = (desk?.events ?? [])
    .filter((event) => event.bothSides)
    .slice(0, 3)
    .map((event) => {
      const newest = (lean: string) => event.stories.filter((s) => s.lean === lean).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
      return { left: newest("left") ?? newest("centre"), right: newest("right") };
    });
  const stories = pairs
    .map(({ left, right }) => {
      const line = (label: string, s: typeof left) =>
        s
          ? `<div style="font:14px/1.5 ${SANS};color:${FAINT};margin-top:6px"><b style="color:${INK}">${label}</b> &middot; ${esc(s.outletName)}: <a href="${esc(s.url)}" style="color:${INK}">${esc(s.title)}</a></div>`
          : "";
      return `<tr><td style="border-top:1px solid ${RULE};padding:14px 0">${line(left?.lean === "centre" ? "Centre" : "Left", left)}${line("Right", right)}</td></tr>`;
    })
    .join("");

  const mine = seatLine(reader.seatSlug);
  const seatHtml = mine
    ? `<tr><td class="pad" style="padding:30px 36px 0">${kicker("In your seat")}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px">
<tr><td style="border-top:1px solid ${RULE};padding:14px 0"><a href="${url(`/constituencies/${mine.seat.slug}`)}" style="text-decoration:none"><div style="font:700 18px/1.3 ${SERIF};color:${INK}">${esc(mine.seat.name)} &rarr;</div>
<div style="font:14px/1.5 ${SANS};color:${FAINT};margin-top:3px">${esc(mine.line)}.</div></a></td></tr></table></td></tr>`
    : "";
  const coming = comingUp(now);

  const body = `<tr><td class="pad" style="padding:26px 36px 0">${kicker("The polls")}<div style="font:14px ${SANS};color:${FAINT};margin:6px 0 12px"><a href="${POLL_AVERAGE_SOURCE.url}" style="color:${FAINT}">${esc(POLL_AVERAGE_SOURCE.label)}${pollDate ? `, ${pollDate}` : ""}</a></div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation">${bars}</table></td></tr>
${stories ? `<tr><td class="pad" style="padding:30px 36px 0">${kicker("Both sides this week")}<div style="font:14px ${SANS};color:${FAINT};margin:6px 0 4px">The same story, as each side's papers told it.</div><table width="100%" cellpadding="0" cellspacing="0" role="presentation">${stories}</table></td></tr>` : ""}
${seatHtml}
${coming.length ? `<tr><td class="pad" style="padding:30px 36px 0">${kicker("Coming up")}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px">${coming.map((r) => ROW(esc(r.label), esc(day(r.date)), esc(r.sub))).join("")}</table></td></tr>` : ""}
<tr><td class="pad" style="padding:26px 36px 30px">${button(url("/"), "Open ukpoliticshub")}</td></tr>`;

  const text = [
    "THE WEEK IN BRITISH POLITICS (sample)",
    "",
    `THE POLLS (${POLL_AVERAGE_SOURCE.label}${pollDate ? `, ${pollDate}` : ""})`,
    ...pollAverage.map((e) => `${partyBySlug[e.party]?.shortName ?? e.party} ${e.pct.toFixed(1)}`),
    "",
    ...(pairs.length
      ? ["BOTH SIDES THIS WEEK", ...pairs.flatMap((p) => [p.left, p.right].filter((s) => s != null).map((s) => `${s.outletName}: ${s.title} ${s.url}`)), ""]
      : []),
    ...(mine ? ["IN YOUR SEAT", `${mine.seat.name}: ${mine.line}. ${url(`/constituencies/${mine.seat.slug}`)}`, ""] : []),
    ...(coming.length ? ["COMING UP", ...coming.map((r) => `${day(r.date)}: ${r.label}${r.sub ? ` (${r.sub})` : ""}`), ""] : []),
    url("/"),
  ].join("\n");

  return {
    subject,
    text,
    html: shell({
      subject,
      preview: "The polls, the week's stories from both sides, your seat and what's coming up.",
      sample: "A sample of the weekly briefing, sent because you asked. It isn't switched on yet.",
      kicker: `The weekly briefing · ${day(now.toISOString().slice(0, 10), { weekday: "long", day: "numeric", month: "long" })}`,
      title: subject,
      standfirst: "The polls, the stories both sides are covering, and what's coming up. Every figure links to where it came from.",
      body,
      why: "the weekly briefing",
    }),
  };
}

export function electionReminder(reader: Reader, now = new Date()): Email {
  const mine = seatLine(reader.seatSlug);
  const today = now.toISOString().slice(0, 10);
  const next = upcomingElections.find((e) => e.certainty === "scheduled" && e.date >= today);
  const when = next ? day(next.date, { weekday: "long", day: "numeric", month: "long" }) : null;
  const place = mine?.seat.name ?? "your area";
  const subject = when ? `Polling day is ${when}` : "Before polling day";
  const body = `<tr><td class="pad" style="padding:26px 36px 0">${kicker("What to do, and by when")}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px">
${ROW("Register to vote", "12 working days before", "Five minutes on GOV.UK. Skip it if you're already registered at your address.")}
${ROW("Apply for a postal vote", "11 working days before", "If you can't get to the polling station on the day. The deadline is 5pm.")}
${ROW("Polling day", when ? esc(day(next!.date)) : "", "Polls are open 7am to 10pm. Take photo ID.")}</table></td></tr>
<tr><td class="pad" style="padding:22px 36px 0"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${RAISED};border-radius:14px"><tr><td style="padding:18px 20px">
<div style="font:700 18px ${SERIF};color:${INK}">You'll need photo ID</div><div style="font:15px/1.5 ${SANS};color:${FAINT};margin-top:4px">A passport, a driving licence or another accepted kind. If you have none, the free Voter Authority Certificate covers it.</div></td></tr></table></td></tr>
<tr><td class="pad" style="padding:26px 36px 0">${kicker("Who's standing")}<div style="font:15px/1.5 ${SANS};color:${FAINT};margin:8px 0 0">The council publishes the candidates about four weeks before polling day. The real reminder lists them here, in alphabetical order of surname.</div></td></tr>
<tr><td class="pad" style="padding:24px 36px 10px">${button(url("/elections"), "Every election coming up")}</td></tr>
<tr><td class="pad" style="padding:0 36px 30px">${OUTLINE("https://www.gov.uk/register-to-vote", "Register to vote on GOV.UK")}</td></tr>`;
  const text = [
    `${subject.toUpperCase()} (sample)`,
    next ? `${next.name}: ${next.detail}` : "",
    "",
    "Register to vote: 12 working days before. https://www.gov.uk/register-to-vote",
    "Apply for a postal vote: 11 working days before, by 5pm.",
    "Polling day: polls are open 7am to 10pm. Take photo ID.",
    "",
    url("/elections"),
  ].join("\n");
  return {
    subject,
    text,
    html: shell({
      subject,
      preview: "What to do, and by when, before you vote.",
      sample: `A sample of the election reminder, sent because you asked. We haven't confirmed which councils vote in ${place} that day; the real one goes only when we have.`,
      kicker: `Election reminder · ${place}`,
      title: when ? `Local elections on ${when}` : "Before polling day",
      standfirst: next ? `${next.detail} Here's what you need to do, and by when.` : "Here's what you need to do, and by when.",
      body,
      why: "the election reminder",
    }),
  };
}

export function mpAlert(reader: Reader): Email | null {
  const mine = seatLine(reader.seatSlug);
  if (!mine?.seat.mp) return null;
  const { seat } = mine;
  const mp = seat.mp!;
  const subject = `${seat.name}'s MP`;
  const initials = mp.name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).slice(0, 2).join("") || "MP";
  const face = mp.portrait
    ? `<div style="width:64px;height:64px;border-radius:50%;overflow:hidden;background:${SUNK}"><img src="${url(mp.portrait.file)}" width="64" alt="" style="display:block;width:64px;border:0"></div>`
    : `<div style="width:64px;height:64px;border-radius:50%;background:${INK};text-align:center;font:700 24px/64px ${SERIF};color:#ffffff">${esc(initials)}</div>`;
  const latest = seat.latest;
  const cells = latest
    ? [
        latest.majority != null ? figure(latest.majority.toLocaleString("en-GB"), "majority") : "",
        latest.turnoutPct != null ? figure(`${latest.turnoutPct.toFixed(1)}%`, "turnout") : "",
        latest.second ? figure(latest.second, "came second") : "",
      ].join("")
    : "";
  const body = `<tr><td class="pad" style="padding:26px 36px 0">${kicker("Your MP")}<table cellpadding="0" cellspacing="0" role="presentation" style="margin-top:14px"><tr><td style="padding-right:16px;vertical-align:middle">${face}</td>
<td style="vertical-align:middle"><div style="font:700 24px ${SERIF};color:${INK}">${esc(mp.name)}</div><div style="font:15px ${SANS};color:${FAINT};margin-top:4px">${esc(mp.party ? `${mp.party} MP for ${seat.name}` : `MP for ${seat.name}`)}</div></td></tr></table></td></tr>
${cells ? `<tr><td class="pad" style="padding:18px 36px 0"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${RAISED};border-radius:14px"><tr>${cells}</tr></table><div style="font:12px ${SANS};color:${FAINT};margin-top:8px">Figures ${esc(latest!.label)}.</div></td></tr>` : ""}
<tr><td class="pad" style="padding:24px 36px 30px">${button(url(`/constituencies/${seat.slug}`), "The full result")}</td></tr>`;
  const text = [
    `${subject.toUpperCase()} (sample)`,
    `${mp.name}${mp.party ? `, ${mp.party}` : ""}.`,
    latest ? `${latest.majority != null ? `Majority ${latest.majority.toLocaleString("en-GB")}. ` : ""}${latest.turnoutPct != null ? `Turnout ${latest.turnoutPct.toFixed(1)}%. ` : ""}Figures ${latest.label}.` : "",
    url(`/constituencies/${seat.slug}`),
  ].join("\n");
  return {
    subject,
    text,
    html: shell({
      subject,
      preview: `When ${seat.name}'s MP changes, we'll tell you the same day.`,
      sample: "A sample of the MP alert, sent because you asked. Your MP hasn't changed: this is how it would look, with your seat as it stands.",
      kicker: `Your MP · ${seat.name}`,
      title: subject,
      standfirst: "When your MP changes, at a by-election, by switching party or by standing down, this comes the same day, with what it means for your seat.",
      body,
      why: "the MP alert",
    }),
  };
}
