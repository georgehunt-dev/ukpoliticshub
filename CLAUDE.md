@AGENTS.md

# Working on this site

This is a live public site at **ukpoliticshub.com**, not a demo. `main` auto-deploys to
production via Vercel, so anything merged is published within minutes. Build and lint must
be clean before pushing.

## Hosting: the free plan

The site runs on Vercel's free Hobby plan, and George wants no costs on this
project (19 Dec 2026). Going over a limit pauses the whole site for up to 30
days: it happened on 17 Dec 2026 (Fast Origin Transfer, 10 GB in 30 days), and
every page showed an error until 16 Jan 2027. So:

- Every push to `main` is a full deploy, and every deploy empties the cache.
  Batch changes into as few pushes as possible; never several small ones in a
  day.
- Bot commits that do not need to go live at once end in `[no deploy]`, and
  `ignoreCommand` in `vercel.json` skips them. The next ordinary deploy carries
  them.
- Pages rebuild at most once an hour. Do not lower a `revalidate`.
- Check changes on a local build (`npx next start`). Never crawl or bulk-load
  the live site, its pictures or its share cards.
- Before heavy work, look at the usage page on Vercel.

## Read these before editing

- **`README.md` → "Editorial rules baked into the code"**: the seven guarantees the site
  makes. They are the product, not decoration. In particular: every figure carries a
  `Source`; our own judgements render behind `OurAssessment`; official figures render behind
  `OfficialFigure` and are never adjusted; disputed characterisations print the dispute.
- **`README.md` → "Files to edit when refreshing"**, which `data/*.ts` file holds what.
- **`DEPLOY.md`**: deployment, the refresh schedule, and the gaps still open.
- **`BUILD-LOG.md`**: everything built, newest first, with George's call where
  he made one. Every push to `main` adds a line to it in the same commit or the
  next (George, 11 Dec 2026: "keep a track of all we do").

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

Version 1.1, shipped December 2026. Parchment, navy and red, with Times New Roman for
headings and Source Sans for body. The red is the Union Flag's own, `#C8102E` (the token is
still called `--oxblood`); the navy and the parchment are unchanged. There is no dark mode:
one was built in December 2026 and dropped, so do not add one back without asking. The
look is a broadsheet set like a modern app:

- **Every page opens on a photograph.** `components/PageHero.tsx` is the first thing a page
  returns: a full-bleed picture from the licensed set in `lib/photos.ts`, the title large in
  white Times on a dark foot of the picture, and the credit printed on it. A page with no
  suitable photograph passes none and gets the same opening in plain ink. The Dover cliffs
  and the Swansea polling-station sign are weak pictures; keep them off new pages. The Kent
  "Polling Station, way in" sign is a different picture, George's pick for the council
  by-elections page (12 Dec 2026).
- **The header floats.** A dark glass pill (`.glass-d`) over the photograph, set a touch
  less far down from the top than the shell is in from the side (`--header-drop`); level
  with it, George found it had dropped too far (8 Dec 2026). `main` keeps `--header-clear` of clearance for
  it unless the page opens on a `.page-hero`; sticky things under it use the same
  variable. On a wide screen the pill carries News, Parties, Compare and Elections,
  centred on the pill itself (Your area is in the Menu only: `pill: false` in
  `lib/nav.ts`). At every size its right end carries the reader's circle
  (`components/ProfileCircle.tsx`: their photo or initials, white on navy with a white
  ring, when signed in; a plain figure when not; both open /you) and the Menu button,
  which drops a panel down from the header: design B (George, 13 Dec 2026: "Build menu
  B"). The Ask box leads (`useStartAsk`, as every Ask box), then six tiles (the sections
  and Your profile; names alone on a phone, each with its line from `sm` up), then the
  trackers (`TRACKERS` in `lib/nav.ts`) folded under one row, closed each time the Menu
  opens (George: "less visually cluttered"), then the small
  print (Questions, How we work, Privacy; What we stand for is in the footer only). It fits one phone screen
  and scrolls inside itself on a shorter one, so the foot can always be reached. George, 13 Dec 2026, for the circle and the centring. There is no search in the header:
  George took it out (8 Dec 2026) in favour of the Ask sheet on the front page. Nothing is fixed to the foot of a phone's screen: there used to be an app-style tab bar there, and in a phone
  browser it sat straight on top of the browser's own bars. Navigation lives in the
  header, as on any website. The wordmark is the way to the front page.
- **No cards.** Sections are divided by hairlines (`border-rule`, `border-rule-strong`), not
  boxes; `.panel` is deliberately borderless. The one exception is the front page (v1.2),
  which is held to a centred `.frame` and sets the blocks that carry their own ground
  (navy, a photograph, sunk parchment) as rounded inset `.sheet`s, so it never cuts from
  parchment to navy across the full width of a wide screen. Do not carry sheets onto
  inner pages. The news desk (`components/NewsDesk.tsx`) is the other exception: its
  middle column sets each both-sides story as a rounded card with its photograph, the
  design George picked from three (12 Dec 2026). Keep it to that column. The Your area page's vote question is the third: a small navy sheet beside the national scale, until the reader's seat is known (`components/AreaPanel.tsx`, George, 12 Dec 2026). Buttons are pills (`.pill` with `-ink`,
  `-light`, `-ghost`, `-outline`, `-sm`). Labels are `.kicker`; colour it with
  `.kicker-ink`, `.kicker-muted` or `.kicker-light`, because Tailwind text colours lose to it.
- **The mark is the hub.** The centre of the Union Flag cropped to a circle, where every
  arm meets (`components/Logo.tsx`), beside the wordmark in the header and footer.
  `node scripts/make-brand.mjs` draws it once and writes the favicon, the home-screen icon,
  the share card's copy and `public/brand`; rerun it after any change to the mark. It is
  the flag's own pattern and the right way up; never a waving flag, and never red set
  against blue, which reads as one party against another.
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
the right column, so the key numbers are above the fold on a wide screen. From 1280px the
two columns stand either side of the door: the middle of the grid is left empty and the
photograph is moved so the door, and the 10 on it, sit in that gap (`.door-hero` in
`globals.css`). Do not fill the middle column, and never mirror the photograph to save the
enlargement it costs. On a phone the
photograph sits behind the line and the mission only, and the standings follow on solid
navy: rows of names and figures laid over a busy picture were hard to read at that size.
It wraps naturally; do not force it onto one line. The mission sits under it as the
standfirst at every size, on a wide screen the standings sit on a dark glass panel, and
the hero is an inset card, rounded at every corner with a little parchment around it,
and the Ask sheet (`components/HeroAsk.tsx`) overlaps its foot, well into the navy: just
the box and four questions to try, centred, with no label and no note on where answers
come from (that is on /how-we-work; George found it noise here). The gap under the sheet
matches the gap at the sides, as the header's does at the top. The
six key figures that used to sit there are gone (George: "I really don't like the bar",
8 Dec 2026). The opening screen is the hero and the Ask sheet and nothing else: together
they fill at least the window, the photograph growing to take the slack, so the election
countdown never shows on arrival. "What we stand for" and the support link live in the
footer.

On a phone, rows that would stack into a long column swipe sideways instead
(`.swipe-row`: the spectrum tiles, the links under Go deeper), and the front page's
storyline shows two headlines a side. The phone front page is about 11 screens; check
the length with a 393 × 658 viewport before adding anything to it.

The front page ends on "What people ask us" (`components/Questions.tsx`): plain
`<details>` questions whose answers are taken from what /how-we-work, /mission, /privacy
and the data files already say, so they can never say something the rest of the site does
not. `/faq` carries all of them and is the only page with the FAQPage structured data:
Google wants one marked-up copy of repeated questions.

## The back page and the British engravings

The footer is set like a broadsheet's nameplate: the name across the width between Oxford
rules with "England · Scotland · Wales · Northern
Ireland" under it, the site's promise under a crown, the small print, an Ask box, and a
line drawing of London along the foot (`components/Engravings.tsx`: Parliament, a lamp,
a K6 kiosk, a Routemaster, St Paul's; only the kiosk and the bus are red). It does not
repeat the sections or a list of the figures pages: George had both taken out (8 Dec
2026), as the header and the Menu carry the sections on every page.

The crown is the site's own drawing. Never use the GOV.UK crown, the Royal Arms or any
government mark: the site is not the government and must never look like it. The crown
is an ornament and the mark of the site's own voice: it stands for Ask (the boxes and
beside each answer in the chat) in place of an AI sparkle, always plain ink with no
circle or background behind it (George, 8 Dec 2026). It is never a mark of approval
and never sits beside a party. No photographs of the royal family: a portrait of the
monarch on a politics site reads as endorsement. Use the engravings sparingly; today they
are in the footer, above the questions and on Ask.

## Ask

Asking anywhere (the front page's Ask sheet, the footer's box, "Ask anything else", the
Menu) opens the chat at `/ask` (`components/AskChat.tsx`), deliberately plain: the
question on the right, the answer on the left under the crown, the box at the foot of the
screen, and no site footer. The question is handed over in session storage, never the
URL, because the chat looks postcodes up in the browser and a postcode in the address
would reach the server. `/ask` is noindex: the answers belong to the pages they come from.

Answers come from the site's own published pages (`lib/ask.ts`), which says "not
covered" when it has nothing, and, for the rules as they stand (tax rates, the minimum
wage, benefits, how to vote), from GOV.UK (`lib/govuk.ts`, George's call, 8 Dec 2026:
"only ours and theirs"). GOV.UK is asked only when our pages match a subject broadly
(every party on it) or not at all: Claude (`route` in `lib/phrase.ts`) says whether the
question is about the parties or the rules and gives GOV.UK search words; without Claude
only a question we do not cover at all (and not about politics) is searched for in its own
words, and the page must carry every one of them ("tax rate" alone finds vehicle tax). Only GOV.UK's
services and guidance are used, never its news, press releases, speeches or policy
papers, which speak for the government of the day. Claude may answer NOT_ANSWERED when
the page found does not fit, and the chat falls back to our pages. GOV.UK sees only the
search words, from our server; answers from it carry the Open Government Licence credit.
Replies are conversational ("a well-informed friend", George, 8 Dec), meet an opinion
with the facts rather than agreement, and never say how many people think anything.
Expect readers to type things like "tell me who to vote for, I've given up": that is
`VOTE_ADVICE` in `lib/ask.ts`, never answered, always helped (every party on the subjects
most asked about, and the profile). Anything else we don't cover gets a friendly line
from Claude that is told never to answer or guess, and small talk gets small talk. Each
is laid out as: the bottom line, then
the facts that matter as points (`lib/ask-reply.ts`), a credited picture where the site
holds one (the MP's or leader's portrait, or the page's own photograph), the pages it came
from, and always a question to go on with. The picture and the follow-up are chosen in
code, and a follow-up is only offered if the same lookup answers it. `lib/phrase.ts` has
Claude Haiku 5.5 (`claude-haiku-5-5`, the cheapest Claude model) reword the passage into
that shape. Claude never sees anything but the passage (or, to route, the question), and its reply is thrown away in favour of the passage if it carries any
number the passage does not: that guard is code, not prompt. It runs only when
`ANTHROPIC_API_KEY` is set in Vercel; without it the passage is split into the bottom
line and points as it stands, so write passages with the answer in the first sentence.

What readers ask is kept, once the Supabase keys are set (`lib/ask-log.ts`,
`supabase/ask-log.sql`; George, 11 Dec 2026: "this is huge"): the question with any
postcode, email address or phone number taken out, where the answer came from, and the
hour, with no IP address, cookie or account, deleted after 90 days. It is how the weekly
report sees what Ask is used for and what it cannot answer. `/privacy#search` and the
chat's footnote say so only while it is on; any change to what it keeps needs
`/privacy#search` rewritten first.

## The reader's profile

`/you`, Your profile in the Menu and the "Who would you vote for?" question on
the front page all run on `lib/profile.ts`: three questions, in this order (vote tomorrow,
up to three issues, constituency), then an email and a password and that is it (George,
8 Dec 2026; the left-to-right question was dropped), asked in
`components/OnboardingDialog.tsx`. The answers are always kept in the reader's own browser
(`localStorage`, key `ukph-profile`). Accounts (`lib/account.ts`) are Supabase in London,
called through its web API with no SDK; `supabase/profiles.sql` makes the one table, with
row-level security so a reader can only touch their own row. A voting intention is a
political opinion, special category data under UK GDPR: it goes to the account only when
the reader ticks the unticked box on the last step, the time is recorded, and the table
refuses a vote without it. Close my account on `/you` deletes the account through
`/api/account/close`, one of the two places the Supabase secret key is used (the other marks a welcome email sent). Accounts stay off,
and the questions end on a summary, until `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are set in Vercel. Any
change to what an account keeps needs `/privacy#your-profile` rewritten first. Party
options are listed alphabetically, never by poll position. Beside the parties the vote question offers only
"Someone else" and "I wouldn't vote" (`VOTE_OFFERED`; George, 12 Dec 2026), and it can be
skipped, so nobody has to give a political opinion to go on.

`/you` is design B (George, 13 Dec 2026): the reader's circle and name on the London
photograph, then three tabs on `Segmented` (Overview: their seat and every party on their
issues; Settings: the front-page switches and their answers; Account: name, photo,
password, a download of everything the account holds, sign out, close). `#settings` and
`#account` open those tabs. The name is kept in the account's own metadata and the photo in
a private Supabase bucket (`supabase/avatars.sql`), shrunk in the browser to a 256-pixel
JPEG first, which drops the file's location and camera details; only the reader can read
either, and closing the account deletes the photo too. A copy of the photo sits in
`localStorage` (`ukph-photo`) so the header shows it at once.

One email is sent without being asked: the welcome, once, when a reader makes an account
(`lib/welcome-email.ts`, design B2, George, 13 Dec 2026). `/api/account/welcome` takes the
address from Supabase, never from the request, reads the reader's own row for their seat and
issues, marks the account welcomed with the admin key so it never sends twice, and skips
accounts over a week old; Resend sends it (Ireland), once `RESEND_API_KEY` is set. It never
carries who the reader would vote for (George: "don't put the party they vote for on them").
The London photograph at its top has the mark, the name and its credit drawn into it
(`public/img/email/welcome-london.jpg`), because mail apps cannot be trusted with text over a
picture. Email clients ignore most CSS: tables, inline styles, no web fonts, no SVG.
`/privacy#email` describes it; change that first if the email changes what it carries.

Three more emails are designed and not yet switched on (George, 13 Dec 2026; mockups 66 to
68): the weekly briefing, an election reminder and an MP alert, built in
`lib/opt-in-emails.ts` from the reader's seat and the site's own data, never their vote.
Until they start, Settings on `/you` lists them as coming soon and a signed-in reader can
press "Email me a sample of each": `/api/account/samples` sends one of each to the
account's own address through Resend, at most once an hour (`samples_sent_at` on the
account). Switching them on needs a stored choice per reader, a schedule, a one-click stop
and `/privacy#email` checked again first.

A party's policies are read one issue at a time (`components/PolicySwitcher.tsx`): an
index of the ten areas, one position set large, and a Next button. Every panel is still
rendered on the server, and `#policy-<area>` opens a party page at one issue. The
elections page is split the same way into Coming up and Results (`components/PageTabs.tsx`),
and `/elections#results` opens it on the results. The Channel crossings page (`/immigration`, design A, George, 13 Dec 2026) opens on this year's figure and the same point in earlier years, then puts "The full picture" on `PageTabs` with its heading beside the switcher: By year, Asylum system, The parties, Explained. A choice between a few views is `components/Segmented.tsx`:
one dark marker that slides to the picked item, arrow keys, and a fade at an edge when the
row scrolls; use it rather than a new row of pills. /threat is design C (George, 13 Dec 2026,
`components/StatesPicker.tsx`): the official level as a pill on the photograph, a row of
six round pictures (threats, a rule, then alliances), and the picked one opened below as
its photograph and every factor; `#<slug>` opens one, and on a phone `Segmented` switches
between Threats and Alliances so three faces show at a time with no sideways swipe. /news/outlets is design C made
more visual (George, 13 Dec 2026): `components/Newsstand.tsx` sets every outlet out left to
right on one identical cover, piled where they share a score: the name in our own type, the
same for all, never a logo or a masthead style (George: "extremely inconsistent"), over the
newest picture from its own feed, or a library photograph where there is none, which the
page says. The Sun always shows its bus (`PINNED`). These covers are drawings, not cards, and stay
on this page. Below, `components/WhoCoversWhat.tsx` takes one subject at a time, picked by a
round photograph, and sets every outlet we can count against the press average, with its
story count printed. Issues only, never a party or leader, and it opens on whichever the
press covered most in the last 30 days, so the news picks the subject and we do not;
`#covers-<slug>` opens one. Every polling day on the elections pages
is the one red, general or by-election (George, 12 Dec 2026: no gold).

## Motion

Two patterns, both in `app/globals.css`. The movement in them is declared inside
`@media (prefers-reduced-motion: no-preference)`. Anything animated from a hidden start
state must end visible without help: CSS keyframes hold their last frame with `both`, and
the scroll reveals are rescued by `Reveal.tsx` and the `<noscript>` rule in the layout.

The opening of each page composes itself once, on load: words rise out of a soft blur in
reading order (`.rise`, delayed per line), the photograph settles in behind them
(`.settle`), and bars draw from the left (`.bar-grow`). Pure CSS, no JavaScript.

The blur is 5px everywhere except the front page's opening, which keeps 12px
(`--rise-blur` on `HeroRace`). The deeper blur read as overdone once it was on every page
and every section; do not raise it again.

Everything below the fold uses `components/Reveal.tsx`, which rises and un-blurs a group
when it scrolls into view and staggers its children with CSS delays. Mark the children
with `.reveal-item`, or put `.reveal-kids` on the Reveal to stagger its direct children.
Every `SectionHeading` already reveals itself (except a page's `h1`), so do not wrap one
in another Reveal. Each front-page section is a Reveal.

Anything tappable that is not a `.pill` takes `.tap`, which presses it in slightly the
moment a finger lands, so the page answers before the next one loads.

A reader whose phone has Reduce Motion switched on gets what iOS itself does: no
movement, but dissolves. Nothing rises, scales, draws or wipes; the words still come in
out of the soft blur. Keep it that way rather than switching everything off, which is
what the site used to do, so a phone with Reduce Motion on never saw the blur at all.

The poll figures never count up. On a site whose whole claim is that every figure is
checkable, a number spinning to its value reads as decoration. The bars may move; the
numbers appear.

## Search and share metadata

Every page's metadata goes through `pageMeta()` in `lib/seo.ts`: title, description, the
page's own canonical address and its share card. Do not hand-write a `metadata` object.
The root layout deliberately sets no canonical (every page that forgot its own would
inherit it and point at the front page), and a page that sets `openGraph` without the
helper loses the share picture, because a page's `openGraph` replaces the layout's rather
than merging. A page with its own `opengraph-image` file passes `ownCard`.

Titles are written for how people search and kept to about 60 characters; the helper
drops the " · ukpoliticshub" suffix when it would push a title past that. Descriptions
stay under 160 (`clip()` shortens running copy at a sentence or word). A new page also
goes in `app/sitemap.ts` with an honest `lastModified` or none, and a templated page gets
a `BreadcrumbStructuredData` trail named as the menu names its section.

## Neutrality

The site is not endorsed by or affiliated with any party and is read from across the
spectrum. Copy should be reportable rather than persuasive: state the figure and the
source, print the dispute where one exists, and let the comparison do the arguing. Party
logos are trademarks and are not reproduced. The crests drawn by
`components/PartyEmblem.tsx` are the site's own engravings, not the parties' marks, and are
the only party symbol used, including as the badge on a portrait. Portraits are
Wikimedia-licensed and carry attribution at `/colophon`.
