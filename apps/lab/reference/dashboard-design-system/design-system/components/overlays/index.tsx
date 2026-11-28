"use client";

/**
 * @file Design-system category registry for overlays: dialog, drawer, popover, hover card and more
 *
 */

import {
  Layers,
  MousePointerClick,
  PanelBottom,
  Search,
  SquareArrowOutUpRight,
  User,
} from "lucide-react";
import type { DsCategory } from "../types";

import { OverlaysComposite } from "./composite";
import { DialogDemo, DrawerDemo } from "./dialog-drawer";
import { HoverCardDemo, PopoverDemo, TooltipDemo } from "./popover-hover-tooltip";
import { CommandDemo } from "./command-palette";

export const overlaysCategory: DsCategory = {
  slug: "overlays",
  navKey: "dsOverlays",
  description: "dsOverlays.description",
  icon: Layers,
  Composite: OverlaysComposite,
  compositeDescription: "dsOverlays.compositeDescription",
  components: [
    {
      slug: "dialog",
      name: "Dialog",
      title: "dsOverlays.components.dialog.title",
      description: "dsOverlays.components.dialog.description",
      icon: MousePointerClick,
      variants: [
        {
          title: "dsOverlays.components.dialog.variants.confirmAction.title",
          description: "dsOverlays.components.dialog.variants.confirmAction.description",
          Demo: DialogDemo,
        },
      ],
    },
    {
      slug: "drawer",
      name: "Drawer",
      title: "dsOverlays.components.drawer.title",
      description: "dsOverlays.components.drawer.description",
      icon: PanelBottom,
      variants: [
        {
          title: "dsOverlays.components.drawer.variants.filterPanel.title",
          description: "dsOverlays.components.drawer.variants.filterPanel.description",
          Demo: DrawerDemo,
        },
      ],
    },
    {
      slug: "popover",
      name: "Popover",
      title: "dsOverlays.components.popover.title",
      description: "dsOverlays.components.popover.description",
      icon: SquareArrowOutUpRight,
      variants: [
        {
          title: "dsOverlays.components.popover.variants.quickActions.title",
          description: "dsOverlays.components.popover.variants.quickActions.description",
          Demo: PopoverDemo,
        },
      ],
    },
    {
      slug: "hover-card",
      name: "HoverCard",
      title: "dsOverlays.components.hoverCard.title",
      description: "dsOverlays.components.hoverCard.description",
      icon: User,
      variants: [
        {
          title: "dsOverlays.components.hoverCard.variants.brokerProfile.title",
          description: "dsOverlays.components.hoverCard.variants.brokerProfile.description",
          Demo: HoverCardDemo,
        },
      ],
    },
    {
      slug: "tooltip",
      name: "Tooltip",
      title: "dsOverlays.components.tooltip.title",
      description: "dsOverlays.components.tooltip.description",
      icon: MousePointerClick,
      variants: [
        {
          title: "dsOverlays.components.tooltip.variants.fourDirections.title",
          description: "dsOverlays.components.tooltip.variants.fourDirections.description",
          Demo: TooltipDemo,
        },
      ],
    },
    {
      slug: "command",
      name: "Command",
      title: "dsOverlays.components.command.title",
      description: "dsOverlays.components.command.description",
      icon: Search,
      variants: [
        {
          title: "dsOverlays.components.command.variants.groupedSearch.title",
          description: "dsOverlays.components.command.variants.groupedSearch.description",
          Demo: CommandDemo,
        },
      ],
    },
  ],
};
