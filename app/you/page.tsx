import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { ProfileStandfirst, ProfileTitle } from "@/components/ProfileHeading";
import ProfileView, { type PartyBrief } from "@/components/ProfileView";
import { areaOptions } from "@/components/party-options";
import { parties } from "@/data/parties";
import { NO_POSITION } from "@/data/policy-areas";
import { pollAverage } from "@/data/polls";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Your profile",
  description:
    "Your vote, your seat and what you care about, kept on your own device: your MP, how safe your seat is, and every party's position on the issues you picked.",
  path: "/you",
  // Nothing here is the same for two readers, so there is nothing to index,
  // and it stays out of app/sitemap.ts.
  robots: { index: false, follow: true },
});

/**
 * The reader's own page. Everything personal on it comes from their browser
 * (lib/profile.ts, and lib/account.ts for a reader signed in), so the server
 * sends the same page to everyone: the parties and their positions, and
 * ProfileView picks out what applies.
 */
export default function YouPage() {
  const briefs: PartyBrief[] = parties.map((party) => {
    const poll = pollAverage.find((entry) => entry.party === party.slug);
    return {
      slug: party.slug,
      name: party.name,
      shortName: party.shortName,
      colour: party.colour,
      spectrum: party.spectrum,
      pct: poll?.pct ?? null,
      positions: Object.fromEntries(
        party.policies.map((policy) => [policy.area, policy.summary || NO_POSITION])
      ),
    };
  });

  return (
    <>
      <PageHero
        photo="london"
        alt="The London skyline from the south bank of the Thames"
        size="compact"
        eyebrow="Your profile"
        title={<ProfileTitle />}
        standfirst={<ProfileStandfirst />}
      />
      <ProfileView briefs={briefs} areas={areaOptions()} />
    </>
  );
}
