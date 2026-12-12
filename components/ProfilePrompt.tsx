"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/Logo";
import { ACCOUNTS_ON } from "@/lib/account";
import { openOnboarding, useProfile } from "@/lib/profile";

/**
 * The one prompt the site shows unasked: make a profile (George, 12 Dec 2026:
 * "the main thing is getting people a profile"). It replaced the morning
 * email prompt, which asked for an address no mailing provider was set up to
 * take.
 *
 * Shown once per browser, and only to a reader with no profile. It waits until
 * the reader has scrolled well into the page or stayed twenty seconds, so it
 * never covers what someone arrived from a search to read (Google demotes
 * intrusive interstitials on mobile, and most readers arrive on a phone). On a
 * phone it is a sheet at the foot of the screen. "Not now", Escape or a tap
 * outside closes it for good.
 *
 * A page can name its place with <meta name="ukph-place" content="...">, shown
 * above the heading. The heading is about the profile, not the place (George,
 * 12 Dec 2026: "Make Westhoughton South yours" read as making the ward theirs).
 */

const STORAGE_KEY = "ukph-profile-prompt";
const DELAY_MS = 20_000;
/** Scrolled this many screens down: the reader has read the opening. */
const SCROLL_SCREENS = 1.2;
/** Pages where a prompt would be in the way, or is the thing itself. */
const QUIET = ["/you", "/ask", "/privacy"];

export default function ProfilePrompt() {
  const profile = useProfile();
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [place, setPlace] = useState<string | null>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  const quiet = QUIET.some((path) => pathname === path || pathname.startsWith(`${path}/`));

  useEffect(() => {
    if (profile || quiet) return;
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) return;
    } catch {
      // Storage blocked: never nag a reader whose answer cannot be kept.
      return;
    }

    let shown = false;
    function show() {
      if (shown) return;
      shown = true;
      cleanup();
      setPlace(document.querySelector<HTMLMetaElement>('meta[name="ukph-place"]')?.content || null);
      previouslyFocused.current = document.activeElement;
      setVisible(true);
    }
    function onScroll() {
      if (window.scrollY > window.innerHeight * SCROLL_SCREENS) show();
    }
    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }
    return cleanup;
  }, [profile, quiet, pathname]);

  function close(answer: "started" | "dismissed") {
    try {
      window.localStorage.setItem(STORAGE_KEY, answer);
    } catch {
      // It may simply ask again on another visit.
    }
    setVisible(false);
    if (answer === "dismissed") (previouslyFocused.current as HTMLElement | null)?.focus?.();
  }

  // Escape closes; focus stays inside while it is open.
  useEffect(() => {
    if (!visible) return;
    primary.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") return close("dismissed");
      if (event.key !== "Tab") return;
      const focusable = dialog.current?.querySelectorAll<HTMLElement>("button, a[href]");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={() => close("dismissed")}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-prompt-heading"
        className="sheet-up relative w-full rounded-t-[1.75rem] bg-[color:var(--paper)] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_50px_-12px_rgba(15,31,56,0.45)] sm:w-[min(34rem,92vw)] sm:rounded-[1.75rem] sm:px-10 sm:pb-9 sm:pt-9"
      >
        <span aria-hidden="true" className="mx-auto mb-5 block h-1.5 w-10 rounded-full bg-[color:var(--rule-strong)] sm:hidden" />
        <div className="flex items-center gap-4">
          <LogoMark size={52} className="shrink-0" />
          <div>
            <p className="kicker">{place ?? "Your profile"}</p>
            <h2 id="profile-prompt-heading" className="mt-1.5 font-display text-[1.75rem] font-bold leading-[1.05] sm:text-[2.1rem]">
              Create your free profile
            </h2>
            <p className="mt-1.5 text-[1.02rem] font-semibold text-ink-soft">Your seat. Your MP. Your profile.</p>
          </div>
        </div>

        <ul className="mt-5 space-y-1.5 text-[1.02rem] leading-snug text-ink-soft sm:text-[1.08rem]">
          {[
            "Your MP, your seat and your council in one place",
            "Where every party stands on the issues you pick",
            "A countdown to the next general election",
          ].map((line) => (
            <li key={line} className="flex gap-2.5">
              <span aria-hidden="true" className="font-bold text-oxblood">
                ✓
              </span>
              {line}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:gap-3">
          <button
            ref={primary}
            type="button"
            onClick={() => {
              close("started");
              openOnboarding();
            }}
            className="pill pill-ink flex-1"
          >
            Make my profile · 3 questions
          </button>
          <button type="button" onClick={() => close("dismissed")} className="tap min-h-11 px-5 text-[1rem] font-semibold text-ink-soft hover:text-ink">
            Not now
          </button>
        </div>
        <p className="mt-4 text-center text-[0.85rem] leading-snug text-ink-faint sm:text-left">
          {ACCOUNTS_ON
            ? "Then an email and a password. Your answers are shown only to you."
            : "Kept on this device. Your answers are shown only to you."}
        </p>
      </div>
    </div>
  );
}
