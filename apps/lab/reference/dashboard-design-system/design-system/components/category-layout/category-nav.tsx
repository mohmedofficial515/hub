"use client";

/**
 * @file Design-system category nav: sticky tab strip with an overview tab plus one tab per component
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import type { DsCategory } from "../types";
import { CategoryTab } from "./category-tab";

export function CategoryNav({
  category,
  basePath,
  currentPath,
}: {
  category: DsCategory;
  basePath: string;
  currentPath: string;
}) {
  const { t, href } = useTranslation();

  return (
    <nav
      aria-label={t("designSystem.catalog.components")}
      className="sticky top-0 z-20 -mx-1 flex gap-1.5 overflow-x-auto rounded-xl border border-border/70 bg-card/95 p-1.5 backdrop-blur-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <CategoryTab href={href(basePath)} active={currentPath === basePath}>
        {t("designSystem.catalog.overview")}
      </CategoryTab>
      {category.components.map((component) => (
        <CategoryTab
          key={component.slug}
          href={href(`${basePath}/${component.slug}`)}
          active={currentPath === `${basePath}/${component.slug}`}
        >
          {t(component.title)}
        </CategoryTab>
      ))}
    </nav>
  );
}
