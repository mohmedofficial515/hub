"use client";

/**
 * @file Design-system component page: renders every variant demo with prev/next component navigation
 * @description Display only: each variant renders as it would on a real page, with no wrapper or
 * code, and follows light/dark mode via theme tokens. The only overlay is the metadata copy button
 * (DsMetaStage), which appears on hover/focus and does not affect layout.
 *
 */

import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/lib/i18n/use-translation";
import { findComponent } from "./components";
import { DsMetaStage } from "./components/ds-meta-stage";

export function DesignSystemSlugPage() {
  const { t, href } = useTranslation();
  const params = useParams<{ category: string; slug: string }>();
  const found = findComponent(params.category, params.slug);
  if (!found) notFound();

  const { category, component, index } = found;
  const prev = index > 0 ? category.components[index - 1] : undefined;
  const next = index < category.components.length - 1 ? category.components[index + 1] : undefined;

  return (
    <div className="space-y-14 pb-8 pt-2">
      <DsMetaStage category={category} component={component} className="mx-auto max-w-xl">
        <header className="space-y-2 text-center">
          <h2 className="text-xl font-bold tracking-tight">{t(component.title)}</h2>
          <p className="text-11 text-muted-foreground">
            {t("designSystem.catalog.importAs")}{" "}
            <code
              dir="ltr"
              className="rounded bg-muted px-1.5 py-0.5 text-11 font-semibold text-primary"
            >
              {component.name}
            </code>
          </p>
          {component.description && (
            <p className="text-12 leading-relaxed text-muted-foreground">
              {t(component.description)}
            </p>
          )}
        </header>
      </DsMetaStage>

      {component.variants.map((variant) => (
        <section key={variant.title} className="space-y-6">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border/70" />
            <div className="max-w-md text-center">
              <h3 className="text-13 font-bold text-foreground">{t(variant.title)}</h3>
              {variant.description && (
                <p className="mt-0.5 text-11 leading-relaxed text-muted-foreground">
                  {t(variant.description)}
                </p>
              )}
            </div>
            <span className="h-px flex-1 bg-border/70" />
          </div>

          <DsMetaStage
            category={category}
            component={component}
            variant={variant}
            className={cn(
              "mx-auto w-full min-w-0",
              variant.full || category.slug === "maps" ? "max-w-none" : "max-w-3xl",
            )}
          >
            <variant.Demo />
          </DsMetaStage>
        </section>
      ))}

      <nav className="flex items-stretch justify-between gap-3 border-t border-border/70 pt-6">
        {prev ? (
          <PagerLink
            href={href(`/design-system/${category.slug}/${prev.slug}`)}
            label={t("designSystem.catalog.prev")}
            title={t(prev.title)}
            direction="prev"
          />
        ) : (
          <span />
        )}
        {next ? (
          <PagerLink
            href={href(`/design-system/${category.slug}/${next.slug}`)}
            label={t("designSystem.catalog.next")}
            title={t(next.title)}
            direction="next"
          />
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
function PagerLink({
  href,
  label,
  title,
  direction,
}: {
  href: string;
  label: string;
  title: string;
  direction: "prev" | "next";
}) {
  const isNext = direction === "next";
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-2.5 rounded-xl border border-border/70 bg-card px-4 py-2.5 outline-none transition-colors duration-200 hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        isNext && "flex-row-reverse text-end",
      )}
    >
      {isNext ? (
        <ChevronLeft className="size-4 text-muted-foreground transition-colors group-hover:text-primary ltr:rotate-180" />
      ) : (
        <ChevronRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary ltr:rotate-180" />
      )}
      <span>
        <span className="block text-10 font-medium text-muted-foreground">{label}</span>
        <span className="block text-12 font-bold text-foreground transition-colors group-hover:text-primary">
          {title}
        </span>
      </span>
    </Link>
  );
}
