"use client";

import ReaderAvatar from "@/components/ReaderAvatar";
import { useAccount } from "@/lib/account";
import { useProfile } from "@/lib/profile";

/**
 * The title and standfirst on /you's photograph. The page is the same for
 * everyone when it leaves the server; these fill in the reader from their own
 * browser: their circle and name when signed in, the plain title otherwise.
 */
export function ProfileTitle() {
  const account = useAccount();
  if (!account) return <>Your politics</>;
  return (
    <span className="flex items-center gap-4 sm:gap-6">
      <ReaderAvatar account={account} className="h-[4.5rem] w-[4.5rem] text-[1.7rem] sm:h-28 sm:w-28 sm:text-[2.6rem]" ring="ring-[3px] sm:ring-4" />
      <span className="min-w-0 break-words">{account.name || "Your profile"}</span>
    </span>
  );
}

export function ProfileStandfirst() {
  const account = useAccount();
  const profile = useProfile();
  if (!account) {
    return <>Your seat and what you care about, set against what every party says.</>;
  }
  const since = account.since
    ? new Date(account.since).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : null;
  return <>{[profile?.seat?.name, since ? `with us since ${since}` : null].filter(Boolean).join(" · ") || account.email}</>;
}
