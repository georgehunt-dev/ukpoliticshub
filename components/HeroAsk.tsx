"use client";

import { useEffect, useState } from "react";
import { Crown } from "@/components/Engravings";
import { useStartAsk } from "@/components/useStartAsk";

/**
 * The front page's second thing: a sheet over the foot of the photograph
 * where the question box sits. Asking here, or tapping one of the questions
 * under it, opens the chat at /ask with the question already asked.
 */

const TRY = [
  "When is the next general election?",
  "How many Channel crossings this year?",
  "Where do the parties stand on the ECHR?",
  "Who is the MP for Makerfield?",
];

export default function HeroAsk() {
  const [question, setQuestion] = useState("");
  const startAsk = useStartAsk();
  // A shorter prompt on a phone, where the long one would be cut off.
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setNarrow(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <section
      aria-labelledby="hero-ask-title"
      className="hero-ask frame relative z-10 -mt-20 sm:-mt-24 lg:-mt-[7rem]"
    >
      <div className="glance rounded-[1.75rem] bg-[color:var(--paper-raised)] p-3.5 sm:p-5 lg:rounded-[2rem] lg:p-6">
        <h2 id="hero-ask-title" className="sr-only">
          Ask ukpoliticshub
        </h2>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (question.trim()) startAsk(question);
          }}
          className="flex h-16 items-center gap-2.5 rounded-full bg-[color:var(--paper)] pl-4 pr-1.5 shadow-[inset_0_0_0_1.5px_var(--rule-strong)] transition-shadow focus-within:shadow-[inset_0_0_0_1.5px_var(--ink)] sm:gap-3 sm:pl-5 sm:pr-2 lg:h-[4.5rem] lg:pl-6"
        >
          <Crown className="h-5 w-auto shrink-0 text-ink" />
          <label htmlFor="hero-ask" className="sr-only">
            Ask anything about UK politics
          </label>
          <input
            id="hero-ask"
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={narrow ? "Ask about UK politics" : "Ask anything about UK politics"}
            autoComplete="off"
            enterKeyHint="send"
            className="h-full min-w-0 flex-1 bg-transparent font-display text-[1.1rem] text-ink placeholder:text-ink-faint focus:outline-none sm:text-[1.15rem] lg:text-[1.5rem]"
          />
          <button
            type="submit"
            aria-label="Ask"
            className="tap inline-flex h-12 w-12 shrink-0 items-center justify-center gap-2 rounded-full bg-ink text-[0.98rem] font-bold text-[color:var(--paper)] sm:w-auto sm:px-5 lg:h-[3.4rem] lg:px-7"
          >
            <span className="hidden sm:inline">Ask</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>

        <div className="mt-4 flex min-w-0 items-center gap-2 lg:justify-center">
          <span className="shrink-0 text-[0.8rem] font-bold uppercase tracking-[0.14em] text-ink-faint">Try</span>
          <ul className="-my-1 flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 [contain:inline-size] [scrollbar-width:none] lg:flex-none lg:flex-wrap lg:justify-center lg:overflow-visible lg:[contain:none]">
            {TRY.map((example) => (
              <li key={example} className="shrink-0">
                <button
                  type="button"
                  onClick={() => startAsk(example)}
                  className="tap inline-flex h-9 items-center rounded-full px-3.5 text-[0.92rem] text-ink-soft shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-colors hover:bg-[color:var(--paper-sunk)] hover:text-ink"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
