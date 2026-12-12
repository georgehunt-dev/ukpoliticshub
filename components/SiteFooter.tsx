import Link from "next/link";
import { Crown, LondonFrieze } from "@/components/Engravings";
import FooterAsk from "@/components/FooterAsk";
import SupportLink from "@/components/SupportLink";
import { formatDate } from "@/components/ui";
import { POLL_AVERAGE_AS_OF } from "@/data/polls";

/**
 * The back page: the name set like a broadsheet's nameplate, one line of what
 * the site promises under the crown, the small print, and London along the
 * foot. The sections are not repeated here, as the header and the Menu carry
 * them on every page. How we work, privacy and the photo credits (which the
 * Wikimedia licences require us to link) all stay.
 *
 * The date beside the dot is the poll average's own date, so the footer says
 * honestly how fresh the headline number is, on every page.
 */
const ABOUT = [
  { href: "/mission", label: "What we stand for" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/faq", label: "Questions" },
  { href: "/privacy", label: "Privacy" },
  { href: "/colophon", label: "Photo credits" },
];

export default function SiteFooter() {
  return (
    // Drawn at nine tenths from tablet width up: George found it the right size
    // with his browser at 90% (12 Dec 2026). CSS zoom scales the nameplate,
    // the type, the gaps and the London frieze together, as the browser does.
    <footer className="mt-6 overflow-hidden md:[zoom:0.9]">
      <div className="frame pt-8 lg:pt-10">
        {/* The nameplate, set like a broadsheet's: an Oxford rule above and
            below, and the four nations of the United Kingdom between them. */}
        <div>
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
