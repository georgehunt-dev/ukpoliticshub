/**
 * Postcode to constituency, resolved in the reader's browser.
 *
 * A postcode is personal enough that it never reaches our server: it goes
 * straight to postcodes.io (which publishes the ONS lookup), and only the
 * constituency name that comes back is used from there. This is the same
 * pattern and the same lookup as the Your Area box in SeatSearch.tsx.
 */

/** Deliberately loose: real validation is postcodes.io saying yes or no. */
const POSTCODE = "[a-z]{1,2}\\d[a-z\\d]?\\s*\\d[a-z]{2}";

/** The whole entry is a postcode. */
export const LOOKS_LIKE_POSTCODE = new RegExp(`^${POSTCODE}$`, "i");

/** A postcode somewhere in a sentence, as in "who is my MP, M1 1AE". */
const POSTCODE_IN_TEXT = new RegExp(`\\b${POSTCODE}\\b`, "i");

/** The postcode in a question, tidied to "SW1A 1AA", or null if there is none. */
export function postcodeIn(text: string): string | null {
  const found = text.match(POSTCODE_IN_TEXT)?.[0];
  if (!found) return null;
  const compact = found.replace(/\s+/g, "").toUpperCase();
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

/**
 * The 2024 Westminster constituency a postcode sits in, or null where
 * postcodes.io does not know the postcode. Throws if the service cannot be
 * reached, so the caller can tell "no such postcode" from "try again later".
 */
export async function constituencyForPostcode(postcode: string): Promise<string | null> {
  const response = await fetch(
    `https://api.postcodes.io/postcodes/${encodeURIComponent(postcode.replace(/\s+/g, ""))}`
  );
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`postcodes.io answered ${response.status}`);
  const body = await response.json();
  const seat: unknown = body?.result?.parliamentary_constituency_2024;
  return typeof seat === "string" && seat ? seat : null;
}
