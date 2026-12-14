import { londonToday } from "@/lib/byelections";

const DAY = 86_400_000;

/**
 * The week an email covers, Monday to Sunday. It goes out on the Sunday
 * morning that ends the week, so the date on it and the stories in it are the
 * week the reader has just had (George, 14 Dec 2026).
 */
export function emailWeek(now: Date): { from: string; to: string; label: string } {
  const today = new Date(`${londonToday(now)}T12:00:00Z`);
  const monday = new Date(today.getTime() - ((today.getUTCDay() + 6) % 7) * DAY);
  const sunday = new Date(monday.getTime() + 6 * DAY);
  const say = (date: Date, month: "long" | "short") => date.toLocaleDateString("en-GB", { day: "numeric", month, timeZone: "UTC" });
  return {
    from: monday.toISOString().slice(0, 10),
    to: sunday.toISOString().slice(0, 10),
    label: monday.getUTCMonth() === sunday.getUTCMonth() ? `${monday.getUTCDate()} to ${say(sunday, "long")}` : `${say(monday, "short")} to ${say(sunday, "short")}`,
  };
}
