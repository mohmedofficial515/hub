"use client";

/**
 * @file Demo stage wrapper that adds the hover metadata copy button over a component demo
 * @description Thin wrapper: adds the hover group (group/ds-meta) and an absolute slot for the
 * button at the end corner. No visual container or padding, so the demo renders exactly as it would
 * elsewhere.
 *
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/use-translation";
import type { DsCategory, DsComponent, DsVariant } from "./";
import { buildComponentMeta } from "../data/component-meta";
import { DsMetaCopyButton } from "./ds-meta-copy-button";

export function DsMetaStage({
  category,
  component,
  variant,
  className,
  children,
}: {
  category: DsCategory;
  component: DsComponent;
  /** Set when copying from a specific variant; omit to copy the whole component card. */
  variant?: DsVariant;
  className?: string;
  children: ReactNode;
}) {
  const { t, locale } = useTranslation();

  const meta = buildComponentMeta({
    category,
    component,
    variant,
    categoryTitle: t(`nav.items.${category.navKey}`),
    locale,
    labels: {
      component: t("designSystem.catalog.meta.component"),
      category: t("designSystem.catalog.meta.category"),
      slug: t("designSystem.catalog.meta.slug"),
      variant: t("designSystem.catalog.meta.variant"),
      variantsCount: t("designSystem.catalog.meta.variantsCount"),
      importPath: t("designSystem.catalog.meta.importPath"),
      route: t("designSystem.catalog.meta.route"),
      description: t("designSystem.catalog.meta.description"),
      variantsList: t("designSystem.catalog.meta.variantsList"),
    },
  });

  return (
    <div className={cn("group/ds-meta relative", className)}>
      {children}
      <DsMetaCopyButton meta={meta} className="absolute -top-2 end-0 z-20" />
    </div>
  );
}
