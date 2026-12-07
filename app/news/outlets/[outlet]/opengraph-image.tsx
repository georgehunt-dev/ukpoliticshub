import { ImageResponse } from "next/og";
import { outletById, outlets } from "@/data/news";
import { withArticle } from "@/lib/outlet-coverage";
import { leanOf, LEAN_LABEL } from "@/lib/subjects";
import { CARD, GOLD, HeaderPill, INK, SANS, SERIF, cardFonts, faintFlagUrl, markUrl } from "@/lib/og";

/**
 * The card shown when an outlet page is shared.
 *
 * Every one of these pages used to share the site-wide card: same picture,
 * same title, fifteen times, so a link to the Daily Mail page and a link to
 * the Guardian page looked identical in a message. This gives each its own,
 * carrying the one thing the page is about: where the masthead sits.
 *
 * It also gives the page a large image of its own that we host, which the
 * page's structured data can point at. The only other images on these pages
 * are publishers' feed thumbnails, which are theirs rather than ours.
 *
 * Drawn in the same hand as the site-wide card (lib/og.tsx): the outlet pages
 * open on plain ink rather than a photograph, so the card does too.
 */

export const size = CARD;
export const contentType = "image/png";

export function generateStaticParams() {
  return outlets.map((outlet) => ({ outlet: outlet.id }));
}

/**
 * One image per outlet, so `generateImageMetadata` is not the tool. That is
 * for returning several images from one route, and each of those needs its own
 * id. The params flow to the default export on their own.
 */
export const alt = "Where this masthead sits on the left–right scale";

const KICKER = "Where the masthead sits";
const ENDS = ["Left −10", "Centre", "Right +10"];

export default async function OutletCard({
  params,
}: {
  params: Promise<{ outlet: string }>;
}) {
  const { outlet: id } = await params;
  const outlet = outletById[id];
  const name = outlet?.name ?? "ukpoliticshub";
  const bias = outlet?.bias ?? 0;
  const lean = leanOf(bias);
  const label = lean === "centre" ? "Centre-ground" : LEAN_LABEL[lean];
  /* A true minus, as the scale's own labels print it, not a hyphen. */
  const score = `${bias > 0 ? "+" : bias < 0 ? "−" : ""}${Math.abs(bias)}`;
  const question = `Is ${withArticle(name)} left or right?`;
  /** −10 to +10 mapped across the rule. */
  const at = ((bias + 10) / 20) * 100;

  const mark = await markUrl();
  const fonts = await cardFonts(
    [name, question, label, score, KICKER.toUpperCase(), ...ENDS.map((end) => end.toUpperCase()), "ukpoliticshub.com"].join(
      ""
    )
  );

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
          backgroundImage:
            "radial-gradient(circle at 88% 0%, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 55%)",
        }}
      >
        {/* The faint flag the front page's navy sheets carry. */}
        <img
          src={faintFlagUrl()}
          alt=""
          width={CARD.width}
          height={CARD.height}
          style={{ position: "absolute", top: 0, left: 0 }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <HeaderPill mark={mark} />
          <div style={{ display: "flex", fontSize: 20, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>
            ukpoliticshub.com
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: 3.4,
              color: "rgba(255,255,255,0.7)",
            }}
          >
            {KICKER.toUpperCase()}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 10,
              fontFamily: SERIF,
              fontWeight: 700,
              fontSize: 84,
              lineHeight: 1,
              letterSpacing: -2,
            }}
          >
            {name}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18 }}>
            <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 40 }}>{question}</div>
          </div>
        </div>

        {/* The scale, with this masthead marked, on glass. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            padding: "24px 34px 20px",
            borderRadius: 32,
            background: "rgba(8,16,32,0.55)",
            border: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 34 }}>{label}</div>
            <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: GOLD }}>
              {score}
            </div>
          </div>
          <div style={{ display: "flex", position: "relative", height: 48, alignItems: "center", marginTop: 6 }}>
            <div
              style={{
                display: "flex",
                width: "100%",
                height: 6,
                borderRadius: 3,
                background: "rgba(255,255,255,0.2)",
              }}
            />
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: "50%",
                top: 10,
                marginLeft: -1,
                width: 3,
                height: 28,
                borderRadius: 2,
                background: GOLD,
              }}
            />
            <div
              style={{
                display: "flex",
                position: "absolute",
                left: `${at}%`,
                top: 6,
                marginLeft: -18,
                width: 36,
                height: 36,
                borderRadius: 36,
                background: "#fff",
                border: `5px solid ${GOLD}`,
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 4,
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: 2.6,
              color: "rgba(255,255,255,0.62)",
            }}
          >
            {ENDS.map((end) => (
              <div key={end} style={{ display: "flex" }}>
                {end.toUpperCase()}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
