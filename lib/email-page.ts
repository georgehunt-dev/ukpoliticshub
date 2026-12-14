import { initials } from "@/lib/portraits";
import { FAINT, INK, PAPER, SANS, SERIF, SUNK, esc, url } from "@/lib/welcome-email";

/**
 * The page the designed emails share: the curved navy bar with the date in it,
 * the sheet, the small print, and the phone sizes. Used by the weekly email
 * and the "When your MP changes" email, so the two always match.
 */

export const MIST = "#b9c0cc";
export const CARD = 24;
export const PICTURE = 14;

export const table = (inner: string, attrs = "") => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"${attrs}>${inner}</table>`;
export const small = (text: string, style = "") => `<div style="font:400 14px/1.45 ${SANS};color:${FAINT};${style}">${text}</div>`;
export const wide = (src: string, alt: string, height: number) =>
  `<img src="${esc(src)}" width="528" height="${height}" alt="${esc(alt)}" style="display:block;width:100%;height:auto;border:0;border-radius:${PICTURE}px">`;

export const monogram = (name: string, size: number) =>
  `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${INK};text-align:center;font:700 ${Math.round(size * 0.36)}px/${size}px ${SERIF};color:#ffffff">${esc(initials(name))}</div>`;

export type Credit = { author: string | null; licence: string | null };

export function creditLine(credits: Credit[]): string {
  const byLicence = new Map<string, Set<string>>();
  for (const { author, licence } of credits) {
    if (!author) continue;
    const key = licence ?? "licence on our credits page";
    // Wikimedia sometimes files a whole sentence as the author; the name is in it.
    const name = author
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^(?:The )?original uploader was (.+?) at .*$/i, "$1")
      .replace(/^No machine-readable author provided\. (.+?) assumed.*$/, "$1")
      .replace(/ I'd appreciate .*$/, "");
    byLicence.set(key, (byLicence.get(key) ?? new Set()).add(name));
  }
  return [...byLicence.entries()].map(([licence, authors]) => `${[...authors].join(", ")} (${licence})`).join("; ");
}

/** `date`, `body` and `foot` are HTML; `body` is table rows. `phone` adds rules for narrow screens. */
export function emailPage(o: { subject: string; preview: string; date: string; body: string; foot: string; phone?: string }): string {
  return `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${esc(o.subject)}</title>
<style>body{margin:0;padding:0;-webkit-text-size-adjust:100%}a{color:inherit}img{border:0}
@media (max-width:520px){.outer{padding:0!important}.sheet{border-radius:0!important}.pad{padding:34px 22px 0!important}.foot{padding:24px 22px 40px!important}.edge{padding:0 10px!important}.bar{padding:10px 10px 8px!important}.barin{padding:15px 12px!important}.inner{padding:12px 12px 24px!important}.page{padding:12px 12px 16px!important}.cover{font-size:20px!important}.cover-s{font-size:16px!important}.head{font-size:28px!important}.story{font-size:23px!important}.side{width:116px!important}.face{width:128px!important}.beside{padding-left:16px!important}.fig{font-size:28px!important}.date{font-size:15px!important}.name{font-size:21px!important}${o.phone ?? ""}}
@media (max-width:359px){.date{font-size:13px!important}.name{font-size:18px!important}}</style></head>
<body style="margin:0;background:${SUNK}">
<div style="display:none;max-height:0;overflow:hidden">${esc(o.preview)}</div>
${table(
  `<tr><td align="center" class="outer" style="padding:24px 10px">
<table class="sheet" width="600" cellpadding="0" cellspacing="0" role="presentation" bgcolor="${PAPER}" style="max-width:600px;width:100%;background:${PAPER};border-radius:${CARD}px">
<tr><td class="bar" style="padding:18px 18px 12px">${table(
    `<tr><td class="barin" style="padding:17px 20px 17px 18px">${table(`<tr><td valign="middle"><a href="${url("/")}" style="text-decoration:none;color:#ffffff"><table cellpadding="0" cellspacing="0" role="presentation"><tr><td valign="middle" style="padding-right:10px"><img src="${url("/brand/ukph-mark-512.png")}" width="28" height="28" alt="" style="display:block;width:28px;height:28px;border-radius:50%"></td><td valign="middle" class="name" style="font:700 23px/1.2 ${SERIF};color:#ffffff">ukpoliticshub</td></tr></table></a></td>
<td align="right" valign="middle" class="date" style="font:600 17px/1.3 ${SANS};color:#ffffff;white-space:nowrap">${o.date}</td></tr>`)}</td></tr>`,
    ` bgcolor="${INK}" style="background:${INK};border-radius:${CARD}px"`
  )}</td></tr>
${o.body}
</table>
<table width="600" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%"><tr><td class="foot" style="padding:24px 36px 40px;font:400 13px/1.55 ${SANS};color:${FAINT}">
${o.foot}</td></tr></table>
</td></tr>`,
  ` style="background:${SUNK}"`
)}</body></html>`;
}
