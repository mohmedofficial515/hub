"use client";

/**
 * @file Design-system demo: ImageEditor opened from a button, and MediaViewer for images and documents
 *
 */

import * as React from "react";
import { FileText, Maximize2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageEditor } from "@/components/media/image-editor";
import { MediaViewer } from "@/components/media/media-viewer";
import { useTranslation } from "@/lib/i18n/use-translation";
import { photo } from "./utils";
import { DEMO_PHOTO_GRADIENTS } from "../../data/demo-swatches";

export function EditorDemo() {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [caption, setCaption] = React.useState<string | null>(null);

  const localizedPhoto = photo(t("dsMediaDemos.facade"), ...DEMO_PHOTO_GRADIENTS.facade);

  return (
    <div className="flex flex-col items-center gap-3">
      <Button onClick={() => setOpen(true)} className="gap-2">
        <Pencil className="size-4" /> {t("dsMediaDemos.openImageEditor")}
      </Button>
      {caption !== null && (
        <p className="rounded-lg border border-dashed border-primary/30 bg-primary/[0.03] px-3 py-1.5 text-12 text-muted-foreground">
          {t("dsMediaDemos.lastSavedCaption")}{" "}
          <span className="font-semibold text-foreground">{caption || "—"}</span>
        </p>
      )}
      <p className="text-12 text-muted-foreground">{t("dsMediaDemos.drawCommentsArrows")}</p>
      <ImageEditor
        open={open}
        src={localizedPhoto}
        fileName="villa-front.jpg"
        initialCaption={t("dsMediaDemos.villaFacade")}
        onClose={() => setOpen(false)}
        onSave={(result) => {
          setCaption(result.caption ?? "");
          setOpen(false);
        }}
      />
    </div>
  );
}

export function ViewerDemo() {
  const { t } = useTranslation();
  const [mode, setMode] = React.useState<"image" | "other" | null>(null);

  const localizedPhoto = photo(t("dsMediaDemos.facade"), ...DEMO_PHOTO_GRADIENTS.facade);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={() => setMode("image")} className="gap-2">
          <Maximize2 className="size-4" /> {t("dsMediaDemos.imageZoomDrag")}
        </Button>
        <Button variant="outline" onClick={() => setMode("other")} className="gap-2">
          <FileText className="size-4" /> {t("dsMediaDemos.documentRichFallback")}
        </Button>
      </div>
      <p className="text-12 text-muted-foreground">{t("dsMediaDemos.unifiedFullscreenViewer")}</p>
      {mode === "image" && (
        <MediaViewer
          open
          type="image"
          src={localizedPhoto}
          fileName="villa-front.jpg"
          meta={t("dsMediaDemos.image34MB")}
          onEdit={() => {}}
          onClose={() => setMode(null)}
        />
      )}
      {mode === "other" && (
        <MediaViewer
          open
          type="other"
          fileName={t("dsMediaDemos.salesContractPdf")}
          meta={t("dsMediaDemos.pdf15MB")}
          onClose={() => setMode(null)}
          fallback={
            <div className="mx-auto aspect-[1/1.3] w-52 rounded-md bg-white p-4 shadow-lg">
              <div className="mb-3 h-1.5 w-full rounded bg-accent-rose" />
              <div className="mb-1.5 h-2 w-3/4 rounded bg-black/80" />
              <div className="mb-3 h-1 w-1/3 rounded bg-accent-rose" />
              <div className="space-y-1.5">
                {[92, 80, 88, 60, 84].map((w, i) => (
                  <div
                    key={i}
                    className="h-1.5 rounded-full bg-black/10"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
            </div>
          }
        />
      )}
    </div>
  );
}
