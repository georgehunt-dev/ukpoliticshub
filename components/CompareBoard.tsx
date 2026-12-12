"use client";

import Link from "next/link";
import { type ReactNode, useState } from "react";
import Explain from "@/components/Explain";
import FaceoffBand, { type FaceoffPhoto } from "@/components/FaceoffBand";
import PolicyDetail from "@/components/PolicyDetail";
import PolicyIcon from "@/components/PolicyIcon";
import { useProfile } from "@/lib/profile";
import type { PartySlug, Policy, PolicyArea } from "@/lib/types";

export type BoardParty = {
  slug: PartySlug;
  /** As people search for it: "Reform UK", "Lib Dems". */
  name: string;
  /** Short, under the face in the row of six. */
  short: string;
  colour: string;
  leader: string;
  chip: ReactNode;
  stage: ReactNode;
};

export type BoardIssue = {
  id: PolicyArea;
  name: string;
  question: string;
  photo?: FaceoffPhoto;
};

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (n: number) => WORDS[n] ?? String(n);

export type BoardPolicy = Pick<Policy, "summary" | "position" | "caveat" | "source">;

/**
 * The comparison board: any two parties on any one issue, a tap to change
 * either.
 *
 * The six faces run left to right by our placement, and the two picked are
 * always set out in that order, so the left of the board is always the party
 * further left, as on every pairing page. Tapping a third face replaces the
 * one picked first; tapping a picked face lets it go.
 *
 * The first screen is rendered on the server (the two leading parties in the
 * polls, on the first issue), and every pairing and issue it can show has its
 * own page, linked from under the board and from the lists below it, so
 * nothing here is reachable only by script.
 *
 * A reader who chose issues in their profile starts on the first of them.
 * That is read from their own browser and nothing is written.
 */
export default function CompareBoard({
  parties,
  issues,
  policies,
  initial,
  noPosition,
}: {
  /** Left to right by spectrum placement. */
  parties: BoardParty[];
  issues: BoardIssue[];
  policies: Record<PartySlug, Partial<Record<PolicyArea, BoardPolicy>>>;
  initial: [PartySlug, PartySlug];
  noPosition: string;
}) {
  const profile = useProfile();
  // In the order picked, so the oldest is the one a third tap replaces.
  const [picked, setPicked] = useState<PartySlug[]>(initial);
  const [chosenIssue, setChosenIssue] = useState<PolicyArea | null>(null);

  const issueId = chosenIssue ?? profile?.issues?.[0] ?? issues[0].id;
  const index = Math.max(0, issues.findIndex((i) => i.id === issueId));
  const issue = issues[index];
  const next = issues[(index + 1) % issues.length];

  const order = (slug: PartySlug) => parties.findIndex((p) => p.slug === slug);
  const chosen = [...picked].sort((a, b) => order(a) - order(b)).map((slug) => parties[order(slug)]);
  // One picked: it stands on the side of the board its placement puts it.
  const [left, right] =
    chosen.length === 2
      ? chosen
      : order(chosen[0].slug) < parties.length / 2
        ? [chosen[0], null]
        : [null, chosen[0]];

  function tapParty(slug: PartySlug) {
    setPicked((now) => {
      if (now.includes(slug)) return now.length > 1 ? now.filter((s) => s !== slug) : now;
      return now.length < 2 ? [...now, slug] : [now[1], slug];
    });
  }

  const pairHref = left && right ? `/compare/${left.slug}-vs-${right.slug}` : null;

  return (
    <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[17rem_minmax(0,1fr)]">
      {/* The ten issues: a column down the side on a wide screen, a row that
          swipes on a phone. */}
      <div className="min-w-0 lg:order-1">
        <p className="kicker kicker-muted mb-2.5 hidden lg:block">The issue</p>
        <ul aria-label="Issues" className="swipe-row swipe-wrap gap-2 lg:flex-col lg:gap-0.5">
          {issues.map((item) => {
            const on = item.id === issue.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosenIssue(item.id)}
                  className={`tap flex min-h-11 w-full items-center gap-2.5 whitespace-nowrap rounded-full px-4 text-left text-[0.95rem] transition-colors lg:min-h-[2.85rem] lg:text-[1rem] ${
                    on
                      ? "bg-ink font-bold text-[color:var(--paper)]"
                      : "font-semibold text-ink-soft shadow-[inset_0_0_0_1.5px_var(--rule)] hover:bg-[color:var(--paper-sunk)] hover:text-ink lg:shadow-none"
                  }`}
                >
                  <PolicyIcon area={item.id} className="h-[18px] w-[18px] shrink-0" />
                  {item.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="min-w-0 lg:order-2">
        {/* The six, left to right. */}
        <p className="kicker kicker-muted mb-2.5">Pick any two</p>
        <div className="flex items-center gap-2 sm:gap-4">
          <span aria-hidden className="hidden text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint sm:block">
            Left
          </span>
          <ul aria-label="Parties, left to right. Pick two." className="relative flex flex-1 justify-between">
            <span aria-hidden className="absolute inset-x-6 top-6 -z-10 h-px bg-[color:var(--rule-strong)]" />
            {parties.map((party) => {
              const on = picked.includes(party.slug);
              return (
                <li key={party.slug}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => tapParty(party.slug)}
                    className={`tap group flex w-[3.6rem] flex-col items-center gap-1.5 sm:w-20 ${on ? "" : "opacity-60 hover:opacity-100"}`}
                  >
                    <span
                      className="block rounded-full p-[3px] transition-colors"
                      style={{ backgroundColor: on ? party.colour : "var(--paper)" }}
                    >
                      <span className={`block rounded-full bg-[color:var(--paper)] p-[2px] ${on ? "" : "grayscale-[35%]"}`}>
                        {party.chip}
                      </span>
                    </span>
                    <span className={`whitespace-nowrap text-[0.66rem] leading-tight tracking-[-0.01em] sm:text-[0.86rem] sm:tracking-normal ${on ? "font-bold text-ink" : "font-semibold text-ink-soft"}`}>
                      {party.short}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <span aria-hidden className="hidden text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint sm:block">
            Right
          </span>
        </div>

        {/* The stage. */}
        <article className="mt-5 overflow-hidden rounded-[22px] bg-[color:var(--paper-raised)] shadow-[0_1px_0_var(--rule),0_22px_48px_-30px_rgba(15,31,56,0.55)]">
          <FaceoffBand
            photo={issue.photo}
            left={left ? { name: left.name, leader: left.leader, colour: left.colour, face: left.stage } : null}
            right={right ? { name: right.name, leader: right.leader, colour: right.colour, face: right.stage } : null}
          />

          <div className="px-4 pb-2 pt-5 sm:px-8 sm:pt-7">
            <h2 className="flex items-center gap-3 font-display text-[1.45rem] leading-tight sm:text-[2rem]">
              <PolicyIcon area={issue.id} className="h-7 w-7 shrink-0 sm:h-9 sm:w-9" />
              {issue.name}
            </h2>
            <p className="mt-1.5 max-w-3xl text-[0.95rem] leading-snug text-ink-soft sm:text-[1.05rem]">
              {issue.question}
            </p>
          </div>

          <div key={`${issue.id}:${left?.slug}:${right?.slug}`} className="swap-in grid grid-cols-2 gap-4 px-4 pb-6 pt-4 sm:gap-8 sm:px-8 sm:pb-8">
            {[left, right].map((party, i) => {
              if (!party) {
                return (
                  <p key={`empty-${i}`} className="border-t-[3px] border-dashed border-rule pt-3 text-[0.95rem] italic leading-relaxed text-ink-faint">
                    Tap a second party above to set it against this one.
                  </p>
                );
              }
              const policy = policies[party.slug]?.[issue.id];
              return (
                <div key={party.slug} className="min-w-0 border-t-[3px] pt-3" style={{ borderColor: party.colour }}>
                  {policy ? (
                    <>
                      <p className="font-display text-[1.12rem] leading-[1.25] sm:text-[1.5rem] xl:text-[1.7rem]">
                        <Explain text={policy.summary} />
                      </p>
                      <PolicyDetail policy={policy} className="mt-2.5" />
                    </>
                  ) : (
                    <p className="text-[0.86rem] leading-relaxed text-ink-faint">{noPosition}</p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule px-4 py-3.5 sm:px-8">
            <p className="text-[0.84rem] text-ink-faint">In each party&rsquo;s own published terms.</p>
            <button type="button" onClick={() => setChosenIssue(next.id)} className="pill pill-outline pill-sm">
              Next: {next.name} →
            </button>
          </div>
        </article>

        {/* Each view on the board has its own page: these follow it. */}
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.98rem] font-semibold">
          {pairHref && left && right ? (
            <Link href={pairHref} className="tap link-underline">
              {left.name} vs {right.name} on all {inWords(issues.length)} issues
            </Link>
          ) : null}
          <Link href={`/compare/${issue.id}`} className="tap link-underline">
            All {inWords(parties.length)} parties on {issue.name}
          </Link>
        </div>
      </div>
    </div>
  );
}
