/**
 * @file Design-system registry types: categories, components and their demo variants
 * @description Rule: showcase pages hold no logic; they read this registry and render. Each variant
 * is a demo component that only calls project components with different props.
 *
 */

import type * as React from "react";
import type { LucideIcon } from "lucide-react";

/** One variant of a component: the same component with different styling or props. */
export interface DsVariant {
  /** i18n key of the title shown above the demo. */
  title: string;
  /** i18n key of an optional short note under the title. */
  description?: string;
  /** Stretches the stage to full width (tables, charts). */
  full?: boolean;
  /** Live demo: component calls and props only. */
  Demo: React.ComponentType;
}

/** One component, shown on its own page inside the category. */
export interface DsComponent {
  /** Route segment: /design-system/[category]/[slug] */
  slug: string;
  /** Import name as written in code. */
  name: string;
  /** i18n key of the display name. */
  title: string;
  description?: string;
  icon: LucideIcon;
  variants: DsVariant[];
}

/** A category: a sidebar sub-accordion plus its own index page. */
export interface DsCategory {
  /** Route segment: /design-system/[category] */
  slug: string;
  /** nav.items key for the translated title (same key as the sidebar). */
  navKey: string;
  /** i18n key of the description shown in the header and the index card. */
  description: string;
  icon: LucideIcon;
  /** Composite example at the top of the category: its components working together. */
  Composite: React.ComponentType;
  compositeDescription?: string;
  components: DsComponent[];
}
