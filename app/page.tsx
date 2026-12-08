import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ByElectionBand from "@/components/ByElectionBand";
import ElectionsStrip from "@/components/ElectionsStrip";
import HeroRace from "@/components/HeroRace";
import MorningEmail from "@/components/MorningEmail";
import HeroAsk from "@/components/HeroAsk";
import FrontPageNews from "@/components/FrontPageNews";
import ProfilePromo from "@/components/ProfilePromo";
import Questions from "@/components/Questions";
import Reveal from "@/components/Reveal";
import StartHere from "@/components/StartHere";
import YourSeat from "@/components/YourSeat";
import { getPhoto, type PhotoSlug } from "@/lib/photos";
import { pageMeta } from "@/lib/seo";

/** Rebuilt at most every 10 minutes; the scheduled refresh keeps it warmer
 *  than that. See DEPLOY.md and app/api/revalidate. */
export const revalidate = 600;

/* Worded for what people search ("uk politics", "polls", "who is my MP"),
   while the share card keeps the site's own line. */
export const metadata = pageMeta({
  title: "UK politics: polls, your MP and elections · ukpoliticshub",
  description:
    "British politics in one place: the polls, your MP, the elections ahead, where the parties stand and today's news from both sides. Every figure sourced.",
  path: "/",
  shareTitle: "UK politics from both sides: the polls, your MP and the elections ahead",
  shareDescription:
    "British politics in one place, from both sides. The polls, your MP, the elections ahead, sourced and dated.",
});

/** Real date, not a pinned literal: the election countdowns would otherwise
 *  freeze on the day this was written and drift further every day after. */
const today = () => new Date().toISOString().slice(0, 10);

/**
 * The front page, v1.2. Held to a frame (`.frame`) rather than the whole
 * screen, with the blocks that carry their own ground set as inset sheets, so
 * the page never cuts from parchment to navy across the full width.
 *
 * On a wide screen the first view is the line, the Race for No.10 and the Ask
 * sheet, filling the window; then the news with the reader's seat and the morning email beside
 * it, the profile question, the spectrum, the rest of the site as photographs,
 * and the election countdowns. About four and a half screens on a laptop,
 * where it used to run to seven and a half.
 */
export default function Home() {
  return (
    <>
      {/* The opening screen is the photograph, the site's one line, the Race
          for No.10 and the Ask sheet, and nothing else: together they fill
          at least the window, so the countdown below never shows on arrival.
          The photograph grows to take up any slack. HeroRace is still first,
          so the header floats over it. */}
      <div className="flex min-h-[100svh] flex-col">
        <HeroRace />
        <HeroAsk />
      </div>

      {/* Renders nothing at all unless a poll is close or has just been held,
          so the front page is never carrying a dead countdown. */}
      <ByElectionBand />

      {/* The news with the morning email under it, and the reader's own seat
          in the column beside them: these used to be three full-width bands. */}
      <div className="frame grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(21rem,25rem)] lg:gap-x-12 lg:gap-y-10 lg:py-16 xl:gap-x-16">
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Suspense fallback={<NewsSkeleton />}>
            <FrontPageNews />
          </Suspense>
        </div>
        {/* Second in the source, so a phone reaches the seat search before
            the email; beside the news on a wide screen, and it stays in view
            while the news scrolls past. */}
        <aside
          aria-label="Your seat"
          className="lg:sticky lg:top-[var(--header-clear)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:pt-6"
        >
          <YourSeat />
        </aside>
        <div className="lg:col-start-1 lg:row-start-2">
          <MorningEmail />
        </div>
      </div>

      <ProfilePromo />
      <StartHere />
      <GoDeeper />
      <ElectionsStrip today={today()} />
      <Questions limit={5} />
    </>
  );
}

/**
 * The rest of the site as four photographs, where it used to be a list of
 * seven rows with a thumbnail each. The sections already in the header (the
 * parties, compare, elections, your area) sit in the line of links below them,
 * so every page is still one tap and one crawlable link from the front page.
 */
const TILES: { href: string; title: string; blurb: string; photo: PhotoSlug; alt: string }[] = [
  {
    href: "/polls",
    title: "The polls",
    blurb: "Every poll inside the average, with fieldwork dates and the pollster's own write-up.",
    photo: "election-count",
    alt: "Sealed ballot boxes waiting to be opened at a general election count",
  },
  {
    href: "/prime-minister",
    title: "The Prime Minister",
    blurb: "Approval, the best-prime-minister head-to-head, and how the government is standing.",
    photo: "london",
    alt: "The London skyline from the south bank of the Thames",
  },
  {
    href: "/threat",
    title: "Threats & alliances",
    blurb: "The official terrorism level, and our weighted read on Russia, Iran and China.",
    photo: "royal-navy",
    alt: "HMS Kent, a Royal Navy Type 23 frigate, under way",
  },
  {
    href: "/parties",
    title: "The six parties",
    blurb: "Policies, leadership, and what each can credibly claim and what is held against it.",
    photo: "buckingham-palace",
    alt: "The eastern façade of Buckingham Palace",
  },
];

const MORE: { href: string; label: string }[] = [
  { href: "/immigration", label: "Immigration" },
  { href: "/compare", label: "Compare the parties" },
  { href: "/constituencies", label: "All 650 constituencies" },
  { href: "/elections", label: "Elections and results" },
  { href: "/news/outlets", label: "Which papers lean which way" },
  { href: "/how-we-work", label: "How we work" },
];

function GoDeeper() {
  return (
    <section id="go-deeper" aria-labelledby="go-deeper-title" className="frame scroll-mt-28 pb-14 pt-4 lg:pb-16">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-rule-strong pt-6">
        <div>
          <p className="kicker">The rest of it</p>
          <h2
            id="go-deeper-title"
            className="mt-2 font-display text-[2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]"
          >
            Go deeper
          </h2>
        </div>
        <p className="max-w-md text-[0.98rem] leading-relaxed text-ink-soft">
          Each page carries its sources on the same page as its figures.
        </p>
      </div>

      <Reveal className="reveal-kids mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {TILES.map((tile) => {
          const photo = getPhoto(tile.photo);
          return (
            <Link
              key={tile.href}
              href={tile.href}
              className="tap group sheet flex min-h-[12rem] flex-col justify-end bg-ink p-4 text-white sm:min-h-[19rem] sm:p-5 lg:p-6"
            >
              {photo ? (
                <Image
                  src={photo.file}
                  alt={tile.alt}
                  fill
                  sizes="(min-width: 1024px) 22rem, 50vw"
                  className="-z-10 object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  style={{ objectPosition: photo.position }}
                />
              ) : null}
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10"
                style={{
                  background:
                    "linear-gradient(to bottom, rgba(8,16,32,0.05) 0%, rgba(8,16,32,0.25) 40%, rgba(8,16,32,0.92) 100%)",
                }}
              />
              <span className="flex items-end justify-between gap-3">
                <span className="font-display text-[1.2rem] font-bold leading-tight tracking-[-0.01em] sm:text-[1.6rem]">
                  {tile.title}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5 sm:grid"
                >
                  →
                </span>
              </span>
              <span className="mt-1.5 hidden text-[0.92rem] leading-snug text-white/85 sm:block">{tile.blurb}</span>
            </Link>
          );
        })}
      </Reveal>

      {/* One line that swipes on a phone; wraps on anything wider. */}
      <ul className="swipe-row swipe-wrap mt-6 gap-2 pb-1">
        {MORE.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="pill pill-outline pill-sm">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function NewsSkeleton() {
  return (
    <section className="rule-gold pt-4">
      <p className="eyebrow">The papers</p>
      <p className="mt-2 font-display text-3xl text-ink-faint">Reading the front pages…</p>
    </section>
  );
}
