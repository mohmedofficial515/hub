"use client";

/**
 * @file Design-system category page: the category composite example plus its component cards
 *
 */

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n/use-translation";
import { findCategory } from "./components";

export function DesignSystemCategoryPage() {
  const { t, href } = useTranslation();
  const params = useParams<{ category: string }>();
  const category = findCategory(params.category);
  if (!category) notFound();

  const { Composite } = category;

  return (
    <div className="space-y-12 pb-8">
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <p className="flex items-center gap-1.5 text-11 font-bold uppercase tracking-wide text-primary">
            <Sparkles className="size-3.5" />
            {t("designSystem.catalog.composite")}
          </p>
          <span className="h-px flex-1 bg-border" />
        </div>
        <p className="-mt-4 text-center text-11 text-muted-foreground">
          {category.compositeDescription
            ? t(category.compositeDescription)
            : t("designSystem.catalog.compositeHint")}
        </p>

        {/* Rendered as-is: no wrapper, no extras */}
        <Composite />
      </section>

      <section className="space-y-5">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-border" />
          <p className="text-11 font-bold uppercase tracking-wide text-muted-foreground">
            {t("designSystem.catalog.components")}
          </p>
          <span className="h-px flex-1 bg-border" />
        </div>
        <p className="-mt-3 text-center text-11 text-muted-foreground">
          {t("designSystem.catalog.componentsHint")}
        </p>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {category.components.map((component) => {
            const Icon = component.icon;
            return (
              <Link
                key={component.slug}
                href={href(`/design-system/${category.slug}/${component.slug}`)}
                className="group flex flex-col gap-2.5 rounded-xl border border-border/70 bg-card p-4 outline-none transition-all duration-200 hover:border-primary/40 hover:shadow-md focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-9 place-content-center rounded-lg bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                    <Icon className="size-4" />
                  </span>
                  <Badge variant="outline" className="text-10 font-semibold tabular-nums">
                    {t("designSystem.catalog.variants", { n: component.variants.length })}
                  </Badge>
                </div>
                <div>
                  <h3 className="text-13 font-bold">{t(component.title)}</h3>
                  <code dir="ltr" className="text-11 font-semibold text-primary/80">
                    {component.name}
                  </code>
                </div>
                {component.description && (
                  <p className="line-clamp-2 text-11 leading-relaxed text-muted-foreground">
                    {t(component.description)}
                  </p>
                )}
                <span className="mt-auto flex items-center gap-1 pt-1 text-11 font-semibold text-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {t("designSystem.catalog.openPage")}
                  <ChevronLeft className="size-3 ltr:rotate-180" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
