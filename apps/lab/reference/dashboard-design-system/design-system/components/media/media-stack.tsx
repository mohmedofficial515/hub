"use client";

/**
 * @file Design-system demo: MediaStack photo stacks that open the ImageLightbox gallery
 *
 */

import * as React from "react";
import { ImageLightbox } from "@/components/media/image-lightbox";
import { MediaStack } from "@/components/media/media-stack";
import { useTranslation } from "@/lib/i18n/use-translation";
import { photo } from "./utils";
import { DEMO_PHOTO_GRADIENTS } from "../../data/demo-swatches";

export function MediaStackDemo() {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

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
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-8">
        <div className="text-center">
          <MediaStack
            images={localizedPhotos}
            hasVideo
            label={t("dsMediaDemos.property4Images")}
            onOpen={() => setOpen(true)}
          />
          <p className="mt-2 text-11 text-muted-foreground">
            {t("dsMediaDemos.fourImagesPlusVideo")}
          </p>
        </div>
        <div className="text-center">
          <MediaStack
            images={localizedPhotos.slice(0, 2)}
            label={t("dsMediaDemos.property2Images")}
            onOpen={() => setOpen(true)}
          />
          <p className="mt-2 text-11 text-muted-foreground">{t("dsMediaDemos.twoImages")}</p>
        </div>
      </div>
      <ImageLightbox
        images={localizedLightboxImages}
        index={0}
        open={open}
        onClose={() => setOpen(false)}
        onIndexChange={() => {}}
      />
    </div>
  );
}
