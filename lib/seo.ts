import type { Metadata } from "next";
import { POLL_AVERAGE_AS_OF } from "@/data/polls";

/**
 * The metadata every page needs, from one place.
 *
 * Before this, most pages set a title and description and nothing else, so
 * 754 of them shared with the bare word "ukpoliticshub" as the headline on X,
 * WhatsApp and iMessage (the root layout's card title was inherited by every
 * page that did not set its own), and 46 had no canonical tag, so a link
 * passed around with `?utm_source=` on it counted as a separate page.
 *
 * `pageMeta` gives each page its canonical address, and a share card that
 * carries the page's own title and description. In Next.js a page's
 * `openGraph` replaces the layout's rather than merging with it, which is why
 * the site name, locale and picture are repeated here: without `images`, a
 * page that sets its own card loses the site's share picture altogether. A
 * page with an `opengraph-image` file of its own (the outlet pages) passes
 * `ownCard`, because a picture set here would win over the file. X reads
 * these same tags when a page sets no `twitter` block of its own, which is
 * why there is not one here.
 */

const SITE = "ukpoliticshub";
const SUFFIX = ` · ${SITE}`;

/**
 * The site-wide card drawn by app/opengraph-image.tsx. It carries the Race for
 * No. 10, so its address carries the date of the average: X, WhatsApp and
 * Facebook keep a card by its address for days, and a new address is what
 * makes them fetch the new standings. The route ignores the query.
 */
const CARD = {
  url: `/opengraph-image?as-of=${POLL_AVERAGE_AS_OF}`,
  width: 1200,
  height: 630,
  alt: "ukpoliticshub: All In One Hub For British Politics, From Both Sides, with the Race for No. 10 polling average",
};

/**
 * Google cuts a result's title at about 600 pixels, which is roughly 60
 * characters. A title that would only fit by losing its end drops the site
 * name instead: Google prints the site name above every result anyway.
 */
/** The site's own address, for links that leave it: share buttons, structured data. */
export const SITE_URL = "https://ukpoliticshub.com";

export const TITLE_ROOM = 60;

/** About where Google cuts a description on a wide screen. */
export const DESCRIPTION_ROOM = 160;

export function pageMeta({
  title,
  description,
  path,
  shareTitle,
  shareDescription,
  type = "website",
  robots,
  ownCard = false,
}: {
  /** As it should read in a search result, without the site name. */
  title: string;
  description: string;
  /** The page's own address from the root, such as `/compare/labour-vs-reform`. */
  path: string;
  /** For the share card, where a shorter headline reads better than the title. */
  shareTitle?: string;
  shareDescription?: string;
  type?: "website" | "article";
  robots?: Metadata["robots"];
  /** The page draws its own share picture in an `opengraph-image` file. */
  ownCard?: boolean;
}): Metadata {
  const fits = title.length + SUFFIX.length <= TITLE_ROOM;
  return {
    title: fits ? title : { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title: shareTitle ?? title,
      description: shareDescription ?? description,
      url: path,
      siteName: SITE,
      locale: "en_GB",
      type,
      ...(ownCard ? {} : { images: [CARD] }),
    },
    ...(robots ? { robots } : {}),
  };
}

/** The first of several wordings that fits in a search result, else the last. */
export function firstThatFits(...titles: string[]): string {
  return titles.find((title) => title.length <= TITLE_ROOM) ?? titles[titles.length - 1];
}

/**
 * Shortens running copy to fit a description without cutting a word in half:
 * whole sentences if they fit, otherwise whole words and an ellipsis.
 */
export function clip(text: string, room = DESCRIPTION_ROOM): string {
  if (text.length <= room) return text;
  const sentences = text.match(/[^.!?]+[.!?]+(\s|$)/g) ?? [];
  let kept = "";
  for (const sentence of sentences) {
    if ((kept + sentence).trim().length > room) break;
    kept += sentence;
  }
  if (kept.trim().length >= room * 0.5) return kept.trim();
  const cut = text.slice(0, room - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "")}…`;
}
