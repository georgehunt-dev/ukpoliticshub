import type { Metadata } from "next";
import ImmigrationTracker from "@/components/ImmigrationTracker";
import PageHero from "@/components/PageHero";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Channel crossings and UK immigration figures",
  description:
    "Small boat crossings so far this year and by year, the asylum backlog and returns, from the Home Office's own figures, and where each party stands.",
  path: "/immigration",
});

export const revalidate = 600;

export default function ImmigrationPage() {
  return (
    <>
      <PageHero
        photo="dover"
        alt="The white cliffs and the Strait of Dover"
        position="50% 24%"
        eyebrow="Tracker"
        title="Channel crossings"
        standfirst="Small boat arrivals, the asylum backlog and returns: the official figures, updated as the Home Office publishes them."
      />

      <div className="shell py-14 sm:py-16">
        <ImmigrationTracker />
      </div>
    </>
  );
}
