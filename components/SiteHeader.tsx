import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import ProfileCircle from "@/components/ProfileCircle";
import { HeaderNav, SiteMenu } from "@/components/SiteNav";

/**
 * The header is a pill of dark glass floating over the top of the page, so a
 * page that opens on a photograph keeps the whole photograph. The sticky
 * wrapper has no height of its own; pages that do not open on a photograph
 * are pushed clear of the pill by globals.css.
 *
 * From `lg` up the pill carries the sections and the Menu. Below that it
 * carries the name and a Menu button that drops the sections down from the
 * pill. Nothing is fixed to the foot of the screen: on a phone
 * that is where the browser keeps its own bars.
 */
export default function SiteHeader() {
  return (
    <>
      <header className="pointer-events-none sticky top-0 z-50 h-0">
        {/* Set as far down as it is in from the side, so on a page that opens
            on the rounded photograph the pill sits evenly inside its corner. */}
        <div className="header-drop shell">
          {/* The mark is round, so the pill's left edge hugs it as closely as
              the right edge hugs the round buttons. */}
          <div className="glass-d pointer-events-auto relative flex min-h-14 items-center gap-3 rounded-full py-1.5 pl-3 pr-1.5 lg:min-h-[3.9rem] lg:gap-4 lg:pl-3.5">
            <Link
              href="/"
              aria-label="ukpoliticshub: front page"
              className="flex items-center gap-2.5 whitespace-nowrap font-display text-[clamp(1.15rem,5.7vw,1.4rem)] font-bold leading-none tracking-[-0.01em] lg:text-[1.55rem]"
            >
              <LogoMark size={30} className="lg:h-[34px] lg:w-[34px]" />
              <span>
                ukpolitics<span className="text-white/70">hub</span>
              </span>
            </Link>

            {/* Centred on the pill itself, not on the room between the name
                and the buttons, which would pull it to one side (George,
                13 Dec 2026). */}
            <nav aria-label="Primary" className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 lg:flex">
              <HeaderNav />
            </nav>

            {/* The reader's circle and the Menu, on every screen. Asking lives
                on the front page, in the footer and at /ask, which the Menu
                also opens. */}
            <div className="ml-auto flex items-center gap-1.5">
              <ProfileCircle />
              <SiteMenu />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
