import { upcomingElections } from "@/data/elections";
import { seatCompare } from "@/lib/seat-compare";
import { FAINT, INK, PAPER, RAISED, RULE, SANS, SERIF, SUNK, button, esc, kicker, url } from "@/lib/welcome-email";

/**
 * The election reminder (mockup 67, George, 13 Dec 2026), and what every
 * opt-in email shares. The weekly email is in lib/weekly-email.ts and the note
 * when the reader's MP changes in lib/mp-email.ts.
 *
 * Until it is switched on it is sent only as a sample, at the reader's own
 * request (`/api/account/samples`), with a line at the top saying so. It is
 * built from the reader's seat and the site's own published data, never from
 * who the reader would vote for, and a figure appears only where the site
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
You're getting this sample because you asked for one on your profile. When ${esc(o.why)} starts, every one will have a link that stops it.<br><br>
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

/**
 * What to take, which depends on where you vote. Photo ID is asked for at
 * council elections in England and at every election in Northern Ireland, but
 * not at council elections in Scotland or Wales.
 */
function photoId(nation?: string | null) {
  const card = "If you have none, the free Voter Authority Certificate covers it.";
  if (nation === "Scotland" || nation === "Wales")
    return { row: "", title: "You don't need photo ID", note: `It isn't asked for at council elections in ${nation}. It is at general elections.` };
  if (nation === "Northern Ireland")
    return { row: " Take photo ID.", title: "You'll need photo ID", note: "A passport, a driving licence or another accepted kind. If you have none, the free Electoral Identity Card covers it." };
  if (nation === "England")
    return { row: " Take photo ID.", title: "You'll need photo ID", note: `A passport, a driving licence or another accepted kind. ${card}` };
  return { row: "", title: "You may need photo ID", note: `It's needed in England and Northern Ireland, but not at council elections in Scotland or Wales. ${card}` };
}

export function electionReminder(reader: Reader, now = new Date()): Email {
  const mine = seatLine(reader.seatSlug);
  const today = now.toISOString().slice(0, 10);
  const next = upcomingElections.find((e) => e.certainty === "scheduled" && e.date >= today);
  const when = next ? day(next.date, { weekday: "long", day: "numeric", month: "long" }) : null;
  const place = mine?.seat.name ?? "your area";
  const id = photoId(mine?.seat.nation);
  const subject = when ? `Polling day is ${when}` : "Before polling day";
  const body = `<tr><td class="pad" style="padding:26px 36px 0">${kicker("What to do, and by when")}<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:10px">
${ROW("Register to vote", "12 working days before", "Five minutes on GOV.UK. Skip it if you're already registered at your address.")}
${ROW("Apply for a postal vote", "11 working days before", "If you can't get to the polling station on the day. The deadline is 5pm.")}
${ROW("Polling day", when ? esc(day(next!.date)) : "", `Polls are open 7am to 10pm.${id.row}`)}</table></td></tr>
<tr><td class="pad" style="padding:22px 36px 0"><table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${RAISED};border-radius:14px"><tr><td style="padding:18px 20px">
<div style="font:700 18px ${SERIF};color:${INK}">${id.title}</div><div style="font:15px/1.5 ${SANS};color:${FAINT};margin-top:4px">${id.note}</div></td></tr></table></td></tr>
<tr><td class="pad" style="padding:26px 36px 0">${kicker("Who's standing")}<div style="font:15px/1.5 ${SANS};color:${FAINT};margin:8px 0 0">The council publishes the candidates about four weeks before polling day. The real reminder lists them here, in alphabetical order of surname.</div></td></tr>
<tr><td class="pad" style="padding:24px 36px 10px">${button(url("/elections"), "Every election coming up")}</td></tr>
<tr><td class="pad" style="padding:0 36px 30px">${OUTLINE("https://www.gov.uk/register-to-vote", "Register to vote on GOV.UK")}</td></tr>`;
  const text = [
    `${subject.toUpperCase()} (sample)`,
    next ? `${next.name}: ${next.detail}` : "",
    "",
    "Register to vote: 12 working days before. https://www.gov.uk/register-to-vote",
    "Apply for a postal vote: 11 working days before, by 5pm.",
    `Polling day: polls are open 7am to 10pm. ${id.title}.`,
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
