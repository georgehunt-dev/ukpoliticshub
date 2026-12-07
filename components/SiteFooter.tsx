import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import SupportLink from "@/components/SupportLink";

/**
 * The foot of every page, kept to what has to be there and nothing else.
 *
 * It used to be a full index of the site with two paragraphs of small print.
 * Nobody scrolled that far, and on a page explaining something complicated it
 * was noise. What stays: the disclaimer the site's neutrality rests on, how
 * we work, the privacy notice (the cookie banner points to it), and the photo
 * credits, which the Wikimedia licences require us to link. The fuller notes
 * on crests, trademarks and sources live on those pages, and every section is
 * still in the header and the sitemap.
 *
 * The mission and the ask sit beside the disclaimer because they are the same
 * statement (see SupportLink.tsx). They used to live in the front page's
 * mission band, which the front page no longer has.
 */
const LINKS = [
  { href: "/mission", label: "What we stand for" },
  { href: "/how-we-work", label: "How we work" },
  { href: "/privacy", label: "Privacy" },
  { href: "/colophon", label: "Photo credits" },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-rule">
      <div className="shell flex flex-col gap-3 pb-8 pt-6 text-[0.88rem] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
        <p>
          <Link href="/" className="inline-flex items-center gap-2 align-middle font-display text-[1.05rem] font-bold text-ink">
            <LogoMark size={20} />
            <span>
              ukpolitics<span className="text-oxblood">hub</span>
            </span>
          </Link>
          <span className="ml-2">Not affiliated with any political party.</span>
        </p>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-5 gap-y-1">
            {LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="tap inline-flex min-h-11 items-center hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <SupportLink variant="quiet" className="tap inline-flex min-h-11 items-center text-[0.88rem]!">
                Buy us a coffee
              </SupportLink>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
