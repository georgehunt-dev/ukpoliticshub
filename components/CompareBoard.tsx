"use client";

import Link from "next/link";
import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import Explain from "@/components/Explain";
import PartyHead from "@/components/PartyHead";
import PolicyDetail from "@/components/PolicyDetail";
import Segmented from "@/components/Segmented";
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
  head: ReactNode;
};

export type BoardIssue = {
  id: PolicyArea;
  name: string;
  question: string;
};

export type BoardPolicy = Pick<Policy, "summary" | "position" | "caveat" | "source">;

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const inWords = (n: number) => WORDS[n] ?? String(n);

/* The view lives in the address's hash, so any view can be linked:
   /compare#housing, /compare#labour-vs-reform/housing. The pair is written in
   the order it was picked (the older first), which is what a third tap needs
   to know; the board always sets the two out left to right whatever the
   order. Nothing is sent to the server: a hash never leaves the browser. */
const HASH_EVENT = "ukph-compare-hash";
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  window.addEventListener(HASH_EVENT, onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener(HASH_EVENT, onChange);
  };
};
const readHash = () => window.location.hash;
function writeHash(picked: PartySlug[], issue: PolicyArea) {
  const who = picked.length === 2 ? `${picked[0]}-vs-${picked[1]}` : picked[0];
  history.replaceState(null, "", `#${who}/${issue}`);
  window.dispatchEvent(new Event(HASH_EVENT));
}

type Motion = "next" | "prev" | "fade";

/** Apple's rubber band: the further past the end, the less it gives. */
function rubber(offset: number, width: number) {
  const sign = Math.sign(offset);
  return sign * (1 - 1 / ((Math.abs(offset) * 0.55) / width + 1)) * width;
}

/**
 * The comparison board: two parties, one issue, both positions side by side
 * with their sources, and a tap to change any of the three.
 *
 * The six faces run left to right by our placement, and the two picked are
 * always set out in that order, so the left column is always the party
 * further left, as on every pairing page. Tapping a third face replaces the
 * one picked longest ago; tapping a picked face lets it go, leaving one.
 *
 * The issue is picked from one segmented row (Segmented). When it changes,
 * the positions come in from the side the new issue lies on. On a touch
 * screen the positions can also be swiped to the next or previous issue: the
 * row follows the finger, gives like a rubber band at either end, and the
 * decision is made on where the throw would carry it, not where the finger
 * lifted.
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
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const [motion, setMotion] = useState<Motion | null>(null);

  // Read the view from the hash, falling back to the server's first screen.
  const isParty = (s: string): s is PartySlug => parties.some((p) => p.slug === s);
  const isIssue = (s: string): s is PolicyArea => issues.some((i) => i.id === s);
  let picked: PartySlug[] = initial;
  let hashIssue: PolicyArea | null = null;
  for (const part of decodeURIComponent(hash.replace(/^#/, "")).split("/")) {
    const [a, b] = part.split("-vs-");
    if (b && a !== b && isParty(a) && isParty(b)) picked = [a, b];
    else if (!b && isParty(part)) picked = [part];
    else if (isIssue(part)) hashIssue = part;
  }
  const profileIssue = profile?.issues?.find(isIssue) ?? null;
  const issueId = hashIssue ?? profileIssue ?? issues[0].id;
  const index = Math.max(0, issues.findIndex((i) => i.id === issueId));
  const issue = issues[index];
  const last = issues.length - 1;

  const order = (slug: PartySlug) => parties.findIndex((p) => p.slug === slug);
  const chosen = [...picked].sort((a, b) => order(a) - order(b)).map((slug) => parties[order(slug)]);
  // One picked: it stands on the side its placement puts it.
  const [left, right] =
    chosen.length === 2
      ? chosen
      : order(chosen[0].slug) < parties.length / 2
        ? [chosen[0], null]
        : [null, chosen[0]];

  function goToIssue(next: number, how: Motion) {
    const target = issues[(next + issues.length) % issues.length];
    if (target.id === issue.id) return;
    setMotion(how);
    writeHash(picked, target.id);
  }

  function tapParty(slug: PartySlug) {
    let next: PartySlug[];
    if (picked.includes(slug)) {
      if (picked.length === 1) return;
      next = picked.filter((s) => s !== slug);
    } else {
      next = picked.length < 2 ? [...picked, slug] : [picked[1], slug];
    }
    setMotion("fade");
    writeHash(next, issue.id);
  }

  /* ── Swipe between issues (touch only) ─────────────────────────────── */
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    x0: number;
    y0: number;
    axis: "x" | "y" | null;
    dx: number;
    samples: { t: number; x: number }[];
  } | null>(null);
  const dragged = useRef(false);

  const settle = (animate: boolean) => {
    const el = track.current;
    if (!el) return;
    el.style.transition = animate ? "transform 0.45s var(--spring)" : "";
    el.style.transform = "";
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch" || !track.current) return;
    dragged.current = false;
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, axis: null, dx: 0, samples: [] };
    track.current.style.transition = "none";
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    if (!d || !el || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.axis) {
      // Wait for ten pixels of travel before deciding which way the finger means.
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        d.axis = "x";
        el.setPointerCapture(e.pointerId);
      } else if (Math.abs(dy) > 10) {
        d.axis = "y";
      }
    }
    if (d.axis !== "x") return;
    d.dx = dx;
    const now = performance.now();
    d.samples.push({ t: now, x: e.clientX });
    while (d.samples.length > 2 && now - d.samples[0].t > 100) d.samples.shift();
    const atEnd = (dx > 0 && index === 0) || (dx < 0 && index === last);
    el.style.transform = `translateX(${atEnd ? rubber(dx, el.offsetWidth) : dx}px)`;
  };

  const onPointerEnd = (e: React.PointerEvent) => {
    const d = drag.current;
    const el = track.current;
    drag.current = null;
    if (!d || !el || e.pointerId !== d.id || d.axis !== "x") return;
    dragged.current = true;
    if (e.type === "pointercancel") return settle(true);
    // Where a throw would come to rest: current offset plus the distance its
    // speed would carry it under a deceleration rate of 0.998 per millisecond.
    const first = d.samples[0];
    const lastSample = d.samples[d.samples.length - 1];
    const dt = lastSample && first ? lastSample.t - first.t : 0;
    const velocity = dt > 0 ? ((lastSample.x - first.x) / dt) * 1000 : 0;
    const projected = d.dx + (velocity / 1000) * (0.998 / (1 - 0.998));
    const half = el.offsetWidth / 2;
    if (projected < -half && index < last) {
      settle(false);
      goToIssue(index + 1, "next");
    } else if (projected > half && index > 0) {
      settle(false);
      goToIssue(index - 1, "prev");
    } else {
      settle(true);
    }
  };

  // A swipe that ends on a link or "In full" must not also open it.
  const onClickCapture = (e: React.MouseEvent) => {
    if (dragged.current) {
      e.preventDefault();
      e.stopPropagation();
      dragged.current = false;
    }
  };

  const pairHref = left && right ? `/compare/${left.slug}-vs-${right.slug}` : null;
  const next = issues[(index + 1) % issues.length];

  return (
    <div className="mt-5 sm:mt-7 lg:mt-9">
      {/* The six, left to right: the picker. */}
      <div className="flex items-start gap-2 sm:gap-5">
        <span aria-hidden className="mt-[1.05rem] hidden text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint sm:block">
          Left
        </span>
        <ul aria-label="Parties, left to right. Pick two." className="relative flex flex-1 justify-between">
          <span aria-hidden className="absolute inset-x-7 top-[1.7rem] -z-10 h-px bg-[color:var(--rule-strong)]" />
          {parties.map((party) => {
            const on = picked.includes(party.slug);
            return (
              <li key={party.slug}>
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={`${party.name}, led by ${party.leader}`}
                  onClick={() => tapParty(party.slug)}
                  className="tap group flex w-[3.6rem] flex-col items-center gap-1.5 sm:w-24"
                >
                  <span
                    className="block rounded-full p-[3px] transition-colors duration-200"
                    style={{ backgroundColor: on ? party.colour : "var(--rule)" }}
                  >
                    <span className="block rounded-full bg-[color:var(--paper)] p-[2px] transition-transform duration-200 group-hover:scale-[1.04]">
                      {party.chip}
                    </span>
                  </span>
                  <span
                    className={`whitespace-nowrap text-[0.68rem] leading-tight tracking-[-0.01em] sm:text-[0.9rem] sm:tracking-normal ${
                      on ? "font-bold text-ink" : "font-medium text-ink-soft group-hover:text-ink"
                    }`}
                  >
                    {party.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <span aria-hidden className="mt-[1.05rem] hidden text-[0.7rem] font-bold uppercase tracking-[0.14em] text-ink-faint sm:block">
          Right
        </span>
      </div>

      {/* The issue: one row, one marker. */}
      <div className="mt-4 sm:mt-7">
        <Segmented
          label="Issue"
          value={issue.id}
          onChange={(id) => goToIssue(issues.findIndex((i) => i.id === id), issues.findIndex((i) => i.id === id) > index ? "next" : "prev")}
          options={issues.map((item) => ({ id: item.id, label: item.name }))}
        />
        <h2 className="sr-only">{issue.name}</h2>
        <p className="mt-3 hidden text-[1.02rem] leading-snug text-ink-soft sm:block">{issue.question}</p>
      </div>

      {/* The two positions, under their two faces. The wrapper runs to the
          screen's edges so a swipe is clipped there, not at the text. */}
      <div className="-mx-[clamp(1.25rem,2.6vw,3.5rem)] overflow-x-clip px-[clamp(1.25rem,2.6vw,3.5rem)]">
        <div
          ref={track}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
          onClickCapture={onClickCapture}
          className="mt-4 grid touch-pan-y grid-cols-2 gap-x-4 sm:mt-7 sm:gap-x-10 xl:gap-x-16"
        >
          {[left, right].map((party, i) => {
            if (!party) {
              return (
                <div key={`empty-${i}`} className="min-w-0">
                  <PartyHead side={null} />
                  <p className="mt-3 border-t-[3px] border-dashed border-rule pt-3 text-[0.92rem] leading-relaxed text-ink-faint sm:mt-4">
                    Tap another face above to set it against this one.
                  </p>
                </div>
              );
            }
            const policy = policies[party.slug]?.[issue.id];
            return (
              <div key={`${party.slug}:${issue.id}`} className={`min-w-0 ${motion ? `slide-${motion}` : ""}`}>
                <PartyHead
                  side={{
                    slug: party.slug,
                    name: party.name,
                    leader: party.leader,
                    colour: party.colour,
                    face: party.head,
                    href: `/parties/${party.slug}`,
                  }}
                />
                <div
                  className="mt-2.5 border-t-[3px] pt-2.5 sm:mt-4 sm:pt-4"
                  style={{ borderColor: policy ? party.colour : "var(--rule)" }}
                >
                  {policy ? (
                    <>
                      <p className="max-w-[42rem] font-display text-[1.12rem] leading-[1.22] tracking-[-0.01em] sm:text-[1.5rem] xl:text-[1.75rem]">
                        <Explain text={policy.summary} />
                      </p>
                      <PolicyDetail
                        policy={{ position: policy.position, caveat: policy.caveat, source: policy.source }}
                        partyHref={`/parties/${party.slug}`}
                        className="mt-2.5 max-w-[42rem] sm:mt-3"
                      />
                    </>
                  ) : (
                    <p className="max-w-[42rem] text-[0.92rem] leading-relaxed text-ink-faint">{noPosition}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Where next: the next issue, and the pages this view belongs to. */}
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule pt-4 sm:mt-8">
        <button type="button" onClick={() => goToIssue(index + 1, "next")} className="pill pill-outline pill-sm">
          Next: {next.name} →
        </button>
        {pairHref && left && right ? (
          <Link href={pairHref} className="tap link-underline text-[0.95rem] font-semibold">
            {left.name} vs {right.name} on all {inWords(issues.length)} issues
          </Link>
        ) : null}
        <Link href={`/compare/${issue.id}`} className="tap link-underline text-[0.95rem] font-semibold">
          All {inWords(parties.length)} parties on {issue.name}
        </Link>
      </div>
    </div>
  );
}
