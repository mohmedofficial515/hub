"use client";

/**
 * @file Design-system demo: Card with header action and footer, and a revenue summary card
 *
 */

import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n/use-translation";

export function CardBasicDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("dsSurfacesDemos.cardTitle")}</CardTitle>
          <CardDescription>{t("dsSurfacesDemos.briefSecondaryDescription")}</CardDescription>
        </CardHeader>
        <CardContent className="text-13 text-muted-foreground">
          {t("dsSurfacesDemos.cardContentText")}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t("dsSurfacesDemos.withActionAndFooter")}</CardTitle>
          <CardDescription>{t("dsSurfacesDemos.buttonInCorner")}</CardDescription>
          <CardAction>
            <Button size="icon-sm" variant="ghost" aria-label={t("dsSurfacesDemos.add")}>
              <Plus />
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="text-13 text-muted-foreground">
          {t("dsSurfacesDemos.cardActionAutoCorner")}
        </CardContent>
        <CardFooter className="gap-2 border-t pt-4">
          <Button size="sm" variant="outline">
            {t("dsSurfacesDemos.action")}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export function CardSparkDemo() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-sm">
      <Card variant="spark">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="size-4 text-primary" />
            {t("dsSurfacesDemos.revenue")}
          </CardTitle>
          <CardDescription>{t("dsSurfacesDemos.currentQuarter")}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold text-foreground">{t("dsSurfacesDemos.revenueAmount")}</p>
          <p className="mt-1 text-12 text-success-soft-foreground">
            {t("dsSurfacesDemos.comparedToPrevious")}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
