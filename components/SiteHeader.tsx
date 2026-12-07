import Link from "next/link";
import AskBar from "@/components/AskBar";
import { HeaderNav, SiteMenu } from "@/components/SiteNav";

/**
 * The header is a pill of dark glass floating over the top of the page, so a
 * page that opens on a photograph keeps the whole photograph. The sticky
 * wrapper has no height of its own; pages that do not open on a photograph
 * are pushed clear of the pill by globals.css.
 *
 * From `lg` up the pill carries the sections and the ask box. Below that it
 * carries the name, a Menu button that drops the sections down from the pill,
 * and the ask button. Nothing is fixed to the foot of the screen: on a phone
 * that is where the browser keeps its own bars.
 */
export default function SiteHeader() {
  return (
    <>
      <header className="pointer-events-none sticky top-0 z-50 h-0">
        <div className="shell pt-3 sm:pt-4">
          <div className="glass-d pointer-events-auto relative flex min-h-14 items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 lg:min-h-[3.9rem] lg:gap-4 lg:pl-6">
            <Link
              href="/"
              aria-label="ukpoliticshub: front page"
              className="whitespace-nowrap font-display text-[1.4rem] font-bold leading-none tracking-[-0.01em] lg:text-[1.55rem]"
            >
              ukpolitics<span className="text-white/70">hub</span>
            </Link>

            <nav aria-label="Primary" className="hidden min-w-0 flex-1 justify-center lg:flex">
              <HeaderNav />
            </nav>

            <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
              <SiteMenu />
              <AskBar />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
