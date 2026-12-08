"use client";

import { useState } from "react";
import { Crown } from "@/components/Engravings";
import { useStartAsk } from "@/components/useStartAsk";

/**
 * The question box at the foot of every page. Asking here opens the Ask chat
 * with the question already asked, so there is one chat, with one set of
 * rules, wherever it is started from.
 */
export default function FooterAsk() {
  const [question, setQuestion] = useState("");
  const startAsk = useStartAsk();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (question.trim()) startAsk(question);
      }}
      className="mx-auto flex h-[3.75rem] w-full max-w-[38rem] items-center gap-2 rounded-full bg-[color:var(--paper-raised)] pl-5 pr-2 shadow-[inset_0_0_0_1.5px_var(--rule-strong),0_16px_36px_-22px_rgba(15,31,56,0.45)] transition-shadow focus-within:shadow-[inset_0_0_0_1.5px_var(--ink),0_16px_36px_-22px_rgba(15,31,56,0.45)]"
    >
      <Crown className="h-[18px] w-auto shrink-0 text-ink" />
      <label htmlFor="footer-ask" className="sr-only">
        Ask anything about UK politics
      </label>
      <input
        id="footer-ask"
        type="text"
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        placeholder="Ask anything about UK politics…"
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent text-[1rem] text-ink placeholder:text-ink-faint focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Ask"
        disabled={!question.trim()}
        className="tap grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-[color:var(--paper)] transition-opacity disabled:opacity-25"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </form>
  );
}
