"use client";

import Link from "next/link";
import { useState } from "react";
import type { AreaOption, PartyOption } from "@/components/party-options";
import { useSeatSummary } from "@/components/YourSeat";
import {
  clearProfile,
  isParty,
  openOnboarding,
  updatePrefs,
  useProfile,
  VOTE_WORDS,
  type Profile,
} from "@/lib/profile";
import { ACCOUNTS_ON, clearSaved, closeAccount, signIn, signOut, useAccountEmail } from "@/lib/account";
import { openSignupPrompt } from "@/lib/signup-prompt";
import type { PartySlug } from "@/lib/types";

/** What the profile needs about each party, sent once from the server. */
export type PartyBrief = {
  slug: PartySlug;
  name: string;
  shortName: string;
  colour: string;
  spectrum: number;
  /** Rolling average, per cent; null for a party the average does not list. */
  pct: number | null;
  /** The eight-to-twelve-word summary of each stated position. */
  positions: Record<string, string>;
};

/**
 * The reader's profile, read from this browser. Four blocks: tomorrow's vote,
 * the seat, the issues they picked with every party's position on each, and
 * the two settings that change the rest of the site.
 */
export default function ProfileView({
  parties,
  briefs,
  areas,
  pollSource,
  pollUrl,
}: {
  parties: PartyOption[];
  briefs: PartyBrief[];
  areas: AreaOption[];
  pollSource: string;
  pollUrl: string;
}) {
  const profile = useProfile();

  if (!profile?.answeredAt) return <Empty />;

  const mine = isParty(profile.vote) ? briefs.find((b) => b.slug === profile.vote) : undefined;
  const option = mine ? parties.find((p) => p.slug === mine.slug) : undefined;

  return (
    <div className="frame pb-20 pt-10 lg:pt-14">
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Tomorrow's vote */}
        <section aria-labelledby="vote-title" className="sheet bg-[color:var(--paper-raised)] p-6 shadow-[inset_0_0_0_1px_var(--rule)] lg:p-7">
          <p className="kicker">Tomorrow&rsquo;s vote</p>
          <div className="mt-4 flex items-center gap-4">
            {option?.portrait}
            <div className="min-w-0">
              <h2 id="vote-title" className="font-display text-[1.9rem] leading-tight">
                {mine?.shortName ?? VOTE_WORDS[profile.vote as keyof typeof VOTE_WORDS] ?? "Not answered"}
              </h2>
              {option ? <p className="text-[0.92rem] text-ink-soft">Led by {option.leader}</p> : null}
            </div>
          </div>
          {mine && mine.pct != null ? (
            <p className="mt-5 border-t border-rule pt-4 text-[0.95rem] leading-relaxed text-ink-soft">
              On <b className="font-display text-[1.35rem] text-ink">{mine.pct.toFixed(1)}%</b> in the
              polling average.{" "}
              <a href={pollUrl} target="_blank" rel="noopener noreferrer" className="link-underline text-[0.82rem]">
                {pollSource}
              </a>
            </p>
          ) : null}
          {mine ? (
            <Link href={`/parties/${mine.slug}`} className="pill pill-outline pill-sm mt-5">
              {mine.shortName}&rsquo;s full dossier <span aria-hidden="true">→</span>
            </Link>
          ) : null}
        </section>

        <SeatCard seat={profile.seat} />

        {/* Only for an answer given before the question was dropped (8 Dec 2026). */}
        {profile.lean != null ? <Spectrum briefs={briefs} lean={profile.lean} mine={mine?.slug} /> : null}
      </div>

      <Issues profile={profile} briefs={briefs} areas={areas} />

      <Settings profile={profile} />
    </div>
  );
}

function Empty() {
  return (
    <div className="frame pb-24 pt-12">
      <div className="sheet mx-auto max-w-2xl bg-[color:var(--paper-raised)] px-7 py-10 text-center shadow-[inset_0_0_0_1px_var(--rule)] sm:px-12">
        <p className="kicker">Three questions</p>
        <h2 className="mt-3 font-display text-[2.2rem] leading-tight">Make the site yours</h2>
        <p className="mx-auto mt-3 max-w-md text-[1.02rem] leading-relaxed text-ink-soft">
          Who you would vote for, what matters most and where you vote. Then this page shows your
          MP and how safe your seat is, and puts every party&rsquo;s position on your issues side
          by side.
        </p>
        <button type="button" onClick={() => openOnboarding()} className="pill pill-ink mt-7">
          Start <span aria-hidden="true">→</span>
        </button>
        <p className="mt-5 text-[0.82rem] text-ink-faint">
          Takes about a minute.{ACCOUNTS_ON ? "" : " Your answers stay on this device."}
        </p>
        {ACCOUNTS_ON ? (
          <div className="mx-auto mt-8 max-w-sm border-t border-rule pt-6 text-left">
            <AccountPanel />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Signed in: who as, sign out, close the account. Signed out: sign in. */
function AccountPanel() {
  const email = useAccountEmail();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);

  if (!ACCOUNTS_ON) return null;

  if (email) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-[0.95rem] text-ink-soft">
          Signed in as <b className="font-semibold text-ink">{email}</b>
        </p>
        <button type="button" onClick={() => void signOut()} className="pill pill-outline pill-sm">
          Sign out
        </button>
        {closing ? (
          <div className="flex flex-wrap items-center gap-3 text-[0.92rem]">
            <span className="text-ink-soft">Close your account and delete everything in it?</span>
            <button
              type="button"
              onClick={async () => {
                if (!(await closeAccount())) setError("We couldn't close it just now. Try again in a minute.");
                setClosing(false);
              }}
              className="pill pill-sm bg-[color:var(--oxblood)] text-white"
            >
              Close account
            </button>
            <button type="button" onClick={() => setClosing(false)} className="link-underline font-semibold">
              Keep it
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setClosing(true)} className="link-underline text-[0.92rem] font-semibold text-ink-soft">
            Close my account
          </button>
        )}
        {error ? <p role="alert" className="text-[0.88rem] font-semibold text-oxblood">{error}</p> : null}
      </div>
    );
  }

  const field =
    "mt-1 h-11 w-full rounded-[0.9rem] bg-[color:var(--paper)] px-3.5 text-[0.98rem] text-ink shadow-[inset_0_0_0_1.5px_var(--rule-strong)] focus:shadow-[inset_0_0_0_1.5px_var(--ink)] focus:outline-none";
  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError(null);
        const result = await signIn(form.email.trim(), form.password);
        setBusy(false);
        if (!result.ok) setError(result.error);
      }}
      className="space-y-3"
    >
      <p className="font-display text-[1.25rem] leading-tight">Already have an account?</p>
      <label className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
        Email
        <input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} className={field} />
      </label>
      <label className="block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint">
        Password
        <input type="password" required autoComplete="current-password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className={field} />
      </label>
      {error ? <p role="alert" className="text-[0.88rem] font-semibold text-oxblood">{error}</p> : null}
      <button type="submit" disabled={busy} className="pill pill-ink pill-sm disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

function SeatCard({ seat }: { seat: Profile["seat"] }) {
  const summary = useSeatSummary(seat?.slug);
  return (
    <section aria-labelledby="seat-title" className="sheet bg-ink p-6 text-white lg:p-7">
      <p className="kicker kicker-light">Your seat</p>
      {seat ? (
        <>
          <h2 id="seat-title" className="mt-3 text-balance font-display text-[1.9rem] leading-tight">
            {seat.name}
          </h2>
          {summary?.mp ? (
            <p className="mt-2 flex items-center gap-2.5 text-[0.98rem] text-white/90">
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_0_1.5px_rgba(255,255,255,0.6)]"
                style={{ background: summary.mp.colour ?? "#9aa3b2" }}
              />
              <span>
                <b className="text-white">{summary.mp.name}</b>
                {summary.mp.party ? `, ${summary.mp.party}` : ""}
              </span>
            </p>
          ) : null}
          {summary && summary.majorityPct != null ? (
            <p className="mt-5 flex items-baseline gap-2 border-t border-white/20 pt-4">
              <span className="font-display text-[2.2rem] font-bold leading-none tabular">
                {summary.majorityPct.toFixed(1)}
              </span>
              <span className="text-[0.9rem] text-white/80">
                point majority: <b className="text-white">{summary.safety.toLowerCase()}</b>
              </span>
            </p>
          ) : null}
          <Link href={`/constituencies/${seat.slug}`} className="pill pill-light pill-sm mt-5">
            The full result <span aria-hidden="true">→</span>
          </Link>
        </>
      ) : (
        <>
          <h2 id="seat-title" className="mt-3 font-display text-[1.6rem] leading-tight">
            Not set
          </h2>
          <p className="mt-2 text-[0.95rem] text-white/80">
            Add your postcode to see your MP and how safely your seat is held.
          </p>
          <button type="button" onClick={() => openOnboarding()} className="pill pill-light pill-sm mt-5">
            Add your seat
          </button>
        </>
      )}
    </section>
  );
}

function Spectrum({ briefs, lean, mine }: { briefs: PartyBrief[]; lean?: number; mine?: PartySlug }) {
  const at = (n: number) => `${((n + 10) / 20) * 100}%`;
  const sorted = [...briefs].sort((a, b) => a.spectrum - b.spectrum);
  return (
    <section aria-labelledby="lean-title" className="sheet bg-[color:var(--paper-raised)] p-6 shadow-[inset_0_0_0_1px_var(--rule)] lg:p-7">
      <p className="kicker">Where you sit</p>
      <h2 id="lean-title" className="mt-3 font-display text-[1.9rem] leading-tight">
        {lean == null ? "Not answered" : lean === 0 ? "Centre" : `${Math.abs(lean)} to the ${lean < 0 ? "left" : "right"}`}
      </h2>

      <div className="relative mt-8 h-16">
        <div className="absolute inset-x-0 top-8 h-1 rounded-full bg-gradient-to-r from-[#2b4a7a]/40 via-ink/15 to-[color:var(--oxblood)]/40" />
        {sorted.map((party, index) => (
          <span
            key={party.slug}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: at(party.spectrum), top: index % 2 ? "2.6rem" : "0" }}
            title={`${party.shortName}, ${party.spectrum > 0 ? "+" : ""}${party.spectrum}`}
          >
            {index % 2 ? (
              <>
                <span className="h-3 w-3 rounded-full ring-2 ring-[color:var(--paper-raised)]" style={{ background: party.colour }} />
                <span className={`mt-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] ${party.slug === mine ? "text-ink" : "text-ink-faint"}`}>
                  {party.shortName.slice(0, 3)}
                </span>
              </>
            ) : (
              <>
                <span className={`mb-0.5 text-[0.62rem] font-bold uppercase tracking-[0.06em] ${party.slug === mine ? "text-ink" : "text-ink-faint"}`}>
                  {party.shortName.slice(0, 3)}
                </span>
                <span className="mt-[0.9rem] h-3 w-3 rounded-full ring-2 ring-[color:var(--paper-raised)]" style={{ background: party.colour }} />
              </>
            )}
          </span>
        ))}
        {lean != null ? (
          <span
            className="absolute top-[1.45rem] grid h-6 -translate-x-1/2 place-items-center rounded-full bg-ink px-2 text-[0.62rem] font-bold uppercase tracking-[0.1em] text-[color:var(--paper-raised)] shadow-[0_4px_12px_-4px_rgba(15,31,56,0.6)]"
            style={{ left: at(lean) }}
          >
            You
          </span>
        ) : null}
      </div>
      <div className="mt-1 flex justify-between text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-faint">
        <span>Left</span>
        <span>Right</span>
      </div>
      <p className="mt-4 text-[0.82rem] leading-snug text-ink-faint">
        The parties are where we place them, which is our judgement.{" "}
        <Link href="/how-we-work#spectrum" className="link-underline">
          How we place them
        </Link>
        .
      </p>
    </section>
  );
}

function Issues({
  profile,
  briefs,
  areas,
}: {
  profile: Profile;
  briefs: PartyBrief[];
  areas: AreaOption[];
}) {
  const picked = (profile.issues ?? [])
    .map((id) => areas.find((area) => area.id === id))
    .filter(Boolean) as AreaOption[];
  const [open, setOpen] = useState(0);

  if (!picked.length) {
    return (
      <section className="mt-12 border-t border-rule-strong pt-6">
        <p className="kicker">What matters to you</p>
        <p className="mt-3 text-[1.02rem] text-ink-soft">
          Pick up to three issues and every party&rsquo;s position on them shows here.{" "}
          <button type="button" onClick={() => openOnboarding()} className="link-underline font-semibold text-ink">
            Pick your issues
          </button>
        </p>
      </section>
    );
  }

  /* The reader's party first, then left to right. */
  const order = [...briefs].sort((a, b) =>
    a.slug === profile.vote ? -1 : b.slug === profile.vote ? 1 : a.spectrum - b.spectrum
  );
  const area = picked[Math.min(open, picked.length - 1)];

  return (
    <section aria-labelledby="issues-title" className="mt-12 border-t border-rule-strong pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">What matters to you</p>
          <h2 id="issues-title" className="mt-2 font-display text-[2rem] leading-tight sm:text-[2.4rem]">
            Where every party stands
          </h2>
        </div>
        <div role="tablist" aria-label="Your issues" className="flex flex-wrap gap-2">
          {picked.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === open}
              onClick={() => setOpen(index)}
              className={`tap inline-flex min-h-11 items-center rounded-full px-5 text-[0.98rem] ${
                index === open
                  ? "bg-ink font-bold text-[color:var(--paper)]"
                  : "font-semibold text-ink-soft shadow-[inset_0_0_0_1.5px_var(--rule-strong)] hover:text-ink"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <ul key={area.id} role="tabpanel" className="swap-in mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {order.map((party) => {
          const yours = party.slug === profile.vote;
          return (
            <li
              key={party.slug}
              className={`sheet p-5 ${yours ? "bg-ink text-white" : "bg-[color:var(--paper-raised)] shadow-[inset_0_0_0_1px_var(--rule)]"}`}
            >
              <p className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ background: party.colour }} />
                <span className="font-display text-[1.2rem] font-bold">{party.shortName}</span>
                {yours ? (
                  <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] text-ink">
                    Your vote
                  </span>
                ) : null}
              </p>
              <p className={`mt-2 text-[0.98rem] leading-snug ${yours ? "text-white/90" : "text-ink-soft"}`}>
                {party.positions[area.id] ?? "No current published position located."}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4">
        <Link href={`/compare/${area.id}`} className="pill pill-outline pill-sm">
          The full positions on {area.name.toLowerCase()}, with sources <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  );
}

function Settings({ profile }: { profile: Profile }) {
  const [confirming, setConfirming] = useState(false);
  return (
    <section aria-labelledby="settings-title" className="mt-14 border-t border-rule-strong pt-6">
      <p className="kicker">Make it work for you</p>
      <h2 id="settings-title" className="mt-2 font-display text-[2rem] leading-tight">
        Settings
      </h2>

      <div className="mt-5 grid gap-x-12 lg:grid-cols-2">
        <ul className="divide-y divide-[color:var(--rule)] border-y border-rule">
          <Toggle
            label="Mark my party in the Race for No.10"
            note="A small ‘You’ beside it on the front page."
            on={profile.prefs.markParty}
            onChange={(markParty) => updatePrefs({ markParty })}
          />
          <Toggle
            label="Show my seat on the front page"
            note="Your MP and majority, in place of the search box."
            on={profile.prefs.pinSeat}
            onChange={(pinSeat) => updatePrefs({ pinSeat })}
          />
        </ul>

        <div className="mt-6 flex flex-col items-start gap-3 lg:mt-0">
          <button
            type="button"
            onClick={() =>
              openSignupPrompt({ constituency: profile.seat?.name, reason: "The morning email" })
            }
            className="pill pill-ink"
          >
            {profile.seat ? `Morning email for ${profile.seat.name}` : "Get the morning email"}
          </button>
          <button type="button" onClick={() => openOnboarding()} className="pill pill-outline">
            Change my answers
          </button>
          {confirming ? (
            <div className="flex flex-wrap items-center gap-3 text-[0.92rem]">
              <span className="text-ink-soft">Delete every answer{ACCOUNTS_ON ? "" : " from this device"}?</span>
              <button
                type="button"
                onClick={() => {
                  clearProfile();
                  void clearSaved();
                }}
                className="pill pill-sm bg-[color:var(--oxblood)] text-white"
              >
                Delete
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="link-underline font-semibold">
                Keep them
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="link-underline text-[0.92rem] font-semibold text-ink-soft">
              Delete my answers
            </button>
          )}
          {ACCOUNTS_ON ? (
            <div className="mt-3 w-full max-w-md border-t border-rule pt-5">
              <AccountPanel />
            </div>
          ) : null}
          <p className="max-w-md text-[0.82rem] leading-snug text-ink-faint">
            {ACCOUNTS_ON
              ? "Your answers are kept in this browser, and with your account if you have one. Who you'd vote for goes to the account only if you ticked the box."
              : "Your answers are kept in this browser\u2019s storage and never sent to us. Another phone or computer will not have them."}{" "}
            <Link href="/privacy#your-profile" className="link-underline">
              Privacy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}

function Toggle({
  label,
  note,
  on,
  onChange,
}: {
  label: string;
  note: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className="tap flex w-full items-center justify-between gap-6 py-4 text-left"
      >
        <span>
          <span className="block font-display text-[1.15rem] leading-snug">{label}</span>
          <span className="block text-[0.88rem] text-ink-soft">{note}</span>
        </span>
        <span
          aria-hidden="true"
          className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-ink" : "bg-ink/20"}`}
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-200 ${on ? "translate-x-[1.375rem]" : "translate-x-0.5"}`}
          />
        </span>
      </button>
    </li>
  );
}
