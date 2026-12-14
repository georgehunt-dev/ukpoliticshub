import { emailWeek } from "@/lib/email-week";
import { words, type EventStory, type NewsDesk, type NewsEvent } from "@/lib/events";
import { CONSTITUENCIES } from "@/lib/constituencies";
import { parties } from "@/data/parties";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import { getPortrait, personSlug } from "@/lib/portraits";

/**
 * The weekly email's top stories: the events most outlets covered, each with
 * one headline from the left, one from the right, a neutral title and a
 * licensed picture.
 *
 * The title is the centre's own headline, named as theirs, so the site never
 * writes its own line between the two sides. Where the centre did not cover an
 * event the email prints no title and lets the two headlines speak.
 */

export type StoryPicture = { file: string; position: string; alt: string; author: string | null; licence: string | null };
export type WeekStory = {
  /** How many outlets covered it, and in how many reports. */
  outlets: number;
  reports: number;
  title: EventStory | null;
  left: EventStory;
  right: EventStory;
  picture: StoryPicture;
  /** Every report matched to it, so a story recorded on two nights is counted once. */
  urls: string[];
};

/** Politics and policy only: royal stories are left out, as royal pictures are. */
const ROYAL = /\b(prince|princess|duke|duchess|king charles|queen|royal family|royals)\b/i;
/** Running blogs and signed opinion make poor front pages: their headlines are not about one event. */
const LOOSE = /\blive\b|as it happened|latest:|^latest\b| \| /i;
/** A headline wholly in quote marks is an opinion piece. */
const OPINION = /^['‘"“].*['’"”]$/;
/** Questions and explainers are about a story rather than the story itself, so they are printed only when nothing plainer matches. */
const EXPLAINER = /\?$|\?['’"”]?\s|^(what|how|why|who|where|inside|key questions|the key questions|\d+ )/i;

/** What a library photograph can honestly stand for. First match wins, so the particular comes before the general. */
const SUBJECTS: [PhotoSlug, RegExp, position?: string][] = [
  // Cropped wide, the library's own setting cuts the star off the tower.
  ["russia", /\b(russia|russian|putin|kremlin|moscow)\b/i, "50% 12%"],
  ["iran", /\b(iran|iranian|tehran)\b/i],
  ["china", /\b(china|chinese|beijing)\b/i],
  ["royal-navy", /\b(defence|armed forces|navy|military|army)\b/i],
  ["nato", /\bnato\b/i],
  ["united-states", /\b(trump|white house|washington)\b/i],
  ["europe-eu", /\b(eu|brexit|brussels|european union)\b/i],
  ["health", /\b(nhs|social care|corridor care|hospitals?|doctors?|nurses?|waiting lists?)\b/i],
  ["energy", /\b(energy|net zero|wind farms?|north sea|power stations?)\b/i],
  ["justice", /\b(courts?|prisons?|sentenc\w+|judges?)\b/i],
  ["election-count", /\b(by-elections?|local elections)\b/i],
  ["economy", /\b(budget|inflation|interest rates?|tax|taxes|bank of england|economy)\b/i],
  ["scotland", /\b(scotland|scottish|holyrood|snp)\b/i],
  ["wales", /\b(wales|welsh|senedd)\b/i],
  ["northern-ireland", /\b(northern ireland|stormont)\b/i],
];
/** At least this share of an event's headlines must be about a subject, or name a person, before their picture stands for it. */
const ABOUT = 0.4;
/** Headlines sharing fewer words than this, everyday words aside, are not safely the same story, so the pair is never printed as one. */
const SAME_STORY = 3;
/** Two will do for the centre's headline, or for a pair whose reports also match closely. */
const NEARLY = 2;
/** How closely two reports must match to be one story: the news desk's own rule (lib/events.ts). */
const MIN_SHARED = 3;
const MIN_WEIGHT = 0.25;

const PEOPLE = [
  ...new Set([...parties.flatMap((party) => (party.leader ? [party.leader.name] : [])), ...CONSTITUENCIES.flatMap((seat) => (seat.mp ? [seat.mp.name] : []))]),
].map((name) => ({ plain: name.replace(/^(Sir|Dame|Dr)\s+/, ""), slug: personSlug(name) }));

/** No alt text: the picture sets the scene and the headline beside it says what happened. */
function libraryPicture(slug: PhotoSlug, position?: string): StoryPicture | null {
  const photo = getPhoto(slug);
  return photo ? { file: photo.file, position: position ?? photo.position, alt: "", author: photo.author, licence: photo.licence } : null;
}

/** Where politics happens, for a story no subject or person stands for. */
function plainPicture(taken: Set<string>): StoryPicture {
  const places = (["downing-street", "westminster", "westminster-above"] as const).map((slug) => libraryPicture(slug));
  return places.find((p) => p != null && !taken.has(p.file)) ?? libraryPicture("london")!;
}

function pictureFor(event: { stories: EventStory[] }, taken: Set<string>): StoryPicture {
  const free = (p: StoryPicture | null): p is StoryPicture => p != null && !taken.has(p.file);
  const share = (subject: RegExp) => event.stories.filter((s) => subject.test(s.title)).length / event.stories.length;

  for (const [slug, subject, position] of SUBJECTS) {
    if (share(subject) < ABOUT) continue;
    const picture = libraryPicture(slug, position);
    if (free(picture)) return picture;
  }
  // Otherwise whoever the reports name most, by full name, so a surname two
  // people share never puts the wrong face on a story.
  const named = PEOPLE.map((person) => ({ person, n: event.stories.filter((s) => `${s.title} ${s.summary ?? ""}`.includes(person.plain)).length }))
    .filter(({ n }) => n / event.stories.length >= ABOUT)
    .sort((a, b) => b.n - a.n);
  for (const { person } of named) {
    const portrait = getPortrait(person.slug);
    const picture = portrait ? { file: portrait.file, position: "50% 10%", alt: person.plain, author: portrait.author, licence: portrait.licence } : null;
    if (free(picture)) return picture;
  }
  return plainPicture(taken);
}

type Pages = Pick<WeekStory, "left" | "right" | "title"> & { score: number };
type Told = { stories: EventStory[]; options: Pages[]; outlets: number };

/** Half the headlines on any day name a leader, a party or the Commons, so those words say nothing about which story it is. */
const LEADERS = words(parties.map((party) => party.leader?.name ?? "").join(" "));
const EVERYDAY = words(
  `${[...LEADERS].join(" ")} labour tory tories conservative conservatives reform green greens party mp mps minister prime secretary government commons parliament westminster vote votes voted bill plan plans britain british uk reveal reveals revealed how here`
);

const outletsIn = (stories: EventStory[]) => new Set(stories.map((s) => s.outlet)).size;

/** How alike two reports are, weighing each word by how rare it is across the day's news. */
function comparer(all: EventStory[]) {
  const bags = new Map(all.map((s) => [s, words(`${s.title} ${s.summary ?? ""}`)]));
  const heads = new Map(all.map((s) => [s, words(s.title)]));
  const spread = new Map<string, number>();
  for (const bag of bags.values()) for (const w of bag) spread.set(w, (spread.get(w) ?? 0) + 1);
  const worth = (w: string) => Math.log((1 + all.length) / (spread.get(w) ?? 1));
  const sum = (ws: Iterable<string>) => [...ws].reduce((n, w) => n + worth(w), 0);
  const both = (a: Set<string>, b: Set<string>) => [...a].filter((w) => b.has(w));
  const mass = new Map([...bags].map(([s, bag]) => [s, sum(bag)]));
  /** Words two headlines share, everyday words aside. */
  const common = (a: EventStory, b: EventStory) => both(heads.get(a)!, heads.get(b)!).filter((w) => !EVERYDAY.has(w)).length;
  return {
    common,
    alike: (a: EventStory, b: EventStory) => 2 * sum(both(heads.get(a)!, heads.get(b)!)) + sum(both(bags.get(a)!, bags.get(b)!)),
    /** The desk's rule, and the two headlines themselves must share a telling word. */
    same: (a: EventStory, b: EventStory) => {
      const shared = both(bags.get(a)!, bags.get(b)!);
      return common(a, b) > 0 && shared.filter((w) => !LEADERS.has(w)).length >= MIN_SHARED && sum(shared) / Math.max(Math.min(mass.get(a)!, mass.get(b)!), 1) >= MIN_WEIGHT;
    },
  };
}

/**
 * The left and right headlines most alike, so the two describe the same thing,
 * with the centre's nearest as the title. One pair per pairing of outlets, best
 * first, so the stories can be given different outlets where there is a choice.
 */
function frontPages(stories: EventStory[], { alike, common, same }: ReturnType<typeof comparer>): Pages[] {
  const fit = (s: EventStory) => (LOOSE.test(s.title) ? -20 : 0) - (EXPLAINER.test(s.title) || OPINION.test(s.title) ? 12 : 0) - Math.max(0, s.title.length - 90) / 2;
  const side = (lean: string) => stories.filter((s) => s.lean === lean);

  const best = new Map<string, Pages>();
  for (const left of side("left")) {
    for (const right of side("right")) {
      const n = common(left, right);
      if (n < NEARLY || (n < SAME_STORY && !same(left, right))) continue;
      const score = alike(left, right) + fit(left) + fit(right);
      const key = `${left.outlet} ${right.outlet}`;
      if (score <= (best.get(key)?.score ?? -Infinity)) continue;
      const [title] = side("centre")
        .filter((s) => !LOOSE.test(s.title) && Math.max(common(s, left), common(s, right)) >= NEARLY)
        .sort((a, b) => +EXPLAINER.test(a.title) - +EXPLAINER.test(b.title) || alike(b, left) + alike(b, right) - alike(a, left) - alike(a, right));
      best.set(key, { left, right, title: title ?? null, score });
    }
  }
  return [...best.values()].sort((a, b) => b.score - a.score);
}

/**
 * The separate stories inside one of the desk's events. The desk joins reports
 * in a chain, so on 10 December 2026 three stories about the Prime Minister
 * ran together as one of 54 reports. Here a report counts only if it matches
 * one of the printed headlines directly; what is left is looked at again.
 */
function unchain(event: NewsEvent, compare: ReturnType<typeof comparer>): Told[] {
  const out: Told[] = [];
  let rest = event.stories;
  for (;;) {
    let best: Told | null = null;
    const options = frontPages(rest, compare);
    for (const { left, right, title } of options) {
      const heads = [left, right, ...(title ? [title] : [])];
      const stories = rest.filter((s) => heads.includes(s) || heads.some((h) => compare.same(h, s)));
      const outlets = outletsIn(stories);
      if (!best || outlets > best.outlets || (outlets === best.outlets && stories.length > best.stories.length)) best = { stories, outlets, options: [] };
    }
    if (!best) return out;
    const { stories } = best;
    out.push({ ...best, options: frontPages(stories, compare).slice(0, 8) });
    rest = rest.filter((s) => !stories.includes(s));
  }
}

/** One pair per story, with as few outlets printed twice as the day allows. */
function spreadOutlets(options: Pages[][]): Pages[] {
  let best: { pick: Pages[]; score: number } = { pick: [], score: -Infinity };
  const walk = (i: number, pick: Pages[], used: string[], score: number) => {
    if (i === options.length) {
      if (score > best.score) best = { pick, score };
      return;
    }
    const top = options[i][0].score;
    for (const pages of options[i]) {
      const outlets = [pages.left.outlet, pages.right.outlet];
      const repeats = outlets.filter((o) => used.includes(o)).length;
      // Measured against the story's own best pair, so a big event does not outvote a small one.
      walk(i + 1, [...pick, pages], [...used, ...outlets], score + pages.score / Math.max(top, 1) - repeats * 0.5);
    }
  };
  walk(0, [], [], 0);
  return best.pick;
}

type Size = Pick<WeekStory, "outlets" | "reports">;
/** Most outlets first, then the most reports. */
const bigger = (a: Size, b: Size) => b.outlets - a.outlets || b.reports - a.reports;
/** A headline from the centre that is not a question or an explainer. */
const plain = ({ title }: WeekStory) => title != null && !EXPLAINER.test(title.title);

/** The stories most outlets covered, first. One needs a report from each side to be told twice. */
export function weekStories(desk: NewsDesk | null, count = 3): WeekStory[] {
  if (!desk) return [];
  const all = [...new Set([...desk.events.flatMap((e) => e.stories), ...Object.values(desk.only).flat()])];
  const compare = comparer(all);
  const told = desk.events
    .filter((event) => event.left > 0 && event.right > 0)
    .flatMap((event) => unchain(event, compare))
    .filter(({ stories }) => stories.filter((s) => ROYAL.test(s.title)).length / stories.length < ABOUT)
    .map((story) => ({ ...story, reports: story.stories.length }))
    .sort(bigger)
    .slice(0, count);

  const taken = new Set<string>();
  const pages = spreadOutlets(told.map(({ options }) => options));
  return told.map((story, i) => {
    const picture = pictureFor(story, taken);
    taken.add(picture.file);
    const { left, right, title } = pages[i];
    return { outlets: story.outlets, reports: story.reports, left, right, title, picture, urls: story.stories.map((s) => s.url) };
  });
}

/** What scripts/record-week-stories.mts writes each night. */
export type StoryNight = { date: string; stories: WeekStory[] };

/** The words a story is told in, from its three headlines. */
const gist = (s: WeekStory) => words([s.title?.title, s.left.title, s.right.title].filter(Boolean).join(" "));
/** Two nights sharing this much of their wording are one running story. On 14 Dec 2026 different stories shared 0.11 at most, and other headlines on the same story 0.24 at least. */
const RUNNING = 0.2;

/**
 * The week's top stories from the nightly record and today's feeds. The feeds
 * hold only a day or two, so on their own a Sunday email would lead on
 * Saturday's news. A story that ran for several nights is kept once, as it
 * stood on its biggest night.
 */
export function topOfWeek(nights: StoryNight[], today: WeekStory[], now = new Date(), count = 3): WeekStory[] {
  const { from } = emailWeek(now);
  const all = [...nights.filter((n) => n.date >= from).flatMap((n) => n.stories), ...today].sort(bigger);
  const out: WeekStory[] = [];
  const seen = new Set<string>();
  for (const story of all) {
    const mine = gist(story);
    const running = out.findIndex((other) => {
      const theirs = gist(other);
      return [...mine].filter((w) => theirs.has(w)).length / Math.max(Math.min(mine.size, theirs.size), 1) >= RUNNING;
    });
    const again = running >= 0 || story.urls.some((u) => seen.has(u));
    for (const u of story.urls) seen.add(u);
    // As many outlets on another night, and a plainer headline: tell it as it stood then.
    const told = out[running];
    if (told && told.outlets === story.outlets && plain(story) && !plain(told)) out[running] = { ...story, picture: told.picture };
    if (again) continue;
    // Pictures are chosen a night at a time, so two nights can land on the same one.
    const taken = new Set(out.map((s) => s.picture.file));
    out.push(taken.has(story.picture.file) ? { ...story, picture: plainPicture(taken) } : story);
  }
  return out.slice(0, count);
}
