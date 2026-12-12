import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import ConsentGate from "@/components/ConsentGate";
import ProfilePrompt from "@/components/ProfilePrompt";
import Onboarding from "@/components/Onboarding";
import SiteFooter from "@/components/SiteFooter";
import { SiteStructuredData } from "@/components/StructuredData";
import SiteHeader from "@/components/SiteHeader";
import "./globals.css";

/**
 * Source Sans carries all body text. Headings use Times New Roman, which is
 * a system face on every platform this site targets, so it is set in CSS
 * rather than loaded, and costs nothing.
 */
/**
 * GA4 measurement IDs are public by design. They appear in the page source of
 * every site using them, so this is not a secret. It can still be overridden
 * per-environment without a code change.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-BY5YWVF0PR";

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ukpoliticshub.com"),
  /* Defaults only. Every page sets its own title, description, canonical and
     share card through pageMeta() in lib/seo.ts. A canonical set here would
     be inherited by every page that forgot its own, and point them all at the
     front page, so there deliberately is not one. */
  title: {
    default: "UK politics: polls, your MP and elections · ukpoliticshub",
    template: "%s · ukpoliticshub",
  },
  description:
    "British politics in one place: the polls, your MP, the elections ahead, where the parties stand and today's news from both sides. Every figure sourced.",
  openGraph: {
    title: "UK politics from both sides: the polls, your MP and the elections ahead",
    description:
      "British politics in one place, from both sides. The polls, your MP, the elections ahead, sourced and dated.",
    siteName: "ukpoliticshub",
    type: "website",
    locale: "en_GB",
  },
  /* Google Search Console ownership, for the https://ukpoliticshub.com/
     property. Remove it and the site drops out of Search Console. */
  verification: {
    google: "VallZIRschu-imf8YYP-R527qsqUC5FlFVva6OQxxFU",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${sourceSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* Scroll-revealed items are hidden until Reveal.tsx puts them back,
            so without JavaScript they would never appear. Nothing on this
            site is animation-only content, and it all stays readable. */}
        <noscript>
          <style>{`[data-reveal="out"] .reveal-item,[data-reveal="out"].reveal-kids>*{opacity:1;transform:none;filter:none}
[data-reveal="out"] .reveal-rule::before{transform:scaleX(1)}
[data-policy-panel="off"],[data-tab-panel="off"]{display:block!important}
[data-policy-panel]+[data-policy-panel]{margin-top:2.5rem;padding-top:2.5rem;border-top:1px solid var(--rule)}
[data-policy-js]{display:none!important}`}</style>
        </noscript>
        <SiteStructuredData />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-ink focus:bg-[color:var(--paper-raised)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />

        {/* Cookieless, so it needs no consent and runs for everyone. */}
        <Analytics />
        {/* GA4 is loaded only if the visitor accepts. */}
        <ConsentGate gaId={GA_ID} />
        {/* Shown once, well after arrival, and never again once answered. */}
        <ProfilePrompt />
        {/* The profile questions, opened from the header, the front page and /you. */}
        <Onboarding />
      </body>
    </html>
  );
}
