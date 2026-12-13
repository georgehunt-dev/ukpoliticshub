"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NAV } from "@/lib/nav";

export { NAV };

/** The small print under the sections in the menu. */
const MENU_SMALL = [
  { href: "/faq", label: "Questions" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/mission", label: "What we stand for" },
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
 * Below `lg`, a Menu button in the header pill. It drops the sections down
 * from the header, each with its line, and dims the page behind.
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

  /* Arriving on a new page closes it. Reset while rendering rather than in an
     effect, so the next page never paints with the menu still open. */
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    // Focus the first section, so a keyboard lands in the menu it opened.
    panel.current?.querySelector("a")?.focus({ preventScroll: true });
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
            className="menu-drop absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-[1.75rem] bg-[rgba(15,31,56,0.96)] px-5 pb-4 pt-1.5 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.12)] lg:left-auto lg:w-[26rem]"
          >
            <ul>
              {NAV.map((item, index) => {
                const current = isCurrent(pathname, item.href);
                return (
                  <li key={item.href} className={index ? "border-t border-white/[0.12]" : undefined}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      // Tapping the page you are already on still closes it.
                      onClick={() => setOpen(false)}
                      className="tap flex min-h-[4.25rem] items-center justify-between gap-4 rounded-xl py-3"
                    >
                      <span className="min-w-0">
                        <span className="block font-display text-[1.45rem] font-bold leading-tight tracking-[-0.01em]">
                          {item.label}
                        </span>
                        <span className="mt-0.5 block text-[0.9rem] text-white/70">{item.blurb}</span>
                      </span>
                      {current ? (
                        <span className="shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-white/70">
                          Here
                        </span>
                      ) : (
                        <span aria-hidden="true" className="shrink-0 text-[1.4rem] leading-none text-white/50">
                          ›
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
              {/* Asking, and the reader's own page, after the sections. */}
              <li className="border-t border-white/[0.12]">
                <Link
                  href="/ask"
                  aria-current={isCurrent(pathname, "/ask") ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="tap flex min-h-[4.25rem] items-center justify-between gap-4 rounded-xl py-3"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-[1.45rem] font-bold leading-tight tracking-[-0.01em]">
                      Ask a question
                    </span>
                    <span className="mt-0.5 block text-[0.9rem] text-white/70">
                      Straight answers from our sourced pages
                    </span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-[1.4rem] leading-none text-white/50">
                    ›
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  href="/you"
                  aria-current={isCurrent(pathname, "/you") ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className="tap flex min-h-[4.25rem] items-center justify-between gap-4 rounded-xl py-3"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-[1.45rem] font-bold leading-tight tracking-[-0.01em]">
                      Your profile
                    </span>
                    <span className="mt-0.5 block text-[0.9rem] text-white/70">
                      Your vote, your seat, what you care about
                    </span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-[1.4rem] leading-none text-white/50">
                    ›
                  </span>
                </Link>
              </li>
            </ul>
            <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-white/[0.12] pt-3 text-[0.92rem] text-white/75">
              {MENU_SMALL.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="tap inline-flex min-h-9 items-center hover:text-white">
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
