import { ImageResponse } from "next/og";
import { CONSTITUENCIES, getConstituency } from "@/lib/constituencies";
import { personSlug } from "@/lib/portraits";
import { allSeatPhotos, seatPhoto, seatPhotoCredit } from "@/lib/seat-photos";
import { CARD, cardFonts, coverFile, glyphsFor, HeaderPill, INK, markUrl, portraitImage, SANS, SERIF } from "@/lib/og";

/**
 * The picture a seat's link opens with in WhatsApp, iMessage or on X: the
 * seat's own town, its name, and the MP with their majority. The answer to
 * "who is my MP" is on the card itself, so the link is worth sending even to
 * someone who will not tap it.
 */

/* Drawn the first time a link is shared, then kept: building every card up
   front would add hundreds of renders to each deploy for pages most people
   never share. */
export function generateStaticParams() {
  return [];
}
export const revalidate = 86400;

export const size = CARD;
export const contentType = "image/png";
export const alt = "The constituency, its MP and their majority";

/* One font subset for all 650 cards: every seat name and MP name. */
const GLYPHS = glyphsFor(
  ...CONSTITUENCIES.map((seat) => `${seat.name}${seat.mp?.name ?? ""}${seat.mp?.party ?? ""}`),
  ...allSeatPhotos().map((photo) => `Photo: ${seatPhotoCredit(photo)}`),
  "CONSTITUENCY ENGLAND SCOTLAND WALES NORTHERN IRELAND MEMBER OF PARLIAMENT MAJORITY"
);

const fmt = new Intl.NumberFormat("en-GB");

export default async function SeatCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const seat = getConstituency(slug);
  const name = seat?.name ?? "Your constituency";
  const latest = seat?.byElection ?? seat?.election;
  const local = seat ? seatPhoto(seat.slug) : undefined;

  const [mark, fonts, cover, portrait] = await Promise.all([
    markUrl(),
    cardFonts(GLYPHS),
    local ? coverFile(local) : Promise.resolve(null),
    seat?.mp ? portraitImage(personSlug(seat.mp.name), 132, "rgba(255,255,255,0.9)") : Promise.resolve(null),
  ]);

  /* Long names ("Inverness, Skye and West Ross-shire") step down a size. */
  const titleSize = name.length > 34 ? 66 : name.length > 22 ? 80 : 96;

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
          padding: "46px 56px 50px",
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
        {/* Darkened towards the foot, as the page's own hero is. */}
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
          {/* The photograph's licence asks for its credit wherever it goes. */}
          {local ? (
            <div style={{ display: "flex", maxWidth: 420, marginTop: 6, fontSize: 15, color: "rgba(255,255,255,0.72)", textAlign: "right" }}>
              {`Photo: ${seatPhotoCredit(local)}`}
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
            {`${(seat?.nation ?? "UK").toUpperCase()} · CONSTITUENCY`}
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
            {name}
          </div>

          {seat?.mp ? (
            <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 30 }}>
              {portrait}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    display: "flex",
                    fontSize: 16,
                    fontWeight: 600,
                    letterSpacing: 3,
                    color: "rgba(255,255,255,0.7)",
                  }}
                >
                  MEMBER OF PARLIAMENT
                </div>
                <div style={{ display: "flex", marginTop: 4, fontFamily: SERIF, fontWeight: 700, fontSize: 50 }}>
                  {seat.mp.name}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginTop: 6,
                    fontSize: 28,
                    color: "rgba(255,255,255,0.88)",
                  }}
                >
                  {seat.mp.party ? (
                    <div
                      style={{
                        display: "flex",
                        width: 18,
                        height: 18,
                        borderRadius: 18,
                        background: seat.mp.partyColour ?? "transparent",
                        border: "2px solid rgba(255,255,255,0.7)",
                      }}
                    />
                  ) : null}
                  {[
                    seat.mp.party,
                    latest?.majority != null ? `majority ${fmt.format(latest.majority)}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
