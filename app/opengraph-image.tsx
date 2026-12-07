import { ImageResponse } from "next/og";
import { partyBySlug } from "@/data/parties";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
import { onDark } from "@/lib/colour";
import {
  CARD,
  DEEP,
  HeaderPill,
  SANS,
  SERIF,
  cardFonts,
  coverPhoto,
  longDate,
  markUrl,
  portraitImage,
} from "@/lib/og";

/**
 * The card shown when the site is shared in a message or on social media,
 * drawn as the front page's first screen is: the door of No. 10, the site's
 * one line, and the Race for No. 10 on its pane of glass, with the source and
 * the date of the average printed under it as they are on the page.
 *
 * Built with the site, so the standings are those of the last deploy (the
 * daily poll refresh is a deploy). A card cached by a platform can be older
 * than that, which is why the date is on it.
 */
export const size = CARD;
export const contentType = "image/png";
export const alt =
  "ukpoliticshub: All In One Hub For British Politics, From Both Sides, with the Race for No. 10 polling average";

const HEADLINE = "All In One Hub For British Politics, From Both Sides.";
const SUBLINE = "The polls, your MP and every election ahead. Sourced and dated.";
const KICKER = "The Race for No.10";
const SOURCE = `${POLL_AVERAGE_SOURCE.label}, ${longDate(POLL_AVERAGE_AS_OF)}`;
const NOT_AFFILIATED = "Not affiliated with any political party";
const DOMAIN = "ukpoliticshub.com";

export default async function OpengraphImage() {
  const lead = Math.max(...pollAverage.map((entry) => entry.pct));
  const rows = await Promise.all(
    pollAverage.map(async (entry) => {
      const party = partyBySlug[entry.party];
      const colour = onDark(party.colour);
      return {
        key: party.slug,
        name: party.shortName,
        leader: party.leader.name,
        colour,
        pct: entry.pct,
        portrait: await portraitImage(party.leader.slug, 46, colour),
      };
    })
  );

  const [mark, photo] = await Promise.all([markUrl(), coverPhoto("downing-street", { x: 0.54, y: 0.3 })]);
  const photoLine = photo ? `Photo: ${photo.credit}` : "";
  const fonts = await cardFonts(
    [HEADLINE, SUBLINE, KICKER.toUpperCase(), SOURCE, photoLine, NOT_AFFILIATED.toUpperCase(), DOMAIN, "ukpoliticshub"]
      .concat(rows.flatMap((row) => [row.name, row.leader]))
      .join("")
  );

  return new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", background: DEEP }}>
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img only
          <img
            src={photo.src}
            alt=""
            width={photo.width}
            height={photo.height}
            style={{ position: "absolute", left: photo.left, top: photo.top }}
          />
        ) : null}
        {/* Deep where the line sits, lighter where the standings carry their
            own glass: the front page's wide-screen wash. */}
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundImage:
              "linear-gradient(90deg, rgba(8,16,32,0.88) 0%, rgba(8,16,32,0.66) 42%, rgba(8,16,32,0.18) 70%, rgba(8,16,32,0.3) 100%)",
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
            backgroundImage:
              "linear-gradient(180deg, rgba(8,16,32,0.3) 0%, rgba(8,16,32,0) 26%, rgba(8,16,32,0) 66%, rgba(8,16,32,0.7) 100%)",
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
            padding: "46px 52px 44px 56px",
            gap: 44,
            color: "#fff",
            fontFamily: SANS,
          }}
        >
          {/* The pill, the line, and who we are not. */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 556 }}>
            <div style={{ display: "flex" }}>
              <HeaderPill mark={mark} />
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              <div
                style={{
                  display: "flex",
                  fontFamily: SERIF,
                  fontWeight: 700,
                  fontSize: 66,
                  lineHeight: 1.02,
                  letterSpacing: -1.6,
                }}
              >
                {HEADLINE}
              </div>
              <div
                style={{
                  display: "flex",
                  marginTop: 20,
                  fontSize: 25,
                  lineHeight: 1.35,
                  color: "rgba(255,255,255,0.84)",
                  maxWidth: 520,
                }}
              >
                {SUBLINE}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", fontSize: 22, fontWeight: 600 }}>{DOMAIN}</div>
              <div
                style={{
                  display: "flex",
                  fontSize: 14,
                  fontWeight: 600,
                  letterSpacing: 2.6,
                  color: "rgba(255,255,255,0.62)",
                }}
              >
                {NOT_AFFILIATED.toUpperCase()}
              </div>
            </div>
          </div>

          {/* The standings, on glass. */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: 492,
              padding: "26px 30px 22px",
              borderRadius: 32,
              background: "rgba(8,16,32,0.64)",
              border: "1px solid rgba(255,255,255,0.14)",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 15,
                fontWeight: 600,
                letterSpacing: 3.2,
                color: "rgba(255,255,255,0.74)",
              }}
            >
              {KICKER.toUpperCase()}
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              {rows.map((row) => (
                <div key={row.key} style={{ display: "flex", alignItems: "center", height: 62, gap: 16 }}>
                  {row.portrait ?? <div style={{ display: "flex", width: 46, height: 46 }} />}
                  <div style={{ display: "flex", flexDirection: "column", width: 150 }}>
                    <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 25, lineHeight: 1.1 }}>
                      {row.name}
                    </div>
                    <div style={{ display: "flex", fontSize: 15, color: "rgba(255,255,255,0.72)" }}>{row.leader}</div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flex: 1,
                      height: 6,
                      borderRadius: 3,
                      background: "rgba(255,255,255,0.14)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        width: `${(row.pct / lead) * 100}%`,
                        height: 6,
                        borderRadius: 3,
                        background: row.colour,
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      width: 66,
                      fontFamily: SERIF,
                      fontWeight: 700,
                      fontSize: 32,
                    }}
                  >
                    {row.pct.toFixed(1)}
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 3,
                paddingTop: 12,
                borderTop: "1px solid rgba(255,255,255,0.14)",
                fontSize: 14,
                color: "rgba(255,255,255,0.66)",
              }}
            >
              <div style={{ display: "flex" }}>{SOURCE}</div>
              {photoLine ? (
                <div style={{ display: "flex", color: "rgba(255,255,255,0.5)" }}>{photoLine}</div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
