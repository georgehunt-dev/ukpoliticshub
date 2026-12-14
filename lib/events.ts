import { outletById } from "@/data/news";
import { leanOf, type Lean } from "@/lib/subjects";
import type { NewsItem } from "@/lib/types";

/**
 * The same event, found across mastheads.
 *
 * Subject pages group stories that name the same person or issue. This groups
 * every story in the feeds by the event itself, so the news desk can set the
 * left's headline beside the right's even when the story is about no subject
 * we track.
 *
 * Two stories are the same event when, published within three days of each
 * other by different mastheads, they share at least three words and those
 * words carry at least a quarter of the weight of the shorter story. Words are
 * weighted by how rare they are across the day's feeds, so "Burnham" on a day
 * he is in every headline counts for less than "Typhoon". Two stories that each
 * name someone the other never mentions are never matched: that is what keeps
 * one politician's water stockpile apart from another's.
 *
 * Measured on 12 December 2026: 225 stories, 9 events carried by both the left
 * and the right, against 3 found by subject grouping over the first 12 stories
 * per masthead. Grouping is by words, so a story re-worded beyond recognition
 * is still missed; the page says "only on the left" as "only so far as we can
 * match", never as a finding that the other side ignored it.
 */

export type EventStory = NewsItem & { outletName: string; bias: number; lean: Lean };

export type NewsEvent = {
  id: string;
  stories: EventStory[];
  left: number;
  centre: number;
  right: number;
  /** Carried by the right and by the left or centre. */
  bothSides: boolean;
  latest: string;
};

export type NewsDesk = {
  /** Events on two or more mastheads, both-sides first, then by size. */
  events: NewsEvent[];
  /** Stories not matched to the other side, by lean, newest first. */
  only: Record<Lean, EventStory[]>;
  spread: Record<Lean, number>;
};

const STOP = new Set(
  (
    "the a an of to in on for and or but is are was were be been with as at by from his her their its it this " +
    "that after over into says said say will would could not no new why how what who has have had amid more than " +
    "up out about we you they he she our your just then live latest news one two first last can may also all being " +
    "off back year years week day today"
  ).split(" ")
);

const THREE_DAYS = 3 * 86_400_000;
const MIN_SHARED = 3;
const MIN_WEIGHT = 0.25;

export function words(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[‘’'`]/g, "")
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map((w) => w.replace(/(ing|ed|es|s)$/, ""))
  );
}

/** Capitalised words after the first: the people and places a headline names. */
function names(title: string): Set<string> {
  const tokens = title
    .replace(/[‘’'`]s\b/g, "")
    .replace(/[^A-Za-z ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(1);
  return new Set(tokens.filter((w) => /^[A-Z][a-z]{2,}$/.test(w)).map((w) => w.toLowerCase()));
}

export function buildDesk(items: NewsItem[]): NewsDesk {
  const stories: EventStory[] = items.map((item) => {
    const bias = outletById[item.outlet]?.bias ?? 0;
    return { ...item, outletName: outletById[item.outlet]?.name ?? item.outlet, bias, lean: leanOf(bias) };
  });

  const bags = stories.map((s) => words(`${s.title} ${s.summary ?? ""}`));
  const named = stories.map((s) => names(s.title));
  const text = stories.map((s) => `${s.title} ${s.summary ?? ""}`.toLowerCase());
  const times = stories.map((s) => Date.parse(s.publishedAt));

  const df = new Map<string, number>();
  for (const bag of bags) for (const w of bag) df.set(w, (df.get(w) ?? 0) + 1);
  const idf = (w: string) => Math.log(stories.length / (df.get(w) ?? 1));
  const mass = bags.map((bag) => [...bag].reduce((sum, w) => sum + idf(w), 0));

  const clash = (i: number, j: number) =>
    named[i].size > 0 &&
    named[j].size > 0 &&
    ![...named[i]].some((n) => text[j].includes(n)) &&
    ![...named[j]].some((n) => text[i].includes(n));

  const parent = stories.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));

  for (let i = 0; i < stories.length; i++) {
    for (let j = i + 1; j < stories.length; j++) {
      if (stories[i].outlet === stories[j].outlet) continue;
      if (Math.abs(times[i] - times[j]) > THREE_DAYS) continue;
      if (clash(i, j)) continue;
      let shared = 0;
      let weight = 0;
      for (const w of bags[i]) {
        if (bags[j].has(w)) {
          shared += 1;
          weight += idf(w);
        }
      }
      const floor = Math.min(mass[i], mass[j]);
      if (shared >= MIN_SHARED && floor > 0 && weight / floor >= MIN_WEIGHT) parent[find(i)] = find(j);
    }
  }

  const groups = new Map<number, EventStory[]>();
  stories.forEach((story, i) => {
    const root = find(i);
    groups.set(root, [...(groups.get(root) ?? []), story]);
  });

  const events: NewsEvent[] = [];
  const grouped = new Set<EventStory>();
  for (const group of groups.values()) {
    if (new Set(group.map((s) => s.outlet)).size < 2) continue;
    group.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
    const count = (lean: Lean) => group.filter((s) => s.lean === lean).length;
    const left = count("left");
    const centre = count("centre");
    const right = count("right");
    const bothSides = right > 0 && left + centre > 0;
    events.push({ id: group[group.length - 1].url, stories: group, left, centre, right, bothSides, latest: group[0].publishedAt });
    if (bothSides) for (const s of group) grouped.add(s);
  }
  events.sort(
    (a, b) =>
      Number(b.bothSides) - Number(a.bothSides) ||
      b.stories.length - a.stories.length ||
      Date.parse(b.latest) - Date.parse(a.latest)
  );

  const only: Record<Lean, EventStory[]> = { left: [], centre: [], right: [] };
  const spread: Record<Lean, number> = { left: 0, centre: 0, right: 0 };
  for (const s of stories) {
    spread[s.lean] += 1;
    if (!grouped.has(s)) only[s.lean].push(s);
  }
  for (const list of Object.values(only)) {
    list.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
  }

  return { events, only, spread };
}

/**
 * A bigger version of a publisher's thumbnail, where the publisher's own image
 * service offers one at a documented size. Still their image on their CDN.
 */
export function largerImage(url: string | undefined): string | undefined {
  if (!url) return url;
  // Only the BBC's: the Guardian signs each picture address, and asking it for
  // another width is refused (401), which left a broken picture (12 Dec 2026).
  return url.replace("/ace/standard/240/", "/ace/standard/976/");
}
