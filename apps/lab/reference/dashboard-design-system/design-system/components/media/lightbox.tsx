"use client";

/**
 * @file Design-system demo: ImageLightbox gallery over generated sample property photos
 *
 */

import * as React from "react";
import { ImageLightbox } from "@/components/media/image-lightbox";
import { useTranslation } from "@/lib/i18n/use-translation";
import { photo } from "./utils";
import { DEMO_PHOTO_GRADIENTS } from "../../data/demo-swatches";

export function LightboxDemo() {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [index, setIndex] = React.useState(0);

  const localizedPhotos = [
    photo(t("dsMediaDemos.facade"), ...DEMO_PHOTO_GRADIENTS.facade),
    photo(t("dsMediaDemos.lounge"), ...DEMO_PHOTO_GRADIENTS.lounge),
    photo(t("dsMediaDemos.kitchen"), ...DEMO_PHOTO_GRADIENTS.kitchen),
    photo(t("dsMediaDemos.pool"), ...DEMO_PHOTO_GRADIENTS.pool),
  ];

  const localizedLightboxImages = [
    {
      src: localizedPhotos[0],
      alt: t("dsMediaDemos.facade"),
      caption: t("dsMediaDemos.villaFrontFacade"),
    },
    {
      src: localizedPhotos[1],
      alt: t("dsMediaDemos.lounge"),
      caption: t("dsMediaDemos.mainLounge"),
    },
    {
      src: localizedPhotos[2],
      alt: t("dsMediaDemos.kitchen"),
      caption: t("dsMediaDemos.equippedKitchen"),
    },
    {
      src: localizedPhotos[3],
      alt: t("dsMediaDemos.pool"),
      caption: t("dsMediaDemos.outdoorPool"),
    },
  ];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="grid grid-cols-4 gap-2">
        {localizedPhotos.map((src, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setIndex(i);
              setOpen(true);
            }}
            className="overflow-hidden rounded-lg border border-border/60 outline-none transition-transform hover:scale-105 focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <img src={src} alt={localizedLightboxImages[i].alt} className="size-20 object-cover" />
          </button>
        ))}
      </div>
      <p className="text-12 text-muted-foreground">{t("dsMediaDemos.clickImageToZoom")}</p>
      <ImageLightbox
        images={localizedLightboxImages}
        index={index}
        open={open}
        onClose={() => setOpen(false)}
        onIndexChange={setIndex}
      />
    </div>
  );
}
