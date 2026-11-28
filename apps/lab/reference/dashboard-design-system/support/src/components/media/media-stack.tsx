"use client";

/**
 * @file Media stack table cell: overlapping thumbnails with a +N count badge and a video marker
 * @description Extracted from the ads page for reuse in projects and any other table. RTL-safe via
 * `rtl:space-x-reverse`.
 *
 */

import { Images, Video } from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";

/** Images shown before the badge; fixed at 2 to keep the table consistent */
const VISIBLE_COUNT = 2;

export interface MediaStackProps {
  /** Image URLs: the first 2 are stacked, the rest become a +N badge */
  images: string[];
  /** Shows the video marker on the count badge */
  hasVideo?: boolean;
  /** Item name used in the button's accessible label */
  label: string;
  /** Opens the image preview (lightbox) */
  onOpen: () => void;
}

export function MediaStack({ images, hasVideo, label, onOpen }: MediaStackProps) {
  const { t } = useTranslation();
  const imgs = images.slice(0, VISIBLE_COUNT);
  const extra = images.length - VISIBLE_COUNT; // The third image onward
  return (
    /* Fixed outer width (w-[5.5rem], about 88px) keeps the cell width equal across rows whatever the image count. */
    <div className="flex w-[5.5rem] shrink-0 items-center justify-start">
      <button
        type="button"
        onClick={onOpen}
        className="group/media flex items-center -space-x-2 rtl:space-x-reverse"
        aria-label={t("media.stack.viewImages", { label })}
      >
        {imgs.map((src, i) => (
          <img
            key={i}
            src={src}
            alt=""
            loading="lazy"
            className="size-9 rounded-lg border-2 border-background object-cover shadow-sm transition-transform group-hover/media:scale-105"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.visibility = "hidden";
            }}
          />
        ))}
        {/* Count badge: +N when there are extra images, otherwise the images icon */}
        <span className="relative flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-background bg-primary/10 text-11 font-bold text-primary shadow-sm transition-colors group-hover/media:bg-primary/20">
          {extra > 0 ? `+${extra}` : <Images className="size-4 text-muted-foreground" />}
          {hasVideo && (
            <span className="absolute -bottom-1 -end-1 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background">
              <Video className="size-2.5" />
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
