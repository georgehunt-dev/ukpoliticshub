import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Portrait from "@/components/Portrait";
import PrimeMinisterPanel from "@/components/PrimeMinisterPanel";
import { formatDate } from "@/components/ui";
import { primeMinister } from "@/data/government";
import { partyBySlug } from "@/data/parties";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: `${primeMinister.name} approval rating and best PM polls`,
  description:
    "Approval ratings, the best-prime-minister head-to-head, and how the government is standing. Each figure carrying the poll it came from.",
  path: "/prime-minister",
});

export const revalidate = 3600;

export default function PrimeMinisterPage() {
  const labour = partyBySlug.labour;

  return (
    <>
      <PageHero
        photo="downing-street"
        alt="The door of 10 Downing Street"
        eyebrow="Number 10"
        title="The Prime Minister"
        meta={
          <div className="flex items-center gap-5">
            <Portrait
              slug={primeMinister.slug}
              name={primeMinister.name}
              size="lg"
              party="labour"
              accent={labour.colour}
            />
            <div className="min-w-0">
              <p className="font-display text-[1.9rem] leading-tight sm:text-[2.3rem]">
                {primeMinister.name}
              </p>
              <p className="mt-1 text-[1rem] text-white/85">
                {primeMinister.seat} · in office since {formatDate(primeMinister.since)}
              </p>
            </div>
          </div>
        }
        actions={
          <>
            <Link href="/parties/labour#leader" className="pill pill-light">
              Full profile
            </Link>
            <Link href="/parties/labour" className="pill pill-ghost">
              The Labour Party
            </Link>
          </>
        }
      />

      <div className="shell py-14 sm:py-16">
        <PrimeMinisterPanel />
      </div>
    </>
  );
}
