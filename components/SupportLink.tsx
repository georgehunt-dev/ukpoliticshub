/**
 * The one place the support URL is written down.
 *
 * The ask is put next to the independence claim rather than in a corner on its
 * own, because the two are the same statement: no advertising, nothing sold,
 * and no money from any party is what lets "we will never be financially
 * affiliated with any UK political party" be a promise instead of a
 * preference. A reader who funds the site is the only constituency it has.
 */

export const SUPPORT_URL = "https://buymeacoffee.com/ukpoliticshub";

export default function SupportLink({
  /** "button" for the outlined pill, "quiet" to sit beside one. */
  variant = "button",
  children = "Buy us a coffee",
  className = "",
}: {
  variant?: "button" | "quiet";
  children?: React.ReactNode;
  className?: string;
}) {
  const base =
    variant === "button"
      ? "pill pill-outline shrink-0"
      : "link-underline shrink-0 text-[0.95rem] font-semibold text-ink-soft transition-colors hover:text-oxblood";

  return (
    <a
      href={SUPPORT_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${className}`.trim()}
    >
      {children}
    </a>
  );
}
