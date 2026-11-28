"use client";

/**
 * @file Design-system category registry for surfaces: card, page header, separator and tabs
 *
 */

import { LayoutPanelTop, PanelTop, Rows2, SeparatorHorizontal, SquareStack } from "lucide-react";
import type { DsCategory } from "../types";

import { SurfacesComposite } from "./composite";
import { CardBasicDemo, CardSparkDemo } from "./card-demos";
import { SeparatorDemo, TabsDefaultDemo, TabsLineDemo } from "./separator-tabs";
import { PageHeaderDemo, PageHeaderPlainDemo } from "./page-header";

export const surfacesCategory: DsCategory = {
  slug: "surfaces",
  navKey: "dsSurfaces",
  description: "dsSurfaces.description",
  icon: LayoutPanelTop,
  Composite: SurfacesComposite,
  compositeDescription: "dsSurfaces.compositeDescription",
  components: [
    {
      slug: "card",
      name: "Card",
      title: "dsSurfaces.components.card.title",
      description: "dsSurfaces.components.card.description",
      icon: SquareStack,
      variants: [
        {
          title: "dsSurfaces.components.card.variants.basicAndAction.title",
          description: "dsSurfaces.components.card.variants.basicAndAction.description",
          Demo: CardBasicDemo,
          full: true,
        },
        {
          title: "dsSurfaces.components.card.variants.spark.title",
          description: "dsSurfaces.components.card.variants.spark.description",
          Demo: CardSparkDemo,
        },
      ],
    },
    {
      slug: "separator",
      name: "Separator",
      title: "dsSurfaces.components.separator.title",
      description: "dsSurfaces.components.separator.description",
      icon: SeparatorHorizontal,
      variants: [
        {
          title: "dsSurfaces.components.separator.variants.horizontalVertical.title",
          description: "dsSurfaces.components.separator.variants.horizontalVertical.description",
          Demo: SeparatorDemo,
        },
      ],
    },
    {
      slug: "tabs",
      name: "Tabs",
      title: "dsSurfaces.components.tabs.title",
      description: "dsSurfaces.components.tabs.description",
      icon: Rows2,
      variants: [
        {
          title: "dsSurfaces.components.tabs.variants.filled.title",
          description: "dsSurfaces.components.tabs.variants.filled.description",
          Demo: TabsDefaultDemo,
        },
        {
          title: "dsSurfaces.components.tabs.variants.line.title",
          description: "dsSurfaces.components.tabs.variants.line.description",
          Demo: TabsLineDemo,
        },
      ],
    },
    {
      slug: "page-header",
      name: "PageHeader",
      title: "dsSurfaces.components.pageHeader.title",
      description: "dsSurfaces.components.pageHeader.description",
      icon: PanelTop,
      variants: [
        {
          title: "dsSurfaces.components.pageHeader.variants.withActions.title",
          description: "dsSurfaces.components.pageHeader.variants.withActions.description",
          Demo: PageHeaderDemo,
          full: true,
        },
        {
          title: "dsSurfaces.components.pageHeader.variants.withoutActions.title",
          description: "dsSurfaces.components.pageHeader.variants.withoutActions.description",
          Demo: PageHeaderPlainDemo,
          full: true,
        },
      ],
    },
  ],
};
