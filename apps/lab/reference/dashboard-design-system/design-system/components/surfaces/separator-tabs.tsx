"use client";

/**
 * @file Design-system demo: Separator orientations and Tabs in default and line styles
 *
 */

import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/lib/i18n/use-translation";

export function SeparatorDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="space-y-2 text-13">
        <p className="font-semibold">{t("dsSurfacesDemos.firstSection")}</p>
        <p className="text-muted-foreground">{t("dsSurfacesDemos.contentBeforeHorizontal")}</p>
      </div>
      <Separator />
      <div className="space-y-2 text-13">
        <p className="font-semibold">{t("dsSurfacesDemos.secondSection")}</p>
        <p className="text-muted-foreground">{t("dsSurfacesDemos.contentAfterHorizontal")}</p>
      </div>
      <div className="flex h-5 items-center justify-center gap-3 text-12 text-muted-foreground">
        <span>{t("dsSurfacesDemos.view")}</span>
        <Separator orientation="vertical" />
        <span>{t("dsSurfacesDemos.edit")}</span>
        <Separator orientation="vertical" />
        <span>{t("dsSurfacesDemos.delete")}</span>
      </div>
    </div>
  );
}

export function TabsDefaultDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg">
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">{t("dsSurfacesDemos.all")}</TabsTrigger>
          <TabsTrigger value="active">{t("dsSurfacesDemos.active")}</TabsTrigger>
          <TabsTrigger value="archived">{t("dsSurfacesDemos.archived")}</TabsTrigger>
        </TabsList>
        <TabsContent value="all" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.viewAllItems")}
        </TabsContent>
        <TabsContent value="active" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.activeItemsOnly")}
        </TabsContent>
        <TabsContent value="archived" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.archivedItems")}
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function TabsLineDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg">
      <Tabs defaultValue="details">
        <TabsList variant="line">
          <TabsTrigger value="details">{t("dsSurfacesDemos.details")}</TabsTrigger>
          <TabsTrigger value="activity">{t("dsSurfacesDemos.activity")}</TabsTrigger>
          <TabsTrigger value="settings">{t("dsSurfacesDemos.settings")}</TabsTrigger>
        </TabsList>
        <TabsContent value="details" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.underlineStyle")}
        </TabsContent>
        <TabsContent value="activity" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.activityLog")}
        </TabsContent>
        <TabsContent value="settings" className="pt-4 text-13 text-muted-foreground">
          {t("dsSurfacesDemos.itemSettings")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
