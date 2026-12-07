@AGENTS.md

# Working on this site

This is a live public site at **ukpoliticshub.com**, not a demo. `main` auto-deploys to
production via Vercel, so anything merged is published within minutes. Build and lint must
be clean before pushing.

## Read these before editing

- **`README.md` → "Editorial rules baked into the code"**: the seven guarantees the site
  makes. They are the product, not decoration. In particular: every figure carries a
  `Source`; our own judgements render behind `OurAssessment`; official figures render behind
  `OfficialFigure` and are never adjusted; disputed characterisations print the dispute.
- **`README.md` → "Files to edit when refreshing"**, which `data/*.ts` file holds what.
- **`DEPLOY.md`**: deployment, the refresh schedule, and the gaps still open.

## Never invent a number

Where a clean published figure does not exist, print a sourced sentence or the em dash
placeholder described under "No em dashes in prose" below. An
estimate dressed as data is the one failure this site cannot absorb. Every figure is
meant to be checkable in one click. The same applies to sources: do not attach a
plausible-looking URL to a claim you have not verified supports it. A blank is honest; a
wrong citation is worse than none.

Where a position genuinely could not be sourced, the row still renders and says so,
worded to admit it may be our gap rather than the party's.

## No em dashes in prose

Non-negotiable, and it applies to everything: page copy, metadata and OG descriptions,
alt text, source labels, code comments and these markdown files. Use a comma, a colon, a
semicolon, a full stop or brackets, whichever the sentence actually wants. A comma
dropped in where the dash joined two independent clauses makes a splice, and a pair of
dashes around an aside that already contains commas needs brackets, not more commas.

The one exception is the bare `"—"` standing in a table cell for a figure we do not hold.
That is a glyph meaning "no published figure", not punctuation, and it is the convention
"Never invent a number" above depends on. There are ten of them and they stay.

En dashes (`–`) are untouched and correct in ranges and pairings: `−10 to +10`,
`left–right`, `2025–26`.

## The aesthetic is fixed

Version 1.1, shipped December 2026. Parchment, navy and oxblood, with Times New Roman for
headings and Source Sans for body. The look is a broadsheet set like a modern app:

- **Every page opens on a photograph.** `components/PageHero.tsx` is the first thing a page
  returns: a full-bleed picture from the licensed set in `lib/photos.ts`, the title large in
  white Times on a dark foot of the picture, and the credit printed on it. A page with no
  suitable photograph passes none and gets the same opening in plain ink. The Dover cliffs
  and the polling-station sign are weak pictures; keep them off new pages.
- **The header floats.** A dark glass pill (`.glass-d`) over the photograph, with a glass
  tab bar along the bottom of a phone. `main` keeps 6rem of clearance for it unless the
  page opens on a `.page-hero`.
- **No cards.** Sections are divided by hairlines (`border-rule`, `border-rule-strong`), not
  boxes; `.panel` is deliberately borderless. Buttons are pills (`.pill` with `-ink`,
  `-light`, `-ghost`, `-outline`, `-sm`). Labels are `.kicker`; colour it with
  `.kicker-ink`, `.kicker-muted` or `.kicker-light`, because Tailwind text colours lose to it.
- **People are round.** `components/Portrait.tsx` crops every portrait to the face
  (`data/generated/portrait-crops.json`) and can carry the party's crest as a badge.
- **Type is large.** Key figures are set big in Times; body copy starts at about 1rem.

Do not drift toward generic SaaS styling: purple accents, gradient blobs, sans-serif
headings and boxed card grids are all wrong here. When adding a component, match the
surrounding pages rather than introducing a new visual idiom.

The front page carries one line saying what the site is: "All In One Hub For British
Politics, From Both Sides.", and it is the page's `h1`. That is a deliberate exception to
the no-slogan rule this file used to state: reader feedback was that the value was obvious
once you used the site and invisible before. It is one line, it makes a claim about
coverage rather than a promise about quality, and it stays that way. There is no second
headline restating the poll lead: the standings beside it already say it.

It sits in the left column of the No. 10 photograph, with the Race for No. 10 standings in
the right column, so the key numbers are above the fold on a wide screen. On a phone the
standings follow the line directly. It wraps naturally; do not force it onto one line.

## Motion

Two patterns, both in `app/globals.css`, both declared inside
`@media (prefers-reduced-motion: no-preference)` so a reader who asked for no motion is
served the finished page rather than an invisible one that an override has to rescue.
Anything animated from a hidden start state must follow that rule.

The opening of each page composes itself once, on load: words rise out of a soft blur in
reading order (`.rise`, delayed per line), the photograph settles in behind them
(`.settle`), and bars draw from the left (`.bar-grow`). Pure CSS, no JavaScript.

Everything below the fold uses `components/Reveal.tsx`, which rises and un-blurs a group
when it scrolls into view and staggers its children with CSS delays.

The poll figures never count up. On a site whose whole claim is that every figure is
checkable, a number spinning to its value reads as decoration. The bars may move; the
numbers appear.

## Neutrality

The site is not endorsed by or affiliated with any party and is read from across the
spectrum. Copy should be reportable rather than persuasive: state the figure and the
source, print the dispute where one exists, and let the comparison do the arguing. Party
logos are trademarks and are not reproduced. The crests drawn by
`components/PartyEmblem.tsx` are the site's own engravings, not the parties' marks, and are
the only party symbol used, including as the badge on a portrait. Portraits are
Wikimedia-licensed and carry attribution at `/colophon`.
