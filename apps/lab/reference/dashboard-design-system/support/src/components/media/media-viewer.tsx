"use client";

/**
 * @file Media viewer: reusable full-screen dialog for one image, video or audio file
 * @description Images get zoom and pan with loading and error states. A document (`other`) is never
 * embedded (no PDF `<object>` / `<iframe>`, docs/27): it shows a rich fallback or a download. Files without a
 * source show the fallback too. Driven by props only; RTL-safe.
 *
 */

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  X,
  Download,
  ExternalLink,
  Pencil,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Loader2,
  FileWarning,
  Play,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";

export type MediaViewerType = "image" | "video" | "audio" | "other";

export interface MediaViewerProps {
  open: boolean;
  /** Media source (URL or object URL). Without it the fallback or no-preview state is shown. */
  src?: string;
  type: MediaViewerType;
  fileName: string;
  /** Description line under the name (e.g. "PDF · 1.5 MB"). */
  meta?: string;
  onClose: () => void;
  /** When passed, shows an "Edit" button (usually for images). */
  onEdit?: () => void;
  /** Custom download; otherwise the source opens in a new tab. */
  onDownload?: () => void;
  /** Rich fallback shown when there is no source (e.g. a mock document sheet). */
  fallback?: React.ReactNode;
  className?: string;
}

const MIN_SCALE = 1;
const MAX_SCALE = 5;

export function MediaViewer({
  open,
  src,
  type,
  fileName,
  meta,
  onClose,
  onEdit,
  onDownload,
  fallback,
  className,
}: MediaViewerProps) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();

  const [scale, setScale] = React.useState(1);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  const [status, setStatus] = React.useState<"loading" | "ready" | "error">("loading");
  const dragging = React.useRef<{ x: number; y: number } | null>(null);

  const isImage = type === "image" && Boolean(src);
  const isVideo = type === "video" && Boolean(src);
  const isAudio = type === "audio" && Boolean(src);
  // Only images have explicit loading and error states.
  const needsLoad = isImage;

  const resetView = React.useCallback(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, []);

  // Reset the view and loading state when the dialog opens or the source changes
  React.useEffect(() => {
    if (!open) return;
    resetView();
    setStatus(needsLoad ? "loading" : "ready");
  }, [open, src, needsLoad, resetView]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (isImage && (e.key === "+" || e.key === "=")) zoom(0.4);
      else if (isImage && e.key === "-") zoom(-0.4);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- zoom is recreated each render and only calls setState
  }, [open, isImage, onClose]);

  const clamp = (v: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));
  const zoom = (delta: number) =>
    setScale((s) => {
      const next = clamp(s + delta);
      if (next === 1) setPos({ x: 0, y: 0 });
      return next;
    });

  const onWheel = (e: React.WheelEvent) => {
    if (!isImage) return;
    e.preventDefault();
    zoom(e.deltaY > 0 ? -0.3 : 0.3);
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (scale <= 1) return;
    dragging.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    setPos({ x: e.clientX - dragging.current.x, y: e.clientY - dragging.current.y });
  };
  const onPointerUp = () => {
    dragging.current = null;
  };

  const download = () => {
    if (onDownload) onDownload();
    else if (src) window.open(src, "_blank", "noopener,noreferrer");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex max-w-5xl flex-col gap-0 overflow-hidden border-0 bg-black p-0 text-white sm:max-w-5xl",
          className,
        )}
      >
        <DialogTitle className="sr-only">
          {t("media.viewer.title")} — {fileName}
        </DialogTitle>

        {/* Header: file name and tools */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-13 font-semibold text-white" title={fileName}>
              {fileName}
            </p>
            {meta && <p className="truncate text-11 text-white/50">{meta}</p>}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {isImage && status === "ready" && (
              <>
                <ToolBtn
                  label={t("media.viewer.zoomOut")}
                  onClick={() => zoom(-0.4)}
                  disabled={scale <= MIN_SCALE}
                >
                  <ZoomOut className="size-4" />
                </ToolBtn>
                <span className="min-w-11 text-center text-12 tabular-nums text-white/70">
                  {Math.round(scale * 100).toLocaleString("en-US")}%
                </span>
                <ToolBtn
                  label={t("media.viewer.zoomIn")}
                  onClick={() => zoom(0.4)}
                  disabled={scale >= MAX_SCALE}
                >
                  <ZoomIn className="size-4" />
                </ToolBtn>
                <ToolBtn label={t("media.viewer.reset")} onClick={resetView} disabled={scale === 1}>
                  <RotateCcw className="size-4 rtl:-scale-x-100" />
                </ToolBtn>
                <span className="mx-1 h-5 w-px bg-white/20" />
              </>
            )}
            {onEdit && (
              <ToolBtn label={t("media.viewer.edit")} onClick={onEdit}>
                <Pencil className="size-4" />
              </ToolBtn>
            )}
            {src && (
              <ToolBtn
                label={t("media.viewer.openTab")}
                onClick={() => window.open(src, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="size-4" />
              </ToolBtn>
            )}
            <ToolBtn label={t("media.viewer.download")} onClick={download}>
              <Download className="size-4" />
            </ToolBtn>
            <span className="mx-1 h-5 w-px bg-white/20" />
            <ToolBtn label={t("media.viewer.close")} onClick={onClose}>
              <X className="size-4" />
            </ToolBtn>
          </div>
        </div>

        {/* Stage */}
        <div
          className="relative flex h-[74vh] items-center justify-center overflow-hidden bg-black"
          onWheel={onWheel}
        >
          {/* Loading */}
          {needsLoad && status === "loading" && (
            <div className="absolute inset-0 z-10 grid place-content-center">
              <Loader2 className="size-8 animate-spin text-white/50" />
            </div>
          )}

          {/* Error */}
          {needsLoad && status === "error" && (
            <div className="flex flex-col items-center gap-3 px-6 text-center">
              <span className="grid size-16 place-content-center rounded-2xl bg-white/5 text-accent-amber">
                <FileWarning className="size-8" />
              </span>
              <p className="text-sm font-semibold text-white">{t("media.viewer.loadError")}</p>
              <p className="max-w-xs text-12 text-white/50">{t("media.viewer.loadErrorHint")}</p>
              <div className="mt-1 flex gap-2">
                {src && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => window.open(src, "_blank", "noopener,noreferrer")}
                  >
                    <ExternalLink className="size-3.5" /> {t("media.viewer.openTab")}
                  </Button>
                )}
                <Button size="sm" onClick={download}>
                  <Download className="size-3.5" /> {t("media.viewer.download")}
                </Button>
              </div>
            </div>
          )}

          {/* Image */}
          {isImage && status !== "error" && (
            <AnimatePresence initial={false}>
              <motion.img
                src={src}
                alt={fileName}
                draggable={false}
                onLoad={() => setStatus("ready")}
                onError={() => setStatus("error")}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerLeave={onPointerUp}
                onDoubleClick={() => (scale > 1 ? resetView() : zoom(1))}
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: status === "ready" ? 1 : 0 }}
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
                  cursor: scale > 1 ? (dragging.current ? "grabbing" : "grab") : "zoom-in",
                }}
                className="max-h-full max-w-full touch-none object-contain transition-transform duration-75 will-change-transform"
              />
            </AnimatePresence>
          )}

          {/* Video */}
          {isVideo && <video src={src} controls autoPlay className="max-h-full max-w-full" />}

          {/* Audio */}
          {isAudio && (
            <div className="flex flex-col items-center gap-4">
              <span className="grid size-24 place-content-center rounded-3xl bg-white/5 text-white/70">
                <Play className="size-10" />
              </span>
              <audio src={src} controls autoPlay className="w-72" />
            </div>
          )}

          {/* Rich fallback or no preview (files without a source) */}
          {!isImage && !isVideo && !isAudio && (
            <div className="flex max-h-full w-full items-center justify-center overflow-auto p-6">
              {fallback ?? (
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="grid size-16 place-content-center rounded-2xl bg-white/5 text-white/50">
                    <FileWarning className="size-8" />
                  </span>
                  <p className="text-sm font-semibold text-white">{t("media.viewer.noPreview")}</p>
                  <Button size="sm" onClick={download}>
                    <Download className="size-3.5" /> {t("media.viewer.download")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ToolBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="size-9 text-white hover:bg-white/15 hover:text-white disabled:opacity-30"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}
