"use client";

/**
 * @file Design-system category registry for date and media fields: dates, files, colour and rating
 *
 */

import { CalendarDays, CalendarRange, ImagePlus, Palette, Star } from "lucide-react";

import type { DsCategory } from "../types";

import { DateGregorianDemo, DateHijriDemo, DateRangeDemo } from "./date-fields";
import { FileAvatarDemo, FileGalleryDemo, FileSingleDemo } from "./file-fields";
import { ColorPresetsDemo, RatingBasicDemo } from "./color-rating-fields";
import { DateMediaComposite } from "./date-media-composite";

export const dateMediaCategory: DsCategory = {
  slug: "date-media",
  navKey: "dsDateMedia",
  description: "dsDateMedia.description",
  icon: ImagePlus,
  Composite: DateMediaComposite,
  compositeDescription: "dsDateMedia.compositeDescription",
  components: [
    {
      slug: "date-field",
      name: "DateField",
      title: "dsDateMedia.components.dateField.title",
      description: "dsDateMedia.components.dateField.description",
      icon: CalendarDays,
      variants: [
        {
          title: "dsDateMedia.components.dateField.variants.hijri.title",
          description: "dsDateMedia.components.dateField.variants.hijri.description",
          Demo: DateHijriDemo,
        },
        {
          title: "dsDateMedia.components.dateField.variants.gregorian.title",
          description: "dsDateMedia.components.dateField.variants.gregorian.description",
          Demo: DateGregorianDemo,
        },
      ],
    },
    {
      slug: "date-range-field",
      name: "DateRangeField",
      title: "dsDateMedia.components.dateRangeField.title",
      description: "dsDateMedia.components.dateRangeField.description",
      icon: CalendarRange,
      variants: [
        {
          title: "dsDateMedia.components.dateRangeField.variants.basic.title",
          description: "dsDateMedia.components.dateRangeField.variants.basic.description",
          Demo: DateRangeDemo,
        },
      ],
    },
    {
      slug: "file-field",
      name: "FileField",
      title: "dsDateMedia.components.fileField.title",
      description: "dsDateMedia.components.fileField.description",
      icon: ImagePlus,
      variants: [
        {
          title: "dsDateMedia.components.fileField.variants.gallery.title",
          description: "dsDateMedia.components.fileField.variants.gallery.description",
          Demo: FileGalleryDemo,
        },
        {
          title: "dsDateMedia.components.fileField.variants.single.title",
          description: "dsDateMedia.components.fileField.variants.single.description",
          Demo: FileSingleDemo,
        },
        {
          title: "dsDateMedia.components.fileField.variants.avatar.title",
          description: "dsDateMedia.components.fileField.variants.avatar.description",
          Demo: FileAvatarDemo,
        },
      ],
    },
    {
      slug: "color-field",
      name: "ColorField",
      title: "dsDateMedia.components.colorField.title",
      description: "dsDateMedia.components.colorField.description",
      icon: Palette,
      variants: [
        {
          title: "dsDateMedia.components.colorField.variants.presets.title",
          description: "dsDateMedia.components.colorField.variants.presets.description",
          Demo: ColorPresetsDemo,
        },
      ],
    },
    {
      slug: "rating-field",
      name: "RatingField",
      title: "dsDateMedia.components.ratingField.title",
      description: "dsDateMedia.components.ratingField.description",
      icon: Star,
      variants: [
        {
          title: "dsDateMedia.components.ratingField.variants.basic.title",
          description: "dsDateMedia.components.ratingField.variants.basic.description",
          Demo: RatingBasicDemo,
        },
      ],
    },
  ],
};
