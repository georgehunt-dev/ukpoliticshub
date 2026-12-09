import { ImageResponse } from "next/og";
import { getParty } from "@/data/parties";
import { allBallots, type Ballot, getBallot, hasVotes, shortParty, wasUnopposed } from "@/lib/byelections";
import { allCouncilPhotos, councilCredit } from "@/lib/council-photos";
import { photoForBallot } from "@/lib/local";
import { allSeatPhotos, seatPhotoCredit } from "@/lib/seat-photos";
import { CARD, cardFonts, coverFile, coverPhoto, focusOf, glyphsFor, HeaderPill, INK, markUrl, SANS, SERIF } from "@/lib/og";

/**
 * The picture a by-election link opens with: the ward, the council, polling
 * day and the names on the ballot paper, or once the count is in, who won and
 * every candidate's votes. Most of these links travel in local WhatsApp
 * groups, where the card is all most people read.
 */

/* Drawn the first time a link is shared, then kept: building every card up
   front would add hundreds of renders to each deploy for pages most people
   never share. */
export function generateStaticParams() {
  return [];
}
export const revalidate = 3600;

export const size = CARD;
export const contentType = "image/png";
export const alt = "The by-election: ward, council, polling day and candidates";

/* One font subset for every by-election card. */
const GLYPHS = glyphsFor(
  ...allBallots().map(
    ({ ballot }) => `${ballot.ward}${ballot.council}${ballot.candidates.map((c) => c.name + c.party).join("")}`
  ),
  ...allCouncilPhotos().map((photo) => `Photo: ${councilCredit(photo)}`),
  ...allSeatPhotos().map((photo) => `Photo: ${seatPhotoCredit(photo)}`),
  "COUNCIL BY-ELECTION Monday Tuesday Wednesday Thursday Friday Saturday Sunday January February March April May June July August September October November December candidates and more Elected unopposed won by votes councillors elected Conservative Labour Co-op Lib Dem Green SNP"
);

const fmt = new Intl.NumberFormat("en-GB");

/** "Reform UK won by 91 votes", or as much of that as the count supports. */
function outcome(ballot: Ballot): string | null {
  const result = ballot.result;
  if (!result) return null;
  if (wasUnopposed(ballot)) return "Elected unopposed";
  const elected = result.counts?.filter((count) => count.elected) ?? [];
  if (elected.length > 1) return `${elected.length} councillors elected`;
  const party = shortParty(result.party);
  return result.majority != null
    ? `${party} won by ${fmt.format(result.majority)} ${result.majority === 1 ? "vote" : "votes"}`
    : `${party} won`;
}

function longDay(date: string): string {
  /* Built by hand: some runtimes put a comma after the weekday. */
  const day = new Date(`${date}T12:00:00Z`);
  const weekday = day.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const rest = day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return `${weekday} ${rest}`;
}

const SHOWN = 6;

export default async function ByElectionCard({ params }: { params: Promise<{ ballot: string }> }) {
  const { ballot: slug } = await params;
  const entry = getBallot(slug);
  const ballot = entry?.ballot;
  const picture = ballot ? photoForBallot(ballot) : null;

  const [mark, fonts, cover] = await Promise.all([
    markUrl(),
    cardFonts(GLYPHS),
    picture
      ? coverFile(picture.photo, focusOf(picture.kind === "council" ? picture.photo.position : undefined))
      : coverPhoto("england", { x: 0.5, y: 0.55 }),
  ]);
  const credit = picture
    ? picture.kind === "council"
      ? councilCredit(picture.photo)
      : seatPhotoCredit(picture.photo)
    : cover && "credit" in cover
      ? cover.credit
      : null;

  const ward = ballot?.ward ?? "Council by-election";
  const titleSize = ward.length > 30 ? 60 : ward.length > 18 ? 74 : 88;
  const candidates = ballot?.candidates ?? [];
  /* After the count, the list is the count: most votes first, with each
     candidate's votes where they were recorded. */
  const counted = ballot?.result ? hasVotes(ballot.result) : false;
  const lines =
    ballot?.result?.counts?.map((count) => ({ ...count })) ??
    candidates.map((candidate) => ({
      ...candidate,
      votes: null as number | null,
      elected: ballot?.result?.winner === candidate.name,
    }));
  const said = ballot ? outcome(ballot) : null;

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          width: "100%",
          height: "100%",
          padding: "46px 56px 48px",
          color: "#fff",
          fontFamily: SANS,
          backgroundColor: INK,
        }}
      >
        {cover ? (
          <img
            src={cover.src}
            alt=""
            width={cover.width}
            height={cover.height}
            style={{ position: "absolute", left: cover.left, top: cover.top }}
          />
        ) : null}
        {/* Two scrims, as the site's heroes have: darker towards the foot,
            and towards the left where the words are, so the type holds on
            a busy picture (a town from the air, a count hall). */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage: `linear-gradient(180deg, rgba(8,16,32,0.3) 0%, rgba(8,16,32,0.55) 45%, rgba(8,16,32,0.94) 100%)`,
          }}
        />
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage: "linear-gradient(90deg, rgba(8,16,32,0.55) 0%, rgba(8,16,32,0.2) 60%, rgba(8,16,32,0) 100%)",
          }}
        />

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <HeaderPill mark={mark} />
          {credit ? (
            <div style={{ display: "flex", maxWidth: 420, marginTop: 6, fontSize: 15, color: "rgba(255,255,255,0.72)" }}>
              {`Photo: ${credit}`}
            </div>
          ) : null}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: 3.6,
              color: "rgba(255,255,255,0.78)",
            }}
          >
            {`COUNCIL BY-ELECTION · ${(ballot?.council ?? "").toUpperCase()}`}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 8,
              fontFamily: SERIF,
              fontWeight: 700,
              fontSize: titleSize,
              lineHeight: 1,
              letterSpacing: -2,
            }}
          >
            {ward}
          </div>
          {entry ? (
            <div style={{ display: "flex", marginTop: 14, fontSize: 30, color: "rgba(255,255,255,0.9)" }}>
              {said ? `${longDay(entry.date)} · ${said}` : `${longDay(entry.date)} · ${candidates.length} candidates`}
            </div>
          ) : null}

          {/* The ballot paper, as names. */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 30px", marginTop: 26, maxWidth: 1080 }}>
            {lines.slice(0, SHOWN).map((candidate) => {
              const party = candidate.partySlug ? getParty(candidate.partySlug) : undefined;
              const won = candidate.elected;
              return (
                <div key={candidate.name} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24 }}>
                  <div
                    style={{
                      display: "flex",
                      width: 14,
                      height: 14,
                      borderRadius: 14,
                      background: party?.colour ?? "rgba(255,255,255,0.35)",
                      border: "2px solid rgba(255,255,255,0.6)",
                    }}
                  />
                  <div style={{ display: "flex", fontWeight: won ? 600 : 400 }}>
                    {won ? `${candidate.name} · Elected` : candidate.name}
                  </div>
                  {counted && candidate.votes != null ? (
                    <div style={{ display: "flex", color: "rgba(255,255,255,0.7)" }}>{fmt.format(candidate.votes)}</div>
                  ) : null}
                </div>
              );
            })}
            {lines.length > SHOWN ? (
              <div style={{ display: "flex", fontSize: 24, color: "rgba(255,255,255,0.7)" }}>
                {`and ${lines.length - SHOWN} more`}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
