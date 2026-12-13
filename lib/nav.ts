/**
 * The sections, shared by the header pill on a wide screen and the menu on a
 * phone, so the two can never list different places. There is no entry for
 * the front page: the wordmark goes there, as readers expect.
 *
 * Each carries one line saying what is there, shown in the phone menu.
 * `pill: false` keeps an entry out of the header pill and in the Menu only:
 * Your area, since the reader's own seat is on their profile, which the
 * circle beside Menu opens (George, 13 Dec 2026).
 */
export const NAV = [
  { href: "/news", label: "News", blurb: "The same story, from both sides", pill: true },
  { href: "/parties", label: "Parties", blurb: "The six, in order of polling average", pill: true },
  { href: "/compare", label: "Compare", blurb: "Where they stand, issue by issue", pill: true },
  { href: "/elections", label: "Elections", blurb: "What is coming up, and the results so far", pill: true },
  { href: "/constituencies", label: "Your area", blurb: "Your MP, and how your seat voted", pill: false },
] as const;
