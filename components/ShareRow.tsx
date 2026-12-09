"use client";

import { track } from "@vercel/analytics";
import { useState } from "react";

/**
 * Share this page: the main way a seat or a by-election travels, and how most
 * readers of a local page arrive (a link in a family or street WhatsApp).
 *
 * On a phone it is the phone's own share sheet, which already lists the
 * reader's apps. On a computer, where the browser's share sheet is patchy, it
 * is Copy link and, in the full row, the four places people actually paste a
 * link. Names, not logos: the logos are trademarks, and words read faster at
 * this size anyway.
 *
 * The message is built from the page's own figures (the MP, the date, who is
 * standing), never a call to vote one way, and carries nothing about the
 * reader. A share is counted by page type and route only.
 */
export default function ShareRow({
  url,
  title,
  text,
  kind,
  label = "Share",
  tone = "light",
  compact = false,
  className = "",
}: {
  /** The page's canonical address. */
  url: string;
  title: string;
  /** The line that goes with the link, already neutral and sourced. */
  text: string;
  /** What is being shared, for the count: "seat" or "by-election". */
  kind: string;
  label?: string;
  /** "dark" over a photograph. */
  tone?: "light" | "dark";
  /** One button: the share sheet on a phone, Copy link on a computer. */
  compact?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const message = `${text} ${url}`;
  const dark = tone === "dark";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
      track("Share", { kind, via: "copy" });
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  async function share() {
    if (typeof navigator.share !== "function") return copy();
    try {
      await navigator.share({ title, text, url });
      track("Share", { kind, via: "sheet" });
    } catch {
      /* Closing the sheet is not an error worth showing. */
    }
  }

  const networks = [
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(message)}` },
    {
      name: "X",
      href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
    },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    {
      name: "Email",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`,
    },
  ];

  const primary = dark ? "pill-light" : "pill-ink";
  const secondary = dark ? "pill-ghost" : "pill-outline";

  /* A touch screen gets its own share sheet; a mouse gets Copy link and the
     list. `!` because .pill sets its own display, and unlayered CSS beats
     Tailwind's utilities. */
  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <button
        type="button"
        onClick={share}
        className={`pill ${primary} pill-sm hidden! gap-2 [@media(pointer:coarse)]:inline-flex!`}
      >
        <ShareIcon />
        {label}
      </button>
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        className={`pill ${compact ? primary : secondary} pill-sm gap-2 ${
          compact ? "[@media(pointer:coarse)]:hidden!" : ""
        }`}
      >
        <LinkIcon />
        {copied ? "Link copied" : compact ? "Copy link to share" : "Copy link"}
      </button>
      {compact
        ? null
        : networks.map((network) => (
            <a
              key={network.name}
              href={network.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("Share", { kind, via: network.name })}
              className={`pill ${secondary} pill-sm [@media(pointer:coarse)]:hidden!`}
            >
              {network.name}
            </a>
          ))}
    </div>
  );
}

function ShareIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5" />
      <path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </svg>
  );
}
