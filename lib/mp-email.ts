import { upcomingElections } from "@/data/elections";
import history from "@/data/generated/mp-history.json";
import { partyBySlug } from "@/data/parties";
import { getConstituency, type Candidate, type Constituency, type ElectionResult } from "@/lib/constituencies";
import { emailImage } from "@/lib/email-image";
import { CARD, MIST, creditLine, emailPage, monogram, small, table, wide, type Credit } from "@/lib/email-page";
import type { Email, Reader } from "@/lib/opt-in-emails";
import { getPortrait, personSlug } from "@/lib/portraits";
import { seatPhoto } from "@/lib/seat-photos";
import type { PartySlug } from "@/lib/types";
import { FAINT, INK, PAPER, RAISED, SANS, SERIF, button, esc, kicker, url } from "@/lib/welcome-email";

/**
 * "When your MP changes" (George, 14 Dec 2026): the reader's seat as a front
 * page. After a vote it carries how the vote moved and who to ask for help;
 * when an MP changes party, what that means and a picture of the seat.
 *
 * It is not switched on. Until it is, a reader sees it only as a sample they
 * asked for, built from the last thing that really happened in their seat and
 * marked as a sample in the subject, at the top and at the foot.
 *
 * Every figure is Parliament's: the results in constituency-detail.json, and
 * the earlier shares and each MP's history in mp-history.json
 * (scripts/fetch-mp-history.mjs). Nothing in it is worked out about the reader.
 */

type History = {
  memberId: number;
  was: (number | null)[];
  gainFrom?: string;
  /** "moved" sat for another seat until the election, which is often this one under an older name. */
  standing: string;
  since: number;
  switched?: PartyChange;
};
const histories = history.seats as Record<string, History>;

/** `to` is null when an MP has said they have left and nobody has said where they will sit. */
export type PartyChange = { from: string; to: string | null; date: string };

type Naming = { label: string; the: string; plural?: boolean; colour?: string };
const ours = (slug: PartySlug) => ({ label: partyBySlug[slug].shortName, colour: partyBySlug[slug].colour });

/** Parliament's party names, as a label beside a bar and as they read in a sentence. */
const PARTIES: Record<string, Naming> = {
  Labour: { ...ours("labour"), the: "Labour" },
  Conservative: { ...ours("conservative"), the: "the Conservatives", plural: true },
  "Liberal Democrat": { ...ours("liberal-democrats"), the: "the Liberal Democrats", plural: true },
  "Reform UK": { ...ours("reform"), the: "Reform UK" },
  "Green Party": { ...ours("green"), the: "the Green Party" },
  "Scottish Green Party": { ...ours("green"), the: "the Scottish Green Party" },
  "Green Party Northern Ireland": { ...ours("green"), the: "the Green Party" },
  "Restore Britain": { ...ours("restore-britain"), the: "Restore Britain" },
  // Parliament's own yellow cannot be seen on cream.
  "Scottish National Party": { label: "SNP", the: "the SNP", colour: "#e6b800" },
  "Democratic Unionist Party": { label: "DUP", the: "the DUP" },
  "Ulster Unionist Party": { label: "UUP", the: "the UUP" },
  "Social Democratic & Labour Party": { label: "SDLP", the: "the SDLP" },
  "Traditional Unionist Voice": { label: "TUV", the: "the TUV" },
  Alliance: { label: "Alliance", the: "the Alliance Party" },
  "Workers Party of Britain": { label: "Workers Party", the: "the Workers Party" },
  "People Before Profit Alliance": { label: "People Before Profit", the: "People Before Profit" },
  "Social Democratic Party": { label: "SDP", the: "the SDP" },
  "UK Independence Party": { label: "UKIP", the: "UKIP" },
  "Your Party": { label: "Your Party", the: "Your Party" },
  Speaker: { label: "Speaker", the: "the Speaker" },
};
const INDEPENDENT = "Independent";

const plain = (party: string) => party.replace(/ \(Co-op\)$/, "");
function naming(party: string): Naming {
  const name = plain(party);
  return PARTIES[name] ?? { label: name.replace(/ Party$/, ""), the: /(Party|Network|Independents|Coalition)$/.test(name) ? `the ${name.replace(/^The /, "")}` : name };
}

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const count = (n: number) => n.toLocaleString("en-GB");
const votes = (n: number) => `${count(n)} vote${n === 1 ? "" : "s"}`;
/** Some results give "Surname, First name". */
const inOrder = (name: string) => name.replace(/^([^,]+), (.+)$/, "$2 $1");

const noon = (date: string) => new Date(`${date}T12:00:00Z`);
const dated = (date: string, opts: Intl.DateTimeFormatOptions) => noon(date).toLocaleDateString("en-GB", { ...opts, timeZone: "Europe/London" });
const nextDay = (date: string) => new Date(noon(date).getTime() + 86_400_000).toISOString().slice(0, 10);

/** The Speaker stands as the Speaker, though the results list no party. */
const partyOf = (seat: Constituency, candidate: Candidate) =>
  seat.mp?.party === "Speaker" && personSlug(candidate.name) === personSlug(seat.mp.name) ? "Speaker" : plain(candidate.party);

type Bar = { party: string; name: string; was: number | null; now: number; colour: string };

/** Each party's share last time beside this time: four parties after a by-election, five after a general election. */
function bars(seat: Constituency, result: ElectionResult, past: History): Bar[] {
  const share = (c: Candidate, r: ElectionResult) => (c.votes / r.totalVotes) * 100;
  const before = result.isGeneralElection ? null : seat.election;
  const all = result.candidates.map((c, i) => {
    const party = partyOf(seat, c);
    const then = party === INDEPENDENT ? undefined : before?.candidates.find((b) => partyOf(seat, b) === party);
    return {
      party,
      name: inOrder(c.name),
      was: before ? (then ? share(then, before) : null) : (past.was[i] ?? null),
      now: share(c, result),
      colour: naming(party).colour ?? c.colour ?? FAINT,
    };
  });
  const shown = all.slice(0, before ? 4 : 5);
  const held = before && all.find((b) => b.party === partyOf(seat, before.candidates[0]));
  return held && !shown.includes(held) ? [...shown, held] : shown;
}

function result(seat: Constituency, past: History) {
  const latest = seat.byElection ?? seat.election;
  if (!seat.mp || !latest?.date || latest.majority == null || latest.turnoutPct == null || latest.candidates.length < 2) return null;
  const [first, second] = latest.candidates;
  const won = partyOf(seat, first);
  const lost = partyOf(seat, second);
  const before = seat.byElection ? (seat.election ? partyOf(seat, seat.election.candidates[0]) : null) : past.gainFrom ? plain(past.gainFrom) : won;
  const gain = before != null && before !== won;
  const { the, plural } = naming(won);
  const who = displayName(seat.mp.name);
  const ahead = `with ${count(latest.majority)} more vote${latest.majority === 1 ? "" : "s"}`;
  const runner = lost === INDEPENDENT ? `${inOrder(second.name)}, an independent` : naming(lost).the;
  const from = gain ? `the seat from ${before === INDEPENDENT ? "an independent" : naming(before).the}` : "the seat";
  const lede =
    won === INDEPENDENT
      ? `${who} ${gain ? "takes" : "holds"} ${from} as an independent, ${ahead}${gain && before === lost ? "" : ` than ${runner}`}.`
      : `${capital(the)} ${gain ? "take" : "hold"}${plural ? "" : "s"} ${from}, ${ahead}${gain && before === lost ? "" : ` than ${runner}`}.`;
  return { latest, date: latest.date, majority: latest.majority, turnout: latest.turnoutPct, winner: first, won, gain, lede };
}

/** Parliament shows a few MPs as Mr, Mrs or Ms; a headline does without. */
const displayName = (name: string) => name.replace(/^(Mr|Mrs|Ms|Miss) /, "");

const LAPTOP = (text: string) => `<span class="lap">${text}</span>`;
const spacer = (height: number) => `<div style="height:${height}px;font-size:0;line-height:0">&nbsp;</div>`;

/** "your MP", "Your Party", "by-election" and a short double-barrelled name stay on one line; a long one may break at its hyphen. */
const unbroken = (text: string) =>
  text
    .replace(/\b(?:Your Party|your MP|Reform UK)\b/g, (pair) => pair.replace(" ", "\u00a0"))
    .split(" ")
    .map((word) => (word.includes("-") && word.length <= 13 ? `<span style="white-space:nowrap">${esc(word)}</span>` : esc(word)))
    .join(" ");

/** The front page: the seat as the paper's name, the MP's photograph, and three figures underneath. */
function frontPage(o: { seat: string; strap: string; date: string; headline: string; lede: string; mp: string; figures: [string, string][]; big: boolean }, credits: Credit[]): string {
  const portrait = getPortrait(personSlug(o.mp));
  if (portrait) credits.push(portrait);
  const name = esc(displayName(o.mp));
  const size = o.big && !o.headline.split(/[ -]/).some((word) => word.length > 11) ? 46 : 37;
  // Email has no way to crop one picture twice, so a phone has its own, wide, above the words.
  const tall = portrait
    ? `<img src="${esc(emailImage(portrait.file, "portrait", "50% 12%"))}" width="200" height="262" alt="${name}" style="display:block;width:200px;height:262px;border:0;border-radius:12px">`
    : monogram(displayName(o.mp), 120);
  const across = portrait
    ? `<!--[if !mso]><!--><div class="onphone" style="display:none;max-height:0;overflow:hidden"><img src="${esc(emailImage(portrait.file, "portraitWide", "50% 12%"))}" width="100%" alt="${name}" style="display:block;width:100%;height:auto;border:0;border-radius:10px"></div><!--<![endif]-->`
    : "";
  const paper = table(
    `<tr><td class="paper" style="padding:20px 24px 26px"><div class="mast" style="text-align:center;font:700 38px/1.05 ${SERIF};letter-spacing:-.01em;color:${INK}">${esc(o.seat)}</div>
<div style="height:2px;background:${INK};margin:11px 0;font-size:0;line-height:0">&nbsp;</div>
${table(`<tr><td style="font:400 13px/1.5 ${SANS};color:${FAINT}">${esc(o.strap)}</td><td align="right" style="font:400 13px/1.5 ${SANS};color:${FAINT};white-space:nowrap;padding-left:10px">${esc(o.date)}</td></tr>`)}
<div style="height:1px;background:${INK};margin-top:11px;font-size:0;line-height:0">&nbsp;</div>
${across}
${table(`<tr><td valign="middle" class="words" style="padding-top:20px"><div class="splash" style="font:700 ${size}px/1.04 ${SERIF};letter-spacing:-.012em;color:${INK}">${unbroken(o.headline)}</div><div class="lede" style="font:400 18px/1.45 ${SANS};color:${INK};margin-top:14px">${unbroken(o.lede)}</div></td>
<td width="${portrait ? 200 : 120}" valign="middle" class="shot" style="padding:20px 0 0 18px">${tall}</td></tr>`)}</td></tr>`,
    ` bgcolor="${PAPER}" style="background:${PAPER};border-radius:12px"`
  );
  const cells = o.figures
    .map(([value, label]) => `<td width="33%" valign="top" style="width:33%;padding:0 8px"><div class="fig" style="font:700 34px/1 ${SERIF};color:#ffffff">${esc(value)}</div><div style="font:400 13px/1.5 ${SANS};color:${MIST};margin-top:3px">${esc(label)}</div></td>`)
    .join("");
  return `<tr><td class="edge" style="padding:0 18px">${table(`<tr><td class="card" style="padding:18px 18px 26px">${paper}${spacer(22)}${table(`<tr>${cells}</tr>`)}</td></tr>`, ` bgcolor="${INK}" style="background:${INK};border-radius:${CARD}px"`)}</td></tr>`;
}

/** How the vote moved, set like the weekly email's polls: last time thin and grey, this time in the party's colour. */
function votesHtml(rows: Bar[], note: string, last: string): string {
  const top = Math.max(...rows.flatMap((r) => [r.was ?? 0, r.now])) + 1.2;
  const bar = (share: number, colour: string, height: number, style: string) =>
    table(`<tr><td width="${((share / top) * 80).toFixed(1)}%" valign="middle" style="width:${((share / top) * 80).toFixed(1)}%"><div style="height:${height}px;min-width:6px;border-radius:9px;background:${colour};font-size:0;line-height:0">&nbsp;</div></td>
<td valign="middle" style="padding-left:10px;white-space:nowrap;${style}">${share.toFixed(1)}%</td></tr>`);
  const line = (r: Bar, i: number) => {
    const { label } = naming(r.party);
    const none = r.party === INDEPENDENT ? `${esc(r.name)}, not compared with ${last}` : `No candidate in ${last}`;
    return `<tr><td width="110" valign="middle" class="party" style="width:110px;padding:${i ? 16 : 0}px 8px 0 0;font:600 15px/1.4 ${SANS};color:${INK}">${label === "Conservative" ? `${LAPTOP("Conservative")}<!--[if !mso]><!--><span class="short" style="display:none">Cons</span><!--<![endif]-->` : esc(label)}</td>
<td valign="middle" style="padding-top:${i ? 16 : 0}px">${r.was != null ? bar(r.was, "#c9c5bb", 7, `font:400 14px/1.45 ${SANS};color:${FAINT}`) : small(none)}
${bar(r.now, r.colour, 12, `font:700 18px/1.3 ${SERIF};color:${INK}`)}</td></tr>`;
  };
  return `<tr><td class="pad" style="padding:38px 36px 0"><div class="title" style="font:700 24px/1.16 ${SERIF};color:${INK}">How the vote moved</div>${small(esc(note), "margin:4px 0 16px")}${table(rows.map(line).join(""))}</td></tr>`;
}

const PHONE =
  ".note{padding:4px 22px 12px!important}.paper{padding:16px 16px 20px!important}.card{padding:10px 10px 22px!important}.mast{font-size:28px!important}.onphone{display:block!important;max-height:none!important;padding-top:14px!important}.shot{display:none!important}.words{padding-top:14px!important}.splash{font-size:37px!important}.lede{font-size:17px!important;margin-top:10px!important}.title{font-size:22px!important}.party{width:84px!important}.lap{display:none!important}.short{display:inline!important}.pad.help{padding-top:26px!important}.point{font-size:22px!important}";

/** A real send, with the reader's own stop link. */
export type Send = { stop: string };

/**
 * Null when there is no seat, or nothing to say about it. `change` is a party
 * change from whatever raised the alert; without one the email is about the
 * seat's latest result. Without `send` it is a sample, and then an MP who has
 * changed party since they were elected is shown that instead.
 */
export function mpAlert(reader: Reader, now = new Date(), change?: PartyChange, send?: Send): Email | null {
  const seat = reader.seatSlug ? getConstituency(reader.seatSlug) : undefined;
  const past = seat && histories[seat.slug];
  if (!seat?.mp || !past) return null;
  const outcome = result(seat, past);
  if (!outcome) return null;

  const mp = displayName(seat.mp.name);
  // The history belongs to one MP: after a new one arrives it says nothing until it is fetched again.
  const known = past.memberId === seat.mp.memberId;
  const party = change ?? (!send && known ? past.switched : undefined);
  const date = party?.date ?? nextDay(outcome.date);
  const year = date.slice(0, 4) === String(now.getFullYear()) ? {} : ({ year: "numeric" } as const);
  const shortDate = dated(date, { day: "numeric", month: "long", ...year });
  const weekday = dated(date, { weekday: "long" });
  const credits: Credit[] = [];
  const link = url(`/constituencies/${seat.slug}`);
  const wonIn = outcome.date.slice(0, 4);
  const deadline = upcomingElections.find((e) => e.certainty === "deadline");
  const nextVote = deadline ? `is due by ${dated(deadline.date, { month: "long", year: "numeric" })}` : "has no date yet";

  const said = party ? partyCopy(party) : electionCopy(outcome);
  function partyCopy({ from, to }: PartyChange) {
    const title =
      to === INDEPENDENT ? `${mp} now sits as an independent` : to && from === INDEPENDENT ? `${mp} has joined ${naming(to).the}` : `${mp} has left ${naming(from).the}`;
    const now = to && to !== INDEPENDENT && from !== INDEPENDENT ? `${mp} now sits with ${naming(to).the}. ` : "";
    const means =
      `The next vote is the general election. It ${nextVote}. ` +
      (outcome!.won === INDEPENDENT
        ? `In ${wonIn} ${mp} won the seat as an independent, by ${votes(outcome!.majority)}.`
        : `In ${wonIn} the seat was won for ${naming(outcome!.won).the} by ${votes(outcome!.majority)}.`);
    return {
      subject: title,
      title,
      strap: "Change of party",
      preview: `Still your MP in ${seat!.name}. What it means for you.`,
      lede: `${now}Your MP stays the same. No by-election has to be held when an MP changes party.`,
      figures: [
        ...(known ? [[String(past!.since), "first elected"]] : []),
        [count(outcome!.majority), `majority in ${wonIn}`],
        [`${outcome!.turnout.toFixed(1)}%`, `turnout in ${wonIn}`],
      ] as [string, string][],
      means,
    };
  }
  function electionCopy(o: NonNullable<ReturnType<typeof result>>) {
    const standing = known ? past!.standing : "moved";
    const title = `${mp} is ${standing === "new" ? "your new MP" : standing === "same" ? "still your MP" : "your MP"}`;
    const called = o.won === INDEPENDENT ? "an independent" : o.won === "Speaker" ? "the Speaker" : o.won;
    return {
      subject: standing === "new" ? `${seat!.name} has a new MP` : title,
      title,
      strap: o.latest.isGeneralElection ? "General election result" : "By-election result",
      preview: `${standing === "same" && !o.gain && !["an independent", "the Speaker"].includes(called) ? `${seat!.name} stays ${called}, by ${votes(o.majority)}` : `${mp}, ${called}, won by ${votes(o.majority)}`}. What it means for you.`,
      lede: o.lede,
      figures: [
        [count(o.majority), `vote${o.majority === 1 ? "" : "s"} ahead`],
        [count(o.winner.votes), "votes won"],
        [`${o.turnout.toFixed(1)}%`, "turnout"],
      ] as [string, string][],
      means: null,
    };
  }

  const subject = send ? said.subject : `Sample: ${said.subject}`;
  const front = frontPage({ seat: seat.name, strap: said.strap, date: `${weekday} ${shortDate}`, headline: said.title, lede: said.lede, mp: seat.mp.name, figures: said.figures, big: Boolean(party) }, credits);

  const rows = party ? [] : bars(seat, outcome.latest, past);
  const general = outcome.latest.isGeneralElection;
  const reformThen = general && rows.some((r) => r.party === "Reform UK" && r.was != null);
  const note = general
    ? `Share of the vote in 2019, then in ${wonIn}. The 2019 shares are estimates for today's boundaries.${reformThen ? " Reform UK was then the Brexit Party." : ""}`
    : "Share of the vote at the 2024 general election, then at this by-election.";
  const help = `An MP works for everyone in the seat, however they voted. The next general election ${nextVote}.`;
  const contact = `https://members.parliament.uk/member/${seat.mp.memberId}/contact`;

  const photo = party ? seatPhoto(seat.slug) : undefined;
  if (photo) credits.push(photo);
  const middle = party
    ? `<tr><td class="pad" style="padding:38px 36px 0">${kicker("What it means for you")}<div class="point" style="font:700 25px/1.16 ${SERIF};color:${INK};margin-top:6px">You still have the same MP</div>
<div style="font:400 17px/1.5 ${SANS};color:${FAINT};margin-top:6px">${esc(said.means!)}</div>
${photo ? `${spacer(16)}<a href="${link}">${wide(emailImage(photo.file, "place"), photo.shows, 245)}</a>${small(esc(photo.shows === seat.name ? seat.name : `${photo.shows}, in ${seat.name}`), "font-size:13px;margin-top:8px")}` : ""}</td></tr>`
    : `${votesHtml(rows, note, general ? "2019" : "2024")}
<tr><td class="pad help" style="padding:32px 36px 0">${table(`<tr><td style="padding:18px 20px"><a href="${contact}" style="font:700 18px/1.25 ${SERIF};color:${INK}">Need help? Ask ${esc(mp)}</a>${small(esc(help), "margin-top:4px")}</td></tr>`, ` bgcolor="${RAISED}" style="background:${RAISED};border-radius:14px"`)}</td></tr>`;

  const last = party ? "the last time your MP changed party" : "your seat's last result";
  const sample = send ? "" : `<tr><td class="note" style="padding:2px 36px 14px;text-align:center;font:400 14px/1.45 ${SANS};color:${FAINT}"><b style="color:${INK}">This is a sample.</b> Nothing has just changed: it shows ${last}.</td></tr>\n`;
  const pictures = creditLine(credits);
  const faint = (path: string, label: string) => `<a href="${url(path)}" style="color:${FAINT}">${label}</a>`;

  const html = emailPage({
    subject,
    preview: send ? said.preview : `A sample, showing ${last}.`,
    phone: PHONE,
    date: `${LAPTOP(`${weekday} `)}${shortDate}`,
    body: `${sample}${front}
${middle}
<tr><td class="pad" style="padding:32px 36px 0">${button(link, `See ${seat.name} in full`)}</td></tr><tr><td style="height:36px;font-size:0;line-height:0">&nbsp;</td></tr>`,
    foot: `${
      send
        ? `You're getting this because ${esc(seat.name)} is your seat. <a href="${esc(send.stop)}" style="color:${INK};font-weight:700">Stop these emails</a>`
        : `<b style="color:${INK}">This is a sample, sent because you asked for one.</b> These emails haven't started yet. When they do, every one will have a link that stops them.`
    }<br><br>
Your vote is never put in an email. ${faint("/you#settings", "Your profile")} &nbsp;&middot;&nbsp; ${faint("/privacy#email", "Privacy")}<br><br>
Votes: UK Parliament and the House of Commons Library.${pictures ? ` Picture${credits.length > 1 ? "s" : ""}, cropped: ${esc(pictures)}.` : ""} ${faint("/colophon", "Every credit")}`,
  });

  const text = [
    `${said.title.toUpperCase()}${send ? "" : " (sample)"}`,
    `${seat.name}. ${said.strap}, ${shortDate}.`,
    ...(send ? [] : [`This is a sample. Nothing has just changed: it shows ${last}.`]),
    "",
    said.lede,
    said.figures.map(([value, label]) => `${value} ${label}`).join(", ") + ".",
    "",
    ...(party
      ? ["You still have the same MP. " + said.means]
      : [
          `HOW THE VOTE MOVED. ${note}`,
          ...rows.map((r) => `${naming(r.party).label}${r.party === INDEPENDENT ? ` (${r.name})` : ""}: ${r.was != null ? `${r.was.toFixed(1)}%, then ` : ""}${r.now.toFixed(1)}%`),
          "",
          `Need help? Ask ${mp}: ${contact}`,
          help,
        ]),
    "",
    `See ${seat.name} in full: ${link}`,
    ...(send ? [`Stop these emails: ${send.stop}`] : []),
    `Your profile: ${url("/you#settings")}`,
  ].join("\n");

  return { subject, html, text };
}
