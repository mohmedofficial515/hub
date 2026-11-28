/**
 * @file Design-system category header: category icon, translated title and description
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import type { DsCategory } from "../types";

export function CategoryHeader({ category }: { category: DsCategory }) {
  const { t } = useTranslation();
  const Icon = category.icon;

  return (
    <header className="flex flex-wrap items-center gap-3 pt-2">
      <span className="grid size-11 shrink-0 place-content-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-bold leading-tight">{t(`nav.items.${category.navKey}`)}</h1>
        <p className="truncate text-12 text-muted-foreground">{t(category.description)}</p>
      </div>
    </header>
  );
}
