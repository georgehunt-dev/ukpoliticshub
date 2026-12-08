/**
 * Draws the ukpoliticshub mark once and writes every file made from it.
 *
 *   node scripts/make-brand.mjs
 *
 * The mark is the hub: the centre of the Union Flag, cropped to a circle,
 * where every arm of the flag meets. It is drawn to the flag's own
 * proportions (a 30-unit flag height scaled to the circle's 100): St
 * George's cross 6 wide on 10 of white, the saltires 6 wide, and St
 * Patrick's red 2 wide, offset (counterchanged) in a pinwheel, with the
 * broad white uppermost in the hoist, so it is the right way up.
 *
 * Writes:
 *   app/favicon.ico            16, 32 and 48 px, for browsers that ask for it
 *   app/icon.svg               every modern browser tab
 *   app/apple-icon.png         180 px, iPhone home screen and Chrome on iOS
 *   public/brand/ukph-mark.svg the master file
 *   public/brand/ukph-mark-512.png   transparent, for documents and the
 *                                    Organization logo in structured data
 *   public/brand/ukph-avatar-1080.png  full-bleed square for social
 *                                      profiles, which crop it to a circle
 *
 * components/Logo.tsx draws the same geometry inline for the header; keep
 * the two in step if either changes.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const out = (file) => path.join(root, file);

const NAVY = "#0f1f38";
const RED = "#c8102e"; // the Union Flag's own red
const WHITE = "#ffffff";

/** St Patrick's red saltire: four arms, each offset to the same side. */
function patrick() {
  const k = (3.4 / Math.SQRT2).toFixed(2);
  const far = (90 - 3.4 / Math.SQRT2).toFixed(2);
  const near = (90 + 3.4 / Math.SQRT2).toFixed(2);
  return [
    `M-${k} ${k}L-${near} -${far}`,
    `M-${k} -${k}L${far} -${near}`,
    `M${k} -${k}L${near} ${far}`,
    `M${k} ${k}L-${far} ${near}`,
  ].join("");
}

/** The flag's centre on a 100-unit square centred on 0,0, unclipped. */
const FLAG = `<rect x="-60" y="-60" width="120" height="120" fill="${NAVY}"/>
<path d="M-70 -70L70 70M70 -70L-70 70" stroke="${WHITE}" stroke-width="20"/>
<path d="${patrick()}" stroke="${RED}" stroke-width="6.8"/>
<path d="M0 -70V70M-70 0H70" stroke="${WHITE}" stroke-width="33"/>
<path d="M0 -70V70M-70 0H70" stroke="${RED}" stroke-width="20"/>`;

/** The mark: the flag's centre in a circle. */
const MARK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">
<title>ukpoliticshub</title>
<clipPath id="hub"><circle r="50"/></clipPath>
<g clip-path="url(#hub)">${FLAG}</g>
</svg>
`;

/** Full bleed, no circle: for places that crop to a circle themselves. */
const SQUARE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">${FLAG}</svg>`;

/** The home-screen icon: the mark on navy, as iOS rounds the corners itself. */
const APPLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-50 -50 100 100">
<rect x="-50" y="-50" width="100" height="100" fill="${NAVY}"/>
<clipPath id="hub"><circle r="37"/></clipPath>
<g clip-path="url(#hub)"><g transform="scale(0.74)">${FLAG}</g></g>
</svg>`;

const png = (svg, px) => sharp(Buffer.from(svg), { density: 72 * Math.ceil(px / 100) * 4 }).resize(px, px).png().toBuffer();

/** An .ico holding PNGs, which every current browser reads. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ px, data }, i) => {
    const at = 6 + i * 16;
    header.writeUInt8(px >= 256 ? 0 : px, at);
    header.writeUInt8(px >= 256 ? 0 : px, at + 1);
    header.writeUInt8(0, at + 2);
    header.writeUInt8(0, at + 3);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(data.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.data)]);
}

fs.mkdirSync(out("public/brand"), { recursive: true });
fs.writeFileSync(out("public/brand/ukph-mark.svg"), MARK);
fs.writeFileSync(out("app/icon.svg"), MARK);
fs.writeFileSync(out("public/brand/ukph-mark-512.png"), await png(MARK, 512));
fs.writeFileSync(out("public/brand/ukph-avatar-1080.png"), await png(SQUARE, 1080));
fs.writeFileSync(out("app/apple-icon.png"), await png(APPLE, 180));
const sizes = [16, 32, 48];
fs.writeFileSync(
  out("app/favicon.ico"),
  ico(await Promise.all(sizes.map(async (px) => ({ px, data: await png(MARK, px) }))))
);

console.log("Wrote the favicon, icon, apple-icon and public/brand files.");
