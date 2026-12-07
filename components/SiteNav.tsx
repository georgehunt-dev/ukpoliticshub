"use client";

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
  { href: "/elections", label: "Elections", short: "Elections", icon: "elections" },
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

/**
 * On a phone the sections sit in a bar of glass at the foot of the screen,
 * where a thumb reaches them, instead of a strip that scrolls sideways under
 * the logo. Hidden from `lg` up, where the header pill carries them.
 */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary, mobile"
      className="glass-d fixed inset-x-2.5 z-50 rounded-full p-1 lg:hidden"
      style={{ bottom: "calc(0.6rem + env(safe-area-inset-bottom))" }}
    >
      <ul className="grid grid-cols-6">
        {NAV.map((item) => {
          const current = isCurrent(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`flex min-h-[3.4rem] flex-col items-center justify-center gap-0.5 rounded-full text-[0.66rem] leading-none transition-colors ${
                  current ? "bg-white/[0.16] font-bold text-white" : "font-semibold text-white/80"
                }`}
              >
                <svg
                  width="21"
                  height="21"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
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
    </nav>
  );
}
