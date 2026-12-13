"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ReaderAvatar from "@/components/ReaderAvatar";
import { useAccount } from "@/lib/account";

/**
 * The reader's circle in the header, just left of Menu, on every page
 * (George, 13 Dec 2026). Signed in, it is their photo or initials; signed
 * out, a plain figure. Either way it opens /you.
 */
export default function ProfileCircle() {
  const account = useAccount();
  const here = usePathname() === "/you";
  return (
    <Link
      href="/you"
      aria-label={account ? "Your profile" : "Your profile: sign in or make the site yours"}
      aria-current={here ? "page" : undefined}
      className="tap grid h-11 w-11 shrink-0 place-items-center rounded-full"
    >
      {account ? (
        <ReaderAvatar account={account} className="h-10 w-10 text-[0.95rem]" ring="ring-2" />
      ) : (
        <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.14] text-white transition-colors hover:bg-white/[0.22]">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <circle cx="12" cy="8.5" r="3.8" />
            <path d="M4.6 20c1.4-3.5 4.1-5.2 7.4-5.2s6 1.7 7.4 5.2" />
          </svg>
        </span>
      )}
    </Link>
  );
}
