import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/**
 * The card shown when the site is shared on social media or in messages.
 * Built at request time from the same brand elements as the site itself.
 */
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "ukpoliticshub: UK politics from both sides, sourced and dated";

export default async function OpengraphImage() {
  const svg = await readFile(path.join(process.cwd(), "public/brand/ukph-mark.svg"), "utf8");
  const MARK = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f5f1e8",
          padding: "64px 72px",
          fontFamily: "Times New Roman, serif",
        }}
      >
        {/* Mark + wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* The hub, from the same file the favicon is made from. */}
          <img src={MARK} width={84} height={84} alt="" />
          {/* One text run, not two spans: the renderer inserts a space between
              flex children, which split the wordmark into "ukpolitics hub". */}
          <div style={{ display: "flex", fontSize: 56, fontWeight: 700, color: "#0f1f38" }}>
            ukpoliticshub
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 76, lineHeight: 1.03, color: "#0f1f38", maxWidth: 980 }}>
            UK politics from both sides, sourced, dated and checkable.
          </div>
          <div style={{ fontSize: 30, color: "#3b4a63", maxWidth: 900 }}>
            Polls · Channel crossings · Threat levels · Elections · The papers, left and right
          </div>
        </div>

        {/* Rule + disclaimer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "3px solid #b08a3e",
            paddingTop: 22,
            fontSize: 24,
            color: "#3b4a63",
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          <span>Not endorsed by any political party</span>
          <span>ukpoliticshub.com</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
