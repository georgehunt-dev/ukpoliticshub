/**
 * The sections, shared by the header pill on a wide screen and the menu on a
 * phone, so the two can never list different places. There is no entry for
 * the front page: the wordmark goes there, as readers expect.
 *
 * Each carries one line saying what is there, shown in the phone menu.
 */
export const NAV = [
  { href: "/news", label: "News", blurb: "The same story, from both sides" },
  { href: "/parties", label: "Parties", blurb: "The six, in order of polling average" },
  { href: "/compare", label: "Compare", blurb: "Where they stand, issue by issue" },
  { href: "/elections", label: "Elections", blurb: "What is coming up, and the results so far" },
  { href: "/constituencies", label: "Your area", blurb: "Your MP, and how your seat voted" },
] as const;
