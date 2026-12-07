"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/Logo";
import SeatSearch from "@/components/SeatSearch";
import type { AreaOption, PartyOption } from "@/components/party-options";
import {
  DEFAULT_PREFS,
  ONBOARDING_EVENT,
  isParty,
  saveProfile,
  useProfile,
  VOTE_WORDS,
  type OnboardingDetail,
  type Profile,
  type VoteAnswer,
} from "@/lib/profile";
import { openSignupPrompt } from "@/lib/signup-prompt";
import type { PolicyArea } from "@/lib/types";

const STEPS = ["vote", "seat", "issues", "lean", "done"] as const;
type Step = (typeof STEPS)[number];
const MAX_ISSUES = 3;

/**
 * The profile questions: who you would vote for, where you vote, what matters
 * most, and where you would put yourself on the spectrum. Four questions, one
 * at a time, every one of them skippable bar the first.
 *
 * Mounted once in the layout and opened with `openOnboarding()` from the
 * header, the front page and /you. The answers are saved to this browser only
 * (lib/profile.ts says why), so the last screen says so rather than promising
 * an account that does not exist yet.
 *
 * It also marks the reader's party in the Race for No.10, by setting
 * `data-my-party` on <html>: the standings are rendered on the server, which
 * cannot know who the reader is.
 */
export default function OnboardingDialog({
  parties,
  areas,
}: {
  parties: PartyOption[];
  areas: AreaOption[];
}) {
  const profile = useProfile();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("vote");
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [draft, setDraft] = useState<Omit<Profile, "prefs">>({});
  const dialog = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<Element | null>(null);

  /* Mark the reader's own party in the standings. */
  useEffect(() => {
    const root = document.documentElement;
    if (profile?.prefs.markParty && isParty(profile.vote)) root.dataset.myParty = profile.vote;
    else delete root.dataset.myParty;
  }, [profile?.prefs.markParty, profile?.vote]);

  /* Opened from anywhere, starting from whatever the reader said last time. */
  useEffect(() => {
    function onOpen(event: Event) {
      const detail = ((event as CustomEvent<OnboardingDetail>).detail ?? {}) as OnboardingDetail;
      const stored = readStored();
      previouslyFocused.current = document.activeElement;
      setDraft({
        vote: detail.vote ?? stored?.vote,
        seat: stored?.seat,
        issues: stored?.issues,
        lean: stored?.lean,
      });
      setDirection("forward");
      setStep(detail.vote ? "seat" : "vote");
      setOpen(true);
    }
    window.addEventListener(ONBOARDING_EVENT, onOpen);
    return () => window.removeEventListener(ONBOARDING_EVENT, onOpen);
  }, []);

  function close() {
    setOpen(false);
    (previouslyFocused.current as HTMLElement | null)?.focus?.();
  }

  function go(next: Step) {
    setDirection(STEPS.indexOf(next) < STEPS.indexOf(step) ? "back" : "forward");
    if (next === "done") {
      saveProfile({
        ...draft,
        prefs: { ...DEFAULT_PREFS, ...readStored()?.prefs },
        answeredAt: new Date().toISOString(),
      });
    }
    setStep(next);
  }

  /* Escape closes; Tab stays inside the dialog. */
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = dialog.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  /* Focus the question itself each time the step changes, so a screen reader
     hears it and a keyboard starts at the top of it. */
  useEffect(() => {
    if (open) dialog.current?.querySelector<HTMLElement>("[data-step-title]")?.focus();
  }, [open, step]);

  if (!open) return null;

  const index = STEPS.indexOf(step);
  const questions = STEPS.length - 1;
  const animation = direction === "back" ? "step-back" : "step-in";

  return (
    <div className="fixed inset-0 z-[210] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="menu-dim absolute inset-0 bg-ink/50 backdrop-blur-[3px]"
      />

      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="sheet-up relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-[1.75rem] bg-[color:var(--paper-raised)] shadow-[0_30px_80px_-24px_rgba(15,31,56,0.65)] sm:w-[min(40rem,94vw)] sm:rounded-[2rem]"
      >
        {/* Progress, back and close. */}
        <div className="flex items-center gap-3 px-5 pt-5 sm:px-7 sm:pt-6">
          {index > 0 && step !== "done" ? (
            <button
              type="button"
              onClick={() => go(STEPS[index - 1])}
              aria-label="Back"
              className="tap -ml-1.5 grid h-10 w-10 place-items-center rounded-full hover:bg-[color:var(--paper-sunk)]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
          ) : (
            <LogoMark size={28} />
          )}

          {step !== "done" ? (
            <div className="flex flex-1 items-center gap-1.5" aria-label={`Question ${index + 1} of ${questions}`}>
              {STEPS.slice(0, questions).map((name, i) => (
                <span
                  key={name}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    i <= index ? "bg-ink" : "bg-ink/15"
                  }`}
                />
              ))}
            </div>
          ) : (
            <span className="flex-1" />
          )}

          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="tap -mr-1.5 grid h-10 w-10 place-items-center rounded-full hover:bg-[color:var(--paper-sunk)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div key={step} className={`${animation} min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-4 sm:px-7 sm:pb-7`}>
          {step === "vote" ? (
            <VoteStep
              parties={parties}
              value={draft.vote}
              onPick={(vote) => {
                setDraft((d) => ({ ...d, vote }));
                // A single choice moves on by itself, after the reader has
                // seen it register.
                window.setTimeout(() => {
                  setDirection("forward");
                  setStep("seat");
                }, 260);
              }}
            />
          ) : null}

          {step === "seat" ? (
            <SeatStep
              value={draft.seat}
              onPick={(seat) => setDraft((d) => ({ ...d, seat }))}
              onClear={() => setDraft((d) => ({ ...d, seat: undefined }))}
              onNext={() => go("issues")}
            />
          ) : null}

          {step === "issues" ? (
            <IssuesStep
              areas={areas}
              value={draft.issues ?? []}
              onChange={(issues) => setDraft((d) => ({ ...d, issues }))}
              onNext={() => go("lean")}
            />
          ) : null}

          {step === "lean" ? (
            <LeanStep
              parties={parties}
              value={draft.lean}
              onChange={(lean) => setDraft((d) => ({ ...d, lean }))}
              onNext={() => go("done")}
              onSkip={() => {
                setDraft((d) => ({ ...d, lean: undefined }));
                go("done");
              }}
            />
          ) : null}

          {step === "done" ? (
            <DoneStep
              draft={draft}
              parties={parties}
              areas={areas}
              onProfile={() => {
                close();
                router.push("/you");
              }}
              onEmail={() => {
                close();
                openSignupPrompt({
                  constituency: draft.seat?.name,
                  reason: "The morning email",
                });
              }}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function readStored(): Profile | null {
  try {
    const raw = window.localStorage.getItem("ukph-profile");
    return raw ? (JSON.parse(raw) as Profile) : null;
  } catch {
    return null;
  }
}

function Title({ kicker, children }: { kicker: string; children: React.ReactNode }) {
  return (
    <>
      <p className="kicker">{kicker}</p>
      <h2
        id="onboarding-title"
        data-step-title
        tabIndex={-1}
        className="mt-2 text-balance font-display text-[1.9rem] leading-[1.08] tracking-[-0.015em] outline-none sm:text-[2.2rem]"
      >
        {children}
      </h2>
    </>
  );
}

function Next({ onClick, children = "Next" }: { onClick: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="pill pill-ink">
      {children} <span aria-hidden="true">→</span>
    </button>
  );
}

function VoteStep({
  parties,
  value,
  onPick,
}: {
  parties: PartyOption[];
  value: VoteAnswer | undefined;
  onPick: (vote: VoteAnswer) => void;
}) {
  return (
    <div>
      <Title kicker="Question 1 of 4">If there were a general election tomorrow, who would you vote for?</Title>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">
        Kept on this device. We never see your answer, and nobody else does either.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {parties.map((party) => (
          <button
            key={party.slug}
            type="button"
            aria-pressed={value === party.slug}
            onClick={() => onPick(party.slug)}
            className="choice flex flex-col items-start gap-2 rounded-[1.25rem] px-3 py-3 text-left sm:flex-row sm:items-center sm:gap-3"
          >
            {party.portrait}
            <span className="w-full min-w-0">
              <span className="block truncate font-display text-[1.15rem] font-bold leading-tight">
                {party.shortName}
              </span>
              <span className="block truncate text-[0.78rem] opacity-75">{party.leader}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {(Object.keys(VOTE_WORDS) as (keyof typeof VOTE_WORDS)[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            onClick={() => onPick(key)}
            className="choice min-h-10 rounded-full px-4 text-[0.92rem] font-semibold"
          >
            {VOTE_WORDS[key]}
          </button>
        ))}
      </div>
    </div>
  );
}

function SeatStep({
  value,
  onPick,
  onClear,
  onNext,
}: {
  value: Profile["seat"];
  onPick: (seat: { slug: string; name: string }) => void;
  onClear: () => void;
  onNext: () => void;
}) {
  return (
    <div>
      <Title kicker="Question 2 of 4">Where do you vote?</Title>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">
        Your postcode goes straight to postcodes.io to find the constituency. Only the
        seat&rsquo;s name is kept.
      </p>

      <div className="mt-5">
        {value ? (
          <div className="flex items-center justify-between gap-4 rounded-[1.25rem] bg-ink px-5 py-4 text-[color:var(--paper-raised)]">
            <span className="min-w-0">
              <span className="block text-[0.72rem] font-bold uppercase tracking-[0.14em] text-white/70">
                Your constituency
              </span>
              <span className="mt-0.5 block font-display text-[1.45rem] leading-tight">{value.name}</span>
            </span>
            <button type="button" onClick={onClear} className="pill pill-ghost pill-sm shrink-0">
              Change
            </button>
          </div>
        ) : (
          <SeatSearch locate autoFocus placeholder="Postcode, town, or constituency" onPick={onPick} />
        )}
      </div>

      <div className="mt-7 flex items-center justify-end gap-4">
        {value ? (
          <Next onClick={onNext} />
        ) : (
          <button type="button" onClick={onNext} className="text-[0.92rem] font-semibold text-ink-soft underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:text-ink">
            Skip for now
          </button>
        )}
      </div>
    </div>
  );
}

function IssuesStep({
  areas,
  value,
  onChange,
  onNext,
}: {
  areas: AreaOption[];
  value: PolicyArea[];
  onChange: (issues: PolicyArea[]) => void;
  onNext: () => void;
}) {
  const full = value.length >= MAX_ISSUES;
  return (
    <div>
      <Title kicker="Question 3 of 4">What matters most to you?</Title>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">
        Pick up to three. Your profile shows where every party stands on each.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {areas.map((area) => {
          const on = value.includes(area.id);
          return (
            <button
              key={area.id}
              type="button"
              aria-pressed={on}
              disabled={!on && full}
              onClick={() => onChange(on ? value.filter((id) => id !== area.id) : [...value, area.id])}
              className="choice min-h-11 rounded-full px-4 text-[0.95rem] font-semibold disabled:opacity-40"
            >
              {area.name}
            </button>
          );
        })}
      </div>

      <div className="mt-7 flex items-center justify-between gap-4">
        <p className="text-[0.88rem] text-ink-faint" aria-live="polite">
          {value.length} of {MAX_ISSUES} picked
        </p>
        <Next onClick={onNext}>{value.length ? "Next" : "Skip"}</Next>
      </div>
    </div>
  );
}

function LeanStep({
  parties,
  value,
  onChange,
  onNext,
  onSkip,
}: {
  parties: PartyOption[];
  value: number | undefined;
  onChange: (lean: number) => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const shown = value ?? 0;
  const at = (n: number) => `${((n + 10) / 20) * 100}%`;
  return (
    <div>
      <Title kicker="Question 4 of 4">Where would you put yourself, left to right?</Title>
      <p className="mt-2.5 text-[0.95rem] leading-relaxed text-ink-soft">
        On the same scale we use to place the parties.{" "}
        <Link href="/how-we-work#spectrum" className="link-underline">
          How we place them
        </Link>
        .
      </p>

      <div className="mt-8 px-1">
        {/* The parties, where we put them, above the track. */}
        {/* Neighbours on the scale can sit a point apart, so their labels
            alternate between two rows rather than printing over each other. */}
        <div className="relative h-12">
          {[...parties]
            .sort((a, b) => a.spectrum - b.spectrum)
            .map((party, index) => (
              <span
                key={party.slug}
                className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center"
                style={{ left: at(party.spectrum) }}
                title={`${party.shortName}: ${party.spectrum > 0 ? "+" : ""}${party.spectrum}`}
              >
                <span
                  className={`text-[0.62rem] font-bold uppercase tracking-[0.08em] text-ink-faint ${
                    index % 2 ? "mb-4" : ""
                  }`}
                >
                  {party.shortName.slice(0, 3)}
                </span>
                <span
                  className={`h-2.5 w-2.5 rounded-full ${index % 2 ? "" : "mt-0.5"}`}
                  style={{ background: party.colour }}
                />
              </span>
            ))}
        </div>

        <label htmlFor="lean" className="sr-only">
          Where you would put yourself, from 10 left to 10 right
        </label>
        <input
          id="lean"
          type="range"
          min={-10}
          max={10}
          step={1}
          value={shown}
          onChange={(event) => onChange(Number(event.target.value))}
          aria-valuetext={shown === 0 ? "Centre" : `${Math.abs(shown)} ${shown < 0 ? "left" : "right"}`}
          className="mt-2 w-full accent-[color:var(--ink)]"
        />
        <div className="mt-1 flex justify-between text-[0.75rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
          <span>Left</span>
          <span>Centre</span>
          <span>Right</span>
        </div>
        <p className="mt-4 text-center font-display text-[1.4rem]" aria-live="polite">
          {value == null
            ? "Move the slider"
            : value === 0
              ? "Centre"
              : `${Math.abs(value)} to the ${value < 0 ? "left" : "right"}`}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <button type="button" onClick={onSkip} className="text-[0.92rem] font-semibold text-ink-soft underline decoration-[color:var(--rule-strong)] underline-offset-4 hover:text-ink">
          Rather not say
        </button>
        <Next onClick={onNext}>Finish</Next>
      </div>
    </div>
  );
}

function DoneStep({
  draft,
  parties,
  areas,
  onProfile,
  onEmail,
}: {
  draft: Omit<Profile, "prefs">;
  parties: PartyOption[];
  areas: AreaOption[];
  onProfile: () => void;
  onEmail: () => void;
}) {
  const party = parties.find((p) => p.slug === draft.vote);
  const vote = party ? party.shortName : draft.vote ? VOTE_WORDS[draft.vote as keyof typeof VOTE_WORDS] : null;
  const issues = (draft.issues ?? []).map((id) => areas.find((a) => a.id === id)?.name).filter(Boolean);

  return (
    <div className="text-center">
      <LogoMark size={44} className="mx-auto" />
      <h2
        id="onboarding-title"
        data-step-title
        tabIndex={-1}
        className="mt-4 font-display text-[2rem] leading-tight outline-none"
      >
        That&rsquo;s you set up
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-[0.95rem] leading-relaxed text-ink-soft">
        The front page now opens on your seat, and your profile puts your party next to the
        others on what you care about.
      </p>

      <dl className="mx-auto mt-6 max-w-sm divide-y divide-[color:var(--rule)] border-y border-rule text-left">
        {vote ? <Row label="Tomorrow's vote" value={vote} /> : null}
        {draft.seat ? <Row label="Your seat" value={draft.seat.name} /> : null}
        {issues.length ? <Row label="What matters" value={issues.join(", ")} /> : null}
        {draft.lean != null ? (
          <Row
            label="Where you sit"
            value={draft.lean === 0 ? "Centre" : `${Math.abs(draft.lean)} ${draft.lean < 0 ? "left" : "right"}`}
          />
        ) : null}
      </dl>

      <div className="mt-6 flex flex-col items-center gap-2.5">
        <button type="button" onClick={onProfile} className="pill pill-ink w-full max-w-sm">
          See your profile <span aria-hidden="true">→</span>
        </button>
        <button type="button" onClick={onEmail} className="pill pill-outline w-full max-w-sm">
          {draft.seat ? `Morning email for ${draft.seat.name}` : "Get the morning email"}
        </button>
      </div>

      <p className="mx-auto mt-5 max-w-sm text-[0.78rem] leading-snug text-ink-faint">
        Saved in this browser only, never on our servers. Change or delete it any time from
        your profile.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint">{label}</dt>
      <dd className="text-right font-display text-[1.1rem] leading-snug">{value}</dd>
    </div>
  );
}
