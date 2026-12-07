"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The primary sections, shared by the header pill on a wide screen and the
 * tab bar on a phone, so the two can never list different places.
 */
export const NAV = [
  { href: "/", label: "Today", short: "Today", icon: "today" },
  { href: "/news", label: "News", short: "News", icon: "news" },
  { href: "/parties", label: "Parties", short: "Parties", icon: "parties" },
  { href: "/compare", label: "Compare", short: "Compare", icon: "compare" },
  // Not in the phone's tab bar: five tabs is the most a thumb-width bar holds
  // without turning into a row of small print. Elections is a link from Today
  // and the footer on a phone.
  { href: "/elections", label: "Elections", short: "Elections", icon: "elections", desk: true },
  { href: "/constituencies", label: "Your area", short: "Your area", icon: "area" },
] as const;

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function HeaderNav() {
  const pathname = usePathname();
  return (
    <ul className="flex items-center gap-0.5">
      {NAV.map((item) => {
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

const ICONS: Record<(typeof NAV)[number]["icon"], React.ReactNode> = {
  today: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 8h10M7 12h10M7 16h6" />
    </>
  ),
  news: (
    <>
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2" />
      <path d="M8 9h5M8 13h5" />
    </>
  ),
  parties: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 14.2a5 5 0 0 1 6.5 4.8" />
    </>
  ),
  compare: (
    <>
      <path d="M12 4v16" />
      <path d="M4 8h5M4 12h5M4 16h5M15 8h5M15 12h5M15 16h5" />
    </>
  ),
  elections: (
    <>
      <path d="M4 12h16v8H4z" />
      <path d="M8 12V5h8v7" />
      <path d="M10 8.5l1.5 1.5L14 7.5" />
    </>
  ),
  area: (
    <>
      <path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
};

const TABS = NAV.filter((item) => !("desk" in item && item.desk));

/**
 * On a phone the sections sit in a bar of glass at the foot of the screen,
 * where a thumb reaches them. Hidden from `lg` up, where the header pill
 * carries them.
 *
 * Kept quiet on purpose: five tabs, the current one marked by a lens that
 * slides across when the reader moves, the rest in a softer white. While the
 * reader scrolls down into a page the bar tucks away, and it comes back the
 * moment they scroll up or reach the end. See `.tabbar` in globals.css.
 */
export function TabBar() {
  const pathname = usePathname();
  const current = TABS.findIndex((item) => isCurrent(pathname, item.href));
  const [tucked, setTucked] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    let frame = 0;
    last.current = window.scrollY;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - last.current;
        const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 80;
        if (y < 120 || atEnd || delta < -6) setTucked(false);
        else if (delta > 6) setTucked(true);
        if (Math.abs(delta) > 6) last.current = y;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  /* A new page always arrives with the bar in view. Reset while rendering
     rather than in an effect, so the bar never paints tucked for a frame. */
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    setTucked(false);
  }

  return (
    <nav
      aria-label="Primary, mobile"
      data-tucked={tucked ? "true" : "false"}
      className="tabbar glass-d fixed inset-x-0 z-50 mx-auto w-[min(calc(100%-1.5rem),25rem)] rounded-full p-1 lg:hidden"
      style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
    >
      <div className="relative">
        <span
          aria-hidden="true"
          className="tab-lens pointer-events-none absolute inset-y-0 left-0 w-1/5 rounded-full bg-white/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
          style={{
            transform: `translateX(${Math.max(current, 0) * 100}%)`,
            opacity: current < 0 ? 0 : 1,
          }}
        />
        <ul className="relative grid grid-cols-5">
        {TABS.map((item, index) => {
          const isHere = index === current;
          return (
            <li key={item.href} className="relative">
              <Link
                href={item.href}
                aria-current={isHere ? "page" : undefined}
                className={`tap flex min-h-[3.25rem] flex-col items-center justify-center gap-1 rounded-full text-[0.68rem] leading-none tracking-[0.01em] ${
                  isHere ? "font-bold text-white" : "font-medium text-white/60"
                }`}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isHere ? 2 : 1.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {ICONS[item.icon]}
                </svg>
                <span className="whitespace-nowrap">{item.short}</span>
              </Link>
            </li>
          );
        })}
        </ul>
      </div>
    </nav>
  );
}
