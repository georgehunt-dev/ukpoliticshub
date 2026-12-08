/**
 * The mark for the search that answers in sentences: a four-pointed star and
 * a smaller one beside it. Wherever a box can answer a question, it carries
 * this, so a reader knows it is more than a list of links.
 */
export default function Sparkle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M11 1.5l2.05 6.45L19.5 10l-6.45 2.05L11 18.5l-2.05-6.45L2.5 10l6.45-2.05z" />
      <path d="M18.7 13.6l.86 2.72 2.72.86-2.72.86-.86 2.72-.86-2.72-2.72-.86 2.72-.86z" opacity="0.5" />
    </svg>
  );
}
