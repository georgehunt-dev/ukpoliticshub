import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import SeatLetterNav from "@/components/SeatLetterNav";
import SeatList from "@/components/SeatList";
import { CONSTITUENCY_SOURCE, seatLetters, seatsByLetter } from "@/lib/constituencies";
import { pageMeta } from "@/lib/seo";
import { BreadcrumbStructuredData } from "@/components/StructuredData";

/**
 * One page per opening letter of a constituency name.
 *
 * These exist for reachability. The full A to Z is a single page carrying 650
 * outbound links and it was the only route to 637 of the 650 seats, which is
 * the shape that leaves pages sitting in "discovered, currently not indexed":
 * a crawler follows a 650-link page only partially, and what it does follow
 * arrives carrying very little. Twenty-four pages of about twenty-seven links,
 * cross-linked to each other, are cheap to crawl and put every seat the same
 * number of clicks from the front page without the wall in between.
 *
 * They are indexable and in the sitemap on purpose. A noindex hub would keep
 * the coverage report tidy, but Google crawls noindex pages progressively less
 * often, and being crawled is the entire job these pages have.
 */

export function generateStaticParams() {
  return seatLetters().map(({ letter }) => ({ letter: letter.toLowerCase() }));
}

export async function generateMetadata({
  params,
}: PageProps<"/constituencies/all/[letter]">): Promise<Metadata> {
  const { letter } = await params;
  const upper = letter.toUpperCase();
  const seats = seatsByLetter(upper);
  if (!seats.length) return { title: "Constituencies not found" };

  return pageMeta({
    title: `UK constituencies beginning with ${upper}`,
    description: `All ${seats.length} Westminster ${
      seats.length === 1 ? "constituency" : "constituencies"
    } beginning with ${upper}, from ${seats[0].name} to ${
      seats[seats.length - 1].name
    }, each with its sitting MP and party.`,
    path: `/constituencies/all/${letter.toLowerCase()}`,
  });
}

export default async function ConstituencyLetterPage({
  params,
}: PageProps<"/constituencies/all/[letter]">) {
  const { letter } = await params;
  const upper = letter.toUpperCase();
  const seats = seatsByLetter(upper);
  if (!seats.length) notFound();

  return (
    <>
      <BreadcrumbStructuredData
        trail={[
          { name: "Your area", path: "/constituencies" },
          { name: "All constituencies", path: "/constituencies/all" },
          { name: upper, path: `/constituencies/all/${letter.toLowerCase()}` },
        ]}
      />
      <PageHero
        photo="england"
        alt="Cottages and a bridge in a village in the Cotswolds"
        size="compact"
        eyebrow="Your area"
        title={`Constituencies beginning with ${upper}`}
        standfirst={`${seats.length} Westminster ${
          seats.length === 1 ? "seat" : "seats"
        } and the ${seats.length === 1 ? "member" : "members"} sitting for ${
          seats.length === 1 ? "it" : "them"
        }.`}
        actions={
          <>
            <Link href="/constituencies/all" className="pill pill-ghost pill-sm">
              All 650
            </Link>
            <Link href="/constituencies" className="pill pill-ghost pill-sm">
              Search by postcode or name
            </Link>
          </>
        }
      />

      <div className="shell py-14 sm:py-16">
        <SeatLetterNav current={upper} />

        <div className="mt-10">
          <SeatList seats={seats} />
        </div>

        <footer className="mt-16 border-t border-rule pt-6">
          <p className="eyebrow mb-2">Source</p>
          <p className="measure text-[0.95rem] leading-relaxed text-ink-soft">
            Constituencies and sitting members from the{" "}
            <a
              href={CONSTITUENCY_SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline font-medium"
            >
              {CONSTITUENCY_SOURCE.label}
            </a>
            . Looking for one seat rather than a list?{" "}
            <Link href="/constituencies" className="link-underline font-medium">
              Search by postcode or name
            </Link>
            .
          </p>
        </footer>
      </div>
    </>
  );
}
