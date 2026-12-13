"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Crown } from "@/components/Engravings";
import { useStartAsk } from "@/components/useStartAsk";
import { NAV, TRACKERS } from "@/lib/nav";

export { NAV };

/**
 * The Menu's six places, as tiles: the sections, then the reader's own page.
 * The circle in the header opens /you too, but a reader looking for their
 * profile looks in the Menu first.
 */
const MENU_PLACES = [
  ...NAV.map(({ href, label, blurb }) => ({ href, label, blurb })),
  { href: "/you", label: "Your profile", blurb: "Your seat and what you care about" },
];

/** The small print under the sections in the menu. */
const MENU_SMALL = [
  { href: "/faq", label: "Questions" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/privacy", label: "Privacy" },
];

/* Nothing here points at "/". If an entry ever does, note that when Vercel
   re-renders the front page in the background it reads the pathname as
   "/index", so a match on "/" would fail in the cached page. */
function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-0.5">
      {NAV.filter((item) => item.pill).map((item) => {
        const current = isCurrent(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={current ? "page" : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-[0.95rem] transition-colors xl:px-4 xl:text-base ${
                current
                  ? "bg-white/[0.16] font-bold text-white"
                  : "font-semibold text-white/90 hover:bg-white/[0.12]"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The trackers, folded under one row so the Menu opens on the Ask box and the
 * six places alone (George, 13 Dec 2026: "less visually cluttered"). It folds
 * again each time the Menu closes, because it unmounts with the panel.
 */
function TrackersFold({ pathname, onPick }: { pathname: string; onPick: () => void }) {
  const [unfolded, setUnfolded] = useState(false);
  return (
    <div className="mt-3 border-y border-white/[0.1] px-1 lg:mt-3.5">
      <button
        type="button"
        aria-expanded={unfolded}
        aria-controls="menu-trackers"
        onClick={() => setUnfolded(!unfolded)}
        className="tap flex min-h-12 w-full items-center justify-between text-left text-base font-semibold text-white"
      >
        Trackers
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`text-white/70 motion-safe:transition-transform motion-safe:duration-300 ${unfolded ? "rotate-180" : ""}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      <div
        id="menu-trackers"
        inert={!unfolded}
        className={`grid motion-safe:transition-[grid-template-rows] motion-safe:duration-300 ${
          unfolded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <ul className="grid min-h-0 grid-cols-2 gap-x-5 overflow-hidden">
          {TRACKERS.map((item) => {
            const current = isCurrent(pathname, item.href);
            return (
              <li key={item.href} className="border-t border-white/[0.1]">
                <Link
                  href={item.href}
                  aria-current={current ? "page" : undefined}
                  onClick={onPick}
                  className={`tap flex min-h-10 items-center text-[0.95rem] lg:min-h-11 lg:text-base ${
                    current ? "font-bold text-white" : "font-semibold text-white/85 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/**
 * The Menu button in the header pill, at every size. It drops a panel down
 * from the header and dims the page behind: design B (George, 13 Dec 2026).
 * The Ask box leads, because asking is the quickest way to anything on the
 * site; then the six places as tiles (names alone on a phone, each with its
 * line from `sm` up); then the trackers, folded under one row; then the small
 * print. It fits one phone screen, and if a screen is too short it
 * scrolls inside itself, so the foot can always be reached: the page behind
 * is held still while it is open.
 *
 * This replaced a tab bar fixed to the foot of the screen. That is an app's
 * pattern: in a phone browser it sat straight on top of the browser's own
 * bars and covered the bottom of every page. A website keeps its navigation
 * in its header.
 *
 * The panel is positioned against the pill (the nearest positioned ancestor),
 * so it lines up with it exactly. It is not glass: inside the pill's own
 * backdrop filter a second one would blur nothing behind it. The dimmed layer
 * is portalled to the body for the same reason, since the pill's filter would
 * otherwise trap a fixed layer inside the pill.
 */
export function SiteMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [question, setQuestion] = useState("");
  const startAsk = useStartAsk();

  /* Arriving on a new page closes it. Reset while rendering rather than in an
     effect, so the next page never paints with the menu still open. */
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    // Focus the panel itself, so a keyboard lands in the menu it opened and
    // the next Tab reaches the Ask box. Focusing the box would raise the
    // keyboard on a phone and cover the menu.
    panel.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    // A tap anywhere but the menu or its button closes it, the dimmed page
    // and the ask button included.
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    // The page underneath stays where it is while the menu is open.
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      root.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="site-menu"
        className="tap inline-flex h-11 items-center gap-2 rounded-full bg-white/[0.14] pl-3.5 pr-4 font-body text-[0.95rem] font-bold text-white transition-colors hover:bg-white/[0.22]"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
        </svg>
        {/* Below 390px the icon carries it alone, so the header's mark,
            wordmark and both buttons fit on a 360px phone. */}
        <span className="max-[389px]:sr-only">{open ? "Close" : "Menu"}</span>
      </button>

      {open ? (
        <>
          {createPortal(
            <div aria-hidden="true" className="menu-dim fixed inset-0 z-40 bg-[rgba(8,16,32,0.45)] backdrop-blur-[6px]" />,
            document.body
          )}
          <nav
            ref={panel}
            id="site-menu"
            aria-label="Sections"
            tabIndex={-1}
            className="menu-drop absolute inset-x-0 top-[calc(100%+0.5rem)] max-h-[calc(100dvh-5.5rem)] overflow-y-auto overscroll-contain rounded-[1.75rem] bg-[rgba(15,31,56,0.96)] p-3 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] outline-none sm:p-4 lg:left-auto lg:w-[37.5rem] lg:p-5"
          >
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                if (!question.trim()) return;
                setOpen(false);
                startAsk(question);
              }}
              className="flex h-12 items-center gap-2 rounded-full bg-[color:var(--paper-raised)] pl-4 pr-1.5 text-ink lg:h-[3.4rem] lg:pl-5"
            >
              <Crown className="h-4 w-auto shrink-0 text-ink lg:h-[18px]" />
              <label htmlFor="menu-ask" className="sr-only">
                Ask anything about UK politics
              </label>
              <input
                id="menu-ask"
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                placeholder="Ask anything about UK politics…"
                autoComplete="off"
                enterKeyHint="send"
                className="h-full min-w-0 flex-1 bg-transparent text-[1rem] text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Ask"
                disabled={!question.trim()}
                className="tap grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-[color:var(--paper)] transition-opacity disabled:opacity-40 lg:h-10 lg:w-10"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
            </form>

            <ul className="mt-3 grid grid-cols-2 gap-2 lg:mt-3.5 lg:gap-2.5">
              {MENU_PLACES.map((item) => {
                const current = isCurrent(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      // Tapping the page you are already on still closes it.
                      onClick={() => setOpen(false)}
                      className={`tap flex h-full min-h-12 flex-col justify-center rounded-2xl px-3.5 py-2.5 transition-colors sm:px-4 sm:py-3 ${
                        current ? "bg-white/[0.18]" : "bg-white/[0.07] hover:bg-white/[0.12]"
                      }`}
                    >
                      <span className="block font-display text-[1.2rem] font-bold leading-tight tracking-[-0.01em] sm:text-[1.4rem]">
                        {item.label}
                      </span>
                      <span className="mt-0.5 hidden text-[0.85rem] leading-snug text-white/70 sm:block">
                        {item.blurb}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <TrackersFold pathname={pathname} onPick={() => setOpen(false)} />

            <ul className="mt-1.5 flex flex-wrap items-center px-1 text-[0.9rem] text-white/70">
              {MENU_SMALL.map((item, i) => (
                <li key={item.href} className="flex items-center">
                  {i > 0 ? <span aria-hidden="true" className="mx-3.5 h-3.5 w-px bg-white/25" /> : null}
                  <Link href={item.href} onClick={() => setOpen(false)} className="tap inline-flex min-h-10 items-center hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      ) : null}
    </>
  );
}
