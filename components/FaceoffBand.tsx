import Image from "next/image";
import Link from "next/link";

export type FaceoffSide = {
  name: string;
  leader: string;
  colour: string;
  /** The leader's portrait, rendered by the caller (Portrait is server-side). */
  face: React.ReactNode;
  /** The party's own page, when the name should link to it. */
  href?: string;
};

export type FaceoffPhoto = { file: string; alt: string; position: string; credit: string };

/**
 * Two parties set against each other: the leaders' faces meeting in the
 * middle of a dark band, the names running outward, "vs" between them.
 *
 * The band carries its own ground (a photograph of the issue, or plain ink
 * where there is none, as a page hero does), which is why it is one of the
 * few rounded blocks on an inner page. The party colour is a thin ring round
 * each face and nothing more: two big fields of party colour set side by side
 * would read as a contest staged by us.
 *
 * No hooks, so the comparison board (a client component) and the pairing
 * pages (server) share it.
 */
export default function FaceoffBand({
  left,
  right,
  photo,
  className = "",
}: {
  left: FaceoffSide | null;
  right: FaceoffSide | null;
  photo?: FaceoffPhoto;
  className?: string;
}) {
  return (
    <div className={`relative isolate overflow-hidden bg-ink text-white ${className}`}>
      {photo ? (
        <>
          <Image
            key={photo.file}
            src={photo.file}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 75vw, 100vw"
            className="swap-in object-cover"
            style={{ objectPosition: photo.position }}
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(8,16,32,0.55),rgba(8,16,32,0.72)_55%,rgba(8,16,32,0.9))]" />
        </>
      ) : null}

      <div className="relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 pb-7 pt-6 sm:gap-6 sm:px-8 sm:py-10 lg:py-12">
        <Side side={left} align="left" />
        <span aria-hidden className="font-display text-[1.5rem] italic text-white/70 sm:text-[2.4rem]">
          vs
        </span>
        <Side side={right} align="right" />
      </div>

      {photo ? (
        <p className="absolute bottom-2 right-3 text-[0.66rem] text-white/60 sm:right-5">Photo: {photo.credit}</p>
      ) : null}
    </div>
  );
}

function Side({ side, align }: { side: FaceoffSide | null; align: "left" | "right" }) {
  // Stacked, face over name, until there is room; then the faces meet in the
  // middle, the left party's on the inside (right) of its half, the right
  // party's on the inside (left) of its own.
  const row =
    align === "left"
      ? "flex-col items-center text-center xl:flex-row-reverse xl:justify-start xl:text-right"
      : "flex-col items-center text-center xl:flex-row xl:justify-start xl:text-left";

  if (!side) {
    return (
      <div className={`flex min-w-0 gap-3 sm:gap-4 xl:gap-6 ${row}`}>
        <span className="flex h-[82px] w-[82px] shrink-0 items-center justify-center rounded-full border-2 border-dashed border-white/40 font-display text-[1.6rem] text-white/60 sm:h-[122px] sm:w-[122px] 2xl:h-[186px] 2xl:w-[186px]">
          ?
        </span>
        <p className="text-[0.95rem] font-semibold text-white/75 sm:text-[1.05rem]">Pick a second party</p>
      </div>
    );
  }

  return (
    <div className={`flex min-w-0 gap-3 sm:gap-4 xl:gap-6 ${row}`}>
      <span
        className="shrink-0 rounded-full p-[3px] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]"
        style={{ backgroundColor: side.colour }}
      >
        <span className="block rounded-full bg-ink p-[2px]">{side.face}</span>
      </span>
      <div className="min-w-0">
        {side.href ? (
          <Link
            href={side.href}
            className="block font-display text-[1.35rem] font-bold leading-[1.02] tracking-[-0.01em] transition-opacity hover:opacity-80 sm:text-[2rem] xl:text-[2.2rem] 2xl:text-[2.9rem]"
          >
            {side.name}
          </Link>
        ) : (
          <p className="font-display text-[1.35rem] font-bold leading-[1.02] tracking-[-0.01em] sm:text-[2rem] xl:text-[2.2rem] 2xl:text-[2.9rem]">
            {side.name}
          </p>
        )}
        <p className="mt-1 text-[0.8rem] text-white/75 sm:mt-1.5 sm:text-[1rem]">{side.leader}</p>
      </div>
    </div>
  );
}
