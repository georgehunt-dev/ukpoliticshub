import Link from "next/link";
import AskBar from "@/components/AskBar";
import { LogoMark } from "@/components/Logo";
import { HeaderNav, SiteMenu } from "@/components/SiteNav";
import Portrait from "@/components/Portrait";
import ProfileButton from "@/components/ProfileButton";
import { parties } from "@/data/parties";

/**
 * Each party leader's face, ringed in the party's colour, for the profile
 * button once a reader has said who they would vote for. No crest badge: at
 * 32px in the header it would be noise.
 */
const LEADER_FACES = Object.fromEntries(
  parties.map((party) => [
    party.slug,
    <Portrait
      key={party.slug}
      slug={party.leader.slug}
      name={party.leader.name}
      size="xs"
      accent={party.colour}
      className="h-8! w-8!"
    />,
  ])
);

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

            <nav aria-label="Primary" className="hidden min-w-0 flex-1 justify-center lg:flex">
              <HeaderNav />
            </nav>

            <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
              <SiteMenu />
              <ProfileButton faces={LEADER_FACES} />
              <AskBar />
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
