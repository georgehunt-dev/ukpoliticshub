import Anthropic from "@anthropic-ai/sdk";
import type { Answer } from "@/lib/ask";
import type { Reply } from "@/lib/ask-reply";

/**
 * The phrasing layer over the Ask chat's answers.
 *
 * lib/ask.ts still finds the answer: it picks the passages this site already
 * publishes and stands behind, and says "not covered" when it holds nothing.
 * Claude only rewords what it found into a conversational reply to what the
 * reader typed: a short answer first, then the points that matter. It is
 * never called for a question we do not cover, it is given
 * nothing but those passages, and its reply is thrown away (the passage is
 * laid out as it stands) if it carries a number the passage does not. That check
 * is enforced here, in code, rather than left to the prompt: a plausible
 * invented figure is the one failure this site cannot absorb.
 *
 * Claude Haiku 5.5, the cheapest Claude model: $0.10 per million tokens in and
 * $0.50 out, so a typical answer (about 500 tokens in, 150 out) costs roughly a
 * hundredth of a penny. Without ANTHROPIC_API_KEY set it does nothing and the
 * chat lays the passage out itself (lib/ask-reply.ts).
 */

const MODEL = "claude-haiku-5-5";

const SYSTEM = `You write the answers in the Ask chat of ukpoliticshub, a neutral site about UK politics.

You are given what a reader typed and some notes from the site's own sourced pages. Reply the way a well-informed friend would in conversation: natural, warm and to the point, as if you simply know this.

Reply in exactly this shape:
- First line: one short, conversational sentence that answers what they asked, or responds naturally to what they said.
- Then up to four lines, each starting with "- ", each one short fact from the notes that the reader would want next, said the way you would say it out loud. Leave them out if the first line says it all.

Rules:
- Use only what the notes say. Add no fact, figure, name, date or claim that is not in them, and leave out what the reader did not ask about.
- Keep every number exactly as the notes give it.
- Never mention the notes, a passage, a source or the text. Just answer.
- Stay neutral. Never agree or disagree with the reader, praise or criticise any party or person, or advise anyone how to vote.
- If they share an opinion rather than ask something, do not endorse it, sympathise with it or say how many people share it. Open on the facts instead, for example "Here's where Labour stand, so you can judge for yourself." or "Nigel Farage leads Reform UK, and here's what the party stands for."
- Never say how many people think, feel or support anything unless the notes give that figure.
- Plain British English, the way people talk; contractions are fine. No em dashes, no headings, no bold, no preamble, and no question at the end.`;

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

/** Claude's reply, read back into a bottom line and points. Anything else is refused. */
function parse(text: string): Reply | null {
  const lines = text
    .replace(/\*\*/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const [lead, ...rest] = lines;
  if (!lead || /^[-•*]\s/.test(lead)) return null;
  const points = rest.map((line) => line.replace(/^[-•*]\s+/, ""));
  if (points.length > 5) return null;
  return { lead, points };
}

export async function phrase(question: string, found: Answer): Promise<Reply | null> {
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
    if (!text || text.length > found.answer.length + 300) return null;

    // The guard: any number the passage does not contain means the reply has
    // drifted from the record, so the reader gets the passage instead.
    const allowed = new Set(numbers(`${question} ${found.answer}`));
    if (numbers(text).some((n) => !allowed.has(n))) return null;
    if (text.includes("—")) return null;
    // A reply that talks about "the passage" reads like a machine; the
    // passage laid out as it stands reads better.
    if (/\b(passage|the notes|the text)\b/i.test(text)) return null;

    return parse(text);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      console.warn("ask: Claude rate limited, laying out the passage as it stands");
    } else if (error instanceof Anthropic.APIError) {
      console.warn(`ask: Claude error ${error.status}, answering with the passage`);
    } else {
      console.warn("ask: Claude unreachable, answering with the passage");
    }
    return null;
  }
}
