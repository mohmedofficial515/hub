"use client";

/**
 * @file Copy button that puts a component's Markdown metadata card on the clipboard
 * @description Hidden with opacity rather than removed, so it stays in the accessibility tree and
 * appears on keyboard focus. Always absolutely positioned (via className) so it never shifts the
 * demo.
 *
 */

import { Check, ClipboardCopy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCopy } from "@/hooks/use-copy";
import { useTranslation } from "@/lib/i18n/use-translation";

export function DsMetaCopyButton({ meta, className }: { meta: string; className?: string }) {
  const { t } = useTranslation();
  const { copy, copied } = useCopy(1600);
  const label = copied
    ? t("designSystem.catalog.meta.copied")
    : t("designSystem.catalog.meta.copy");

  return (
    <button
      type="button"
      onClick={() => copy(meta)}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-7 place-content-center rounded-lg border border-border/70 bg-card/90 text-muted-foreground shadow-sm outline-none backdrop-blur-sm",
        "opacity-0 transition-all duration-200 hover:border-primary/40 hover:text-primary",
        "group-hover/ds-meta:opacity-100 group-focus-within/ds-meta:opacity-100",
        "focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        copied && "border-primary/40 text-primary opacity-100",
        className,
      )}
    >
      {copied ? <Check className="size-3.5" /> : <ClipboardCopy className="size-3.5" />}
      <span aria-live="polite" className="sr-only">
        {label}
      </span>
    </button>
  );
}
