import PageHero from "@/components/PageHero";
import Questions, { QuestionsStructuredData } from "@/components/Questions";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Questions about ukpoliticshub",
  description:
    "Who runs it, where the poll figures come from, how to find your MP, when the next general election is, and what we do with your data.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <>
      <PageHero title="Questions" standfirst="The things people ask most, answered in a line or two, each with the page that answers it properly." />
      <div className="pt-10">
        <Questions heading="h2" />
      </div>
      <QuestionsStructuredData />
    </>
  );
}
