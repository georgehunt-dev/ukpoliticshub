"use client";

import { useState } from "react";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { openSignupPrompt } from "@/lib/signup-prompt";

/**
 * The morning email: a band on the front page, after the six numbers, so the
 * one ask comes once the reader has seen what the site holds.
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
    detail: "The day's topics as the left and the right each reported them, so you can see the gap.",
  },
  {
    title: "Channel crossings and the backlog",
    detail: "Straight from Home Office figures, never adjusted by us.",
  },
  {
    title: "Russia pressure and the threat level",
    detail: "The official terrorism level, and our own six-factor read alongside it.",
  },
  {
    title: "Local news for your seat",
    detail: "Tailored to your constituency. Coming soon.",
  },
];

export default function MorningEmail() {
  const [email, setEmail] = useState("");

  return (
    <section aria-labelledby="morning-email-title" className="border-y border-rule bg-[color:var(--paper-raised)]">
      <Reveal className="reveal-kids shell grid gap-10 py-14 sm:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-[clamp(2rem,5vw,5.5rem)] lg:py-[4.75rem]">
        <div>
          <p className="kicker">One email each morning</p>
          <h2
            id="morning-email-title"
            className="mt-3 text-balance font-display text-[2rem] leading-[1.08] tracking-[-0.02em] sm:text-[2.6rem]"
          >
            Know where Britain stands before your first coffee.
          </h2>

          {/* The prompt owns the submit, the consent copy, the honeypot and the
              under-13 check, so there is one path to maintain rather than two. */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              openSignupPrompt({ email: email.trim() || undefined, reason: "The morning email" });
            }}
            className="mt-7 flex max-w-xl gap-2 rounded-full bg-[color:var(--paper-sunk)] p-1.5"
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

          <p className="mt-3 max-w-xl text-[0.82rem] leading-snug text-ink-faint">
            We&rsquo;ll ask for your constituency and year of birth next. Both optional, and the
            year only so we know readers are 13 or over. No spam, one click to leave, and we never
            share your address.{" "}
            <Link href="/privacy" className="link-underline">
              How we handle data
            </Link>
            .
          </p>
        </div>

        <ul className="border-t border-rule-strong">
          {INCLUDED.map((item) => (
            <li key={item.title} className="border-b border-rule py-4 sm:py-5">
              <p className="font-display text-[1.25rem] font-bold leading-snug sm:text-[1.4rem]">{item.title}</p>
              <p className="mt-1 text-[0.98rem] leading-snug text-ink-soft sm:text-[1.05rem]">{item.detail}</p>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
