"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { AreaOption } from "@/components/party-options";
import ReaderAvatar from "@/components/ReaderAvatar";
import Segmented from "@/components/Segmented";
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
import {
  ACCOUNTS_ON,
  changePassword,
  clearSaved,
  closeAccount,
  downloadEverything,
  removePhoto,
  saveName,
  savePhoto,
  sendSamples,
  setWeekly,
  signIn,
  signOut,
  useAccount,
  weeklyOn,
  type Account,
} from "@/lib/account";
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
 * The reader's profile, in three tabs (design B, George, 13 Dec 2026):
 * Overview (their seat and where every party stands on their issues),
 * Settings (what the site shows them, and their answers) and Account (name,
 * photo, password, a copy of their data, sign out and close). `#settings`
 * and `#account` open it on those tabs.
 */
const TABS = [
  { id: "overview", label: "Overview" },
  { id: "settings", label: "Settings" },
  { id: "account", label: "Account" },
] as const;
type Tab = (typeof TABS)[number]["id"];

export default function ProfileView({ briefs, areas }: { briefs: PartyBrief[]; areas: AreaOption[] }) {
  const profile = useProfile();
  const account = useAccount();
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    const open = () => {
      const hash = window.location.hash.slice(1);
      if (TABS.some((item) => item.id === hash)) setTab(hash as Tab);
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  if (!profile?.answeredAt && !account) return <Empty />;

  const pick = (id: string) => {
    setTab(id as Tab);
    window.history.replaceState(null, "", id === "overview" ? window.location.pathname : `#${id}`);
  };

  return (
    <div className="frame pb-20 pt-8 lg:pt-10">
      <Segmented options={[...TABS]} value={tab} onChange={pick} label="Your profile" />

      <div key={tab} className="swap-in mt-8">
        {tab === "overview" ? <Overview profile={profile} briefs={briefs} areas={areas} /> : null}
        {tab === "settings" ? <SettingsTab profile={profile} areas={areas} briefs={briefs} /> : null}
        {tab === "account" ? <AccountTab account={account} /> : null}
      </div>
    </div>
  );
}

function Overview({ profile, briefs, areas }: { profile: Profile | null; briefs: PartyBrief[]; areas: AreaOption[] }) {
  if (!profile?.answeredAt) {
    return (
      <section className="max-w-xl">
        <p className="kicker">Three questions</p>
        <h2 className="mt-3 font-display text-[2rem] leading-tight">Make the site yours</h2>
        <p className="mt-3 text-[1.02rem] leading-relaxed text-ink-soft">
          Who you would vote for, what matters most and where you vote. Then this page shows your MP
          and how safe your seat is, and every party&rsquo;s position on your issues side by side.
        </p>
        <button type="button" onClick={() => openOnboarding()} className="pill pill-ink mt-6">
          Start <span aria-hidden="true">→</span>
        </button>
      </section>
    );
  }
  const mine = isParty(profile.vote) ? profile.vote : undefined;
  return (
    <>
      {/* One column, top to bottom (George, 13 Dec 2026: the seat card beside the
          issues left a hole under it and nothing lined up). */}
      <SeatCard seat={profile.seat} />
      <div className="mt-12">
        <Issues profile={profile} briefs={briefs} areas={areas} />
      </div>
      {/* Only for an answer given before the question was dropped (8 Dec 2026). */}
      {profile.lean != null ? (
        <div className="mt-12 max-w-xl">
          <Spectrum briefs={briefs} lean={profile.lean} mine={mine} />
        </div>
      ) : null}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6">
        <p className="font-display text-[1.35rem] font-bold leading-tight">Got a question about any of it?</p>
        <Link href="/ask" className="pill pill-ink pill-sm">
          Ask <span aria-hidden="true">→</span>
        </Link>
      </div>
    </>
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
            <SignInForm />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** Signing in, for a reader with an account on another device. */
function SignInForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!ACCOUNTS_ON) return null;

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
    <section
      aria-labelledby="seat-title"
      className="sheet bg-ink p-6 text-white sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-center lg:gap-x-12"
    >
      {seat ? (
        <>
          <div className="min-w-0">
            <p className="kicker kicker-light">Your seat</p>
            <h2 id="seat-title" className="mt-3 text-balance font-display text-[1.9rem] leading-tight sm:text-[2.2rem]">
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
          </div>
          {summary && summary.majorityPct != null ? (
            <p className="mt-5 flex items-baseline gap-2 border-t border-white/20 pt-4 lg:mt-0 lg:border-l lg:border-t-0 lg:py-1 lg:pl-12 lg:pt-1">
              <span className="font-display text-[2.6rem] font-bold leading-none tabular">
                {summary.majorityPct.toFixed(1)}
              </span>
              <span className="text-[0.95rem] text-white/80">
                point majority: <b className="text-white">{summary.safety.toLowerCase()}</b>
              </span>
            </p>
          ) : (
            <span className="hidden lg:block" />
          )}
          <Link href={`/constituencies/${seat.slug}`} className="pill pill-light pill-sm mt-5 lg:mt-0">
            The full result <span aria-hidden="true">→</span>
          </Link>
        </>
      ) : (
        <>
          <div>
            <p className="kicker kicker-light">Your seat</p>
            <h2 id="seat-title" className="mt-3 font-display text-[1.6rem] leading-tight">
              Not set
            </h2>
            <p className="mt-2 text-[0.95rem] text-white/80">
              Add your postcode to see your MP and how safely your seat is held.
            </p>
          </div>
          <span className="hidden lg:block" />
          <button type="button" onClick={() => openOnboarding()} className="pill pill-light pill-sm mt-5 lg:mt-0">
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
      <section>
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
    <section aria-labelledby="issues-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="kicker">What matters to you</p>
          <h2 id="issues-title" className="mt-2 font-display text-[2rem] leading-tight sm:text-[2.4rem]">
            Where every party stands
          </h2>
        </div>
        <div className="w-full sm:w-auto">
        <div role="tablist" aria-label="Your issues" className="swipe-row swipe-wrap gap-2">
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
      </div>

      <ul key={area.id} role="tabpanel" className="swap-in mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {order.map((party) => {
          const yours = party.slug === profile.vote;
          return (
            <li
              key={party.slug}
              className={`sheet p-6 ${yours ? "bg-ink text-white" : "bg-[color:var(--paper-raised)] shadow-[inset_0_0_0_1px_var(--rule)]"}`}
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
              <p className={`mt-2.5 text-[0.98rem] leading-normal ${yours ? "text-white/90" : "text-ink-soft"}`}>
                {party.positions[area.id] ?? "No current published position located."}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-5">
        <Link href={`/compare/${area.id}`} className="pill pill-outline pill-sm">
          Full positions, with sources <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  );
}

function SettingsTab({ profile, areas, briefs }: { profile: Profile | null; areas: AreaOption[]; briefs: PartyBrief[] }) {
  const [confirming, setConfirming] = useState(false);
  const party = briefs.find((brief) => brief.slug === profile?.vote);
  const vote = party?.shortName ?? (profile?.vote ? VOTE_WORDS[profile.vote as keyof typeof VOTE_WORDS] : undefined);
  const issues = (profile?.issues ?? []).map((id) => areas.find((area) => area.id === id)?.name).filter(Boolean);
  return (
    <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-12 lg:grid-cols-2">
      <section aria-labelledby="site-title">
        <p className="kicker">On the site</p>
        <h2 id="site-title" className="mt-2 font-display text-[1.9rem] leading-tight">The front page</h2>
        <ul className="mt-4 divide-y divide-[color:var(--rule)] border-y border-rule">
          <Toggle
            label="Mark my party in the Race for No.10"
            note="A small ‘You’ beside it on the front page."
            on={profile?.prefs.markParty ?? true}
            onChange={(markParty) => updatePrefs({ markParty })}
          />
          <Toggle
            label="Show my seat on the front page"
            note="Your MP and majority, in place of the search box."
            on={profile?.prefs.pinSeat ?? true}
            onChange={(pinSeat) => updatePrefs({ pinSeat })}
          />
        </ul>
      </section>

      <section aria-labelledby="answers-title">
        <p className="kicker">Your answers</p>
        <h2 id="answers-title" className="mt-2 font-display text-[1.9rem] leading-tight">What you told us</h2>
        <dl className="mt-4 divide-y divide-[color:var(--rule)] border-y border-rule">
          <Answer label="Who you would vote for" value={vote ?? "Not answered"} />
          <Answer label="What matters to you" value={issues.length ? issues.join(", ") : "Not answered"} />
          <Answer label="Where you vote" value={profile?.seat?.name ?? "Not answered"} />
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button type="button" onClick={() => openOnboarding()} className="pill pill-outline pill-sm">
            Change my answers
          </button>
          {profile?.answeredAt ? (
            confirming ? (
              <span className="flex flex-wrap items-center gap-3 text-[0.92rem]">
                <span className="text-ink-soft">Delete every answer{ACCOUNTS_ON ? "" : " from this device"}?</span>
                <button
                  type="button"
                  onClick={() => {
                    clearProfile();
                    void clearSaved();
                    setConfirming(false);
                  }}
                  className="pill pill-sm bg-[color:var(--oxblood)] text-white"
                >
                  Delete
                </button>
                <button type="button" onClick={() => setConfirming(false)} className="link-underline font-semibold">
                  Keep them
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="link-underline text-[0.92rem] font-semibold text-ink-soft">
                Delete my answers
              </button>
            )
          ) : null}
        </div>
        <p className="mt-5 max-w-md text-[0.82rem] leading-snug text-ink-faint">
          {ACCOUNTS_ON
            ? "Your answers are kept in this browser, and with your account if you have one. Who you'd vote for goes to the account only if you ticked the box."
            : "Your answers are kept in this browser\u2019s storage and never sent to us. Another phone or computer will not have them."}{" "}
          <Link href="/privacy#your-profile" className="link-underline">
            Privacy
          </Link>
          .
        </p>
      </section>

      <EmailsSection />
    </div>
  );
}

const COMING_EMAILS = [
  { name: "Election reminders", note: "Before a vote where you live: the deadlines and who's standing." },
  { name: "When your MP changes", note: "The same day, with what it means for your seat." },
];

/** The weekly email's own switch. It shows the account's answer, never a guess: nothing until the server has said. */
function WeeklyRow({ account }: { account: Account | null }) {
  const [on, setOn] = useState<boolean | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const email = account?.email;
  useEffect(() => {
    if (!email) return;
    let live = true;
    void weeklyOn().then((value) => {
      if (!live) return;
      setOn(value);
      if (value === null) setState("failed");
    });
    return () => {
      live = false;
    };
  }, [email]);
  const name = "The weekly email";
  const note = "Sunday mornings: the top three stories, the polls, your seat and the elections coming up.";
  if (email && on !== null) {
    return (
      <Toggle
        label={name}
        note={state === "failed" ? "We couldn\u2019t save that just now. Try again in a minute." : note}
        on={on}
        onChange={async (next) => {
          if (state === "busy") return;
          setOn(next);
          setState("busy");
          const saved = await setWeekly(next);
          if (!saved) setOn(!next);
          setState(saved ? "idle" : "failed");
        }}
      />
    );
  }
  return (
    <li className="flex items-baseline justify-between gap-6 py-4">
      <span>
        <span className="block font-display text-[1.15rem] leading-snug">{name}</span>
        <span className="block text-[0.88rem] text-ink-soft">{note}</span>
      </span>
      <span className="shrink-0 text-[0.82rem] font-semibold text-ink-faint">
        {!email ? "Needs an account" : state === "failed" ? "Can\u2019t reach it just now" : ""}
      </span>
    </li>
  );
}

/** The weekly email, with its switch, and the two still to come; a signed-in reader can ask for a sample of each. */
function EmailsSection() {
  const account = useAccount();
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  return (
    <section aria-labelledby="emails-title" className="lg:col-span-2">
      <p className="kicker">Emails</p>
      <h2 id="emails-title" className="mt-2 font-display text-[1.9rem] leading-tight">From us, if you want them</h2>
      <ul className="mt-4 divide-y divide-[color:var(--rule)] border-y border-rule">
        <WeeklyRow key={account?.email ?? ""} account={account} />
        {COMING_EMAILS.map((email) => (
          <li key={email.name} className="flex items-baseline justify-between gap-6 py-4">
            <span>
              <span className="block font-display text-[1.15rem] leading-snug">{email.name}</span>
              <span className="block text-[0.88rem] text-ink-soft">{email.note}</span>
            </span>
            <span className="shrink-0 text-[0.82rem] font-semibold text-ink-faint">Coming soon</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.92rem] text-ink-soft">
        Each is off until you switch it on, with a link in every one to stop it.{" "}
        {ACCOUNTS_ON && account ? (
          state === "sent" ? (
            <span className="font-semibold text-ink">Sent to {account.email}. Check Promotions too.</span>
          ) : (
            <button
              type="button"
              disabled={state === "busy"}
              onClick={async () => {
                setState("busy");
                setError(null);
                const result = await sendSamples();
                if (result.ok) setState("sent");
                else {
                  setState("idle");
                  setError(result.error);
                }
              }}
              className="link-underline font-semibold text-ink disabled:opacity-60"
            >
              {state === "busy" ? "Sending…" : "Email me a sample of each"}
            </button>
          )
        ) : null}
      </p>
      {error ? <p role="alert" className="mt-2 text-[0.85rem] font-semibold text-oxblood">{error}</p> : null}
    </section>
  );
}

function Answer({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-4">
      <dt className="font-display text-[1.15rem] leading-snug">{label}</dt>
      <dd className="text-right text-[0.95rem] text-ink-soft">{value}</dd>
    </div>
  );
}

const FIELD =
  "mt-1.5 h-12 w-full rounded-[1rem] bg-[color:var(--paper)] px-4 text-[1rem] text-ink shadow-[inset_0_0_0_1.5px_var(--rule-strong)] placeholder:text-ink-faint focus:shadow-[inset_0_0_0_1.5px_var(--ink)] focus:outline-none";
const LABEL = "block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-ink-faint";

function AccountTab({ account }: { account: Account | null }) {
  if (!ACCOUNTS_ON) {
    return <p className="max-w-xl text-[1.02rem] text-ink-soft">Accounts aren&rsquo;t switched on yet. Your answers stay on this device.</p>;
  }
  if (!account) {
    return (
      <div className="grid max-w-4xl grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-10 lg:grid-cols-2">
        <SignInForm />
        <section>
          <p className="font-display text-[1.25rem] leading-tight">No account yet?</p>
          <p className="mt-2 text-[0.98rem] leading-relaxed text-ink-soft">
            Answer the three questions and make one at the end, so your answers are there on any
            device.
          </p>
          <button type="button" onClick={() => openOnboarding()} className="pill pill-ink pill-sm mt-4">
            Start <span aria-hidden="true">→</span>
          </button>
        </section>
      </div>
    );
  }
  return (
    <div className="grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-12 lg:grid-cols-2">
      <section aria-labelledby="details-title">
        <p className="kicker">Account</p>
        <h2 id="details-title" className="mt-2 font-display text-[1.9rem] leading-tight">Your details</h2>
        <p className="mt-2 text-[0.95rem] text-ink-soft">Your name and photo are only shown to you.</p>
        <PhotoRow account={account} />
        <NameForm account={account} />
        <div className="mt-5">
          <p className={LABEL}>Email</p>
          <p className="mt-1.5 text-[1.02rem] text-ink">{account.email}</p>
        </div>
        <PasswordForm />
      </section>

      <section aria-labelledby="data-title">
        <p className="kicker">Privacy</p>
        <h2 id="data-title" className="mt-2 font-display text-[1.9rem] leading-tight">Your data</h2>
        <AccountActions />
      </section>
    </div>
  );
}

function PhotoRow({ account }: { account: Account }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="mt-6 flex items-center gap-5 rounded-[1.4rem] bg-[color:var(--paper-sunk)] p-5">
      <ReaderAvatar account={account} className="h-20 w-20 text-[1.8rem]" ring="ring-[3px]" />
      <div className="min-w-0">
        <p className="font-display text-[1.15rem] font-bold leading-tight">Your photo</p>
        <p className="mt-0.5 text-[0.85rem] text-ink-faint">Any picture; we crop it to a small square. Or keep your initials.</p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" disabled={busy} onClick={() => input.current?.click()} className="pill pill-outline pill-sm disabled:opacity-60">
            {busy ? "Saving…" : account.photo ? "Change photo" : "Upload a photo"}
          </button>
          {account.photo && !busy ? (
            <button
              type="button"
              onClick={async () => {
                setError(null);
                if (!(await removePhoto())) setError("We couldn't remove it just now. Try again in a minute.");
              }}
              className="link-underline text-[0.9rem] font-semibold text-ink-soft"
            >
              Remove
            </button>
          ) : null}
        </div>
        {error ? <p role="alert" className="mt-2 text-[0.85rem] font-semibold text-oxblood">{error}</p> : null}
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            setBusy(true);
            setError(null);
            const result = await savePhoto(file);
            setBusy(false);
            if (!result.ok) setError(result.error);
          }}
        />
      </div>
    </div>
  );
}

function NameForm({ account }: { account: Account }) {
  const [name, setName] = useState(account.name);
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");
  return (
    <form
      className="mt-6"
      onSubmit={async (event) => {
        event.preventDefault();
        setState("busy");
        setState((await saveName(name)) ? "saved" : "error");
      }}
    >
      <label htmlFor="account-name" className={LABEL}>
        Name
      </label>
      <div className="flex gap-3">
        <input
          id="account-name"
          autoComplete="name"
          maxLength={80}
          value={name}
          placeholder="Optional"
          onChange={(event) => {
            setName(event.target.value);
            setState("idle");
          }}
          className={FIELD}
        />
        <button
          type="submit"
          disabled={state === "busy" || name.trim() === account.name}
          className="pill pill-ink pill-sm mt-1.5 h-12 shrink-0 disabled:opacity-40"
        >
          {state === "busy" ? "Saving…" : state === "saved" ? "Saved ✓" : "Save"}
        </button>
      </div>
      {state === "error" ? <p role="alert" className="mt-2 text-[0.85rem] font-semibold text-oxblood">We couldn&rsquo;t save it just now. Try again in a minute.</p> : null}
    </form>
  );
}

function PasswordForm() {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  if (!open) {
    return (
      <div className="mt-5">
        <p className={LABEL}>Password</p>
        <div className="mt-1.5 flex items-center gap-4">
          <span className="text-[1.02rem] tracking-[0.2em] text-ink-soft">••••••••</span>
          <button type="button" onClick={() => setOpen(true)} className="pill pill-outline pill-sm">
            {state === "saved" ? "Changed ✓" : "Change password"}
          </button>
        </div>
      </div>
    );
  }
  return (
    <form
      className="mt-5"
      onSubmit={async (event) => {
        event.preventDefault();
        setState("busy");
        setError(null);
        const result = await changePassword(password);
        if (!result.ok) {
          setError(result.error);
          setState("idle");
          return;
        }
        setPassword("");
        setState("saved");
        setOpen(false);
      }}
    >
      <label htmlFor="account-new-password" className={LABEL}>
        New password
      </label>
      <div className="flex gap-3">
        <input
          id="account-new-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={FIELD}
        />
        <button type="submit" disabled={state === "busy"} className="pill pill-ink pill-sm mt-1.5 h-12 shrink-0 disabled:opacity-60">
          {state === "busy" ? "Saving…" : "Save"}
        </button>
      </div>
      {error ? <p role="alert" className="mt-2 text-[0.85rem] font-semibold text-oxblood">{error}</p> : null}
      <button type="button" onClick={() => setOpen(false)} className="link-underline mt-3 text-[0.9rem] font-semibold text-ink-soft">
        Cancel
      </button>
    </form>
  );
}

function AccountActions() {
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <ul className="mt-4 divide-y divide-[color:var(--rule)] border-y border-rule">
        <li>
          <button
            type="button"
            onClick={async () => {
              setError(null);
              if (!(await downloadEverything())) setError("We couldn't fetch it just now. Try again in a minute.");
            }}
            className="tap flex w-full items-center justify-between gap-6 py-4 text-left"
          >
            <span>
              <span className="block font-display text-[1.15rem] leading-snug">Download everything we hold</span>
              <span className="block text-[0.88rem] text-ink-soft">A file with your account and your saved answers.</span>
            </span>
            <span aria-hidden="true" className="text-[1.3rem] text-ink-faint">↓</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => void signOut()} className="tap flex w-full items-center justify-between gap-6 py-4 text-left">
            <span className="block font-display text-[1.15rem] leading-snug">Sign out</span>
            <span aria-hidden="true" className="text-[1.3rem] text-ink-faint">›</span>
          </button>
        </li>
      </ul>
      <div className="mt-6">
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
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <button type="button" onClick={() => setClosing(true)} className="link-underline font-bold text-oxblood">
              Close my account
            </button>
            <span className="text-[0.85rem] text-ink-faint">Deletes everything, straight away.</span>
          </p>
        )}
        {error ? <p role="alert" className="mt-3 text-[0.88rem] font-semibold text-oxblood">{error}</p> : null}
      </div>
    </>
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
