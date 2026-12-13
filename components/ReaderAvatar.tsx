"use client";

import { initials, type Account } from "@/lib/account";

/**
 * The reader's own circle: their photo if they added one, otherwise their
 * initials in white on navy. A white ring sets it off a photograph or the
 * header's glass. Only the reader ever sees it (/privacy#your-profile).
 */
export default function ReaderAvatar({
  account,
  className = "h-24 w-24 text-[2.1rem]",
  ring = "ring-4",
}: {
  account: Account;
  /** Size and initials' type size. */
  className?: string;
  ring?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-ink font-display font-bold leading-none text-white ring-white ${ring} ${className}`}
    >
      {account.photo ? (
        // A data URL made in the browser: next/image has nothing to optimise.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={account.photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <span>{initials(account.name, account.email)}</span>
      )}
    </span>
  );
}
