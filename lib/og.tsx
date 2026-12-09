import { readFile } from "node:fs/promises";
import path from "node:path";
import { getPhoto, credit, type PhotoSlug } from "@/lib/photos";
import { getPortrait } from "@/lib/portraits";
import cropData from "@/data/generated/portrait-crops.json";
import { faintFlagSvg } from "@/components/FaintFlag";

/**
 * Shared pieces for the share cards (app/opengraph-image.tsx and the
 * per-masthead card), so they are drawn in the site's own hand: the No. 10
 * photograph darkened as the front page darkens it, the floating header pill,
 * Times-style headings and round portraits.
 *
 * The cards are drawn by next/og, which knows no fonts but its own sans. Times
 * New Roman cannot be shipped, so headings are set in Tinos, its metric twin
 * under the Apache licence, and small type in Source Sans 3 as on the site.
 * Only the glyphs a card uses are fetched from Google Fonts while it is built,
 * the same source next/font already builds the site's body type from. If that
 * fetch ever fails the card still draws, in the fallback sans, rather than
 * failing the deploy.
 */

export const CARD = { width: 1200, height: 630 };

export const INK = "#0f1f38";
export const DEEP = "rgba(8,16,32,1)";
export const GOLD = "#b08a3e";
export const SERIF = "Tinos";
export const SANS = "Source Sans";

type Font = { name: string; data: ArrayBuffer; weight: 400 | 600 | 700; style: "normal" };

async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
  try {
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!src) return null;
    const response = await fetch(src[1]);
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** The fonts for one card, subset to the characters in `text`. */
export async function cardFonts(text: string): Promise<Font[]> {
  const glyphs = Array.from(new Set(`${text}0123456789.,:+−–·/ `)).join("");
  const [serif, sans, sansBold] = await Promise.all([
    googleFont("Tinos", 700, glyphs),
    googleFont("Source Sans 3", 400, glyphs),
    googleFont("Source Sans 3", 600, glyphs),
  ]);
  const fonts: Font[] = [];
  if (serif) fonts.push({ name: SERIF, data: serif, weight: 700, style: "normal" });
  if (sans) fonts.push({ name: SANS, data: sans, weight: 400, style: "normal" });
  if (sansBold) fonts.push({ name: SANS, data: sansBold, weight: 600, style: "normal" });
  return fonts;
}

async function dataUrl(publicPath: string, type: string): Promise<string> {
  const file = await readFile(path.join(process.cwd(), "public", publicPath));
  return `data:${type};base64,${file.toString("base64")}`;
}

/** The faint pale-blue Union Flag from components/FaintFlag.tsx, card-sized. */
export function faintFlagUrl(opacity = 0.06): string {
  const svg = faintFlagSvg(CARD.width, CARD.height, opacity);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** The hub, from the same file the favicon is made from. */
export function markUrl(): Promise<string> {
  return dataUrl("/brand/ukph-mark.svg", "image/svg+xml");
}

/**
 * A licensed photograph scaled to cover the card and placed the way CSS
 * object-position would place it (next/og has no object-position), with its
 * credit line for printing on the card.
 */
export async function coverPhoto(
  slug: PhotoSlug,
  focus: { x: number; y: number }
): Promise<{ src: string; width: number; height: number; left: number; top: number; credit: string } | null> {
  const photo = getPhoto(slug);
  if (!photo) return null;
  return { ...(await coverFile(photo, focus)), credit: credit(photo) };
}

/**
 * Any JPEG under public/ scaled to cover the card: the seat and council
 * photographs, which live outside the photo registry.
 */
export async function coverFile(
  photo: { file: string; width: number; height: number },
  focus: { x: number; y: number } = { x: 0.5, y: 0.5 }
): Promise<{ src: string; width: number; height: number; left: number; top: number }> {
  const scale = Math.max(CARD.width / photo.width, CARD.height / photo.height);
  const width = Math.round(photo.width * scale);
  const height = Math.round(photo.height * scale);
  return {
    src: await dataUrl(photo.file, "image/jpeg"),
    width,
    height,
    left: -Math.round((width - CARD.width) * focus.x),
    top: -Math.round((height - CARD.height) * focus.y),
  };
}

/**
 * Every letter a card might need, so a family of cards asks Google Fonts for
 * the same subset each time instead of one per card: 650 seat cards would
 * otherwise mean 1,950 font requests in one build. `extra` adds the names
 * that family prints (seat names, candidates), accents and all.
 */
export function glyphsFor(...extra: string[]): string {
  const base =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;'’‘\"“”()&!?%+−–-·/@";
  return Array.from(new Set([base, ...extra].join(""))).join("");
}

/** "50% 30%" (a CSS object-position) as a cover focus. */
export function focusOf(position: string | undefined): { x: number; y: number } {
  const [x, y] = (position ?? "50% 50%").split(/\s+/).map((part) => parseFloat(part) / 100);
  return { x: Number.isFinite(x) ? x : 0.5, y: Number.isFinite(y) ? y : 0.5 };
}

type Crop = { w: number; h: number; x: number; y: number };
const crops = cropData.crops as Record<string, Crop>;

/** A round, face-centred portrait, cropped as components/Portrait.tsx crops it. */
export async function portraitImage(slug: string, size: number, ring: string) {
  const portrait = getPortrait(slug);
  if (!portrait) return null;
  const src = await dataUrl(portrait.file, "image/jpeg");
  const crop = crops[slug] ?? { w: 100, h: 100, x: 0, y: 0 };
  return (
    <div
      style={{
        display: "flex",
        position: "relative",
        width: size,
        height: size,
        borderRadius: size,
        overflow: "hidden",
        border: `2px solid ${ring}`,
        background: "#e9e3d6",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img only */}
      <img
        src={src}
        alt=""
        style={{
          position: "absolute",
          width: `${crop.w}%`,
          height: `${crop.h}%`,
          left: `${crop.x}%`,
          top: `${crop.y}%`,
        }}
      />
    </div>
  );
}

/** The site's header pill: the hub and the wordmark on dark glass. */
export function HeaderPill({ mark }: { mark: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 26px 12px 14px",
        borderRadius: 999,
        background: "rgba(15,31,56,0.72)",
        border: "1px solid rgba(255,255,255,0.16)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- next/og draws plain img only */}
      <img src={mark} width={44} height={44} alt="" />
      {/* One text run with an inline span, not two flex children: the
          renderer puts a gap between flex children, which split the
          wordmark into "ukpolitics hub". */}
      <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 34, color: "#fff" }}>
        ukpolitics<span style={{ color: "rgba(255,255,255,0.7)" }}>hub</span>
      </div>
    </div>
  );
}

/** "3 December 2026", as components/ui.tsx formats a date. */
export function longDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
