import { POLICY_AREAS } from "@/data/policy-areas";
import { seatCompare } from "@/lib/seat-compare";
import { SITE_URL } from "@/lib/seo";
import type { PolicyArea } from "@/lib/types";

/**
 * The welcome email: the one email the site sends without being asked, once,
 * when a reader makes an account (George picked design B2, 13 Dec 2026).
 *
 * It is built only from what the reader told us and the site already
 * publishes: their seat (the MP and the latest result, as on Your area) and the
 * issues they picked. Who they would vote for is never put in it (George, 13 Dec
 * 2026). A part the reader skipped becomes a way in instead.
 *
 * Email clients ignore most of the web: so tables, inline styles, no web fonts
 * and no SVG. The London photograph has the mark, the name and its credit drawn
 * into it (public/img/email/welcome-london.jpg), so every client shows them.
 */

export const INK = "#0f1f38";
export const PAPER = "#f5f1e8";
export const RAISED = "#fbf9f4";
export const SUNK = "#ece6d8";
export const RED = "#c8102e";
export const RULE = "rgba(15,31,56,.16)";
export const FAINT = "#5b6577";
export const SERIF = "'Times New Roman',Times,serif";
export const SANS = "-apple-system,BlinkMacSystemFont,'Helvetica Neue',Helvetica,Arial,sans-serif";

const STANDFIRST =
  "Every party, side by side, and every figure linked to where it came from. Here's where to start with what you told us.";

export type WelcomeInput = { seatSlug?: string | null; issues?: string[] | null };

export function esc(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export const url = (path: string) => `${SITE_URL}${path}`;

export function kicker(text: string): string {
  return `<div style="font:700 11px ${SANS};letter-spacing:2px;text-transform:uppercase;color:${RED}">${esc(text)}</div>`;
}

export function button(href: string, label: string): string {
  return `<a href="${href}" style="display:block;text-align:center;background:${INK};color:#ffffff;text-decoration:none;font:700 16px ${SANS};padding:15px;border-radius:99px">${esc(label)}</a>`;
}

export function figure(value: string, label: string): string {
  return `<td width="33%" style="padding:18px;vertical-align:top"><div class="fig" style="font:700 30px ${SERIF};color:${INK}">${esc(value)}</div><div style="font:13px ${SANS};color:${FAINT}">${esc(label)}</div></td>`;
}

type Seat = NonNullable<ReturnType<typeof seatCompare>>;

function seatSection(seat: Seat | null): { html: string; text: string } {
  if (!seat) {
    return {
      html: `<tr><td class="pad" style="padding:30px 36px 0">${kicker("Your MP")}
<div style="font:17px/1.6 ${SANS};color:${INK};margin:10px 0 18px">Put in your postcode and we'll show you your MP and how your seat voted.</div>
${button(url("/constituencies"), "Find your MP")}</td></tr>`,
      text: `YOUR MP\nPut in your postcode and we'll show you your MP and how your seat voted: ${url("/constituencies")}`,
    };
  }

  const mp = seat.mp;
  const who = mp
    ? `<table cellpadding="0" cellspacing="0" style="margin-top:14px"><tr>${
        mp.portrait
          ? `<td style="padding-right:14px;vertical-align:middle"><div style="width:56px;height:56px;border-radius:50%;overflow:hidden;background:${SUNK}"><img src="${url(mp.portrait.file)}" width="56" alt="" style="display:block;width:56px;border:0"></div></td>`
          : ""
      }<td style="vertical-align:middle"><div style="font:700 21px ${SERIF};color:${INK}">${esc(mp.name)}</div><div style="font:14px ${SANS};color:${FAINT};margin-top:2px">${esc(
        mp.party ? `${mp.party} MP for ${seat.name}` : `MP for ${seat.name}`
      )}</div></td></tr></table>`
    : `<div style="font:700 21px ${SERIF};color:${INK};margin-top:10px">${esc(seat.name)}</div>`;

  const latest = seat.latest;
  const cells = latest
    ? [
        latest.majority != null ? figure(latest.majority.toLocaleString("en-GB"), "majority") : "",
        latest.turnoutPct != null ? figure(`${latest.turnoutPct.toFixed(1)}%`, "turnout") : "",
        latest.second ? figure(latest.second, "came second") : "",
      ].join("")
    : "";
  const figures = cells
    ? `<tr><td class="pad" style="padding:18px 36px 0"><table width="100%" cellpadding="0" cellspacing="0" style="background:${RAISED};border-radius:14px"><tr>${cells}</tr></table>
<div style="font:12px ${SANS};color:${FAINT};margin-top:8px">Figures ${esc(latest!.label)}.</div></td></tr>`
    : "";

  const link = url(`/constituencies/${seat.slug}`);
  const lines = [
    "YOUR MP",
    mp ? `${mp.name}, ${mp.party ? `${mp.party} MP` : "MP"} for ${seat.name}` : seat.name,
    latest
      ? [
          latest.majority != null ? `Majority ${latest.majority.toLocaleString("en-GB")}` : null,
          latest.turnoutPct != null ? `turnout ${latest.turnoutPct.toFixed(1)}%` : null,
          latest.second ? `${latest.second} came second` : null,
        ]
          .filter(Boolean)
          .join(", ") + ` (${latest.label}).`
      : null,
    `Open your seat: ${link}`,
  ].filter(Boolean);

  return {
    html: `<tr><td class="pad" style="padding:30px 36px 0">${kicker("Your MP")}${who}</td></tr>${figures}
<tr><td class="pad" style="padding:18px 36px 0">${button(link, "Open your seat")}</td></tr>`,
    text: lines.join("\n"),
  };
}

function issuesSection(ids: PolicyArea[]): { html: string; text: string } {
  const areas = ids.map((id) => POLICY_AREAS.find((area) => area.id === id)).filter((a) => a != null);
  if (!areas.length) {
    return {
      html: `<tr><td class="pad" style="padding:34px 36px 0">${kicker("Where the parties stand")}
<div style="font:15px/1.5 ${SANS};color:${FAINT};margin:8px 0 16px">Every party's position on ten issues, side by side, sourced.</div>
${button(url("/compare"), "Compare the parties")}</td></tr>`,
      text: `WHERE THE PARTIES STAND\nEvery party's position on ten issues, side by side: ${url("/compare")}`,
    };
  }
  const rows = areas
    .map(
      (area) => `<tr><td style="border-top:1px solid ${RULE};padding:15px 0"><a href="${url(`/compare#${area.id}`)}" style="text-decoration:none;display:block"><table width="100%" cellpadding="0" cellspacing="0"><tr>
<td style="font:700 20px/1.25 ${SERIF};color:${INK}">${esc(area.name)}</td><td align="right" style="font:600 14px ${SANS};color:${RED};white-space:nowrap">Every party &rarr;</td></tr></table></a></td></tr>`
    )
    .join("");
  return {
    html: `<tr><td class="pad" style="padding:34px 36px 0">${kicker("What matters to you")}
<div style="font:15px/1.5 ${SANS};color:${FAINT};margin:8px 0 10px">Every party's position on each, side by side, sourced.</div>
<table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>`,
    text: ["WHAT MATTERS TO YOU", ...areas.map((area) => `${area.name}, every party: ${url(`/compare#${area.id}`)}`)].join("\n"),
  };
}

export function welcomeEmail(input: WelcomeInput): { subject: string; html: string; text: string } {
  const seat = input.seatSlug ? seatCompare(input.seatSlug) : null;
  const known = new Set<string>(POLICY_AREAS.map((area) => area.id));
  const issues = (input.issues ?? []).filter((id): id is PolicyArea => known.has(id)).slice(0, 3);

  const yourSeat = seatSection(seat);
  const yourIssues = issuesSection(issues);
  const subject = "Welcome to ukpoliticshub";

  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${subject}</title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}a{color:inherit}img{border:0}
@media (max-width:520px){.pad{padding-left:22px!important;padding-right:22px!important}.big{font-size:36px!important}.fig{font-size:24px!important}}</style></head>
<body style="margin:0;background:${SUNK}">
<div style="display:none;max-height:0;overflow:hidden">${esc(STANDFIRST)}</div>
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:${SUNK}"><tr><td align="center" style="padding:24px 10px">
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%;background:${PAPER};border-radius:18px;overflow:hidden">
<tr><td><a href="${url("/")}"><img src="${url("/img/email/welcome-london.jpg")}" width="600" alt="ukpoliticshub" style="display:block;width:100%;max-width:600px;height:auto;border:0"></a></td></tr>
<tr><td class="pad" style="padding:30px 36px 6px">${kicker("Welcome to ukpoliticshub")}
<div class="big" style="font:700 42px/1.05 ${SERIF};color:${INK};margin:10px 0 14px">You're in.</div>
<div style="font:17px/1.6 ${SANS};color:${INK}">${esc(STANDFIRST)}</div>
<div style="border-top:1px solid ${RULE};margin-top:26px;font-size:0;line-height:0">&nbsp;</div></td></tr>
${yourSeat.html}
${yourIssues.html}
<tr><td style="padding:22px 0 0;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="background:${INK}"><table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr><td class="pad" style="padding:26px 36px">
<div style="font:700 20px ${SERIF};color:#ffffff">Got a question?</div>
<div style="font:15px/1.5 ${SANS};color:rgba(255,255,255,.78);margin:6px 0 14px">Ask in plain English. Answers come from our pages and GOV.UK, with the source.</div>
<a href="${url("/ask")}" style="display:inline-block;background:#ffffff;color:${INK};text-decoration:none;font:700 15px ${SANS};padding:12px 22px;border-radius:99px">Ask a question</a></td></tr></table></td></tr>
</table>
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%"><tr><td class="pad" style="padding:26px 24px 40px;font:13px/1.55 ${SANS};color:${FAINT}">
You're getting this because you made an account on ukpoliticshub.com. It's the only email we send unprompted: after this we write only if you ask, say to reset your password.<br><br>
Your vote is never put in an email. <a href="${url("/you")}" style="color:${FAINT}">Your profile</a> &nbsp;&middot;&nbsp; <a href="${url("/privacy#email")}" style="color:${FAINT}">Privacy</a> &nbsp;&middot;&nbsp; <a href="${url("/you")}" style="color:${FAINT}">Close your account</a></td></tr></table>
</td></tr></table></body></html>`;

  const text = [
    "Welcome to ukpoliticshub. You're in.",
    "",
    STANDFIRST,
    "",
    yourSeat.text,
    "",
    yourIssues.text,
    "",
    `GOT A QUESTION?\nAsk in plain English. Answers come from our pages and GOV.UK, with the source: ${url("/ask")}`,
    "",
    "You're getting this because you made an account on ukpoliticshub.com. It's the only email we send unprompted: after this we write only if you ask, say to reset your password. Your vote is never put in an email.",
    `Your profile, or close your account: ${url("/you")}`,
    `Privacy: ${url("/privacy#email")}`,
  ].join("\n");

  return { subject, html, text };
}
