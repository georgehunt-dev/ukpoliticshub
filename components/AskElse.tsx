"use client";

import { useStartAsk } from "@/components/useStartAsk";

/** The last row of the questions: opens the Ask chat. */
export default function AskElse() {
  const startAsk = useStartAsk();
  return (
    <button
      type="button"
      onClick={() => startAsk()}
      className="tap flex min-h-[3.75rem] w-full items-center justify-between gap-6 border-b border-rule py-4 text-left text-[1.08rem] text-ink-faint transition-colors hover:text-ink"
    >
      Ask anything else
      <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink/[0.08] text-ink">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </button>
  );
}
