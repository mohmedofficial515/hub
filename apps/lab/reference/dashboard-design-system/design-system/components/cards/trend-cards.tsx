"use client";

/**
 * @file Design-system demo: TrendPill directions on their own and inside metric context rows
 *
 */

import { useTranslation } from "@/lib/i18n/use-translation";
import { TrendPill } from "@/components/analytics";

export function TrendPillDemo() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <TrendPill
        direction="up"
        value="+12.4%"
        subtitle={t("dsCardsDemos.trendPill.monthlyComparison")}
      />
      <TrendPill
        direction="down"
        value="-3.8%"
        subtitle={t("dsCardsDemos.trendPill.requestsDecline")}
      />
      <TrendPill direction="up" value="+24" />
    </div>
  );
}

export function TrendPillInContextDemo() {
  const { t } = useTranslation();
  const metrics = [
    {
      label: t("dsCardsDemos.statCard.monthlyRevenueTitle"),
      value: "4.2M",
      direction: "up" as const,
      change: "+12.4%",
      note: t("dsCardsDemos.trendPill.monthlyComparison"),
    },
    {
      label: t("dsCardsDemos.composite.occupancyRateTitle"),
      value: "91%",
      direction: "up" as const,
      change: "+3%",
      note: t("dsCardsDemos.trendPill.thisMonth"),
    },
    {
      label: t("dsCardsDemos.sparkCard.leadingFinanceRequestsTitle"),
      value: "31",
      direction: "down" as const,
      change: "-18%",
      note: t("dsCardsDemos.trendPill.noticeableDecline"),
    },
    {
      label: t("dsCardsDemos.trendPill.closingTime"),
      value: t("dsCardsDemos.trendPill.closingTimeUnit"),
      direction: "down" as const,
      change: "+9",
      note: t("dsCardsDemos.trendPill.unwantedIncrease"),
    },
    {
      label: t("dsCardsDemos.trendPill.newClients"),
      value: "142",
      direction: "up" as const,
      change: "+28",
    },
    {
      label: t("dsCardsDemos.sparkCard.conversionRateTitle"),
      value: "4.8%",
      direction: "up" as const,
      change: "+0.6%",
      note: t("dsCardsDemos.trendPill.highestLevel"),
    },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {metrics.map((m) => (
        <div
          key={m.label}
          className="flex items-center justify-between rounded-xl border border-border/70 bg-card px-4 py-3"
        >
          <div>
            <p className="text-12 text-muted-foreground">{m.label}</p>
            <p className="text-17 font-bold tabular-nums text-foreground">{m.value}</p>
          </div>
          <TrendPill direction={m.direction} value={m.change} subtitle={m.note} />
        </div>
      ))}
    </div>
  );
}
