import Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "@/lib/ask";

/**
 * The phrasing layer over the search bar's answers.
 *
 * lib/ask.ts still finds the answer: it picks the passages this site already
 * publishes and stands behind, and says "not covered" when it holds nothing.
 * Claude only rewords what it found into a direct reply to the question as it
 * was asked. It is never called for a question we do not cover, it is given
 * nothing but those passages, and its reply is thrown away (the passage is
 * shown as it stands) if it carries a number the passage does not. That check
 * is enforced here, in code, rather than left to the prompt: a plausible
 * invented figure is the one failure this site cannot absorb.
 *
 * Claude Haiku 5.5, the cheapest Claude model: $0.10 per million tokens in and
 * $0.50 out, so a typical answer (about 500 tokens in, 150 out) costs roughly a
 * hundredth of a penny. Without ANTHROPIC_API_KEY set it does nothing and the
 * search answers exactly as it did before.
 */

const MODEL = "claude-haiku-5-5";

const SYSTEM = `You write the answer in the search box of ukpoliticshub, a neutral site about UK politics.

You are given a reader's question and a passage from the site's own sourced pages. Rewrite the passage so it answers the question directly, in one to three short sentences of plain British English.

Rules:
- Use only what the passage says. Add no fact, figure, name, date or claim that is not in it, and leave out what the question did not ask about.
- Keep every number exactly as the passage gives it.
- Stay neutral: no opinion, no praise or criticism of any party or person, no advice on how to vote.
- If the passage does not answer the question, return the passage unchanged.
- No em dashes, no headings, no lists, no preamble. Reply with the answer only.`;

let client: Anthropic | null = null;

function getClient(): Anthropic | null {
  // Only an explicit key, never a developer's own sign-in, so a local build
  // cannot quietly bill someone's account.
  if (!process.env.ANTHROPIC_API_KEY) return null;
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 8_000, maxRetries: 1 });
  return client;
}

/** Every number in a piece of text, written the same way: "27.9", "23983", "2029". */
function numbers(text: string): string[] {
  return (text.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, ""));
}

export async function phrase(question: string, found: Answer): Promise<string | null> {
  if (!found.covered || !found.answer) return null;
  const anthropic = getClient();
  if (!anthropic) return null;

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      // Rewording a passage needs no reasoning, and thinking off makes the
      // answer arrive sooner (Haiku 5.5 accepts it at effort high or below).
      thinking: { type: "disabled" },
      output_config: { effort: "low" },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: `Question: ${question}\n\nPassage: ${found.answer}`,
        },
      ],
    });

    if (response.stop_reason !== "end_turn") return null;
    const text = response.content
      .flatMap((block) => (block.type === "text" ? [block.text] : []))
      .join("")
      .trim();
    if (!text || text.length > found.answer.length + 200) return null;

    // The guard: any number the passage does not contain means the reply has
    // drifted from the record, so the reader gets the passage instead.
    const allowed = new Set(numbers(`${question} ${found.answer}`));
    if (numbers(text).some((n) => !allowed.has(n))) return null;
    if (text.includes("—")) return null;

    return text;
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      console.warn("ask: Claude rate limited, answering with the passage");
    } else if (error instanceof Anthropic.APIError) {
      console.warn(`ask: Claude error ${error.status}, answering with the passage`);
    } else {
      console.warn("ask: Claude unreachable, answering with the passage");
    }
    return null;
  }
}
