import { url } from "@/lib/welcome-email";

/**
 * Pictures for emails, cropped on the server.
 *
 * Email clients cannot be trusted to crop: classic Outlook ignores object-fit
 * and stretches the picture instead. So /email-image crops one of the site's
 * own licensed pictures to one of these shapes, at twice the size it is
 * shown, and the email asks for exactly that file.
 */
export const EMAIL_SHAPES = {
  /** The big story, across the card. */
  lead: { width: 1056, height: 540 },
  /** Beside the second and third stories. */
  side: { width: 440, height: 550 },
  /** A place: the reader's seat, or where a by-election is. */
  place: { width: 1056, height: 490 },
  /** A round portrait. */
  face: { width: 136, height: 136 },
  /** An MP on the front page, beside the words on a laptop. */
  portrait: { width: 400, height: 524 },
  /** The same MP across the page on a phone. */
  portraitWide: { width: 636, height: 648 },
} as const;

export type EmailShape = keyof typeof EMAIL_SHAPES;

/** Only the site's own photographs, by their exact folder and name. */
export const EMAIL_PICTURE = /^\/img\/(photos|people|seats|councils)\/[a-z0-9-]+\.jpg$/;

/** `position` is a CSS object-position, "50% 42%", as the photo library keeps it. */
export function emailImage(file: string, shape: EmailShape, position = "50% 50%"): string {
  return url(`/email-image?${new URLSearchParams({ file, shape, at: position.replace(/%/g, "").replace(" ", "-") })}`);
}
