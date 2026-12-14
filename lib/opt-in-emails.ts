import { upcomingElections } from "@/data/elections";
import { seatCompare } from "@/lib/seat-compare";
import { FAINT, INK, PAPER, RAISED, RULE, SANS, SERIF, SUNK, button, esc, figure, kicker, url } from "@/lib/welcome-email";

/**
 * Two of the three opt-in emails (mockups 67 and 68, George, 13 Dec 2026): a
 * reminder before a vote, and a note when the reader's MP changes. The third,
 * the weekly email, is in lib/weekly-email.ts.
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
