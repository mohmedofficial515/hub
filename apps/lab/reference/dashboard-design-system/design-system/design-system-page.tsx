"use client";

/**
 * @file Design-system landing page: catalogue stats and a card grid linking to each category
 *
 */

import Link from "next/link";
import { BookOpen, ChevronLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/lib/i18n/use-translation";
import { DS_CATEGORIES, catalogStats } from "@/features/design-system/components";

export function DesignSystemPage() {
  const { t, href } = useTranslation();
  const stats = catalogStats();

  return (
    <div className="space-y-10 py-2">
      <header className="mx-auto max-w-2xl space-y-4 pt-6 text-center">
        <span className="mx-auto grid size-14 place-content-center rounded-2xl bg-primary/10 text-primary">
          <BookOpen className="size-7" />
        </span>
        <h1 className="text-2xl font-bold tracking-tight">{t("designSystem.page.title")}</h1>
        <p className="text-13 leading-relaxed text-muted-foreground">
          {t("designSystem.page.description")}
        </p>

        <div className="flex items-center justify-center gap-6 pt-2">
          {(
            [
              [stats.categories, t("designSystem.page.stats.categories")],
              [stats.components, t("designSystem.page.stats.components")],
              [stats.variants, t("designSystem.page.stats.variants")],
            ] as const
          ).map(([n, label]) => (
            <div key={label} className="text-center">
              <p className="text-xl font-bold tabular-nums text-primary">
                {n.toLocaleString("en-US")}
              </p>
              <p className="text-11 font-medium text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {DS_CATEGORIES.map((category) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.slug}
              href={href(`/design-system/${category.slug}`)}
              className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border/70 bg-card p-5 outline-none transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {/* Decorative glow on hover */}
              <span
                aria-hidden
                className="pointer-events-none absolute -end-10 -top-10 size-32 rounded-full bg-primary/[0.06] opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
              />

              <div className="flex items-start justify-between">
                <span className="grid size-11 place-content-center rounded-xl bg-primary/10 text-primary transition-transform duration-300 group-hover:scale-110">
                  <Icon className="size-5" />
                </span>
                <Badge variant="outline" className="text-10 font-semibold tabular-nums">
                  {t("designSystem.catalog.variants", {
                    n: category.components.reduce((s, c) => s + c.variants.length, 0),
                  })}
                </Badge>
              </div>

              <div className="space-y-1">
                <h2 className="text-15 font-bold">{t(`nav.items.${category.navKey}`)}</h2>
                <p className="line-clamp-2 text-12 leading-relaxed text-muted-foreground">
                  {t(category.description)}
                </p>
              </div>

              <div className="mt-auto flex items-center justify-between pt-1">
                <div className="flex -space-x-1 rtl:space-x-reverse">
                  {category.components.slice(0, 4).map((c) => {
                    const CIcon = c.icon;
                    return (
                      <span
                        key={c.slug}
                        className="grid size-6 place-content-center rounded-full border border-border bg-muted text-muted-foreground"
                      >
                        <CIcon className="size-3" />
                      </span>
                    );
                  })}
                  {category.components.length > 4 && (
                    <span className="grid size-6 place-content-center rounded-full border border-border bg-muted text-9 font-bold text-muted-foreground">
                      +{category.components.length - 4}
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-1 text-11 font-semibold text-primary">
                  {t("designSystem.page.browse")}
                  <ChevronLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-0.5 ltr:rotate-180 ltr:group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
