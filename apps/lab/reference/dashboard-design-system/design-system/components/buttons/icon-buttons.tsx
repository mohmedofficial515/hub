"use client";

/**
 * @file Design-system demo: icon-only Button sizes, tones and tooltip-wrapped icon buttons
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import {
  Copy,
  Download,
  Edit,
  Eye,
  MoreHorizontal,
  Plus,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function IconButtonSizesDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button size="icon-xs" variant="outline" aria-label={t("dsButtonsDemos.iconButtons.copy")}>
        <Copy />
      </Button>
      <Button size="icon-sm" variant="outline" aria-label={t("dsButtonsDemos.iconButtons.edit")}>
        <Edit />
      </Button>
      <Button size="icon" variant="outline" aria-label={t("dsButtonsDemos.iconButtons.preview")}>
        <Eye />
      </Button>
      <Button
        size="icon-lg"
        variant="outline"
        aria-label={t("dsButtonsDemos.iconButtons.download")}
      >
        <Download />
      </Button>
    </div>
  );
}

export function IconButtonTonesDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button size="icon" aria-label={t("dsButtonsDemos.iconButtons.add")}>
        <Plus />
      </Button>
      <Button size="icon" variant="secondary" aria-label={t("dsButtonsDemos.iconButtons.filter")}>
        <SlidersHorizontal />
      </Button>
      <Button size="icon" variant="ghost" aria-label={t("dsButtonsDemos.iconButtons.more")}>
        <MoreHorizontal />
      </Button>
      <Button size="icon" variant="destructive" aria-label={t("dsButtonsDemos.iconButtons.delete")}>
        <Trash2 />
      </Button>
    </div>
  );
}

export function IconButtonTooltipDemo() {
  const { t } = useTranslation();
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center justify-center gap-2.5">
        {(
          [
            [t("dsButtonsDemos.iconButtons.preview"), <Eye key="i" />],
            [t("dsButtonsDemos.iconButtons.edit"), <Edit key="i" />],
            [t("dsButtonsDemos.iconButtons.copy"), <Copy key="i" />],
            [t("dsButtonsDemos.iconButtons.delete"), <Trash2 key="i" />],
          ] as const
        ).map(([label, icon]) => (
          <Tooltip key={label as string}>
            <TooltipTrigger asChild>
              <Button size="icon-sm" variant="ghost" aria-label={label as string}>
                {icon}
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
