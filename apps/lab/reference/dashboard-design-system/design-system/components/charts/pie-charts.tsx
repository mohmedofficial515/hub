"use client";

/**
 * @file Design-system demo: revenue-by-source DonutChart, shared with the charts composite
 *
 */

import * as React from "react";
import { useTranslation } from "@/lib/i18n/use-translation";
import { DonutChart } from "@/components/analytics";
import { Amount } from "@/components/shared/amount";
import { revenueBySource } from "@/lib/mock/analytics";

export function SourcePie() {
  const { t } = useTranslation();
  const revenueTotal = revenueBySource.reduce((sum, e) => sum + e.value, 0);

  return (
    <DonutChart
      data={revenueBySource}
      centerValue={<Amount value={revenueTotal} currency="SAR" context="chart" />}
      centerLabel={t("dsChartsDemos.totalRevenue")}
    />
  );
}

export function PieChartDemo() {
  return (
    <div className="rounded-2xl border border-border/70 bg-card p-4">
      <SourcePie />
    </div>
  );
}
