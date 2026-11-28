"use client";

/**
 * @file Design-system category registry for buttons: Button, icon buttons, creative and dropdowns
 *
 */

import { MoreHorizontal, MousePointerClick, Sparkles, SquareMousePointer } from "lucide-react";

import type { DsCategory } from "../types";

import {
  ButtonBlockDemo,
  ButtonIconsDemo,
  ButtonSizesDemo,
  ButtonVariantsDemo,
} from "./button-variants";
import { IconButtonSizesDemo, IconButtonTonesDemo, IconButtonTooltipDemo } from "./icon-buttons";
import { CreativeGlowDemo, CreativeGradientDemo, CreativeMotionDemo } from "./creative-buttons";
import { RowActionsMenuDemo, SplitButtonDemo } from "./dropdown-menus";
import { ButtonsComposite } from "./buttons-composite";

export const buttonsCategory: DsCategory = {
  slug: "buttons",
  navKey: "dsButtons",
  description: "dsButtons.description",
  icon: MousePointerClick,
  Composite: ButtonsComposite,
  compositeDescription: "dsButtons.compositeDescription",
  components: [
    {
      slug: "button",
      name: "Button",
      title: "dsButtons.components.button.title",
      description: "dsButtons.components.button.description",
      icon: MousePointerClick,
      variants: [
        {
          title: "dsButtons.components.button.variants.sixStyles.title",
          description: "dsButtons.components.button.variants.sixStyles.description",
          Demo: ButtonVariantsDemo,
        },
        {
          title: "dsButtons.components.button.variants.sizes.title",
          description: "dsButtons.components.button.variants.sizes.description",
          Demo: ButtonSizesDemo,
        },
        {
          title: "dsButtons.components.button.variants.iconsStates.title",
          description: "dsButtons.components.button.variants.iconsStates.description",
          Demo: ButtonIconsDemo,
        },
        {
          title: "dsButtons.components.button.variants.fullWidth.title",
          description: "common.dsButtons.components.button.variants.fullWidth.description",
          Demo: ButtonBlockDemo,
        },
      ],
    },
    {
      slug: "icon-button",
      name: 'Button size="icon"',
      title: "dsButtons.components.iconButton.title",
      description: "dsButtons.components.iconButton.description",
      icon: SquareMousePointer,
      variants: [
        {
          title: "dsButtons.components.iconButton.variants.fourSizes.title",
          description: "dsButtons.components.iconButton.variants.fourSizes.description",
          Demo: IconButtonSizesDemo,
        },
        {
          title: "dsButtons.components.iconButton.variants.styles.title",
          description: "dsButtons.components.iconButton.variants.styles.description",
          Demo: IconButtonTonesDemo,
        },
        {
          title: "dsButtons.components.iconButton.variants.tooltip.title",
          description: "dsButtons.components.iconButton.variants.tooltip.description",
          Demo: IconButtonTooltipDemo,
        },
      ],
    },
    {
      slug: "creative",
      name: 'Button className="…"',
      title: "dsButtons.components.creative.title",
      description: "dsButtons.components.creative.description",
      icon: Sparkles,
      variants: [
        {
          title: "dsButtons.components.creative.variants.gradients.title",
          description: "dsButtons.components.creative.variants.gradients.description",
          Demo: CreativeGradientDemo,
        },
        {
          title: "dsButtons.components.creative.variants.glow.title",
          description: "dsButtons.components.creative.variants.glow.description",
          Demo: CreativeGlowDemo,
        },
        {
          title: "dsButtons.components.creative.variants.motion.title",
          description: "dsButtons.components.creative.variants.motion.description",
          Demo: CreativeMotionDemo,
        },
      ],
    },
    {
      slug: "dropdown-menu",
      name: "DropdownMenu",
      title: "dsButtons.components.dropdownMenu.title",
      description: "dsButtons.components.dropdownMenu.description",
      icon: MoreHorizontal,
      variants: [
        {
          title: "dsButtons.components.dropdownMenu.variants.rowActions.title",
          description: "dsButtons.components.dropdownMenu.variants.rowActions.description",
          Demo: RowActionsMenuDemo,
        },
        {
          title: "dsButtons.components.dropdownMenu.variants.splitButton.title",
          description: "dsButtons.components.dropdownMenu.variants.splitButton.description",
          Demo: SplitButtonDemo,
        },
      ],
    },
  ],
};
