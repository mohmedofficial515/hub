/**
 * @file Design-system composite for buttons: a page toolbar mixing buttons, dropdown and tooltip
 *
 */

import { Button } from "@/components/ui/button";
import { DynamicDropdown } from "@/components/shared/dynamic-dropdown";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Eye,
  Trash2,
  Plus,
  Download,
  SlidersHorizontal,
  MoreHorizontal,
  Edit,
  Copy,
} from "lucide-react";
import { useTranslation } from "@/lib/i18n/use-translation";

export function ButtonsComposite() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2">
      <Button className="gap-2">
        <Plus className="size-4" /> {t("dsButtonsDemos.composite.addProperty")}
      </Button>
      <Button variant="outline" className="gap-2">
        <Download className="size-4" /> {t("dsButtonsDemos.composite.exportCsv")}
      </Button>
      <Button variant="secondary" className="gap-2">
        <SlidersHorizontal className="size-4" /> {t("dsButtonsDemos.composite.advancedFilter")}
      </Button>
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={t("dsButtonsDemos.composite.copyLink")}>
              <Copy className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t("dsButtonsDemos.composite.copyLink")}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DynamicDropdown
        trigger={
          <Button variant="outline" size="icon" aria-label={t("dsButtonsDemos.composite.more")}>
            <MoreHorizontal className="size-4" />
          </Button>
        }
        label={t("dsButtonsDemos.composite.additionalActions")}
        items={[
          {
            key: "preview",
            label: t("dsButtonsDemos.composite.preview"),
            icon: Eye,
            onClick: () => {},
          },
          {
            key: "edit",
            label: t("dsButtonsDemos.composite.edit"),
            icon: Edit,
            onClick: () => {},
          },
          "separator",
          {
            key: "delete",
            label: t("dsButtonsDemos.composite.delete"),
            icon: Trash2,
            destructive: true,
            onClick: () => {},
          },
        ]}
      />
      <Button variant="destructive" className="gap-2">
        <Trash2 className="size-4" /> {t("dsButtonsDemos.composite.permanentDelete")}
      </Button>
    </div>
  );
}
