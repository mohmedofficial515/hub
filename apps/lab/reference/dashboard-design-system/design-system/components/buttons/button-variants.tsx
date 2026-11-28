"use client";

/**
 * @file Design-system demo: Button variants, sizes, icons with states, and full-width buttons
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { Download, Loader2, Plus, Rocket, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ButtonVariantsDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button>{t("dsButtonsDemos.variants.default")}</Button>
      <Button variant="secondary">{t("dsButtonsDemos.variants.secondary")}</Button>
      <Button variant="outline">{t("dsButtonsDemos.variants.outline")}</Button>
      <Button variant="ghost">{t("dsButtonsDemos.variants.ghost")}</Button>
      <Button variant="link">{t("dsButtonsDemos.variants.link")}</Button>
      <Button variant="destructive">{t("dsButtonsDemos.variants.destructive")}</Button>
    </div>
  );
}

export function ButtonSizesDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-end justify-center gap-2.5">
      <Button size="xs">{t("dsButtonsDemos.sizes.xs")}</Button>
      <Button size="sm">{t("dsButtonsDemos.sizes.sm")}</Button>
      <Button size="default">{t("dsButtonsDemos.sizes.default")}</Button>
      <Button size="lg">{t("dsButtonsDemos.sizes.lg")}</Button>
    </div>
  );
}

export function ButtonIconsDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <Button className="gap-2">
        <Plus className="size-4" /> {t("dsButtonsDemos.icons.addClient")}
      </Button>
      <Button variant="outline" className="gap-2">
        {t("dsButtonsDemos.icons.exportReport")} <Download className="size-4" />
      </Button>
      <Button variant="secondary" className="gap-2">
        <Send className="size-4" /> {t("dsButtonsDemos.icons.sendOffer")}
      </Button>
      <Button disabled className="gap-2">
        <Loader2 className="size-4 animate-spin" /> {t("dsButtonsDemos.icons.saving")}
      </Button>
      <Button variant="outline" disabled>
        {t("dsButtonsDemos.icons.disabled")}
      </Button>
    </div>
  );
}

export function ButtonBlockDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-sm space-y-2.5">
      <Button className="w-full gap-2">
        <Rocket className="size-4" /> {t("dsButtonsDemos.block.publishAd")}
      </Button>
      <Button variant="outline" className="w-full">
        {t("dsButtonsDemos.block.saveDraft")}
      </Button>
    </div>
  );
}
