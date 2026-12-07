"use client";

import { useState } from "react";
import { openSignupPrompt } from "@/lib/signup-prompt";

/**
 * A small inline signup that hands off to the full prompt.
 *
 * One field, because a three-field form dropped into the middle of a page is
 * an obstacle rather than an invitation. The address is carried into the
 * prompt, which then asks for the constituency and the year: the two things
 * that make the email worth sending and that there is no room for here.
 *
 * Nothing is sent from this component. The subscribe happens in the prompt,
 * so there is one submit path to maintain and one place where consent, the
 * honeypot and the under-13 check live.
 */
export default function EmailCapture({
  heading,
  blurb,
  reason,
  constituency,
  className = "",
}: {
  heading: string;
  blurb: string;
  /** Shown above the prompt's heading: "Local news for Clacton". */
  reason?: string;
  /** Pre-fills the prompt where the page already knows the seat. */
  constituency?: string;
  className?: string;
}) {
  const [email, setEmail] = useState("");

  return (
    <section
      className={`border-t border-rule-strong pt-7 ${className}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div className="min-w-0 flex-1 basis-[22rem]">
          <p className="kicker">One email each morning</p>
          <h2 className="mt-2 text-balance font-display text-[1.75rem] leading-[1.1] tracking-[-0.015em] sm:text-[2.1rem]">
            {heading}
          </h2>
          <p className="measure mt-2.5 text-[1.02rem] leading-relaxed text-ink-soft">{blurb}</p>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            openSignupPrompt({ email: email.trim() || undefined, reason, constituency });
          }}
          className="flex w-full min-w-[16rem] max-w-md flex-1 shrink-0 gap-2 rounded-full bg-[color:var(--paper-sunk)] p-1.5"
        >
          <label htmlFor={`capture-${reason ?? "general"}`} className="sr-only">
            Email address
          </label>
          <input
            id={`capture-${reason ?? "general"}`}
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.co.uk"
            autoComplete="email"
            className="min-h-11 min-w-0 flex-1 rounded-full bg-transparent px-4 font-body text-base placeholder:text-ink-faint focus:outline-none"
          />
          <button type="submit" className="pill pill-ink pill-sm shrink-0">
            Sign up
          </button>
        </form>
      </div>

      <p className="mt-3 text-[0.82rem] leading-snug text-ink-faint">
        We&rsquo;ll ask for your constituency and year of birth next. Both optional, and the year
        only so we know readers are 13 or over.
      </p>
    </section>
  );
}
