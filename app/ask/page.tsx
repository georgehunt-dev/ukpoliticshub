import type { Metadata } from "next";
import AskChat from "@/components/AskChat";
import { pageMeta } from "@/lib/seo";

/* A conversation, not a page to be found in search: every answer in it lives
   on the page it came from, and those are what search engines should index. */
export const metadata: Metadata = pageMeta({
  title: "Ask ukpoliticshub",
  description:
    "Ask anything about UK politics and get a straight answer from our own sourced pages, with the links.",
  path: "/ask",
  robots: { index: false, follow: true },
});

export default function AskPage() {
  return <AskChat />;
}
