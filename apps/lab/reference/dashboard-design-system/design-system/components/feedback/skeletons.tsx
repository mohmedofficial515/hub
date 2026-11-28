"use client";

/**
 * @file Design-system demo: Skeleton placeholders shaped as a loading card and a loading list
 *
 */

import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/lib/i18n/use-translation";

export function SkeletonCardDemo() {
  return (
    <div className="mx-auto max-w-sm space-y-3 rounded-2xl border border-border/70 bg-card p-4">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3.5 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-xl" />
      <div className="flex gap-2">
        <Skeleton className="h-8 flex-1" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}

export function SkeletonListDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md space-y-2.5">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-3.5 w-16" />
        </div>
      ))}
      <div className="flex items-center justify-center gap-2 pt-1 text-12 text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" /> {t("dsFeedbackDemos.loading")}
      </div>
    </div>
  );
}
