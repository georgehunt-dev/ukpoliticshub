# Build log

Everything built on ukpoliticshub.com, newest first: one line per change,
with the commit it went out in, and George's call where he made one.
`git log` has the detail; this is the readable record of what the site has
become and why.

**Add a line with every push to `main`.** Put it under today's date (start
the heading if it is not there), say what changed in plain words, and quote
George where the change was his call. No em dashes, as everywhere else.

Five jobs run on their own and are not logged one by one:

- the poll average is recorded every morning (`record-polls.yml`), copied
  from the hand-kept `data/polls.ts`, so the average itself is logged here
  when someone refreshes it;
- outlet coverage is recorded daily (`record-outlet-coverage.yml`);
- the day's biggest both-sides stories are recorded every evening for the
  Sunday email (`record-week-stories.yml`);
- council by-elections and their results are fetched three times a day from
  Democracy Club (`fetch-byelections.yml`);
- every seat's MP is checked against Parliament's list each morning
  (`check-mps.yml`).

## 27 December 2026

- Poll average brought up to 24 December from PollCheck's 7-poll moving average: Labour 27.4, Conservative 22.6, Reform UK 20.7, Lib Dem 10.4, Green 9.4, Restore Britain 4.4 (was 28.7, 22.3, 20.0, 9.1, 9.9 and 4.4 on 18 December). YouGov's polls of 13-14 and 20-21 December added from its own write-ups, and its trend note moved to the newer one. Saturday polls refresh, run a day late. Pushed with `[no deploy]` because the site is still paused until 16 Jan 2027.

## 19 December 2026

- Poll average brought up to 18 December from PollCheck's 7-poll moving average: Labour 28.7, Conservative 22.3, Reform UK 20.0, Green 9.9, Lib Dem 9.1, Restore Britain 4.4 (was 29.1, 21.3, 21.1, 10.0, 8.9 and 5.0 on 12 December). Saturday polls refresh. Pushed with `[no deploy]` because the site is paused until 16 Jan 2027; the next ordinary deploy carries it.
- Vercel paused the site on 17 Dec for going over the free plan (Fast Origin Transfer, 10.26 GB of 10 GB in 30 days), and it stays paused until 16 Jan 2027. Usage is now cut so it stays inside the plan: pages rebuild at most hourly, not every 10 minutes; the refresh job runs every 3 hours by day, not every 15 minutes; outlet coverage and index coverage are saved without a deploy of their own (`[no deploy]`); and the refresh and weekly-email jobs report a paused site instead of failing. The rules are in `CLAUDE.md` under "Hosting: the free plan".
  George: "I dont want any costs on this project" and "let's wait".

## 14 December 2026

- All six state and alliance scores re-checked against the latest evidence. Russia 57 to 60, which takes it from Elevated to High: cyber 58 to 68 (the first known offensive cyber attack by the Russian state on the UK, attributed on 14 December), direction 70 to 78, designation 74 to 77. It sits right on the line (59.75 before rounding). Iran 52 to 55: cyber 42 to 50, direction 66 to 70, institutions 30 to 33, UK soil 74 to 76. NATO 65 to 63: operational contribution 75 to 70, cohesion 50 to 45. China 40, the United States 59 and France and the EU 61 are unchanged. The "1,000 days" report is about Britain's readiness, so it counts under NATO and not as Russian pressure; the G20 speech and the first Burnham and Xi meeting are noted and moved nothing. The log of score changes on each page now covers the alliances too.
  George: "Publish these fixes, but before doing so, run through the threat and alliances scores and see if these need altering at all."
- A check of the whole site: every page and link, all 650 seats' votes against the Commons Library, and the claims on the party, threat, government, poll and election pages against their sources. Put right: three Westminster by-elections that were missing (Runcorn and Helsby, Aberdeen South, Arbroath and Broughty Ferry); council by-elections between 18 September and 7 December, when the fetch was failing, and back to May; Richmond Park's Green vote (3,416, not 2,728); candidates' names printed surname first in Holborn and St Pancras; the date Restore Britain registered, and facts about Wes Streeting, Yvette Cooper, Richard Tice and Andy Burnham; the polls, approval and small-boat figures brought up to 11 December; and two dead links. The profile panels no longer say "We never see them", which stopped being true when accounts began. The by-election job now asks about missing vote counts for 30 days, not 120.
  George: "Scan the site for any other errors too."
- MPs are now checked against Parliament's own list every morning (`scripts/check-mps.mjs`), where before the list was refreshed by hand. Camborne and Redruth is put right: Perran Moon went back to Labour on 10 December and was still shown as an independent. The party pages count their MPs from the same list, so Labour's reads 405; the line at the top of each was also being cut off in the middle ("411 won"). A seat with no MP now says so. The check changes nothing if Parliament's list is not whole, or if more than 25 seats change at once.
  George: "Yes" to "correct Camborne and Redruth, add a daily check of Parliament's MP list, and publish both".
- "When your MP changes", redesigned as the reader's seat on a front page: the MP's photograph and three figures, then how the vote moved, set like the weekly email's polls, and who to ask for help. It has four versions: a by-election, a general election with a new MP, the same MP again, and an MP who changes party, which keeps George's first design with a picture of the seat. It is still switched off, and Settings still says "Coming soon": the only way to see it is the sample a signed-in reader asks for, which now shows the last thing that really happened in their own seat and says at the top that nothing has just changed. The earlier shares, and where each MP sat before, come from the House of Commons Library and Parliament's Members API (`scripts/fetch-mp-history.mjs`). An MP recorded as independent is said to "sit as an independent", not to have left, because Parliament's record does not say who ended it. The page frame is now shared with the weekly email (`lib/email-page.ts`), which comes out the same as before.
  George: "I like the main photo in A of the new MP and also when they leave. However, I really like in B [...] that shows the results the similar way that we show the polls"; "for someone leaving, I really like the A [...] that doesn't need any changes"; "yes, build and publish them, keep the alert off."
- The cookie box is gone, and Google Analytics with it: the box was there only to ask for Google's cookie, and it covered nearly a third of a phone's first screen on every first visit. Visits are still counted by Vercel Analytics, which uses no cookies. Cookies left by anyone who had accepted are deleted on their next visit. The privacy page and the FAQ say so, and two lines there that were out of date since accounts began ("No accounts", "answers never leave your device") are put right.
  George: "do number 9 please" ("Remove the cookie box").
- The weekly email now goes to everyone with an account unless they say no, in place of only those who ticked a box. The sign-up form says so and has a box to refuse it; the Settings switch and the link in every email still stop it for good. The privacy page, the email's own small print and the samples say the same. An edition can also be asked for from the repo (`data/weekly-send.txt`).
  George: "emails should go to everyone unless they specifically opt out. they shouldn't have to opt in."
- The weekly email is switched on. It goes out on Sundays from 9am UK time to readers who asked for it: an unticked box when they make an account, and a switch in the Settings tab of their profile. Every email carries a link that stops it without signing in, and Gmail's and Apple Mail's own unsubscribe button works too. The accounts made before it began were put on the list by George; their email says so, and so does the privacy page, which changed first. The choice is kept on the account (`lib/weekly-list.ts`), so the database did not change.
  The stories are the three George picks on Saturday night (`scripts/pick-week.mts`, `data/weekly-picks.json`). With no pick by then, the site's own top three go. Vercel's cron sends it and `weekly-email.yml` asks again later that morning; each reader is sent an edition once however often it is asked. The edition for 7 to 13 December is the first.
  George: "we'll need to make a decision on which ones go into the weekly email. If you don't get a response from me about this on a Saturday night, then push it automatically"; "set up the schedule for 9 am Sunday morning"; "Put everything else live."
- Weekly email, redesigned as the newsstand: the top three stories, each with a front page from the left and one from the right under a centre outlet's headline, then the polls, your seat and elections. Pictures throughout, all from our own licensed library and cropped by `/email-image`; curved corners everywhere. It goes out on a Sunday and carries the dates of the week that ends that day, Monday to Sunday. The top stories are the ones most outlets covered; a report counts only if it matches the printed headlines directly, after a trial on 7 to 13 December found unrelated stories about the Prime Minister being counted as one. It is still only a sample, sent from Settings on /you to the reader who asks. The polls show the last published average beside this one and no change figure of our own. The evening's biggest stories are now recorded, so a Sunday email can look back over the week.
  George: "Newstand is cool, but we need visuals in there. maybe top x3 stories of the week? then the polls, your seat, and elections"; "dont use square images. use curved edges"; "We'll send the email on a Sunday morning".

## 13 December 2026

- Create account: the tick box for saving a vote now reads "Save who I'd vote for to my account (optional)". It still starts unticked, and what is kept has not changed.
  George: "This needs re wording to be simplified".
- The Sun's cover on the newsstand is now always a photograph of its own red bus, from Wikimedia Commons and credited on the photo credits page, rather than whatever its feed has. The line under the newsstand says so.
  George: "Maybe find a licence sun image?"; "Use the bus. Then ship."
- Which papers are left wing, design C, made more visual. Every outlet now stands on a newsstand from left to right, on one identical cover: its name in the same lettering, then the newest picture from its own feed, or a library photograph where it has none, piled up where they share a score. Below it, "Who covers what": pick a subject by its photograph and see every outlet against the press average, with the story counts. It opens on the subject the press covered most in the last 30 days. The placements, the figures and how they are worked out are unchanged; a new helper, `attentionBySubject`, turns the same index round to show one subject across every outlet.
  George: "I like C. Build it"; "Anyway to make it more visual?"; "Make it say their name and not the logo. It looks extremely inconsistent"; "Change the sun image to smt else. Then ship that".
- Menu, design B. The Ask box leads, then the six places as tiles (News, Parties, Compare, Elections, Your area, Your profile; names alone on a phone), then the trackers as short links (Polls, Prime Minister, Threats, Crossings, The papers, Left to right, By-elections, 650 seats), then the small print. The trackers were missing from the Menu before, and on a phone its foot ran off the screen; it now fits a 360 by 640 screen and scrolls inside itself on anything shorter.
  The trackers fold under one row, closed until tapped, and the tile for the page you are on is a lighter navy rather than parchment, matching the header.
  George: "Build menu B"; "Have the trackers foldable so it's less visually cluttered"; "Remove what we stand for on menu" (it stays in the footer).
- Menu small print (Questions, How we work, Privacy) set to the left with a short upright line between each, instead of spread across the panel.
  George: "Shift to the left with these three align left, with a short line vertically to separate".
- Threats & alliances, design C. The official terrorism level is a small pill on the photograph (Severe, GOV.UK, marked official), with its full five-rung scale lower down. Below, a row of six round pictures, three state threats then three alliances; picking one opens its photograph and score beside every factor, each a tap away from its evidence and sources, with a link on to its full page. `#russia`, `#nato` and the rest open the page on that one, and the arrow keys move along the row. On a phone a Threats | Alliances switch sits above the faces so all three of a group fit without swiping.
  George: "threats & alliances C"; "on mobile for C t&a's, add a toggle between ts and As so you dont need to scroll left & right to see all 6".
- Channel crossings, design A. A compact photograph, then this year's figure with the same point in 2025 and 2024 beside it, then "The full picture" one view at a time on the switcher (By year, Asylum system, The parties, Explained) instead of one long scroll. `#by-year`, `#asylum-system`, `#parties` and `#explained` open a view; every view is still in the page for search. The parties are now in alphabetical order. Every figure and source is unchanged.
  George: "channel crossings A".
- /you Overview tidied: the seat card is now a band across the top (seat and MP, majority, full result), with every party's position on your issues full width under it, three to a row. On a phone the issue buttons swipe sideways instead of stacking.
  George: "this UI is a little scrambled, and needs tidying up a bit. design is good, but spacing and positioning is poor".
- Emails, step one. /privacy#email now covers the three opt-in emails (weekly briefing, election reminder, MP alert) and samples. Settings on /you lists them as coming soon, with "Email me a sample of each", sent from ukpoliticshub.com through Resend, once an hour at most. Fixed the phone profile running off the side: the "full positions" button label was wider than the screen.
  George: "please update that. And then also send those three test emails from the actual UK Politics Hub service"; "mobile UI is off on the profile page".
- Your profile, design B, and the reader's circle in the header. The circle sits left of Menu on every page: photo or initials (navy, white ring) signed in, a plain figure signed out. Your area leaves the header pill for the Menu, and the pill's sections are centred on it. /you has the reader on the photograph and three tabs: Overview, Settings, Account, with an optional name and photo, password change and a download of everything held. /privacy covers the name and photo first.
  George: "I think B's the best ... add like a little profile circle that goes to the left of menu"; "needs to be navy with the white text ... with the white ring around it"; "the top bar needs to be centralised".
- Reader accounts switched on: a Supabase project in London (profiles and the Ask log set up, sign-up without a confirmation email, links pointing at ukpoliticshub.com), its three keys in Vercel beside the Resend key. Sign-up, the welcome email and the Ask log now run for real.
  George: "set it up so it actually works".
- Welcome email: one email when a reader makes an account, with London at the top, "You're in.", their MP and how their seat voted, the issues they picked with every party's position, and Ask. A part they skipped becomes a way in instead. Never carries their vote. Sent once, only to the signed-in reader's own address, by Resend; off until `RESEND_API_KEY` and the Supabase keys are in Vercel. /privacy#email rewritten to say so (`lib/welcome-email.ts`, `app/api/account/welcome`)
  George: picked B2 of five drafts, "get the Union Jack and the... logo... in line with the photo credit", and "don't put the party they vote for on them".

## 12 December 2026

- A face for every MP: 597 official portraits added, so 647 of the 650 sitting MPs now have one wherever the site shows them (Your area, seat pages, Ask). Each comes from the MP's Wikimedia Commons entry, matched by their parliament.uk member ID, and only freely licensed files were kept (almost all CC BY 3.0, credited ©House of Commons, as Parliament asks); every credit is on /colophon. Mark Hendrick's picture is a European Parliament one, not free to reuse, and Cathal Mallaghan and Alison Taylor have none on Commons, so those three keep no face (`scripts/fetch-mp-portraits.mjs`)
  George: "cant see an image of my MP", then "yes, get all the MP photos".
- Your area, checked live: the closest seats (margins that round to 0.0 points, like Hendon on 15 votes) say "among the closest seats in the country" rather than "safer than 0", ties on the scale go to the smaller majority in votes, and an MP without a licensed photograph gets no empty circle (the site holds photographs of 50 of the 650 MPs)
  George: "cant see an image of my MP".
- Your area redesigned (design A2 of six mocked up on a MacBook and an iPhone). Before a reader gives a postcode, the page opens on the vote question as a small navy box, and all 650 seats on one scale from knife-edge to safest (Basildon and Billericay, North Durham, Bootle) with the lowest and highest turnout. Once a seat is found in the search, or is in the reader's profile, it fills in on the page: the MP's face, majority, turnout and who came second, and how it compares with the other 649 (safer than how many seats, the swing that would lose it, turnout and the top two parties' shares against the UK), then the seats most like it. All worked out from the 2024 results already on the site. The closest and widest lists are gone; the four nations now show their parties, and every seat is an A to Z away. The map and by-elections were dropped
  George: the old map "looks really poor… very messy", "do we not want it to be more about constituencies?", then "I like A2… ship that".
- The vote question offers only "Someone else" and "I wouldn't vote" beside the parties, everywhere it is asked; "Not sure yet" and "Prefer not to say" went, and the question can now be skipped instead, so nobody has to state a political opinion to go on. The front page box now says three quick questions, which is how many there are
  George: "only give other people two options".
- Compare redesigned: the two parties' faces head two columns and the answer sits above the fold, with no navy banner; the issues are a sliding switch, each issue has its own address (`/compare#green-vs-reform/housing`), and on a phone you swipe between issues. Sources always show. The long list of every pairing is gone; a pair page ends on the pairings that share a party. Face rings are true circles
  George: "a really big upgrade… a lot more simple", and of the pairings list, "do we need this??".
- How we work (methodology) checked line by line against the site and corrected: the polling average is named as PollCheck's 7-poll average, the polls are listed on /polls, the seats example is the real 2024 result from the Commons Library, and a broken sentence is mended. Added: no advertising and no party money, not a government site, parties always listed alphabetically, Restore Britain's polling caveat, how the news desk sorts left, both sides and right, how policies are compared, where election, MP and postcode data come from, how Ask works and that it never says how to vote, and where pictures and crests come from
  George: "make sure it's 100% accurate, up to date, and aligned with what it needs to cover".
- Poll average to 12 December (PollCheck): Labour 28.4, Conservative 21.4, Reform UK 20.7, Greens 10.0, Lib Dems 9.6, Restore Britain 4.9. Opinium's 9-11 December poll added to the list from its own write-up (Labour 29, Reform UK 22, Conservatives 20). The site footer is drawn at nine tenths of its old size from tablet width up
  George: "this is at 90% but I want it to be at that size on 100%".
- Elections redesigned: it opens on Westminster from above (Big Ben and the City behind), then the next polling day set large with the general election deadline beside it, a month switch over a small calendar with each polling day's contests beside it, and Results folded by month. Every polling day is the same red, general or by-election; the gold is gone. The council by-elections page opens on a Kent polling-station sign and is set the same way: the date large in the margin, each ward with its parties as coloured dots, results ruled in the winner's colour with the majority, older results folded away. The gap above the site footer is shorter on every page. A shared switch (`components/Segmented.tsx`) with one sliding marker now runs the Coming up and Results tabs and the month switch
  George: "why are we using gold?", "love that, beats the polling one" (the Westminster photo), "that UI needs a lot of work. It's basically just text" (by-elections), "so much dead space here".
- News desk, after George looked at it on his phone and a 24-inch monitor: the London photograph is about a third shorter so the stories show without scrolling, the Left, Both sides and Right switch stays at the top instead of following the reader down, the "6 outlets · both sides" labels are gone, and a broken Guardian picture is fixed (the Guardian signs its picture addresses, so asking it for a bigger size was refused)
  George: "the photo of London is way too big" and "I don't think you should be able to see it when you scroll".
- The news page is redesigned as a news desk: what only the left is running, the stories both sides are running with their headlines set against each other, and what only the right is running, under a left-to-right balance bar; on a phone, Left, Both sides and Right switch between them. Stories are now matched across papers by their wording rather than only by subject, and up to 50 a paper are read instead of 12 (217 headlines on the day, 9 stories found on both sides against 3). BBC and Guardian pictures load at full size. Outlet coverage counts rise from today because more of each paper is read
  George picked this design from three: "I really like A… especially as it says both sides, left and right", and on matching: "we need to find as many as possible that match up".
- The morning email is gone: the pop-up, the boxes on the front, news, election, seat, outlet and threat pages, and its endpoint (no mailing provider was ever set up, so it told everyone sign-ups were not open). In its place, one profile pop-up ("Create your free profile", shown once, after reading; plain parchment, swipe down to close on a phone, an X on a laptop, no "Not now") and a profile invitation at the foot of seat and by-election pages; the end of the profile questions offers "Tell a friend"
  George: "this one email each morning, I think that we should drop" and "the main thing is getting people a profile".
- Sharing a seat or a by-election now leads with WhatsApp, dark, then small X and Facebook logos and Copy link; a phone gets WhatsApp and its own share sheet. Email and the written network names are gone
  George: "WhatsApp is the primary one", logos, no Instagram.
- A by-election result shared on WhatsApp now sends the link with "Our local election results are in 👀" under it
  George's wording.
- Resend set up for ukpoliticshub.com (account georgehuntpersonal, Ireland, tracking off), with its three DNS records added at GoDaddy, ready for the welcome email; nothing sends yet

## 11 December 2026

- New page, /parties/left-to-right: the six parties in order with our placement and note for each, and the questions people search for (most left-wing, most right-wing, the centre), linked from the parties page and each party's quick facts
  George, on the SEO plan: "do all three in that order".
- Quick facts at the top of every party page: the questions people search for (leader, MPs, members, left or right, polling, founded), worded as they type them and answered from the page's own figures
  George, on the SEO plan: "do all three in that order".
- By-election results checked every hour on the night of a count and the morning after, not three times a day
  George, on the SEO plan: "do all three in that order". The 10 December results reached the site at midday the next day.
- Ask keeps the questions people type (no IP, cookie or account; postcodes, emails and phone numbers stripped; 90 days), switched on by the Supabase keys
  George: "yes please. this is huge."
- No "X-Powered-By: Next.js" header on fresh responses
  Flagged by a seobility.net audit; George: "yes push it".
- Head-to-head pages worded the way people search: "Reform UK vs Restore Britain: what's the difference?", the answer first (placement, leaders, poll average, sourced issues), the other order redirects, and every party page links to its five
  George: "build the vs pages", after Search Console showed queries like "reform uk vs restore uk" and "difference between labour and green party".
- Build log started, back-filled from the history since 14 August
  George: "make a build log too for the site to keep a track of all we do".
- Council by-election results for 10 December 2026 (`8505e9b`)
  George: "add by election results pls".
- Ask: never leave half a sentence, name parties as a sentence would (`569127a`)
- Ask: cut a headcount opening off a reply, refuse one anywhere else (`8d7f85b`)
- robots.txt: turn away training-only crawlers, keep the ones that cite us (`9aa6a81`)
  Vercel origin transfer was at 5.48 of 10 GB, mostly AI training crawlers on seat pages. George approved the list as written, ClaudeBot blocked included.
- Party, threat, news and seat pages open on their photograph (`ee66bb6`)
  George: the party page loaded "too low"; it should load the way it looks once scrolled.
- Poll average to 11 December 2026 (PollCheck) (`6bba65a`)
  George: "update polls pls".

## 9 December 2026

- By-election results from Democracy Club, refreshed three times a day (`f086d7a`)
- Seat and by-election pages: answer first, sharing, local links, past polls back (`bd479b0`)

## 8 December 2026

- Ask answers from GOV.UK too, three questions then an account, friendlier replies (`c14a792`)
  George: "only ours and theirs" (GOV.UK); three questions then email and password; "expect users to ask things like this" (who should I vote for).
- Ask: meet an opinion with the facts, never with agreement (`4573b19`)
  Replies had said "plenty of people share that view": the site never says how many people think anything.
- Conversational answers, header a smudge higher, footer without the section lists (`d6aa4fd`)
  George: "a little more conversational than first principles"; the header pill "a smudge higher".
- Redeploy so the Ask chat picks up the Anthropic key (`fef0345`)
- Ask chat in place of the search and the six-figure bar (`8447dc9`)
  George: "I really don't like the bar" (the six key figures).
- Search with an AI sparkle, Menu at every size, FAQ, British back page (`cdbc05a`)
  George asked for British, "traditional and classy", not American. Dark mode built and dropped at his call.

## 7 December 2026

- Six key figures: a gauge for each in place of the sentence (`aee796e`)
- Front page: No.10's door between the line and the standings (`4d1f323`)
- Front page v1.2 on phones: rounded hero, raised figures, swipe rows (`6ee9aab`)
- A faint pale-blue Union Flag behind the countdown and the masthead cards (`d24eb54`)
- Share card address follows the poll date; /you through pageMeta (`0b801e1`)
- Share cards redrawn in the v1.2 look: No. 10, the line, the race on glass (`400ff4e`)
- Fix by-election countdown: polls close at 22:00 UK time in winter too (`729f321`)
- Front page v1.2 for wide screens, and a reader profile kept on the device (`5e6f84a`)
- SEO pass: canonical and share card on every page, titles that fit, breadcrumbs (`a474d8b`)
- The hub: a Union Flag roundel as the site's mark, replacing Vercel's favicon (`449c04f`)
  George: "let's just use the Union Jack flag".
- Phone pass: Menu button, tabbed Elections, search on Your area, dusk Westminster (`3864e3f`)
- Add Google Search Console verification tag (`db24fc0`)
- Let scroll reveals wait for the reader (`e17ca1a`)
- Phone polish: calmer tab bar, readable opening, motion everywhere, policies one issue at a time (`193b43c`)
- Redesign the whole site in the v1.1 look (`2043e02`)
  George, once live: "HUGE upgrade!!"

## 6 December 2026

- Refresh all six party dossiers to 6 December (`bf63463`)
- Review threat and partnership assessments to 6 December (`2d969fb`)
- Add the Holborn and St Pancras by-election; check every result against Parliament (`b22a170`)
- Refresh immigration to 3 December, and fix a like-for-like error (`78e1be8`)
- Replace the hand-typed fallback news with a real feed snapshot (`c1adc55`)
- Stop claiming the Telegraph is in the news table (`563d8a6`)
- Refresh PM ratings, and correct three sourcing errors on /prime-minister (`186127a`)
- Refresh the poll average to 3 December: Conservatives now second (`d30844e`)
- Fetch council by-election candidates from Democracy Club's public CSV (`986aac4`)
- Refresh sitting MPs and by-election results from Parliament to 6 December (`4391f34`)

## 28 September 2026

- Refresh the poll average and the polls behind it to 26 September (`b216b5d`)

## 29 August 2026

- Fix two mobile faults on the comparison and revealed pages (`3b8cec0`)
- Raise the Russia assessment to 55, and show what moved it (`98bba4b`)
- Rebuild the compare pages around a visible picker, leaders and polling (`e00f892`)
- Add the support link to the mission band and the mission page (`ae61c7e`)
- Give every storyline a title instead of "One story, 3 mastheads" (`5b0ef76`)
- Close the ask answer from the top, and keep subject pages on their subject (`665bd24`)

## 28 August 2026

- Correct the Search Console permission advice (`55a9e17`)
- Add A to Z constituency hubs so the seats are not behind one 650-link page (`71029f1`)
- Add a weekly index-coverage audit against Search Console (`62f3eed`)
- Give the sitemap honest lastmod dates (`b559ba8`)
- Refresh the individual polls, and stop claiming the list is complete (`5689ce7`)
- Refresh the poll average to 27 August, and weight the leader's figure (`067aca6`)
- Compose the opening screen on load, and set the title on one line (`acd782c`)

## 27 August 2026

- Set the four values as a plated strip, revealed on scroll (`08b2876`)
- Remove em dashes from prose across the site (`8560c0c`)
- Add a mission page, and remove the briefing (`61f6ed2`)

## 24 August 2026

- Give every outlet page its own share card and page image (`4371dfa`)

## 22 August 2026

- Rebuild the outlet pages around the question people actually type (`2df5193`)
- Put the three state threats on one scale (`de7243c`)

## 21 August 2026

- Replace the four nation photographs with 628 local ones (`cd62c72`)

## 20 August 2026

- Give every by-election page a photograph of its council area (`67cf4c0`)
- Simplify the by-election band and box the countdown (`fd5f2bf`)
- Add a live by-election countdown to the front page (`f7e0fdb`)
- Balance the opening screen: break the headline, close the gaps (`79ea1e0`)

## 19 August 2026

- Size the opening screen to end at the fold (`239a42e`)
- Move the AI disclosure off every page and onto the answer (`dc2e2eb`)
- Say what the site is, once, above the front page (`c4e1260`)

## 18 August 2026

- Front page email asks for constituency and year, like everywhere else (`15a98ca`)
- Your Area: postcode and place search, and a verdict on every seat (`88ebc92`)
- Give the section image wash a separate shape on phones (`0167efa`)
- Rebuild /elections as a countdown board with a stronger photograph (`6effa27`)

## 17 August 2026

- Lead the front page with one story told from both sides (`34d9332`)
- Decode the entities feeds actually publish (`8a16174`)
- Two UI fixes: the grey strip beside the tiles, and landing mid-page (`64cf531`)
- Outlet pages, built on measured coverage rather than a borrowed survey (`a2e546d`)
- Small inline signups that hand off to the prompt (`af21137`)
- Offer near-miss constituencies instead of dead-ending on a typo (`4ffef0e`)
- Rebuild the news section around subjects, left against right (`42c5d30`)
- Derive the year-to-date comparisons instead of storing them (`5321261`)
- Fill the 2025 crossings row, and correct 2024 to the final annual total (`3f46264`)

## 16 August 2026

- Split threats and alliances into their own pages, with photography (`d462813`)
- Widen the threat model beyond Russia, and add the alliance side (`ef50d7c`)
- Match the Conservative spectrum note to its new placement (`f0fc363`)
- Rebuild the spectrum strip, and revise the placements (`da17a65`)
- Level the two front-page columns (`5c54d2a`)
- Fix the ask bar answering the wrong party and the wrong subject (`6f760e4`)
- "Get told when it lands" opens the signup prompt, seat already filled in (`44ff0af`)
- Shrink the ask bar so the race leads the page (`911ce1a`)
- Use the full screen width (`1e10f9a`)
- New front page: race beside the morning email, six tiles, ask bar (`eefab44`)
- Front page: constituency lookup, and drop a label we shouldn't apply (`77fe59b`)
- Add constituency pages for all 650 seats (`1c23072`)
- First-visit signup prompt, with constituency (`4990625`)
- Give every Go deeper row a photograph (`8054196`)
- Cut the front page from twenty screens to eight (`4e8f21d`)
- Let the hero headline carry the section on its own (`89c92ed`)
- Tell agents the site is live, and where its rules are written (`60e07dc`)

## 15 August 2026

- Explain the jargon, and source each policy individually (`67be01e`)
- P5: the comparison view, as 25 real pages (`961feb3`)
- Fix the Buttondown integration: wrong host, and tags 403 on free plans (`76cc00d`)
- Tier 1: poll history, neutral wording, live signup, nav trim (`cd33984`)
- Compose the briefing from live data, and unfreeze the election countdowns (`032c208`)
- Label the briefing as a dated edition rather than implying it is today's (`e9d6b66`)
- Refresh workflow: skip cleanly when unconfigured instead of failing (`615ce13`)
- Add analytics: cookieless always-on, GA4 behind consent (`906a59a`)

## 14 August 2026

- Make the no-photograph monogram look like a decision, not a broken image (`b6a13aa`)
- Fill the policy gaps: 47 sourced positions, up from 34 (`c5e6988`)
- Rebuild the party pages: leader-led header, comparable policy grid (`0ba8b70`)
- Correct apex IP to 216.198.79.1 and flag Deployment Protection (`d0b0134`)
- Correct the domain instructions for GoDaddy, and rule out GitHub Pages (`ee7d8da`)
- Add scheduled refresh and search-engine freshness signals (`a329b60`)
- Build ukpoliticshub.com (`7f1a4c0`)
