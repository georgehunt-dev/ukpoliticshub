/**
 * A portrait for every sitting MP (George, 12 Dec 2026: "get all the MP
 * photos"). Run: node scripts/fetch-mp-portraits.mjs
 *
 * Wikidata links each MP's parliament.uk member ID (P10428) to the picture on
 * their Wikimedia Commons entry (P18), which for most MPs is their official
 * Parliament portrait. Commons is asked for each file's licence and author,
 * and only freely licensed files are kept (Creative Commons, the Open
 * Government Licence, public domain), the same rule as scripts/fetch-images.mjs.
 * Credits are written to data/generated/portraits.json and listed on /colophon.
 *
 * People already in portraits.json (leaders and frontbenchers, chosen by hand)
 * are left exactly as they are. Pictures are 330px wide: the largest a seat
 * page draws an MP is 112px, so that is enough for a sharp face on any screen.
 *
 * Output: public/img/people/<slug>.jpg  +  data/generated/portraits.json
 */
import fs from "node:fs/promises";
import path from "node:path";

const UA = "ukpoliticshub-portraits/1.0 (https://ukpoliticshub.com; attribution fetcher)";
const OUT_DIR = path.join(process.cwd(), "public", "img", "people");
const DATA = path.join(process.cwd(), "data", "generated");
const WIDTH = 330;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, accept) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(url, { headers: { "User-Agent": UA, ...(accept ? { Accept: accept } : {}) } });
    if (r.ok) return r;
    if ((r.status === 429 || r.status >= 500) && attempt < 6) {
      await sleep(Number(r.headers.get("retry-after")) * 1000 || 2000 * 2 ** attempt);
      continue;
    }
    throw new Error(`HTTP ${r.status} for ${url}`);
  }
}

/** Must match personSlug() in lib/portraits.ts, which is how pages find a face. */
function personSlug(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/^(sir|dame|dr|rt hon)\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function plain(html) {
  if (!html) return null;
  return (
    html
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#0?39;/g, "'")
      .replace(/\s+/g, " ")
      .trim() || null
  );
}

/** Free to reuse with credit: anything else is left out, and the MP keeps no face. */
const FREE = /^(CC BY(-SA)? [\d.]+|CC0|OGL( v?\d)?|Public domain)/i;

const detail = JSON.parse(await fs.readFile(path.join(DATA, "constituency-detail.json"), "utf8"));
const store = JSON.parse(await fs.readFile(path.join(DATA, "portraits.json"), "utf8"));
const portraits = store.portraits;

const wanted = new Map();
for (const seat of detail.constituencies) {
  if (!seat.mp?.memberId) continue;
  const slug = personSlug(seat.mp.name);
  if (portraits[slug]) continue;
  wanted.set(seat.mp.memberId, { slug, name: seat.mp.name });
}
console.log(`${wanted.size} MPs without a portrait`);

// 1. Every person on Wikidata with a parliament.uk member ID and a picture.
const sparql = `SELECT ?id ?image ?article WHERE {
  ?item wdt:P10428 ?id; wdt:P18 ?image.
  OPTIONAL { ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>. }
}`;
const rows = (
  await (
    await get(
      `https://query.wikidata.org/sparql?query=${encodeURIComponent(sparql)}`,
      "application/sparql-results+json"
    )
  ).json()
).results.bindings;
const fileFor = new Map();
for (const row of rows) {
  const id = Number(row.id.value);
  if (!wanted.has(id) || fileFor.has(id)) continue;
  fileFor.set(id, {
    fileName: decodeURIComponent(row.image.value.split("/Special:FilePath/")[1]).replace(/_/g, " "),
    wikipedia: row.article?.value ?? null,
  });
}
console.log(`${fileFor.size} have a picture on Wikidata`);

// 2. Licence, author and a 330px copy of each file, fifty at a time.
const ids = [...fileFor.keys()];
const info = new Map();
for (let i = 0; i < ids.length; i += 50) {
  const batch = ids.slice(i, i + 50);
  const titles = batch.map((id) => "File:" + fileFor.get(id).fileName).join("|");
  const body = await (
    await get(
      `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo` +
        `&iiprop=url|extmetadata&iiurlwidth=${WIDTH}` +
        `&iiextmetadatafilter=LicenseShortName|Artist|Credit&titles=${encodeURIComponent(titles)}`,
      "application/json"
    )
  ).json();
  const normal = new Map((body.query?.normalized ?? []).map((n) => [n.to, n.from]));
  for (const page of Object.values(body.query?.pages ?? {})) {
    const ii = page.imageinfo?.[0];
    if (!ii) continue;
    const asked = (normal.get(page.title) ?? page.title).replace(/^File:/, "");
    info.set(asked.replace(/_/g, " "), {
      thumb: ii.thumburl ?? ii.url,
      descriptionUrl: ii.descriptionurl,
      licence: plain(ii.extmetadata?.LicenseShortName?.value),
      author: plain(ii.extmetadata?.Artist?.value),
      credit: plain(ii.extmetadata?.Credit?.value),
    });
  }
  await sleep(300);
}

await fs.mkdir(OUT_DIR, { recursive: true });
const skipped = [];
let saved = 0;
for (const id of ids) {
  const { slug, name } = wanted.get(id);
  const { fileName, wikipedia } = fileFor.get(id);
  const meta = info.get(fileName);
  if (!meta) {
    skipped.push(`${name}: no file details on Commons`);
    continue;
  }
  if (!meta.licence || !FREE.test(meta.licence)) {
    skipped.push(`${name}: licence ${meta.licence ?? "unknown"}`);
    continue;
  }
  const ext = (meta.thumb.split("?")[0].match(/\.(jpe?g|png|webp)$/i)?.[1] || "jpg").toLowerCase().replace("jpeg", "jpg");
  try {
    const img = Buffer.from(await (await get(meta.thumb)).arrayBuffer());
    await fs.writeFile(path.join(OUT_DIR, `${slug}.${ext}`), img);
  } catch (err) {
    skipped.push(`${name}: ${err.message}`);
    continue;
  }
  portraits[slug] = {
    slug,
    title: name,
    file: `/img/people/${slug}.${ext}`,
    fileName,
    licence: meta.licence,
    author: meta.author,
    credit: meta.credit,
    descriptionUrl: meta.descriptionUrl,
    wikipedia,
    memberId: id,
  };
  saved += 1;
  if (saved % 50 === 0) console.log(`  ${saved} saved`);
  await sleep(150);
}

await fs.writeFile(path.join(DATA, "portraits.json"), JSON.stringify(store, null, 2));
console.log(`\n${saved} portraits added; ${Object.keys(portraits).length} in all.`);
const none = [...wanted.values()].filter(({ slug }) => !portraits[slug]).map(({ name }) => name);
console.log(`${none.length} MPs still without a portrait.`);
if (skipped.length) console.log("Skipped:\n" + skipped.map((s) => "  - " + s).join("\n"));
