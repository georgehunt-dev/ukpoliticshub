import type { Metadata } from "next";
import ImmigrationTracker from "@/components/ImmigrationTracker";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Immigration",
  description:
    "Channel crossings year-to-date and by year, the state of the asylum system, and where each party stands, with the wording note that ships alongside the figures.",
};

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
