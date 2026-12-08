import Link from "next/link";
import { Crown, LondonFrieze } from "@/components/Engravings";
import FooterAsk from "@/components/FooterAsk";
import SupportLink from "@/components/SupportLink";
import { NAV } from "@/lib/nav";
import { formatDate } from "@/components/ui";
import { POLL_AVERAGE_AS_OF } from "@/data/polls";

/**
 * The back page. The sections set large in Times, the small print
 * beside them, the name set like a broadsheet's nameplate, one line of what
 * the site promises under the crown, and London along the foot. How we work,
 * privacy and the photo credits (which the Wikimedia licences require us to
 * link) all stay.
 *
 * The date beside the dot is the poll average's own date, so the footer says
 * honestly how fresh the headline number is, on every page.
 */
const SMALL = [
  { href: "/polls", label: "The polls" },
  { href: "/prime-minister", label: "The Prime Minister" },
  { href: "/threat", label: "Threats & alliances" },
  { href: "/immigration", label: "Immigration" },
];

const ABOUT = [
  { href: "/mission", label: "What we stand for" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/faq", label: "Questions" },
  { href: "/privacy", label: "Privacy" },
  { href: "/colophon", label: "Photo credits" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 overflow-hidden border-t border-rule">
      <div className="frame pt-12 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:gap-16">
          <nav aria-label="Sections">
            <ul>
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="tap inline-block py-0.5 font-display text-[2.3rem] font-bold leading-[1.1] tracking-[-0.02em] text-ink transition-colors hover:text-oxblood sm:text-[3rem]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="The figures" className="lg:pt-3">
            <FooterList title="The figures" items={SMALL} />
          </nav>
        </div>

        {/* The nameplate, set like a broadsheet's: an Oxford rule above and
            below, and the four nations of the United Kingdom between them. */}
        <div className="mt-14 lg:mt-20">
          <div aria-hidden="true" className="oxford-rule" />
          <p aria-hidden="true" className="masthead-word mt-5 select-none text-center text-ink lg:mt-7">
            ukpolitics<span className="text-oxblood">hub</span>
          </p>
          <p className="mt-4 text-center text-[0.64rem] font-semibold uppercase tracking-[0.2em] text-ink-soft sm:text-[0.72rem] sm:tracking-[0.32em] lg:mt-5">
            England · Scotland · Wales · Northern Ireland
          </p>
          <div aria-hidden="true" className="oxford-rule oxford-rule-under mt-4 lg:mt-5" />
        </div>

        {/* The line the site stands on, under the crown. */}
        <p className="mt-9 flex flex-col items-center gap-2.5 text-center text-[0.95rem] text-ink lg:mt-10">
          <Crown className="h-11 w-auto" />
          <span className="font-semibold">
            From both sides,
            <br />
            every figure sourced
          </span>
        </p>

        <nav aria-label="About" className="mt-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-0 text-[0.92rem] text-ink-soft">
            {ABOUT.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="tap inline-flex min-h-10 items-center hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/polls" className="tap inline-flex min-h-10 items-center gap-2 hover:text-ink">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" />
                Polls as of {formatDate(POLL_AVERAGE_AS_OF)}
              </Link>
            </li>
            <li>
              <SupportLink variant="quiet" className="tap inline-flex min-h-10 items-center text-[0.92rem]!">
                Buy us a coffee
              </SupportLink>
            </li>
          </ul>
        </nav>

        <div className="mt-8">
          <FooterAsk />
        </div>
      </div>
      <LondonFrieze className="mt-12 block h-[92px] w-full text-ink-soft sm:h-[110px] lg:mt-16 lg:h-[clamp(130px,11vw,180px)]" />
    </footer>
  );
}

function FooterList({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-3 space-y-0.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="tap inline-flex min-h-10 items-center text-[1rem] text-ink-soft hover:text-ink">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
