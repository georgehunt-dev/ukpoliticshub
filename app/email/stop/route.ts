import { accounts, validStop } from "@/lib/weekly-list";
import { FAINT, INK, PAPER, SANS, SERIF, SUNK, url } from "@/lib/welcome-email";

/**
 * Stops the weekly email from the link in it, without signing in.
 *
 * Opening the link only shows a button: mail scanners open every link in an
 * email, and would otherwise stop it for people who never asked. Pressing the
 * button posts here, and so does the Stop button Gmail and Apple Mail put
 * beside the sender's name (RFC 8058).
 */

export const runtime = "nodejs";

function page(title: string, body: string, status = 200) {
  return new Response(
    `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · ukpoliticshub</title></head>
<body style="margin:0;background:${SUNK};color:${INK}"><main style="max-width:440px;margin:12vh auto 0;padding:0 20px"><div style="background:${PAPER};border-radius:24px;padding:34px 30px">
<h1 style="font:700 30px/1.15 ${SERIF};margin:0 0 12px">${title}</h1>${body}
<p style="font:400 14px/1.5 ${SANS};color:${FAINT};margin:22px 0 0"><a href="${url("/")}" style="color:${FAINT}">ukpoliticshub.com</a></p></div></main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } }
  );
}

const line = (text: string) => `<p style="font:400 17px/1.55 ${SANS};margin:0 0 20px">${text}</p>`;
const settings = `<a href="${url("/you#settings")}" style="color:${INK}">your profile</a>`;

function reader(request: Request): string | null {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("u") ?? "";
  return validStop(id, searchParams.get("k") ?? "") ? id : null;
}

const broken = () => page("That link didn’t work", line(`It may have been cut short. You can stop the weekly email in ${settings} instead.`), 400);

export function GET(request: Request) {
  if (!reader(request)) return broken();
  return page(
    "Stop the weekly email?",
    `${line("You won’t get it again unless you switch it back on. Your account stays as it is.")}<form method="post"><button style="display:block;width:100%;background:${INK};color:#fff;border:0;border-radius:99px;padding:16px;font:700 16px ${SANS};cursor:pointer">Stop the weekly email</button></form>`
  );
}

export async function POST(request: Request) {
  const id = reader(request);
  if (!id) return broken();
  const saved = await accounts()?.note(id, { weekly: { on: false, at: new Date().toISOString() } });
  return saved
    ? page("That’s stopped", line(`You won’t get the weekly email again. Changed your mind? Switch it back on in ${settings}.`))
    : page("We couldn’t stop it just now", line(`Try again in a minute, or switch it off in ${settings}.`), 502);
}
