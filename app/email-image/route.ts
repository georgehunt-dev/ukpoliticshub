import sharp from "sharp";
import cropData from "@/data/generated/portrait-crops.json";
import { EMAIL_PICTURE, EMAIL_SHAPES, type EmailShape } from "@/lib/email-image";

/**
 * One of the site's own licensed pictures, cropped for an email
 * (lib/email-image.ts). It reads only files under /img on this site and makes
 * only the listed shapes, so it cannot be pointed at anyone else's picture.
 */

export const runtime = "nodejs";

type Crop = { x: number; y: number; w: number; h: number };
const faces = cropData.crops as Record<string, Crop>;

const clamp = (n: number, low: number, high: number) => Math.min(Math.max(n, low), high);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const file = searchParams.get("file") ?? "";
  const shape = searchParams.get("shape") ?? "";
  if (!EMAIL_PICTURE.test(file) || !Object.hasOwn(EMAIL_SHAPES, shape)) return new Response("Not found", { status: 404 });

  const source = await fetch(new URL(file, origin));
  if (!source.ok) return new Response("Not found", { status: 404 });
  const picture = sharp(Buffer.from(await source.arrayBuffer()));
  const { width: W = 0, height: H = 0 } = await picture.metadata();
  if (!W || !H) return new Response("Not found", { status: 404 });

  const size = EMAIL_SHAPES[shape as EmailShape];
  const ratio = size.width / size.height;
  let width = Math.min(W, H * ratio);
  const at = /^(\d{1,3})-(\d{1,3})$/.exec(searchParams.get("at") ?? "");
  const [x, y] = at ? [clamp(+at[1], 0, 100) / 100, clamp(+at[2], 0, 100) / 100] : [0.5, 0.5];
  let left = (W - width) * x;
  let top = (H - width / ratio) * y;

  // A face is cropped as the site's round portraits are: the stored crop gives
  // the picture's size and offset as a percentage of the circle.
  const crop = shape === "face" ? faces[file.slice(file.lastIndexOf("/") + 1, -4)] : undefined;
  if (crop) {
    width = Math.min((W * 100) / crop.w, W, H);
    left = (-crop.x / crop.w) * W;
    top = (-crop.y / crop.h) * H;
  }
  const box = { width: Math.floor(width), height: Math.floor(width / ratio) };
  const out = await picture
    .extract({ ...box, left: Math.round(clamp(left, 0, W - box.width)), top: Math.round(clamp(top, 0, H - box.height)) })
    .resize(size.width, size.height)
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(out), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=86400, s-maxage=31536000, immutable",
      "X-Robots-Tag": "noindex",
    },
  });
}
