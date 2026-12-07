import Link from "next/link";

const SECTIONS = [
  { href: "/polls", label: "The Race for No.10" },
  { href: "/immigration", label: "Channel crossings" },
  { href: "/threat", label: "Threat levels" },
  { href: "/prime-minister", label: "The Prime Minister" },
  { href: "/news", label: "News by topic" },
  { href: "/parties", label: "The parties" },
  { href: "/elections", label: "Elections" },
];

const ABOUT = [
  { href: "/mission", label: "Our mission" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/how-we-work#bias", label: "How we rate outlets" },
  { href: "/how-we-work#russia", label: "The Russia assessment" },
  { href: "/colophon", label: "Image credits" },
  { href: "/privacy", label: "Privacy & cookies" },
];

/**
 * The foot of every page: the name, the standing disclaimers, and the index.
 * Hairlines rather than boxes. On a phone it keeps clear of the tab bar.
 */
export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-rule-strong">
      <div className="shell pb-32 pt-12 lg:pb-14 lg:pt-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Link href="/" className="font-display text-[1.75rem] font-bold leading-none tracking-[-0.01em]">
              ukpolitics<span className="text-oxblood">hub</span>
            </Link>
            <p className="mt-4 max-w-sm text-[1rem] leading-relaxed text-ink-soft">
              Up-to-date information from both sides of the political spectrum about the United
              Kingdom.
            </p>
            <p className="kicker kicker-ink mt-5">Not endorsed by or affiliated with any political party</p>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow mb-3">Sections</p>
            <ul className="space-y-2 text-[0.98rem]">
              {SECTIONS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline text-ink-soft">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow mb-3">About</p>
            <ul className="space-y-2 text-[0.98rem]">
              {ABOUT.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-underline text-ink-soft">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="measure mt-10 border-t border-rule pt-6 text-[0.82rem] leading-relaxed text-ink-faint">
          <p>
            Photographs and portraits are from Wikimedia Commons and remain under their original
            licences: each photograph is credited on the picture, with full credits at{" "}
            <Link href="/colophon" className="link-underline">the colophon</Link>. Party crests and
            outlet name-marks on this site are our own work, not the parties&rsquo; or
            publishers&rsquo; official logos, which are trademarks and are not reproduced here.
            Headlines and article links belong to their publishers.
          </p>
          <p className="mt-2">
            Poll figures are reported from published aggregators and pollsters. The terrorism threat
            level is the official government figure. The Russia score is our own editorial
            assessment and carries no official standing.
          </p>
        </div>
      </div>
    </footer>
  );
}
