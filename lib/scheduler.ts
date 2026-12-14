import { timingSafeEqual } from "node:crypto";

/** Constant-time compare, so an endpoint can't be probed byte by byte. */
export function matches(provided: string, expected: string | undefined): boolean {
  if (!expected) return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Two callers, two secrets: our own scheduler sends REVALIDATE_SECRET, while
 * Vercel Cron sends CRON_SECRET. Either will do, so both work unchanged.
 */
export function fromScheduler(provided: string): boolean {
  return Boolean(provided) && (matches(provided, process.env.REVALIDATE_SECRET) || matches(provided, process.env.CRON_SECRET));
}

export function bearer(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}
