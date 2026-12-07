import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import StatesOverview from "@/components/StatesOverview";
import ThreatPanel from "@/components/ThreatPanel";
import { STATES_CAVEAT } from "@/data/states";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "UK terrorism threat level and state threats",
  description:
    "The official UK terrorism threat level, unadjusted, beside our own sourced assessments of Russia, Iran and China, and of how far the UK can rely on its allies.",
  path: "/threat",
});

export const revalidate = 600;

export default function ThreatPage() {
  return (
    <>
      <PageHero
        photo="royal-navy"
        alt="HMS Kent, a Royal Navy Type 23 frigate, under way at sea"
        eyebrow="National security"
        title="Threats & alliances"
        standfirst="One official figure, set by the government and never adjusted. Then six assessments of our own, each showing its working."
      />

      <div className="shell py-14 sm:py-16">
        <ThreatPanel />

        <div className="mt-16">
          <StatesOverview />
        </div>

        <p className="measure mt-14 border-t border-rule-strong pt-6 text-[0.95rem] leading-relaxed text-ink-soft">
          {STATES_CAVEAT}
        </p>
      </div>
    </>
  );
}
