"use client";

import { track } from "@vercel/analytics";
import { useState } from "react";

/**
 * Share this page: the main way a seat or a by-election travels, and how most
 * readers of a local page arrive (a link in a family or street WhatsApp).
 *
 * The full row leads with WhatsApp, dark, because that is where a local link
 * travels; then X and Facebook as small logos, and Copy link (George, 12 Dec
 * 2026: "WhatsApp is the primary one", logos, no Instagram). On a phone the
 * phone's own share sheet stands in for X, Facebook and Copy link, as it
 * already lists the reader's apps. The compact button over a photograph is
 * the share sheet on a phone and Copy link on a computer.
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
  whatsappText,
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
  /** A friendlier line for WhatsApp, sent under the link (George, 12 Dec 2026:
   *  "Our local election results are in 👀"). Otherwise `text`, then the link. */
  whatsappText?: string;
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

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    whatsappText ? `${url}\n\n${whatsappText}` : message,
  )}`;
  const networks = [
    {
      name: "X",
      href: `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      icon: <XLogo />,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      icon: <FacebookLogo />,
    },
  ];

  const primary = dark ? "pill-light" : "pill-ink";
  const secondary = dark ? "pill-ghost" : "pill-outline";

  /* `!` because .pill sets its own display, and unlayered CSS beats
     Tailwind's utilities. */
  if (compact) {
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
          className={`pill ${primary} pill-sm gap-2 [@media(pointer:coarse)]:hidden!`}
        >
          <LinkIcon />
          {copied ? "Link copied" : "Copy link to share"}
        </button>
      </div>
    );
  }

  const round = `tap inline-flex h-11 w-11 items-center justify-center rounded-full ${
    dark
      ? "text-white shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.9)] hover:bg-white/10"
      : "text-ink shadow-[inset_0_0_0_1.5px_var(--ink)] hover:bg-ink hover:text-[color:var(--paper-raised)]"
  }`;

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => track("Share", { kind, via: "WhatsApp" })}
        className={`pill ${primary} pill-sm gap-2`}
      >
        <WhatsAppLogo />
        WhatsApp
      </a>
      {/* A phone: its own share sheet, which already lists the reader's apps. */}
      <button
        type="button"
        onClick={share}
        className={`pill ${secondary} pill-sm hidden! gap-2 [@media(pointer:coarse)]:inline-flex!`}
      >
        <ShareIcon />
        More
      </button>
      {networks.map((network) => (
        <a
          key={network.name}
          href={network.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${network.name}`}
          title={`Share on ${network.name}`}
          onClick={() => track("Share", { kind, via: network.name })}
          className={`${round} [@media(pointer:coarse)]:hidden!`}
        >
          {network.icon}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        aria-label={copied ? "Link copied" : "Copy link"}
        title="Copy link"
        className={`${copied ? `pill ${secondary} pill-sm gap-2` : round} [@media(pointer:coarse)]:hidden!`}
      >
        <LinkIcon />
        {copied ? "Link copied" : null}
      </button>
    </div>
  );
}

/* The networks' own logos, as their brand guides allow on a share button. */
function WhatsAppLogo() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function FacebookLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" />
    </svg>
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
