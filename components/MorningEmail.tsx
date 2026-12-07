"use client";

import { useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { openSignupPrompt } from "@/lib/signup-prompt";

/**
 * The morning email: a panel under the news on the front page, so the one ask
 * sits next to a sample of what the email carries.
 *
 * This is the front page's one ask, so it says what arrives rather than
 * asserting that it is good: four lines of contents, then the field.
 *
 * One field here, then the prompt. The address is carried into the prompt,
 * which asks for the constituency and the year of birth: the two things this
 * column has no room for, and the two that decide whether the email can carry
 * local news and whether the reader is old enough to be on the list. Sending
 * straight to /api/subscribe from here skipped both, so the front page was the
 * one place on the site that signed people up without ever asking.
 */

const INCLUDED: { title: string; detail: string }[] = [
  {
    title: "The same story from both sides",
    detail: "The day's topics as the left and the right each reported them",
  },
  {
    title: "The figures behind the arguments",
    detail: "Channel crossings, the threat level and Russia pressure, each with its source",
  },
  {
    title: "Your seat",
    detail: "Local news for your constituency, once it is built",
  },
];

export default function MorningEmail() {
  const [email, setEmail] = useState("");

  return (
    <section
      aria-labelledby="morning-email-title"
      className="sheet bg-[color:var(--paper-sunk)]/75 px-6 py-7 sm:px-8 lg:px-9 lg:py-8"
    >
      {/* Side by side on a wide screen: what arrives, then the field. */}
      <Reveal className="reveal-kids lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end lg:gap-10">
        <div>
          <p className="kicker">One email each morning</p>
          <h2
            id="morning-email-title"
            className="mt-2.5 text-balance font-display text-[1.75rem] leading-[1.1] tracking-[-0.015em]"
          >
            Know where Britain stands before your first coffee.
          </h2>

          <ul className="mt-4 space-y-2.5">
            {INCLUDED.map((item) => (
              <li key={item.title} className="flex gap-2.5 text-[0.95rem] leading-snug">
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  className="mt-[0.2rem] shrink-0 text-oxblood"
                >
                  <path
                    d="M3.5 8.5l3 3 6-7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>
                  <b className="font-semibold text-ink">{item.title}</b>
                  <span className="text-ink-soft max-sm:hidden">. {item.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          {/* The prompt owns the submit, the consent copy, the honeypot and the
              under-13 check, so there is one path to maintain rather than two. */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              openSignupPrompt({ email: email.trim() || undefined, reason: "The morning email" });
            }}
            className="mt-6 flex gap-2 rounded-full bg-[color:var(--paper-raised)] p-1.5 shadow-[inset_0_0_0_1px_var(--rule)] lg:mt-0"
          >
            <label htmlFor="morning-email" className="sr-only">
              Email address
            </label>
            <input
              id="morning-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.co.uk"
              className="min-w-0 flex-1 rounded-full bg-transparent px-4 font-body text-base placeholder:text-ink-faint focus:outline-none"
            />
            <button type="submit" className="pill pill-ink pill-sm">
              Sign up
            </button>
          </form>

          <p className="mt-3 text-[0.78rem] leading-snug text-ink-faint">
            We&rsquo;ll ask for your constituency and year of birth next, both optional. No
            spam, one click to leave, and we never share your address.{" "}
            <Link href="/privacy" className="link-underline">
              How we handle data
            </Link>
            .
          </p>
        </div>
      </Reveal>
    </section>
  );
}
