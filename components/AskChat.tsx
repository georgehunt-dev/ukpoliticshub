"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Crown } from "@/components/Engravings";
import { ASK_EVENT, PENDING_QUESTION } from "@/components/useStartAsk";
import type { FollowUp, ReplyImage } from "@/lib/ask-reply";
import { constituencyForPostcode, LOOKS_LIKE_POSTCODE, postcodeIn } from "@/lib/postcode";

/**
 * The Ask chat, at /ask.
 *
 * Deliberately plain: the reader's question on the right, our answer on the
 * left beside the site's crown, and the box at the foot of the screen. Each answer is
 * the bottom line, the facts that matter as points, a credited picture where
 * we hold one, the pages it came from, and a question to go on with.
 *
 * Answers come only from /api/ask, which assembles them from this site's own
 * sourced pages (lib/ask.ts), or for the rules as they stand from GOV.UK's
 * guidance (lib/govuk.ts). A postcode is looked up here, in the browser,
 * and never reaches our server: only the constituency's name is sent on.
 */

const TRY = [
  "When is the next general election?",
  "How many Channel crossings this year?",
  "Where do the parties stand on the ECHR?",
  "Who is the MP for Makerfield?",
];

type Source = { label: string; href: string };

type Reply = {
  covered: boolean;
  lead: string;
  points: string[];
  image: ReplyImage | null;
  sources: Source[];
  suggestions: { name: string; href: string }[];
  followUp: FollowUp;
  also: string[];
};

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; status: "thinking" }
  | { id: number; role: "assistant"; status: "answered"; reply: Reply }
  | { id: number; role: "assistant"; status: "error"; text: string };

const POLLS: FollowUp = { prompt: "Shall I show you who's ahead in the polls?", question: "Who is leading the polls?" };

let nextId = 1;

function reduceMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** `logged`: questions are being kept (lib/ask-log.ts), so the footnote says so. */
export default function AskChat({ logged = false }: { logged?: boolean }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const busy = messages.some((m) => m.role === "assistant" && m.status === "thinking");
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuestionRef = useRef<HTMLLIElement>(null);

  const busyRef = useRef(false);

  const settle = useCallback((id: number, message: Message) => {
    busyRef.current = false;
    setMessages((all) => all.map((m) => (m.id === id ? message : m)));
  }, []);

  const ask = useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || busyRef.current) return;
      busyRef.current = true;
      const questionId = nextId++;
      const thinkingId = nextId++;
      setMessages((all) => [
        ...all,
        { id: questionId, role: "user", text: q },
        { id: thinkingId, role: "assistant", status: "thinking" },
      ]);
      setDraft("");

      // A postcode is looked up here, in the browser, so it never reaches our
      // server. Only the constituency name that comes back is sent on.
      let question = q;
      let postcode: string | null = postcodeIn(q);
      if (postcode) {
        try {
          const seat = await constituencyForPostcode(postcode);
          if (seat) {
            question = `Who is the MP for ${seat}`;
          } else if (LOOKS_LIKE_POSTCODE.test(q)) {
            settle(thinkingId, {
              id: thinkingId,
              role: "assistant",
              status: "answered",
              reply: {
                covered: false,
                lead: `We couldn't find the postcode ${postcode}.`,
                points: ["Check it, or try your town or the constituency's name instead."],
                image: null,
                sources: [{ label: "Find your constituency", href: "/constituencies" }],
                suggestions: [],
                followUp: POLLS,
                also: [],
              },
            });
            return;
          } else {
            // Postcode-shaped, inside a longer question, but not a postcode.
            postcode = null;
          }
        } catch {
          settle(thinkingId, {
            id: thinkingId,
            role: "assistant",
            status: "error",
            text: "The postcode lookup is unavailable just now. Try your town or the constituency's name.",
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
        if (!data.ok) {
          settle(thinkingId, { id: thinkingId, role: "assistant", status: "error", text: data.error ?? "Something went wrong. Try again." });
          return;
        }
        const reply: Reply = {
          covered: data.covered !== false,
          lead: data.lead,
          points: data.points ?? [],
          image: data.image ?? null,
          sources: data.sources ?? [],
          suggestions: data.suggestions ?? [],
          followUp: data.followUp ?? POLLS,
          also: data.also ?? [],
        };
        if (postcode && reply.covered) {
          // Say which postcode the answer is for, so a mistyped one shows.
          reply.lead = `For ${postcode}: ${reply.lead}`;
          reply.sources = [...reply.sources, { label: "Postcode lookup: postcodes.io", href: "https://postcodes.io/" }];
        }
        settle(thinkingId, { id: thinkingId, role: "assistant", status: "answered", reply });
      } catch {
        settle(thinkingId, {
          id: thinkingId,
          role: "assistant",
          status: "error",
          text: "We couldn't reach the server. Check your connection and try again.",
        });
      }
    },
    [settle]
  );

  // A question asked elsewhere on the site (the front page, the footer) is
  // waiting in session storage; one asked on this page arrives as an event.
  useEffect(() => {
    let pending: string | null = null;
    try {
      pending = sessionStorage.getItem(PENDING_QUESTION);
      sessionStorage.removeItem(PENDING_QUESTION);
    } catch {
      /* Storage blocked: start empty. */
    }
    // Asked a moment later, not inside the effect itself, so the first
    // render is not followed straight away by a second one.
    if (pending) queueMicrotask(() => void ask(pending));
    else if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();

    const onAsk = (event: Event) => {
      const question = (event as CustomEvent<{ question?: string }>).detail?.question;
      if (question) void ask(question);
      else inputRef.current?.focus();
    };
    window.addEventListener(ASK_EVENT, onAsk);
    return () => window.removeEventListener(ASK_EVENT, onAsk);
  }, [ask]);

  // Each new question is brought up under the header, so its answer reads
  // down from there.
  const questionCount = messages.filter((m) => m.role === "user").length;
  useEffect(() => {
    if (!questionCount) return;
    lastQuestionRef.current?.scrollIntoView({ block: "start", behavior: reduceMotion() ? "auto" : "smooth" });
  }, [questionCount]);

  const lastUserId = [...messages].reverse().find((m) => m.role === "user")?.id;
  const lastAnswerId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <div className="ask-page shell flex flex-col">
      <div className="mx-auto flex w-full max-w-[46rem] flex-1 flex-col">
        {messages.length === 0 ? (
          <div className="rise flex flex-1 flex-col items-center justify-center py-10 text-center">
            <Crown className="h-12 w-auto text-ink" />
            <h1 className="mt-4 font-display text-[2.2rem] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[2.7rem]">
              Ask ukpoliticshub
            </h1>
            <p className="mt-2 max-w-[30rem] text-[1.05rem] text-ink-soft">
              Straight answers from our own sourced pages, with the links.
            </p>
            <ul className="mt-7 flex max-w-[36rem] flex-wrap justify-center gap-2">
              {TRY.map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => void ask(example)}
                    className="tap inline-flex min-h-10 items-center rounded-full px-4 text-[0.95rem] text-ink-soft shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-colors hover:bg-[color:var(--paper-sunk)] hover:text-ink"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <h1 className="sr-only">Ask ukpoliticshub</h1>
            <ol aria-live="polite" className="flex-1 space-y-7 pb-10 pt-2 sm:space-y-9 sm:pt-6">
              {messages.map((message) =>
                message.role === "user" ? (
                  <li
                    key={message.id}
                    ref={message.id === lastUserId ? lastQuestionRef : undefined}
                    className="flex justify-end"
                  >
                    <p className="swap-in max-w-[85%] rounded-[1.4rem] bg-[color:var(--paper-sunk)] px-4 py-2.5 text-[1.05rem] leading-snug text-ink sm:px-5 sm:py-3">
                      <span className="sr-only">You asked: </span>
                      {message.text}
                    </p>
                  </li>
                ) : (
                  <li
                    key={message.id}
                    className="flex gap-3 sm:gap-4"
                    // The latest answer holds at least a screen's height, so
                    // its question can always be scrolled up under the header.
                    style={message.id === lastAnswerId ? { minHeight: "max(0px, calc(100svh - var(--header-clear) - 17rem))" } : undefined}
                  >
                    <span aria-hidden="true" className="flex w-7 shrink-0 justify-center pt-[0.4rem] sm:w-8">
                      <Crown className="h-[20px] w-auto text-ink sm:h-[22px]" />
                    </span>
                    <div className="min-w-0 flex-1 pt-1">
                      {message.status === "thinking" ? (
                        <p className="ask-thinking text-[1rem] text-ink-faint">
                          Reading our pages
                          <span aria-hidden="true" className="ask-dots">
                            <span>.</span>
                            <span>.</span>
                            <span>.</span>
                          </span>
                        </p>
                      ) : message.status === "error" ? (
                        <p className="swap-in text-[1.02rem] text-ink-soft">{message.text}</p>
                      ) : (
                        <Answer
                          reply={message.reply}
                          latest={message.id === lastAnswerId}
                          onAsk={(question) => void ask(question)}
                        />
                      )}
                    </div>
                  </li>
                )
              )}
            </ol>
          </>
        )}

        {/* The box stays at the foot of the screen while the answers scroll. */}
        <div
          className="sticky bottom-0 z-10 -mx-2 px-2 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-5"
          style={{ background: "linear-gradient(to top, var(--paper) 70%, transparent)" }}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!busy) void ask(draft);
            }}
            className="flex h-[3.75rem] items-center gap-2.5 rounded-full bg-[color:var(--paper-raised)] pl-5 pr-2 shadow-[inset_0_0_0_1.5px_var(--rule-strong),0_18px_40px_-24px_rgba(15,31,56,0.5)] transition-shadow focus-within:shadow-[inset_0_0_0_1.5px_var(--ink),0_18px_40px_-24px_rgba(15,31,56,0.5)] sm:h-16"
          >
            <Crown className="h-[18px] w-auto shrink-0 text-ink" />
            <label htmlFor="ask-input" className="sr-only">
              Ask anything about UK politics
            </label>
            <input
              ref={inputRef}
              id="ask-input"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={messages.length ? "Ask a follow-up…" : "Ask anything about UK politics…"}
              autoComplete="off"
              enterKeyHint="send"
              maxLength={300}
              className="h-full min-w-0 flex-1 bg-transparent text-[1.05rem] text-ink placeholder:text-ink-faint focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Ask"
              disabled={!draft.trim() || busy}
              className="tap grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-[color:var(--paper)] transition-opacity disabled:opacity-25 sm:h-12 sm:w-12"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </form>
          <p className="mt-2.5 text-center text-[0.74rem] leading-snug text-ink-faint sm:text-[0.8rem]">
            <span className="sm:hidden">Only our sourced pages and GOV.UK; AI may word it.</span>
            <span className="hidden sm:inline">Answers come only from our own sourced pages and GOV.UK, and AI may word them.</span>{" "}
            {logged ? (
              <>
                <span className="sm:hidden">Questions are kept 90 days, not tied to you.</span>
                <span className="hidden sm:inline">Questions are kept for 90 days, with nothing that ties them to you.</span>{" "}
                <Link href="/privacy#search" className="underline decoration-[color:var(--rule-strong)] underline-offset-2 hover:text-ink">
                  Privacy
                </Link>
                {" · "}
              </>
            ) : null}
            <Link href="/how-we-work#ask" className="underline decoration-[color:var(--rule-strong)] underline-offset-2 hover:text-ink">
              How this works
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Picture({ image }: { image: ReplyImage }) {
  if (image.kind === "portrait") {
    const crop = image.crop;
    return (
      <span className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[color:var(--paper-sunk)] shadow-[inset_0_0_0_1px_rgba(15,31,56,0.16)] sm:h-16 sm:w-16">
        <Image
          src={image.src}
          alt={image.alt}
          width={crop ? Math.round((64 * crop.w) / 100) : 64}
          height={crop ? Math.round((64 * crop.h) / 100) : 64}
          className={crop ? "absolute max-w-none" : "h-full w-full object-cover object-top"}
          style={crop ? { width: `${crop.w}%`, height: `${crop.h}%`, left: `${crop.x}%`, top: `${crop.y}%` } : undefined}
        />
      </span>
    );
  }
  return (
    <figure className="mb-4">
      <div className="relative aspect-[12/5] overflow-hidden rounded-2xl bg-[color:var(--paper-sunk)] sm:max-w-[32rem]">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 768px) 42rem, 90vw"
          className="object-cover"
          style={{ objectPosition: image.position }}
        />
      </div>
      <figcaption className="mt-1.5 text-[0.74rem] text-ink-faint">Photo: {image.credit}</figcaption>
    </figure>
  );
}

function Answer({ reply, latest, onAsk }: { reply: Reply; latest: boolean; onAsk: (question: string) => void }) {
  const [copied, setCopied] = useState(false);
  const portrait = reply.image?.kind === "portrait" ? reply.image : null;

  async function copy() {
    const text = [
      reply.lead,
      ...reply.points.map((point) => `- ${point}`),
      "",
      ...reply.sources.map((s) => `${s.label}: ${s.href.startsWith("/") ? `https://ukpoliticshub.com${s.href}` : s.href}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* Clipboard refused: nothing to do. */
    }
  }

  return (
    <div className="swap-in">
      {reply.image?.kind === "photo" ? <Picture image={reply.image} /> : null}

      <div className={portrait ? "flex items-center gap-3.5" : undefined}>
        {portrait ? <Picture image={portrait} /> : null}
        <p className="font-display text-[1.3rem] font-bold leading-snug tracking-[-0.005em] text-ink sm:text-[1.45rem]">
          {reply.lead}
        </p>
      </div>

      {reply.points.length ? (
        <ul className="mt-3 space-y-2">
          {reply.points.map((point) => (
            <li key={point} className="flex gap-3 text-[1.03rem] leading-relaxed text-ink-soft">
              <span aria-hidden="true" className="mt-[0.62rem] h-1.5 w-1.5 shrink-0 rounded-full bg-oxblood" />
              <span className="min-w-0">{point}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {reply.suggestions.length ? (
        <div className="mt-4">
          <p className="text-[0.95rem] text-ink-soft">Did you mean one of these?</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {reply.suggestions.map((seat) => (
              <li key={seat.href}>
                <Link
                  href={seat.href}
                  className="tap inline-flex h-9 items-center rounded-full px-3.5 text-[0.92rem] text-ink shadow-[inset_0_0_0_1px_var(--rule-strong)] hover:bg-[color:var(--paper-sunk)]"
                >
                  {seat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {reply.sources.length || portrait ? (
        <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.9rem]">
          {reply.sources.length ? <span className="text-ink-faint">From</span> : null}
          {reply.sources.map((source) =>
            source.href.startsWith("/") ? (
              <Link key={source.href} href={source.href} className="link-underline font-semibold text-ink">
                {source.label}
              </Link>
            ) : (
              <a key={source.href} href={source.href} target="_blank" rel="noopener noreferrer" className="link-underline font-semibold text-ink">
                {source.label}
              </a>
            )
          )}
          {portrait ? <span className="text-[0.74rem] text-ink-faint">Portrait: {portrait.credit}</span> : null}
          {reply.sources.some((source) => source.href.startsWith("https://www.gov.uk/")) ? (
            <a
              href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.74rem] text-ink-faint hover:text-ink"
            >
              Crown copyright, Open Government Licence v3.0
            </a>
          ) : null}
        </p>
      ) : null}

      {latest ? (
        <div className="mt-5 border-t border-rule pt-4">
          <p className="text-[1.03rem] font-semibold text-ink">{reply.followUp.prompt}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAsk(reply.followUp.question)}
              className="tap inline-flex h-10 items-center rounded-full bg-ink px-4 text-[0.95rem] font-semibold text-[color:var(--paper)]"
            >
              Yes please
            </button>
            {reply.also.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => onAsk(question)}
                className="tap inline-flex h-10 items-center rounded-full px-4 text-[0.95rem] text-ink-soft shadow-[inset_0_0_0_1px_var(--rule-strong)] transition-colors hover:bg-[color:var(--paper-sunk)] hover:text-ink"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="mt-3 flex">
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={copied ? "Copied" : "Copy this answer"}
          className="tap -ml-2 inline-flex h-9 items-center gap-1.5 rounded-full px-2 text-[0.82rem] text-ink-faint transition-colors hover:bg-[color:var(--paper-sunk)] hover:text-ink"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {copied ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" /></>}
          </svg>
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
