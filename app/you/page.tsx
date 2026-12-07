import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProfileView, { type PartyBrief } from "@/components/ProfileView";
import { areaOptions, partyOptions } from "@/components/party-options";
import { formatDate } from "@/components/ui";
import { parties } from "@/data/parties";
import { NO_POSITION } from "@/data/policy-areas";
import { POLL_AVERAGE_AS_OF, POLL_AVERAGE_SOURCE, pollAverage } from "@/data/polls";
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
 * (lib/profile.ts), so the server sends the same page to everyone: the
 * parties, their positions and the polling average, and ProfileView picks
 * out what applies.
 */
export default function YouPage() {
  const options = partyOptions("md");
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
        title="Your politics"
        standfirst="Your vote, your seat and what you care about, set against what every party says. Kept on this device, and nowhere else."
      />
      <ProfileView
        parties={options}
        briefs={briefs}
        areas={areaOptions()}
        pollSource={`${POLL_AVERAGE_SOURCE.label}, ${formatDate(POLL_AVERAGE_AS_OF)}`}
        pollUrl={POLL_AVERAGE_SOURCE.url}
      />
    </>
  );
}
