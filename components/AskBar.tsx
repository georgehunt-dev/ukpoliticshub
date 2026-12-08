"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Sparkle from "@/components/Sparkle";
import { constituencyForPostcode, LOOKS_LIKE_POSTCODE, postcodeIn } from "@/lib/postcode";

/**
 * The ask bar.
 *
 * Answers are assembled only from pages this site already holds, and every
 * answer carries the same citations the underlying page carries. Where we hold
 * nothing on a subject the answer says so rather than reaching for something
 * plausible: a confident wrong answer here would undo the one promise the
 * rest of the site keeps, on the page most people see first.
 *
 * It lives in the header pill. On a wide screen the question box sits in the
 * pill itself; below that the pill shows a button that opens the same box in
 * a sheet under the header. Examples, answers and errors all open in that
 * sheet, so asking never pushes the page down.
 */

type Source = { label: string; href: string };

type Suggestion = { name: string; href: string };

type State =
  | { status: "idle" }
  | { status: "asking" }
  | {
      status: "answered";
      answer: string;
      sources: Source[];
      covered: boolean;
      suggestions: Suggestion[];
    }
  | { status: "error"; message: string };

const EXAMPLES = [
  "Where do the parties stand on the ECHR?",
  "How many Channel crossings this year?",
  "Who is my MP in Makerfield?",
];

export default function AskBar() {
  const [question, setQuestion] = useState("");
  const [state, setState] = useState<State>({ status: "idle" });
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sheetInputRef = useRef<HTMLInputElement>(null);

  /** Put the bar back to how it was before anyone asked anything. */
  function dismiss() {
    setState({ status: "idle" });
    setQuestion("");
  }

  function close() {
    setOpen(false);
    if (state.status !== "answered") dismiss();
  }

  /* Closes on Escape and on a click anywhere outside the box and its sheet. */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    const onDown = (event: PointerEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  });

  const askRef = useRef<(text: string) => Promise<void>>(async () => {});
  useEffect(() => {
    askRef.current = ask;
  });

  /* Prototype: the "Ask anything else" row under the questions opens this. */
  useEffect(() => {
    const openSearch = (event: Event) => {
      const asked = (event as CustomEvent<{ question?: string }>).detail?.question?.trim();
      setOpen(true);
      if (asked) {
        setQuestion(asked);
        void askRef.current(asked);
      } else {
        setTimeout(() => sheetInputRef.current?.focus(), 30);
      }
    };
    window.addEventListener("ukph:open-search", openSearch);
    return () => window.removeEventListener("ukph:open-search", openSearch);
  }, []);

  async function ask(text: string) {
    const q = text.trim();
    if (!q || state.status === "asking") return;
    setOpen(true);
    setState({ status: "asking" });

    // A postcode is looked up here, in the browser, as the Your Area box does
    // it, so it never reaches our server. Only the constituency name that
    // comes back is sent on, and that has exactly one answer.
    let question = q;
    let postcode: string | null = postcodeIn(q);
    if (postcode) {
      try {
        const seat = await constituencyForPostcode(postcode);
        if (seat) {
          question = `Who is the MP for ${seat}`;
        } else if (LOOKS_LIKE_POSTCODE.test(q)) {
          setState({
            status: "answered",
            answer: `We couldn't find the postcode ${postcode}. Check it, or try your town or the constituency's name instead.`,
            sources: [],
            covered: false,
            suggestions: [],
          });
          return;
        } else {
          // Something postcode-shaped inside a longer question that turned
          // out not to be one: answer the question as it was asked.
          postcode = null;
        }
      } catch {
        setState({
          status: "error",
          message: "Postcode lookup is unavailable just now. Try your town or the constituency's name.",
        });
        return;
      }
    }

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (data.ok) {
        const sources: Source[] = data.sources ?? [];
        setState({
          status: "answered",
          // Say which postcode the answer is for, so a mistyped one shows.
          answer: postcode && data.covered !== false ? `For ${postcode}: ${data.answer}` : data.answer,
          sources: postcode
            ? [...sources, { label: "Postcode lookup: postcodes.io", href: "https://postcodes.io/" }]
            : sources,
          covered: data.covered !== false,
          suggestions: data.suggestions ?? [],
        });
      } else {
        setState({ status: "error", message: data.error ?? "Something went wrong." });
      }
    } catch {
      setState({
        status: "error",
        message: "Could not reach the server. Check your connection and try again.",
      });
    }
  }

  const field = (id: string, ref: React.RefObject<HTMLInputElement | null>, onDark: boolean) => (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void ask(question);
      }}
      className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full pl-4 pr-1 ${
        onDark ? "bg-white/[0.14]" : "bg-[color:var(--paper-sunk)]"
      }`}
    >
      <Sparkle className={`h-4 w-4 shrink-0 ${onDark ? "text-white/85" : "text-oxblood"}`} />
      <label htmlFor={id} className="sr-only">
        Ask anything about UK politics
      </label>
      <input
        ref={ref}
        id={id}
        type="text"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Search or ask: a postcode, an MP, a party"
        autoComplete="off"
        className={`h-10 min-w-0 flex-1 bg-transparent font-body text-base focus:outline-none ${
          onDark ? "text-white placeholder:text-white/70" : "text-ink placeholder:text-ink-faint"
        }`}
      />
      <button
        type="submit"
        disabled={state.status === "asking"}
        className={`h-9 shrink-0 rounded-full px-4 font-body text-[0.8rem] font-bold transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-60 ${
          onDark ? "bg-white text-ink" : "bg-ink text-[color:var(--paper)]"
        }`}
      >
        {state.status === "asking" ? "Reading…" : "Search"}
      </button>
    </form>
  );

  return (
    <div ref={root} className="flex items-center">
      {/* In the pill itself, from xl up */}
      <div className="hidden">{field("ask", inputRef, true)}</div>

      {/* Below xl, a button that opens the sheet */}
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
          setTimeout(() => sheetInputRef.current?.focus(), 30);
        }}
        aria-expanded={open}
        aria-controls="ask-sheet"
        aria-label="Search or ask about UK politics, answered by AI from our pages"
        title="Search or ask: answered by AI from our pages"
        className="tap relative flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.14] text-white transition-colors hover:bg-white/[0.22]"
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="10.5" cy="11.5" r="6.5" />
          <path d="M19.5 20.5l-4.2-4.2" />
        </svg>
        {/* The AI mark: this search answers in sentences, not just links. */}
        <Sparkle className="ai-twinkle absolute right-[5px] top-[5px] h-[13px] w-[13px] text-[#f2d389]" />
      </button>

      {open ? (
        <div
          id="ask-sheet"
          className="absolute inset-x-0 top-[calc(100%+0.5rem)] rounded-[1.75rem] sm:left-auto sm:w-[34rem] bg-[color:var(--paper-raised)] p-4 text-ink shadow-[0_24px_60px_-20px_rgba(8,16,32,0.55),0_0_0_1px_rgba(15,31,56,0.08)] sm:p-5"
        >
          <div>{field("ask-sheet-input", sheetInputRef, false)}</div>

          {state.status === "idle" || state.status === "asking" ? (
            <div className="mt-3">
              <p className="eyebrow mb-2">Try</p>
              <ul className="flex flex-col gap-1">
                {EXAMPLES.map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => {
                        setQuestion(example);
                        void ask(example);
                      }}
                      className="w-full rounded-xl px-3 py-2 text-left text-[0.95rem] text-ink-soft transition-colors hover:bg-[color:var(--paper-sunk)] hover:text-ink"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
              {state.status === "asking" ? (
                <p className="mt-3 text-[0.9rem] text-ink-faint" role="status">
                  Reading our pages…
                </p>
              ) : null}
            </div>
          ) : null}

          {state.status === "answered" ? (
            <div className="mt-3">
              {/* Dismiss sits at the top because that is where the reader is when
                  they decide they are done. */}
              <div className="flex items-start justify-between gap-4">
                <p className="eyebrow flex items-center gap-1.5">
                  <Sparkle className="h-3 w-3 text-oxblood" />
                  {state.covered ? "From our pages" : "Not covered yet"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    dismiss();
                    setOpen(false);
                  }}
                  aria-label="Close this answer"
                  className="-mr-2 -mt-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-faint transition-colors hover:text-ink"
                >
                  <svg viewBox="0 0 14 14" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.6}>
                    <path d="M1.5 1.5l11 11M12.5 1.5l-11 11" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 max-h-[50vh] overflow-y-auto text-[0.98rem] leading-relaxed">{state.answer}</p>

              {state.suggestions.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {state.suggestions.map((suggestion) => (
                    <li key={suggestion.href}>
                      <Link
                        href={suggestion.href}
                        onClick={() => setOpen(false)}
                        className="inline-block rounded-full border border-rule px-3 py-1 text-[0.85rem] font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
                      >
                        {suggestion.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}

              {/* The disclosure belongs on the answer, not on every page. */}
              <p className="mt-2.5 text-[0.75rem] leading-snug text-ink-faint">
                Assembled by AI from this site&rsquo;s own sourced pages.{" "}
                <Link href="/how-we-work#ask" className="link-underline" onClick={() => setOpen(false)}>
                  How this works
                </Link>
              </p>

              {state.sources.length ? (
                <div className="mt-3 border-t border-rule pt-2.5">
                  <p className="eyebrow mb-1.5">Where this comes from</p>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1">
                    {state.sources.map((source) => (
                      <li key={source.href}>
                        <Link
                          href={source.href}
                          onClick={() => setOpen(false)}
                          className="link-underline text-[0.85rem] font-medium text-ink-soft"
                        >
                          {source.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  dismiss();
                  (inputRef.current?.offsetParent ? inputRef : sheetInputRef).current?.focus();
                }}
                className="mt-3 text-[0.75rem] font-bold uppercase tracking-[0.12em] text-oxblood"
              >
                Ask something else
              </button>
            </div>
          ) : null}

          {state.status === "error" ? (
            <p role="alert" className="mt-3 text-[0.85rem] leading-snug text-oxblood">
              {state.message}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
