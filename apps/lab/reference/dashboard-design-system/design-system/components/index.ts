/**
 * @file Design-system registry: all categories in sidebar order plus category and component lookups
 * @description The single aggregation point. Pages read only through these helpers, so navigation
 * logic is not duplicated across pages.
 *
 */

import { buttonsCategory } from "./buttons";
import { textFieldsCategory } from "./text-fields";
import { numericFieldsCategory } from "./numeric-fields";
import { identityFieldsCategory } from "./identity-fields";
import { choiceFieldsCategory } from "./choice-fields";
import { dateMediaCategory } from "./date-media";
import { formLayoutCategory } from "./form-layout";
import { cardsCategory } from "./cards";
import { tablesCategory } from "./tables";
import { chartsCategory } from "./charts";
import { detailViewCategory } from "./detail-view";
import { mediaCategory } from "./media";
import { fileManagerCategory } from "./file-manager";
import { surfacesCategory } from "./surfaces";
import { overlaysCategory } from "./overlays";
import { feedbackCategory } from "./feedback";
import type { DsCategory, DsComponent } from "./types";

export type { DsCategory, DsComponent, DsVariant } from "./types";

/** All categories, in sidebar order. */
export const DS_CATEGORIES: DsCategory[] = [
  buttonsCategory,
  textFieldsCategory,
  numericFieldsCategory,
  identityFieldsCategory,
  choiceFieldsCategory,
  dateMediaCategory,
  formLayoutCategory,
  cardsCategory,
  tablesCategory,
  chartsCategory,
  detailViewCategory,
  mediaCategory,
  fileManagerCategory,
  surfacesCategory,
  overlaysCategory,
  feedbackCategory,
];

export function findCategory(slug: string): DsCategory | undefined {
  return DS_CATEGORIES.find((c) => c.slug === slug);
}

/** A component with its category and index in that category (used for prev/next links). */
export function findComponent(
  categorySlug: string,
  componentSlug: string,
): { category: DsCategory; component: DsComponent; index: number } | undefined {
  const category = findCategory(categorySlug);
  if (!category) return undefined;
  const index = category.components.findIndex((c) => c.slug === componentSlug);
  if (index === -1) return undefined;
  return { category, component: category.components[index], index };
}

/** Catalogue totals shown on the landing page. */
export function catalogStats() {
  const components = DS_CATEGORIES.reduce((s, c) => s + c.components.length, 0);
  const variants = DS_CATEGORIES.reduce(
    (s, c) => s + c.components.reduce((cs, comp) => cs + comp.variants.length, 0),
    0,
  );
  return { categories: DS_CATEGORIES.length, components, variants };
}
