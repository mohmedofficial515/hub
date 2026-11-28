"use client";

/**
 * @file Design-system demo: file ContextMenu with preview, download and delete, plus file cards
 *
 */

import { Download, Eye, FileText, FolderOpen, Image as ImageIcon, Trash2 } from "lucide-react";
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/ui/context-menu";
import { useTranslation } from "@/lib/i18n/use-translation";

export function ContextMenuDemo() {
  const { t } = useTranslation();
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div className="flex w-56 cursor-context-menu flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 p-6 text-center">
          <FileText className="size-8 text-accent-blue" />
          <p className="text-12 font-medium text-foreground">
            {t("dsFileManagerDemos.financialReport")}
          </p>
          <p className="text-11 text-muted-foreground">{t("dsFileManagerDemos.rightClick")}</p>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent className="w-48">
        <ContextMenuItem>
          <Eye /> {t("dsFileManagerDemos.preview")}
        </ContextMenuItem>
        <ContextMenuItem>
          <Download /> {t("dsFileManagerDemos.download")}
        </ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <Trash2 /> {t("dsFileManagerDemos.delete")}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function FileCardDemo() {
  const { t } = useTranslation();
  const cards = [
    {
      name: t("dsFileManagerDemos.towerFacade"),
      icon: ImageIcon,
      tint: "text-accent-violet bg-accent-violet/10",
      meta: "3.4 MB",
    },
    {
      name: t("dsFileManagerDemos.buildingPermit"),
      icon: FileText,
      tint: "text-accent-rose bg-accent-rose/10",
      meta: "3.2 MB",
    },
    {
      name: t("dsFileManagerDemos.narjesProject"),
      icon: FolderOpen,
      tint: "text-primary bg-primary/10",
      meta: t("dsFileManagerDemos.itemsCount"),
    },
  ];
  return (
    <div className="grid w-full max-w-md grid-cols-3 gap-2.5">
      {cards.map((c) => (
        <div
          key={c.name}
          className="flex flex-col gap-2 rounded-xl border border-border/60 bg-card p-2.5"
        >
          <div className="grid h-24 place-content-center rounded-lg bg-muted/40">
            <span className={`grid size-11 place-content-center rounded-lg ${c.tint}`}>
              <c.icon className="size-6" />
            </span>
          </div>
          <div>
            <p className="truncate text-12 font-medium text-foreground">{c.name}</p>
            <p className="text-10 tabular-nums text-muted-foreground">{c.meta}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
