"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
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
 * phone it is a sheet at the foot of the screen that swipes down to close; on
 * a wide screen a dialog with an X. Closing it, by any route, is for good.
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

  /* Swipe down to close, on a phone: the sheet follows the finger 1:1, and
     goes if it is pulled a third of its height or flicked; otherwise it
     springs back. A wide screen closes with the X, Escape or a click outside. */
  const backdrop = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; y: number; t: number; dy: number; v: number; live: boolean } | null>(null);
  const dragged = useRef(false);

  function phone() {
    return window.matchMedia("(max-width: 639px)").matches;
  }
  function place_(dy: number, animate: boolean) {
    const sheet = dialog.current;
    if (!sheet) return;
    sheet.style.transition = animate ? "transform 320ms cubic-bezier(0.2, 0.9, 0.3, 1)" : "none";
    sheet.style.transform = dy ? `translateY(${dy}px)` : "";
    if (backdrop.current) {
      backdrop.current.style.transition = animate ? "opacity 320ms ease" : "none";
      backdrop.current.style.opacity = String(Math.max(0, 1 - dy / (sheet.offsetHeight || 1)));
    }
  }
  function onDragStart(event: React.PointerEvent) {
    if (!phone() || event.button !== 0) return;
    drag.current = { id: event.pointerId, y: event.clientY, t: event.timeStamp, dy: 0, v: 0, live: false };
  }
  function onDragMove(event: React.PointerEvent) {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    const raw = event.clientY - d.y;
    if (!d.live) {
      if (Math.abs(raw) < 8) return;
      d.live = true;
      dialog.current?.setPointerCapture(event.pointerId);
    }
    // Up is resisted: the sheet gives a little and no more.
    const dy = raw > 0 ? raw : -Math.sqrt(-raw) * 2;
    const dt = Math.max(1, event.timeStamp - d.t);
    d.v = (dy - d.dy) / dt;
    d.dy = dy;
    d.t = event.timeStamp;
    place_(dy, false);
  }
  function onDragEnd(event: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d?.live || d.id !== event.pointerId) return;
    dragged.current = true;
    window.setTimeout(() => (dragged.current = false), 0);
    const height = dialog.current?.offsetHeight ?? 400;
    if (d.dy > height / 3 || (d.dy > 24 && d.v > 0.5)) {
      place_(height + 40, true);
      window.setTimeout(() => close("dismissed"), 260);
    } else {
      place_(0, true);
    }
  }

  // Escape closes; focus stays inside while it is open.
  useEffect(() => {
    if (!visible) return;
    primary.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") return close("dismissed");
      if (event.key !== "Tab") return;
      const focusable = [...(dialog.current?.querySelectorAll<HTMLElement>("button, a[href]") ?? [])].filter(
        (element) => element.offsetParent !== null,
      );
      if (!focusable.length) return;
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
        ref={backdrop}
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={() => close("dismissed")}
        className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
      />
      {/* The rise is on this wrapper, the drag on the sheet inside it, so the
          animation's held frame never fights the finger. */}
      <div className="sheet-up relative w-full sm:w-auto">
        <div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-prompt-heading"
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          onClickCapture={(event) => {
            // A drag that ended on the button is not a tap on it.
            if (dragged.current) {
              event.preventDefault();
              event.stopPropagation();
              dragged.current = false;
            }
          }}
          className="relative w-full touch-none rounded-t-[1.75rem] bg-[color:var(--paper)] px-6 pb-[max(1.4rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-12px_50px_-12px_rgba(15,31,56,0.45)] sm:w-[min(29rem,92vw)] sm:touch-auto sm:rounded-[1.6rem] sm:px-8 sm:pb-8 sm:pt-8"
        >
          {/* Swipe down to close; the handle is also a button for a screen reader. */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => close("dismissed")}
            className="mx-auto mb-3 flex h-6 w-16 items-center justify-center sm:hidden"
          >
            <span aria-hidden="true" className="block h-1.5 w-10 rounded-full bg-[color:var(--rule-strong)]" />
          </button>
          <button
            type="button"
            aria-label="Close"
            onClick={() => close("dismissed")}
            className="tap absolute right-3.5 top-3.5 hidden h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-[color:var(--sunk)] hover:text-ink sm:flex"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>

          <p className="kicker">{place ?? "Your profile"}</p>
          <h2 id="profile-prompt-heading" className="mt-1.5 font-display text-[1.6rem] font-bold leading-[1.05] sm:text-[1.85rem]">
            Create your free profile
          </h2>
          <p className="mt-1 text-[0.98rem] font-semibold text-ink-soft">Your seat. Your MP. Your profile.</p>

          <ul className="mt-4 space-y-1 text-[0.98rem] leading-snug text-ink-soft">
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

          <button
            ref={primary}
            type="button"
            onClick={() => {
              close("started");
              openOnboarding();
            }}
            className="pill pill-ink mt-5 w-full"
          >
            Make my profile · 3 questions
          </button>
        </div>
      </div>
    </div>
  );
}
