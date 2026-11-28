"use client";

/**
 * @file Design-system demo: DynamicDropdown as a row actions menu and as a split button
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { ChevronDown, Copy, Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DynamicDropdown } from "@/components/shared/dynamic-dropdown";

export function RowActionsMenuDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <DynamicDropdown
        trigger={
          <Button variant="ghost" size="icon" aria-label={t("dsButtonsDemos.rowActions.label")}>
            <MoreHorizontal className="size-4" />
          </Button>
        }
        label={t("dsButtonsDemos.rowActions.villaName")}
        contentClassName="w-44"
        items={[
          {
            key: "viewDetails",
            label: t("dsButtonsDemos.rowActions.viewDetails"),
            icon: Eye,
            onClick: () => {},
          },
          {
            key: "edit",
            label: t("dsButtonsDemos.rowActions.edit"),
            icon: Edit,
            onClick: () => {},
          },
          {
            key: "copyLink",
            label: t("dsButtonsDemos.rowActions.copyLink"),
            icon: Copy,
            onClick: () => {},
          },
          "separator",
          {
            key: "delete",
            label: t("dsButtonsDemos.rowActions.delete"),
            icon: Trash2,
            destructive: true,
            onClick: () => {},
          },
        ]}
      />
    </div>
  );
}

export function SplitButtonDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex justify-center">
      <div className="flex">
        <Button className="rounded-e-none">{t("dsButtonsDemos.splitButton.saveContract")}</Button>
        <DynamicDropdown
          trigger={
            <Button
              size="icon"
              className="rounded-s-none border-s border-white/20"
              aria-label={t("dsButtonsDemos.splitButton.saveOptions")}
            >
              <ChevronDown className="size-4" />
            </Button>
          }
          items={[
            {
              key: "saveAndClose",
              label: t("dsButtonsDemos.splitButton.saveAndClose"),
              onClick: () => {},
            },
            {
              key: "saveAsDraft",
              label: t("dsButtonsDemos.splitButton.saveAsDraft"),
              onClick: () => {},
            },
            {
              key: "saveAndSend",
              label: t("dsButtonsDemos.splitButton.saveAndSend"),
              onClick: () => {},
            },
          ]}
        />
      </div>
    </div>
  );
}
