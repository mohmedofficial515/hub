"use client";

/**
 * @file Design-system category registry for media: media stack, lightbox, image editor and viewer
 *
 */

import { Images, Maximize2, MonitorPlay, Wand2 } from "lucide-react";
import type { DsCategory } from "../types";

import { MediaComposite } from "./composite";
import { MediaStackDemo } from "./media-stack";
import { LightboxDemo } from "./lightbox";
import { EditorDemo, ViewerDemo } from "./document-viewer";

export const mediaCategory: DsCategory = {
  slug: "media",
  navKey: "dsMedia",
  description: "dsMedia.description",
  icon: Images,
  Composite: MediaComposite,
  compositeDescription: "dsMedia.compositeDescription",
  components: [
    {
      slug: "media-stack",
      name: "MediaStack",
      title: "dsMedia.components.mediaStack.title",
      description: "dsMedia.components.mediaStack.description",
      icon: Images,
      variants: [
        {
          title: "dsMedia.components.mediaStack.variants.differentCounts.title",
          description: "dsMedia.components.mediaStack.variants.differentCounts.description",
          Demo: MediaStackDemo,
        },
      ],
    },
    {
      slug: "image-lightbox",
      name: "ImageLightbox",
      title: "dsMedia.components.imageLightbox.title",
      description: "dsMedia.components.imageLightbox.description",
      icon: Maximize2,
      variants: [
        {
          title: "dsMedia.components.imageLightbox.variants.gridOpensGallery.title",
          description: "dsMedia.components.imageLightbox.variants.gridOpensGallery.description",
          Demo: LightboxDemo,
        },
      ],
    },
    {
      slug: "image-editor",
      name: "ImageEditor",
      title: "dsMedia.components.imageEditor.title",
      description: "dsMedia.components.imageEditor.description",
      icon: Wand2,
      variants: [
        {
          title: "dsMedia.components.imageEditor.variants.openEditor.title",
          description: "dsMedia.components.imageEditor.variants.openEditor.description",
          Demo: EditorDemo,
        },
      ],
    },
    {
      slug: "media-viewer",
      name: "MediaViewer",
      title: "dsMedia.components.mediaViewer.title",
      description: "dsMedia.components.mediaViewer.description",
      icon: MonitorPlay,
      variants: [
        {
          title: "dsMedia.components.mediaViewer.variants.multipleTypes.title",
          description: "dsMedia.components.mediaViewer.variants.multipleTypes.description",
          Demo: ViewerDemo,
        },
      ],
    },
  ],
};
