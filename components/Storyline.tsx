import StoryRow from "@/components/StoryRow";
import { formatDate } from "@/components/ui";
import type { Storyline as StorylineType, StorylineLabel } from "@/lib/subjects";

/**
 * One event, as the left and the right told it.
 *
 * The wording where a column is empty matters more than it looks. Grouping
 * works on headline similarity, so a paper that covered the same story in
 * markedly different words falls out of the group. We have watched it happen.
 * Saying "the right did not cover this" would therefore have been false, and
 * false in a direction that reads as bias. So the page says only what it can
 * stand behind: we could not detect it.
 */
function Column({
  stories,
  heading,
  accent,
  phoneTwo = false,
}: {
  stories: StorylineType["stories"];
  heading: string;
  accent: string;
  /** Show two headlines a side on a phone; the rest stay in the page. */
  phoneTwo?: boolean;
}) {
  return (
    <div className="py-4 sm:px-6 sm:first:pl-0 sm:last:pr-0">
      <p
        className="text-[0.74rem] font-bold uppercase tracking-[0.12em]"
        style={{ color: accent }}
      >
        {heading}
      </p>
      {stories.length ? (
        <ul className={`mt-1.5 divide-y divide-rule/60 ${phoneTwo ? "max-sm:[&>li:nth-child(n+3)]:hidden" : ""}`}>
          {stories.map((story) => (
            <StoryRow key={story.url} story={story} />
          ))}
        </ul>
      ) : (
        <p className="mt-3 border-l-2 border-rule pl-3 text-[0.92rem] italic leading-relaxed text-ink-faint">
          Our system was unable to detect coverage from this side of the political spectrum on
          this subject.
        </p>
      )}
    </div>
  );
}

export default function Storyline({
  storyline,
  title,
  phoneTwo = false,
}: {
  storyline: StorylineType;
  /** The front page keeps a phone to two headlines a side; the news pages show all. */
  phoneTwo?: boolean;
  /**
   * Null where no honest neutral label could be derived. Rather than promote
   * one masthead's headline to be the name of the whole group, which hands
   * that paper the framing: the header simply carries the date and the count,
   * and the headlines below speak for themselves.
   */
  title: StorylineLabel | null;
}) {
  const leftish = storyline.stories.filter((s) => s.lean !== "right");
  const rightish = storyline.stories.filter((s) => s.lean === "right");
  const total = storyline.stories.length;

  return (
    <article className="mt-6 border-t border-rule-strong">
      <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-rule py-4">
        <div className="min-w-0">
          <p className="text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
            {formatDate(storyline.latest.slice(0, 10))}
          </p>
          {/* A shared phrase belongs to no masthead and is set as a title. A
              borrowed headline is set in quotes and credited, so the reader
              can see whose words they are rather than taking them as ours. */}
          {title ? (
            <h3 className="mt-1 font-display text-[1.4rem] leading-tight sm:text-[1.65rem]">
              {title.kind === "shared" ? (
                title.text
              ) : (
                <>
                  &ldquo;{title.text}&rdquo;{" "}
                  <span className="font-body text-[0.74rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
                    {title.outletName}&rsquo;s wording
                  </span>
                </>
              )}
            </h3>
          ) : (
            <p className="mt-1 font-display text-[1.3rem] leading-tight text-ink-soft">
              One story, {storyline.stories.length} mastheads
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="flex h-[7px] w-28 overflow-hidden rounded-full bg-ink/[0.08]">
            <span style={{ width: `${(storyline.left / total) * 100}%`, background: "#2b4a7a" }} />
            <span
              style={{ width: `${(storyline.centre / total) * 100}%`, background: "var(--ink-faint)" }}
            />
            <span
              style={{ width: `${(storyline.right / total) * 100}%`, background: "var(--oxblood)" }}
            />
          </span>
          <span className="whitespace-nowrap text-[0.74rem] uppercase tracking-[0.1em] text-ink-faint">
            {total} outlets
          </span>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 sm:divide-x sm:divide-rule">
        <Column stories={leftish} heading="From the left and centre" accent="#2b4a7a" phoneTwo={phoneTwo} />
        <Column stories={rightish} heading="From the right" accent="var(--oxblood)" phoneTwo={phoneTwo} />
      </div>
    </article>
  );
}
