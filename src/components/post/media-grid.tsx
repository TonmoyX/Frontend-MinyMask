"use client";

import { useEffect, useRef, useState } from "react";
import { MEDIA_MAX_H, VideoPlayer } from "@/components/common/video-player";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { Media } from "@/lib/types";
import { PostVoice } from "./voice-post";

/** A photo in a 2–4 grid: fills its tile. */
function TileImage({ src, onOpen }: { src: string; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="absolute inset-0 overflow-hidden bg-zinc-100 dark:bg-zinc-900">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" className="size-full object-cover" />
    </button>
  );
}

/** Filling the width may trim at most this much of a photo's height; taller ones are shown whole. */
const MAX_TRIM = 0.25;

/**
 * One photo, full width, in its own shape — but never taller than MEDIA_MAX_H, so the whole post fits on screen (like
 * the Facebook feed). A photo slightly too tall is trimmed top and bottom; a much taller one is shown whole on a
 * blurred copy of itself. Tap opens the full photo.
 */
function SingleImage({ media, alt = "", onOpen }: { media: Media; alt?: string; onOpen: () => void }) {
  const src = media.md ?? media.url;
  const box = useRef<HTMLButtonElement>(null);
  // Newer uploads come with their size, so the box has its shape before the photo loads
  const [ratio, setRatio] = useState(media.w && media.h ? media.h / media.w : null); // height / width
  const [whole, setWhole] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el || !ratio) return;
    const ro = new ResizeObserver(() => {
      const full = el.clientWidth * ratio; // height it would need at this width
      setWhole(el.clientHeight < full * (1 - MAX_TRIM) || el.clientHeight > full + 1);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio]);
  const measure = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth) setRatio(img.naturalHeight / img.naturalWidth);
  };
  return (
    <button
      ref={box}
      type="button"
      onClick={onOpen}
      style={{ aspectRatio: ratio ? 1 / ratio : 4 / 3 }}
      className={cn("relative block min-h-[160px] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900", MEDIA_MAX_H)}
    >
      {whole && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-2xl saturate-150 dark:opacity-45" />
          <span className="absolute inset-0 bg-white/30 dark:bg-black/30" aria-hidden />
        </>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={measure} src={src} alt={alt} loading="lazy" onLoad={(e) => measure(e.currentTarget)} className={cn("absolute inset-0 size-full", whole ? "object-contain" : "object-cover")} />
    </button>
  );
}

/**
 * Post media.
 *  bleed → full card width with no rounded corners/border (feed & post page)
 *  default → inset, rounded (embedded previews)
 */
export function MediaGrid({ media: all, bleed = false, alt }: { media: Media[]; bleed?: boolean; alt?: string }) {
  const [open, setOpen] = useState<Media | null>(null);
  if (!all.length) return null;
  // A voice note sits above the photos and videos, never in their grid
  const voices = all.filter((m) => m.type === "audio");
  const media = all.filter((m) => m.type !== "audio");
  const notes = voices.map((m) => <PostVoice key={m.url} media={m} className={cn(bleed ? "mx-4" : "m-3", bleed && media.length > 0 && "mb-3")} />);
  if (!media.length) return <>{notes}</>;
  const n = media.length;
  const shown = media.slice(0, 4);
  return (
    <>
      {notes}
      <div className={cn("grid gap-0.5 overflow-hidden", n === 1 ? "grid-cols-1" : "grid-cols-2", bleed ? "border-y border-black/[0.04] dark:border-white/[0.04]" : "mt-3 rounded-xl border")}>
        {shown.map((m, i) => (
          <div
            key={m.url}
            // 3–4 photos stack in two rows: flatter tiles on wide cards keep the whole grid about as tall as one photo
            className={cn("relative", n === 1 ? "@container" : n === 2 ? "aspect-square" : "aspect-square sm:aspect-[4/3]", n === 3 && i === 0 && "row-span-2 aspect-auto sm:aspect-auto")}
          >
            {m.type === "video" ? (
              <VideoPlayer src={m.url} sd={m.sd} poster={m.poster} fill={n > 1} className={cn("bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900", n > 1 && "size-full")} />
            ) : n === 1 ? (
              <SingleImage media={m} alt={alt} onOpen={() => setOpen(m)} />
            ) : (
              <TileImage src={m.md ?? m.url} onOpen={() => setOpen(m)} />
            )}
            {i === 3 && n > 4 && (
              <button type="button" onClick={() => setOpen(m)} className="absolute inset-0 grid place-items-center bg-black/55 text-3xl font-bold text-white">
                +{n - 4}
              </button>
            )}
          </div>
        ))}
      </div>
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-w-5xl border-0 bg-transparent p-0 shadow-none sm:max-w-5xl" showCloseButton>
          <DialogTitle className="sr-only">Image preview</DialogTitle>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {open && <img src={open.url} alt="" className="max-h-[85vh] w-full rounded-lg object-contain" />}
        </DialogContent>
      </Dialog>
    </>
  );
}
